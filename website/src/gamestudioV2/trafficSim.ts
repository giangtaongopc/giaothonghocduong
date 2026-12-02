/** Traffic V2 tối giản, tất định: không dùng Math.random và không phụ thuộc React/Three. */
export interface V2TrafficVehicle { id: number; x: number; z: number; speed: number; direction: 1 | -1 }
export interface V2Traffic { vehicles: V2TrafficVehicle[]; time: number }

function next(seed: number): number { return (Math.imul(seed, 1664525) + 1013904223) >>> 0; }
export function createTraffic(seed: number, count = 4): V2Traffic {
  let s = seed >>> 0;
  const vehicles: V2TrafficVehicle[] = [];
  for (let i = 0; i < count; i++) { s = next(s); vehicles.push({ id: i, x: (s % 2 ? -1 : 1) * (3.3 + (s % 15) / 10), z: ((s >>> 8) % 18) - 9, speed: 1.1 + ((s >>> 16) % 8) / 10, direction: s % 2 ? 1 : -1 }); }
  return { vehicles, time: 0 };
}
export function stepTraffic(sim: V2Traffic, dt: number): void {
  const step = Math.max(0, Math.min(0.1, dt)); sim.time += step;
  for (const v of sim.vehicles) { v.z += v.speed * v.direction * step; if (v.z > 11) v.z = -11; else if (v.z < -11) v.z = 11; }
}
