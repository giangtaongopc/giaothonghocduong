// Cảnh 3D cho trang cuộn kể chuyện "Điểm mù là gì?" – 6 loại xe lớn.
// Kịch bản từng bước (camera, vùng mù, các bạn minh hoạ, tình huống) ở storySteps.ts; file này chỉ dựng cảnh và
// cho xe chuyển động. Xe container dùng Truck.tsx (đầu kéo + rơ-moóc), 5 xe còn lại dùng BigVehicles.tsx.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Group } from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import { World, type LightState } from "@/game/components/World";
import { Truck } from "@/game/components/Truck";
import { RigidVehicle, type RigidVehicleId } from "@/game/components/BigVehicles";
import { Scooter } from "@/game/components/Scooter";
import { BusStop, Pedestrian, SimpleCar } from "@/game/components/StreetProps";
import { ZoneMeshes, useZoneFade, useZoneMaterials } from "@/game/components/BlindZoneMeshes";
import { CameraRig, type CameraPose } from "@/game/components/CameraRig";
import { SceneLights } from "@/game/components/SafeCanvas";
import { headingToRotY } from "@/game/components/three-utils";
import { TagSprite } from "@/game/components/Sprites";
import { forward, toWorld, type Pose } from "@/game/logic/geometry";
import { BIG_VEHICLES, rigidFront, rigidTrace, type BigVehicleId } from "@/game/logic/bigVehicles";
import { cornerTrace, distanceAtTime, profileDuration, stateAt, truckFromFront, turnCorners, type SpeedProfile, type TruckState } from "@/game/logic/truck";
import {
  BUS_SHELTER,
  BUS_SIGN,
  BUS_STOP_CAR,
  BUS_STOP_FRONT,
  BUS_STOP_KID,
  GATE_FRONT,
  GATE_REVERSE,
  MOVE_OFF,
  STORY_FRONT,
  stepBasePose,
  storySteps,
  type StoryRider,
  type StoryStep,
} from "./storySteps";
import { useHeavy } from "@/game/logic/heavy";
import { containerTurnSim, rigidTurnSim } from "./storyTurn";
import { useTx } from "@/i18n/tx";
import { isQuay } from "@/lib/quay";

interface Props {
  vehicle: BigVehicleId;
  step: number;
  reducedMotion: boolean;
  /** Kịch bản riêng (chế độ "Dễ hiểu" của phần Thí nghiệm) thay cho câu chuyện cuộn. */
  steps?: StoryStep[];
  /** Cho kéo xoay / thu phóng: camera đặt theo bước rồi để người xem điều khiển (không bay mượt). */
  interactive?: boolean;
  /** Vật vẽ thêm trong cảnh (vùng quét, nhãn…). */
  children?: ReactNode;
}

/** Đặt camera + tâm xoay một lần mỗi khi đổi tư thế (người xem tự xoay sau đó). */
function OrbitStart({ pose }: { pose: CameraPose }) {
  const { camera, invalidate } = useThree();
  const controls = useThree((st) => st.controls) as unknown as { target: { set(x: number, y: number, z: number): void }; update(): void } | null;
  useEffect(() => {
    camera.position.set(...pose.position);
    camera.lookAt(...pose.target);
    controls?.target.set(...pose.target);
    controls?.update();
    invalidate();
  }, [pose, camera, controls, invalidate]);
  return null;
}

