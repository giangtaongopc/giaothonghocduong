// supabase/functions/situation-ai/index.ts
// "Luật chạy được" GĐ4 bước 2 – AI (Gemini) ĐỌC LỜI KỂ TÌNH HUỐNG của học sinh (thẻ "Tình huống của bạn",
// /mo-phong-tinh-huong-giao-thong?th=) → dữ liệu có khuôn cố định. AI CHỈ đọc câu, KHÔNG giải luật: thứ tự đi + căn cứ vẫn do Thuật toán E
// tính trên trình duyệt; trang hiện "Máy hiểu là…" để học sinh soát.
//   POST { text, lang?, image? } → { ai: { seen, findings, explain, ask, yieldScene, junction, control, light, priority, officer, me, others }, model }
//   findings[].laws = mã điều / khoản / điểm trong danh mục _shared/law36Rules.json (máy chủ bỏ mã lạ); web hiện nguyên văn
//   từ danh mục, AI không viết lại chữ luật. seen / what / explain / ask viết theo ngôn ngữ trang (lang).
//   image = { mime, data (base64) } – ảnh chụp tình huống (trình duyệt đã thu nhỏ ≤ 1024 px + vẽ lại để bỏ GPS / EXIF).
//
// SECURITY / CHI PHÍ:
// - Khoá GEMINI_API_KEY chỉ nằm trong secret của Edge Function, không bao giờ gửi về trình duyệt.
// - Giới hạn lượt ở máy chủ (migration 081 ai_situation_take): mỗi máy (bản băm IP + muối) 20 lượt/giờ, toàn hệ thống
//   1500 lượt/ngày. Không lưu câu học sinh gõ, không lưu IP thô.
// - Ảnh: chỉ JPEG / PNG / WEBP (kiểm chữ ký đầu tệp), ≤ 600 KB, KHÔNG lưu; giới hạn riêng 5 ảnh / giờ mỗi máy.
// - Đầu vào 0–500 ký tự (có ảnh) hoặc 5–500 (chỉ chữ); đầu ra của AI ép theo responseSchema (danh sách giá trị cố định) rồi kiểm lại bằng zod – lệch
//   khuôn thì trả lỗi, trang lùi về bộ đọc từ khoá.
// - Deploy với --no-verify-jwt (khách chưa đăng nhập cũng dùng được); chặn tên miền lạ bằng ALLOWED_ORIGIN.

import { createClient } from "npm:@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { originAllowed, parseOrigins, withCors } from "../_shared/cors.ts";
import { checkImage } from "../_shared/imageInput.ts";
import { isRuleId, promptText, type RuleUnit } from "../_shared/law36Prompt.ts";
import RULES from "../_shared/law36Rules.json" with { type: "json" };

const ALLOWED_ORIGINS = parseOrigins(Deno.env.get("ALLOWED_ORIGIN") ?? "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GEMINI_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const MODEL = (Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash").replace(/[^\w.-]/g, "");
// Mẫu chính hết lượt (gói miễn phí của Google: 20 lượt/ngày mỗi mẫu) → thử mẫu nhẹ hơn, hạn mức riêng
const FALLBACK = (Deno.env.get("GEMINI_FALLBACK_MODEL") ?? "gemini-3.5-flash-lite").replace(/[^\w.-]/g, "");

