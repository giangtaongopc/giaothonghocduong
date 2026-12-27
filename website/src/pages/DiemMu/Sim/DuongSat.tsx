// Đường sắt và đường ngang (nhóm 20 – BM096, BM097, BM098, BM100): đầu máy, toa tàu, đường ray, đèn báo hai bóng đỏ nháy luân phiên, cần chắn, chòi gác,
// biển chéo. Hình minh hoạ, không theo đoàn tàu hay ga nào. Đầu máy và toa hướng về +X, gốc ở tâm, sát mặt đất.
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneObject, VariantId } from "@/diemMu/scene/types";
import { chanNgang } from "@/diemMu/scene/engine";
import { GopKhoi } from "../GopKhoi";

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
const KINH = "#8FB7D3";
const RAY = 0.5; // nửa khổ đường ray 1 m

/** Giá chuyển hướng hai trục, tâm ở x. */
function GiaXe({ x, W }: { x: number; W: number }) {
  return (
    <group position={[x, 0, 0]}>
      <Hop p={[0, 0.55, 0]} s={[2.9, 0.34, W * 0.72]} mau={SAM} />
      {[-0.95, 0.95].flatMap((a) =>
        [-1, 1].map((z) => (
          <mesh key={`${a}${z}`} position={[a, 0.5, z * RAY]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.43, 0.43, 0.14, 18]} />
            <meshLambertMaterial color="#6C757D" />
          </mesh>
        )),
      )}
    </group>
  );
}

export function DauMay({ L, W, H, mau }: { L: number; W: number; H: number; mau: string }) {
  const x1 = L / 2;
  const than = H - 1.05;
  return (
    <GopKhoi>
      <GiaXe x={L * 0.31} W={W} />
      <GiaXe x={-L * 0.31} W={W} />
      <Hop p={[0, 0.95, 0]} s={[L - 0.4, 0.3, W]} mau={SAM} />
      {/* khoang máy + buồng lái phía trước, mũi thấp */}
      <Hop p={[-1.3, 1.05 + than * 0.46, 0]} s={[L - 3.6, than * 0.9, W * 0.9]} mau={mau} />
      <Hop p={[x1 - 2.1, 1.05 + than / 2, 0]} s={[2.4, than, W]} mau={mau} />
      <Hop p={[x1 - 0.55, 1.05 + than * 0.27, 0]} s={[0.9, than * 0.54, W * 0.94]} mau={mau} />
      <Hop p={[x1 - 2.1, H + 0.03, 0]} s={[2.6, 0.1, W + 0.08]} mau="#F1F3F5" />
      {/* dải trắng hai bên + trước mũi */}
      <Hop p={[-0.7, 1.75, 0]} s={[L - 2.4, 0.28, W * 0.9 + 0.04]} mau="#F8F9FA" />
      <Hop p={[x1 - 2.1, 1.75, 0]} s={[2.42, 0.28, W + 0.03]} mau="#F8F9FA" />
      <Hop p={[x1 - 0.54, 1.75, 0]} s={[0.92, 0.28, W * 0.94 + 0.03]} mau="#F8F9FA" />
      {/* kính lái, kính bên */}
      {[-1, 1].map((z) => (
        <group key={z}>
          <Hop p={[x1 - 0.89, H - 0.75, z * W * 0.23]} s={[0.06, 0.75, W * 0.38]} mau={KINH} />
          <Hop p={[x1 - 2, H - 0.8, z * (W / 2 + 0.01)]} s={[1.1, 0.7, 0.05]} mau={KINH} />
          <Hop p={[x1 - 0.08, 1.38, z * W * 0.33]} s={[0.06, 0.24, 0.36]} mau="#FFF3BF" />
          <Hop p={[x1 + 0.05, 0.98, z * W * 0.3]} s={[0.3, 0.3, 0.3]} mau="#495057" />
          {/* lưới tản nhiệt */}
          {[-5, -3.6, -2.2, -0.8].map((x) => (
            <Hop key={x} p={[(x * L) / 16, 2.55, z * (W * 0.45 + 0.02)]} s={[1, 0.8, 0.04]} mau="#495057" />
          ))}
        </group>
      ))}
      <Hop p={[x1 - 0.87, H - 0.2, 0]} s={[0.08, 0.22, 0.5]} mau="#FFF3BF" />
      {/* lưỡi gạt chướng ngại vật sọc vàng đen */}
      {[-2, -1, 0, 1, 2].map((k) => (
        <Hop key={k} p={[x1 - 0.12, 0.5, (k * W) / 5.6]} s={[0.12, 0.5, W / 5.6]} mau={k % 2 ? SAM : "#FFC20E"} />
      ))}
      <Hop p={[-3, H - 0.25, 0]} s={[1.6, 0.3, 1.2]} mau="#495057" />
    </GopKhoi>
  );
}

