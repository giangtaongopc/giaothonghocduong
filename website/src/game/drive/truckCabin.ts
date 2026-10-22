// Cấu hình cabin xe lớn (xe đang chọn – heavy.ts) nhìn từ ghế tài xế (dữ liệu, không viết cứng trong component).
// Dùng chung cho mô hình 3D cabin (TruckRig.tsx) và hàm thuần isVisibleToDriver (driverView.ts) → vùng
// tài xế không thấy suy ra từ ĐÚNG hình học đang vẽ, không vẽ tay.
//
// Toạ độ "khung xe" như mô hình xe: gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z, +X bên phải,
// +Y hướng lên (m). Xe đầu bằng (cab-over) theo kích thước logic/truck.ts; Việt Nam đi bên phải nên tài xế
// ngồi bên TRÁI cabin – phía phải xa tài xế hơn, khuất nhiều hơn.

import type { MirrorSpec, V3 } from "./mirrorRig";
import { ACTIVE_CABIN } from "../logic/heavy";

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

/** Cabin của xe đang chọn (heavy.ts – mặc định xe tải; sửa tại chỗ khi đổi xe). */
export const TRUCK_CABIN: TruckCabinConfig = ACTIVE_CABIN;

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
