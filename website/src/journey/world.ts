// Thế giới một lượt chơi "Hành trình đến trường" (GĐ1 – bản thử quanh trường). Thuần TypeScript, bước cố định,
// tất định theo hạt giống: dòng xe (src/game/traffic), người đi bộ, nhân vật học sinh, phát hiện lỗi.

import type { Vec2 } from "@/game/logic/geometry";
import { Rng } from "@/game/logic/random";
import { buildNetwork, lanePoint, type Network } from "@/game/traffic/network";
import { DT, TrafficSim } from "@/game/traffic/sim";
import type { JunctionState } from "@/game/traffic/junction";
import type { Vehicle } from "@/game/traffic/vehicle";
import { buildBusStops, type BusStop } from "./busstops";
import { dist, projectPolyline } from "./geom";
import { heavyOf, inBlindZone, type MistakeCode, type MistakeEvent } from "./mistakes";
import type { OsmData } from "./osm";
import { PedSim } from "./peds";
import type { Route } from "./route";
import { buildColliders, makePlayer, stepPlayer, type Colliders, type PlayerInput, type PlayerState, type TravelMode } from "./player";
import { buildRoadNet, type RoadNet } from "./roadnet";
import { buildWalkNet, buildWhereIndex, type WalkEdge, type WalkNet, type WhereIndex } from "./walknet";

export const NET_RADIUS = 330;
/** Khoảng cách nhà (điểm xuất phát) tới cổng trường trong bản thử GĐ1 (m). */
export const START_RANGE: [number, number] = [170, 320];
export const ARRIVE_RADIUS = 8;
const SLOW_SECONDS = 1.3;
const SLOW_SCALE = 0.25;
/** Xe buýt dừng đón trả khách ở trạm (s, thời gian trong game). */
export const BUS_DWELL = 8;

/** Phần dựng sẵn (không đổi theo lượt) – dùng chung cho mọi lượt trên cùng dữ liệu. */
export interface JourneyMap {
  data: OsmData;
  rn: RoadNet;
  net: Network;
  walk: WalkNet;
  where: WhereIndex;
  colliders: Colliders;
  buildings: Vec2[][];
  school: { name: string; polygon: Vec2[]; gate: Vec2; gateHeading: number } | null;
  /** Trạm xe buýt theo OSM. */
  busStops: BusStop[];
  /** Trạm theo làn (sắp theo s) – xe buýt trên làn đó dừng đón. */
  stopsByLane: Map<string, BusStop[]>;
}

/**
 * Dựng phần cố định của một cửa sổ bản đồ (toạ độ cục bộ, gốc = tâm cửa sổ).
 * gateHint: cổng trường đã biết (toạ độ cục bộ của cửa sổ này) – giữ cổng đúng một chỗ khi cửa sổ dời đi.
 */
