// THUẬT TOÁN A – MẪU TÌNH HUỐNG + BIẾN THỂ CÓ HẠT GIỐNG: phần LẤY MẪU (đặc tả prompt 2 mục A1, A2, A3, A5, A6 và
// bước 8 "xáo thứ tự đáp án" của mục 4.2). Máy chỉ đổi CẢNH (địa hình, khe vị trí, tác nhân phụ, môi trường, tham số
// số học); câu hỏi, đáp án, giải thích, mã căn cứ lấy NGUYÊN từ mẫu đã duyệt.
//
// Phần kiểm chứng bằng mô phỏng (A4: chạy engine giao thông, bất biến, phản chứng) nằm ở src/scenarioA/sim.ts – cần
// engine + hình học tầm nhìn tài xế nên chỉ chạy ở trình duyệt và Node. Phần ở đây thuần dữ liệu + PRNG → Edge Function
// (Deno) dựng lại ĐÚNG cảnh và đáp án từ (mã mẫu, hạt giống, phiên bản engine) để chấm.
//
// Mỗi lớp lựa chọn dùng một luồng PRNG riêng (rngFor(hạt giống, tên lớp)) → thêm lớp / thêm phương án không làm lệch
// các lớp khác của cùng hạt giống. Mẫu là DỮ LIỆU (không chứa hàm) → băm được nội dung để duyệt theo phiên bản.

import { hashHex, rngFor, type Rng } from "./prng.ts";
import {
  approachDir,
  approachPoint,
  dimsOf,
  DIR_VEC,
  DIRS,
  frameToWorld,
  laneIdOf,
  PEDESTRIAN_SPOTS,
  relativeApproach,
  sAtLine,
  type ActorType,
  type Approach,
  type Dir,
  type HeavyKind,
} from "./maps.ts";

/** Phiên bản engine sinh cảnh – đổi cách lấy mẫu / mô phỏng thì tăng số này (câu cũ trong kho không phát nữa). */
export const ENGINE_VERSION = 1;

export type BasisType = "law" | "official_advice" | "safety_skill";
export type PlayerRole = "motorbike" | "truck-driver";
export type Turn = "straight" | "left" | "right";

// ---------------------------------------------------------------------------------------------------------------------
// Cấu trúc mẫu (A1)
// ---------------------------------------------------------------------------------------------------------------------

/** Tham chiếu một số: hằng số, tên tham số, hoặc tham số × hệ số + hằng (+ một tham số khác). */
export type ParamRef = number | string | { param: string; scale?: number; add?: number; plus?: string };

/** Điều kiện trên một lớp: giá trị đã chọn thuộc danh sách (lớp nhiều giá trị: có ít nhất một giá trị thuộc). */
export interface LayerCond {
  layer: string;
  in: readonly string[];
}

export interface LayerValue {
  id: string;
  label: string;
  weight: number;
  /** Đóng góp vào đặc trưng độ khó (A6), vd. { "tam-nhin": 0.4 }. */
  f?: Readonly<Record<string, number>>;
}

export interface LayerSpec {
  /** Tên lớp = tên luồng PRNG. */
  name: string;
  label: string;
  /** "one": chọn một giá trị; "subset": chọn một nhóm (tác nhân phụ). */
  kind: "one" | "subset";
  values: readonly LayerValue[];
  /** Lớp "subset": số phần tử [ít nhất, nhiều nhất]. */
  count?: readonly [number, number];
  /** Lớp này không tính vào mã băm biến thể (vd. hướng xoay cả cảnh). */
  noHash?: boolean;
}

/** Ràng buộc cứng: cặp cấm (không được đồng thời a và b); kéo theo / miền phụ thuộc (if ⇒ then). */
export type HardConstraint = { kind: "forbid"; a: LayerCond; b: LayerCond; note: string } | { kind: "imply"; if: LayerCond; then: LayerCond; note: string };

/** Ràng buộc mềm: khi `when` đúng thì nhân trọng số của giá trị `value` ở lớp `layer` với `factor`. */
export interface SoftConstraint {
  when: LayerCond;
  layer: string;
  value: string;
  factor: number;
  note: string;
}

export interface ParamSpec {
  name: string;
  label: string;
  unit: string;
  dist: "uniform" | "truncnorm";
  min: number;
  max: number;
  mean?: number;
  sd?: number;
  /** Làm tròn giá trị tới bội số này (để hiển thị và lưu gọn). */
  step: number;
  /** Bậc làm tròn khi băm biến thể (A5) – thô hơn step; 0 = không tính vào mã băm. */
  bin: number;
  /** Khoảng / giá trị trung bình riêng khi điều kiện lớp đúng (vd. trời mưa xe chạy chậm hơn). */
  overrides?: readonly { when: LayerCond; min?: number; max?: number; mean?: number }[];
}

/** Ràng buộc liên tham số: Σ hệ số × tích các tham số (op) vế phải – vd. t_q − t_xi_nhan ≥ 1,5. */
export interface ParamConstraint {
  note: string;
  terms: readonly { coef: number; vars: readonly string[] }[];
  op: ">=" | "<=";
  rhs: number;
}

export interface LaneRef {
  approach: Approach;
  index: 1 | 2 | 3;
}

