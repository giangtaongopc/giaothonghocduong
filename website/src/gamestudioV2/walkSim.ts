/** Lõi di chuyển V2 thuần TypeScript. React/Three chỉ gửi input và trình bày state này. */
export interface V2Actor {
  x: number;
  z: number;
  heading: number;
  speed: number;
}

export interface V2Input {
  forward: number;
  turn: number;
}

export const WALK = { maxSpeed: 2.4, accel: 7, turnRate: 2.8, plazaLimit: 10 } as const;

export function createActor(): V2Actor {
  return { x: 0, z: 2.2, heading: 0, speed: 0 };
}

export interface WalkBounds {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
const PLAZA: WalkBounds = { x0: -WALK.plazaLimit, x1: WALK.plazaLimit, z0: -WALK.plazaLimit, z1: WALK.plazaLimit };

export function stepActor(actor: V2Actor, input: V2Input, dt: number, maxSpeed: number = WALK.maxSpeed, bounds: WalkBounds = PLAZA): void {
  const step = Math.max(0, Math.min(dt, 0.1));
  const forward = Math.max(-1, Math.min(1, input.forward));
  actor.heading += Math.max(-1, Math.min(1, input.turn)) * WALK.turnRate * step;
  const target = forward * maxSpeed;
  const delta = target - actor.speed;
  actor.speed += Math.sign(delta) * Math.min(Math.abs(delta), WALK.accel * step);
  const nextX = actor.x + Math.sin(actor.heading) * actor.speed * step;
  const nextZ = actor.z + Math.cos(actor.heading) * actor.speed * step;
  actor.x = Math.max(bounds.x0, Math.min(bounds.x1, nextX));
  actor.z = Math.max(bounds.z0, Math.min(bounds.z1, nextZ));
}
