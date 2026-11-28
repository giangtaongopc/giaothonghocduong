// Cảnh 3D "Hành trình đến trường": bản đồ từ OSM, dòng xe (TrafficView), đèn tín hiệu (SignalsView), người đi bộ,
// học sinh (đi bộ / xe đạp), camera góc nhìn thứ ba / thứ nhất. Cảnh tự tiến mô phỏng mỗi khung hình (useFrame).

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { headingToRotY, makeLabelTexture } from "@/game/components/three-utils";
import { TrafficView } from "@/game/drive/TrafficView";
import { SignalsView } from "@/game/drive/SignalsView";
import { BicycleModel, KidModel } from "@/game/levels/goc-nhin-da-tinh-huong/ActorModels";
import { HEAVY } from "@/game/logic/heavy";
import type { MapLayout, Tris } from "../layout";
import { heavyOf } from "../mistakes";
import type { PlayerInput } from "../player";
import type { JourneyRun } from "../world";

export type CameraView = "third" | "first";

interface Props {
  run: JourneyRun;
  layout: MapLayout;
  view: CameraView;
  input: { current: PlayerInput };
  /** Xe lớn cần tô vùng mù (lỗi vùng mù vừa xảy ra) – id xe và hạn hiển thị (giây thật, performance.now()/1000). */
  highlight: { current: { vehicle: number; until: number } | null };
  paused: boolean;
}

const BUILDING_COLORS = ["#E9DFC9", "#D9C9A8", "#CBD2D9", "#E6D3C3", "#C9C2B5", "#DCD6CC"];
const PED_SHIRTS = ["#2E86AB", "#E07A5F", "#81B29A", "#F2CC8F", "#6D597A", "#3D405B", "#B56576", "#E5E5E5"];

function flatGeometry(tris: Tris, y: number): THREE.BufferGeometry {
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
  return g;
}

