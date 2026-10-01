// Mô hình xe container (đầu kéo + rơ-moóc) và mô phỏng chuyển động.
// Mô hình động học đơn giản hoá: chốt kéo (kingpin) đặt trùng trục sau đầu kéo.
// Khi đầu kéo rẽ, rơ-moóc đi theo với góc lệch → bánh sau/thùng xe cắt vào phía trong
// cua (hiện tượng chênh lệch bánh xe). Đây chính là điều học sinh cần thấy.

import { forward, toLocal, toWorld, pointInRect, type Pose, type Rect, type Vec2, type Local } from "./geometry";

/** Kích thước (mét). Toạ độ v đo từ cản trước khi xe thẳng hàng (v âm = phía sau). */
export const TRUCK = {
  width: 2.5,
  halfWidth: 1.25,
  length: 16,
  tractor: { frontAxle: -1.4, rearAxle: -5.0, cabBack: -2.4, rear: -6.0 },
  trailer: { front: -3.8, rear: -16.0, axle: -14.4 },
} as const;

/** Chiều dài cơ sở đầu kéo (trục trước → trục sau). */
export const L1 = TRUCK.tractor.frontAxle - TRUCK.tractor.rearAxle; // 3.6
/** Khoảng cách chốt kéo → cụm trục rơ-moóc. */
export const L2 = TRUCK.tractor.rearAxle - TRUCK.trailer.axle; // 9.4

/** Khung thân đầu kéo: gốc tại cản trước. */
export const TRACTOR_RECT: Rect = { uMin: -1.25, uMax: 1.25, vMin: TRUCK.tractor.rear, vMax: 0 };
/** Khung thân rơ-moóc: gốc tại chốt kéo. */
export const TRAILER_RECT: Rect = {
  uMin: -1.25,
  uMax: 1.25,
  vMin: TRUCK.trailer.rear - TRUCK.tractor.rearAxle, // -11.0
  vMax: TRUCK.trailer.front - TRUCK.tractor.rearAxle, // 1.2
};

/** Trạng thái: vị trí trục sau đầu kéo (= chốt kéo), hướng đầu kéo t1, hướng rơ-moóc t2. */
export interface TruckState {
  x: number;
  y: number;
  t1: number;
  t2: number;
}

export function truckFromFront(front: Pose): TruckState {
  const f = forward(front.theta);
  const back = -TRUCK.tractor.rearAxle;
  return { x: front.x - f.x * back, y: front.y - f.y * back, t1: front.theta, t2: front.theta };
}

/** Khung toạ độ đầu kéo (gốc cản trước). */
export function tractorFrame(s: TruckState): Pose {
  const f = forward(s.t1);
  const d = -TRUCK.tractor.rearAxle;
  return { x: s.x + f.x * d, y: s.y + f.y * d, theta: s.t1 };
}

/** Khung toạ độ rơ-moóc (gốc chốt kéo). */
export function trailerFrame(s: TruckState): Pose {
  return { x: s.x, y: s.y, theta: s.t2 };
}

// ---------------------------------------------------------------------------
// Đường đi của trục sau đầu kéo
// ---------------------------------------------------------------------------

export type Segment =
  | { kind: "straight"; length: number } // length < 0: lùi xe
  | { kind: "arc"; radius: number; angle: number; dir: "left" | "right" };

export function straight(length: number): Segment {
  return { kind: "straight", length };
}

export function arc(dir: "left" | "right", radius: number, angleDeg: number): Segment {
  return { kind: "arc", dir, radius, angle: (angleDeg * Math.PI) / 180 };
}

/** Chuyển làn: hai cung tròn ngược chiều, lệch ngang `lateral` mét. */
export function laneChange(dir: "left" | "right", lateral: number, radius: number): Segment[] {
  const angle = Math.acos(1 - lateral / (2 * radius));
  const other = dir === "left" ? "right" : "left";
  return [
    { kind: "arc", dir, radius, angle },
    { kind: "arc", dir: other, radius, angle },
  ];
}

export interface Simulation {
  /** Khoảng cách giữa hai mẫu liên tiếp (m). */
  ds: number;
  /** Mẫu trạng thái, mẫu i ứng với quãng đường i*ds. */
  states: TruckState[];
  /** Tổng quãng đường (m, luôn dương). */
  total: number;
}

