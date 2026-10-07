// Ngã tư gần trường học. Vật lặp lại (vạch kẻ, cây, nhà) dùng InstancedMesh để giảm draw call.

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CROSSWALK,
  LANE,
  QUADRANTS,
  quadrantPolygon,
  ROAD_EXTENT,
  ROAD_HALF,
  SCHOOL,
  SIDEWALK,
  STOP_LINE,
  STOP_LINE_WIDTH,
  TRAFFIC_LIGHT_NB,
} from "../logic/world";
import { makeLabelTexture, seeded } from "./three-utils";

const SIDEWALK_W = SIDEWALK;

export type Rect2 = { x: number; y: number; w: number; d: number; rot?: number };

/** Một loạt hình chữ nhật phẳng (theo toạ độ 2D) vẽ bằng một InstancedMesh. */
export function FlatRects({ rects, color, y = 0.012 }: { rects: Rect2[]; color: string; y?: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    rects.forEach((r, i) => {
      e.set(-Math.PI / 2, 0, r.rot ?? 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(r.x, y, -r.y), q, new THREE.Vector3(r.w, r.d, 1));
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [rects, y]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, rects.length]} receiveShadow>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </instancedMesh>
  );
}

function useMarkings() {
  return useMemo(() => {
    const yellow: Rect2[] = [];
    const white: Rect2[] = [];
    const zebra: Rect2[] = [];
    const stop: Rect2[] = [];
    const len = ROAD_EXTENT - STOP_LINE;
    const mid = STOP_LINE + len / 2;
    for (const s of [1, -1]) {
      // Vạch vàng đôi ở tim đường
      for (const off of [-0.15, 0.15]) {
        yellow.push({ x: off, y: s * mid, w: 0.12, d: len });
        yellow.push({ x: s * mid, y: off, w: len, d: 0.12 });
      }
      // Vạch đứt trắng chia làn
      for (let t = STOP_LINE + 2; t < ROAD_EXTENT; t += 6) {
        for (const off of [-LANE, LANE]) {
          white.push({ x: off, y: s * (t + 1.5), w: 0.15, d: 3 });
          white.push({ x: s * (t + 1.5), y: off, w: 3, d: 0.15 });
        }
      }
      // Vạch người đi bộ
      const cw = (CROSSWALK.near + CROSSWALK.far) / 2;
      const cl = CROSSWALK.near - CROSSWALK.far;
      for (let k = -ROAD_HALF + 0.5; k < ROAD_HALF; k += 1) {
        zebra.push({ x: k, y: s * cw, w: 0.5, d: cl });
        zebra.push({ x: s * cw, y: k, w: cl, d: 0.5 });
      }
    }
    // Vạch dừng cho làn đi vào ngã tư
    stop.push({ x: ROAD_HALF / 2, y: -STOP_LINE, w: ROAD_HALF, d: STOP_LINE_WIDTH }); // hướng Bắc
    stop.push({ x: -ROAD_HALF / 2, y: STOP_LINE, w: ROAD_HALF, d: STOP_LINE_WIDTH }); // hướng Nam
    stop.push({ x: STOP_LINE, y: ROAD_HALF / 2, w: STOP_LINE_WIDTH, d: ROAD_HALF }); // hướng Tây
    stop.push({ x: -STOP_LINE, y: -ROAD_HALF / 2, w: STOP_LINE_WIDTH, d: ROAD_HALF }); // hướng Đông
    return { yellow, white, zebra, stop };
  }, []);
}

function quadrantShape(sx: number, sy: number, offset: number): THREE.Shape {
  return new THREE.Shape(quadrantPolygon(sx, sy, offset).map((p) => new THREE.Vector2(p.x, p.y)));
}

