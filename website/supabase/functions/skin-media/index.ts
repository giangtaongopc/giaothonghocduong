// supabase/functions/skin-media/index.ts
// Ảnh dán lên xe 3D (GIAO DIỆN XE – logo trường, nhà tài trợ, hình dán) – migration 035. Kho Supabase Storage CÔNG KHAI
// "vehicle-decals" (ảnh dán ai cũng thấy trên xe) nhưng chỉ hàm này ghi / xoá.
//
//   POST multipart/form-data { file, title? }  → tải lên (quyền "skins" + 2 lớp) – ảnh mới ở trạng thái CHỜ DUYỆT
//   POST json { action: "delete", id }          → xoá ảnh không còn dùng (quyền "skins" + 2 lớp)
//
// SECURITY:
// - Xác thực bằng JWT gửi kèm; quyền + 2 lớp kiểm bằng hàm SQL contest_require chạy với JWT đó.
// - Chỉ PNG / JPG / WebP (không nhận SVG, video); loại tệp nhận biết bằng NỘI DUNG; xoá EXIF / GPS
//   (../_shared/mediaSanitize.ts); ≤ 800 KB, ≤ 2048 px. Tên tệp là mã ngẫu nhiên.
// - Bảng skin_assets chỉ service role ghi; người tải lên lấy từ JWT. Xoá: hàm SQL admin_skin_asset_delete (chạy bằng
//   JWT người gọi) kiểm quyền + ảnh không còn được dùng rồi mới trả đường dẫn để xoá tệp.
// - Service role chỉ nằm trong secrets của Edge Function.

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { sanitizeMedia } from "../_shared/mediaSanitize.ts";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGINS = parseOrigins(Deno.env.get("ALLOWED_ORIGIN") ?? "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BUCKET = "vehicle-decals";
const MAX_BYTES = 800 * 1024;
const MAX_DIM = 2048;
const ALLOWED = new Set(["image/png", "image/jpeg", "image/webp"]);
const EXT: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const COLUMNS = "id, path, mime, bytes, width, height, title, status, note, uploaded_at";

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const Title = z.string().trim().min(1).max(80).regex(/^[^<>\u0000-\u001f]+$/);
const JsonBody = z.object({ action: z.literal("delete"), id: z.string().uuid() }).strict();

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

async function sha256Hex(b: Uint8Array): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", b));
  return Array.from(d, (x) => x.toString(16).padStart(2, "0")).join("");
}

Deno.serve(withCors(ALLOWED_ORIGINS, async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!originAllowed(req.headers.get("origin"), ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

  // 1. Xác thực + quyền "skins" + 2 lớp (hàm SQL chạy bằng JWT người gọi)
  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json(401, { error: "unauthorized" });
  const { error: permErr } = await userClient.rpc("contest_require", { p_perms: ["skins"] });
  if (permErr) {
    if (/mfa_required/.test(permErr.message)) return json(403, { error: "mfa_required" });
    if (/not admin/.test(permErr.message)) return json(403, { error: "forbidden" });
    console.error("permission check failed", permErr.message);
    return json(500, { error: "server_error" });
  }
  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

  // ------------------------------------------------------------------ tải lên
  if ((req.headers.get("content-type") ?? "").startsWith("multipart/form-data")) {
    if (Number(req.headers.get("content-length") ?? "0") > MAX_BYTES + 64 * 1024) return json(413, { error: "too_large" });
    let file: File | null = null;
    let title: string | null = null;
    try {
      const form = await req.formData();
      const f = form.get("file");
      file = f instanceof File ? f : null;
      const t = form.get("title");
      title = t ? Title.parse(String(t)) : null;
    } catch {
      return json(400, { error: "invalid_body" });
    }
    if (!file) return json(400, { error: "invalid_body" });
    if (file.size > MAX_BYTES) return json(413, { error: "too_large" });

    const clean = sanitizeMedia(new Uint8Array(await file.arrayBuffer()));
    if (!clean.ok) return json(422, { error: "invalid_file", reason: clean.reason });
    if (!ALLOWED.has(clean.mime)) return json(422, { error: "invalid_file", reason: "only_png_jpg_webp" });
    if (clean.bytes.length > MAX_BYTES) return json(413, { error: "too_large" });
    if (!clean.width || !clean.height || clean.width > MAX_DIM || clean.height > MAX_DIM) return json(422, { error: "invalid_file", reason: "dimension" });

    const sha = await sha256Hex(clean.bytes);
    const { data: existing } = await admin.from("skin_assets").select(COLUMNS).eq("sha256", sha).maybeSingle();
    if (existing) return json(200, { asset: existing, duplicate: true });

    const path = `decals/${crypto.randomUUID()}.${EXT[clean.mime]}`;
    const { error: upErr } = await admin.storage.from(BUCKET).upload(path, clean.bytes, { contentType: clean.mime, cacheControl: "31536000", upsert: false });
    if (upErr) {
      console.error("storage upload failed", upErr.message);
      return json(502, { error: "storage_failed" });
    }
    const { data: row, error: insErr } = await admin
      .from("skin_assets")
      .insert({
        path,
        mime: clean.mime,
        bytes: clean.bytes.length,
        width: clean.width,
        height: clean.height,
        sha256: sha,
        title,
        status: "pending",
        uploaded_by: user.id, // SECURITY: người tải lên lấy từ JWT đã xác thực
      })
      .select(COLUMNS)
      .single();
    if (insErr || !row) {
      await admin.storage.from(BUCKET).remove([path]); // không để tệp mồ côi
      const { data: again } = await admin.from("skin_assets").select(COLUMNS).eq("sha256", sha).maybeSingle();
      if (again) return json(200, { asset: again, duplicate: true });
      console.error("insert asset failed", insErr?.message);
      return json(500, { error: "server_error" });
    }
    await admin.from("admin_actions").insert({ actor_id: user.id, action: "skin_asset.upload", target_id: row.id, detail: { path, bytes: clean.bytes.length } });
    return json(200, { asset: row, duplicate: false });
  }

  // ------------------------------------------------------------------ xoá
  let body: z.infer<typeof JsonBody>;
  try {
    body = JsonBody.parse(await req.json());
  } catch {
    return json(400, { error: "invalid_body" });
  }
  const { data: path, error: delErr } = await userClient.rpc("admin_skin_asset_delete", { p_id: body.id });
  if (delErr) {
    if (/asset_in_use/.test(delErr.message)) return json(409, { error: "in_use" });
    if (/asset_not_found/.test(delErr.message)) return json(404, { error: "not_found" });
    return json(500, { error: "server_error" });
  }
  await admin.storage.from(BUCKET).remove([String(path)]);
  return json(200, { ok: true });
}));
