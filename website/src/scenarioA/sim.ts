// THUẬT TOÁN A – KIỂM CHỨNG BIẾN THỂ BẰNG MÔ PHỎNG (đặc tả prompt 2 mục A4), không vẽ hình.
//  - A4.1 Chạy engine giao thông tất định (bước cố định 1/60 s) từ t = 0 tới t_q + H, ghi VẾT 10 lần/giây: vị trí,
//    vận tốc, xi nhan, mức tài xế xe lớn nhìn thấy xe máy (isVisibleToDriver).
//  - A4.2 Kiểm bất biến của mẫu tại lúc hỏi t_q.
//  - A4.3 MÔ PHỎNG PHẢN CHỨNG: với MỖI lựa chọn, chạy lại từ t_q theo chính sách hành vi của lựa chọn đó; đo khoảng hở
//    thân xe nhỏ nhất, thời gian tới va chạm (TTC) nhỏ nhất, thời gian xe máy nằm trong vùng tài xế không thấy, có va
//    chạm không. Nhận biến thể khi lựa chọn đúng AN TOÀN và mọi lựa chọn sai NGUY HIỂM rõ rệt.
//
// Dùng lại engine: mạng đường ngã tư (maps/intersection), Vehicle + updateGeometry (tư thế, OBB, thùng xe cắt cua),
// IDM (idmAccel), OBB (obbOverlap), tầm nhìn tài xế xe lớn (motorbikeVisibility → isVisibleToDriver). Hành vi xe theo
// kịch bản của mẫu (không có xe máy tính sinh ngẫu nhiên): xe lớn có perceive "seen" CHỈ phản ứng với xe tài xế nhìn
// thấy – xe trong vùng mù coi như không có, đúng bản chất bài học. Người lái phản ứng với vật cản mới xuất hiện trước mặt
// sau một khoảng trễ (react.delay).
// Tất định hoàn toàn: không có số ngẫu nhiên nào ở đây – mọi biến đổi đã nằm trong biến thể (scenario.ts).

import {
  ENGINE_VERSION,
  type OptionSpec,
  type PolicySpec,
  type PublicScene,
  type ScenTemplate,
  type ScenVariant,
  type VariantActor,
} from "../../supabase/functions/_shared/algo/scenario.ts";
import { NGA_TU } from "../../supabase/functions/_shared/algo/maps.ts";
import { motorbikeVisibility, type BikeVisibility } from "../game/drive/driverView";
import { setHeavy } from "../game/logic/heavy";
import type { ReplayClip, ReplayFrame, ReplayVehicle } from "../game/replay/recorder";
import { idmAccel } from "../game/traffic/idm";
import { makeIntersection } from "../game/traffic/maps/intersection";
import { buildNetwork, lanePoint, type Lane, type LanePoint, type Network } from "../game/traffic/network";
import { obbOverlap, type Obb } from "../game/traffic/obb";
import { VEHICLE_SPECS } from "../game/traffic/specs";
import { DT } from "../game/traffic/sim";
import type { Intent, VehicleType } from "../game/traffic/types";
import { pruneTrail, updateGeometry, Vehicle } from "../game/traffic/vehicle";

/** Ghi vết mỗi chừng này bước = 10 lần/giây. */
const SAMPLE_EVERY = 6;
const SAMPLE_DT = SAMPLE_EVERY * DT;
/** Tầm nhìn phía trước khi dò vật cản trên đường đi (m). */
const LOOKAHEAD = 40;
const SCAN_STEP = 0.5;
/** Phản ứng mặc định khi mẫu không khai báo. */
const DEFAULT_REACT = { delay: 0.6, decel: 6 };
/** Xe máy ở xa xe lớn quá chừng này (m, theo trục x / y) thì không tính tầm nhìn (coi như thấy – không liên quan). */
const VIS_RANGE = 30;

let NET: Network | null = null;
/** Mạng đường ngã tư (dựng một lần – hình học cố định). */
export function scenarioNetwork(): Network {
  if (!NET) NET = buildNetwork(makeIntersection({ armLength: NGA_TU.arm }));
  return NET;
}

const engineType = (t: VariantActor["type"]): VehicleType => (t === "heavy" ? "container" : (t as VehicleType));

function nextLaneOf(lane: Lane, turn: Intent): Lane | null {
  if (lane.next.length === 0) return null;
  if (lane.junction === null) return lane.next.find((l) => l.turn === turn) ?? lane.next.find((l) => l.turn === "straight") ?? lane.next[0];
  return lane.next[0];
}

