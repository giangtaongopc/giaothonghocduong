// Đánh giá MỘT chỗ đứng của xe đạp điện (vùng mù tại tư thế bắt đầu + có nằm trên đường xe chạy không). Tách khỏi
// logic.ts để config.ts dùng được khi đặt lại vị trí các ô theo từng loại xe (GĐ5 vùng mù hình học) mà không vòng import.

import { toWorld, type Vec2 } from "../../logic/geometry";
import { ZONE_IDS, zonesAt, type ZoneId } from "../../logic/blindZone";
import { firstContact, type Simulation, type TruckState } from "../../logic/truck";
import type { Local, Pose } from "../../logic/geometry";

/** Phần tối thiểu của tình huống cần để đánh giá (tránh vòng import với config.ts). */
interface ScenarioLike {
  front: Pose;
}
interface SlotLike {
  at: Local;
}

/** Nửa bề ngang xe đạp điện + người lái (m) – biên an toàn khi xét va chạm. */
export const BIKE_MARGIN = 0.35;
/** Nửa chiều dài xe đạp điện (m). */
export const BIKE_HALF_LENGTH = 0.8;

export type MistakeCode = "IN_TRUCK_PATH" | "IN_FRONT_BLIND_ZONE" | "IN_RIGHT_BLIND_ZONE" | "IN_LEFT_BLIND_ZONE" | "IN_REAR_BLIND_ZONE";

export interface Evaluation {
  safe: boolean;
  zones: ZoneId[];
  /** Chỉ số mẫu mô phỏng mà xe chạm xe đạp điện, -1 nếu không chạm. */
  contactIndex: number;
  code: MistakeCode | null;
}

export function slotWorld(scenario: ScenarioLike, slot: SlotLike): Vec2 {
  return toWorld(slot.at, scenario.front);
}

/** Các điểm đại diện cho xe đạp điện: giữa, đầu, đuôi (xe hướng cùng chiều xe container). */
export function bikePoints(scenario: ScenarioLike, slot: SlotLike): Vec2[] {
  const { u, v } = slot.at;
  return [toWorld({ u, v }, scenario.front), toWorld({ u, v: v + BIKE_HALF_LENGTH }, scenario.front), toWorld({ u, v: v - BIKE_HALF_LENGTH }, scenario.front)];
}

export function evaluateSlot(scenario: ScenarioLike, slot: SlotLike, start: TruckState, sim: Simulation): Evaluation {
  const pts = bikePoints(scenario, slot);
  const found = new Set<ZoneId>();
  for (const p of pts) for (const z of zonesAt(p, start)) found.add(z);
  const zones = ZONE_IDS.filter((z) => found.has(z));
  const contactIndex = firstContact(sim, pts, BIKE_MARGIN);
  let code: MistakeCode | null = null;
  if (contactIndex >= 0) code = "IN_TRUCK_PATH";
  else if (zones.length > 0) code = `IN_${zones[0]}_BLIND_ZONE` as MistakeCode;
  return { safe: code === null, zones, contactIndex, code };
}
