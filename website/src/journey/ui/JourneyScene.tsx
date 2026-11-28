// Cảnh 3D "Hành trình đến trường": bản đồ từ OSM, dòng xe (TrafficView), đèn tín hiệu (SignalsView), người đi bộ,
// học sinh (đi bộ / xe đạp / xe đạp điện / ngồi trên xe máy, ô tô, xe buýt), camera góc nhìn thứ ba / thứ nhất. Cảnh tự tiến mô phỏng mỗi khung hình (useFrame).

import { memo, useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { headingToRotY } from "@/game/components/three-utils";
import { TrafficView } from "@/game/drive/TrafficView";
import { SignalsView } from "@/game/drive/SignalsView";
import { BicycleModel, EBikeModel } from "@/game/levels/goc-nhin-da-tinh-huong/ActorModels";
import { angleDiff } from "@/game/logic/geometry";
import { HEAVY } from "@/game/logic/heavy";
import { rampHeightAt, rampPolygon, type StreetKit } from "../kit/frontage";
import { asphaltTexture, concreteTexture, pavingTexture } from "../kit/textures";
import type { MapLayout, Tris } from "../layout";
import { heavyOf } from "../mistakes";
import type { PlayerInput, TravelMode } from "../player";
import type { JourneyRun } from "../world";
import { lookFromSeed, Person } from "./Person";
import { Crowd } from "./Crowd";
import { SchoolGate } from "./SchoolGate";
import { LandmarkLabels, StreetKitView } from "./StreetKitView";
import { PodiumView } from "./PodiumView";
import { BusStopsView } from "./BusStopsView";

export type CameraView = "third" | "first";

interface Props {
  run: JourneyRun;
  layout: MapLayout;
  kit: StreetKit;
  /** Bóng đổ (máy đủ mạnh). */
  shadows: boolean;
  view: CameraView;
  input: { current: PlayerInput };
  /** Xe lớn cần tô vùng mù (lỗi vùng mù vừa xảy ra) – id xe và hạn hiển thị (giây thật, performance.now()/1000). */
  highlight: { current: { vehicle: number; until: number } | null };
  paused: boolean;
  /** Đồ họa nhẹ (máy yếu): tầm vẽ ngắn, sương gần hơn. */
  low?: boolean;
  /** Gọi một lần khi FPS dưới 30 kéo dài 2 giây – trang tự chuyển đồ họa nhẹ. */
  onSlow?: () => void;
  /** Cách đi hiện tại (đổi khi lên / xuống xe) – để dựng lại mô hình học sinh. */
  mode: TravelMode;
}

/** Camera theo cách đi: độ cao mắt (góc nhìn 1), lùi sau / cao (góc nhìn 3), mắt lệch khỏi tâm xe (m, dọc xe – sang phải). */
const CAM: Record<string, { eye: number; back: number; up: number; seat: [number, number] }> = {
  walk: { eye: 1.45, back: 5.2, up: 2.6, seat: [0, 0] },
  bike: { eye: 1.65, back: 6.5, up: 3.0, seat: [0, 0] },
  ebike: { eye: 1.7, back: 6.5, up: 3.0, seat: [0, 0] },
  motorbike: { eye: 1.62, back: 6, up: 3, seat: [-0.35, 0] },
  car: { eye: 1.15, back: 8, up: 3.4, seat: [-0.6, 0.38] },
  bus: { eye: 2.35, back: 15, up: 6, seat: [0.5, 0.6] },
};

/** Mũ của học sinh trên mô hình: đúng chuẩn / không cài quai (vẫn đội) – vàng; không đội – tóc. */
const helmetColor = (h: "ok" | "loose" | "none") => (h === "none" ? "#1C1C1C" : "#F2C94C");

const STUDENT = { shirt: "#F7F7F2", pants: "#1F2F5C", hair: "#1C1C1C", bag: "#1F4E8C", hat: "none" as const };

/** Mặt phẳng từ tam giác; uv = toạ độ thế giới / uvScale (ảnh vật liệu lặp theo mét). */
function flatGeometry(tris: Tris, y: number, uvScale = 0): THREE.BufferGeometry {
  const n = tris.length / 2;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = tris[i * 2];
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = -tris[i * 2 + 1];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  // tam giác có thể lật mặt (quạt, dải lệch) → tính pháp tuyến hướng lên cho mọi đỉnh
  const nor = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) nor[i * 3 + 1] = 1;
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  if (uvScale > 0) {
    const uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      uv[i * 2] = tris[i * 2] / uvScale;
      uv[i * 2 + 1] = tris[i * 2 + 1] / uvScale;
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  }
  return g;
}

