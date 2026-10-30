// THUẬT TOÁN E – SUY LUẬN (đặc tả prompt 2 mục E4–E6).
//  1) Pha tín hiệu: xe phải chờ (người điều khiển, đèn đỏ / vàng) không vào thứ tự pha này.
//  2) Mỗi cặp xe được phép: quy tắc "mọi cặp" (xe ưu tiên) áp cho mọi cặp; quy tắc khác chỉ áp cho cặp XUNG ĐỘT quỹ đạo.
//     Duyệt tầng từ cao xuống, tầng đầu tiên kết luận được → cạnh "kẻ nhường → người đi" + mã quy tắc + căn cứ.
//     Xe cùng nhánh: theo hàng chờ (xe trước đi trước – không phải luật nhường đường).
//  3) Cặp xung đột không tầng nào phân định: chấp nhận nếu đồ thị đã xếp được thứ tự BẮC CẦU qua xe khác; nếu không →
//     MƠ HỒ.
//  4) Sắp xếp tô-pô theo lớp (Kahn); còn chu trình → tìm chu trình nhỏ nhất bằng DFS.
//  5) Có chu trình hoặc cặp mơ hồ → "LUẬT KHÔNG ĐỦ XÁC ĐỊNH" (không đoán).
// n ≤ 8 xe, R quy tắc → O(n²·R) + O(n + cạnh).

import { activeRules, waiting, type Basis, type Wait, type YieldRule } from "./rules.ts";
import { conflict, validateScene, type ConflictKind, type Scene, type Vehicle } from "./scene.ts";

export interface Edge {
  /** Xe đi trước. */
  go: string;
  /** Xe phải nhường. */
  yield: string;
  rule: string;
  tier: number;
  text: string;
  basis: readonly Basis[];
}

export type SolveStatus = "ok" | "khong-du-xac-dinh" | "khong-hop-le";

export interface Solution {
  status: SolveStatus;
  /** Thứ tự đi theo lớp (xe cùng lớp đi cùng lượt). */
  layers: string[][];
  waiting: Wait[];
  edges: Edge[];
  /** Cặp xung đột không quy tắc nào phân định và không xếp được bắc cầu. */
  ambiguous: [string, string][];
  cycle: string[] | null;
  errors: string[];
  /** Lời giải thích từng bước. */
  proof: string[];
  /** Mã quy tắc đã dùng (theo thứ tự tầng). */
  rulesUsed: string[];
  conflicts: { a: string; b: string; kind: ConflictKind }[];
}

export interface SolveOptions {
  enable?: readonly string[];
  disable?: readonly string[];
  /** Hiểu sai ở pha tín hiệu (chỉ dùng sinh đáp án nhiễu). */
  ignoreLights?: boolean;
  emergencyObeysLights?: boolean;
  /** Thay bảng quy tắc (kiểm tra đột biến / đáp án nhiễu theo hiểu sai). */
  rules?: readonly YieldRule[];
}

const fill = (t: string, go: Vehicle, y: Vehicle) => t.replaceAll("{di}", go.label).replaceAll("{nhuong}", y.label);

