// supabase/functions/activity-media/index.ts
// Ảnh của PHÂN HỆ HOẠT ĐỘNG (migration 055) trong Supabase Storage: kho CÔNG KHAI activity-public (bản đã làm sạch, 3 cỡ
// webp) + kho RIÊNG TƯ activity-private (bản gốc đã mã hoá lại – chỉ quản trị xem qua link ký có hạn).
//
//   POST json { action: "begin", alt, caption?, has_people?, consent_id?, school_id?, source?, credit_* } → { id }
//   POST multipart { media_id, variant: sm|md|lg|orig, file }               → làm sạch + lưu kho ảnh + ghi đường dẫn
//   POST json { action: "finish", media_id, blurhash }                       → ảnh sẵn sàng
//   POST json { action: "sign", media_id }                                   → link xem bản gốc 10 phút (quản trị 2 lớp)
//   POST json { action: "delete", media_id }                                 → xoá ảnh chưa dùng (hàm SQL kiểm quyền + đang dùng) + xoá tệp
//   POST json { action: "takedown", content_url, name, email, relation?, reason, captcha_token } → yêu cầu gỡ ảnh (KHÔNG cần
//     đăng nhập – migration 062; kiểm Cloudflare Turnstile + giới hạn 5 / giờ / máy theo mã băm IP)
//
// Trình duyệt đã mã hoá lại ảnh (canvas → webp, mất hết EXIF / GPS) và tạo 3 cỡ + blurhash (src/activity/imagePipeline.ts).
// SECURITY:
// - Không tin trình duyệt: máy chủ nhận biết loại tệp bằng NỘI DUNG, xoá EXIF / XMP / chú thích lần nữa
//   (../_shared/mediaSanitize.ts), kiểm cỡ ảnh đúng với từng bản, chặn SVG / video ở đây.
// - Quyền (tác giả, đúng trường, đúng giấy đồng ý, giới hạn tần suất) kiểm bằng hàm SQL chạy với JWT người gọi; chỉ
//   hàm này (service role) ghi được vào kho ảnh và ghi đường dẫn → không có đường nào đánh dấu ảnh "đã làm sạch" mà bỏ qua
//   bước trên (2 kho không có policy nào cho client – migration 055 mục 7b).
// - Tên tệp = mã media (ngẫu nhiên), không chứa tên trường / học sinh.
// - Deploy với --no-verify-jwt (từ 062: khách chưa đăng nhập gửi được yêu cầu gỡ ảnh). Mọi thao tác khác vẫn bắt buộc đăng nhập:
//   kiểm bằng auth.getUser() bên dưới.

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { LIMITS, sanitizeMedia } from "../_shared/mediaSanitize.ts";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGINS = parseOrigins(Deno.env.get("ALLOWED_ORIGIN") ?? "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const PUBLIC_BUCKET = "activity-public";
const PRIVATE_BUCKET = "activity-private";

/** Cạnh dài tối đa của từng bản (khớp src/activity/imagePipeline.ts). */
const MAX_EDGE: Record<Variant, number> = { sm: 480, md: 1024, lg: 1920, orig: 2560 };
type Variant = "sm" | "md" | "lg" | "orig";
const VIEW_TTL_SEC = 600;
const TURNSTILE_SECRET = (Deno.env.get("TURNSTILE_SECRET_KEY") ?? "").trim();

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  Vary: "Origin",
};

const plain = (min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min)
    .max(max)
    .regex(/^[^<>\u0000-\u001f]+$/);
// Yêu cầu gỡ ảnh (biểu mẫu công khai)
const TakedownBody = z
  .object({
    action: z.literal("takedown"),
    content_url: z
      .string()
      .trim()
      .max(500)
      .regex(/^[^<>\u0000-\u001f]*$/),
    name: plain(2, 80),
    email: z.string().trim().toLowerCase().email().max(254),
    relation: z.enum(["self", "parent", "school", "other"]).optional(),
    reason: z
      .string()
      .trim()
      .min(10)
      .max(1500)
      .regex(/^[^<>]+$/),
    captcha_token: z.string().max(4096).optional(),
  })
  .strict();

