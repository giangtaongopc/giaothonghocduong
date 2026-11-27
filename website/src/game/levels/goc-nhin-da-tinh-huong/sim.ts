// Mô phỏng một tình huống động của màn "Góc nhìn đa tình huống" – TypeScript thuần (không React / three), tái lập được:
// cùng tình huống + cùng bước bấm "đi" thì ra đúng cùng kết quả (bước thời gian cố định, không ngẫu nhiên) – nên xem
// lại được y hệt lượt vừa chơi.
//  - Đèn tín hiệu chạy theo chu kỳ đỏ → xanh → vàng (trục Bắc – Nam; trục Đông – Tây ngược pha – crossAt).
//  - Xe máy, xe đạp, người đi bộ đi theo đường vẽ sẵn: tăng tốc / phanh êm, dừng trước vạch khi đèn đỏ (đèn vàng mà
//    còn đủ xa để dừng thì cũng dừng), giữ khoảng cách với người đi trước, dừng lại một lúc ở chỗ đã định.
//  - Người đi đường KHÔNG biết tài xế có thấy mình không: họ không né xe tải – đúng điều bài học muốn nói.
//  - Xe lớn (loại xe theo tình huống) đứng chờ cho tới khi người chơi bấm "đi", rồi rẽ / chuyển làn / đi thẳng / lùi theo đường định sẵn (cùng mô hình xe tải +
//    rơ-moóc của các màn khác – logic/truck.ts). Thân xe chạm người đi đường → va chạm; sượt qua trong 1 m → suýt va.
// Thông số tốc độ, thời gian đèn là THÔNG SỐ TRÒ CHƠI cho tình huống dễ quan sát – không trích quy định pháp luật.

import type { LightState } from "../../components/World";
import { forward, toWorld, type Pose, type Vec2 } from "../../logic/geometry";
import { setHeavy, type HeavyId } from "../../logic/heavy";
import {
  simulate,
  stateAt,
  tractorFrame,
  trailerFrame,
  truckFromFront,
  truckTouches,
  TRACTOR_RECT,
  TRAILER_RECT,
  type Segment,
  type Simulation,
  type TruckState,
} from "../../logic/truck";

/** Bước mô phỏng cố định (s). */
export const DT = 1 / 60;

// ---------------------------------------------------------------------------
// Đèn tín hiệu
// ---------------------------------------------------------------------------

export interface LightCycle {
  red: number;
  green: number;
  yellow: number;
  /** Lúc t = 0 đã ở giây thứ mấy của chu kỳ (chu kỳ bắt đầu bằng đèn đỏ). */
  offset: number;
}

export interface LightNow {
  state: LightState;
  /** Số giây còn lại của màu đang sáng (để hiện đồng hồ đếm ngược như cột đèn thật). */
  remain: number;
}

export function lightAt(c: LightCycle | null, t: number): LightNow {
  if (!c) return { state: "off", remain: 0 };
  const period = c.red + c.green + c.yellow;
  const k = (((t + c.offset) % period) + period) % period;
  if (k < c.red) return { state: "red", remain: c.red - k };
  if (k < c.red + c.green) return { state: "green", remain: c.red + c.green - k };
  return { state: "yellow", remain: period - k };
}

/** Trục đèn: "ns" = hướng Bắc – Nam (chu kỳ `LightCycle`), "ew" = hướng Đông – Tây (ngược pha). */
export type Axis = "ns" | "ew";

/**
 * Đèn hướng Đông – Tây: xanh trong lúc Bắc – Nam đỏ, chuyển vàng `yellow` giây cuối của pha đỏ đó, rồi đỏ suốt lúc
 * Bắc – Nam xanh / vàng (World.tsx vẽ cột đèn cắt ngang theo đúng màu này qua crossRef).
 */
export function crossAt(c: LightCycle | null, t: number): LightNow {
  if (!c) return { state: "off", remain: 0 };
  const period = c.red + c.green + c.yellow;
  const k = (((t + c.offset) % period) + period) % period;
  const g = c.red - c.yellow;
  if (k < g) return { state: "green", remain: g - k };
  if (k < c.red) return { state: "yellow", remain: c.red - k };
  return { state: "red", remain: period - k + g };
}

