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

export type HeavyId = "xe-tai" | "container";

/** Thứ tự hiển thị khi chọn xe: xe tải trước, container cuối. */
export const HEAVY_IDS: readonly HeavyId[] = ["xe-tai", "container"];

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

// Ghi chú toạ độ: đầu kéo: cản trước v = 0, đuôi đầu kéo v = -6. Rơ-moóc: chốt kéo v = 0, đầu thùng +1.2, đuôi -11.
const CONTAINER_BLIND: ZonePart[] = [
  // Phía trước: cabin cao, tài xế không thấy người/xe nhỏ sát mũi xe
  { zone: "FRONT", body: "tractor", polygon: [{ u: -1.4, v: 0 }, { u: 1.9, v: 0 }, { u: 1.9, v: 2.4 }, { u: -1.4, v: 2.4 }] },
  // Bên phải: vùng mù lớn nhất (tài xế ngồi bên trái, xa gương phải)
  { zone: "RIGHT", body: "tractor", polygon: [{ u: 1.25, v: 0.6 }, { u: 4.8, v: 0.6 }, { u: 4.8, v: -3.8 }, { u: 1.25, v: -3.8 }] },
  {
    zone: "RIGHT",
    body: "trailer",
    polygon: [{ u: 1.25, v: 1.2 }, { u: 4.8, v: 1.2 }, { u: 4.8, v: -1.0 }, { u: 2.9, v: -11.0 }, { u: 1.25, v: -11.0 }],
  },
  // Bên trái: hẹp hơn, bắt đầu ngay sau cửa tài xế
  { zone: "LEFT", body: "tractor", polygon: [{ u: -1.25, v: -2.2 }, { u: -2.4, v: -2.6 }, { u: -2.5, v: -3.8 }, { u: -1.25, v: -3.8 }] },
  { zone: "LEFT", body: "trailer", polygon: [{ u: -1.25, v: 1.2 }, { u: -2.5, v: 1.2 }, { u: -2.7, v: -4.5 }, { u: -1.25, v: -4.5 }] },
  // Phía sau: thùng xe che kín, gương không nhìn thấy
  { zone: "REAR", body: "trailer", polygon: [{ u: -1.5, v: -11.0 }, { u: 1.5, v: -11.0 }, { u: 1.5, v: -19.0 }, { u: -1.5, v: -19.0 }] },
];

const MAIN_FOV = 28;
const FAR = 75;

const CONTAINER_CABIN: TruckCabinConfig = {
  eye: [-0.55, 2.4, 1.5],
  pitch: -7,
  yaw: 5,
  fov: 62,
  minHFov: 90,
  portraitBack: 0.6,
  portraitYaw: 16,
  refAspect: 16 / 9,
  cab: { halfWidth: 1.18, front: 0.12, back: 2.35, floor: 1.45, roof: 3.45 },
  dashY: 2.1,
  windshieldTop: 3.2,
  pillar: { width: 0.13, depth: 0.12 },
  sideWindow: { sillLeft: 1.85, sillRight: 1.9, top: 3.15, rearZ: 1.55 },
  body: { bottom: 0.35, tractorTop: 3.75, trailerTop: 3.95 },
  mirrors: [
    // Gương trái: cần vươn ra ngoài vách trái, tài xế nhìn qua cửa kính bên trái
    { id: "left", center: [-1.75, 2.35, -0.2], radius: 0, size: [0.24, 0.42], look: [-0.1, -0.05, 1], fov: MAIN_FOV, far: FAR, near: 1 },
    // Gương phải: cần vươn ra phía trước góc phải, nhìn qua kính chắn gió (không nấp sau cột A phải)
    { id: "right", center: [1.5, 2.3, -0.6], radius: 0, size: [0.24, 0.42], look: [0.09, -0.05, 1], fov: MAIN_FOV, far: FAR, near: 1 },
    // Gương cầu lồi nhỏ phía phải: góc nhìn rộng, chúc xuống để thấy sát hông phải – vật hiện nhỏ hơn
    { id: "convex", center: [1.55, 2.75, -0.6], radius: 0, size: [0.22, 0.22], look: [0.4, -0.38, 1], fov: 56, far: 40, near: 1 },
  ],
};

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