function Quadrants() {
  const { sidewalks, lots } = useMemo(() => {
    const sidewalks = QUADRANTS.map(([sx, sy]) => {
      const g = new THREE.ExtrudeGeometry(quadrantShape(sx, sy, 0), { depth: 0.15, bevelEnabled: false, curveSegments: 4 });
      g.rotateX(-Math.PI / 2);
      return g;
    });
    const lots = QUADRANTS.map(([sx, sy]) => {
      const g = new THREE.ShapeGeometry(quadrantShape(sx, sy, SIDEWALK_W), 4);
      g.rotateX(-Math.PI / 2);
      return g;
    });
    return { sidewalks, lots };
  }, []);

  return (
    <>
      {sidewalks.map((g, i) => (
        <mesh key={`s${i}`} geometry={g} receiveShadow>
          <meshStandardMaterial color="#D6D1C4" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {lots.map((g, i) => (
        <mesh key={`l${i}`} geometry={g} position={[0, 0.156, 0]} receiveShadow>
          <meshStandardMaterial color="#CFE3B0" roughness={1} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  );
}

function Trees() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const spots = useMemo(() => {
    const pts: { x: number; y: number; s: number }[] = [];
    const rnd = seeded(7);
    const side = ROAD_HALF + SIDEWALK_W / 2 + 0.6;
    for (let t = 18; t < ROAD_EXTENT - 4; t += 9) {
      for (const s of [1, -1]) {
        for (const k of [1, -1]) {
          pts.push({ x: k * side, y: s * t, s: 0.8 + rnd() * 0.5 });
          pts.push({ x: s * t, y: k * side, s: 0.8 + rnd() * 0.5 });
        }
      }
    }
    return pts;
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    spots.forEach((p, i) => {
      m.compose(new THREE.Vector3(p.x, 0.15 + 1.1 * p.s, -p.y), q, new THREE.Vector3(p.s, p.s, p.s));
      trunkRef.current?.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(p.x, 0.15 + 3.0 * p.s, -p.y), q, new THREE.Vector3(p.s, p.s, p.s));
      crownRef.current?.setMatrixAt(i, m);
    });
    if (trunkRef.current) trunkRef.current.instanceMatrix.needsUpdate = true;
    if (crownRef.current) crownRef.current.instanceMatrix.needsUpdate = true;
  }, [spots]);

  return (
    <>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, spots.length]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 2.2, 6]} />
        <meshStandardMaterial color="#8A5A3B" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, spots.length]} castShadow>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#5FAF4E" roughness={0.9} flatShading />
      </instancedMesh>
    </>
  );
}

export const BUILDING_COLORS = ["#F4E1C1", "#E9D5B7", "#F7EFD8", "#DDE7EE", "#F2D7C9", "#E4E9D6", "#EADFF0"];

function Buildings() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const items = useMemo(() => {
    const rnd = seeded(42);
    const out: { x: number; y: number; w: number; d: number; h: number; c: string }[] = [];
    const quads: [number, number][] = [
      [1, -1],
      [-1, 1],
      [-1, -1],
      [1, 1],
    ];
    for (const [sx, sy] of quads) {
      for (const along of ["x", "y"] as const) {
        let t = sx === 1 && sy === 1 && along === "y" ? 32 : 26;
        while (t < ROAD_EXTENT - 8) {
          const w = 6 + rnd() * 6;
          const d = 7 + rnd() * 4;
          const h = 5 + rnd() * 10;
          const c = BUILDING_COLORS[Math.floor(rnd() * BUILDING_COLORS.length)];
          const back = ROAD_HALF + SIDEWALK_W + 2 + d / 2;
          const isSchoolSide = sx === 1 && sy === 1 && along === "x" && t < SCHOOL.x + SCHOOL.w / 2 + 4;
          if (!isSchoolSide) {
            if (along === "x") out.push({ x: sx * (t + w / 2), y: sy * back, w, d, h, c });
            else out.push({ x: sx * back, y: sy * (t + w / 2), w: d, d: w, h, c });
          }
          t += w + 1.5 + rnd() * 3;
        }
      }
    }
    return out;
  }, []);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const col = new THREE.Color();
    items.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.h / 2 + 0.15, -b.y), q, new THREE.Vector3(b.w, b.h, b.d));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(b.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

function School() {
  const sign = useMemo(() => makeLabelTexture("TRƯỜNG HỌC AN TOÀN", { bg: "#FFC20E", fg: "#1F2A44" }), []);
  const front = SCHOOL.y - SCHOOL.d / 2;
  const fenceY = ROAD_HALF + SIDEWALK_W + 0.3;
  const gateX = SCHOOL.x;
  return (
    <group>
      <mesh position={[SCHOOL.x, 4.65, -SCHOOL.y]} castShadow receiveShadow>
        <boxGeometry args={[SCHOOL.w, 9, SCHOOL.d]} />
        <meshStandardMaterial color="#FFF6DC" roughness={0.9} />
      </mesh>
      <mesh position={[SCHOOL.x, 3.2, -front + 0.02]}>
        <boxGeometry args={[SCHOOL.w + 0.1, 0.5, 0.1]} />
        <meshStandardMaterial color="#FFC20E" />
      </mesh>
      <mesh position={[SCHOOL.x, 6.6, -front + 0.08]}>
        <planeGeometry args={[12, 1.5]} />
        <meshStandardMaterial map={sign} />
      </mesh>
      {/* Cửa sổ */}
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[SCHOOL.x - SCHOOL.w / 2 + 2 + i * 2.6, 1.8, -front + 0.03]}>
          <planeGeometry args={[1.4, 1.2]} />
          <meshStandardMaterial color="#9CC3E6" />
        </mesh>
      ))}
      {/* Hàng rào + cổng */}
      {[
        [ROAD_HALF + SIDEWALK_W + 1, gateX - 2.2],
        [gateX + 2.2, SCHOOL.x + SCHOOL.w / 2 + 2],
      ].map(([a, b], i) => (
        <mesh key={i} position={[(a + b) / 2, 0.75, -fenceY]} castShadow>
          <boxGeometry args={[b - a, 1.2, 0.15]} />
          <meshStandardMaterial color="#E9EEF5" />
        </mesh>
      ))}
      {[gateX - 2.2, gateX + 2.2].map((x) => (
        <mesh key={x} position={[x, 1.3, -fenceY]} castShadow>
          <boxGeometry args={[0.5, 2.3, 0.5]} />
          <meshStandardMaterial color="#FFC20E" />
        </mesh>
      ))}
    </group>
  );
}

