/**
 * NHIỆM VỤ TỪ NHÀ – M2: mô hình đường phố quanh người chơi (thuần TypeScript, test missionStreet.test.ts). Toạ độ ĐÔNG/BẮC.
 *  - đoạn đường từ mạng đường của Hành trình (OSM – loại đường, một chiều u → v); bề rộng nửa đường ƯỚC LƯỢNG theo loại đường
 *    (minh họa, không phải số đo) – để biết đang ở lòng đường / vỉa hè / trong nhà;
 *  - nhà (ô bản đồ quanh người chơi) để chặn đi xuyên nhà;
 *  - đèn tín hiệu tại các nút có traffic_signals của OSM. PHA ĐÈN là MINH HỌA (chưa đo thực địa): chu kỳ 60 s, hai hướng
 *    vuông góc luân phiên, lệch pha theo nút.
 */
import type { Vec2 } from "@/game/logic/geometry";
import type { RoadGraph } from "@/journey/route";
import type { OsmBuilding } from "@/journey/osm";

/** Nửa bề rộng lòng đường theo loại đường (m) – ước lượng minh họa. */
export const HALF_WIDTH: Record<string, number> = {
  trunk: 8,
  primary: 7,
  secondary: 5.5,
  tertiary: 4.5,
  unclassified: 3.5,
  residential: 3.2,
  living_street: 2.6,
};
/** Dải vỉa hè ngoài mép lòng đường (m) – ước lượng. */
export const SIDEWALK = 3.5;

export interface StreetSeg {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  /** cạnh của mạng đường; dir = hướng đơn vị u → v của đoạn */
  e: number;
  dx: number;
  dy: number;
  half: number;
  oneway: boolean;
}

const CELL = 40;
const key = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;

/** Điểm của cạnh e theo chiều u → v (gồm hai nút đầu). */
export function edgePoints(g: RoadGraph, e: number): Vec2[] {
  return [{ x: g.xs[g.eu[e]], y: g.ys[g.eu[e]] }, ...g.egeo[e], { x: g.xs[g.ev[e]], y: g.ys[g.ev[e]] }];
}

const segIndex = new WeakMap<RoadGraph, Map<string, StreetSeg[]>>();

/** Lưới 40 m các đoạn đường của cả mạng (dựng một lần cho mỗi mạng đường). */
function segmentsOf(g: RoadGraph): Map<string, StreetSeg[]> {
  let m = segIndex.get(g);
  if (m) return m;
  m = new Map();
  for (let e = 0; e < g.eu.length; e++) {
    const pts = edgePoints(g, e);
    const half = HALF_WIDTH[g.classes[g.ecls[e]]] ?? 3.2;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      const L = Math.hypot(b.x - a.x, b.y - a.y);
      if (L < 0.05) continue;
      const s: StreetSeg = { ax: a.x, ay: a.y, bx: b.x, by: b.y, e, dx: (b.x - a.x) / L, dy: (b.y - a.y) / L, half, oneway: !!g.eoneway[e] };
      // ghi vào mọi ô mà khung bao (nới nửa bề rộng + vỉa hè) chạm
      const pad = half + SIDEWALK;
      for (let i0 = Math.floor((Math.min(a.x, b.x) - pad) / CELL); i0 <= Math.floor((Math.max(a.x, b.x) + pad) / CELL); i0++)
        for (let j0 = Math.floor((Math.min(a.y, b.y) - pad) / CELL); j0 <= Math.floor((Math.max(a.y, b.y) + pad) / CELL); j0++) {
          const k = `${i0},${j0}`;
          (m.get(k) ?? m.set(k, []).get(k)!).push(s);
        }
    }
  }
  segIndex.set(g, m);
  return m;
}

export interface StreetHit {
  seg: StreetSeg;
  /** khoảng cách tới tim đoạn (m) */
  d: number;
}

export type StreetZone = "road" | "sidewalk" | "off";

export class StreetModel {
  readonly g: RoadGraph;
  private segs: Map<string, StreetSeg[]>;
  private bgrid = new Map<string, { pts: [number, number][]; x0: number; x1: number; y0: number; y1: number }[]>();
  constructor(g: RoadGraph) {
    this.g = g;
    this.segs = segmentsOf(g);
  }

