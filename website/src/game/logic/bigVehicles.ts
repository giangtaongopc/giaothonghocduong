// Sáu loại xe lớn hay gặp trên đường đến trường và vùng mù của từng loại khi xe đi thẳng.
// GĐ5 vùng mù hình học: MỌI số ở đây lấy từ bảng thông số src/game/vision/specs.ts (kích thước, trục, mắt tài xế, mép
// táp-lô, nóc cabin), còn đa giác 4 vùng mù sinh từ phép dò tia (scripts/vision_export.ts → src/game/vision/data/zones.json)
// – không còn đa giác vẽ tay. Thông số vẫn là GIẢ ĐỊNH tới khi có catalogue (xem docs/vung-mu-thong-so.md).
//
// Toạ độ cục bộ như geometry.ts: u sang phải, v về phía trước, gốc tại tâm cản trước trên mặt đất.
// Toàn bộ là hàm thuần – test được, dùng chung cho sơ đồ SVG, cảnh 3D và kiểm tra nội dung.

import { forward, pointInPolygon, toLocal, toWorld, type Local, type Polygon, type Pose, type Vec2 } from "./geometry";
import { ZONE_IDS, type ZoneId } from "./blindZone";
import type { Simulation, TruckState } from "./truck";
import { VISION_VEHICLES } from "../vision/specs";
import ZONES_JSON from "../vision/data/zones.json";
import { TOPIC_PERSON, type ZonesFile } from "../vision/visionData";

export { TOPIC_PERSON };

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
  /**
   * Vùng mù khi xe đi thẳng, gốc cản trước – SINH TỪ PHÉP DÒ TIA (src/game/vision, dữ liệu data/zones.json, cấu hình gương
   * chuẩn STANDARD_SETUP, người TOPIC_PERSON – đi xe đạp). Một vùng có thể gồm nhiều đa giác. Lỗ thủng nhỏ trong vùng mù (chỗ thấy được
   * lọt giữa vùng mù) KHÔNG có ở đây – xem `holes`; tra chính xác từng điểm dùng VisionTable.
   */
  zones: readonly VehicleZone[];
  /** Lỗ thủng (chỗ thấy được nằm lọt trong vùng mù) – chỉ để vẽ (fill-rule evenodd). */
  holes: readonly VehicleZone[];
}

const ZONES = ZONES_JSON as unknown as ZonesFile;

/** Đa giác 4 vùng mù của một xe (người TOPIC_PERSON, cấu hình gương chuẩn). Người khác: VisionTable.zoneLoops. */
export function zonesFor(id: BigVehicleId): { zones: VehicleZone[]; holes: VehicleZone[] } {
  const list = ZONES.vehicles[id];
  const toPoly = (l: { u: number; v: number }[]): Polygon => l.map((p) => ({ u: p.u, v: p.v }));
  return {
    zones: list.flatMap((z) => z.outer.map((l) => ({ zone: z.zone, polygon: toPoly(l) }))),
    holes: list.flatMap((z) => z.holes.map((l) => ({ zone: z.zone, polygon: toPoly(l) }))),
  };
}

/** Xe thân liền một khối (không vẽ cabin tách riêng). */
const ONE_BODY: readonly BigVehicleId[] = ["xe-buyt", "xe-giuong-nam"];

function fromSpec(id: BigVehicleId): BigVehicle {
  const s = VISION_VEHICLES[id];
  const k = s.kinematics;
  const z = zonesFor(id);
  return {
    id,
    length: s.dims.length.v,
    width: s.dims.width.v,
    height: s.dims.height.v,
    articulated: s.articulated,
    frontAxle: -k.frontOverhang.v,
    rearAxle: -(k.frontOverhang.v + k.wheelbase.v),
    cabLength: ONE_BODY.includes(id) ? 0 : s.cab.back.v,
    eye: { h: s.eye.center[2].v, back: -s.eye.center[1].v },
    glass: { h: s.cab.dash.z.v, back: s.cab.dash.back.v },
    cabTop: s.cab.roof.v,
    zones: z.zones,
    holes: z.holes,
  };
}

export const BIG_VEHICLES: Record<BigVehicleId, BigVehicle> = Object.fromEntries(BIG_VEHICLE_IDS.map((id) => [id, fromSpec(id)])) as Record<
  BigVehicleId,
  BigVehicle
>;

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
  if (pts.length === 0) {
    // vùng trống (vd. xe đầu bằng kính thấp: phía trước gần như không mù) – khung suy biến sát thân xe ở phía đó
    const hw = v.width / 2;
    if (zone === "FRONT") return { uMin: -hw, uMax: hw, vMin: 0, vMax: 0 };
    if (zone === "REAR") return { uMin: -hw, uMax: hw, vMin: -v.length, vMax: -v.length };
    const u = zone === "RIGHT" ? hw : -hw;
    return { uMin: u, uMax: u, vMin: -v.length, vMax: 0 };
  }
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
