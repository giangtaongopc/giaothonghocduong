// Trạm xe buýt theo OSM: trạm có shelter=yes → mái che + vách kính (+ ghế nếu bench=yes); trạm không ghi mái che → chỉ trụ biển.
// Biển trạm là hình MINH HỌA (chưa theo mẫu QCVN 41:2024). Khung trạm vẽ hàng loạt (InstancedMesh), biển tên chỉ hiện khi ở gần.

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { BusStop } from "../busstops";
import { busStopSignTexture } from "../kit/textures";

/** Mặt vỉa hè (m). */
const KERB = 0.16;
/** Biển tên trạm xa hơn mức này thì ẩn (m). */
const SIGN_VIEW = 90;

const m4 = new THREE.Matrix4();
const loc = new THREE.Matrix4();

/** Khung tại trạm: +Z nhìn ra lòng đường, +X dọc mép đường. */
function frame(b: BusStop, out: THREE.Matrix4): THREE.Matrix4 {
  out.makeRotationY(b.face + Math.PI / 2);
  out.setPosition(b.px, KERB, -b.py);
  return out;
}

function at(base: THREE.Matrix4, lx: number, ly: number, lz: number, sx: number, sy: number, sz: number): THREE.Matrix4 {
  loc.makeScale(sx, sy, sz);
  loc.setPosition(lx, ly, lz);
  return m4.multiplyMatrices(base, loc);
}

export function BusStopsView({ stops, player, shadows }: { stops: BusStop[]; player: { x: number; y: number }; shadows: boolean }) {
  const built = useMemo(() => {
    const dispose: { dispose(): void }[] = [];
    const box = new THREE.BoxGeometry(1, 1, 1);
    const post = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
    const plane = new THREE.PlaneGeometry(1, 1);
    dispose.push(box, post, plane);
    const mat = (o: THREE.MeshStandardMaterialParameters) => {
      const m = new THREE.MeshStandardMaterial({ roughness: 0.55, ...o });
      dispose.push(m);
      return m;
    };
    const steel = mat({ color: "#8A9096", metalness: 0.6, roughness: 0.4 });
    const roof = mat({ color: "#2E6DB5", roughness: 0.5 });
    const glass = mat({ color: "#BFE3F2", transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false });
    const seat = mat({ color: "#D9DDE0", metalness: 0.4, roughness: 0.45 });

    const lists = {
      post: [] as THREE.Matrix4[],
      frame: [] as THREE.Matrix4[],
      roof: [] as THREE.Matrix4[],
      glass: [] as THREE.Matrix4[],
      seat: [] as THREE.Matrix4[],
    };
    const base = new THREE.Matrix4();
    const signs: { mesh: THREE.Mesh; x: number; y: number }[] = [];
    for (const b of stops) {
      frame(b, base);
      let signAt: [number, number, number, number, number];
      if (b.shelter) {
        // 4 cột, mái nghiêng nhẹ ra đường, vách kính phía sau + hai bên
        for (const x of [-1.9, 1.9]) for (const z of [-0.75, 0.55]) lists.post.push(at(base, x, 1.25, z, 1, 2.5, 1).clone());
        lists.roof.push(at(base, 0, 2.55, -0.05, 4.4, 0.1, 1.9).clone());
        lists.frame.push(at(base, 0, 2.47, 0.88, 4.4, 0.16, 0.06).clone());
        lists.glass.push(at(base, 0, 1.35, -0.78, 3.7, 1.9, 0.03).clone());
        for (const x of [-1.92, 1.92]) lists.glass.push(at(base, x, 1.35, -0.15, 0.03, 1.9, 1.1).clone());
        lists.frame.push(at(base, 0, 0.32, -0.78, 3.8, 0.06, 0.06).clone());
        if (b.bench) {
          lists.seat.push(at(base, 0, 0.46, -0.48, 2.6, 0.05, 0.42).clone());
          for (const x of [-1.1, 1.1]) lists.frame.push(at(base, x, 0.23, -0.48, 0.06, 0.46, 0.36).clone());
        }
        signAt = [0, 2.75, 0.9, 1.6, 0.8];
      } else {
        lists.post.push(at(base, 0, 1.4, 0.35, 1.2, 2.8, 1.2).clone());
        signAt = [0, 2.45, 0.35, 1.1, 0.55];
      }
      const t = busStopSignTexture(b.name);
      const sm = mat({ map: t, roughness: 0.6, side: THREE.DoubleSide });
      dispose.push(t);
      const mesh = new THREE.Mesh(plane, sm);
      at(base, signAt[0], signAt[1], signAt[2], signAt[3], signAt[4], 1);
      mesh.matrixAutoUpdate = false;
      mesh.matrix.copy(m4);
      signs.push({ mesh, x: b.px, y: b.py });
    }
    const mk = (geo: THREE.BufferGeometry, material: THREE.Material, list: THREE.Matrix4[], cast: boolean): THREE.Object3D | null => {
      if (!list.length) return null;
      const im = new THREE.InstancedMesh(geo, material, list.length);
      list.forEach((m, i) => im.setMatrixAt(i, m));
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = cast && shadows;
      im.receiveShadow = shadows;
      im.computeBoundingSphere();
      return im;
    };
    const meshes = [
      mk(post, steel, lists.post, true),
      mk(box, steel, lists.frame, true),
      mk(box, roof, lists.roof, true),
      mk(box, glass, lists.glass, false),
      mk(box, seat, lists.seat, true),
    ].filter((m): m is THREE.Object3D => m !== null);
    return { dispose, meshes, signs };
  }, [stops, shadows]);
  useEffect(() => () => built.dispose.forEach((d) => d.dispose()), [built]);

  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    for (const s of built.signs) s.mesh.visible = Math.abs(s.x - player.x) < SIGN_VIEW && Math.abs(s.y - player.y) < SIGN_VIEW;
  });

  return (
    <group ref={group}>
      {built.meshes.map((m, i) => (
        <primitive key={`m${i}`} object={m} />
      ))}
      {built.signs.map((s, i) => (
        <primitive key={`s${i}`} object={s.mesh} />
      ))}
    </group>
  );
}
