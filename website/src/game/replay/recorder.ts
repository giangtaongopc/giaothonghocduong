// Ghi / phát lại trạng thái mô phỏng (GĐ5, đặc tả 9.3). Thuần TypeScript – không phụ thuộc React/three/DOM,
// tách riêng để sau này dùng cho màn hình theo dõi trực tiếp.
//
//  - Ghi 10 lần/giây vào bộ đệm vòng (ring buffer) chứa khoảng 20 giây gần nhất.
//  - Mỗi khung có "mức nguy hiểm" (lớp chấm điểm tính). Khi gặp mức cao nhất từ đầu lượt, đợi thêm `post` giây
//    rồi chép đoạn [đỉnh − pre, đỉnh + post] ra khỏi bộ đệm → dù đỉnh nằm ở đầu lượt chơi dài, đoạn phát lại vẫn
//    còn nguyên. Hai đỉnh bằng nhau: giữ đỉnh SỚM hơn (thường là lúc bắt đầu đi vào chỗ nguy hiểm).
//  - Phát lại bằng nội suy tuyến tính giữa hai khung (góc nội suy theo đường ngắn nhất).

import type { VehicleType } from "../traffic/types";

export interface ReplayVehicle {
  id: number;
  type: VehicleType;
  /** Tâm cản trước, hướng thân; chốt kéo và hướng rơ-moóc (container) – như VehiclePose của mô phỏng. */
  x: number;
  y: number;
  h: number;
  kx: number;
  ky: number;
  th: number;
  signal: "none" | "left" | "right";
  /** Xe người chơi / xe của tình huống kịch bản. */
  player: boolean;
  actor: boolean;
}

export interface ReplayFrame {
  /** Thời điểm kể từ đầu lượt (s). */
  t: number;
  /** Thời gian mô phỏng (s) – để tính màu đèn tín hiệu lúc phát lại. */
  simTime: number;
  danger: number;
  /** Lý do của mức nguy hiểm (mã ngắn, lớp hiển thị tự diễn giải). */
  reason: string;
  vehicles: ReplayVehicle[];
}

export interface ReplayClip {
  frames: ReplayFrame[];
  /** Vị trí khung đỉnh trong frames. */
  peak: number;
  peakT: number;
  danger: number;
  reason: string;
}

/** Bộ đệm vòng kích thước cố định: thêm phần tử mới thì phần tử cũ nhất bị đè. */
export class RingBuffer<T> {
  private readonly items: (T | undefined)[];
  private start = 0;
  private count = 0;

  constructor(readonly capacity: number) {
    if (!(capacity > 0)) throw new Error("RingBuffer: capacity phải > 0");
    this.items = new Array(capacity);
  }

  get length(): number {
    return this.count;
  }

  push(x: T): void {
    if (this.count < this.capacity) {
      this.items[(this.start + this.count) % this.capacity] = x;
      this.count++;
    } else {
      this.items[this.start] = x;
      this.start = (this.start + 1) % this.capacity;
    }
  }

  /** Phần tử thứ i, 0 = cũ nhất. */
  at(i: number): T {
    if (i < 0 || i >= this.count) throw new RangeError(`RingBuffer: ngoài phạm vi ${i}`);
    return this.items[(this.start + i) % this.capacity] as T;
  }

  toArray(): T[] {
    const out: T[] = [];
    for (let i = 0; i < this.count; i++) out.push(this.at(i));
    return out;
  }

  clear(): void {
    this.start = 0;
    this.count = 0;
    this.items.fill(undefined);
  }
}

export interface RecorderOptions {
  /** Số khung mỗi giây. */
  hz: number;
  /** Độ dài bộ đệm (s). */
  seconds: number;
  /** Đoạn phát lại: trước / sau đỉnh nguy hiểm (s). pre + post phải ≤ seconds. */
  pre: number;
  post: number;
}

export const DEFAULT_RECORDER: RecorderOptions = { hz: 10, seconds: 20, pre: 6, post: 4 };

export class ReplayRecorder {
  readonly opts: RecorderOptions;
  readonly buffer: RingBuffer<ReplayFrame>;
  /** Đoạn phát lại khoảnh khắc nguy hiểm nhất đã chốt (null nếu chưa có). */
  clip: ReplayClip | null = null;
  private best = 0;
  private pending: ReplayFrame | null = null;

