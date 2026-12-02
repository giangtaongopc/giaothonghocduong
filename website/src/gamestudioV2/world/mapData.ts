/**
 * Kiểu dữ liệu + hàm thuần cho bản đồ Nguyễn Huệ (`public/gs2/maps/nguyen-hue.json`, sinh bởi
 * scripts/gamestudioV2/extract_nguyen_hue.mjs từ dữ liệu © OpenStreetMap contributors – ODbL).
 * Không phụ thuộc Three/React để kiểm thử được.
 */
export type P2 = [number, number];

export interface MapFeature {
  id: number;
  name?: string;
  kind?: string;
  pts: P2[];
  holes?: P2[][];
  [tag: string]: unknown;
}
export interface MapRoad extends MapFeature {
  highway?: string;
  lanes?: string;
  surface?: string;
  oneway?: string;
}
export interface MapBuilding extends MapFeature {
  building?: string;
  building_levels?: string;
  height?: string;
}
export interface NguyenHueMap {
  source: string;
  levelHeightInferred: number;
  roads: MapRoad[];
  buildings: MapBuilding[];
  areas: MapFeature[];
  nodes: MapFeature[];
}

export const MAP_URL = "/gs2/maps/nguyen-hue.json";

/** Đường cho xe (vẽ mặt đường + vạch). Đường đi bộ/footway không vẽ mặt nhựa. */
export const VEHICLE_ROADS = new Set(["primary", "secondary", "tertiary", "tertiary_link", "residential", "service", "unclassified"]);

/** Bề rộng mặt đường (m): theo số làn OSM × 3,3 m nếu có; nếu không thì giá trị mặc định theo cấp đường (inferred). */
export function roadWidth(r: Pick<MapRoad, "highway" | "lanes" | "oneway">): number {
  const lanes = Number.parseInt(r.lanes ?? "", 10);
  if (Number.isFinite(lanes) && lanes > 0) return Math.min(18, lanes * 3.3);
  switch (r.highway) {
    case "primary":
      return 14;
    case "secondary":
      return 10;
    case "tertiary":
    case "tertiary_link":
      return 7;
    case "residential":
      return 6;
    default:
      return 4;
  }
}

export function polygonArea(pts: readonly P2[]): number {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j][0] + pts[i][0]) * (pts[j][1] - pts[i][1]);
  return Math.abs(a / 2);
}

export function centroid(pts: readonly P2[]): P2 {
  let x = 0;
  let z = 0;
  for (const p of pts) {
    x += p[0];
    z += p[1];
  }
  return [x / pts.length, z / pts.length];
}

function hash(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Độ cao nhà: `height` hoặc `building_levels` của OSM nếu có (nguồn), ngược lại SUY ĐOÁN theo diện tích nền
 * (khu trung tâm Quận 1 cũ) – trả kèm cờ inferred để giao diện/tài liệu không coi là số đo.
 */
export function buildingHeight(b: MapBuilding, levelH = 3.4): { h: number; inferred: boolean } {
  const h = Number.parseFloat(b.height ?? "");
  if (Number.isFinite(h) && h > 2) return { h, inferred: false };
  const lv = Number.parseInt(b.building_levels ?? "", 10);
  if (Number.isFinite(lv) && lv > 0) return { h: lv * levelH + 1.2, inferred: false };
  const area = polygonArea(b.pts);
  const r = hash(b.id) % 100;
  const levels = area > 2500 ? 10 + (r % 9) : area > 900 ? 6 + (r % 5) : area > 250 ? 4 + (r % 4) : 2 + (r % 3);
  return { h: levels * levelH + 1.2, inferred: true };
}

/** Biến thể màu mặt tiền tất định theo id (bảng màu phố Sài Gòn: kem, vàng đất, trắng, xám nhạt, hồng nhạt). */
export const FACADE_VARIANTS = 5;
export function facadeVariant(id: number): number {
  return hash(id * 7 + 3) % FACADE_VARIANTS;
}

export function isClosed(pts: readonly P2[]): boolean {
  if (pts.length < 4) return false;
  const a = pts[0];
  const b = pts[pts.length - 1];
  return Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
}

/** Khoảng cách từ điểm tới đoạn thẳng + hướng đoạn. */
export function nearestSegment(p: P2, line: readonly P2[]): { d: number; dir: P2 } {
  let best = { d: Infinity, dir: [1, 0] as P2 };
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1];
    const b = line[i];
    const ab: P2 = [b[0] - a[0], b[1] - a[1]];
    const L2 = ab[0] * ab[0] + ab[1] * ab[1] || 1;
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / L2));
    const d = Math.hypot(a[0] + ab[0] * t - p[0], a[1] + ab[1] * t - p[1]);
    if (d < best.d) {
      const L = Math.sqrt(L2);
      best = { d, dir: [ab[0] / L, ab[1] / L] };
    }
  }
  return best;
}

/** Cửa sổ hiển thị của slice (lọc bớt dữ liệu ngoài tầm nhìn để nhẹ máy). */
export interface ViewRect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
export const VIEW: ViewRect = { x0: -175, x1: 185, z0: 30, z1: 470 };
export function inView(pts: readonly P2[], view: ViewRect = VIEW): boolean {
  return pts.some(([x, z]) => x >= view.x0 && x <= view.x1 && z >= view.z0 && z <= view.z1);
}
/** Khung bao toàn bộ dữ liệu bản đồ (cho trang xem thành phố). */
export function mapBounds(map: Pick<NguyenHueMap, "buildings" | "roads">): ViewRect {
  const r: ViewRect = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
  for (const f of [...map.buildings, ...map.roads])
    for (const [x, z] of f.pts) {
      r.x0 = Math.min(r.x0, x);
      r.x1 = Math.max(r.x1, x);
      r.z0 = Math.min(r.z0, z);
      r.z1 = Math.max(r.z1, z);
    }
  return r;
}
