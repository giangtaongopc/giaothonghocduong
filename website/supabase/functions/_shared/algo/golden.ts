// Mã băm kiểm tra "CÙNG HẠT GIỐNG RA CÙNG TÌNH HUỐNG" giữa các môi trường chạy (nghiệm thu GĐ2): Node (Vitest),
// Deno (Edge Function), trình duyệt (Chrome…). Mỗi môi trường tính goldenDigests() rồi so với golden.json (tạo một lần
// trên Node). Thuần TypeScript, không phụ thuộc engine giao thông.

import { hashHex, rngFor, sequenceDigest } from "./prng.ts";
import { canonicalJson, publicScene, sampleVariant } from "./scenario.ts";
import { TEMPLATES } from "./templates/index.ts";
import { generateYieldQuestion, YIELD_QUESTION_VERSION } from "./yield/question.ts";
import { RULESET_VERSION } from "./yield/rules.ts";

export const GOLDEN_SEEDS = 200;

export function goldenDigests(): Record<string, string> {
  const out: Record<string, string> = {};
  // T0.4: 10.000 số 32 bit đầu tiên của vài hạt giống / luồng
  for (const seed of [1, 2026, 4294967295, "chuoi-hat-giong"]) out[`prng:${seed}`] = sequenceDigest(seed, "kiem-tra", 10000);
  // Hàm lấy mẫu: số thực, chuẩn cắt cụt (ln / cos tự tính), trọng số (tìm nhị phân + alias), xáo trộn
  const r = rngFor(7, "ham-lay-mau");
  const xs: string[] = [];
  const big = Array.from({ length: 100 }, (_, i) => 1 + (i % 7));
  for (let i = 0; i < 2000; i++) {
    xs.push(String(r.range(-5, 5)), String(r.truncNormal(25, 4, 18, 32)), String(r.weightedIndex([1, 2, 0, 3])), String(r.weightedIndex(big)));
    if (i % 100 === 0) xs.push(r.shuffle([0, 1, 2, 3, 4, 5, 6, 7]).join(""));
  }
  out["lay-mau"] = hashHex(xs.join(","));
  // Thuật toán A: biến thể (cả đáp án) và cảnh công khai của từng mẫu, hạt giống 1…GOLDEN_SEEDS
  for (const t of TEMPLATES) {
    const all: string[] = [];
    const scenes: string[] = [];
    for (let seed = 1; seed <= GOLDEN_SEEDS; seed++) {
      const s = sampleVariant(t, seed);
      all.push(s.ok ? canonicalJson(s.variant) : `loi:${s.reason}`);
      if (s.ok) scenes.push(canonicalJson(publicScene(s.variant)));
    }
    out[`mau:${t.id}@${t.version}`] = hashHex(all.join("\n"));
    out[`canh:${t.id}@${t.version}`] = hashHex(scenes.join("\n"));
  }
  // Thuật toán E: câu hỏi nhường đường (cảnh, đáp án, phương án nhiễu, lời giải), hạt giống 1…GOLDEN_SEEDS
  const qs: string[] = [];
  for (let seed = 1; seed <= GOLDEN_SEEDS; seed++) qs.push(canonicalJson(generateYieldQuestion(seed)));
  out[`nhuong-duong@${YIELD_QUESTION_VERSION}/${RULESET_VERSION}`] = hashHex(qs.join(String.fromCharCode(10)));
  return out;
}

/** So với bảng mã chuẩn: danh sách khoá lệch (rỗng = khớp hết). */
export function compareGolden(expected: Readonly<Record<string, string>>, got: Readonly<Record<string, string>> = goldenDigests()): string[] {
  const keys = new Set([...Object.keys(expected), ...Object.keys(got)]);
  return [...keys].filter((k) => expected[k] !== got[k]).sort();
}