interface SimActor {
  idx: number;
  a: VariantActor;
  veh: Vehicle | null;
  /** Hành vi đang dùng: trước t_q theo mẫu, sau t_q (người chơi) theo chính sách của lựa chọn. */
  policy: PolicySpec | null;
  crashed: boolean;
  /** Vật cản (idx) → lúc bắt đầu thấy trên đường đi (phản ứng trễ). */
  firstSeen: Map<number, number>;
  /** Lệch dọc cần giữ khi chạy song song (m) – đo lúc bắt đầu chạy song song. */
  paceOffset: number | null;
  /** wait-clear: đã thông đường. */
  cleared: boolean;
  /** speed-up: tốc độ đích (m/s). */
  boostV0: number | null;
}

export interface Metrics {
  collision: { t: number; with: string } | null;
  /** Khoảng hở thân xe nhỏ nhất giữa người chơi và tác nhân gây nguy hiểm sau lúc hỏi (m; < 0 không xảy ra – va chạm ghi riêng). */
  minGap: number;
  minGapAt: number;
  /** Thời gian tới va chạm nhỏ nhất (s; Infinity: không lúc nào lao vào nhau). */
  minTtc: number;
  /** Thời gian xe máy nằm trong vùng tài xế xe lớn không thấy (kể cả chỉ thấy qua gương cầu lồi) sau lúc hỏi (s). */
  hiddenTime: number;
}

export type Outcome = "safe" | "danger" | "unclear";

export interface OptionRun {
  option: string;
  correct: boolean;
  outcome: Outcome;
  metrics: Metrics;
  clip: ReplayClip;
}

export interface InvariantResult {
  kind: string;
  ok: boolean;
  detail: string;
}

export interface Verification {
  ok: boolean;
  failure: null | "invariant" | "counterfactual";
  detail: string;
  invariants: InvariantResult[];
  /** Theo thứ tự lựa chọn của MẪU. */
  runs: OptionRun[];
  /** Đoạn cảnh từ đầu tới lúc hỏi (phát cho học sinh trước khi trả lời). */
  questionClip: ReplayClip;
  ms: number;
}

// ---------------------------------------------------------------------------------------------------------------------
// Hình học
// ---------------------------------------------------------------------------------------------------------------------
const P: LanePoint = { x: 0, y: 0, tx: 1, ty: 0 };

/** Điểm trên đường đi của xe, cách cản trước `d` m về phía trước (theo làn tiếp theo nếu hết làn), lệch ngang u của xe. */
function pointAhead(v: Vehicle, turn: Intent, d: number, out: LanePoint): LanePoint {
  let s = v.s + d;
  let lane = v.lane;
  let nl = v.nextLane;
  while (s > lane.length && nl) {
    s -= lane.length;
    lane = nl;
    nl = nextLaneOf(lane, turn);
  }
  lanePoint(lane, s, out);
  out.x += out.ty * v.u;
  out.y -= out.tx * v.u;
  return out;
}

function pointInObb(x: number, y: number, o: Obb, r: number): boolean {
  const dx = x - o.cx;
  const dy = y - o.cy;
  return Math.abs(dx * o.fx + dy * o.fy) <= o.hl + r && Math.abs(-dx * o.fy + dy * o.fx) <= o.hw + r;
}

/** Khoảng cách từ điểm tới đoạn thẳng. */
function segDist(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const vx = bx - ax;
  const vy = by - ay;
  const l2 = vx * vx + vy * vy;
  const k = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2)) : 0;
  return Math.hypot(px - ax - vx * k, py - ay - vy * k);
}

function corners(o: Obb): number[] {
  const ax = o.fx * o.hl;
  const ay = o.fy * o.hl;
  const bx = -o.fy * o.hw;
  const by = o.fx * o.hw;
  return [o.cx + ax + bx, o.cy + ay + by, o.cx + ax - bx, o.cy + ay - by, o.cx - ax - bx, o.cy - ay - by, o.cx - ax + bx, o.cy - ay + by];
}

/** Khoảng hở giữa hai hộp (m); 0 nếu chồng nhau. */
export function obbGap(a: Obb, b: Obb): number {
  if (obbOverlap(a, b)) return 0;
  const ca = corners(a);
  const cb = corners(b);
  let d = Infinity;
  for (let i = 0; i < 8; i += 2) {
    for (let j = 0; j < 8; j += 2) {
      const k = (j + 2) % 8;
      d = Math.min(d, segDist(ca[i], ca[i + 1], cb[j], cb[j + 1], cb[k], cb[k + 1]), segDist(cb[i], cb[i + 1], ca[j], ca[j + 1], ca[k], ca[k + 1]));
    }
  }
  return d;
}

