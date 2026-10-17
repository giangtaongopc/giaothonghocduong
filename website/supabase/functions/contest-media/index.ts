// supabase/functions/contest-media/index.ts
// Kho media của CHẾ ĐỘ THI ĐẤU trên Cloudflare R2 (bucket RIÊNG TƯ): tải lên, cấp đường dẫn xem có hạn, xoá.
//
//   POST multipart/form-data  { file, meta }               → tải lên (quyền "kho đề thi đấu")
//   POST json { action: "sign", ids: [uuid…] }             → đường dẫn xem có hạn 15 phút (quyền kho đề / duyệt;
//                                                             giáo viên: chỉ media đã duyệt)
//   POST json { action: "delete", id }                     → xoá media nháp chưa dùng (quyền kho đề)
//   POST json { action: "room_media", room_id, device_id }  → học sinh trong phòng: đường dẫn hình / video phần mình
//   POST json { action: "round_media", round_id, device_id } → học sinh: hình của lượt đang thi (mảnh biển đã mở…)
//
// SECURITY:
// - Xác thực bằng JWT gửi kèm; quyền + đăng nhập 2 lớp kiểm tra bằng hàm SQL contest_require chạy với JWT đó.
// - Loại tệp nhận biết bằng nội dung; ảnh xoá EXIF/GPS; SVG chặn script / liên kết ngoài; MP4 vô hiệu hoá metadata
//   (../_shared/mediaSanitize.ts). Chỉ tệp đã làm sạch mới được lưu và ghi vào kho (bảng contest_media chỉ service
//   role ghi được → không có đường nào khác tạo media).
// - Tên tệp trên R2 là mã ngẫu nhiên (không chứa tên biển / đáp án). Bucket không công khai: chỉ xem được qua
//   đường dẫn ký có hạn do hàm này cấp.
// - Khoá R2 và service role chỉ nằm trong secrets của Edge Function.

import { createClient } from "npm:@supabase/supabase-js@2";
import { AwsClient } from "npm:aws4fetch@1.0.20";
import { z } from "npm:zod@3";
import { MAX_UPLOAD_BYTES, sanitizeMedia } from "../_shared/mediaSanitize.ts";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "";
const ALLOWED_ORIGINS = parseOrigins(ALLOWED_ORIGIN); // nhiều tên miền, cách nhau bởi dấu phẩy
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
// trim(): khoá dán từ trang Cloudflare hay dính dấu cách / xuống dòng ở cuối → chữ ký S3 sai
const R2_ACCOUNT_ID = (Deno.env.get("R2_ACCOUNT_ID") ?? "").trim();
const R2_ACCESS_KEY_ID = (Deno.env.get("R2_ACCESS_KEY_ID") ?? "").trim();
const R2_SECRET_ACCESS_KEY = (Deno.env.get("R2_SECRET_ACCESS_KEY") ?? "").trim();
const R2_BUCKET = (Deno.env.get("R2_BUCKET") ?? "").trim();

/** Đường dẫn xem trước cho dashboard: 15 phút. */
const VIEW_TTL_SEC = 900;

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const Meta = z.object({
  source: z.enum(["engine", "drawn", "qcvn", "self_recorded", "official", "bo600"]),
  title: z.string().trim().min(2).max(120).regex(/^[^<>\u0000-\u001f]+$/).optional(),
  privacy_checked: z.boolean().optional(),
  permission: z
    .object({
      document: z.string().trim().min(2).max(200),
      issuer: z.string().trim().min(2).max(200),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      url: z.string().url().startsWith("https://").max(500).optional(),
    })
    .strict()
    .optional(),
  /** Thời lượng đo ở trình duyệt (WebM do MediaRecorder ghi thường không có sẵn thời lượng). */
  duration_ms: z.number().int().min(1).max(60000).optional(),
}).strict();

const JsonBody = z.discriminatedUnion("action", [
  z.object({ action: z.literal("sign"), ids: z.array(z.string().uuid()).min(1).max(100) }).strict(),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }).strict(),
  // Học sinh trong phòng tải trước hình / video của phần mình trước khi bấm "Sẵn sàng"
  z.object({ action: z.literal("room_media"), room_id: z.string().uuid(), device_id: z.string().uuid() }).strict(),
  // Học sinh: hình / video của lượt đang thi (chỉ những gì màn hình câu hỏi đang được thấy – mảnh biển đã mở…)
  z.object({ action: z.literal("round_media"), round_id: z.string().uuid(), device_id: z.string().uuid() }).strict(),
]);

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

const r2 = R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET
  ? new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, service: "s3", region: "auto" })
  : null;

function objectUrl(key: string): URL {
  // Khoá chỉ gồm [A-Za-z0-9/_.-] (ràng buộc bảng contest_media) – không cần mã hoá thêm
  return new URL(`https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}/${key}`);
}

