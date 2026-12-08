import zoneData from "./vision/data/zones.json";
import { SPEC_VERSION, VISION_VEHICLES } from "./vision/specs";
import { minTurnRadius, sweep } from "./vision/sweep";

export type Point = { x: number; z: number };
type TruckLocalPoint = { u: number; v: number };

/** heading = 0 hướng -z, tăng theo chiều kim đồng hồ về phía +x. */
export type Pose = Point & { heading: number };
export type MovingPose = Pose & { speed: number };
export type VehicleId = "bicycle" | "scooter";
export type Stage = "ride" | "arrived" | "collision";
export type Risk = "clear" | "approach" | "blind" | "sweep" | "collision";
export type Signal = "northGreen" | "eastGreen";
export type TruckStatus = "waiting" | "approaching" | "turning" | "leaving" | "gone";
export type TruckPose = MovingPose & { signal: boolean; status: TruckStatus };
export type TrafficVehicle = MovingPose & { id: string };

export interface Controls {
  throttle: number;
  brake: boolean;
  steer: number;
}

export interface ReplayFrame {
  time: number;
  player: MovingPose;
  truck: TruckPose;
  traffic: TrafficVehicle[];
  signal: Signal;
  risk: Risk;
}

export interface Simulation extends ReplayFrame {
  seed: number;
  vehicle: VehicleId;
  stage: Stage;
  tickIndex: number;
  truckTravel: number;
  distance: number;
  blindSeconds: number;
  sweepSeconds: number;
  safetyWaited: boolean;
  redLightCrossed: boolean;
  contact: "truck" | "traffic" | null;
  replay: ReplayFrame[];
}

const HOME = { x: 3, z: 44 };
const WAIT = { x: 3, z: 25 };
const SCHOOL = { x: 46, z: 3 };

export const WORLD = {
  home: HOME,
  wait: WAIT,
  junction: { x: 3, z: 0 },
  school: SCHOOL,
  phonePullout: { x: 5.1, z: 28 },
  route: [HOME, WAIT, { x: 3, z: 7 }, { x: 4.2, z: 4.2 }, { x: 7, z: 3 }, SCHOOL],
  roadHalfWidth: 6,
  edge: { west: -38, east: 59, north: -31, south: 55 },
  northStopLine: 10.7,
  eastStopLine: 10.7,
};

export const VEHICLES = {
  bicycle: { label: "Xe đạp", role: "Học sinh", maxSpeed: 5.7, acceleration: 2.1, braking: 6.9, coasting: 1, maxSteer: 1.7, radius: 0.38 },
  scooter: { label: "Xe tay ga", role: "Người trưởng thành", maxSpeed: 8.1, acceleration: 2.8, braking: 8.2, coasting: 1.2, maxSteer: 1.65, radius: 0.48 },
} as const;

export const FIXED_STEP = 1 / 60;
export const DATA_VERSION = `slice-2+${SPEC_VERSION}`;
export const TRUCK_SPEC = VISION_VEHICLES["xe-tai"];

const TUNING = {
  replayTickInterval: 6,
  replayMaxFrames: 2401,
  stopSpeed: 0.12,
  schoolRadius: 2.6,
  safeStopRadius: 2.2,
  pulloutRadius: 1.15,
  intersectionLimit: 6,
  signalPeriod: 24,
  eastGreenSeconds: 6,
  truckLaneX: 1.15,
  truckExitZ: 3.2,
  truckStartNoseZ: 12,
  truckTriggerZ: 31,
  truckSpeed: 3.1,
  truckExitSpeed: 6.5,
  truckGoneX: 70,
  trafficSpeed: 6,
  trafficHalfWidth: 0.96,
  trafficHalfLength: 2.05,
};

const truckLength = TRUCK_SPEC.dims.length.v;
const truckHalfWidth = TRUCK_SPEC.dims.width.v / 2;
const rearAxleToFront = TRUCK_SPEC.kinematics.wheelbase.v + TRUCK_SPEC.kinematics.frontOverhang.v;
const turnRadius = minTurnRadius(TRUCK_SPEC);
const turnCenter = { x: TUNING.truckLaneX + turnRadius, z: TUNING.truckExitZ + turnRadius };
const rearAxleStartZ = TUNING.truckStartNoseZ + rearAxleToFront;
const approachLength = rearAxleStartZ - turnCenter.z;
const turnLength = turnRadius * Math.PI / 2;
const turningDistance = approachLength + turnLength;
const blindZones: { zone: string; outer: TruckLocalPoint[][]; holes: TruckLocalPoint[][] }[] = zoneData.vehicles["xe-tai"];

