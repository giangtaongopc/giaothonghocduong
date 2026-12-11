// Học sinh đi xe hai bánh trong các cảnh chơi (mặc định xe đạp điện; `ride` = xe đạp / xe gắn máy). Gốc ở giữa xe trên mặt
// đất, quay mặt về −Z. Dùng mô hình xe chi tiết + mũ bảo hiểm thật (RiderModel.tsx), nướng gộp cho nhẹ (Baked.tsx).
// Điểm mẫu tầm nhìn (drive/rider.ts) lấy cùng số liệu (drive/riderPose.ts) – vẽ thế nào thì tính thế ấy.

import { useRef, type Ref } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Ride } from "../drive/riderPose";
import { Baked } from "./Baked";
import { RiderAssembly } from "./RiderModel";

type V3 = [number, number, number];

interface Props {
  position?: V3;
  rotationY?: number;
  bodyColor?: string;
  helmetColor?: string;
  /** Loại xe: xe đạp điện (mặc định), xe đạp, xe gắn máy. */
  ride?: Ride;
  /**
   * Vẽ "nhìn xuyên": một màu đỏ trong suốt, không bị vật khác che (cho thấy xe đang nằm ở đâu sau táp-lô, thân xe).
   * Kèm `layer` để chỉ camera chính thấy (camera gương không thấy).
   */
  ghost?: boolean;
  /** Lớp three.js cho mọi khối của xe (mặc định 0). */
  layer?: number;
  groupRef?: Ref<THREE.Group>;
  /** Xi nhan đang nháy (người gọi cập nhật mỗi khung hình, đã tính nhịp tắt/sáng): bóng trước + sau đúng bên sáng lên. */
  blink?: { current: Blink };
}

export interface Blink {
  left: boolean;
  right: boolean;
}

/**
 * Vị trí bóng xi nhan trên mô hình chi tiết (đo từ FrontLights / RearLights của vehicles3d/), đổi sang khung cảnh chơi:
 * [ngang (+ = bên phải người lái), cao, dọc (− = phía trước)]. Xe đạp không có xi nhan.
 */
const BLINK_AT: Record<Ride, { front: V3; rear: V3 } | null> = {
  "xe-dap-dien": { front: [0.175, 0.738, -0.47], rear: [0.118, 0.555, 0.875] },
  "xe-may": { front: [0.19, 0.93, -0.335], rear: [0.07, 0.712, 0.85] },
  "xe-dap": null,
};
const LENS = new THREE.MeshBasicMaterial({ color: "#FFB020", toneMapped: false });
// quầng sáng quanh bóng: nhìn từ xa / trên cao vẫn thấy xe đang xi nhan
const HALO = new THREE.MeshBasicMaterial({ color: "#FF9F1C", transparent: true, opacity: 0.45, depthWrite: false, toneMapped: false });
const LENS_GEO = new THREE.SphereGeometry(0.035, 10, 8);
const HALO_GEO = new THREE.SphereGeometry(0.13, 12, 10);

function Blinkers({ ride, blink }: { ride: Ride; blink: { current: Blink } }) {
  const at = BLINK_AT[ride];
  const l = useRef<THREE.Group>(null);
  const r = useRef<THREE.Group>(null);
  useFrame(() => {
    if (l.current) l.current.visible = blink.current.left;
    if (r.current) r.current.visible = blink.current.right;
  });
  if (!at) return null;
  return (
    <>
      {(
        [
          [-1, l],
          [1, r],
        ] as const
      ).map(([sd, ref]) => (
        <group key={sd} ref={ref} visible={false}>
          {[at.front, at.rear].map((p, i) => (
            <group key={i} position={[sd * p[0], p[1], p[2]]}>
              <mesh geometry={LENS_GEO} material={LENS} />
              <mesh geometry={HALO_GEO} material={HALO} renderOrder={5} />
            </group>
          ))}
        </group>
      ))}
    </>
  );
}

const GHOST = new THREE.MeshBasicMaterial({ color: "#E5383B", transparent: true, opacity: 0.5, depthTest: false, depthWrite: false });

export function Scooter({
  position = [0, 0, 0],
  rotationY = 0,
  bodyColor = "#21A0C9",
  helmetColor = "#FFC20E",
  ride = "xe-dap-dien",
  ghost = false,
  layer,
  groupRef,
  blink,
}: Props) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} ref={groupRef}>
      {/* mô hình chi tiết: X về trước → quay +90° quanh trục đứng cho xe hướng về −Z */}
      <group rotation={[0, Math.PI / 2, 0]}>
        <Baked id={`${ride}|${bodyColor}|${helmetColor}`} override={ghost ? GHOST : undefined} layer={layer} renderOrder={ghost ? 20 : undefined}>
          <RiderAssembly ride={ride} color={bodyColor} helmetColor={helmetColor} />
        </Baked>
      </group>
      {blink && !ghost && <Blinkers ride={ride} blink={blink} />}
    </group>
  );
}