/**
 * memo: giao diện (đồng hồ, khoảng cách) cập nhật 4 lần/giây không được kéo cảnh 3D dựng lại cây React – cảnh tự đọc mô phỏng
 * mỗi khung hình trong useFrame.
 */
export const JourneyScene = memo(function JourneyScene({ run, layout, kit, shadows, view, input, highlight, paused, low = false, onSlow, mode }: Props) {
  const slow = useRef({ acc: 0, frames: 0, bad: 0, fired: false });
  const { camera, gl } = useThree();
  // Bản dev: script đo hiệu năng đọc số lệnh vẽ / tam giác mỗi khung hình
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __journeyGl?: THREE.WebGLRenderer }).__journeyGl = gl;
  }, [gl]);
  const geo = useMemo(
    () => ({
      asphalt: flatGeometry(layout.asphalt, 0.02, 8),
      sidewalk: flatGeometry(layout.sidewalk, 0.16, 2),
      footway: flatGeometry(layout.footway, 0.165, 2),
      white: flatGeometry(layout.white, 0.035),
      yellow: flatGeometry(layout.yellow, 0.035),
      zebra: flatGeometry(layout.zebra, 0.04),
      park: flatGeometry(layout.park, 0.06),
      yard: flatGeometry(layout.schoolYard, 0.07),
    }),
    [layout],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);

  const tex = useMemo(() => {
    const ground = concreteTexture();
    // mặt đất là hình phẳng toạ độ mét (có khoét lỗ dốc hầm) → ảnh lặp mỗi 4 m
    ground.repeat.set(0.25, 0.25);
    return { asphalt: asphaltTexture(), paving: pavingTexture(), ground };
  }, []);
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex]);
  const sun = useRef<THREE.DirectionalLight>(null);
  // Mặt đất: hình vuông 1,4 km, khoét lỗ ở dốc xuống hầm (để thấy dốc đi xuống dưới mặt đất)
  const groundGeo = useMemo(() => {
    const sq = new THREE.Shape([new THREE.Vector2(-700, -700), new THREE.Vector2(700, -700), new THREE.Vector2(700, 700), new THREE.Vector2(-700, 700)]);
    for (const r of kit.ramps) sq.holes.push(new THREE.Path(rampPolygon(r).map((q) => new THREE.Vector2(q.x, q.y))));
    return new THREE.ShapeGeometry(sq);
  }, [kit]);
  useEffect(() => () => groundGeo.dispose(), [groundGeo]);
  const looks = useMemo(() => run.peds.peds.map((q) => lookFromSeed(q.variant)), [run]);

  // Cổng trường: vòng sáng + biển chữ
  const gate = run.gate;

  const playerRef = useRef<THREE.Group>(null);
  const pillion = useRef<THREE.Group>(null);
  const blind = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const camPos = useRef(new THREE.Vector3());
  const camLook = useRef(new THREE.Vector3());
  const first = useRef(true);

  const blindGeo = useMemo(() => {
    const out = new Map<string, THREE.ShapeGeometry[]>();
    for (const id of ["xe-tai", "xe-buyt", "container"] as const) {
      out.set(
        id,
        HEAVY[id].blindParts
          .filter((p) => p.body === "tractor" && !p.hole)
          .map((p) => {
            // đa giác cục bộ (u phải, v trước) → mặt phẳng x/y của Shape: x = u, y = v; xoay khi đặt theo xe
            const g = new THREE.ShapeGeometry(new THREE.Shape(p.polygon.map((q) => new THREE.Vector2(q.u, q.v))));
            return g;
          }),
      );
    }
    return out;
  }, []);
  useEffect(() => () => blindGeo.forEach((list) => list.forEach((g) => g.dispose())), [blindGeo]);
  const blindMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: "#E5383B", transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide }),
    [],
  );

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    // theo dõi FPS: dưới 30 suốt 2 giây → báo trang chuyển đồ họa nhẹ (một lần)
    const sm = slow.current;
    if (!sm.fired && !low && onSlow) {
      sm.acc += dtRaw;
      sm.frames++;
      if (sm.acc >= 0.5) {
        const fps = sm.frames / sm.acc;
        sm.bad = fps < 30 ? sm.bad + sm.acc : 0;
        sm.acc = 0;
        sm.frames = 0;
        if (sm.bad >= 2) {
          sm.fired = true;
          onSlow();
        }
      }
    }
    if (!paused) run.advance(dt, input.current);
    // ngồi trên xe: lấy tư thế xe đã nội suy (khớp với hình xe của TrafficView) thay cho vị trí theo bước mô phỏng
    const cv = run.player.mode === "ride" ? run.carrierVehicle() : null;
    const cam = CAM[cv ? cv.type : run.player.mode] ?? CAM.walk;
    let p: { x: number; y: number; h: number } = run.player;
    if (cv) {
      const a = run.sim.alpha;
      const h = cv.prev.h + angleDiff(cv.pose.h, cv.prev.h) * a;
      const fx = Math.cos(h);
      const fy = Math.sin(h);
      const cx = cv.prev.x + (cv.pose.x - cv.prev.x) * a - fx * cv.spec.length * 0.5;
      const cy = cv.prev.y + (cv.pose.y - cv.prev.y) * a - fy * cv.spec.length * 0.5;
      // xe buýt, góc nhìn 1: mắt ngay sau kính chắn gió (khối kính của mô hình che nếu ngồi lùi trong xe)
      const fwd = cv.type === "bus" && view === "first" ? cv.spec.length * 0.5 + 0.15 : cam.seat[0];
      const side = cv.type === "bus" && view === "first" ? 0 : cam.seat[1];
      p = { x: cx + fx * fwd + fy * side, y: cy + fy * fwd - fx * side, h };
      const pg = pillion.current;
      if (pg) {
        pg.visible = cv.type === "motorbike" && view === "third";
        pg.position.set(cx, 0.02, -cy);
        pg.rotation.y = headingToRotY(h);
      }
    } else if (pillion.current) pillion.current.visible = false;
    // người chơi
    const g = playerRef.current;
    if (g) {
      // trên vỉa hè (cao hơn lòng đường 16 cm) / dưới lòng đường
      const ramp = rampHeightAt(kit, p);
      g.position.set(p.x, ramp !== null ? ramp : run.map.where.roadAt(p) ? 0.02 : 0.16, -p.y);
      g.rotation.y = headingToRotY(p.h);
      g.visible = view === "third" && run.player.mode !== "ride";
    }
    // vùng mù xe lớn (khi vừa mắc lỗi vùng mù)
    const hl = highlight.current;
    const bg = blind.current;
    if (bg) {
      const v = hl && performance.now() / 1000 < hl.until ? run.sim.vehicles.find((x) => x.id === hl.vehicle) : undefined;
      const hid = v ? heavyOf(v.type) : null;
      bg.visible = !!(v && hid);
      if (v && hid) {
        bg.position.set(v.pose.x, 0.08, -v.pose.y);
        // hệ cục bộ (u phải, v trước) → thế giới: quay theo hướng xe
        bg.rotation.set(-Math.PI / 2, 0, v.pose.h - Math.PI / 2);
        bg.children.forEach((c, i) => (c.visible = i < (blindGeo.get(hid)?.length ?? 0)));
        bg.children.forEach((c, i) => {
          const list = blindGeo.get(hid)!;
          if (i < list.length) (c as THREE.Mesh).geometry = list[i];
        });
      }
    }
    if (ring.current) ring.current.rotation.z += dt * 0.8;
    // nắng sáng sớm từ phía Đông – khung bóng đổ đi theo học sinh
    const L = sun.current;
    if (L) {
      L.position.set(p.x + 45, 70, -p.y + 25);
      L.target.position.set(p.x, 0, -p.y);
      L.target.updateMatrixWorld();
    }
    // camera
    const eye = cam.eye;
    const fx = Math.cos(p.h);
    const fy = Math.sin(p.h);
    const wantPos = new THREE.Vector3();
    const wantLook = new THREE.Vector3();
    if (view === "first") {
      wantPos.set(p.x + fx * 0.15, eye, -(p.y + fy * 0.15));
      wantLook.set(p.x + fx * 10, eye - 0.6, -(p.y + fy * 10));
    } else {
      let back = cam.back;
      let up = cam.up;
      // tường nhà chắn giữa nhân vật và camera → kéo camera lại gần (không chui vào tường)
      for (let i = 1; i <= 12; i++) {
        const d = (back * i) / 12;
        if (run.map.colliders.inside({ x: p.x - fx * d, y: p.y - fy * d })) {
          const nb = Math.max(1.2, d - 0.6);
          up += (back - nb) * 0.25;
          back = nb;
          break;
        }
      }
      wantPos.set(p.x - fx * back, up, -(p.y - fy * back));
      wantLook.set(p.x + fx * 3, 1.2, -(p.y + fy * 3));
    }
    // Bản dev: camera nhìn từ trên cao để kiểm hình học (window.__journeyTop = { x, y, height })
    const top = import.meta.env.DEV ? (window as unknown as { __journeyTop?: { x: number; y: number; height: number } }).__journeyTop : undefined;
    if (top) {
      camera.position.set(top.x, top.height, -top.y + 0.01);
      camera.lookAt(top.x, 0, -top.y);
      return;
    }
    const k = first.current ? 1 : 1 - Math.exp(-(view === "first" ? 18 : 6) * dt);
    camPos.current.lerp(wantPos, k);
    camLook.current.lerp(wantLook, k);
    first.current = false;
    camera.position.copy(camPos.current);
    camera.lookAt(camLook.current);
  });

  return (
    <>
      <color attach="background" args={["#BCD9EE"]} />
      <fog attach="fog" args={["#D8E4E8", low ? 50 : 70, low ? 170 : 300]} />
      <hemisphereLight args={["#DCEBFF", "#9A8466", 1.05]} />
      <ambientLight intensity={0.18} color="#FFE8C8" />
      <directionalLight
        ref={sun}
        intensity={2.1}
        color="#FFE7C4"
        castShadow={shadows}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
        shadow-camera-near={10}
        shadow-camera-far={220}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      {/* nền */}
      <mesh geometry={groundGeo} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <meshStandardMaterial map={tex.ground} roughness={1} />
      </mesh>
      <mesh geometry={geo.park}>
        <meshStandardMaterial color="#8DBF6A" roughness={1} />
      </mesh>
      <mesh geometry={geo.yard}>
        <meshStandardMaterial color="#E8D7B0" roughness={1} />
      </mesh>
      <mesh geometry={geo.sidewalk} receiveShadow>
        <meshStandardMaterial map={tex.paving} roughness={0.95} />
      </mesh>
      <mesh geometry={geo.footway} receiveShadow>
        <meshStandardMaterial map={tex.paving} roughness={0.95} />
      </mesh>
      <mesh geometry={geo.asphalt} receiveShadow>
        <meshStandardMaterial map={tex.asphalt} roughness={0.92} />
      </mesh>
      <mesh geometry={geo.white} receiveShadow>
        <meshStandardMaterial color="#EDEDE8" roughness={0.7} />
      </mesh>
      <mesh geometry={geo.yellow} receiveShadow>
        <meshStandardMaterial color="#E8BE3E" roughness={0.7} />
      </mesh>
      <mesh geometry={geo.zebra} receiveShadow>
        <meshStandardMaterial color="#F2F2EE" roughness={0.7} />
      </mesh>
      <StreetKitView kit={kit} layout={layout} rn={run.map.rn} shadows={shadows} low={low} />
      <LandmarkLabels kit={kit} player={run.player} />
      <PodiumView kit={kit} shadows={shadows} />
      <BusStopsView stops={run.map.busStops} player={run.player} shadows={shadows} />

      <TrafficView sim={run.sim} capacity={80} shadows={shadows} />
      <SignalsView sim={run.sim} spots={run.map.rn.signals} />

      <Crowd peds={run.peds.peds} looks={looks} player={run.player} shadows={shadows} />

      <group ref={playerRef}>
        {mode === "walk" || mode === "ride" ? (
          <group scale={0.92}>
            <Person look={STUDENT} speed={() => Math.abs(run.player.v)} shadows={shadows} />
          </group>
        ) : mode === "ebike" ? (
          <EBikeModel body="#4F6D7A" helmet={helmetColor(run.trip?.helmet ?? "ok")} />
        ) : (
          <BicycleModel body="#2E86AB" helmet="#F2C94C" />
        )}
      </group>
      {/* học sinh ngồi sau xe máy của người thân / xe công nghệ (xe vẽ bởi TrafficView) */}
      <group ref={pillion} visible={false}>
        <Pillion helmet={run.carrier?.helmet ?? "ok"} />
      </group>

      <group ref={blind} visible={false}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} material={blindMat} />
        ))}
      </group>

      {run.map.school && <SchoolGate polygon={run.map.school.polygon} gate={run.map.school.gate} name={run.map.school.name} shadows={shadows} />}
      {gate && (
        <mesh ref={ring} position={[gate.x, 0.2, -gate.y]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[3.2, 0.16, 8, 40]} />
          <meshBasicMaterial color="#FFC20E" />
        </mesh>
      )}
    </>
  );
});