export function buildJourneyMap(data: OsmData, netRadius = NET_RADIUS, gateHint?: Vec2): JourneyMap {
  const rn = buildRoadNet(data, { radius: netRadius });
  const net = buildNetwork(rn.config);
  const walk = buildWalkNet(data, rn, netRadius + 40);
  const where = buildWhereIndex(rn, walk);
  const buildings = data.buildings.filter((b) => b.pts.length >= 3).map((b) => b.pts.map((p) => ({ x: p[0], y: p[1] })));
  const colliders = buildColliders(buildings);
  // Trường: khuôn viên mang tên trong dữ liệu; cổng = điểm trên tường rào gần đường Lý Tự Trọng nhất
  const area = data.areas.find((a) => a.kind === "school" && data.name && a.name && data.name.includes("Trần Đại Nghĩa") && a.name.includes("Trần Đại Nghĩa"));
  let school: JourneyMap["school"] = null;
  if (area) {
    const poly = area.pts.map((p) => ({ x: p[0], y: p[1] }));
    const roads = rn.edges.filter((e) => e.name === "Lý Tự Trọng");
    // các điểm trên tường rào (mỗi 1 m) và khoảng cách tới tim đường Lý Tự Trọng
    const samples: { p: Vec2; d: number; h: number }[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const b = poly[(i + 1) % poly.length];
      const L = dist(a, b);
      for (let s = 0; s <= L; s += 1) {
        const p = { x: a.x + ((b.x - a.x) * s) / L, y: a.y + ((b.y - a.y) * s) / L };
        let d = Infinity;
        for (const r of roads) d = Math.min(d, projectPolyline(r.pts, p).d);
        samples.push({ p, d, h: Math.atan2(b.y - a.y, b.x - a.x) });
      }
    }
    // mặt tiền = các điểm cách tim đường không quá (gần nhất + 4 m); cổng ở giữa mặt tiền (cả đoạn gần như cách đều tim đường)
    const dMin = Math.min(...samples.map((x) => x.d));
    const front = samples.filter((x) => x.d <= dMin + 4);
    const cx = front.reduce((t, x) => t + x.p.x, 0) / Math.max(1, front.length);
    const cy = front.reduce((t, x) => t + x.p.y, 0) / Math.max(1, front.length);
    let best = front[0] ?? samples[0];
    for (const x of front) if (Math.hypot(x.p.x - cx, x.p.y - cy) < Math.hypot(best.p.x - cx, best.p.y - cy)) best = x;
    school = { name: area.name ?? data.name, polygon: poly, gate: gateHint ?? best.p, gateHeading: best.h };
  }
  const busStops = buildBusStops(data, net, (p) => where.roadAt(p) !== null);
  const stopsByLane = new Map<string, BusStop[]>();
  for (const b of busStops)
    if (b.laneId)
      stopsByLane.set(
        b.laneId,
        [...(stopsByLane.get(b.laneId) ?? []), b].sort((x, y) => x.s - y.s),
      );
  return { data, rn, net, walk, where, colliders, buildings, school, busStops, stopsByLane };
}

export interface RunOptions {
  seed: number;
  mode: TravelMode;
  /** Số xe nền duy trì. */
  traffic?: number;
  peds?: number;
  /** Toạ độ (so với trường) của tâm cửa sổ bản đồ này – mọi toạ độ trong lượt là cục bộ quanh tâm đó. */
  origin?: Vec2;
  /** Cổng trường theo toạ độ cục bộ (null: ngoài cửa sổ); mặc định lấy từ bản đồ. */
  gate?: Vec2 | null;
  /** Đi tiếp từ cửa sổ trước: vị trí người chơi (đã đổi sang toạ độ cục bộ), đồng hồ, sổ lỗi. */
  carry?: { player: PlayerState; time: number; mistakes: MistakeEvent[]; trip?: Trip | null };
  /** Hành trình nhà → trường (tuyến, giờ xuất phát) – lượt bản đồ 10 km. */
  trip?: Trip | null;
  /** Số giây cho xe / người chạy sẵn trước khi vào chơi (mặc định 40). */
  prewarm?: number;
}

/** Xe đứng yên lâu hơn mức này (s) ở xa học sinh thì gỡ khỏi đường (tránh kẹt cứng ở nút giao dày). */
const STUCK_REMOVE = 40;

/** Hành trình một lượt trên bản đồ 10 km. Quãng tính dọc tuyến (m), toạ độ tuyến so với trường. */
export interface Trip {
  route: Route;
  /** Giờ xuất phát (phút tính từ 0 giờ). */
  startMin: number;
  /** Đã đi được bao nhiêu dọc tuyến (m). */
  progress: number;
  /** Tổng quãng đã tua nhanh (m). */
  skipped: number;
  /** Khoảng cách nhà – trường theo tuyến lúc xuất phát (m). */
  total: number;
}

interface Obstacle {
  x: number;
  y: number;
  r: number;
  /** Người chơi (tài xế xe lớn không thấy nếu đứng trong vùng mù). */
  player: boolean;
}