function distanceTo(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

function localToWorld(pose: Pose, u: number, v: number): Point {
  const sin = Math.sin(pose.heading);
  const cos = Math.cos(pose.heading);
  return { x: pose.x + u * cos + v * sin, z: pose.z + u * sin - v * cos };
}

export function toTruckLocal(pose: Pose, point: Point) {
  const dx = point.x - pose.x;
  const dz = point.z - pose.z;
  const sin = Math.sin(pose.heading);
  const cos = Math.cos(pose.heading);
  return { u: dx * cos + dz * sin, v: dx * sin - dz * cos };
}

/** Quỹ đạo cầu sau trong game dùng đúng bán kính động học của phép tính vùng quét. */
function truckAt(travel: number, engaged: boolean): TruckPose {
  const arcDistance = Math.max(0, Math.min(turnLength, travel - approachLength));
  const heading = arcDistance / turnRadius;
  const afterTurn = Math.max(0, travel - turningDistance);
  const axle = {
    x: turnCenter.x - turnRadius * Math.cos(heading) + afterTurn,
    z: turnCenter.z - turnRadius * Math.sin(heading) + Math.max(0, approachLength - travel),
    heading,
  };
  const nose = localToWorld(axle, 0, rearAxleToFront);
  const status: TruckStatus =
    nose.x >= TUNING.truckGoneX ? "gone" :
    travel >= turningDistance ? "leaving" :
    travel >= approachLength ? "turning" :
    engaged ? "approaching" : "waiting";
  const speed = !engaged || status === "gone" ? 0 : status === "leaving" ? TUNING.truckExitSpeed : TUNING.truckSpeed;
  return { ...nose, heading, status, signal: travel < turningDistance, speed };
}

const swept = sweep(TRUCK_SPEC, "re-phai", { radius: turnRadius, cell: 0.35, ds: 0.045 });
const sweepAlignment = { x: TUNING.truckLaneX, z: turnCenter.z + swept.center.y };
const sweptCells: Point[] = [];
for (let i = 0; i < swept.cells.length; i++) {
  if (swept.cells[i] < 2) continue;
  sweptCells.push({
    x: sweepAlignment.x + swept.x0 + (i % swept.nx + 0.5) * swept.cell,
    z: sweepAlignment.z - swept.y0 - (Math.floor(i / swept.nx) + 0.5) * swept.cell,
  });
}

export function getZones(truck: Pose) {
  return {
    blind: blindZones.map(({ zone, outer, holes }) => ({
      zone,
      outer: outer.map((ring) => ring.map(({ u, v }) => localToWorld(truck, u, v))),
      holes: holes.map((ring) => ring.map(({ u, v }) => localToWorld(truck, u, v))),
    })),
    sweep: { cells: sweptCells, cellSize: swept.cell },
  };
}

function inRing(point: TruckLocalPoint, ring: TruckLocalPoint[]) {
  let inside = false;
  for (let current = 0, previous = ring.length - 1; current < ring.length; previous = current++) {
    const a = ring[current];
    const b = ring[previous];
    if ((a.v > point.v) !== (b.v > point.v) &&
        point.u < a.u + (b.u - a.u) * (point.v - a.v) / (b.v - a.v)) inside = !inside;
  }
  return inside;
}

function isBlind(player: Point, truck: TruckPose) {
  const local = toTruckLocal(truck, player);
  return blindZones.some(({ outer, holes }) =>
    outer.some((ring) => inRing(local, ring)) && !holes.some((ring) => inRing(local, ring)),
  );
}

function isSwept(player: Point) {
  const col = Math.floor((player.x - sweepAlignment.x - swept.x0) / swept.cell);
  const row = Math.floor((sweepAlignment.z - player.z - swept.y0) / swept.cell);
  return col >= 0 && col < swept.nx && row >= 0 && row < swept.ny && swept.cells[row * swept.nx + col] >= 2;
}

function overlaps(pose: Pose, point: Point, width: number, from: number, to: number, radius: number) {
  const { u, v } = toTruckLocal(pose, point);
  const du = Math.max(0, Math.abs(u) - width);
  const dv = Math.max(0, from - v, v - to);
  return du * du + dv * dv <= radius * radius;
}

function signalAt(time: number): Signal {
  return time % TUNING.signalPeriod < TUNING.eastGreenSeconds ? "eastGreen" : "northGreen";
}

function trafficAt(previous: TrafficVehicle, signal: Signal) {
  if (previous.x < WORLD.edge.west - 2) {
    return { ...previous, x: WORLD.edge.east + 4, speed: 0 };
  }
  const stopAt = WORLD.eastStopLine + TUNING.trafficHalfLength;
  if (signal === "eastGreen" || previous.x < stopAt) {
    return { ...previous, x: previous.x - TUNING.trafficSpeed * FIXED_STEP, speed: TUNING.trafficSpeed };
  }
  // Stop with the nose before the stop line, leaving room for the truck to turn.
  const x = Math.max(stopAt, previous.x - TUNING.trafficSpeed * FIXED_STEP);
  return {
    ...previous,
    x,
    speed: (previous.x - x) / FIXED_STEP,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function canDrive(point: Point) {
  return point.x >= WORLD.edge.west && point.x <= WORLD.edge.east &&
    point.z >= WORLD.edge.north && point.z <= WORLD.edge.south &&
    (Math.abs(point.x) < WORLD.roadHalfWidth || Math.abs(point.z) < WORLD.roadHalfWidth);
}

function movePlayer(player: MovingPose, controls: Controls, vehicle: VehicleId): MovingPose {
  const v = VEHICLES[vehicle];
  const throttle = clamp(controls.throttle, 0, 1);
  const acceleration = controls.brake ? -v.braking : throttle > 0 ? throttle * v.acceleration : -v.coasting;
  const speed = clamp(player.speed + acceleration * FIXED_STEP, 0, v.maxSpeed);
  const steer = clamp(controls.steer, -1, 1);
  const heading = player.heading + steer * v.maxSteer * Math.min(1, speed / 2) * FIXED_STEP;
  const point = localToWorld({ ...player, heading }, 0, speed * FIXED_STEP);
  return canDrive(point) ? { ...point, heading, speed } : { ...player, heading, speed: 0 };
}

function frameOf({ time, player, truck, traffic, signal, risk }: ReplayFrame): ReplayFrame {
  return { time, player, truck, traffic, signal, risk };
}

export function createSimulation(vehicle: VehicleId = "bicycle", seed = 42): Simulation {
  const normalizedSeed = seed >>> 0;
  const noise = ((Math.imul(normalizedSeed ^ (normalizedSeed >>> 16), 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const initial: Simulation = {
    seed: normalizedSeed,
    vehicle,
    stage: "ride",
    time: 0,
    tickIndex: 0,
    player: { ...WORLD.home, heading: 0, speed: 0 },
    truck: truckAt(0, false),
    truckTravel: 0,
    signal: signalAt(0),
    traffic: [{ id: "cross-car", x: 23 + 7 * noise, z: -3, heading: -Math.PI / 2, speed: 0 }],
    risk: "clear",
    distance: 0,
    blindSeconds: 0,
    sweepSeconds: 0,
    safetyWaited: false,
    redLightCrossed: false,
    contact: null,
    replay: [],
  };
  return { ...initial, replay: [frameOf(initial)] };
}

export function canUsePhone(state: Simulation) {
  if (state.player.speed > TUNING.stopSpeed || state.stage === "collision") return false;
  return distanceTo(state.player, WORLD.home) <= TUNING.safeStopRadius ||
    distanceTo(state.player, WORLD.school) <= TUNING.schoolRadius ||
    distanceTo(state.player, WORLD.phonePullout) <= TUNING.pulloutRadius;
}

export function tick(state: Simulation, controls: Controls): Simulation {
  if (state.stage !== "ride") return state;

  const tickIndex = state.tickIndex + 1;
  const time = tickIndex * FIXED_STEP;
  const signal = signalAt(time);
  const player = movePlayer(state.player, controls, state.vehicle);
  const traffic = state.traffic.map((vehicle) => trafficAt(vehicle, signal));
  const trigger = state.player.z <= TUNING.truckTriggerZ && state.player.x > 0 && state.player.x < WORLD.roadHalfWidth;
  const truckEngaged = state.truckTravel > 0 || (trigger && signal === "northGreen");
  const truckSpeed = truckEngaged && state.truck.status === "waiting" ? TUNING.truckSpeed : state.truck.speed;
  const truckTravel = state.truckTravel + truckSpeed * FIXED_STEP;
  const truck = truckAt(truckTravel, truckEngaged);
  const riderRadius = VEHICLES[state.vehicle].radius;
  const atTruck = truck.status !== "gone" && Math.hypot(player.x - truck.x, player.z - truck.z) < 21;
  const hitTruck = atTruck && overlaps(truck, player, truckHalfWidth, -truckLength, 0, riderRadius);
  const hitTraffic = traffic.some((car) =>
    overlaps(car, player, TUNING.trafficHalfWidth, -TUNING.trafficHalfLength, TUNING.trafficHalfLength, riderRadius),
  );
  const contact = hitTruck ? "truck" : hitTraffic ? "traffic" : null;
  const inBlindSpot = atTruck && isBlind(player, truck);
  const inSweep = truck.signal && isSwept(player);
  const risk: Risk = contact ? "collision" : inSweep ? "sweep" : inBlindSpot ? "blind" : atTruck && truck.signal ? "approach" : "clear";
  const stopped = player.speed <= TUNING.stopSpeed;
  const stage: Stage = contact ? "collision" : stopped && distanceTo(player, WORLD.school) <= TUNING.schoolRadius ? "arrived" : "ride";
  const crossedNorthRed = signal === "eastGreen" && state.player.z >= WORLD.northStopLine &&
    player.z < WORLD.northStopLine && Math.abs(player.x) < TUNING.intersectionLimit;
  const safePause = truck.signal && stopped && distanceTo(player, WORLD.wait) <= 4;
  const next: Simulation = {
    ...state,
    time, tickIndex, player, truck, traffic, signal, risk, stage, truckTravel, contact,
    distance: state.distance + distanceTo(state.player, player),
    blindSeconds: state.blindSeconds + (inBlindSpot ? FIXED_STEP : 0),
    sweepSeconds: state.sweepSeconds + (inSweep ? FIXED_STEP : 0),
    safetyWaited: state.safetyWaited || safePause,
    redLightCrossed: state.redLightCrossed || crossedNorthRed,
  };
  if (stage === "ride" && tickIndex % TUNING.replayTickInterval !== 0) return next;
  return { ...next, replay: [...state.replay.slice(-(TUNING.replayMaxFrames - 1)), frameOf(next)] };
}

export function getAnalysis(state: Simulation) {
  const hasRisk = state.blindSeconds >= FIXED_STEP || state.sweepSeconds >= FIXED_STEP;
  const title = state.stage === "collision" ? "Dừng mô phỏng để xem lại" :
    state.stage === "arrived" ? "Đã đến trường" : "Phân tích hành trình";
  const summary = state.contact === "truck" ? "Xe của bạn chạm vào thân xe tải trong mô phỏng." :
    state.contact === "traffic" ? "Xe của bạn chạm vào ô tô đi ngang ngã tư." :
    state.safetyWaited && !hasRisk ? "Bạn đã dừng trước giao lộ và giữ khoảng cách khi xe tải rẽ." :
    hasRisk ? "Hành trình có lúc đi vào điểm mù hoặc vùng thân xe tải quét qua khi rẽ." :
    "Chưa ghi nhận thời gian trong điểm mù hoặc vùng quét.";
  return {
    title, summary,
    advice: [
      "Giảm tốc và giữ khoảng cách phía sau xe tải đang bật xi nhan. Chờ xe rẽ xong trước khi đi tiếp.",
      "Quan sát riêng vùng tài xế không nhìn thấy và vùng thân xe sẽ đi qua khi rẽ. Hai vùng có thể chồng lên nhau.",
      ...(state.redLightCrossed ? ["Ở lượt này bạn đã vượt vạch khi tín hiệu hướng đi đang đỏ. Hãy dừng trước vạch và đợi đèn xanh."] : []),
    ],
    blindSeconds: state.blindSeconds,
    sweepSeconds: state.sweepSeconds,
    safetyWaited: state.safetyWaited,
    distance: state.distance,
    duration: state.time,
  };
}
