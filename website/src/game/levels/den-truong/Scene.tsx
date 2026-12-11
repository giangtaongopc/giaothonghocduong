// Cảnh 3D màn "Đến trường an toàn": nhìn từ phía sau – trên xe đạp điện của bạn (camera bám theo), quanh xe container
// gần bạn tô vùng ĐỎ (tài xế không thể thấy) và CAM (chỉ thấy rất nhỏ trong gương cầu lồi) – lưới tính từ đúng hình học
// cabin + gương (drive/blindGrid.ts), không vẽ tay. Đường phố, đèn, dòng xe dùng chung với chế độ lái xe.

import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Scooter } from "../../components/Scooter";
import { RoadSigns } from "../../components/RoadSigns";
import { useSkin } from "../../skins/store";
import { TagSprite } from "../../components/Sprites";
import { headingToRotY, makeLabelTexture } from "../../components/three-utils";
import { cellToWorld, gridFor, gridKey, prewarmGrids } from "../../drive/blindGrid";
import type { DriveInput } from "../../drive/input";
import type { QualityTier } from "../../drive/quality";
import { QUALITY } from "../../drive/quality";
import { blinkOn, hudOf, inputDriver, useDriveLights, usePerfMeter, useSimAdvance, type HudState } from "../../drive/rigShared";
import { RoadView, useRoadLayout } from "../../drive/RoadView";
import { SignalsView } from "../../drive/SignalsView";
import { TrafficView } from "../../drive/TrafficView";
import { angleDiff } from "../../logic/geometry";
import type { RoadSignSpot } from "../../logic/roadSigns";
import type { DriveRun } from "../../scenario/run";
import type { DriveWorld } from "../../scenario/worlds";
import type { PlayerState } from "../../traffic/player";
import type { TrafficSim } from "../../traffic/sim";
import { schoolGate, type GateSpot } from "./logic";
import { useTx } from "@/i18n/tx";

export interface RideSceneProps {
  world: DriveWorld;
  run: DriveRun;
  input: DriveInput;
  quality: QualityTier;
  paused: boolean;
  reduced: boolean;
  /** Thời điểm (performance.now, ms) bắt đầu rung camera vì va chạm; 0 = không rung. */
  shakeFrom: number;
  onHud: (h: HudState) => void;
  onRouteEnd: () => void;
  onPerf: (fps: number, calls: number) => void;
  countCalls: boolean;
}

/** Cảnh 3D – memo để HUD cập nhật (~8 lần/giây) không làm cả cây cảnh render lại. */
export const RideScene = memo(function RideScene({
  world,
  run,
  input,
  quality,
  paused,
  reduced,
  shakeFrom,
  onHud,
  onRouteEnd,
  onPerf,
  countCalls,
}: RideSceneProps) {
  const layout = useRoadLayout(world.net);
  const q = QUALITY[quality];
  return (
    <>
      <color attach="background" args={["#E3F0F8"]} />
      <fog attach="fog" args={["#E3F0F8", 60, 190]} />
      <RoadView net={world.net} layout={layout} />
      <SignalsView sim={world.sim} spots={layout.signals} />
      <TrafficView sim={world.sim} capacity={40} hide={world.player.vehicle} shadows={q.shadows} />
      <BlindZones sim={world.sim} player={world.player} />
      <SchoolGate run={run} />
      <ChaseRig
        sim={world.sim}
        player={world.player}
        input={input}
        shadows={q.shadows}
        paused={paused}
        reduced={reduced}
        shakeFrom={shakeFrom}
        onHud={onHud}
        onRouteEnd={onRouteEnd}
        onPerf={onPerf}
        countCalls={countCalls}
      />
    </>
  );
});

// ---------------------------------------------------------------------------
// Xe đạp điện của bạn + camera bám phía sau
// ---------------------------------------------------------------------------

const tmpPos = new THREE.Vector3();
const tmpLook = new THREE.Vector3();

