import { BIKE_SPEC } from "../assets/registry";

/**
 * Động học hiển thị xe đạp (thuần TS): bánh lăn không trượt (ω = v / r), đùi đĩa quay theo bánh qua tỉ số truyền,
 * nên nhịp chân (clip BikePedal = 1 vòng đùi đĩa) khớp quãng đường thật. Không phải mô phỏng vật lý xe.
 */
export interface BikeState {
  /** Góc lăn của bánh (rad). */
  wheel: number;
  /** Pha đùi đĩa 0…1 (0 = bàn đạp trái ở đỉnh). */
  crank: number;
}

export function createBikeState(): BikeState {
  return { wheel: 0, crank: 0 };
}

/** Tiến xe thêm quãng đường `dist` (m, theo tỉ lệ hiển thị `scale`); `pedaling` = có đạp (thả dốc thì đùi đĩa đứng). */
export function advanceBike(s: BikeState, dist: number, scale: number, pedaling: boolean): void {
  const r = BIKE_SPEC.wheelR * scale;
  const dw = dist / r;
  s.wheel = (s.wheel + dw) % (Math.PI * 2);
  if (pedaling) s.crank = (((s.crank + dw / (Math.PI * 2) / BIKE_SPEC.gearRatio) % 1) + 1) % 1;
}

/** Trục lái (đơn vị) trong hệ three của mô hình xe. */
export function steerAxis(): [number, number, number] {
  const [bx, by, bz] = BIKE_SPEC.headBottom;
  const [tx, ty, tz] = BIKE_SPEC.headTop;
  const v = [tx - bx, ty - by, tz - bz];
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
}
