import type { V2Actor } from "./walkSim";
import type { V2TrafficVehicle } from "./trafficSim";

export type SafetyEvent = "near_vehicle" | "collision" | null;
/** Khoảng cách 2D đơn giản cho vertical slice; engine va chạm thực sẽ thay bằng collider theo model. */
export function trafficSafety(actor: V2Actor, cars: readonly V2TrafficVehicle[]): SafetyEvent {
  let nearest = Infinity;
  for (const car of cars) nearest = Math.min(nearest, Math.hypot(actor.x - car.x, actor.z - car.z));
  if (nearest < 0.72) return "collision";
  if (nearest < 1.7) return "near_vehicle";
  return null;
}