const PED_HALF = 0.25;
function pedObb(a: VariantActor): Obb {
  return { cx: a.x ?? 0, cy: a.y ?? 0, fx: 1, fy: 0, hl: PED_HALF, hw: PED_HALF };
}

function obbsOf(x: SimActor): Obb[] {
  if (!x.veh) return [pedObb(x.a)];
  return x.veh.obbCount === 2 ? [x.veh.obbs[0], x.veh.obbs[1]] : [x.veh.obbs[0]];
}

function actorGap(a: SimActor, b: SimActor): number {
  let g = Infinity;
  for (const oa of obbsOf(a)) for (const ob of obbsOf(b)) g = Math.min(g, obbGap(oa, ob));
  return g;
}

function overlaps(a: SimActor, b: SimActor): boolean {
  for (const oa of obbsOf(a)) for (const ob of obbsOf(b)) if (obbOverlap(oa, ob)) return true;
  return false;
}

/** Tâm xe máy (điểm giữa thân) – như motorbikesNear của driverView. */
function bikeCenter(v: Vehicle): { x: number; y: number } {
  return { x: v.pose.x - Math.cos(v.pose.h) * (v.length / 2), y: v.pose.y - Math.sin(v.pose.h) * (v.length / 2) };
}

/** Vị trí dọc (m) của điểm xa nhất về phía sau của x, đo theo hướng đầu xe `me`, gốc tại cản trước của `me`. */
function rearAlong(me: Vehicle, x: SimActor): number {
  const fx = Math.cos(me.pose.h);
  const fy = Math.sin(me.pose.h);
  let m = Infinity;
  for (const o of obbsOf(x)) {
    const c = corners(o);
    for (let i = 0; i < 8; i += 2) m = Math.min(m, (c[i] - me.pose.x) * fx + (c[i + 1] - me.pose.y) * fy);
  }
  return m;
}

/** Lệch dọc cản trước của x so với cản trước của me (theo hướng me). */
function frontAlong(me: Vehicle, x: Vehicle): number {
  return (x.pose.x - me.pose.x) * Math.cos(me.pose.h) + (x.pose.y - me.pose.y) * Math.sin(me.pose.h);
}

const angleBetween = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

// ---------------------------------------------------------------------------------------------------------------------
// Thế giới mô phỏng của một biến thể
// ---------------------------------------------------------------------------------------------------------------------
class World {
  readonly actors: SimActor[];
  readonly net = scenarioNetwork();
  t = 0;
  steps = 0;
  /** vis[xe lớn][xe máy]: mức tài xế xe lớn thấy xe máy (lần lấy mẫu gần nhất). */
  readonly vis = new Map<number, Map<number, BikeVisibility>>();
  readonly collisions: { t: number; a: number; b: number }[] = [];

  constructor(
    readonly variant: Pick<ScenVariant, "actors" | "tq" | "horizon">,
    readonly option: OptionSpec | null,
  ) {
    this.actors = variant.actors.map((a, idx) => {
      let veh: Vehicle | null = null;
      if (a.lane !== null) {
        const lane = this.net.byId.get(a.lane);
        if (!lane) throw new Error(`Không có làn ${a.lane}`);
        veh = new Vehicle();
        veh.id = idx + 1;
        veh.type = engineType(a.type);
        veh.spec = VEHICLE_SPECS[veh.type];
        veh.lane = lane;
        veh.s = a.s;
        veh.u = a.u;
        veh.v = a.v;
        veh.v0 = a.v;
        veh.intent = a.turn;
        veh.nextLane = nextLaneOf(lane, a.turn);
        updateGeometry(veh, 0, true);
      }
      return { idx, a, veh, policy: null, crashed: false, firstSeen: new Map(), paceOffset: null, cleared: false, boostV0: null };
    });
    this.sampleVisibility();
  }

  byId(id: string): SimActor {
    const x = this.actors.find((y) => y.a.id === id);
    if (!x) throw new Error(`Không có tác nhân ${id}`);
    return x;
  }

  get player(): SimActor {
    return this.actors.find((x) => x.a.role === "player") as SimActor;
  }

  get hazard(): SimActor {
    return this.actors.find((x) => x.a.role === "hazard") as SimActor;
  }