  constructor(opts: Partial<RecorderOptions> = {}) {
    this.opts = { ...DEFAULT_RECORDER, ...opts };
    if (this.opts.pre + this.opts.post > this.opts.seconds) throw new Error("ReplayRecorder: pre + post vượt độ dài bộ đệm");
    this.buffer = new RingBuffer(Math.ceil(this.opts.seconds * this.opts.hz) + 1);
  }

  /** Mức nguy hiểm cao nhất đã gặp. */
  get bestDanger(): number {
    return this.best;
  }

  record(f: ReplayFrame): void {
    this.buffer.push(f);
    if (f.danger > this.best) {
      this.best = f.danger;
      this.pending = f;
    }
    if (this.pending && f.t >= this.pending.t + this.opts.post - 1e-9) this.capture();
  }

  /** Kết thúc lượt: chốt đỉnh đang chờ (đoạn sau đỉnh có thể ngắn hơn `post`). */
  finish(): ReplayClip | null {
    if (this.pending) this.capture();
    return this.clip;
  }

  reset(): void {
    this.buffer.clear();
    this.clip = null;
    this.best = 0;
    this.pending = null;
  }

  private capture(): void {
    const peak = this.pending as ReplayFrame;
    this.pending = null;
    const frames: ReplayFrame[] = [];
    let k = -1;
    for (const f of this.buffer.toArray()) {
      if (f.t < peak.t - this.opts.pre - 1e-9 || f.t > peak.t + this.opts.post + 1e-9) continue;
      if (f === peak) k = frames.length;
      frames.push(f);
    }
    if (k < 0) return;
    this.clip = { frames, peak: k, peakT: peak.t, danger: peak.danger, reason: peak.reason };
  }
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

function lerpAngle(a: number, b: number, k: number): number {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return a + d * k;
}

/** Vị trí khung ngay trước thời điểm t (nhị phân) và tỉ lệ nội suy tới khung kế tiếp. */
export function locate(frames: readonly ReplayFrame[], t: number): { i: number; k: number } {
  if (frames.length === 0) return { i: -1, k: 0 };
  if (t <= frames[0].t) return { i: 0, k: 0 };
  const last = frames.length - 1;
  if (t >= frames[last].t) return { i: last, k: 0 };
  let lo = 0;
  let hi = last;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (frames[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const span = frames[hi].t - frames[lo].t;
  return { i: lo, k: span > 0 ? (t - frames[lo].t) / span : 0 };
}

/**
 * Trạng thái nội suy ở thời điểm t. Xe chỉ có ở một trong hai khung (vừa sinh / vừa huỷ) thì lấy nguyên vị trí
 * của khung có nó.
 */
export function sampleAt(frames: readonly ReplayFrame[], t: number): { vehicles: ReplayVehicle[]; simTime: number } {
  const { i, k } = locate(frames, t);
  if (i < 0) return { vehicles: [], simTime: 0 };
  const a = frames[i];
  const b = frames[Math.min(i + 1, frames.length - 1)];
  if (k <= 0 || a === b) return { vehicles: a.vehicles, simTime: a.simTime };
  const byId = new Map<number, ReplayVehicle>();
  for (const v of b.vehicles) byId.set(v.id, v);
  const out: ReplayVehicle[] = [];
  for (const va of a.vehicles) {
    const vb = byId.get(va.id);
    if (!vb) {
      if (k < 0.5) out.push(va);
      continue;
    }
    byId.delete(va.id);
    out.push({
      ...va,
      x: lerp(va.x, vb.x, k),
      y: lerp(va.y, vb.y, k),
      h: lerpAngle(va.h, vb.h, k),
      kx: lerp(va.kx, vb.kx, k),
      ky: lerp(va.ky, vb.ky, k),
      th: lerpAngle(va.th, vb.th, k),
      signal: k < 0.5 ? va.signal : vb.signal,
    });
  }
  if (k >= 0.5) for (const vb of byId.values()) out.push(vb);
  return { vehicles: out, simTime: lerp(a.simTime, b.simTime, k) };
}
