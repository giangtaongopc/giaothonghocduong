// Câu "Xe nào đi trước" TỰ SINH cho Chơi nhanh (migration 043, chế độ "yield"): hạt giống NGẪU NHIÊN mỗi lượt → Thuật
// toán E sinh + giải → ảnh chụp câu dạng quick_items (kind 'yield_scene'). Chạy ở Edge Function quick-room (Deno); test
// supabase/tests/quickSources.test.ts dùng lại để kiểm SQL nhận câu.
// SECURITY: đáp án + lời giải nằm trong ảnh chụp lưu ở máy chủ; quick_view chỉ gửi xuống sau khi câu đóng.

import { hashHex } from "../prng.ts";
import { generateYieldQuestion, type YieldQuestion } from "./question.ts";

const IDS = "abcdef";

/** Mức độ khó của Chơi nhanh (1 Dễ · 2 Vừa · 3 Khó) theo độ khó b ước lượng của câu. */
export function yieldLevel(b: number): 1 | 2 | 3 {
  return b < -0.4 ? 1 : b > 0.4 ? 3 : 2;
}

/** uuid ổn định từ phiên bản cách sinh + hạt giống (mã câu cho điểm xếp hạng). */
function uuidOf(q: YieldQuestion): string {
  const h = hashHex(`yield|${q.ruleset}|${q.engine}|${q.seed}`);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export function yieldQuickItem(q: YieldQuestion) {
  return {
    question_id: uuidOf(q),
    kind: "yield_scene" as const,
    content: {
      prompt: q.question,
      scene: { type: "yield", scene: q.scene },
      options: q.options.map((o, i) => ({ id: IDS[i], text: o.text })),
    },
    answer: { choice: IDS[q.answer] },
    explanation: q.proof.join(" "),
    // miss: mã hiểu sai của từng phương án (chỉ ở máy chủ – thống kê 047; quick_view không gửi xuống máy học sinh)
    basis: {
      codes: q.basis.map((b) => ({ doc: b.doc, ref: b.ref, label: b.label })),
      miss: q.options.map((o) => (o.misconception && o.misconception !== "nhieu-thuong" ? o.misconception : "")),
    },
    read_sec: 8,
    answer_sec: 45,
  };
}

/** Sinh n câu khác nhau với hạt giống ngẫu nhiên (đúng mức khó nếu chọn; thiếu thì lấy câu mức gần nhất). */
export function generateYieldItems(n: number, level: 1 | 2 | 3 | null, randomSeed: () => number, maxTries = n * 40) {
  const out: ReturnType<typeof yieldQuickItem>[] = [];
  const spare: ReturnType<typeof yieldQuickItem>[] = [];
  const seen = new Set<string>();
  for (let t = 0; t < maxTries && out.length < n; t++) {
    const q = generateYieldQuestion(randomSeed());
    if (!q) continue;
    const it = yieldQuickItem(q);
    if (seen.has(it.question_id)) continue;
    seen.add(it.question_id);
    if (level === null || yieldLevel(q.difficulty.b) === level) out.push(it);
    else spare.push(it);
  }
  return [...out, ...spare].slice(0, n);
}
