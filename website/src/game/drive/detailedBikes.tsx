// XE HAI BÁNH CHI TIẾT CHO DÒNG XE NỀN: thay các khối hộp cũ (vehicleModels.ts) bằng đúng mô hình trang Cấu tạo xe
// (vehicles3d/: xe gắn máy, xe máy điện, xe đạp điện) + học sinh lái đội mũ bảo hiểm (RiderModel.tsx).
// Mô hình dựng ẩn MỘT lần trong cảnh rồi "nướng" thành 2 hình học màu theo đỉnh giống ModelPair cũ:
//  - phần "sơn": mọi khối dựng bằng màu đánh dấu (tím #FF00FF và các sắc đậm/nhạt của nó: ốp phụ, viền…) → màu đỉnh xám
//    theo độ đậm, mỗi xe nhân với màu của mình (bảng màu "dong-xe-may") – giữ đúng hai tông màu chính/phụ của xe;
//  - phần cố định: lốp, máy, đèn, người lái… giữ màu thật.
// Khung: gốc tại tâm mũi xe trên mặt đất, đầu xe hướng −Z, thân kéo về +Z (quy ước vehicleModels.ts) → mô phỏng giao
// thông, va chạm, đèn không đổi. Sau khi nướng, mọi cảnh dùng chung (bộ nhớ đệm theo kiểu xe suốt phiên).

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MeshoptSimplifier } from "meshoptimizer";
import { RiderBody } from "../components/RiderModel";
import { Moped } from "@/vehicles3d/moped";
import { EScooter } from "@/vehicles3d/eScooter";
import { EBikeScooter } from "@/vehicles3d/ebikeScooter";
import type { Ride } from "./riderPose";
import { hasDetailedBike, setDetailedBike, useDetailedBikesVersion, type DetailedBike } from "./detailedBikeStore";

export type DetailedBikeStyle = "tay-ga" | "xe-so" | "xe-dap-dien";

/** Màu đánh dấu phần sơn khi nướng. */
const MARK = "#FF00FF";
/** Bề dày viền của xe hai bánh chi tiết (mảnh hơn khối hộp cũ cho khỏi thô). */
const HULL_T = 0.022;

/** Màu sơn đánh dấu (đỏ = lam, không có lục) → trả về độ đậm; khác → null. */
function markShade(c: THREE.Color): number | null {
  if (c.r < 0.01 || c.g > 0.02 || Math.abs(c.r - c.b) > 0.02 * Math.max(1, c.r)) return null;
  return Math.min(1, c.r);
}

/** Lật thứ tự đỉnh tam giác (khối bị soi gương – định thức âm). */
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

/** Bỏ chi tiết nhỏ hơn cỡ này (m, bán kính bao) – ốc, đinh tán… không thấy được ở dòng xe nền. */
const TINY = 0.014;
/** Số tam giác mục tiêu sau khi giảm lưới (phần sơn / phần cố định). */
const TARGET_PAINT = 2600;
const TARGET_FIXED = 5200;

/** Lưới chưa giảm, gom theo TỪNG MÀU (giảm lưới riêng mỗi màu → tam giác không bao giờ nối hai mảnh khác màu, màu không loang). */
interface Collected {
  paint: THREE.BufferGeometry[];
  fixed: THREE.BufferGeometry[];
  /** Độ dời z đã áp (mũi xe về z = 0). */
  shift: number;
}

