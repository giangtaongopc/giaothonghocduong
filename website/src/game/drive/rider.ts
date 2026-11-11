// Điểm mẫu trên xe đạp điện + bạn học sinh ngồi trên xe – đúng hình khối mô hình components/Scooter.tsx (sửa hình thì
// sửa cả đây). Dùng cho phép tính "tài xế có thấy bạn không" ở các màn (driverView.visibleChannels / isVisibleToDriver):
// vẽ thế nào thì tính thế ấy – xe "không thể thấy" là không lộ ra chút nào trên màn hình ghế tài xế.
// (Chế độ lái xe dùng motorbikePoints – xe máy người lớn, đỉnh mũ 1,72 m.)

import type { WorldPoint } from "./driverView";
import { PERSONS } from "../vision/specs";

/** Đỉnh mũ của hình người cỡ gốc (m) và điểm ngồi trên yên [dọc, cao] – tâm thu nhỏ. */
const BASE_TOP = 1.87;
const SEAT: readonly [number, number] = [-0.15, 0.77];
/**
 * Hệ số thu nhỏ ĐỀU hình người quanh điểm ngồi để đỉnh mũ = chiều cao "Học sinh đi xe đạp / xe đạp điện" của bảng
 * thông số vùng mù (vision/specs.ts – người dùng chọn 11/11/2026 tạm 1,70 m, GIẢ ĐỊNH chờ số liệu chiều cao học sinh).
 * Hình vẽ (Scooter.tsx) dùng đúng hệ số này: vẽ thế nào thì tính thế ấy.
 */
export const RIDER_SCALE = (PERSONS["xe-dap"].points.find((p) => p.id === "head")!.z.v - SEAT[1]) / (BASE_TOP - SEAT[1]);
/** Tâm thu nhỏ trong khung mô hình Scooter.tsx (three: y lên, z ra sau = −dọc). */
export const RIDER_PIVOT: readonly [number, number, number] = [0, SEAT[1], -SEAT[0]];

function personPoint([a, s, h]: [number, number, number]): [number, number, number] {
  return [SEAT[0] + (a - SEAT[0]) * RIDER_SCALE, s * RIDER_SCALE, SEAT[1] + (h - SEAT[1]) * RIDER_SCALE];
}

/**
 * [dọc (dương = phía trước tâm xe), ngang (dương = bên phải), độ cao] (m) – lấy đúng hình khối Scooter.tsx: xe dài
 * 1,8 m, ghi đông rộng 0,62 m, người ngồi lệch về sau, đỉnh mũ bảo hiểm cỡ gốc 1,87 m (thu nhỏ theo RIDER_SCALE). Vẽ thế nào thì tính thế ấy: xe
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
  // Yên
  pts.push([-0.25, 0, 0.77]);
  // Người (chân, thân, cặp sách, tay, đầu, mũ): vẽ ở cỡ gốc rồi thu nhỏ quanh điểm ngồi – xem personPoint
  const person: [number, number, number][] = [];
  person.push([-0.05, -0.15, 0.9], [-0.05, 0.15, 0.9]);
  // Thân người, cặp sách sau lưng, tay
  for (const h of [1.05, 1.3, 1.55]) for (const s of [-0.15, 0, 0.15]) person.push([-0.2, s, h]);
  for (const h of [1.15, 1.45]) for (const s of [-0.14, 0.14]) person.push([-0.48, s, h]);
  person.push([0.2, -0.2, 1.25], [0.2, 0.2, 1.25]);
  // Đầu, mũ bảo hiểm (đỉnh mũ cỡ gốc 1,87 m)
  person.push([-0.12, 0, 1.87], [-0.12, -0.15, 1.75], [-0.12, 0.15, 1.75], [0.03, 0, 1.75], [-0.27, 0, 1.75], [-0.12, 0, 1.62], [0, 0, 1.68]);
  for (const p of person) pts.push(personPoint(p));
  return pts;
})();

/** Đỉnh mũ bảo hiểm của bạn ngồi trên xe đạp điện (m) – điểm cao nhất (= PERSONS["xe-dap"] đỉnh mũ, vision/specs.ts). */
export const RIDER_TOP = PERSONS["xe-dap"].points.find((p) => p.id === "head")!.z.v;

/** Các điểm mẫu (thế giới) của xe đạp điện + bạn: tâm (x, y), hướng theta (Bắc = π/2). */
export function riderPoints(x: number, y: number, theta: number): WorldPoint[] {
  const fx = Math.cos(theta);
  const fy = Math.sin(theta);
  // Bên phải của hướng theta = (sin θ, −cos θ)
  return RIDER_LOCAL.map(([a, s, h]) => ({ x: x + fx * a + fy * s, y: y + fy * a - fx * s, z: h }));
}