  /** Cập nhật mức nhìn thấy xe máy của từng tài xế xe lớn (gọi 10 lần/giây – phép tính tầm nhìn khá nặng). */
  sampleVisibility(): void {
    for (const h of this.actors) {
      if (!h.veh || h.a.type !== "heavy") continue;
      let m = this.vis.get(h.idx);
      if (!m) this.vis.set(h.idx, (m = new Map()));
      for (const b of this.actors) {
        if (!b.veh || b.a.type !== "motorbike") continue;
        const c = bikeCenter(b.veh);
        if (Math.abs(c.x - h.veh.pose.x) > VIS_RANGE || Math.abs(c.y - h.veh.pose.y) > VIS_RANGE) m.set(b.idx, "seen");
        else m.set(b.idx, motorbikeVisibility(c.x, c.y, b.veh.pose.h, h.veh.pose));
      }
    }
  }

  visibility(heavy: SimActor, bike: SimActor): BikeVisibility {
    return this.vis.get(heavy.idx)?.get(bike.idx) ?? "seen";
  }

  /** Tài xế x có nhận ra vật cản o không (perceive "seen": xe máy phải được nhìn thấy trực tiếp / qua gương lớn). */
  private perceives(x: SimActor, o: SimActor): boolean {
    const b = x.a.behavior;
    if (x.a.type !== "heavy" || b.kind !== "drive" || b.perceive !== "seen" || o.a.type !== "motorbike") return true;
    return this.visibility(x, o) === "seen";
  }

  /** Vật cản gần nhất trên đường đi mà người lái đã kịp phản ứng (qua thời gian trễ). */
  private obstacle(x: SimActor): { gap: number; vLead: number } | null {
    const v = x.veh as Vehicle;
    const react = this.reactOf(x);
    const r = v.width / 2 + 0.25;
    const hits = new Map<number, { gap: number; vLead: number }>();
    // chỉ xét vật cản ở gần (tâm trong bán kính tầm dò) mà người lái nhận ra được
    const cands = this.actors.filter((o) => {
      if (o === x || !this.perceives(x, o)) return false;
      const c = obbsOf(o)[0];
      return Math.hypot(c.cx - v.pose.x, c.cy - v.pose.y) <= LOOKAHEAD + 20;
    });
    if (cands.length === 0) {
      x.firstSeen.clear();
      return null;
    }
    for (let d = SCAN_STEP; d <= LOOKAHEAD; d += SCAN_STEP) {
      pointAhead(v, x.a.turn, d, P);
      for (const o of cands) {
        if (hits.has(o.idx)) continue;
        for (const ob of obbsOf(o)) {
          if (pointInObb(P.x, P.y, ob, r)) {
            const ov = o.veh ? o.veh.v * (Math.cos(o.veh.pose.h) * P.tx + Math.sin(o.veh.pose.h) * P.ty) : 0;
            hits.set(o.idx, { gap: Math.max(0.05, d - SCAN_STEP), vLead: Math.max(0, ov) });
            break;
          }
        }
      }
    }
    // phản ứng trễ: chỉ xét vật cản đã thấy đủ lâu
    for (const k of [...x.firstSeen.keys()]) if (!hits.has(k)) x.firstSeen.delete(k);
    let best: { gap: number; vLead: number } | null = null;
    for (const [k, h] of hits) {
      if (!x.firstSeen.has(k)) x.firstSeen.set(k, this.t);
      if (this.t - (x.firstSeen.get(k) as number) + 1e-9 < react.delay) continue;
      if (!best || h.gap < best.gap) best = h;
    }
    return best;
  }

  private reactOf(x: SimActor): { delay: number; decel: number } {
    const b = x.a.behavior;
    return (b.kind === "drive" || b.kind === "pace" ? b.react : null) ?? DEFAULT_REACT;
  }

  /** Tốc độ cho phép do khúc cua phía trước (giảm tốc êm trước khi vào làn rẽ). */
  private curveCap(x: SimActor, boost: number): number {
    const v = x.veh as Vehicle;
    const b = v.spec.idm.b;
    let cap = v.lane.speedLimit + (v.lane.junction !== null ? boost : 0);
    let dist = v.lane.length - v.s;
    let lane: Lane | null = v.nextLane;
    for (let k = 0; k < 2 && lane; k++) {
      const lim = lane.speedLimit + (lane.junction !== null ? boost : 0);
      cap = Math.min(cap, Math.sqrt(lim * lim + 2 * b * Math.max(0, dist)));
      dist += lane.length;
      lane = nextLaneOf(lane, x.a.turn);
    }
    return cap;
  }

