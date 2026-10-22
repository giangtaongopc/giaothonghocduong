// Động học xe container đầu kéo + rơ-moóc (đặc tả mục 7) – hàm thuần, không vật lý va chạm.
//
//  - Đầu kéo: mô hình xe đạp động học (kinematic bicycle), chiều dài cơ sở L_c, góc lái δ có giới hạn và
//    tốc độ đánh lái có giới hạn:            dθc/dt = v / L_c · tan δ
//  - Rơ-moóc nối tại chốt kéo đặt trên trục sau đầu kéo, chiều dài tới cụm trục rơ-moóc L_t:
//                                            dθt/dt = v / L_t · sin(θc − θt)
//    vị trí rơ-moóc suy từ chốt kéo và θt; góc gập |θc − θt| có giới hạn.
//  - Bám lộ trình bằng pure pursuit: chọn điểm đích trên đường cong cách trục sau một khoảng nhìn trước ld,
//    góc lái δ = atan(2 · L_c · sin α / ld) (α: góc giữa hướng đầu kéo và hướng tới điểm đích).
// Khi rẽ, trục sau rơ-moóc đi lệch vào PHÍA TRONG cua so với đầu xe (off-tracking) – tự xuất hiện từ công thức.
//
// Kích thước lấy từ logic/truck.ts (cùng xe với trang chuyên đề – không lệch vùng mù).

import { angleDiff } from "../logic/geometry";
import { ACTIVE, activeL1, activeL2, onHeavyChange } from "../logic/heavy";

const deg = (d: number) => (d * Math.PI) / 180;

export interface ArticulatedParams {
  /** Chiều dài cơ sở đầu kéo L_c: trục trước → trục sau (m). */
  wheelbase: number;
  /** Chốt kéo (trên trục sau đầu kéo) → cụm trục rơ-moóc L_t (m). */
  trailerBase: number;
  /** Cản trước → trục sau đầu kéo (m). */
  frontToRear: number;
  /** Góc lái tối đa của bánh trước (rad). */
  maxSteer: number;
  /** Tốc độ đánh lái tối đa của bánh trước (rad/s). */
  maxSteerRate: number;
  /** Góc gập tối đa giữa đầu kéo và rơ-moóc (rad). */
  maxArticulation: number;
  /** Xe thân liền (xe tải): thùng luôn cùng hướng đầu xe, bỏ qua trailerBase. */
  rigid?: boolean;
}

/** Xe lớn của người chơi (xe đang chọn – heavy.ts: xe tải / container); thông số trò chơi, kích thước đồng bộ khi đổi xe. */
export const CONTAINER_KINEMATICS: ArticulatedParams = {
  wheelbase: 0,
  trailerBase: 1,
  frontToRear: 0,
  maxSteer: deg(35),
  maxSteerRate: deg(30),
  maxArticulation: deg(70),
};
onHeavyChange(() => {
  CONTAINER_KINEMATICS.wheelbase = activeL1();
  CONTAINER_KINEMATICS.rigid = !ACTIVE.articulated;
  CONTAINER_KINEMATICS.trailerBase = ACTIVE.articulated ? activeL2() : 1;
  CONTAINER_KINEMATICS.frontToRear = -ACTIVE.tractor.rearAxle;
});

export interface ArticulatedState {
  /** Tâm trục sau đầu kéo = chốt kéo (m). */
  x: number;
  y: number;
  /** Hướng đầu kéo θc và hướng rơ-moóc θt (rad, ngược chiều kim đồng hồ từ hướng Đông). */
  th: number;
  tt: number;
  /** Góc lái hiện tại δ (rad, dương = rẽ trái). */
  steer: number;
}

export function articulatedAt(x: number, y: number, heading: number): ArticulatedState {
  return { x, y, th: heading, tt: heading, steer: 0 };
}

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/**
 * Một bước tích phân: xe đi quãng ds ≥ 0 (m) trong thời gian dt (s) với góc lái lệnh steerCmd.
 * Góc lái thật đuổi theo lệnh không nhanh hơn maxSteerRate và không vượt maxSteer.
 */