/** Vị trí cản trước lúc t = 0: cách vạch dừng `toLine` m, hoặc lệch `offset` m (dương = phía trước) so với tác nhân khác. */
export type FrontRef = { toLine: ParamRef } | { from: string; offset: ParamRef };

/** Lệch ngang (m, dương = bên phải tim làn): số / tham số, hoặc tra theo giá trị của một lớp. */
export type LateralRef = ParamRef | { layer: string; map: Readonly<Record<string, number>> };

export interface ReactSpec {
  /** Thời gian phản ứng (s) từ lúc thấy vật cản sắp va chạm tới lúc phanh. */
  delay: number;
  /** Mức phanh khi phản ứng (m/s²). */
  decel: number;
}

/** Hành vi tới lúc đặt câu hỏi (và của tác nhân không phải người chơi suốt cảnh). */
export type BehaviorSpec =
  /**
   * Chạy theo đường của mình (đi thẳng / rẽ theo `turn`), giảm tốc trước khúc cua, bám xe phía trước (IDM).
   * perceive "seen": xe lớn CHỈ phản ứng với xe mà tài xế nhìn thấy (isVisibleToDriver) – xe trong vùng mù coi như không có.
   * react: thời gian phản ứng + mức phanh với vật cản mới xuất hiện trước mặt.
   */
  | { kind: "drive"; perceive: "seen" | "all"; react?: ReactSpec }
  /** Chạy song song: giữ nguyên lệch dọc so với `target` (vd. học sinh đang chạy cạnh xe tải). */
  | { kind: "pace"; target: string; react?: ReactSpec }
  /** Đứng yên (chờ đèn đỏ, xe đỗ). */
  | { kind: "stopped" }
  /** Người đi bộ đứng chờ trên vỉa hè. */
  | { kind: "static" };

/** Chính sách hành vi của người chơi SAU lúc hỏi – mô phỏng phản chứng cho từng lựa chọn (A4.3). */
export type PolicySpec =
  /** Giảm tốc, giữ sau đuôi `target` ít nhất `gap` m. */
  | { kind: "yield-behind"; target: string; gap: number; decel: number }
  /** Chạy song song: giữ nguyên lệch dọc so với `target`. */
  | { kind: "pace"; target: string }
  /** Tăng tốc thêm dv km/h. */
  | { kind: "speed-up"; dv: number; accel: number }
  /** Giữ nguyên hành vi đang có (vd. tài xế cứ thế rẽ). */
  | { kind: "continue" }
  /** Chuyển hướng nhanh hơn dv km/h. */
  | { kind: "turn-faster"; dv: number }
  /** Dừng trước vạch, chờ `watch` đi qua khỏi chỗ giao cắt ít nhất `clear` m rồi mới đi. */
  | { kind: "wait-clear"; watch: string; clear: number; decel: number };

export interface OptionSpec {
  id: string;
  text: string;
  correct?: boolean;
  /** Mã hiểu sai (lựa chọn sai) – ôn tập Leitner theo mã này (A7). */
  misconception?: string;
  explain: string;
  policy: PolicySpec;
}

export interface ActorSpec {
  id: string;
  /** Vai trò trong tình huống (mô tả), vd. "xe_lon_re_phai". */
  role: string;
  type: ActorType;
  player?: boolean;
  lane: LaneRef;
  front: FrontRef;
  u?: LateralRef;
  /** Tốc độ lúc t = 0 (km/h). */
  speed: ParamRef;
  turn: Turn;
  /** Bật xi nhan theo hướng rẽ từ lúc này (s); không có = không bật. */
  signalAt?: ParamRef;
  behavior: BehaviorSpec;
  label: string;
}

/** Một chỗ có thể đặt tác nhân phụ (khe): làn + khoảng vị trí, hoặc chỗ đứng trên vỉa hè. */
export type SlotSpec =
  | { lane: LaneRef; toLine: readonly [number, number]; u?: number }
  | { lane: LaneRef; near: string; offset: readonly [number, number]; u?: number }
  | { spot: string };

export interface DistractorSpec {
  id: string;
  label: string;
  type: ActorType;
  /** Tốc độ (km/h) – [min, max] lấy đều. */
  speed: readonly [number, number];
  turn: Turn;
  behavior: BehaviorSpec;
  slots: readonly SlotSpec[];
}

export type InvariantSpec =
  /** Lúc hỏi, `who` nằm trong vùng tài xế `driver` không thấy (isVisibleToDriver) – allowConvex: thấy qua gương cầu lồi vẫn tính. */
  | { kind: "hidden-at-tq"; who: string; driver: string; allowConvex: boolean }
  /** Không có va chạm nào trước lúc hỏi. */
  | { kind: "no-collision-before-tq" }
  /** Xi nhan của `who` đã bật ít nhất `min` giây trước lúc hỏi (đủ thời gian phản ứng). */
  | { kind: "signal-lead"; who: string; min: number }
  /** Lúc hỏi, cản trước của `who` còn cách vạch dừng ít nhất `min` m (chưa bắt đầu rẽ). */
  | { kind: "before-line-at-tq"; who: string; min: number }
  /** Lúc hỏi, thân `a` cách thân `b` không quá `max` m (tình huống đang diễn ra sát nhau). */
  | { kind: "near-at-tq"; a: string; b: string; max: number }
  /** Tác nhân phụ không che khuất `target` trong góc nhìn người chơi lúc hỏi. */
  | { kind: "not-occluded"; target: string };