function buildingGeometry(list: MapLayout["buildings"]): THREE.BufferGeometry | null {
  const parts: THREE.BufferGeometry[] = [];
  const col = new THREE.Color();
  for (const b of list) {
    const shape = new THREE.Shape(b.pts.map((p) => new THREE.Vector2(p.x, p.y)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: b.h, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    col.set(BUILDING_COLORS[b.color % BUILDING_COLORS.length]);
    for (let i = 0; i < n; i++) {
      // mái tối hơn một chút
      const top = g.attributes.position.getY(i) > b.h - 0.01 ? 0.86 : 1;
      c[i * 3] = col.r * top;
      c[i * 3 + 1] = col.g * top;
      c[i * 3 + 2] = col.b * top;
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const ng = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(ng.attributes)) if (!["position", "normal", "color"].includes(k)) ng.deleteAttribute(k);
    parts.push(ng);
  }
  if (!parts.length) return null;
  return mergeGeometries(parts, false);
}

export function JourneyScene({ run, layout, view, input, highlight, paused }: Props) {
  const { camera } = useThree();
  const geo = useMemo(
    () => ({
      asphalt: flatGeometry(layout.asphalt, 0.02),
      sidewalk: flatGeometry(layout.sidewalk, 0.1),
      footway: flatGeometry(layout.footway, 0.11),
      white: flatGeometry(layout.white, 0.035),
      yellow: flatGeometry(layout.yellow, 0.035),
      zebra: flatGeometry(layout.zebra, 0.04),
      park: flatGeometry(layout.park, 0.06),
      yard: flatGeometry(layout.schoolYard, 0.07),
      buildings: buildingGeometry(layout.buildings),
    }),
    [layout],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g?.dispose()), [geo]);

  // Cây trên vỉa hè (instanced: thân + tán)
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  useEffect(() => {
    const m = new THREE.Matrix4();
    layout.trees.forEach((t, i) => {
      m.makeScale(t.s, t.s, t.s).setPosition(t.x, 1.1 * t.s, -t.y);
      trunks.current?.setMatrixAt(i, m);
      m.makeScale(t.s, t.s, t.s).setPosition(t.x, 3.0 * t.s, -t.y);
      crowns.current?.setMatrixAt(i, m);
    });
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
    if (crowns.current) crowns.current.instanceMatrix.needsUpdate = true;
  }, [layout]);

  // Cổng trường: vòng sáng + biển chữ
  const gate = run.gate;
  const gateTex = useMemo(() => makeLabelTexture("CỔNG TRƯỜNG", { bg: "#1F2A44", fg: "#FFC20E" }), []);
  useEffect(() => () => gateTex.dispose(), [gateTex]);

  const playerRef = useRef<THREE.Group>(null);
  const pedRefs = useRef<(THREE.Group | null)[]>([]);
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
    if (!paused) run.advance(dt, input.current);
    const p = run.player;
    // người chơi
    const g = playerRef.current;
    if (g) {
      g.position.set(p.x, 0, -p.y);
      g.rotation.y = headingToRotY(p.h);
      g.visible = view === "third";
    }
    // người đi bộ
    run.peds.peds.forEach((q, i) => {
      const pg = pedRefs.current[i];
      if (!pg) return;
      const far = Math.abs(q.x - p.x) > 140 || Math.abs(q.y - p.y) > 140;
      pg.visible = !far;
      if (far) return;
      pg.position.set(q.x, q.onRoad ? 0.03 : 0.11, -q.y);
      pg.rotation.y = headingToRotY(q.h);
    });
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
    // camera
    const eye = p.mode === "walk" ? 1.45 : 1.65;
    const fx = Math.cos(p.h);
    const fy = Math.sin(p.h);
    const wantPos = new THREE.Vector3();
    const wantLook = new THREE.Vector3();
    if (view === "first") {
      wantPos.set(p.x + fx * 0.15, eye, -(p.y + fy * 0.15));
      wantLook.set(p.x + fx * 10, eye - 0.6, -(p.y + fy * 10));
    } else {
      const back = p.mode === "walk" ? 5.2 : 6.5;
      const up = p.mode === "walk" ? 2.6 : 3.0;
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

  const studentShirt = "#F4F4EE";
  return (
    <>
      <color attach="background" args={["#BFD7EA"]} />
      <fog attach="fog" args={["#BFD7EA", 90, 330]} />
      <hemisphereLight args={["#FFFFFF", "#7A8A70", 1.15]} />
      <directionalLight position={[60, 120, 40]} intensity={1.35} />
      {/* nền */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[1400, 1400]} />
        <meshStandardMaterial color="#C9CCC3" roughness={1} />
      </mesh>
      <mesh geometry={geo.park}>
        <meshStandardMaterial color="#8DBF6A" roughness={1} />
      </mesh>
      <mesh geometry={geo.yard}>
        <meshStandardMaterial color="#E8D7B0" roughness={1} />
      </mesh>
      <mesh geometry={geo.sidewalk}>
        <meshStandardMaterial color="#D8D2C4" roughness={0.95} />
      </mesh>
      <mesh geometry={geo.footway}>
        <meshStandardMaterial color="#CFC6B4" roughness={0.95} />
      </mesh>
      <mesh geometry={geo.asphalt}>
        <meshStandardMaterial color="#4A505C" roughness={0.9} />
      </mesh>
      <mesh geometry={geo.white}>
        <meshBasicMaterial color="#F4F4F4" />
      </mesh>
      <mesh geometry={geo.yellow}>
        <meshBasicMaterial color="#F2C94C" />
      </mesh>
      <mesh geometry={geo.zebra}>
        <meshBasicMaterial color="#F7F7F7" />
      </mesh>
      {geo.buildings && (
        <mesh geometry={geo.buildings}>
          <meshStandardMaterial vertexColors roughness={0.85} />
        </mesh>
      )}
      <instancedMesh ref={trunks} args={[undefined, undefined, layout.trees.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.13, 0.18, 2.2, 6]} />
        <meshStandardMaterial color="#7A5235" />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, layout.trees.length]} frustumCulled={false}>
        <icosahedronGeometry args={[1.6, 0]} />
        <meshStandardMaterial color="#4F8F3A" flatShading />
      </instancedMesh>

      <TrafficView sim={run.sim} capacity={80} />
      <SignalsView sim={run.sim} spots={run.map.rn.signals} />

      {run.peds.peds.map((q, i) => (
        <group
          key={q.id}
          ref={(g) => {
            pedRefs.current[i] = g;
          }}
          scale={1.22}
        >
          <KidModel
            body={PED_SHIRTS[q.variant % PED_SHIRTS.length]}
            helmet={(q.variant >> 4) % 3 === 0 ? "#3B2F2F" : "#1C1C1C"}
            speed={() => (q.waiting ? 0 : q.speed)}
          />
        </group>
      ))}

      <group ref={playerRef}>
        {run.player.mode === "walk" ? (
          <group scale={1.12}>
            <KidModel body={studentShirt} helmet="#1C1C1C" speed={() => Math.abs(run.player.v)} />
          </group>
        ) : (
          <BicycleModel body="#2E86AB" helmet="#F2C94C" />
        )}
      </group>

      <group ref={blind} visible={false}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh key={i} material={blindMat} />
        ))}
      </group>

      {gate && (
        <group position={[gate.x, 0, -gate.y]}>
          <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.15, 0]}>
            <torusGeometry args={[3.2, 0.18, 8, 40]} />
            <meshBasicMaterial color="#FFC20E" />
          </mesh>
          <mesh position={[0, 4.2, 0]}>
            <boxGeometry args={[0.15, 8.4, 0.15]} />
            <meshStandardMaterial color="#1F2A44" />
          </mesh>
          <sprite position={[0, 8.6, 0]} scale={[6, 1.5, 1]}>
            <spriteMaterial map={gateTex} depthTest={false} />
          </sprite>
        </group>
      )}
    </>
  );
}
