// supabase/functions/situation-ai/index.ts
// "Luật chạy được" GĐ4 bước 2 – AI (Gemini) ĐỌC LỜI KỂ TÌNH HUỐNG của học sinh (thẻ "Tình huống của bạn",
// /tu-dung-nga-tu?th=) → dữ liệu có khuôn cố định. AI CHỈ đọc câu, KHÔNG giải luật: thứ tự đi + căn cứ vẫn do Thuật toán E
// tính trên trình duyệt; trang hiện "Máy hiểu là…" để học sinh soát.
//   POST { text, image? } → { ai: { junction, control, light, priority, officer, me, others }, model }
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

const ALLOWED_ORIGINS = parseOrigins(Deno.env.get("ALLOWED_ORIGIN") ?? "");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GEMINI_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const MODEL = (Deno.env.get("GEMINI_MODEL") ?? "gemini-3.5-flash").replace(/[^\w.-]/g, "");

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
// Hành vi thấy rõ – trùng mã với src/yield/behaviors.ts (test behaviors.test.ts kiểm)
const BEHAVIORS = [
  "khong-mu-mo-to",
  "khong-mu-xe-dap-may",
  "dan-hang-ngang",
  "len-phan-duong-di-bo",
  "nguoi-ngoi-sau-sai",
  "vuot-den-do",
  "vuot-lan-nguoc-chieu",
  "di-sai-phan-duong",
  "di-bo-vuot-phan-cach",
] as const;
const WHO = [...KINDS, "nguoi-di-bo"] as const;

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
    behaviors: z
      .array(z.object({ code: z.enum(BEHAVIORS), who: z.enum(WHO) }))
      .max(8)
      .default([]),
  })
  .strip();

const S = (e: readonly string[]) => ({ type: "STRING", enum: [...e] });
const SCHEMA = {
  type: "OBJECT",
  properties: {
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
    yieldScene: { type: "BOOLEAN" },
    behaviors: { type: "ARRAY", items: { type: "OBJECT", properties: { code: S(BEHAVIORS), who: S(WHO) }, required: ["code", "who"] } },
  },
  required: ["yieldScene", "behaviors", "junction", "control", "light", "priority", "officer", "me", "others"],
};

