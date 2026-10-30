// THUẬT TOÁN E – CHẤM BỘ KIỂM TRA CHÍNH THỨC (đặc tả E9): giải cảnh, chọn phương án khớp lời giải, so với đáp án.
// Phương án "thứ tự": khớp nếu tôn trọng mọi cạnh "đi trước" (orderConsistent); nhiều phương án cùng khớp thì lấy phương
// án có các nhóm TRÙNG ĐÚNG các lớp của lời giải; vẫn không duy nhất → máy không chọn được (mơ hồ giữa các phương án).

import type { OfficialCase } from "./chuong6.ts";
import { goesFirst, goesLast, mustYield, orderConsistent, solve, type SolveOptions, type Solution } from "./solve.ts";

export type CaseCause = "khop" | "khong-du-xac-dinh" | "khac-dap-an" | "nhieu-phuong-an";

export interface CaseResult {
  so: number;
  pick: number | null;
  answer: number;
  match: boolean;
  cause: CaseCause;
  solution: Solution;
}

const sameLayers = (sol: Solution, groups: readonly (readonly string[])[]) =>
  sol.layers.length === groups.length && sol.layers.every((l, i) => l.length === groups[i].length && l.every((id) => groups[i].includes(id)));

export function pickOption(c: OfficialCase, sol: Solution): number | null | "nhieu" {
  // câu "được đi / phải dừng" chỉ hỏi pha tín hiệu (ai được phép đi) – không cần xếp được thứ tự giữa các xe được đi
  const phaseOnly = c.ask === "duoc-di" || c.ask === "phai-dung";
  if (sol.status === "khong-hop-le" || (sol.status !== "ok" && !phaseOnly)) return null;
  let ok: number[] = [];
  c.options.forEach((o, i) => {
    if (c.ask === "thu-tu") {
      if (o.groups && orderConsistent(sol, o.groups)) ok.push(i);
      return;
    }
    if (c.ask === "phai-dung") {
      const stop = sol.waiting.map((w) => w.id).sort();
      if (JSON.stringify([...(o.set ?? [])].sort()) === JSON.stringify(stop)) ok.push(i);
      return;
    }
    if (c.ask === "duoc-di") {
      const go = c.scene.vehicles
        .filter((v) => !sol.waiting.some((w) => w.id === v.id))
        .map((v) => v.id)
        .sort();
      if (JSON.stringify([...(o.set ?? [])].sort()) === JSON.stringify(go)) ok.push(i);
      return;
    }
    const id = o.vehicle!;
    const hit = c.ask === "di-truoc" ? goesFirst(sol, id) && sol.layers[0].length === 1 : c.ask === "nhuong" ? mustYield(sol, id) : goesLast(sol, id);
    if (hit) ok.push(i);
  });
  if (ok.length > 1 && c.ask === "thu-tu") {
    const exact = ok.filter((i) => sameLayers(sol, c.options[i].groups!));
    if (exact.length) ok = exact;
  }
  if (ok.length === 1) return ok[0];
  return ok.length ? "nhieu" : null;
}

export function evaluateCase(c: OfficialCase, opts: SolveOptions = {}): CaseResult {
  const solution = solve(c.scene, opts);
  const p = pickOption(c, solution);
  const pick = typeof p === "number" ? p : null;
  const cause: CaseCause = pick === c.answer ? "khop" : solution.status !== "ok" ? "khong-du-xac-dinh" : p === "nhieu" ? "nhieu-phuong-an" : "khac-dap-an";
  return { so: c.so, pick, answer: c.answer, match: pick === c.answer, cause, solution };
}

export function evaluateAll(cases: readonly OfficialCase[], opts: SolveOptions = {}): CaseResult[] {
  return cases.map((c) => evaluateCase(c, opts));
}
