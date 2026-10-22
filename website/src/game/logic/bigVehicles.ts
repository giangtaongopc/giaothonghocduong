// Sáu loại xe lớn hay gặp trên đường đến trường và vùng mù của từng loại khi xe đi thẳng.
// Hình dạng vùng mù là MINH HOẠ cho mục đích giáo dục: ước lượng theo chiều cao cabin, ghế lái bên trái,
// vị trí gương và phần thân xe che khuất. Kích thước thật khác nhau theo đời xe và cách chỉnh gương.
// Xe container dùng lại đúng đa giác của blindZone.ts (màn "Đặt đúng vị trí" chấm điểm bằng chúng).
//
// Toạ độ cục bộ như geometry.ts: u sang phải, v về phía trước, gốc tại tâm cản trước trên mặt đất.
// Toàn bộ là hàm thuần – test được, dùng chung cho sơ đồ SVG, cảnh 3D và kiểm tra nội dung.

import { forward, pointInPolygon, toLocal, toWorld, type Local, type Polygon, type Pose, type Vec2 } from "./geometry";
import { ZONE_IDS, type ZoneId } from "./blindZone";
import { CONTAINER as CONTAINER_DIMS, HEAVY } from "./heavy";
import type { Simulation, TruckState } from "./truck";

export type BigVehicleId = "container" | "xe-tai" | "xe-tron-be-tong" | "xe-bon-xang-dau" | "xe-buyt" | "xe-giuong-nam";

/** Thứ tự hiển thị (nút chọn xe, bảng so sánh). Id cũng là đường dẫn /chuyen-de/diem-mu/<id>. */
export const BIG_VEHICLE_IDS: readonly BigVehicleId[] = ["container", "xe-tai", "xe-tron-be-tong", "xe-bon-xang-dau", "xe-buyt", "xe-giuong-nam"];

export function isBigVehicleId(x: string | undefined): x is BigVehicleId {
  return x !== undefined && (BIG_VEHICLE_IDS as readonly string[]).includes(x);
}

export interface VehicleZone {
  zone: ZoneId;
  polygon: Polygon;
}

export interface BigVehicle {
  id: BigVehicleId;
  /** Kích thước tổng thể (m). */
  length: number;
  width: number;
  height: number;
  /** Đầu kéo + sơ mi rơ-moóc (container) hay thân liền. */
  articulated: boolean;
  /** Trục trước và trục sau (tâm cụm trục sau), v âm = sau cản trước (m). Container: trục của đầu kéo. */
  frontAxle: number;
  rearAxle: number;
  /** Phần đầu xe (cabin) dài bao nhiêu tính từ cản trước (m) – để vẽ sơ đồ. Xe buýt: 0 (thân liền một khối). */
  cabLength: number;
  /**
   * Mắt tài xế và mép dưới kính chắn gió: cao bao nhiêu, lùi sau cản trước bao nhiêu (m). ƯỚC LƯỢNG minh hoạ –
   * dùng cho phần giải thích "cabin càng cao, vùng mù phía trước càng dài" (frontHiddenDistance).
   */
  eye: { h: number; back: number };
  glass: { h: number; back: number };
  /** Nóc cabin (m) – vẽ mặt cắt đầu xe. */
  cabTop: number;
  /** Vùng mù khi xe đi thẳng, gốc cản trước. Một vùng có thể gồm nhiều đa giác (container: đầu kéo + rơ-moóc). */
  zones: readonly VehicleZone[];
}

/** Hình dạng vùng mù của xe thân liền – xem rigidZones. */
interface ZoneShape {
  /** Phía trước: dài bao nhiêu, lấn ra hai bên thân xe bao nhiêu (m). */
  front: { length: number; left: number; right: number };
  /** Bên phải: từ v = from, rộng width tới v = fullTo, rồi thu hẹp dần còn endWidth ở đuôi xe. */
  right: { from: number; width: number; fullTo: number; endWidth: number };
  /** Bên trái: dải hẹp ngay sau ghế lái, từ v = from tới v = to. */
  left: { from: number; to: number; width: number };
  /** Phía sau: dài bao nhiêu, lấn ra hai bên thân xe bao nhiêu (m). */
  rear: { length: number; side: number };
}

