/**
 * Camera tránh vật chắn (chủ dự án yêu cầu 03/12: "cho camera tránh cột đèn"). Thuần TypeScript, test cameraAvoid.test.ts.
 *
 * Vật chắn trên mặt bằng (x, z): cột (hình tròn bán kính r) hoặc xe (viên thuốc dọc trục Z, dài len). Nếu đoạn thẳng từ
 * nhân vật tới camera đi qua vật chắn, xoay camera quanh nhân vật từng nấc 12° (ưu tiên phía đã chọn khung trước để không
 * lắc qua lại); hết cách xoay mới kéo camera lại gần.
 */
import type { P2 } from "./mapData";

export interface Obstacle {
  x: number;
  z: number;
  r: number;
  /** chiều dài theo trục Z (xe); 0/undefined = cột tròn */
  len?: number;
}

/** Khoảng cách nhỏ nhất giữa hai đoạn thẳng 2D. */
function segSeg(a: P2, b: P2, c: P2, d: P2): number {
  const pt = (p: P2, s0: P2, s1: P2) => {
    const vx = s1[0] - s0[0];
    const vz = s1[1] - s0[1];
    const L2 = vx * vx + vz * vz;
    const t = L2 > 1e-9 ? Math.max(0, Math.min(1, ((p[0] - s0[0]) * vx + (p[1] - s0[1]) * vz) / L2)) : 0;
    return Math.hypot(s0[0] + vx * t - p[0], s0[1] + vz * t - p[1]);
  };
  const cross = (o: P2, p: P2, q: P2) => (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]);
  const d1 = cross(a, b, c);
  const d2 = cross(a, b, d);
  const d3 = cross(c, d, a);
  const d4 = cross(c, d, b);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(pt(a, c, d), pt(b, c, d), pt(c, a, b), pt(d, a, b));
}

/** Đoạn nhân vật → camera có bị vật chắn che không (hoặc vật nằm sát ống kính) (bỏ 0,6 m sát nhân vật để không tính chính xe/đồ người chơi đang cầm). */
export function isBlocked(target: P2, cam: P2, obs: readonly Obstacle[]): boolean {
  const dx = cam[0] - target[0];
  const dz = cam[1] - target[1];
  const L = Math.hypot(dx, dz);
  if (L < 0.7) return false;
  const start: P2 = [target[0] + (dx / L) * 0.6, target[1] + (dz / L) * 0.6];
  for (const o of obs) {
    const h = (o.len ?? 0) / 2;
    const seg = segSeg(start, cam, [o.x, o.z - h], [o.x, o.z + h]);
    if (seg < o.r) return true;
    // vật ngay sát ống kính (≤ 0,8 m) hoặc gần (≤ 2,2 m) và nằm trong ±35° giữa khung hình cũng chiếm một mảng lớn khung hình
    if (segSeg(cam, cam, [o.x, o.z - h], [o.x, o.z + h]) < o.r + 0.8) return true;
    const oz = Math.max(o.z - h, Math.min(o.z + h, cam[1]));
    const vx = o.x - cam[0];
    const vz = oz - cam[1];
    const dist = Math.hypot(vx, vz);
    if (dist < 2.2 && dist > 1e-6 && (-dx * vx - dz * vz) / (L * dist) > Math.cos((35 * Math.PI) / 180)) return true;
  }
  return false;
}

export interface AvoidResult {
  pos: P2;
  /** góc đã xoay (rad, dương = ngược chiều kim đồng hồ nhìn từ trên) – đưa lại vào lần gọi sau */
  angle: number;
}

const STEP = (12 * Math.PI) / 180;

/**
 * Chọn vị trí camera không bị che. `prevAngle`: góc khung trước (giữ nếu vẫn thông, ưu tiên cùng phía).
 * `maxAngle`: xoay tối đa (mặc định 72°). Không có góc nào thông → thử kéo gần 0,75 / 0,55 lần ở góc 0.
 */
export function avoidCamera(target: P2, cam: P2, obstacles: readonly Obstacle[], prevAngle = 0, maxAngle = (72 * Math.PI) / 180): AvoidResult {
  const dx = cam[0] - target[0];
  const dz = cam[1] - target[1];
  const L = Math.hypot(dx, dz);
  // chỉ xét vật chắn trong tầm (bán kính đoạn camera + 2 m)
  const near = obstacles.filter((o) => Math.hypot(o.x - target[0], o.z - target[1]) - (o.len ?? 0) / 2 - o.r <= L + 2);
  const rot = (a: number, k = 1): P2 => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return [target[0] + (dx * c - dz * s) * k, target[1] + (dx * s + dz * c) * k];
  };
  if (!near.length || !isBlocked(target, cam, near)) {
    // không bị che: về dần góc 0 (giữ góc cũ nếu góc 0 bị che thì đã không vào nhánh này)
    return { pos: cam, angle: 0 };
  }
  const tried = new Set<number>();
  const order: number[] = [];
  const push = (a: number) => {
    const k = Math.round(a / STEP);
    if (Math.abs(a) <= maxAngle + 1e-6 && !tried.has(k)) {
      tried.add(k);
      order.push(k * STEP);
    }
  };
  push(prevAngle);
  const side = prevAngle < 0 ? -1 : 1;
  for (let i = 1; i * STEP <= maxAngle + 1e-6; i++) {
    push(side * i * STEP);
    push(-side * i * STEP);
  }
  for (const a of order) {
    const p = rot(a);
    if (!isBlocked(target, p, near)) return { pos: p, angle: a };
  }
  for (const k of [0.75, 0.55]) {
    const p = rot(0, k);
    if (!isBlocked(target, p, near)) return { pos: p, angle: 0 };
  }
  return { pos: cam, angle: 0 };
}

/** Bộ đăng ký vật chắn tĩnh của cảnh đang dựng (cột đèn, trụ đèn tín hiệu, thân cây) – cảnh ghi, camera đọc. */
export const cameraObstacles: { list: Obstacle[] } = { list: [] };
