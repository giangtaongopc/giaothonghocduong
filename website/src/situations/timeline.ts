// TÌNH HUỐNG TRÊN ĐƯỜNG (cuộc thi "Học đường – Học từ đường"): lõi THUẦN TypeScript của bộ lắp ghép cảnh.
//  - Đường đi (Path): nối các đoạn thẳng + cung tròn → điểm, hướng theo độ dài cung s.
//  - Tốc độ theo thời gian (Speed): các mốc (t, v) nội suy tuyến tính → quãng đường s(t) tính chính xác (tích phân).
//  - Xe trong tình huống = đường đi + tốc độ + lúc xuất hiện → vị trí, hướng tại mọi thời điểm (tất định, phát lại
//    được, test được: chọn sai thì có va chạm / suýt va chạm, chọn đúng thì an toàn – hình 3D khớp bài học).
// Toạ độ như các màn khác: x hướng Đông, y hướng Bắc (m); hướng θ đo ngược chiều kim đồng hồ từ hướng Đông.

export interface Pt {
  x: number;
  y: number;
}
export interface Pose {
  x: number;
  y: number;
  /** Hướng (rad) */
  h: number;
}

// ---------------------------------------------------------------------------------------------------------------
// Đường đi
// ---------------------------------------------------------------------------------------------------------------

/** Đường gấp khúc mịn (mẫu dày) – cung tròn được chia nhỏ. */
export interface Path {
  pts: Pt[];
  /** Độ dài cung tới từng điểm */
  cum: number[];
  length: number;
}

export function pathOf(pts: Pt[]): Path {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum, length: cum[cum.length - 1] };
}

/** Bút vẽ đường: bắt đầu tại điểm + hướng, nối thẳng / rẽ cung tròn / tới điểm. */
export class PathBuilder {
  private pts: Pt[];
  private x: number;
  private y: number;
  private h: number;
  constructor(x: number, y: number, h: number) {
    this.x = x;
    this.y = y;
    this.h = h;
    this.pts = [{ x, y }];
  }
  /** Đi thẳng `len` mét theo hướng hiện tại. */
  straight(len: number): this {
    const n = Math.max(1, Math.ceil(len / 0.5));
    for (let i = 1; i <= n; i++) this.pts.push({ x: this.x + Math.cos(this.h) * (len * i) / n, y: this.y + Math.sin(this.h) * (len * i) / n });
    this.x += Math.cos(this.h) * len;
    this.y += Math.sin(this.h) * len;
    return this;
  }
  /** Rẽ cung tròn bán kính r, góc `deg` (dương = rẽ trái / ngược chiều kim đồng hồ). */
  arc(r: number, deg: number): this {
    const a = (deg * Math.PI) / 180;
    const side = a >= 0 ? 1 : -1;
    // tâm cung: bên trái (rẽ trái) hoặc bên phải (rẽ phải) của hướng đi
    const cx = this.x - Math.sin(this.h) * r * side;
    const cy = this.y + Math.cos(this.h) * r * side;
    const start = Math.atan2(this.y - cy, this.x - cx);
    const n = Math.max(2, Math.ceil((Math.abs(a) * r) / 0.4));
    for (let i = 1; i <= n; i++) {
      const t = start + (a * i) / n;
      this.pts.push({ x: cx + Math.cos(t) * r, y: cy + Math.sin(t) * r });
    }
    const end = start + a;
    this.x = cx + Math.cos(end) * r;
    this.y = cy + Math.sin(end) * r;
    this.h += a;
    return this;
  }
  /** Đi thẳng tới điểm (đổi hướng theo đoạn đó). */
  to(x: number, y: number): this {
    const len = Math.hypot(x - this.x, y - this.y);
    if (len < 1e-6) return this;
    this.h = Math.atan2(y - this.y, x - this.x);
    return this.straight(len);
  }
  build(): Path {
    return pathOf(this.pts);
  }
}

/** Điểm + hướng trên đường tại độ dài cung s (ngoài hai đầu: kéo dài thẳng). */
export function poseAt(p: Path, s: number): Pose {
  const { pts, cum } = p;
  if (pts.length < 2) return { x: pts[0].x, y: pts[0].y, h: 0 };
  let i: number;
  if (s <= 0) i = 0;
  else if (s >= p.length) i = pts.length - 2;
  else {
    let lo = 0;
    let hi = cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] <= s) lo = mid;
      else hi = mid;
    }
    i = lo;
  }
  const a = pts[i];
  const b = pts[i + 1];
  const seg = cum[i + 1] - cum[i] || 1e-9;
  const t = (s - cum[i]) / seg;
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, h: Math.atan2(b.y - a.y, b.x - a.x) };
}

// ---------------------------------------------------------------------------------------------------------------
// Tốc độ theo thời gian
// ---------------------------------------------------------------------------------------------------------------

/** Các mốc [t (giây), v (m/s)] tăng dần theo t; giữa hai mốc tốc độ đổi đều; trước mốc đầu / sau mốc cuối giữ nguyên. */
export type Speed = readonly (readonly [number, number])[];

/** Quãng đường đi được từ t = 0 tới t (tích phân tốc độ). */
export function distanceAt(sp: Speed, t: number): number {
  if (sp.length === 0 || t <= 0) return 0;
  let s = 0;
  let prevT = 0;
  let prevV = sp[0][1];
  for (const [kt, kv] of sp) {
    if (kt <= prevT) {
      prevV = kv;
      continue;
    }
    const end = Math.min(t, kt);
    // tốc độ đổi đều từ prevV (tại prevT) tới kv (tại kt)
    const vEnd = prevV + ((kv - prevV) * (end - prevT)) / (kt - prevT);
    s += ((prevV + vEnd) / 2) * (end - prevT);
    if (t <= kt) return s;
    prevT = kt;
    prevV = kv;
  }
  return s + prevV * (t - prevT);
}

export function speedAt(sp: Speed, t: number): number {
  if (sp.length === 0) return 0;
  if (t <= sp[0][0]) return sp[0][1];
  for (let i = 1; i < sp.length; i++) {
    const [t1, v1] = sp[i];
    if (t <= t1) {
      const [t0, v0] = sp[i - 1];
      return t1 > t0 ? v0 + ((v1 - v0) * (t - t0)) / (t1 - t0) : v1;
    }
  }
  return sp[sp.length - 1][1];
}

/** Ghép: dùng `base` tới thời điểm `at`, sau đó dùng các mốc của `after` (mốc đầu của after phải ≥ at). */
export function branch(base: Speed, at: number, after: Speed): Speed {
  const head = base.filter(([t]) => t < at);
  return [...head, [at, speedAt(base, at)], ...after.filter(([t]) => t > at)];
}

/** Mốc tốc độ: chạy đều v rồi phanh / tăng đều tới v2 trong `dur` giây kể từ t. */
export const ramp = (t: number, v: number, dur: number, v2: number): [number, number][] => [
  [t, v],
  [t + dur, v2],
];
