// Cảnh đường phố dựng từ cấu hình mạng làn: mặt đường, vạch kẻ, vỉa hè, cây, nhà, mặt nút giao.
// Vật lặp lại đều dùng InstancedMesh (tái sử dụng FlatRects của World.tsx) → ít draw call.

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoadSigns } from "../components/RoadSigns";
import { BUILDING_COLORS, FlatRects } from "../components/World";
import type { Network } from "../traffic/network";
import { MirrorVisible } from "./layers";
import { roadLayout, type BuildingSpot, type JunctionShape, type RoadLayout, type TreeSpot } from "./roadLayout";

function Trees({ spots }: { spots: TreeSpot[] }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const crown = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    spots.forEach((p, i) => {
      m.compose(new THREE.Vector3(p.x, 1.1 * p.s, -p.y), q, new THREE.Vector3(p.s, p.s, p.s));
      trunk.current?.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(p.x, 3.0 * p.s, -p.y), q, new THREE.Vector3(p.s, p.s, p.s));
      crown.current?.setMatrixAt(i, m);
    });
    if (trunk.current) trunk.current.instanceMatrix.needsUpdate = true;
    if (crown.current) crown.current.instanceMatrix.needsUpdate = true;
  }, [spots]);
  return (
    <>
      <instancedMesh ref={trunk} args={[undefined, undefined, spots.length]}>
        <cylinderGeometry args={[0.16, 0.22, 2.2, 6]} />
        <meshStandardMaterial color="#8A5A3B" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={crown} args={[undefined, undefined, spots.length]}>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#5FAF4E" roughness={0.9} flatShading />
      </instancedMesh>
    </>
  );
}

function Buildings({ items }: { items: BuildingSpot[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const col = new THREE.Color();
    items.forEach((b, i) => {
      e.set(0, b.rot, 0);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(b.x, b.h / 2, -b.y), q, new THREE.Vector3(b.w, b.h, b.d));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(BUILDING_COLORS[b.color % BUILDING_COLORS.length]));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, items.length]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

/** Mặt đường nút giao (hình chữ thập bo góc) – một mesh phẳng. */
function JunctionSurface({ shapes }: { shapes: JunctionShape[] }) {
  const geo = useMemo(() => {
    const geos = shapes.map((j) => new THREE.ShapeGeometry(new THREE.Shape(j.polygon.map((p) => new THREE.Vector2(p.x, p.y)))));
    return geos;
  }, [shapes]);
  useEffect(() => () => geo.forEach((g) => g.dispose()), [geo]);
  return (
    <>
      {geo.map((g, i) => (
        // Hình vẽ trong mặt phẳng XY; xoay −90° quanh trục X: (x, y) → (x, 0, −y) đúng quy ước 2D → three
        <mesh key={i} geometry={g} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
          <meshStandardMaterial color="#4A5160" roughness={1} />
        </mesh>
      ))}
    </>
  );
}

export function useRoadLayout(net: Network): RoadLayout {
  return useMemo(() => roadLayout(net, { buildingColors: BUILDING_COLORS.length }), [net]);
}

/**
 * mirror = true (chế độ lái): mặt đất, mặt đường, vạch kẻ hiện cả trong gương chiếu hậu; cây và nhà thì không
 * (đặc tả mục 5: camera gương chỉ vẽ xe, mặt đường, vạch kẻ, đèn tín hiệu).
 */
export function RoadView({ net, layout: given, mirror = false }: { net: Network; layout?: RoadLayout; mirror?: boolean }) {
  const own = useRoadLayout(net);
  const layout = given ?? own;
  const surfaces = (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[3000, 3000]} />
        <meshStandardMaterial color="#D8E6C2" roughness={1} />
      </mesh>
      {/* Lệch độ cao vài cm để không nhấp nháy (z-fighting) khi nhìn từ xa */}
      <FlatRects rects={layout.sidewalk} color="#D6D1C4" y={0} />
      <FlatRects rects={layout.asphalt} color="#4A5160" y={0.03} />
      {layout.junctions.length > 0 && <JunctionSurface shapes={layout.junctions} />}
      <FlatRects rects={layout.white} color="#F5F5F0" y={0.07} />
      <FlatRects rects={layout.yellow} color="#FFC20E" y={0.07} />
    </>
  );
  return (
    <group>
      {mirror ? <MirrorVisible>{surfaces}</MirrorVisible> : surfaces}
      <Trees spots={layout.trees} />
      <Buildings items={layout.buildings} />
      <RoadSigns spots={layout.signs} />
    </group>
  );
}