export function simulate(start: TruckState, segments: readonly Segment[], ds = 0.1): Simulation {
  const states: TruckState[] = [{ ...start }];
  let s = { ...start };
  for (const seg of segments) {
    const length = seg.kind === "straight" ? Math.abs(seg.length) : seg.radius * seg.angle;
    const dirSign = seg.kind === "straight" && seg.length < 0 ? -1 : 1;
    const steps = Math.max(1, Math.round(length / ds));
    const step = (length / steps) * dirSign;
    const dTheta = seg.kind === "arc" ? ((seg.dir === "left" ? 1 : -1) * Math.abs(step)) / seg.radius : 0;
    for (let i = 0; i < steps; i++) {
      const mid = s.t1 + dTheta / 2;
      const f = forward(mid);
      const nx = s.x + f.x * step;
      const ny = s.y + f.y * step;
      const nt1 = s.t1 + dTheta;
      // Động học rơ-moóc (chốt kéo trên trục sau): dθ2/ds = sin(θ1 − θ2) / L2
      const nt2 = s.t2 + (step / L2) * Math.sin(mid - s.t2);
      s = { x: nx, y: ny, t1: nt1, t2: nt2 };
      states.push(s);
    }
  }
  return { ds, states, total: (states.length - 1) * ds };
}

/** Trạng thái tại quãng đường d (nội suy tuyến tính giữa hai mẫu). */
export function stateAt(sim: Simulation, d: number): TruckState {
  const f = Math.min(Math.max(d / sim.ds, 0), sim.states.length - 1);
  const i = Math.floor(f);
  const j = Math.min(i + 1, sim.states.length - 1);
  const t = f - i;
  const a = sim.states[i];
  const b = sim.states[j];
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    t1: a.t1 + (b.t1 - a.t1) * t,
    t2: a.t2 + (b.t2 - a.t2) * t,
  };
}

/** Điểm thân xe có chạm điểm p không (cộng thêm biên an toàn margin). */
export function truckTouches(state: TruckState, p: Vec2, margin: number): boolean {
  return (
    pointInRect(toLocal(p, tractorFrame(state)), TRACTOR_RECT, margin) ||
    pointInRect(toLocal(p, trailerFrame(state)), TRAILER_RECT, margin)
  );
}

/** Chỉ số mẫu đầu tiên mà thân xe chạm một trong các điểm, hoặc -1. */
export function firstContact(sim: Simulation, points: readonly Vec2[], margin: number): number {
  for (let i = 0; i < sim.states.length; i++) {
    const st = sim.states[i];
    for (const p of points) {
      // Lọc nhanh: điểm ở quá xa chốt kéo thì bỏ qua
      if (Math.abs(p.x - st.x) > 14 || Math.abs(p.y - st.y) > 14) continue;
      if (truckTouches(st, p, margin)) return i;
    }
  }
  return -1;
}

/** Quỹ đạo của một góc thân xe (để vẽ vệt quét). */
export function cornerTrace(sim: Simulation, body: "tractor" | "trailer", corner: Local, every = 3): Vec2[] {
  const out: Vec2[] = [];
  for (let i = 0; i < sim.states.length; i += every) {
    const st = sim.states[i];
    out.push(toWorld(corner, body === "tractor" ? tractorFrame(st) : trailerFrame(st)));
  }
  return out;
}

/** Góc trước-ngoài của đầu kéo và góc sau-trong của rơ-moóc khi rẽ theo hướng dir. */
export function turnCorners(dir: "left" | "right") {
  const inner = dir === "right" ? TRAILER_RECT.uMax : TRAILER_RECT.uMin;
  const outer = dir === "right" ? TRACTOR_RECT.uMin : TRACTOR_RECT.uMax;
  return {
    tractorOuterFront: { u: outer, v: TRACTOR_RECT.vMax },
    trailerInnerRear: { u: inner, v: TRAILER_RECT.vMin },
  };
}

// ---------------------------------------------------------------------------
// Hồ sơ tốc độ khi phát lại: tăng tốc – chạy đều – giảm tốc
// ---------------------------------------------------------------------------

export interface SpeedProfile {
  accel: number; // m/s²
  vmax: number; // m/s
}

export const DEFAULT_PROFILE: SpeedProfile = { accel: 1.8, vmax: 4.5 };

export function profileDuration(total: number, p: SpeedProfile = DEFAULT_PROFILE): number {
  const tA = p.vmax / p.accel;
  const dA = 0.5 * p.accel * tA * tA;
  if (2 * dA >= total) return 2 * Math.sqrt(total / p.accel);
  return 2 * tA + (total - 2 * dA) / p.vmax;
}

/** Quãng đường đã đi tại thời điểm t (giây) với tổng quãng đường total. */
export function distanceAtTime(t: number, total: number, p: SpeedProfile = DEFAULT_PROFILE): number {
  if (t <= 0) return 0;
  const T = profileDuration(total, p);
  if (t >= T) return total;
  const tA = Math.min(p.vmax / p.accel, T / 2);
  const vPeak = p.accel * tA;
  const dA = 0.5 * p.accel * tA * tA;
  if (t < tA) return 0.5 * p.accel * t * t;
  const tCruise = T - 2 * tA;
  if (t < tA + tCruise) return dA + vPeak * (t - tA);
  const td = t - tA - tCruise;
  return dA + vPeak * tCruise + vPeak * td - 0.5 * p.accel * td * td;
}
