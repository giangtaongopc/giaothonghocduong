// Người và vật trên phố cho trang chuyên đề điểm mù: bạn học sinh đi bộ (đứng / cúi nhặt đồ), ô tô con,
// trạm chờ xe buýt. Dựng bằng hình khối như các mô hình khác. Gốc ở chân / tâm cản trước, quay mặt về −Z.

import { useMemo } from "react";
import * as THREE from "three";
import { makeLabelTexture } from "./three-utils";

type V3 = [number, number, number];

function useStd(colors: Record<string, string>) {
  return useMemo(() => {
    const out: Record<string, THREE.MeshStandardMaterial> = {};
    for (const [k, c] of Object.entries(colors)) out[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 });
    return out;
  }, [JSON.stringify(colors)]);
}

/** Bạn học sinh đi bộ: áo trắng, quần xanh, ba lô. pose "crouch" = đang cúi nhặt đồ (thấp chừng 1 m). */
export function Pedestrian({ position = [0, 0, 0], rotationY = 0, pose = "stand" }: { position?: V3; rotationY?: number; pose?: "stand" | "crouch" }) {
  const m = useStd({ shirt: "#FFFFFF", pants: "#24407A", skin: "#F2C49B", hair: "#2B2B2B", bag: "#3A86FF", shoe: "#1F2A44" });
  if (pose === "crouch") {
    return (
      <group position={position} rotation={[0, rotationY, 0]}>
        {[-0.1, 0.1].map((x) => (
          <mesh key={x} position={[x, 0.24, 0.02]} rotation={[0.9, 0, 0]} material={m.pants} castShadow>
            <boxGeometry args={[0.13, 0.42, 0.14]} />
          </mesh>
        ))}
        <mesh position={[0, 0.6, -0.05]} rotation={[-0.7, 0, 0]} material={m.shirt} castShadow>
          <capsuleGeometry args={[0.17, 0.3, 4, 8]} />
        </mesh>
        <mesh position={[0, 0.72, 0.12]} rotation={[-0.7, 0, 0]} material={m.bag}>
          <boxGeometry args={[0.3, 0.34, 0.14]} />
        </mesh>
        {[-0.2, 0.2].map((x) => (
          <mesh key={x} position={[x, 0.42, -0.25]} rotation={[0.3, 0, 0]} material={m.shirt}>
            <capsuleGeometry args={[0.05, 0.34, 3, 6]} />
          </mesh>
        ))}
        <mesh position={[0, 0.86, -0.28]} material={m.skin}>
          <sphereGeometry args={[0.13, 12, 10]} />
        </mesh>
        <mesh position={[0, 0.9, -0.26]} material={m.hair}>
          <sphereGeometry args={[0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      </group>
    );
  }
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.09, 0.09].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.4, 0]} material={m.pants} castShadow>
            <boxGeometry args={[0.13, 0.76, 0.15]} />
          </mesh>
          <mesh position={[x, 0.04, -0.03]} material={m.shoe}>
            <boxGeometry args={[0.13, 0.08, 0.24]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.05, 0]} material={m.shirt} castShadow>
        <capsuleGeometry args={[0.18, 0.32, 4, 8]} />
      </mesh>
      <mesh position={[0, 1.08, 0.19]} material={m.bag}>
        <boxGeometry args={[0.32, 0.38, 0.15]} />
      </mesh>
      {[-0.24, 0.24].map((x) => (
        <mesh key={x} position={[x, 0.98, 0]} material={m.shirt}>
          <capsuleGeometry args={[0.05, 0.42, 3, 6]} />
        </mesh>
      ))}
      <mesh position={[0, 1.44, 0]} material={m.skin}>
        <sphereGeometry args={[0.13, 12, 10]} />
      </mesh>
      <mesh position={[0, 1.48, 0.01]} material={m.hair}>
        <sphereGeometry args={[0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

/** Ô tô con (dài 4,4 m), gốc tại tâm cản trước. */
export function SimpleCar({ position = [0, 0, 0], rotationY = 0, color = "#B22222" }: { position?: V3; rotationY?: number; color?: string }) {
  const m = useStd({ paint: color, glass: "#22304A", dark: "#2B3140", tyre: "#1B1D22", head: "#FFFDF2" });
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.6, 2.2]} material={m.paint} castShadow>
        <boxGeometry args={[1.8, 0.64, 4.4]} />
      </mesh>
      <mesh position={[0, 1.14, 2.4]} material={m.glass} castShadow>
        <boxGeometry args={[1.62, 0.5, 2.3]} />
      </mesh>
      <mesh position={[0, 1.42, 2.45]} material={m.paint}>
        <boxGeometry args={[1.56, 0.07, 1.9]} />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.72, 0.0]} material={m.head}>
          <boxGeometry args={[0.36, 0.12, 0.04]} />
        </mesh>
      ))}
      {[0.95, 3.6].flatMap((z) =>
        [-0.8, 0.8].map((x) => (
          <mesh key={`${x}:${z}`} position={[x, 0.33, z]} rotation={[0, 0, Math.PI / 2]} material={m.tyre}>
            <cylinderGeometry args={[0.33, 0.33, 0.24, 12]} />
          </mesh>
        )),
      )}
    </group>
  );
}

/**
 * Trạm chờ xe buýt trên vỉa hè (toạ độ thế giới x Đông, y Bắc): mái che, vách, ghế, cột biển "XE BUÝT".
 * `at` là tâm mái che; `sign` là chân cột biển.
 */
export function BusStop({ at, sign }: { at: { x: number; y: number }; sign: { x: number; y: number } }) {
  const m = useStd({ roof: "#1E6FD9", post: "#5B6478", panel: "#BFD4F7", bench: "#8A5A3B" });
  const label = useMemo(
    () => new THREE.MeshStandardMaterial({ map: makeLabelTexture("XE BUÝT", { bg: "#1E6FD9", fg: "#FFFFFF", width: 512, height: 256 }), side: THREE.DoubleSide }),
    [],
  );
  return (
    <group>
      <group position={[at.x, 0.15, -at.y]}>
        <mesh position={[0, 2.45, 0]} material={m.roof} castShadow>
          <boxGeometry args={[1.6, 0.1, 3.2]} />
        </mesh>
        <mesh position={[0.7, 1.3, 0]} material={m.panel}>
          <boxGeometry args={[0.05, 1.7, 3.0]} />
        </mesh>
        {[-1.5, 1.5].flatMap((z) =>
          [-0.7, 0.7].map((x) => (
            <mesh key={`${x}:${z}`} position={[x, 1.2, z]} material={m.post}>
              <boxGeometry args={[0.07, 2.4, 0.07]} />
            </mesh>
          )),
        )}
        <mesh position={[0.4, 0.45, 0]} material={m.bench}>
          <boxGeometry args={[0.45, 0.08, 2.2]} />
        </mesh>
      </group>
      <group position={[sign.x, 0.15, -sign.y]}>
        <mesh position={[0, 1.3, 0]} material={m.post}>
          <cylinderGeometry args={[0.05, 0.05, 2.6, 8]} />
        </mesh>
        <mesh position={[0, 2.35, 0]} material={label}>
          <planeGeometry args={[0.8, 0.4]} />
        </mesh>
      </group>
    </group>
  );
}
