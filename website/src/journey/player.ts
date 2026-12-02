// Nhân vật học sinh: đi bộ, đạp xe, đi xe đạp điện hoặc ngồi trên xe người khác lái (vị trí do thế giới đặt theo xe). Thuần TypeScript, bước cố định. Va chạm với tòa nhà (đẩy ra ngoài đa giác).
// Tốc độ, gia tốc, góc lái là THÔNG SỐ TRÒ CHƠI cho cảm giác điều khiển, không phải số đo.

import type { Vec2 } from "@/game/logic/geometry";
import { angleDiff } from "@/game/logic/geometry";

/** walk / bike / ebike / moto (xe gắn máy 50 cm³ – học sinh đủ 16 tuổi): học sinh tự điều khiển; ride: ngồi trên xe máy, ô tô, xe buýt. */
export type TravelMode = "walk" | "bike" | "ebike" | "moto" | "ride";

export interface PlayerState {
  mode: TravelMode;
  x: number;
  y: number;
  /** Hướng (rad, ngược chiều kim đồng hồ từ hướng Đông). */
  h: number;
  // Codex — bắt đầu: giữ tư thế tick trước để lớp vẽ nội suy, không can thiệp mô phỏng.
  prev: { x: number; y: number; h: number; phase: number };
  // Codex — kết thúc.
  v: number;
  /** Góc lái hiện tại (xe hai bánh) – bánh trước, tay lái xoay theo. */
  steer: number;
  /** Độ nghiêng thân xe khi vào cua (rad, dương = nghiêng sang trái) – chỉ để vẽ. */
  lean: number;
  /** Pha bước chân / đạp (để vẽ). */
  phase: number;
  // Codex — bắt đầu: quãng lăn có dấu và mức chân chống đất cho chuyển động dắt lùi xe hai bánh.
  /** Quãng bánh xe đã lăn, có dấu để bánh quay ngược khi lùi. */
  travel: number;
  /** 0: chân trên xe; 1: một chân đã hạ xuống đất để giữ/dắt xe. */
  support: number;
  // Codex — kết thúc.
}

export interface PlayerInput {
  /** -1 … 1: tiến / lùi (xe đạp: đạp / phanh). */
  fwd: number;
  /** -1 … 1: rẽ trái (âm) / phải (dương). */
  turn: number;
  /** Đi bộ nhanh. */
  run?: boolean;
}

export const WALK = { speed: 1.5, run: 3.6, back: 0.8, turnRate: 2.4, accel: 6, radius: 0.32 };
/** Sải bước (m / hai bước) của nhân vật đồ chơi: đi bộ 1,2 m, chạy 2,0 m – pha bước tính theo quãng đã đi nên chân không trượt. */
export function strideLen(v: number): number {
  return 1.2 + 0.8 * runBlend(v);
}
/** Mức chạy 0 (đi bộ) … 1 (chạy) theo tốc độ. */
export function runBlend(v: number): number {
  return Math.max(0, Math.min(1, (Math.abs(v) - WALK.speed - 0.2) / (WALK.run - WALK.speed - 0.4)));
}
export const BIKE = { vmax: 5.5, accel: 1.3, brake: 3.8, drag: 0.35, wheelbase: 1.05, maxSteer: 0.55, steerRate: 2.2, radius: 0.55 };
/**
 * Xe đạp điện: động cơ trợ lực ngắt khi đạt 25 km/h (Luật 36/2024, Điều 34 khoản 2 điểm b) → tốc độ tối đa 6,9 m/s;
 * tăng tốc nhanh hơn xe đạp thường (thông số trò chơi).
 */
export const EBIKE = { ...BIKE, vmax: 25 / 3.6, accel: 2.1, brake: 4.2, wheelbase: 1.2 };
/**
 * Xe gắn máy 50 cm³: tăng tốc, phanh mạnh hơn xe đạp, lực cản lớn hơn khi nhả ga (phanh động cơ). Thông số trò chơi; tốc độ
 * tối đa trong trò chơi 40 km/h.
 */
export const MOTO50 = { ...BIKE, vmax: 40 / 3.6, accel: 2.6, brake: 5.5, drag: 0.6, wheelbase: 1.22, maxSteer: 0.5, steerRate: 2.4, radius: 0.6 };