export function lightOn(c: LightCycle | null, axis: Axis | undefined, t: number): LightNow {
  return axis === "ew" ? crossAt(c, t) : lightAt(c, t);
}

// ---------------------------------------------------------------------------
// Người đi đường
// ---------------------------------------------------------------------------

export type ActorKind = "xe-dap" | "xe-dap-dien" | "xe-may" | "di-bo";

/** Kích thước chiếm chỗ trên mặt đường (m) – dùng cho va chạm, giữ khoảng cách. */
export const ACTOR_SIZE: Record<ActorKind, { length: number; width: number }> = {
  "xe-dap": { length: 1.75, width: 0.6 },
  "xe-dap-dien": { length: 1.8, width: 0.7 },
  "xe-may": { length: 1.9, width: 0.8 },
  "di-bo": { length: 0.45, width: 0.5 },
};

export interface ActorDef {
  id: string;
  kind: ActorKind;
  /** Gọi tên trong lời giải thích, vd. "Bạn đi xe đạp". */
  label: string;
  color: string;
  helmet: string;
  /** Đường đi (thế giới, m) – đi từ điểm đầu tới điểm cuối rồi đứng lại. */
  path: readonly Vec2[];
  /** Tốc độ mong muốn (m/s). */
  v0: number;
  /** Đứng yên tới giây này mới bắt đầu đi. */
  t0?: number;
  /** Có chấp hành đèn: quãng đường (dọc `path`) tới chỗ phải dừng khi đèn đỏ (đầu xe dừng tại đây). */
  stopS?: number;
  /** Đi theo sau người này (cùng đường đi) – giữ khoảng cách. */
  leader?: string;
  /** Dừng lại `sec` giây khi tới quãng đường `s` (vd. dừng chờ, cúi nhặt đồ). */
  dwell?: { s: number; sec: number };
  /** Khi đèn chuyển xanh, chờ thêm chừng này giây mới đi (phản xạ). */
  react?: number;
  /** Theo đèn hướng nào (mặc định Bắc – Nam). Người đi bộ qua nhánh Đông đi theo đèn Bắc – Nam. */
  axis?: Axis;
  /** Ban đêm: có bật đèn xe (xe đạp không đèn = false) – chỉ ảnh hưởng hình vẽ, không đổi phép tính tầm nhìn. */
  lamp?: boolean;
  /**
   * Chạy song song với xe lớn đang chạy (chưa bấm đi): giữ tâm xe ở cách mũi xe lớn chừng này mét theo chiều dọc
   * (âm = phía sau mũi). Xe lớn dừng hẳn hoặc đã bấm đi thì thôi bám, chạy theo tốc độ v0 như thường.
   */
  alongside?: number;
}

export interface ActorState {
  id: string;
  /** Quãng đường đã đi dọc `path`. */
  s: number;
  v: number;
  x: number;
  y: number;
  /** Hướng (rad, Bắc = π/2). */
  theta: number;
  /** Còn phải đứng lại bao lâu (giây) ở chỗ dừng. */
  dwellLeft: number;
  dwellDone: boolean;
  /** Lúc đèn vừa xanh: còn bao lâu mới đi. */
  reactLeft: number;
}

interface PathInfo {
  pts: readonly Vec2[];
  cum: number[];
  total: number;
}

function pathInfo(pts: readonly Vec2[]): PathInfo {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum, total: cum[cum.length - 1] };
}

/** Điểm + hướng tại quãng đường s dọc đường đi. */
export function pointAt(p: PathInfo, s: number): Pose {
  const d = Math.min(Math.max(s, 0), p.total);
  let i = 1;
  while (i < p.cum.length - 1 && p.cum[i] < d) i++;
  const a = p.pts[i - 1];
  const b = p.pts[i];
  const seg = p.cum[i] - p.cum[i - 1] || 1;
  const t = (d - p.cum[i - 1]) / seg;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, theta: Math.atan2(b.y - a.y, b.x - a.x) };
}

const A_MAX = 1.6;
const B_COMFORT = 3.0;
const B_HARD = 5.0;
/** Khoảng cách tối thiểu tới người đi trước khi đứng yên (m). */
const GAP_STOP = 1.2;

