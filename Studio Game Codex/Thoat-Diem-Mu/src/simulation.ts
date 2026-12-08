import { roads } from "./district1.json";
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
export type MissionPhase = "home" | "blindSpot" | "district" | "school" | "complete";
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
  phase: MissionPhase;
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
const PASTEUR_EXIT = { x: 18, z: 3 };
const DONG_KHOI = { x: 174.23, z: 2.2 };
const SCHOOL = { x: 295, z: -6.2 };
const SCENARIO_APPROACH_Z = 31;
const STREET_WAYS = [1239028499, 1278461435, 329878181];
const streetLine = roads
  .filter(({ id }) => STREET_WAYS.includes(id))
  .flatMap(({ points }) => points)
  .sort(([a], [b]) => a - b)
  .filter(([x], index, list) => index === 0 || x !== list[index - 1][0]);

export const WORLD = {
  home: HOME,
  wait: WAIT,
  junction: { x: 3, z: 0 },
  pasteurExit: PASTEUR_EXIT,
  dongKhoi: DONG_KHOI,
  school: SCHOOL,
  phonePullout: { x: 5.1, z: 28 },
  route: [
    HOME, { x: 3, z: SCENARIO_APPROACH_Z }, WAIT, { x: 3, z: 7 }, { x: 4.2, z: 4.2 }, { x: 7, z: 3 },
    PASTEUR_EXIT, { x: 90, z: 2.6 }, DONG_KHOI, { x: 235, z: 0.8 }, SCHOOL,
  ],
  roadHalfWidth: 6,
  edge: { west: -65, east: 340, north: -31, south: 55 },
  northStopLine: 10.7,
  eastStopLine: -10.7,
};

export function roadCenterZ(x: number) {
  const next = streetLine.findIndex(([east]) => east >= x);
  if (next < 0) return streetLine.at(-1)![1];
  if (next === 0) return streetLine[0][1];
  const [x0, z0] = streetLine[next - 1];
  const [x1, z1] = streetLine[next];
  return z0 + (z1 - z0) * (x - x0) / (x1 - x0);
}

export const VEHICLES = {
  bicycle: { label: "Xe đạp", role: "Học sinh", maxSpeed: 5.7, acceleration: 2.1, braking: 6.9, coasting: 1, maxSteer: 1.7, radius: 0.38 },
  scooter: { label: "Xe tay ga", role: "Người trưởng thành", maxSpeed: 8.1, acceleration: 2.8, braking: 8.2, coasting: 1.2, maxSteer: 1.65, radius: 0.48 },
} as const;

export const FIXED_STEP = 1 / 60;
export const DATA_VERSION = `slice-3+${SPEC_VERSION}`;
export const TRUCK_SPEC = VISION_VEHICLES["xe-tai"];

