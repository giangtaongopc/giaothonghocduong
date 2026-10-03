// Lớp (layers) của three.js cho chế độ lái: camera gương chỉ vẽ những gì cần thấy trong gương
// (xe, mặt đường, vạch kẻ, đèn tín hiệu) – không vẽ cây, nhà, bóng đổ (đặc tả mục 5, hiệu năng).
//
//  - Lớp 0: mọi vật (camera chính).
//  - LAYER_MIRROR: vật hiện cả trong gương. Camera chính bật lớp 0 + LAYER_MIRROR.
//  - LAYER_MIRROR_LIGHT: đèn chiếu sáng riêng cho camera gương (không đổ bóng) – camera chính không thấy,
//    nên mặt trời đổ bóng của camera chính không bị tính lại bóng ở mỗi lần vẽ gương.
//  - LAYER_MIRROR_ONLY: vật CHỈ hiện trong gương – thân và rơ-moóc của chính xe container người chơi
//    (từ ghế lái không nhìn thấy, nhưng trong gương thì thấy thành thùng xe).
// Lưu ý: lớp của three.js xét theo TỪNG vật (không thừa kế từ group cha) – vì vậy phải duyệt cây con.

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

export const LAYER_MIRROR = 1;
export const LAYER_MIRROR_LIGHT = 2;
export const LAYER_MIRROR_ONLY = 3;

/** Bật lớp gương cho mọi vật bên trong (kể cả vật thêm sau – kiểm tra lại định kỳ, rất rẻ). */
export function MirrorVisible({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const tick = useRef(0);
  const apply = () => ref.current?.traverse((o) => o.layers.enable(LAYER_MIRROR));
  useLayoutEffect(apply);
  useFrame(() => {
    if (++tick.current % 30 === 0) apply();
  });
  return <group ref={ref}>{children}</group>;
}