export class JourneyRun {
  readonly map: JourneyMap;
  readonly sim: TrafficSim;
  readonly peds: PedSim;
  readonly player: PlayerState;
  readonly seed: number;
  readonly start: Vec2;
  /** Tâm cửa sổ (toạ độ so với trường). */
  readonly origin: Vec2;
  private readonly gateLocal: Vec2 | null;
  readonly mistakes: MistakeEvent[] = [];
  readonly trip: Trip | null;
  onMistake: ((m: MistakeEvent) => void) | null = null;
  /** Thời gian lượt chơi (s, thời gian trong game). */
  time = 0;
  /** Còn bao nhiêu giây thật chạy chậm (hiệu ứng khi sai). */
  slow = 0;
  arrived = false;
  /** Xe đang chạm người chơi (đứng lại). */
  private readonly contact = new Map<number, number>();
  private readonly cooldown = new Map<string, number>();
  private readonly jstate = new Map<string, JunctionState>();
  private readonly obstacles: Obstacle[] = [];
  private acc = 0;
  private roadT = 0;
  private roadFlag = false;
  private walkFlag = false;
  private sidewalkT = 0;
  private redFlag = -1;
  /** Xe buýt đang dừng ở trạm: id xe → { trạm, hết giờ dừng }. */
  private readonly dwell = new Map<number, { stop: number; until: number }>();
  /** Trạm xe buýt vừa đón xong (không dừng lại lần nữa). */
  private readonly served = new Map<number, number>();
  /** Số giây xe đã đứng yên (đếm mỗi giây). */
  private readonly still = new Map<number, number>();

  constructor(map: JourneyMap, opts: RunOptions) {
    this.map = map;
    this.seed = opts.seed;
    const rng = new Rng(opts.seed);
    this.sim = new TrafficSim(map.net, {
      seed: opts.seed ^ 0x9e3779b9,
      targetCount: opts.traffic ?? 55,
      mix: { motorbike: 6, car: 2.2, bus: 0.35, truck: 0.5 },
    });
    for (const j of this.sim.junctions) this.jstate.set(j.g.id, j);
    this.sim.obstacleGap = (v) => this.obstacleGap(v);
    this.peds = new PedSim(map.walk, opts.seed ^ 0x51ed27, opts.peds ?? 26);
    this.origin = opts.origin ?? { x: 0, y: 0 };
    this.gateLocal = opts.gate !== undefined ? opts.gate : (map.school?.gate ?? null);
    if (opts.carry) {
      this.player = opts.carry.player;
      this.start = { x: this.player.x, y: this.player.y };
      this.time = opts.carry.time;
      this.mistakes = opts.carry.mistakes;
      this.trip = opts.carry.trip ?? null;
    } else {
      this.trip = opts.trip ?? null;
      const start = pickStart(map, opts.mode, this.gateLocal ?? { x: 0, y: 0 }, rng);
      this.start = { x: start.x, y: start.y };
      this.player = makePlayer(opts.mode, start, start.h);
    }
    // Đường có sẵn xe và người khi bắt đầu
    for (let i = 0; i < (opts.prewarm ?? 40) * 60; i++) {
      this.sim.step();
      if (i % 2 === 0) this.peds.step(DT * 2, this.canCross);
    }
  }

  get gate(): Vec2 | null {
    return this.gateLocal;
  }

  /** Tiến theo thời gian thật của khung hình. */
  advance(dtReal: number, input: PlayerInput): void {
    const scale = this.slow > 0 ? SLOW_SCALE : 1;
    this.slow = Math.max(0, this.slow - dtReal);
    this.acc += Math.min(dtReal, 0.1) * scale;
    let n = 0;
    while (this.acc >= DT && n < 8) {
      this.step(input);
      this.acc -= DT;
      n++;
    }
    if (this.acc > DT) this.acc = 0;
    this.sim.alpha = this.acc / DT;
  }