async function signedGet(key: string): Promise<string> {
  const url = objectUrl(key);
  url.searchParams.set("X-Amz-Expires", String(VIEW_TTL_SEC));
  const signed = await r2!.sign(new Request(url, { method: "GET" }), { aws: { signQuery: true } });
  return signed.url;
}

/** Mã lỗi S3 của R2 mà dashboard giải thích được (sai khoá, sai bucket, token thiếu quyền). */
const R2_CODES = new Set(["InvalidAccessKeyId", "SignatureDoesNotMatch", "NoSuchBucket", "AccessDenied", "Unauthorized", "InvalidArgument", "InvalidBucketName"]);

/**
 * Lý do R2 từ chối, để người quản trị biết secret nào sai.
 * SECURITY: chỉ trả mã trong danh sách R2_CODES (không trả nguyên văn phản hồi R2: có thể chứa tên bucket / khoá truy cập).
 */
async function r2Reason(res: Response): Promise<string> {
  const text = await res.text().catch(() => "");
  const code = /<Code>([A-Za-z]{1,64})<\/Code>/.exec(text)?.[1] ?? "";
  console.error("r2 request failed", res.status, code || "(no code)");
  return R2_CODES.has(code) ? `r2_${code}` : "storage_failed";
}

async function sha256Hex(b: Uint8Array): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
  return Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("");
}

const MEDIA_COLUMNS = "id, kind, storage, path, mime, bytes, width, height, duration_ms, source, privacy_checked, permission, title, status, version, created_at";

