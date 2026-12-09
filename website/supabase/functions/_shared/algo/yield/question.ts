// THUẬT TOÁN E – SINH CÂU HỎI (đặc tả E8 + 5.6): hạt giống → cảnh ngẫu nhiên → E giải → CHỈ giữ cảnh luật xác định được
// đáp án duy nhất, có ít nhất một xung đột thật → phương án nhiễu theo hiểu sai (E7) → xáo phương án → độ khó.
// Tất định: cùng hạt giống ra cùng câu (Node, Deno, trình duyệt). Không Math.random.

import { hashHex, rngFor, type Seed } from "../prng.ts";
import { canonicalJson } from "../scenario.ts";
import { sampleYieldScene, type GenOptions } from "./generate.ts";
import { MISCONCEPTIONS } from "./misconceptions.ts";
import { RULESET_VERSION, type Basis } from "./rules.ts";
import type { Scene } from "./scene.ts";
import { orderConsistent, solve, type Solution } from "./solve.ts";

/** Phiên bản cách sinh câu E (đổi cách lấy mẫu / phương án thì tăng). */
// v2 (30/10/2026): biển R.122 ghi đúng căn cứ, thêm 3 hiểu sai – câu v1 trong kho không còn dựng lại khớp mã băm.
export const YIELD_QUESTION_VERSION = 2;

export type YieldAsk = "thu-tu" | "di-truoc" | "duoc-di";

export interface YieldOption {
  text: string;
  /** thu-tu: các nhóm xe đi cùng lượt; di-truoc: một xe; duoc-di: tập xe được đi. */
  groups?: string[][];
  vehicle?: string;
  set?: string[];
  /** Mã hiểu sai tạo ra phương án này (null: đáp án đúng; "nhieu-thuong": hoán vị ngẫu nhiên). */
  misconception: string | null;
}

export interface YieldQuestion {
  engine: number;
  ruleset: string;
  seed: string;
  tries: number;
  scene: Scene;
  ask: YieldAsk;
  question: string;
  options: YieldOption[];
  answer: number;
  proof: string[];
  basis: Basis[];
  difficulty: { b: number; features: Record<string, number> };
}

export const QUESTION: Record<YieldAsk, string> = {
  "thu-tu": "Theo hướng mũi tên, thứ tự các xe đi như thế nào là đúng quy tắc giao thông?",
  "di-truoc": "Theo hướng mũi tên, xe nào được quyền đi trước?",
  "duoc-di": "Theo hướng mũi tên và tín hiệu, những xe nào được đi ngay?",
};

const LETTERS = "ABCDEFGH";

function relabel(s: Scene): Scene {
  return { ...s, vehicles: s.vehicles.map((v, i) => ({ ...v, label: `${v.label.replace(/ \d+$/, "")} (${LETTERS[i]})` })) };
}

const keyOf = (o: Pick<YieldOption, "groups" | "vehicle" | "set">) =>
  o.groups ? o.groups.map((g) => [...g].sort().join("+")).join(">") : o.vehicle ? `v:${o.vehicle}` : `s:${[...(o.set ?? [])].sort().join("+")}`;

function optionOf(ask: YieldAsk, sol: Solution, scene: Scene): Omit<YieldOption, "text" | "misconception"> | null {
  if (sol.status !== "ok") return null;
  if (ask === "thu-tu") return sol.layers.length ? { groups: sol.layers.map((l) => [...l]) } : null;
  if (ask === "di-truoc") return sol.layers[0]?.length === 1 ? { vehicle: sol.layers[0][0] } : null;
  const waiting = new Set(sol.waiting.map((w) => w.id));
  return { set: scene.vehicles.filter((v) => !waiting.has(v.id)).map((v) => v.id) };
}

function textOf(o: Omit<YieldOption, "text" | "misconception">, scene: Scene): string {
  const name = (id: string) => scene.vehicles.find((v) => v.id === id)?.label ?? id;
  if (o.groups) return o.groups.map((g) => g.map(name).join(" + ")).join(", ") + ".";
  if (o.vehicle) return name(o.vehicle) + ".";
  return o.set?.length ? o.set.map(name).join(", ") + "." : "Không xe nào.";
}

export interface QuestionOptions extends GenOptions {
  maxTries?: number;
  /** Số phương án (3 hoặc 4). */
  nOptions?: number;
}

