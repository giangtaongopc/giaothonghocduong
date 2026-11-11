// XE LỚN CỦA MÀN CHƠI (người dùng 22/10): mặc định XE TẢI hạng trung – xe container không vào khu trường học /
// thành phố nên chỉ còn là một lựa chọn. Mọi phép tính của màn chơi (động học, va chạm, vùng mù, tầm nhìn từ ghế
// tài xế) đọc kích thước từ các đối tượng "đang chọn" ở đây; setHeavy(id) đổi xe (sửa tại chỗ – nơi đã import vẫn
// thấy giá trị mới; trang đổi xe thì dựng lại cảnh).
//
// Xe thân liền (xe tải) dùng chung khung "đầu xe + thùng" với container: đầu xe = cabin (gốc cản trước), thùng hàng
// gắn CỨNG vào khung tại trục sau (articulated = false → thùng luôn cùng hướng đầu xe). Nhờ vậy tầm nhìn qua gương,
// thân xe che khuất, vùng mù, va chạm… dùng lại nguyên các hàm đã có và đã kiểm chứng của container.
//
// Mô phỏng giao thông (traffic/): loại xe "container" của mô phỏng chính là XE LỚN ĐANG CHỌN (xe tải / container) –
// thông số, động học, hình 3D đồng bộ qua onHeavyChange. Bộ CONTAINER_* cố định bên dưới dùng cho thẻ "xe container"
// của trang Điểm mù.
//
// Toạ độ cục bộ như geometry.ts: u sang phải, v về phía trước, gốc tại tâm cản trước trên mặt đất. Kích thước là
// THÔNG SỐ MINH HOẠ (ước lượng theo xe phổ biến), không phải trích quy chuẩn.

import type { Rect } from "./geometry";
import type { ZonePart } from "./blindZone";
import type { TruckCabinConfig } from "../drive/truckCabin";
import { VISION_VEHICLES, type VisionVehicleId } from "../vision/specs";
import ZONES_JSON from "../vision/data/zones.json";
import type { ZonesFile } from "../vision/visionData";
import { cabinFromVision, type DriverViewParams } from "../vision/cabin";

export type HeavyId = "xe-tai" | "container" | "xe-tron-be-tong" | "xe-bon-xang-dau" | "xe-buyt" | "xe-giuong-nam";

/** Xe chọn được ở CHẾ ĐỘ LÁI (cabin + mô hình 3D chế độ lái chỉ có 2 xe này): xe tải trước, container cuối. */
export const HEAVY_IDS: readonly HeavyId[] = ["xe-tai", "container"];
/** Xe chọn được ở MÀN CHƠI (GĐ5 vùng mù hình học: cả 6 xe lớn, cùng thứ tự trang chuyên đề). */
export const LEVEL_HEAVY_IDS: readonly HeavyId[] = ["xe-tai", "container", "xe-tron-be-tong", "xe-bon-xang-dau", "xe-buyt", "xe-giuong-nam"];

interface Dims {
  width: number;
  halfWidth: number;
  length: number;
  /** Đầu xe: trục trước, trục sau (= chốt kéo / điểm gắn thùng), đuôi cabin, đuôi khối đầu xe (v từ cản trước). */
  tractor: { frontAxle: number; rearAxle: number; cabBack: number; rear: number };
  /** Thùng / rơ-moóc (v từ cản trước khi xe thẳng hàng): đầu thùng, đuôi thùng, cụm trục sau. */
  trailer: { front: number; rear: number; axle: number };
}

export interface HeavySpec {
  id: HeavyId;
  /** Tên hiện cho học sinh: "xe tải", "xe container"… */
  name: string;
  /** Đầu kéo + rơ-moóc (gập khi rẽ) hay thân liền. */
  articulated: boolean;
  dims: Dims;
  /** Chiều cao nóc đầu xe / thùng (m). */
  height: { cab: number; body: number };
  blindParts: readonly ZonePart[];
  cabin: TruckCabinConfig;
}

