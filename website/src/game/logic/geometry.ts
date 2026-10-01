// Hình học 2D trên mặt đường (đơn vị: mét).
// Hệ toạ độ thế giới: x hướng Đông (phải), y hướng Bắc (lên trên bản đồ).
// Hệ toạ độ cục bộ của một vật: u = sang phải, v = về phía trước.
// Toàn bộ là hàm thuần – không phụ thuộc three.js – để test được và dùng lại phía server.

export interface Vec2 {
  x: number;
  y: number;
}

/** Điểm trong hệ cục bộ: u sang phải, v về phía trước. */
export interface Local {
  u: number;
  v: number;
}

export type Polygon = readonly Local[];

/** Vị trí + hướng. theta: góc hướng mặt, đo ngược chiều kim đồng hồ từ trục x (Bắc = π/2). */
export interface Pose {
  x: number;
  y: number;
  theta: number;
}

export const NORTH = Math.PI / 2;
export const EAST = 0;
export const WEST = Math.PI;

export function forward(theta: number): Vec2 {
  return { x: Math.cos(theta), y: Math.sin(theta) };
}

/** Vector "bên phải" khi đang nhìn theo hướng theta (quay forward 90° theo chiều kim đồng hồ). */
export function right(theta: number): Vec2 {
  return { x: Math.sin(theta), y: -Math.cos(theta) };
}

export function toWorld(p: Local, pose: Pose): Vec2 {
  const f = forward(pose.theta);
  const r = right(pose.theta);
  return {
    x: pose.x + p.u * r.x + p.v * f.x,
    y: pose.y + p.u * r.y + p.v * f.y,
  };
}

export function toLocal(p: Vec2, pose: Pose): Local {
  const dx = p.x - pose.x;
  const dy = p.y - pose.y;
  const f = forward(pose.theta);
  const r = right(pose.theta);
  return { u: dx * r.x + dy * r.y, v: dx * f.x + dy * f.y };
}

/** Kiểm tra điểm nằm trong đa giác (thuật toán tia, đa giác trong hệ cục bộ). */
export function pointInPolygon(p: Local, poly: Polygon): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    const crosses = a.v > p.v !== b.v > p.v && p.u < ((b.u - a.u) * (p.v - a.v)) / (b.v - a.v) + a.u;
    if (crosses) inside = !inside;
  }
  return inside;
}

/** Hình chữ nhật trong hệ cục bộ của một vật. */
export interface Rect {
  uMin: number;
  uMax: number;
  vMin: number;
  vMax: number;
}

export function pointInRect(p: Local, r: Rect, margin = 0): boolean {
  return (
    p.u >= r.uMin - margin && p.u <= r.uMax + margin && p.v >= r.vMin - margin && p.v <= r.vMax + margin
  );
}

export function rectCorners(r: Rect): Local[] {
  return [
    { u: r.uMin, v: r.vMax },
    { u: r.uMax, v: r.vMax },
    { u: r.uMax, v: r.vMin },
    { u: r.uMin, v: r.vMin },
  ];
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x));
}

/** Hiệu hai góc, đưa về khoảng (-π, π]. */
export function angleDiff(a: number, b: number): number {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  return d;
}