const SYSTEM = `Bạn chuyển lời kể / hình tình huống giao thông của học sinh Việt Nam thành dữ liệu theo khuôn đã cho. KHÔNG giải thích, KHÔNG phán ai đúng sai.
- yieldScene: true CHỈ KHI tình huống là câu hỏi "xe nào đi trước / ai nhường ai" tại nút giao mà người kể là một trong các xe (người kể đang lái, hoặc hình chụp từ chỗ người lái). false nếu hình chụp từ bên ngoài (trên cầu vượt, vỉa hè, camera) mà lời kể không nói người kể đi xe nào ở đó, hoặc tình huống nói về chuyện khác (mũ bảo hiểm, chở người, đi vỉa hè...). Khi false vẫn điền các trường còn lại theo mặc định (nga-tu, khong, others rỗng).
- behaviors: hành vi THẤY RÕ trong hình hoặc được kể rõ, chỉ chọn trong danh sách mã; who là loại xe của người đó ("nguoi-di-bo" nếu đi bộ). "khong-mu-mo-to": người lái / ngồi sau xe máy, xe gắn máy, xe máy điện đầu không có mũ bảo hiểm; "khong-mu-xe-dap-may": tương tự với xe đạp điện; "dan-hang-ngang": từ 2 xe máy trở lên chạy song song ngang nhau; "len-phan-duong-di-bo": xe máy chạy trên vỉa hè / đường đi bộ; "nguoi-ngoi-sau-sai": người ngồi sau mang vác vật cồng kềnh, che ô, bám kéo xe khác, đứng trên yên; "vuot-den-do": CHỈ khi thấy rõ đèn đỏ phía xe đó và xe đã vượt qua vạch dừng; "vuot-lan-nguoc-chieu": xe đang vượt xe khác bằng cách lấn sang phần đường / làn của chiều ngược lại (thấy rõ xe đang vượt ngang xe bị vượt, bánh xe nằm bên kia vạch tim đường); "di-sai-phan-duong": thấy rõ xe chạy ngược chiều / sai làn (không phải đang vượt); "di-bo-vuot-phan-cach": người đi bộ trèo dải phân cách / đu bám xe. Xe đang đứng chờ đèn thì không có hành vi. Không chắc thì KHÔNG ghi. Mỗi mã + loại xe chỉ ghi một lần. Mảng rỗng nếu không thấy gì.
- "me" là người kể (em, con, mình, tôi...). me.known = false nếu người kể không nói đi xe gì (khi đó kind = "xe-dap-dien").
- others: các xe khác được kể; rel là vị trí so với người kể lúc người kể đang tiến vào nút giao: "trai" (bên trái), "phai" (bên phải), "truoc" (trước mặt / đối diện / ngược chiều tới), "sau" (phía sau, cùng hướng). Không bịa xe không được kể.
- move: "thang" (đi thẳng), "trai" (rẽ / quẹo trái), "phai" (rẽ / quẹo phải), "quay-dau".
- junction: "nga-tu" (mặc định), "nga-ba", "vong-xuyen" (vòng xuyến, bùng binh, vòng xoay).
- control: "den" khi có đèn tín hiệu đang hoạt động; đèn hư / đèn tắt / mất điện / đèn vàng nhấp nháy = KHÔNG có tín hiệu ("khong", light "khong"); "uu-tien" khi có biển / đường ưu tiên; "dung-lai" khi có biển STOP; "nguoi" khi có cảnh sát / người điều khiển giao thông; vòng xuyến: "co-bien" nếu nói có biển vòng xuyến, còn lại "khong-bien".
- light: màu đèn phía người kể ("do", "vang", "xanh"), "khong" nếu không có đèn.
- priority: "duong-ban" nếu người kể đi trên đường ưu tiên / đường chính, "duong-cat-ngang" nếu đường cắt ngang là đường ưu tiên, "khong-ro" nếu không nói.
- officer.pose: "a" tay giơ thẳng đứng, "b" dang ngang tay, "c" tay giơ về phía trước, "khong" nếu không có người điều khiển; facing: "ve-phia-ban" nếu quay mặt / lưng về phía người kể, "ngang" nếu đứng nghiêng sang bên, "khong-ro".
- Nếu có HÌNH: người kể là người chụp / người lái nhìn ra từ chỗ của mình (góc nhìn thứ nhất); mũi tên vẽ trên hình là hướng đi; lời kể kèm theo (nếu có) được ưu tiên hơn hình. Chỉ ghi xe thấy rõ trong hình, không đoán xe bị che. Không mô tả người, mặt, biển số xe.
- Từ ngữ: "xe máy" = "mo-to", "xe 50cc" = "xe-gan-may", "taxi" / "ô tô con" / "xe hơi" = "xe-con", "xe cấp cứu" = "xe-cuu-thuong", "xe cứu hoả" = "xe-chua-chay", "xe cảnh sát" = "xe-cong-an".`;

const Body = z
  .object({
    text: z.string().trim().max(500),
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
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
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
                { text: body.text || "Đây là hình tình huống em gặp (em là người nhìn từ chỗ chụp hình)." },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            responseSchema: SCHEMA,
            temperature: 0,
            maxOutputTokens: 8192,
            // hình: suy nghĩ mức thấp – đo 13/12 vẫn đúng câu 584 + hình không đội mũ, nhanh hơn (49 s → 13 s)
            ...(image ? { thinkingConfig: { thinkingLevel: "low" } } : {}),
          },
        }),
      });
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
      return json(200, { ai: parsed.data, model: MODEL });
    } catch (e) {
      console.error("situation-ai failed", (e as Error).name);
      return json(503, { error: "ai_unavailable" });
    } finally {
      clearTimeout(timer);
    }
  }),
);
