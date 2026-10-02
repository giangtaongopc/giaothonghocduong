// Mạng làn đường (lane graph). Thuần TypeScript – không phụ thuộc React/three.
//
// Quy ước toạ độ giống src/game/logic/geometry.ts: x hướng Đông, y hướng Bắc (mét).
// Mỗi làn là một polyline đã tham số hoá theo độ dài cung s (0 → length).
// Độ lệch ngang u đo từ tim làn, DƯƠNG = bên PHẢI theo chiều xe chạy (như trục u trong geometry.ts).
//
// Cấu hình có hai cách khai báo (đều là dữ liệu, không viết cứng trong component):
//  - roads: một tuyến đường nhiều làn song song, sinh làn tự động từ đường tham chiếu (mép trái chiều đi);
//  - lanes: làn khai báo trực tiếp bằng polyline (vd. làn rẽ trong nút giao ở GĐ2).

import type { Vec2 } from "../logic/geometry";
import type { VehicleType } from "./types";

export type Marking = "none" | "dashed" | "solid" | "double-yellow";

export interface LaneConfig {
  id: string;
  points: Vec2[];
  width: number;
  /** Tốc độ giới hạn trong game (m/s). */
  speedLimit: number;
  /** Loại xe được phép chạy trong làn. */
  allowed: VehicleType[];
  /** Các làn nối tiếp (tại nút giao). */
  next?: string[];
  /**
   * Làn con: độ lệch ngang tim từng làn con (m, dương = bên phải tim làn).
   * Xe máy chạy song song theo các làn con – đặc trưng đường phố Việt Nam.
   */
  subLanes?: number[];
  /** Có sinh xe ở đầu làn này không (chỉ áp dụng cho làn không có làn phía trước). Mặc định: có. */
  spawn?: boolean;
}

export type RoadLaneConfig = Omit<LaneConfig, "points">;

export interface RoadConfig {
  id: string;
  /** Đường tham chiếu = MÉP TRÁI của chiều đi (tim đường). Các làn xếp từ trái sang phải. */
  points: Vec2[];
  lanes: RoadLaneConfig[];
  /** Vạch kẻ tại các ranh giới, từ mép trái sang mép phải: lanes.length + 1 phần tử. */
  markings: Marking[];
}

export interface NetworkConfig {
  id: string;
  roads?: RoadConfig[];
  lanes?: LaneConfig[];
}

export interface Neighbor {
  lane: Lane;
  /** Khoảng cách ngang giữa hai tim làn (m, luôn dương). */
  dist: number;
  /** Vạch đứt → được phép chuyển làn. */
  canChange: boolean;
}

export interface Lane {
  id: string;
  /** Chỉ số trong Network.lanes (dùng làm khoá mảng cho nhanh). */
  index: number;
  road: string | null;
  points: Vec2[];
  /** Độ dài cung tích luỹ tại từng điểm của polyline. */
  cum: number[];
  length: number;
  width: number;
  speedLimit: number;
  allowed: ReadonlySet<VehicleType>;
  subLanes: number[];
  spawn: boolean;
  next: Lane[];
  prev: Lane[];
  left: Neighbor | null;
  right: Neighbor | null;
  markingLeft: Marking;
  markingRight: Marking;
}

export interface Network {
  id: string;
  lanes: Lane[];
  byId: ReadonlyMap<string, Lane>;
  /** Làn đầu vào: không có làn phía trước, được sinh xe. */
  entries: Lane[];
  roads: RoadConfig[];
}

const MOTORBIKE_HALF_WIDTH = 0.4;

/** Pháp tuyến bên phải của đoạn a → b (đơn vị). */
function segRight(a: Vec2, b: Vec2): Vec2 {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy);
  return { x: dy / l, y: -dx / l };
}