export function stepArticulated(s: ArticulatedState, ds: number, steerCmd: number, dt: number, p: ArticulatedParams): void {
  const maxD = p.maxSteerRate * dt;
  s.steer = clamp(s.steer + clamp(steerCmd - s.steer, -maxD, maxD), -p.maxSteer, p.maxSteer);
  if (ds <= 0) return;
  // Tích phân trung điểm: chính xác bậc hai, đủ cho bước 1/60 s
  const dth = (ds / p.wheelbase) * Math.tan(s.steer);
  const mid = s.th + dth / 2;
  s.x += Math.cos(mid) * ds;
  s.y += Math.sin(mid) * ds;
  s.th += dth;
  if (p.rigid) {
    s.tt = s.th;
    return;
  }
  s.tt += (ds / p.trailerBase) * Math.sin(mid - s.tt);
  const art = angleDiff(s.th, s.tt);
  if (art > p.maxArticulation) s.tt = s.th - p.maxArticulation;
  else if (art < -p.maxArticulation) s.tt = s.th + p.maxArticulation;
  else s.tt = s.th - art; // giữ |θc − θt| < π để nội suy góc khi vẽ không bị nhảy
}

/** Khoảng nhìn trước của pure pursuit theo tốc độ (m): chạy nhanh nhìn xa hơn cho êm. */
export function lookaheadFor(v: number): number {
  return clamp(0.6 * v + 3, 4, 9);
}

/** Góc lái pure pursuit để trục sau đầu kéo đi tới điểm đích (tx, ty). */
export function purePursuitSteer(s: ArticulatedState, tx: number, ty: number, p: ArticulatedParams): number {
  const dx = tx - s.x;
  const dy = ty - s.y;
  const ld = Math.hypot(dx, dy);
  if (ld < 1e-6) return 0;
  const alpha = angleDiff(Math.atan2(dy, dx), s.th);
  return Math.atan2(2 * p.wheelbase * Math.sin(alpha), ld);
}

/** Tâm cản trước đầu kéo. */
export function frontOf(s: ArticulatedState, p: ArticulatedParams): { x: number; y: number } {
  return { x: s.x + Math.cos(s.th) * p.frontToRear, y: s.y + Math.sin(s.th) * p.frontToRear };
}

/** Tâm cụm trục sau rơ-moóc. */
export function trailerAxleOf(s: ArticulatedState, p: ArticulatedParams): { x: number; y: number } {
  return { x: s.x - Math.cos(s.tt) * p.trailerBase, y: s.y - Math.sin(s.tt) * p.trailerBase };
}

// ---- Đường cong tham chiếu dạng polyline (dùng cho test và lộ trình định sẵn) ------------------------------

export interface Polyline {
  pts: { x: number; y: number }[];
  cum: number[];
  length: number;
}

export function polyline(pts: { x: number; y: number }[]): Polyline {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum, length: cum[cum.length - 1] };
}

/** Điểm trên polyline tại độ dài cung s (ngoài hai đầu: ngoại suy thẳng). */
export function polylinePoint(pl: Polyline, s: number): { x: number; y: number } {
  const { pts, cum } = pl;
  let i = 0;
  while (i < cum.length - 2 && cum[i + 1] < s) i++;
  const len = cum[i + 1] - cum[i];
  const t = (s - cum[i]) / len;
  return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t };
}

/** Độ dài cung của điểm gần (x, y) nhất trên polyline. */
export function polylineProject(pl: Polyline, x: number, y: number): number {
  let best = Infinity;
  let bestS = 0;
  for (let i = 0; i < pl.pts.length - 1; i++) {
    const a = pl.pts[i];
    const b = pl.pts[i + 1];
    const len = pl.cum[i + 1] - pl.cum[i];
    const tx = (b.x - a.x) / len;
    const ty = (b.y - a.y) / len;
    const t = clamp((x - a.x) * tx + (y - a.y) * ty, 0, len);
    const d = Math.hypot(a.x + tx * t - x, a.y + ty * t - y);
    if (d < best) {
      best = d;
      bestS = pl.cum[i] + t;
    }
  }
  return bestS;
}

/**
 * Cho xe chạy theo polyline bằng pure pursuit với tốc độ không đổi v, bước dt, tới khi trục sau đi hết đường.
 * Gọi cb sau mỗi bước. Dùng cho lộ trình định sẵn (tự lái) và cho test off-tracking.
 */
export function followPolyline(
  s: ArticulatedState,
  pl: Polyline,
  v: number,
  dt: number,
  p: ArticulatedParams,
  cb: (s: ArticulatedState) => void,
  maxSteps = 100_000,
): void {
  for (let i = 0; i < maxSteps; i++) {
    const sr = polylineProject(pl, s.x, s.y);
    if (sr >= pl.length - 0.01) return;
    const t = polylinePoint(pl, sr + lookaheadFor(v));
    stepArticulated(s, v * dt, purePursuitSteer(s, t.x, t.y, p), dt, p);
    cb(s);
  }
}