  /** Gia tốc lái theo đường + bám vật cản thấy được (IDM). */
  private driveAccel(x: SimActor, v0: number, boost = 0): number {
    const v = x.veh as Vehicle;
    const want = Math.min(v0, this.curveCap(x, boost));
    const ob = this.obstacle(x);
    const a = idmAccel(v.v, Math.max(0.1, want), ob ? ob.gap : Infinity, ob ? v.v - ob.vLead : 0, v.spec.idm);
    // Xe lớn sắp chuyển hướng mà tài xế NHÌN THẤY xe máy ngang hông phía rẽ → dừng trước vạch chờ (nhường).
    // Xe máy trong vùng mù không được nhận ra → xe lớn cứ rẽ: đúng bản chất bài học.
    if (x.a.type === "heavy" && x.a.turn !== "straight" && v.lane.junction === null && v.nextLane && this.sideBikeSeen(x)) {
      const toLine = v.lane.length - v.s - 0.5;
      return Math.min(a, idmAccel(v.v, Math.max(0.1, want), Math.max(0.05, toLine), v.v, v.spec.idm));
    }
    return a;
  }

  /** Có xe máy (tài xế nhận ra được) ở ngang hông phía hướng rẽ, sát thân xe không. */
  private sideBikeSeen(x: SimActor): boolean {
    const v = x.veh as Vehicle;
    const fx = Math.cos(v.pose.h);
    const fy = Math.sin(v.pose.h);
    const sgn = x.a.turn === "right" ? 1 : -1;
    for (const o of this.actors) {
      if (o === x || !o.veh || o.a.type !== "motorbike" || !this.perceives(x, o)) continue;
      const c = bikeCenter(o.veh);
      const dx = c.x - v.pose.x;
      const dy = c.y - v.pose.y;
      const fwd = dx * fx + dy * fy;
      const lat = (dx * fy - dy * fx) * sgn;
      if (lat > 0 && lat < 5.5 && fwd > -v.length && fwd < 0) return true;
    }
    return false;
  }

  private accelOf(x: SimActor): number {
    const pol = x.policy;
    if (pol) return this.policyAccel(x, pol);
    const b = x.a.behavior;
    if (b.kind === "drive") return this.driveAccel(x, x.a.v);
    if (b.kind === "pace") return this.paceAccel(x, b.target);
    return 0;
  }

  private paceAccel(x: SimActor, targetId: string): number {
    const v = x.veh as Vehicle;
    const tg = this.byId(targetId);
    const tv = tg.veh as Vehicle;
    const off = frontAlong(tv, v);
    if (x.paceOffset === null) x.paceOffset = off;
    const vTarget = tv.v * Math.cos(angleBetween(tv.pose.h, v.pose.h));
    const vCmd = Math.max(0, vTarget + 0.8 * (x.paceOffset - off));
    const a = Math.max(-4, Math.min(3, (vCmd - v.v) / 0.4));
    return Math.min(a, this.driveAccel(x, 25));
  }

  private policyAccel(x: SimActor, pol: PolicySpec): number {
    const v = x.veh as Vehicle;
    switch (pol.kind) {
      case "continue": {
        const b = x.a.behavior;
        if (b.kind === "pace") return this.paceAccel(x, b.target);
        return this.driveAccel(x, x.a.v);
      }
      case "pace":
        return this.paceAccel(x, pol.target);
      case "speed-up": {
        if (x.boostV0 === null) x.boostV0 = v.v + pol.dv / 3.6;
        const free = v.v < x.boostV0 ? pol.accel : 0;
        return Math.min(free, this.driveAccel(x, x.boostV0));
      }
      case "turn-faster":
        return this.driveAccel(x, x.a.v + pol.dv / 3.6, pol.dv / 3.6);
      case "yield-behind": {
        const tg = this.byId(pol.target);
        const tv = tg.veh as Vehicle;
        const drive = this.driveAccel(x, x.a.v);
        // xe kia còn chạy song song (chưa rẽ): lùi về sau đuôi rồi bám theo; xe kia đã rẽ: đường đi dò vật cản lo phần còn lại
        if (angleBetween(tv.pose.h, v.pose.h) > Math.PI / 6) return drive;
        const back = rearAlong(v, tg);
        if (back < pol.gap) return Math.min(drive, -pol.decel);
        const lead = tv.v * Math.cos(angleBetween(tv.pose.h, v.pose.h));
        return Math.min(drive, idmAccel(v.v, Math.max(0.1, x.a.v), back - pol.gap + v.spec.idm.s0, v.v - lead, v.spec.idm));
      }
      case "wait-clear": {
        const w = this.byId(pol.watch);
        if (!x.cleared && rearAlong(v, w) >= pol.clear) x.cleared = true;
        const drive = this.driveAccel(x, x.a.v);
        if (x.cleared) return drive;
        // dừng trước vạch dừng (còn ở làn đi vào), đã qua vạch thì dừng tại chỗ
        if (v.lane.junction === null && v.nextLane) {
          const toLine = v.lane.length - v.s - 0.5;
          return Math.min(drive, idmAccel(v.v, Math.max(0.1, x.a.v), Math.max(0.05, toLine), v.v, v.spec.idm), toLine < 2 ? -pol.decel : 0);
        }
        return Math.min(drive, -pol.decel);
      }
    }
  }

