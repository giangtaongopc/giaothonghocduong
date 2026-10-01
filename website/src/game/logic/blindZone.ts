// Vùng mù của xe container tay lái bên trái, lưu thông bên phải (như ở Việt Nam).
// Hình dạng là MINH HOẠ cho mục đích giáo dục: kích thước thật phụ thuộc loại xe,
// chiều cao cabin, cách chỉnh gương và chiều cao người/xe ở vùng đó.

import { pointInPolygon, toLocal, type Polygon, type Vec2 } from "./geometry";
import { tractorFrame, trailerFrame, type TruckState } from "./truck";

export type ZoneId = "FRONT" | "RIGHT" | "LEFT" | "REAR";

export const ZONE_IDS: readonly ZoneId[] = ["FRONT", "RIGHT", "LEFT", "REAR"];

export interface ZonePart {
  zone: ZoneId;
  /** Gắn với thân nào: đầu kéo (gốc = cản trước) hay rơ-moóc (gốc = chốt kéo). */
  body: "tractor" | "trailer";
  polygon: Polygon;
}

// Ghi chú toạ độ: u sang phải, v về phía trước.
// Đầu kéo: cản trước v = 0, đuôi đầu kéo v = -6.
// Rơ-moóc: chốt kéo v = 0, đầu thùng v = +1.2, đuôi thùng v = -11.
export const BLIND_ZONE_PARTS: readonly ZonePart[] = [
  // Phía trước: cabin cao, tài xế không thấy người/xe nhỏ sát mũi xe
  {
    zone: "FRONT",
    body: "tractor",
    polygon: [
      { u: -1.4, v: 0 },
      { u: 1.9, v: 0 },
      { u: 1.9, v: 2.4 },
      { u: -1.4, v: 2.4 },
    ],
  },
  // Bên phải: vùng mù lớn nhất (tài xế ngồi bên trái, xa gương phải)
  {
    zone: "RIGHT",
    body: "tractor",
    polygon: [
      { u: 1.25, v: 0.6 },
      { u: 4.8, v: 0.6 },
      { u: 4.8, v: -3.8 },
      { u: 1.25, v: -3.8 },
    ],
  },
  {
    zone: "RIGHT",
    body: "trailer",
    polygon: [
      { u: 1.25, v: 1.2 },
      { u: 4.8, v: 1.2 },
      { u: 4.8, v: -1.0 },
      { u: 2.9, v: -11.0 },
      { u: 1.25, v: -11.0 },
    ],
  },
  // Bên trái: hẹp hơn, bắt đầu ngay sau cửa tài xế
  {
    zone: "LEFT",
    body: "tractor",
    polygon: [
      { u: -1.25, v: -2.2 },
      { u: -2.4, v: -2.6 },
      { u: -2.5, v: -3.8 },
      { u: -1.25, v: -3.8 },
    ],
  },
  {
    zone: "LEFT",
    body: "trailer",
    polygon: [
      { u: -1.25, v: 1.2 },
      { u: -2.5, v: 1.2 },
      { u: -2.7, v: -4.5 },
      { u: -1.25, v: -4.5 },
    ],
  },
  // Phía sau: thùng xe che kín, gương không nhìn thấy
  {
    zone: "REAR",
    body: "trailer",
    polygon: [
      { u: -1.5, v: -11.0 },
      { u: 1.5, v: -11.0 },
      { u: 1.5, v: -19.0 },
      { u: -1.5, v: -19.0 },
    ],
  },
];

/** Các vùng mù chứa điểm p khi xe ở trạng thái state. */
export function zonesAt(p: Vec2, state: TruckState): ZoneId[] {
  const tf = tractorFrame(state);
  const rf = trailerFrame(state);
  const found = new Set<ZoneId>();
  for (const part of BLIND_ZONE_PARTS) {
    const local = toLocal(p, part.body === "tractor" ? tf : rf);
    if (pointInPolygon(local, part.polygon)) found.add(part.zone);
  }
  return ZONE_IDS.filter((z) => found.has(z));
}

export function isInBlindZone(p: Vec2, state: TruckState): boolean {
  return zonesAt(p, state).length > 0;
}

export const ZONE_INFO: Record<ZoneId, { name: string; explain: string }> = {
  FRONT: {
    name: "Vùng mù phía trước",
    explain:
      "Cabin xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe.",
  },
  RIGHT: {
    name: "Vùng mù bên phải",
    explain:
      "Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương.",
  },
  LEFT: {
    name: "Vùng mù bên trái",
    explain: "Ngay sau cửa tài xế có một vùng hẹp mà gương trái không bao quát hết.",
  },
  REAR: {
    name: "Vùng mù phía sau",
    explain: "Thùng xe che kín phía sau. Tài xế không thể thấy bạn khi bạn bám sát đuôi xe.",
  },
};