  /** Đoạn đường gần p nhất (trong ô quanh p). */
  nearest(p: Vec2): StreetHit | null {
    let best: StreetHit | null = null;
    for (const s of this.segs.get(key(p.x, p.y)) ?? []) {
      const ex = s.bx - s.ax;
      const ey = s.by - s.ay;
      const L2 = ex * ex + ey * ey || 1;
      const t = Math.max(0, Math.min(1, ((p.x - s.ax) * ex + (p.y - s.ay) * ey) / L2));
      const d = Math.hypot(s.ax + ex * t - p.x, s.ay + ey * t - p.y);
      // ưu tiên đoạn mà p nằm trong lòng (đường lớn giao đường nhỏ)
      if (!best || d - s.half < best.d - best.seg.half) best = { seg: s, d };
    }
    return best;
  }

  zone(p: Vec2): StreetZone {
    const h = this.nearest(p);
    if (!h) return "off";
    if (h.d <= h.seg.half) return "road";
    if (h.d <= h.seg.half + SIDEWALK) return "sidewalk";
    return "off";
  }

  /** Nạp nhà quanh người chơi (thay lưới cũ). */
  setBuildings(buildings: readonly OsmBuilding[]): void {
    const grid = new Map<string, { pts: [number, number][]; x0: number; x1: number; y0: number; y1: number }[]>();
    for (const b of buildings) {
      if (b.pts.length < 3 || b.building_part) continue;
      let x0 = Infinity,
        x1 = -Infinity,
        y0 = Infinity,
        y1 = -Infinity;
      for (const [x, y] of b.pts) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
      const rec = { pts: b.pts as [number, number][], x0, x1, y0, y1 };
      for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++)
        for (let j = Math.floor(y0 / CELL); j <= Math.floor(y1 / CELL); j++) {
          const k = `${i},${j}`;
          (grid.get(k) ?? grid.set(k, []).get(k)!).push(rec);
        }
    }
    this.bgrid = grid;
  }

  /** Điểm nằm trong nhà (không tính lòng đường – dữ liệu nhà đôi khi lấn ra đường). */
  blocked(p: Vec2): boolean {
    for (const b of this.bgrid.get(key(p.x, p.y)) ?? []) {
      if (p.x < b.x0 || p.x > b.x1 || p.y < b.y0 || p.y > b.y1) continue;
      let inside = false;
      const pts = b.pts;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i];
        const [xj, yj] = pts[j];
        if (yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) {
        const h = this.nearest(p);
        return !(h && h.d <= h.seg.half);
      }
    }
    return false;
  }

  /** Nút có đèn tín hiệu trong bán kính r quanh p. */
  signalsNear(p: Vec2, r: number): number[] {
    const out: number[] = [];
    const C = 200;
    for (let i = Math.floor((p.x - r) / C); i <= Math.floor((p.x + r) / C); i++)
      for (let j = Math.floor((p.y - r) / C); j <= Math.floor((p.y + r) / C); j++)
        for (const n of this.g.grid.get(`${i},${j}`) ?? []) if (this.g.signal[n] && Math.hypot(this.g.xs[n] - p.x, this.g.ys[n] - p.y) <= r) out.push(n);
    return out;
  }
}

export type Light = "green" | "yellow" | "red";
export const SIGNAL_PERIOD = 60;

/** Trục chính của nút (hướng cạnh kề đầu tiên, rad). */
export function signalAxis(g: RoadGraph, n: number): number {
  const e = g.adj[g.off[n]];
  const pts = edgePoints(g, e);
  const [a, b] = g.eu[e] === n ? [pts[0], pts[1]] : [pts[pts.length - 1], pts[pts.length - 2]];
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/**
 * Đèn cho hướng tới `heading` (rad, đông/bắc) tại nút n lúc `time` (s). Hướng gần trục chính: xanh 0–26 s, vàng 26–29 s, đỏ
 * còn lại; hướng vuông góc: đỏ 0–30 s, xanh 30–56 s, vàng 56–59 s. Lệch pha theo số nút (minh họa).
 */
export function signalLight(g: RoadGraph, n: number, heading: number, time: number): Light {
  const t = (((time + ((n * 7) % SIGNAL_PERIOD)) % SIGNAL_PERIOD) + SIGNAL_PERIOD) % SIGNAL_PERIOD;
  const main = Math.abs(Math.cos(heading - signalAxis(g, n))) >= Math.SQRT1_2;
  if (main) return t < 26 ? "green" : t < 29 ? "yellow" : "red";
  return t < 30 ? "red" : t < 56 ? "green" : t < 59 ? "yellow" : "red";
}