function ChaseRig({
  sim,
  player,
  input,
  shadows,
  paused,
  reduced,
  shakeFrom,
  onHud,
  onRouteEnd,
  onPerf,
  countCalls,
}: {
  sim: TrafficSim;
  player: PlayerState;
  input: DriveInput;
  shadows: boolean;
  paused: boolean;
  reduced: boolean;
  shakeFrom: number;
  onHud: (h: HudState) => void;
  onRouteEnd: () => void;
  onPerf: (fps: number, calls: number) => void;
  countCalls: boolean;
}) {
  // xe đạp điện của em: màu theo giao diện xe "xe-em" (quản trị đổi được)
  const mySkin = useSkin("xe-em");
  const { camera, size } = useThree();
  const bike = useRef<THREE.Group>(null);
  const blinkL = useRef<THREE.Mesh>(null);
  const blinkR = useRef<THREE.Mesh>(null);
  const lean = useRef(0);
  const prevH = useRef<number | null>(null);
  const camH = useRef<number | null>(null);
  const lastHud = useRef(0);
  const routeEnded = useRef(false);
  const { lights, follow } = useDriveLights(shadows);
  const perf = usePerfMeter(onPerf, countCalls);
  const drive = useMemo(() => inputDriver(input, player), [input, player]);
  useSimAdvance(sim, drive, paused);

  // Màn hình dọc hẹp: camera lùi xa, cao hơn để vẫn thấy cả xe container bên trái
  const portrait = size.width < size.height;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = portrait ? 62 : 52;
    cam.near = 0.1;
    cam.far = 320;
    cam.updateProjectionMatrix();
  }, [camera, portrait]);

  const half = player.vehicle.spec.bodyLength / 2;
  useFrame((state, dt) => {
    const g = bike.current;
    if (!g) return;
    const v = player.vehicle;
    const a = sim.alpha;
    const fx0 = v.prev.x + (v.pose.x - v.prev.x) * a;
    const fy0 = v.prev.y + (v.pose.y - v.prev.y) * a;
    const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * a;
    const fx = Math.cos(h);
    const fy = Math.sin(h);
    // Tư thế mô phỏng là cản trước – mô hình xe đạp điện đặt theo tâm xe
    const x = fx0 - fx * half;
    const y = fy0 - fy * half;

    let targetLean = 0;
    if (!reduced && prevH.current !== null && dt > 0) {
      const omega = angleDiff(h, prevH.current) / Math.max(dt, 1e-3);
      targetLean = Math.max(-0.2, Math.min(0.2, Math.atan((v.v * omega) / 9.81) * 0.6));
    }
    prevH.current = h;
    lean.current = THREE.MathUtils.damp(lean.current, paused ? lean.current : targetLean, 6, dt);
    g.position.set(x, 0, -y);
    // Thứ tự YXZ: quay theo hướng đi trước, rồi nghiêng quanh trục dọc xe (rẽ trái nghiêng trái)
    g.rotation.set(0, headingToRotY(h), lean.current, "YXZ");

    // Đèn xi nhan trên tay lái
    const on = blinkOn(sim.time, reduced);
    if (blinkL.current) blinkL.current.visible = v.signal === "left" && on;
    if (blinkR.current) blinkR.current.visible = v.signal === "right" && on;

    // Camera: hướng nhìn bám chậm theo hướng xe (lượn làn không làm camera giật), đứng sau – trên, lệch trái một
    // chút (phía tim đường) để thấy rõ xe lớn bên trái và vùng đỏ quanh nó
    if (camH.current === null) camH.current = h;
    else camH.current += angleDiff(h, camH.current) * (1 - Math.exp(-3 * Math.min(dt, 0.1)));
    const ch = camH.current;
    const cfx = Math.cos(ch);
    const cfy = Math.sin(ch);
    // Bên trái của hướng ch: (−sin, cos)
    const lx = -cfy;
    const ly = cfx;
    // Màn hình dọc: nhìn gần hơn về phía trước để xe đạp điện nằm cao lên, giữa hai cụm nút điều khiển
    const back = portrait ? 9 : 7.6;
    const up = portrait ? 6.6 : 4.8;
    const side = portrait ? 0.9 : 1.1;
    const ahead = portrait ? 4.5 : 9;
    tmpPos.set(x - cfx * back + lx * side, up, -(y - cfy * back + ly * side));
    tmpLook.set(x + cfx * ahead + lx * 0.5, portrait ? 0.6 : 1.0, -(y + cfy * ahead + ly * 0.5));
    if (shakeFrom > 0 && !reduced) {
      const k = Math.max(0, 1 - (performance.now() - shakeFrom) / 450);
      tmpPos.x += (Math.random() - 0.5) * 0.25 * k;
      tmpPos.y += (Math.random() - 0.5) * 0.2 * k;
    }
    camera.position.copy(tmpPos);
    camera.lookAt(tmpLook);
    camera.updateMatrixWorld(true);

    follow(x, y);
    perf.tick();

    const ending = v.lane.next.length === 0 && v.s > v.lane.length - 12;
    if (ending && !routeEnded.current) onRouteEnd();
    routeEnded.current = ending;

    const now = state.clock.elapsedTime;
    if (now - lastHud.current > 0.12) {
      lastHud.current = now;
      onHud(hudOf(sim, v));
    }
  });

  return (
    <>
      {lights}
      <group ref={bike}>
        <Scooter bodyColor={mySkin.colors.body} helmetColor={mySkin.colors.helmet} />
        {/* Đèn xi nhan hai đầu tay lái (mô hình xe đạp điện chi tiết quay mặt về −Z, tay lái cao 1,0 m) */}
        <mesh ref={blinkL} position={[-0.37, 1.0, -0.2]} visible={false}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshBasicMaterial color="#FFA21A" toneMapped={false} />
        </mesh>
        <mesh ref={blinkR} position={[0.37, 1.0, -0.2]} visible={false}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshBasicMaterial color="#FFA21A" toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}