function rigidZones(length: number, width: number, s: ZoneShape): VehicleZone[] {
  const hw = width / 2;
  const L = length;
  const { front: f, right: r, left: l, rear: b } = s;
  return [
    {
      zone: "FRONT",
      polygon: [
        { u: -hw - f.left, v: 0 },
        { u: hw + f.right, v: 0 },
        { u: hw + f.right, v: f.length },
        { u: -hw - f.left, v: f.length },
      ],
    },
    {
      zone: "RIGHT",
      polygon: [
        { u: hw, v: r.from },
        { u: hw + r.width, v: r.from },
        { u: hw + r.width, v: r.fullTo },
        { u: hw + r.endWidth, v: -L },
        { u: hw, v: -L },
      ],
    },
    {
      zone: "LEFT",
      polygon: [
        { u: -hw, v: l.from },
        { u: -hw - l.width, v: l.from - 0.4 },
        { u: -hw - l.width - 0.15, v: l.to },
        { u: -hw, v: l.to },
      ],
    },
    {
      zone: "REAR",
      polygon: [
        { u: -hw - b.side, v: -L },
        { u: hw + b.side, v: -L },
        { u: hw + b.side, v: -L - b.length },
        { u: -hw - b.side, v: -L - b.length },
      ],
    },
  ];
}

/** Đa giác container (đầu kéo gốc cản trước, rơ-moóc gốc chốt kéo) đưa về gốc cản trước khi xe thẳng hàng. */
const TRUCK = CONTAINER_DIMS;
const CONTAINER_ZONES: VehicleZone[] = HEAVY.container.blindParts.map((p) => ({
  zone: p.zone,
  polygon: p.body === "trailer" ? p.polygon.map((pt) => ({ u: pt.u, v: pt.v + TRUCK.tractor.rearAxle })) : p.polygon,
}));

