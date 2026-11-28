// Cổng trường + tường rào quanh khuôn viên trường (theo đường viền OSM): tường thấp màu vàng, hàng rào sắt xanh, trụ trắng,
// cổng hai trụ có bảng tên trường, vòng sáng vàng đánh dấu đích đến. Kích thước là GIẢ ĐỊNH để dựng cảnh.

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Vec2 } from "@/game/logic/geometry";
import { gateSignTexture } from "../kit/textures";

/** Nửa bề rộng lối vào cổng (m). */
const GATE_HALF = 4;

interface Props {
  polygon: Vec2[];
  gate: Vec2;
  name: string;
  shadows: boolean;
}

export function SchoolGate({ polygon, gate, name, shadows }: Props) {
  const built = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const mats = {
      wall: new THREE.MeshStandardMaterial({ color: "#F2C14E", roughness: 0.9 }),
      pillar: new THREE.MeshStandardMaterial({ color: "#F5F2EA", roughness: 0.8 }),
      rail: new THREE.MeshStandardMaterial({ color: "#2F5F4A", roughness: 0.5, metalness: 0.3 }),
    };
    const lists = { wall: [] as THREE.Matrix4[], pillar: [] as THREE.Matrix4[], rail: [] as THREE.Matrix4[] };
    const put = (list: THREE.Matrix4[], cx: number, cy: number, h: number, ang: number, sx: number, sy: number, sz: number) => {
      const m = new THREE.Matrix4().makeRotationY(ang);
      m.scale(new THREE.Vector3(sx, sy, sz));
      m.setPosition(cx, h, -cy);
      list.push(m);
    };
    // hướng tường ở chỗ cổng (cạnh gần cổng nhất)
    let gateAng = 0;
    let bestD = Infinity;
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % polygon.length];
      const L = Math.hypot(b.x - a.x, b.y - a.y);
      if (L < 0.5) continue;
      for (let s = 0; s <= L; s += 0.5) {
        const p = { x: a.x + ((b.x - a.x) * s) / L, y: a.y + ((b.y - a.y) * s) / L };
        const d = Math.hypot(p.x - gate.x, p.y - gate.y);
        if (d < bestD) {
          bestD = d;
          gateAng = Math.atan2(b.y - a.y, b.x - a.x);
        }
      }
      // tường theo từng đoạn 3 m, bỏ khoảng trống ở lối vào cổng
      const n = Math.max(1, Math.round(L / 3));
      for (let k = 0; k < n; k++) {
        const t0 = k / n;
        const t1 = (k + 1) / n;
        const p0 = { x: a.x + (b.x - a.x) * t0, y: a.y + (b.y - a.y) * t0 };
        const p1 = { x: a.x + (b.x - a.x) * t1, y: a.y + (b.y - a.y) * t1 };
        const mid = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
        if (Math.hypot(mid.x - gate.x, mid.y - gate.y) < GATE_HALF + 0.8) continue;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        const len = L / n;
        put(lists.wall, mid.x, mid.y, 0.45, ang, len, 0.9, 0.3);
        put(lists.rail, mid.x, mid.y, 2.05, ang, len, 0.08, 0.08);
        for (let j = 1; j < 10; j++) {
          const tt = (j / 10 - 0.5) * len;
          put(lists.rail, mid.x + Math.cos(ang) * tt, mid.y + Math.sin(ang) * tt, 1.45, ang, 0.04, 1.1, 0.04);
        }
        put(lists.pillar, p0.x, p0.y, 1.15, ang, 0.38, 2.3, 0.38);
      }
    }
    const meshes: THREE.Object3D[] = [];
    for (const key of ["wall", "pillar", "rail"] as const) {
      const list = lists[key];
      if (!list.length) continue;
      const im = new THREE.InstancedMesh(box, mats[key], list.length);
      list.forEach((m, i) => im.setMatrixAt(i, m));
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = shadows;
      im.receiveShadow = true;
      im.frustumCulled = false;
      meshes.push(im);
    }
    // cổng: hai trụ lớn + dầm ngang mang bảng tên trường
    const sign = gateSignTexture(name.toUpperCase());
    const signMat = new THREE.MeshStandardMaterial({ map: sign, roughness: 0.6 });
    const gateGroup = new THREE.Group();
    gateGroup.position.set(gate.x, 0, -gate.y);
    gateGroup.rotation.y = gateAng;
    for (const s of [-1, 1]) {
      const p = new THREE.Mesh(box, mats.pillar);
      p.position.set(s * (GATE_HALF + 0.5), 2.4, 0);
      p.scale.set(1.0, 4.8, 1.0);
      p.castShadow = shadows;
      gateGroup.add(p);
    }
    const beam = new THREE.Mesh(box, mats.wall);
    beam.position.set(0, 5.1, 0);
    beam.scale.set(2 * GATE_HALF + 2.2, 1.1, 0.7);
    beam.castShadow = shadows;
    gateGroup.add(beam);
    const plane = new THREE.PlaneGeometry(1, 1);
    for (const side of [-1, 1]) {
      const sm = new THREE.Mesh(plane, signMat);
      sm.position.set(0, 5.1, side * 0.36);
      sm.rotation.y = side < 0 ? Math.PI : 0;
      sm.scale.set(2 * GATE_HALF + 1.6, 0.95, 1);
      gateGroup.add(sm);
    }
    meshes.push(gateGroup);
    return { meshes, dispose: () => [box, plane, sign, signMat, ...Object.values(mats)].forEach((d) => d.dispose()) };
  }, [polygon, gate, name, shadows]);
  useEffect(() => () => built.dispose(), [built]);
  return (
    <>
      {built.meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
}
