// supabase/functions/parent-consent/index.ts
// Gửi thư xin phụ huynh đồng ý (GĐ-A, đặc tả mục 4.4). Học sinh gọi: { parent_email } → tạo mã (SQL consent_create,
// chỉ service_role) → gửi thư qua Resend. Phụ huynh bấm link trong thư → trang /phu-huynh (hàm consent_view / decide).
//
// SECURITY:
// - Xác thực JWT; chỉ tạo yêu cầu cho CHÍNH người gọi (user.id từ token, không nhận id từ body).
// - Mã xác nhận chỉ đi vào thư gửi phụ huynh – KHÔNG trả về cho máy học sinh (nếu không, học sinh tự bấm đồng ý được).
// - Giới hạn số thư theo tài khoản và theo email người nhận nằm ở SQL (consent_create).
// - Lỗi trả về chung chung; không log email, mã, biệt danh.
// - Cần secret: RESEND_API_KEY, MAIL_FROM ("Giao Thông Học Đường <no-reply@ten-mien>"), SITE_URL (https://ten-mien);
//   tuỳ chọn MAIL_REPLY_TO (lienhe@ten-mien – phụ huynh bấm "Trả lời" thì thư về hộp thư nhận).

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { consentEmail, consentLink } from "../_shared/consentEmail.ts";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";

const ALLOWED_ORIGIN = Deno.env.get("ALLOWED_ORIGIN") ?? "";
const ALLOWED_ORIGINS = parseOrigins(ALLOWED_ORIGIN); // nhiều tên miền, cách nhau bởi dấu phẩy
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const MAIL_FROM = Deno.env.get("MAIL_FROM") ?? "";
const MAIL_REPLY_TO = Deno.env.get("MAIL_REPLY_TO") ?? "";
const SITE_URL = Deno.env.get("SITE_URL") ?? ALLOWED_ORIGINS[0] ?? "";
const LINK_DAYS = 7;

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};

const Body = z.object({ parent_email: z.string().trim().toLowerCase().email().max(254) }).strict();

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

const KNOWN = ["consent_not_needed", "consent_already_granted", "consent_rate_limited", "email_is_self", "email_invalid", "profile_missing"];

Deno.serve(withCors(ALLOWED_ORIGINS, async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
  const origin = req.headers.get("origin");
  if (!originAllowed(origin, ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user || user.is_anonymous) return json(401, { error: "unauthorized" });

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json(400, { error: "email_invalid" });
  }
  if (!RESEND_API_KEY || !MAIL_FROM || !SITE_URL) return json(503, { error: "email_not_configured" });

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
  const { data, error } = await admin.rpc("consent_create", { p_user: user.id, p_parent_email: body.parent_email });
  if (error) {
    const code = KNOWN.find((k) => error.message.includes(k));
    if (!code) console.error("consent_create failed", error.code);
    return json(code === "consent_rate_limited" ? 429 : 400, { error: code ?? "server_error" });
  }
  const r = data as { token: string; nickname: string; parent_email: string };

  let mail;
  try {
    mail = consentEmail({ nickname: r.nickname, link: consentLink(SITE_URL, r.token), days: LINK_DAYS });
  } catch {
    await admin.rpc("consent_discard", { p_user: user.id });
    return json(500, { error: "server_error" });
  }
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: MAIL_FROM,
      to: [r.parent_email],
      ...(MAIL_REPLY_TO ? { reply_to: MAIL_REPLY_TO } : {}),
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    }),
  }).catch(() => null);
  if (!sent || !sent.ok) {
    console.error("resend failed", sent?.status ?? "network");
    await admin.rpc("consent_discard", { p_user: user.id });
    return json(502, { error: "email_send_failed" });
  }
  return json(200, { ok: true });
}));
