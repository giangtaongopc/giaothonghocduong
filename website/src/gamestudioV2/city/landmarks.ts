/**
 * THÀNH PHỐ GĐ4 – toà nhà biểu tượng + khuôn viên trường Trần Đại Nghĩa (thuần TypeScript, tất định).
 * Vị trí, hướng và kích thước mặt bằng lấy từ mặt bằng thật (OSM, nguyen-hue.json); hình dáng là mô hình hoạt hình
 * tự dựng (city/landmarkModels.ts) – MINH HỌA, giữ nét nhận diện chính, không phải bản sao kiến trúc.
 *
 * Hướng mặt tiền: chọn cạnh hình chữ nhật bao gần với hướng gợi ý nhất. Hướng gợi ý theo vị trí tuyến đường thật trong
 * hệ toạ độ bản đồ (+Z về phía UBND, Nguyễn Huệ chạy dọc Z): Nhà hát nhìn xuống Lê Lợi (−X), Bưu điện và Nhà thờ quay ra
 * Công xã Paris / Đồng Khởi (−X / −Z), Bảo tàng nhìn ra Lý Tự Trọng (+Z), sân đỗ trực thăng Bitexco hướng ra sông (−Z).
 */
import { buildingHeight, polygonArea, type MapBuilding, type MapRoad, type NguyenHueMap, type P2 } from "../world/mapData";
import { RoadIndex, minAreaRect, type OrientedRect } from "./worldGen";

export type LandmarkKey = "opera" | "postoffice" | "cathedral" | "bitexco" | "museum" | "landmark81";

export interface LandmarkSpec {
  key: LandmarkKey;
  /** Tên hiển thị (nhãn trang xem) */
  label: string;
  /** Khớp tên OSM của mặt bằng chính; null = chưa có trong vùng bản đồ hiện tại */
  nameRe: RegExp | null;
  /** Hướng gợi ý của mặt tiền trong hệ toạ độ bản đồ */
  frontHint: P2;
  /** Chiều cao đỉnh (m) dùng để dựng */
  height: number;
  /** Nguồn của chiều cao: "osm" (thẻ height của OSM), "public" (số công bố phổ biến, chưa đối chiếu văn bản), "inferred" (ước lượng) */
  heightSource: "osm" | "public" | "inferred";
  /** Mặt bằng mặc định (m) khi không có mặt bằng thật (trang xem trước) */
  defaultSize: [number, number];
  /** id OSM của mặt bằng chính khi tên OSM không đặc trưng (Landmark 81 được ghi là "Vincom Center") – dùng ở vùng xa GĐ3 */
  osmIds?: number[];
  /** vị trí gần đúng (đông/bắc từ trường, m – tâm mặt bằng OSM) cho toà nằm ngoài vùng lõi */
  approxAt?: P2;
}

export const LANDMARKS: readonly LandmarkSpec[] = [
  { key: "opera", label: "Nhà hát Thành phố", nameRe: /^Nhà hát Thành phố$/, frontHint: [1, 0], height: 26, heightSource: "osm", defaultSize: [65, 32] },
  {
    key: "postoffice",
    label: "Bưu điện Trung tâm Sài Gòn",
    nameRe: /^Bưu điện Trung tâm Sài Gòn$/,
    frontHint: [1, 0],
    height: 13.5,
    heightSource: "osm",
    defaultSize: [70, 58],
  },
  {
    key: "cathedral",
    label: "Nhà thờ Đức Bà Sài Gòn",
    nameRe: /^Nhà thờ Đức Bà/,
    frontHint: [0, -1],
    height: 57.6,
    heightSource: "public",
    defaultSize: [34, 89],
  },
  {
    key: "bitexco",
    label: "Bitexco Financial Tower",
    nameRe: /^Bitexco Financial Tower$/,
    frontHint: [0, -1],
    height: 262.5,
    heightSource: "public",
    defaultSize: [72, 63],
  },
  {
    key: "museum",
    label: "Bảo tàng Thành phố Hồ Chí Minh",
    nameRe: /^Bảo tàng Thành phố Hồ Chí Minh$/,
    frontHint: [0, 1],
    height: 17,
    heightSource: "inferred",
    defaultSize: [68, 37],
  },
  // Landmark 81 (Bình Thạnh) ngoài vùng lõi – GĐ3 đặt bằng lớp vùng xa khi ô của nó được tải. OSM ghi tên "Vincom Center",
  // height 461.2, building:levels 81 (way 622296615) → nguồn chiều cao "osm"
  {
    key: "landmark81",
    label: "Landmark 81",
    nameRe: null,
    frontHint: [0, -1],
    height: 461.2,
    heightSource: "osm",
    defaultSize: [52, 52],
    osmIds: [622296615],
    approxAt: [2250, 1728],
  },
];

