// Cấu hình cabin xe container nhìn từ ghế tài xế (dữ liệu, không viết cứng trong component).
// Dùng chung cho mô hình 3D cabin (TruckRig.tsx) và hàm thuần isVisibleToDriver (driverView.ts) → vùng
// tài xế không thấy suy ra từ ĐÚNG hình học đang vẽ, không vẽ tay.
//
// Toạ độ "khung xe" như mô hình xe: gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z, +X bên phải,
// +Y hướng lên (m). Xe đầu bằng (cab-over) theo kích thước logic/truck.ts; Việt Nam đi bên phải nên tài xế
// ngồi bên TRÁI cabin – phía phải xa tài xế hơn, khuất nhiều hơn.

import type { MirrorSpec, V3 } from "./mirrorRig";

export interface TruckCabinConfig {
  /** Mắt tài xế (khung xe). Độ cao mắt 2,3–2,5 m theo đặc tả. */
  eye: V3;
  /** Cúi nhìn (độ, âm = nhìn xuống). */
  pitch: number;
  /** Quay đầu nhìn lệch sang phải (độ) – để cả gương trái lẫn gương phải cùng nằm trong khung nhìn. */
  yaw: number;
  /** Góc nhìn dọc khi màn hình ngang (độ) và góc nhìn ngang tối thiểu (độ). */
  fov: number;
  minHFov: number;
  /** Màn hình dọc: lùi mắt về sau chừng này (m). */
  portraitBack: number;
  /**
   * Màn hình dọc quá hẹp để thấy cả 3 gương: quay đầu thêm sang phải (độ) – ưu tiên gương phải và gương cầu
   * lồi, phía xe máy hay bị khuất khi xe rẽ phải.
   */
  portraitYaw: number;
  /** Tỉ lệ màn hình tham chiếu cho isVisibleToDriver (khung nhìn ngang 16:9). */
  refAspect: number;
  /** Lòng cabin: nửa bề rộng, mặt trong kính chắn gió (z), vách sau (z), sàn, trần (m). */
  cab: { halfWidth: number; front: number; back: number; floor: number; roof: number };
  /** Mép dưới kính chắn gió = mép táp-lô (m): thấp hơn thế này là khuất (vùng mù trước đầu xe). */
  dashY: number;
  /** Mép trên kính chắn gió (m). */
  windshieldTop: number;
  /** Cột A ở hai góc trước: bề rộng (theo X) và bề sâu (theo Z) (m). */
  pillar: { width: number; depth: number };
  /** Cửa kính hai bên: mép dưới trái / phải, mép trên, mép sau (z) (m). */
  sideWindow: { sillLeft: number; sillRight: number; top: number; rearZ: number };
  /** Thân xe che tầm nhìn qua gương: chiều cao đáy / nóc đầu kéo và rơ-moóc (m). */
  body: { bottom: number; tractorTop: number; trailerTop: number };
  /** 2 gương lớn + 1 gương cầu lồi nhỏ bên phải. */
  mirrors: [MirrorSpec, MirrorSpec, MirrorSpec];
}

const MAIN_FOV = 28;
const FAR = 75;

export const TRUCK_CABIN: TruckCabinConfig = {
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

/**
 * Góc nhìn dọc (độ) của cả canvas khi phần màn hình còn trống cao `visibleY` (tỉ lệ) cần góc nhìn `fovVisible` – phần
 * bị bảng chữ che vẫn được vẽ (khung hình dịch bằng setViewOffset) nên góc nhìn cả canvas rộng hơn.
 */
export function fullCanvasFov(fovVisible: number, visibleY: number): number {
  const r = Math.PI / 180;
  return Math.min(160, (2 * Math.atan(Math.tan((fovVisible * r) / 2) / visibleY)) / r);
}

/** Góc nhìn dọc của camera chính theo tỉ lệ màn hình (màn hẹp thì mở rộng để vẫn thấy cả ba gương). */
export function cabinFov(cfg: TruckCabinConfig, aspect: number): number {
  const needV = (2 * Math.atan(Math.tan((cfg.minHFov * Math.PI) / 360) / aspect) * 180) / Math.PI;
  return Math.min(Math.max(cfg.fov, needV), 100);
}
