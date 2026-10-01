// Xe đạp điện + bạn học sinh đội mũ bảo hiểm vàng. Gốc ở giữa xe trên mặt đất, quay mặt về -Z.

import { useMemo, type Ref } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

interface Props {
  position?: V3;
  rotationY?: number;
  bodyColor?: string;
  groupRef?: Ref<THREE.Group>;
}

export function Scooter({ position = [0, 0, 0], rotationY = 0, bodyColor = "#21A0C9", groupRef }: Props) {
  const m = useMemo(() => {
    const std = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    return {
      body: std(bodyColor),
      dark: std("#2B3140"),
      tyre: std("#1B1D22"),
      shirt: std("#FFFFFF"),
      pants: std("#24407A"),
      skin: std("#F2C49B"),
      helmet: std("#FFC20E"),
      bag: std("#3A86FF"),
      light: new THREE.MeshStandardMaterial({ color: "#FFFDF2", emissive: "#FFF6D5", emissiveIntensity: 0.8 }),
    };
  }, [bodyColor]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} ref={groupRef}>
      {/* Bánh xe */}
      {[-0.62, 0.62].map((z) => (
        <mesh key={z} position={[0, 0.28, z]} rotation={[0, 0, Math.PI / 2]} material={m.tyre} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.1, 14]} />
        </mesh>
      ))}
      {/* Thân xe */}
      <mesh position={[0, 0.48, 0.05]} material={m.body} castShadow>
        <boxGeometry args={[0.34, 0.3, 1.0]} />
      </mesh>
      <mesh position={[0, 0.82, -0.5]} rotation={[-0.25, 0, 0]} material={m.body} castShadow>
        <boxGeometry args={[0.16, 0.75, 0.16]} />
      </mesh>
      <mesh position={[0, 1.18, -0.6]} material={m.dark}>
        <boxGeometry args={[0.62, 0.06, 0.08]} />
      </mesh>
      <mesh position={[0, 0.98, -0.66]} material={m.light}>
        <boxGeometry args={[0.18, 0.12, 0.06]} />
      </mesh>
      <mesh position={[0, 0.72, 0.25]} material={m.dark}>
        <boxGeometry args={[0.3, 0.1, 0.55]} />
      </mesh>
      {/* Người lái */}
      <mesh position={[0, 0.9, 0.05]} rotation={[0.6, 0, 0]} material={m.pants}>
        <boxGeometry args={[0.32, 0.18, 0.5]} />
      </mesh>
      <mesh position={[0, 1.28, 0.2]} rotation={[-0.15, 0, 0]} material={m.shirt} castShadow>
        <capsuleGeometry args={[0.17, 0.32, 4, 8]} />
      </mesh>
      <mesh position={[0, 1.3, 0.42]} material={m.bag}>
        <boxGeometry args={[0.32, 0.36, 0.16]} />
      </mesh>
      {[-0.2, 0.2].map((x) => (
        <mesh key={x} position={[x, 1.25, -0.2]} rotation={[1.1, 0, 0]} material={m.shirt}>
          <capsuleGeometry args={[0.05, 0.38, 3, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 1.66, 0.12]} material={m.skin}>
        <sphereGeometry args={[0.14, 12, 10]} />
      </mesh>
      <mesh position={[0, 1.7, 0.12]} material={m.helmet} castShadow>
        <sphereGeometry args={[0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 1.7, 0.02]} rotation={[-0.3, 0, 0]} material={m.helmet}>
        <boxGeometry args={[0.26, 0.03, 0.14]} />
      </mesh>
    </group>
  );
}