// Codex — bắt đầu: lùi xe hai bánh bằng chân, không mô phỏng như xe có số lùi.
export const PUSH_BACK = { vmax: 0.9, accel: 1.8, supportRate: 7 };
// Codex — kết thúc.

/** Thông số lái theo loại xe hai bánh. */
export function twoWheelSpec(mode: TravelMode): typeof BIKE {
  return mode === "ebike" ? EBIKE : mode === "moto" ? MOTO50 : BIKE;
}
/** Quãng đường phanh gấp từ tốc độ v (m/s) tới khi dừng (m): v² / (2 · gia tốc phanh). */
export function brakeDistance(mode: TravelMode, v: number): number {
  return (v * v) / (2 * twoWheelSpec(mode).brake);
}

export function makePlayer(mode: TravelMode, p: Vec2, h: number): PlayerState {
  return {
    mode,
    x: p.x,
    y: p.y,
    h,
    prev: { x: p.x, y: p.y, h, phase: 0 },
    v: 0,
    steer: 0,
    lean: 0,
    phase: 0,
    travel: 0,
    support: mode === "walk" || mode === "ride" ? 0 : 1,
  };
}

// Codex — bắt đầu: phản ứng hữu hình khi đầu/đuôi xe hai bánh chạm vật thể tĩnh.
export function reactStaticCollision(s: PlayerState): void {
  if (s.mode === "walk" || s.mode === "ride") {
    s.v = 0;
    return;
  }
  if (s.v > 0.02) s.v = -Math.min(0.75, Math.max(0.28, s.v * 0.22));
  else if (s.v < -0.02) s.v = Math.min(0.25, Math.abs(s.v) * 0.2);
  else s.v = 0;
  s.lean = 0;
  s.support = 1;
}
// Codex — kết thúc: chạm tường không còn đứng dính im lặng.

/** Codex — bắt đầu: chụp state trước tick cho lớp vẽ, kể cả khi người chơi đã tới nơi. */
export function capturePlayerPrevious(s: PlayerState): void {
  s.prev.x = s.x;
  s.prev.y = s.y;
  s.prev.h = s.h;
  s.prev.phase = s.phase;
}
/** Codex — kết thúc. */

export function stepPlayer(s: PlayerState, inp: PlayerInput, dt: number): void {
  const fwd = Math.max(-1, Math.min(1, inp.fwd));
  const turn = Math.max(-1, Math.min(1, inp.turn));
  if (s.mode === "walk") {
    const target = fwd > 0 ? fwd * (inp.run ? WALK.run : WALK.speed) : fwd * WALK.back;
    const dv = target - s.v;
    s.v += Math.sign(dv) * Math.min(Math.abs(dv), WALK.accel * dt);
    s.h -= turn * WALK.turnRate * dt * (Math.abs(s.v) > 0.05 || fwd === 0 ? 1 : 1);
    s.phase += ((Math.abs(s.v) * dt) / strideLen(s.v)) * Math.PI * 2;
  } else if (s.mode === "ride") {
    // ngồi trên xe: thế giới đặt vị trí theo xe
    return;
  } else {
    const B = twoWheelSpec(s.mode);
    // Codex — bắt đầu: mũi tên xuống/S phanh trước; khi đã dừng thì học sinh chống chân dắt xe lùi.
    if (fwd > 0) {
      if (s.v < 0) s.v = Math.min(0, s.v + B.brake * dt);
      else s.v += fwd * B.accel * dt * (1 - s.v / B.vmax);
    } else if (fwd < 0) {
      if (s.v > 0) s.v = Math.max(0, s.v + fwd * B.brake * dt);
      else s.v = Math.max(-PUSH_BACK.vmax, s.v - PUSH_BACK.accel * Math.abs(fwd) * dt);
    } else {
      const drag = B.drag * dt;
      s.v = Math.abs(s.v) <= drag ? 0 : s.v - Math.sign(s.v) * drag;
    }
    // Codex — kết thúc: chuyển tiếp phanh → dừng → dắt lùi.
    const maxSteer = B.maxSteer / (1 + s.v * 0.25);
    const targetSteer = -turn * maxSteer;
    const ds = targetSteer - s.steer;
    s.steer += Math.sign(ds) * Math.min(Math.abs(ds), B.steerRate * dt);
    s.h += (s.v / B.wheelbase) * Math.tan(s.steer) * dt;
    // Codex — bắt đầu: bánh lăn theo quãng thật, kể cả xe máy và lúc lùi.
    s.travel += s.v * dt;
    // Codex — kết thúc.
    // Codex — bắt đầu: giò đạp chỉ quay khi người chơi đang đạp, không quay theo bánh xe lúc thả trôi hoặc phanh.
    if (fwd > 0 && s.mode !== "moto") s.phase += s.v * dt * 1.6;
    // Codex — kết thúc: tách nhịp đạp khỏi quãng đường bánh xe lăn.
    // nghiêng vào cua: tanθ = v² · κ / g với κ = tan(góc lái) / chiều dài cơ sở; làm mượt, giới hạn ±0,5 rad
    const want = Math.max(-0.5, Math.min(0.5, Math.atan((s.v * s.v * Math.tan(s.steer)) / (B.wheelbase * 9.81))));
    s.lean += (want - s.lean) * Math.min(1, dt * 6);
    // Codex — bắt đầu: hạ chân khi đứng/lùi, thu chân lại khi xe chạy tới.
    const wantSupport = s.v < -0.02 || (Math.abs(s.v) < 0.16 && fwd <= 0) ? 1 : 0;
    const supportStep = PUSH_BACK.supportRate * dt;
    s.support += Math.sign(wantSupport - s.support) * Math.min(Math.abs(wantSupport - s.support), supportStep);
    // Codex — kết thúc.
  }
  s.h = angleDiff(s.h, 0);
  s.x += Math.cos(s.h) * s.v * dt;
  s.y += Math.sin(s.h) * s.v * dt;
}