const cors = {
  "Access-Control-Allow-Origin": ALLOWED_ORIGINS[0] ?? "",
  "Access-Control-Allow-Headers": "authorization, content-type, apikey, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  Vary: "Origin",
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const KINDS = [
  "xe-dap",
  "xe-dap-dien",
  "xich-lo",
  "xe-may-dien",
  "xe-gan-may",
  "mo-to",
  "xe-con",
  "xe-buyt",
  "xe-khach",
  "xe-tai",
  "xe-bon",
  "xe-container",
  "xe-chua-chay",
  "xe-cong-an",
  "xe-quan-su",
  "xe-cuu-thuong",
] as const;
const MOVES = ["thang", "trai", "phai", "quay-dau"] as const;
const RELS = ["trai", "phai", "truoc", "sau"] as const;
const WHO = [...KINDS, "nguoi-di-bo", "khac"] as const;
const LANG_NAME = { vi: "tiếng Việt", en: "English", zh: "简体中文", ja: "日本語", ko: "한국어" } as const;

// Danh mục điều / khoản / điểm Luật 36 (đã áp Luật 118/2025) – AI chỉ được chọn mã trong đây; web hiện nguyên văn từ tệp này.
const UNITS = (RULES as { units: Record<string, RuleUnit> }).units;
const LAW_TEXT = promptText(UNITS);

const cut = (n: number) => z.string().transform((s) => s.trim().slice(0, n));
const Out = z
  .object({
    junction: z.enum(["nga-tu", "nga-ba", "vong-xuyen"]),
    control: z.enum(["khong", "den", "uu-tien", "dung-lai", "nguoi", "co-bien", "khong-bien"]),
    light: z.enum(["do", "vang", "xanh", "khong"]),
    priority: z.enum(["duong-ban", "duong-cat-ngang", "khong-ro"]),
    officer: z.object({ pose: z.enum(["a", "b", "c", "khong"]), facing: z.enum(["ve-phia-ban", "ngang", "khong-ro"]) }),
    me: z.object({ kind: z.enum(KINDS), move: z.enum(MOVES), known: z.boolean() }),
    others: z.array(z.object({ kind: z.enum(KINDS), rel: z.enum(RELS), move: z.enum(MOVES) })).max(10),
    yieldScene: z.boolean().default(true),
    seen: cut(400).default(""),
    findings: z
      .array(
        z.object({
          what: cut(160),
          who: z.enum(WHO),
          laws: z.array(z.string()).transform((a) => [...new Set(a.filter((id) => isRuleId(UNITS, id)))].slice(0, 3)),
        }),
      )
      .transform((a) => a.filter((f) => f.what && f.laws.length).slice(0, 4))
      .default([]),
    explain: cut(700).default(""),
    ask: z
      .object({ question: cut(160), options: z.array(cut(40)).transform((a) => a.filter(Boolean).slice(0, 4)) })
      .transform((q) => (q.question && q.options.length >= 2 ? q : null))
      .nullable()
      .default(null),
  })
  .strip();

const S = (e: readonly string[]) => ({ type: "STRING", enum: [...e] });
const SCHEMA = {
  type: "OBJECT",
  properties: {
    seen: { type: "STRING" },
    yieldScene: { type: "BOOLEAN" },
    findings: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { what: { type: "STRING" }, who: S(WHO), laws: { type: "ARRAY", items: { type: "STRING" } } },
        required: ["what", "who", "laws"],
      },
    },
    explain: { type: "STRING" },
    ask: {
      type: "OBJECT",
      properties: { question: { type: "STRING" }, options: { type: "ARRAY", items: { type: "STRING" } } },
      required: ["question", "options"],
    },
    junction: S(["nga-tu", "nga-ba", "vong-xuyen"]),
    control: S(["khong", "den", "uu-tien", "dung-lai", "nguoi", "co-bien", "khong-bien"]),
    light: S(["do", "vang", "xanh", "khong"]),
    priority: S(["duong-ban", "duong-cat-ngang", "khong-ro"]),
    officer: {
      type: "OBJECT",
      properties: { pose: S(["a", "b", "c", "khong"]), facing: S(["ve-phia-ban", "ngang", "khong-ro"]) },
      required: ["pose", "facing"],
    },
    me: { type: "OBJECT", properties: { kind: S(KINDS), move: S(MOVES), known: { type: "BOOLEAN" } }, required: ["kind", "move", "known"] },
    others: { type: "ARRAY", items: { type: "OBJECT", properties: { kind: S(KINDS), rel: S(RELS), move: S(MOVES) }, required: ["kind", "rel", "move"] } },
  },
  required: ["seen", "yieldScene", "findings", "explain", "ask", "junction", "control", "light", "priority", "officer", "me", "others"],
};

