/**
 * THÀNH PHỐ GĐ2 – bộ sinh thế giới (thuần TypeScript, tất định, không phụ thuộc Three/React).
 * Vào: mạng đường + mặt bằng nhà thật (OSM/Overture qua nguyen-hue.json). Ra: kế hoạch đặt nhà bằng thư viện nhà phố
 * (city/buildingLibrary.ts), khối nhà phía sau, khối nhà cao/đặc biệt, cây vỉa hè – để lớp vẽ chỉ việc vẽ.
 *
 * Quy tắc (chủ dự án duyệt 03/12/2026): nhà thường vẽ đơn giản bằng mẫu có sẵn ghép lại, không cần tên/biển cửa hiệu;
 * nhà > 6 tầng hoặc mặt bằng méo → khối nhà tự sinh; toà biểu tượng/địa danh dựng riêng ở GĐ4 (ở đây chỉ đánh dấu).
 */
import { VEHICLE_ROADS, buildingHeight, polygonArea, roadWidth, type MapBuilding, type MapRoad, type P2 } from "../world/mapData";
import { pickBuilding, type BuildingModel } from "./buildingLibrary";

export interface OrientedRect {
  center: P2;
  /** trục dọc cạnh thứ nhất (đơn vị) */
  u: P2;
  /** trục vuông góc (đơn vị) */
  v: P2;
  hu: number;
  hv: number;
}

/** Bao lồi (monotone chain). */
export function convexHull(pts: readonly P2[]): P2[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: P2[] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  const upper: P2[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop();
    upper.push(q);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

/** Hình chữ nhật bao nhỏ nhất (xoay theo từng cạnh bao lồi). */
export function minAreaRect(pts: readonly P2[]): OrientedRect {
  const h = convexHull(pts);
  let best: OrientedRect | null = null;
  let bestA = Infinity;
  for (let i = 0; i < h.length; i++) {
    const a = h[i];
    const b = h[(i + 1) % h.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 1e-6) continue;
    const u: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const v: P2 = [-u[1], u[0]];
    let u0 = Infinity,
      u1 = -Infinity,
      v0 = Infinity,
      v1 = -Infinity;
    for (const q of h) {
      const pu = q[0] * u[0] + q[1] * u[1];
      const pv = q[0] * v[0] + q[1] * v[1];
      u0 = Math.min(u0, pu);
      u1 = Math.max(u1, pu);
      v0 = Math.min(v0, pv);
      v1 = Math.max(v1, pv);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (area < bestA) {
      bestA = area;
      const cu = (u0 + u1) / 2;
      const cv = (v0 + v1) / 2;
      best = { center: [u[0] * cu + v[0] * cv, u[1] * cu + v[1] * cv], u, v, hu: (u1 - u0) / 2, hv: (v1 - v0) / 2 };
    }
  }
  return best ?? { center: pts[0] ?? [0, 0], u: [1, 0], v: [0, 1], hu: 0, hv: 0 };
}

function distToPolyline(p: P2, line: readonly P2[]): number {
  let d = Infinity;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1];
    const b = line[i];
    const ab: P2 = [b[0] - a[0], b[1] - a[1]];
    const L2 = ab[0] * ab[0] + ab[1] * ab[1] || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / L2));
    d = Math.min(d, Math.hypot(a[0] + ab[0] * t - p[0], a[1] + ab[1] * t - p[1]));
  }
  return d;
}

/** Chỉ mục lưới thô cho đường (tra đường gần nhanh). */
export class RoadIndex {
  private cells = new Map<string, MapRoad[]>();
  constructor(
    readonly roads: readonly MapRoad[],
    private size = 60,
  ) {
    for (const r of roads) {
      const seen = new Set<string>();
      for (const [x, z] of r.pts) {
        for (const dx of [-1, 0, 1])
          for (const dz of [-1, 0, 1]) {
            const k = `${Math.floor(x / size) + dx},${Math.floor(z / size) + dz}`;
            if (seen.has(k)) continue;
            seen.add(k);
            const c = this.cells.get(k);
            if (c) c.push(r);
            else this.cells.set(k, [r]);
          }
      }
    }
  }
  /** Khoảng cách tới MÉP đường gần nhất (trừ nửa bề rộng mặt đường). */
  edgeDistance(p: P2): number {
    const list = this.cells.get(`${Math.floor(p[0] / this.size)},${Math.floor(p[1] / this.size)}`) ?? [];
    let d = Infinity;
    for (const r of list) d = Math.min(d, distToPolyline(p, r.pts) - (VEHICLE_ROADS.has(r.highway ?? "") ? roadWidth(r) / 2 : 1));
    return d;
  }
}