export function ToaTau({ L, W, H, mau }: { L: number; W: number; H: number; mau: string }) {
  const n = Math.floor((L - 4.4) / 1.7);
  const cao = H - 0.95;
  return (
    <GopKhoi>
      <GiaXe x={L * 0.35} W={W} />
      <GiaXe x={-L * 0.35} W={W} />
      <Hop p={[0, 0.95 + cao * 0.45, 0]} s={[L, cao * 0.9, W]} mau="#F1F3F5" />
      <Hop p={[0, 1.3, 0]} s={[L + 0.02, 0.62, W + 0.03]} mau={mau} />
      <Hop p={[0, 0.95 + cao * 0.86, 0]} s={[L + 0.02, 0.2, W + 0.03]} mau={mau} />
      <Hop p={[0, H - 0.18, 0]} s={[L - 0.1, 0.26, W * 0.82]} mau="#ADB5BD" />
      {[-1, 1].map((z) => (
        <group key={z}>
          {Array.from({ length: n }, (_, i) => (
            <Hop key={i} p={[(i - (n - 1) / 2) * 1.7, 2.35, z * (W / 2 + 0.01)]} s={[1.1, 0.78, 0.05]} mau={KINH} />
          ))}
          {[-1, 1].map((x) => (
            <Hop key={x} p={[x * (L / 2 - 0.85), 1.98, z * (W / 2 + 0.02)]} s={[0.75, 1.9, 0.05]} mau="#CED4DA" />
          ))}
          <Hop p={[(z * L) / 2 + z * 0.2, 1.1, 0]} s={[0.5, 0.2, 0.3]} mau={SAM} />
        </group>
      ))}
    </GopKhoi>
  );
}

/** Đường ray dọc x: đá ba lát là nền `rail_bed`; tà vẹt, hai thanh ray, đoạn qua đường (rộng `o.rong`) lát tấm phẳng. */
export function DuongRay({ o }: { o: SceneObject }) {
  const nua = (o.rong ?? 6) / 2;
  const TV = 0.8;
  const xa = Math.min(60, o.l / 2);
  const ds: number[] = [];
  for (let x = nua + 0.4; x < xa; x += TV) ds.push(x, -x);
  return (
    <group position={[o.x, 0, -o.y]}>
      {ds.map((x) => (
        <Hop key={x} p={[x, 0.05, 0]} s={[0.24, 0.08, 1.9]} mau="#A79F95" />
      ))}
      {[-RAY, RAY].map((z) => (
        <Hop key={z} p={[0, 0.09, z]} s={[o.l, 0.1, 0.09]} mau="#5B4A3F" />
      ))}
      {/* tấm lát trong lòng và hai bên ray ở chỗ đường ngang */}
      <Hop p={[0, 0.06, 0]} s={[nua * 2, 0.1, 0.78]} mau="#6B7078" />
      {[-1, 1].map((z) => (
        <Hop key={z} p={[0, 0.06, z * 0.93]} s={[nua * 2, 0.1, 0.7]} mau="#6B7078" />
      ))}
    </group>
  );
}

/** Chòi gác: nhà nhỏ một phòng, mái nhô, cửa sổ nhìn ra đường. */
export function ChoiGac({ o }: { o: SceneObject }) {
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Hop p={[0, 0.1, 0]} s={[o.l + 0.5, 0.2, o.w + 0.5]} mau="#CED4DA" />
      <Hop p={[0, o.h * 0.46, 0]} s={[o.l, o.h * 0.9, o.w]} mau="#F4E3B2" />
      <Hop p={[0, o.h, 0]} s={[o.l + 0.9, 0.18, o.w + 0.9]} mau="#B5483A" />
      <Hop p={[0, 1.6, 0]} s={[o.l * 0.62, 0.9, o.w + 0.06]} mau={KINH} />
      <Hop p={[0, 1.6, 0]} s={[o.l + 0.06, 0.9, o.w * 0.55]} mau={KINH} />
    </group>
  );
}

