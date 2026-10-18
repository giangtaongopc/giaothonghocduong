// ĐIỆN THOẠI / MÁY TÍNH BẢNG cầm ngang – "điện thoại là ghi đông" (đặc tả mục 2.1).
// Mép trái = tay nắm trái, mép phải = tay nắm phải. Ngón cái KHÔNG rời màn hình, chỉ trượt quanh chỗ đặt ban đầu:
//   Phải: kéo xuống = ga (sâu = ga lớn), đẩy lên = phanh trước, vuốt chéo lên-ra-ngoài (phải) = ngoái phải.
//   Trái: đẩy lên = phanh sau, trượt ngang = gạt xi nhan, trượt xuống = còi, vuốt chéo lên-ra-ngoài (trái) = ngoái trái.
// Lái = NGHIÊNG điện thoại như vặn tay lái (xoay trong mặt phẳng màn hình), hiệu chỉnh "vị trí thẳng" trước mỗi lượt.
import type { ControlCommand, Look, Signal } from "./commands";
import { CONTROL } from "./config";
import { PI, clamp, fatan2, fcos, fsin, wrapAngle } from "./fmath";

export type ThumbSide = "left" | "right";

export interface ThumbIntent {
  throttle: number;
  frontBrake: number;
  rearBrake: number;
  horn: boolean;
  /** Trượt ngang (chỉ ngón trái) */
  swipe: "left" | "right" | null;
  look: Look;
}

const NONE: ThumbIntent = { throttle: 0, frontBrake: 0, rearBrake: 0, horn: false, swipe: null, look: null };

/**
 * Phân loại vị trí ngón cái so với chỗ đặt ban đầu (dx sang phải, dy xuống dưới, đơn vị px; range = quãng hết cỡ).
 * Chéo lên ra phía ngoài (góc 30°–65° so với phương thẳng đứng) = ngoái đầu; gần thẳng đứng = ga / phanh / còi;
 * gần nằm ngang (chỉ ngón trái) = xi nhan.
 */
export function classifyThumb(side: ThumbSide, dx: number, dy: number, range: number, dead = CONTROL.thumbDead): ThumbIntent {
  const d0 = dead * range;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax < d0 && ay < d0) return NONE;
  const amount = (v: number) => clamp((v - d0) / (range - d0), 0, 1);
  const outward = side === "left" ? dx < 0 : dx > 0;

  if (dy < 0) {
    // lên trên: phanh, hoặc chéo ra ngoài = ngoái đầu
    if (outward && ax > 0.58 * ay && ax < 2.1 * ay) return { ...NONE, look: side };
    if (ax <= 0.58 * ay) return side === "right" ? { ...NONE, frontBrake: amount(ay) } : { ...NONE, rearBrake: amount(ay) };
  }
  if (side === "left" && ay < 0.58 * ax && ax >= 2 * d0) return { ...NONE, swipe: dx < 0 ? "left" : "right" };
  if (dy > 0 && ax <= dy) return side === "right" ? { ...NONE, throttle: amount(ay) } : { ...NONE, horn: ay >= 1.5 * d0 };
  return NONE;
}

/** Gạt xi nhan bằng trượt ngang: gạt về phía đang bật ngược lại = tắt (như đẩy công tắc về giữa). */
export function nextSignal(cur: Signal, swipe: "left" | "right"): Signal {
  if (cur === "off") return swipe;
  return cur === swipe ? cur : "off";
}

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
export function tiltToSteer(angle: number, zero: number, c: { tiltDeadDeg: number; tiltFullDeg: number } = CONTROL): number {
  const deg = (wrapAngle(angle - zero) * 180) / PI;
  const a = Math.abs(deg);
  if (a <= c.tiltDeadDeg) return 0;
  return clamp(((a - c.tiltDeadDeg) / (c.tiltFullDeg - c.tiltDeadDeg)) * (deg < 0 ? -1 : 1), -1, 1);
}

interface Thumb {
  id: number;
  ax: number;
  ay: number;
  x: number;
  y: number;
  /** Đã kích hoạt một thao tác một lần (xi nhan / ngoái) – phải đưa ngón về gần chỗ cũ mới kích hoạt lại */
  armed: boolean;
}

