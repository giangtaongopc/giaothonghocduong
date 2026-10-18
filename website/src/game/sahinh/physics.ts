// VẬT LÝ XE HAI BÁNH ĐỘNG HỌC (đặc tả mục 4) – không dùng physics engine.
// Mô hình xe đạp động học quy về bánh sau: vị trí (x, y) = điểm tiếp đất bánh sau, hướng θ (0 = lên trên / bắc,
// dương = quay phải), tốc độ v ≥ 0, góc lái δ (dương = lái phải).
// Thăng bằng: một "mức nguy cơ" 0..1 tăng khi đi quá chậm, đánh lái gắt lúc chậm, quá bám đường, đường gồ ghề mà
// ga giật; giảm dần khi chạy đều. Chạm mức nhẹ → chống chân; mức nặng → đổ xe.
// Tất định: chỉ dùng fsin / fcos / sqrt (xem fmath.ts), không có số ngẫu nhiên.
import type { ControlCommand } from "./commands";
import { PHYSICS } from "./config";
import { type Course, inFinish, inStart, onBumps, onPavement } from "./course";
import { approach, clamp, fcos, fsin, ftan } from "./fmath";

export interface BikeState {
  x: number;
  y: number;
  heading: number;
  v: number;
  steer: number;
  risk: number;
  fallen: boolean;
  onBumps: boolean;
  /** Đã chạy quá movingSpeed kể từ lần dừng trước */
  wasMoving: boolean;
  prevThrottle: number;
  /** Giây còn lại của lúc vừa xuất phát từ chỗ đứng yên (chân còn chạm đất – chưa tính chòng chành vì chậm) */
  launchLeft: number;
}

export type BikeEvent = { kind: "footDown"; reason: "balance" | "stop" } | { kind: "fall" } | { kind: "bumps"; on: boolean };

export function newBike(course: Course): BikeState {
  return {
    x: course.start.x,
    y: course.start.y,
    heading: course.start.heading,
    v: 0,
    steer: 0,
    risk: 0,
    fallen: false,
    onBumps: false,
    wasMoving: false,
    prevThrottle: 0,
    launchLeft: 0,
  };
}

/** Góc lái tối đa ở tốc độ v. */
export const maxSteerAt = (v: number, p = PHYSICS) => p.maxSteer / (1 + (v * v) / (p.steerFadeSpeed * p.steerFadeSpeed));

/** Điểm tiếp đất bánh trước. */
export const frontWheel = (b: BikeState, p = PHYSICS) => ({ x: b.x + p.wheelbase * fsin(b.heading), y: b.y + p.wheelbase * fcos(b.heading) });

/** Một bước mô phỏng; sửa trực tiếp `b`, trả về các sự kiện. */
export function stepBike(b: BikeState, cmd: ControlCommand, dt: number, course: Course, p = PHYSICS): BikeEvent[] {
  const ev: BikeEvent[] = [];
  if (b.fallen) return ev;

  // ---- Tay lái ----
  const prevSteer = b.steer;
  const target = clamp(cmd.steer, -1, 1) * maxSteerAt(b.v, p);
  b.steer = approach(b.steer, target, p.steerRate * dt);

  // ---- Ga / phanh (xe tay ga: không có số, không chết máy) ----
  const wasStill = b.v <= p.stopSpeed;
  let a = clamp(cmd.throttle, 0, 1) * p.accel * (1 - b.v / p.maxSpeed) - p.drag * b.v;
  const braking = clamp(cmd.frontBrake, 0, 1) * p.frontBrake + clamp(cmd.rearBrake, 0, 1) * p.rearBrake;
  if (b.v > 0) a -= p.rolling + braking;
  b.v = Math.max(0, b.v + a * dt);

  // ---- Chuyển động ----
  b.heading += ((b.v * ftan(b.steer)) / p.wheelbase) * dt;
  const nx = b.x + b.v * fsin(b.heading) * dt;
  const ny = b.y + b.v * fcos(b.heading) * dt;
  if (onPavement(course, nx, ny)) {
    b.x = nx;
    b.y = ny;
  } else {
    b.v = 0; // mép sân: xe dừng lại
  }

  // ---- Đường gồ ghề ----
  const bumpy = onBumps(course, b.x, b.y);
  if (bumpy !== b.onBumps) {
    b.onBumps = bumpy;
    ev.push({ kind: "bumps", on: bumpy });
  }

  // ---- Thăng bằng ----
  const moving = b.v > p.stopSpeed;
  if (moving && wasStill && !b.wasMoving) b.launchLeft = p.launchSec;
  b.launchLeft = Math.max(0, b.launchLeft - dt);
  if (moving) {
    // 0 khi đủ nhanh, 1 khi gần đứng yên; lúc vừa xuất phát chưa tính
    const u = b.launchLeft > 0 ? 0 : Math.max(0, (p.stableSpeed - b.v) / p.stableSpeed);
    const s = Math.abs(b.steer) / p.maxSteer;
    const steerJerk = Math.abs(b.steer - prevSteer) / (p.steerRate * dt);
    const latAccel = (b.v * b.v * Math.abs(ftan(b.steer))) / p.wheelbase;
    const gripLimit = (bumpy ? p.gripBumps : p.grip) * p.gravity;
    let dr = p.slowRisk * u * u + p.steerRisk * s * s * u + p.steerJerkRisk * steerJerk * u;
    if (latAccel > gripLimit) dr += p.skidRisk * (latAccel / gripLimit - 1);
    if (bumpy) dr += p.bumpRisk + p.bumpThrottleJerkRisk * Math.min(4, Math.abs(cmd.throttle - b.prevThrottle) / dt);
    dr -= p.recover * Math.min(1, b.v / p.stableSpeed);
    b.risk = Math.max(0, b.risk + dr * dt);
  } else {
    b.risk = Math.max(0, b.risk - p.recover * dt);
  }
  b.prevThrottle = cmd.throttle;

  if (b.risk >= p.fallAt) {
    b.fallen = true;
    b.v = 0;
    b.wasMoving = false;
    ev.push({ kind: "fall" });
    return ev;
  }
  if (b.risk >= p.footDownAt) {
    b.risk = p.afterFootRisk;
    b.v *= p.afterFootSpeed;
    ev.push({ kind: "footDown", reason: "balance" });
  }

  // Đang chạy mà dừng hẳn ngoài ô xuất phát / kết thúc = phải chống chân xuống đất
  if (b.v > p.movingSpeed) b.wasMoving = true;
  else if (b.v < p.stopSpeed && b.wasMoving) {
    b.wasMoving = false;
    b.v = 0;
    b.risk = 0;
    if (!inStart(course, b.x, b.y) && !inFinish(course, b.x, b.y)) ev.push({ kind: "footDown", reason: "stop" });
  }
  return ev;
}

/** Dựng xe sau khi đổ: giữ chỗ, đứng yên. */
export function standUp(b: BikeState): void {
  b.fallen = false;
  b.v = 0;
  b.steer = 0;
  b.risk = 0;
  b.wasMoving = false;
  b.launchLeft = 0;
}