  step(): void {
    const tq = this.variant.tq;
    // tới lúc hỏi: người chơi đổi sang chính sách của lựa chọn
    if (this.option && this.t + 1e-9 >= tq && this.player.policy === null) this.player.policy = this.option.policy;
    const acc = this.actors.map((x) => {
      if (!x.veh || x.crashed) return 0;
      const b = x.a.behavior;
      if (b.kind === "stopped" || b.kind === "static") return 0;
      const react = this.reactOf(x);
      return Math.max(-Math.max(react.decel, x.policy && "decel" in x.policy ? x.policy.decel : 0), this.accelOf(x));
    });
    const tNext = (this.steps + 1) * DT;
    for (const x of this.actors) {
      const v = x.veh;
      if (!v || x.crashed) continue;
      const a = acc[x.idx];
      const vNew = Math.max(0, v.v + a * DT);
      const ds = Math.max(0, (v.v + vNew) * 0.5 * DT);
      v.a = (vNew - v.v) / DT;
      v.v = vNew;
      v.s += ds;
      while (v.s > v.lane.length && v.nextLane) {
        v.s -= v.lane.length;
        v.trail.unshift(v.lane);
        v.lane = v.nextLane;
        v.nextLane = nextLaneOf(v.lane, x.a.turn);
      }
      pruneTrail(v);
      updateGeometry(v, ds);
      // xi nhan: bật từ signalAt tới khi ra khỏi làn rẽ trong nút
      const sig = x.a.signalAt;
      const turning = x.a.turn !== "straight" && (v.lane.junction !== null || (v.nextLane !== null && v.nextLane.junction !== null));
      v.signal = sig !== null && tNext >= sig - 1e-9 && turning ? (x.a.turn === "left" ? "left" : "right") : "none";
    }
    this.t = tNext;
    this.steps++;
    // va chạm: hai xe chạm nhau thì cùng dừng lại
    for (let i = 0; i < this.actors.length; i++) {
      for (let j = i + 1; j < this.actors.length; j++) {
        const A = this.actors[i];
        const B = this.actors[j];
        if (!A.veh && !B.veh) continue;
        if (A.crashed && B.crashed) continue;
        if (overlaps(A, B)) {
          if (!this.collisions.some((c) => (c.a === i && c.b === j) || (c.a === j && c.b === i))) this.collisions.push({ t: this.t, a: i, b: j });
          for (const X of [A, B]) {
            if (X.veh) {
              X.veh.v = 0;
              X.veh.a = 0;
              X.crashed = true;
            }
          }
        }
      }
    }
    if (this.steps % SAMPLE_EVERY === 0) this.sampleVisibility();
  }