export interface ScenTemplate {
  id: string;
  version: number;
  title: string;
  /** Bài học chính. */
  lesson: string;
  role: PlayerRole;
  heavy: HeavyKind;
  tags: readonly string[];
  basisType: BasisType;
  /** Mã căn cứ trong Kho căn cứ pháp lý (CC-…) – nguyên văn hiện cho học sinh khi đã đối chiếu. */
  provisions: readonly string[];
  question: string;
  options: readonly OptionSpec[];
  /** Tác nhân bắt buộc (actors_required). */
  actors: readonly ActorSpec[];
  /** Kho tác nhân phụ gây nhiễu – lớp "tac-nhan" chọn trong kho này. */
  distractors: readonly DistractorSpec[];
  /** Theo THỨ TỰ PHỤ THUỘC: địa hình → khe vị trí → tác nhân → môi trường. */
  layers: readonly LayerSpec[];
  params: readonly ParamSpec[];
  constraints: { hard: readonly HardConstraint[]; soft: readonly SoftConstraint[]; params: readonly ParamConstraint[] };
  sim: {
    /** Lúc dừng hình để hỏi (s). */
    tq: ParamRef;
    /** Chạy tiếp sau lúc hỏi chừng này giây (mô phỏng phản chứng). */
    horizon: number;
    player: string;
    hazard: string;
  };
  invariants: readonly InvariantSpec[];
  /** Ngưỡng an toàn / nguy hiểm của mô phỏng phản chứng (khoảng hở thân xe m, thời gian tới va chạm s). */
  verdict: { safeGap: number; dangerGap: number; safeTtc: number; dangerTtc: number };
  /** Độ khó tiên nghiệm d = bias + Σ β·f (thang logit). */
  difficulty: { bias: number; beta: Readonly<Record<string, number>> };
  /** Lớp hướng đi của người chơi (xoay cả cảnh). */
  dirLayer: string;
}

// ---------------------------------------------------------------------------------------------------------------------
// Biến thể (đầu ra)
// ---------------------------------------------------------------------------------------------------------------------

export type ResolvedBehavior =
  | { kind: "drive"; perceive: "seen" | "all"; react: ReactSpec | null }
  | { kind: "pace"; target: string; react: ReactSpec | null }
  | { kind: "stopped" }
  | { kind: "static" };

export interface VariantActor {
  id: string;
  label: string;
  role: "player" | "hazard" | "actor" | "distractor";
  type: ActorType;
  /** Làn đi vào (null: người đi bộ). */
  lane: string | null;
  /** Cản trước dọc làn (m). */
  s: number;
  u: number;
  /** Tốc độ lúc t = 0 (m/s). */
  v: number;
  turn: Turn;
  /** Bật xi nhan theo hướng rẽ từ lúc này (s); null = không bật. */
  signalAt: number | null;
  behavior: ResolvedBehavior;
  /** Người đi bộ: vị trí thế giới. */
  x?: number;
  y?: number;
}

export interface VariantOption {
  /** Mã lựa chọn trong mẫu – KHÔNG gửi cho học sinh ở chế độ xếp hạng (xem publicScene). */
  id: string;
  text: string;
}

export interface ScenVariant {
  engine: number;
  template: string;
  version: number;
  seed: number;
  heavy: HeavyKind;
  role: PlayerRole;
  dir: Dir;
  layers: Record<string, string | string[]>;
  params: Record<string, number>;
  actors: VariantActor[];
  tq: number;
  horizon: number;
  question: string;
  /** Thứ tự hiển thị (đã xáo bằng luồng "xao-dap-an"). */
  options: VariantOption[];
  /** Vị trí đáp án đúng trong `options`. */
  answer: number;
  /** Mã băm biến thể (A5) – rời rạc hoá các lựa chọn và tham số chính. */
  hash: string;
  features: Record<string, number>;
  /** Độ khó tiên nghiệm (logit). */
  difficulty: number;
}

export type SampleFailure = "constraint" | "param" | "slot";

export type SampleResult = { ok: true; variant: ScenVariant } | { ok: false; reason: SampleFailure; detail: string };

export interface SampleOptions {
  /** Số lần quay lui tối đa khi một lớp hết giá trị hợp lệ (A2, mặc định 3). */
  backtracks?: number;
  /** Số lần lấy lại bộ tham số khi vi phạm ràng buộc liên tham số. */
  paramTries?: number;
  /** Số lần thử hoán vị khác khi đặt tác nhân phụ vào khe (A3, K). */
  slotTries?: number;
}

// ---------------------------------------------------------------------------------------------------------------------
// Tiện ích
// ---------------------------------------------------------------------------------------------------------------------
type Assign = Record<string, string | string[]>;

function condMatch(c: LayerCond, a: Assign): boolean | undefined {
  const v = a[c.layer];
  if (v === undefined) return undefined;
  return Array.isArray(v) ? v.some((x) => c.in.includes(x)) : c.in.includes(v);
}

/** Phép gán (một phần) có vi phạm ràng buộc cứng nào không – chỉ xét ràng buộc mà mọi lớp liên quan đã có giá trị. */
function violates(hard: readonly HardConstraint[], a: Assign): string | null {
  for (const h of hard) {
    if (h.kind === "forbid") {
      if (condMatch(h.a, a) === true && condMatch(h.b, a) === true) return h.note;
    } else if (condMatch(h.if, a) === true && condMatch(h.then, a) === false) {
      return h.note;
    }
  }
  return null;
}