export type BuildingRole = "rowhouse" | "block" | "landmark";

/** Nhà một mẫu thư viện đặt trên mặt đất. rotY: mặt tiền mẫu (+Z) quay về hướng (sin rotY, cos rotY). */
export interface HousePlacement {
  model: string;
  x: number;
  z: number;
  rotY: number;
  sx: number;
  sz: number;
  color: string;
  height: number;
}
/** Khối hộp phía sau mặt tiền (lấp phần mặt bằng sâu hơn mẫu nhà). */
export interface BackBlock {
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
  h: number;
  color: string;
}
export interface BuildingPlan {
  id: number;
  role: BuildingRole;
  floors: number;
  floorsInferred: boolean;
  houses: HousePlacement[];
  backs: BackBlock[];
}

export const MAX_LIBRARY_FLOORS = 6;
/** Bề ngang một căn nhà phố mục tiêu (m) – nhà ống Sài Gòn thường 4–6 m. */
export const ROW_UNIT = 5.2;
/** Toà/địa danh dựng riêng ở GĐ4 – không thay bằng mẫu nhà phố. */
export const LANDMARK_RE =
  /Ủy ban nhân dân Thành phố|Nhà hát Thành phố|Bưu điện Trung tâm|Nhà thờ Đức Bà|Bitexco Financial|Landmark 81|Vinhomes|Bảo tàng Thành phố/;

function lcg(s: number): number {
  return (Math.imul(s >>> 0, 1664525) + 1013904223) >>> 0;
}

/**
 * Lập kế hoạch cho một mặt bằng nhà:
 *  - landmark (theo tên) → để GĐ4;
 *  - > 6 tầng, quá nhỏ, hoặc mặt bằng méo (diện tích / hình chữ nhật bao < 0,6) → khối tự sinh;
 *  - còn lại → dãy nhà phố: mặt tiền = cạnh hình chữ nhật bao gần mép đường nhất, chia thành các căn ~5,2 m,
 *    mỗi căn chọn mẫu vừa bề ngang/số tầng, đặt sát mép trước; phần sâu còn lại lấp bằng khối hộp cùng màu.
 */
export function planBuilding(b: MapBuilding, roads: RoadIndex, levelH: number): BuildingPlan {
  const { h, inferred } = buildingHeight(b, levelH);
  const floors = Math.max(1, Math.round((h - 1.2) / levelH));
  const plan: BuildingPlan = { id: b.id, role: "block", floors, floorsInferred: inferred, houses: [], backs: [] };
  if (LANDMARK_RE.test(b.name ?? "")) return { ...plan, role: "landmark" };
  const area = polygonArea(b.pts);
  const r = minAreaRect(b.pts);
  const rectArea = 4 * r.hu * r.hv;
  if (floors > MAX_LIBRARY_FLOORS || area < 18 || rectArea <= 0 || area / rectArea < 0.6 || Math.min(r.hu, r.hv) < 1.4) return plan;

  // 4 cạnh: chọn cạnh có trung điểm gần mép đường nhất làm mặt tiền
  const sides: { n: P2; along: P2; half: number; deep: number }[] = [
    { n: r.v, along: r.u, half: r.hu, deep: r.hv * 2 },
    { n: [-r.v[0], -r.v[1]], along: r.u, half: r.hu, deep: r.hv * 2 },
    { n: r.u, along: r.v, half: r.hv, deep: r.hu * 2 },
    { n: [-r.u[0], -r.u[1]], along: r.v, half: r.hv, deep: r.hu * 2 },
  ];
  let front = sides[0];
  let bestD = Infinity;
  for (const s of sides) {
    const off = s === sides[0] || s === sides[1] ? r.hv : r.hu;
    const mid: P2 = [r.center[0] + s.n[0] * off, r.center[1] + s.n[1] * off];
    const d = roads.edgeDistance(mid);
    if (d < bestD - 0.5 || (Math.abs(d - bestD) <= 0.5 && s.half > front.half)) {
      bestD = d;
      front = s;
    }
  }
  const frontOff = front.deep / 2;
  const frontLen = front.half * 2;
  const count = Math.max(1, Math.min(14, Math.round(frontLen / ROW_UNIT)));
  const segW = frontLen / count;
  const rotY = Math.atan2(front.n[0], front.n[1]);
  let seed = lcg(b.id >>> 0);
  for (let i = 0; i < count; i++) {
    seed = lcg(seed + i);
    const pick = pickBuilding(segW, front.deep, floors, seed);
    const m: BuildingModel = pick.model;
    const sx = pick.sx;
    const sz = Math.min(pick.sz, 1); // không kéo sâu: phần sâu thừa dùng khối hộp phía sau
    const t = -front.half + segW * (i + 0.5);
    const edge: P2 = [r.center[0] + front.n[0] * frontOff + front.along[0] * t, r.center[1] + front.n[1] * frontOff + front.along[1] * t];
    // tâm mẫu lùi vào trong sao cho mép trước của mẫu (frontDepth) trùng mép mặt bằng
    const back = m.frontDepth * sz;
    const cx = edge[0] - front.n[0] * back;
    const cz = edge[1] - front.n[1] * back;
    plan.houses.push({ model: m.name, x: cx, z: cz, rotY, sx, sz, color: pick.color, height: m.height });
    const used = m.depth * sz;
    const rest = front.deep - used;
    if (rest > 1.2) {
      const bh = Math.max(levelH, Math.min(m.height * 0.8, floors * levelH)); // thấp hơn nhà mẫu để mặt tiền nổi bật
      const cd = used + rest / 2;
      plan.backs.push({
        x: edge[0] - front.n[0] * cd,
        z: edge[1] - front.n[1] * cd,
        rotY,
        w: Math.max(segW, m.width * sx) * 0.98,
        d: rest,
        h: bh,
        color: pick.color,
      });
    }
  }
  return { ...plan, role: "rowhouse" };
}

