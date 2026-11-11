// Vùng mù của xe lớn đang chọn (heavy.ts: mặc định xe tải), tay lái bên trái, lưu thông bên phải (như ở Việt Nam).
// GĐ5 vùng mù hình học: đa giác sinh từ phép dò tia (src/game/vision) cho học sinh đi xe đạp / xe đạp điện, cấu hình
// gương chuẩn – thông số xe vẫn là GIẢ ĐỊNH tới khi có catalogue.

import { pointInPolygon, toLocal, type Polygon, type Vec2 } from "./geometry";
import { tractorFrame, trailerFrame, type TruckState } from "./truck";
import { ACTIVE_BLIND_PARTS } from "./heavy";

export type ZoneId = "FRONT" | "RIGHT" | "LEFT" | "REAR";

export const ZONE_IDS: readonly ZoneId[] = ["FRONT", "RIGHT", "LEFT", "REAR"];

export interface ZonePart {
  zone: ZoneId;
  /** Gắn với thân nào: đầu kéo (gốc = cản trước) hay rơ-moóc (gốc = chốt kéo). */
  body: "tractor" | "trailer";
  polygon: Polygon;
  /** lỗ thủng: chỗ thấy được nằm lọt trong vùng mù cùng tên (trừ khỏi vùng) */
  hole?: boolean;
}

/** Vùng mù của xe đang chọn (đầu xe gốc cản trước, thùng / rơ-moóc gốc chốt kéo – xem heavy.ts). */
export const BLIND_ZONE_PARTS: readonly ZonePart[] = ACTIVE_BLIND_PARTS;

/** Các vùng mù chứa điểm p khi xe ở trạng thái state. */
export function zonesAt(p: Vec2, state: TruckState): ZoneId[] {
  const tf = tractorFrame(state);
  const rf = trailerFrame(state);
  const found = new Set<ZoneId>();
  const holed = new Set<ZoneId>();
  for (const part of BLIND_ZONE_PARTS) {
    const local = toLocal(p, part.body === "tractor" ? tf : rf);
    if (pointInPolygon(local, part.polygon)) (part.hole ? holed : found).add(part.zone);
  }
  for (const z of holed) found.delete(z);
  return ZONE_IDS.filter((z) => found.has(z));
}

export function isInBlindZone(p: Vec2, state: TruckState): boolean {
  return zonesAt(p, state).length > 0;
}

export const ZONE_INFO: Record<ZoneId, { name: string; explain: string }> = {
  FRONT: {
    name: "Vùng mù phía trước",
    explain: "Cabin xe tải, xe container rất cao. Tài xế không nhìn thấy người và xe nhỏ đứng sát ngay trước mũi xe.",
  },
  RIGHT: {
    name: "Vùng mù bên phải",
    explain: "Đây là vùng mù lớn nhất. Tài xế ngồi bên trái nên rất khó thấy bạn ở sát bên phải xe, kể cả khi nhìn gương.",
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