function decimals(step: number): number {
  const s = String(step);
  const i = s.indexOf(".");
  return i < 0 ? 0 : s.length - i - 1;
}

/** Làm tròn tới bội số của step (toFixed theo đặc tả ECMAScript → giống nhau trên mọi máy). */
export function roundTo(x: number, step: number): number {
  if (step <= 0) return x;
  return Number((Math.round(x / step) * step).toFixed(decimals(step)));
}

export function resolveRef(ref: ParamRef, params: Readonly<Record<string, number>>): number {
  if (typeof ref === "number") return ref;
  if (typeof ref === "string") {
    const v = params[ref];
    if (v === undefined) throw new Error(`Không có tham số ${ref}`);
    return v;
  }
  const v = params[ref.param];
  if (v === undefined) throw new Error(`Không có tham số ${ref.param}`);
  const plus = ref.plus === undefined ? 0 : params[ref.plus];
  if (plus === undefined) throw new Error(`Không có tham số ${ref.plus}`);
  return v * (ref.scale ?? 1) + (ref.add ?? 0) + plus;
}

const KMH = 1 / 3.6;

// ---------------------------------------------------------------------------------------------------------------------
// A2. Lấy mẫu các lớp – kiểm tra tiến (forward checking) + quay lui
// ---------------------------------------------------------------------------------------------------------------------

/** Trọng số sau ràng buộc mềm. */
function softWeights(layer: LayerSpec, soft: readonly SoftConstraint[], a: Assign): number[] {
  return layer.values.map((v) => {
    let w = v.weight;
    for (const s of soft) if (s.layer === layer.name && s.value === v.id && condMatch(s.when, a) === true) w *= s.factor;
    return w;
  });
}

/** Lớp "one": các giá trị không vi phạm ràng buộc cứng với phần đã gán. */
function oneDomain(layer: LayerSpec, hard: readonly HardConstraint[], a: Assign): LayerValue[] {
  return layer.values.filter((v) => violates(hard, { ...a, [layer.name]: v.id }) === null);
}

/**
 * Lớp "subset": giá trị bị loại (có mặt là vi phạm) và các nhóm bắt buộc (phải có ít nhất một giá trị của nhóm).
 * Xét từng ràng buộc có lớp này ở một vế, vế còn lại đã có giá trị.
 */
function subsetRules(layer: LayerSpec, hard: readonly HardConstraint[], a: Assign): { excluded: Set<string>; required: string[][] } {
  const excluded = new Set<string>();
  const required: string[][] = [];
  for (const h of hard) {
    if (h.kind === "forbid") {
      if (h.a.layer === layer.name && condMatch(h.b, a) === true) h.a.in.forEach((x) => excluded.add(x));
      if (h.b.layer === layer.name && condMatch(h.a, a) === true) h.b.in.forEach((x) => excluded.add(x));
    } else {
      if (h.then.layer === layer.name && condMatch(h.if, a) === true) required.push([...h.then.in]);
      if (h.if.layer === layer.name && condMatch(h.then, a) === false) h.if.in.forEach((x) => excluded.add(x));
    }
  }
  return { excluded, required };
}

function subsetFeasible(layer: LayerSpec, hard: readonly HardConstraint[], a: Assign): boolean {
  const { excluded, required } = subsetRules(layer, hard, a);
  const free = layer.values.filter((v) => !excluded.has(v.id) && v.weight > 0);
  if (required.some((g) => !g.some((id) => free.some((v) => v.id === id)))) return false;
  const [lo] = layer.count ?? [0, layer.values.length];
  return free.length >= Math.max(lo, 0);
}

function sampleSubset(layer: LayerSpec, rng: Rng, hard: readonly HardConstraint[], soft: readonly SoftConstraint[], a: Assign): string[] | null {
  const { excluded, required } = subsetRules(layer, hard, a);
  const weights = softWeights(layer, soft, a);
  const free = layer.values.map((v, i) => ({ id: v.id, w: excluded.has(v.id) ? 0 : weights[i] })).filter((x) => x.w > 0);
  const [lo, hi] = layer.count ?? [0, layer.values.length];
  const chosen: string[] = [];
  // mỗi nhóm bắt buộc: chọn một giá trị (theo trọng số) nếu chưa có
  for (const g of required) {
    if (chosen.some((id) => g.includes(id))) continue;
    const cand = free.filter((x) => g.includes(x.id) && !chosen.includes(x.id));
    if (cand.length === 0) return null;
    chosen.push(cand[rng.weightedIndex(cand.map((x) => x.w))].id);
  }
  const maxN = Math.min(hi, free.length);
  const minN = Math.max(lo, chosen.length);
  if (minN > maxN) return null;
  const k = minN + rng.int(maxN - minN + 1);
  while (chosen.length < k) {
    const cand = free.filter((x) => !chosen.includes(x.id));
    chosen.push(cand[rng.weightedIndex(cand.map((x) => x.w))].id);
  }
  // thứ tự theo khai báo (không phụ thuộc thứ tự rút) → mã băm ổn định
  const order = layer.values.map((v) => v.id);
  chosen.sort((x, y) => order.indexOf(x) - order.indexOf(y));
  return violates(hard, { ...a, [layer.name]: chosen }) === null ? chosen : null;
}

