// Xe cứu hộ giao thông (nhóm 18, BM089): sàn trượt hạ nghiêng về sau, tời kéo, đèn vàng nháy trên nóc. Hình minh hoạ, không theo hãng xe nào.
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { nhayDen } from "@/diemMu/scene/engine";

type V3 = [number, number, number];
function Hop({ p, s, mau, r = [0, 0, 0] }: { p: V3; s: V3; mau: string; r?: V3 }) {
  return (
    <mesh position={p} rotation={r}>
      <boxGeometry args={s} />
      <meshLambertMaterial color={mau} />
    </mesh>
  );
}
const SAM = "#2B3140";

/** Khung 7 × 2,4 × 2,9 m, đầu xe về +X, gốc ở tâm xe sát mặt đất. */
export function XeCuuHo({ L, W, H, mau, layT }: { L: number; W: number; H: number; mau: string; layT: () => number }) {
  const den = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => den.current?.color.set(nhayDen(layT()) ? "#FFB000" : "#7A4B00"));
  const NGHIENG = 0.235; // sàn hạ đuôi
  return (
    <group scale={[L / 7, H / 2.9, W / 2.4]}>
      {/* khung gầm + bánh */}
      <Hop p={[0.1, 0.72, 0]} s={[6.4, 0.24, 1]} mau={SAM} />
      {[2.35, -1.05, -1.95].flatMap((x) =>
        [-1, 1].map((z) => (
          <group key={`${x}${z}`} position={[x, 0.47, z * 0.98]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <cylinderGeometry args={[0.47, 0.47, 0.34, 20]} />
              <meshLambertMaterial color="#1B1E24" />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.24, 0.24, 0.36, 14]} />
              <meshLambertMaterial color="#CED4DA" />
            </mesh>
          </group>
        )),
      )}
      {/* ca-bin */}
      <Hop p={[2.55, 1.05, 0]} s={[1.85, 0.75, 2.3]} mau={mau} />
      <Hop p={[2.4, 1.95, 0]} s={[1.5, 1.1, 2.2]} mau={mau} />
      <Hop p={[3.13, 1.98, 0]} s={[0.06, 0.78, 1.95]} mau="#33506B" />
      {[-1, 1].map((z) => (
        <group key={z}>
          <Hop p={[2.55, 2, z * 1.1]} s={[0.95, 0.66, 0.05]} mau="#33506B" />
          <Hop p={[3.49, 1.02, z * 0.85]} s={[0.05, 0.24, 0.4]} mau="#FFF3BF" />
          <Hop p={[2.95, 1.75, z * 1.27]} s={[0.1, 0.4, 0.16]} mau={SAM} />
        </group>
      ))}
      <Hop p={[3.47, 0.62, 0]} s={[0.1, 0.24, 2.3]} mau={SAM} />
      <Hop p={[3.49, 1.05, 0]} s={[0.04, 0.3, 1.1]} mau={SAM} />
      {/* đèn vàng trên nóc */}
      <Hop p={[2.35, 2.55, 0]} s={[0.4, 0.08, 1.5]} mau={SAM} />
      <mesh position={[2.35, 2.72, 0]}>
        <boxGeometry args={[0.28, 0.24, 1.35]} />
        <meshBasicMaterial ref={den} color="#7A4B00" />
      </mesh>
      {/* sàn trượt hạ nghiêng, sọc chéo hai bên, vách chắn sau ca-bin */}
      <group position={[-1, 1.12, 0]} rotation={[0, 0, NGHIENG]}>
        <Hop p={[0, 0, 0]} s={[5, 0.12, 2.36]} mau="#ADB5BD" />
        {[-1, 1].map((z) => (
          <group key={z}>
            <Hop p={[0, 0.12, z * 1.14]} s={[5, 0.16, 0.08]} mau={mau} />
            {[-2, -1.2, -0.4, 0.4, 1.2, 2].map((x) => (
              <Hop key={x} p={[x, 0.12, z * 1.185]} s={[0.36, 0.15, 0.02]} mau={SAM} />
            ))}
          </group>
        ))}
        {/* tời kéo */}
        <mesh position={[2, 0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.7, 14]} />
          <meshLambertMaterial color={SAM} />
        </mesh>
        {/* dây kéo chạy dọc sàn tới đuôi xe */}
        <Hop p={[-0.25, 0.14, 0]} s={[4.5, 0.05, 0.05]} mau="#212529" />
      </group>
      <Hop p={[1.55, 1.95, 0]} s={[0.08, 1.1, 2.2]} mau={SAM} />
    </group>
  );
}
