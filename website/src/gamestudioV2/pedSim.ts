export interface V2Pedestrian { id: number; x: number; z: number; direction: 1 | -1; speed: number }
export function createPedestrians(): V2Pedestrian[] { return [{ id: 1, x: -1.1, z: 5.8, direction: 1, speed: 0.55 }, { id: 2, x: 1.1, z: 7.3, direction: -1, speed: 0.42 }]; }
/** Người qua vạch chỉ di chuyển khi pha dành cho người đi bộ cho phép. */
export function stepPedestrians(peds: V2Pedestrian[], dt: number, crossingEnabled = true): void {
  if (!crossingEnabled) return;
  const step = Math.min(0.1, Math.max(0, dt));
  for (const p of peds) {
    p.x += p.direction * p.speed * step;
    if (Math.abs(p.x) > 2.1) p.direction = p.direction === 1 ? -1 : 1;
  }
}