/** Polyline song song, lệch sang PHẢI một khoảng d (d âm = sang trái). Góc gấp dùng nối vát (miter). */
export function offsetPolyline(points: readonly Vec2[], d: number): Vec2[] {
  const n = points.length;
  const out: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const nPrev = i > 0 ? segRight(points[i - 1], points[i]) : null;
    const nNext = i < n - 1 ? segRight(points[i], points[i + 1]) : null;
    let nx: number;
    let ny: number;
    let scale = 1;
    if (nPrev && nNext) {
      nx = nPrev.x + nNext.x;
      ny = nPrev.y + nNext.y;
      const l = Math.hypot(nx, ny) || 1;
      nx /= l;
      ny /= l;
      scale = 1 / Math.max(nx * nNext.x + ny * nNext.y, 0.2);
    } else {
      const m = (nPrev ?? nNext) as Vec2;
      nx = m.x;
      ny = m.y;
    }
    out.push({ x: points[i].x + nx * d * scale, y: points[i].y + ny * d * scale });
  }
  return out;
}

function makeLane(cfg: LaneConfig, index: number, road: string | null, markingLeft: Marking, markingRight: Marking): Lane {
  if (cfg.points.length < 2) throw new Error(`Làn ${cfg.id}: cần ít nhất 2 điểm`);
  const cum = [0];
  for (let i = 1; i < cfg.points.length; i++) {
    const d = Math.hypot(cfg.points[i].x - cfg.points[i - 1].x, cfg.points[i].y - cfg.points[i - 1].y);
    if (d < 1e-6) throw new Error(`Làn ${cfg.id}: hai điểm liên tiếp trùng nhau`);
    cum.push(cum[i - 1] + d);
  }
  return {
    id: cfg.id,
    index,
    road,
    points: cfg.points.map((p) => ({ x: p.x, y: p.y })),
    cum,
    length: cum[cum.length - 1],
    width: cfg.width,
    speedLimit: cfg.speedLimit,
    allowed: new Set(cfg.allowed),
    subLanes: [...(cfg.subLanes ?? [])].sort((a, b) => a - b),
    spawn: cfg.spawn ?? true,
    next: [],
    prev: [],
    left: null,
    right: null,
    markingLeft,
    markingRight,
  };
}

/** Dựng mạng làn từ cấu hình và kiểm tra tính hợp lệ (ném lỗi nếu sai). */
export function buildNetwork(cfg: NetworkConfig): Network {
  const lanes: Lane[] = [];
  const byId = new Map<string, Lane>();
  const pendingNext: [Lane, string[]][] = [];

  const add = (lane: Lane, next: string[] | undefined) => {
    if (byId.has(lane.id)) throw new Error(`Trùng id làn: ${lane.id}`);
    byId.set(lane.id, lane);
    lanes.push(lane);
    pendingNext.push([lane, next ?? []]);
  };

  for (const road of cfg.roads ?? []) {
    if (road.markings.length !== road.lanes.length + 1) {
      throw new Error(`Đường ${road.id}: cần ${road.lanes.length + 1} vạch kẻ ranh giới`);
    }
    const built: Lane[] = [];
    let offset = 0;
    road.lanes.forEach((lc, k) => {
      const center = offset + lc.width / 2;
      offset += lc.width;
      const lane = makeLane({ ...lc, points: offsetPolyline(road.points, center) }, lanes.length, road.id, road.markings[k], road.markings[k + 1]);
      built.push(lane);
      add(lane, lc.next);
    });
    for (let k = 0; k < built.length; k++) {
      const a = built[k];
      if (k > 0) {
        const b = built[k - 1];
        a.left = { lane: b, dist: (a.width + b.width) / 2, canChange: a.markingLeft === "dashed" };
      }
      if (k < built.length - 1) {
        const b = built[k + 1];
        a.right = { lane: b, dist: (a.width + b.width) / 2, canChange: a.markingRight === "dashed" };
      }
    }
  }

  for (const lc of cfg.lanes ?? []) add(makeLane(lc, lanes.length, null, "none", "none"), lc.next);

  for (const [lane, next] of pendingNext) {
    for (const id of next) {
      const n = byId.get(id);
      if (!n) throw new Error(`Làn ${lane.id}: làn nối tiếp không tồn tại (${id})`);
      lane.next.push(n);
      n.prev.push(lane);
    }
  }

  for (const lane of lanes) {
    if (!(lane.width > 0)) throw new Error(`Làn ${lane.id}: bề rộng không hợp lệ`);
    if (!(lane.speedLimit > 0)) throw new Error(`Làn ${lane.id}: tốc độ giới hạn không hợp lệ`);
    if (lane.allowed.size === 0) throw new Error(`Làn ${lane.id}: chưa khai báo loại xe được phép`);
    for (const off of lane.subLanes) {
      if (Math.abs(off) + MOTORBIKE_HALF_WIDTH > lane.width / 2 + 1e-9) {
        throw new Error(`Làn ${lane.id}: làn con ${off} m nằm ngoài bề rộng làn`);
      }
    }
    for (const nb of [lane.left, lane.right]) {
      // Làn kề phải song song: cùng độ dài để quãng đường s tương ứng 1–1 khi chuyển làn.
      if (nb && Math.abs(nb.lane.length - lane.length) > 0.01 * lane.length + 0.01) {
        throw new Error(`Làn ${lane.id} và ${nb.lane.id}: làn kề phải song song, cùng độ dài`);
      }
    }
  }

  return {
    id: cfg.id,
    lanes,
    byId,
    entries: lanes.filter((l) => l.prev.length === 0 && l.spawn),
    roads: cfg.roads ?? [],
  };
}