/** Học sinh ngồi sau xe máy: thân, đầu, mũ (không đội: tóc), hai tay ôm người lái. Gốc = tâm xe, −z là phía trước. */
function Pillion({ helmet }: { helmet: "ok" | "loose" | "none" }) {
  return (
    <group position={[0, 0, 0.42]}>
      <mesh position={[0, 1.12, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.3, 4, 8]} />
        <meshStandardMaterial color={STUDENT.shirt} />
      </mesh>
      <mesh position={[0.1, 0.82, -0.16]} rotation={[1.2, 0, 0]}>
        <capsuleGeometry args={[0.06, 0.32, 3, 6]} />
        <meshStandardMaterial color={STUDENT.pants} />
      </mesh>
      <mesh position={[-0.1, 0.82, -0.16]} rotation={[1.2, 0, 0]}>
        <capsuleGeometry args={[0.06, 0.32, 3, 6]} />
        <meshStandardMaterial color={STUDENT.pants} />
      </mesh>
      <mesh position={[0.17, 1.12, -0.16]} rotation={[1.1, 0, 0]}>
        <capsuleGeometry args={[0.04, 0.26, 3, 6]} />
        <meshStandardMaterial color={STUDENT.shirt} />
      </mesh>
      <mesh position={[-0.17, 1.12, -0.16]} rotation={[1.1, 0, 0]}>
        <capsuleGeometry args={[0.04, 0.26, 3, 6]} />
        <meshStandardMaterial color={STUDENT.shirt} />
      </mesh>
      <mesh position={[0, 1.5, 0.02]} castShadow>
        <sphereGeometry args={[0.11, 14, 10]} />
        <meshStandardMaterial color="#F2C49B" />
      </mesh>
      <mesh position={[0, 1.54, 0.03]}>
        <sphereGeometry args={[helmet === "none" ? 0.115 : 0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={helmetColor(helmet)} />
      </mesh>
      <mesh position={[0, 1.18, 0.17]}>
        <boxGeometry args={[0.26, 0.3, 0.12]} />
        <meshStandardMaterial color={STUDENT.bag} />
      </mesh>
    </group>
  );
}