/**
 * Cây vỉa hè dọc đường xe chạy (vị trí SUY ĐOÁN, khoảng cách đều ~26 m – giảm 03/12 cho nhẹ, cách mép đường 1,6 m),
 * bỏ chỗ trùng nền nhà hoặc quá gần nút giao. Trả [x, z, seed].
 */
export function streetTreeSpots(roads: readonly MapRoad[], blocked: (p: P2) => boolean, step = 26): [number, number, number][] {
  const out: [number, number, number][] = [];
  const ends: P2[] = roads.flatMap((r) => [r.pts[0], r.pts[r.pts.length - 1]]);
  let s = 20261203;
  for (const r of roads) {
    if (!["primary", "secondary", "tertiary", "residential"].includes(r.highway ?? "")) continue;
    const off = roadWidth(r) / 2 + 1.6;
    let carry = step / 2;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1];
      const b = r.pts[i];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.01) continue;
      const d: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      const n: P2 = [-d[1], d[0]];
      let t = carry;
      for (; t < L; t += step) {
        for (const side of [-1, 1]) {
          s = lcg(s);
          const p: P2 = [a[0] + d[0] * t + n[0] * off * side, a[1] + d[1] * t + n[1] * off * side];
          if (ends.some((e) => Math.hypot(e[0] - p[0], e[1] - p[1]) < 9)) continue;
          if (!blocked(p)) out.push([p[0], p[1], s]);
        }
      }
      carry = t - L;
    }
  }
  return out;
}

/**
 * Đảo giữa đường (vòng xuyến, dải phân cách, bùng binh): vùng cây mà phần lớn mép (≥ 55 % điểm lấy mẫu mỗi 4 m) nằm sát
 * mép đường xe chạy (≤ 5 m). Chủ dự án yêu cầu 03/12: không trồng cây trên các đảo này.
 */
const ROAD_BOX = new WeakMap<object, [number, number, number, number]>();
function roadBox(r: MapRoad): [number, number, number, number] {
  let b = ROAD_BOX.get(r);
  if (!b) {
    b = [Infinity, -Infinity, Infinity, -Infinity];
    for (const [x, z] of r.pts) {
      b[0] = Math.min(b[0], x);
      b[1] = Math.max(b[1], x);
      b[2] = Math.min(b[2], z);
      b[3] = Math.max(b[3], z);
    }
    ROAD_BOX.set(r, b);
  }
  return b;
}

