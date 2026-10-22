// Tia nhìn của tài xế xe lớn (xe đang chọn – heavy.ts) lướt sát mép dưới kính chắn gió: từ mắt tài xế (ghế lái bên trái), qua mép táp-lô,
// chạm mặt đường ở `frontHiddenDistance(…, 0)` trước cản trước. Mọi thứ THẤP hơn tia này đều bị đầu xe che – vì vậy
// bạn chen sát mũi xe không được thấy, còn bạn đứng xa phía trước thì thấy. Cùng phép tính tam giác đồng dạng với phần
// "Thử tính" trên trang Điểm mù (bigVehicles.ts).

import { RIDER_TOP } from "../../drive/rider";
import { TRUCK_CABIN } from "../../drive/truckCabin";
import { frontHiddenDistance } from "../../logic/bigVehicles";
import { toWorld } from "../../logic/geometry";
import { slotRelation, type MapPoint } from "./camera";
import type { PreparedScenario } from "./logic";

/** Đỉnh mũ bảo hiểm của bạn ngồi trên xe đạp điện (m) và mũ nằm lùi sau tâm xe (m) – đúng hình đang vẽ (drive/rider.ts). */
export const HELMET_TOP = RIDER_TOP;
const RIDER_BACK = 0.12;

/** Mắt tài xế + mép kính của xe đang chọn – lấy từ cabin (cùng số với ghế tài xế). */
const cab = () => ({
  eye: { h: TRUCK_CABIN.eye[1], back: TRUCK_CABIN.eye[2] },
  glass: { h: TRUCK_CABIN.dashY, back: TRUCK_CABIN.cab.front },
});

/** Độ cao (m) của tia nhìn sát mép kính tại điểm cách cản trước `ahead` mét về phía trước. */
export function rayHeight(ahead: number): number {
  const V = cab();
  const slope = (V.eye.h - V.glass.h) / (V.eye.back - V.glass.back);
  return V.eye.h - slope * (ahead + V.eye.back);
}

export interface SightLine {
  /** Mắt tài xế và chỗ tia chạm mặt đường (toạ độ bản đồ, h = độ cao). */
  eye: MapPoint;
  ground: MapPoint;
  /** Vùng khuất ngay trước mũi xe, ngang chỗ bạn đứng: cản trước dưới đất, cản trước ngang tia, chỗ tia chạm đất. */
  wedge: [MapPoint, MapPoint, MapPoint];
  /** Độ cao tia nhìn ngay trên chỗ bạn ngồi (m). Cao hơn đỉnh mũ (HELMET_TOP) → tài xế không thấy bạn. */
  rayAtRider: number;
}

/** Tia nhìn cho ô nằm phía trước mũi xe; ô ở chỗ khác thì null. */
export function frontSightLine(p: PreparedScenario, slotId: string): SightLine | null {
  const slot = p.scenario.slots.find((s) => s.id === slotId);
  if (!slot || slotRelation(slot.at).side !== "front") return null;
  const front = p.scenario.front;
  const V = cab();
  const reach = frontHiddenDistance(V, 0);
  const at = (u: number, v: number, h: number): MapPoint => ({ ...toWorld({ u, v }, front), h });
  const u = slot.at.u;
  return {
    eye: at(TRUCK_CABIN.eye[0], -V.eye.back, V.eye.h),
    ground: at(u, reach, 0),
    wedge: [at(u, 0, 0), at(u, 0, rayHeight(0)), at(u, reach, 0)],
    rayAtRider: rayHeight(slot.at.v - RIDER_BACK),
  };
}