const SYSTEM = `Bạn giúp học sinh Việt Nam 11–15 tuổi hiểu luật giao thông từ lời kể / hình tình huống. Trả về dữ liệu đúng khuôn.

PHẦN 1 – Nhìn và hiểu (viết bằng ngôn ngữ được yêu cầu trong tin nhắn):
- seen: 1–3 câu tả khách quan cảnh: loại đường, làn / vạch kẻ, đèn, biển, các xe và hướng đi. KHÔNG tả mặt, quần áo, tuổi, giới tính hay biển số xe; không phán xét người.
- findings: các hành vi / tình huống liên quan tới quy định trong DANH MỤC LUẬT bên dưới (vi phạm thấy rõ, hoặc điều luật đang áp dụng cho tình huống). what: 1 câu ngắn tả hành vi; who: loại xe của người đó ("nguoi-di-bo" nếu đi bộ, "khac" nếu khác); laws: 1–3 mã trong ngoặc vuông của DANH MỤC (vd "D14_K3") có chữ NÓI TRỰC TIẾP về hành vi đó. Chỉ dùng mã có trong danh mục, không tự đặt mã. Không chắc thì không ghi; mảng rỗng nếu không thấy gì liên quan.
- explain: 2–4 câu giải thích dễ hiểu vì sao các điều luật đó áp dụng, nói như thầy cô với học sinh. Không nêu mức phạt tiền, không trích thêm luật ngoài danh mục, không khẳng định chắc chắn điều hình không cho thấy. Nếu tình huống là hỏi xe nào đi trước ở nút giao thì không tự xếp thứ tự (máy tính sẽ tính) – chỉ nói nhắc chung.
- ask: nếu có MỘT điều chưa chắc làm thay đổi kết luận (vd đường hai chiều hay một chiều; đèn màu gì; bạn đi xe gì; vạch liền hay đứt) thì hỏi 1 câu ngắn với 2–4 lựa chọn trả lời ngắn; nếu đã đủ rõ thì question = "" và options = [].

PHẦN 2 – Dữ liệu nút giao (để máy tính dựng ngã tư 3D, giữ nguyên mã tiếng Việt):
- yieldScene: true CHỈ KHI tình huống là câu hỏi "xe nào đi trước / ai nhường ai" tại nút giao mà người kể là một trong các xe (người kể đang lái, hoặc hình chụp từ chỗ người lái). false nếu hình chụp từ bên ngoài (trên cầu vượt, vỉa hè, camera) mà lời kể không nói người kể đi xe nào ở đó, hoặc tình huống nói về chuyện khác (mũ bảo hiểm, chở người, vượt xe, đi vỉa hè...). Khi false vẫn điền các trường còn lại theo mặc định (nga-tu, khong, others rỗng).
- "me" là người kể (em, con, mình, tôi...). me.known = false nếu người kể không nói đi xe gì (khi đó kind = "xe-dap-dien").
- others: các xe khác được kể; rel là vị trí so với người kể lúc người kể đang tiến vào nút giao: "trai" (bên trái), "phai" (bên phải), "truoc" (trước mặt / đối diện / ngược chiều tới), "sau" (phía sau, cùng hướng). Không bịa xe không được kể.
- move: "thang" (đi thẳng), "trai" (rẽ / quẹo trái), "phai" (rẽ / quẹo phải), "quay-dau".
- junction: "nga-tu" (mặc định), "nga-ba", "vong-xuyen" (vòng xuyến, bùng binh, vòng xoay).
- control: "den" khi có đèn tín hiệu đang hoạt động; đèn hư / đèn tắt / mất điện / đèn vàng nhấp nháy = KHÔNG có tín hiệu ("khong", light "khong"); "uu-tien" khi có biển / đường ưu tiên; "dung-lai" khi có biển STOP; "nguoi" khi có cảnh sát / người điều khiển giao thông; vòng xuyến: "co-bien" nếu nói có biển vòng xuyến, còn lại "khong-bien".
- light: màu đèn phía người kể ("do", "vang", "xanh"), "khong" nếu không có đèn.
- priority: "duong-ban" nếu người kể đi trên đường ưu tiên / đường chính, "duong-cat-ngang" nếu đường cắt ngang là đường ưu tiên, "khong-ro" nếu không nói.
- officer.pose: "a" tay giơ thẳng đứng, "b" dang ngang tay, "c" tay giơ về phía trước, "khong" nếu không có người điều khiển; facing: "ve-phia-ban" nếu quay mặt / lưng về phía người kể, "ngang" nếu đứng nghiêng sang bên, "khong-ro".
- Nếu có HÌNH: người kể là người chụp / người lái nhìn ra từ chỗ của mình (góc nhìn thứ nhất) trừ khi hình rõ ràng chụp từ bên ngoài; mũi tên vẽ trên hình là hướng đi; lời kể kèm theo (nếu có) được ưu tiên hơn hình. Chỉ ghi xe thấy rõ trong hình, không đoán xe bị che.
- Từ ngữ: "xe máy" = "mo-to", "xe 50cc" = "xe-gan-may", "taxi" / "ô tô con" / "xe hơi" = "xe-con", "xe cấp cứu" = "xe-cuu-thuong", "xe cứu hoả" = "xe-chua-chay", "xe cảnh sát" = "xe-cong-an".

DANH MỤC LUẬT (Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15, đã cập nhật Luật 118/2025/QH15; mỗi đoạn có mã trong ngoặc vuông):
${LAW_TEXT}`;

