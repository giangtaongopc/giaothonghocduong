// Cảnh 3D của một tình huống động. Chỉ vẽ + chuyển thao tác thành hành động; mô phỏng nằm ở sim.ts (DynGame tiến
// mô phỏng, cảnh đọc `runRef` mỗi khung hình).
//  - Ghế tài xế: camera ở đúng mắt tài xế, 3 gương vẽ bằng camera phụ (drive/DriverSeat) – người đi đường đang chạy hiện
//    trong gương như thật; kéo để nhìn quanh, phóng to vào gương, chạm vào người mình thấy.
//  - Từ trên cao (xem lại): vệt đường đi của từng người, vùng tài xế không thể thấy quanh xe lúc đứng chờ, số thứ tự.

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { World, type LightState } from "../../components/World";
import { Truck } from "../../components/Truck";
import { SceneLights } from "../../components/SafeCanvas";
import { ViewControls } from "../../components/ViewControls";
import { useViewOffset } from "../../components/CameraRig";
import { NumberBadge, TagSprite, type BadgeVariant } from "../../components/Sprites";
import { headingToRotY } from "../../components/three-utils";
import { DriverSeat, type SeatLook } from "../../drive/DriverSeat";
import { LAYER_MIRROR_ONLY } from "../../drive/layers";
import type { TruckState } from "../../logic/truck";
import type { Vec2 } from "../../logic/geometry";
import { viewLayout } from "../layout";
import { boxPose } from "../dung-vi-tri/camera";
import { bikeScreenBox, cabinRig, clampLook, poseOf, presetLook, type BlindCell } from "../ghe-tai-xe/logic";
import { CabinInput, type LookCommand } from "../ghe-tai-xe/Scene";
import { ActorModel } from "./ActorModels";
import type { ScenarioInfo } from "./scenarios";
import { lightAt, type Run } from "./sim";
import { pickActor, sightsNow, type ActorPick } from "./pick";

export type DynView = "cab" | "top";

export interface DynTap extends ActorPick {
  x: number;
  y: number;
}

export interface ActorLabel {
  n: number;
  variant: BadgeVariant;
  tag?: { text: string; tone: "safe" | "danger" | "info" | "warn" };
}

interface Props {
  runRef: { current: Run };
  sc: ScenarioInfo;
  view: DynView;
  sheet: number;
  command: LookCommand | null;
  /** Đang cho chạm vào người đi đường (lúc theo dõi / xe đang đi). */
  tapEnabled: boolean;
  onTap: (t: DynTap) => void;
  onUserLook: () => void;
  /** Người đã chạm trúng (vẽ vòng xanh + dấu tích trên đầu). */
  spotted: ReadonlySet<string>;
  /** Xem lại từ trên cao: nhãn số / chữ từng người, vệt đường đi, vùng không thể thấy, hộp bao để đặt camera. */
  labels: Record<string, ActorLabel> | null;
  trails: Record<string, Vec2[]> | null;
  blind: BlindCell[] | null;
  blindHeading: number;
  box: { minX: number; maxX: number; minY: number; maxY: number };
  hitId: string | null;
  reducedMotion: boolean;
  touch: boolean;
}

const RING = { found: "#2BA84A", hit: "#E5383B" };

