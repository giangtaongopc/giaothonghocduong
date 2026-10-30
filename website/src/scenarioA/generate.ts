// THUẬT TOÁN A – SINH MỘT TÌNH HUỐNG (đặc tả prompt 1 mục 4.2, prompt 2 mục A5, A8):
//  1) hạt giống → 2) chọn mẫu (nhãn, ưu tiên mẫu ít gặp gần đây) → 3–4) lấy mẫu các lớp, tham số, đặt tác nhân vào khe
//  → 5) CHẠY THỬ NGẦM bằng engine (bất biến + phản chứng) → 6) không đạt thì thử hạt giống kế tiếp (tối đa N lần)
//  → 7) xuất {mã mẫu, hạt giống, phiên bản engine} → 8) thứ tự đáp án đã xáo theo cùng hạt giống.
// Kiểm định mẫu (A8): sinh 1.000 hạt giống/mẫu → tỉ lệ thành công, nguyên nhân thất bại, số biến thể khác nhau, phân bố
// vị trí đáp án đúng, phân bố độ khó, thời gian sinh trung bình. Ngưỡng duyệt mặc định 99%.

import { rngFor } from "../../supabase/functions/_shared/algo/prng.ts";
import {
  ENGINE_VERSION,
  sampleVariant,
  templateHash,
  type SampleFailure,
  type ScenTemplate,
  type ScenVariant,
} from "../../supabase/functions/_shared/algo/scenario.ts";
import { verifyVariant, type Verification } from "./sim";

export interface GenerateOptions {
  /** Số hạt giống thử tối đa (N). */
  maxTries?: number;
  /** Mã băm biến thể học sinh vừa gặp (M mã gần nhất) – trùng thì thử hạt giống kế tiếp (A5). */
  recent?: ReadonlySet<string>;
}

export type FailureCause = SampleFailure | "invariant" | "counterfactual" | "repeat";

export type Generated =
  | { ok: true; variant: ScenVariant; verification: Verification; seed: number; tries: number }
  | { ok: false; tries: number; causes: Partial<Record<FailureCause, number>> };

/** Hạt giống kế tiếp (32 bit, quay vòng). */
export const nextSeed = (seed: number, k = 1): number => (seed + k) >>> 0;

export function generateFrom(t: ScenTemplate, seed: number, opt: GenerateOptions = {}): Generated {
  const n = opt.maxTries ?? 20;
  const causes: Partial<Record<FailureCause, number>> = {};
  const bump = (c: FailureCause) => (causes[c] = (causes[c] ?? 0) + 1);
  for (let k = 0; k < n; k++) {
    const s = nextSeed(seed, k);
    const r = sampleVariant(t, s);
    if (!r.ok) {
      bump(r.reason);
      continue;
    }
    if (opt.recent?.has(r.variant.hash)) {
      bump("repeat");
      continue;
    }
    const ver = verifyVariant(t, r.variant);
    if (!ver.ok) {
      bump(ver.failure as FailureCause);
      continue;
    }
    return { ok: true, variant: r.variant, verification: ver, seed: s, tries: k + 1 };
  }
  return { ok: false, tries: n, causes };
}

/**
 * Chọn mẫu (bước 2): lọc theo nhãn / vai, mẫu gặp càng gần đây trọng số càng nhỏ (ưu tiên mẫu ít gặp), mẫu chứa mã hiểu
 * sai đến hạn ôn được ưu tiên (A7). recent: mã mẫu đã gặp, gần nhất ở CUỐI.
 */
export function pickTemplate(
  templates: readonly ScenTemplate[],
  seed: number,
  opt: { tags?: readonly string[]; recent?: readonly string[]; due?: readonly string[] } = {},
): ScenTemplate | null {
  const pool = templates.filter((t) => !opt.tags?.length || opt.tags.some((g) => t.tags.includes(g)));
  if (pool.length === 0) return null;
  const recent = opt.recent ?? [];
  const weights = pool.map((t) => {
    const last = recent.lastIndexOf(t.id);
    // vừa gặp ở lượt cuối: ×0,1; gặp càng xa càng gần 1
    let w = last < 0 ? 1 : 1 - 0.9 / (recent.length - last);
    if (opt.due?.length && t.options.some((o) => o.misconception && opt.due?.includes(o.misconception))) w *= 4;
    return Math.max(w, 0.01);
  });
  return pool[rngFor(seed, "chon-mau").weightedIndex(weights)];
}