// Thông số mắt tài xế / kính của xe container lấy theo buồng lái của chế độ lái (drive/truckCabin.ts: mắt cao
// 2,4 m, lùi 1,5 m; mép táp-lô 2,1 m) để hai phần của trang web cho cùng một kết quả.
export const BIG_VEHICLES: Record<BigVehicleId, BigVehicle> = {
  container: {
    id: "container",
    length: TRUCK.length,
    width: TRUCK.width,
    height: 3.95,
    articulated: true,
    frontAxle: TRUCK.tractor.frontAxle,
    rearAxle: TRUCK.tractor.rearAxle,
    cabLength: -TRUCK.tractor.cabBack,
    eye: { h: 2.4, back: 1.5 },
    glass: { h: 2.1, back: 0.12 },
    cabTop: 3.75,
    zones: CONTAINER_ZONES,
  },
  // Xe tải nhẹ thùng kín (cỡ 1,9–3,5 tấn hàng): cabin thấp, kính rộng, thùng kín che hết phía sau.
  "xe-tai": {
    id: "xe-tai",
    length: 6.2,
    width: 2.0,
    height: 3.0,
    articulated: false,
    frontAxle: -1.15,
    rearAxle: -4.55,
    cabLength: 1.75,
    eye: { h: 1.95, back: 1.05 },
    glass: { h: 1.45, back: 0.12 },
    cabTop: 2.45,
    zones: rigidZones(6.2, 2.0, {
      front: { length: 0.8, left: 0.1, right: 0.35 },
      right: { from: 0.3, width: 2.4, fullTo: -2.6, endWidth: 1.1 },
      left: { from: -1.4, to: -4.0, width: 1.0 },
      rear: { length: 6, side: 0.2 },
    }),
  },
  // Xe trộn bê tông 3 trục: cabin xe công trình rất cao → vùng mù phía trước dài nhất.
  "xe-tron-be-tong": {
    id: "xe-tron-be-tong",
    length: 9.6,
    width: 2.5,
    height: 3.9,
    articulated: false,
    frontAxle: -1.5,
    rearAxle: -7.3,
    cabLength: 2.2,
    eye: { h: 2.55, back: 1.45 },
    glass: { h: 2.25, back: 0.12 },
    cabTop: 3.5,
    zones: rigidZones(9.6, 2.5, {
      front: { length: 3.2, left: 0.2, right: 0.7 },
      right: { from: 0.7, width: 3.8, fullTo: -4.6, endWidth: 1.7 },
      left: { from: -2.2, to: -6.6, width: 1.3 },
      rear: { length: 8, side: 0.25 },
    }),
  },
  // Xe bồn chở xăng dầu 3 trục (cỡ xe tải hạng trung – nặng).
  "xe-bon-xang-dau": {
    id: "xe-bon-xang-dau",
    length: 9.5,
    width: 2.5,
    height: 3.35,
    articulated: false,
    frontAxle: -1.45,
    rearAxle: -6.95,
    cabLength: 2.1,
    eye: { h: 2.35, back: 1.4 },
    glass: { h: 2.0, back: 0.12 },
    cabTop: 3.15,
    zones: rigidZones(9.5, 2.5, {
      front: { length: 1.8, left: 0.15, right: 0.6 },
      right: { from: 0.6, width: 3.5, fullTo: -4.2, endWidth: 1.6 },
      left: { from: -2.2, to: -6.4, width: 1.2 },
      rear: { length: 8, side: 0.25 },
    }),
  },
  // Xe buýt cỡ nhỏ / xe đưa đón học sinh: đầu bằng, kính chắn gió thấp và rộng, cửa lên xuống bên phải.
  "xe-buyt": {
    id: "xe-buyt",
    length: 7.5,
    width: 2.3,
    height: 3.1,
    articulated: false,
    frontAxle: -1.45,
    rearAxle: -5.6,
    cabLength: 0,
    eye: { h: 1.9, back: 0.95 },
    glass: { h: 1.05, back: 0.1 },
    cabTop: 2.8,
    zones: rigidZones(7.5, 2.3, {
      front: { length: 0.7, left: 0.1, right: 0.8 },
      right: { from: -1.6, width: 2.4, fullTo: -3.8, endWidth: 1.3 },
      left: { from: -1.9, to: -4.8, width: 1.0 },
      rear: { length: 6.5, side: 0.2 },
    }),
  },
  // Xe khách giường nằm 12 m: đầu bằng, thân rất dài, hai tầng giường che kín bên trong.
  "xe-giuong-nam": {
    id: "xe-giuong-nam",
    length: 12.2,
    width: 2.5,
    height: 3.9,
    articulated: false,
    frontAxle: -2.6,
    rearAxle: -8.8,
    cabLength: 0,
    eye: { h: 2.15, back: 1.0 },
    glass: { h: 1.35, back: 0.1 },
    cabTop: 3.85,
    zones: rigidZones(12.2, 2.5, {
      front: { length: 1.0, left: 0.1, right: 0.8 },
      right: { from: -1.3, width: 3.0, fullTo: -6.2, endWidth: 1.6 },
      left: { from: -2.2, to: -7.0, width: 1.2 },
      rear: { length: 8, side: 0.25 },
    }),
  },
};

/** Các đa giác của một vùng. */
export function zoneParts(v: BigVehicle, zone: ZoneId): VehicleZone[] {
  return v.zones.filter((z) => z.zone === zone);
}

/** Các vùng mù chứa điểm p khi xe (thẳng hàng) có khung cản trước `front`. */
export function vehicleZonesAt(p: Vec2, front: Pose, v: BigVehicle): ZoneId[] {
  return zonesAtLocal(toLocal(p, front), v);
}

