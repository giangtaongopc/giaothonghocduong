// supabase/functions/yield-play/index.ts
// Chế độ XẾP HẠNG của "Xe nào đi trước?" (Thuật toán E – GĐ4, đặc tả mục 6): máy chủ bốc câu từ KHO ĐÃ DUYỆT
// (migration 041), DỰNG LẠI câu từ (bảng quy tắc, phiên bản cách sinh, hạt giống) bằng cùng bộ code TypeScript thuần với
// trình duyệt (../_shared/algo/yield), chỉ gửi CẢNH + chữ phương án; đáp án giữ ở máy chủ; chấm khi học sinh trả lời.
//   POST { action: "start", device_id, count }                 → { session_id, ticket, total }
//   POST { action: "item", session_id, ticket, idx }           → { idx, total, deadline_at, server_now, question } (+ kết quả nếu đã trả lời)
//   POST { action: "answer", session_id, ticket, idx, choice } → { is_correct, answer, points, lời giải + căn cứ + hiểu sai }
//
// SECURITY:
// - Hạt giống do máy chủ chọn từ kho (lô đã duyệt), KHÔNG nhận hạt giống / đáp án từ client.
// - Câu gửi đi không có đáp án, mã hiểu sai, lời giải (publicYieldQuestion). Đáp án + lời giải chỉ trả về SAU khi câu
//   đã được trả lời hoặc hết giờ.
// - Câu dựng lại từ hạt giống phải trùng mã băm + đáp án trong kho (bảng quy tắc / engine lệch, kho bị sửa → không chấm).
// - Giờ trả lời tính ở máy chủ. Vé lượt chơi (ticket) chỉ máy chơi giữ; máy chủ lưu bản băm.
// - Deploy với --no-verify-jwt (khách chưa đăng nhập vẫn chơi xếp hạng được, chỉ không lưu điểm).

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";
import { misconceptionByCode } from "../_shared/algo/yield/misconceptions.ts";
import { generateYieldQuestion, publicYieldQuestion, yieldDigest, YIELD_QUESTION_VERSION } from "../_shared/algo/yield/question.ts";
import { RULESET_VERSION } from "../_shared/algo/yield/rules.ts";

const ALLOWED_ORIGINS = parseOrigins(Deno.env.get("ALLOWED_ORIGIN") ?? "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  Vary: "Origin",
};

const Ticket = z.string().regex(/^[0-9a-f]{64}$/);
const Body = z.discriminatedUnion("action", [
  z.object({ action: z.literal("start"), device_id: z.string().uuid(), count: z.union([z.literal(5), z.literal(10)]) }).strict(),
  z.object({ action: z.literal("item"), session_id: z.string().uuid(), ticket: Ticket, idx: z.number().int().min(0).max(19) }).strict(),
  z
    .object({
      action: z.literal("answer"),
      session_id: z.string().uuid(),
      ticket: Ticket,
      idx: z.number().int().min(0).max(19),
      choice: z.number().int().min(0).max(5),
    })
    .strict(),
]);

const KNOWN: Record<string, number> = {
  yield_rate_limited: 429,
  yield_no_questions: 400,
  yield_invalid: 400,
  yield_out_of_order: 409,
  yield_already_answered: 409,
  yield_not_found: 404,
  yield_integrity: 409,
  "not allowed": 403,
};

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

function clientIp(req: Request): string | null {
  const v = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
  return v.trim().slice(0, 64) || null;
}

function fail(error: { message: string; code?: string }) {
  const code = Object.keys(KNOWN).find((k) => error.message.includes(k));
  if (!code) console.error("yield-play rpc failed", error.code);
  return json(code ? KNOWN[code] : 500, { error: code ? code.replace(" ", "_") : "server_error" });
}

