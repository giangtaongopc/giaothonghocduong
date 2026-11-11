// Vùng mù dạng mặt phẳng đỏ trong suốt trên mặt đường, gắn vào đầu kéo / rơ-moóc.
// Độ mờ được nội suy mượt trong useFrame (không render lại React mỗi khung hình).

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BLIND_ZONE_PARTS, ZONE_IDS, type ZoneId } from "../logic/blindZone";
import { pointInPolygon, type Polygon } from "../logic/geometry";

export type ZoneMaterials = Record<ZoneId, { fill: THREE.MeshBasicMaterial; edge: THREE.LineBasicMaterial }>;

export function useZoneMaterials(): ZoneMaterials {
  return useMemo(() => {
    const out = {} as ZoneMaterials;
    for (const z of ZONE_IDS) {
      out[z] = {
        fill: new THREE.MeshBasicMaterial({ color: "#E5383B", transparent: true, opacity: 0, depthWrite: false }),
        edge: new THREE.LineBasicMaterial({ color: "#FF8F90", transparent: true, opacity: 0 }),
      };
    }
    return out;
  }, []);
}

/** Đặt độ mờ đích cho từng vùng; pulse = nhấp nháy nhẹ (tắt khi giảm chuyển động). */
export function useZoneFade(mats: ZoneMaterials, target: (z: ZoneId) => number, pulse: boolean) {
  useFrame(({ clock }, dt) => {
    const k = pulse ? 0.85 + 0.15 * Math.sin(clock.elapsedTime * 4) : 1;
    for (const z of ZONE_IDS) {
      const goal = target(z) * k;
      const f = mats[z].fill;
      f.opacity = THREE.MathUtils.damp(f.opacity, goal * 0.5, 6, dt);
      f.visible = f.opacity > 0.01;
      const e = mats[z].edge;
      e.opacity = THREE.MathUtils.damp(e.opacity, goal, 6, dt);
      e.visible = e.opacity > 0.01;
    }
  });
}

/**
 * body: phần của xe container (đầu kéo / rơ-moóc) – dùng đa giác của blindZone.ts.
 * polygons: đa giác bất kỳ theo khung của nhóm cha (xe thân liền ở trang chuyên đề – bigVehicles.ts).
 */
export function ZoneMeshes({
  body,
  polygons,
  holes,
  mats,
}: {
  body?: "tractor" | "trailer";
  polygons?: readonly { zone: ZoneId; polygon: Polygon }[];
  /** lỗ thủng (chỗ thấy được lọt trong vùng mù) – khoét khỏi đa giác ngoài chứa nó */
  holes?: readonly { zone: ZoneId; polygon: Polygon }[];
  mats: ZoneMaterials;
}) {
  const parts = useMemo(
    () =>
      (polygons ?? BLIND_ZONE_PARTS.filter((p) => p.body === body && !p.hole)).map((p) => {
        const shape = new THREE.Shape(p.polygon.map((pt) => new THREE.Vector2(pt.u, pt.v)));
        for (const h of holes ?? (polygons ? [] : BLIND_ZONE_PARTS.filter((q) => q.body === body && q.hole)))
          if (h.zone === p.zone && pointInPolygon(h.polygon[0], p.polygon))
            shape.holes.push(new THREE.Path(h.polygon.map((pt) => new THREE.Vector2(pt.u, pt.v))));
        const fill = new THREE.ShapeGeometry(shape);
        fill.rotateX(-Math.PI / 2); // (u, v) → (u, 0, -v)
        const pts = p.polygon.map((pt) => new THREE.Vector3(pt.u, 0, -pt.v));
        const edge = new THREE.BufferGeometry().setFromPoints(pts);
        return { zone: p.zone, fill, edge };
      }),
    [body, polygons, holes],
  );
  return (
    <group position={[0, 0.05, 0]}>
      {parts.map((p, i) => (
        <group key={i}>
          <mesh geometry={p.fill} material={mats[p.zone].fill} renderOrder={2} />
          <lineLoop geometry={p.edge} material={mats[p.zone].edge} renderOrder={3} />
        </group>
      ))}
    </group>
  );
}
