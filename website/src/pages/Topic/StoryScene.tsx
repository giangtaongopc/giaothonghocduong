// Cảnh 3D cho trang cuộn kể chuyện "Điểm mù là gì?".

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { World } from "@/game/components/World";
import { Truck } from "@/game/components/Truck";
import { Scooter } from "@/game/components/Scooter";
import { ZoneMeshes, useZoneFade, useZoneMaterials } from "@/game/components/BlindZoneMeshes";
import { CameraRig, type CameraPose } from "@/game/components/CameraRig";
import { SceneLights } from "@/game/components/SafeCanvas";
import { headingToRotY } from "@/game/components/three-utils";
import { TagSprite } from "@/game/components/Sprites";
import { NORTH, toWorld, type Pose } from "@/game/logic/geometry";
import type { ZoneId } from "@/game/logic/blindZone";
import {
  arc,
  cornerTrace,
  distanceAtTime,
  profileDuration,
  simulate,
  stateAt,
  straight,
  truckFromFront,
  turnCorners,
  type TruckState,
} from "@/game/logic/truck";
import { NORTHBOUND } from "@/game/logic/world";

export interface StoryStep {
  zones: ZoneId[] | "all";
  /** Camera cho màn hình ngang (máy tính) và màn hình dọc (điện thoại). */
  camera: CameraPose;
  cameraPortrait: CameraPose;
  /** Vị trí xe đạp điện minh hoạ (so với cản trước xe container). */
  rider?: { u: number; v: number; safe: boolean; label: string };
  turn?: boolean;
}

const FRONT: Pose = { x: NORTHBOUND.carLaneX, y: -11.5, theta: NORTH };

export const STORY_STEPS: StoryStep[] = [
  {
    zones: [],
    camera: { position: [-13, 11, 4], target: [1.75, 1.5, 18] },
    cameraPortrait: { position: [17, 22, 48], target: [2, 0, 19] },
  },
  {
    zones: ["FRONT"],
    camera: { position: [-5, 6.5, 2], target: [1.75, 0.6, 12] },
    cameraPortrait: { position: [7, 10, -3], target: [1.75, 0.5, 13] },
    rider: { u: 0.2, v: 1.2, safe: false, label: "Tài xế không thấy bạn!" },
  },
  {
    zones: ["RIGHT"],
    // Camera phải nằm trên vỉa hè (x < 13), dãy nhà bên phải bắt đầu từ x ≈ 13 sẽ che mất xe
    camera: { position: [10.5, 17, 40], target: [3.5, 0.5, 17] },
    cameraPortrait: { position: [9.5, 19, 42], target: [4, 0.5, 16] },
    rider: { u: 3.2, v: -1.5, safe: false, label: "Tài xế không thấy bạn!" },
  },
  {
    zones: ["LEFT"],
    camera: { position: [-13, 8, 13], target: [0, 0.5, 18] },
    cameraPortrait: { position: [-9, 12, 38], target: [0, 0.5, 17] },
    rider: { u: -1.9, v: -6.5, safe: false, label: "Gương trái không thấy!" },
  },
  {
    zones: ["REAR"],
    camera: { position: [5, 8, 45], target: [1.75, 0.5, 30] },
    cameraPortrait: { position: [5, 11, 50], target: [1.75, 0.5, 31] },
    rider: { u: 0, v: -18, safe: false, label: "Thùng xe che kín!" },
  },
  {
    zones: [],
    turn: true,
    camera: { position: [22, 38, 36], target: [7, 0, 16] },
    cameraPortrait: { position: [13, 58, 44], target: [6, 0, 22] },
    rider: { u: 3.5, v: -21, safe: true, label: "Chờ ở đây – an toàn" },
  },
  {
    zones: "all",
    camera: { position: [2.4, 46, 24.5], target: [2.4, 0, 22.5] },
    cameraPortrait: { position: [2.4, 66, 25], target: [2.4, 0, 23] },
    rider: { u: 3.5, v: -21, safe: true, label: "Tài xế thấy bạn trong gương" },
  },
];

function useTurn() {
  return useMemo(() => {
    const start = truckFromFront(FRONT);
    const sim = simulate(start, [arc("right", 14.75, 90), straight(8)]);
    const c = turnCorners("right");
    const to3 = (pts: { x: number; y: number }[]) => pts.map((p) => [p.x, 0.08, -p.y] as [number, number, number]);
    return {
      start,
      sim,
      duration: profileDuration(sim.total),
      inner: to3(cornerTrace(sim, "trailer", c.trailerInnerRear)),
      outer: to3(cornerTrace(sim, "tractor", c.tractorOuterFront)),
    };
  }, []);
}

export function StoryScene({ step, reducedMotion }: { step: number; reducedMotion: boolean }) {
  const s = STORY_STEPS[step] ?? STORY_STEPS[0];
  const turn = useTurn();
  const truckState = useRef<TruckState>(turn.start);
  const turnClock = useRef(0);
  const mats = useZoneMaterials();
  const { size } = useThree();
  const portrait = size.width / size.height < 0.9;

  useZoneFade(mats, (z) => (s.zones === "all" || s.zones.includes(z) ? 1 : 0), !reducedMotion);

  useFrame((_, dt) => {
    if (!s.turn) {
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
  });

  const pose = portrait ? s.cameraPortrait : s.camera;

  const rider = s.rider ? toWorld({ u: s.rider.u, v: s.rider.v }, FRONT) : null;

  return (
    <>
      <SceneLights target={[2, 0, 16]} />
      <CameraRig
        pose={pose}
        instant={reducedMotion}
        lambda={2.2}
        offset={portrait ? { x: 0, y: 0.22 } : { x: 0.17, y: 0 }}
      />
      <World light="red" />
      <Truck
        stateRef={truckState}
        signal={s.turn ? "right" : "none"}
        tractorChildren={<ZoneMeshes body="tractor" mats={mats} />}
        trailerChildren={<ZoneMeshes body="trailer" mats={mats} />}
      />
      {s.turn && (
        <>
          <Line points={turn.outer} color="#FFC20E" lineWidth={5} />
          <Line points={turn.inner} color="#E5383B" lineWidth={5} />
        </>
      )}
      {rider && s.rider && (
        <group position={[rider.x, 0, -rider.y]}>
          <Scooter rotationY={headingToRotY(NORTH)} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
            <ringGeometry args={[0.9, 1.15, 32]} />
            <meshBasicMaterial color={s.rider.safe ? "#2BA84A" : "#E5383B"} />
          </mesh>
          <TagSprite text={s.rider.label} tone={s.rider.safe ? "safe" : "danger"} position={[0, 2.8, 0]} />
        </group>
      )}
    </>
  );
}
