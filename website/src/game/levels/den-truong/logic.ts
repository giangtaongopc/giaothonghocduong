// Logic thuần của màn "Đến trường an toàn" (không phụ thuộc React – test bằng Vitest, chạy cả lượt không cần trình
// duyệt): dựng thế giới với xe đạp điện, theo dõi "chạy song song sát hông xe container", xác định đã tới cổng trường,
// tính điểm màn (lỗi của chế độ lái + chạy song song + đến muộn), vị trí cổng trường.

import { BLIND_GRACE, clampScore, DRIVE_POINTS, driveMistakes, scoreDriveRun, type Mistake } from "../../logic/scoring";
import { LEG_EXIT, type DriveRun, type DriveRunResult } from "../../scenario/run";
import type { DriveWorld } from "../../scenario/worlds";
import { makeIntersection } from "../../traffic/maps/intersection";
import { buildNetwork, lanePoint, laneToWorld, type Lane } from "../../traffic/network";
import { DT, TrafficSim } from "../../traffic/sim";
import type { Vehicle } from "../../traffic/vehicle";
import { E_BIKE, NOT_ARRIVED_POINTS, PARALLEL, RIDE_ARM, RIDE_GREEN, RIDE_MISSION, RIDE_SEED, RIDE_VEHICLES } from "./config";

/**
 * Số xe trên phố của màn theo bậc chất lượng đồ hoạ: ít hơn chế độ lái (nhìn từ phía sau xe nên không cần xe kín
 * gương), không sinh dày thêm ở làn xe máy – làn xe máy quá đông thì xe rẽ phải ở làn bên cạnh phải chờ rất lâu, tắc
 * cả làn (đã thử: có lượt kẹt gần 3 phút).
 */
export function rideVehicles(tierVehicles: number): number {
  return Math.min(tierVehicles, RIDE_VEHICLES);
}

/** Dựng phố + dòng xe (chạy trước 1 phút) và đặt xe đạp điện của bạn ở làn xe máy nhánh phía Nam. */
export function createRideWorld(vehicles: number, seed = RIDE_SEED): DriveWorld {
  const net = buildNetwork(makeIntersection({ armLength: RIDE_ARM, green: RIDE_GREEN }));
  const sim = new TrafficSim(net, { seed, targetCount: rideVehicles(vehicles) });
  sim.warmup(60);
  for (const s of [40, 55, 70, 25, 85]) {
    for (const u of [0.85, -0.85]) {
      const player = sim.addPlayer({ laneId: "Bv3", s, u, v: 0, settings: E_BIKE });
      if (player) return { net, sim, player };
    }
  }
  throw new Error("Không đặt được xe đạp điện của người chơi");
}

// ---------------------------------------------------------------------------
// Chạy song song sát hông xe container
// ---------------------------------------------------------------------------

/** "Sát xe": tâm xe đạp điện cách hông xe container không quá chừng này (m) – phủ cả hai làn con của làn xe máy. */
export const RIDE_NEAR = 3.5;
/** Lấy mẫu 10 lần/giây như bộ chấm của chế độ lái. */
const SAMPLE_EVERY = 6;
const SAMPLE_DT = SAMPLE_EVERY * DT;

/** Tâm xe (tư thế mô phỏng ghi cản trước). */
export function bodyCenterOf(v: Vehicle): { x: number; y: number } {
  const half = v.spec.bodyLength / 2;
  return { x: v.pose.x - Math.cos(v.pose.h) * half, y: v.pose.y - Math.sin(v.pose.h) * half };
}

/**
 * Xe đạp điện đang ở NGANG HÔNG xe container: tâm xe chiếu lên thân đầu kéo hoặc rơ-moóc nằm trong chiều dài thân đó,
 * và cách hông thân đó không quá `near` m (không tính lúc ở hẳn phía trước mũi xe hay phía sau đuôi xe).
 */
