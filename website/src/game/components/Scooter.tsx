// Học sinh đi xe hai bánh trong các cảnh chơi (mặc định xe đạp điện; `ride` = xe đạp / xe gắn máy). Gốc ở giữa xe trên mặt
// đất, quay mặt về −Z. Dùng mô hình xe chi tiết + mũ bảo hiểm thật (RiderModel.tsx), nướng gộp cho nhẹ (Baked.tsx).
// Điểm mẫu tầm nhìn (drive/rider.ts) lấy cùng số liệu (drive/riderPose.ts) – vẽ thế nào thì tính thế ấy.

import { type Ref } from "react";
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
}: Props) {
  return (
    <group position={position} rotation={[0, rotationY, 0]} ref={groupRef}>
      {/* mô hình chi tiết: X về trước → quay +90° quanh trục đứng cho xe hướng về −Z */}
      <group rotation={[0, Math.PI / 2, 0]}>
        <Baked id={`${ride}|${bodyColor}|${helmetColor}`} override={ghost ? GHOST : undefined} layer={layer} renderOrder={ghost ? 20 : undefined}>
          <RiderAssembly ride={ride} color={bodyColor} helmetColor={helmetColor} />
        </Baked>
      </group>
    </group>
  );
}