  step(input: PlayerInput): void {
    const p = this.player;
    if (!this.arrived) stepPlayer(p, input, DT);
    else p.v = 0;
    const r = p.mode === "walk" ? 0.32 : 0.55;
    if (this.map.colliders.resolve(p, r) && p.mode === "bike") p.v *= 0.5;
    this.collideVehicles();
    // Vật cản cho tài xế: người chơi + người đi bộ đang ở lòng đường
    this.obstacles.length = 0;
    const onRoadNow = this.map.where.roadAt(p) !== null;
    if (onRoadNow) this.obstacles.push({ x: p.x, y: p.y, r, player: true });
    for (const q of this.peds.peds) if (q.onRoad) this.obstacles.push({ x: q.x, y: q.y, r: 0.3, player: false });
    this.sim.step();
    this.peds.step(DT, this.canCross);
    this.time += DT;
    for (const [id, t] of this.contact) if (this.time > t) this.contact.delete(id);
    this.detect(onRoadNow);
    if (this.sim.tick % 30 === 0) this.direct();
    if (this.sim.tick % 60 === 0) this.clearStuck();
    if (!this.arrived && this.gate && dist(p, this.gate) < ARRIVE_RADIUS) this.arrived = true;
  }

  /** Gỡ xe kẹt cứng lâu ở xa học sinh (học sinh không thấy) – mạng làn suy từ OSM đôi khi có nút giao quá sát nhau. */
  private clearStuck(): void {
    const p = this.player;
    for (const v of [...this.sim.vehicles]) {
      const t = v.v < 0.1 && !this.isDwelling(v) ? (this.still.get(v.id) ?? 0) + 1 : 0;
      this.still.set(v.id, t);
      if (t > STUCK_REMOVE && Math.hypot(v.pose.x - p.x, v.pose.y - p.y) > 60) {
        this.sim.removeVehicle(v);
        this.still.delete(v.id);
      }
    }
    if (this.still.size > 400) for (const id of [...this.still.keys()]) if (!this.sim.vehicles.some((v) => v.id === id)) this.still.delete(id);
  }

  // ---- Đạo diễn tình huống: học sinh ở gần nút giao → xe lớn đang tới nút đó rẽ phải (tình huống vùng mù tự sinh) ----
  private direct(): void {
    const p = this.player;
    for (const v of this.sim.vehicles) {
      if (!heavyOf(v.type) || v.lane.junction !== null || v.wantTurn) continue;
      if (Math.abs(v.pose.x - p.x) > 70 || Math.abs(v.pose.y - p.y) > 70) continue;
      const right = v.lane.next.find((c) => c.turn === "right" && c.allowed.has(v.type));
      if (!right) continue;
      // học sinh gần chỗ xe sẽ rẽ (đầu làn ra sau khi rẽ) và xe còn đủ xa vạch dừng để đổi hướng êm
      const exit = right.points[right.points.length - 1];
      if (dist(p, exit) > 30 || v.lane.length - v.s < 12) continue;
      v.wantTurn = "right";
      v.nextLane = right;
    }
  }

  // ---- Tài xế thấy vật cản phía trước thì phanh (trừ khi người chơi đứng trong vùng mù xe lớn) ----
  private obstacleGap(v: Vehicle): number {
    if (this.contact.has(v.id)) return 0;
    const stop = v.type === "bus" ? this.busStopGap(v) : Infinity;
    if (stop === 0 || this.obstacles.length === 0) return stop;
    const fx = Math.cos(v.pose.h);
    const fy = Math.sin(v.pose.h);
    let best = stop;
    for (const o of this.obstacles) {
      const dx = o.x - v.pose.x;
      const dy = o.y - v.pose.y;
      const along = dx * fx + dy * fy;
      if (along < -0.3 || along > 28) continue;
      const lat = -dx * fy + dy * fx;
      if (Math.abs(lat) > v.spec.width / 2 + o.r + 0.35) continue;
      if (o.player && heavyOf(v.type) && inBlindZone(o, v)) continue;
      best = Math.min(best, Math.max(0, along - o.r));
    }
    return best;
  }