export type LightState = "red" | "green" | "off";

function TrafficLight({ state, stateRef }: { state: LightState; stateRef?: { current: LightState } }) {
  const mats = useMemo(
    () => ({
      red: new THREE.MeshStandardMaterial({ color: "#5a1416", emissive: "#E5383B", emissiveIntensity: 0 }),
      yellow: new THREE.MeshStandardMaterial({ color: "#5a4a10", emissive: "#FFC20E", emissiveIntensity: 0 }),
      green: new THREE.MeshStandardMaterial({ color: "#123d1d", emissive: "#2BA84A", emissiveIntensity: 0 }),
    }),
    [],
  );
  useFrame(() => {
    const s = stateRef?.current ?? state;
    mats.red.emissiveIntensity = s === "red" ? 2.4 : 0;
    mats.green.emissiveIntensity = s === "green" ? 2.4 : 0;
    mats.yellow.emissiveIntensity = s === "off" ? 0.6 : 0;
  });
  const px = TRAFFIC_LIGHT_NB.x;
  const pz = -TRAFFIC_LIGHT_NB.y;
  const headX = LANE * 1.2;
  return (
    <group>
      <mesh position={[px, 2.7, pz]} castShadow>
        <cylinderGeometry args={[0.12, 0.14, 5.4, 8]} />
        <meshStandardMaterial color="#3A4150" />
      </mesh>
      <mesh position={[(px + headX) / 2, 5.2, pz]}>
        <boxGeometry args={[px - headX, 0.14, 0.14]} />
        <meshStandardMaterial color="#3A4150" />
      </mesh>
      <group position={[headX, 4.55, pz]}>
        <mesh castShadow>
          <boxGeometry args={[0.55, 1.45, 0.45]} />
          <meshStandardMaterial color="#1F2A44" />
        </mesh>
        {(["red", "yellow", "green"] as const).map((c, i) => (
          <mesh key={c} position={[0, 0.45 - i * 0.45, 0.23]} rotation={[Math.PI / 2, 0, 0]} material={mats[c]}>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 16]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** lightRef (nếu có) được đọc mỗi khung hình – đổi màu đèn giữa chừng mà không render lại cả ngã tư. */
export function World({ light = "off", lightRef }: { light?: LightState; lightRef?: { current: LightState } }) {
  const mk = useMarkings();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[420, 420]} />
        <meshStandardMaterial color="#D8E6C2" roughness={1} />
      </mesh>
      {/* Mặt đường */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[ROAD_HALF * 2, ROAD_EXTENT * 2]} />
        <meshStandardMaterial color="#4A5160" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <planeGeometry args={[ROAD_EXTENT * 2, ROAD_HALF * 2]} />
        <meshStandardMaterial color="#4A5160" roughness={0.95} />
      </mesh>
      {/* Vạch kẻ */}
      <FlatRects rects={mk.yellow} color="#FFC20E" />
      <FlatRects rects={mk.white} color="#F5F5F0" />
      <FlatRects rects={mk.zebra} color="#F5F5F0" />
      <FlatRects rects={mk.stop} color="#F5F5F0" />
      <Quadrants />
      <Trees />
      <Buildings />
      <School />
      <TrafficLight state={light} stateRef={lightRef} />
    </group>
  );
}