// ---------------------------------------------------------------------------------------------------------------
// Va chạm tòa nhà: lưới ô 20 m chứa các cạnh đa giác
// ---------------------------------------------------------------------------------------------------------------

const CELL = 20;

export interface Colliders {
  /** Đẩy hình tròn (p, r) ra khỏi tòa nhà; trả về true nếu có chạm. */
  resolve(p: { x: number; y: number }, r: number): boolean;
  /** Điểm nằm trong tòa nhà nào không (camera không chui vào tường). */
  inside(p: Vec2): boolean;
}

export function buildColliders(polys: readonly Vec2[][]): Colliders {
  const grid = new Map<string, number[]>();
  const key = (i: number, j: number) => `${i},${j}`;
  polys.forEach((poly, idx) => {
    const xs = poly.map((p) => p.x);
    const ys = poly.map((p) => p.y);
    for (let i = Math.floor((Math.min(...xs) - 1) / CELL); i <= Math.floor((Math.max(...xs) + 1) / CELL); i++)
      for (let j = Math.floor((Math.min(...ys) - 1) / CELL); j <= Math.floor((Math.max(...ys) + 1) / CELL); j++) {
        const k = key(i, j);
        const list = grid.get(k) ?? grid.set(k, []).get(k)!;
        list.push(idx);
      }
  });
  const inside = (p: Vec2, poly: readonly Vec2[]) => {
    let r = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i];
      const b = poly[j];
      if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) r = !r;
    }
    return r;
  };
  return {
    inside(p) {
      const list = grid.get(key(Math.floor(p.x / CELL), Math.floor(p.y / CELL)));
      return !!list && list.some((idx) => inside(p, polys[idx]));
    },
    resolve(p, r) {
      const list = grid.get(key(Math.floor(p.x / CELL), Math.floor(p.y / CELL)));
      if (!list) return false;
      let hit = false;
      for (let pass = 0; pass < 2; pass++) {
        for (const idx of list) {
          const poly = polys[idx];
          // điểm gần nhất trên viền
          let best = Infinity;
          let qx = 0;
          let qy = 0;
          for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
            const a = poly[j];
            const b = poly[i];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const L2 = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L2));
            const cx = a.x + dx * t;
            const cy = a.y + dy * t;
            const d = Math.hypot(p.x - cx, p.y - cy);
            if (d < best) {
              best = d;
              qx = cx;
              qy = cy;
            }
          }
          const isIn = inside(p, poly);
          if (!isIn && best >= r) continue;
          hit = true;
          const nx = (p.x - qx) / (best || 1);
          const ny = (p.y - qy) / (best || 1);
          // trong đa giác: đẩy ra ngoài qua cạnh gần nhất (ngược hướng điểm → viền)
          const push = isIn ? -(best + r) : r - best;
          p.x += nx * push;
          p.y += ny * push;
        }
      }
      return hit;
    },
  };
}
