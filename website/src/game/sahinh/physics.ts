// MÔ HÌNH CHUYỂN ĐỘNG XE HAI BÁNH – TỰ VIẾT, TẤT ĐỊNH (đặc tả nâng cấp mục 2; engine v2). Không dùng physics engine.
//  - Lệnh lái (−1..1) → ĐỘ NGHIÊNG mục tiêu (độ nghiêng tối đa giảm khi chạy nhanh: chậm cua gắt được, nhanh thì nhẹ).
//  - Độ nghiêng đổi theo lò xo + giảm chấn (không lắc). Hướng xe đổi theo nghiêng × tốc độ × hệ số rẽ.
//  - Lệnh ga = tốc độ muốn đạt: xe tự tăng / giảm tốc tới đó (buông ga = 0 → chậm dần); phanh tác dụng ngay.
//  - Thăng bằng: "mức nguy cơ" tăng khi đi quá chậm, nghiêng nhiều / đổi nghiêng giật lúc chậm, quá bám đường, gồ ghề
//    mà đổi ga đột ngột; giảm dần khi chạy đều. Mức hỗ trợ (assist 0..1) nhân vào phần tăng nguy cơ.
// Vị trí (x, y) = điểm tiếp đất bánh sau; hướng θ: 0 = bắc, dương = quay phải; nghiêng dương = nghiêng phải.
// Chỉ dùng fsin / fcos / sqrt (fmath.ts), không số ngẫu nhiên → server chạy lại cho cùng kết quả.
import { type ControlCommand, GEAR_AUTO } from "./commands";
import { PHYSICS, type PhysicsParams } from "./config";
import { type Course, inFinish, inStart, onBumps, onPavement } from "./course";
import { clamp, fcos, fsin } from "./fmath";

export interface BikeState {
  x: number;
  y: number;
  heading: number;
  v: number;
  /** Độ nghiêng (rad) và vận tốc nghiêng (rad/s) */
  lean: number;
  leanRate: number;
  risk: number;
  fallen: boolean;
  onBumps: boolean;
  /** Đã chạy quá movingSpeed kể từ lần dừng trước */
  wasMoving: boolean;
  prevThrottle: number;
  /** Giây còn lại của lúc vừa xuất phát từ chỗ đứng yên (chân còn chạm đất – chưa tính chòng chành vì chậm) */
  launchLeft: number;
  /** Đã dừng hẳn giữa sân được bao lâu (giây); −1 = không đếm */
  stoppedFor: number;
}

export type BikeEvent = { kind: "footDown"; reason: "balance" | "stop" } | { kind: "fall" } | { kind: "bumps"; on: boolean };

export function newBike(course: Course): BikeState {
  return {
    x: course.start.x,
    y: course.start.y,
    heading: course.start.heading,
    v: 0,
    lean: 0,
    leanRate: 0,
    risk: 0,
    fallen: false,
    onBumps: false,
    wasMoving: false,
    prevThrottle: 0,
    launchLeft: 0,
    stoppedFor: -1,
  };
}

/** Độ nghiêng tối đa ở tốc độ v. */
export const maxLeanAt = (v: number, p: PhysicsParams = PHYSICS) => p.maxLean / (1 + (v * v) / (p.leanFadeSpeed * p.leanFadeSpeed));

/** Điểm tiếp đất bánh trước. */
export const frontWheel = (b: { x: number; y: number; heading: number }, p: PhysicsParams = PHYSICS) => ({
  x: b.x + p.wheelbase * fsin(b.heading),
  y: b.y + p.wheelbase * fcos(b.heading),
});

/** Bán kính vòng ứng với độ nghiêng (m); Infinity khi đi thẳng. */
export const turnRadius = (lean: number, p: PhysicsParams = PHYSICS) => (Math.abs(lean) < 1e-6 ? Infinity : 1 / (p.turnGain * Math.abs(lean)));

/** Phần CHUYỂN ĐỘNG thuần (không thăng bằng, không va mép sân) – dùng chung cho xe thật và đường dự đoán. */
export function integrateMotion(b: { x: number; y: number; heading: number; v: number; lean: number; leanRate: number }, cmd: ControlCommand, dt: number, p: PhysicsParams = PHYSICS) {
  // độ nghiêng: lò xo + giảm chấn tới mục tiêu
  const target = clamp(cmd.steer, -1, 1) * maxLeanAt(b.v, p);
  const k = p.leanStiffness;
  const c = 2 * p.leanDamping * Math.sqrt(k);
  b.leanRate += (k * (target - b.lean) - c * b.leanRate) * dt;
  b.lean += b.leanRate * dt;
  // tốc độ: theo độ mở ga + phanh
  // xe số: số N không truyền lực (xe chỉ trôi); GEAR_AUTO: không mô phỏng số
  const g = cmd.gear ?? GEAR_AUTO;
  const manual = g >= 1 && g <= 4;
  const want = g === 0 ? 0 : clamp(cmd.throttle, 0, 1) * (manual ? p.gearMax[g] : p.maxSpeed);
  let a =
    g === 0
      ? 0
      : clamp(
          (want - b.v) * p.cruiseGain * (manual ? p.gearGain[g] : 1),
          -p.engineBrake * (manual ? p.gearEngineBrake[g] : 1),
          p.accel * (manual ? p.gearAccel[g] : 1),
        );
  const braking = clamp(cmd.frontBrake, 0, 1) * p.frontBrake + clamp(cmd.rearBrake, 0, 1) * p.rearBrake;
  if (b.v > 0) a -= (want <= 0 ? p.rolling : 0) + braking;
  b.v = Math.max(0, b.v + a * dt);
  // hướng + vị trí
  b.heading += p.turnGain * b.lean * b.v * dt;
  return { nx: b.x + b.v * fsin(b.heading) * dt, ny: b.y + b.v * fcos(b.heading) * dt };
}

