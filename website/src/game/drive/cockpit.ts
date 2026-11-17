// Cấu hình buồng lái góc nhìn thứ nhất (dữ liệu, không viết cứng trong component).
// Toạ độ "khung xe" giống mô hình xe: gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z, +X bên phải,
// +Y hướng lên (m). Kích thước phỏng theo xe tay ga phổ thông; mắt người lái là học sinh ngồi trên xe.

import type { MirrorSpec, V3 } from "./mirrorRig";

export interface CockpitConfig {
  /** Vị trí mắt người lái (khung xe). */
  eye: V3;
  /** Cúi nhìn xuống (độ, âm = nhìn xuống) để thấy tay lái và đồng hồ. */
  pitch: number;
  /** Góc nhìn dọc của camera chính khi màn hình nằm ngang (độ). */
  fov: number;
  /** Góc nhìn NGANG tối thiểu (độ) – màn hình dọc thì tăng góc dọc để vẫn thấy cả hai gương. */
  minHFov: number;
  /** Màn hình dọc: lùi mắt về sau chừng này (m) để gương không bị đẩy ra ngoài mép. */
  portraitBack: number;
  /** Gương chiếu hậu (xe đạp: không có). */
  mirrors: readonly MirrorSpec[];
}

/** Gương xe máy: tròn, hơi lồi (góc nhìn ~28°), nhìn xa tối đa 70 m. */
const MIRROR_FOV = 28;
const MIRROR_FAR = 70;

export const MOTORBIKE_COCKPIT: CockpitConfig = {
  eye: [0, 1.45, 1.0],
  pitch: -10,
  fov: 62,
  minHFov: 74,
  portraitBack: 0.28,
  mirrors: [
    { id: "left", center: [-0.34, 1.25, 0.43], radius: 0.065, look: [-0.13, -0.035, 1], fov: MIRROR_FOV, far: MIRROR_FAR },
    { id: "right", center: [0.34, 1.25, 0.43], radius: 0.065, look: [0.13, -0.035, 1], fov: MIRROR_FOV, far: MIRROR_FAR },
  ],
};

/** Xe đạp: cùng tầm mắt, KHÔNG có gương chiếu hậu (muốn biết phía sau phải ngoái lại nhìn). */
export const BICYCLE_COCKPIT: CockpitConfig = { ...MOTORBIKE_COCKPIT, minHFov: 66, mirrors: [] };
