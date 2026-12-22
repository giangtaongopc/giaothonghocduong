// MŨI TÊN HƯỚNG ĐI mất dần theo xe: xe chạy tới đâu, phần mũi tên sau đầu xe mất tới đó; xe đi hết thì mũi tên hết. Xe đang
// chờ thì mũi tên còn đủ. Tính thẳng từ vị trí xe (không nhớ trạng thái) nên tua lại / chạy lại thì mũi tên hiện lại đúng.
// Thuần TypeScript, dùng chung cho cảnh 3D (YieldScene3D) và bản đồ nhỏ (YieldDiagram).
import type { Pt } from "./geo";
import { sAt, type Track } from "./simulate";

/** Nửa bề ngang thân, chiều dài đầu, nửa bề ngang đầu mũi tên (m) và độ cao đặt trên mặt đường. */
const HALF = 0.35;
const HEAD = 2.2;
const HEAD_HALF = 1.1;
const Y = 0.07;

/** Quãng (m) đầu xe đã đi TRÊN mũi tên lúc t: 0 khi còn chờ trước mũi tên, bằng cả chiều dài khi đã đi hết. */
export function arrowPassed(tr: Track, dt: number, t: number): number {
  const from = tr.route.cum[tr.arrowFrom];
  return Math.max(0, Math.min(tr.route.cum[tr.arrowTo] - from, sAt(tr, dt, t) - from));
}

/** Số đỉnh của hình mũi tên: 4 đỉnh mỗi đoạn thân + 3 đỉnh đầu. */
export const arrowVertexCount = (pts: readonly Pt[]) => Math.max(0, pts.length - 2) * 4 + 3;

export function arrowIndex(pts: readonly Pt[]): number[] {
  const idx: number[] = [];
  const n = Math.max(0, pts.length - 2);
  for (let i = 0; i < n; i++) idx.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3);
  idx.push(n * 4, n * 4 + 1, n * 4 + 2);
  return idx;
}

/** Ghi toạ độ đỉnh (x, cao, −y) của phần mũi tên còn lại sau khi xe đã đi `passed` mét; phần đã qua co về một điểm. */
export function writeArrow(pts: readonly Pt[], passed: number, out: Float32Array): void {
  let k = 0;
  const put = (x: number, y: number) => {
    out[k++] = x;
    out[k++] = Y;
    out[k++] = -y;
  };
  let s = 0;
  for (let i = 0; i < pts.length - 2; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const l = d || 1;
    const cut = Math.max(0, Math.min(1, (passed - s) / l));
    const w = cut >= 1 ? 0 : HALF;
    const nx = (-(b.y - a.y) / l) * w;
    const ny = ((b.x - a.x) / l) * w;
    const ax = a.x + (b.x - a.x) * cut;
    const ay = a.y + (b.y - a.y) * cut;
    put(ax + nx, ay + ny);
    put(ax - nx, ay - ny);
    put(b.x + nx, b.y + ny);
    put(b.x - nx, b.y - ny);
    s += d;
  }
  const a = pts[pts.length - 2];
  const b = pts[pts.length - 1];
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const l = d || 1;
  const ux = (b.x - a.x) / l;
  const uy = (b.y - a.y) / l;
  const left = Math.max(0, Math.min(HEAD, s + d - passed));
  const h = (left / HEAD) * HEAD_HALF;
  put(b.x, b.y);
  put(b.x - ux * left - uy * h, b.y - uy * left + ux * h);
  put(b.x - ux * left + uy * h, b.y - uy * left - ux * h);
}

/**
 * Bản đồ nhỏ vẽ theo hình học riêng (cỡ khác cảnh 3D) nên đi theo TỈ LỆ: `approach` 0 → 1 từ chỗ đứng chờ tới đầu mũi tên,
 * `along` 0 → 1 dọc mũi tên, `beyond` số mét đã đi quá cuối mũi tên.
 */
export function mapProgress(tr: Track, dt: number, t: number) {
  const s = sAt(tr, dt, t);
  const s0 = tr.s[0];
  const from = tr.route.cum[tr.arrowFrom];
  const to = tr.route.cum[tr.arrowTo];
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  return { approach: from > s0 ? clamp((s - s0) / (from - s0)) : 1, along: clamp((s - from) / (to - from)), beyond: Math.max(0, s - to) };
}

/** Điểm và hướng (độ) ở tỉ lệ f (0–1) dọc đường gấp khúc, kèm phần đường còn lại từ điểm đó. */
export function alongPath(pts: readonly Pt[], f: number): { p: Pt; heading: number; rest: Pt[] } {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b.x - pts[i].x, b.y - pts[i].y));
  let left = seg.reduce((x, y) => x + y, 0) * Math.max(0, Math.min(1, f));
  let i = 0;
  while (i < seg.length - 1 && left > seg[i]) left -= seg[i++];
  const a = pts[i];
  const b = pts[i + 1];
  const k = seg[i] ? Math.min(1, left / seg[i]) : 0;
  const p = { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  return { p, heading: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, rest: [p, ...pts.slice(i + 1)] };
}