/** Mọi lớp phía sau còn ít nhất một giá trị hợp lệ (kiểm tra tiến). */
function forwardOk(layers: readonly LayerSpec[], from: number, hard: readonly HardConstraint[], a: Assign): boolean {
  for (let j = from; j < layers.length; j++) {
    const L = layers[j];
    if (L.kind === "one" ? oneDomain(L, hard, a).filter((v) => v.weight > 0).length === 0 : !subsetFeasible(L, hard, a)) return false;
  }
  return true;
}

export function sampleLayers(t: ScenTemplate, seed: number, maxBacktracks = 3): { ok: true; assign: Assign } | { ok: false; detail: string } {
  const layers = t.layers;
  const { hard, soft } = t.constraints;
  const rngs = layers.map((L) => rngFor(seed, `lop:${L.name}`));
  const assign: Assign = {};
  const tried: Set<string>[] = layers.map(() => new Set());
  let backtracks = 0;
  let i = 0;
  while (i < layers.length) {
    const L = layers[i];
    let picked: string | string[] | null = null;
    if (L.kind === "one") {
      const weights = softWeights(L, soft, assign);
      // các giá trị còn hợp lệ, chưa thử, và để lại miền khác rỗng cho các lớp sau
      for (;;) {
        const dom = oneDomain(L, hard, assign).filter((v) => !tried[i].has(v.id));
        const cand = dom.map((v) => ({ v, w: weights[L.values.indexOf(v)] })).filter((x) => x.w > 0);
        if (cand.length === 0) break;
        const v = cand[rngs[i].weightedIndex(cand.map((x) => x.w))].v;
        tried[i].add(v.id);
        if (forwardOk(layers, i + 1, hard, { ...assign, [L.name]: v.id })) {
          picked = v.id;
          break;
        }
      }
    } else {
      for (let k = 0; k < 8 && picked === null; k++) {
        const sub = sampleSubset(L, rngs[i], hard, soft, assign);
        if (sub && forwardOk(layers, i + 1, hard, { ...assign, [L.name]: sub })) picked = sub;
      }
    }
    if (picked !== null) {
      assign[L.name] = picked;
      i++;
      continue;
    }
    // miền rỗng → quay lui một lớp
    if (i === 0 || backtracks >= maxBacktracks) return { ok: false, detail: `Lớp "${L.name}" hết giá trị hợp lệ` };
    backtracks++;
    tried[i].clear();
    i--;
    delete assign[layers[i].name];
  }
  return { ok: true, assign };
}

// ---------------------------------------------------------------------------------------------------------------------
// A2.2 Tham số số học
// ---------------------------------------------------------------------------------------------------------------------
function paramBounds(p: ParamSpec, a: Assign): { min: number; max: number; mean: number } {
  let min = p.min;
  let max = p.max;
  let mean = p.mean ?? (p.min + p.max) / 2;
  for (const o of p.overrides ?? []) {
    if (condMatch(o.when, a) !== true) continue;
    if (o.min !== undefined) min = o.min;
    if (o.max !== undefined) max = o.max;
    if (o.mean !== undefined) mean = o.mean;
  }
  return { min, max, mean };
}

function paramConstraintOk(c: ParamConstraint, p: Readonly<Record<string, number>>): boolean {
  let lhs = 0;
  for (const t of c.terms) {
    let m = t.coef;
    for (const v of t.vars) {
      const x = p[v];
      if (x === undefined) throw new Error(`Ràng buộc "${c.note}": không có tham số ${v}`);
      m *= x;
    }
    lhs += m;
  }
  return c.op === ">=" ? lhs >= c.rhs - 1e-9 : lhs <= c.rhs + 1e-9;
}

export function sampleParams(
  t: ScenTemplate,
  seed: number,
  a: Assign,
  tries = 40,
): { ok: true; params: Record<string, number> } | { ok: false; detail: string } {
  const rngs = t.params.map((p) => rngFor(seed, `tham-so:${p.name}`));
  let last = "";
  for (let k = 0; k < tries; k++) {
    const params: Record<string, number> = {};
    t.params.forEach((p, i) => {
      const b = paramBounds(p, a);
      const x = p.dist === "uniform" ? rngs[i].range(b.min, b.max) : rngs[i].truncNormal(b.mean, p.sd ?? (b.max - b.min) / 4, b.min, b.max);
      params[p.name] = Math.min(b.max, Math.max(b.min, roundTo(x, p.step)));
    });
    const bad = t.constraints.params.find((c) => !paramConstraintOk(c, params));
    if (!bad) return { ok: true, params };
    last = bad.note;
  }
  return { ok: false, detail: `Không lấy được bộ tham số thoả "${last}"` };
}

// ---------------------------------------------------------------------------------------------------------------------
// A3. Đặt tác nhân vào khe – hình hộp có hướng (OBB 2D) + khoảng hở an toàn
// ---------------------------------------------------------------------------------------------------------------------
export interface Footprint {
  cx: number;
  cy: number;
  /** Hướng trục dọc (đơn vị). */
  fx: number;
  fy: number;
  hl: number;
  hw: number;
}