// ---------------------------------------------------------------------------------------------------------------
// Container (đầu kéo + rơ-moóc 40 feet) – giữ NGUYÊN số cũ của truck.ts / blindZone.ts / truckCabin.ts
// ---------------------------------------------------------------------------------------------------------------
const CONTAINER_DIMS: Dims = {
  width: 2.5,
  halfWidth: 1.25,
  length: 16,
  tractor: { frontAxle: -1.4, rearAxle: -5.0, cabBack: -2.4, rear: -6.0 },
  trailer: { front: -3.8, rear: -16.0, axle: -14.4 },
};

// GĐ4 vùng mù hình học: cabin, táp-lô, cột, kính, gương của chế độ lái sinh TỪ bảng thông số src/game/vision/specs.ts
// (cùng nguồn với phép tính tầm nhìn) – chỉ giữ ở đây tham số camera ghế lái (giao diện).
const DRIVER_VIEW: DriverViewParams = { pitch: -7, yaw: 5, fov: 62, minHFov: 90, portraitBack: 0.6, portraitYaw: 16, refAspect: 16 / 9 };
const CONTAINER_CABIN: TruckCabinConfig = cabinFromVision(VISION_VEHICLES.container, DRIVER_VIEW);

// ---------------------------------------------------------------------------------------------------------------
// Xe tải thùng hạng trung (5–8 tấn hàng, dài ~8,6 m – loại hay gặp chở hàng / vật liệu trong thành phố): cabin đầu
// bằng cao, thùng kín gắn liền khung. Mắt tài xế ~2,3 m, mép táp-lô ~2,05 m → vẫn khuất người / xe nhỏ sát mũi xe.
// ---------------------------------------------------------------------------------------------------------------
const XE_TAI_DIMS: Dims = {
  width: 2.4,
  halfWidth: 1.2,
  length: 8.6,
  // "đầu xe" chỉ là cabin; thùng gắn cứng tại trục sau (−6,0)
  tractor: { frontAxle: -1.3, rearAxle: -6.0, cabBack: -2.2, rear: -2.2 },
  trailer: { front: -2.35, rear: -8.6, axle: -6.0 },
};

const XE_TAI_CABIN: TruckCabinConfig = cabinFromVision(VISION_VEHICLES["xe-tai"], { ...DRIVER_VIEW, portraitBack: 0.55 });