  frame(danger: number): ReplayFrame {
    const vehicles: ReplayVehicle[] = [];
    for (const x of this.actors) {
      const v = x.veh;
      if (!v) continue;
      vehicles.push({
        id: x.idx + 1,
        type: v.type,
        x: v.pose.x,
        y: v.pose.y,
        h: v.pose.h,
        kx: v.pose.kx,
        ky: v.pose.ky,
        th: v.pose.th,
        signal: v.signal,
        player: x.a.role === "player",
        actor: x.a.role === "hazard",
      });
    }
    return { t: this.t, simTime: this.t, danger, reason: "", vehicles };
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Chạy một lựa chọn + đo
// ---------------------------------------------------------------------------------------------------------------------
interface RunResult {
  frames: ReplayFrame[];
  metrics: Metrics;
  invariants: InvariantResult[] | null;
  collisionsBeforeTq: number;
}

/** Xe máy liên quan tới tầm nhìn: vai xe máy → người chơi; vai tài xế xe lớn → tác nhân gây nguy hiểm. */
function bikeAndHeavy(w: World): { bike: SimActor; heavy: SimActor } | null {
  const p = w.player;
  const h = w.hazard;
  if (p.a.type === "motorbike" && h.a.type === "heavy") return { bike: p, heavy: h };
  if (p.a.type === "heavy" && h.a.type === "motorbike") return { bike: h, heavy: p };
  return null;
}

function runOption(t: ScenTemplate, v: ScenVariant, opt: OptionSpec, checkInvariants: boolean): RunResult {
  const w = new World(v, opt);
  const frames: ReplayFrame[] = [w.frame(0)];
  const end = v.tq + v.horizon;
  const pair = bikeAndHeavy(w);
  let invariants: InvariantResult[] | null = null;
  let minGap = Infinity;
  let minGapAt = v.tq;
  let minTtc = Infinity;
  let hidden = 0;
  let lastGap: number | null = null;
  let collisionsBeforeTq = 0;
  while (w.t < end - 1e-9) {
    const before = w.t;
    w.step();
    if (before < v.tq - 1e-9 && w.t >= v.tq - 1e-9) {
      collisionsBeforeTq = w.collisions.filter((c) => c.t < v.tq - 1e-9).length;
      if (checkInvariants) invariants = evalInvariants(t, v, w, collisionsBeforeTq);
    }
    if (w.t >= v.tq - 1e-9) {
      const g = actorGap(w.player, w.hazard);
      if (g < minGap) {
        minGap = g;
        minGapAt = w.t;
      }
    }
    if (w.steps % SAMPLE_EVERY === 0) {
      const g = actorGap(w.player, w.hazard);
      if (w.t >= v.tq - 1e-9) {
        if (lastGap !== null && g > 0) {
          const closing = (lastGap - g) / SAMPLE_DT;
          if (closing > 0.05) minTtc = Math.min(minTtc, g / closing);
        }
        lastGap = g;
        if (pair && pair.bike.veh && !pair.bike.crashed && w.visibility(pair.heavy, pair.bike) !== "seen") hidden += SAMPLE_DT;
      }
      frames.push(w.frame(Math.round(Math.max(0, Math.min(100, g <= 0 ? 100 : 80 - g * 25)))));
    }
  }
  const pc = w.collisions.find((c) => c.t >= v.tq - 1e-9 && (c.a === w.player.idx || c.b === w.player.idx));
  const other = pc ? w.actors[pc.a === w.player.idx ? pc.b : pc.a].a.id : null;
  return {
    frames,
    metrics: {
      collision: pc ? { t: Math.round((pc.t - v.tq) * 100) / 100, with: other as string } : null,
      minGap: Math.round(minGap * 100) / 100,
      minGapAt: Math.round((minGapAt - v.tq) * 100) / 100,
      minTtc: Number.isFinite(minTtc) ? Math.round(minTtc * 100) / 100 : Infinity,
      hiddenTime: Math.round(hidden * 10) / 10,
    },
    invariants,
    collisionsBeforeTq,
  };
}

export function classify(m: Metrics, verdict: ScenTemplate["verdict"]): Outcome {
  if (m.collision) return "danger";
  if (m.minGap < verdict.dangerGap || m.minTtc < verdict.dangerTtc) return "danger";
  if (m.minGap >= verdict.safeGap && m.minTtc >= verdict.safeTtc) return "safe";
  return "unclear";
}

// ---------------------------------------------------------------------------------------------------------------------
// A4.2 Bất biến
// ---------------------------------------------------------------------------------------------------------------------
function segmentHitsObb(ax: number, ay: number, bx: number, by: number, o: Obb): boolean {
  // lấy mẫu dày trên đoạn (đủ cho kiểm tra che khuất trên mặt phẳng)
  const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 0.25));
  for (let i = 1; i < n; i++) {
    const k = i / n;
    if (pointInObb(ax + (bx - ax) * k, ay + (by - ay) * k, o, 0)) return true;
  }
  return false;
}

function centerOf(x: SimActor): { x: number; y: number } {
  const os = obbsOf(x);
  return { x: os[0].cx, y: os[0].cy };
}

