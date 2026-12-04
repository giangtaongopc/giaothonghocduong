// nối loader của three vào thanh tải thật TRƯỚC mọi lệnh preload bên dưới
import "./intro/threeLoadHook";
import { Suspense, useCallback, useEffect, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { AVATARS, START_OPTIONS, V2_LOBBY, initialPreparation } from "./lobbyModel";
import type { StartOptionId } from "./lobbyModel";
import { stepActor, type V2Actor, type V2Input } from "./walkSim";
import { checkPreparation } from "./prepareMission";
import { OBSERVATION_POINT, reachedObservation } from "./objectives";
import { pedestrianSignalAt, type SignalState } from "./signalSim";
import { assessCrossing, type CrossingChoice } from "./crossingDecision";
import { movementSpeed } from "./movementProfile";
import { StudentCharacter, preloadCharacters } from "./character/StudentCharacter";
import type { CharacterClip, CharacterModel } from "./assets/registry";
import { NguyenHueScene } from "./environment/NguyenHueScene";
import { TouchJoystick, useTouchDevice } from "./hud/TouchJoystick";
import { BikeModel, createBikeDrive, preloadVehicles } from "./vehicle/BikeModel";
import { advanceBike, createBikeState } from "./vehicle/bikeKinematics";
import { BIKE_SPEC, type VehicleModel } from "./assets/registry";
import { CROSS_HEADING, RIDE, SLICE, crossingPath, laneU, rideBounds, xFromU } from "./world/slice";
import {
  faultText,
  RIDE_PROFILES,
  isPrimitive,
  checkMirror,
  createMotoRide,
  rearViewText,
  rideStartActor,
  stepMoto,
  stepMotoRide,
  type MotoRideState,
  type RideEvent,
  type RideStage,
} from "./world/motoRide";
import { LAW36 } from "@/content/law36";
import {
  createStreetTraffic,
  crosswalkThreat,
  routeLightAt,
  stepStreetTraffic,
  streetSafety,
  type CarLight,
  type StreetSafety,
  type StreetTraffic,
  type TrafficObstacle,
} from "./world/streetTraffic";
import { createCrowd, stepCrowd, type CrowdPerson } from "./world/crowdSim";
import { CityShowroom } from "./city/CityShowroom";
import { CityPreview, type CityHud } from "./city/CityPreview";
import { LandmarkShowroom } from "./city/LandmarkShowroom";
import { avoidCamera, cameraObstacles, type Obstacle } from "./world/cameraAvoid";
import {
  MOUNT_SECONDS,
  SIGNAL_SECONDS,
  createGestures,
  lerpOffset,
  mountProgress,
  stepGestures,
  holdSignal,
  toggleSignal,
  type RiderGestures,
  type SignalSide,
} from "./character/riderGestures";
import { LANDMARKS, type LandmarkKey } from "./city/landmarks";
import { gs2Boot } from "./intro/bootStore";
import { MISSIONS, planMission, type MissionKind, type MissionPlan } from "./world/missionPlan";
import { createMissionRun, fastForwardTarget, guidance, stepMissionRun, type MissionRun } from "./world/missionRun";
import { loadMissionData, type MissionData } from "./world/missionData";
import { fmtClock, missionScore, schoolClock, shoppingList, shoppingMistakes, skippedSeconds, type SchoolClock, type ShoppingList } from "./world/missionGoals";
import type { MissionFault } from "./world/missionRules";
import { MissionSim, type MissionLightInfo } from "./environment/MissionSim";
import { MissionWorld } from "./environment/MissionWorld";
import { CORE_BOX, journeyToLocal, localToJourney, type MapFrame } from "./city/farCity";
import { SoundToggle } from "@/components/fx/SoundToggle";
import { Signs3D } from "@/signs/Signs3D";
import { SignIcon } from "@/signs/SignIcon";
import { QCVN41, SIGN_SOURCE, GROUP_NAMES } from "@/signs/qcvn41";
import { V2_ROAD_SIGNS, signAheadOf, type V2RoadSign } from "./world/roadSigns";
import { useMusic } from "@/fx/sound";
import { fxActivityStart } from "@/fx/store";
import { FLY_SECONDS, handoffHeight } from "./intro/introPath";

type Screen = "lobby" | "prepare" | "play" | "crossing" | "crossing_go" | "ride" | "mission" | "complete";

function createSliceActor(): V2Actor {
  return { x: SLICE.start.x, z: SLICE.start.z, heading: SLICE.start.heading, speed: 0 };
}

/** Camera: sảnh/chuẩn bị = khung giới thiệu nhân vật nhìn về phía UBND; khi chơi = bám sau lưng (TPS), nội suy mượt. */
function CameraRig({ actor, screen, traffic }: { actor: MutableRefObject<V2Actor>; screen: Screen; traffic?: MutableRefObject<StreetTraffic> }) {
  const avoidAngle = useRef(0);
  const { camera, size } = useThree();
  const look = useRef<THREE.Vector3 | null>(null);
  const tmp = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3());
  const fogBase = useRef<[number, number] | null>(null);
  const scene = useThree((st) => st.scene);
  useFrame(({ clock }, dt) => {
    const a = actor.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 3);
    const wide = size.width / Math.max(1, size.height) > 1.2;
    if (screen === "lobby" || screen === "prepare") {
      const sway = Math.sin(clock.getElapsedTime() * 0.22) * 0.45;
      goal.current.set(a.x + 1.9 + sway, 1.6, a.z + 4.4);
      // màn rộng: bảng điều khiển nằm bên trái → đẩy nhân vật sang phải khung hình
      tmp.current.set(a.x - (screen === "prepare" && wide ? 1.7 : 0.45), 1.05, a.z);
    } else if (screen === "complete" && laneU(a.x) > 3 && a.z < RIDE.bounds.z1 + 0.5) {
      // kết thúc chặng xe gắn máy (đứng sát lề làn xe): camera trên vỉa hè, chếch phía trước – không đứng giữa dòng xe
      goal.current.set(xFromU(laneU(a.x) + 3.4), 1.8, a.z - 3.4);
      tmp.current.set(a.x, 1.0, a.z);
    } else if (screen === "complete") {
      // đứng trước mặt nhân vật (phía vỉa hè/công viên), không đặt camera giữa làn xe
      const h = a.heading;
      goal.current.set(a.x + Math.sin(h) * 3.6 + Math.cos(h) * 0.8, 1.7, a.z + Math.cos(h) * 3.6 - Math.sin(h) * 0.8);
      tmp.current.set(a.x, 1.0, a.z);
    } else {
      const back = screen === "ride" ? 5.4 : screen === "play" || screen === "mission" ? 4.8 : 3.6;
      const h = screen === "crossing" || screen === "crossing_go" ? CROSS_HEADING : a.heading;
      goal.current.set(a.x - Math.sin(h) * back + Math.cos(h) * 0.7, screen === "ride" ? 2.7 : 2.4, a.z - Math.cos(h) * back - Math.sin(h) * 0.7);
      tmp.current.set(a.x + Math.sin(h) * 2.2, 1.05, a.z + Math.cos(h) * 2.2);
    }
    // tránh vật chắn giữa nhân vật và camera: cột đèn, trụ đèn tín hiệu, thân cây, xe đang chạy (03/12)
    const obs: Obstacle[] = cameraObstacles.list.slice();
    for (const v of traffic?.current.vehicles ?? [])
      obs.push({ x: v.x, z: v.z, r: v.kind === "bus" ? 1.5 : v.kind === "car" ? 1.15 : 0.6, len: Math.max(0, v.length - 1.5) });
    const av = avoidCamera([a.x, a.z], [goal.current.x, goal.current.z], obs, avoidAngle.current);
    avoidAngle.current = av.angle;
    goal.current.x = av.pos[0];
    goal.current.z = av.pos[1];
    // màn mở đầu: đang che thì camera nhìn thẳng xuống sảnh; khi giao cảnh thì bay từ trên cao xuống khung sảnh (liền mạch với
    // khung 2D cuối: cùng tâm, cùng tỉ lệ m/điểm ảnh, phía trên màn hình = −Z)
    if (flyIntro(camera as THREE.PerspectiveCamera, size.height, a, goal.current, tmp.current, scene.fog as THREE.Fog | null, fogBase)) {
      look.current = null;
      return;
    }
    if (!look.current) {
      look.current = tmp.current.clone();
      camera.position.copy(goal.current);
    }
    look.current.lerp(tmp.current, k);
    camera.position.lerp(goal.current, k);
    camera.lookAt(look.current);
  });
  return null;
}

const _up0 = new THREE.Vector3(0, 0, -1);
const _up1 = new THREE.Vector3(0, 1, 0);
const _fp = new THREE.Vector3();
const _fl = new THREE.Vector3();
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Đặt camera cho màn mở đầu. Trả về true nếu đã điều khiển camera khung này. */
function flyIntro(
  cam: THREE.PerspectiveCamera,
  heightPx: number,
  a: V2Actor,
  goal: THREE.Vector3,
  target: THREE.Vector3,
  fog: THREE.Fog | null,
  fogBase: { current: [number, number] | null },
): boolean {
  const hf = gs2Boot.handoff;
  if (fog && !fogBase.current) fogBase.current = [fog.near, fog.far];
  const setFog = (y: number) => {
    if (!fog || !fogBase.current) return;
    const [n, f] = fogBase.current;
    fog.near = n + Math.max(0, y - 3) * 1.2;
    fog.far = f + Math.max(0, y - 3) * 2.5;
  };
  if (!gs2Boot.covering && !hf) {
    if (fog && fogBase.current && fog.near !== fogBase.current[0]) setFog(0);
    return false;
  }
  if (!hf) {
    // đang che: nhìn thẳng xuống sảnh (cảnh biên dịch shader + dựng đúng vùng sẽ hiện khi giao)
    cam.up.copy(_up0);
    cam.position.set(a.x, 140, a.z);
    cam.lookAt(a.x, 0, a.z);
    setFog(140);
    return true;
  }
  const s = hf.metersPerPx > 0 ? Math.min(1, (performance.now() - hf.at) / 1000 / FLY_SECONDS) : 1;
  if (s >= 1) {
    gs2Boot.handoff = null;
    cam.up.copy(_up1);
    setFog(0);
    return false;
  }
  const H = handoffHeight(hf.metersPerPx, heightPx, cam.fov);
  const e = easeInOut(s);
  const y = Math.exp(Math.log(H) + (Math.log(Math.max(0.5, goal.y)) - Math.log(H)) * e);
  _fp.set(hf.x + (goal.x - hf.x) * e, y, hf.z + (goal.z - hf.z) * e);
  _fl.set(hf.x + (target.x - hf.x) * e, target.y * e, hf.z + (target.z - hf.z) * e);
  cam.up
    .copy(_up0)
    .lerp(_up1, Math.min(1, s * 1.6))
    .normalize();
  cam.position.copy(_fp);
  cam.lookAt(_fl);
  setFog(y);
  return true;
}