/** Kích thước khung "đầu xe + thùng" của xe thân liền từ bảng thông số hình học (thùng gắn cứng tại trục sau). */
function rigidDims(id: VisionVehicleId): Dims {
  const s = VISION_VEHICLES[id];
  const k = s.kinematics;
  const rearAxle = -(k.frontOverhang.v + k.wheelbase.v);
  return {
    width: s.dims.width.v,
    halfWidth: s.dims.width.v / 2,
    length: s.dims.length.v,
    tractor: { frontAxle: -k.frontOverhang.v, rearAxle, cabBack: -s.cab.back.v, rear: -s.cab.back.v },
    // thân sau cách vách cabin 0,15 m – như vật che của phép dò tia (vision/scene.ts)
    trailer: { front: -(s.cab.back.v + 0.15), rear: -s.dims.length.v, axle: rearAxle },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// VÙNG MÙ (GĐ5 hình học): đa giác 4 vùng từ phép dò tia (vision/data/zones.json – học sinh đi xe đạp / xe đạp điện, cấu
// hình gương chuẩn). Xe thân liền: mọi đa giác gắn đầu xe. Container: cắt tại chốt kéo – phần phía trước gắn đầu kéo,
// phần phía sau gắn rơ-moóc (gốc chốt kéo) để vùng mù gập theo rơ-moóc khi rẽ. Lỗ thủng (chỗ thấy được lọt giữa vùng
// mù) là ZonePart hole = true.
// ---------------------------------------------------------------------------------------------------------------
const ZONES = ZONES_JSON as unknown as ZonesFile;

/** Cắt đa giác theo nửa mặt phẳng v ≥ c (above) hoặc v ≤ c (Sutherland–Hodgman). */
function clipV(poly: { u: number; v: number }[], c: number, above: boolean) {
  const inside = (p: { v: number }) => (above ? p.v >= c : p.v <= c);
  const out: { u: number; v: number }[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const t = (c - a.v) / (b.v - a.v);
      out.push({ u: a.u + t * (b.u - a.u), v: c });
    }
  }
  return out;
}

function blindPartsOf(id: VisionVehicleId, dims: Dims, articulated: boolean): ZonePart[] {
  const parts: ZonePart[] = [];
  const pivot = dims.tractor.rearAxle;
  for (const z of ZONES.vehicles[id]) {
    const loops = [...z.outer.map((l) => ({ l, hole: false })), ...z.holes.map((l) => ({ l, hole: true }))];
    for (const { l, hole } of loops) {
      if (!articulated) {
        parts.push({ zone: z.zone, body: "tractor", polygon: l, ...(hole ? { hole } : {}) });
        continue;
      }
      const front = clipV(l, pivot, true);
      const back = clipV(l, pivot, false).map((p) => ({ u: p.u, v: p.v - pivot }));
      if (front.length >= 3) parts.push({ zone: z.zone, body: "tractor", polygon: front, ...(hole ? { hole } : {}) });
      if (back.length >= 3) parts.push({ zone: z.zone, body: "trailer", polygon: back, ...(hole ? { hole } : {}) });
    }
  }
  return parts;
}

function rigidSpec(id: Exclude<HeavyId, "container">, name: string): HeavySpec {
  const s = VISION_VEHICLES[id];
  const dims = id === "xe-tai" ? XE_TAI_DIMS : rigidDims(id);
  return {
    id,
    name,
    articulated: false,
    dims,
    height: { cab: s.cab.roof.v, body: s.body.top.v },
    blindParts: blindPartsOf(id, dims, false),
    cabin: id === "xe-tai" ? XE_TAI_CABIN : cabinFromVision(s, DRIVER_VIEW),
  };
}

export const HEAVY: Record<HeavyId, HeavySpec> = {
  "xe-tai": rigidSpec("xe-tai", "xe tải"),
  container: {
    id: "container",
    name: "xe container",
    articulated: true,
    dims: CONTAINER_DIMS,
    height: { cab: 3.75, body: 3.95 },
    blindParts: blindPartsOf("container", CONTAINER_DIMS, true),
    cabin: CONTAINER_CABIN,
  },
  "xe-tron-be-tong": rigidSpec("xe-tron-be-tong", "xe trộn bê tông"),
  "xe-bon-xang-dau": rigidSpec("xe-bon-xang-dau", "xe bồn chở xăng dầu"),
  "xe-buyt": rigidSpec("xe-buyt", "xe buýt"),
  "xe-giuong-nam": rigidSpec("xe-giuong-nam", "xe khách giường nằm"),
};

export const DEFAULT_HEAVY: HeavyId = "xe-tai";

// ---------------------------------------------------------------------------------------------------------------
// Bộ CỐ ĐỊNH của container – mô phỏng giao thông nền (xe container máy tính, chế độ Lái xe container)
// ---------------------------------------------------------------------------------------------------------------
export const CONTAINER = CONTAINER_DIMS;
export const CONTAINER_TRACTOR_RECT: Rect = { uMin: -1.25, uMax: 1.25, vMin: CONTAINER_DIMS.tractor.rear, vMax: 0 };
export const CONTAINER_TRAILER_RECT: Rect = {
  uMin: -1.25,
  uMax: 1.25,
  vMin: CONTAINER_DIMS.trailer.rear - CONTAINER_DIMS.tractor.rearAxle,
  vMax: CONTAINER_DIMS.trailer.front - CONTAINER_DIMS.tractor.rearAxle,
};
export const CONTAINER_L1 = CONTAINER_DIMS.tractor.frontAxle - CONTAINER_DIMS.tractor.rearAxle;
export const CONTAINER_L2 = CONTAINER_DIMS.tractor.rearAxle - CONTAINER_DIMS.trailer.axle;
export const CONTAINER_CABIN_CONFIG = CONTAINER_CABIN;

// ---------------------------------------------------------------------------------------------------------------
// Xe ĐANG CHỌN – các đối tượng dưới đây được sửa tại chỗ khi setHeavy
// ---------------------------------------------------------------------------------------------------------------
const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/** Kích thước xe đang chọn (cùng dạng TRUCK cũ của truck.ts) + articulated. */
export const ACTIVE = { ...clone(XE_TAI_DIMS), articulated: false, id: "xe-tai" as HeavyId, name: "xe tải" };
export const ACTIVE_TRACTOR_RECT: Rect = { uMin: 0, uMax: 0, vMin: 0, vMax: 0 };
export const ACTIVE_TRAILER_RECT: Rect = { uMin: 0, uMax: 0, vMin: 0, vMax: 0 };
export const ACTIVE_BLIND_PARTS: ZonePart[] = [];
export const ACTIVE_CABIN: TruckCabinConfig = clone(XE_TAI_CABIN);

let version = 0;
const listeners: (() => void)[] = [];

/** Đăng ký đồng bộ khi đổi xe (thông số mô phỏng giao thông, mô hình 3D…) – gọi ngay một lần với xe hiện tại. */
export function onHeavyChange(fn: () => void): void {
  listeners.push(fn);
  fn();
}
/** Tăng mỗi lần đổi xe – bộ nhớ đệm (camera gương…) so số này để tính lại. */
export const heavyVersion = () => version;

export function setHeavy(id: HeavyId): void {
  const s = HEAVY[id];
  if (ACTIVE.id === id && version > 0) return;
  const d = s.dims;
  Object.assign(ACTIVE, clone(d), { articulated: s.articulated, id: s.id, name: s.name });
  Object.assign(ACTIVE_TRACTOR_RECT, { uMin: -d.halfWidth, uMax: d.halfWidth, vMin: d.tractor.rear, vMax: 0 });
  Object.assign(ACTIVE_TRAILER_RECT, {
    uMin: -d.halfWidth,
    uMax: d.halfWidth,
    vMin: d.trailer.rear - d.tractor.rearAxle,
    vMax: d.trailer.front - d.tractor.rearAxle,
  });
  ACTIVE_BLIND_PARTS.splice(0, ACTIVE_BLIND_PARTS.length, ...s.blindParts);
  // giữ nguyên đối tượng cabin (đã import ở nơi khác), thay toàn bộ trường
  for (const k of Object.keys(ACTIVE_CABIN)) delete (ACTIVE_CABIN as unknown as Record<string, unknown>)[k];
  Object.assign(ACTIVE_CABIN, clone(s.cabin));
  version += 1;
  for (const fn of listeners) fn();
}

export const activeHeavy = (): HeavySpec => HEAVY[ACTIVE.id];

/**
 * Trang / màn chơi khai báo xe lớn của mình – gọi ở ĐẦU hàm vẽ component (trước khi cảnh đọc kích thước), không đổi gì
 * nếu đã đúng xe. Mỗi trang tự khai báo vì người dùng đi qua lại giữa các trang (giá trị dùng chung toàn trang web).
 */
export const useHeavy = (id: HeavyId): void => setHeavy(id);

/** Chiều dài cơ sở đầu xe và đoạn chốt kéo → trục rơ-moóc của xe đang chọn. */
export const activeL1 = () => ACTIVE.tractor.frontAxle - ACTIVE.tractor.rearAxle;
export const activeL2 = () => ACTIVE.tractor.rearAxle - ACTIVE.trailer.axle;

setHeavy(DEFAULT_HEAVY);