/** Gom mọi khối (khung xe nền) theo màu, chưa giảm. Gọi lúc mô hình ẩn còn dựng. */
function collect(root: THREE.Object3D): Collected | null {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const rel = new THREE.Matrix4();
  const scl = new THREE.Vector3();
  const paint = new Map<string, THREE.BufferGeometry[]>();
  const fixed = new Map<string, THREE.BufferGeometry[]>();
  const col = new THREE.Color();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh || !mesh.geometry?.attributes.position) return;
    for (let p: THREE.Object3D | null = mesh; p && p !== root; p = p.parent) if (!p.visible) return;
    const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial;
    if (!mat || (mat.transparent && mat.opacity < 0.35)) return;
    rel.multiplyMatrices(inv, mesh.matrixWorld);
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
    rel.decompose(new THREE.Vector3(), new THREE.Quaternion(), scl);
    if (mesh.geometry.boundingSphere!.radius * Math.max(Math.abs(scl.x), Math.abs(scl.y), Math.abs(scl.z)) < TINY) return;
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (name !== "position") g.deleteAttribute(name);
    g.morphAttributes = {};
    g.clearGroups();
    g.applyMatrix4(rel);
    if (rel.determinant() < 0) flipWinding(g);
    const base = mat.color ?? col.set("#888888");
    const shade = markShade(base);
    if (shade !== null) col.setRGB(shade, shade, shade);
    // đèn (phát sáng mạnh, màu phát sáng khác đen) lấy màu phát sáng cho nổi
    else col.copy(mat.emissive && mat.emissiveIntensity > 0.8 && mat.emissive.getHSL({ h: 0, s: 0, l: 0 }).l > 0.15 ? mat.emissive : base);
    const n = g.attributes.position.count;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = col.r;
      arr[i * 3 + 1] = col.g;
      arr[i * 3 + 2] = col.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    const bucket = shade !== null ? paint : fixed;
    const key = col.getHexString();
    const list = bucket.get(key) ?? [];
    list.push(g);
    bucket.set(key, list);
  });
  if (!paint.size || !fixed.size) return null;
  const join = (m: Map<string, THREE.BufferGeometry[]>) =>
    [...m.values()].map((list) => {
      const g = mergeGeometries(list, false)!;
      for (const x of list) x.dispose();
      return g;
    });
  const p = join(paint);
  const f = join(fixed);
  // đặt mũi xe tại z = 0 (quy ước dòng xe nền)
  let minZ = Infinity;
  for (const g of [...p, ...f]) {
    g.computeBoundingBox();
    minZ = Math.min(minZ, g.boundingBox!.min.z);
  }
  for (const g of [...p, ...f]) g.translate(0, 0, -minZ);
  return { paint: p, fixed: f, shift: -minZ };
}

/** Giảm lưới từng nhóm cùng màu (meshoptimizer) theo cùng một tỉ lệ để tổng còn ~targetTris; gộp lại thành lưới mặt phẳng
 *  (pháp tuyến từng mặt – hợp kiểu hoạt hình). */
function simplify(groups: THREE.BufferGeometry[], targetTris: number): THREE.BufferGeometry {
  const total = groups.reduce((a, g) => a + g.attributes.position.count / 3, 0);
  const ratio = Math.min(1, targetTris / Math.max(1, total));
  const out: THREE.BufferGeometry[] = [];
  for (const src of groups) {
    const tris = src.attributes.position.count / 3;
    const welded = mergeVertices(src, 1e-5);
    src.dispose();
    const pos = welded.attributes.position.array as Float32Array;
    const idx = new Uint32Array(welded.index!.array);
    const [res] = MeshoptSimplifier.simplify(idx, pos, 3, Math.min(idx.length, Math.max(12, Math.round(tris * ratio)) * 3), 0.02, ["Prune"]);
    if (res.length < 3) {
      welded.dispose();
      continue;
    }
    welded.setIndex(new THREE.BufferAttribute(res, 1));
    const flat = welded.toNonIndexed();
    welded.dispose();
    flat.computeVertexNormals();
    out.push(flat);
  }
  const merged = mergeGeometries(out, false)!;
  for (const g of out) g.dispose();
  return merged;
}

/** Vỏ viền: hàn đỉnh trùng → pháp tuyến mượt → phình ra một lớp mỏng. */
function makeHull(p: THREE.BufferGeometry, f: THREE.BufferGeometry): THREE.BufferGeometry {
  const strip = (g: THREE.BufferGeometry) => {
    const c = new THREE.BufferGeometry();
    c.setAttribute("position", g.attributes.position.clone());
    return c;
  };
  const sp = strip(p);
  const sf = strip(f);
  const all = mergeGeometries([sp, sf], false)!;
  sp.dispose();
  sf.dispose();
  const hull = mergeVertices(all, 1e-4);
  all.dispose();
  hull.computeVertexNormals();
  const pos = hull.attributes.position as THREE.BufferAttribute;
  const nor = hull.attributes.normal as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    pos.setXYZ(i, pos.getX(i) + nor.getX(i) * HULL_T, pos.getY(i) + nor.getY(i) * HULL_T, pos.getZ(i) + nor.getZ(i) * HULL_T);
  }
  hull.computeVertexNormals();
  return hull;
}

