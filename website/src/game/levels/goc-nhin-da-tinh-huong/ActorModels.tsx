// Người đi đường trong tình huống động: xe đạp, xe đạp điện, xe máy – XE NÀO CŨNG CÓ GƯƠNG CHIẾU HẬU – và em nhỏ đi bộ.
// Gốc ở giữa xe trên mặt đất, đầu xe hướng −Z (như Scooter.tsx). Kích thước khớp điểm mẫu tầm nhìn ở sight.ts:
// xe đạp / xe đạp điện / xe máy dùng mô hình chi tiết (Scooter.tsx → RiderModel.tsx), bạn học sinh cao tới đỉnh mũ 1,70 m;
// em nhỏ cao 1,30 m.

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Scooter } from "../../components/Scooter";
import { RigidVehicleBody, type RigidVehicleId } from "../../components/BigVehicles";
import type { ActorKind } from "./sim";

type V3 = [number, number, number];

function useMats(body: string, helmet: string) {
  const m = useMemo(() => {
    const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
    return {
      body: std(body),
      dark: std("#2B3140"),
      tyre: std("#1B1D22", { roughness: 0.9 }),
      chrome: std("#C9CED8", { metalness: 0.6, roughness: 0.3 }),
      shirt: std("#FFFFFF"),
      pants: std("#24407A"),
      skin: std("#F2C49B"),
      helmet: std(helmet),
      bag: std("#2E5E8C"),
      // Mặt gương: xám sáng, hơi bóng (gương của người đi đường chỉ để nhìn thấy – không vẽ ảnh phản chiếu)
      glass: std("#DCE6F0", { metalness: 0.85, roughness: 0.12 }),
      light: new THREE.MeshStandardMaterial({ color: "#FFFDF2", emissive: "#FFF6C8", emissiveIntensity: 0.6 }),
    };
  }, [body, helmet]);
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}

type Mats = ReturnType<typeof useMats>;

function Box({ p, s, m, r }: { p: V3; s: V3; m: THREE.Material; r?: V3 }) {
  return (
    <mesh position={p} rotation={r} castShadow>
      <boxGeometry args={s} />
      <primitive object={m} attach="material" />
    </mesh>
  );
}

/** Gương chiếu hậu trên tay lái: cần gương + vỏ + mặt gương quay về phía sau (+Z). */
export function HandlebarMirror({ at, m, side }: { at: V3; m: Mats; side: -1 | 1 }) {
  const [x, y, z] = at;
  return (
    <group position={[x, y, z]}>
      {/* cần gương chếch lên, ra ngoài */}
      <Box p={[side * 0.03, 0.08, 0.01]} s={[0.018, 0.17, 0.018]} m={m.chrome} r={[0, 0, -side * 0.35]} />
      <group position={[side * 0.07, 0.18, 0.02]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.062, 0.062, 0.03, 20]} />
          <primitive object={m.dark} attach="material" />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <circleGeometry args={[0.052, 20]} />
          <primitive object={m.glass} attach="material" />
        </mesh>
      </group>
    </group>
  );
}

/** Xe đạp + bạn học sinh (mô hình xe đạp chi tiết của trang Cấu tạo xe), thêm gương tròn bên trái tay lái. */
export function BicycleModel({ body, helmet }: { body: string; helmet: string }) {
  const m = useMats(body, helmet);
  return (
    <group>
      <Scooter ride="xe-dap" bodyColor={body} helmetColor={helmet} />
      <HandlebarMirror at={[-0.29, 1.04, -0.14]} m={m} side={-1} />
    </group>
  );
}

/** Xe đạp điện + bạn học sinh (mô hình chi tiết – đã có sẵn hai gương). */
export function EBikeModel({ body, helmet }: { body: string; helmet: string }) {
  return <Scooter ride="xe-dap-dien" bodyColor={body} helmetColor={helmet} />;
}

