// Toán TẤT ĐỊNH cho mô phỏng Sa hình A1 (đặc tả mục 4, 9): chỉ dùng + − × ÷ và Math.sqrt / Math.round / Math.abs
// (chuẩn IEEE 754 – cho cùng kết quả trên mọi trình duyệt và trên Deno). Math.sin / cos / atan2 / pow KHÔNG được
// chuẩn hoá tới từng bit giữa các engine (V8, JavaScriptCore…) nên không dùng trong vật lý: server chạy lại chuỗi
// lệnh phải ra đúng điểm số như máy học sinh.

export const PI = 3.141592653589793;
export const HALF_PI = 1.5707963267948966;
export const TWO_PI = 6.283185307179586;

function sinPoly(r: number): number {
  const r2 = r * r;
  return r * (1 - (r2 / 6) * (1 - (r2 / 20) * (1 - (r2 / 42) * (1 - (r2 / 72) * (1 - r2 / 110)))));
}

function cosPoly(r: number): number {
  const r2 = r * r;
  return 1 - (r2 / 2) * (1 - (r2 / 12) * (1 - (r2 / 30) * (1 - (r2 / 56) * (1 - (r2 / 90) * (1 - r2 / 132)))));
}

/** Đưa x về r ∈ [−π/4, π/4] và góc phần tư q ∈ {0,1,2,3}: x = q·π/2 + r (mod 2π). */
function reduce(x: number): [number, number] {
  const k = Math.round(x / HALF_PI);
  const r = x - k * HALF_PI;
  return [r, ((k % 4) + 4) % 4];
}

export function fsin(x: number): number {
  const [r, q] = reduce(x);
  if (q === 0) return sinPoly(r);
  if (q === 1) return cosPoly(r);
  if (q === 2) return -sinPoly(r);
  return -cosPoly(r);
}

export function fcos(x: number): number {
  const [r, q] = reduce(x);
  if (q === 0) return cosPoly(r);
  if (q === 1) return -sinPoly(r);
  if (q === 2) return -cosPoly(r);
  return sinPoly(r);
}

export function ftan(x: number): number {
  return fsin(x) / fcos(x);
}

const TAN_PI_12 = 0.2679491924311227;
const INV_SQRT3 = 0.5773502691896258;
const PI_6 = 0.5235987755982988;

/** atan với z ≥ 0. */
function atanPos(z: number): number {
  if (z > 1) return HALF_PI - atanPos(1 / z);
  if (z > TAN_PI_12) return PI_6 + atanPos((z - INV_SQRT3) / (1 + z * INV_SQRT3));
  const z2 = z * z;
  // chuỗi Taylor tới z^17 – sai số < 1e-11 khi |z| ≤ tan(π/12)
  let s = 0;
  let p = z;
  for (let n = 0; n < 9; n++) {
    s += (n % 2 === 0 ? p : -p) / (2 * n + 1);
    p *= z2;
  }
  return s;
}

export function fatan(z: number): number {
  return z < 0 ? -atanPos(-z) : atanPos(z);
}

export function fatan2(y: number, x: number): number {
  if (x > 0) return fatan(y / x);
  if (x < 0) return y >= 0 ? fatan(y / x) + PI : fatan(y / x) - PI;
  if (y > 0) return HALF_PI;
  if (y < 0) return -HALF_PI;
  return 0;
}

export const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);

/** Góc về (−π, π]. */
export function wrapAngle(a: number): number {
  let x = a;
  while (x > PI) x -= TWO_PI;
  while (x <= -PI) x += TWO_PI;
  return x;
}

/** Tiến dần cur về target, mỗi bước không quá maxDelta. */
export function approach(cur: number, target: number, maxDelta: number): number {
  if (cur < target) return cur + maxDelta >= target ? target : cur + maxDelta;
  return cur - maxDelta <= target ? target : cur - maxDelta;
}