export function landmarkFor(name: string | undefined): LandmarkSpec | null {
  if (!name) return null;
  return LANDMARKS.find((l) => l.nameRe?.test(name)) ?? null;
}

/** Khung đặt mô hình: tâm, rotY (mặt tiền +Z cục bộ quay về (sin rotY, cos rotY)), bề ngang mặt tiền w, chiều sâu d. */
export interface Frame {
  x: number;
  z: number;
  rotY: number;
  w: number;
  d: number;
}

/** Chọn cạnh hình chữ nhật bao có pháp tuyến gần hướng gợi ý nhất làm mặt tiền. */
export function frameFromRect(r: OrientedRect, hint: P2): Frame {
  const sides: { n: P2; w: number; d: number }[] = [
    { n: r.v, w: 2 * r.hu, d: 2 * r.hv },
    { n: [-r.v[0], -r.v[1]], w: 2 * r.hu, d: 2 * r.hv },
    { n: r.u, w: 2 * r.hv, d: 2 * r.hu },
    { n: [-r.u[0], -r.u[1]], w: 2 * r.hv, d: 2 * r.hu },
  ];
  let best = sides[0];
  for (const s of sides) if (s.n[0] * hint[0] + s.n[1] * hint[1] > best.n[0] * hint[0] + best.n[1] * hint[1]) best = s;
  return { x: r.center[0], z: r.center[1], rotY: Math.atan2(best.n[0], best.n[1]), w: best.w, d: best.d };
}

export interface LandmarkPlacement extends Frame {
  spec: LandmarkSpec;
  /** id mặt bằng chính (lớn nhất) dùng để đặt mô hình */
  buildingId: number;
  /** mọi mặt bằng trùng tên – không ép khối nữa vì mô hình đã thay */
  buildingIds: number[];
  height: number;
}

/** Các địa danh có mặt bằng trong bản đồ (mỗi địa danh lấy mặt bằng lớn nhất trùng tên). */
export function landmarkPlacements(buildings: readonly MapBuilding[]): LandmarkPlacement[] {
  const out: LandmarkPlacement[] = [];
  for (const spec of LANDMARKS) {
    if (!spec.nameRe) continue;
    const list = buildings.filter((b) => spec.nameRe!.test(b.name ?? "") && b.pts.length >= 4);
    if (!list.length) continue;
    const rects = list.map((b) => ({ b, r: minAreaRect(b.pts) }));
    rects.sort((p, q) => q.r.hu * q.r.hv - p.r.hu * p.r.hv);
    const { b, r } = rects[0];
    // cùng tên + mọi mặt bằng (thường là phần nhà Overture không tên) có tâm nằm trong mặt bằng chính
    const ids = new Set(list.map((x) => x.id));
    // + phần nhỏ sát mép (sảnh, mái hiên < 1/4 diện tích) có tâm trong hình chữ nhật bao nới 3 m – mô hình nhô ra che chúng
    const big = 4 * r.hu * r.hv;
    for (const o of buildings) {
      if (o.pts.length < 3) continue;
      const c = centroidOf(o.pts);
      if (pointInPolygon(c, b.pts)) ids.add(o.id);
      else if (polygonArea(o.pts) < big / 4) {
        const dx = c[0] - r.center[0];
        const dz = c[1] - r.center[1];
        if (Math.abs(dx * r.u[0] + dz * r.u[1]) <= r.hu + 3 && Math.abs(dx * r.v[0] + dz * r.v[1]) <= r.hv + 3) ids.add(o.id);
      }
    }
    out.push({ ...frameFromRect(r, spec.frontHint), spec, buildingId: b.id, buildingIds: [...ids], height: spec.height });
  }
  return out;
}

