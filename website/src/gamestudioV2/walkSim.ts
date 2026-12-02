/** Lõi di chuyển V2 thuần TypeScript. React/Three chỉ gửi input và trình bày state này. */
export interface V2Actor {
  x: number;
  z: number;
  heading: number;
  speed: number;
}

export interface V2Input { forward: number; turn: number }

export const WALK = { maxSpeed: 2.4, accel: 7, turnRate: 2.8, plazaLimit: 10 } as const;

export function createActor(): V2Actor { return { x: 0, z: 2.2, heading: 0, speed: 0 }; }

export function stepActor(actor: V2Actor, input: V2Input, dt: number, maxSpeed: number = WALK.maxSpeed): void {
  const step = Math.max(0, Math.min(dt, 0.1));
  const forward = Math.max(-1, Math.min(1, input.forward));
  actor.heading += Math.max(-1, Math.min(1, input.turn)) * WALK.turnRate * step;
  const target = forward * maxSpeed;
  const delta = target - actor.speed;
  actor.speed += Math.sign(delta) * Math.min(Math.abs(delta), WALK.accel * step);
  const nextX = actor.x + Math.sin(actor.heading) * actor.speed * step;
  const nextZ = actor.z + Math.cos(actor.heading) * actor.speed * step;
  actor.x = Math.max(-WALK.plazaLimit, Math.min(WALK.plazaLimit, nextX));
  actor.z = Math.max(-WALK.plazaLimit, Math.min(WALK.plazaLimit, nextZ));
}