const Body = z
  .object({
    text: z.string().trim().max(500),
    lang: z.enum(["vi", "en", "zh", "ja", "ko"]).default("vi"),
    image: z
      .object({ mime: z.enum(["image/jpeg", "image/png", "image/webp"]), data: z.string().max(820_000) })
      .strict()
      .optional(),
  })
  .strict()
  .refine((b) => !!b.image || b.text.length >= 5);

function clientIp(req: Request): string {
  const v = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "";
  return v.trim().slice(0, 64) || "khong-ro";
}
async function sha256(s: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(
  withCors(ALLOWED_ORIGINS, async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
    if (req.method !== "POST") return json(405, { error: "method_not_allowed" });
    if (!originAllowed(req.headers.get("origin"), ALLOWED_ORIGINS)) return json(403, { error: "forbidden_origin" });
    if (!GEMINI_KEY) return json(503, { error: "ai_unavailable" });

    let body: z.infer<typeof Body>;
    try {
      body = Body.parse(await req.json());
    } catch {
      return json(400, { error: "ai_invalid" });
    }

    // giới hạn lượt (bản băm IP + muối lấy từ khoá máy chủ – không lưu IP thô)
    const admin = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });
    let image: { mime: string; data: string } | null = null;
    if (body.image) {
      const c = checkImage(body.image);
      if ("error" in c) return json(400, { error: c.error });
      image = c;
    }
    // ảnh tốn ~10 lần câu chữ → khoá riêng, 5 lượt / giờ mỗi máy
    const key = await sha256(`situation-ai${image ? "-img" : ""}|${SERVICE_KEY.slice(-24)}|${clientIp(req)}`);
    const { data: lim, error: limErr } = await admin.rpc("ai_situation_take", { p_key: key, p_per_hour: image ? 5 : 20, p_per_day: 1500 });
    if (limErr) {
      console.error("situation-ai rate rpc failed", limErr.code);
      return json(503, { error: "ai_unavailable" });
    }
    if (!lim?.ok) return json(429, { error: "ai_rate_limited", reason: lim?.reason ?? "per_key" });

    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), image ? 110_000 : 30_000);
    try {
      const ask = (model: string) =>
        fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          signal: ctl.signal,
          headers: { "x-goog-api-key": GEMINI_KEY, "content-type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM }] },
            contents: [
              {
                role: "user",
                parts: [
                  ...(image ? [{ inline_data: { mime_type: image.mime, data: image.data } }] : []),
                  { text: (body.text || "Đây là hình tình huống em gặp.") + `\n\n(Viết seen, findings.what, explain, ask bằng ${LANG_NAME[body.lang]}.)` },
                ],
              },
            ],
            generationConfig: {
              responseMimeType: "application/json",
              responseSchema: SCHEMA,
              temperature: 0,
              maxOutputTokens: 8192,
              // suy nghĩ mức thấp – đo 13/12 vẫn đúng câu 584 + hình không đội mũ, nhanh hơn nhiều (49 s → 13 s)
              thinkingConfig: { thinkingLevel: "low" },
            },
          }),
        });
      let model = MODEL;
      let r = await ask(model);
      // hết lượt (429) hoặc Google quá tải (5xx) → thử mẫu dự phòng
      if ((r.status === 429 || r.status >= 500) && FALLBACK && FALLBACK !== MODEL) r = await ask((model = FALLBACK));
      if (r.status === 429) return json(429, { error: "ai_rate_limited", reason: "quota" });
      if (!r.ok) {
        console.error("situation-ai gemini status", r.status);
        return json(503, { error: "ai_unavailable" });
      }
      const j = await r.json();
      // Gemini 3.x tính cả phần "suy nghĩ" vào maxOutputTokens → để rộng; câu trả lời cụt (MAX_TOKENS) coi là đọc hỏng
      const cand = j?.candidates?.[0];
      const raw = (cand?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
      let out: unknown = null;
      try {
        out = JSON.parse(raw);
      } catch {
        console.error("situation-ai bad json", cand?.finishReason ?? "?");
        return json(502, { error: "ai_bad_output" });
      }
      const parsed = Out.safeParse(out);
      if (!parsed.success) return json(502, { error: "ai_bad_output" });
      return json(200, { ai: parsed.data, model });
    } catch (e) {
      console.error("situation-ai failed", (e as Error).name);
      return json(503, { error: "ai_unavailable" });
    } finally {
      clearTimeout(timer);
    }
  }),
);