const TUNING = {
  replayTickInterval: 6,
  replayMaxFrames: 4201,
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
  truckSpeed: 3.1,
  truckExitSpeed: 6.5,
  truckGoneX: 70,
  trafficSpeed: 6,
  trafficLaneZ: -2.65,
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

type RidePhase = Exclude<MissionPhase, "complete">;

const missionSteps: {
  id: RidePhase;
  label: string;
  title: string;
  subtitle: string;
  firstSegment: number;
  lastSegment: number;
}[] = [
  { id: "home", label: "Rời nhà", title: "Xuất phát từ nhà", subtitle: "Đi thẳng về phía giao lộ Pasteur × Lý Tự Trọng.", firstSegment: 0, lastSegment: 0 },
  { id: "blindSpot", label: "Qua giao lộ Pasteur", title: "Quan sát xe tải rẽ phải", subtitle: "Giữ khoảng cách, đợi xe tải rẽ xong và quan sát đèn trước khi rẽ phải vào Lý Tự Trọng.", firstSegment: 1, lastSegment: 5 },
  { id: "district", label: "Qua đường Đồng Khởi", title: "Đi tiếp trên đường Lý Tự Trọng", subtitle: "Giữ hướng đi thẳng qua giao lộ Đồng Khởi.", firstSegment: 6, lastSegment: 7 },
  { id: "school", label: "Dừng tại cổng trường", title: "Đến cổng trường Trần Đại Nghĩa", subtitle: "Giảm tốc rồi dừng hẳn trong ô đón trả trước cổng trường.", firstSegment: 8, lastSegment: 9 },
];

const distanceAfterWaypoint = WORLD.route.map(() => 0);
for (let index = WORLD.route.length - 2; index >= 0; index--) {
  distanceAfterWaypoint[index] =
    distanceAfterWaypoint[index + 1] + distanceTo(WORLD.route[index], WORLD.route[index + 1]);
}

function remainingAlongRoute(player: Point, firstSegment: number, lastSegment: number) {
  let nearest = Infinity;
  let remaining = Infinity;
  for (let index = firstSegment; index <= lastSegment; index++) {
    const a = WORLD.route[index];
    const b = WORLD.route[index + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const progress = clamp(((player.x - a.x) * dx + (player.z - a.z) * dz) / (dx * dx + dz * dz), 0, 1);
    const projected = { x: a.x + progress * dx, z: a.z + progress * dz };
    const lateral = distanceTo(player, projected);
    if (lateral < nearest) {
      nearest = lateral;
      remaining = distanceAfterWaypoint[index + 1] + (1 - progress) * Math.hypot(dx, dz) + lateral;
    }
  }
  return remaining;
}

export function getMission(state: Simulation) {
  const complete = state.phase === "complete";
  const current = complete ? missionSteps.length : missionSteps.findIndex(({ id }) => id === state.phase);
  const goal = missionSteps[current];
  return {
    phase: state.phase,
    title: goal?.title ?? "Đã đến trường",
    subtitle: goal?.subtitle ?? "Bạn đã dừng đúng vị trí trước cổng trường.",
    steps: missionSteps.map(({ id, label }, index) => ({
      id,
      label,
      state: index < current ? "done" as const : index === current ? "current" as const : "pending" as const,
    })),
    remainingDistance: complete ? 0 : remainingAlongRoute(state.player, goal.firstSegment, goal.lastSegment),
  };
}

function nextMissionPhase(state: Simulation, player: MovingPose, stopped: boolean): MissionPhase {
  switch (state.phase) {
    case "home":
      return player.z <= SCENARIO_APPROACH_Z && Math.abs(player.x) < WORLD.roadHalfWidth ? "blindSpot" : state.phase;
    case "blindSpot":
      return state.player.x < PASTEUR_EXIT.x && player.x >= PASTEUR_EXIT.x ? "district" : state.phase;
    case "district":
      return state.player.x < DONG_KHOI.x && player.x >= DONG_KHOI.x ? "school" : state.phase;
    case "school":
      return stopped && distanceTo(player, SCHOOL) <= TUNING.schoolRadius ? "complete" : state.phase;
    case "complete":
      return state.phase;
  }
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
  const stopAt = WORLD.eastStopLine - TUNING.trafficHalfLength;
  const ahead = previous.x + TUNING.trafficSpeed * FIXED_STEP;
  // Xe đã qua vạch tiếp tục đi hết giao lộ khi đèn đổi.
  const x = signal === "eastGreen" || previous.x > stopAt ? ahead : Math.min(stopAt, ahead);
  const z = roadCenterZ(x) + TUNING.trafficLaneZ;
  if (x > WORLD.edge.east + 4) {
    const nextX = WORLD.edge.west - 4;
    return { ...previous, x: nextX, z: roadCenterZ(nextX) + TUNING.trafficLaneZ, heading: Math.PI / 2, speed: 0 };
  }
  return {
    ...previous,
    x, z,
    heading: x === previous.x ? previous.heading : Math.atan2(x - previous.x, previous.z - z),
    speed: (x - previous.x) / FIXED_STEP,
  };
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function canDrive(point: Point) {
  return point.x >= WORLD.edge.west && point.x <= WORLD.edge.east &&
    point.z >= WORLD.edge.north && point.z <= WORLD.edge.south &&
    (Math.abs(point.x) < WORLD.roadHalfWidth || Math.abs(point.z - roadCenterZ(point.x)) < WORLD.roadHalfWidth);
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

function frameOf({ time, phase, player, truck, traffic, signal, risk }: ReplayFrame): ReplayFrame {
  return { time, phase, player, truck, traffic, signal, risk };
}

export function createSimulation(vehicle: VehicleId = "bicycle", seed = 42): Simulation {
  const normalizedSeed = seed >>> 0;
  const noise = ((Math.imul(normalizedSeed ^ (normalizedSeed >>> 16), 1664525) + 1013904223) >>> 0) / 2 ** 32;
  const trafficStartX = -56 + 4 * noise;
  const initial: Simulation = {
    seed: normalizedSeed,
    vehicle,
    stage: "ride",
    phase: "home",
    time: 0,
    tickIndex: 0,
    player: { ...WORLD.home, heading: 0, speed: 0 },
    truck: truckAt(0, false),
    truckTravel: 0,
    signal: signalAt(0),
    traffic: [{ id: "cross-car", x: trafficStartX, z: roadCenterZ(trafficStartX) + TUNING.trafficLaneZ, heading: Math.PI / 2, speed: 0 }],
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
  const trigger = state.phase === "blindSpot" && state.player.z >= -WORLD.roadHalfWidth &&
    state.player.z <= SCENARIO_APPROACH_Z && Math.abs(state.player.x) < WORLD.roadHalfWidth;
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
  const phase = contact ? state.phase : nextMissionPhase(state, player, stopped);
  const stage: Stage = contact ? "collision" : phase === "complete" ? "arrived" : "ride";
  const crossedNorthRed = signal === "eastGreen" && state.player.z >= WORLD.northStopLine &&
    player.z < WORLD.northStopLine && Math.abs(player.x) < TUNING.intersectionLimit;
  const safePause = truck.signal && stopped && distanceTo(player, WORLD.wait) <= 4;
  const next: Simulation = {
    ...state,
    time, tickIndex, player, truck, traffic, signal, risk, stage, phase, truckTravel, contact,
    distance: state.distance + distanceTo(state.player, player),
    blindSeconds: state.blindSeconds + (inBlindSpot ? FIXED_STEP : 0),
    sweepSeconds: state.sweepSeconds + (inSweep ? FIXED_STEP : 0),
    safetyWaited: state.safetyWaited || safePause,
    redLightCrossed: state.redLightCrossed || crossedNorthRed,
  };
  if (stage === "ride" && phase === state.phase && tickIndex % TUNING.replayTickInterval !== 0) return next;
  const samples = state.replay.length === TUNING.replayMaxFrames ? state.replay.slice(1) : state.replay;
  return { ...next, replay: [...samples, frameOf(next)] };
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