/** Xe gắn máy + người lái (mô hình chi tiết – đã có sẵn hai gương). */
export function MotorbikeModel({ body, helmet }: { body: string; helmet: string }) {
  return <Scooter ride="xe-may" bodyColor={body} helmetColor={helmet} />;
}

/** Em nhỏ đi bộ (1,30 m), đeo cặp; bước chân đung đưa khi đang đi. */
export function KidModel({ body, helmet, speed }: { body: string; helmet: string; speed: () => number }) {
  const m = useMats(body, helmet);
  const legL = useRef<THREE.Group>(null);
  const legR = useRef<THREE.Group>(null);
  const armL = useRef<THREE.Group>(null);
  const armR = useRef<THREE.Group>(null);
  const phase = useRef(0);
  useFrame((_, dt) => {
    const v = speed();
    phase.current += Math.min(dt, 0.1) * v * 6.5;
    const a = v > 0.05 ? Math.sin(phase.current) * 0.45 : 0;
    if (legL.current) legL.current.rotation.x = a;
    if (legR.current) legR.current.rotation.x = -a;
    if (armL.current) armL.current.rotation.x = -a * 0.8;
    if (armR.current) armR.current.rotation.x = a * 0.8;
  });
  return (
    <group>
      {(
        [
          [-0.07, legL],
          [0.07, legR],
        ] as const
      ).map(([x, ref]) => (
        <group key={x} ref={ref} position={[x, 0.6, 0]}>
          <Box p={[0, -0.3, 0]} s={[0.1, 0.58, 0.11]} m={m.pants} />
        </group>
      ))}
      <Box p={[0, 0.79, 0]} s={[0.3, 0.4, 0.18]} m={m.body} />
      <Box p={[0, 0.82, 0.14]} s={[0.26, 0.32, 0.1]} m={m.bag} />
      {(
        [
          [-0.19, armL],
          [0.19, armR],
        ] as const
      ).map(([x, ref]) => (
        <group key={x} ref={ref} position={[x, 0.96, 0]}>
          <Box p={[0, -0.18, 0]} s={[0.07, 0.36, 0.08]} m={m.body} />
        </group>
      ))}
      <mesh position={[0, 1.13, 0]} castShadow>
        <sphereGeometry args={[0.12, 16, 12]} />
        <primitive object={m.skin} attach="material" />
      </mesh>
      {/* tóc */}
      <mesh position={[0, 1.17, 0.01]} castShadow>
        <sphereGeometry args={[0.125, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <primitive object={m.helmet} attach="material" />
      </mesh>
    </group>
  );
}

export function ActorModel({ kind, body, helmet, speed, lamp }: { kind: ActorKind; body: string; helmet: string; speed: () => number; lamp?: boolean }) {
  const model =
    kind === "xe-dap" ? (
      <BicycleModel body={body} helmet={helmet} />
    ) : kind === "xe-dap-dien" ? (
      <EBikeModel body={body} helmet={helmet} />
    ) : kind === "xe-may" ? (
      <MotorbikeModel body={body} helmet={helmet} />
    ) : (
      <KidModel body={body} helmet={helmet} speed={speed} />
    );
  if (!lamp || kind === "di-bo") return model;
  return (
    <>
      {model}
      <VehicleLamps />
    </>
  );
}

const LAMP_FRONT = new THREE.MeshBasicMaterial({ color: "#FFF7D6" });
const LAMP_REAR = new THREE.MeshBasicMaterial({ color: "#FF3B30" });

/** Đèn trước (trắng) + đèn sau (đỏ) của xe hai bánh khi trời tối – vật liệu không chịu ánh sáng nên luôn sáng rõ. */
function VehicleLamps() {
  return (
    <>
      <mesh position={[0, 0.88, -0.78]} material={LAMP_FRONT}>
        <sphereGeometry args={[0.075, 12, 8]} />
      </mesh>
      <mesh position={[0, 0.72, 0.82]} material={LAMP_REAR}>
        <sphereGeometry args={[0.055, 10, 8]} />
      </mesh>
      <pointLight position={[0, 0.9, -1.4]} color="#FFF3C4" intensity={6} distance={7} decay={2} />
    </>
  );
}

/**
 * Ô tô con của dòng xe nền (dài 4,5 m, rộng 1,8 m): thân thấp + khoang kính, 4 bánh, GƯƠNG CHIẾU HẬU hai bên cửa (cần
 * gương + vỏ + mặt gương quay về sau), đèn trước / đèn hậu (ban đêm sáng hẳn).
 */
export function CarModel({ body, lamp }: { body: string; lamp?: boolean }) {
  const m = useMats(body, "#2B3140");
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#26344A", metalness: 0.4, roughness: 0.25 }), []);
  useEffect(() => () => glass.dispose(), [glass]);
  return (
    <group>
      <Box p={[0, 0.58, 0]} s={[1.8, 0.62, 4.5]} m={m.body} />
      <Box p={[0, 1.12, 0.25]} s={[1.6, 0.5, 2.3]} m={glass} />
      <Box p={[0, 1.39, 0.3]} s={[1.56, 0.06, 2.0]} m={m.body} />
      {(
        [
          [-0.86, -1.45],
          [0.86, -1.45],
          [-0.86, 1.4],
          [0.86, 1.4],
        ] as const
      ).map(([x, z]) => (
        <mesh key={`${x}:${z}`} position={[x, 0.32, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 14]} />
          <primitive object={m.tyre} attach="material" />
        </mesh>
      ))}
      {/* Gương chiếu hậu hai bên cửa trước */}
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <Box p={[s * 0.98, 0.98, -0.82]} s={[0.18, 0.05, 0.06]} m={m.dark} />
          <Box p={[s * 1.1, 1.0, -0.8]} s={[0.1, 0.16, 0.22]} m={m.body} />
          <Box p={[s * 1.1, 1.0, -0.68]} s={[0.08, 0.13, 0.01]} m={m.glass} />
        </group>
      ))}
      {/* Đèn trước, đèn hậu */}
      {([-1, 1] as const).map((s) => (
        <group key={`l${s}`}>
          <mesh position={[s * 0.62, 0.68, -2.26]} material={lamp ? LAMP_FRONT : m.light}>
            <boxGeometry args={[0.38, 0.14, 0.04]} />
          </mesh>
          <mesh position={[s * 0.66, 0.74, 2.26]} material={lamp ? LAMP_REAR : TAIL}>
            <boxGeometry args={[0.34, 0.14, 0.04]} />
          </mesh>
        </group>
      ))}
      {lamp && <pointLight position={[0, 0.8, -3.6]} color="#FFF3C4" intensity={10} distance={12} decay={2} />}
    </group>
  );
}

const TAIL = new THREE.MeshStandardMaterial({ color: "#8A1C1C", emissive: "#E5383B", emissiveIntensity: 0.25 });

/** Xe nền: ô tô / xe lớn thân liền (mô hình chuyên đề, có gương) / xe hai bánh (có gương). */
export function TrafficModel({
  kind,
  heavy,
  length,
  body,
  helmet,
  lamp,
}: {
  kind: "o-to" | "xe-lon" | "xe-may" | "xe-dap-dien" | "xe-dap";
  heavy?: RigidVehicleId;
  length: number;
  body: string;
  helmet: string;
  lamp?: boolean;
}) {
  if (kind === "o-to") return <CarModel body={body} lamp={lamp} />;
  if (kind === "xe-lon" && heavy)
    return (
      // Mô hình xe lớn: gốc tại cản trước, thân kéo dài về +Z → dời về giữa xe
      <group position={[0, 0, -length / 2]}>
        <RigidVehicleBody id={heavy} spin={false} />
      </group>
    );
  return <ActorModel kind={kind === "xe-lon" ? "xe-may" : kind} body={body} helmet={helmet} speed={() => 0} lamp={lamp} />;
}