/** Bóng xi nhan trên từng mô hình (khung mô hình: x về trước, y lên, z sang bên) – lấy từ vehicles3d/ (moped.tsx Bulb,
 *  eScooter.tsx dải LED góc yếm + cụm đèn hậu, ebikeScooter.tsx xi nhan giọt nước / tròn). */
const LAMP_SPOTS: Record<DetailedBikeStyle, { front: [number, number, number]; rear: [number, number, number] }> = {
  "xe-so": { front: [0.3, 0.948, 0.158], rear: [-0.866, 0.75, 0.085] },
  "tay-ga": { front: [0.49, 0.74, 0.16], rear: [-0.935, 0.772, 0.07] },
  "xe-dap-dien": { front: [0.47, 0.738, 0.158], rear: [-0.86, 0.555, 0.118] },
};

async function finish(style: DetailedBikeStyle, c: Collected): Promise<DetailedBike> {
  await MeshoptSimplifier.ready;
  const paint = simplify(c.paint, TARGET_PAINT);
  const fixed = simplify(c.fixed, TARGET_FIXED);
  // khung mô hình → khung dòng xe nền: z = −x + độ dời; bóng nhô ra ngoài vỏ một chút cho khỏi bị che
  const L = LAMP_SPOTS[style];
  const lamps = {
    front: [L.front[2] + 0.01, L.front[1], c.shift - L.front[0] - 0.01] as [number, number, number],
    rear: [L.rear[2] + 0.01, L.rear[1], c.shift - L.rear[0] + 0.02] as [number, number, number],
  };
  return { paint, fixed, hull: makeHull(paint, fixed), lamps };
}

const RIDE_OF: Record<DetailedBikeStyle, Ride> = { "tay-ga": "xe-may", "xe-so": "xe-may", "xe-dap-dien": "xe-dap-dien" };

/** Xe chi tiết + học sinh lái (khung X về trước) – xe tay ga dùng thân xe máy điện kiểu tay ga (cùng dáng sàn để chân phẳng). */
function Assembly({ style }: { style: DetailedBikeStyle }) {
  return (
    <group>
      {style === "xe-so" && <Moped color={MARK} />}
      {style === "tay-ga" && <EScooter color={MARK} />}
      {style === "xe-dap-dien" && <EBikeScooter color={MARK} />}
      <RiderBody ride={RIDE_OF[style]} helmetColor={MARK} bag={style === "xe-dap-dien"} simpleHelmet />
    </group>
  );
}

function BakeOne({ style }: { style: DetailedBikeStyle }) {
  const src = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    if (hasDetailedBike(style) || !src.current) return;
    const c = collect(src.current);
    if (!c) return;
    let live = true;
    finish(style, c).then((b) => {
      if (!live || hasDetailedBike(style)) {
        for (const g of [b.paint, b.fixed, b.hull]) g.dispose();
        return;
      }
      setDetailedBike(style, b);
      if (import.meta.env.DEV) {
        const tris = (b.paint.attributes.position.count + b.fixed.attributes.position.count) / 3;
        b.fixed.computeBoundingBox();
        const bb = b.fixed.boundingBox!;
        console.info(
          `[xe nền chi tiết] ${style}: ${Math.round(tris)} tam giác, viền ${Math.round((b.hull.index?.count ?? 0) / 3)}, khung x ${bb.min.x.toFixed(2)}..${bb.max.x.toFixed(2)} y ..${bb.max.y.toFixed(2)} z ${bb.min.z.toFixed(2)}..${bb.max.z.toFixed(2)}`,
        );
      }
    });
    return () => {
      live = false;
    };
  }, [style]);
  return (
    <group ref={src} visible={false}>
      {/* đầu xe hướng −Z như quy ước dòng xe nền */}
      <group rotation={[0, Math.PI / 2, 0]}>
        <Assembly style={style} />
      </group>
    </group>
  );
}

/** Đặt trong Canvas của cảnh có dòng xe nền: dựng ẩn rồi nướng các kiểu xe hai bánh còn thiếu (mỗi kiểu một lần mỗi phiên). */
export function DetailedBikeBaker({ styles }: { styles: readonly string[] }) {
  useDetailedBikesVersion();
  const need = (["tay-ga", "xe-so", "xe-dap-dien"] as const).filter((s) => styles.includes(s) && !hasDetailedBike(s));
  return (
    <>
      {need.map((s) => (
        <BakeOne key={s} style={s} />
      ))}
    </>
  );
}
