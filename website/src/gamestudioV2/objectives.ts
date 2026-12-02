import type { V2Actor } from "./walkSim";

export const OBSERVATION_POINT = { x: 0, z: 6.5, radius: 1.1 } as const;
export function reachedObservation(actor: V2Actor): boolean {
  return Math.hypot(actor.x - OBSERVATION_POINT.x, actor.z - OBSERVATION_POINT.z) <= OBSERVATION_POINT.radius;
}