export function pointInPolygon(p: P2, poly: readonly P2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > p[1] !== zj > p[1] && p[0] < ((xj - xi) * (p[1] - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

const centroidOf = (pts: readonly P2[]): P2 => {
  let x = 0;
  let z = 0;
  for (const p of pts) {
    x += p[0];
    z += p[1];
  }
  return [x / pts.length, z / pts.length];
};

export interface SchoolBuilding {
  id: number;
  pts: readonly P2[];
  height: number;
  inferred: boolean;
}

export interface SchoolLayout {
  /** Tên theo OSM (bảng cổng dùng tên này) */
  name: string;
  area: readonly P2[];
  buildings: SchoolBuilding[];
  /** Cổng: giữa cạnh khuôn viên gần đường theo địa chỉ trường nhất (vị trí trên cạnh là MINH HỌA), rotY = hướng ra đường */
  gate: { x: number; z: number; rotY: number; width: number };
  /** Cột cờ: chỗ trống trong sân gần tâm khuôn viên nhất (MINH HỌA) */
  flag: P2;
}

export const SCHOOL_RE = /Trần Đại Nghĩa/;
/** Đường theo địa chỉ trường (20 Lý Tự Trọng, phường Sài Gòn) – cổng đặt ở cạnh khuôn viên giáp đường này. */
export const SCHOOL_STREET = "Lý Tự Trọng";
export const SCHOOL_MAX_INFERRED_FLOORS = 4;

/** Khuôn viên trường TĐN: vùng "school" của OSM + các mặt bằng nhà có tâm nằm trong vùng. */
const SCHOOL_MEMO = new WeakMap<object, SchoolLayout | null>();
/** Khuôn viên trường (ghi nhớ theo bản đồ – cảnh gọi nhiều lần khi dựng, kết quả không đổi). */
export function schoolLayout(map: Pick<NguyenHueMap, "areas" | "buildings" | "roads" | "levelHeightInferred">): SchoolLayout | null {
  if (SCHOOL_MEMO.has(map)) return SCHOOL_MEMO.get(map)!;
  const r = computeSchoolLayout(map);
  SCHOOL_MEMO.set(map, r);
  return r;
}

function computeSchoolLayout(map: Pick<NguyenHueMap, "areas" | "buildings" | "roads" | "levelHeightInferred">): SchoolLayout | null {
  const area = map.areas.find((a) => a.kind === "school" && SCHOOL_RE.test(a.name ?? ""));
  if (!area || area.pts.length < 4) return null;
  const buildings: SchoolBuilding[] = [];
  for (const b of map.buildings) {
    if (b.pts.length < 4 || !pointInPolygon(centroidOf(b.pts), area.pts)) continue;
    const { h, inferred } = buildingHeight(b, map.levelHeightInferred);
    // số tầng suy đoán theo diện tích (công thức chung cho phố) cho ra 6–9 tầng – quá cao với nhà học; giới hạn 4 tầng (vẫn là SUY ĐOÁN)
    buildings.push({ id: b.id, pts: b.pts, height: inferred ? Math.min(h, SCHOOL_MAX_INFERRED_FLOORS * map.levelHeightInferred + 1.2) : h, inferred });
  }
  const r = minAreaRect(area.pts);
  const street = map.roads.filter((rd: MapRoad) => rd.name === SCHOOL_STREET);
  const idx = new RoadIndex(street.length ? street : map.roads.filter((rd: MapRoad) => rd.highway !== "footway" && rd.highway !== "steps"));
  const sides: { n: P2; off: number; len: number }[] = [
    { n: r.v, off: r.hv, len: 2 * r.hu },
    { n: [-r.v[0], -r.v[1]], off: r.hv, len: 2 * r.hu },
    { n: r.u, off: r.hu, len: 2 * r.hv },
    { n: [-r.u[0], -r.u[1]], off: r.hu, len: 2 * r.hv },
  ];
  let gateSide = sides[0];
  let bestD = Infinity;
  for (const s of sides) {
    const d = idx.edgeDistance([r.center[0] + s.n[0] * s.off, r.center[1] + s.n[1] * s.off]);
    if (d < bestD) {
      bestD = d;
      gateSide = s;
    }
  }
  const gate = {
    x: r.center[0] + gateSide.n[0] * gateSide.off,
    z: r.center[1] + gateSide.n[1] * gateSide.off,
    rotY: Math.atan2(gateSide.n[0], gateSide.n[1]),
    width: 8,
  };
  // cột cờ: điểm lưới 2 m trong khuôn viên, không nằm trong nhà, cách nhà ≥ 4 m, gần tâm nhất
  const inBuilding = (p: P2) => buildings.some((b) => pointInPolygon(p, b.pts));
  const clear = (p: P2) =>
    !inBuilding(p) &&
    [
      [4, 0],
      [-4, 0],
      [0, 4],
      [0, -4],
    ].every(([dx, dz]) => !inBuilding([p[0] + dx, p[1] + dz]) && pointInPolygon([p[0] + dx, p[1] + dz], area.pts));
  let flag: P2 = [r.center[0], r.center[1]];
  let bestF = Infinity;
  for (let a = -r.hu; a <= r.hu; a += 2)
    for (let b = -r.hv; b <= r.hv; b += 2) {
      const p: P2 = [r.center[0] + r.u[0] * a + r.v[0] * b, r.center[1] + r.u[1] * a + r.v[1] * b];
      if (!pointInPolygon(p, area.pts) || !clear(p)) continue;
      const d = a * a + b * b;
      if (d < bestF) {
        bestF = d;
        flag = p;
      }
    }
  return { name: area.name ?? "Trường Trần Đại Nghĩa", area: area.pts, buildings, gate, flag };
}
