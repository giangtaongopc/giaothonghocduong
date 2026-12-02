// Thế giới một lượt chơi "Hành trình đến trường" (GĐ1 – bản thử quanh trường). Thuần TypeScript, bước cố định,
// tất định theo hạt giống: dòng xe (src/game/traffic), người đi bộ, nhân vật học sinh, phát hiện lỗi.

import type { Vec2 } from "@/game/logic/geometry";
import { Rng } from "@/game/logic/random";
import { buildNetwork, lanePoint, projectToLane, type Lane, type Network } from "@/game/traffic/network";
import { laneTargets } from "@/game/traffic/laneChange";
import { DT, TrafficSim } from "@/game/traffic/sim";
import type { JunctionState } from "@/game/traffic/junction";
import type { LightColor } from "@/game/traffic/signals";
import type { Vehicle } from "@/game/traffic/vehicle";
import { buildBusStops, type BusStop } from "./busstops";
import { dist, projectPolyline } from "./geom";
import { heavyOf, inBlindZone, MISTAKE_WEIGHT, type MistakeCode, type MistakeEvent } from "./mistakes";
import { bodyPoints, collisionBody, personOf } from "./vehicles";
import type { OsmData } from "./osm";
import { PedSim } from "./peds";
import { projectRoute, routePoint, type Route, type RouteMode } from "./route";

/** Hướng tuyến tại chỗ chiếu của p (nhìn trước 10 m). */
function projectRouteHeading(r: Route, p: Vec2, s0: number): number {
  return routePoint(r, projectRoute(r, p, s0, 60, 300).s + 10).h;
}
import {
  buildColliders,
  capturePlayerPrevious,
  makePlayer,
  reactStaticCollision,
  stepPlayer,
  type Colliders,
  type PlayerInput,
  type PlayerState,
  type TravelMode,
} from "./player";
import { buildRoadNet, type RoadNet } from "./roadnet";
import { buildWalkNet, buildWhereIndex, type WalkEdge, type WalkNet, type WhereIndex } from "./walknet";

export const NET_RADIUS = 330;
/** Khoảng cách nhà (điểm xuất phát) tới cổng trường trong bản thử GĐ1 (m). */
export const START_RANGE: [number, number] = [170, 320];
export const ARRIVE_RADIUS = 8;
const SLOW_SECONDS = 0.6;
const SLOW_SCALE = 0.6;
/** Ở liên tục trong vùng mù của xe lớn đang rẽ / bật xi nhan quá số giây này → thua (xe lớn cán qua chỗ em đứng). */
export const BLIND_FAIL_S = 2.5;
/** Mấy giây đầu của lượt chỉ cảnh báo vùng mù, chưa tính thua (em vừa xuất phát, chưa kịp phản ứng). */
export const BLIND_GRACE_S = 10;

/** Xe lớn mà em đang ở trong vùng mù (gần nhất, ưu tiên xe đang rẽ). */
export interface BlindHit {
  vid: number;
  type: Vehicle["type"];
  /** Xe đang rẽ / bật xi nhan – nguy hiểm thật sự. */
  danger: boolean;
  /** Số giây liên tục ở vùng mù của xe đang rẽ. */
  t: number;
}

export interface PlayerSignalStop {
  junction: string;
  color: LightColor;
  point: Vec2;
  distance: number;
}
/** Thua lượt: va chạm với xe đang chạy / ở lâu trong vùng mù xe lớn đang rẽ. */
export interface RunFail {
  reason: "va-cham" | "vung-mu";
  vehicleType?: Vehicle["type"];
}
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
  /** Mặt nước (sông, kênh, hồ – lớp base Overture): học sinh không bước xuống được, trừ trên đường (cầu). */
  water: WaterIndex;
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
  const water = buildWaterIndex(data);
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
  return { data, rn, net, walk, where, colliders, water, buildings, school, busStops, stopsByLane };
}

export interface WaterIndex {
  at(p: Vec2): boolean;
}