export const ROUNDABOUT_RE = /^(Công trường|Bùng binh|Vòng xoay|Vòng xuyến)/i;
export function isTrafficIsland(pts: readonly P2[], roads: readonly MapRoad[], name?: string): boolean {
  if (name && ROUNDABOUT_RE.test(name)) return true;
  // chỉ xét đường có khung bao chạm khung bao vùng (nới thêm 5 m + nửa bề rộng đường) – kết quả như cũ, nhanh hơn nhiều
  let x0 = Infinity,
    x1 = -Infinity,
    z0 = Infinity,
    z1 = -Infinity;
  for (const [x, z] of pts) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    z0 = Math.min(z0, z);
    z1 = Math.max(z1, z);
  }
  const veh = roads.filter((r) => {
    if (!VEHICLE_ROADS.has(r.highway ?? "")) return false;
    const b = roadBox(r);
    const m = 5 + roadWidth(r) / 2;
    return b[0] - m <= x1 && b[1] + m >= x0 && b[2] - m <= z1 && b[3] + m >= z0;
  });
  if (!veh.length) return false;
  const samples: P2[] = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let t = 0; t < L; t += 4) samples.push([a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L]);
  }
  if (!samples.length) return false;
  let near = 0;
  for (const p of samples) if (veh.some((r) => distToPolyline(p, r.pts) - roadWidth(r) / 2 <= 5)) near++;
  return near / samples.length >= 0.55;
}

/**
 * Cột đèn chiếu sáng dọc đường xe chạy (vị trí SUY ĐOÁN, OSM khu này gần như không có nút street_lamp):
 * so le hai bên, mỗi ~32 m, sát mép đường 0,6 m, cần đèn vươn ra lòng đường. Trả [x, z, rotY]
 * (rotY xoay cần đèn – trục +X cục bộ – về phía tim đường).
 */
export function streetLampSpots(roads: readonly MapRoad[], blocked: (p: P2) => boolean, step = 32): [number, number, number][] {
  const out: [number, number, number][] = [];
  const ends: P2[] = roads.flatMap((r) => [r.pts[0], r.pts[r.pts.length - 1]]);
  for (const r of roads) {
    if (!["primary", "secondary", "tertiary", "residential"].includes(r.highway ?? "")) continue;
    const off = roadWidth(r) / 2 + 0.6;
    let carry = step / 4;
    let side = r.id % 2 ? 1 : -1;
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1];
      const b = r.pts[i];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 0.01) continue;
      const d: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      const n: P2 = [-d[1], d[0]];
      let t = carry;
      for (; t < L; t += step) {
        side = -side;
        const p: P2 = [a[0] + d[0] * t + n[0] * off * side, a[1] + d[1] * t + n[1] * off * side];
        if (ends.some((e) => Math.hypot(e[0] - p[0], e[1] - p[1]) < 12)) continue;
        if (!blocked(p)) out.push([p[0], p[1], Math.atan2(side * n[1], -side * n[0])]);
      }
      carry = t - L;
    }
  }
  return out;
}

export interface CityPlan {
  plans: BuildingPlan[];
  houses: HousePlacement[];
  backs: BackBlock[];
  /** id các mặt bằng vẽ bằng khối tự sinh (nhà cao, méo) */
  blockIds: Set<number>;
  landmarkIds: Set<number>;
  stats: { buildings: number; rowhouse: number; block: number; landmark: number; houses: number; inferredFloors: number };
}

export function planCity(
  buildings: readonly MapBuilding[],
  roads: readonly MapRoad[],
  levelH: number,
  filter: (b: MapBuilding) => boolean = () => true,
  /** mặt bằng dựng riêng (GĐ4: nhà trong khuôn viên trường TĐN) – không thay bằng nhà phố/khối */
  specialIds: ReadonlySet<number> = new Set(),
): CityPlan {
  const idx = new RoadIndex(roads.filter((r) => VEHICLE_ROADS.has(r.highway ?? "") || r.highway === "pedestrian" || r.highway === "footway"));
  const plans: BuildingPlan[] = [];
  for (const b of buildings) {
    if (b.pts.length < 4 || !filter(b)) continue;
    if (polygonArea(b.pts) < 12) continue;
    if (specialIds.has(b.id)) {
      const { h, inferred } = buildingHeight(b, levelH);
      plans.push({ id: b.id, role: "landmark", floors: Math.max(1, Math.round((h - 1.2) / levelH)), floorsInferred: inferred, houses: [], backs: [] });
    } else plans.push(planBuilding(b, idx, levelH));
  }
  const houses = plans.flatMap((p) => p.houses);
  const backs = plans.flatMap((p) => p.backs);
  const count = (role: BuildingRole) => plans.filter((p) => p.role === role).length;
  return {
    plans,
    houses,
    backs,
    blockIds: new Set(plans.filter((p) => p.role === "block").map((p) => p.id)),
    landmarkIds: new Set(plans.filter((p) => p.role === "landmark").map((p) => p.id)),
    stats: {
      buildings: plans.length,
      rowhouse: count("rowhouse"),
      block: count("block"),
      landmark: count("landmark"),
      houses: houses.length,
      inferredFloors: plans.filter((p) => p.floorsInferred).length,
    },
  };
}
