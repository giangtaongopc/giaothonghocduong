// "Focus mode" cho mô hình bóc tách 3D: chọn một bộ phận → các bộ phận khác mờ dần thành bóng kính (ghosting), bộ phận được chọn
// sáng nhấp nháy nhẹ để nổi bật. Không dùng hậu kỳ (post-processing) để điện thoại yếu vẫn mượt: chỉ đổi độ trong suốt + phát sáng
// của vật liệu có sẵn. Giá trị gốc của vật liệu cất trong material.userData để trả lại đúng như cũ khi bỏ chọn.
import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Độ đục còn lại của bộ phận không được chọn. */
const DIM = 0.14;
const GLOW = new THREE.Color("#B07800");

type Mat = THREE.Material & { emissive?: THREE.Color; emissiveIntensity?: number; uniforms?: Record<string, { value: unknown }> };

function base(m: Mat) {
  const u = m.userData;
  if (u.focusBase === undefined)
    u.focusBase = {
      opacity: m.uniforms?.opacity ? (m.uniforms.opacity.value as number) : m.opacity,
      transparent: m.transparent,
      depthWrite: m.depthWrite,
      emissive: m.emissive?.clone(),
      emissiveIntensity: m.emissiveIntensity,
    };
  return u.focusBase as { opacity: number; transparent: boolean; depthWrite: boolean; emissive?: THREE.Color; emissiveIntensity?: number };
}

function apply(m: Mat, fade: number, glow: number) {
  const b = base(m);
  const faded = fade < 0.995;
  if (m.uniforms?.opacity) m.uniforms.opacity.value = b.opacity * fade;
  else m.opacity = b.opacity * fade;
  const transparent = faded || b.transparent;
  if (m.transparent !== transparent) {
    m.transparent = transparent;
    m.needsUpdate = true;
  }
  m.depthWrite = faded ? false : b.depthWrite;
  if (m.emissive && b.emissive) {
    if (glow > 0) {
      m.emissive.copy(b.emissive).lerp(GLOW, glow);
      m.emissiveIntensity = 1;
    } else {
      m.emissive.copy(b.emissive);
      if (b.emissiveIntensity !== undefined) m.emissiveIntensity = b.emissiveIntensity;
    }
  }
}

/**
 * Gắn vào nhóm của một bộ phận. state: "focus" = đang được chọn (sáng nhấp nháy), "dim" = có bộ phận khác đang được chọn (mờ đi),
 * "normal" = chưa chọn gì.
 */
export function useFocusFade(ref: RefObject<THREE.Object3D | null>, state: "focus" | "dim" | "normal") {
  const fade = useRef(1);
  const was = useRef(state);
  useFrame(({ clock }, dt) => {
    const g = ref.current;
    if (!g) return;
    const goal = state === "dim" ? DIM : 1;
    // đứng yên ở trạng thái bình thường → không phải duyệt cây mỗi khung hình
    if (state === "normal" && was.current === "normal" && fade.current === 1) return;
    fade.current = THREE.MathUtils.damp(fade.current, goal, 9, dt);
    if (Math.abs(fade.current - goal) < 0.004) fade.current = goal;
    const glow = state === "focus" ? 0.55 + 0.35 * Math.sin(clock.elapsedTime * 4) : 0;
    g.traverse((o) => {
      const mat = (o as THREE.Mesh).material as Mat | Mat[] | undefined;
      if (!mat) return;
      for (const m of Array.isArray(mat) ? mat : [mat]) apply(m, fade.current, glow);
    });
    was.current = state;
  });
}

export const focusState = (id: string, picked: string | null) => (picked === null ? "normal" : picked === id ? "focus" : "dim");
