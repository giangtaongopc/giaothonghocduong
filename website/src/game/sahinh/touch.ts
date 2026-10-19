// ĐIỆN THOẠI (người dùng chốt 19/10): NÚT BẤM trên màn hình như game đua xe – trái ◀ ▶ lái, phải GA / PHANH, nút xi
// nhan và còi phía trên (dùng HoldAdapter chung với bàn phím). Tuỳ chọn: lái bằng NGHIÊNG máy (hàm dưới đây).
import { TILT } from "./config";
import { PI, clamp, fatan2, fcos, fsin, wrapAngle } from "./fmath";

/**
 * Góc nghiêng "vặn tay lái" (rad, dương = nghiêng phải) từ DeviceOrientation (beta, gamma độ) và góc xoay màn hình
 * (screen.orientation.angle). Dùng phương "lên trời" chiếu lên mặt phẳng màn hình nên đúng cả khi máy cầm ngửa / dựng.
 * null khi máy nằm gần phẳng (không đo được nghiêng trong mặt phẳng màn hình).
 */
export function tiltAngle(betaDeg: number, gammaDeg: number, screenAngleDeg: number): number | null {
  const d = PI / 180;
  const b = betaDeg * d;
  const g = gammaDeg * d;
  // vector "lên trời" trong hệ trục máy (x phải, y lên, z ra khỏi màn hình) theo chuẩn DeviceOrientation
  const ux = -fcos(b) * fsin(g);
  const uy = fsin(b);
  // đổi sang hệ trục màn hình (màn hình xoay screenAngle độ ngược chiều kim đồng hồ so với hướng tự nhiên)
  const t = screenAngleDeg * d;
  const sx = ux * fcos(t) - uy * fsin(t);
  const sy = ux * fsin(t) + uy * fcos(t);
  if (sx * sx + sy * sy < 0.09) return null;
  return fatan2(-sx, sy);
}

/** Góc nghiêng → lệnh lái −1..1 so với vị trí thẳng đã hiệu chỉnh, có vùng chết. */
export function tiltToSteer(angle: number, zero: number, c: { deadDeg: number; fullDeg: number } = TILT.android): number {
  const deg = (wrapAngle(angle - zero) * 180) / PI;
  const a = Math.abs(deg);
  if (a <= c.deadDeg) return 0;
  return clamp(((a - c.deadDeg) / (c.fullDeg - c.deadDeg)) * (deg < 0 ? -1 : 1), -1, 1);
}

export const isIOSDevice = () =>
  typeof navigator !== "undefined" && (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

/** Cảm biến nghiêng đã làm mượt + vị trí thẳng. */
export class TiltReader {
  tilt: number | null = null;
  zero = 0;
  /** Thông số riêng Android / iOS (config.ts → TILT) */
  readonly params: { fullDeg: number; deadDeg: number; smoothing: number };
  inverted = false;

  constructor(ios = isIOSDevice()) {
    this.params = { ...(ios ? TILT.ios : TILT.android) };
  }

  set(angle: number | null): void {
    if (angle === null) return;
    this.tilt = this.tilt === null ? angle : this.tilt + this.params.smoothing * wrapAngle(angle - this.tilt);
  }

  calibrate(): boolean {
    if (this.tilt === null) return false;
    this.zero = this.tilt;
    return true;
  }

  steer(): number | null {
    if (this.tilt === null) return null;
    return tiltToSteer(this.tilt, this.zero, this.params) * (this.inverted ? -1 : 1);
  }
}
