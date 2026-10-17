// supabase/functions/submit-score/index.ts
// Nộp điểm một lượt chơi. Đây là CON ĐƯỜNG DUY NHẤT để điểm vào database.
//
// SECURITY:
// - Xác thực người dùng bằng JWT gửi kèm (Authorization: Bearer <access_token>).
// - Thời gian chơi tính ở SERVER từ game_sessions.started_at, client không gửi được.
// - Kiểm tra phiên thuộc đúng người, đúng màn, còn trạng thái 'started' (chống nộp lại).
// - Chặn điểm vượt max_score, thời gian ngoài [min, max] của màn.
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

const Body = z.object({
  session_id: z.string().uuid(),
  score: z.number().int().min(0).max(100000),
  mistakes: z
    .array(z.object({
      code: z.string().regex(/^[A-Z_]{2,40}$/),
      t: z.number().min(0).max(3600), // giây kể từ lúc bắt đầu
    }))
    .max(200),
});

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
  if (!originAllowed(origin, ALLOWED_ORIGINS)) {
    return json(403, { error: "forbidden_origin" });
  }

  // 1. Xác thực
  const authHeader = req.headers.get("Authorization") ?? "";
  const userClient = createClient(SUPABASE_URL, ANON_KEY, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: { user }, error: authErr } = await userClient.auth.getUser();
  if (authErr || !user) return json(401, { error: "unauthorized" });

  // 2. Validate dữ liệu
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return json(400, { error: "invalid_body" });
  }

  const admin = createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false },
  });

  // 3. Kiểm tra phiên chơi
  const { data: session } = await admin
    .from("game_sessions")
    .select("id, user_id, level_id, started_at, status, levels(max_score, min_duration_sec, max_duration_sec, is_active)")
    .eq("id", body.session_id)
    .single();

  if (!session || session.user_id !== user.id) return json(404, { error: "session_not_found" });
  if (session.status !== "started") return json(409, { error: "session_closed" });

  // deno-lint-ignore no-explicit-any
  const level = (session as any).levels;
  if (!level?.is_active) return json(400, { error: "level_inactive" });

  // 4. Thời gian tính ở server
  const durationSec = Math.round((Date.now() - new Date(session.started_at).getTime()) / 1000);

  const reject = async (reason: string) => {
    await admin.from("game_sessions").update({ status: "rejected" }).eq("id", session.id);
    console.warn("submit-score rejected", { user: user.id, session: session.id, reason, durationSec, score: body.score });
    return json(422, { error: "rejected", reason });
  };

  if (durationSec < level.min_duration_sec) return reject("too_fast");
  if (durationSec > level.max_duration_sec) return reject("too_slow");
  if (body.score > level.max_score) return reject("score_over_max");
  if (body.mistakes.some((m) => m.t > durationSec + 5)) return reject("mistake_time_invalid");

  // 5. Luật "được lưu điểm" (GĐ-A): email đã xác minh, hồ sơ đủ, phụ huynh đồng ý nếu cần.
  // SECURITY: kiểm tra ở server (hàm can_save_scores chỉ service_role gọi được). Chưa đủ → đóng phiên, KHÔNG ghi điểm.
  const { data: canSave, error: csErr } = await admin.rpc("can_save_scores", { p_user: user.id });
  if (csErr) {
    console.error("can_save_scores failed", csErr.code);
    return json(500, { error: "server_error" });
  }
  if (canSave !== true) {
    await admin.from("game_sessions").update({ status: "unsaved" }).eq("id", session.id).eq("status", "started");
    return json(200, { ok: true, saved: false, score: body.score, duration_sec: durationSec });
  }

  // 6. Ghi điểm – đóng phiên trước để chặn nộp trùng song song
  const { data: closed } = await admin
    .from("game_sessions")
    .update({ status: "submitted" })
    .eq("id", session.id)
    .eq("status", "started")
    .select("id");
  if (!closed || closed.length === 0) return json(409, { error: "session_closed" });

  const { error: insErr } = await admin.from("attempts").insert({
    user_id: user.id,
    level_id: session.level_id,
    session_id: session.id,
    score: body.score,
    duration_sec: durationSec,
    mistakes: body.mistakes,
  });
  if (insErr) {
    console.error("insert attempt failed", insErr.message);
    return json(500, { error: "server_error" });
  }

  return json(200, { ok: true, saved: true, score: body.score, duration_sec: durationSec });
}));