// ---------------------------------------------------------------------------
// Xe lớn
// ---------------------------------------------------------------------------

export interface TruckMove {
  /** Đi tới theo `path` (rẽ, chuyển làn, đi thẳng) hoặc lùi thẳng. */
  kind: "drive" | "reverse";
  /** Chữ ngắn khi xe đang chạy: "rẽ", "lùi", "chuyển làn"… */
  verb: string;
  /** Cản trước + hướng xe lúc đứng chờ. */
  front: Pose;
  /** Đường đi (trục sau đầu kéo, như các màn khác). */
  path?: readonly Segment[];
  /** Quãng đường phải đi sau khi bấm "đi" (m). */
  length: number;
  /** Xe lớn đang chạy chậm thẳng phía trước lúc bắt đầu (tốc độ v), tự phanh dừng sau quãng stopS nếu chưa bấm đi. */
  cruise?: { v: number; stopS: number };
  vmax: number;
  accel: number;
}

export interface Scenario {
  id: string;
  title: string;
  prompt: string;
  /** Loại xe lớn của tình huống (kích thước, cabin, gương – logic/heavy.ts). */
  heavy: HeavyId;
  /** Đèn xi nhan / đèn lùi của xe lớn. */
  signal: "right" | "left" | "reverse" | "none";
  light: LightCycle | null;
  /** Xe lớn theo đèn hướng nào (mặc định Bắc – Nam). */
  axis?: Axis;
  /** Chỉ được đi khi đèn xanh (rẽ ở ngã tư có đèn). */
  requireGreen: boolean;
  /** Ban đêm: cảnh tối, đèn đường, đèn xe (phép tính tầm nhìn giữ nguyên – chỉ khó nhìn hơn). */
  night?: boolean;
  /** Trời mưa: hạt mưa, trời u ám, tầm nhìn ngắn (chỉ là hình vẽ – phép tính tầm nhìn giữ nguyên). */
  rain?: boolean;
  actors: readonly ActorDef[];
  move: TruckMove;
  /** Hết chừng này giây mà chưa đi thì tình huống kết thúc ("chờ quá lâu"). Rẽ ở ngã tư: hết đèn xanh là hết lượt. */
  watchMax: number;
  /** Chế độ "Nhiều xe": dòng xe nền (traffic.ts sinh ra) – không tính điểm "đã thấy", nhưng va vào vẫn là va chạm. */
  traffic?: readonly TrafficDef[];
}

// ---------------------------------------------------------------------------
// Dòng xe nền (chế độ "Nhiều xe")
// ---------------------------------------------------------------------------

export type TrafficKind = "o-to" | "xe-lon" | "xe-may" | "xe-dap-dien" | "xe-dap";

/** Một xe nền chạy thẳng hết một làn (từ đầu nhánh tới cuối nhánh đối diện), hết đường thì quay lại đầu làn. */
export interface TrafficDef {
  id: string;
  kind: TrafficKind;
  /** Xe lớn nền: loại xe thân liền (mô hình + gương + buồng lái theo heavy.ts). */
  heavy?: HeavyId;
  label: string;
  color: string;
  helmet: string;
  /** Đầu làn và hướng đi (vectơ đơn vị). */
  start: Vec2;
  dir: Vec2;
  /** Chiều dài làn (m). */
  total: number;
  length: number;
  width: number;
  v0: number;
  /** Lúc vào làn lần đầu (giây, có thể âm – xe đã chạy sẵn khi tình huống bắt đầu). */
  t0: number;
  /** Quãng đường (tâm xe) phải dừng khi đèn đỏ. */
  stopS: number;
  axis: Axis;
  /** Mã làn – xe cùng làn bám nhau. */
  lane: string;
}

export interface TrafficState {
  id: string;
  s: number;
  v: number;
  x: number;
  y: number;
  theta: number;
  /** Đang ở trên đường (đã vào làn). */
  on: boolean;
}

/** Thời gian chạy trước cho dòng xe nền lúc tạo lượt (đường đã có xe khi tình huống bắt đầu). */
const TRAFFIC_WARMUP = 30;

