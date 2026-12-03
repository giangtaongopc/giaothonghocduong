import { pedestrianSignalAt, SIGNAL_CYCLE_SECONDS, WALK_SECONDS } from "../signalSim";
import { RIDE, SLICE } from "./slice";

/**
 * Dòng xe theo làn trên làn phía Tây Nguyễn Huệ (V8.8): tất định theo seed, xe theo xe, dừng trước vạch khi đèn xe đỏ/vàng.
 * Thuần TypeScript – React/Three chỉ đọc vị trí để vẽ. Chiều chạy −Z.
 */
export type VehicleKind = "motorbike" | "car" | "bus";
export type CarLight = "green" | "yellow" | "red";

export interface StreetVehicle {
  id: number;
  kind: VehicleKind;
  lane: number;
  x: number;
  z: number;
  speed: number;
  cruise: number;
  length: number;
  color: number;
}

export interface StreetTraffic {
  time: number;
  seed: number;
  spawned: number;
  vehicles: StreetVehicle[];
  nextSpawn: number[];
}

/**
 * Pha đèn xe suy ra từ pha người đi bộ (cùng chu kỳ 18 s): người đi bộ xanh ⇒ xe đỏ; 2 s đỏ chung sau pha đi bộ;
 * xe xanh; 2 s vàng; rồi 2 s đỏ chung trước pha đi bộ kế tiếp (để xe đã vượt vàng kịp ra khỏi lối qua đường).
 */
export const ALL_RED_SECONDS = 2;
export const YELLOW_SECONDS = 2;
export function carLightAt(t: number): CarLight {
  const phase = pedestrianSignalAt(t).phaseSeconds;
  if (phase < WALK_SECONDS + ALL_RED_SECONDS) return "red";
  if (phase >= SIGNAL_CYCLE_SECONDS - ALL_RED_SECONDS) return "red";
  if (phase >= SIGNAL_CYCLE_SECONDS - ALL_RED_SECONDS - YELLOW_SECONDS) return "yellow";
  return "green";
}

/** Đèn xe tại vạch dừng thứ hai (đoạn chạy xe gắn máy) – cùng chu kỳ, lệch pha MINH HỌA. */
export function routeLightAt(t: number): CarLight {
  return carLightAt(t + RIDE.lightOffset);
}

/** Các vạch dừng trên làn (xe chạy −Z): vạch của lối qua đường nhiệm vụ và vạch của đèn thứ hai. */
export const STOP_LINES: readonly { z: number; light: (t: number) => CarLight }[] = [
  { z: SLICE.stopLineZ, light: carLightAt },
  { z: RIDE.stopLineZ, light: routeLightAt },
];

/** Vật cản trên làn mà dòng xe phải đi sau (xe của người chơi khi đang chạy trên làn). */
export interface TrafficObstacle {
  x: number;
  z: number;
  halfW: number;
  length: number;
}

const LEN: Record<VehicleKind, number> = { motorbike: 1.9, car: 4.4, bus: 10.5 };
const CRUISE: Record<VehicleKind, number> = { motorbike: 8.5, car: 8.0, bus: 6.5 };
const GAP = 2.2;
const ACCEL = 2.4;
const BRAKE = 5.5;

function lcg(s: number): number {
  return (Math.imul(s >>> 0, 1664525) + 1013904223) >>> 0;
}

export function createStreetTraffic(seed: number): StreetTraffic {
  let s = seed >>> 0;
  const nextSpawn = SLICE.westLanes.map((_, i) => {
    s = lcg(s + i);
    return (s % 1000) / 250; // 0–4 s
  });
  const sim: StreetTraffic = { time: 0, seed: s, spawned: 0, vehicles: [], nextSpawn };
  // dòng xe ban đầu đã trải trên đường để cảnh không trống
  for (let lane = 0; lane < SLICE.westLanes.length; lane++) {
    for (let z = SLICE.traffic.spawnZ - 8; z > SLICE.traffic.despawnZ + 20; z -= 28 + lane * 9) {
      if (z > SLICE.crosswalk.from.z - 14 && z < SLICE.stopLineZ + 9) continue; // lúc đầu đèn xe đỏ: không đặt xe sát/trên lối qua đường
      spawn(sim, lane, z);
    }
  }
  return sim;
}

function spawn(sim: StreetTraffic, lane: number, z: number): void {
  sim.seed = lcg(sim.seed);
  const r = sim.seed % 100;
  // xe buýt chạy làn giữa: làn sát mép ngoài để trống chỗ cho xe gắn máy của người chơi ra/vào lề (03/12)
  const kind: VehicleKind = lane === 1 && r < 12 ? "bus" : r < 62 ? "motorbike" : "car";
  sim.vehicles.push({
    id: sim.spawned++,
    kind,
    lane,
    x: SLICE.westLanes[lane] + (kind === "motorbike" ? ((sim.seed >>> 8) % 100) / 100 - 0.5 : 0),
    z,
    speed: CRUISE[kind] * 0.8,
    cruise: CRUISE[kind] * (0.85 + ((sim.seed >>> 16) % 30) / 100),
    length: LEN[kind],
    color: (sim.seed >>> 4) % 8,
  });
}