export function solve(scene: Scene, opts: SolveOptions = {}): Solution {
  const empty: Solution = {
    status: "khong-hop-le",
    layers: [],
    waiting: [],
    edges: [],
    ambiguous: [],
    cycle: null,
    errors: [],
    proof: [],
    rulesUsed: [],
    conflicts: [],
  };
  const errors = validateScene(scene);
  if (errors.length) return { ...empty, errors };
  const rules = opts.rules ?? activeRules(opts);

  const waits: Wait[] = [];
  const moving: Vehicle[] = [];
  for (const v of scene.vehicles) {
    const w = waiting(scene, v, opts);
    if (w) waits.push(w);
    else moving.push(v);
  }

  const edges: Edge[] = [];
  const conflicts: Solution["conflicts"] = [];
  const unresolved: [Vehicle, Vehicle][] = [];
  for (let i = 0; i < moving.length; i++)
    for (let j = i + 1; j < moving.length; j++) {
      const a = moving[i];
      const b = moving[j];
      if (a.arm === b.arm) {
        // hàng chờ cùng nhánh: xe trước đi trước
        const qa = a.queue ?? 0;
        const qb = b.queue ?? 0;
        if (qa !== qb) {
          const [go, y] = qa < qb ? [a, b] : [b, a];
          edges.push({ go: go.id, yield: y.id, rule: "HANG-CHO", tier: 0, text: `${y.label} đứng sau ${go.label} trong cùng hàng chờ.`, basis: [] });
        }
        continue;
      }
      const kind = conflict(scene, a, b);
      if (kind !== "khong") conflicts.push({ a: a.id, b: b.id, kind });
      let decided = false;
      for (const r of rules) {
        if (kind === "khong" && !r.allPairs) continue;
        const v = r.decide(scene, a, b);
        if (!v) continue;
        const [go, y] = v === "A" ? [a, b] : [b, a];
        edges.push({ go: go.id, yield: y.id, rule: r.code, tier: r.tier, text: fill(r.text, go, y), basis: r.basis });
        decided = true;
        break;
      }
      if (!decided && kind !== "khong") unresolved.push([a, b]);
    }

  const ids = moving.map((v) => v.id);
  // bắc cầu: cặp chưa phân định có đường đi trong đồ thị không
  const reach = (from: string, to: string) => {
    const seen = new Set<string>([from]);
    const stack = [from];
    while (stack.length) {
      const x = stack.pop()!;
      for (const e of edges)
        if (e.go === x && !seen.has(e.yield)) {
          if (e.yield === to) return true;
          seen.add(e.yield);
          stack.push(e.yield);
        }
    }
    return false;
  };
  const ambiguous: [string, string][] = unresolved.filter(([a, b]) => !reach(a.id, b.id) && !reach(b.id, a.id)).map(([a, b]) => [a.id, b.id]);

  // Kahn theo lớp
  const indeg = new Map(ids.map((id) => [id, 0]));
  for (const e of edges) indeg.set(e.yield, (indeg.get(e.yield) ?? 0) + 1);
  const layers: string[][] = [];
  const left = new Set(ids);
  while (left.size) {
    const layer = ids.filter((id) => left.has(id) && indeg.get(id) === 0);
    if (!layer.length) break;
    layers.push(layer);
    for (const id of layer) {
      left.delete(id);
      for (const e of edges) if (e.go === id) indeg.set(e.yield, (indeg.get(e.yield) ?? 0) - 1);
    }
  }
  const cycle = left.size ? findCycle([...left], edges) : null;

  // xe cùng lớp phải không xung đột chưa phân định: hai xe xung đột cùng lớp = mơ hồ (đã có trong ambiguous)
  const byId = new Map(scene.vehicles.map((v) => [v.id, v]));
  const proof: string[] = [];
  for (const w of waits) proof.push(w.text);
  const used = new Set<string>();
  for (const e of [...edges].sort((x, y) => x.tier - y.tier)) {
    proof.push(e.text);
    used.add(e.rule);
  }
  if (cycle) proof.push(`Các quy tắc tạo thành vòng lặp: ${cycle.map((id) => byId.get(id)?.label ?? id).join(" → ")} – luật không đủ xác định.`);
  for (const [a, b] of ambiguous)
    proof.push(
      `${byId.get(a)?.label} và ${byId.get(b)?.label} có quỹ đạo cắt nhau nhưng không quy tắc nào (có căn cứ) phân định ai đi trước – luật không đủ xác định.`,
    );

  const status: SolveStatus = cycle || ambiguous.length ? "khong-du-xac-dinh" : "ok";
  const tierOf = new Map(rules.map((r) => [r.code, r.tier]));
  return {
    status,
    layers,
    waiting: waits,
    edges,
    ambiguous,
    cycle,
    errors: [],
    proof,
    rulesUsed: [...used].sort((x, y) => (tierOf.get(x) ?? 0) - (tierOf.get(y) ?? 0)),
    conflicts,
  };
}

/** Chu trình nhỏ nhất trong phần đồ thị còn lại (BFS từ từng đỉnh – n nhỏ). */
function findCycle(nodes: string[], edges: Edge[]): string[] {
  let best: string[] | null = null;
  for (const s of nodes) {
    const prev = new Map<string, string>();
    const q = [s];
    const seen = new Set([s]);
    while (q.length) {
      const x = q.shift()!;
      for (const e of edges) {
        if (e.go !== x || !nodes.includes(e.yield)) continue;
        if (e.yield === s) {
          const path = [x];
          while (path[0] !== s) path.unshift(prev.get(path[0])!);
          if (!best || path.length < best.length) best = path;
          q.length = 0;
          break;
        }
        if (!seen.has(e.yield)) {
          seen.add(e.yield);
          prev.set(e.yield, x);
          q.push(e.yield);
        }
      }
    }
  }
  return best ?? nodes;
}

// ---------------------------------------------------------------------------------------------------------------------
// Đọc kết quả theo dạng câu hỏi
// ---------------------------------------------------------------------------------------------------------------------
/** Thứ tự (các nhóm xe) có khớp lời giải không: mọi cạnh "đi trước" phải được tôn trọng; hai xe có cạnh không được chung nhóm. */
export function orderConsistent(sol: Solution, groups: readonly (readonly string[])[]): boolean {
  if (sol.status !== "ok") return false;
  const pos = new Map<string, number>();
  groups.forEach((g, i) => g.forEach((id) => pos.set(id, i)));
  for (const e of sol.edges) {
    const a = pos.get(e.go);
    const b = pos.get(e.yield);
    if (a === undefined || b === undefined) continue;
    if (!(a < b)) return false;
  }
  return true;
}

/** Xe "được đi trước": ở lớp đầu tiên. */
export const goesFirst = (sol: Solution, id: string) => sol.status === "ok" && (sol.layers[0] ?? []).includes(id);
/** Xe "phải nhường đường": có ít nhất một cạnh nhường. */
export const mustYield = (sol: Solution, id: string) => sol.status === "ok" && sol.edges.some((e) => e.yield === id && e.rule !== "HANG-CHO");
/** Xe "đi cuối cùng": ở lớp cuối, một mình. */
export const goesLast = (sol: Solution, id: string) =>
  sol.status === "ok" && sol.layers.length > 1 && sol.layers[sol.layers.length - 1].length === 1 && sol.layers[sol.layers.length - 1][0] === id;