/** Ánh sáng môi trường mềm (RoomEnvironment cục bộ, không tải HDR từ mạng) cho vật liệu PBR. */
function EnvLight() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.4;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** Trời + đất (hemisphere) + mặt trời ấm có bóng bám theo nhân vật. */
function DaylightRig({ actor }: { actor: MutableRefObject<V2Actor> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const target = useRef(new THREE.Object3D());
  useFrame(() => {
    const a = actor.current;
    target.current.position.set(a.x, 0, a.z);
    sun.current?.position.set(a.x + 16, 30, a.z + 12);
  });
  return (
    <>
      <hemisphereLight args={["#DCEBFF", "#C9B48E", 0.8]} />
      <primitive object={target.current} />
      <directionalLight
        ref={sun}
        target={target.current}
        castShadow
        color="#FFF1DC"
        intensity={2.7}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
        shadow-camera-near={2}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  );
}

/**
 * Bước mô phỏng mỗi khung hình (thuần TS ở world/*): nhân vật (chỉ khi chơi), dòng xe, đám đông; báo nguy cơ + đèn cho UI.
 * Khi "crossing_go": tự bước qua lối qua đường theo vạch.
 */
function WorldDriver({
  actor,
  input,
  option,
  screen,
  riding,
  traffic,
  crowd,
  threat,
  onSafety,
  onSignal,
  onCrossed,
  onReached,
  gestures,
  mountAt,
  ride,
  onRideEvent,
  coreAway,
}: {
  coreAway?: boolean;
  actor: MutableRefObject<V2Actor>;
  /** đoạn chạy xe gắn máy trên làn xe (màn "ride") */
  ride: MutableRefObject<MotoRideState>;
  onRideEvent: (ev: RideEvent[]) => void;
  input: MutableRefObject<V2Input>;
  gestures: MutableRefObject<RiderGestures>;
  /** thời điểm (s, performance) bắt đầu lên/xuống xe gần nhất */
  mountAt: MutableRefObject<number>;
  option: StartOptionId;
  screen: Screen;
  riding: boolean;
  traffic: MutableRefObject<StreetTraffic>;
  crowd: MutableRefObject<CrowdPerson[]>;
  threat: MutableRefObject<StreetSafety>;
  onSafety: (k: StreetSafety) => void;
  onSignal: (s: SignalState) => void;
  onCrossed: () => void;
  onReached: () => void;
}) {
  const lastPed = useRef<string | null>(null);
  const crossT = useRef(0);
  const crossPath = useRef<ReturnType<typeof crossingPath> | null>(null);
  const reached = useRef(false);
  const crossed = useRef(false);
  const prevSpeed = useRef(0);
  useEffect(() => {
    if (screen === "crossing_go") {
      crossT.current = 0;
      crossed.current = false;
      crossPath.current = crossingPath(actor.current);
    }
    if (screen === "play") reached.current = false;
  }, [screen]);
  useFrame((_, dt) => {
    const a = actor.current;
    // đang chạy xe gắn máy trên làn: dòng xe phía sau phải đi sau xe người chơi (khi xe đã nhô ra khỏi lề)
    const obstacles: TrafficObstacle[] = screen === "ride" && laneU(a.x) < 4.3 ? [{ x: a.x, z: a.z, halfW: 0.45, length: 1.9 }] : [];
    // làm nhiệm vụ ở xa phố đi bộ: không cập nhật dòng xe / đám đông / đèn ở đó (ART-06 / M4)
    if (!coreAway) {
      stepStreetTraffic(traffic.current, dt, obstacles);
      const sig = pedestrianSignalAt(traffic.current.time);
      stepCrowd(crowd.current, dt, sig.pedestrian === "walk", sig.phaseSeconds);
      const key = `${sig.pedestrian}:${sig.remainingSeconds}`;
      if (key !== lastPed.current) {
        lastPed.current = key;
        onSignal(sig);
      }
      threat.current = crosswalkThreat(traffic.current.vehicles);
    }
    const ridingNow = (screen === "play" || screen === "ride" || screen === "mission") && option !== "walk" && riding;
    if (screen === "ride") {
      const prev = { x: a.x, z: a.z };
      if (performance.now() / 1000 - mountAt.current < MOUNT_SECONDS) a.speed = 0;
      else stepMoto(a, input.current, dt, rideBounds(), RIDE_PROFILES[ride.current.vehicle]);
      const ev = stepMotoRide(ride.current, prev, a, traffic.current.vehicles, dt, routeLightAt(traffic.current.time));
      if (ev.length) onRideEvent(ev);
      // xe đạp / xe đạp điện: tay báo rẽ giữ liên tục theo nút báo rẽ (Điều 15 khoản 2)
      if (isPrimitive(ride.current.vehicle)) holdSignal(gestures.current, ride.current.blinker);
    } else if (screen === "mission") {
      // nhiệm vụ từ nhà: đi / chạy xe tự do trên đường thật (M1 chưa có va chạm nhà, chưa chấm lỗi – M2)
      if (performance.now() / 1000 - mountAt.current < MOUNT_SECONDS) a.speed = 0;
      else if (option !== "walk" && riding)
        stepActor(a, { forward: Math.max(0, input.current.forward), turn: input.current.turn }, dt, MISSION_SPEED[option], OPEN_BOUNDS);
      else stepActor(a, input.current, dt, option === "walk" ? movementSpeed(option) : PUSH_SPEED, OPEN_BOUNDS);
    } else if (screen === "play" && performance.now() / 1000 - mountAt.current < MOUNT_SECONDS) {
      // đang lên / xuống xe: đứng yên cho xe trượt vào dưới yên (hoặc ra bên cạnh)
      a.speed = 0;
    } else if (screen === "play") {
      if (option !== "walk" && riding) {
        // xe không lùi: S/↓ = bóp phanh (giảm tốc về 0)
        stepActor(a, { forward: Math.max(0, input.current.forward), turn: input.current.turn }, dt, RIDE_SPEED[option], SLICE.bounds);
      } else {
        stepActor(a, input.current, dt, option === "walk" ? movementSpeed(option) : PUSH_SPEED, SLICE.bounds);
      }
      if (!reached.current && reachedObservation(a)) {
        reached.current = true;
        onReached();
      }
    } else if (screen === "crossing_go" && !crossed.current) {
      // (sau khi qua xong không ghi vị trí nữa: React có thể chưa kịp đổi màn hình – xe gắn máy đã được đặt sang mép làn)
      // từ chỗ đứng chờ bước tới mép vạch rồi đi thẳng sang bên kia
      const path = (crossPath.current ??= crossingPath(a));
      const v = 1.25;
      crossT.current = Math.min(1, crossT.current + (v * Math.min(dt, 0.1)) / path.length);
      const p = path.at(crossT.current * path.length);
      a.x = p.x;
      a.z = p.z;
      a.heading = p.heading;
      a.speed = crossT.current < 1 ? v : 0;
      if (crossT.current >= 1 && !crossed.current) {
        crossed.current = true;
        onCrossed();
      }
    } else {
      a.speed = 0;
    }
    // phanh = đang chạy xe mà tốc độ giảm (S/↓ hoặc thả cần)
    gestures.current.braking = ridingNow && a.speed > 0.15 && a.speed < prevSpeed.current - 0.004;
    prevSpeed.current = a.speed;
    stepGestures(gestures.current, dt, ridingNow);
    onSafety(streetSafety(a.x, a.z, traffic.current.vehicles));
  });
  return null;
}

/** Đồng hồ FPS (bật bằng ?fps=1) – để đo trên thiết bị thật; số trong trình duyệt giả lập không phải benchmark. */
/** ?fps: đo FPS, khung chậm nhất, số lệnh vẽ + tam giác mỗi khung (kiểm tra hiệu năng ART-06; script đọc window.__gsv2perf). */
function FpsProbe({ out }: { out: MutableRefObject<HTMLSpanElement | null> }) {
  const acc = useRef({ t: 0, n: 0, worst: 0 });
  const gl = useThree((st) => st.gl);
  const scene = useThree((st) => st.scene);
  (window as unknown as { __gsv2scene?: unknown }).__gsv2scene = scene;
  useFrame((_, dt) => {
    const a = acc.current;
    a.t += dt;
    a.n += 1;
    a.worst = Math.max(a.worst, dt);
    if (a.t >= 1 && out.current) {
      const fps = Math.round(a.n / a.t);
      const { calls, triangles } = gl.info.render;
      const dpr = gl.getPixelRatio();
      out.current.textContent = `${fps} FPS · khung chậm nhất ${Math.round(a.worst * 1000)} ms · ${calls} lệnh vẽ · ${Math.round(triangles / 1000)}k tam giác · dpr ${dpr.toFixed(2)}`;
      (window as unknown as { __gsv2perf?: unknown }).__gsv2perf = { fps, worstMs: Math.round(a.worst * 1000), calls, triangles, dpr };
      acc.current = { t: 0, n: 0, worst: 0 };
    }
  });
  return null;
}

function ObservationMarker() {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.getElapsedTime() * 3) * 0.06);
  });
  return (
    <group position={[OBSERVATION_POINT.x, 0.05, OBSERVATION_POINT.z]}>
      <mesh ref={ring} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.95, 1.3, 40]} />
        <meshBasicMaterial color="#F6C945" transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 2.2, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[0.28, 0.55, 4]} />
        <meshBasicMaterial color="#F6C945" />
      </mesh>
    </group>
  );
}

/** Vòng vàng điểm dừng sát lề phải của đoạn chạy xe gắn máy. */
function DestinationMarker() {
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ring.current) ring.current.scale.setScalar(1 + Math.sin(clock.getElapsedTime() * 3) * 0.05);
  });
  return (
    <group position={[xFromU(RIDE.destination.u), 0.05, RIDE.destination.z]}>
      <mesh ref={ring} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[RIDE.destination.radius - 0.4, RIDE.destination.radius, 48]} />
        <meshBasicMaterial color="#F6C945" transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 2.6, 0]} rotation-x={Math.PI}>
        <coneGeometry args={[0.32, 0.65, 4]} />
        <meshBasicMaterial color="#F6C945" />
      </mesh>
    </group>
  );
}

/**
 * Báo "Dựng cảnh 3D" xong cho thanh tải: khi bản đồ + nhân vật đã có (Suspense đã qua), biên dịch sẵn shader của cả cảnh rồi
 * chờ vài khung hình thật mới đánh dấu – vào sảnh không khựng vì biên dịch shader lần đầu.
 */
/** Ngoài Suspense: phần mở đầu còn che thì tạm dừng vẽ ngay từ đầu (ReadyProbe bật lại sau khi biên dịch xong). */
function PauseWhileCovered() {
  const setFrameloop = useThree((st) => st.setFrameloop);
  useEffect(() => {
    if (gs2Boot.covering) setFrameloop("never");
  }, [setFrameloop]);
  return null;
}

/**
 * Báo "cảnh sẵn sàng" cho phần mở đầu (ART-06, 04/12/2026): trong lúc phần mở đầu còn che, KHÔNG vẽ khung nào (frameloop
 * "never") – vẽ khi bị che chỉ tốn sức và bắt GPU biên dịch shader đồng bộ ngay giữa khung (máy yếu đứng hình nhiều giây,
 * phần mở đầu cũng đứng theo). Khi tài nguyên thiết yếu đã về: compileAsync (biên dịch song song, không chặn luồng chính) rồi
 * mới vẽ lại và báo xong sau vài khung.
 */