// ---------------------------------------------------------------------------------------------------------------------
// A8. Kiểm định mẫu
// ---------------------------------------------------------------------------------------------------------------------
export interface ValidationReport {
  template: string;
  version: number;
  contentHash: string;
  engine: number;
  /** Các hạt giống from … from + seeds − 1. */
  from: number;
  seeds: number;
  ok: number;
  successRate: number;
  failures: Record<SampleFailure | "invariant" | "counterfactual", number>;
  /** Bất biến bị vi phạm (theo loại) / lựa chọn có kết quả phản chứng sai (vd. "song-song=unclear"). */
  invariantFailures: Record<string, number>;
  counterfactualFailures: Record<string, number>;
  /** Tỉ lệ biến thể bị loại do mô phỏng phản chứng (trên số biến thể đã qua bất biến). */
  counterfactualRejectRate: number;
  /** Số biến thể khác nhau thật sự (số mã băm khác nhau trong các biến thể đạt). */
  distinct: number;
  /** Số lần đáp án đúng nằm ở vị trí 0, 1, 2… */
  answerPositions: number[];
  /** Lệch lớn nhất của vị trí đáp án so với chia đều (tỉ lệ, vd. 0,08 = 8%). */
  answerSkew: number;
  difficulty: { min: number; max: number; mean: number; histogram: { from: number; to: number; n: number }[] };
  /** Kết quả mô phỏng của từng lựa chọn trên các biến thể đã qua bất biến. */
  outcomes: Record<string, { safe: number; danger: number; unclear: number }>;
  avgMs: number;
  maxMs: number;
  threshold: number;
  pass: boolean;
  createdAt: string;
}

export interface ValidateOptions {
  seeds?: number;
  from?: number;
  threshold?: number;
  /** Báo tiến độ (số hạt giống đã chạy). */
  onProgress?: (done: number, total: number) => void;
  /** Mỗi `every` hạt giống thì chờ một nhịp (không treo giao diện khi chạy trong trình duyệt). */
  yieldEvery?: number;
}

const r3 = (x: number) => Math.round(x * 1000) / 1000;

