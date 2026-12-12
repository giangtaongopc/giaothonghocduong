// Tra quy tắc trong lời giải của Thuật toán E (dùng cho thư viện ví dụ của luật – lawExamples.ts).
import { CHUONG6 } from "../../supabase/functions/_shared/algo/yield/chuong6.ts";
import { evaluateCase } from "../../supabase/functions/_shared/algo/yield/evaluate.ts";
import type { Basis } from "../../supabase/functions/_shared/algo/yield/rules.ts";
import type { Solution } from "../../supabase/functions/_shared/algo/yield/solve.ts";
import { LAW36, type LawKey } from "@/content/law36";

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

export interface Applied {
  /** Mã quy tắc / tín hiệu. */
  rule: string;
  /** Khoản Luật 36 có trong kho trích nguyên văn (hiện nguyên văn). */
  law: LawKey[];
  /** Căn cứ khác (QCVN 41…) – chỉ hiện tên. */
  other: Basis[];
  /** Xe phải nhường / phải chờ theo quy tắc này. */
  who: string[];
}
/** Luật áp dụng trong lời giải: gom theo quy tắc, theo thứ tự xuất hiện; khoản luật không trùng giữa các nhóm. */
export function appliedLaws(sol: Solution): Applied[] {
  const out: Applied[] = [];
  const seen = new Set<string>();
  const add = (rule: string, basis: readonly Basis[], who: string) => {
    let a = out.find((x) => x.rule === rule);
    if (!a) out.push((a = { rule, law: [], other: [], who: [] }));
    if (!a.who.includes(who)) a.who.push(who);
    for (const b of basis) {
      if (seen.has(b.label)) continue;
      seen.add(b.label);
      if (b.doc === "LUAT36" && b.ref in LAW36) a.law.push(b.ref as LawKey);
      else a.other.push(b);
    }
  };
  for (const w of sol.waiting) add(w.code, w.basis, w.id);
  for (const e of sol.edges) add(e.rule, e.basis, e.yield);
  return out.filter((a) => a.law.length || a.other.length);
}