Deno.serve(withCors(ALLOWED_ORIGINS, async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  const origin = req.headers.get("origin");
  if (!originAllowed(origin, ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

  // 1. Xác thực
  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json(401, { error: "unauthorized" });

  /** Quyền + đăng nhập 2 lớp – hàm SQL chạy bằng JWT người gọi (aal lấy từ JWT). */
  const require = async (perms: string[]): Promise<Response | null> => {
    const { error } = await userClient.rpc("contest_require", { p_perms: perms });
    if (!error) return null;
    if (/mfa_required/.test(error.message)) return json(403, { error: "mfa_required" });
    if (/not admin/.test(error.message)) return json(403, { error: "forbidden" });
    console.error("permission check failed", error.message);
    return json(500, { error: "server_error" });
  };

  if (!r2) return json(503, { error: "storage_not_configured" });
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const contentType = req.headers.get("content-type") ?? "";

  // ------------------------------------------------------------------ tải lên
  if (contentType.startsWith("multipart/form-data")) {
    const denied = await require(["contest_bank"]);
    if (denied) return denied;
    const declared = Number(req.headers.get("content-length") ?? "0");
    if (declared > MAX_UPLOAD_BYTES + 64 * 1024) return json(413, { error: "too_large" });

    let file: File | null = null;
    let meta: z.infer<typeof Meta>;
    try {
      const form = await req.formData();
      const f = form.get("file");
      file = f instanceof File ? f : null;
      meta = Meta.parse(JSON.parse(String(form.get("meta") ?? "{}")));
    } catch {
      return json(400, { error: "invalid_body" });
    }
    if (!file) return json(400, { error: "invalid_body" });
    if (file.size > MAX_UPLOAD_BYTES) return json(413, { error: "too_large" });

    const clean = sanitizeMedia(new Uint8Array(await file.arrayBuffer()));
    if (!clean.ok) return json(422, { error: "invalid_file", reason: clean.reason });
    const sha = await sha256Hex(clean.bytes);

    // Cùng tệp đã có trong kho → dùng lại, không lưu thêm bản nữa
    const { data: existing } = await admin.from("contest_media").select(MEDIA_COLUMNS).eq("sha256", sha).maybeSingle();
    if (existing) return json(200, { media: existing, duplicate: true });

    const key = `media/${new Date().getUTCFullYear()}/${crypto.randomUUID()}.${clean.ext}`;
    let put: Response;
    try {
      put = await r2.fetch(objectUrl(key), {
        method: "PUT",
        body: clean.bytes,
        headers: { "Content-Type": clean.mime, "Cache-Control": "private, max-age=86400" },
      });
    } catch (e) {
      // Không kết nối được (thường do R2_ACCOUNT_ID sai → tên máy chủ không tồn tại)
      console.error("r2 put unreachable", e instanceof Error ? e.name : "error");
      return json(502, { error: "storage_failed", reason: "r2_unreachable" });
    }
    if (!put.ok) return json(502, { error: "storage_failed", reason: await r2Reason(put) });

    const { data: row, error: insErr } = await admin
      .from("contest_media")
      .insert({
        kind: clean.kind,
        storage: "r2",
        path: key,
        mime: clean.mime,
        bytes: clean.bytes.length,
        width: clean.width ?? null,
        height: clean.height ?? null,
        duration_ms: clean.duration_ms ?? meta.duration_ms ?? null,
        sha256: sha,
        source: meta.source,
        privacy_checked: meta.privacy_checked ?? false,
        permission: meta.permission ?? null,
        title: meta.title ?? null,
        status: "draft",
        created_by: user.id, // SECURITY: người tải lên lấy từ JWT đã xác thực, không lấy từ dữ liệu gửi lên
      })
      .select(MEDIA_COLUMNS)
      .single();
    if (insErr || !row) {
      await r2.fetch(objectUrl(key), { method: "DELETE" }); // không để tệp mồ côi
      // Hai người cùng tải một tệp một lúc → bản kia đã ghi trước
      const { data: again } = await admin.from("contest_media").select(MEDIA_COLUMNS).eq("sha256", sha).maybeSingle();
      if (again) return json(200, { media: again, duplicate: true });
      console.error("insert media failed", insErr?.message);
      return json(500, { error: "server_error" });
    }
    const { data: me } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle();
    await admin.from("contest_events").insert({
      actor_id: user.id,
      actor_role: me?.role ?? null,
      action: "bank.media.upload",
      target: { media: row.id, path: key, bytes: clean.bytes.length, mime: clean.mime },
    });
    return json(200, { media: row, duplicate: false });
  }

  // ------------------------------------------------------------------ xem / xoá
  let body: z.infer<typeof JsonBody>;
  try {
    body = JsonBody.parse(await req.json());
  } catch {
    return json(400, { error: "invalid_body" });
  }

  if (body.action === "room_media" || body.action === "round_media") {
    // SECURITY: hàm SQL chạy bằng JWT học sinh tự kiểm tra chỗ ĐÃ DUYỆT + đúng máy; room_media: media của phần mình
    // (không gồm mảnh / hình nguyên biển 4 mảnh); round_media: đúng những gì contest_round_view đang cho thấy
    const { data: allowed, error: roomErr } =
      body.action === "room_media"
        ? await userClient.rpc("contest_room_media_ids", { p_room: body.room_id, p_device: body.device_id })
        : await userClient.rpc("contest_round_media_ids", { p_round: body.round_id, p_device: body.device_id });
    if (roomErr) return json(403, { error: "forbidden" });
    const ids = (allowed as string[] | null) ?? [];
    if (ids.length === 0) return json(200, { urls: {}, expires_in: VIEW_TTL_SEC });
    const { data: rows, error } = await admin.from("contest_media").select("id, storage, path").in("id", ids);
    if (error) {
      console.error("media lookup failed", error.message);
      return json(500, { error: "server_error" });
    }
    const urls: Record<string, string> = {};
    for (const r of rows ?? []) urls[r.id] = r.storage === "r2" ? await signedGet(r.path) : `/${r.path}`;
    return json(200, { urls, expires_in: VIEW_TTL_SEC });
  }

  if (body.action === "sign") {
    // Người soạn / duyệt kho (2 lớp): mọi media. Giáo viên (soạn bộ đề, xem trước): chỉ media ĐÃ DUYỆT hoặc thuộc
    // biển / câu ĐÃ DUYỆT – hàm SQL contest_staff_media_ids chạy bằng JWT giáo viên tự kiểm tra tài khoản.
    let ids = body.ids;
    const denied = await require(["contest_bank", "contest_review"]);
    if (denied) {
      const { data: allowed, error: staffErr } = await userClient.rpc("contest_staff_media_ids", { p_ids: body.ids });
      if (staffErr) return denied; // SECURITY: không phải giáo viên → trả đúng lỗi quyền của kho đề
      ids = (allowed as string[] | null) ?? [];
      if (ids.length === 0) return json(200, { urls: {}, expires_in: VIEW_TTL_SEC });
    }
    const { data: rows, error } = await admin.from("contest_media").select("id, storage, path").in("id", ids);
    if (error) {
      console.error("media lookup failed", error.message);
      return json(500, { error: "server_error" });
    }
    const urls: Record<string, string> = {};
    for (const r of rows ?? []) {
      urls[r.id] = r.storage === "r2" ? await signedGet(r.path) : `/${r.path}`;
    }
    return json(200, { urls, expires_in: VIEW_TTL_SEC });
  }

  // delete: xoá dòng trong kho bằng JWT người dùng (lịch sử ghi đúng người, hàm SQL chặn media đã duyệt / đang dùng)
  const denied = await require(["contest_bank"]);
  if (denied) return denied;
  const { data: gone, error: delErr } = await userClient.rpc("admin_contest_delete_media", { p_id: body.id });
  if (delErr) {
    if (/foreign key/i.test(delErr.message)) return json(409, { error: "in_use" });
    if (/contest_media_not_deletable/.test(delErr.message)) return json(409, { error: "not_deletable" });
    console.error("delete media failed", delErr.message);
    return json(500, { error: "server_error" });
  }
  const g = (gone as { storage: string; path: string }[] | null)?.[0];
  if (g?.storage === "r2") {
    const del = await r2.fetch(objectUrl(g.path), { method: "DELETE" });
    if (!del.ok && del.status !== 404) console.error("r2 delete failed", del.status); // tệp mồ côi riêng tư – không lộ
  }
  return json(200, { ok: true });
}));