export interface LanePoint {
  x: number;
  y: number;
  /** Tiếp tuyến đơn vị theo chiều xe chạy. */
  tx: number;
  ty: number;
}

/** Chỉ số đoạn chứa quãng đường s (tìm nhị phân). Ngoài hai đầu → đoạn đầu / cuối (để ngoại suy). */
function segmentAt(lane: Lane, s: number): number {
  const last = lane.cum.length - 2;
  if (s <= 0) return 0;
  if (s >= lane.length) return last;
  let lo = 0;
  let hi = last;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (lane.cum[mid] <= s) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Điểm trên tim làn tại quãng đường s (s < 0 hoặc s > length: ngoại suy thẳng theo đoạn đầu / cuối). */
export function lanePoint(lane: Lane, s: number, out: LanePoint = { x: 0, y: 0, tx: 1, ty: 0 }): LanePoint {
  const i = segmentAt(lane, s);
  const a = lane.points[i];
  const b = lane.points[i + 1];
  const segLen = lane.cum[i + 1] - lane.cum[i];
  const tx = (b.x - a.x) / segLen;
  const ty = (b.y - a.y) / segLen;
  const d = s - lane.cum[i];
  out.x = a.x + tx * d;
  out.y = a.y + ty * d;
  out.tx = tx;
  out.ty = ty;
  return out;
}

/** Điểm thế giới tại (s, u) của làn. */
export function laneToWorld(lane: Lane, s: number, u: number): Vec2 {
  const p = lanePoint(lane, s);
  return { x: p.x + p.ty * u, y: p.y - p.tx * u };
}

export interface LaneCoord {
  s: number;
  u: number;
}

/** Chiếu điểm (x, y) lên làn → (s, u). Ngoài hai đầu làn được ngoại suy thẳng. */
export function projectToLane(lane: Lane, x: number, y: number, out: LaneCoord = { s: 0, u: 0 }): LaneCoord {
  const p = lane.points;
  const last = p.length - 2;
  let best = Infinity;
  for (let i = 0; i <= last; i++) {
    const a = p[i];
    const segLen = lane.cum[i + 1] - lane.cum[i];
    const tx = (p[i + 1].x - a.x) / segLen;
    const ty = (p[i + 1].y - a.y) / segLen;
    const dx = x - a.x;
    const dy = y - a.y;
    let t = dx * tx + dy * ty;
    if (i > 0 && t < 0) t = 0;
    if (i < last && t > segLen) t = segLen;
    const ex = dx - tx * t;
    const ey = dy - ty * t;
    const dist = ex * ex + ey * ey;
    if (dist < best) {
      best = dist;
      out.s = lane.cum[i] + t;
      out.u = dx * ty - dy * tx;
    }
  }
  return out;
}