/** Điểm mẫu thân xe lớn (góc + giữa cạnh đầu kéo và thùng/rơ-moóc) – để xe nền biết phía trước có xe lớn. */
function truckSamples(st: TruckState): Vec2[] {
  const out: Vec2[] = [];
  for (const [fr, r] of [
    [tractorFrame(st), TRACTOR_RECT],
    [trailerFrame(st), TRAILER_RECT],
  ] as const) {
    for (const v of [r.vMin, (r.vMin + r.vMax) / 2, r.vMax]) for (const u of [r.uMin, 0, r.uMax]) out.push(toWorld({ u, v }, fr));
  }
  return out;
}

/** Thân xe nền: 4 góc + tâm + giữa hai cạnh dài. */
export function trafficFootprint(d: TrafficDef, st: Pick<TrafficState, "x" | "y">): Vec2[] {
  const out: Vec2[] = [];
  const fx = d.dir.x;
  const fy = d.dir.y;
  for (const al of [-d.length / 2, 0, d.length / 2])
    for (const sd of [-d.width / 2, d.width / 2]) out.push({ x: st.x + fx * al + fy * sd, y: st.y + fy * al - fx * sd });
  out.push({ x: st.x, y: st.y });
  return out;
}

/**
 * Tiến dòng xe nền một bước tại giờ t: mỗi xe chạy theo làn, dừng trước vạch khi đèn đỏ (vàng mà còn đủ xa thì cũng
 * dừng), giữ khoảng cách với BẤT CỨ thứ gì phía trước trong làn của mình – xe cùng làn, xe lớn của người chơi, người đi
 * đường (người đi bộ đang qua đường, xe đạp…). Hết đường thì quay lại đầu làn.
 */
function stepTraffic(run: Run, t: number) {
  const defs = run.sc.traffic ?? [];
  if (!defs.length) return;
  const obstacles: Vec2[] = truckSamples(run.truck);
  run.sc.actors.forEach((a, i) => {
    if (t >= (a.t0 ?? 0) || run.actors[i].s > 0) obstacles.push(...actorFootprint(a, run.actors[i]));
  });
  const brakeTo = (dist: number) => Math.sqrt(2 * B_COMFORT * Math.max(0, dist));
  defs.forEach((d, i) => {
    const st = run.traffic[i];
    const half = d.length / 2;
    const band = d.width / 2 + 0.45;
    const gapAt = (s0: number) => {
      let gap = Infinity;
      for (const p of obstacles) {
        const rx = p.x - d.start.x;
        const ry = p.y - d.start.y;
        const along = rx * d.dir.x + ry * d.dir.y;
        const lat = rx * d.dir.y - ry * d.dir.x;
        if (Math.abs(lat) < band && along > s0 - half + 0.1) gap = Math.min(gap, along - s0 - half);
      }
      defs.forEach((o, j) => {
        if (j === i || o.lane !== d.lane) return;
        const so = run.traffic[j];
        if (!so.on || so.s < s0) return;
        gap = Math.min(gap, so.s - o.length / 2 - s0 - half);
      });
      return gap;
    };
    if (!st.on) {
      // Vào đầu làn khi tới giờ và đầu làn đủ trống (không đè lên xe đang xếp hàng / xe lớn)
      if (t < d.t0 || gapAt(0) < d.length + 4) return;
      st.on = true;
      st.s = 0;
      st.v = d.v0;
    }
    const gap = gapAt(st.s);
    let vAllow = Math.min(d.v0, brakeTo(gap - GAP_STOP - 0.6));
    if (run.sc.light && st.s < d.stopS + 0.05) {
      const light = lightOn(run.sc.light, d.axis, t);
      const dist = d.stopS - st.s;
      if (light.state === "red" || (light.state === "yellow" && dist > (st.v * st.v) / (2 * B_COMFORT))) vAllow = Math.min(vAllow, brakeTo(dist - 0.05));
    }
    const dv = vAllow - st.v;
    st.v = Math.max(0, st.v + Math.max(-B_HARD * 1.6 * DT, Math.min(A_MAX * DT, dv)));
    st.s += st.v * DT;
    if (st.s > d.total) {
      // Hết đường: quay lại đầu làn (vào lại khi đầu làn trống)
      st.on = false;
      st.s = 0;
      st.v = 0;
    }
    st.x = d.start.x + d.dir.x * st.s;
    st.y = d.start.y + d.dir.y * st.s;
  });
}