/**
 * Một bước mô phỏng; sửa trực tiếp `b`, trả về các sự kiện.
 * assist: 1 = không hỗ trợ (thi thật), 0.5 = hỗ trợ một phần (luyện tập), 0 = tự giữ thăng bằng hoàn toàn (làm quen).
 */
export function stepBike(b: BikeState, cmd: ControlCommand, dt: number, course: Course, p: PhysicsParams = PHYSICS, assist = 1): BikeEvent[] {
  const ev: BikeEvent[] = [];
  if (b.fallen) return ev;

  const wasStill = b.v <= p.stopSpeed;
  const prevLean = b.lean;
  const { nx, ny } = integrateMotion(b, cmd, dt, p);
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
    const s = Math.abs(b.lean) / p.maxLean;
    const jerk = Math.abs(b.lean - prevLean) / (p.maxLean * dt * 4);
    const latAccel = p.turnGain * Math.abs(b.lean) * b.v * b.v;
    const gripLimit = (bumpy ? p.gripBumps : p.grip) * p.gravity;
    let up = p.slowRisk * u * u + p.leanRisk * s * s * u + p.leanJerkRisk * jerk * u;
    if (latAccel > gripLimit) up += p.skidRisk * (latAccel / gripLimit - 1);
    if (bumpy) up += p.bumpRisk + p.bumpThrottleJerkRisk * Math.min(4, Math.abs(cmd.throttle - b.prevThrottle) / dt);
    const dr = up * clamp(assist, 0, 1) - p.recover * Math.min(1, b.v / p.stableSpeed);
    b.risk = Math.max(0, b.risk + dr * dt);
  } else {
    b.risk = Math.max(0, b.risk - p.recover * dt);
  }
  b.prevThrottle = cmd.throttle;

  if (b.risk >= p.fallAt) {
    b.fallen = true;
    b.v = 0;
    b.wasMoving = false;
    b.lean = 0;
    b.leanRate = 0;
    ev.push({ kind: "fall" });
    return ev;
  }
  if (b.risk >= p.footDownAt) {
    b.risk = p.afterFootRisk;
    b.v *= p.afterFootSpeed;
    ev.push({ kind: "footDown", reason: "balance" });
  }

  // Đang chạy mà dừng hẳn ngoài ô xuất phát / kết thúc quá footStopSec giây = phải chống chân xuống đất; lên ga đi tiếp
  // kịp thì không tính
  if (b.v > p.movingSpeed) b.wasMoving = true;
  else if (b.v < p.stopSpeed && b.wasMoving) {
    b.wasMoving = false;
    b.v = 0;
    b.risk = 0;
    if (!inStart(course, b.x, b.y) && !inFinish(course, b.x, b.y)) b.stoppedFor = 0;
  }
  if (b.stoppedFor >= 0) {
    if (b.v > p.stopSpeed) b.stoppedFor = -1;
    else {
      b.stoppedFor += dt;
      if (b.stoppedFor >= p.footStopSec) {
        b.stoppedFor = -1;
        ev.push({ kind: "footDown", reason: "stop" });
      }
    }
  }
  return ev;
}

/** ĐƯỜNG DỰ ĐOÁN (mục 3): với lệnh hiện tại, xe sẽ đi tới đâu trong `sec` giây tới. */
export function predictPath(b: BikeState, cmd: ControlCommand, sec: number, every: number, dt: number, p: PhysicsParams = PHYSICS): { x: number; y: number }[] {
  const s = { x: b.x, y: b.y, heading: b.heading, v: b.v, lean: b.lean, leanRate: b.leanRate };
  const out = [{ x: s.x, y: s.y }];
  const per = Math.max(1, Math.round(every / dt));
  const n = Math.round(sec / dt);
  for (let i = 1; i <= n; i++) {
    const { nx, ny } = integrateMotion(s, cmd, dt, p);
    s.x = nx;
    s.y = ny;
    if (i % per === 0) out.push({ x: s.x, y: s.y });
  }
  return out;
}

/** Dựng xe sau khi đổ: giữ chỗ, đứng yên. */
export function standUp(b: BikeState): void {
  b.fallen = false;
  b.v = 0;
  b.lean = 0;
  b.leanRate = 0;
  b.risk = 0;
  b.wasMoving = false;
  b.launchLeft = 0;
  b.stoppedFor = -1;
}