export function DynScene(props: Props) {
  const { runRef, sc, view, sheet, command, tapEnabled, onTap, onUserLook, spotted, labels, trails, blind, blindHeading, box, hitId, reducedMotion, touch } =
    props;
  const { camera, size, invalidate } = useThree();
  const layout = viewLayout(size.width, size.height, sheet);
  useViewOffset(layout.offset);
  const aspect = (size.width * layout.visibleX) / Math.max(1, size.height * layout.visibleY);
  const visible = useMemo(() => ({ x: layout.visibleX, y: layout.visibleY }), [layout.visibleX, layout.visibleY]);

  // ---- Tư thế xe lớn, màu đèn, chỗ đứng người đi đường: đọc từ mô phỏng mỗi khung hình (trước ghế lái vẽ gương) ----
  const truckRef = useRef<TruckState>(runRef.current.truck);
  const lightRef = useRef<LightState>("off");
  const groups = useRef<(THREE.Group | null)[]>([]);
  useFrame(() => {
    const run = runRef.current;
    truckRef.current = run.truck;
    lightRef.current = lightAt(sc.light, run.t).state;
    run.actors.forEach((st, i) => {
      const g = groups.current[i];
      if (!g) return;
      g.position.set(st.x, 0, -st.y);
      g.rotation.set(0, headingToRotY(st.theta), 0);
    });
  }, -2);

  // ---- Hướng nhìn trong cabin: `goal` do người chơi / nút đặt, `look` bám theo cho mượt (như màn "Ngồi ghế tài xế") ----
  const look = useRef<SeatLook>(presetLook("front", aspect));
  const goal = useRef<SeatLook>({ ...look.current });
  useEffect(() => {
    goal.current = presetLook("front", aspect);
    look.current = { ...goal.current };
    // Tình huống mới: nhìn thẳng ra kính chắn gió
  }, [sc]);
  useEffect(() => {
    goal.current = clampLook(goal.current, aspect);
    look.current = clampLook(look.current, aspect);
  }, [aspect]);
  const done = useRef(command?.id);
  useEffect(() => {
    if (!command || command.id === done.current) return;
    done.current = command.id;
    const g = goal.current;
    if (command.kind === "preset") goal.current = presetLook(command.preset, aspect);
    else if (command.kind === "zoom") goal.current = clampLook({ ...g, fov: g.fov * command.factor }, aspect);
    else goal.current = clampLook({ ...g, yaw: g.yaw + command.yaw, pitch: g.pitch + command.pitch }, aspect);
    if (reducedMotion) look.current = { ...goal.current };
  }, [command?.id]);
  useFrame((_, dt) => {
    const L = look.current;
    const G = goal.current;
    const k = 1 - Math.exp(-12 * Math.min(dt, 0.1));
    look.current = { yaw: L.yaw + (G.yaw - L.yaw) * k, pitch: L.pitch + (G.pitch - L.pitch) * k, fov: L.fov + (G.fov - L.fov) * k };
  }, -1);

  const handleTap = useCallback(
    (x: number, y: number) => {
      const r = pickActor({ x, y }, runRef.current, camera, size.width, size.height, touch ? 30 : 22);
      onTap({ ...r, x, y });
    },
    [runRef, camera, size.width, size.height, touch, onTap],
  );

  // Kiểm thử trên trình duyệt khi chạy thử trên máy (npm run dev, ?debug=1): ảnh từng người trên màn hình theo từng kênh nhìn
  useEffect(() => {
    if (!import.meta.env.DEV || !new URLSearchParams(window.location.search).has("debug")) return;
    const w = window as unknown as { __gn?: unknown };
    w.__gn = {
      boxes: () => {
        const run = runRef.current;
        const rig = cabinRig(poseOf(run.truck));
        const s = sightsNow(run);
        return Object.fromEntries(
          sc.actors.map((a) => [
            a.id,
            Object.fromEntries(
              (["direct", "left", "right", "convex"] as const).map((ch) => [ch, bikeScreenBox(s[a.id], ch, camera, rig, size.width, size.height)]),
            ),
          ]),
        );
      },
    };
    return () => {
      delete w.__gn;
    };
  }, [runRef, sc, camera, size.width, size.height]);

  const pose = useMemo(() => boxPose(box, size.width, size.height, layout), [box, size.width, size.height, layout]);
  useEffect(() => invalidate(), [view, invalidate]);
  const center = useMemo(() => new THREE.Vector3(...pose.target), [pose]);

  return (
    <>
      <SceneLights target={[center.x, 0, center.z]} />
      {view === "cab" ? (
        <>
          <DriverSeat stateRef={truckRef} visible={visible} lookRef={look} mirrorRes={touch ? 512 : 640} />
          <CabinInput goal={goal} aspect={aspect} visible={visible} tapEnabled={tapEnabled} onTap={handleTap} onUserLook={onUserLook} />
        </>
      ) : (
        <ViewControls
          pose={pose}
          poseKey={`dyn:${sc.id}:${size.width}x${size.height}:${sheet}`}
          instant={reducedMotion}
          offset={layout.offset}
          onUserControl={onUserLook}
        />
      )}
      <World lightRef={lightRef} />
      <Truck stateRef={truckRef} signal={sc.signal} insideLayer={view === "cab" ? LAYER_MIRROR_ONLY : undefined} />

      {sc.actors.map((a, i) => {
        const lb = labels?.[a.id];
        const ring = a.id === hitId ? RING.hit : spotted.has(a.id) ? RING.found : null;
        return (
          <group
            key={`${sc.id}:${a.id}`}
            ref={(g) => {
              groups.current[i] = g;
            }}
          >
            <ActorModel kind={a.kind} body={a.color} helmet={a.helmet} speed={() => runRef.current.actors[i]?.v ?? 0} />
            {ring && (
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
                <ringGeometry args={[1.0, 1.25, 40]} />
                <meshBasicMaterial color={ring} transparent opacity={0.9} />
              </mesh>
            )}
            {lb && view === "top" && (
              <>
                <NumberBadge text={String(lb.n)} variant={lb.variant} position={[0, 3.0, 0]} px={30} />
                {lb.tag && <TagSprite text={lb.tag.text} tone={lb.tag.tone} position={[0, 5.3, 0]} px={20} />}
              </>
            )}
          </group>
        );
      })}

      {trails && view === "top" && sc.actors.map((a) => trails[a.id] && <Trail key={a.id} pts={trails[a.id]} color={a.color} />)}
      {blind && view === "top" && <BlindCellsMesh cells={blind} heading={blindHeading} />}
    </>
  );
}

/** Vệt đường đi (nét liền trên mặt đường). */
function Trail({ pts, color }: { pts: Vec2[]; color: string }) {
  const obj = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, 0.08, -p.y)));
    const mat = new THREE.LineBasicMaterial({ color, linewidth: 2 });
    return new THREE.Line(geo, mat);
  }, [pts, color]);
  useEffect(
    () => () => {
      obj.geometry.dispose();
      (obj.material as THREE.Material).dispose();
    },
    [obj],
  );
  return <primitive object={obj} />;
}

const CELL_COLOR = { hidden: new THREE.Color("#E5383B"), convex: new THREE.Color("#F28C28") };

/** Ô vuông 1 m: chỗ tài xế không thể thấy (đỏ) / chỉ thấy rất nhỏ trong gương cầu lồi (cam) – lúc xe đứng chờ. */
function BlindCellsMesh({ cells, heading }: { cells: BlindCell[]; heading: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.94, 0.94).rotateX(-Math.PI / 2), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false }), []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), headingToRotY(heading));
    const one = new THREE.Vector3(1, 1, 1);
    const mtx = new THREE.Matrix4();
    cells.forEach((c, i) => {
      m.setMatrixAt(i, mtx.compose(new THREE.Vector3(c.x, 0.035, -c.y), q, one));
      m.setColorAt(i, CELL_COLOR[c.vis]);
    });
    m.count = cells.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [cells, heading]);
  return <instancedMesh ref={ref} args={[geo, mat, Math.max(1, cells.length)]} frustumCulled={false} />;
}
