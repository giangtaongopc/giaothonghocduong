// Xe đạp điện + bạn học sinh đội mũ bảo hiểm vàng. Gốc ở giữa xe trên mặt đất, quay mặt về -Z.
// Kích thước khớp các điểm mẫu tầm nhìn ở drive/rider.ts (RIDER_LOCAL) – sửa hình thì sửa cả hai.

import { useEffect, useLayoutEffect, useMemo, useRef, type Ref } from "react";
import * as THREE from "three";
import { RIDER_PIVOT, RIDER_SCALE } from "../drive/rider";

type V3 = [number, number, number];

interface Props {
  position?: V3;
  rotationY?: number;
  bodyColor?: string;
  helmetColor?: string;
  /**
   * Vẽ "nhìn xuyên": một màu đỏ trong suốt, không bị vật khác che (cho thấy xe đang nằm ở đâu sau táp-lô, thân xe).
   * Kèm `layer` để chỉ camera chính thấy (camera gương không thấy).
   */
  ghost?: boolean;
  /** Lớp three.js cho mọi khối của xe (mặc định 0). */
  layer?: number;
  groupRef?: Ref<THREE.Group>;
}

const GHOST = new THREE.MeshBasicMaterial({ color: "#E5383B", transparent: true, opacity: 0.5, depthTest: false, depthWrite: false });

export function Scooter({ position = [0, 0, 0], rotationY = 0, bodyColor = "#21A0C9", helmetColor = "#FFC20E", ghost = false, layer, groupRef }: Props) {
  const m = useMemo(() => {
    if (ghost) {
      return { body: GHOST, dark: GHOST, tyre: GHOST, shirt: GHOST, pants: GHOST, skin: GHOST, helmet: GHOST, bag: GHOST, light: GHOST };
    }
    const std = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    return {
      body: std(bodyColor),
      dark: std("#2B3140"),
      tyre: std("#1B1D22"),
      shirt: std("#FFFFFF"),
      pants: std("#24407A"),
      skin: std("#F2C49B"),
      helmet: std(helmetColor),
      bag: std("#3A86FF"),
      light: new THREE.MeshStandardMaterial({ color: "#FFFDF2", emissive: "#FFF6D5", emissiveIntensity: 0.8 }),
    };
  }, [bodyColor, helmetColor, ghost]);
  useEffect(
    () => () => {
      if (ghost) return;
      for (const mat of new Set(Object.values(m))) mat.dispose();
    },
    [m, ghost],
  );

  // Lớp three.js xét theo từng vật (không thừa kế) → đặt cho cả cây con
  const own = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    own.current?.traverse((o) => {
      o.layers.set(layer ?? 0);
      if (ghost) o.renderOrder = 20;
    });
  }, [layer, ghost]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} ref={groupRef}>
      <group ref={own}>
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
        {/* Người lái: vẽ ở cỡ gốc (đỉnh mũ 1,87 m) rồi thu nhỏ đều quanh điểm ngồi theo RIDER_SCALE (drive/rider.ts) – đỉnh
            mũ đúng chiều cao "học sinh đi xe đạp / xe đạp điện" của bảng thông số vùng mù */}
        <group position={RIDER_PIVOT as [number, number, number]} scale={RIDER_SCALE}>
          <group position={[-RIDER_PIVOT[0], -RIDER_PIVOT[1], -RIDER_PIVOT[2]]}>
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
            {/* quai mũ cài dưới cằm: vòng từ mép mũ hai bên tai, cong xuống dưới cằm (nửa dưới vòng xuyến, mặt phẳng ngang thân người) */}
            <mesh position={[0, 1.7, 0.1]} rotation={[0.25, 0, Math.PI]} material={m.dark}>
              <torusGeometry args={[0.152, 0.014, 6, 20, Math.PI]} />
            </mesh>
            <mesh position={[0, 1.553, 0.065]} material={m.dark}>
              <boxGeometry args={[0.05, 0.03, 0.03]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