/** Biển chéo chữ X đặt trước đường ray; mặt quay theo `rot`. */
export function BienCheo({ o }: { o: SceneObject }) {
  const thanh = (goc: number) => (
    <group position={[0.06, 2.6, 0]} rotation={[goc, 0, 0]}>
      <Hop p={[0, 0, 0]} s={[0.03, 0.24, 1.3]} mau="#D62828" />
      <Hop p={[0.012, 0, 0]} s={[0.03, 0.14, 1.2]} mau="#FFFFFF" />
    </group>
  );
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 3, 8]} />
        <meshLambertMaterial color="#9AA5B1" />
      </mesh>
      {thanh(0.6)}
      {thanh(-0.6)}
    </group>
  );
}

const DO_SANG = new THREE.Color("#FF2A1F");
const DO_TAT = new THREE.Color("#4A1717");

/** Đèn báo đường ngang: hai bóng đỏ nằm ngang thay nhau nháy (nhìn thấy từ phía `o.rot`), chuông trên đỉnh cột. */
export function DenNgang({ o, variant, layT }: { o: SceneObject; variant: VariantId; layT: () => number }) {
  const a = useRef<THREE.MeshBasicMaterial>(null);
  const b = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(() => {
    const { den } = chanNgang(o, variant, layT());
    a.current?.color.copy(den === 1 ? DO_SANG : DO_TAT);
    b.current?.color.copy(den === 2 ? DO_SANG : DO_TAT);
  });
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <GopKhoi>
        {[0, 1, 2, 3, 4].map((k) => (
          <Hop key={k} p={[0, 0.32 + k * 0.62, 0]} s={[0.13, 0.62, 0.13]} mau={k % 2 ? "#F8F9FA" : "#D62828"} />
        ))}
        <Hop p={[0.06, 2.55, 0]} s={[0.12, 0.62, 1.3]} mau="#16191F" />
        {[-0.34, 0.34].map((z) => (
          <Hop key={z} p={[0.24, 2.83, z]} s={[0.34, 0.04, 0.46]} mau="#16191F" />
        ))}
        <mesh position={[0, 3.2, 0]}>
          <sphereGeometry args={[0.18, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshLambertMaterial color="#ADB5BD" />
        </mesh>
      </GopKhoi>
      {[
        [-0.34, a],
        [0.34, b],
      ].map(([z, r]) => (
        <mesh key={z as number} position={[0.14, 2.55, z as number]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.2, 0.2, 0.05, 20]} />
          <meshBasicMaterial ref={r as React.RefObject<THREE.MeshBasicMaterial>} color="#4A1717" />
        </mesh>
      ))}
    </group>
  );
}

/** Cần chắn sọc đỏ trắng: trụ ở (x, y), cần dài `l` vươn theo `rot`; nâng lên khi `mo`. */
export function CanChan({ o, variant, layT }: { o: SceneObject; variant: VariantId; layT: () => number }) {
  const g = useRef<THREE.Group>(null);
  useFrame(() => {
    if (g.current) g.current.rotation.z = chanNgang(o, variant, layT()).nang * 1.4;
  });
  const n = Math.max(2, Math.round(o.l / 0.6));
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <Hop p={[-0.05, 0.5, 0]} s={[0.42, 1, 0.42]} mau="#FFC20E" />
      <group ref={g} position={[0, 0.98, 0]}>
        <GopKhoi>
          <Hop p={[-0.55, 0, 0]} s={[0.7, 0.26, 0.24]} mau={SAM} />
          {Array.from({ length: n }, (_, i) => (
            <Hop key={i} p={[(o.l * (i + 0.5)) / n, 0, 0]} s={[o.l / n, 0.12, 0.08]} mau={i % 2 ? "#FFFFFF" : "#D62828"} />
          ))}
        </GopKhoi>
      </group>
    </group>
  );
}