/** Trạng thái cảm ứng + nghiêng → lệnh điều khiển. */
export class TouchAdapter {
  readonly thumbs: Record<ThumbSide, Thumb | null> = { left: null, right: null };
  /** px – quãng trượt hết cỡ, đặt theo kích thước màn hình */
  range = 70;
  width = 800;
  tilt: number | null = null;
  zero = 0;
  /** Luyện tập (mục 2.5): chỉnh độ nhạy (độ nghiêng để lái hết cỡ) và đảo chiều. Xếp hạng / giải đấu: giữ chuẩn. */
  tiltFullDeg: number = CONTROL.tiltFullDeg;
  inverted = false;
  private signal: Signal = "off";
  private lookUntil: { side: "left" | "right"; at: number } | null = null;
  private clock = 0;

  resize(width: number, height: number, c = CONTROL): void {
    this.width = width;
    this.range = Math.max(40, c.thumbRange * Math.min(width, height));
  }

  /** Ngón chạm vào: thuộc tay nắm trái / phải theo mép màn hình. Trả về bên đã nhận (null = ngoài vùng tay nắm). */
  pointerDown(id: number, x: number, y: number, c = CONTROL): ThumbSide | null {
    const side: ThumbSide | null = x < this.width * c.gripZone ? "left" : x > this.width * (1 - c.gripZone) ? "right" : null;
    if (!side || this.thumbs[side]) return null;
    this.thumbs[side] = { id, ax: x, ay: y, x, y, armed: true };
    return side;
  }

  pointerMove(id: number, x: number, y: number): void {
    for (const s of ["left", "right"] as const) {
      const t = this.thumbs[s];
      if (t && t.id === id) {
        t.x = x;
        t.y = y;
      }
    }
  }

  pointerUp(id: number): void {
    for (const s of ["left", "right"] as const) if (this.thumbs[s]?.id === id) this.thumbs[s] = null;
  }

  releaseAll(): void {
    this.thumbs.left = null;
    this.thumbs.right = null;
  }

  /** Cảm biến nghiêng mới: làm mượt. */
  setTilt(angle: number | null, c = CONTROL): void {
    if (angle === null) return;
    this.tilt = this.tilt === null ? angle : this.tilt + c.tiltSmoothing * wrapAngle(angle - this.tilt);
  }

  /** "Đây là vị trí thẳng" */
  calibrate(): boolean {
    if (this.tilt === null) return false;
    this.zero = this.tilt;
    return true;
  }

  intent(side: ThumbSide): ThumbIntent {
    const t = this.thumbs[side];
    return t ? classifyThumb(side, t.x - t.ax, t.y - t.ay, this.range) : NONE;
  }

  sample(dt: number): ControlCommand {
    this.clock += dt;
    const L = this.intent("left");
    const R = this.intent("right");
    let look: Look = null;
    for (const [side, it] of [
      ["left", L],
      ["right", R],
    ] as const) {
      const t = this.thumbs[side];
      if (!t) continue;
      const near = Math.abs(t.x - t.ax) < CONTROL.thumbDead * this.range && Math.abs(t.y - t.ay) < CONTROL.thumbDead * this.range;
      if (near) t.armed = true;
      if (t.armed && (it.swipe || it.look)) {
        t.armed = false;
        if (it.swipe) this.signal = nextSignal(this.signal, it.swipe);
        if (it.look) this.lookUntil = { side: it.look, at: this.clock + 0.25 };
      }
    }
    if (this.lookUntil && this.clock < this.lookUntil.at) look = this.lookUntil.side;
    return {
      steer: this.tilt === null ? 0 : tiltToSteer(this.tilt, this.zero, { tiltDeadDeg: CONTROL.tiltDeadDeg, tiltFullDeg: this.tiltFullDeg }) * (this.inverted ? -1 : 1),
      throttle: R.throttle,
      frontBrake: R.frontBrake,
      rearBrake: L.rearBrake,
      signal: this.signal,
      horn: L.horn,
      look,
      leftGrip: this.thumbs.left !== null,
      rightGrip: this.thumbs.right !== null,
    };
  }
}