/** Hai hộp có hướng chồng nhau không (định lý trục phân tách), sau khi nới mỗi hộp thêm `margin`. */
export function footprintsOverlap(a: Footprint, b: Footprint, margin = 0): boolean {
  const axes: [number, number][] = [
    [a.fx, a.fy],
    [-a.fy, a.fx],
    [b.fx, b.fy],
    [-b.fy, b.fx],
  ];
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  for (const [ax, ay] of axes) {
    const ra = (a.hl + margin) * Math.abs(a.fx * ax + a.fy * ay) + (a.hw + margin) * Math.abs(-a.fy * ax + a.fx * ay);
    const rb = (b.hl + margin) * Math.abs(b.fx * ax + b.fy * ay) + (b.hw + margin) * Math.abs(-b.fy * ax + b.fx * ay);
    if (Math.abs(dx * ax + dy * ay) > ra + rb) return false;
  }
  return true;
}

function vehicleFootprint(dir: Dir, index: 1 | 2 | 3, s: number, u: number, len: number, wid: number): Footprint {
  const f = DIR_VEC[dir];
  const p = approachPoint(dir, index, s - len / 2, u);
  return { cx: p.x, cy: p.y, fx: f.x, fy: f.y, hl: len / 2, hw: wid / 2 };
}

function footprintOf(v: VariantActor, heavy: HeavyKind): Footprint {
  const d = dimsOf(v.type, heavy);
  if (v.lane === null) return { cx: v.x ?? 0, cy: v.y ?? 0, fx: 1, fy: 0, hl: d.length / 2, hw: d.width / 2 };
  const dir = v.lane[0] as Dir;
  const index = Number(v.lane.slice(2)) as 1 | 2 | 3;
  return vehicleFootprint(dir, index, v.s, v.u, d.length, d.width);
}

/** Khoảng hở tối thiểu giữa hai tác nhân lúc đặt (m). */
export const SLOT_CLEARANCE = 0.6;

/** Ghép cặp hai phía (Kuhn): mỗi tác nhân phụ một khe tương thích riêng – điều kiện cần để có lời giải (A3). */
export function bipartiteMatch(compat: readonly (readonly number[])[], slots: number): number {
  const owner = new Array<number>(slots).fill(-1);
  const tryAssign = (i: number, seen: boolean[]): boolean => {
    for (const s of compat[i]) {
      if (seen[s]) continue;
      seen[s] = true;
      if (owner[s] < 0 || tryAssign(owner[s], seen)) {
        owner[s] = i;
        return true;
      }
    }
    return false;
  };
  let n = 0;
  for (let i = 0; i < compat.length; i++) if (tryAssign(i, new Array<boolean>(slots).fill(false))) n++;
  return n;
}

function placeDistractors(
  t: ScenTemplate,
  seed: number,
  dir: Dir,
  chosen: readonly string[],
  fixed: readonly VariantActor[],
  tries: number,
): VariantActor[] | null {
  const specs = chosen.map((id) => {
    const d = t.distractors.find((x) => x.id === id);
    if (!d) throw new Error(`Mẫu ${t.id}: không có tác nhân phụ ${id}`);
    return d;
  });
  if (specs.length === 0) return [];
  // Khe khai báo giống hệt nhau (cùng chỗ đứng, cùng đoạn làn) là MỘT khe dùng chung → ghép cặp phát hiện sớm khi
  // không đủ khe cho mọi tác nhân phụ
  const keys = [...new Set(specs.flatMap((d) => d.slots.map((s) => JSON.stringify(s))))];
  const compat = specs.map((d) => d.slots.map((s) => keys.indexOf(JSON.stringify(s))));
  if (bipartiteMatch(compat, keys.length) < specs.length) return null;

  const rng = rngFor(seed, "khe");
  const speedRng = rngFor(seed, "tac-nhan-phu:toc-do");
  const speeds = specs.map((d) => d.speed[0] + (d.speed[1] - d.speed[0]) * speedRng.next());
  for (let attempt = 0; attempt < tries; attempt++) {
    const order = rng.shuffle(specs.map((_, i) => i));
    const placed: VariantActor[] = [];
    let failed = false;
    for (const i of order) {
      const d = specs[i];
      const spot = tryPlace(t, d, dir, rng, [...fixed, ...placed], roundTo(speeds[i], 1));
      if (!spot) {
        failed = true;
        break;
      }
      placed.push({ ...spot, id: `phu_${i + 1}` });
    }
    if (!failed) return placed.sort((a, b) => (a.id < b.id ? -1 : 1));
  }
  return null;
}