const JsonBody = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("begin"),
      alt: plain(10, 300),
      caption: plain(1, 300).optional(),
      has_people: z.boolean().optional(),
      consent_id: z.string().uuid().optional(),
      school_id: z.string().uuid().optional(),
      source: z.enum(["staff", "sample", "student"]).optional(),
      faces_blurred: z.boolean().optional(),
      credit_author: plain(2, 120).optional(),
      credit_source: z.string().url().startsWith("https://").max(500).optional(),
      credit_license: plain(2, 80).optional(),
    })
    .strict(),
  z.object({ action: z.literal("finish"), media_id: z.string().uuid(), blurhash: z.string().regex(/^[0-9A-Za-z#$%*+,.:;=?@[\]^_{|}~-]{6,100}$/) }).strict(),
  z.object({ action: z.literal("sign"), media_id: z.string().uuid() }).strict(),
  z.object({ action: z.literal("delete"), media_id: z.string().uuid() }).strict(),
]);

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

/** Lỗi SQL → mã lỗi ngắn cho giao diện (không trả nguyên văn lỗi máy chủ). */
function sqlError(message: string): Response {
  for (const code of [
    "not_allowed",
    "not_eligible",
    "consent_not_found",
    "rate_limited",
    "not_processing",
    "activity_media_ready_image",
    "media_in_use",
    "not_found",
  ]) {
    if (message.includes(code)) return json(code === "rate_limited" ? 429 : code === "not_allowed" || code === "not_eligible" ? 403 : 422, { error: code });
  }
  if (/check constraint/.test(message)) return json(422, { error: "invalid_data" });
  console.error("sql failed", message);
  return json(500, { error: "server_error" });
}

function clientIp(req: Request): string | null {
  const v = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
  return v.trim().slice(0, 64) || null;
}

async function turnstileOk(token: string | null | undefined, ip: string | null): Promise<boolean> {
  if (!TURNSTILE_SECRET) return true; // chưa bật Turnstile – vẫn còn giới hạn 5 / giờ / máy
  if (!token) return false;
  const form = new FormData();
  form.append("secret", TURNSTILE_SECRET);
  form.append("response", token);
  if (ip) form.append("remoteip", ip);
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form }).catch(() => null);
  if (!r?.ok) return false;
  const j = (await r.json().catch(() => ({}))) as { success?: boolean };
  return j.success === true;
}