export function stepStreetTraffic(sim: StreetTraffic, dt: number, obstacles: readonly TrafficObstacle[] = []): void {
  const step = Math.max(0, Math.min(0.1, dt));
  sim.time += step;
  const lights = STOP_LINES.map((s) => s.light(sim.time));
  for (let lane = 0; lane < SLICE.westLanes.length; lane++) {
    const inLane = sim.vehicles.filter((v) => v.lane === lane).sort((a, b) => a.z - b.z); // đầu hàng (z nhỏ) trước
    for (let i = 0; i < inLane.length; i++) {
      const v = inLane[i];
      const front = v.z - v.length / 2;
      let limit = Infinity; // quãng đường còn được đi
      if (i > 0) {
        const lead = inLane[i - 1];
        limit = Math.min(limit, front - (lead.z + lead.length / 2) - GAP);
      }
      // vạch dừng gần nhất phía trước
      let k = -1;
      for (let j = 0; j < STOP_LINES.length; j++) if (front - STOP_LINES[j].z > -0.5 && (k < 0 || STOP_LINES[j].z > STOP_LINES[k].z)) k = j;
      if (k >= 0) {
        const light = lights[k];
        const toStop = front - STOP_LINES[k].z;
        if (light !== "green") {
          const braking = (v.speed * v.speed) / (2 * BRAKE);
          if (light === "red" || toStop > braking + 1) limit = Math.min(limit, toStop);
        }
      }
      // xe người chơi phía trước trên cùng vệt bánh: đi sau, giữ khoảng cách
      for (const o of obstacles)
        if (o.z < v.z && Math.abs(v.x - o.x) < vehicleHalfWidth(v.kind) + o.halfW - 0.1) limit = Math.min(limit, front - (o.z + o.length / 2) - GAP);
      const want = Math.max(0, Math.min(v.cruise, Math.sqrt(Math.max(0, 2 * BRAKE * 0.8 * Math.max(0, limit)))));
      v.speed = want > v.speed ? Math.min(want, v.speed + ACCEL * step) : Math.max(want, v.speed - BRAKE * 1.6 * step);
      v.z -= Math.min(v.speed * step, Math.max(0, limit));
    }
    sim.nextSpawn[lane] -= step;
    const last = inLane[inLane.length - 1];
    const clear = !last || last.z + last.length / 2 < SLICE.traffic.spawnZ - 6;
    if (sim.nextSpawn[lane] <= 0 && clear) {
      spawn(sim, lane, SLICE.traffic.spawnZ);
      sim.seed = lcg(sim.seed);
      sim.nextSpawn[lane] = 2.2 + (sim.seed % 1000) / 220;
    }
  }
  sim.vehicles = sim.vehicles.filter((v) => v.z > SLICE.traffic.despawnZ);
}

/** Khoảng cách từ người tới thân xe (hình chữ nhật dọc làn). */
export function vehicleHalfWidth(kind: VehicleKind): number {
  return kind === "motorbike" ? 0.45 : kind === "bus" ? 1.3 : 0.95;
}

export function distanceToVehicle(x: number, z: number, v: StreetVehicle): number {
  const halfW = vehicleHalfWidth(v.kind);
  const dx = Math.max(0, Math.abs(x - v.x) - halfW);
  const dz = Math.max(0, Math.abs(z - v.z) - v.length / 2);
  return Math.hypot(dx, dz);
}

export type StreetSafety = "near_vehicle" | "collision" | null;

/** Nguy cơ với người ở (x, z): va chạm khi chạm thân xe; "gần" khi xe đang chạy tới trong vùng 6 m. */
export function streetSafety(x: number, z: number, vehicles: readonly StreetVehicle[]): StreetSafety {
  let near = false;
  for (const v of vehicles) {
    const d = distanceToVehicle(x, z, v);
    if (d < 0.15) return "collision";
    if (d < 1.2 || (d < 6 && v.speed > 0.5 && v.z > z)) near = true; // xe đứng chờ đèn cách > 1,2 m không tính
  }
  return near ? "near_vehicle" : null;
}

/** Lối qua đường có xe đang chạy qua hoặc xe đã vượt vạch dừng chưa? (để chấm quyết định qua đường) */
export function crosswalkThreat(vehicles: readonly StreetVehicle[]): StreetSafety {
  for (const v of vehicles) {
    const front = v.z - v.length / 2;
    const rear = v.z + v.length / 2;
    if (rear < SLICE.crosswalk.from.z - 2.5 || v.speed <= 0.3) continue; // đã qua hẳn lối qua đường hoặc đang đứng
    const toStop = front - SLICE.stopLineZ;
    const braking = (v.speed * v.speed) / (2 * BRAKE);
    if (toStop < 0 || braking > toStop + 0.3) return "near_vehicle"; // đã vượt vạch, hoặc không kịp dừng trước vạch
  }
  return null;
}