function tryPlace(t: ScenTemplate, d: DistractorSpec, dir: Dir, rng: Rng, others: readonly VariantActor[], kmh: number): VariantActor | null {
  const slots = rng.shuffle(d.slots);
  const base = {
    id: "",
    label: d.label,
    role: "distractor" as const,
    type: d.type,
    v: roundTo(kmh * KMH, 0.01),
    turn: d.turn,
    signalAt: null,
    behavior: resolveBehavior(d.behavior),
  };
  for (const slot of slots) {
    if ("spot" in slot) {
      const sp = PEDESTRIAN_SPOTS[slot.spot];
      if (!sp) throw new Error(`Không có chỗ đứng ${slot.spot}`);
      const w = frameToWorld(dir, sp.along, sp.side);
      const cand: VariantActor = { ...base, lane: null, s: 0, u: 0, x: roundTo(w.x, 0.01), y: roundTo(w.y, 0.01) };
      if (!others.some((o) => footprintsOverlap(footprintOf(cand, t.heavy), footprintOf(o, t.heavy), SLOT_CLEARANCE / 2))) return cand;
      continue;
    }
    const ldir = approachDir(dir, slot.lane.approach);
    const lane = laneIdOf(ldir, slot.lane.index);
    let lo: number;
    let hi: number;
    if ("toLine" in slot) {
      lo = sAtLine(slot.toLine[1]);
      hi = sAtLine(slot.toLine[0]);
    } else {
      const ref = others.find((o) => o.id === slot.near);
      if (!ref) throw new Error(`Khe gần ${slot.near}: chưa có tác nhân này`);
      lo = ref.s + slot.offset[0];
      hi = ref.s + slot.offset[1];
    }
    // vị trí rời rạc mỗi 1 m, thử theo thứ tự ngẫu nhiên
    const n = Math.max(1, Math.floor(hi - lo) + 1);
    const positions = rng.shuffle(Array.from({ length: n }, (_, k) => lo + k));
    for (const s of positions) {
      const cand: VariantActor = { ...base, lane, s: roundTo(s, 0.1), u: slot.u ?? 0 };
      const fp = footprintOf(cand, t.heavy);
      if (!others.some((o) => footprintsOverlap(fp, footprintOf(o, t.heavy), SLOT_CLEARANCE / 2))) return cand;
    }
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------------------
// Dựng tác nhân bắt buộc từ tham số
// ---------------------------------------------------------------------------------------------------------------------
function resolveBehavior(b: BehaviorSpec): ResolvedBehavior {
  switch (b.kind) {
    case "drive":
      return { kind: "drive", perceive: b.perceive, react: b.react ?? null };
    case "pace":
      return { kind: "pace", target: b.target, react: b.react ?? null };
    default:
      return { kind: b.kind };
  }
}

function resolveLateral(u: LateralRef | undefined, params: Readonly<Record<string, number>>, a: Assign): number {
  if (u === undefined) return 0;
  if (typeof u === "object" && "layer" in u) {
    const v = a[u.layer];
    if (typeof v !== "string" || u.map[v] === undefined) throw new Error(`Lệch ngang theo lớp ${u.layer}: không có giá trị ${String(v)}`);
    return u.map[v];
  }
  return resolveRef(u, params);
}

function buildActors(t: ScenTemplate, dir: Dir, params: Readonly<Record<string, number>>, a: Assign): VariantActor[] {
  const out: VariantActor[] = [];
  for (const s of t.actors) {
    const ldir = approachDir(dir, s.lane.approach);
    let sPos: number;
    if ("toLine" in s.front) sPos = sAtLine(resolveRef(s.front.toLine, params));
    else {
      const from = s.front.from;
      const ref = out.find((o) => o.id === from);
      if (!ref) throw new Error(`Mẫu ${t.id}: ${s.id} đặt theo ${from} nhưng ${from} chưa được đặt`);
      sPos = ref.s + resolveRef(s.front.offset, params);
    }
    out.push({
      id: s.id,
      label: s.label,
      role: s.player ? "player" : s.id === t.sim.hazard ? "hazard" : "actor",
      type: s.type,
      lane: laneIdOf(ldir, s.lane.index),
      s: roundTo(sPos, 0.01),
      u: resolveLateral(s.u, params, a),
      v: roundTo(resolveRef(s.speed, params) * KMH, 0.01),
      turn: s.turn,
      signalAt: s.signalAt === undefined ? null : roundTo(resolveRef(s.signalAt, params), 0.01),
      behavior: resolveBehavior(s.behavior),
    });
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// A5. Mã băm biến thể · A6. Độ khó tiên nghiệm
// ---------------------------------------------------------------------------------------------------------------------
export function variantHash(t: ScenTemplate, dir: Dir, a: Assign, params: Readonly<Record<string, number>>, distractors: readonly VariantActor[]): string {
  const parts: string[] = [`${t.id}@${t.version}`];
  for (const L of t.layers) {
    if (L.noHash) continue;
    const v = a[L.name];
    parts.push(`${L.name}=${Array.isArray(v) ? v.join("+") : v}`);
  }
  for (const p of t.params) if (p.bin > 0) parts.push(`${p.name}~${roundTo(params[p.name], p.bin)}`);
  // tác nhân phụ: loại + làn (so với hướng người chơi – xoay cả cảnh không tính là biến thể khác) + vị trí làm tròn 5 m
  for (const d of distractors) {
    const where = d.lane === null ? "via-he" : `${relativeApproach(dir, d.lane[0] as Dir)}${d.lane.slice(1)}`;
    parts.push(`${d.label}:${where}:${roundTo(d.s, 5)}`);
  }
  return hashHex(parts.join("|"));
}

export function computeFeatures(t: ScenTemplate, a: Assign, actors: readonly VariantActor[], tq: number): Record<string, number> {
  const f: Record<string, number> = {};
  for (const L of t.layers) {
    const v = a[L.name];
    const ids = Array.isArray(v) ? v : [v];
    for (const id of ids) {
      const val = L.values.find((x) => x.id === id);
      for (const [k, x] of Object.entries(val?.f ?? {})) f[k] = (f[k] ?? 0) + x;
    }
  }
  f["tac-nhan-phu"] = actors.filter((x) => x.role === "distractor").length;
  // Cửa sổ phản ứng: thời gian từ lúc hỏi tới khi xe gây nguy hiểm chạm vạch dừng (giữ tốc độ) – ngắn = khó
  const hz = actors.find((x) => x.role === "hazard");
  if (hz && hz.v > 0) f["cua-so"] = roundTo(Math.max(0, (sAtLine(0) - hz.s - hz.v * tq) / hz.v), 0.01);
  return f;
}

export function priorDifficulty(t: ScenTemplate, f: Readonly<Record<string, number>>): number {
  let d = t.difficulty.bias;
  for (const [k, beta] of Object.entries(t.difficulty.beta)) d += beta * (f[k] ?? 0);
  return roundTo(Math.max(-3, Math.min(3, d)), 0.01);
}

// ---------------------------------------------------------------------------------------------------------------------
// Lấy mẫu một biến thể (bước 1–4, 7, 8 của mục 4.2; bước 5–6 – chạy thử ngầm – ở src/scenarioA)
// ---------------------------------------------------------------------------------------------------------------------
export function sampleVariant(t: ScenTemplate, seed: number, opt: SampleOptions = {}): SampleResult {
  const layers = sampleLayers(t, seed, opt.backtracks ?? 3);
  if (!layers.ok) return { ok: false, reason: "constraint", detail: layers.detail };
  const a = layers.assign;
  const dir = a[t.dirLayer];
  if (typeof dir !== "string" || !DIRS.includes(dir as Dir)) throw new Error(`Mẫu ${t.id}: lớp hướng ${t.dirLayer} phải là một trong ${DIRS.join(", ")}`);
  const pr = sampleParams(t, seed, a, opt.paramTries ?? 40);
  if (!pr.ok) return { ok: false, reason: "param", detail: pr.detail };
  const params = pr.params;
  const main = buildActors(t, dir as Dir, params, a);
  // tác nhân bắt buộc không được chồng nhau lúc đặt
  for (let i = 0; i < main.length; i++)
    for (let j = i + 1; j < main.length; j++)
      if (footprintsOverlap(footprintOf(main[i], t.heavy), footprintOf(main[j], t.heavy), SLOT_CLEARANCE / 2))
        return { ok: false, reason: "slot", detail: `${main[i].id} chồng ${main[j].id}` };
  const subsetLayer = t.layers.find((L) => L.kind === "subset");
  const chosen = subsetLayer ? (a[subsetLayer.name] as string[]) : [];
  const extra = placeDistractors(t, seed, dir as Dir, chosen, main, opt.slotTries ?? 8);
  if (extra === null) return { ok: false, reason: "slot", detail: "Không đặt được tác nhân phụ vào khe" };
  const actors = [...main, ...extra];
  const tq = roundTo(resolveRef(t.sim.tq, params), 0.01);

  // 8) xáo thứ tự đáp án bằng luồng riêng
  const order = rngFor(seed, "xao-dap-an").shuffle(t.options.map((_, i) => i));
  const options = order.map((i) => ({ id: t.options[i].id, text: t.options[i].text }));
  const answer = order.findIndex((i) => t.options[i].correct === true);
  const features = computeFeatures(t, a, actors, tq);
  return {
    ok: true,
    variant: {
      engine: ENGINE_VERSION,
      template: t.id,
      version: t.version,
      seed,
      heavy: t.heavy,
      role: t.role,
      dir: dir as Dir,
      layers: a,
      params,
      actors,
      tq,
      horizon: t.sim.horizon,
      question: t.question,
      options,
      answer,
      hash: variantHash(t, dir as Dir, a, params, extra),
      features,
      difficulty: priorDifficulty(t, features),
    },
  };
}

/** Cảnh gửi cho học sinh ở chế độ xếp hạng: KHÔNG có đáp án, hạt giống, mã mẫu, mã lựa chọn. */
export interface PublicScene {
  engine: number;
  heavy: HeavyKind;
  role: PlayerRole;
  dir: Dir;
  layers: Record<string, string | string[]>;
  params: Record<string, number>;
  actors: VariantActor[];
  tq: number;
  horizon: number;
  question: string;
  options: string[];
}

// SECURITY: chế độ xếp hạng / giải đấu chỉ gửi CẢNH để vẽ – bỏ đáp án, hạt giống (xáo lại được thứ tự), mã mẫu, mã lựa chọn
export function publicScene(v: ScenVariant): PublicScene {
  return {
    engine: v.engine,
    heavy: v.heavy,
    role: v.role,
    dir: v.dir,
    layers: v.layers,
    params: v.params,
    actors: v.actors,
    tq: v.tq,
    horizon: v.horizon,
    question: v.question,
    options: v.options.map((o) => o.text),
  };
}

/** Chuỗi JSON chuẩn (khoá sắp xếp) – để băm / so sánh cảnh giữa các môi trường chạy. */
export function canonicalJson(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(canonicalJson).join(",")}]`;
  if (x !== null && typeof x === "object") {
    const o = x as Record<string, unknown>;
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canonicalJson(o[k])}`)
      .join(",")}}`;
  }
  return JSON.stringify(x);
}

/** Mã băm NỘI DUNG mẫu (duyệt theo phiên bản: sửa mẫu mà không tăng phiên bản → bản duyệt cũ không còn khớp). */
export function templateHash(t: ScenTemplate): string {
  return hashHex(canonicalJson(t));
}