export function alongside(bike: Vehicle, truck: Vehicle, near = RIDE_NEAR): boolean {
  const c = bodyCenterOf(bike);
  for (let i = 0; i < truck.obbCount; i++) {
    const o = truck.obbs[i];
    const dx = c.x - o.cx;
    const dy = c.y - o.cy;
    const along = dx * o.fx + dy * o.fy;
    const lat = dx * o.fy - dy * o.fx;
    if (Math.abs(along) <= o.hl && Math.abs(lat) - o.hw <= near) return true;
  }
  return false;
}

export interface RideExtraEvent {
  code: "IN_BLIND_ZONE" | "PARALLEL_RIDING";
  /** Giây kể từ khi bắt đầu lượt (lúc bắt đầu lần đó). */
  t: number;
  /** Số giây được tính của lần đó. */
  dur: number;
}

const round1 = (x: number) => Math.round(x * 10) / 10;

/** Đứng yên dưới tốc độ này (m/s). */
const STILL = 0.5;
/** Bạn "tự chạy vào" khi lúc bắt đầu nhanh hơn xe container gần nhất ít nhất chừng này (m/s). */
const CAUSE_DV = 0.5;

/**
 * Một lần liên tục ở trong một tình trạng nguy hiểm (vùng tài xế không thấy / ngang hông xe container). Chỉ tính thời
 * gian khi bạn đang chạy, hoặc khi chính bạn chạy vào (nhanh hơn xe container lúc bắt đầu). Xe lớn tự tới cạnh lúc bạn
 * đứng chờ (vd. đèn đỏ) thì không tính – nhưng nếu đèn xanh bạn chạy song song theo thì tính.
 */
export class Streak {
  start: number | null = null;
  dur = 0;
  mine = false;
  constructor(
    readonly code: RideExtraEvent["code"],
    readonly grace: number,
  ) {}

  /** Trả về số giây vừa được tính. */
  update(active: boolean, t: number, dt: number, moving: boolean, playerCaused: () => boolean, out: RideExtraEvent[]): number {
    if (!active) {
      this.close(out);
      return 0;
    }
    if (this.start === null) {
      this.start = t;
      this.mine = playerCaused();
    }
    if (!moving && !this.mine) return 0;
    this.dur += dt;
    return dt;
  }

  /** Lần đang dở đã có thời gian bị tính. */
  get counting(): boolean {
    return this.start !== null && this.dur > 0;
  }

  close(out: RideExtraEvent[]): void {
    if (this.start !== null && this.dur > this.grace) out.push({ code: this.code, t: round1(this.start), dur: round1(this.dur) });
    this.start = null;
    this.dur = 0;
    this.mine = false;
  }
}

/** Khoảng cách từ tâm xe đạp điện tới thân xe container (m). */
function bodyDistance(bike: Vehicle, truck: Vehicle): number {
  const c = bodyCenterOf(bike);
  let d = Infinity;
  for (let i = 0; i < truck.obbCount; i++) {
    const o = truck.obbs[i];
    const dx = c.x - o.cx;
    const dy = c.y - o.cy;
    const l = Math.abs(dx * o.fx + dy * o.fy) - o.hl;
    const w = Math.abs(dx * o.fy - dy * o.fx) - o.hw;
    d = Math.min(d, Math.hypot(Math.max(l, 0), Math.max(w, 0)));
  }
  return d;
}

/**
 * Bộ chấm riêng của màn, gắn thêm vào lượt chơi (sau DriveRun.install), mỗi 0,1 s:
 *  - IN_BLIND_ZONE: ở chỗ tài xế xe container KHÔNG thấy (DriveRun.blindNow – cùng phép tính hình học), quá
 *    BLIND_GRACE giây mỗi lần;
 *  - PARALLEL_RIDING: chạy ngang hông xe container (tài xế vẫn có thể thấy), quá PARALLEL.grace giây mỗi lần;
 *  cả hai chỉ tính khi bạn đang chạy hoặc tự chạy vào (xem Streak). Cũng theo dõi đã tới cổng trường chưa.
 */