export async function validateTemplate(t: ScenTemplate, o: ValidateOptions = {}): Promise<ValidationReport> {
  const seeds = o.seeds ?? 1000;
  const from = o.from ?? 1;
  const threshold = o.threshold ?? 0.99;
  const failures = { constraint: 0, param: 0, slot: 0, invariant: 0, counterfactual: 0 };
  const invariantFailures: Record<string, number> = {};
  const counterfactualFailures: Record<string, number> = {};
  const outcomes: Record<string, { safe: number; danger: number; unclear: number }> = Object.fromEntries(
    t.options.map((x) => [x.id, { safe: 0, danger: 0, unclear: 0 }]),
  );
  const hashes = new Set<string>();
  const positions = new Array<number>(t.options.length).fill(0);
  const diffs: number[] = [];
  let ok = 0;
  let simulated = 0;
  let ms = 0;
  let maxMs = 0;
  for (let i = 0; i < seeds; i++) {
    const seed = nextSeed(from, i);
    const start = typeof performance !== "undefined" ? performance.now() : 0;
    const r = sampleVariant(t, seed);
    if (!r.ok) failures[r.reason]++;
    else {
      const v = verifyVariant(t, r.variant);
      if (v.failure === "invariant") {
        failures.invariant++;
        for (const x of v.invariants) if (!x.ok) invariantFailures[x.kind] = (invariantFailures[x.kind] ?? 0) + 1;
      } else {
        simulated++;
        for (const run of v.runs) outcomes[run.option][run.outcome]++;
        if (!v.ok) {
          failures.counterfactual++;
          for (const run of v.runs)
            if (run.correct ? run.outcome !== "safe" : run.outcome !== "danger") {
              const k = `${run.option}=${run.outcome}`;
              counterfactualFailures[k] = (counterfactualFailures[k] ?? 0) + 1;
            }
        } else {
          ok++;
          hashes.add(r.variant.hash);
          positions[r.variant.answer]++;
          diffs.push(r.variant.difficulty);
        }
      }
    }
    const el = (typeof performance !== "undefined" ? performance.now() : 0) - start;
    ms += el;
    maxMs = Math.max(maxMs, el);
    if (o.onProgress && (i + 1) % 10 === 0) o.onProgress(i + 1, seeds);
    if (o.yieldEvery && (i + 1) % o.yieldEvery === 0) await new Promise((res) => setTimeout(res, 0));
  }
  const expected = ok / Math.max(1, t.options.length);
  const answerSkew = ok > 0 ? Math.max(...positions.map((n) => Math.abs(n - expected) / expected)) : 1;
  const dMin = diffs.length ? Math.min(...diffs) : 0;
  const dMax = diffs.length ? Math.max(...diffs) : 0;
  const histogram: { from: number; to: number; n: number }[] = [];
  for (let b = -3; b < 3; b += 0.5)
    histogram.push({ from: b, to: b + 0.5, n: diffs.filter((d) => d >= b && (d < b + 0.5 || (b + 0.5 >= 3 && d <= 3))).length });
  const successRate = r3(ok / seeds);
  return {
    template: t.id,
    version: t.version,
    contentHash: templateHash(t),
    engine: ENGINE_VERSION,
    from,
    seeds,
    ok,
    successRate,
    failures,
    invariantFailures,
    counterfactualFailures,
    counterfactualRejectRate: r3(simulated > 0 ? failures.counterfactual / simulated : 0),
    distinct: hashes.size,
    answerPositions: positions,
    answerSkew: r3(answerSkew),
    difficulty: { min: dMin, max: dMax, mean: r3(diffs.reduce((a, b) => a + b, 0) / Math.max(1, diffs.length)), histogram: histogram.filter((h) => h.n > 0) },
    outcomes,
    avgMs: Math.round((ms / seeds) * 10) / 10,
    maxMs: Math.round(maxMs),
    threshold,
    // Đạt: tỉ lệ thành công ≥ ngưỡng và vị trí đáp án gần đều (lệch không quá 25%)
    pass: successRate >= threshold && answerSkew <= 0.25,
    createdAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Kho câu sinh sẵn – phân tầng theo (địa hình × độ khó) để không lệch về một kiểu (A5)
// ---------------------------------------------------------------------------------------------------------------------
export interface BankItem {
  seed: number;
  hash: string;
  /** Vị trí đáp án đúng trong thứ tự hiển thị. */
  answer: number;
  /** Mã lựa chọn của mẫu theo thứ tự hiển thị. */
  options: string[];
  /** Mã hiểu sai theo thứ tự hiển thị ("" = đáp án đúng). */
  misconceptions: string[];
  difficulty: number;
  terrain: string;
  /** Kết quả mô phỏng phản chứng từng lựa chọn (theo thứ tự hiển thị) – chuỗi giải thích lưu kèm câu. */
  explain: { option: string; outcome: string; minGap: number; minTtc: number | null; collisionAt: number | null; hiddenTime: number }[];
}

export interface BankBatch {
  template: string;
  version: number;
  contentHash: string;
  engine: number;
  items: BankItem[];
  /** Số hạt giống đã thử / số biến thể đạt trước khi phân tầng. */
  tried: number;
  candidates: number;
}

export function bankItem(t: ScenTemplate, v: ScenVariant, ver: Verification): BankItem {
  const byId = new Map(ver.runs.map((r) => [r.option, r]));
  return {
    seed: v.seed,
    hash: v.hash,
    answer: v.answer,
    options: v.options.map((o) => o.id),
    misconceptions: v.options.map((o) => t.options.find((x) => x.id === o.id)?.misconception ?? ""),
    difficulty: v.difficulty,
    terrain: String(v.layers["dia-hinh"] ?? ""),
    explain: v.options.map((o) => {
      const r = byId.get(o.id);
      return {
        option: o.id,
        outcome: r?.outcome ?? "unclear",
        minGap: r?.metrics.minGap ?? 0,
        minTtc: r && Number.isFinite(r.metrics.minTtc) ? r.metrics.minTtc : null,
        collisionAt: r?.metrics.collision?.t ?? null,
        hiddenTime: r?.metrics.hiddenTime ?? 0,
      };
    }),
  };
}

export async function buildBank(
  t: ScenTemplate,
  o: { count: number; startSeed: number; maxSeeds?: number; onProgress?: (done: number, total: number) => void; yieldEvery?: number },
): Promise<BankBatch> {
  const maxSeeds = o.maxSeeds ?? o.count * 3;
  const cands: BankItem[] = [];
  const seen = new Set<string>();
  let tried = 0;
  for (let i = 0; i < maxSeeds && cands.length < o.count * 2; i++) {
    tried++;
    const seed = nextSeed(o.startSeed, i);
    const r = sampleVariant(t, seed);
    if (r.ok && !seen.has(r.variant.hash)) {
      const ver = verifyVariant(t, r.variant);
      if (ver.ok) {
        seen.add(r.variant.hash);
        cands.push(bankItem(t, r.variant, ver));
      }
    }
    if (o.onProgress && (i + 1) % 10 === 0) o.onProgress(i + 1, maxSeeds);
    if (o.yieldEvery && (i + 1) % o.yieldEvery === 0) await new Promise((res) => setTimeout(res, 0));
  }
  // tầng: địa hình × độ khó (chia 3 theo phân vị của các ứng viên)
  const sorted = cands.map((c) => c.difficulty).sort((a, b) => a - b);
  const q1 = sorted[Math.floor(sorted.length / 3)] ?? 0;
  const q2 = sorted[Math.floor((2 * sorted.length) / 3)] ?? 0;
  const tier = (d: number) => (d < q1 ? 0 : d < q2 ? 1 : 2);
  const buckets = new Map<string, BankItem[]>();
  for (const c of cands) {
    const k = `${c.terrain}|${tier(c.difficulty)}`;
    if (!buckets.has(k)) buckets.set(k, []);
    (buckets.get(k) as BankItem[]).push(c);
  }
  const keys = [...buckets.keys()].sort();
  const items: BankItem[] = [];
  for (let round = 0; items.length < o.count; round++) {
    let added = false;
    for (const k of keys) {
      const b = buckets.get(k) as BankItem[];
      if (round < b.length && items.length < o.count) {
        items.push(b[round]);
        added = true;
      }
    }
    if (!added) break;
  }
  return { template: t.id, version: t.version, contentHash: templateHash(t), engine: ENGINE_VERSION, items, tried, candidates: cands.length };
}
