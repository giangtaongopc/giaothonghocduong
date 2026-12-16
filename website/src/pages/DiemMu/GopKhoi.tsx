// Gộp các khối tĩnh (phố, nhà, cây…) thành ít lệnh vẽ: gom theo MÀU chất liệu, mỗi màu một hình học (mergeGeometries).
// Lần đầu vẽ ẩn `children` để lấy khối, gộp xong chỉ còn vài mesh. Chỉ dùng cho khối không chuyển động.
import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

interface Nhom {
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
}

function gop(root: THREE.Object3D): Nhom[] | null {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const m = new THREE.Matrix4();
  const theoMau = new Map<string, { parts: THREE.BufferGeometry[]; mau: THREE.Color; flat: boolean }>();
  let loi = false;
  const an = (o: THREE.Object3D) => {
    // khối nằm trong nhóm đang ẩn (vd. đèn phanh tắt) thì bỏ – không tính chính gốc (gốc ẩn trong lúc gộp)
    for (let p: THREE.Object3D | null = o; p && p !== root; p = p.parent) if (!p.visible) return true;
    return false;
  };
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (an(o)) return;
    if (!mesh.isMesh || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh) {
      if ((mesh as unknown as THREE.InstancedMesh).isInstancedMesh) loi = true;
      return;
    }
    const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshLambertMaterial;
    const mau = mat.color ?? new THREE.Color("#888888");
    const flat = !!mat.flatShading;
    const key = `${mau.getHexString()}|${flat}`;
    let g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
    if (!g.attributes.normal) g.computeVertexNormals();
    g = g.applyMatrix4(m.multiplyMatrices(inv, mesh.matrixWorld));
    const e = theoMau.get(key) ?? { parts: [], mau: mau.clone(), flat };
    e.parts.push(g);
    theoMau.set(key, e);
  });
  if (loi || !theoMau.size) return null;
  const out: Nhom[] = [];
  for (const e of theoMau.values()) {
    const geo = mergeGeometries(e.parts, false);
    for (const p of e.parts) p.dispose();
    if (!geo) return null;
    out.push({ geo, mat: new THREE.MeshLambertMaterial({ color: e.mau, flatShading: e.flat }) });
  }
  return out;
}

export function GopKhoi({ children }: { children: ReactNode }) {
  const src = useRef<THREE.Group>(null);
  const [nhom, setNhom] = useState<Nhom[] | null>(null);
  const [hong, setHong] = useState(false);
  useLayoutEffect(() => {
    if (nhom || hong || !src.current) return;
    const n = gop(src.current);
    if (n) setNhom(n);
    else setHong(true);
  }, [nhom, hong]);
  useLayoutEffect(
    () => () => {
      for (const n of nhom ?? []) {
        n.geo.dispose();
        n.mat.dispose();
      }
    },
    [nhom],
  );
  const meshes = useMemo(() => nhom?.map((n, i) => <mesh key={i} geometry={n.geo} material={n.mat} />), [nhom]);
  if (meshes) return <>{meshes}</>;
  // chưa gộp (hoặc gộp lỗi): vẽ thẳng các khối gốc
  return (
    <group ref={src} visible={hong}>
      {children}
    </group>
  );
}