export class RideTracker {
  readonly events: RideExtraEvent[] = [];
  /** Đang ở chỗ tài xế không thấy / ngang hông xe container (cho cảnh báo trên màn hình). */
  hidden = false;
  alongside = false;
  /** Đang bị tính điểm (bạn đang chạy hoặc tự chạy vào) – false: xe lớn tự tới cạnh lúc bạn đứng chờ. */
  counting = false;
  /** Tổng số giây đã tính. */
  hiddenTime = 0;
  alongTime = 0;
  /** Đã tới cổng trường (hết chặng cuối đúng như lộ trình). */
  arrived = false;
  private run: DriveRun | null = null;
  private readonly blind = new Streak("IN_BLIND_ZONE", BLIND_GRACE);
  private readonly side = new Streak("PARALLEL_RIDING", PARALLEL.grace);
  private steps = 0;
  private leg = -1;
  private crossed = false;
  private finished = false;

  install(run: DriveRun): void {
    this.run = run;
    const sim = run.world.sim;
    const prev = sim.onAfterStep;
    sim.onAfterStep = () => {
      prev?.();
      this.afterStep();
    };
  }

  private afterStep(): void {
    const run = this.run;
    if (!run || this.finished) return;
    const pv = run.world.player.vehicle;
    if (run.leg !== this.leg) {
      this.leg = run.leg;
      this.crossed = false;
    }
    if (pv.lane.junction !== null) this.crossed = true;
    if (run.phase === "finished") {
      // DriveRun vừa kết thúc lượt ở bước này: hết chặng cuối (đã qua ngã tư, chạy đủ LEG_EXIT m) = tới cổng trường
      this.finished = true;
      this.arrived = run.leg === run.mission.legs.length - 1 && this.crossed && pv.lane.junction === null && pv.s >= LEG_EXIT - 1e-6;
      this.close();
      return;
    }
    if (run.phase !== "running" && run.phase !== "legDone") return;
    if (++this.steps % SAMPLE_EVERY !== 0) return;
    let along = false;
    let nearest: Vehicle | null = null;
    let nearD = Infinity;
    for (const c of run.world.sim.vehicles) {
      if (c.type !== "container" || c === pv) continue;
      if (Math.abs(c.pose.x - pv.pose.x) > 35 || Math.abs(c.pose.y - pv.pose.y) > 35) continue;
      if (alongside(pv, c)) along = true;
      const d = bodyDistance(pv, c);
      if (d < nearD) {
        nearD = d;
        nearest = c;
      }
    }
    const t = run.t;
    const moving = pv.v >= STILL;
    const near = nearest;
    const cause = () => near !== null && pv.v > near.v + CAUSE_DV;
    this.hidden = run.blindNow === "hidden";
    this.alongside = along && !this.hidden;
    this.hiddenTime += this.blind.update(this.hidden, t, SAMPLE_DT, moving, cause, this.events);
    this.alongTime += this.side.update(this.alongside, t, SAMPLE_DT, moving, cause, this.events);
    this.counting = (this.hidden && this.blind.counting) || (this.alongside && this.side.counting);
  }

  /** Đóng các lần đang dở (gọi lúc tính điểm – gọi nhiều lần không sao). */
  close(): void {
    this.blind.close(this.events);
    this.side.close(this.events);
  }
}

// ---------------------------------------------------------------------------
// Điểm màn
// ---------------------------------------------------------------------------

export interface RideScore {
  score: number;
  /** Điểm trừ theo mã lỗi (đã chặn mức tối đa). */
  deductions: Record<string, number>;
  /** Danh sách lỗi gửi lên máy chủ (mã + thời điểm). */
  mistakes: Mistake[];
  arrived: boolean;
  /** Thời gian chơi (s). */
  duration: number;
}

/**
 * Điểm 0–100 = 100 − lỗi lái của chế độ lái (va chạm, đèn, chuyển làn – logic/scoring.ts) − ở chỗ tài xế không thấy −
 * chạy song song sát hông xe container (hai lỗi này do bộ chấm riêng của màn tính, xem RideTracker) − chưa tới được
 * trường. Đi chậm không bị trừ điểm.
 */
