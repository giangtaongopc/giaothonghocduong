// TIẾNG CÓ HƯỚNG (thuần TypeScript, có test): từ vị trí + hướng của "tai nghe" (xe em) và vị trí nguồn tiếng (xe khác)
// → lệch trái / phải (pan −1…1) và độ to theo khoảng cách. Toạ độ 2D mặt đường, hướng h đo ngược chiều kim đồng hồ từ
// trục x (cùng quy ước với mô phỏng tình huống và mô phỏng lái).

export interface Ear {
  x: number;
  y: number;
  /** Hướng nhìn (rad). */
  h: number;
}

/** Quá khoảng này (m) thì không nghe thấy. */
export const HEAR_MAX = 60;
/** Trong khoảng này (m) nghe to nhất. */
export const HEAR_NEAR = 4;

/**
 * pan: −1 hoàn toàn bên trái, +1 hoàn toàn bên phải (xe ngay trước / sau mặt: 0).
 * gain: 1 khi ở gần (≤ HEAR_NEAR), nhỏ dần theo khoảng cách, 0 từ HEAR_MAX. Xe sau lưng nhỏ hơn một chút (tai hướng về trước).
 */
export function spatial(ear: Ear, x: number, y: number): { pan: number; gain: number; dist: number } {
  const dx = x - ear.x;
  const dy = y - ear.y;
  const dist = Math.hypot(dx, dy);
  if (dist >= HEAR_MAX) return { pan: 0, gain: 0, dist };
  const rel = Math.atan2(dy, dx) - ear.h; // góc so với hướng nhìn, dương = bên trái (ngược chiều kim đồng hồ)
  const side = Math.sin(rel); // +1 trái, −1 phải
  const front = Math.cos(rel); // +1 trước, −1 sau
  // càng gần càng khó định hướng (tiếng bao quanh) → pan giảm khi rất gần
  const panScale = Math.min(1, dist / 2);
  const pan = Math.max(-1, Math.min(1, -side * 0.9 * panScale));
  const base = dist <= HEAR_NEAR ? 1 : HEAR_NEAR / dist;
  const fade = 1 - Math.max(0, (dist - HEAR_MAX * 0.7) / (HEAR_MAX * 0.3)); // tắt dần ở 30% cuối, không bị "bụp" mất tiếng
  const behind = front < 0 ? 1 + 0.2 * front : 1;
  return { pan, gain: Math.max(0, base * fade * behind), dist };
}

/** Chọn tối đa `n` nguồn nghe thấy, gần nhất trước (giữ nhẹ máy yếu). */
export function nearest<T extends { x: number; y: number }>(ear: Ear, list: readonly T[], n: number): T[] {
  return list
    .map((s) => ({ s, d: Math.hypot(s.x - ear.x, s.y - ear.y) }))
    .filter((o) => o.d < HEAR_MAX)
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((o) => o.s);
}