// Thùng: gốc trục sau (v = 0), đầu thùng +3,65, đuôi thùng −2,6.
const XE_TAI_BLIND: ZonePart[] = [
  { zone: "FRONT", body: "tractor", polygon: [{ u: -1.35, v: 0 }, { u: 1.75, v: 0 }, { u: 1.75, v: 1.9 }, { u: -1.35, v: 1.9 }] },
  { zone: "RIGHT", body: "tractor", polygon: [{ u: 1.2, v: 0.5 }, { u: 4.3, v: 0.5 }, { u: 4.3, v: -2.2 }, { u: 1.2, v: -2.2 }] },
  {
    zone: "RIGHT",
    body: "trailer",
    polygon: [{ u: 1.2, v: 3.8 }, { u: 4.3, v: 3.8 }, { u: 4.3, v: 1.4 }, { u: 2.5, v: -2.6 }, { u: 1.2, v: -2.6 }],
  },
  { zone: "LEFT", body: "tractor", polygon: [{ u: -1.2, v: -1.9 }, { u: -2.3, v: -2.1 }, { u: -2.3, v: -2.2 }, { u: -1.2, v: -2.2 }] },
  { zone: "LEFT", body: "trailer", polygon: [{ u: -1.2, v: 3.8 }, { u: -2.4, v: 3.8 }, { u: -2.6, v: -0.6 }, { u: -1.2, v: -0.6 }] },
  { zone: "REAR", body: "trailer", polygon: [{ u: -1.45, v: -2.6 }, { u: 1.45, v: -2.6 }, { u: 1.45, v: -9.6 }, { u: -1.45, v: -9.6 }] },
];

const XE_TAI_CABIN: TruckCabinConfig = {
  eye: [-0.5, 2.3, 1.5],
  pitch: -7,
  yaw: 5,
  fov: 62,
  minHFov: 90,
  portraitBack: 0.55,
  portraitYaw: 16,
  refAspect: 16 / 9,
  cab: { halfWidth: 1.12, front: 0.1, back: 2.1, floor: 1.35, roof: 3.15 },
  dashY: 2.05,
  windshieldTop: 2.95,
  pillar: { width: 0.12, depth: 0.12 },
  sideWindow: { sillLeft: 1.8, sillRight: 1.85, top: 2.9, rearZ: 1.5 },
  body: { bottom: 0.35, tractorTop: 3.15, trailerTop: 3.45 },
  mirrors: [
    { id: "left", center: [-1.62, 2.2, -0.2], radius: 0, size: [0.22, 0.4], look: [-0.1, -0.05, 1], fov: MAIN_FOV, far: FAR, near: 1 },
    { id: "right", center: [1.45, 2.15, -0.55], radius: 0, size: [0.22, 0.4], look: [0.09, -0.05, 1], fov: MAIN_FOV, far: FAR, near: 1 },
    { id: "convex", center: [1.5, 2.55, -0.55], radius: 0, size: [0.2, 0.2], look: [0.4, -0.38, 1], fov: 56, far: 40, near: 1 },
  ],
};

export const HEAVY: Record<HeavyId, HeavySpec> = {
  "xe-tai": {
    id: "xe-tai",
    name: "xe tải",
    articulated: false,
    dims: XE_TAI_DIMS,
    height: { cab: 3.15, body: 3.45 },
    blindParts: XE_TAI_BLIND,
    cabin: XE_TAI_CABIN,
  },
  container: {
    id: "container",
    name: "xe container",
    articulated: true,
    dims: CONTAINER_DIMS,
    height: { cab: 3.75, body: 3.95 },
    blindParts: CONTAINER_BLIND,
    cabin: CONTAINER_CABIN,
  },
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
