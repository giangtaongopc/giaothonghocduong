// Điểm mẫu trên xe đạp điện + bạn học sinh ngồi trên xe – đúng hình khối mô hình components/Scooter.tsx (sửa hình thì
// sửa cả đây). Dùng cho phép tính "tài xế có thấy bạn không" ở các màn (driverView.visibleChannels / isVisibleToDriver):
// vẽ thế nào thì tính thế ấy – xe "không thể thấy" là không lộ ra chút nào trên màn hình ghế tài xế.
// (Chế độ lái xe dùng motorbikePoints – xe máy người lớn, đỉnh mũ 1,72 m.)

import type { WorldPoint } from "./driverView";

/**
 * [dọc (dương = phía trước tâm xe), ngang (dương = bên phải), độ cao] (m) – lấy đúng hình khối Scooter.tsx: xe dài
 * 1,8 m, ghi đông rộng 0,62 m, người ngồi lệch về sau, đỉnh mũ bảo hiểm cao 1,87 m. Vẽ thế nào thì tính thế ấy: xe
 * "không thể thấy" là không lộ ra chút nào trên màn hình, xe "thấy được" thì chạm vào là trúng.
 */
const RIDER_LOCAL: readonly (readonly [number, number, number])[] = (() => {
  const pts: [number, number, number][] = [];
  // Bánh trước, bánh sau (tâm cách tâm xe 0,62 m, bán kính 0,28 m)
  for (const a of [0.62, -0.62]) {
    pts.push([a, 0, 0.08], [a, 0, 0.5], [a + 0.26, 0, 0.28], [a - 0.26, 0, 0.28]);
  }
  // Thân xe
  for (const a of [-0.4, 0, 0.4]) for (const s of [-0.15, 0.15]) for (const h of [0.4, 0.62]) pts.push([a, s, h]);
  // Cổ xe, ghi đông, đèn pha
  pts.push([0.55, 0, 0.7], [0.6, 0, 1.0], [0.6, -0.29, 1.18], [0.6, 0, 1.18], [0.6, 0.29, 1.18], [0.66, 0, 0.98]);
  // Yên, chân
  pts.push([-0.25, 0, 0.77], [-0.05, -0.15, 0.9], [-0.05, 0.15, 0.9]);
  // Thân người, cặp sách sau lưng, tay
  for (const h of [1.05, 1.3, 1.55]) for (const s of [-0.15, 0, 0.15]) pts.push([-0.2, s, h]);
  for (const h of [1.15, 1.45]) for (const s of [-0.14, 0.14]) pts.push([-0.48, s, h]);
  pts.push([0.2, -0.2, 1.25], [0.2, 0.2, 1.25]);
  // Đầu, mũ bảo hiểm
  pts.push([-0.12, 0, 1.87], [-0.12, -0.15, 1.75], [-0.12, 0.15, 1.75], [0.03, 0, 1.75], [-0.27, 0, 1.75], [-0.12, 0, 1.62], [0, 0, 1.68]);
  return pts;
})();

/** Đỉnh mũ bảo hiểm của bạn ngồi trên xe đạp điện (m) – điểm cao nhất. */
export const RIDER_TOP = 1.87;

/** Các điểm mẫu (thế giới) của xe đạp điện + bạn: tâm (x, y), hướng theta (Bắc = π/2). */
export function riderPoints(x: number, y: number, theta: number): WorldPoint[] {
  const fx = Math.cos(theta);
  const fy = Math.sin(theta);
  // Bên phải của hướng theta = (sin θ, −cos θ)
  return RIDER_LOCAL.map(([a, s, h]) => ({ x: x + fx * a + fy * s, y: y + fy * a - fx * s, z: h }));
}