export function zonesAtLocal(p: Local, v: BigVehicle): ZoneId[] {
  const found = new Set<ZoneId>();
  for (const z of v.zones) if (pointInPolygon(p, z.polygon)) found.add(z.zone);
  return ZONE_IDS.filter((z) => found.has(z));
}

/** Diện tích đa giác (m², công thức dây giày). */
export function polygonArea(poly: Polygon): number {
  let a = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) a += poly[j].u * poly[i].v - poly[i].u * poly[j].v;
  return Math.abs(a) / 2;
}

export function zoneArea(v: BigVehicle, zone: ZoneId): number {
  return zoneParts(v, zone).reduce((s, z) => s + polygonArea(z.polygon), 0);
}

/** Khung chữ nhật bao các đa giác của một vùng. */
export function zoneBounds(v: BigVehicle, zone: ZoneId): { uMin: number; uMax: number; vMin: number; vMax: number } {
  const pts = zoneParts(v, zone).flatMap((z) => z.polygon);
  return {
    uMin: Math.min(...pts.map((p) => p.u)),
    uMax: Math.max(...pts.map((p) => p.u)),
    vMin: Math.min(...pts.map((p) => p.v)),
    vMax: Math.max(...pts.map((p) => p.v)),
  };
}

/**
 * Vùng khuất phía trước đầu xe (m tính từ cản trước) với một người / vật cao `targetHeight` (m): tia nhìn từ mắt
 * tài xế đi sát mép dưới kính chắn gió, mọi thứ thấp hơn tia này bị đầu xe che. Hai tam giác đồng dạng cho:
 *   khoảng khuất = (cao mắt − cao người) × (lùi mắt − lùi kính) / (cao mắt − cao mép kính) − lùi mắt.
 * Chỉ tính nhìn trực tiếp qua kính chắn gió (không tính gương nhìn phía trước nếu xe có).
 */
export function frontHiddenDistance(v: Pick<BigVehicle, "eye" | "glass">, targetHeight: number): number {
  const { eye, glass } = v;
  if (targetHeight >= eye.h) return 0;
  const slope = (eye.h - glass.h) / (eye.back - glass.back); // mét hạ xuống trên mỗi mét về phía trước
  return Math.max(0, (eye.h - targetHeight) / slope - eye.back);
}

/** Chỗ tia nhìn sát mép kính chạm mặt đường (m tính từ cản trước): mặt đường gần hơn chỗ này bị che. */
export function groundHiddenDistance(v: Pick<BigVehicle, "eye" | "glass">): number {
  return frontHiddenDistance(v, 0);
}

// ---------------------------------------------------------------------------
// Chuyển động của xe thân liền (dùng lại mô phỏng truck.ts: trạng thái là vị trí trục sau + hướng t1)
// ---------------------------------------------------------------------------

/** Khung cản trước của xe thân liền khi biết trục sau (x, y) và hướng t1. */
export function rigidFront(s: Pick<TruckState, "x" | "y" | "t1">, rearAxle: number): Pose {
  const f = forward(s.t1);
  const d = -rearAxle;
  return { x: s.x + f.x * d, y: s.y + f.y * d, theta: s.t1 };
}

/** Trạng thái (trục sau) từ khung cản trước – để chạy simulate() của truck.ts. */
export function rigidFromFront(front: Pose, rearAxle: number): TruckState {
  const f = forward(front.theta);
  const d = -rearAxle;
  return { x: front.x - f.x * d, y: front.y - f.y * d, t1: front.theta, t2: front.theta };
}

/** Quỹ đạo một điểm trên thân xe thân liền (để vẽ vệt quét khi rẽ). */
export function rigidTrace(sim: Simulation, rearAxle: number, corner: Local, every = 3): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < sim.states.length; i += every) out.push(toWorld(corner, rigidFront(sim.states[i], rearAxle)));
  return out;
}
