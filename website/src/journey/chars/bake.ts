// "Nướng" nhân vật đồ chơi thành MỘT lưới có khung xương: mọi khối của một bộ phận (thân, đầu, cánh tay trên / dưới, đùi,
// cẳng chân) gộp chung, màu ghi vào đỉnh, mỗi đỉnh gắn cứng vào xương của bộ phận đó → mỗi nhân vật 1 lệnh vẽ.
// Lưới dùng chung cho mọi người cùng trang phục; mỗi người có khung xương riêng để cử động.

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { applyPose, makeToy, type Detail, type ToyJoints, type ToyLook } from "./toy";

interface Baked {
  geometry: THREE.BufferGeometry;
  /** Vị trí nghỉ của các khớp (so với khớp cha) theo thứ tự JOINT_ORDER. */
  rest: THREE.Vector3[];
  hipSit: number;
  legLen: number;
}

/** Thứ tự xương: 0 gốc, 1 thân, 2 đầu, 3–4 vai T/P, 5–6 khuỷu T/P, 7–8 hông T/P, 9–10 gối T/P. */
const PARENT = [-1, 0, 1, 1, 1, 3, 4, 1, 1, 7, 8];

const cache = new Map<string, Baked>();
const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 });

function jointList(j: ToyJoints, root: THREE.Object3D): THREE.Object3D[] {
  return [root, j.body, j.head, j.sh[0], j.sh[1], j.el[0], j.el[1], j.hp[0], j.hp[1], j.kn[0], j.kn[1]];
}

function bake(look: ToyLook, detail: Detail): Baked {
  const key = `${detail}|${JSON.stringify(look)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const toy = makeToy(look, detail);
  toy.root.updateMatrixWorld(true);
  const joints = jointList(toy.joints, toy.root);
  const parts: THREE.BufferGeometry[] = [];
  const col = new THREE.Color();
  toy.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    // xương = khớp gần nhất phía trên
    let p: THREE.Object3D | null = m;
    let bi = 0;
    while (p) {
      const k = joints.indexOf(p);
      if (k >= 0) {
        bi = k;
        break;
      }
      p = p.parent;
    }
    let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    g.deleteAttribute("uv");
    g.applyMatrix4(m.matrixWorld);
    const mat = m.material as THREE.MeshStandardMaterial;
    col.copy(mat.color);
    // má hồng trong suốt → trộn sẵn với màu da
    if (mat.transparent) col.lerp(new THREE.Color(look.skin), 1 - mat.opacity);
    const n = g.getAttribute("position").count;
    const c = new Float32Array(n * 3);
    const si = new Uint16Array(n * 4);
    const sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      c[i * 3] = col.r;
      c[i * 3 + 1] = col.g;
      c[i * 3 + 2] = col.b;
      si[i * 4] = bi;
      sw[i * 4] = 1;
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute("skinWeight", new THREE.BufferAttribute(sw, 4));
    // mặt sau (nón lá, váy) vẽ hai mặt: thêm bản lật pháp tuyến
    if (mat.side === THREE.DoubleSide) {
      const back = g.clone();
      const nor = back.getAttribute("normal") as THREE.BufferAttribute;
      for (let i = 0; i < nor.count; i++) nor.setXYZ(i, -nor.getX(i), -nor.getY(i), -nor.getZ(i));
      const pos = back.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i += 3) {
        // đảo thứ tự đỉnh tam giác
        for (const a of [pos, nor, back.getAttribute("color") as THREE.BufferAttribute]) {
          const x = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)];
          a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2));
          a.setXYZ(i + 2, x[0], x[1], x[2]);
        }
      }
      parts.push(back);
    }
    parts.push(g);
    g = g as THREE.BufferGeometry;
  });
  const geometry = mergeGeometries(parts, false)!;
  geometry.computeBoundingSphere();
  parts.forEach((p) => p.dispose());
  // vị trí nghỉ của khớp so với khớp cha (trong không gian nhân vật)
  const world = joints.map((j) => j.getWorldPosition(new THREE.Vector3()));
  const rest = joints.map((_, i) => (PARENT[i] < 0 ? world[i].clone() : world[i].clone().sub(world[PARENT[i]])));
  const out = { geometry, rest, hipSit: toy.hipSit, legLen: toy.legLen };
  cache.set(key, out);
  return out;
}

export interface BakedToy {
  /** Gốc: đặt vị trí / hướng (mặt nhân vật quay về −z như các mô hình khác của game). */
  root: THREE.Group;
  mesh: THREE.SkinnedMesh;
  pose(phase: number, speed: number, sit?: number, run?: number): void;
  hipSit: number;
}

/**
 * Nướng trước các vai lúc trình duyệt rảnh (mỗi lần một vai, nhường luồng giữa các vai) – vd. khi học sinh đang xem màn mở
 * đầu – để lúc vào màn chơi không phải nướng ~25 vai liền một lúc.
 */
export function prebakeLooks(looks: readonly ToyLook[], detail: Detail = "low"): Promise<void> {
  const idle = (cb: () => void) => (typeof requestIdleCallback === "function" ? requestIdleCallback(cb, { timeout: 500 }) : setTimeout(cb, 16));
  return new Promise((resolve) => {
    let i = 0;
    const step = () => {
      if (i >= looks.length) return resolve();
      bake(looks[i++], detail);
      idle(step);
    };
    idle(step);
  });
}

export function bakedToy(look: ToyLook, detail: Detail = "low"): BakedToy {
  const b = bake(look, detail);
  const bones = b.rest.map((p) => {
    const bone = new THREE.Bone();
    bone.position.copy(p);
    return bone;
  });
  bones.forEach((bone, i) => PARENT[i] >= 0 && bones[PARENT[i]].add(bone));
  const mesh = new THREE.SkinnedMesh(b.geometry, material);
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  // khối cầu bao đặt sẵn (người cao ≤ 2 m): không để three.js tự tính – với lưới có xương nó duyệt từng đỉnh qua từng xương,
  // ~100 người mất cả giây ở lần vẽ đầu
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.3);
  mesh.boundingBox = new THREE.Box3(new THREE.Vector3(-0.8, 0, -0.8), new THREE.Vector3(0.8, 2.1, 0.8));
  // nhân vật dựng hướng +z → quay nửa vòng cho khớp quy ước −z của game
  mesh.rotation.y = Math.PI;
  const root = new THREE.Group();
  root.add(mesh);
  const joints: ToyJoints = {
    body: bones[1],
    head: bones[2],
    sh: [bones[3], bones[4]],
    el: [bones[5], bones[6]],
    hp: [bones[7], bones[8]],
    kn: [bones[9], bones[10]],
  };
  // khớp thân: vị trí nghỉ cộng độ nhún khi đi / hạ khi ngồi
  const body0 = bones[1].position.y;
  return {
    root,
    mesh,
    hipSit: b.hipSit,
    pose(phase, speed, sit = 0, run = 0) {
      applyPose(joints, b.legLen, phase, speed, sit, run);
      bones[1].position.y = body0 + bones[1].position.y;
    },
  };
}