  /** Xe buýt tới trạm trên làn của mình thì giảm tốc, dừng BUS_DWELL giây rồi chạy tiếp. */
  private busStopGap(v: Vehicle): number {
    const d = this.dwell.get(v.id);
    if (d) {
      if (this.time < d.until) return 0;
      this.dwell.delete(v.id);
      this.served.set(v.id, d.stop);
    }
    const stops = this.map.stopsByLane.get(v.lane.id);
    if (!stops) return Infinity;
    for (const b of stops) {
      if (this.served.get(v.id) === b.id) continue;
      // v.s là đầu xe; dừng khi giữa xe ngang trạm (cửa giữa ngay trước trạm)
      const gap = b.s + v.spec.length / 2 - v.s;
      if (gap < -1.5) continue;
      // IDM luôn chừa khoảng s0 trước vật cản → cộng s0 để xe dừng đúng chỗ
      if (gap < 1 && v.v < 0.6) {
        this.dwell.set(v.id, { stop: b.id, until: this.time + BUS_DWELL });
        return 0;
      }
      return Math.max(0, gap) + v.spec.idm.s0;
    }
    return Infinity;
  }

  /** Xe buýt đang dừng ở trạm (cho hiển thị / kiểm thử). */
  isDwelling(v: Vehicle): boolean {
    const d = this.dwell.get(v.id);
    return !!d && this.time < d.until;
  }

  private collideVehicles(): void {
    const p = this.player;
    const r = p.mode === "walk" ? 0.32 : 0.55;
    for (const v of this.sim.vehicles) {
      if (Math.abs(v.pose.x - p.x) > 20 || Math.abs(v.pose.y - p.y) > 20) continue;
      for (let i = 0; i < v.obbCount; i++) {
        const o = v.obbs[i];
        const dx = p.x - o.cx;
        const dy = p.y - o.cy;
        const lu = dx * o.fx + dy * o.fy;
        const lw = dx * o.fy - dy * o.fx;
        const cu = Math.max(-o.hl, Math.min(o.hl, lu));
        const cw = Math.max(-o.hw, Math.min(o.hw, lw));
        const ex = lu - cu;
        const ew = lw - cw;
        const d = Math.hypot(ex, ew);
        if (d >= r) continue;
        // đẩy người chơi ra khỏi thân xe
        let nu = ex;
        let nw = ew;
        let push = r - d;
        if (d < 1e-6) {
          // tâm nằm trong thân xe: đẩy ra cạnh gần nhất
          const du = o.hl - Math.abs(lu);
          const dw = o.hw - Math.abs(lw);
          if (du < dw) {
            nu = Math.sign(lu) || 1;
            nw = 0;
            push = du + r;
          } else {
            nu = 0;
            nw = Math.sign(lw) || 1;
            push = dw + r;
          }
        } else {
          nu /= d;
          nw /= d;
        }
        p.x += (nu * o.fx + nw * o.fy) * push;
        p.y += (nu * o.fy - nw * o.fx) * push;
        p.v *= 0.3;
        this.contact.set(v.id, this.time + 2.5);
        if (v.v > 0.6) this.emit("va-cham", v.id, v);
      }
    }
  }

  // ---- Phát hiện lỗi ----
  private detect(onRoad: boolean): void {
    const p = this.player;
    const xing = this.map.where.crossingAt(p);
    if (p.mode === "walk") {
      if (onRoad && !xing) {
        this.roadT += DT;
        if (this.roadT > 1.2 && !this.roadFlag) {
          this.roadFlag = true;
          this.emit("di-duoi-long-duong");
        }
      } else {
        this.roadT = 0;
        if (!onRoad) this.roadFlag = false;
      }
      if (xing && onRoad && xing.junction && xing.axis) {
        const lt = this.jstate.get(xing.junction)?.lightOfGroup(xing.axis);
        if (lt && lt.color !== "red" && this.redFlag !== xing.id) {
          this.redFlag = xing.id;
          this.emit("qua-duong-den-do");
        }
      } else if (!xing) this.redFlag = -1;
    } else {
      if (!onRoad && !xing && p.v > 0.5) {
        this.sidewalkT += DT;
        if (this.sidewalkT > 2 && !this.walkFlag) {
          this.walkFlag = true;
          this.emit("xe-dap-tren-via-he");
        }
      } else {
        this.sidewalkT = 0;
        if (onRoad) this.walkFlag = false;
      }
    }
    // Vùng mù xe lớn: khi xe đang rẽ / bật xi nhan / em đang ở lòng đường
    for (const v of this.sim.vehicles) {
      if (!heavyOf(v.type)) continue;
      if (Math.abs(v.pose.x - p.x) > 25 || Math.abs(v.pose.y - p.y) > 25) continue;
      const turning = (v.lane.junction !== null && v.lane.turn !== "straight") || v.signal !== "none";
      if (!turning && !onRoad) continue;
      if (inBlindZone(p, v)) this.emit("vung-mu-xe-lon", v.id, v);
    }
  }