export function StoryScene({ vehicle, step, reducedMotion, steps: custom, interactive = false, children }: Props) {
  const steps = custom ?? storySteps(vehicle);
  const s = steps[step] ?? steps[0];
  const { size } = useThree();
  const portrait = size.width / size.height < 0.9;
  const pose = portrait ? s.cameraPortrait : s.camera;
  const [quay] = useState(isQuay);
  // Đèn mặt trời (bóng đổ) bám theo giữa thân xe ở tư thế của bước; xe container giữ như cũ
  const base = stepBasePose(s);
  const half = BIG_VEHICLES[vehicle].length / 2;
  const sun: [number, number, number] =
    vehicle === "container" ? [2, 0, -STORY_FRONT.y + 4.5] : [base.x - Math.cos(base.theta) * half, 0, -(base.y - Math.sin(base.theta) * half)];

  return (
    <>
      <SceneLights target={sun} />
      {interactive ? (
        <>
          <OrbitControls makeDefault enablePan={false} maxPolarAngle={Math.PI / 2 - 0.08} minDistance={6} maxDistance={90} />
          <OrbitStart pose={pose} />
        </>
      ) : (
        <CameraRig
          pose={pose}
          instant={reducedMotion}
          lambda={2.2}
          // màn thường: chừa chỗ cho khung chữ (dưới / bên phải); quay video (?quay=1) không có khung chữ → xe vào giữa khung
          offset={quay ? { x: 0, y: 0 } : portrait ? { x: 0, y: 0.22 } : { x: 0.17, y: 0 }}
        />
      )}
      {vehicle === "container" ? (
        <ContainerStory s={s} reducedMotion={reducedMotion} />
      ) : (
        <RigidStory key={vehicle} id={vehicle} s={s} reducedMotion={reducedMotion} />
      )}
      {s.riders?.map((r, i) => (
        <Rider key={`${step}:${i}`} r={r} base={stepBasePose(s)} />
      ))}
      {children}
    </>
  );
}

function Rider({ r, base }: { r: StoryRider; base: Pose }) {
  const p = "u" in r.at ? toWorld(r.at, base) : r.at;
  const rotY = headingToRotY(r.heading ?? base.theta);
  return (
    <group position={[p.x, 0, -p.y]}>
      {(r.kind ?? "bike") === "bike" ? <Scooter rotationY={rotY} /> : <Pedestrian rotationY={rotY} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[0.9, 1.15, 32]} />
        <meshBasicMaterial color={r.safe ? "#2BA84A" : "#E5383B"} />
      </mesh>
      {r.label && <TagSprite text={r.label} tone={r.safe ? "safe" : "danger"} position={[0, 2.8, 0]} />}
    </group>
  );
}

const to3 = (pts: { x: number; y: number }[]) => pts.map((p) => [p.x, 0.08, -p.y] as [number, number, number]);

// ---------------------------------------------------------------------------
// Xe container (đầu kéo + rơ-moóc)
// ---------------------------------------------------------------------------
function useContainerTurn() {
  return useMemo(() => {
    const start = truckFromFront(STORY_FRONT);
    // Xe dừng chờ sau vạch: đi thẳng tới sát vạch dừng rồi mới đánh lái theo khúc cua đã thử không leo lề (storyTurn.ts)
    const sim = containerTurnSim();
    const c = turnCorners("right");
    return {
      start,
      sim,
      duration: profileDuration(sim.total),
      inner: to3(cornerTrace(sim, "trailer", c.trailerInnerRear)),
      outer: to3(cornerTrace(sim, "tractor", c.tractorOuterFront)),
    };
  }, []);
}

