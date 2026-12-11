// Điểm mẫu trên xe đạp điện + bạn học sinh ngồi trên xe – đúng hình khối mô hình vẽ trong cảnh (components/Scooter.tsx →
// RiderModel.tsx: xe đạp điện chi tiết vehicles3d/ebikeScooter.tsx + người theo drive/riderPose.ts). Dùng cho phép tính
// "tài xế có thấy bạn không" ở các màn (driverView.visibleChannels / isVisibleToDriver): vẽ thế nào thì tính thế ấy – xe
// "không thể thấy" là không lộ ra chút nào trên màn hình ghế tài xế.
// (Chế độ lái xe dùng motorbikePoints – xe máy người lớn, đỉnh mũ 1,72 m.)

import type { WorldPoint } from "./driverView";
import { BODY_DIM, EBIKE_GEOM as EB, EBIKE_HELMET_TOP, riderPose, type Vec3 } from "./riderPose";

/**
 * [dọc (dương = phía trước tâm xe), ngang, độ cao] (m) – lấy đúng hình khối xe đạp điện chi tiết (dài 1,72 m, bánh tâm
 * ±0,61 m bán kính 0,205 m, tay lái cao 1,0 m rộng 0,69 m) và tư thế người ngồi (đỉnh mũ = bảng thông số vùng mù).
 */
const RIDER_LOCAL: readonly (readonly [number, number, number])[] = (() => {
  const pts: [number, number, number][] = [];
  const r = EB.r;
  // Bánh trước, bánh sau
  for (const a of [EB.front, EB.rear]) pts.push([a, 0, 0.03], [a, 0, 2 * r - 0.02], [a + r - 0.02, 0, r], [a - r + 0.02, 0, r]);
  // Thân xe: yếm trước, sàn, thân sau dưới yên, đuôi
  for (const a of [-0.75, -0.45, -0.15, 0.15, 0.4]) for (const s of [-0.15, 0.15]) for (const h of [0.35, 0.62]) pts.push([a, s, h]);
  pts.push([0.45, 0, 0.85], [0.35, 0, 0.95], [0.52, 0, 0.5]);
  // Mũi xe (đèn, chắn bùn trước) và đuôi xe (đèn hậu) – hai đầu của chiều dài 1,72 m
  pts.push([EB.length / 2, 0, 0.5], [-EB.length / 2, 0, 0.6]);
  // Ghi đông, đầu tay lái, gương
  pts.push([0.21, -0.34, 1.0], [0.21, 0, 1.0], [0.21, 0.34, 1.0], [0.15, -0.3, 1.25], [0.15, 0.3, 1.25]);
  // Người: hông, vai, khuỷu, bàn tay, gối, cổ chân, cặp sách, đầu + mũ
  const p = riderPose("xe-dap-dien");
  const put = (v: Vec3) => pts.push([v[0], v[2], v[1]]);
  put(p.hipC);
  put(p.shoulderC);
  for (const s of p.sides) for (const v of [s.shoulder, s.elbow, s.hand, s.hip, s.knee, s.ankle]) put(v);
  const back: Vec3 = [-Math.cos(p.lean), Math.sin(p.lean), 0];
  for (const k of [0.3, 0.7]) {
    const m: Vec3 = [p.hipC[0] + (p.shoulderC[0] - p.hipC[0]) * k, p.hipC[1] + (p.shoulderC[1] - p.hipC[1]) * k, 0];
    for (const s of [-0.14, 0.14]) put([m[0] + back[0] * 0.33, m[1] + back[1] * 0.33, s]);
  }
  const h = p.head;
  const w = BODY_DIM.helmetScale;
  pts.push([h[0], 0, EBIKE_HELMET_TOP]);
  for (const [dx, dz] of [
    [w * 1.16, 0],
    [-w * 1.16, 0],
    [0, w],
    [0, -w],
  ])
    pts.push([h[0] + dx, dz, h[1] + 0.01]);
  pts.push([h[0] + BODY_DIM.headR, 0, h[1] - 0.04], [h[0], 0, h[1] - BODY_DIM.headR]);
  return pts;
})();

/** Đỉnh mũ bảo hiểm của bạn ngồi trên xe đạp điện (m) – điểm cao nhất (= PERSONS["xe-dap"] đỉnh mũ, vision/specs.ts). */
export const RIDER_TOP = EBIKE_HELMET_TOP;

/** Các điểm mẫu (thế giới) của xe đạp điện + bạn: tâm (x, y), hướng theta (Bắc = π/2). */
export function riderPoints(x: number, y: number, theta: number): WorldPoint[] {
  const fx = Math.cos(theta);
  const fy = Math.sin(theta);
  // Bên phải của hướng theta = (sin θ, −cos θ)
  return RIDER_LOCAL.map(([a, s, h]) => ({ x: x + fx * a + fy * s, y: y + fy * a - fx * s, z: h }));
}