export type Outcome = "hit" | "near" | "safe" | "timeout";

export interface Run {
  sc: Scenario;
  step: number;
  t: number;
  actors: ActorState[];
  truckS: number;
  truckV: number;
  /** Quãng đường xe lớn đã đi lúc bấm "đi" (xe đứng chờ: 0). */
  goS: number;
  truck: TruckState;
  /** Bước mô phỏng lúc bấm "đi" (null = còn đang chờ). */
  goStep: number | null;
  /** Va chạm: ai, lúc nào. */
  hit: { id: string; t: number } | null;
  /** Ai đã sượt qua thân xe trong vòng 1 m khi xe đang đi. */
  near: string[];
  outcome: Outcome | null;
  /** Đèn đã từng xanh (để biết "hết đèn xanh" ở ngã tư). */
  sawGreen: boolean;
  /** Dòng xe nền (cùng thứ tự sc.traffic). */
  traffic: TrafficState[];
}

const sims = new WeakMap<Scenario, Map<number, Simulation>>();
const paths = new WeakMap<ActorDef, PathInfo>();

function pathOf(a: ActorDef): PathInfo {
  let p = paths.get(a);
  if (!p) paths.set(a, (p = pathInfo(a.path)));
  return p;
}

/** Tư thế xe lớn sau khi đã đi quãng đường s; goS = quãng đường lúc bấm "đi" (xe đang chạy chậm thẳng tới chỗ đó). */
export function truckAt(sc: Scenario, s: number, goS = 0): TruckState {
  const m = sc.move;
  if (m.kind === "reverse") {
    const f = forward(m.front.theta);
    return truckFromFront({ x: m.front.x - f.x * s, y: m.front.y - f.y * s, theta: m.front.theta });
  }
  const f = forward(m.front.theta);
  if (s <= goS) return truckFromFront({ x: m.front.x + f.x * s, y: m.front.y + f.y * s, theta: m.front.theta });
  let bySc = sims.get(sc);
  if (!bySc) sims.set(sc, (bySc = new Map()));
  const key = Math.round(goS * 1000);
  let sim = bySc.get(key);
  if (!sim) {
    if (bySc.size > 8) bySc.clear();
    bySc.set(key, (sim = simulate(truckFromFront({ x: m.front.x + f.x * goS, y: m.front.y + f.y * goS, theta: m.front.theta }), m.path ?? [])));
  }
  return stateAt(sim, s - goS);
}

/** Tư thế xe lớn lúc bấm "đi" (hoặc lúc hiện tại nếu chưa bấm) – để vẽ vùng không thể thấy khi xem lại. */
export function truckAtGo(run: Run): TruckState {
  return truckAt(run.sc, run.goStep === null ? run.truckS : run.goS, run.goS);
}

export function createRun(sc: Scenario): Run {
  // Kích thước, cabin, gương của xe lớn dùng chung toàn web (heavy.ts) – đặt đúng xe của tình huống trước khi tính
  setHeavy(sc.heavy);
  const actors = sc.actors.map((a) => {
    const p = pointAt(pathOf(a), 0);
    return { id: a.id, s: 0, v: 0, x: p.x, y: p.y, theta: p.theta, dwellLeft: 0, dwellDone: false, reactLeft: 0 };
  });
  const v = sc.move.cruise?.v ?? 0;
  const traffic = (sc.traffic ?? []).map((d) => ({ id: d.id, s: 0, v: 0, x: d.start.x, y: d.start.y, theta: Math.atan2(d.dir.y, d.dir.x), on: false }));
  const run: Run = {
    sc,
    step: 0,
    t: 0,
    actors,
    truckS: 0,
    truckV: v,
    goS: 0,
    truck: truckAt(sc, 0),
    goStep: null,
    hit: null,
    near: [],
    outcome: null,
    sawGreen: false,
    traffic,
  };
  // Cho dòng xe nền chạy trước (đèn chạy theo giờ âm; xe lớn và người đi đường đứng yên ở chỗ ban đầu)
  if (traffic.length) for (let k = -Math.round(TRAFFIC_WARMUP / DT); k < 0; k++) stepTraffic(run, k * DT);
  return run;
}