function evalInvariants(t: ScenTemplate, v: ScenVariant, w: World, collisionsBeforeTq: number): InvariantResult[] {
  return t.invariants.map((inv): InvariantResult => {
    switch (inv.kind) {
      case "no-collision-before-tq":
        return { kind: inv.kind, ok: collisionsBeforeTq === 0, detail: `${collisionsBeforeTq} va chạm trước lúc hỏi` };
      case "signal-lead": {
        const a = w.byId(inv.who);
        const lead = a.a.signalAt === null ? -Infinity : v.tq - a.a.signalAt;
        const on = a.veh?.signal !== "none";
        return { kind: inv.kind, ok: on && lead >= inv.min - 1e-9, detail: `xi nhan ${on ? "đang bật" : "tắt"}, bật trước ${lead.toFixed(2)} s` };
      }
      case "before-line-at-tq": {
        const a = w.byId(inv.who).veh as Vehicle;
        const d = a.lane.junction === null && a.nextLane ? a.lane.length - a.s : -1;
        return { kind: inv.kind, ok: d >= inv.min, detail: `cách vạch dừng ${d.toFixed(2)} m` };
      }
      case "near-at-tq": {
        const g = actorGap(w.byId(inv.a), w.byId(inv.b));
        return { kind: inv.kind, ok: g <= inv.max, detail: `khoảng hở ${g.toFixed(2)} m` };
      }
      case "hidden-at-tq": {
        const vis = w.visibility(w.byId(inv.driver), w.byId(inv.who));
        const ok = vis === "hidden" || (inv.allowConvex && vis === "convex");
        return { kind: inv.kind, ok, detail: `tài xế ${vis === "seen" ? "thấy" : vis === "convex" ? "chỉ thấy qua gương cầu lồi" : "không thấy"}` };
      }
      case "not-occluded": {
        const p = centerOf(w.player);
        const tg = centerOf(w.byId(inv.target));
        const blockers = w.actors.filter((x) => x.a.role === "distractor" && obbsOf(x).some((o) => segmentHitsObb(p.x, p.y, tg.x, tg.y, o)));
        return { kind: inv.kind, ok: blockers.length === 0, detail: blockers.length ? `bị ${blockers.map((b) => b.a.label).join(", ")} che` : "không bị che" };
      }
    }
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// Kiểm chứng một biến thể
// ---------------------------------------------------------------------------------------------------------------------
function clipOf(frames: ReplayFrame[], from: number, to: number): ReplayClip {
  const fs = frames.filter((f) => f.t >= from - 1e-9 && f.t <= to + 1e-9);
  let peak = 0;
  for (let i = 1; i < fs.length; i++) if (fs[i].danger > fs[peak].danger) peak = i;
  return { frames: fs, peak, peakT: fs[peak]?.t ?? from, danger: fs[peak]?.danger ?? 0, reason: "" };
}

const now = () => (typeof performance !== "undefined" ? performance.now() : 0);

export function verifyVariant(t: ScenTemplate, v: ScenVariant): Verification {
  const t0 = now();
  if (v.engine !== ENGINE_VERSION) throw new Error(`Biến thể engine ${v.engine}, engine hiện tại ${ENGINE_VERSION}`);
  setHeavy(v.heavy);
  const runs: OptionRun[] = [];
  let invariants: InvariantResult[] = [];
  let questionClip: ReplayClip | null = null;
  for (let i = 0; i < t.options.length; i++) {
    const opt = t.options[i];
    const r = runOption(t, v, opt, i === 0);
    if (i === 0) {
      invariants = r.invariants ?? [];
      questionClip = clipOf(r.frames, 0, v.tq);
      if (invariants.some((x) => !x.ok)) {
        const bad = invariants.filter((x) => !x.ok);
        return {
          ok: false,
          failure: "invariant",
          detail: bad.map((x) => `${x.kind}: ${x.detail}`).join("; "),
          invariants,
          runs,
          questionClip,
          ms: now() - t0,
        };
      }
    }
    const outcome = classify(r.metrics, t.verdict);
    runs.push({ option: opt.id, correct: opt.correct === true, outcome, metrics: r.metrics, clip: clipOf(r.frames, Math.max(0, v.tq - 1), v.tq + v.horizon) });
  }
  const bad = runs.filter((r) => (r.correct ? r.outcome !== "safe" : r.outcome !== "danger"));
  return {
    ok: bad.length === 0,
    failure: bad.length === 0 ? null : "counterfactual",
    detail: bad.map((r) => `${r.option}: ${r.outcome} (khoảng hở ${r.metrics.minGap} m, TTC ${r.metrics.minTtc} s)`).join("; "),
    invariants,
    runs,
    questionClip: questionClip as ReplayClip,
    ms: now() - t0,
  };
}

/**
 * Đoạn cảnh từ đầu tới lúc hỏi của một cảnh công khai (chế độ xếp hạng: máy học sinh KHÔNG có hạt giống, mã mẫu, đáp án –
 * chỉ có cảnh để vẽ). Cùng engine, cùng kết quả với máy chủ.
 */
export function questionClipOf(scene: Pick<PublicScene, "actors" | "tq" | "horizon" | "heavy">): ReplayClip {
  setHeavy(scene.heavy);
  const w = new World(scene, null);
  const frames: ReplayFrame[] = [w.frame(0)];
  while (w.t < scene.tq - 1e-9) {
    w.step();
    if (w.steps % SAMPLE_EVERY === 0) frames.push(w.frame(0));
  }
  return clipOf(frames, 0, scene.tq);
}