// ---------------------------------------------------------------------------
// Vùng đỏ / cam quanh xe container gần bạn
// ---------------------------------------------------------------------------

const CELL_CAP = 900;
const ZONE_RADIUS = 45;
const COLORS = { hidden: new THREE.Color("#E5383B"), convex: new THREE.Color("#F28C28") };
const zm4 = new THREE.Matrix4();
const zq = new THREE.Quaternion();
const zp = new THREE.Vector3();
const ONE = new THREE.Vector3(1, 1, 1);
const Y_AXIS = new THREE.Vector3(0, 1, 0);

function BlindZones({ sim, player }: { sim: TrafficSim; player: PlayerState }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(0.92, 0.92).rotateX(-Math.PI / 2), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.42, depthWrite: false }), []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  // Tính sẵn lưới cho xe thẳng và các góc gập rơ-moóc khi rẽ, lúc trình duyệt rảnh
  useEffect(() => prewarmGrids([0, ...Array.from({ length: 16 }, (_, i) => [i + 1, -(i + 1)]).flat()]), []);

  useFrame(() => {
    const m = ref.current;
    if (!m) return;
    const pv = player.vehicle;
    const a = sim.alpha;
    const budget = { left: 1 };
    let n = 0;
    for (const c of sim.vehicles) {
      if (c.type !== "container" || c === pv) continue;
      if (Math.abs(c.pose.x - pv.pose.x) > ZONE_RADIUS || Math.abs(c.pose.y - pv.pose.y) > ZONE_RADIUS) continue;
      // Nội suy giống TrafficView để vùng đỏ dính chặt vào xe
      const x = c.prev.x + (c.pose.x - c.prev.x) * a;
      const y = c.prev.y + (c.pose.y - c.prev.y) * a;
      const h = c.prev.h + angleDiff(c.pose.h, c.prev.h) * a;
      const th = c.prev.th + angleDiff(c.pose.th, c.prev.th) * a;
      const cells = gridFor(gridKey(h, th), budget);
      if (!cells) continue;
      zq.setFromAxisAngle(Y_AXIS, headingToRotY(h));
      for (const cell of cells) {
        if (n >= CELL_CAP) break;
        const w = cellToWorld(cell, x, y, h);
        zm4.compose(zp.set(w.x, 0.05, -w.y), zq, ONE);
        m.setMatrixAt(n, zm4);
        m.setColorAt(n, COLORS[cell.vis]);
        n++;
      }
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, CELL_CAP]} frustumCulled={false} renderOrder={1} />;
}

