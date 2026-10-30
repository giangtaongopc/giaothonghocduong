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

// ---------------------------------------------------------------------------------------------------------------------
// ĐÈN MŨI TÊN có pha rẽ trái riêng (QCVN 41 Phụ lục A Dạng 2): mỗi trục lần lượt
//   đi thẳng + rẽ phải xanh (rẽ trái đỏ) 12 s → rẽ trái xanh (thẳng, phải đỏ) 8 s → vàng 3 s; trục kia đỏ cả ba hướng.
// ---------------------------------------------------------------------------------------------------------------------
export const ARROW_CYCLE = { straight: 12, left: 8, yellow: 3 } as const;
const AXIS_T = ARROW_CYCLE.straight + ARROW_CYCLE.left + ARROW_CYCLE.yellow;
export const ARROW_PERIOD = 2 * AXIS_T;

export interface ArrowState {
  arrows: Record<Axis, { trai: Light; thang: Light; phai: Light }>;
  /** Giây còn lại của pha hiện tại. */
  left: number;
  /** Trục đang được đi. */
  active: Axis;
}

export function arrowCycleAt(t: number): ArrowState {
  const x = ((t % ARROW_PERIOD) + ARROW_PERIOD) % ARROW_PERIOD;
  const active: Axis = x < AXIS_T ? "bn" : "dt";
  const a = x % AXIS_T;
  const red = { trai: "do", thang: "do", phai: "do" } as const;
  let on: { trai: Light; thang: Light; phai: Light };
  let left: number;
  if (a < ARROW_CYCLE.straight) {
    on = { trai: "do", thang: "xanh", phai: "xanh" };
    left = ARROW_CYCLE.straight - a;
  } else if (a < ARROW_CYCLE.straight + ARROW_CYCLE.left) {
    on = { trai: "xanh", thang: "do", phai: "do" };
    left = ARROW_CYCLE.straight + ARROW_CYCLE.left - a;
  } else {
    on = { trai: "vang", thang: "vang", phai: "vang" };
    left = AXIS_T - a;
  }
  return { arrows: { bn: active === "bn" ? on : { ...red }, dt: active === "dt" ? on : { ...red } }, left: Math.ceil(left), active };
}
