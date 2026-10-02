// Intelligent Driver Model (Treiber, Hennecke & Helbing 2000) – hàm thuần.
//   a  = a_max · [1 − (v/v0)^4 − (s*/gap)^2]
//   s* = s0 + max(0, v·T + v·Δv / (2·√(a_max·b)))      (Δv = v − v_xe_trước)
// max(0, …) giữ s* ≥ s0 khi xe trước chạy nhanh hơn (Δv âm) – cách làm chuẩn của Treiber.

import type { IdmParams } from "./specs";

export const IDM_DELTA = 4;

/** Khoảng cách mong muốn s* (m). */
export function desiredGap(v: number, dv: number, p: IdmParams): number {
  return p.s0 + Math.max(0, v * p.T + (v * dv) / (2 * Math.sqrt(p.aMax * p.b)));
}

/**
 * Gia tốc IDM (m/s²).
 * @param v   tốc độ hiện tại
 * @param v0  tốc độ mong muốn của RIÊNG xe này (đã tính giới hạn của làn)
 * @param gap khoảng cách từ cản trước tới đuôi xe phía trước (m); Infinity = đường trống
 * @param dv  v − v_xe_trước
 */
export function idmAccel(v: number, v0: number, gap: number, dv: number, p: IdmParams): number {
  const free = 1 - Math.pow(v / Math.max(v0, 0.1), IDM_DELTA);
  if (!Number.isFinite(gap)) return p.aMax * free;
  const ratio = desiredGap(v, dv, p) / Math.max(gap, 0.01);
  return p.aMax * (free - ratio * ratio);
}

export interface Motion {
  /** Quãng đường đi được trong bước (m, ≥ 0). */
  ds: number;
  /** Tốc độ cuối bước (m/s, ≥ 0). */
  v: number;
}

/**
 * Cập nhật "ballistic" cho bước thời gian cố định dt (Treiber & Kanagaraj 2015):
 * s += v·dt + a·dt²/2, v += a·dt; nếu xe dừng hẳn giữa bước thì dừng đúng chỗ, không chạy lùi.
 */
export function integrateMotion(v: number, a: number, dt: number, out: Motion = { ds: 0, v: 0 }): Motion {
  const vNew = v + a * dt;
  if (vNew < 0) {
    out.ds = a < 0 ? (-0.5 * v * v) / a : 0;
    out.v = 0;
  } else {
    out.ds = v * dt + 0.5 * a * dt * dt;
    out.v = vNew;
  }
  return out;
}

/**
 * Tốc độ lớn nhất (≤ v0) để IDM không phải phanh gắt hơn bComfort khi có xe phía trước cách gap mét
 * chạy với tốc độ vLeader. Dùng khi sinh xe ở đầu làn.
 */
export function safeEntrySpeed(gap: number, vLeader: number, v0: number, p: IdmParams, bComfort: number): number {
  const ok = (v: number) => idmAccel(v, v0, gap, v - vLeader, p) >= -bComfort;
  if (!Number.isFinite(gap) || ok(v0)) return v0;
  if (!ok(0)) return 0;
  let lo = 0;
  let hi = v0;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) lo = mid;
    else hi = mid;
  }
  return lo;
}