export function generateYieldQuestion(seed: Seed, opt: QuestionOptions = {}): YieldQuestion | null {
  const maxTries = opt.maxTries ?? 40;
  const nOpt = opt.nOptions ?? 4;
  for (let k = 0; k < maxTries; k++) {
    const sub = `${seed}#${k}`;
    const scene = relabel(sampleYieldScene(sub, opt));
    const sol = solve(scene);
    if (sol.status !== "ok") continue;
    const real = sol.edges.filter((e) => e.rule !== "HANG-CHO");
    const moving = scene.vehicles.length - sol.waiting.length;
    if (!real.length && !sol.waiting.length) continue;
    const r = rngFor(sub, "e:cau");
    const ask: YieldAsk = sol.waiting.length && moving >= 1 && r.next() < 0.5 ? "duoc-di" : moving >= 3 ? "thu-tu" : "di-truoc";
    if (ask !== "duoc-di" && (moving < 2 || !real.length)) continue;
    const right = optionOf(ask, sol, scene);
    if (!right) continue;
    if (ask === "thu-tu" && sol.layers.length < 2) continue;

    const seen = new Set([keyOf(right)]);
    const opts: YieldOption[] = [{ ...right, text: textOf(right, scene), misconception: null }];
    for (const m of r.shuffle([...MISCONCEPTIONS])) {
      if (opts.length >= nOpt) break;
      const wrong = optionOf(ask, solve(scene, m.options()), scene);
      if (!wrong) continue;
      const kk = keyOf(wrong);
      if (seen.has(kk)) continue;
      // nhiễu "thứ tự" không được vô tình cũng đúng (tôn trọng mọi cạnh của lời giải đúng)
      if (wrong.groups && orderConsistent(sol, wrong.groups)) continue;
      seen.add(kk);
      opts.push({ ...wrong, text: textOf(wrong, scene), misconception: m.code });
    }
    // thiếu phương án → nhiễu thường (hoán vị / xe khác / tập khác), đánh dấu "nhieu-thuong"
    const ids = scene.vehicles.map((v) => v.id);
    for (let guard = 0; opts.length < nOpt && guard < 60; guard++) {
      let cand: Omit<YieldOption, "text" | "misconception">;
      if (ask === "thu-tu") {
        const flat = r.shuffle(sol.layers.flat());
        cand = { groups: flat.map((id) => [id]) };
        if (orderConsistent(sol, cand.groups!)) continue;
      } else if (ask === "di-truoc") {
        const others = ids.filter((id) => !seen.has(`v:${id}`) && !sol.waiting.some((w) => w.id === id));
        if (!others.length) break;
        cand = { vehicle: r.pick(others) };
      } else cand = { set: ids.filter(() => r.next() < 0.5) };
      const kk = keyOf(cand);
      if (seen.has(kk)) continue;
      seen.add(kk);
      opts.push({ ...cand, text: textOf(cand, scene), misconception: "nhieu-thuong" });
    }
    if (opts.length < Math.min(3, nOpt) && !(ask === "di-truoc" && opts.length >= 2)) continue;

    const order = r.shuffle(opts.map((_, i) => i));
    const options = order.map((i) => opts[i]);
    const tiers = new Set(real.map((e) => e.tier));
    const features = {
      xe: scene.vehicles.length,
      tang: tiers.size,
      chuoi: sol.layers.length,
      xeUuTien: scene.vehicles.some((v) => v.emergency) ? 1 : 0,
      phaiCho: sol.waiting.length ? 1 : 0,
      vongXuyen: scene.kind === "vong-xuyen" ? 1 : 0,
    };
    // độ khó tiên nghiệm (thang Rasch, hiệu chỉnh tiếp bằng Elo khi có lượt làm)
    const b =
      -1.2 +
      0.35 * (features.xe - 2) +
      0.4 * (features.tang - 1) +
      0.25 * (features.chuoi - 2) +
      0.3 * features.xeUuTien +
      0.2 * features.phaiCho +
      0.3 * features.vongXuyen;
    const basis = new Map<string, Basis>();
    for (const e of [...sol.edges, ...sol.waiting]) for (const x of e.basis) basis.set(`${x.doc}:${x.ref}`, x);
    return {
      engine: YIELD_QUESTION_VERSION,
      ruleset: RULESET_VERSION,
      seed: String(seed),
      tries: k + 1,
      scene,
      ask,
      question: QUESTION[ask],
      options,
      answer: options.findIndex((o) => o.misconception === null),
      proof: sol.proof,
      basis: [...basis.values()],
      difficulty: { b: Math.round(b * 100) / 100, features },
    };
  }
  return null;
}

/** Bản gửi xuống máy học sinh ở chế độ xếp hạng / giải đấu: chỉ cảnh + câu hỏi + chữ phương án (không đáp án, không mã
 * hiểu sai, không lời giải). */
// SECURITY: đáp án đúng KHÔNG gửi xuống client trước khi câu đóng – máy chủ dựng lại câu từ hạt giống để chấm.
export function publicYieldQuestion(q: YieldQuestion) {
  return { engine: q.engine, ruleset: q.ruleset, scene: q.scene, ask: q.ask, question: q.question, options: q.options.map((o) => o.text) };
}

/** Mã băm toàn bộ câu (cảnh, phương án, đáp án, lời giải) – kho câu lưu để máy chủ đối chiếu khi dựng lại từ hạt giống. */
export function yieldDigest(q: YieldQuestion): string {
  return hashHex(canonicalJson(q));
}

/** Một dòng kho câu sinh sẵn (migration 041): mã hiểu sai "nhiễu thường" / đáp án đúng ghi rỗng (không đưa vào ôn tập). */
export function yieldBankItem(q: YieldQuestion) {
  return {
    seed: Number(q.seed),
    digest: yieldDigest(q),
    ask: q.ask,
    answer: q.answer,
    misconceptions: q.options.map((o) => (o.misconception && o.misconception !== "nhieu-thuong" ? o.misconception : "")),
    difficulty: Math.max(-3, Math.min(3, q.difficulty.b)),
  };
}
