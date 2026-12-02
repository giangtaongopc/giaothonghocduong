// Bảng thông số các cách đi học sinh TỰ điều khiển (đi bộ, xe đạp, xe đạp điện, xe máy 50cc) – một chỗ cho cả trò chơi:
//  - Phần "ruột" (vật lý, va chạm): tốc độ tối đa, gia tốc, phanh lấy thẳng từ player.ts (WALK / BIKE / EBIKE / MOTO50) – bảng
//    này KHÔNG nhân đôi số, chỉ tra lại để hiện và để camera / vùng mù dùng chung.
//  - Tầm mắt camera góc nhìn 1 + loại người khi tra vùng mù: theo bảng người bị khuất của chuyên đề Điểm mù
//    (game/vision/specs.ts PERSONS – chiều cao là GIẢ ĐỊNH "gd-nguoi", chưa có số nhân trắc học trẻ em Việt Nam).
//  - Mức dễ bị che khuất: diện tích vùng mù quanh xe lớn với đúng loại người đó, tra từ dữ liệu vùng mù tính sẵn
//    (game/vision/data/*.json, 2 gương chính – mức tối thiểu QCVN 09:2024 Phụ lục C) – không đặt tay.
//  - Phần "vỏ" (hình 3D): mô hình đồ chơi tự dựng, hoặc tệp .glb do nhóm dự án thêm (shells.ts) – không ảnh hưởng vật lý.
// Thuần TypeScript (không React / three.js).

import { PERSONS, type PersonId } from "@/game/vision/specs";
import type { VisionTable } from "@/game/vision/visionData";
import { BIKE, EBIKE, MOTO50, WALK, type TravelMode } from "./player";

export type SelfMode = "walk" | "bike" | "ebike" | "moto";
export const SELF_MODES: readonly SelfMode[] = ["walk", "bike", "ebike", "moto"];

export interface ModeSpec {
  mode: SelfMode;
  name: string;
  /** Tốc độ tối đa (m/s) – đi bộ: chạy (giữ Shift). */
  vmax: number;
  /** Tốc độ thường (m/s) – đi bộ: đi; xe: bằng vmax. */
  cruise: number;
  /** Gia tốc phanh / dừng (m/s²). */
  brake: number;
  /** Loại người tra vùng mù (đi bộ / xe đạp – xe đạp điện / xe máy). */
  person: PersonId;
  /** Chiều cao đỉnh đầu / mũ của loại người đó (m, giả định của chuyên đề Điểm mù). */
  height: number;
  /** Tầm mắt camera góc nhìn 1 (m) = đỉnh đầu − 0,12 m. */
  eye: number;
  /** Camera góc nhìn 3: lùi sau, cao (m). */
  back: number;
  up: number;
  /**
   * Thân người / xe dọc hướng đi (m): xe hai bánh – đầu và đuôi xe cũng được kiểm tra vùng mù (một phần xe lọt vào vùng
   * mù là tài xế đã không thấy trọn em).
   */
  length: number;
  /** Ghi chú căn cứ (hiện trong bảng). */
  note: string;
}

/** Mắt thấp hơn đỉnh đầu / đỉnh mũ (m) – giả định cho camera. */
const EYE_BELOW_TOP = 0.12;

function spec(mode: SelfMode, name: string, person: PersonId, o: Omit<ModeSpec, "mode" | "name" | "person" | "height" | "eye">): ModeSpec {
  const height = PERSONS[person].hMax.v;
  return { mode, name, person, height, eye: Math.round((height - EYE_BELOW_TOP) * 100) / 100, ...o };
}