export function rideScore(result: DriveRunResult, extra: readonly RideExtraEvent[], arrived: boolean): RideScore {
  // Vùng mù: dùng bộ chấm của màn (không tính lúc xe lớn tự tới cạnh khi bạn đứng chờ) thay cho bộ chấm chung
  const driveEvents = result.events.filter((e) => e.code !== "IN_BLIND_ZONE");
  const drive = scoreDriveRun(driveEvents);
  const deductions: Record<string, number> = { ...drive.deductions } as Record<string, number>;
  const sum = (code: RideExtraEvent["code"], each: number, grace: number, cap: number) => {
    const list = extra.filter((e) => e.code === code);
    if (list.length === 0) return;
    const raw = list.reduce((acc, e) => acc + each * Math.max(0, e.dur - grace), 0);
    deductions[code] = Math.round(Math.min(raw, cap));
  };
  sum("IN_BLIND_ZONE", DRIVE_POINTS.IN_BLIND_ZONE.each, BLIND_GRACE, DRIVE_POINTS.IN_BLIND_ZONE.cap);
  sum("PARALLEL_RIDING", PARALLEL.each, PARALLEL.grace, PARALLEL.cap);
  if (!arrived) deductions.NOT_ARRIVED = NOT_ARRIVED_POINTS;
  const lost = Object.values(deductions).reduce((acc, x) => acc + x, 0);
  const mistakes: Mistake[] = [
    ...driveMistakes(driveEvents),
    ...extra.map((e) => ({ code: e.code, t: round1(e.t) })),
    ...(arrived ? [] : [{ code: "NOT_ARRIVED", t: round1(result.duration) }]),
  ].sort((a, b) => a.t - b.t);
  return { score: clampScore(100 - lost, 100), deductions, mistakes, arrived, duration: result.duration };
}

// ---------------------------------------------------------------------------
// Cổng trường
// ---------------------------------------------------------------------------

export interface GateSpot {
  /** Tâm cổng (trên vỉa hè bên phải làn) và hướng đường (rad). */
  x: number;
  y: number;
  h: number;
  /** Vạch đích vắt ngang làn xe máy. */
  line: { x: number; y: number };
  laneId: string;
}

/** Cổng trường bên phải làn ra `lane` của ngã tư, đúng chỗ kết thúc chặng cuối (LEG_EXIT m sau nút giao). */
export function gateOnLane(lane: Lane): GateSpot {
  const p = lanePoint(lane, LEG_EXIT);
  const side = laneToWorld(lane, LEG_EXIT, lane.width / 2 + 3.2);
  const line = laneToWorld(lane, LEG_EXIT, 0);
  return { x: side.x, y: side.y, h: Math.atan2(p.ty, p.tx), line, laneId: lane.id };
}

/** Làn ra của ngã tư nếu đi từ làn vào `lane` theo hướng `turn` (xe máy được đi); null nếu không có. */
export function exitLane(lane: Lane, turn: "straight" | "right"): Lane | null {
  const ok = lane.next.filter((n) => n.junction !== null && n.allowed.has("motorbike"));
  const conn = ok.find((n) => n.turn === turn) ?? ok.find((n) => n.turn === "straight") ?? ok[0];
  return conn?.next[0] ?? null;
}

/**
 * Cổng trường của lượt: ở chặng cuối, bên phải làn ra theo hướng được giao (rẽ phải); đã đi qua ngã tư mà rẽ nhầm thì
 * cổng nằm ở làn người chơi đang đi (đường nào cũng tới trường). null khi chưa tới chặng cuối.
 */
export function schoolGate(run: DriveRun): GateSpot | null {
  if (run.leg < run.mission.legs.length - 1) return null;
  const v = run.world.player.vehicle;
  if (v.lane.junction !== null) {
    const out = v.lane.next[0];
    return out ? gateOnLane(out) : null;
  }
  const prev = v.lane.prev.find((l) => l.junction !== null);
  if (prev && v.s < LEG_EXIT + 20) return gateOnLane(v.lane);
  const out = exitLane(v.lane, run.legDef.turn);
  return out ? gateOnLane(out) : null;
}

export { RIDE_MISSION };
