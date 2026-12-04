import { useEffect, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { Group, Mesh } from "three";

/**
 * Tách tam giác cần phanh từ lưới dark_plastic đã gộp của VEH-MOTO-001.
 * Chỉ thay hình học trên bản sao scene của BikeModel trong lab.
 */
export function BrakeLevers({ root, controls }: {
  root: RefObject<Group | null>;
  controls: RefObject<Set<string>>;
}) {
  const parts = useRef<Mesh[]>([]);
  const cleanup = useRef<(() => void) | null>(null);
  useEffect(() => () => cleanup.current?.(), []);

  useFrame((_, dt) => {
    if (!cleanup.current) {
      const steer = root.current?.getObjectByName("steer");
      const source = steer?.children.find((child): child is Mesh =>
        child instanceof Mesh && !Array.isArray(child.material) && child.material.name === "dark_plastic");
      if (!steer || !source) return;
      const original = source.geometry;
      if (!original.index) return;
      const positions = original.getAttribute("position");
      const rest: number[] = [], left: number[] = [], right: number[] = [];
      const side = (i: number) => {
        const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
        if (Math.abs(x) < 0.151 || y < 0.215 || y > 0.25 || z < -0.115 || z > -0.071) return 0;
        return Math.sign(x);
      };
      for (let i = 0; i < original.index.count; i += 3) {
        const a = original.index.getX(i), b = original.index.getX(i + 1), c = original.index.getX(i + 2);
        const s = side(a);
        const group = s !== 0 && s === side(b) && s === side(c) ? (s < 0 ? left : right) : rest;
        group.push(a, b, c);
      }
      if (!left.length || !right.length) return;
      source.geometry = original.clone().setIndex(rest);
      for (const [s, indices] of [[-1, left], [1, right]] as const) {
        const pivot = new Group();
        pivot.position.set(s * 0.16, 0.241, -0.105);
        const blade = new Mesh(original.clone().setIndex(indices), source.material);
        blade.position.copy(pivot.position).multiplyScalar(-1);
        pivot.add(blade);
        steer.add(pivot);
        parts.current.push(blade);
      }
      cleanup.current = () => {
        source.geometry.dispose();
        source.geometry = original;
        for (const blade of parts.current) {
          blade.geometry.dispose();
          blade.parent?.removeFromParent();
        }
        parts.current = [];
        cleanup.current = null;
      };
    }
    const braking = controls.current.has("Space") || controls.current.has("KeyS");
    const blend = 1 - Math.exp(-19 * dt);
    for (const [index, blade] of parts.current.entries()) {
      if (!blade.parent) continue;
      const angle = braking ? (index === 0 ? 0.17 : -0.17) : 0;
      blade.parent.rotation.y += (angle - blade.parent.rotation.y) * blend;
    }
  });
  return null;
}