/** Chỉ mục lưới 20 m các vùng nước (vòng ngoài trừ các lỗ – cù lao). */
export function buildWaterIndex(data: OsmData): WaterIndex {
  const CELL = 20;
  const polys = data.areas.filter((a) => a.kind === "water" && a.pts.length >= 3);
  const grid = new Map<string, number[]>();
  polys.forEach((a, idx) => {
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const [x, y] of a.pts) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
      for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) {
        const k = `${i},${j}`;
        (grid.get(k) ?? grid.set(k, []).get(k)!).push(idx);
      }
  });
  const inRing = (p: Vec2, ring: readonly (readonly [number, number])[]) => {
    let c = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[i];
      const b = ring[j];
      if (a[1] > p.y !== b[1] > p.y && p.x < ((b[0] - a[0]) * (p.y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  return {
    at(p) {
      const list = grid.get(`${Math.floor(p.x / CELL)},${Math.floor(p.y / CELL)}`);
      return !!list && list.some((i) => inRing(p, polys[i].pts) && !(polys[i].holes ?? []).some((h) => inRing(p, h)));
    },
  };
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
  carry?: { player: PlayerState; time: number; mistakes: MistakeEvent[]; trip?: Trip | null; carrier?: Carrier | null; blindTotal?: number };
  /** Xe chở học sinh (lượt mới). */
  carrier?: Carrier | null;
  /** Chỗ đứng / hướng lúc xuất phát (lượt mới); không có thì chọn ngẫu nhiên quanh trường (bản thử GĐ1). */
  start?: Vec2 & { h: number };
  /** Hành trình nhà → trường (tuyến, giờ xuất phát) – lượt bản đồ 10 km. */
  trip?: Trip | null;
  /** Số giây cho xe / người chạy sẵn trước khi vào chơi (mặc định 40). */
  prewarm?: number;
}

/** Xe đứng yên lâu hơn mức này (s) ở xa học sinh thì gỡ khỏi đường (tránh kẹt cứng ở nút giao dày). */
const STUCK_REMOVE = 40;

/** Cách đến trường học sinh chọn. */
export type TripKind = "walk" | "bike" | "ebike" | "moto" | "parent" | "bus" | "ride";
/** Loại xe chở học sinh. */
export type CarrierType = "motorbike" | "car" | "bus";

/** Một chặng của hành trình (ví dụ đi bộ ra trạm → xe buýt → đi bộ vào trường). */
export interface Leg {
  mode: TravelMode;
  route: Route;
  /** Điểm cuối chặng (toạ độ so với trường) – lệch tuyến thì tìm lại đường tới đây. */
  to: Vec2;
  routeMode: RouteMode;
  /** Đoạn cuối chặng không tua nhanh (m). */
  reserve: number;
  /** Trạm xe buýt (id OSM) ở cuối chặng: chặng đi bộ = trạm lên, chặng xe buýt = trạm xuống. */
  stopId?: number;
  /** Tên trạm (OSM). */
  stopName?: string;
  /** Hướng xe chạy qua trạm (rad) – dự phòng khi trạm OSM không gắn được vào làn xe buýt. */
  stopH?: number;
}

/**
 * Xe chở học sinh (xe của người thân, xe công nghệ, xe buýt): một xe máy tính trong dòng xe, chọn hướng ở nút giao theo
 * tuyến; học sinh ngồi trên xe thì vị trí học sinh đi theo xe.
 */
export interface Carrier {
  type: CarrierType;
  /** Tên người lái hiện trên màn hình ("Bố", "Tài xế"…); xe buýt để trống. */
  driver: string;
  /** Mũ của học sinh khi ngồi sau xe máy. */
  helmet: "ok" | "loose" | "none";
  /** id xe trong mô phỏng của cửa sổ hiện tại (-1: chưa đặt). */
  vid: number;
  /** Học sinh đang ngồi trên xe. */
  aboard: boolean;
  /** Tốc độ lúc chuyển cửa sổ (m/s). */
  speed: number;
  /** Chỗ dừng cho học sinh lên / xuống (toạ độ so với trường): đầu xe dừng ngang điểm này. */
  stopAt: Vec2 | null;
  /** Đã dừng hẳn ở chỗ dừng. */
  stopped: boolean;
  /** Học sinh đã xuống – xe chạy tiếp như xe thường. */
  released: boolean;
  /** Xe buýt: đang chờ đón ở trạm (id OSM). */
  waitStop?: number;
}

/** Hành trình một lượt trên bản đồ 10 km. Quãng tính dọc tuyến (m), toạ độ tuyến so với trường. */
export interface Trip {
  kind: TripKind;
  /** Mũ của học sinh khi tự đi xe đạp điện (hiển thị). */
  helmet?: "ok" | "loose" | "none";
  /** Các chặng; route / progress là của chặng đang đi. */
  legs: Leg[];
  leg: number;
  route: Route;
  /** Giờ xuất phát (phút tính từ 0 giờ). */
  startMin: number;
  /** Đã đi được bao nhiêu dọc tuyến (m). */
  progress: number;
  /** Tổng quãng đã tua nhanh (m). */
  skipped: number;
  /** Khoảng cách nhà – trường theo tuyến lúc xuất phát (m). */
  total: number;
  /** Số lần xe chở đi đường vòng (đã tua về lại tuyến). */
  detours?: number;
  /** Quãng xa nhất đã tới trên chặng hiện tại (m). */
  reach?: number;
  /** Nhà xuất phát (toạ độ so với trường): cửa + đường viền căn nhà – để vẽ biển "Nhà em". Nhà ngẫu nhiên, không phải nhà thật. */
  home?: { door: Vec2; polygon: Vec2[] };
}

/** Quãng còn lại của cả hành trình (m). */
export function tripRemaining(t: Trip): number {
  let r = Math.max(0, t.route.length - t.progress);
  for (let i = t.leg + 1; i < t.legs.length; i++) r += t.legs[i].route.length;
  return r;
}

/** Học sinh đứng gần trạm (m) thì bắt đầu chờ xe buýt; xe buýt tới cách trạm (m, ngược chiều xe chạy). */
const BUS_WAIT_NEAR = 9;
const BUS_SPAWN_BACK = 55;
/** Lên xe buýt khi đứng cách cửa xe không quá (m). */
const BOARD_NEAR = 7;
/** Xe chở đứng yên quá số giây này (chu kỳ đèn dài nhất ~ 60 s) thì coi là kẹt nút giao. */
const CARRIER_JAM = 75;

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
  /** Xe chở học sinh (null: tự đi). */
  readonly carrier: Carrier | null;
  /** Xe chở đang lệch xa tuyến (session đặt mỗi giây). */
  offRoute = false;
  /** Số lần kiểm liên tiếp xe chở đi lùi so với tuyến. */
  back = 0;
  /** Số bước mô phỏng liên tiếp không tìm thấy xe chở đang chở học sinh. */
  private lostTicks = 0;

  /** Xe chở biến mất quá 3 giây mà không đặt lại được (cần dựng lại đoạn đường). */
  get carrierLost(): boolean {
    return this.lostTicks > 180;
  }
  onMistake: ((m: MistakeEvent) => void) | null = null;
  /** Thời gian lượt chơi (s, thời gian trong game). */
  time = 0;
  /** Còn bao nhiêu giây thật chạy chậm (hiệu ứng khi sai). */
  slow = 0;
  arrived = false;
  /** Thua lượt (dừng lại, không đi tiếp). */
  failed: RunFail | null = null;
  /** Đang ở trong vùng mù xe lớn nào (mỗi bước mô phỏng). */
  blind: BlindHit | null = null;
  /** Tổng số giây đã ở trong vùng mù xe lớn cả lượt (điểm kỹ năng). */
  blindTotal = 0;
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
  /** Làn xe chở đã chọn hướng ở nút giao phía trước. */
  private steeredLane = "";
  /** Số giây xe chở đứng yên liên tục. */
  private carrierStill = 0;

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
      this.blindTotal = opts.carry.blindTotal ?? 0;
      this.trip = opts.carry.trip ?? null;
      this.carrier = opts.carry.carrier ?? null;
    } else {
      this.trip = opts.trip ?? null;
      this.carrier = opts.carrier ?? null;
      const start = opts.start ?? pickStart(map, opts.mode, this.gateLocal ?? { x: 0, y: 0 }, rng);
      this.start = { x: start.x, y: start.y };
      this.player = makePlayer(opts.mode, start, start.h);
    }
    // Đường có sẵn xe và người khi bắt đầu
    for (let i = 0; i < (opts.prewarm ?? 40) * 60; i++) {
      this.sim.step();
      if (i % 2 === 0) this.peds.step(DT * 2, this.canCross);
    }
    // xe chở học sinh: đặt sau khi xe nền chạy sẵn (cửa sổ mới / tua nhanh: đặt lại đúng chỗ học sinh đang ngồi)
    const c = this.carrier;
    if (c) {
      c.vid = -1;
      c.stopped = false;
      if (c.released) this.carrierDone();
      else if (c.aboard) {
        const v = this.placeCarrier(c, this.player, this.player.h, c.speed);
        if (v) this.syncRider(v);
      }
    }
  }

  // ---------------------------------------------------------------------------------------------------------------
  // Xe chở học sinh
  // ---------------------------------------------------------------------------------------------------------------

  /** Xe chở học sinh trong mô phỏng (null: chưa có / đã ra khỏi cửa sổ). */
  carrierVehicle(): Vehicle | null {
    const c = this.carrier;
    if (!c || c.vid < 0) return null;
    return this.sim.vehicles.find((v) => v.id === c.vid) ?? null;
  }

  /** Đặt xe chở vào làn gần điểm p (tâm xe), cùng hướng h. Gỡ xe nền chồng chỗ (màn hình đang tải nên không thấy). */
  private placeCarrier(c: Carrier, p: Vec2, h: number, speed: number, laneHint?: { lane: Lane; s: number }): Vehicle | null {
    // làn cùng hướng; không có (đang ở giữa nút giao, cuối đường cụt…) thì theo hướng tuyến, rồi làn gần nhất bất kỳ
    const t = this.trip;
    const hr = t ? projectRouteHeading(t.route, { x: p.x + this.origin.x, y: p.y + this.origin.y }, t.progress) : h;
    const spot =
      laneHint ??
      laneSpot(this.map.net, p, h, c.type) ??
      laneSpot(this.map.net, p, hr, c.type, 40) ??
      laneSpot(this.map.net, p, hr, c.type, 60, -1) ??
      (c.type === "bus" ? laneSpot(this.map.net, p, hr, "car", 60, -1) : null);
    if (!spot) return null;
    const len = c.type === "bus" ? 12 : c.type === "car" ? 4.5 : 1.9;
    for (const ds of [0, 4, -4, 9, -9]) {
      const sFront = Math.max(len + 0.5, Math.min(spot.lane.length - 0.5, spot.s + len / 2 + ds));
      let v = this.sim.placeVehicle({ type: c.type, laneId: spot.lane.id, s: sFront, v: speed, clearFront: 1.5, clearBack: 1.5, evict: true, variant: 7 });
      if (!v) {
        // vẫn chồng xe khác (đang lượn sang làn): gỡ hẳn xe nền ở sát chỗ đó rồi đặt lại
        for (const o of [...this.sim.vehicles]) if (Math.hypot(o.pose.x - p.x, o.pose.y - p.y) < len + 8) this.sim.removeVehicle(o);
        v = this.sim.addVehicle({ type: c.type, laneId: spot.lane.id, s: sFront, v: Math.min(speed, 3), variant: 7 });
      }
      if (v) {
        c.vid = v.id;
        return v;
      }
    }
    return null;
  }

  /** Học sinh ngồi trên xe: vị trí = tâm xe (pose của mô phỏng là đầu xe). */
  private syncRider(v: Vehicle): void {
    const p = this.player;
    const fx = Math.cos(v.pose.h);
    const fy = Math.sin(v.pose.h);
    p.x = v.pose.x - fx * v.spec.length * 0.55;
    p.y = v.pose.y - fy * v.spec.length * 0.55;
    p.h = v.pose.h;
    p.v = v.v;
  }

  /** Xe đã xong việc: chạy tiếp như xe thường. */
  private carrierDone(): void {
    const c = this.carrier;
    if (!c) return;
    c.released = true;
    c.aboard = false;
    c.stopAt = null;
    c.vid = -1;
  }

  /** Mỗi bước: giữ xe chở trong mô phỏng, chọn hướng theo tuyến, xe buýt tới trạm đón khi học sinh đứng chờ. */
  private carrierStep(): void {
    const c = this.carrier;
    const t = this.trip;
    if (!c || c.released) return;
    const v = this.carrierVehicle();
    if (c.aboard) {
      this.lostTicks = v ? 0 : this.lostTicks + 1;
      if (!v) {
        // xe bị gỡ (hết mạng làn / đường cụt): đặt lại ngay chỗ học sinh (thử mỗi 0,5 s); quá 3 s session tua về tuyến
        if (this.sim.tick % 30 !== 0) return;
        const nv = this.placeCarrier(c, this.player, this.player.h, this.player.v);
        if (nv) this.syncRider(nv);
        return;
      }
      c.speed = v.v;
      if (t && this.sim.tick % 12 === 0) this.steerAlong(v, t.route, t.progress);
      if (this.sim.tick % 60 === 0) this.unjamCarrier(v);
      return;
    }
    // xe buýt: học sinh đứng chờ ở trạm thì cho xe tới đón
    const leg = t?.legs[t.leg];
    if (c.type !== "bus" || !t || !leg || leg.stopId === undefined || t.leg !== 0) return;
    const spot = this.stopSpot(leg, 12);
    if (!spot) return;
    const near =
      Math.hypot(this.player.x - spot.px, this.player.y - spot.py) < BUS_WAIT_NEAR ||
      Math.hypot(this.player.x - spot.x, this.player.y - spot.y) < BUS_WAIT_NEAR;
    if (!near) {
      // đi khỏi trạm: xe buýt đang tới (nếu có) chạy tiếp, lúc quay lại sẽ có chuyến sau
      if (v && c.waitStop !== undefined) {
        c.vid = -1;
        c.stopAt = null;
      }
      c.waitStop = undefined;
      return;
    }
    c.waitStop = leg.stopId;
    if (v || this.sim.tick % 30 !== 0) return;
    // xe buýt xuất hiện cách trạm BUS_SPAWN_BACK m ngược chiều xe chạy: trên làn của trạm, hoặc làn phía trước nút giao
    // nếu trạm sát đầu làn
    let at: { lane: Lane; s: number } | null = spot.s - BUS_SPAWN_BACK >= 13 ? { lane: spot.lane, s: spot.s - BUS_SPAWN_BACK } : null;
    if (!at) {
      const back = BUS_SPAWN_BACK - spot.s;
      for (const l of this.map.net.lanes) {
        if (l.junction || !l.allowed.has("bus") || l.length < 14) continue;
        if (!l.next.some((n) => n === spot.lane || n.next.includes(spot.lane))) continue;
        at = { lane: l, s: Math.max(13, l.length - back) };
        break;
      }
    }
    if (!at) at = { lane: spot.lane, s: Math.max(13, Math.min(spot.lane.length - 0.5, spot.s + 12)) };
    const nv = this.sim.placeVehicle({ type: "bus", laneId: at.lane.id, s: at.s, v: 5, clearFront: 6, clearBack: 4, evict: false, variant: 7 });
    if (!nv) return;
    // làn trước nút giao: chỉ đường để xe rẽ vào làn của trạm
    if (at.lane !== spot.lane) {
      const conn = at.lane.next.find((n) => n === spot.lane || n.next.includes(spot.lane));
      if (conn?.turn) this.sim.routeVehicle(nv, conn.turn);
    }
    c.vid = nv.id;
    c.stopAt = { x: spot.stop.x + this.origin.x, y: spot.stop.y + this.origin.y };
    c.stopped = false;
  }

  /**
   * Trạm của chặng trong cửa sổ này: làn + quãng dọc làn, điểm đầu xe dừng (cục bộ), chỗ trạm (cục bộ). Trạm OSM không
   * gắn được làn → tìm làn xe buýt gần trạm theo hướng chạy đã biết.
   */
  private stopSpot(leg: Leg, busLen: number): { lane: Lane; s: number; stop: Vec2; x: number; y: number; px: number; py: number } | null {
    const o = this.origin;
    const b = leg.stopId !== undefined ? this.map.busStops.find((q) => q.id === leg.stopId) : undefined;
    let lane = b?.laneId ? this.map.net.byId.get(b.laneId) : undefined;
    let sAt = b?.s ?? 0;
    const x = b ? b.x : leg.to.x - o.x;
    const y = b ? b.y : leg.to.y - o.y;
    if (!lane && leg.stopH !== undefined) {
      const sp = laneSpot(this.map.net, { x, y }, leg.stopH, "bus", 40) ?? laneSpot(this.map.net, { x, y }, leg.stopH, "car", 40);
      if (sp) {
        lane = sp.lane;
        sAt = sp.s;
      }
    }
    if (!lane) return null;
    const q = lanePoint(lane, Math.min(lane.length - 0.2, sAt + busLen / 2));
    return { lane, s: sAt, stop: { x: q.x, y: q.y }, x, y, px: b?.px ?? x, py: b?.py ?? y };
  }

  /**
   * Ở làn sắp vào nút giao: tìm làn nối có đầu ra bám tuyến nhất – xét cả các làn bên cạnh cùng chiều. Làn nối ở làn hiện
   * tại → chỉ đường cho xe (mỗi làn một lần); ở làn bên cạnh → lượn sang làn đó khi trống (như tài xế vào làn rẽ).
   */
  private steerAlong(v: Vehicle, route: Route, s0: number): void {
    if (v.lane.junction !== null) return;
    const toEnd = v.lane.length - v.s;
    if (toEnd > 140) return;
    const o = this.origin;
    // làn hiện tại + các làn cùng chiều của đoạn đường (mã làn roadnet: e<đoạn><f|b><thứ tự từ trái sang phải>)
    const cands: { lane: Lane; dir: "left" | "right" | null }[] = [{ lane: v.lane, dir: null }];
    for (const sb of siblingLanes(this.map.net, v.lane)) if (sb.lane.allowed.has(v.type)) cands.push({ lane: sb.lane, dir: sb.dir });
    let best: { conn: Lane; dir: "left" | "right" | null; d: number } | null = null;
    for (const cd of cands)
      for (const conn of cd.lane.next) {
        if (!conn.allowed.has(v.type)) continue;
        const out = conn.next[0];
        const q = out ? lanePoint(out, Math.min(out.length, 12)) : conn.points[conn.points.length - 1];
        const d = projectRoute(route, { x: q.x + o.x, y: q.y + o.y }, s0, 20, 200).d;
        // ưu tiên làn đang đi khi gần như nhau
        if (!best || d < best.d - (cd.dir ? 3 : 0)) best = { conn, dir: cd.dir, d };
      }
    if (!best) return;
    if (best.dir === null) {
      if (toEnd > 60 || this.steeredLane === v.lane.id) return;
      // mỗi làn chỉ chọn hướng một lần: đổi đi đổi lại sẽ làm xe trả ô qua nút giao và đứng chờ mãi
      this.steeredLane = v.lane.id;
      // luôn ghi hướng (kể cả đi thẳng): hướng rẽ của nút giao trước không được dùng lại ở nút này
      if (best.conn.turn) this.sim.routeVehicle(v, best.conn.turn);
      return;
    }
    if (v.state !== "drive") return;
    // lượn một làn về phía làn cần vào (còn đủ đường, làn bên cạnh trống quanh xe)
    const nb = v.lane[best.dir] ?? siblingLanes(this.map.net, v.lane).find((x) => x.dir === best.dir && x.hop === 1);
    if (!nb || !nb.lane.allowed.has(v.type) || toEnd < 22 || v.v < 1 || v.trail.length > 0) return;
    for (const x of this.sim.vehicles) {
      if (x === v || x.lane !== nb.lane) continue;
      if (Math.abs(x.s - v.s) < Math.max(x.spec.length, v.spec.length) + 6) return;
    }
    const t = laneTargets(v).find((x) => x.lane === nb.lane) ?? { lane: nb.lane, u: 0, dir: best.dir, shift: best.dir === "left" ? -nb.dist : nb.dist };
    if (best.conn.turn) v.wantTurn = best.conn.turn;
    v.target = t;
    v.signal = best.dir;
    v.signalT = 1.2;
    (this.sim as unknown as { startManeuver(x: Vehicle): void }).startManeuver(v);
  }

  /**
   * Xe chở đứng yên quá lâu (không phải đang dừng cho học sinh lên / xuống, không phải chờ đèn đỏ): nút giao kẹt cứng
   * (mạng làn suy từ OSM) → gỡ các xe nền chắn ngay phía trước.
   */
  private unjamCarrier(v: Vehicle): void {
    const c = this.carrier;
    if (!c || c.stopped) return;
    this.carrierStill = v.v < 0.1 ? this.carrierStill + 1 : 0;
    if (this.carrierStill < CARRIER_JAM) return;
    this.carrierStill = 0;
    const fx = Math.cos(v.pose.h);
    const fy = Math.sin(v.pose.h);
    for (const o of [...this.sim.vehicles]) {
      if (o === v) continue;
      const dx = o.pose.x - v.pose.x;
      const dy = o.pose.y - v.pose.y;
      const along = dx * fx + dy * fy;
      if (along > -2 && along < 25 && Math.abs(-dx * fy + dy * fx) < 12) this.sim.removeVehicle(o);
    }
  }

  /** Khoảng còn lại tới chỗ dừng của xe chở (đầu xe tới điểm dừng); Infinity: không dừng. */
  private carrierStopGap(v: Vehicle): number {
    const c = this.carrier;
    if (!c || c.released || c.vid !== v.id || !c.stopAt) return Infinity;
    const x = c.stopAt.x - this.origin.x - v.pose.x;
    const y = c.stopAt.y - this.origin.y - v.pose.y;
    const fx = Math.cos(v.pose.h);
    const fy = Math.sin(v.pose.h);
    const along = x * fx + y * fy;
    const lat = -x * fy + y * fx;
    if (Math.abs(lat) > 9 || along < -3 || along > 70) return Infinity;
    if (c.stopped) return 0;
    if (along < 1.2 && v.v < 0.35) {
      c.stopped = true;
      return 0;
    }
    return Math.max(0, along) + v.spec.idm.s0;
  }

  /** Việc học sinh có thể làm lúc này với xe chở (nút trên màn hình). */
  get carrierAction(): "board" | "alight" | null {
    const c = this.carrier;
    if (!c || c.released) return null;
    const v = this.carrierVehicle();
    if (!v) return null;
    if (c.aboard) return c.stopped && v.v < 0.2 ? "alight" : null;
    if (c.type !== "bus" || !c.stopped || v.v > 0.2) return null;
    // cửa giữa xe buýt, phía lề phải
    const fx = Math.cos(v.pose.h);
    const fy = Math.sin(v.pose.h);
    const dx = v.pose.x - fx * v.spec.length * 0.5 + fy * (v.spec.width / 2 + 0.8);
    const dy = v.pose.y - fy * v.spec.length * 0.5 - fx * (v.spec.width / 2 + 0.8);
    return Math.hypot(this.player.x - dx, this.player.y - dy) < BOARD_NEAR ? "board" : null;
  }

  /** Học sinh lên xe buýt đang dừng ở trạm: sang chặng xe buýt. */
  board(): boolean {
    const c = this.carrier;
    const t = this.trip;
    const v = this.carrierVehicle();
    if (!c || !t || !v || this.carrierAction !== "board") return false;
    c.aboard = true;
    c.stopAt = null;
    c.stopped = false;
    c.waitStop = undefined;
    this.player.mode = "ride";
    this.player.v = 0;
    t.legs[t.leg].route = t.route;
    t.leg++;
    t.route = t.legs[t.leg].route;
    t.progress = 0;
    t.reach = 0;
    this.syncRider(v);
    return true;
  }

  /** Gần cuối chặng ngồi xe: đặt chỗ dừng (xe máy / ô tô: điểm cuối tuyến sát lề phải; xe buýt: trạm xuống). */
  private planStop(): void {
    const c = this.carrier;
    const t = this.trip;
    if (!c || !t || !c.aboard || c.stopAt || c.released) return;
    const leg = t.legs[t.leg];
    if (t.route.length - t.progress > 140) return;
    const v = this.carrierVehicle();
    if (!v) return;
    if (c.type === "bus" && leg.stopId !== undefined) {
      const spot = this.stopSpot(leg, v.spec.length);
      if (spot) {
        c.stopAt = { x: spot.stop.x + this.origin.x, y: spot.stop.y + this.origin.y };
        return;
      }
    }
    c.stopAt = { ...leg.to };
  }

  /** Học sinh xuống xe ở chỗ dừng: đứng trên vỉa hè cạnh xe, sang chặng đi bộ. Trả vị trí đứng (cục bộ). */
  alight(): Vec2 | null {
    const c = this.carrier;
    const t = this.trip;
    const v = this.carrierVehicle();
    if (!c || !t || !v || this.carrierAction !== "alight") return null;
    const p = this.player;
    const fx = Math.cos(v.pose.h);
    const fy = Math.sin(v.pose.h);
    // phía lề phải của xe
    const side = { x: p.x + fy * (v.spec.width / 2 + 1.2), y: p.y - fx * (v.spec.width / 2 + 1.2) };
    const at = placePlayer(this.map, "walk", side, v.pose.h);
    p.mode = "walk";
    p.x = at.x;
    p.y = at.y;
    p.h = at.h;
    p.v = 0;
    this.carrierDone();
    if (t.leg < t.legs.length - 1) {
      t.legs[t.leg].route = t.route;
      t.leg++;
      t.route = t.legs[t.leg].route;
      t.progress = 0;
      t.reach = 0;
    }
    return at;
  }

  /** Ghi một lỗi không gắn với chỗ đứng (chuẩn bị trước khi đi, cách xuống xe…). */
  flag(code: MistakeCode, law?: string[]): void {
    this.emit(code, undefined, undefined, law);
  }

  get gate(): Vec2 | null {
    return this.gateLocal;
  }

  // Codex — bắt đầu: nối xe người chơi với pha đèn và vạch dừng của mạng giao thông.
  /** Đèn của nhánh xe người chơi đang tiến tới; null nếu không ở đúng hướng/làn tiếp cận nút giao. */
  signalStop(): PlayerSignalStop | null {
    const p = this.player;
    if (p.mode === "walk" || p.mode === "ride") return null;
    let best: PlayerSignalStop | null = null;
    for (const j of this.map.rn.junctions) {
      if (!j.signalized) continue;
      for (const arm of j.arms) {
        if (!arm.group) continue;
        const dx = j.center.x - arm.at.x;
        const dy = j.center.y - arm.at.y;
        const length = Math.hypot(dx, dy) || 1;
        const ux = dx / length;
        const uy = dy / length;
        if (Math.cos(p.h) * ux + Math.sin(p.h) * uy < 0.55) continue;
        const rx = p.x - arm.at.x;
        const ry = p.y - arm.at.y;
        const along = rx * ux + ry * uy;
        const lateral = Math.abs(rx * -uy + ry * ux);
        // Codex — bắt đầu: cùng tầm 150 m với dải chỉ dẫn, không chỉ vùng phanh 35 m sát đèn.
        if (along < -150 || along > 3 || lateral > arm.inWidth + 2.5) continue;
        // Codex — kết thúc: dải xanh biết pha đèn trước khi nó vẽ xuyên nút giao.
        const light = this.jstate.get(j.id)?.lightOfGroup(arm.group);
        if (!light) continue;
        const distance = Math.max(0, -along - 0.9);
        if (!best || distance < best.distance) best = { junction: j.id, color: light.color, point: arm.at, distance };
      }
    }
    return best;
  }

  private enforcePlayerSignal(previous: Vec2): void {
    const stop = this.signalStop();
    if (!stop || stop.color === "green") return;
    const j = this.map.rn.junctions.find((x) => x.id === stop.junction);
    const arm = j?.arms.find((a) => a.group && Math.hypot(a.at.x - stop.point.x, a.at.y - stop.point.y) < 0.1);
    if (!j || !arm) return;
    const dx = j.center.x - arm.at.x;
    const dy = j.center.y - arm.at.y;
    const length = Math.hypot(dx, dy) || 1;
    const ux = dx / length;
    const uy = dy / length;
    const oldAlong = (previous.x - arm.at.x) * ux + (previous.y - arm.at.y) * uy;
    const newAlong = (this.player.x - arm.at.x) * ux + (this.player.y - arm.at.y) * uy;
    const line = -0.9;
    if (oldAlong < 0 && newAlong > line) {
      const lateral = (previous.x - arm.at.x) * -uy + (previous.y - arm.at.y) * ux;
      this.player.x = arm.at.x + ux * (line - 0.05) - uy * lateral;
      this.player.y = arm.at.y + uy * (line - 0.05) + ux * lateral;
      this.player.v = 0;
    }
  }
  // Codex — kết thúc: xe người chơi dừng trước vạch khi đèn chưa xanh.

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
    const riding = p.mode === "ride";
    const px = p.x;
    const py = p.y;
    // Codex — bắt đầu: lưu tư thế trước mọi tick, kể cả lúc đã dừng/tới đích, để ảnh không rung theo alpha.
    capturePlayerPrevious(p);
    // Codex — kết thúc.
    if (!this.arrived && !this.failed) stepPlayer(p, input, DT);
    else p.v = 0;
    if (!riding) this.enforcePlayerSignal({ x: px, y: py });
    const r = p.mode === "walk" ? 0.32 : 0.55;
    if (!riding) {
      // Codex — bắt đầu: va chạm vật thể tĩnh dùng đủ chiều dài xe và tạo phản lực nhìn thấy được.
      if (this.resolveStaticCollision()) reactStaticCollision(p);
      // Codex — kết thúc.
      // bờ sông / hồ: không bước xuống nước (trên cầu – mặt đường – vẫn đi được); đã lỡ ở dưới nước thì cho đi ra
      const w = this.map.water;
      if (w.at(p) && !this.map.where.roadAt(p) && !w.at({ x: px, y: py })) {
        p.x = px;
        p.y = py;
        p.v = 0;
      }
      this.collideVehicles();
    }
    this.carrierStep();
    this.planStop();
    // Vật cản cho tài xế: người chơi + người đi bộ đang ở lòng đường
    this.obstacles.length = 0;
    const onRoadNow = !riding && this.map.where.roadAt(p) !== null;
    if (onRoadNow) this.obstacles.push({ x: p.x, y: p.y, r, player: true });
    for (const q of this.peds.peds) if (q.onRoad) this.obstacles.push({ x: q.x, y: q.y, r: 0.3, player: false });
    this.sim.step();
    if (riding) {
      const v = this.carrierVehicle();
      if (v) this.syncRider(v);
    }
    this.peds.step(DT, this.canCross);
    this.time += DT;
    for (const [id, t] of this.contact) if (this.time > t) this.contact.delete(id);
    if (!riding) this.detect(onRoadNow);
    else this.blind = null;
    if (this.sim.tick % 30 === 0) this.direct();
    if (this.sim.tick % 60 === 0) this.clearStuck();
    if (!this.arrived && !riding && this.gate && dist(p, this.gate) < ARRIVE_RADIUS) this.arrived = true;
  }

  /** Gỡ xe kẹt cứng lâu ở xa học sinh (học sinh không thấy) – mạng làn suy từ OSM đôi khi có nút giao quá sát nhau. */
  private clearStuck(): void {
    const p = this.player;
    const cv = this.carrier && !this.carrier.released ? this.carrier.vid : -1;
    for (const v of [...this.sim.vehicles]) {
      if (v.id === cv) continue;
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
    const cv = this.carrier && !this.carrier.released ? this.carrier.vid : -1;
    if (p.mode === "ride") return;
    for (const v of this.sim.vehicles) {
      if (v.id === cv || !heavyOf(v.type) || v.lane.junction !== null || v.wantTurn) continue;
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
    const stop = Math.min(v.type === "bus" ? this.busStopGap(v) : Infinity, this.carrierStopGap(v));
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
      if (o.player && heavyOf(v.type) && this.playerHidden(v)) continue;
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
    const body = collisionBody(p.mode, p);
    for (const v of this.sim.vehicles) {
      if (Math.abs(v.pose.x - p.x) > 20 || Math.abs(v.pose.y - p.y) > 20) continue;
      let best: { o: Vehicle["obbs"][number]; nu: number; nw: number; push: number } | null = null;
      for (let i = 0; i < v.obbCount; i++) {
        const o = v.obbs[i];
        for (const point of body.points) {
          const dx = point.x - o.cx;
          const dy = point.y - o.cy;
          const lu = dx * o.fx + dy * o.fy;
          const lw = dx * o.fy - dy * o.fx;
          const cu = Math.max(-o.hl, Math.min(o.hl, lu));
          const cw = Math.max(-o.hw, Math.min(o.hw, lw));
          const ex = lu - cu;
          const ew = lw - cw;
          const d = Math.hypot(ex, ew);
          if (d >= body.radius) continue;
          let nu = ex;
          let nw = ew;
          let push = body.radius - d;
          if (d < 1e-6) {
            const du = o.hl - Math.abs(lu);
            const dw = o.hw - Math.abs(lw);
            if (du < dw) {
              nu = Math.sign(lu) || 1;
              nw = 0;
              push = du + body.radius;
            } else {
              nu = 0;
              nw = Math.sign(lw) || 1;
              push = dw + body.radius;
            }
          } else {
            nu /= d;
            nw /= d;
          }
          if (!best || push > best.push) best = { o, nu, nw, push };
        }
      }
      if (!best) continue;
      const { o, nu, nw, push } = best;
      const impact = Math.max(Math.abs(p.v), Math.max(0, v.v));
      const freshContact = !this.contact.has(v.id);
      p.x += (nu * o.fx + nw * o.fy) * push;
      p.y += (nu * o.fy - nw * o.fx) * push;
      const kick = Math.min(3, 0.6 + Math.abs(p.v) * 0.4 + Math.max(0, v.v) * 0.25);
      p.x += (nu * o.fx + nw * o.fy) * kick * 0.15;
      p.y += (nu * o.fy - nw * o.fx) * kick * 0.15;
      p.v = p.mode === "walk" ? 0 : -Math.min(1.5, Math.abs(p.v) * 0.35);
      this.contact.set(v.id, this.time + 2.5);
      // Codex — bắt đầu: mọi lần tiếp xúc mới đều báo; chỉ va đủ mạnh mới kết thúc lượt.
      if (freshContact) this.emit("va-cham", v.id, v);
      if (impact > 0.6 && !this.arrived) this.failed ??= { reason: "va-cham", vehicleType: v.type };
      // Codex — kết thúc: cảnh báo không phụ thuộc riêng tốc độ xe AI.
    }
  }

  // Codex — bắt đầu: kiểm tra nhiều vòng tròn từ đuôi tới đầu xe, không đợi tâm xe chui vào tường.
  private resolveStaticCollision(): boolean {
    const p = this.player;
    let hit = false;
    for (let pass = 0; pass < 2; pass++) {
      const body = collisionBody(p.mode, p);
      let moved = false;
      for (const point of body.points) {
        const x = point.x;
        const y = point.y;
        if (!this.map.colliders.resolve(point, body.radius)) continue;
        p.x += point.x - x;
        p.y += point.y - y;
        hit = true;
        moved = true;
      }
      if (!moved) break;
    }
    return hit;
  }
  // Codex — kết thúc: bánh trước/đuôi xe chạm mặt tiền đúng lúc.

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
      // vừa ra khỏi nhà (15 giây đầu, trong 20 m quanh cửa): đang dắt / đi xe ra lòng đường, chưa tính lỗi đi trên vỉa hè
      const leaving = this.time < 15 && dist(p, this.start) < 20;
      if (!onRoad && !xing && p.v > 0.5 && !leaving) {
        this.sidewalkT += DT;
        if (this.sidewalkT > 2 && !this.walkFlag) {
          this.walkFlag = true;
          this.emit(p.mode === "moto" ? "xe-may-tren-via-he" : "xe-dap-tren-via-he");
        }
      } else {
        this.sidewalkT = 0;
        if (onRoad) this.walkFlag = false;
      }
    }
    // Vùng mù xe lớn (thường trực): ghi lỗi khi xe đang rẽ / bật xi nhan / em đang ở lòng đường; ở lâu trong vùng mù
    // của xe đang rẽ → thua
    const prev = this.blind;
    let hit: BlindHit | null = null;
    for (const v of this.sim.vehicles) {
      if (!heavyOf(v.type)) continue;
      if (Math.abs(v.pose.x - p.x) > 25 || Math.abs(v.pose.y - p.y) > 25) continue;
      if (!this.playerHidden(v)) continue;
      const turning = (v.lane.junction !== null && v.lane.turn !== "straight") || v.signal !== "none";
      if (!hit || (turning && !hit.danger)) hit = { vid: v.id, type: v.type, danger: turning, t: 0 };
      if (turning || onRoad) this.emit("vung-mu-xe-lon", v.id, v);
    }
    if (hit) {
      this.blindTotal += DT;
      if (hit.danger) hit.t = prev && prev.danger && prev.vid === hit.vid ? prev.t + DT : DT;
      if (hit.t >= BLIND_FAIL_S && !this.arrived && this.time > BLIND_GRACE_S) this.failed ??= { reason: "vung-mu", vehicleType: hit.type };
    }
    this.blind = this.arrived || this.failed?.reason === "va-cham" ? null : hit;
  }

  /** Tài xế xe lớn v không thấy em: tâm người, hoặc đầu / đuôi xe hai bánh, nằm trong vùng mù của đúng loại người em. */
  playerHidden(v: Vehicle): boolean {
    const p = this.player;
    const person = personOf(p.mode);
    for (const q of bodyPoints(p.mode, p)) if (inBlindZone(q, v, person)) return true;
    return false;
  }

  private emit(code: MistakeCode, vehicle?: number, v?: Vehicle, law?: string[]): void {
    const key = `${code}:${vehicle ?? ""}`;
    if ((this.cooldown.get(key) ?? -Infinity) > this.time) return;
    this.cooldown.set(key, this.time + (code === "vung-mu-xe-lon" ? 8 : code === "va-cham" ? 0.75 : 4));
    const m: MistakeEvent = { code, t: this.time, x: this.player.x + this.origin.x, y: this.player.y + this.origin.y, vehicle, vehicleType: v?.type };
    if (law) m.law = law;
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
    return Math.max(0, 100 - this.mistakes.reduce((s, m) => s + MISTAKE_WEIGHT[m.code], 0));
  }
}

