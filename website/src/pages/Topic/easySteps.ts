// Kịch bản chế độ "Dễ hiểu" (BlindSpotEasy.tsx) – dữ liệu thuần để test: bạn nào đặt trong vùng mù phải nằm TRỌN trong
// vùng đó (cùng đa giác data/zones.json với chế độ "Chi tiết").

import { BIG_VEHICLES, zoneArea, zoneBounds, zonesAtLocal, type BigVehicleId } from "@/game/logic/bigVehicles";
import { BIKE_LENGTH } from "@/game/logic/world";
import type { ZoneId } from "@/game/logic/blindZone";
import { STORY_FRONT, storySteps, zoneSpot, type StoryStep } from "./storySteps";

const ZONES: ZoneId[] = ["FRONT", "RIGHT", "LEFT", "REAR"];
export const ZONE_TAG: Record<ZoneId, string> = { FRONT: "Phía trước", RIGHT: "Bên phải", LEFT: "Bên trái", REAR: "Phía sau" };
const Z0 = -STORY_FRONT.y;

/** Vùng có diện tích đáng kể (xe cabin thấp có thể không có vùng mù phía trước với người đi xe đạp). */
export function easyZones(id: BigVehicleId): ZoneId[] {
  return ZONES.filter((z) => zoneArea(BIG_VEHICLES[id], z) >= 0.5);
}

/** Chỗ đặt nhãn vàng của từng vùng (khung cản trước). */
export function tagSpot(id: BigVehicleId, z: ZoneId): { u: number; v: number } {
  const b = zoneBounds(BIG_VEHICLES[id], z);
  const v = BIG_VEHICLES[id];
  if (z === "FRONT") return { u: (b.uMin + b.uMax) / 2, v: b.vMax + 0.6 };
  if (z === "REAR") return { u: 0, v: b.vMax - 4 };
  // giữa bề ngang vùng, lệch về phía trước 1/4 chiều dài vùng (bạn đi xe đạp điện thường ở giữa vùng)
  return { u: (b.uMin + b.uMax) / 2, v: Math.max(-v.length + 1, b.vMax - (b.vMax - b.vMin) * 0.25) };
}

/** Bạn đi xe đạp điện (dài BIKE_LENGTH, rộng 0,7 m) đặt TRỌN trong từng vùng mù – bỏ vùng không đủ chỗ. */
export function easyRiders(id: BigVehicleId): { zone: ZoneId; at: { u: number; v: number } }[] {
  const v = BIG_VEHICLES[id];
  const L = v.length;
  const hw = v.width / 2;
  const prefer: Record<ZoneId, { u: number; v: number }> = {
    FRONT: { u: 0.2, v: 1.5 },
    RIGHT: { u: hw + 1.5, v: -L * 0.45 },
    LEFT: { u: -hw - 0.7, v: -L * 0.4 },
    REAR: { u: 0, v: -L - 3 },
  };
  const fits = (z: ZoneId, p: { u: number; v: number }) =>
    [-0.35, 0, 0.35].every((du) => [-BIKE_LENGTH / 2, 0, BIKE_LENGTH / 2].every((dv) => zonesAtLocal({ u: p.u + du, v: p.v + dv }, v).includes(z)));
  return easyZones(id)
    .map((zone) => ({ zone, at: zoneSpot(v, zone, prefer[zone]) }))
    .filter((r) => fits(r.zone, r.at));
}

/** Kịch bản 2 bước: tổng quan 4 vùng (camera chéo từ trên cao) và xe rẽ phải. */
export function easySteps(id: BigVehicleId): StoryStep[] {
  const v = BIG_VEHICLES[id];
  const L = v.length;
  // vùng quá hẹp (không đặt trọn được một xe đạp điện – vd. dải mù sát mũi xe cabin thấp) thì chỉ có nhãn, không đặt người
  // không gắn nhãn đỏ từng bạn (đè lên nhãn vàng của vùng) – vòng đỏ dưới bánh xe đủ báo "tài xế không thấy"
  const riders = easyRiders(id).map((r) => ({ at: r.at, safe: false, label: "" }));
  const mid = Z0 + L / 2;
  const turn = storySteps("container")[5];
  return [
    {
      zones: "all",
      // chéo từ trên cao phía sau bên phải (vùng mù bên phải lớn hơn – không để thân xe che), đủ cao để dãy nhà không che xe
      camera: { position: [9 + L * 0.3, 14 + L * 1.0, mid + 10 + L * 0.5], target: [2, 0, mid - 1] },
      cameraPortrait: { position: [5 + L * 0.15, 18 + L * 1.6, mid + 10 + L * 0.6], target: [2, 0, mid - 1] },
      riders,
    },
    { zones: [], scene: "turn", light: "green", camera: turn.camera, cameraPortrait: turn.cameraPortrait },
  ];
}
