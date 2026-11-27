// Người đi đường trong tình huống động: xe đạp, xe đạp điện, xe máy – XE NÀO CŨNG CÓ GƯƠNG CHIẾU HẬU – và em nhỏ đi bộ.
// Gốc ở giữa xe trên mặt đất, đầu xe hướng −Z (như Scooter.tsx). Kích thước khớp điểm mẫu tầm nhìn ở sight.ts:
// xe đạp / xe đạp điện dài ~1,8 m, bạn học sinh cao tới đỉnh mũ 1,70 m; xe máy người lớn 1,72 m; em nhỏ cao 1,30 m.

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

/** Người ngồi trên xe: chân, thân, cặp, tay vươn tới tay lái, đầu, mũ bảo hiểm. `top` = đỉnh mũ (m). */
function Rider({ m, seat, hand, top, bag = true }: { m: Mats; seat: [number, number]; hand: [number, number]; top: number; bag?: boolean }) {
  const [sz, sy] = seat;
  const [hz, hy] = hand;
  const head = top - 0.17;
  const torsoTop = head - 0.16;
  const torsoMid = (sy + 0.05 + torsoTop) / 2;
  const torsoH = torsoTop - sy - 0.05;
  const lean = Math.atan2(sz - hz, torsoH * 2.2) * 0.5;
  return (
    <group>
      {/* đùi, cẳng chân */}
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          <Box p={[x, sy + 0.02, sz - 0.2]} s={[0.12, 0.13, 0.42]} m={m.pants} />
          <Box p={[x, sy - 0.25, sz - 0.4]} s={[0.1, 0.48, 0.12]} m={m.pants} />
        </group>
      ))}
      <group position={[0, torsoMid, sz - 0.04]} rotation={[-lean, 0, 0]}>
        <Box p={[0, 0, 0]} s={[0.34, torsoH, 0.2]} m={m.shirt} />
        {bag && <Box p={[0, 0.02, 0.15]} s={[0.28, torsoH * 0.7, 0.1]} m={m.bag} />}
      </group>
      {/* tay: từ vai tới tay lái */}
      {[-0.19, 0.19].map((x) => {
        const from = new THREE.Vector3(x, torsoTop - 0.05, sz - 0.08);
        const to = new THREE.Vector3(x * 1.3, hy, hz);
        const mid = from.clone().add(to).multiplyScalar(0.5);
        const len = from.distanceTo(to);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
        return (
          <mesh key={x} position={mid} quaternion={q} castShadow>
            <boxGeometry args={[0.08, len, 0.08]} />
            <primitive object={m.shirt} attach="material" />
          </mesh>
        );
      })}
      <mesh position={[0, head, sz - 0.1]} castShadow>
        <sphereGeometry args={[0.11, 16, 12]} />
        <primitive object={m.skin} attach="material" />
      </mesh>
      <mesh position={[0, head + 0.03, sz - 0.1]} castShadow>
        <sphereGeometry args={[0.14, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <primitive object={m.helmet} attach="material" />
      </mesh>
    </group>
  );
}

function Wheel({ z, r, m, w = 0.035 }: { z: number; r: number; m: Mats; w?: number }) {
  return (
    <group position={[0, r, z]}>
      <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
        <torusGeometry args={[r - w, w, 8, 28]} />
        <primitive object={m.tyre} attach="material" />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.08, 10]} />
        <primitive object={m.chrome} attach="material" />
      </mesh>
    </group>
  );
}

/** Xe đạp + bạn học sinh, gương tròn bên trái tay lái. */
export function BicycleModel({ body, helmet }: { body: string; helmet: string }) {
  const m = useMats(body, helmet);
  return (
    <group>
      <Wheel z={-0.56} r={0.34} m={m} />
      <Wheel z={0.56} r={0.34} m={m} />
      {/* khung */}
      <Box p={[0, 0.72, -0.05]} s={[0.045, 0.045, 0.72]} m={m.body} r={[0.12, 0, 0]} />
      <Box p={[0, 0.5, -0.22]} s={[0.05, 0.05, 0.62]} m={m.body} r={[-0.75, 0, 0]} />
      <Box p={[0, 0.58, 0.16]} s={[0.045, 0.5, 0.045]} m={m.body} r={[0.3, 0, 0]} />
      <Box p={[0, 0.4, 0.38]} s={[0.04, 0.04, 0.4]} m={m.body} r={[0.35, 0, 0]} />
      <Box p={[0, 0.66, -0.5]} s={[0.04, 0.66, 0.04]} m={m.chrome} r={[-0.25, 0, 0]} />
      <Box p={[0, 1.02, -0.52]} s={[0.58, 0.03, 0.03]} m={m.dark} />
      <Box p={[0, 0.87, 0.2]} s={[0.14, 0.05, 0.24]} m={m.dark} />
      <Box p={[0, 0.88, -0.6]} s={[0.1, 0.08, 0.06]} m={m.light} />
      <Rider m={m} seat={[0.18, 0.9]} hand={[-0.5, 1.03]} top={1.7} />
      <HandlebarMirror at={[-0.29, 1.03, -0.52]} m={m} side={-1} />
    </group>
  );
}

/** Xe đạp điện: dùng lại mô hình Scooter + hai gương chiếu hậu trên tay lái. */
export function EBikeModel({ body, helmet }: { body: string; helmet: string }) {
  const m = useMats(body, helmet);
  return (
    <group>
      <Scooter bodyColor={body} helmetColor={helmet} />
      <HandlebarMirror at={[-0.3, 1.18, -0.6]} m={m} side={-1} />
      <HandlebarMirror at={[0.3, 1.18, -0.6]} m={m} side={1} />
    </group>
  );
}

/** Xe máy + người lớn, hai gương chiếu hậu. */
export function MotorbikeModel({ body, helmet }: { body: string; helmet: string }) {
  const m = useMats(body, helmet);
  return (
    <group>
      <Wheel z={-0.63} r={0.3} m={m} w={0.06} />
      <Wheel z={0.63} r={0.3} m={m} w={0.06} />
      <Box p={[0, 0.52, 0.02]} s={[0.34, 0.32, 1.05]} m={m.body} />
      <Box p={[0, 0.82, -0.5]} s={[0.2, 0.7, 0.16]} m={m.body} r={[0.25, 0, 0]} />
      <Box p={[0, 0.78, 0.22]} s={[0.3, 0.1, 0.6]} m={m.dark} />
      <Box p={[0, 1.12, -0.56]} s={[0.68, 0.05, 0.07]} m={m.dark} />
      <Box p={[0, 0.98, -0.66]} s={[0.18, 0.12, 0.06]} m={m.light} />
      <Box p={[0, 0.66, 0.9]} s={[0.16, 0.08, 0.05]} m={m.tyre} />
      <Rider m={m} seat={[0.2, 0.83]} hand={[-0.56, 1.12]} top={1.72} bag={false} />
      <HandlebarMirror at={[-0.33, 1.12, -0.56]} m={m} side={-1} />
      <HandlebarMirror at={[0.33, 1.12, -0.56]} m={m} side={1} />
    </group>
  );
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
