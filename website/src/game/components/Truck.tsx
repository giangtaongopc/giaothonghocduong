// Xe lớn của màn chơi low-poly dựng bằng hình khối (không cần tải model, rất nhẹ): xe đang chọn (logic/heavy.ts) –
// mặc định XE TẢI thân liền (cabin + thùng kín), hoặc xe container (đầu kéo + rơ-moóc).
// Đầu xe và thùng / rơ-moóc là hai nhóm riêng → thùng xe xoay theo động học khi rẽ (xe tải: luôn cùng hướng).
// Có thể thay bằng model .glb (Kenney/Blender) sau này mà không đổi logic.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/webgl";
import { TRAILER_RECT, TRUCK, tractorFrame, trailerFrame, type TruckState } from "../logic/truck";
import { ACTIVE } from "../logic/heavy";
import { RigidVehicleBody } from "./BigVehicles";
import { useSkin } from "../skins/store";
import { SideDecals } from "./SkinDecal";
import type { SkinValue } from "../skins/specs";
import { headingToRotY, makeLabelTexture, makeRibTexture } from "./three-utils";

export type Signal = "left" | "right" | "reverse" | "none";

interface Props {
  /** Trạng thái được đọc mỗi khung hình (không gây render lại React). */
  stateRef: { current: TruckState };
  signal?: Signal;
  tractorChildren?: ReactNode;
  trailerChildren?: ReactNode;
  shadows?: boolean;
  /**
   * Đang ngồi trong cabin nhìn ra (nút "Nhìn từ ghế tài xế"): đầu kéo chỉ còn ở lớp `insideLayer` – camera chính
   * không thấy vỏ cabin, camera gương vẫn thấy thân xe như gương thật.
   */
  insideLayer?: number;
}

type V3 = [number, number, number];

function Box({ p, s, m, cast = false }: { p: V3; s: V3; m: THREE.Material | THREE.Material[]; cast?: boolean }) {
  return (
    <mesh position={p} material={m} castShadow={cast}>
      <boxGeometry args={s} />
    </mesh>
  );
}

function Wheel({ p, width, m, hub }: { p: V3; width: number; m: THREE.Material; hub: THREE.Material }) {
  return (
    <group position={p}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={m} castShadow>
        <cylinderGeometry args={[0.5, 0.5, width, 14]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} material={hub}>
        <cylinderGeometry args={[0.24, 0.24, width + 0.02, 10]} />
      </mesh>
    </group>
  );
}

/** Vật liệu theo GIAO DIỆN XE (skins): màu cabin, thùng, biểu ngữ – quản trị đổi được; còn lại cố định. */
function useTruckMaterials(skin: SkinValue) {
  const mats = useMemo(() => {
    const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...extra });
    const { cab, cabTop, box, boxRib } = skin.colors;
    const banner = skin.texts.banner;
    const ribSide = makeRibTexture(box, boxRib, 40);
    const ribBack = makeRibTexture(box, boxRib, 8);
    const plain = std(box);
    const sticker = makeLabelTexture(banner.text, { bg: banner.bg, fg: banner.fg });
    return {
      cab: std(cab),
      cabDark: std(cabTop),
      glass: std("#22304A", { roughness: 0.15, metalness: 0.4 }),
      dark: std("#2B3140"),
      chrome: std("#C9CED8", { metalness: 0.6, roughness: 0.35 }),
      tyre: std("#1B1D22", { roughness: 0.95 }),
      head: std("#FFFDF2", { emissive: "#FFF6D5", emissiveIntensity: 0.6 }),
      tail: std("#7A1214", { emissive: "#E5383B", emissiveIntensity: 0.25 }),
      signalL: std("#B86A00", { emissive: "#FF9F1C", emissiveIntensity: 0.05 }),
      signalR: std("#B86A00", { emissive: "#FF9F1C", emissiveIntensity: 0.05 }),
      reverse: std("#DADADA", { emissive: "#FFFFFF", emissiveIntensity: 0 }),
      // [px, nx, py, ny, pz, nz] – hai bên có gân, mặt sau có gân cửa
      container: [
        std("#ffffff", { map: ribSide }),
        std("#ffffff", { map: ribSide }),
        plain,
        std("#1F2A44"),
        std("#ffffff", { map: ribBack }),
        plain,
      ] as THREE.Material[],
      sticker: new THREE.MeshStandardMaterial({ map: sticker, roughness: 0.6 }),
    };
  }, [skin]);
  // đổi giao diện → bỏ vật liệu / ảnh cũ
  useEffect(
    () => () => {
      for (const v of Object.values(mats)) {
        for (const mat of Array.isArray(v) ? v : [v]) {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      }
    },
    [mats],
  );
  return mats;
}