  private emit(code: MistakeCode, vehicle?: number, v?: Vehicle): void {
    const key = `${code}:${vehicle ?? ""}`;
    if ((this.cooldown.get(key) ?? -Infinity) > this.time) return;
    this.cooldown.set(key, this.time + (code === "vung-mu-xe-lon" ? 8 : 4));
    const m: MistakeEvent = { code, t: this.time, x: this.player.x + this.origin.x, y: this.player.y + this.origin.y, vehicle, vehicleType: v?.type };
    this.mistakes.push(m);
    this.slow = SLOW_SECONDS;
    this.onMistake?.(m);
  }

  /** Người đi bộ (máy) được qua vạch này chưa. */
  private readonly canCross = (e: WalkEdge, _from: Vec2, speed: number): boolean => {
    if (e.junction && e.axis) {
      const lt = this.jstate.get(e.junction)?.lightOfGroup(e.axis);
      return !!lt && lt.color === "red" && lt.remaining > e.length / speed + 1.5;
    }
    const mid = e.pts[Math.floor(e.pts.length / 2)];
    for (const v of this.sim.vehicles) {
      const dx = mid.x - v.pose.x;
      const dy = mid.y - v.pose.y;
      if (Math.abs(dx) > 40 || Math.abs(dy) > 40) continue;
      const fx = Math.cos(v.pose.h);
      const fy = Math.sin(v.pose.h);
      const along = dx * fx + dy * fy;
      if (along < -3) continue;
      if (Math.abs(-dx * fy + dy * fx) > 9) continue;
      if (along / Math.max(v.v, 0.5) < 5) return false;
    }
    return true;
  };

  /** Điểm an toàn của lượt (bản thử): 100 trừ theo lỗi. */
  get safetyScore(): number {
    const W: Record<MistakeCode, number> = { "va-cham": 30, "vung-mu-xe-lon": 15, "qua-duong-den-do": 15, "di-duoi-long-duong": 10, "xe-dap-tren-via-he": 10 };
    return Math.max(0, 100 - this.mistakes.reduce((s, m) => s + W[m.code], 0));
  }
}

/** Chọn nhà ngẫu nhiên (theo hạt giống) cách cổng trường trong khoảng START_RANGE. */
/**
 * Đặt học sinh gần điểm p (toạ độ cục bộ), hướng gần h: đi bộ → trên vỉa hè (không ở lòng đường, không trên vạch qua đường);
 * xe đạp → sát mép phải làn đi cùng chiều. Không tìm được thì đứng đúng p.
 */
