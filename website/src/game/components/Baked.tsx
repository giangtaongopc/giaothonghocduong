// "NƯỚNG" MÔ HÌNH CHI TIẾT: mô hình xe chi tiết (vehicles3d/, hàng trăm khối) dựng ẩn đúng một lần, rồi gộp mọi khối cùng
// màu thành một lưới duy nhất (đổi sang vật liệu phẳng Lambert hợp kiểu hoạt hình, không cần bản đồ môi trường). Mọi xe
// sau đó dùng chung các lưới đã gộp: một xe chỉ còn khoảng 10–20 lần vẽ thay vì vài trăm – điện thoại chạy nổi nhiều xe.
// Kết quả lưu theo `id` (gồm cả màu) suốt phiên.

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

const CACHE = new Map<string, Part[]>();
const MATS = new Map<string, THREE.Material>();

type AnyMat = THREE.Material & {
  color?: THREE.Color;
  map?: THREE.Texture | null;
  emissive?: THREE.Color;
  emissiveIntensity?: number;
};

/** Vật liệu phẳng tương đương (dùng chung theo màu / ảnh / phát sáng / trong suốt / hai mặt). */
function flatOf(m: AnyMat): { key: string; make: () => THREE.Material } {
  const color = m.color ? m.color.getHexString() : "ffffff";
  const map = m.map ?? null;
  const emissive = m.emissive && m.emissiveIntensity ? m.emissive.clone().multiplyScalar(m.emissiveIntensity) : null;
  const basic = m instanceof THREE.MeshBasicMaterial;
  const key = [basic ? "b" : "l", color, map?.uuid ?? "", emissive?.getHexString() ?? "", m.transparent ? m.opacity.toFixed(2) : "", m.side].join("|");
  return {
    key,
    make: () => {
      const o = { color: `#${color}`, map, transparent: m.transparent, opacity: m.opacity, side: m.side, depthWrite: m.depthWrite };
      return basic ? new THREE.MeshBasicMaterial(o) : new THREE.MeshLambertMaterial({ ...o, emissive: emissive ?? new THREE.Color(0) });
    },
  };
}

/** Lật thứ tự đỉnh tam giác (khối bị soi gương – định thức âm – nếu không lật sẽ quay mặt trong ra ngoài). */
function flipWinding(g: THREE.BufferGeometry) {
  for (const a of Object.values(g.attributes)) {
    const arr = a.array as Float32Array;
    const n = a.itemSize;
    for (let t = 0; t < a.count; t += 3) {
      for (let k = 0; k < n; k++) {
        const i1 = (t + 1) * n + k;
        const i2 = (t + 2) * n + k;
        const tmp = arr[i1];
        arr[i1] = arr[i2];
        arr[i2] = tmp;
      }
    }
  }
}

function bake(root: THREE.Object3D): Part[] {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const groups = new Map<string, { make: () => THREE.Material; geos: THREE.BufferGeometry[] }>();
  const rel = new THREE.Matrix4();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh || !mesh.geometry?.attributes.position) return;
    // bỏ khối bị ẩn (vd. hộc yên khi đóng) – xét cả cha
    for (let p: THREE.Object3D | null = mesh; p && p !== root; p = p.parent) if (!p.visible) return;
    const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as AnyMat;
    if (!mat) return;
    rel.multiplyMatrices(inv, mesh.matrixWorld);
    let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal" && name !== "uv") g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.morphAttributes = {};
    g.clearGroups();
    g.applyMatrix4(rel);
    if (rel.determinant() < 0) flipWinding(g);
    const f = flatOf(mat);
    let grp = groups.get(f.key);
    if (!grp) groups.set(f.key, (grp = { make: f.make, geos: [] }));
    grp.geos.push(g);
    g = null as unknown as THREE.BufferGeometry;
  });
  const parts: Part[] = [];
  for (const [key, grp] of groups) {
    const merged = mergeGeometries(grp.geos, false);
    for (const g of grp.geos) g.dispose();
    if (!merged) continue;
    merged.computeBoundingSphere();
    let mat = MATS.get(key);
    if (!mat) MATS.set(key, (mat = grp.make()));
    parts.push({ geometry: merged, material: mat });
  }
  // khối trong suốt vẽ sau cùng
  parts.sort((a, b) => Number(a.material.transparent) - Number(b.material.transparent));
  return parts;
}

/** Nhiều bản sao đứng yên của một mô hình đã nướng (hàng xe đỗ): mỗi vật liệu một lệnh vẽ dù bao nhiêu xe. `choDat`: vị trí từng chiếc. */
export function BakedNhieu({ id, children, choDat }: { id: string; children: ReactNode; choDat: THREE.Matrix4[] }) {
  const [parts, setParts] = useState(() => CACHE.get(id) ?? null);
  const src = useRef<THREE.Group>(null);
  const out = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (parts || !src.current) return;
    const p = CACHE.get(id) ?? bake(src.current);
    CACHE.set(id, p);
    setParts(p);
  }, [id, parts]);
  useLayoutEffect(() => {
    out.current?.children.forEach((o) => {
      const m = o as THREE.InstancedMesh;
      choDat.forEach((d, i) => m.setMatrixAt(i, d));
      m.instanceMatrix.needsUpdate = true;
      m.computeBoundingSphere();
    });
  }, [parts, choDat]);
  if (!parts)
    return (
      <group ref={src} visible={false}>
        {children}
      </group>
    );
  return (
    <group ref={out}>
      {parts.map((p, i) => (
        <instancedMesh key={`${i}|${choDat.length}`} args={[p.geometry, p.material, choDat.length]} />
      ))}
    </group>
  );
}

interface Props {
  /** Khoá lưu (phải đổi khi hình đổi – vd. gồm màu sơn). */
  id: string;
  /** Mô hình chi tiết – chỉ dựng một lần để nướng. */
  children: ReactNode;
  /** Vẽ mọi khối bằng vật liệu này (vd. hình "nhìn xuyên" màu đỏ). */
  override?: THREE.Material;
  layer?: number;
  castShadow?: boolean;
  renderOrder?: number;
}

export function Baked({ id, children, override, layer, castShadow = false, renderOrder }: Props) {
  const [parts, setParts] = useState(() => CACHE.get(id) ?? null);
  const src = useRef<THREE.Group>(null);
  const out = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const hit = CACHE.get(id);
    if (hit) {
      setParts(hit);
      return;
    }
    if (!src.current) return;
    const p = bake(src.current);
    CACHE.set(id, p);
    setParts(p);
  }, [id]);
  useLayoutEffect(() => {
    out.current?.traverse((o) => {
      o.layers.set(layer ?? 0);
      if (renderOrder !== undefined) o.renderOrder = renderOrder;
    });
  }, [layer, renderOrder, parts]);

  if (!parts) {
    return (
      <group ref={src} visible={false}>
        {children}
      </group>
    );
  }
  return (
    <group ref={out}>
      {parts.map((p, i) => (
        <mesh key={i} geometry={p.geometry} material={override ?? p.material} castShadow={castShadow && !override} />
      ))}
    </group>
  );
}