function ContainerStory({ s, reducedMotion }: { s: StoryStep; reducedMotion: boolean }) {
  // Cảnh này vẽ xe container (Truck.tsx + vùng mù theo xe đang chọn)
  useHeavy("container");
  const turn = useContainerTurn();
  const truckState = useRef<TruckState>(turn.start);
  const turnClock = useRef(0);
  const mats = useZoneMaterials();
  const turning = s.scene === "turn";

  useZoneFade(mats, (z) => (s.zones === "all" || s.zones.includes(z) ? 1 : 0), !reducedMotion);

  // Ưu tiên −1: tính vị trí xe TRƯỚC khi Truck đọc trong cùng khung hình (không trễ một khung khi đổi bước)
  useFrame((_, dt) => {
    if (!turning) {
      truckState.current = turn.start;
      turnClock.current = 0;
      return;
    }
    if (reducedMotion) {
      truckState.current = stateAt(turn.sim, turn.sim.total);
      return;
    }
    // Lặp: chạy hết đường rẽ, dừng 1.5 giây, quay lại đầu
    turnClock.current += Math.min(dt, 0.1);
    const cycle = turn.duration + 1.5;
    const t = turnClock.current % cycle;
    truckState.current = stateAt(turn.sim, distanceAtTime(t, turn.sim.total));
  }, -1);

  return (
    <>
      <World light={s.light ?? "red"} />
      <Truck
        stateRef={truckState}
        signal={turning ? "right" : "none"}
        tractorChildren={<ZoneMeshes body="tractor" mats={mats} />}
        trailerChildren={<ZoneMeshes body="trailer" mats={mats} />}
      />
      {turning && (
        <>
          <Line points={turn.outer} color="#FFC20E" lineWidth={5} />
          <Line points={turn.inner} color="#E5383B" lineWidth={5} />
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Xe thân liền: xe tải, xe trộn bê tông, xe bồn, xe buýt, xe giường nằm
// ---------------------------------------------------------------------------
const REVERSE: SpeedProfile = { accel: 0.5, vmax: 0.8 };
const CREEP: SpeedProfile = { accel: 0.45, vmax: 0.6 };

function useRigidTurn(id: RigidVehicleId) {
  return useMemo(() => {
    const v = BIG_VEHICLES[id];
    // Trục sau đi thẳng tới khi còn cách làn hướng Đông đúng một bán kính, rồi rẽ phải 90° (storyTurn.ts)
    const sim = rigidTurnSim(id);
    const hw = v.width / 2;
    return {
      sim,
      duration: profileDuration(sim.total),
      outer: to3(rigidTrace(sim, v.rearAxle, { u: -hw, v: 0 })),
      inner: to3(rigidTrace(sim, v.rearAxle, { u: hw, v: -v.length })),
    };
  }, [id]);
}

function movedForward(p: Pose, d: number): Pose {
  const f = forward(p.theta);
  return { x: p.x + f.x * d, y: p.y + f.y * d, theta: p.theta };
}

function RigidStory({ id, s, reducedMotion }: { id: RigidVehicleId; s: StoryStep; reducedMotion: boolean }) {
  const tx = useTx("diemMu");
  const v = BIG_VEHICLES[id];
  const turn = useRigidTurn(id);
  const pose = useRef<Pose>(STORY_FRONT);
  const light = useRef<LightState>("red");
  const clock = useRef(0);
  const mats = useZoneMaterials();
  // Nhãn màu đèn (cột đèn quay mặt về phía xe, camera chỉ thấy mặt sau)
  const redTag = useRef<Group>(null);
  const greenTag = useRef<Group>(null);

  useZoneFade(mats, (z) => (s.zones === "all" || s.zones.includes(z) ? 1 : 0), !reducedMotion);

  // Mỗi bước chạy lại tình huống từ đầu
  useEffect(() => {
    clock.current = 0;
  }, [s]);

  // Ưu tiên −1: tính tư thế xe, màu đèn TRƯỚC khi xe và đèn đọc trong cùng khung hình
  useFrame((_, dt) => {
    clock.current += Math.min(dt, 0.1);
    const t = clock.current;
    switch (s.scene) {
      case "turn": {
        light.current = "green";
        const d = reducedMotion ? turn.sim.total : distanceAtTime(t % (turn.duration + 1.5), turn.sim.total);
        pose.current = rigidFront(stateAt(turn.sim, d), v.rearAxle);
        break;
      }
      case "reverse-gate": {
        // Lùi chậm vào cổng, dừng 1,6 giây rồi lặp lại
        const d = reducedMotion ? GATE_REVERSE : distanceAtTime(t % (profileDuration(GATE_REVERSE, REVERSE) + 1.6), GATE_REVERSE, REVERSE);
        pose.current = movedForward(GATE_FRONT, -d);
        break;
      }
      case "move-off": {
        // Đèn đỏ → xanh, xe nhích lên dù có bạn đứng sát mũi xe
        const cycle = MOVE_OFF.red + profileDuration(MOVE_OFF.distance, CREEP) + MOVE_OFF.hold;
        const k = reducedMotion ? cycle : t % cycle;
        light.current = k < MOVE_OFF.red ? "red" : "green";
        const d = k < MOVE_OFF.red ? 0 : distanceAtTime(k - MOVE_OFF.red, MOVE_OFF.distance, CREEP);
        pose.current = movedForward(STORY_FRONT, d);
        break;
      }
      case "bus-stop":
        light.current = "red";
        pose.current = BUS_STOP_FRONT;
        break;
      default:
        light.current = s.light ?? "red";
        pose.current = STORY_FRONT;
    }
    if (redTag.current) redTag.current.visible = light.current === "red";
    if (greenTag.current) greenTag.current.visible = light.current === "green";
  }, -1);

  const signal = s.scene === "turn" ? "right" : s.scene === "reverse-gate" ? "reverse" : "none";

  return (
    <>
      <World lightRef={light} />
      <RigidVehicle id={id} poseRef={pose} signal={signal} spin={!reducedMotion}>
        {/* Lùi vào cổng: vùng mù phía sau nằm trên vỉa hè (cao 0,15 m) – nâng lên để không bị vỉa hè che */}
        <group position={[0, s.scene === "reverse-gate" ? 0.14 : 0, 0]}>
          <ZoneMeshes polygons={v.zones} holes={v.holes} mats={mats} />
        </group>
      </RigidVehicle>
      {s.scene === "turn" && (
        <>
          <Line points={turn.outer} color="#FFC20E" lineWidth={5} />
          <Line points={turn.inner} color="#E5383B" lineWidth={5} />
        </>
      )}
      {s.scene === "reverse-gate" && (
        <TagSprite text={tx("Đèn lùi · tít tít")} tone="danger" position={[GATE_FRONT.x - 1.6, 3.2, -(GATE_FRONT.y + v.length + 1)]} px={24} />
      )}
      {s.scene === "bus-stop" && <BusStopScene />}
      {s.scene === "move-off" && (
        <>
          <group ref={redTag}>
            <TagSprite text={tx("Đèn đỏ: đang chờ")} tone="info" position={[STORY_FRONT.x, 4.7, -STORY_FRONT.y + 1.2]} px={24} />
          </group>
          <group ref={greenTag} visible={false}>
            <TagSprite text={tx("Đèn xanh: xe lăn bánh")} tone="info" position={[STORY_FRONT.x, 4.7, -STORY_FRONT.y + 1.2]} px={24} />
          </group>
        </>
      )}
    </>
  );
}

/** Trạm xe buýt + ô tô phía sau bị xe buýt che mất tầm nhìn tới bạn đang băng qua đầu xe. */
function BusStopScene() {
  const tx = useTx("diemMu");
  // Mắt người lái ô tô (ngồi bên trái, sau cản trước 1,6 m) → bạn đang băng qua đầu xe buýt
  const eye = toWorld({ u: -0.35, v: -1.6 }, BUS_STOP_CAR);
  const kid = BUS_STOP_KID;
  return (
    <>
      <BusStop at={BUS_SHELTER} sign={BUS_SIGN} />
      <SimpleCar position={[BUS_STOP_CAR.x, 0, -BUS_STOP_CAR.y]} rotationY={headingToRotY(BUS_STOP_CAR.theta)} color="#F5F5F5" />
      <Line
        points={[
          [eye.x, 1.15, -eye.y],
          [kid.x, 1.1, -kid.y],
        ]}
        color="#E5383B"
        lineWidth={3}
        dashed
        dashSize={0.5}
        gapSize={0.35}
      />
      <TagSprite text={tx("Xe sau không thấy bạn")} tone="danger" position={[BUS_STOP_CAR.x, 2.6, -(BUS_STOP_CAR.y - 2.2)]} px={24} />
    </>
  );
}