export function placePlayer(map: JourneyMap, mode: TravelMode, p: Vec2, h: number): Vec2 & { h: number } {
  let best: (Vec2 & { h: number; d: number }) | null = null;
  if (mode === "walk") {
    for (const e of map.walk.edges) {
      if (e.crossing) continue;
      for (let i = 1; i < e.pts.length; i++) {
        const a = e.pts[i - 1];
        const b = e.pts[i];
        const L = dist(a, b);
        if (L < 0.5) continue;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (L * L)));
        const q = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
        const d = dist(p, q);
        if (best && d >= best.d) continue;
        if (map.where.roadAt(q) || map.colliders.inside(q)) continue;
        let eh = Math.atan2(b.y - a.y, b.x - a.x);
        if (Math.cos(eh - h) < 0) eh += Math.PI;
        best = { ...q, h: eh, d };
      }
    }
  } else {
    for (const l of map.net.lanes) {
      if (l.junction || !l.allowed.has("motorbike") || l.subLanes.length === 0 || l.length < 10) continue;
      for (let i = 1; i < l.points.length; i++) {
        const a = l.points[i - 1];
        const b = l.points[i];
        const L = dist(a, b);
        if (L < 0.5) continue;
        const lh = Math.atan2(b.y - a.y, b.x - a.x);
        if (Math.cos(lh - h) < 0.3) continue;
        const t = Math.max(0.1, Math.min(0.9, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (L * L)));
        const off = l.width / 2 - 0.9;
        const q = { x: a.x + (b.x - a.x) * t + Math.sin(lh) * off, y: a.y + (b.y - a.y) * t - Math.cos(lh) * off };
        const d = dist(p, q);
        if (!best || d < best.d) best = { ...q, h: lh, d };
      }
    }
  }
  if (best && best.d < 40) return { x: best.x, y: best.y, h: best.h };
  // hẻm nhỏ không có vỉa hè / làn trong mạng: tìm chỗ đứng gần nhất không ở lòng đường, không trong nhà
  for (let r = 0; r <= 40; r += 1.5)
    for (let k = 0; k < 16; k++) {
      const q = { x: p.x + Math.cos((k * Math.PI) / 8) * r, y: p.y + Math.sin((k * Math.PI) / 8) * r };
      if (!map.where.roadAt(q) && !map.colliders.inside(q)) return { ...q, h };
      if (r === 0) break;
    }
  return best ? { x: best.x, y: best.y, h: best.h } : { x: p.x, y: p.y, h };
}

function pickStart(map: JourneyMap, mode: TravelMode, gate: Vec2, rng: Rng): Vec2 & { h: number } {
  const [lo, hi] = START_RANGE;
  if (mode === "walk") {
    const cands: (Vec2 & { h: number })[] = [];
    for (const e of map.walk.edges) {
      if (e.crossing || e.length < 6) continue;
      const mid = e.pts[Math.floor(e.pts.length / 2)];
      const d = dist(mid, gate);
      if (d < lo || d > hi) continue;
      if (map.where.roadAt(mid)) continue;
      // quay mặt dọc theo vỉa hè, về phía đầu gần trường hơn (không nhìn thẳng vào tường nhà)
      const k = Math.floor(e.pts.length / 2);
      const q0 = e.pts[Math.max(0, k - 1)];
      const q1 = e.pts[Math.min(e.pts.length - 1, k + 1)];
      let h = Math.atan2(q1.y - q0.y, q1.x - q0.x);
      if (dist(e.pts[0], gate) < dist(e.pts[e.pts.length - 1], gate)) h += Math.PI;
      cands.push({ ...mid, h });
    }
    if (cands.length) return rng.pick(cands);
  } else {
    const cands: (Vec2 & { h: number })[] = [];
    for (const l of map.net.lanes) {
      if (l.junction || !l.allowed.has("motorbike") || l.length < 20) continue;
      // làn sát lề phải (làn xe máy / làn duy nhất)
      if (l.subLanes.length === 0) continue;
      const s = l.length * 0.5;
      const lp = lanePoint(l, s);
      const h = Math.atan2(lp.ty, lp.tx);
      const p = { x: lp.x + Math.sin(h) * (l.width / 2 - 0.9), y: lp.y - Math.cos(h) * (l.width / 2 - 0.9) };
      const d = dist(p, gate);
      if (d < lo || d > hi) continue;
      cands.push({ ...p, h });
    }
    if (cands.length) return rng.pick(cands);
  }
  return { x: gate.x + 30, y: gate.y, h: Math.PI };
}