export const MODE_SPECS: Record<SelfMode, ModeSpec> = {
  walk: spec("walk", "Đi bộ", "di-bo", {
    vmax: WALK.run,
    cruise: WALK.speed,
    brake: WALK.accel,
    back: 5.2,
    up: 2.6,
    length: 0,
    note: "Tốc độ đi / chạy là thông số trò chơi.",
  }),
  bike: spec("bike", "Xe đạp", "xe-dap", {
    vmax: BIKE.vmax,
    cruise: BIKE.vmax,
    brake: BIKE.brake,
    back: 6.5,
    up: 3.0,
    length: 1.7,
    note: "Tốc độ, phanh là thông số trò chơi.",
  }),
  ebike: spec("ebike", "Xe đạp điện", "xe-dap", {
    vmax: EBIKE.vmax,
    cruise: EBIKE.vmax,
    brake: EBIKE.brake,
    back: 6.5,
    up: 3.0,
    length: 1.7,
    note: "Tối đa 25 km/h: động cơ trợ lực ngắt khi đạt 25 km/h (Luật 36/2024/QH15, Điều 34 khoản 2 điểm b). Phanh là thông số trò chơi.",
  }),
  moto: spec("moto", "Xe máy 50cc", "xe-may", {
    vmax: MOTO50.vmax,
    cruise: MOTO50.vmax,
    brake: MOTO50.brake,
    back: 6.8,
    up: 3.0,
    length: 1.85,
    note: "Tốc độ tối đa 40 km/h, phanh là thông số trò chơi; chỉ học sinh đủ 16 tuổi (Luật 36/2024/QH15, Điều 59 khoản 1 điểm a).",
  }),
};

export function isSelfMode(m: TravelMode | string): m is SelfMode {
  return (SELF_MODES as readonly string[]).includes(m);
}

/** Quãng đường phanh gấp từ tốc độ v (m/s) tới khi dừng (m): v² / (2 · gia tốc phanh). */
export function stopDistance(s: ModeSpec, v = s.vmax): number {
  return (v * v) / (2 * s.brake);
}

/**
 * Các điểm trên thân (toạ độ thế giới) cần kiểm tra vùng mù: tâm, và với xe hai bánh thêm đầu / đuôi xe theo hướng đi.
 */
export function bodyPoints(mode: TravelMode, p: { x: number; y: number; h: number }): { x: number; y: number }[] {
  const s = isSelfMode(mode) ? MODE_SPECS[mode] : null;
  if (!s || s.length === 0) return [{ x: p.x, y: p.y }];
  const fx = Math.cos(p.h) * (s.length / 2);
  const fy = Math.sin(p.h) * (s.length / 2);
  return [
    { x: p.x, y: p.y },
    { x: p.x + fx, y: p.y + fy },
    { x: p.x - fx, y: p.y - fy },
  ];
}

// Codex — bắt đầu: hình va chạm phủ toàn thân người/xe thay vì một điểm tròn ở tâm.
export interface CollisionBody {
  radius: number;
  points: { x: number; y: number }[];
}

export function collisionBody(mode: TravelMode, p: { x: number; y: number; h: number }): CollisionBody {
  const spec = isSelfMode(mode) ? MODE_SPECS[mode] : null;
  if (!spec || spec.length === 0) return { radius: 0.32, points: [{ x: p.x, y: p.y }] };
  const radius = mode === "moto" ? 0.38 : 0.35;
  const fx = Math.cos(p.h);
  const fy = Math.sin(p.h);
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < 5; i++) {
    const offset = spec.length * (i / 4 - 0.5);
    points.push({ x: p.x + fx * offset, y: p.y + fy * offset });
  }
  return { radius, points };
}
// Codex — kết thúc: hình va chạm theo chiều dài xe hai bánh.

/** Loại người tra vùng mù theo cách đi (ngồi trên xe người khác lái: không tra). */
export function personOf(mode: TravelMode): PersonId | null {
  return isSelfMode(mode) ? MODE_SPECS[mode].person : null;
}

/** Diện tích vùng mù quanh một xe lớn với từng cách đi (m², tra từ bảng tính sẵn). */
export function blindAreas(t: VisionTable): Record<SelfMode, number> {
  const out = {} as Record<SelfMode, number>;
  for (const m of SELF_MODES) out[m] = t.area(MODE_SPECS[m].person);
  return out;
}

const kmh = (v: number) => Math.round(v * 3.6);
const dec = (n: number) => n.toFixed(1).replace(".", ",");

/** Dòng tóm tắt ngắn trên thẻ chọn cách đi. */
export function specLine(mode: SelfMode): string {
  const s = MODE_SPECS[mode];
  return mode === "walk"
    ? `Đi ${kmh(s.cruise)} km/h, chạy ${kmh(s.vmax)} km/h · cao ${dec(s.height)} m`
    : `Tối đa ${kmh(s.vmax)} km/h · phanh gấp ${dec(stopDistance(s))} m`;
}

export const fmt = { kmh, dec };
