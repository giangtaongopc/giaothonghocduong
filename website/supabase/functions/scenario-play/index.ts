// supabase/functions/scenario-play/index.ts
// Chế độ XẾP HẠNG của "Tình huống biến đổi" (Thuật toán A – GĐ2, đặc tả mục 6): máy chủ bốc câu từ KHO ĐÃ DUYỆT,
// DỰNG LẠI cảnh từ (mã mẫu, hạt giống, phiên bản engine) bằng cùng bộ code TypeScript thuần với trình duyệt
// (../_shared/algo), chỉ gửi CẢNH để vẽ; đáp án giữ ở máy chủ; chấm khi học sinh trả lời.
//   POST { action: "start", device_id, count }                 → { session_id, ticket, total }
//   POST { action: "item", session_id, ticket, idx }           → { idx, total, deadline_at, server_now, scene } (+ kết quả nếu đã trả lời)
//   POST { action: "answer", session_id, ticket, idx, choice } → { is_correct, answer, points, …, giải thích + căn cứ + hạt giống để phát lại }
//
// SECURITY:
// - Hạt giống do máy chủ chọn từ kho (sinh bằng bộ ngẫu nhiên an toàn), KHÔNG nhận hạt giống / đáp án từ client.
// - Cảnh gửi đi không có đáp án, hạt giống, mã mẫu, mã lựa chọn (publicScene). Đáp án, giải thích, hạt giống chỉ trả về
//   SAU khi câu đã được trả lời hoặc hết giờ.
// - Đáp án dựng lại từ hạt giống phải trùng đáp án trong kho (engine lệch / kho bị sửa → không chấm).
// - Giờ trả lời tính ở máy chủ. Vé lượt chơi (ticket) chỉ máy chơi giữ; máy chủ lưu bản băm.
// - Deploy với --no-verify-jwt (khách chưa đăng nhập vẫn luyện xếp hạng được, chỉ không lưu điểm).

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";
import { ENGINE_VERSION, publicScene, sampleVariant } from "../_shared/algo/scenario.ts";
import { templateById } from "../_shared/algo/templates/index.ts";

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
  scen_rate_limited: 429,
  scen_no_questions: 400,
  scen_invalid: 400,
  scen_out_of_order: 409,
  scen_already_answered: 409,
  scen_not_found: 404,
  scen_integrity: 409,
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
  if (!code) console.error("scenario-play rpc failed", error.code);
  return json(code ? KNOWN[code] : 500, { error: code ? code.replace(" ", "_") : "server_error" });
}

interface Item {
  idx: number;
  total: number;
  template: string;
  version: number;
  engine: number;
  seed: number;
  hash: string;
  answer: number;
  options: string[];
  misconceptions: string[];
  explain: unknown[];
  deadline_at: string;
  server_now: string;
  answered: boolean;
  choice: number | null;
  is_correct: boolean | null;
  points: number | null;
}

/** Dựng lại biến thể từ hạt giống và đối chiếu với kho (mã băm + đáp án + thứ tự lựa chọn). */
function rebuild(it: Item) {
  const t = templateById(it.template, it.version);
  if (!t || it.engine !== ENGINE_VERSION) return null;
  const r = sampleVariant(t, Number(it.seed));
  if (!r.ok || r.variant.hash !== it.hash || r.variant.answer !== it.answer || r.variant.options.map((o) => o.id).join() !== it.options.join()) return null;
  return { t, v: r.variant };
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
      return json(400, { error: "scen_invalid" });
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
      const { data, error } = await admin.rpc("scen_session_start", {
        p_user: userId,
        p_device: body.device_id,
        p_ip: clientIp(req),
        p_count: body.count,
        p_engine: ENGINE_VERSION,
      });
      return error ? fail(error) : json(200, data);
    }

    const { data: item, error } = await admin.rpc("scen_session_item", { p_session: body.session_id, p_ticket: body.ticket, p_idx: body.idx });
    if (error) return fail(error);
    const it = item as Item;
    const built = rebuild(it);
    if (!built) {
      console.error("scenario-play: dựng lại không khớp kho", it.template, it.version, it.engine);
      return json(409, { error: "scen_integrity" });
    }
    const { t, v } = built;
    const expired = Date.parse(it.server_now) > Date.parse(it.deadline_at);

    // Kết quả + lời giải thích: CHỈ khi câu đã được trả lời / hết giờ
    const reveal = async (res: Record<string, unknown>) => {
      const { data: prov } = await admin.rpc("legal_public_provisions", { p_codes: t.provisions });
      return {
        ...res,
        answer: it.answer,
        lesson: t.lesson,
        explain: v.options.map((o, k) => ({
          text: o.text,
          explain: t.options.find((x) => x.id === o.id)?.explain ?? "",
          correct: k === it.answer,
          sim: it.explain[k] ?? null,
        })),
        provisions: prov ?? [],
        provision_codes: t.provisions,
        // để máy học sinh tự chạy lại mô phỏng phản chứng ("nếu bạn chọn B thì…")
        replay: { template: t.id, version: t.version, seed: v.seed },
      };
    };

    if (body.action === "item") {
      const base = { idx: it.idx, total: it.total, deadline_at: it.deadline_at, server_now: it.server_now, scene: publicScene(v) };
      if (!it.answered && !expired) return json(200, base);
      return json(200, {
        ...base,
        result: await reveal({ answered: it.answered, choice: it.choice, is_correct: it.is_correct ?? false, points: it.points ?? 0 }),
      });
    }

    // answer: chấm bằng đáp án DỰNG LẠI từ hạt giống (SQL đối chiếu với kho)
    const { data: res, error: err2 } = await admin.rpc("scen_session_answer", {
      p_session: body.session_id,
      p_ticket: body.ticket,
      p_idx: body.idx,
      p_choice: body.choice,
      p_answer: v.answer,
    });
    if (err2) return fail(err2);
    return json(200, await reveal(res as Record<string, unknown>));
  }),
);
