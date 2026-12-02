import type { CharacterClip } from "../assets/registry";

/**
 * Chọn clip di chuyển theo vận tốc thật để bước chân không trượt (V8.8 ANIMATION-QUALITY-STANDARD):
 * tốc độ phát = vận tốc / vận tốc gốc của clip. Thuần TypeScript, không phụ thuộc Three.
 *
 * Vận tốc gốc đo từ clip (mô hình cao 1,29 m, chân 0,45 m): Walk sải ±24° chu kỳ 1,0 s ≈ 0,73 m/s;
 * Run sải ±40° chu kỳ 0,64 s ≈ 1,81 m/s. WalkBack (KayKit, retarget) có biên độ bàn chân dọc 0,365 m so với 0,404 m của Walk,
 * cùng chu kỳ ⇒ ≈ 0,66 m/s. Nhân với tỉ lệ hiển thị của nhân vật.
 */
export const CLIP_SPEED = { Walk: 0.73, Run: 1.81, WalkBack: 0.66 } as const;
export const IDLE_BELOW = 0.08;
export const RUN_ABOVE = 1.45;

export interface Locomotion {
  clip: Extract<CharacterClip, "Idle" | "Walk" | "Run" | "WalkBack">;
  timeScale: number;
}

export function chooseLocomotion(speed: number, scale = 1): Locomotion {
  const v = Math.abs(speed);
  if (v < IDLE_BELOW) return { clip: "Idle", timeScale: 1 };
  // lùi: clip đi lùi riêng (không phát ngược clip đi tới)
  if (speed < 0) return { clip: "WalkBack", timeScale: Math.max(0.55, Math.min(1.7, v / (CLIP_SPEED.WalkBack * scale))) };
  const clip = v < RUN_ABOVE * scale ? "Walk" : "Run";
  const base = CLIP_SPEED[clip] * scale;
  const timeScale = Math.max(0.55, Math.min(1.7, v / base));
  return { clip, timeScale };
}
