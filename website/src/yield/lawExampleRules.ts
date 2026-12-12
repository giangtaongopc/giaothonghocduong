// Tra quy tắc trong lời giải của Thuật toán E (dùng cho thư viện ví dụ của luật – lawExamples.ts).
import { CHUONG6 } from "../../supabase/functions/_shared/algo/yield/chuong6.ts";
import { evaluateCase } from "../../supabase/functions/_shared/algo/yield/evaluate.ts";
import type { Solution } from "../../supabase/functions/_shared/algo/yield/solve.ts";

/** Mã quy tắc / mã tín hiệu có trong lời giải. */
export function rulesOf(sol: Solution): string[] {
  return [...new Set([...sol.edges.map((e) => e.rule), ...sol.waiting.map((w) => w.code)])];
}

let cache: { so: number; rules: string[] }[] | null = null;
/** Số câu Chương VI bộ 600 câu (máy giải khớp đáp án chính thức) có dùng quy tắc này. */
export function examQuestionsFor(rule: string): number[] {
  cache ??= CHUONG6.map((c) => ({ c, r: evaluateCase(c) }))
    .filter((x) => x.r.match)
    .map((x) => ({ so: x.c.so, rules: rulesOf(x.r.solution) }));
  return cache
    .filter((x) => x.rules.includes(rule))
    .map((x) => x.so)
    .sort((a, b) => a - b);
}