interface Item {
  idx: number;
  total: number;
  ruleset: string;
  engine: number;
  seed: number;
  digest: string;
  answer: number;
  deadline_at: string;
  server_now: string;
  answered: boolean;
  choice: number | null;
  is_correct: boolean | null;
  points: number | null;
}

/** Dựng lại câu từ hạt giống và đối chiếu với kho (bảng quy tắc, phiên bản, mã băm, đáp án). */
function rebuild(it: Item) {
  if (it.ruleset !== RULESET_VERSION || it.engine !== YIELD_QUESTION_VERSION) return null;
  const q = generateYieldQuestion(Number(it.seed));
  if (!q || yieldDigest(q) !== it.digest || q.answer !== it.answer) return null;
  return q;
}

Deno.serve(
  withCors(ALLOWED_ORIGINS, async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
    if (!originAllowed(req.headers.get("origin"), ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });

    let body: z.infer<typeof Body>;
    try {
      body = Body.parse(await req.json());
    } catch {
      return json(400, { error: "yield_invalid" });
    }
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

    if (body.action === "start") {
      // Tài khoản (nếu có, đã có hồ sơ) – điểm chỉ lưu cho tài khoản đủ điều kiện (can_save_scores ở SQL)
      let userId: string | null = null;
      const auth = req.headers.get("Authorization") ?? "";
      if (/^Bearer\s+ey/.test(auth)) {
        const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
        const { data } = await userClient.auth.getUser();
        if (data.user && !data.user.is_anonymous) userId = data.user.id;
      }
      if (userId) {
        const { data: prof } = await admin.from("profiles").select("id").eq("id", userId).maybeSingle();
        if (!prof) userId = null;
      }
      const { data, error } = await admin.rpc("yield_session_start", {
        p_user: userId,
        p_device: body.device_id,
        p_ip: clientIp(req),
        p_count: body.count,
        p_ruleset: RULESET_VERSION,
        p_engine: YIELD_QUESTION_VERSION,
      });
      return error ? fail(error) : json(200, data);
    }

    const { data: item, error } = await admin.rpc("yield_session_item", { p_session: body.session_id, p_ticket: body.ticket, p_idx: body.idx });
    if (error) return fail(error);
    const it = item as Item;
    const q = rebuild(it);
    if (!q) {
      console.error("yield-play: dựng lại không khớp kho", it.ruleset, it.engine);
      return json(409, { error: "yield_integrity" });
    }
    const expired = Date.parse(it.server_now) > Date.parse(it.deadline_at);

    // Lời giải + căn cứ + chỗ hiểu sai: CHỈ khi câu đã được trả lời / hết giờ
    const reveal = (res: Record<string, unknown>, choice: number | null) => {
      const m = choice !== null && choice !== q.answer ? misconceptionByCode(q.options[choice]?.misconception ?? "") : undefined;
      return {
        ...res,
        answer: q.answer,
        proof: q.proof,
        basis: q.basis,
        misconception: m ? { name: m.name, fix: m.fix } : null,
        seed: q.seed,
      };
    };

    if (body.action === "item") {
      const base = { idx: it.idx, total: it.total, deadline_at: it.deadline_at, server_now: it.server_now, question: publicYieldQuestion(q) };
      if (!it.answered && !expired) return json(200, base);
      return json(200, {
        ...base,
        result: reveal({ answered: it.answered, choice: it.choice, is_correct: it.is_correct ?? false, points: it.points ?? 0 }, it.choice),
      });
    }

    // answer: chấm bằng đáp án + mã băm DỰNG LẠI từ hạt giống (SQL đối chiếu với kho)
    const { data: res, error: err2 } = await admin.rpc("yield_session_answer", {
      p_session: body.session_id,
      p_ticket: body.ticket,
      p_idx: body.idx,
      p_choice: body.choice,
      p_answer: q.answer,
      p_digest: yieldDigest(q),
    });
    if (err2) return fail(err2);
    return json(200, reveal(res as Record<string, unknown>, body.choice));
  }),
);
