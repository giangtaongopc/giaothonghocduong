// "Nướng" một mô hình nhiều khối (ô tô, xe lớn, xe hai bánh của dòng xe nền) thành MỘT hình học duy nhất (màu theo đỉnh)
// – mỗi xe chỉ còn 1 lệnh vẽ thay vì 15–80, nhân 4 lần mỗi khung hình (mắt tài xế + 3 gương). Hình học nướng xong được
// dùng chung cho mọi xe cùng mẫu (khoá `bakeKey`). Hình dạng giữ nguyên (gương, đèn…), chỉ bỏ hoạt ảnh và chất liệu riêng.

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const cache = new Map<string, THREE.BufferGeometry>();
let material: THREE.MeshStandardMaterial | null = null;
/** Chất liệu chung cho mọi mô hình nướng (màu theo đỉnh). */
function bakedMaterial(): THREE.MeshStandardMaterial {
  if (!material) material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.08 });
  return material;
}

function bake(root: THREE.Object3D): THREE.BufferGeometry | null {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const parts: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.visible) return;
    const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial | THREE.MeshBasicMaterial;
    let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    g = g.applyMatrix4(m.multiplyMatrices(inv, mesh.matrixWorld));
    // Đèn (vật liệu phát sáng mạnh): lấy màu phát sáng cho nổi
    const std = mat as THREE.MeshStandardMaterial;
    col.copy(std.emissive && std.emissiveIntensity > 0.8 ? std.emissive : (mat.color ?? col.set("#888888")));
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    parts.push(g);
  });
  if (!parts.length) return null;
  const merged = mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  return merged;
}

/**
 * Lần đầu: vẽ `children` (ẩn) để lấy các khối, nướng thành một hình học rồi lưu vào bộ nhớ đệm theo `bakeKey`; từ đó
 * chỉ vẽ một mesh. Các xe sau cùng khoá dùng ngay hình học đã nướng.
 */
export function Baked({ bakeKey, children }: { bakeKey: string; children: ReactNode }) {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(() => cache.get(bakeKey) ?? null);
  const [failed, setFailed] = useState(false);
  const src = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (geo || !src.current) return;
    const g = cache.get(bakeKey) ?? bake(src.current);
    if (g) {
      cache.set(bakeKey, g);
      setGeo(g);
    } else setFailed(true);
  }, [geo, bakeKey]);
  if (geo) return <mesh geometry={geo} material={bakedMaterial()} castShadow />;
  return (
    <group ref={src} visible={failed}>
      {children}
    </group>
  );
}