function ReadyProbe() {
  const { gl, scene, camera, setFrameloop } = useThree();
  useEffect(() => {
    let alive = true;
    let started = false;
    const check = () => {
      if (started) return;
      const others = gs2Boot.snapshot().items.filter((i) => i.essential && i.id !== "scene");
      if (!others.every((i) => i.state === "done")) return;
      started = true;
      // chờ React gắn xong các khối vừa tải (Suspense) rồi mới biên dịch
      window.setTimeout(() => {
        if (!alive) return;
        gl.compileAsync(scene, camera)
          .catch(() => undefined)
          .then(() => {
            if (!alive) return;
            setFrameloop("always");
            let n = 0;
            const tick = () => {
              if (!alive) return;
              if (++n >= 3) gs2Boot.done("scene");
              else requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
      }, 50);
    };
    const unsub = gs2Boot.subscribe(check);
    check();
    return () => {
      alive = false;
      unsub();
      setFrameloop("always");
    };
  }, [gl, scene, camera, setFrameloop]);
  return null;
}

const LOOK_BOTH_WAYS: readonly CharacterClip[] = ["LookLeft", "LookRight", "LookLeft"];

/** Dắt xe trong phố đi bộ: tốc độ đi bộ chậm (m/s, nhịp gameplay – không phải số đo). */
const PUSH_SPEED = 1.4;
/** Nhiệm vụ từ nhà: tốc độ tối đa (m/s, nhịp gameplay – không phải giới hạn tốc độ theo luật). */
interface MissionState {
  frame: MapFrame;
  plan: MissionPlan;
  leg: number;
  data: MissionData;
}

const TURN_ICON: Record<string, string> = {
  left: "↰",
  right: "↱",
  "slight-left": "⬉",
  "slight-right": "⬈",
  uturn: "⤺",
  straight: "⬆",
  arrive: "🏁",
};
const MISSION_SPEED: Record<"bike" | "ebike" | "moto", number> = { bike: 4.2, ebike: 5.4, moto: 7 };
/** Nhiệm vụ từ nhà: không giới hạn trong khung phố đi bộ (vùng dữ liệu bán kính 10 km). */
const OPEN_BOUNDS = { x0: -12000, x1: 12000, z0: -12000, z1: 12000 };
/** Đạp xe chậm trong phố đi bộ (m/s, nhịp gameplay – không phải giới hạn tốc độ theo luật). */
const RIDE_SPEED: Record<"bike" | "ebike" | "moto", number> = { bike: 3.2, ebike: 3.8, moto: 0 };
/** Phương tiện được lên xe chạy trong phố đi bộ của nhiệm vụ. Xe gắn máy: tắt máy, dắt xe (không chạy xe máy giữa người đi bộ). */
const RIDEABLE = (o: StartOptionId) => o === "bike" || o === "ebike";
const vehicleOf = (o: StartOptionId): VehicleModel => (o === "ebike" ? "ebike" : o === "moto" ? "moto" : "bike");
const CHAR_SCALE = 1.3;
/** Biển QCVN 41 của đoạn chơi → dạng cột biển dùng chung (Signs3D: x Đông, y Bắc = −Z; mặt biển quay theo face + 90°). */
const SIGN_SPOTS = V2_ROAD_SIGNS.map((s) => ({ codes: s.codes, x: s.x, y: -s.z, face: s.rotY - Math.PI / 2, factor: 1 }));
/** Xe nặng (xe gắn máy ~80–100 kg, xe đạp điện): dắt bằng HAI tay trên ghi-đông, người đứng sát bên trái xe – không dắt một tay như xe đạp. */
const HEAVY = (o: StartOptionId) => o === "moto" || o === "ebike";
const addV = (a: readonly number[], b: readonly number[]) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]] as const;
const HEAVY_GRIPS = { left: addV(BIKE_SPEC.walkHeavyOffset, BIKE_SPEC.gripL), right: addV(BIKE_SPEC.walkHeavyOffset, BIKE_SPEC.barInnerR) };
type BikeMode = "parked" | "push" | "ride";

/**
 * Xe GLB đi cùng nhân vật (cùng gốc, cùng tỉ lệ): đậu bên cạnh (chân chống hạ), dắt bên phải người, hoặc ngồi + chống chân.
 * Bánh lăn theo quãng đường thật của nhân vật; đèn phanh sáng khi đứng yên.
 */
function RiderVehicle({
  actor,
  model,
  mode,
  input,
  crank,
  mountAt,
  blinker,
}: {
  actor: MutableRefObject<V2Actor>;
  model: VehicleModel;
  mode: BikeMode;
  /** xi nhan xe gắn máy đang bật (đọc mỗi khung hình) */
  blinker?: () => SignalSide | null;
  mountAt?: MutableRefObject<number>;
  input?: MutableRefObject<V2Input>;
  /** Pha đùi đĩa ghi ra cho nhân vật (clip BikePedal). */
  crank?: MutableRefObject<number>;
}) {
  const g = useRef<THREE.Group>(null);
  const drive = useRef(createBikeDrive(createBikeState()));
  const last = useRef<{ x: number; z: number } | null>(null);
  const prevSpeed = useRef(0);
  useFrame(() => {
    const a = actor.current;
    if (g.current) {
      g.current.position.set(a.x, 0, a.z);
      g.current.rotation.y = a.heading;
    }
    const prev = last.current ?? { x: a.x, z: a.z };
    const dist = Math.hypot(a.x - prev.x, a.z - prev.z) * (a.speed < 0 ? -1 : 1);
    last.current = { x: a.x, z: a.z };
    const d = drive.current;
    const moving = Math.abs(a.speed) > 0.05;
    advanceBike(d.state, dist, CHAR_SCALE, mode === "ride" && model === "bike" && moving);
    if (crank) crank.current = d.state.crank;
    const slowing = a.speed < prevSpeed.current - 0.02;
    prevSpeed.current = a.speed;
    d.kickstandDown = mode === "parked";
    d.lean = mode === "ride" && !moving ? (BIKE_SPEC.footdownLeanDeg * Math.PI) / 180 : mode === "parked" ? 0.08 : 0;
    d.braking = mode === "parked" || !moving || slowing;
    d.headlight = model !== "bike";
    d.turn = blinker ? blinker() : null;
    const turn = mode === "ride" && input ? Math.max(-1, Math.min(1, input.current.turn)) : 0;
    d.steer += (turn * 0.3 - d.steer) * 0.15;
  });
  const offset =
    mode === "push"
      ? model === "bike"
        ? BIKE_SPEC.walkBikeOffset
        : BIKE_SPEC.walkHeavyOffset
      : mode === "parked"
        ? ([-0.78, 0, 0.12] as const)
        : ([0, 0, 0] as const);
  // lên / xuống xe: xe trượt mượt giữa vị trí dắt (bên cạnh) và dưới yên trong MOUNT_SECONDS
  const off = useRef<THREE.Group>(null);
  const from = useRef<{ mode: BikeMode; offset: readonly [number, number, number] }>({ mode, offset });
  const startOff = useRef<readonly [number, number, number]>(offset);
  if (from.current.mode !== mode) {
    const swap = (from.current.mode === "push" && mode === "ride") || (from.current.mode === "ride" && mode === "push");
    startOff.current = swap ? (off.current ? [off.current.position.x, off.current.position.y, off.current.position.z] : from.current.offset) : offset;
    from.current = { mode, offset };
  }
  useFrame(() => {
    if (!off.current) return;
    const k = mountAt ? mountProgress(performance.now() / 1000 - mountAt.current) : 1;
    const [x, y, z] = lerpOffset(startOff.current, offset, k);
    off.current.position.set(x, y, z);
  });
  return (
    <group ref={g} scale={CHAR_SCALE}>
      <group ref={off}>
        <BikeModel model={model} drive={drive} />
      </group>
    </group>
  );
}

/** Phòng xem asset (?xem=xe): hai học sinh đạp xe tại chỗ, bánh/đùi đĩa/bàn đạp khớp nhịp chân; camera quay quanh. */
function ShowroomRider({ x, heading, model, vehicle, speed }: { x: number; heading: number; model: CharacterModel; vehicle: VehicleModel; speed: number }) {
  const pose = useRef<V2Actor>({ x, z: 0, heading, speed: 0 });
  const drive = useRef(createBikeDrive(createBikeState()));
  const phase = useRef(0);
  useFrame((_, dt) => {
    const d = drive.current;
    advanceBike(d.state, speed * Math.min(dt, 0.1), CHAR_SCALE, vehicle === "bike");
    phase.current = d.state.crank;
    d.kickstandDown = false;
    d.braking = false;
    d.headlight = vehicle !== "bike";
    d.steer = Math.sin(performance.now() / 900) * 0.12;
    // xe gắn máy: xi nhan đổi trái / phải mỗi 3 s để xem đèn nhấp nháy
    d.turn = vehicle === "moto" ? (Math.floor(performance.now() / 3000) % 2 ? "right" : "left") : null;
  });
  return (
    <>
      <group position={[x, 0, 0]} rotation-y={heading} scale={CHAR_SCALE}>
        <BikeModel model={vehicle} drive={drive} />
      </group>
      <StudentCharacter
        model={model}
        pose={pose}
        helmet
        strapped
        clip={vehicle === "bike" ? "BikePedal" : "BikeSit"}
        phase={vehicle === "bike" ? phase : null}
      />
    </>
  );
}

function Showroom() {
  const { camera } = useThree();
  const center = useRef({ x: 0, z: 0, heading: 0, speed: 0 } as V2Actor);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.25;
    camera.position.set(Math.sin(t) * 5.6, 2.1, Math.cos(t) * 5.6);
    camera.lookAt(0, 0.85, 0);
  });
  return (
    <>
      <EnvLight />
      <DaylightRig actor={center} />
      <color attach="background" args={["#CFE6F3"]} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[7, 64]} />
        <meshStandardMaterial color="#E6E1D7" roughness={0.9} />
      </mesh>
      <Suspense fallback={null}>
        <ShowroomRider x={-1.7} heading={0.5} model="male" vehicle="bike" speed={2.6} />
        <ShowroomRider x={0} heading={0} model="female" vehicle="ebike" speed={3.1} />
        <ShowroomRider x={1.7} heading={-0.5} model="male" vehicle="moto" speed={3.6} />
      </Suspense>
    </>
  );
}

function GameWorld(props: {
  actor: MutableRefObject<V2Actor>;
  input: MutableRefObject<V2Input>;
  model: CharacterModel;
  helmet: boolean;
  strapped: boolean;
  option: StartOptionId;
  screen: Screen;
  riding: boolean;
  traffic: MutableRefObject<StreetTraffic>;
  crowd: MutableRefObject<CrowdPerson[]>;
  threat: MutableRefObject<StreetSafety>;
  onReached: () => void;
  onCrossed: () => void;
  onSafety: (k: StreetSafety) => void;
  onSignal: (s: SignalState) => void;
  fpsOut: MutableRefObject<HTMLSpanElement | null> | null;
  gestures: MutableRefObject<RiderGestures>;
  /** xe đạp / xe đạp điện trên làn: đang ngoái nhìn phía sau (không có gương) */
  lookBack?: boolean;
  mountAt: MutableRefObject<number>;
  ride: MutableRefObject<MotoRideState>;
  onRideEvent: (ev: RideEvent[]) => void;
  /** nhiệm vụ từ nhà đang chạy (khung toạ độ + kế hoạch + chặng) */
  mission?: MissionState | null;
  onMissionFault?: (text: string, all: string[], kinds: MissionFault[]) => void;
  onMissionLight?: (l: MissionLightInfo | null) => void;
  /** đang làm nhiệm vụ ở xa phố đi bộ (> 700 m): ẩn + dừng mô phỏng phố đi bộ */
  coreAway?: boolean;
}) {
  const { actor, model, helmet, strapped, option, screen, fpsOut, ride } = props;
  const crank = useRef(0);
  const riding = props.riding && option !== "walk" && (screen === "play" || screen === "ride" || screen === "mission");
  const pushingNow = option !== "walk" && ((screen === "play" && !riding) || screen === "crossing" || screen === "crossing_go");
  const blinker = useCallback(() => (screen === "ride" ? ride.current.blinker : null), [screen, ride]);
  return (
    <>
      {fpsOut && <FpsProbe out={fpsOut} />}
      <CameraRig actor={actor} screen={screen} traffic={props.traffic} />
      <EnvLight />
      <DaylightRig actor={actor} />
      <PauseWhileCovered />
      <WorldDriver {...props} />
      <NguyenHueScene traffic={props.traffic} crowd={props.crowd} active={!props.coreAway} />
      <Signs3D spots={SIGN_SPOTS} />
      {screen === "play" && <ObservationMarker />}
      {screen === "ride" && <DestinationMarker />}
      {props.mission && <MissionWorld frame={props.mission.frame} plan={props.mission.plan} leg={props.mission.leg} actor={actor} />}
      {props.mission && screen === "mission" && (
        <MissionSim
          frame={props.mission.frame}
          data={props.mission.data}
          actor={actor}
          option={option}
          seed={props.mission.plan.seed}
          exempt={[props.mission.plan.home, ...props.mission.plan.legs.map((l) => l.to)]}
          onFault={props.onMissionFault ?? (() => undefined)}
          onLight={props.onMissionLight ?? (() => undefined)}
        />
      )}
      <Suspense fallback={null}>
        <StudentCharacter
          key={model}
          model={model}
          pose={actor}
          helmet={helmet}
          strapped={strapped}
          clip={
            screen === "lobby"
              ? "Wave"
              : screen === "prepare" || screen === "complete"
                ? option === "walk"
                  ? screen === "complete"
                    ? "Cheer"
                    : "IdleBreathing"
                  : "BikeFootDown"
                : null
          }
          pushing={pushingNow}
          grips={pushingNow && HEAVY(option) ? HEAVY_GRIPS : null}
          lookAround={screen === "crossing" && option !== "walk"}
          riding={riding ? (option === "bike" ? "BikePedal" : "BikeSit") : null}
          phase={riding && option === "bike" ? crank : null}
          gestures={props.gestures}
          lookBack={!!props.lookBack}
          sequence={screen === "crossing" && option === "walk" ? LOOK_BOTH_WAYS : null}
        />
        {option !== "walk" && (
          <RiderVehicle
            actor={actor}
            model={vehicleOf(option)}
            mode={screen === "lobby" ? "parked" : screen === "prepare" || screen === "complete" || riding ? "ride" : "push"}
            input={props.input}
            crank={crank}
            mountAt={props.mountAt}
            blinker={option === "moto" ? blinker : undefined}
          />
        )}
        <ReadyProbe />
      </Suspense>
    </>
  );
}

