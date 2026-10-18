// supabase/functions/quick-room/index.ts
// Tạo phòng Chơi nhanh (GĐ-C, đặc tả 3.1): AI CŨNG TẠO ĐƯỢC, không cần đăng nhập.
//   POST { mode, count, difficulty?, tag?, device_id, captcha_token? } → { room_id, code, host_ticket, channel }
//
// SECURITY:
// - Cloudflare Turnstile chế độ ẩn: có secret TURNSTILE_SECRET_KEY thì BẮT BUỘC token hợp lệ (kiểm ở máy chủ Cloudflare).
// - IP thật lấy ở đây (header của hạ tầng Supabase) rồi truyền vào SQL; giới hạn chính theo THIẾT BỊ + TÀI KHOẢN,
//   theo IP chỉ ở ngưỡng rộng (quick_room_create – migration 023).
// - "Vé chủ phòng" (host_ticket) chỉ trả về đúng một lần cho máy tạo phòng; máy chủ chỉ lưu bản băm.
// - Không log vé, IP, token. Deploy với --no-verify-jwt (người chưa đăng nhập dùng khoá công khai, không có JWT).

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "";
const ALLOWED_ORIGINS = parseOrigins(ALLOWED_ORIGIN);
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TURNSTILE_SECRET = (Deno.env.get("TURNSTILE_SECRET_KEY") ?? "").trim();

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const Body = z.object({
  mode: z.enum(["sign", "knowledge", "situation", "priority", "mixed"]),
  count: z.union([z.literal(5), z.literal(10), z.literal(20)]),
  difficulty: z.number().int().min(1).max(3).nullish(),
  tag: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(40).nullish(),
  device_id: z.string().uuid(),
  captcha_token: z.string().max(4096).nullish(),
}).strict();

const KNOWN: Record<string, number> = {
  quick_room_limit: 429,
  quick_rate_limited: 429,
  quick_mode_unavailable: 400,
  quick_no_questions: 400,
  quick_invalid: 400,
  quick_busy: 503,
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

function clientIp(req: Request): string | null {
  const v = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
  return v.trim().slice(0, 64) || null;
}

async function turnstileOk(token: string | null | undefined, ip: string | null): Promise<boolean> {
  if (!TURNSTILE_SECRET) return true; // chưa bật Turnstile (đang thử) – vẫn còn giới hạn theo thiết bị / IP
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

Deno.serve(withCors(ALLOWED_ORIGINS, async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  if (!originAllowed(req.headers.get("origin"), ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json(400, { error: "quick_invalid" });
  }
  const ip = clientIp(req);
  if (!(await turnstileOk(body.captcha_token, ip))) return json(403, { error: "captcha_failed" });

  // Tài khoản (nếu có) – không đăng nhập vẫn tạo được
  let userId: string | null = null;
  const auth = req.headers.get("Authorization") ?? "";
  if (/^Bearer\s+ey/.test(auth)) {
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data } = await userClient.auth.getUser();
    if (data.user && !data.user.is_anonymous) userId = data.user.id;
  }

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  // Chỉ gắn tài khoản khi đã có hồ sơ (khoá ngoại tới profiles)
  if (userId) {
    const { data: prof } = await admin.from("profiles").select("id").eq("id", userId).maybeSingle();
    if (!prof) userId = null;
  }
  const { data, error } = await admin.rpc("quick_room_create", {
    p: { mode: body.mode, count: body.count, difficulty: body.difficulty ?? null, tag: body.tag ?? null, device_id: body.device_id, user_id: userId, ip },
  });
  if (error) {
    const code = Object.keys(KNOWN).find((k) => error.message.includes(k));
    if (!code) console.error("quick_room_create failed", error.code);
    return json(code ? KNOWN[code] : 500, { error: code ?? "server_error" });
  }
  return json(200, data);
}));