export function Truck({ stateRef, signal = "none", tractorChildren, trailerChildren, insideLayer }: Props) {
  // xe lớn đang chọn: container (đầu kéo + rơ-moóc) hoặc xe tải 8,6 m – mỗi loại một giao diện riêng
  const m = useTruckMaterials(useSkin(TRUCK.articulated ? "container" : "xe-tai-man-choi"));
  // Giảm chuyển động: đèn xi nhan sáng liên tục thay vì nhấp nháy
  const [steady] = useState(prefersReducedMotion);
  const tractor = useRef<THREE.Group>(null);
  const trailer = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const s = stateRef.current;
    const tf = tractorFrame(s);
    const rf = trailerFrame(s);
    if (tractor.current) {
      tractor.current.position.set(tf.x, 0, -tf.y);
      tractor.current.rotation.y = headingToRotY(tf.theta);
    }
    if (trailer.current) {
      trailer.current.position.set(rf.x, 0, -rf.y);
      trailer.current.rotation.y = headingToRotY(rf.theta);
    }
    const on = steady || Math.floor(clock.elapsedTime / 0.4) % 2 === 0;
    const blinkL = signal === "left" || signal === "reverse";
    const blinkR = signal === "right" || signal === "reverse";
    (m.signalL as THREE.MeshStandardMaterial).emissiveIntensity = blinkL && on ? 2.2 : 0.05;
    (m.signalR as THREE.MeshStandardMaterial).emissiveIntensity = blinkR && on ? 2.2 : 0.05;
    m.reverse.emissiveIntensity = signal === "reverse" ? 1.8 : 0;
  });

  // Lớp của three.js xét theo từng vật (không thừa kế từ nhóm cha) → duyệt cả cây con
  useLayoutEffect(() => {
    tractor.current?.traverse((o) => o.layers.set(insideLayer ?? 0));
  }, [insideLayer]);

  // 4 xe thân liền còn lại (GĐ5): thân xe là mô hình của trang chuyên đề (BigVehicles.tsx – cùng kích thước bảng thông số)
  if (ACTIVE.id !== "xe-tai" && ACTIVE.id !== "container")
    return (
      <>
        <group ref={tractor}>
          <RigidVehicleBody id={ACTIVE.id} signal={signal} />
          {tractorChildren}
        </group>
        <group ref={trailer}>{trailerChildren}</group>
      </>
    );
  if (!TRUCK.articulated) return <RigidTruck tractor={tractor} trailer={trailer} m={m} tractorChildren={tractorChildren} trailerChildren={trailerChildren} />;

  return (
    <>
      {/* ĐẦU KÉO – gốc tại cản trước, thân kéo dài về +z (phía sau) */}
      <group ref={tractor}>
        <Box p={[0, 2.35, 1.25]} s={[2.5, 2.5, 2.3]} m={m.cab} cast />
        <Box p={[0, 3.78, 1.5]} s={[2.3, 0.36, 1.6]} m={m.cabDark} cast />
        <Box p={[0, 2.75, 0.08]} s={[2.2, 1.0, 0.06]} m={m.glass} />
        <Box p={[-1.26, 2.75, 0.85]} s={[0.04, 0.9, 1.1]} m={m.glass} />
        <Box p={[1.26, 2.75, 0.85]} s={[0.04, 0.9, 1.1]} m={m.glass} />
        <Box p={[0, 1.25, 1.25]} s={[2.52, 0.14, 2.32]} m={m.dark} />
        <Box p={[0, 1.65, 0.07]} s={[1.6, 0.75, 0.06]} m={m.dark} />
        <Box p={[0, 0.8, 0.2]} s={[2.5, 0.4, 0.4]} m={m.dark} cast />
        <Box p={[-0.95, 0.85, -0.01]} s={[0.42, 0.18, 0.04]} m={m.head} />
        <Box p={[0.95, 0.85, -0.01]} s={[0.42, 0.18, 0.04]} m={m.head} />
        <Box p={[-1.12, 1.3, 0.05]} s={[0.22, 0.14, 0.1]} m={m.signalL} />
        <Box p={[1.12, 1.3, 0.05]} s={[0.22, 0.14, 0.1]} m={m.signalR} />
        <Box p={[-1.27, 1.6, 0.6]} s={[0.04, 0.12, 0.3]} m={m.signalL} />
        <Box p={[1.27, 1.6, 0.6]} s={[0.04, 0.12, 0.3]} m={m.signalR} />
        {/* Gương chiếu hậu */}
        <Box p={[-1.42, 2.6, 0.4]} s={[0.32, 0.06, 0.06]} m={m.dark} />
        <Box p={[1.42, 2.6, 0.4]} s={[0.32, 0.06, 0.06]} m={m.dark} />
        <Box p={[-1.6, 2.6, 0.45]} s={[0.08, 0.62, 0.3]} m={m.dark} cast />
        <Box p={[1.6, 2.6, 0.45]} s={[0.08, 0.62, 0.3]} m={m.dark} cast />
        {/* Gầm, bình dầu, mâm kéo */}
        <Box p={[0, 1.0, 4.2]} s={[1.0, 0.3, 3.6]} m={m.dark} />
        <Box p={[-1.0, 0.85, 3.0]} s={[0.5, 0.55, 1.1]} m={m.chrome} />
        <Box p={[0, 1.22, 5.0]} s={[1.5, 0.12, 1.2]} m={m.dark} />
        <Box p={[0, 1.12, 5.0]} s={[2.45, 0.08, 1.3]} m={m.dark} />
        <Wheel p={[-1.05, 0.5, 1.4]} width={0.32} m={m.tyre} hub={m.chrome} />
        <Wheel p={[1.05, 0.5, 1.4]} width={0.32} m={m.tyre} hub={m.chrome} />
        <Wheel p={[-0.98, 0.5, 5.0]} width={0.55} m={m.tyre} hub={m.chrome} />
        <Wheel p={[0.98, 0.5, 5.0]} width={0.55} m={m.tyre} hub={m.chrome} />
        {tractorChildren}
      </group>

      {/* RƠ-MOÓC – gốc tại chốt kéo, đầu thùng z = -1.2, đuôi thùng z = 11 */}
      <group ref={trailer}>
        <mesh position={[0, 2.65, 4.9]} material={m.container} castShadow>
          <boxGeometry args={[2.45, 2.6, 12.2]} />
        </mesh>
        <Box p={[0, 1.2, 4.9]} s={[1.1, 0.3, 12.0]} m={m.dark} />
        <Box p={[-0.85, 0.7, 1.0]} s={[0.12, 0.9, 0.12]} m={m.dark} />
        <Box p={[0.85, 0.7, 1.0]} s={[0.12, 0.9, 0.12]} m={m.dark} />
        {[8.6, 9.4, 10.2].map((z) => (
          <group key={z}>
            <Wheel p={[-0.98, 0.5, z]} width={0.55} m={m.tyre} hub={m.chrome} />
            <Wheel p={[0.98, 0.5, z]} width={0.55} m={m.tyre} hub={m.chrome} />
          </group>
        ))}
        <Box p={[0, 0.65, 10.92]} s={[2.3, 0.18, 0.12]} m={m.dark} />
        <Box p={[-0.95, 1.15, 11.02]} s={[0.3, 0.16, 0.04]} m={m.tail} />
        <Box p={[0.95, 1.15, 11.02]} s={[0.3, 0.16, 0.04]} m={m.tail} />
        <Box p={[-1.17, 1.15, 11.02]} s={[0.12, 0.16, 0.04]} m={m.signalL} />
        <Box p={[1.17, 1.15, 11.02]} s={[0.12, 0.16, 0.04]} m={m.signalR} />
        <Box p={[-0.6, 1.15, 11.02]} s={[0.16, 0.16, 0.04]} m={m.reverse} />
        <Box p={[0.6, 1.15, 11.02]} s={[0.16, 0.16, 0.04]} m={m.reverse} />
        {/* Ảnh dán hai bên thùng (giao diện xe – ảnh đã duyệt), phía sau nhãn bên hông */}
        <SideDecals skin="container" x={1.232} y={2.4} z={6.3} w={6} h={1.8} />
        {/* Nhãn "CHÚ Ý ĐIỂM MÙ" */}
        <mesh position={[0, 2.2, 11.015]} material={m.sticker}>
          <planeGeometry args={[1.8, 0.45]} />
        </mesh>
        <mesh position={[1.232, 3.1, 0.6]} rotation={[0, Math.PI / 2, 0]} material={m.sticker}>
          <planeGeometry args={[2.4, 0.6]} />
        </mesh>
        <mesh position={[-1.232, 3.1, 0.6]} rotation={[0, -Math.PI / 2, 0]} material={m.sticker}>
          <planeGeometry args={[2.4, 0.6]} />
        </mesh>
        {trailerChildren}
      </group>
    </>
  );
}

