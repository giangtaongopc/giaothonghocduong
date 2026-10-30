// CHU KỲ ĐÈN của ngã tư tự dựng: hai trục (Bắc – Nam, Đông – Tây) ngược pha, mỗi trục xanh → vàng → đỏ, có đồng hồ đếm
// lùi (QCVN 41 Phụ lục A Dạng 8). Thời gian: xanh 15 s (A.2 – "đèn xanh tối thiểu 15 giây cho một hướng"), vàng 3 s
// (thông số minh hoạ). Trục đang đỏ chờ đúng bằng thời gian xanh + vàng của trục kia → không bao giờ hai trục cùng được đi.
import type { Light } from "../../supabase/functions/_shared/algo/yield/scene.ts";

export const CYCLE = { green: 15, yellow: 3 } as const;
export const PERIOD = 2 * (CYCLE.green + CYCLE.yellow);

export type Axis = "bn" | "dt";

export interface CycleState {
  light: Record<Axis, Light>;
  /** Số giây còn lại của màu đang sáng (đồng hồ đếm lùi). */
  left: Record<Axis, number>;
}

/** Trạng thái đèn tại giây t của chu kỳ (trục `first` xanh trước). */
export function cycleAt(t: number, first: Axis = "bn"): CycleState {
  const x = ((t % PERIOD) + PERIOD) % PERIOD;
  const half = CYCLE.green + CYCLE.yellow;
  const a = x < half ? x : -1; // trục đầu đang xanh / vàng
  const second: Axis = first === "bn" ? "dt" : "bn";
  const light = {} as Record<Axis, Light>;
  const left = {} as Record<Axis, number>;
  if (a >= 0) {
    light[first] = a < CYCLE.green ? "xanh" : "vang";
    left[first] = Math.ceil(a < CYCLE.green ? CYCLE.green - a : half - a);
    light[second] = "do";
    left[second] = Math.ceil(half - a);
  } else {
    const b = x - half;
    light[second] = b < CYCLE.green ? "xanh" : "vang";
    left[second] = Math.ceil(b < CYCLE.green ? CYCLE.green - b : half - b);
    light[first] = "do";
    left[first] = Math.ceil(half - b);
  }
  return { light, left };
}

/** Trục của một nhánh theo góc (Bắc / Nam: 90°, 270°). */
export const axisOfAngle = (deg: number): Axis => (Math.round(((deg % 180) + 180) % 180) === 90 ? "bn" : "dt");
