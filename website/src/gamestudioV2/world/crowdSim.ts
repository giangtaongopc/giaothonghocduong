import { WALK_SECONDS } from "../signalSim";
import { SLICE } from "./slice";

/**
 * Người đi bộ nền của slice Nguyễn Huệ (tất định, thuần TS):
 * - người dạo phố đi dọc phố đi bộ rồi quay lại;
 * - người qua đường chờ ở mép lối qua đường và chỉ bước xuống khi pha đi bộ còn đủ thời gian (≥ 3 s).
 */
export interface CrowdPerson {
  id: number;
  look: number;
  x: number;
  z: number;
  heading: number;
  speed: number;
  role: "stroll" | "cross";
  /** stroll: biên z; cross: phía đang đứng (0 = phố đi bộ, 1 = vỉa hè bên kia). */
  a: number;
  b: number;
  moving: boolean;
}

function lcg(s: number): number {
  return (Math.imul(s >>> 0, 1664525) + 1013904223) >>> 0;
}

export function createCrowd(seed: number, strollers = 9, crossers = 3): CrowdPerson[] {
  let s = seed >>> 0;
  const out: CrowdPerson[] = [];
  const b = SLICE.bounds;
  for (let i = 0; i < strollers; i++) {
    s = lcg(s);
    const x = b.x0 + 2 + ((s % 1000) / 1000) * (b.x1 - b.x0 - 4);
    s = lcg(s);
    const z0 = b.z0 + 4 + (s % 30);
    const z1 = b.z1 - 6 - ((s >>> 8) % 20);
    const z = z0 + (((s >>> 16) % 1000) / 1000) * (z1 - z0);
    const dir = (s >>> 4) & 1 ? 1 : -1;
    out.push({
      id: i,
      look: (s >>> 12) % 7,
      x,
      z,
      heading: dir > 0 ? 0 : Math.PI,
      speed: 0.9 + ((s >>> 20) % 50) / 100,
      role: "stroll",
      a: z0,
      b: z1,
      moving: true,
    });
  }
  for (let i = 0; i < crossers; i++) {
    s = lcg(s);
    const side = i % 2;
    const p = side === 0 ? SLICE.crosswalk.from : SLICE.crosswalk.to;
    const dirX = Math.sign(SLICE.crosswalk.to.x - SLICE.crosswalk.from.x); // chiều from → to
    out.push({
      id: 100 + i,
      look: (s >>> 12) % 7,
      x: p.x + (side === 0 ? -0.4 : 0.4) * dirX,
      // phía phố đi bộ: chừa chỗ đứng chờ của học sinh (và xe dắt bên phải) ở giữa vạch – người khác đứng hai bên
      z: side === 0 ? (Math.floor(i / 2) % 2 === 0 ? SLICE.observation.z + 2 : SLICE.observation.z - 1.7) : p.z - 1.2 + i * 1.1,
      heading: ((side === 0 ? 1 : -1) * dirX * Math.PI) / 2,
      speed: 1.15 + (s % 30) / 100,
      role: "cross",
      a: side,
      b: 0,
      moving: false,
    });
  }
  return out;
}

export function stepCrowd(crowd: CrowdPerson[], dt: number, pedestrianWalk: boolean, phaseSeconds: number): void {
  const step = Math.max(0, Math.min(0.1, dt));
  const { from, to } = SLICE.crosswalk;
  for (const p of crowd) {
    if (p.role === "stroll") {
      const dir = Math.cos(p.heading) >= 0 ? 1 : -1;
      p.z += dir * p.speed * step;
      if (p.z > p.b) p.heading = Math.PI;
      if (p.z < p.a) p.heading = 0;
      p.moving = true;
      continue;
    }
    const dirX = Math.sign(to.x - from.x);
    const targetX = p.a === 0 ? to.x + 0.4 * dirX : from.x - 0.4 * dirX;
    if (!p.moving && pedestrianWalk && phaseSeconds < WALK_SECONDS - 3) p.moving = true;
    if (p.moving) {
      const d = targetX - p.x;
      const mv = Math.sign(d) * Math.min(Math.abs(d), p.speed * step);
      p.x += mv;
      p.heading = d < 0 ? -Math.PI / 2 : Math.PI / 2;
      if (Math.abs(targetX - p.x) < 0.01) {
        p.moving = false;
        p.a = 1 - p.a;
      }
    }
  }
}