/** Có được bấm "đi" lúc này không. */
export function canGo(run: Run): boolean {
  if (run.goStep !== null || run.outcome) return false;
  return !run.sc.requireGreen || lightOn(run.sc.light, run.sc.axis, run.t).state === "green";
}

export function go(run: Run): boolean {
  if (!canGo(run)) return false;
  run.goStep = run.step;
  run.goS = run.truckS;
  return true;
}

/** Mẫu điểm trên chỗ chiếm của người đi đường (4 góc + tâm + giữa hai cạnh dài). */
export function actorFootprint(a: ActorDef, st: Pick<ActorState, "x" | "y" | "theta">): Vec2[] {
  const { length, width } = ACTOR_SIZE[a.kind];
  const fx = Math.cos(st.theta);
  const fy = Math.sin(st.theta);
  const out: Vec2[] = [];
  for (const al of [-length / 2, 0, length / 2])
    for (const sd of [-width / 2, width / 2]) out.push({ x: st.x + fx * al + fy * sd, y: st.y + fy * al - fx * sd });
  out.push({ x: st.x, y: st.y });
  return out;
}

const NEAR_M = 1.0;

function stepActor(run: Run, def: ActorDef, st: ActorState) {
  const light = lightOn(run.sc.light, def.axis, run.t);
  const prevLight = lightOn(run.sc.light, def.axis, run.t - DT).state;
  const path = pathOf(def);
  const half = ACTOR_SIZE[def.kind].length / 2;
  if (run.t < (def.t0 ?? 0)) return;
  // Đèn vừa chuyển xanh: chờ phản xạ rồi mới đi
  if (def.react && light.state === "green" && prevLight !== "green" && st.v < 0.2) st.reactLeft = def.react;
  if (st.reactLeft > 0) {
    st.reactLeft -= DT;
    return;
  }
  if (st.dwellLeft > 0) {
    st.dwellLeft -= DT;
    if (st.dwellLeft <= 0) st.dwellDone = true;
    return;
  }
  let vAllow = def.v0;
  const brakeTo = (dist: number) => Math.sqrt(2 * B_COMFORT * Math.max(0, dist));
  // Đèn đỏ / vàng còn đủ xa để dừng: dừng trước vạch
  if (def.stopS !== undefined && st.s < def.stopS + 0.05 && run.sc.light) {
    const dist = def.stopS - st.s;
    const stop = light.state === "red" || (light.state === "yellow" && dist > (st.v * st.v) / (2 * B_COMFORT));
    if (stop) vAllow = Math.min(vAllow, brakeTo(dist - 0.05));
  }
  // Chỗ dừng định sẵn
  if (def.dwell && !st.dwellDone) vAllow = Math.min(vAllow, brakeTo(def.dwell.s - st.s));
  // Chạy song song với xe lớn đang chạy chậm
  if (def.alongside !== undefined && run.goStep === null && run.truckV > 0.3) {
    const fr = tractorFrame(run.truck);
    const fw = forward(fr.theta);
    const along = (st.x - fr.x) * fw.x + (st.y - fr.y) * fw.y;
    vAllow = Math.min(vAllow, Math.max(0, run.truckV + 0.8 * (def.alongside - along)));
  }
  // Giữ khoảng cách với người đi trước
  if (def.leader) {
    const li = run.sc.actors.findIndex((a) => a.id === def.leader);
    if (li >= 0) {
      const ld = run.sc.actors[li];
      const ls = run.actors[li];
      const gap = ls.s - ACTOR_SIZE[ld.kind].length / 2 - st.s - half - GAP_STOP;
      vAllow = Math.min(vAllow, brakeTo(gap) + Math.min(ls.v, 0.5 * Math.max(0, gap)));
    }
  }
  const dv = vAllow - st.v;
  st.v = Math.max(0, st.v + Math.max(-B_HARD * DT, Math.min(A_MAX * DT, dv)));
  st.s = Math.min(path.total, st.s + st.v * DT);
  if (st.s >= path.total) st.v = 0;
  if (def.dwell && !st.dwellDone && st.dwellLeft <= 0 && st.s >= def.dwell.s - 0.06 && st.v < 0.15) {
    st.v = 0;
    st.dwellLeft = def.dwell.sec;
  }
  const p = pointAt(path, st.s);
  st.x = p.x;
  st.y = p.y;
  // Đứng yên ở cuối đường: giữ hướng cũ
  if (st.s < path.total || st.v > 0) st.theta = p.theta;
}

