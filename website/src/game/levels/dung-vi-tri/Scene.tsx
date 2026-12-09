// Cảnh 3D màn "Đặt đúng vị trí". Chỉ render + chuyển chạm thành hành động; logic nằm ở logic.ts.
// Ba cách xem: toàn cảnh, nhìn gần vị trí đã chọn (xoay 360°), và ngồi ghế tài xế nhìn ra (DriverSeat.tsx).

import { useCallback, useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { World } from "../../components/World";
import { Truck } from "../../components/Truck";
import { Scooter } from "../../components/Scooter";
import { ZoneMeshes, useZoneFade, useZoneMaterials } from "../../components/BlindZoneMeshes";
import { ViewControls, type ViewCommand } from "../../components/ViewControls";
import { SceneLights } from "../../components/SafeCanvas";
import { headingToRotY } from "../../components/three-utils";
import { NumberBadge, TagSprite, type BadgeVariant } from "../../components/Sprites";
import { LAYER_MIRROR_ONLY } from "../../drive/layers";
import type { TruckState } from "../../logic/truck";
import { DriverSeat } from "../../drive/DriverSeat";
import { frontSightLine } from "./sightLine";
import { playbackAt, tracesFor, type Phase, type PreparedScenario } from "./logic";
import { viewLayout } from "../layout";
import { focusPose, keepCameraOut, overviewPose } from "./camera";
import { useTx } from "@/i18n/tx";

interface Props {
  prepared: PreparedScenario;
  phase: Phase;
  selected: string | null;
  onSelect: (slotId: string) => void;
  onPlaybackDone: (hit: boolean) => void;
  skipRef: RefObject<boolean>;
  reducedMotion: boolean;
  /** Toàn cảnh, nhìn gần vị trí đang chọn (xoay 360°, phóng to / thu nhỏ), hay ngồi ghế tài xế nhìn ra. */
  view: SceneView;
  /** Tăng lên → camera bay lại góc nhìn mặc định của chế độ đang xem. */
  viewReset: number;
  viewCommand: ViewCommand | null;
  onUserControl: () => void;
  /** Tăng lên (lúc xem kết quả) → phát lại cảnh xe chạy, chậm hơn. */
  replayKey: number;
}

export type SceneView = "overview" | "focus" | "driver";

/** Kéo quá chừng này (px) thì là xoay camera, không phải bấm chọn ô. */
const DRAG_PX = 8;
/** Xem lại chậm: tốc độ so với lần chạy đầu. */
const REPLAY_SPEED = 0.35;

export function DungViTriScene({
  prepared,
  phase,
  selected,
  onSelect,
  onPlaybackDone,
  skipRef,
  reducedMotion,
  view,
  viewReset,
  viewCommand,
  onUserControl,
  replayKey,
}: Props) {
  const tx = useTx("choi");
  const truck = useRef<TruckState>(prepared.start);
  const clock = useRef(0);
  const fired = useRef(false);
  const bike = useRef<THREE.Group>(null);
  const mats = useZoneMaterials();
  const { size } = useThree();
  const scenario = prepared.scenario;
  const evaluation = selected ? prepared.evaluations[selected] : null;

  // Xem lại chậm: thời gian phát lại (giây theo nhịp lần chạy đầu), null = không phát lại
  const replay = useRef<number | null>(null);

  useEffect(() => {
    if (phase === "choose" || phase === "animating") {
      clock.current = 0;
      fired.current = false;
    }
    if (phase === "choose") truck.current = prepared.start;
    if (phase !== "feedback") replay.current = null;
  }, [phase, prepared]);

  // Chỉ chạy khi bấm "Xem lại chậm"
  useEffect(() => {
    if (replayKey > 0 && phase === "feedback") replay.current = 0;
  }, [replayKey]);

  useZoneFade(mats, () => (phase === "choose" ? 0 : 1), !reducedMotion);

  // Ưu tiên −1: tính tư thế xe TRƯỚC khi xe, cabin ghế tài xế, camera đọc trong cùng khung hình
  useFrame((_, dt) => {
    let fallen = false;
    if (phase === "animating") {
      clock.current += skipRef.current ? 1000 : Math.min(dt, 0.25);
      const f = playbackAt(prepared, selected, clock.current);
      truck.current = f.state;
      if (f.done && !fired.current) {
        fired.current = true;
        onPlaybackDone(f.hit);
      }
      fallen = fired.current && (evaluation?.contactIndex ?? -1) >= 0;
    } else if (phase === "feedback") {
      if (replay.current !== null) {
        replay.current += Math.min(dt, 0.25) * REPLAY_SPEED;
        const f = playbackAt(prepared, selected, replay.current);
        truck.current = f.state;
        fallen = f.hit;
        if (f.done) replay.current = null;
      } else {
        truck.current = playbackAt(prepared, selected, Infinity).state;
        fallen = (evaluation?.contactIndex ?? -1) >= 0;
      }
    }
    if (bike.current) bike.current.rotation.z = THREE.MathUtils.damp(bike.current.rotation.z, fallen ? 0.5 : 0, 8, dt);
  }, -1);

  // Gần vị trí: camera đứng phía ngoài xe đạp điện nhìn vào xe container; toàn cảnh: nhìn từ trên cao xuống ngã tư
  const driver = view === "driver";
  const focusing = view === "focus" && selected !== null;
  const pose = useMemo(
    () => (focusing ? focusPose(prepared, selected, size.width, size.height) : overviewPose(prepared, size.width, size.height)),
    [focusing, prepared, selected, size.width, size.height],
  );
  const poseKey = focusing ? `gan:${scenario.id}:${selected}:${viewReset}` : `toan-canh:${scenario.id}:${size.width}x${size.height}:${viewReset}`;
  // Xoay tự do nhưng không chui vào thân xe (theo tư thế xe lúc đó), không nằm sau nhà / trong tán cây
  const constrain = useCallback((cam: THREE.Vector3, tgt: THREE.Vector3) => {
    const fixed = keepCameraOut({ x: cam.x, y: -cam.z, h: cam.y }, { x: tgt.x, y: -tgt.z, h: tgt.y }, truck.current);
    if (!fixed) return false;
    cam.set(fixed.x, fixed.h, -fixed.y);
    return true;
  }, []);

  const layout = viewLayout(size.width, size.height);
  // Vẽ theo yêu cầu (Canvas frameloop="demand"): vẽ liên tục khi xe chạy hoặc vừa đổi trạng thái (vùng mù hiện dần,
  // xe đạp điện ngã); đứng yên thì chỉ vẽ 5 lần/giây cho đèn xi nhan nhấp nháy. Camera tự gọi vẽ khi xoay.
  const busyUntil = useRef(0);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    busyUntil.current = performance.now() + 1500;
    invalidate();
  }, [phase, selected, prepared, invalidate]);
  useEffect(() => {
    const id = window.setInterval(() => invalidate(), 200);
    return () => window.clearInterval(id);
  }, [invalidate]);
  useEffect(() => {
    busyUntil.current = performance.now() + 1500;
    invalidate();
  }, [view, replayKey, invalidate]);
  useFrame(() => {
    if (phase === "animating" || replay.current !== null || performance.now() < busyUntil.current) invalidate();
  });
  // Tia nhìn của tài xế: khi xem gần một ô phía trước mũi xe
  const sight = useMemo(() => (focusing && selected ? frontSightLine(prepared, selected) : null), [focusing, prepared, selected]);
  const wedge = useMemo(() => {
    if (!sight) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        sight.wedge.flatMap((q) => [q.x, q.h + 0.03, -q.y]),
        3,
      ),
    );
    g.computeVertexNormals();
    return g;
  }, [sight]);
  useEffect(() => () => wedge?.dispose(), [wedge]);
  const traces = useMemo(() => (phase === "feedback" ? tracesFor(prepared, selected) : null), [phase, prepared, selected]);
  const light = scenario.trafficLight ? (phase === "choose" ? "red" : "green") : "off";
  const sel = selected ? prepared.slotWorld[selected] : null;
  const heading = headingToRotY(scenario.front.theta);

  return (
    <>
      <SceneLights target={[pose.target[0], 0, pose.target[2]]} />
      {driver ? (
        <DriverSeat stateRef={truck} visible={{ x: layout.visibleX, y: layout.visibleY }} />
      ) : (
        <ViewControls
          pose={pose}
          poseKey={poseKey}
          command={viewCommand}
          instant={reducedMotion}
          offset={layout.offset}
          onUserControl={onUserControl}
          constrain={constrain}
        />
      )}
      <World light={light} />
      {/* Ngồi ghế tài xế: vỏ đầu kéo chỉ hiện trong gương; không vẽ vùng mù, vệt đường đi, các ô số */}
      <Truck
        stateRef={truck}
        signal={scenario.signal}
        insideLayer={driver ? LAYER_MIRROR_ONLY : undefined}
        tractorChildren={driver ? null : <ZoneMeshes body="tractor" mats={mats} />}
        trailerChildren={driver ? null : <ZoneMeshes body="trailer" mats={mats} />}
      />

      {sight && wedge && (
        <>
          <mesh geometry={wedge}>
            <meshBasicMaterial color="#E5383B" transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
          <Line
            points={[
              [sight.eye.x, sight.eye.h, -sight.eye.y],
              [sight.ground.x, 0.05, -sight.ground.y],
            ]}
            color="#FFC20E"
            lineWidth={4}
            dashed
            dashSize={0.35}
            gapSize={0.2}
          />
          <TagSprite
            text={tx("Tia nhìn của tài xế")}
            tone="info"
            px={22}
            position={[(sight.eye.x + sight.ground.x) / 2, (sight.eye.h + 0.05) / 2 + 0.9, -(sight.eye.y + sight.ground.y) / 2]}
          />
        </>
      )}

      {traces && !driver && (
        <>
          <Line points={traces.front.map((p) => [p.x, 0.09, -p.y] as [number, number, number])} color="#FFC20E" lineWidth={5} />
          <Line points={traces.rear.map((p) => [p.x, 0.1, -p.y] as [number, number, number])} color="#E5383B" lineWidth={5} />
        </>
      )}

      {!driver &&
        scenario.slots.map((slot, i) => {
          const w = prepared.slotWorld[slot.id];
          const isSel = slot.id === selected;
          const ev = prepared.evaluations[slot.id];
          let ring = isSel ? "#FFC20E" : "#FFFFFF";
          let badgeVariant: BadgeVariant = isSel ? "selected" : "default";
          if (phase === "feedback") {
            ring = ev.safe ? "#2BA84A" : "#E5383B";
            badgeVariant = ev.safe ? "safe" : "danger";
          }
          return (
            <group key={slot.id} position={[w.x, 0, -w.y]}>
              <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[0, 0.07, 0]}
                onClick={
                  phase === "choose"
                    ? (e) => {
                        if (e.delta > DRAG_PX) return;
                        e.stopPropagation();
                        onSelect(slot.id);
                      }
                    : undefined
                }
              >
                <ringGeometry args={[0.8, 1.05, 32]} />
                <meshBasicMaterial color={ring} transparent opacity={phase === "choose" || isSel || phase === "feedback" ? 0.95 : 0.4} />
              </mesh>
              {!isSel && (
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.065, 0]}>
                  <circleGeometry args={[0.8, 32]} />
                  <meshBasicMaterial color="#1F2A44" transparent opacity={0.35} />
                </mesh>
              )}
              <NumberBadge
                text={String(i + 1)}
                variant={badgeVariant}
                position={[0, isSel ? 2.6 : 0.6, 0]}
                onClick={phase === "choose" ? () => onSelect(slot.id) : undefined}
              />
            </group>
          );
        })}

      {sel && (
        <group position={[sel.x, 0, -sel.y]}>
          <group ref={bike}>
            <Scooter rotationY={heading} />
          </group>
        </group>
      )}
    </>
  );
}