/**
 * Điện thoại cầm DỌC: phủ lời nhắc xoay ngang (chơi game dọc rất chật). Android Chrome: nút vào toàn màn hình + khoá ngang;
 * iPhone (không có API) chỉ hiện lời nhắc – tắt khoá xoay màn hình rồi xoay máy.
 */
function RotateHint() {
  const [portrait, setPortrait] = useState(false);
  useEffect(() => {
    const touch = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    const mq = window.matchMedia?.("(orientation: portrait)");
    if (!touch || !mq) return;
    const upd = () => setPortrait(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);
  if (!portrait) return null;
  const canLock = typeof document !== "undefined" && !!document.documentElement.requestFullscreen;
  const goLandscape = async () => {
    try {
      await document.documentElement.requestFullscreen();
      await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.("landscape");
    } catch {
      /* trình duyệt không cho khoá hướng – vẫn hiện lời nhắc */
    }
  };
  return (
    <div
      data-gsv2-rotate
      role="dialog"
      aria-label="Xoay ngang điện thoại để chơi"
      className="pointer-events-auto fixed inset-0 z-[60] flex flex-col items-center justify-center gap-4 bg-slate-950/92 p-6 text-center text-white"
    >
      <div className="text-6xl" aria-hidden>
        📱↻
      </div>
      <p className="text-2xl font-black">Xoay ngang điện thoại để chơi</p>
      <p className="max-w-xs text-sm text-white/80">Nếu màn hình không tự xoay: mở bảng điều khiển nhanh và tắt khoá xoay màn hình.</p>
      {canLock && (
        <button type="button" onClick={() => void goLandscape()} className="min-h-12 rounded-2xl bg-amber-300 px-5 font-black text-slate-950">
          Chơi toàn màn hình (xoay ngang)
        </button>
      )}
    </div>
  );
}

/** Thẻ giải thích biển báo phía trước (tên, nhóm, ý nghĩa nguyên văn QCVN 41:2024). */
function SignCard({ sign, compact }: { sign: V2RoadSign; compact: boolean }) {
  const code = sign.codes[0];
  const s = QCVN41[code] as { name: string; group: keyof typeof GROUP_NAMES; meaning?: readonly string[] };
  const meaning = s.meaning?.find((m) => !m.startsWith("Để báo")) ?? null;
  // màn cảm ứng (điện thoại): thẻ gọn bên phải, dưới hàng nút – không che ô nhiệm vụ / lời nhắc / cần điều khiển
  return (
    <aside
      data-gsv2-sign={code}
      aria-live="polite"
      title={meaning ?? undefined}
      className={`pointer-events-none absolute flex gap-2 rounded-2xl bg-white/95 text-slate-900 shadow-2xl ${
        compact
          ? "right-3 top-36 max-w-[13rem] items-center p-2 landscape:top-[4.6rem] landscape:max-w-[15rem]"
          : "left-3 top-1/3 max-w-[min(20rem,calc(100vw-1.5rem))] gap-3 p-3"
      }`}
    >
      <SignIcon code={code} size={compact ? 40 : 56} className="shrink-0" />
      <div className="min-w-0 text-xs sm:text-sm">
        <p className={`font-black ${compact ? "line-clamp-2 leading-tight" : ""}`}>
          Biển {code} · {s.name}
        </p>
        {!compact && <p className="font-bold text-slate-600">{GROUP_NAMES[s.group]}</p>}
        {!compact && meaning && <p className="mt-1 line-clamp-6">{meaning}</p>}
        <p className="mt-0.5 text-[10px] text-slate-500 sm:text-[11px]">
          {compact ? "QCVN 41:2024 · vị trí minh họa" : `${SIGN_SOURCE} · vị trí cột biển minh họa`}
        </p>
      </div>
    </aside>
  );
}

function Fallback() {
  return (
    <div className="grid h-full place-items-center bg-[#d9edf3] p-6 text-center text-slate-800">
      <div>
        <p className="text-xl font-black">Game 3D đang ở chế độ 2D</p>
        <p className="mt-2">Thiết bị không hỗ trợ WebGL. Em vẫn có thể xem lộ trình an toàn khi bản 2D được hoàn thiện.</p>
      </div>
    </div>
  );
}

preloadCharacters();
preloadVehicles();

const TITLES: Record<Screen, string> = {
  lobby: V2_LOBBY.title,
  prepare: "Chuẩn bị hành trình",
  play: "Đi tới điểm quan sát",
  crossing: "Quan sát trước khi qua đường",
  crossing_go: "Qua đường theo vạch",
  ride: "Chạy xe trên làn đường",
  mission: "Nhiệm vụ từ nhà",
  complete: "Hoàn thành",
};

/** Trang xem thành phố (?xem=thanhpho): lõi chi tiết Nguyễn Huệ → TĐN + vùng xa tải theo ô (GĐ3, R 10 km) + ô số đo. */
function CityPage() {
  const [hud, setHud] = useState<CityHud | null>(null);
  return (
    <main className="relative min-h-[calc(100dvh-4rem)] overflow-hidden bg-[#cfe6f3]">
      <SafeCanvas
        className="absolute inset-0"
        fallback={<Fallback />}
        label="Xem thành phố GameStudio V2 – bán kính 10 km quanh trường Trần Đại Nghĩa"
        fov={50}
      >
        <CityPreview onHud={setHud} />
      </SafeCanvas>
      <p className="pointer-events-none absolute left-4 top-4 max-w-[90vw] rounded-2xl bg-white/85 px-4 py-2 text-sm font-bold text-slate-800 shadow">
        Thành phố GĐ3 · mạng đường + mặt bằng nhà thật (© OpenStreetMap contributors, ODbL; Overture) · lõi Nguyễn Huệ → TĐN vẽ chi tiết, vùng xa tải theo ô
        quanh điểm nhìn · toà biểu tượng + trường TĐN là mô hình minh họa · kéo để xoay, chuột phải / hai ngón để di chuyển, cuộn để phóng
      </p>
      {hud && (
        <p className="pointer-events-none absolute bottom-3 right-3 rounded-xl bg-slate-900/80 px-3 py-1.5 font-mono text-xs text-white" data-gsv2-cityhud>
          {hud.fps} FPS · {hud.tiles} ô ({hud.pending} đang tải) · {hud.buildings.toLocaleString("vi-VN")} nhà · bán kính {hud.radius} m
        </p>
      )}
    </main>
  );
}

/** Trang xem toà biểu tượng GĐ4 (?xem=diadanh): nút chọn từng toà, camera bay tới. */
function LandmarkPage() {
  const [focus, setFocus] = useState<LandmarkKey | null>(() => {
    const k = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("muc") : null;
    return LANDMARKS.some((l) => l.key === k) ? (k as LandmarkKey) : null;
  });
  return (
    <main className="relative min-h-[calc(100dvh-4rem)] overflow-hidden bg-[#cfe6f3]">
      <SafeCanvas className="absolute inset-0" fallback={<Fallback />} label="Xem toà nhà biểu tượng GameStudio V2" fov={45}>
        <LandmarkShowroom focus={focus} />
      </SafeCanvas>
      <div className="absolute left-4 top-4 flex max-w-[92vw] flex-col gap-2">
        <p className="pointer-events-none rounded-2xl bg-white/85 px-4 py-2 text-sm font-bold text-slate-800 shadow">
          Toà nhà biểu tượng GĐ4 · mô hình hoạt hình MINH HỌA, giữ nét nhận diện, đúng tỉ lệ chiều cao · kéo để xoay, cuộn để phóng
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setFocus(null)}
            className={`rounded-full px-3 py-1.5 text-sm font-bold shadow ${focus === null ? "bg-slate-900 text-white" : "bg-white/90 text-slate-800"}`}
          >
            Tất cả
          </button>
          {LANDMARKS.map((l) => (
            <button
              key={l.key}
              type="button"
              onClick={() => setFocus(l.key)}
              className={`rounded-full px-3 py-1.5 text-sm font-bold shadow ${focus === l.key ? "bg-slate-900 text-white" : "bg-white/90 text-slate-800"}`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}

/** `musicReady`: phần mở đầu đã xong (nhạc sảnh không chồng lên nhạc mở đầu). */
export default function GameStudioV2({ musicReady = true }: { musicReady?: boolean }) {
  const [view] = useState(() => (typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("xem") : null));
  if (view === "thanhpho") return <CityPage />;
  if (view === "diadanh") return <LandmarkPage />;
  if (view === "nha") {
    return (
      <main className="relative min-h-[calc(100dvh-4rem)] overflow-hidden bg-[#cfe6f3]">
        <SafeCanvas className="absolute inset-0" fallback={<Fallback />} label="Xem thư viện nhà phố GameStudio V2" fov={45}>
          <CityShowroom />
        </SafeCanvas>
        <p className="pointer-events-none absolute left-4 top-4 max-w-[90vw] rounded-2xl bg-white/85 px-4 py-2 text-sm font-bold text-slate-800 shadow">
          Thư viện nhà phố GĐ1 · CITY-BLD-QUAT-001 (Quaternius, CC0) · 24 mẫu × 3 màu tường · kéo để xoay · bản chờ duyệt
        </p>
      </main>
    );
  }
  if (view === "xe") {
    return (
      <main className="relative min-h-[calc(100dvh-4rem)] overflow-hidden bg-[#cfe6f3]">
        <SafeCanvas className="absolute inset-0" fallback={<Fallback />} label="Xem mẫu xe đạp, xe đạp điện và xe gắn máy GameStudio V2" fov={40}>
          <Showroom />
        </SafeCanvas>
        <p className="pointer-events-none absolute left-4 top-4 rounded-2xl bg-white/85 px-4 py-2 text-sm font-bold text-slate-800 shadow">
          Xem mẫu V8.8 · VEH-BICYCLE-001 + VEH-EBIKE-001 + VEH-MOTO-001 (xe gắn máy 50 cm³, xi nhan nhấp nháy) · bản chờ duyệt
        </p>
      </main>
    );
  }
  return <GameStudioPlay musicReady={musicReady} />;
}

function GameStudioPlay({ musicReady }: { musicReady: boolean }) {
  const [screen, setScreen] = useState<Screen>("lobby");
  // nhân vật còn lại (~1,2 MB) tải sau khi đã vào sảnh – không làm chậm phần mở đầu
  useEffect(() => {
    if (!musicReady) return;
    const id = window.setTimeout(() => preloadCharacters(true), 1500);
    return () => window.clearTimeout(id);
  }, [musicReady]);
  // nhạc nền (Âm thanh & hiệu ứng): sảnh – chọn nhân vật, chọn xe – rồi nhạc nhỏ trong lúc chơi; tắt tiếng (nút 🔊) thì im
  const inLobby = screen === "lobby" || screen === "prepare";
  useMusic("game3d.lobby", musicReady && inLobby);
  useMusic("game3d.play", musicReady && !inLobby);
  const [prep, setPrep] = useState(initialPreparation);
  const [notice, setNotice] = useState<string | null>(null);
  const [safety, setSafety] = useState<StreetSafety>(null);
  const [signal, setSignal] = useState<SignalState>(() => pedestrianSignalAt(0));
  const [riding, setRiding] = useState(false);
  // ART-02 phần 2: cử chỉ người đi xe + mốc lên/xuống xe (đọc trong vòng lặp khung hình, không render lại)
  const gestures = useRef(createGestures());
  const mountAt = useRef(-10);
  const firstRiding = useRef(true);
  useEffect(() => {
    if (firstRiding.current) {
      firstRiding.current = false;
      return;
    }
    mountAt.current = performance.now() / 1000;
  }, [riding]);
  const [signalUi, setSignalUi] = useState<SignalSide | null>(null);
  const signalTimer = useRef<number | null>(null);
  const signalTurn = useCallback((side: SignalSide) => {
    toggleSignal(gestures.current, side);
    const on = gestures.current.signal;
    setSignalUi(on);
    if (signalTimer.current) window.clearTimeout(signalTimer.current);
    if (on) signalTimer.current = window.setTimeout(() => setSignalUi(null), SIGNAL_SECONDS * 1000);
  }, []);
  useEffect(
    () => () => {
      if (signalTimer.current) window.clearTimeout(signalTimer.current);
    },
    [],
  );
  const safetyRef = useRef<StreetSafety>(null);
  const actor = useRef(createSliceActor());
  const input = useRef<V2Input>({ forward: 0, turn: 0 });
  const traffic = useRef(createStreetTraffic(20261202));
  const crowd = useRef(createCrowd(20261202));
  const threat = useRef<StreetSafety>(null);
  const fpsOut = useRef<HTMLSpanElement | null>(null);
  const touch = useTouchDevice();
  const [showFps] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).has("fps"));
  // đoạn chạy xe gắn máy trên làn xe phía Tây Nguyễn Huệ (03/12): xi nhan, nhìn gương, đèn tín hiệu, tấp vào lề
  const ride = useRef(createMotoRide());
  const [rideStage, setRideStage] = useState<RideStage>("merge");
  const [rideNote, setRideNote] = useState<{ kind: "fault" | "hint"; text: string } | null>(null);
  const [mirrorText, setMirrorText] = useState<string | null>(null);
  const [blinkerUi, setBlinkerUi] = useState<SignalSide | null>(null);
  const [rideFaults, setRideFaults] = useState<string[]>([]);
  const [lightAhead, setLightAhead] = useState<CarLight | null>(null);
  const [signNear, setSignNear] = useState<V2RoadSign | null>(null);
  // ---- nhiệm vụ từ nhà (M1): chọn ở sảnh, bắt đầu từ một nhà ngẫu nhiên cách trường 0,5–2 km
  const [missionKind, setMissionKind] = useState<MissionKind | null>(null);
  const [mission, setMission] = useState<MissionState | null>(null);
  const [missionFaults, setMissionFaults] = useState<string[]>([]);
  // M3: mục tiêu riêng (giờ vào lớp / danh sách mua / gói đồ) + điểm
  const faultKinds = useRef<MissionFault[]>([]);
  const skipped = useRef(0);
  const [goal, setGoal] = useState<{ clock?: SchoolClock; shop?: ShoppingList; wrongItems: number } | null>(null);
  const [modal, setModal] = useState<"shop" | "deliver" | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [clockMin, setClockMin] = useState<number | null>(null);
  const [missionLight, setMissionLight] = useState<MissionLightInfo | null>(null);
  const [coreAway, setCoreAway] = useState(false);
  const onMissionFault = useCallback((text: string, all: string[], kinds: MissionFault[]) => {
    setMissionFaults(all);
    faultKinds.current = kinds;
    setRideNote({ kind: "fault", text });
  }, []);
  const [missionBusy, setMissionBusy] = useState<string | null>(null);
  const [missionHud, setMissionHud] = useState<{ text: string; left: number; turn: string } | null>(null);
  const [missionDone, setMissionDone] = useState<{
    name: string;
    km: number;
    routeKm: number;
    seconds: number;
    score: number;
    stars: number;
    lateText: string | null;
    shopText: string | null;
  } | null>(null);
  const run = useRef<MissionRun | null>(null);
  const startMission = useCallback(async (kind: MissionKind) => {
    setMissionBusy("Đang tìm nhà của em và đường đi…");
    try {
      const d = await loadMissionData();
      let plan: MissionPlan | null = null;
      for (let i = 0; i < 4 && !plan; i++)
        plan = await planMission(d.graph, d.gate, kind, optionRef.current, (Date.now() + i * 7919) >>> 0, d.regionRadius, d.areaAt);
      if (!plan) throw new Error("no plan");
      const toLocal = journeyToLocal(d.frame);
      const [x, z] = toLocal([plan.home.x, plan.home.y]);
      // quay mặt ra đường (cửa nhà); không có cửa thì theo hướng đầu tuyến
      const r0 = plan.legs[0].route.pts;
      const h = plan.home.h ?? (r0.length > 1 ? Math.atan2(r0[1].y - r0[0].y, r0[1].x - r0[0].x) : 0);
      const [x2, z2] = toLocal([plan.home.x + Math.cos(h), plan.home.y + Math.sin(h)]);
      actor.current = { x, z, heading: Math.atan2(x2 - x, z2 - z), speed: 0 };
      input.current = { forward: 0, turn: 0 };
      run.current = createMissionRun(plan);
      setMission({ frame: d.frame, plan, leg: 0, data: d });
      faultKinds.current = [];
      skipped.current = 0;
      setModal(null);
      setPicked([]);
      setGoal({
        clock: kind === "school" ? schoolClock(plan, optionRef.current) : undefined,
        shop: kind === "shop" ? shoppingList(plan, plan.seed) : undefined,
        wrongItems: 0,
      });
      setRideNote({
        kind: "hint",
        text:
          kind === "delivery"
            ? "Đã nhận gói đồ – mang tới nhà người nhận, trao tận tay."
            : kind === "shop"
              ? `Mua giúp mẹ: ${shoppingList(plan, plan.seed).need.join(", ")}.`
              : "Đi học: vào lớp lúc 07:00 – đi đúng luật, không cần vội.",
      });
      setMissionFaults([]);
      setMissionLight(null);
      setMissionDone(null);
      setMissionHud(null);
      setRiding(optionRef.current !== "walk");
      setScreen("mission");
    } catch {
      setNotice("Chưa tìm được nhà và đường đi phù hợp – kiểm tra kết nối mạng rồi thử lại.");
    } finally {
      setMissionBusy(null);
    }
  }, []);
  const goalRef = useRef(goal);
  goalRef.current = goal;
  const finishMission = useCallback(
    (r: MissionRun, wrongItems: number) => {
      const c = goal?.clock;
      const now = c ? c.start + (r.time + skipped.current) / 60 : null;
      const late = !!c && now !== null && now > c.bell;
      const sc = missionScore(faultKinds.current, late, wrongItems);
      setMissionDone({
        name: MISSIONS.find((m) => m.kind === r.plan.kind)?.name ?? "Nhiệm vụ",
        km: r.travelled / 1000,
        routeKm: r.plan.legs.reduce((a, l) => a + l.route.length, 0) / 1000,
        seconds: r.time,
        score: sc.score,
        stars: sc.stars,
        lateText:
          c && now !== null
            ? late
              ? `Tới trường lúc ${fmtClock(now)} – muộn giờ vào lớp ${fmtClock(c.bell)}. Lần sau xuất phát sớm hơn để không phải vội.`
              : `Tới trường lúc ${fmtClock(now)} – kịp giờ vào lớp ${fmtClock(c.bell)}.`
            : null,
        shopText: goal?.shop ? (wrongItems ? `Mua sai / thiếu ${wrongItems} món.` : "Mua đúng đủ đồ cần mua.") : null,
      });
      setModal(null);
      setScreen("complete");
    },
    [goal],
  );
  // nhịp 5 lần / giây: tiến độ, chỉ đường, tới nơi
  useEffect(() => {
    if (screen !== "mission" || !mission) return;
    const toJ = localToJourney(mission.frame);
    const id = window.setInterval(() => {
      const r = run.current;
      if (!r) return;
      const [x, y] = toJ([actor.current.x, actor.current.z]);
      // ngoài khung lõi Nguyễn Huệ → TĐN + 400 m (xa hơn tầm sương mù 360 m): ẩn phố đi bộ, dừng mô phỏng ở đó
      const B = CORE_BOX;
      setCoreAway(x < B.x0 - 400 || x > B.x1 + 400 || y < B.y0 - 400 || y > B.y1 + 400);
      for (const e of stepMissionRun(r, { x, y }, 0.2)) {
        if (e.kind === "leg") {
          setMission((m) => (m ? { ...m, leg: r.leg } : m));
          setRideNote({ kind: "hint", text: e.text });
          if (r.plan.kind === "shop") setModal("shop");
        } else if (r.plan.kind === "delivery") setModal("deliver");
        else finishMission(r, goalRef.current?.wrongItems ?? 0);
      }
      const g = guidance(r);
      setMissionHud({ text: g.text, left: g.left, turn: g.m.turn });
      const c = goalRef.current?.clock;
      if (c) setClockMin(c.start + (r.time + skipped.current) / 60);
    }, 200);
    return () => window.clearInterval(id);
  }, [screen, mission, finishMission]);
  const fastForward = useCallback(() => {
    const r = run.current;
    if (!r || !mission) return;
    const t = fastForwardTarget(r);
    if (!t) return;
    const toLocal = journeyToLocal(mission.frame);
    const [x, z] = toLocal([t.x, t.y]);
    const [x2, z2] = toLocal([t.x + Math.cos(t.h), t.y + Math.sin(t.h)]);
    actor.current = { x, z, heading: Math.atan2(x2 - x, z2 - z), speed: 0 };
    skipped.current += skippedSeconds(t.s - r.s, optionRef.current);
    r.s = t.s;
    r.last = null;
  }, [mission]);
  const optionRef = useRef(prep.option);
  const screenRef = useRef(screen);
  useEffect(() => {
    optionRef.current = prep.option;
    screenRef.current = screen;
  }, [prep.option, screen]);
  // bản dev hoặc ?fps (đo hiệu năng): cho script Playwright đọc vị trí / trạng thái để lái vòng kín khi kiểm thử
  useEffect(() => {
    if (!import.meta.env.DEV && !showFps) return;
    (window as unknown as { __gsv2?: unknown }).__gsv2 = { actor, ride, traffic, run, mission };
  });
  const mirrorTimer = useRef<number | null>(null);
  const toggleBlinker = useCallback((side: SignalSide) => {
    const r = ride.current;
    r.blinker = r.blinker === side ? null : side;
    setBlinkerUi(r.blinker);
  }, []);
  const [lookBack, setLookBack] = useState(false);
  const lookTimer = useRef<number | null>(null);
  const lookMirror = useCallback(() => {
    const v = ride.current.vehicle;
    setMirrorText(rearViewText(checkMirror(ride.current, actor.current, traffic.current.vehicles), v));
    if (isPrimitive(v)) {
      // xe thô sơ không có gương: quay đầu ngoái nhìn phía sau
      setLookBack(true);
      if (lookTimer.current) window.clearTimeout(lookTimer.current);
      lookTimer.current = window.setTimeout(() => setLookBack(false), 1300);
    }
    if (mirrorTimer.current) window.clearTimeout(mirrorTimer.current);
    mirrorTimer.current = window.setTimeout(() => setMirrorText(null), 4500);
  }, []);
  const onRideEvent = useCallback((ev: RideEvent[]) => {
    for (const e of ev) {
      if (e.kind === "done") {
        setRideFaults(ride.current.faults.map((f) => faultText(f, ride.current.vehicle)));
        setScreen("complete");
      } else setRideNote({ kind: e.kind, text: e.text });
    }
    setRideStage(ride.current.stage);
  }, []);
  useEffect(() => {
    if (!rideNote) return;
    const id = window.setTimeout(() => setRideNote(null), rideNote.kind === "fault" ? 7000 : 9000);
    return () => window.clearTimeout(id);
  }, [rideNote]);
  useEffect(
    () => () => {
      if (mirrorTimer.current) window.clearTimeout(mirrorTimer.current);
    },
    [],
  );
  // đèn phía trước (mỗi giây, theo nhịp cập nhật đèn đi bộ): chỉ hiện khi đang chạy tới gần vạch dừng thứ hai
  const onSignal = useCallback((sig: SignalState) => {
    setSignal(sig);
    const toStop = actor.current.z - RIDE.stopLineZ;
    setLightAhead(screenRef.current === "ride" && toStop > 0 && toStop < 60 ? routeLightAt(traffic.current.time) : null);
    // biển báo phía trước (đang đi / dắt xe / chạy xe): hiện thẻ giải thích
    const sc = screenRef.current;
    const near = sc === "play" || sc === "ride" || sc === "crossing" || sc === "crossing_go" ? signAheadOf(actor.current) : null;
    setSignNear((prev) => (prev?.id === near?.id ? prev : near));
  }, []);
  // Q / R xi nhan, G nhìn gương khi chạy xe gắn máy trên làn
  useEffect(() => {
    if (screen !== "ride") return;
    const key = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "KeyQ") toggleBlinker("left");
      if (e.code === "KeyR") toggleBlinker("right");
      if (e.code === "KeyG") lookMirror();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [screen, toggleBlinker, lookMirror]);
  useEffect(() => {
    const keys = new Set<string>();
    const sync = () => {
      input.current = {
        forward: (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0),
        turn: (keys.has("KeyD") || keys.has("ArrowRight") ? -1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? -1 : 0),
      };
    };
    const down = (e: KeyboardEvent) => {
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        keys.add(e.code);
        sync();
        e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.delete(e.code);
      sync();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
  // Q / R: báo rẽ trái / phải bằng tay khi đang ngồi trên xe
  useEffect(() => {
    if (screen !== "play" || !riding) return;
    const key = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === "KeyQ") signalTurn("left");
      if (e.code === "KeyR") signalTurn("right");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [screen, riding, signalTurn]);
  useEffect(() => {
    if (!riding) setSignalUi(null);
  }, [riding]);
  // E: lên / xuống xe khi đang chơi bằng xe đạp hoặc xe đạp điện
  useEffect(() => {
    if (screen !== "play" || !RIDEABLE(prep.option)) return;
    const key = (e: KeyboardEvent) => {
      if (e.code === "KeyE" && !e.repeat) setRiding((r) => !r);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [screen, prep.option]);
  const avatar = AVATARS.find((x) => x.id === prep.avatar) ?? AVATARS[0];
  const decideCrossing = (choice: CrossingChoice) => {
    const result = assessCrossing(choice, signal, threat.current);
    setNotice(result.message);
    if (result.safe) setScreen("crossing_go");
  };
  const restartMission = (next: "lobby" | "prepare") => {
    actor.current = createSliceActor();
    input.current = { forward: 0, turn: 0 };
    safetyRef.current = null;
    setSafety(null);
    setNotice(null);
    setRiding(false);
    ride.current = createMotoRide();
    run.current = null;
    setModal(null);
    setCoreAway(false);
    setGoal(null);
    setClockMin(null);
    setMissionFaults([]);
    setMissionLight(null);
    setMission(null);
    setMissionHud(null);
    setMissionDone(null);
    setLookBack(false);
    setRideStage("merge");
    setRideNote(null);
    setMirrorText(null);
    setBlinkerUi(null);
    setRideFaults([]);
    setLightAhead(null);
    setScreen(next);
  };
  const onSafety = useCallback((kind: StreetSafety) => {
    if (kind !== safetyRef.current) {
      safetyRef.current = kind;
      setSafety(kind);
    }
  }, []);
  const onReached = useCallback(() => {
    setNotice(null);
    setRiding(false); // tới mép lối qua đường: xuống xe, dắt xe qua vạch
    actor.current.heading = CROSS_HEADING;
    setScreen("crossing");
  }, []);
  const onCrossed = useCallback(() => {
    const opt = optionRef.current;
    if (opt === "walk") {
      setScreen("complete");
      return;
    }
    // xe gắn máy / xe đạp / xe đạp điện: đã dắt xe qua lối qua đường → ra mép làn xe (ngoài phố đi bộ), lên xe
    actor.current = rideStartActor();
    ride.current = createMotoRide(opt);
    setRideStage("merge");
    setBlinkerUi(null);
    setMirrorText(null);
    setRideFaults([]);
    setRideNote({
      kind: "hint",
      text:
        opt === "moto"
          ? "Đã dắt xe ra mép làn xe – ngoài phố đi bộ. Nổ máy, lên xe; quan sát kỹ trước khi vào làn."
          : "Đã dắt xe ra mép làn xe. Lên xe; ngoái nhìn sau, giơ tay trái báo rẽ rồi vào làn bên phải trong cùng.",
    });
    setRiding(true);
    setScreen("ride");
  }, []);
  const showHeader = screen !== "lobby" && screen !== "prepare";
  /** đoạn chạy trên làn bằng xe thô sơ (xe đạp, xe đạp điện): tay báo rẽ, ngoái nhìn sau, làn bên phải trong cùng */
  const primRide = prep.option === "bike" || prep.option === "ebike";
  return (
    <main className="gs2-fill relative min-h-[calc(100dvh-4rem)] overflow-hidden bg-[#bfe7f5] text-slate-900">
      <style>{`.gs2-ls-only { display: none; }
      @media (max-height: 500px) and (orientation: landscape) {
      /* điện thoại ngang: game chiếm trọn màn hình – ẩn thanh menu của web, có nút loa + Thoát riêng trong game */
      header[data-game3d] { display: none; }
      .gs2-fill { min-height: 100dvh !important; }
      .gs2-ls-only { display: flex; }
      section[data-gsv2] [data-gsv2-ridebuttons] { right: 6.6rem; }
      [data-gsv2-mount], [data-gsv2-pushnote] { top: 3.6rem !important; }
      section[data-gsv2] [data-gsv2-prepare] { max-width: none; width: 100%; max-height: calc(100dvh - 1.2rem); }
      [data-prep-avatars] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      [data-prep-options] { grid-template-columns: repeat(4, minmax(0, 1fr)); }
      [data-prep-helmet] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      [data-prep-actions] { position: sticky; bottom: -0.65rem; padding: 0.4rem 0 0.2rem; background: rgb(2 6 23 / 0.92); }
      section[data-gsv2] { padding: 0.6rem 0.9rem; }
      section[data-gsv2] [data-gsv2-top] > header { max-width: 30rem; padding: 0.55rem 0.9rem; }
      section[data-gsv2] [data-gsv2-top] > header p:last-child:not([data-gsv2-ridegoal]):not([data-gsv2-lightahead]) { display: none; }
      section[data-gsv2] [data-gsv2-ridebuttons] { top: 0.6rem; bottom: auto; flex-direction: row; }
      section[data-gsv2] [data-gsv2-top] > header p[data-gsv2-ridegoal], section[data-gsv2] [data-gsv2-top] > header p[data-gsv2-lightahead] { display: block; }
      section[data-gsv2] [data-gsv2-top] > header h1 { margin-top: 0.1rem; font-size: 1.45rem; line-height: 1.05; }
      section[data-gsv2] > div { gap: 0.45rem; padding: 0.65rem; }
      section[data-gsv2] > div[data-gsv2-top] { padding: 0; gap: 0.4rem; }
      section[data-gsv2] > div button { min-height: 2.5rem; padding-top: 0.45rem; padding-bottom: 0.45rem; }
      section[data-gsv2] > div .grid { gap: 0.35rem; }
      section[data-gsv2] > div .grid span, section[data-gsv2] > div .text-xs { display: none; }
      section[data-gsv2] > div label { min-height: 2.25rem; }
      section[data-gsv2] [data-vehicle-checks] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
      section[data-gsv2][data-screen="prepare"] [data-gsv2-top] > header { display: none; }
    }`}</style>
      <SafeCanvas
        className="absolute inset-0"
        fallback={<Fallback />}
        label="Phố đi bộ Nguyễn Huệ – sảnh Game 3D"
        fov={48}
        onError={() => gs2Boot.done("scene", "Chế độ 2D (cảnh 3D lỗi)")}
      >
        <GameWorld
          actor={actor}
          input={input}
          model={avatar.model}
          helmet={prep.helmet}
          strapped={prep.helmetStrapped}
          option={prep.option}
          screen={screen}
          riding={riding}
          traffic={traffic}
          crowd={crowd}
          threat={threat}
          onReached={onReached}
          onCrossed={onCrossed}
          onSafety={onSafety}
          onSignal={onSignal}
          fpsOut={showFps ? fpsOut : null}
          gestures={gestures}
          mountAt={mountAt}
          ride={ride}
          onRideEvent={onRideEvent}
          lookBack={lookBack}
          mission={screen === "mission" || (screen === "complete" && missionDone) ? mission : null}
          onMissionFault={onMissionFault}
          coreAway={(screen === "mission" || screen === "complete") && !!mission && coreAway}
          onMissionLight={setMissionLight}
        />
      </SafeCanvas>
      {showFps && (
        <span ref={fpsOut} data-gsv2-fps className="pointer-events-none absolute right-2 top-2 z-20 rounded bg-black/70 px-2 py-1 font-mono text-xs text-white">
          …
        </span>
      )}
      <section
        data-gsv2
        data-screen={screen}
        className="gs2-fill pointer-events-none relative z-10 mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl flex-col justify-between p-4 sm:p-6"
      >
        {/* khung trên: tiêu đề nhiệm vụ + bảng đèn/quyết định (đặt trên cùng để không che nhân vật – góp ý trên điện thoại 03/12) */}
        <div data-gsv2-top className="flex flex-col items-start gap-2">
          {/* sảnh + chuẩn bị: không có thẻ tiêu đề (chủ dự án 04/12: bỏ "Game 3D – Đi học an toàn") – chỉ thẻ nhiệm vụ khi đang chơi */}
          <header
            hidden={!showHeader}
            className="self-start rounded-xl border border-white/60 bg-white/80 px-3 py-1.5 shadow-lg backdrop-blur sm:rounded-2xl sm:px-4 sm:py-2"
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-blue-700 sm:text-xs sm:tracking-[0.16em]">
              {mission || missionDone ? "Nhiệm vụ từ nhà" : `Nhiệm vụ · ${V2_LOBBY.place}`}
            </p>
            <h1 className="text-base font-black leading-tight sm:text-xl">
              {screen === "mission" && mission
                ? `${MISSIONS.find((m) => m.kind === mission.plan.kind)?.name}: tới ${mission.plan.legs[mission.leg].to.name}`
                : TITLES[screen]}
            </h1>
            {screen === "play" && (
              <p className="text-xs text-slate-700 sm:text-sm">
                {touch ? "Kéo cần điều khiển bên phải" : "Dùng WASD / phím mũi tên"} để tới vòng vàng ở mép lối qua đường.
              </p>
            )}
            {screen === "ride" && (
              <p className="text-xs font-bold text-slate-800 sm:text-sm" data-gsv2-ridegoal>
                {primRide
                  ? rideStage === "merge"
                    ? touch
                      ? "Ngoái nhìn sau, giơ tay trái báo rẽ rồi vào làn bên phải trong cùng"
                      : "G ngoái nhìn sau · Q giơ tay trái · W / ↑ vào làn bên phải trong cùng"
                    : rideStage === "ride"
                      ? "Đi làn bên phải trong cùng, chạy chậm, giữ khoảng cách · dừng trước vạch khi đèn đỏ"
                      : touch
                        ? "Ngoái nhìn sau, giơ tay phải, tấp vào vòng vàng sát lề rồi dừng hẳn"
                        : "G ngoái nhìn sau · R giơ tay phải · tấp vào vòng vàng sát lề, S / ↓ phanh dừng hẳn"
                  : rideStage === "merge"
                    ? touch
                      ? "Nhìn gương, bật xi nhan trái rồi vào làn khi phía sau thông thoáng"
                      : "G nhìn gương · Q xi nhan trái · W / ↑ vào làn khi phía sau thông thoáng"
                    : rideStage === "ride"
                      ? "Giữ làn, chạy chậm, giữ khoảng cách · dừng trước vạch khi đèn đỏ"
                      : touch
                        ? "Nhìn gương, bật xi nhan phải, tấp vào vòng vàng sát lề rồi dừng hẳn"
                        : "G nhìn gương · R xi nhan phải · tấp vào vòng vàng sát lề, S / ↓ phanh dừng hẳn"}
              </p>
            )}
            {screen === "ride" && lightAhead && (
              <p
                className={`text-xs font-black sm:text-sm ${lightAhead === "red" ? "text-red-700" : lightAhead === "yellow" ? "text-amber-700" : "text-emerald-700"}`}
                data-gsv2-lightahead
              >
                Đèn phía trước:{" "}
                {lightAhead === "red" ? "ĐỎ – dừng trước vạch" : lightAhead === "yellow" ? "VÀNG – chuẩn bị dừng" : "XANH – được đi, vẫn quan sát"}
              </p>
            )}
          </header>
          {(screen === "crossing" || screen === "crossing_go") && (
            <div className="pointer-events-auto grid max-w-xl gap-1.5 rounded-2xl bg-slate-950/85 p-3 text-sm text-white shadow-2xl backdrop-blur sm:gap-2 sm:rounded-3xl sm:p-4 sm:text-base">
              <p className={`font-black ${signal.pedestrian === "walk" ? "text-emerald-300" : "text-red-300"}`}>
                Đèn người đi bộ: {signal.pedestrian === "walk" ? "XANH – được phép qua" : "ĐỎ – phải chờ"} · còn {signal.remainingSeconds} giây
              </p>
              {screen === "crossing" && (
                <p className="text-xs text-slate-200 sm:text-sm">Xe trên làn này chạy từ phía UBND xuống. Nhìn trái, nhìn phải, rồi chọn:</p>
              )}
              {notice && (
                <p className="rounded-xl bg-white/12 px-3 py-2 font-bold sm:rounded-2xl sm:p-3" role="status">
                  {notice}
                </p>
              )}
              {screen === "crossing" && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => decideCrossing("wait_for_walk")}
                    className="min-h-11 rounded-xl bg-white/15 px-3 py-2 text-left font-bold sm:min-h-12 sm:rounded-2xl sm:px-4 sm:py-3"
                  >
                    Chờ tín hiệu cho phép
                  </button>
                  <button
                    onClick={() => decideCrossing("cross_now")}
                    className="min-h-11 rounded-xl bg-amber-300 px-3 py-2 text-left font-black text-slate-950 sm:min-h-12 sm:rounded-2xl sm:px-4 sm:py-3"
                  >
                    Qua vạch khi an toàn
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        {screen === "lobby" ? (
          <div className="pointer-events-auto grid gap-3 rounded-3xl bg-slate-950/80 p-4 text-white shadow-2xl backdrop-blur sm:grid-cols-4">
            <div className="sm:col-span-4 text-sm font-bold text-amber-300">Chọn nhiệm vụ</div>
            {MISSIONS.map((m) => (
              <button
                onClick={() => {
                  setMissionKind(m.kind);
                  setScreen("prepare");
                }}
                key={m.kind}
                data-gsv2-mission={m.kind}
                className="min-h-12 rounded-2xl bg-white/12 px-4 py-3 text-left font-bold transition hover:bg-amber-300 hover:text-slate-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white"
              >
                {m.name}
                <span className="mt-0.5 block text-xs font-semibold opacity-75">{m.note}</span>
              </button>
            ))}
            <button
              onClick={() => {
                setMissionKind(null);
                setScreen("prepare");
              }}
              data-gsv2-mission="practice"
              className="min-h-12 rounded-2xl bg-white/12 px-4 py-3 text-left font-bold transition hover:bg-amber-300 hover:text-slate-950 focus-visible:outline focus-visible:outline-4 focus-visible:outline-white"
            >
              Luyện tập qua đường
              <span className="mt-0.5 block text-xs font-semibold opacity-75">Tại phố đi bộ Nguyễn Huệ</span>
            </button>
          </div>
        ) : screen === "prepare" ? (
          <div
            data-gsv2-prepare
            className="pointer-events-auto grid max-h-[calc(100dvh-10rem)] gap-3 overflow-y-auto overscroll-contain rounded-3xl bg-slate-950/85 p-4 text-white shadow-2xl backdrop-blur sm:max-w-[38rem]"
          >
            <div className="grid gap-2 sm:grid-cols-3" data-prep-avatars>
              {AVATARS.map((x) => (
                <button
                  onClick={() => setPrep((p) => ({ ...p, avatar: x.id }))}
                  key={x.id}
                  className={`min-h-12 rounded-2xl px-4 py-3 text-left font-bold ${prep.avatar === x.id ? "bg-amber-300 text-slate-950" : "bg-white/12"}`}
                >
                  {x.label}: {x.name}
                </button>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-2" data-prep-options>
              {START_OPTIONS.map((x) => (
                <button
                  onClick={() => setPrep((p) => ({ ...p, option: x.id }))}
                  key={x.id}
                  className={`rounded-2xl px-4 py-3 text-left ${prep.option === x.id ? "bg-sky-300 text-slate-950" : "bg-white/12"}`}
                >
                  <b>{x.name}</b>
                  <span className="mt-1 block text-sm opacity-80">{x.note}</span>
                </button>
              ))}
            </div>
            <div className="grid gap-2 sm:grid-cols-2" data-prep-helmet>
              <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold">
                <input
                  checked={prep.helmet}
                  onChange={(e) => setPrep((p) => ({ ...p, helmet: e.target.checked, helmetStrapped: e.target.checked ? p.helmetStrapped : false }))}
                  type="checkbox"
                  className="h-5 w-5"
                />
                Đã đội mũ bảo hiểm
              </label>
              <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold">
                <input
                  checked={prep.helmetStrapped}
                  disabled={!prep.helmet}
                  onChange={(e) => setPrep((p) => ({ ...p, helmetStrapped: e.target.checked }))}
                  type="checkbox"
                  className="h-5 w-5 disabled:opacity-50"
                />
                Đã cài quai đúng quy cách
              </label>
            </div>
            <p className="text-xs text-slate-300">Mô phỏng chỉ ghi nhận thao tác học tập; không thể tự kiểm định mũ đạt quy chuẩn kỹ thuật.</p>
            {prep.option !== "walk" && (
              <div className="grid gap-2 sm:grid-cols-2" data-vehicle-checks>
                <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold">
                  <input
                    checked={prep.tiresChecked}
                    onChange={(e) => setPrep((p) => ({ ...p, tiresChecked: e.target.checked }))}
                    type="checkbox"
                    className="h-5 w-5"
                  />
                  Đã kiểm tra lốp
                </label>
                <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold">
                  <input
                    checked={prep.brakesChecked}
                    onChange={(e) => setPrep((p) => ({ ...p, brakesChecked: e.target.checked }))}
                    type="checkbox"
                    className="h-5 w-5"
                  />
                  Đã kiểm tra phanh
                </label>
                <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold">
                  <input
                    checked={prep.bellOrLightsChecked}
                    onChange={(e) => setPrep((p) => ({ ...p, bellOrLightsChecked: e.target.checked }))}
                    type="checkbox"
                    className="h-5 w-5"
                  />
                  {prep.option === "bike" ? "Đã kiểm tra chuông" : prep.option === "moto" ? "Đã kiểm tra đèn, xi nhan" : "Đã kiểm tra đèn"}
                </label>
                {prep.option === "moto" && (
                  <>
                    <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold">
                      <input
                        checked={!!prep.mirrorsChecked}
                        onChange={(e) => setPrep((p) => ({ ...p, mirrorsChecked: e.target.checked }))}
                        type="checkbox"
                        className="h-5 w-5"
                      />
                      Đã chỉnh gương chiếu hậu
                    </label>
                    <label className="flex min-h-12 items-center gap-3 rounded-2xl bg-white/12 px-4 font-bold">
                      <input
                        checked={!!prep.ageConfirmed}
                        onChange={(e) => setPrep((p) => ({ ...p, ageConfirmed: e.target.checked }))}
                        type="checkbox"
                        className="h-5 w-5"
                      />
                      Em đã đủ 16 tuổi
                    </label>
                  </>
                )}
              </div>
            )}
            {notice && (
              <p className="rounded-2xl bg-white/12 p-3 font-bold text-amber-200" role="status">
                {notice}
              </p>
            )}
            <div className="flex gap-3" data-prep-actions>
              <button onClick={() => setScreen("lobby")} className="min-h-12 rounded-2xl bg-white/15 px-5 font-bold">
                Quay lại
              </button>
              <button
                onClick={() => {
                  const result = checkPreparation(prep);
                  setNotice(result.message);
                  if (result.ready) {
                    setNotice(null);
                    // bắt đầu chơi → tự bật tiếng theo quy ước của web (trừ khi học sinh đã tự tắt)
                    fxActivityStart();
                    if (missionKind) void startMission(missionKind);
                    else setScreen("play");
                  }
                }}
                className="min-h-12 rounded-2xl bg-amber-300 px-5 font-black text-slate-950"
              >
                Kiểm tra trước khi đi
              </button>
            </div>
          </div>
        ) : screen === "complete" ? (
          <div className="pointer-events-auto grid max-w-md gap-2 self-end rounded-2xl bg-emerald-800/90 p-3 text-white shadow-2xl backdrop-blur sm:gap-3 sm:rounded-3xl sm:p-4">
            {missionDone && (
              <p className="text-lg font-black text-amber-200" data-gsv2-score>
                {"★".repeat(missionDone.stars)}
                {"☆".repeat(3 - missionDone.stars)} {missionDone.score}/100 điểm{" "}
                <span className="text-xs font-semibold text-emerald-100">(luật chơi của trò chơi)</span>
              </p>
            )}
            {missionDone?.lateText && <p className="text-xs font-bold text-emerald-50 sm:text-sm">{missionDone.lateText}</p>}
            {missionDone?.shopText && <p className="text-xs font-bold text-emerald-50 sm:text-sm">{missionDone.shopText}</p>}
            {missionDone && (
              <p className="text-sm font-bold text-emerald-50 sm:text-base" data-gsv2-missiondone>
                Hoàn thành nhiệm vụ “{missionDone.name}” · tuyến dài {missionDone.routeKm.toLocaleString("vi-VN", { maximumFractionDigits: 1 })} km (em tự đi{" "}
                {missionDone.km.toLocaleString("vi-VN", { maximumFractionDigits: 2 })} km, còn lại tua nhanh) · thời gian {Math.floor(missionDone.seconds / 60)}{" "}
                phút {Math.round(missionDone.seconds % 60)} giây
              </p>
            )}
            <b className="text-sm sm:text-base" hidden={!!missionDone}>
              {prep.option === "moto"
                ? "Hoàn thành chặng xe gắn máy"
                : prep.option === "walk"
                  ? "Hoàn thành vòng nhiệm vụ an toàn"
                  : `Hoàn thành chặng ${prep.option === "ebike" ? "xe đạp điện" : "xe đạp"}`}
            </b>
            {missionDone ? (
              missionFaults.length === 0 ? (
                <p className="text-xs text-emerald-50 sm:text-sm">Em đi đúng luật trên cả tuyến. Lượt sau sẽ bắt đầu từ một nhà khác.</p>
              ) : (
                <div className="grid max-h-[40dvh] gap-1 overflow-y-auto text-xs text-emerald-50 sm:text-sm" data-gsv2-mfaults>
                  <p>Cần rút kinh nghiệm {missionFaults.length} điều:</p>
                  <ul className="list-disc space-y-1 pl-4">
                    {missionFaults.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              )
            ) : prep.option === "walk" ? (
              <p className="text-xs text-emerald-50 sm:text-sm">Em đã quan sát, chờ đèn dành cho người đi bộ và qua đường đúng vạch.</p>
            ) : rideFaults.length === 0 ? (
              <p className="text-xs text-emerald-50 sm:text-sm">
                {prep.option === "moto"
                  ? "Em đã dắt xe qua phố đi bộ, qua đường đúng vạch, vào làn có nhìn gương và xi nhan, chấp hành đèn tín hiệu và tấp vào lề an toàn."
                  : "Em đã qua đường đúng vạch, vào làn có ngoái nhìn sau và báo rẽ bằng tay, đi đúng làn bên phải trong cùng, chấp hành đèn tín hiệu và tấp vào lề an toàn."}
              </p>
            ) : (
              <div className="grid max-h-[40dvh] gap-1 overflow-y-auto text-xs text-emerald-50 sm:text-sm" data-gsv2-faults>
                <p>Em đã tới điểm dừng. Cần rút kinh nghiệm {rideFaults.length} điều:</p>
                <ul className="list-disc space-y-1 pl-4">
                  {rideFaults.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => restartMission("prepare")}
                className="min-h-10 rounded-xl bg-white px-4 text-sm font-bold text-emerald-900 sm:min-h-11 sm:rounded-2xl sm:text-base"
              >
                Chơi lại
              </button>
              <button
                onClick={() => restartMission("lobby")}
                className="min-h-10 rounded-xl bg-white/15 px-4 text-sm font-bold sm:min-h-11 sm:rounded-2xl sm:text-base"
              >
                Về sảnh
              </button>
            </div>
          </div>
        ) : screen === "mission" ? (
          <div
            data-gsv2-missionhud
            className={`pointer-events-auto grid gap-2 self-start rounded-xl bg-slate-950/85 px-3 py-2 text-white shadow-2xl backdrop-blur sm:rounded-2xl sm:px-4 sm:py-3 ${touch ? "max-w-[calc(100%-10rem)]" : "max-w-xl"}`}
            role="status"
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl leading-none sm:text-4xl" aria-hidden>
                {TURN_ICON[missionHud?.turn ?? "straight"] ?? "⬆"}
              </span>
              <div className="min-w-0">
                <b className="block text-base sm:text-lg">{missionHud?.text ?? "Đang chuẩn bị đường đi…"}</b>
                {missionHud && (
                  <span className="text-xs text-white/75 sm:text-sm">
                    Còn khoảng {(missionHud.left / 1000).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} km · đi theo vạch vàng
                  </span>
                )}
              </div>
            </div>
            {goal?.clock && clockMin !== null && (
              <span data-gsv2-clock className={`text-sm font-black ${clockMin > goal.clock.bell ? "text-red-300" : "text-sky-200"}`}>
                🕒 {fmtClock(clockMin)} · vào lớp {fmtClock(goal.clock.bell)}
                {clockMin > goal.clock.bell ? " – đã muộn, vẫn đi đúng luật!" : ""}
              </span>
            )}
            {goal?.shop && mission?.leg === 0 && <span className="text-sm font-bold text-sky-200">🛒 Cần mua: {goal.shop.need.join(", ")}</span>}
            {missionLight && (
              <span
                data-gsv2-mlight
                className={`text-sm font-black ${missionLight.light === "red" ? "text-red-300" : missionLight.light === "yellow" ? "text-amber-300" : "text-emerald-300"}`}
              >
                Đèn phía trước ({Math.round(missionLight.dist)} m):{" "}
                {missionLight.light === "red"
                  ? "ĐỎ – dừng trước nút giao"
                  : missionLight.light === "yellow"
                    ? "VÀNG – chuẩn bị dừng"
                    : "XANH – được đi, vẫn quan sát"}
              </span>
            )}
            {rideNote && <span className={`font-bold ${rideNote.kind === "fault" ? "text-red-300" : "text-amber-200"}`}>{rideNote.text}</span>}
            <div className="flex flex-wrap gap-2">
              <button onClick={fastForward} className="min-h-10 rounded-xl bg-amber-300 px-3 text-sm font-black text-slate-950" data-gsv2-ff>
                Tua nhanh tới ngã rẽ ⏩
              </button>
              <button onClick={() => restartMission("lobby")} className="min-h-10 rounded-xl bg-white/15 px-3 text-sm font-bold">
                Bỏ nhiệm vụ
              </button>
            </div>
          </div>
        ) : screen === "ride" ? (
          <div
            className={`pointer-events-auto grid gap-1 self-start rounded-xl px-3 py-2 ${touch ? "max-w-[calc(100%-10rem)]" : "max-w-xl"} text-sm text-white shadow-2xl backdrop-blur sm:rounded-2xl sm:px-4 sm:py-3 sm:text-base ${safety === "collision" || rideNote?.kind === "fault" ? "bg-red-800/90" : "bg-slate-950/80"}`}
            role="status"
            data-gsv2-ride
          >
            <b>
              {safety === "collision"
                ? "Dừng lại! Em đã va chạm xe."
                : (rideNote?.text ??
                  (blinkerUi
                    ? primRide
                      ? `Đang giơ tay ${blinkerUi === "left" ? "trái" : "phải"} báo rẽ – giữ đến khi chuyển hướng xong`
                      : `Xi nhan ${blinkerUi === "left" ? "trái" : "phải"} đang bật`
                    : primRide
                      ? "Đi chậm, sát làn bên phải; ngoái nhìn sau trước khi chuyển hướng"
                      : "Chạy chậm, quan sát gương trước khi chuyển hướng"))}
            </b>
            {mirrorText && <span className="font-bold text-sky-200">{mirrorText}</span>}
          </div>
        ) : (
          <div
            className={`pointer-events-auto self-start rounded-xl px-3 py-2 text-sm text-white shadow-2xl backdrop-blur sm:rounded-2xl sm:px-4 sm:py-3 sm:text-base ${safety === "collision" ? "bg-red-800/90" : safety === "near_vehicle" ? "bg-amber-700/90" : "bg-slate-950/80"}`}
            role="status"
          >
            <b>
              {safety === "collision"
                ? "Dừng lại! Em đã va chạm xe."
                : safety === "near_vehicle"
                  ? "Xe đang ở gần – quan sát và giữ khoảng cách."
                  : screen === "play"
                    ? riding
                      ? signalUi
                        ? `Đang báo rẽ ${signalUi === "left" ? "trái" : "phải"} bằng tay – quan sát phía sau trước khi rẽ`
                        : touch
                          ? "Đi chậm, nhường người đi bộ · thả cần để phanh"
                          : "Đi chậm, nhường người đi bộ · S / ↓ phanh · Q / R báo rẽ trái / phải"
                      : "Đi tới vòng vàng ở mép lối qua đường"
                    : screen === "crossing_go"
                      ? "Đi thẳng theo vạch, không chạy, không dừng giữa đường"
                      : "Nhìn trái – nhìn phải"}
            </b>
          </div>
        )}
        {signNear && (screen === "play" || screen === "ride" || screen === "crossing" || screen === "crossing_go") && (
          <SignCard sign={signNear} compact={touch} />
        )}
        {screen === "play" && prep.option === "moto" && (
          <p
            data-gsv2-pushnote
            className={`pointer-events-none absolute max-w-[16rem] rounded-2xl bg-amber-300 px-4 py-2 text-sm font-black text-slate-950 shadow-2xl ${touch ? "right-3 top-3" : "bottom-6 right-6"}`}
          >
            Phố đi bộ: tắt máy, dắt xe – không chạy xe máy giữa người đi bộ ({LAW36.D33_K3_B.article} {LAW36.D33_K3_B.clause})
          </p>
        )}
        {screen === "ride" && (
          <div
            className={`pointer-events-auto absolute flex gap-2 ${touch ? "bottom-[11.5rem] right-3 flex-col items-end" : "bottom-6 right-6"}`}
            data-gsv2-ridebuttons
          >
            <button
              onClick={() => toggleBlinker("left")}
              aria-label={primRide ? "Giơ tay trái báo rẽ" : "Xi nhan trái"}
              aria-pressed={blinkerUi === "left"}
              className={`min-h-11 rounded-xl px-3 text-sm font-black shadow-xl ${blinkerUi === "left" ? "bg-amber-300 text-slate-950" : "bg-slate-950/80 text-white"}`}
            >
              {primRide ? (touch ? "⬅ Tay trái" : "⬅ Tay báo rẽ trái (Q)") : touch ? "⬅ Xi nhan" : "⬅ Xi nhan trái (Q)"}
            </button>
            <button
              onClick={lookMirror}
              aria-label={primRide ? "Ngoái nhìn phía sau" : "Nhìn gương chiếu hậu"}
              className="min-h-11 rounded-xl bg-sky-300 px-3 text-sm font-black text-slate-950 shadow-xl"
            >
              {primRide ? (touch ? "Nhìn sau" : "Ngoái nhìn sau (G)") : touch ? "Gương" : "Nhìn gương (G)"}
            </button>
            <button
              onClick={() => toggleBlinker("right")}
              aria-label={primRide ? "Giơ tay phải báo rẽ" : "Xi nhan phải"}
              aria-pressed={blinkerUi === "right"}
              className={`min-h-11 rounded-xl px-3 text-sm font-black shadow-xl ${blinkerUi === "right" ? "bg-amber-300 text-slate-950" : "bg-slate-950/80 text-white"}`}
            >
              {primRide ? (touch ? "Tay phải ➡" : "Tay báo rẽ phải (R) ➡") : touch ? "Xi nhan ➡" : "Xi nhan phải (R) ➡"}
            </button>
          </div>
        )}
        {screen === "play" && RIDEABLE(prep.option) && (
          <button
            data-gsv2-mount
            onClick={() => setRiding((r) => !r)}
            className={`pointer-events-auto absolute min-h-12 rounded-2xl bg-amber-300 px-5 py-2 font-black text-slate-950 shadow-2xl ${touch ? "right-3 top-3" : "bottom-6 right-6"}`}
          >
            {riding ? "Xuống xe, dắt xe" : `Lên ${prep.option === "ebike" ? "xe đạp điện" : "xe đạp"}`}
            {!touch && " (E)"}
          </button>
        )}
        {screen === "play" && riding && touch && (
          <div className="pointer-events-auto absolute bottom-16 left-3 flex gap-2" data-gsv2-turnsignal>
            {(["left", "right"] as const).map((side) => (
              <button
                key={side}
                onClick={() => signalTurn(side)}
                aria-pressed={signalUi === side}
                className={`min-h-11 rounded-xl px-3 text-sm font-black shadow-xl ${signalUi === side ? "bg-amber-300 text-slate-950" : "bg-slate-950/80 text-white"}`}
              >
                {side === "left" ? "⬅ Báo rẽ trái" : "Báo rẽ phải ➡"}
              </button>
            ))}
          </div>
        )}
        {(screen === "play" || screen === "ride" || screen === "mission") && touch && <TouchJoystick input={input} />}
        {/* ghi nguồn đầy đủ ở trang Minh bạch (#nguon-ban-do); tại chỗ chỉ giữ ghi công tối thiểu theo giấy phép ODbL */}
        <a
          href="/minh-bach#nguon-ban-do"
          target="_blank"
          rel="noreferrer"
          className="pointer-events-auto fixed bottom-0.5 left-2 z-20 text-[10px] text-slate-700/70 underline"
        >
          © OpenStreetMap
        </a>
        {/* điện thoại ngang (thanh menu web bị ẩn): nút loa + Thoát trong game */}
        <div className="gs2-ls-only pointer-events-auto absolute right-2 top-2 z-30 items-center gap-1.5">
          <SoundToggle tone="dark" />
          <a href="/" className="inline-flex min-h-11 items-center rounded-full bg-ink/70 px-3 text-sm font-bold text-white backdrop-blur-sm">
            Thoát
          </a>
        </div>
        {musicReady && <RotateHint />}
        {modal === "shop" && goal?.shop && (
          <div
            className="pointer-events-auto fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-4"
            role="dialog"
            aria-label="Mua đồ ở cửa hàng"
            data-gsv2-shopmodal
          >
            <div className="grid w-full max-w-md gap-3 rounded-3xl bg-slate-950/95 p-5 text-white shadow-2xl">
              <p className="text-lg font-black">🛒 {mission?.plan.dest.name}</p>
              <p className="text-sm text-white/80">Chọn đúng những món cần mua (nhớ lại danh sách lúc ở nhà):</p>
              <div className="grid grid-cols-2 gap-2">
                {goal.shop.options.map((o) => (
                  <label key={o} className="flex min-h-11 items-center gap-2 rounded-xl bg-white/12 px-3 font-bold">
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={picked.includes(o)}
                      onChange={(e) => setPicked((p) => (e.target.checked ? [...p, o] : p.filter((x) => x !== o)))}
                    />
                    {o}
                  </label>
                ))}
              </div>
              <button
                className="min-h-12 rounded-2xl bg-amber-300 px-5 font-black text-slate-950"
                onClick={() => {
                  const wrong = shoppingMistakes(goal.shop!, picked);
                  setGoal((g) => (g ? { ...g, wrongItems: wrong } : g));
                  setModal(null);
                  setRideNote({
                    kind: "hint",
                    text: wrong ? `Mua xong (sai / thiếu ${wrong} món). Giờ về nhà theo vạch vàng.` : "Mua đúng đủ đồ! Giờ về nhà theo vạch vàng.",
                  });
                }}
              >
                Thanh toán, về nhà
              </button>
            </div>
          </div>
        )}
        {modal === "deliver" && (
          <div
            className="pointer-events-auto fixed inset-0 z-50 grid place-items-center bg-slate-950/55 p-4"
            role="dialog"
            aria-label="Giao gói đồ"
            data-gsv2-delivermodal
          >
            <div className="grid w-full max-w-sm gap-3 rounded-3xl bg-slate-950/95 p-5 text-center text-white shadow-2xl">
              <p className="text-4xl" aria-hidden>
                📦
              </p>
              <p className="text-lg font-black">Đã tới nhà người nhận</p>
              <p className="text-sm text-white/80">
                {prep.option === "walk"
                  ? "Đứng trên vỉa hè, không đứng dưới lòng đường, rồi trao gói đồ tận tay."
                  : "Dựng xe gọn sát lề, không để xe chắn lối đi, rồi trao gói đồ tận tay."}
              </p>
              <button className="min-h-12 rounded-2xl bg-amber-300 px-5 font-black text-slate-950" onClick={() => run.current && finishMission(run.current, 0)}>
                Trao gói đồ
              </button>
            </div>
          </div>
        )}
        {missionBusy && (
          <div className="pointer-events-auto fixed inset-0 z-50 grid place-items-center bg-slate-950/60 text-white" role="status" aria-live="polite">
            <p className="rounded-2xl bg-slate-950/90 px-5 py-4 text-lg font-black">{missionBusy}</p>
          </div>
        )}
      </section>
    </main>
  );
}