/** Tiến mô phỏng một bước DT. */
export function stepRun(run: Run): void {
  if (run.outcome) return;
  run.step++;
  run.t = run.step * DT;
  const light = lightOn(run.sc.light, run.sc.axis, run.t);
  if (light.state === "green") run.sawGreen = true;
  run.sc.actors.forEach((def, i) => stepActor(run, def, run.actors[i]));
  stepTraffic(run, run.t);

  const m = run.sc.move;
  if (run.goStep === null) {
    // Chờ quá lâu: rẽ ở ngã tư → hết đèn xanh mà chưa đi; còn lại → hết thời gian chờ
    const expired = run.sc.requireGreen ? run.sawGreen && light.state !== "green" : run.t >= run.sc.watchMax;
    if (expired || run.t >= run.sc.watchMax) run.outcome = "timeout";
    if (!m.cruise || run.outcome) return;
    // Xe lớn đang chạy chậm thẳng phía trước, phanh êm để dừng trước chỗ phải dừng
    const vStop = Math.sqrt(2 * m.accel * Math.max(0, m.cruise.stopS - run.truckS));
    run.truckV = Math.min(m.cruise.v, vStop);
    run.truckS = Math.min(m.cruise.stopS, run.truckS + run.truckV * DT);
    if (run.truckS >= m.cruise.stopS - 1e-6) run.truckV = 0;
    run.truck = truckAt(run.sc, run.truckS, run.truckS);
    checkContact(run, false);
    if (run.hit) run.outcome = "hit";
    return;
  }
  // Xe lớn đi: tăng tốc đều tới vmax, phanh để dừng đúng cuối quãng đường
  const end = run.goS + m.length;
  const vStop = Math.sqrt(2 * m.accel * Math.max(0, end - run.truckS));
  run.truckV = Math.min(m.vmax, vStop, run.truckV + m.accel * DT);
  run.truckS = Math.min(end, run.truckS + run.truckV * DT);
  run.truck = truckAt(run.sc, run.truckS, run.goS);
  checkContact(run);
  if (run.hit) run.outcome = "hit";
  else if (run.truckS >= end - 1e-6) run.outcome = run.near.length ? "near" : "safe";
}

/** Va chạm / suýt va giữa thân xe lớn và người đi đường (chỉ khi xe lớn đang chạy). */
function checkContact(run: Run, countNear = true) {
  if (run.truckV <= 0) return;
  const test = (id: string, pts: Vec2[]) => {
    if (!run.hit && pts.some((p) => truckTouches(run.truck, p, 0.05))) run.hit = { id, t: run.t };
    else if (countNear && !run.near.includes(id) && pts.some((p) => truckTouches(run.truck, p, NEAR_M))) run.near.push(id);
  };
  run.sc.actors.forEach((def, i) => test(def.id, actorFootprint(def, run.actors[i])));
  (run.sc.traffic ?? []).forEach((d, i) => {
    if (run.traffic[i].on) test(d.id, trafficFootprint(d, run.traffic[i]));
  });
}

/** Chạy lại y hệt một lượt (cùng bước bấm "đi") tới bước `until`. */
export function replayTo(sc: Scenario, goStep: number | null, until: number): Run {
  const run = createRun(sc);
  while (run.step < until && !run.outcome) {
    if (goStep !== null && run.step === goStep) go(run);
    stepRun(run);
  }
  return run;
}

/** Chạy hết một lượt với bấm "đi" ở giây `goAt` (null = không đi) – dùng cho test và kiểm tra thiết kế tình huống. */
export function runWithGoAt(sc: Scenario, goAt: number | null, maxSec = 120): Run {
  const run = createRun(sc);
  let pressed = false;
  while (!run.outcome && run.t < maxSec) {
    if (!pressed && goAt !== null && run.t >= goAt && canGo(run)) pressed = go(run);
    stepRun(run);
  }
  return run;
}