// ---------------------------------------------------------------------------
// Cổng trường (chặng cuối)
// ---------------------------------------------------------------------------

function SchoolGate({ run }: { run: DriveRun }) {
  const tx = useTx("choi");
  const [gate, setGate] = useState<GateSpot | null>(() => schoolGate(run));
  const last = useRef(0);
  // Xem lại vị trí cổng 2 lần/giây (đổi chặng, hoặc rẽ khác hướng được giao)
  useFrame((state) => {
    const now = state.clock.elapsedTime;
    if (now - last.current < 0.5) return;
    last.current = now;
    const g = schoolGate(run);
    setGate((p) => (p?.laneId === g?.laneId && p?.x === g?.x ? p : g));
  });
  const sign = useMemo(() => makeLabelTexture(tx("TRƯỜNG HỌC AN TOÀN"), { bg: "#FFC20E", fg: "#1F2A44", width: 1024, height: 192 }), [tx]);
  const finish = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 16;
    const ctx = c.getContext("2d");
    if (ctx) {
      for (let i = 0; i < 16; i++) {
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = (i + j) % 2 === 0 ? "#F5F5F0" : "#1F2A44";
          ctx.fillRect(i * 4, j * 4, 4, 4);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.magFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);
  useEffect(
    () => () => {
      sign.dispose();
      finish.dispose();
    },
    [sign, finish],
  );
  // biển cảnh báo trẻ em trước cổng trường 14 m, cùng phía vỉa hè, mặt biển nhìn về phía xe tới
  const kids = useMemo<RoadSignSpot[]>(
    () => (gate ? [{ kind: "tre-em", x: gate.x - Math.cos(gate.h) * 14, y: gate.y - Math.sin(gate.h) * 14, face: gate.h + Math.PI }] : []),
    [gate],
  );
  if (!gate) return null;
  const rot = headingToRotY(gate.h);
  return (
    <>
      <RoadSigns spots={kids} />
      {/* Vạch đích vắt ngang làn xe máy */}
      <mesh position={[gate.line.x, 0.03, -gate.line.y]} rotation={[-Math.PI / 2, 0, rot]}>
        <planeGeometry args={[3.4, 0.9]} />
        <meshBasicMaterial map={finish} />
      </mesh>
      {/* Cổng trường trên vỉa hè bên phải: mặt cổng nhìn ra đường (−X của cổng) */}
      <group position={[gate.x, 0, -gate.y]} rotation={[0, rot, 0]}>
        {[-2.8, 2.8].map((z) => (
          <mesh key={z} position={[0, 1.6, z]} castShadow>
            <boxGeometry args={[0.7, 3.2, 0.7]} />
            <meshStandardMaterial color="#F5F0E1" roughness={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 3.45, 0]}>
          <boxGeometry args={[0.6, 0.9, 6.6]} />
          <meshStandardMaterial color="#1F2A44" roughness={0.7} />
        </mesh>
        <mesh position={[-0.31, 3.45, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[6.2, 0.75]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
        {/* Toà nhà trường phía sau cổng */}
        <mesh position={[9, 4, 0]} castShadow receiveShadow>
          <boxGeometry args={[10, 8, 18]} />
          <meshStandardMaterial color="#F2E3B3" roughness={0.9} />
        </mesh>
        <mesh position={[9, 8.2, 0]}>
          <boxGeometry args={[10.4, 0.5, 18.4]} />
          <meshStandardMaterial color="#C0392B" roughness={0.8} />
        </mesh>
        <TagSprite text={tx("Cổng trường")} tone="safe" position={[0, 5.4, 0]} px={24} />
      </group>
    </>
  );
}