/** Mã băm IP (không lưu IP thật) – muối bằng khoá dịch vụ để không đoán ngược được. */
async function ipHash(ip: string | null): Promise<string> {
  const data = new TextEncoder().encode(`activity-takedown:${SERVICE_KEY.slice(-16)}:${ip ?? "unknown"}`);
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return Array.from(d, (b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(
  withCors(ALLOWED_ORIGINS, async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
    if (!originAllowed(req.headers.get("origin"), ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

    // ------------------------------------------------------------------ yêu cầu gỡ ảnh: ai cũng gửi được (không cần đăng nhập)
    if ((req.headers.get("content-type") ?? "").startsWith("application/json")) {
      const raw = (await req
        .clone()
        .json()
        .catch(() => null)) as { action?: string } | null;
      if (raw?.action === "takedown") {
        const parsed = TakedownBody.safeParse(raw);
        if (!parsed.success) return json(400, { error: "invalid_body" });
        const ip = clientIp(req);
        // SECURITY: chặn máy tự gửi (Turnstile) + giới hạn tần suất trong SQL theo mã băm IP
        if (!(await turnstileOk(parsed.data.captcha_token, ip))) return json(403, { error: "captcha_failed" });
        const { action: _a, captcha_token: _c, ...p } = parsed.data;
        const svc = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
        const { data, error } = await svc.rpc("activity_takedown_create", { p, p_ip_hash: await ipHash(ip) });
        if (error) return sqlError(error.message);
        return json(200, { id: data });
      }
    }

    const authHeader = req.headers.get("Authorization") ?? "";
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
    const {
      data: { user },
      error: authErr,
    } = await userClient.auth.getUser();
    if (authErr || !user) return json(401, { error: "unauthorized" });
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

    // ------------------------------------------------------------------ tải một bản ảnh
    if ((req.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
      if (Number(req.headers.get("content-length") ?? "0") > LIMITS.image + 64 * 1024) return json(413, { error: "too_large" });
      let file: File | null = null;
      let mediaId = "";
      let variant: Variant;
      try {
        const form = await req.formData();
        const f = form.get("file");
        file = f instanceof File ? f : null;
        mediaId = z.string().uuid().parse(form.get("media_id"));
        variant = z.enum(["sm", "md", "lg", "orig"]).parse(form.get("variant"));
      } catch {
        return json(400, { error: "invalid_body" });
      }
      if (!file) return json(400, { error: "invalid_body" });

      // SECURITY: quyền kiểm bằng JWT người gọi (đang xử lý + là người tạo / quản trị)
      const { data: can, error: canErr } = await userClient.rpc("activity_media_can_upload", { p_id: mediaId });
      if (canErr || can !== true) return json(403, { error: "not_allowed" });

      const clean = sanitizeMedia(new Uint8Array(await file.arrayBuffer()));
      if (!clean.ok) return json(422, { error: "invalid_file", reason: clean.reason });
      if (clean.kind !== "image" || clean.mime === "image/svg+xml") return json(422, { error: "invalid_file", reason: "image_only" });
      // bản công khai phải là webp (trình duyệt mã hoá lại); bản gốc riêng tư có thể là jpeg / png nếu trình duyệt không xuất được webp
      if (variant !== "orig" && clean.mime !== "image/webp") return json(422, { error: "invalid_file", reason: "webp_required" });
      if (Math.max(clean.width ?? 0, clean.height ?? 0) > MAX_EDGE[variant]) return json(422, { error: "invalid_file", reason: "too_big_for_variant" });

      const year = new Date().getUTCFullYear();
      const isPublic = variant !== "orig";
      const key = isPublic ? `activity/pub/${year}/${mediaId}-${variant}.webp` : `activity/orig/${year}/${mediaId}.${clean.ext}`;
      const bucket = isPublic ? PUBLIC_BUCKET : PRIVATE_BUCKET;
      const { error: putErr } = await admin.storage.from(bucket).upload(key, clean.bytes, {
        contentType: clean.mime,
        // tên tệp chứa mã media ngẫu nhiên, nội dung không đổi → cho trình duyệt / CDN giữ lâu (giây)
        cacheControl: isPublic ? "31536000" : "0",
        upsert: true,
      });
      if (putErr) {
        console.error("storage upload failed", putErr.message);
        return json(502, { error: "storage_failed" });
      }
      const { error: keyErr } = await admin.rpc("activity_media_set_key", {
        p_id: mediaId,
        p_variant: variant,
        p_key: key,
        p_bytes: clean.bytes.length,
        p_width: clean.width ?? null,
        p_height: clean.height ?? null,
        p_mime: clean.mime,
      });
      if (keyErr) {
        await admin.storage.from(bucket).remove([key]); // không để tệp mồ côi
        return sqlError(keyErr.message);
      }
      return json(200, { ok: true, variant, width: clean.width, height: clean.height, bytes: clean.bytes.length });
    }

    // ------------------------------------------------------------------ JSON
    let body: z.infer<typeof JsonBody>;
    try {
      body = JsonBody.parse(await req.json());
    } catch {
      return json(400, { error: "invalid_body" });
    }

    if (body.action === "begin") {
      const { action: _a, ...p } = body;
      const { data, error } = await userClient.rpc("activity_media_begin", { p });
      if (error) return sqlError(error.message);
      return json(200, { id: data });
    }

    if (body.action === "finish") {
      const { error } = await userClient.rpc("activity_media_finish", { p_id: body.media_id, p_blurhash: body.blurhash });
      if (error) return sqlError(error.message);
      return json(200, { ok: true });
    }

    if (body.action === "delete") {
      // SECURITY: hàm SQL chạy bằng JWT người gọi kiểm quyền (quản trị / người tải lên) + ảnh không còn dùng ở đâu, rồi trả đường dẫn tệp
      const { data, error } = await userClient.rpc("activity_media_delete", { p_id: body.media_id });
      if (error) return sqlError(error.message);
      const gone = data as { public: string[]; private: string | null };
      if (gone.public.length) await admin.storage.from(PUBLIC_BUCKET).remove(gone.public);
      if (gone.private) await admin.storage.from(PRIVATE_BUCKET).remove([gone.private]);
      return json(200, { ok: true });
    }

    // sign: xem bản gốc riêng tư – CHỈ quản trị đăng nhập 2 lớp
    const { data: mgr } = await userClient.rpc("activity_is_manager");
    if (mgr !== true) return json(403, { error: "not_allowed" });
    const { data: row, error } = await admin.from("activity_media").select("original_key").eq("id", body.media_id).maybeSingle();
    if (error || !row?.original_key) return json(404, { error: "not_found" });
    const { data: signed, error: signErr } = await admin.storage.from(PRIVATE_BUCKET).createSignedUrl(row.original_key, VIEW_TTL_SEC);
    if (signErr || !signed) return json(502, { error: "storage_failed" });
    return json(200, { url: signed.signedUrl, expires_in: VIEW_TTL_SEC });
  }),
);