type TruckMats = ReturnType<typeof useTruckMaterials>;

/**
 * XE TẢI thùng hạng trung (kích thước từ heavy.ts): cabin đầu bằng (nhóm "đầu xe", gốc cản trước) + thùng kín gắn liền
 * khung (nhóm "thùng", gốc trục sau). Cao cabin 3,15 m, thùng 3,45 m, bánh đôi phía sau.
 */
function RigidTruck({
  tractor,
  trailer,
  m,
  tractorChildren,
  trailerChildren,
}: {
  tractor: React.RefObject<THREE.Group | null>;
  trailer: React.RefObject<THREE.Group | null>;
  m: TruckMats;
  tractorChildren?: ReactNode;
  trailerChildren?: ReactNode;
}) {
  const hw = TRUCK.halfWidth;
  const front = -TRUCK.tractor.frontAxle; // trục trước (z, sau cản trước)
  const boxFront = TRAILER_RECT.vMax; // đầu thùng (trước trục sau, m)
  const boxRear = -TRAILER_RECT.vMin; // đuôi thùng (sau trục sau, m)
  const boxLen = boxFront + boxRear;
  const boxZ = (boxRear - boxFront) / 2;
  return (
    <>
      {/* CABIN – gốc tại cản trước, thân kéo dài về +z (phía sau) */}
      <group ref={tractor}>
        <Box p={[0, 2.12, 1.08]} s={[hw * 2 - 0.05, 2.06, 2.1]} m={m.cab} cast />
        <Box p={[0, 3.2, 1.25]} s={[hw * 2 - 0.25, 0.12, 1.5]} m={m.cabDark} cast />
        <Box p={[0, 2.5, 0.025]} s={[hw * 2 - 0.3, 0.9, 0.06]} m={m.glass} />
        <Box p={[-hw + 0.01, 2.45, 0.8]} s={[0.04, 0.85, 1.0]} m={m.glass} />
        <Box p={[hw - 0.01, 2.45, 0.8]} s={[0.04, 0.85, 1.0]} m={m.glass} />
        <Box p={[0, 1.55, 0.02]} s={[1.5, 0.6, 0.06]} m={m.dark} />
        <Box p={[0, 0.75, 0.18]} s={[hw * 2, 0.38, 0.36]} m={m.dark} cast />
        <Box p={[-0.9, 0.82, -0.01]} s={[0.38, 0.17, 0.04]} m={m.head} />
        <Box p={[0.9, 0.82, -0.01]} s={[0.38, 0.17, 0.04]} m={m.head} />
        <Box p={[-1.08, 1.22, 0.04]} s={[0.2, 0.13, 0.1]} m={m.signalL} />
        <Box p={[1.08, 1.22, 0.04]} s={[0.2, 0.13, 0.1]} m={m.signalR} />
        <Box p={[-hw - 0.01, 1.5, 0.55]} s={[0.04, 0.12, 0.28]} m={m.signalL} />
        <Box p={[hw + 0.01, 1.5, 0.55]} s={[0.04, 0.12, 0.28]} m={m.signalR} />
        {/* Gương chiếu hậu */}
        <Box p={[-hw - 0.17, 2.3, 0.35]} s={[0.3, 0.05, 0.05]} m={m.dark} />
        <Box p={[hw + 0.17, 2.3, 0.35]} s={[0.3, 0.05, 0.05]} m={m.dark} />
        <Box p={[-hw - 0.36, 2.3, 0.4]} s={[0.07, 0.55, 0.26]} m={m.dark} cast />
        <Box p={[hw + 0.36, 2.3, 0.4]} s={[0.07, 0.55, 0.26]} m={m.dark} cast />
        {/* Gầm cabin + bánh trước */}
        <Box p={[0, 0.95, 1.4]} s={[hw * 2 - 0.1, 0.12, 2.0]} m={m.dark} />
        <Wheel p={[-(hw - 0.2), 0.48, front]} width={0.3} m={m.tyre} hub={m.chrome} />
        <Wheel p={[hw - 0.2, 0.48, front]} width={0.3} m={m.tyre} hub={m.chrome} />
        {tractorChildren}
      </group>

      {/* THÙNG HÀNG – gốc tại trục sau, đầu thùng z = −boxFront, đuôi thùng z = boxRear */}
      <group ref={trailer}>
        <mesh position={[0, 2.3, boxZ]} material={m.container} castShadow>
          <boxGeometry args={[hw * 2 - 0.04, 2.3, boxLen]} />
        </mesh>
        {/* khung gầm suốt từ cabin tới đuôi, bình dầu */}
        <Box p={[0, 0.9, -boxFront / 2]} s={[0.9, 0.24, boxLen + 1.6]} m={m.dark} />
        <Box p={[-0.85, 0.75, -boxFront + 1.3]} s={[0.45, 0.45, 0.9]} m={m.chrome} />
        {/* thanh chắn hông */}
        {[-1, 1].map((s) => (
          <Box key={s} p={[s * (hw - 0.04), 0.72, -boxFront / 2 + 0.2]} s={[0.04, 0.14, boxFront - 1.2]} m={m.dark} />
        ))}
        <Wheel p={[-(hw - 0.25), 0.48, 0]} width={0.55} m={m.tyre} hub={m.chrome} />
        <Wheel p={[hw - 0.25, 0.48, 0]} width={0.55} m={m.tyre} hub={m.chrome} />
        <Box p={[0, 0.62, boxRear - 0.05]} s={[hw * 2 - 0.2, 0.16, 0.12]} m={m.dark} />
        <Box p={[-0.9, 1.0, boxRear + 0.01]} s={[0.28, 0.15, 0.04]} m={m.tail} />
        <Box p={[0.9, 1.0, boxRear + 0.01]} s={[0.28, 0.15, 0.04]} m={m.tail} />
        <Box p={[-1.1, 1.0, boxRear + 0.01]} s={[0.12, 0.15, 0.04]} m={m.signalL} />
        <Box p={[1.1, 1.0, boxRear + 0.01]} s={[0.12, 0.15, 0.04]} m={m.signalR} />
        <Box p={[-0.55, 1.0, boxRear + 0.01]} s={[0.15, 0.15, 0.04]} m={m.reverse} />
        <Box p={[0.55, 1.0, boxRear + 0.01]} s={[0.15, 0.15, 0.04]} m={m.reverse} />
        {/* Nhãn "CHÚ Ý ĐIỂM MÙ" */}
        <mesh position={[0, 2.0, boxRear + 0.015]} material={m.sticker}>
          <planeGeometry args={[1.7, 0.42]} />
        </mesh>
        <SideDecals skin="xe-tai-man-choi" x={hw - 0.002} y={2.1} z={(boxRear - boxFront + 2.9) / 2} w={Math.min(3.6, boxRear + boxFront - 3.1)} h={1.4} />
        <mesh position={[hw - 0.005, 2.8, -boxFront + 1.6]} rotation={[0, Math.PI / 2, 0]} material={m.sticker}>
          <planeGeometry args={[2.2, 0.55]} />
        </mesh>
        <mesh position={[-hw + 0.005, 2.8, -boxFront + 1.6]} rotation={[0, -Math.PI / 2, 0]} material={m.sticker}>
          <planeGeometry args={[2.2, 0.55]} />
        </mesh>
        {trailerChildren}
      </group>
    </>
  );
}