/**
 * Các làn cùng chiều của cùng đoạn đường với lane (mã làn của roadnet: e<đoạn><f|b><k>, k tăng từ trái sang phải): hướng
 * so với lane, số làn cách, khoảng cách tim làn (m).
 */
export function siblingLanes(net: Network, lane: Lane): { lane: Lane; dir: "left" | "right"; hop: number; dist: number }[] {
  const m = /^(e\d+[fb])(\d+)$/.exec(lane.id);
  if (!m) return [];
  const k = Number(m[2]);
  const out: { lane: Lane; dir: "left" | "right"; hop: number; dist: number }[] = [];
  for (let j = Math.max(0, k - 3); j <= k + 3; j++) {
    if (j === k) continue;
    const l = net.byId.get(m[1] + j);
    if (!l || l.junction) continue;
    out.push({ lane: l, dir: j < k ? "left" : "right", hop: Math.abs(j - k), dist: (Math.abs(j - k) * (lane.width + l.width)) / 2 });
  }
  return out;
}

/** Làn (không trong nút giao, cho phép loại xe) gần điểm p nhất có hướng gần h; trả làn + quãng dọc làn của điểm chiếu. */
export function laneSpot(net: Network, p: Vec2, h: number, type: CarrierType | "motorbike", maxD = 30, minCos = 0.5): { lane: Lane; s: number } | null {
  const coord = { s: 0, u: 0 };
  let best: { lane: Lane; s: number; d: number } | null = null;
  for (const l of net.lanes) {
    if (l.junction || !l.allowed.has(type) || l.length < 8) continue;
    projectToLane(l, p.x, p.y, coord);
    if (coord.s < 0.5 || coord.s > l.length - 0.5) continue;
    const d = Math.abs(coord.u);
    if (best && d >= best.d) continue;
    const q = lanePoint(l, coord.s);
    if (Math.cos(Math.atan2(q.ty, q.tx) - h) < minCos) continue;
    best = { lane: l, s: coord.s, d };
  }
  return best && best.d < maxD ? { lane: best.lane, s: best.s } : null;
}

/**
 * Đặt học sinh gần điểm p (toạ độ cục bộ), hướng gần h: đi bộ → trên vỉa hè (không ở lòng đường, không trên vạch qua đường);
 * xe đạp → sát mép phải làn đi cùng chiều. Không tìm được thì đứng đúng p.
 */
export function placePlayer(map: JourneyMap, mode: TravelMode, p: Vec2, h: number): Vec2 & { h: number } {
  // xe đạp điện / ngồi xe: như xe đạp (mép phải làn cùng chiều)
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
        if (map.where.roadAt(q) || map.colliders.inside(q) || map.water.at(q)) continue;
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
      if (!map.where.roadAt(q) && !map.colliders.inside(q) && !map.water.at(q)) return { ...q, h };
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
