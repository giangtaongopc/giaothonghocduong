// Nhân vật hoạt hình có mặt mũi (mắt, tóc / nón lá / mũ bảo hiểm), tay chân đung đưa khi đi. Mô hình quay mặt về −Z.
// Dùng cho học sinh, người đi bộ, cô bán hàng… (tỉ lệ người lớn ~1,65 m; trẻ em đặt scale nhỏ hơn).

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export interface PersonLook {
  shirt: string;
  pants: string;
  skin?: string;
  hair?: string;
  hat?: "none" | "non-la" | "helmet";
  hatColor?: string;
  bag?: string | null;
}

const SKINS = ["#F1C9A5", "#E0B08A", "#C99470", "#F5D3B3"];

export function lookFromSeed(v: number): PersonLook {
  const shirts = ["#2E86AB", "#E07A5F", "#81B29A", "#F2CC8F", "#6D597A", "#3D405B", "#B56576", "#E5E5E5", "#F4A261", "#264653"];
  const pants = ["#2B2D42", "#3D405B", "#5C4033", "#264653", "#4A4E69", "#6B705C"];
  const hats: PersonLook["hat"][] = ["none", "none", "none", "non-la", "helmet"];
  return {
    shirt: shirts[v % shirts.length],
    pants: pants[(v >> 4) % pants.length],
    skin: SKINS[(v >> 7) % SKINS.length],
    hair: (v >> 9) % 4 === 0 ? "#5A3825" : "#1C1C1C",
    hat: hats[(v >> 11) % hats.length],
    hatColor: ["#E5383B", "#2E86AB", "#F2C94C", "#FFFFFF"][(v >> 13) % 4],
    bag: null,
  };
}

const geo = {
  limb: new THREE.CapsuleGeometry(0.06, 0.62, 3, 8),
  arm: new THREE.CapsuleGeometry(0.05, 0.5, 3, 8),
  torso: new THREE.CapsuleGeometry(0.17, 0.32, 4, 10),
  head: new THREE.SphereGeometry(0.135, 16, 12),
  hair: new THREE.SphereGeometry(0.142, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
  eye: new THREE.SphereGeometry(0.02, 8, 6),
  cone: new THREE.ConeGeometry(0.3, 0.17, 18, 1, true),
  helmet: new THREE.SphereGeometry(0.16, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
  bag: new THREE.BoxGeometry(0.28, 0.34, 0.12),
  shoe: new THREE.BoxGeometry(0.11, 0.07, 0.2),
};

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function mat(color: string, extra?: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const key = color + JSON.stringify(extra ?? {});
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
    matCache.set(key, m);
  }
  return m;
}

export function Person({ look, speed, shadows = false }: { look: PersonLook; speed: () => number; shadows?: boolean }) {
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const phase = useRef(0);
  const m = useMemo(
    () => ({
      shirt: mat(look.shirt),
      pants: mat(look.pants),
      skin: mat(look.skin ?? SKINS[0]),
      hair: mat(look.hair ?? "#1C1C1C"),
      eye: mat("#1A1A1A", { roughness: 0.3 }),
      shoe: mat("#2A2A2A"),
      hat: mat(look.hat === "non-la" ? "#E9D8A6" : (look.hatColor ?? "#E5383B"), { side: THREE.DoubleSide }),
      bag: mat(look.bag ?? "#1F4E8C"),
    }),
    [look],
  );
  useFrame((_, dt) => {
    const v = speed();
    phase.current += Math.min(dt, 0.1) * v * 5.5;
    const a = v > 0.05 ? Math.sin(phase.current) * 0.5 : 0;
    if (legL.current) legL.current.rotation.x = a;
    if (legR.current) legR.current.rotation.x = -a;
    if (armL.current) armL.current.rotation.x = -a * 0.8;
    if (armR.current) armR.current.rotation.x = a * 0.8;
  });
  return (
    <group>
      {(
        [
          [-0.09, legL],
          [0.09, legR],
        ] as const
      ).map(([x, ref]) => (
        <group key={x} ref={ref} position={[x, 0.84, 0]}>
          <mesh geometry={geo.limb} material={m.pants} position={[0, -0.4, 0]} castShadow={shadows} />
          <mesh geometry={geo.shoe} material={m.shoe} position={[0, -0.8, -0.04]} />
        </group>
      ))}
      <mesh geometry={geo.torso} material={m.shirt} position={[0, 1.12, 0]} scale={[1.05, 1, 0.72]} castShadow={shadows} />
      {look.bag && <mesh geometry={geo.bag} material={m.bag} position={[0, 1.15, 0.16]} />}
      {(
        [
          [-0.23, armL],
          [0.23, armR],
        ] as const
      ).map(([x, ref]) => (
        <group key={x} ref={ref} position={[x, 1.36, 0]}>
          <mesh geometry={geo.arm} material={m.shirt} position={[0, -0.27, 0]} />
        </group>
      ))}
      <mesh geometry={geo.head} material={m.skin} position={[0, 1.58, 0]} castShadow={shadows} />
      {/* mắt nhìn về phía trước (−Z) */}
      <mesh geometry={geo.eye} material={m.eye} position={[-0.045, 1.6, -0.125]} />
      <mesh geometry={geo.eye} material={m.eye} position={[0.045, 1.6, -0.125]} />
      {look.hat === "non-la" ? (
        <mesh geometry={geo.cone} material={m.hat} position={[0, 1.73, 0]} />
      ) : look.hat === "helmet" ? (
        <mesh geometry={geo.helmet} material={m.hat} position={[0, 1.62, 0.01]} />
      ) : (
        <mesh geometry={geo.hair} material={m.hair} position={[0, 1.6, 0.012]} />
      )}
    </group>
  );
}
