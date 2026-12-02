import type { V2Actor } from "./walkSim";
import { SLICE } from "./world/slice";

/** Điểm quan sát = mép phố đi bộ ngay trước lối qua đường làn phía Tây Nguyễn Huệ (toạ độ bản đồ, xem world/slice.ts). */
export const OBSERVATION_POINT = SLICE.observation;
export function reachedObservation(actor: V2Actor): boolean {
  return Math.hypot(actor.x - OBSERVATION_POINT.x, actor.z - OBSERVATION_POINT.z) <= OBSERVATION_POINT.radius;
}
