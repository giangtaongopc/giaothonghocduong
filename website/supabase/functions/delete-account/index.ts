// supabase/functions/delete-account/index.ts
// Xoá vĩnh viễn tài khoản của CHÍNH người gọi. Nhờ "on delete cascade", hồ sơ, phiên chơi,
// điểm và chứng nhận bị xoá theo.
//
// SECURITY:
// - Xác thực bằng JWT gửi kèm; chỉ xoá đúng user.id lấy từ token (không nhận id từ body).
// - Yêu cầu body { confirm: true } để tránh gọi nhầm.
// - service_role key chỉ tồn tại trong môi trường Edge Function.

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "";
const ALLOWED_ORIGINS = parseOrigins(ALLOWED_ORIGIN); // nhiều tên miền, cách nhau bởi dấu phẩy
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const Body = z.object({ confirm: z.literal(true) }).strict();

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(withCors(ALLOWED_ORIGINS, async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });

  const origin = req.headers.get("origin");
  if (!originAllowed(origin, ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json(401, { error: "unauthorized" });

  try {
    Body.parse(await req.json());
  } catch {
    return json(400, { error: "invalid_body" });
  }

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  // Ảnh đại diện tự tải lên (kho công khai profile-avatars/<uid>/…, migration 076) – xoá người dùng không tự xoá tệp
  // trong Storage, nên xoá trước; lỗi thì dừng để học sinh thử lại, không để ảnh công khai sót lại sau khi xoá tài khoản.
  const bucket = admin.storage.from("profile-avatars");
  const { data: files, error: listErr } = await bucket.list(user.id, { limit: 100 });
  if (!listErr && files && files.length > 0) {
    const { error: rmErr } = await bucket.remove(files.map((f) => `${user.id}/${f.name}`));
    if (rmErr) {
      console.error("delete avatar failed", rmErr.message);
      return json(500, { error: "server_error" });
    }
  } else if (listErr && !/not found/i.test(listErr.message)) {
    console.error("list avatar failed", listErr.message);
    return json(500, { error: "server_error" });
  }
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    console.error("delete user failed", error.message); // không log email/họ tên
    return json(500, { error: "server_error" });
  }
  return json(200, { ok: true });
}));
