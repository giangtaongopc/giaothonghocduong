// Hình học đường gấp khúc dùng cho dữ liệu bản đồ (thuần TypeScript). Quy ước như src/game/logic/geometry.ts:
// x hướng Đông, y hướng Bắc (mét), góc đo ngược chiều kim đồng hồ từ trục x.

import type { Vec2 } from "@/game/logic/geometry";

export const dist = (a: Vec2, b: Vec2) => Math.hypot(b.x - a.x, b.y - a.y);

export function polylineLength(pts: readonly Vec2[]): number {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
  return L;
}

/** Bỏ điểm trùng / quá sát (< eps m). Luôn giữ điểm cuối. */
export function dedupe(pts: readonly Vec2[], eps = 0.05): Vec2[] {
  const out: Vec2[] = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (!q || dist(p, q) >= eps) out.push({ x: p.x, y: p.y });
    else if (p === pts[pts.length - 1]) out[out.length - 1] = { x: p.x, y: p.y };
  }
  return out;
}

/** Rút gọn Douglas–Peucker (giữ hai đầu). */
export function simplify(pts: readonly Vec2[], tol: number): Vec2[] {
  if (pts.length <= 2) return pts.map((p) => ({ ...p }));
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [i0, i1] = stack.pop()!;
    let best = -1;
    let bestD = tol;
    for (let i = i0 + 1; i < i1; i++) {
      const d = pointSegDist(pts[i], pts[i0], pts[i1]);
      if (d > bestD) {
        bestD = d;
        best = i;
      }
    }
    if (best >= 0) {
      keep[best] = 1;
      stack.push([i0, best], [best, i1]);
    }
  }
  return pts.filter((_, i) => keep[i]).map((p) => ({ ...p }));
}

export function pointSegDist(p: Vec2, a: Vec2, b: Vec2): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const L2 = dx * dx + dy * dy;
  const t = L2 > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2)) : 0;
  return Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t));
}

/** Khoảng cách điểm → đường gấp khúc, kèm vị trí s dọc đường và độ lệch có dấu (dương = bên phải chiều đi). */
export function projectPolyline(pts: readonly Vec2[], p: Vec2): { d: number; s: number; side: number } {
  let best = { d: Infinity, s: 0, side: 0 };
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const L = Math.hypot(dx, dy);
    if (L < 1e-9) continue;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (L * L)));
    const qx = a.x + dx * t;
    const qy = a.y + dy * t;
    const d = Math.hypot(p.x - qx, p.y - qy);
    if (d < best.d) {
      // bên phải của hướng (dx, dy) là (dy, -dx)
      const side = ((p.x - qx) * dy - (p.y - qy) * dx) / L;
      best = { d, s: acc + t * L, side };
    }
    acc += L;
  }
  return best;
}

/** Điểm và hướng (rad) tại quãng s dọc đường gấp khúc. */
export function pointAt(pts: readonly Vec2[], s: number): { p: Vec2; h: number } {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const L = dist(a, b);
    if (acc + L >= s || i === pts.length - 1) {
      const t = L > 0 ? Math.max(0, Math.min(1, (s - acc) / L)) : 0;
      return { p: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, h: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    acc += L;
  }
  return { p: { ...pts[0] }, h: 0 };
}

/** Phần đường gấp khúc trong quãng [s0, s1]. */
export function slice(pts: readonly Vec2[], s0: number, s1: number): Vec2[] {
  const out: Vec2[] = [pointAt(pts, s0).p];
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    acc += dist(pts[i - 1], pts[i]);
    if (acc > s0 + 1e-6 && acc < s1 - 1e-6) out.push({ ...pts[i] });
  }
  out.push(pointAt(pts, s1).p);
  return dedupe(out);
}

/** Chia lại đường gấp khúc thành các điểm cách đều ≈ step (giữ hai đầu). */
export function resample(pts: readonly Vec2[], step: number): Vec2[] {
  const L = polylineLength(pts);
  const n = Math.max(1, Math.round(L / step));
  const out: Vec2[] = [];
  for (let i = 0; i <= n; i++) out.push(pointAt(pts, (L * i) / n).p);
  return dedupe(out);
}

/** Giao điểm hai đoạn thẳng (null nếu không cắt nhau). */
export function segIntersect(a: Vec2, b: Vec2, c: Vec2, d: Vec2): Vec2 | null {
  const r = { x: b.x - a.x, y: b.y - a.y };
  const s = { x: d.x - c.x, y: d.y - c.y };
  const den = r.x * s.y - r.y * s.x;
  if (Math.abs(den) < 1e-12) return null;
  const t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / den;
  const u = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / den;
  if (t < 0 || t > 1 || u < 0 || u > 1) return null;
  return { x: a.x + r.x * t, y: a.y + r.y * t };
}

/** Điểm nằm trong đa giác (toạ độ thế giới). */
export function insidePolygon(p: Vec2, poly: readonly Vec2[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i];
    const b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Bezier bậc 3 từ p0 (hướng h0) tới p1 (hướng h1), lấy n+1 điểm. */
export function bezierJoin(p0: Vec2, h0: number, p1: Vec2, h1: number, n: number): Vec2[] {
  const d = Math.max(1.5, dist(p0, p1) * 0.42);
  const c0 = { x: p0.x + Math.cos(h0) * d, y: p0.y + Math.sin(h0) * d };
  const c1 = { x: p1.x - Math.cos(h1) * d, y: p1.y - Math.sin(h1) * d };
  const out: Vec2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const u = 1 - t;
    out.push({
      x: u * u * u * p0.x + 3 * u * u * t * c0.x + 3 * u * t * t * c1.x + t * t * t * p1.x,
      y: u * u * u * p0.y + 3 * u * u * t * c0.y + 3 * u * t * t * c1.y + t * t * t * p1.y,
    });
  }
  return dedupe(out);
}
