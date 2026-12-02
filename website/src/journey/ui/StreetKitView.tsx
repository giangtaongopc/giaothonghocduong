// Vẽ "Bộ đồ họa phố Việt": dãy nhà ống (mặt tiền, cửa sổ, cửa chớp, ban công, mái hiên, biển hiệu, bồn nước, máy lạnh),
// nhà lớn có cửa sổ, cột đèn chiếu sáng (lưới điện ngầm) hoặc cột điện + dây (lưới điện nổi), cây tán tròn, bó vỉa,
// băng rôn.
// Mỗi loại chi tiết là MỘT InstancedMesh (vài chục lệnh vẽ cho cả khu phố) – nhẹ cho điện thoại.

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { offsetPolyline } from "@/game/traffic/network";
import { Rng } from "@/game/logic/random";
import {
  AWNING_COLORS,
  FACADE_COLORS,
  FLOOR_H,
  SHOP_SIGNS,
  SHUTTER_COLORS,
  type BigBuilding,
  type PitchedRoof,
  type StreetKit,
  type WallMaterial,
} from "../kit/frontage";
import { bannerTexture, glassTexture, labelTexture, signTexture, stoneTexture, windowWallTexture } from "../kit/textures";
import type { MapLayout } from "../layout";
import type { RoadNet } from "../roadnet";

/** Một ô ảnh vật liệu tương ứng bao nhiêu mét (ngang, cao). */
const UV_SCALE: Record<WallMaterial, [number, number]> = { glass: [3, FLOOR_H], stone: [3, FLOOR_H], plaster: [4, FLOOR_H] };

/** Màu hàng hoá trên kệ trong cửa hàng (minh họa). */
const GOODS = ["#E8604C", "#F2C14E", "#4FA3D9", "#6BBE5C", "#F29AB8", "#FFFFFF", "#9C6ADE", "#F28C28"];

const SIGN_BG = ["#C8102E", "#1F4E8C", "#0B7A45", "#B5651D", "#5A2A82", "#D4A017", "#2C3E50", "#AD1457", "#00796B", "#E65100"];

/** Cạnh ô chia khu phố (m): mỗi ô một InstancedMesh riêng → máy bỏ qua ô ngoài khung nhìn / ở quá xa. 140 m: cân bằng số lệnh vẽ và phần cắt bỏ. */
const TILE = 140;
/** Tầm vẽ (m) – xa hơn thì sương mù đã che gần hết. */
const VIEW_DIST = 240;
/** Tầm vẽ khi máy yếu (tự hạ đồ họa). */
const VIEW_DIST_LOW = 150;
/** Ô chi tiết (tán cây) cách camera dưới mức này (m, tính tới mép ô) vẽ bản chi tiết, xa hơn vẽ bản ít mặt. */
const LOD_NEAR = 30;
/** Chi tiết nhỏ của mặt tiền chỉ vẽ ở ô cách camera dưới mức này (m, tới mép ô). */
const LOD_DETAIL = 90;

/** Gom các khối cùng loại theo ô 100 m (tâm khối) – mỗi ô dựng một InstancedMesh có khối bao để cắt bỏ khi ngoài tầm nhìn. */
class Batch {
  private readonly tiles = new Map<string, { mats: number[]; cols: number[] }>();
  add(m: THREE.Matrix4, c?: THREE.Color): void {
    const k = `${Math.floor(m.elements[12] / TILE)},${Math.floor(m.elements[14] / TILE)}`;
    let t = this.tiles.get(k);
    if (!t) this.tiles.set(k, (t = { mats: [], cols: [] }));
    for (let i = 0; i < 16; i++) t.mats.push(m.elements[i]);
    if (c) t.cols.push(c.r, c.g, c.b);
  }
  build(geo: THREE.BufferGeometry, mat: THREE.Material, cast = false): THREE.Group | null {
    if (this.tiles.size === 0) return null;
    const g = new THREE.Group();
    for (const t of this.tiles.values()) {
      const n = t.mats.length / 16;
      const m = new THREE.InstancedMesh(geo, mat, n);
      m.instanceMatrix.array.set(t.mats);
      m.instanceMatrix.needsUpdate = true;
      if (t.cols.length) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(t.cols), 3);
      m.castShadow = cast;
      m.receiveShadow = true;
      m.computeBoundingSphere();
      m.frustumCulled = true;
      g.add(m);
    }
    return g;
  }
}

const ROOF_TINT = new THREE.Color("#E8E2D6");
/** Màu sân thượng bê tông của dãy nhà phố (minh họa). */
const LOT_ROOF = ["#CBC6BC", "#D6D0C4", "#BFBAB0", "#C9C1B2", "#D2CEC6"];
const tmp = new THREE.Matrix4();
const loc = new THREE.Matrix4();
const rx = new THREE.Matrix4();
const col = new THREE.Color();

/** Ma trận khung căn nhà: gốc giữa chân mặt tiền, trục +Z nhìn ra đường, +X dọc mặt tiền. */
function lotBase(x: number, y: number, n: number, out: THREE.Matrix4): THREE.Matrix4 {
  out.makeRotationY(n + Math.PI / 2);
  out.setPosition(x, 0, -y);
  return out;
}

/** base × T(lx, ly, lz) × Rx(tilt) × S(sx, sy, sz) */
function place(base: THREE.Matrix4, lx: number, ly: number, lz: number, sx: number, sy: number, sz: number, tilt = 0): THREE.Matrix4 {
  loc.makeScale(sx, sy, sz);
  if (tilt) loc.premultiply(rx.makeRotationX(tilt));
  loc.setPosition(lx, ly, lz);
  return tmp.multiplyMatrices(base, loc);
}

/** Khối nhà đùn từ đường viền: mái (caps) và tường tách theo vật liệu (mỗi vật liệu một ảnh lặp theo mét). */
function extrudeSplit(list: readonly BigBuilding[]) {
  const caps: THREE.BufferGeometry[] = [];
  const sides: Record<WallMaterial, THREE.BufferGeometry[]> = { glass: [], stone: [], plaster: [] };
  for (const b of list) {
    if (b.pts.length < 3 || b.h - b.minH < 0.5) continue;
    const shape = new THREE.Shape(b.pts.map((p) => new THREE.Vector2(p.x, p.y)));
    let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(shape, { depth: b.h - b.minH, bevelEnabled: false });
    if (g.index) g = g.toNonIndexed();
    g.rotateX(-Math.PI / 2);
    if (b.minH > 0) g.translate(0, b.minH, 0);
    const uvScale = UV_SCALE[b.material];
    col.set(b.color);
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      c[i * 3] = col.r;
      c[i * 3 + 1] = col.g;
      c[i * 3 + 2] = col.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    for (const grp of g.groups) {
      const part = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "uv", "color"]) {
        const a = g.getAttribute(name) as THREE.BufferAttribute;
        part.setAttribute(
          name,
          new THREE.BufferAttribute((a.array as Float32Array).slice(grp.start * a.itemSize, (grp.start + grp.count) * a.itemSize), a.itemSize),
        );
      }
      if (grp.materialIndex === 1) {
        const uv = part.getAttribute("uv") as THREE.BufferAttribute;
        for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / uvScale[0], (uv.getY(i) + b.minH) / uvScale[1]);
        sides[b.material].push(part);
      } else {
        // mặt mái: màu sân thượng / mái nếu có, không thì màu tường hơi sẫm
        const rc = new THREE.Color(b.roof ?? b.color);
        if (!b.roof) rc.multiply(ROOF_TINT);
        const ca = part.getAttribute("color") as THREE.BufferAttribute;
        for (let i = 0; i < ca.count; i++) ca.setXYZ(i, rc.r, rc.g, rc.b);
        caps.push(part);
      }
    }
    g.dispose();
  }
  return { caps, sides };
}

function merge(list: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  if (!list.length) return null;
  // ghép thủ công (cùng thuộc tính, không chỉ số)
  const names = ["position", "normal", "uv", "color"];
  const out = new THREE.BufferGeometry();
  for (const name of names) {
    const size = list[0].getAttribute(name).itemSize;
    const total = list.reduce((s, g) => s + g.getAttribute(name).count * size, 0);
    const arr = new Float32Array(total);
    let o = 0;
    for (const g of list) {
      const a = g.getAttribute(name).array as Float32Array;
      arr.set(a, o);
      o += a.length;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  for (const g of list) g.dispose();
  return out;
}

/** Lưới các mái dốc (hai mái / bốn mái / chóp) theo khung chữ nhật xoay; màu theo đỉnh. Toạ độ three: (x, z, −y). */
function pitchedRoofs(list: readonly PitchedRoof[]): THREE.BufferGeometry {
  const pos: number[] = [];
  const colr: number[] = [];
  const c = new THREE.Color();
  for (const r of list) {
    const L = r.len / 2;
    const W = r.wid / 2;
    const rh = Math.min(4, r.wid * 0.38);
    const ridge = r.shape === "gabled" ? L : r.shape === "hipped" ? Math.max(0, L - W) : 0;
    const ca = Math.cos(r.a);
    const sa = Math.sin(r.a);
    const P = (u: number, v: number, z: number) => [r.cx + u * ca - v * sa, z, -(r.cy + u * sa + v * ca)];
    const A = P(-L, -W, r.z);
    const B = P(L, -W, r.z);
    const C = P(L, W, r.z);
    const D = P(-L, W, r.z);
    const R1 = P(-ridge, 0, r.z + rh);
    const R2 = P(ridge, 0, r.z + rh);
    // tam giác hướng ra ngoài: pháp tuyến cùng phía với (tâm tam giác − tâm khối mái)
    const mid = P(0, 0, r.z + rh * 0.3);
    const tri = (...v: number[][]) => {
      for (let k = 0; k < v.length; k += 3) {
        const [a, b, cc] = [v[k], v[k + 1], v[k + 2]];
        const ux = b[0] - a[0];
        const uy = b[1] - a[1];
        const uz = b[2] - a[2];
        const wx = cc[0] - a[0];
        const wy = cc[1] - a[1];
        const wz = cc[2] - a[2];
        const nx = uy * wz - uz * wy;
        const ny = uz * wx - ux * wz;
        const nz = ux * wy - uy * wx;
        const dx = (a[0] + b[0] + cc[0]) / 3 - mid[0];
        const dy = (a[1] + b[1] + cc[1]) / 3 - mid[1];
        const dz = (a[2] + b[2] + cc[2]) / 3 - mid[2];
        const out = nx * dx + ny * dy + nz * dz >= 0;
        for (const p of out ? [a, b, cc] : [a, cc, b]) pos.push(p[0], p[1], p[2]);
      }
    };
    tri(A, B, R2, A, R2, R1); // mái phía −v
    tri(C, D, R1, C, R1, R2); // mái phía +v
    tri(D, A, R1); // đầu hồi / mái đầu −u
    tri(B, C, R2); // đầu hồi / mái đầu +u
    c.set(r.color);
    for (let k = 0; k < 18; k++) colr.push(c.r, c.g, c.b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colr, 3));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

/** Màu đỉnh tán cây: sáng ở trên, tối dần xuống dưới (nhân với màu từng khối). */
function shadedCrown(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const p = g.getAttribute("position");
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = 0.72 + 0.28 * ((p.getY(i) + 1) / 2);
    c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k;
  }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}

/** near / far: bản gần (chi tiết) và bản xa (ít mặt) – đổi ở LOD_NEAR; detail: chi tiết nhỏ chỉ vẽ trong LOD_DETAIL. */
type Lod = "near" | "far" | "detail";
/** Gắn nhãn mức chi tiết cho các khối của một nhóm (cắt bỏ theo khoảng cách). */
function tagLod(g: THREE.Group | null, lod: Lod): THREE.Group | null {
  g?.traverse((o) => (o.userData.lod = lod));
  return g;
}

/** Gộp các hộp [x, y, z, sx, sy, sz] thành một khối. */
function mergeBoxes(list: number[][]): THREE.BufferGeometry {
  const parts = list.map(([x, y, z, sx, sy, sz]) => {
    const g = new THREE.BoxGeometry(sx, sy, sz).toNonIndexed();
    g.translate(x, y, z);
    g.deleteAttribute("uv");
    return g;
  });
  const out = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  return out;
}

/** Thân cột đèn kiểu bo tròn (gốc ở chân cột, cần đèn hướng +Z): đế loe, thân thon, khoanh trang trí, cần cong. */
function lampBodyGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const add = (g: THREE.BufferGeometry, x = 0, y = 0, z = 0) => {
    const n = g.index ? g.toNonIndexed() : g;
    n.deleteAttribute("uv");
    n.translate(x, y, z);
    parts.push(n);
  };
  // ít mặt (cột đèn có hàng trăm cái mỗi đoạn bản đồ): trụ 7 cạnh, khoanh 4 × 8
  add(new THREE.CylinderGeometry(0.16, 0.26, 0.7, 7, 1, true), 0, 0.35);
  add(new THREE.CylinderGeometry(0.075, 0.12, 7.2, 7, 1, true), 0, 0.7 + 3.6);
  add(new THREE.TorusGeometry(0.13, 0.035, 4, 8).rotateX(Math.PI / 2), 0, 0.78);
  add(new THREE.TorusGeometry(0.1, 0.03, 4, 8).rotateX(Math.PI / 2), 0, 3.2);
  // cần cong: cung 1/4 vòng bán kính 0,6 m từ đỉnh cột rồi đoạn thẳng vươn ra
  const curve = new THREE.CurvePath<THREE.Vector3>();
  curve.add(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 7.6, 0), new THREE.Vector3(0, 8.1, 0), new THREE.Vector3(0, 8.05, 0.6)));
  curve.add(new THREE.LineCurve3(new THREE.Vector3(0, 8.05, 0.6), new THREE.Vector3(0, 7.9, 1.8)));
  add(new THREE.TubeGeometry(curve, 6, 0.055, 5));
  add(new THREE.SphereGeometry(0.09, 6, 4), 0, 7.62);
  const out = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  return out;
}

interface Props {
  kit: StreetKit;
  layout: MapLayout;
  rn: RoadNet;
  /** Bóng đổ (máy đủ mạnh). */
  shadows: boolean;
  /** Máy yếu: tầm vẽ ngắn hơn. */
  low?: boolean;
  /** Đã dựng xong hết (gọi một lần mỗi lần dựng). */
  onBuilt?: () => void;
}

/** Thời gian dựng tối đa mỗi khung hình (ms) – dưới ngưỡng "tác vụ dài" 50 ms của trình duyệt. */
const BUILD_BUDGET = 22;

export function StreetKitView({ kit, layout, rn, shadows, low = false, onBuilt }: Props) {
  // Dựng DẦN qua nhiều khung hình (bộ sinh – mỗi khung tối đa BUILD_BUDGET ms) thay vì một lần: không còn khung hình đứng
  // hình cả giây khi vào màn / chuyển đoạn bản đồ; khối dựng xong được thêm ngay vào cảnh
  const job = useMemo(() => {
    const disposables: { dispose(): void }[] = [];
    const meshes: THREE.Object3D[] = [];
    function* steps(): Generator<void, void, void> {
      const std = (o: THREE.MeshStandardMaterialParameters) => {
        const m = new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
        disposables.push(m);
        return m;
      };
      const box = new THREE.BoxGeometry(1, 1, 1);
      const plane = new THREE.PlaneGeometry(1, 1);
      const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
      const pole = new THREE.CylinderGeometry(0.11, 0.17, 1, 8);
      // tán cây: khối 20 mặt (đủ tròn khi nhìn kiểu hoạt hình, nhẹ hơn 4 lần khối 80 mặt)
      const ball = new THREE.IcosahedronGeometry(1, 0);
      disposables.push(box, plane, cyl, pole, ball);
      // tán cây tròn mượt: khối cầu 12 × 9 pháp tuyến mượt, màu đỉnh sáng ở trên – tối ở dưới (nhân với màu từng khối)
      // tán ở gần: cầu 12 × 9 (192 tam giác); ở xa: cầu 7 × 5 (~60 tam giác) – đổi theo khoảng cách (LOD_NEAR)
      const crown = shadedCrown(new THREE.SphereGeometry(1, 12, 9));
      const crownFar = shadedCrown(new THREE.SphereGeometry(1, 7, 5));
      disposables.push(crownFar);
      // thân cây thon, loe nhẹ ở gốc (gốc toạ độ ở chân, cao 1)
      const trunk = new THREE.CylinderGeometry(0.11, 0.2, 1, 9);
      trunk.translate(0, 0.5, 0);
      // bồn cây: viền bê tông vuông (khung 4 cạnh) + đất bên trong
      const treePit = mergeBoxes([
        [0, 0.04, 0.46, 1, 0.08, 0.08],
        [0, 0.04, -0.46, 1, 0.08, 0.08],
        [0.46, 0.04, 0, 0.08, 0.08, 1],
        [-0.46, 0.04, 0, 0.08, 0.08, 1],
      ]);
      const soil = new THREE.BoxGeometry(1, 0.03, 1);
      soil.translate(0, 0.015, 0);
      // cột đèn kiểu đồ chơi: đế loe, thân thon có khoanh, cần cong vươn ra lòng đường (+Z), chụp đèn bầu dục
      const lampBody = lampBodyGeometry();
      const lampHead = new THREE.SphereGeometry(1, 9, 5);
      lampHead.scale(0.26, 0.1, 0.48);
      lampHead.translate(0, 7.82, 1.95);
      disposables.push(crown, trunk, treePit, soil, lampBody, lampHead);
      const push = (m: THREE.Object3D | null) => {
        if (m) meshes.push(m);
      };
      yield;

      // ---- Dãy nhà ống ----
      const B = {
        body: new Batch(),
        band: new Batch(),
        glass: new Batch(),
        shutter: new Batch(),
        slab: new Batch(),
        rail: new Batch(),
        plant: new Batch(),
        shop: new Batch(),
        goods: new Batch(),
        grille: new Batch(),
        awning: new Batch(),
        door: new Batch(),
        tank: new Batch(),
        roof: new Batch(),
        ac: new Batch(),
        signs: SHOP_SIGNS.map(() => new Batch()),
        signBack: new Batch(),
      };
      const base = new THREE.Matrix4();
      const r = new Rng(17);
      let nLot = 0;
      for (const l of kit.lots) {
        if (++nLot % 120 === 0) yield;
        lotBase(l.x, l.y, l.n, base);
        const H = l.floors * FLOOR_H;
        const W = l.width;
        B.body.add(place(base, 0, H / 2, -l.depth / 2, W - 0.06, H, l.depth), col.set(FACADE_COLORS[l.color]));
        const facade = col.clone();
        // sân thượng bê tông (minh họa): tấm mỏng phủ mặt mái, lùi 0,15 m để còn gờ tường
        B.roof.add(place(base, 0, H + 0.02, -l.depth / 2, W - 0.36, 0.06, l.depth - 0.3), col.set(LOT_ROOF[(l.color + l.shutter) % LOT_ROOF.length]));
        // gờ chia tầng + gờ mái
        for (let f = 1; f <= l.floors; f++)
          B.band.add(place(base, 0, f * FLOOR_H - 0.09, 0.06, W - 0.06, 0.18, 0.14), facade.clone().offsetHSL(0, -0.05, 0.08));
        // tầng trên: cửa sổ + cửa chớp, ban công, chậu cây
        const nWin = W >= 4.4 ? 2 : 1;
        for (let f = 1; f < l.floors; f++) {
          const y0 = f * FLOOR_H;
          const balcony = (l.balconies >> f) & 1;
          for (let k = 0; k < nWin; k++) {
            const lx = nWin === 2 ? (k === 0 ? -W / 4 : W / 4) : 0;
            const tall = balcony ? 2.25 : 1.45;
            const cy = y0 + (balcony ? 1.2 : 1.55);
            B.glass.add(place(base, lx, cy, 0.02, 1.0, tall, 0.05));
            col.set(SHUTTER_COLORS[l.shutter]);
            B.shutter.add(place(base, lx - 0.74, cy, 0.05, 0.46, tall, 0.06), col);
            B.shutter.add(place(base, lx + 0.74, cy, 0.05, 0.46, tall, 0.06), col);
          }
          if (balcony) {
            B.slab.add(place(base, 0, y0 + 0.07, 0.48, W - 0.3, 0.14, 0.96), facade.clone().offsetHSL(0, -0.08, 0.1));
            B.rail.add(place(base, 0, y0 + 0.6, 0.94, W - 0.3, 0.9, 0.05), col.set(r.next() < 0.5 ? "#F4F4F4" : "#2B2B2B"));
            if (r.next() < 0.55)
              B.plant.add(place(base, (r.next() - 0.5) * (W - 1.2), y0 + 0.42, 0.62, 0.45, 0.55, 0.45), col.set(r.next() < 0.7 ? "#3F8F3A" : "#C2185B"));
          }
          if (l.ac === f) B.ac.add(place(base, W / 2 - 0.62, y0 + 0.6, 0.2, 0.8, 0.55, 0.32));
        }
        // tầng trệt: cửa hàng (lòng cửa tối, cửa cuốn kéo nửa, mái hiên, biển hiệu) hoặc nhà ở (cửa gỗ)
        if (l.shop >= 0) {
          // lòng cửa hàng sáng màu ấm (cửa hàng đang mở) + quầy + 2 kệ hàng nhiều màu
          B.shop.add(place(base, 0, 1.4, 0.02, W - 0.6, 2.8, 0.04));
          B.goods.add(place(base, -W / 4, 0.5, 0.08, W / 2 - 0.5, 1.0, 0.12), col.set("#D9C7A8"));
          B.goods.add(place(base, W / 4, 1.35, 0.07, W / 2 - 0.7, 0.34, 0.1), col.set(GOODS[l.shop % GOODS.length]));
          B.goods.add(place(base, W / 4, 1.95, 0.07, W / 2 - 0.7, 0.34, 0.1), col.set(GOODS[(l.shop + 3) % GOODS.length]));
          B.grille.add(place(base, 0, 2.55, 0.05, W - 0.6, 0.5, 0.05));
          B.awning.add(place(base, 0, 2.95, 0.62, W - 0.1, 0.06, 1.3, 0.28), col.set(AWNING_COLORS[l.awning]));
          B.signBack.add(place(base, 0, 3.6, 0.07, W - 0.3, 0.8, 0.1));
          B.signs[l.shop].add(place(base, 0, 3.6, 0.125, W - 0.4, 0.72, 1));
        } else {
          B.door.add(place(base, W >= 4.4 ? -W / 4 : 0, 1.15, 0.03, 1.3, 2.3, 0.05));
          B.glass.add(place(base, W / 4 + 0.2, 1.6, 0.02, 1.0, 1.3, 0.05));
        }
        if (l.tank) B.tank.add(place(base, (r.next() - 0.5) * (W - 1.4), H + 0.65, -Math.min(l.depth * 0.5, 4), 1.0, 1.3, 1.0));
      }
      yield;
      const facadeMat = std({ color: "#FFFFFF" });
      push(B.body.build(box, facadeMat, shadows));
      // chi tiết nhỏ của mặt tiền (gờ tầng, cửa chớp, ban công, lan can, khung sắt, cửa, bồn nước, máy lạnh): chỉ vẽ trong
      // LOD_DETAIL m quanh camera – xa hơn vẫn còn thân nhà, cửa sổ, mái hiên, biển hiệu
      push(tagLod(B.band.build(box, facadeMat), "detail"));
      push(B.glass.build(box, std({ color: "#5C7184", roughness: 0.25, metalness: 0.3 })));
      push(tagLod(B.shutter.build(box, std({ color: "#FFFFFF" })), "detail"));
      push(tagLod(B.slab.build(box, facadeMat), "detail"));
      push(tagLod(B.rail.build(box, std({ color: "#FFFFFF", roughness: 0.5 })), "detail"));
      push(B.plant.build(box, std({ color: "#FFFFFF" })));
      push(B.shop.build(box, std({ color: "#8E7A63", roughness: 1 })));
      // quầy + kệ hàng: chỉ vẽ ở các ô gần camera (xa không nhìn rõ)
      push(tagLod(B.goods.build(box, std({ color: "#FFFFFF", roughness: 0.8 })), "near"));
      push(tagLod(B.grille.build(box, std({ color: "#9AA0A6", metalness: 0.4, roughness: 0.5 })), "detail"));
      push(B.awning.build(box, std({ color: "#FFFFFF" })));
      push(tagLod(B.door.build(box, std({ color: "#7A4E2D" })), "detail"));
      push(tagLod(B.tank.build(cyl, std({ color: "#D5DCE2", metalness: 0.6, roughness: 0.35 }), shadows), "detail"));
      push(B.roof.build(box, std({ color: "#FFFFFF", roughness: 0.95 })));
      push(tagLod(B.ac.build(box, std({ color: "#E6E6E6" })), "detail"));
      push(B.signBack.build(box, std({ color: "#3A3A3A" })));
      SHOP_SIGNS.forEach((text, i) => {
        const t = signTexture(text, SIGN_BG[i % SIGN_BG.length]);
        disposables.push(t);
        push(B.signs[i].build(plane, std({ map: t, roughness: 0.6 })));
      });

      yield;
      // ---- Nhà lớn, khối 3D (theo màu / vật liệu / độ cao OSM nếu có) + khối phía sau dãy mặt tiền ----
      const wallTex = windowWallTexture();
      const glassTex = glassTexture();
      const stoneTex = stoneTexture();
      disposables.push(wallTex, glassTex, stoneTex);
      const capMat = std({ vertexColors: true, color: "#FFFFFF" });
      const sideMats: Record<WallMaterial, THREE.Material> = {
        plaster: std({ vertexColors: true, map: wallTex }),
        glass: std({ vertexColors: true, map: glassTex, roughness: 0.25, metalness: 0.15 }),
        stone: std({ vertexColors: true, map: stoneTex, roughness: 0.7 }),
      };
      // gom nhà theo ô 100 m (tâm đường viền) – mỗi ô một khối gộp riêng để cắt bỏ khi ngoài tầm nhìn
      const byTile = new Map<string, BigBuilding[]>();
      for (const b of [...kit.bigs, ...kit.backs]) {
        const cx = b.pts.reduce((t, p) => t + p.x, 0) / b.pts.length;
        const cy = -b.pts.reduce((t, p) => t + p.y, 0) / b.pts.length;
        const k = `${Math.floor(cx / TILE)},${Math.floor(cy / TILE)}`;
        (byTile.get(k) ?? byTile.set(k, []).get(k)!).push(b);
      }
      for (const list of byTile.values()) {
        yield;
        const ext = extrudeSplit(list);
        for (const [geos, mat] of [
          [ext.caps, capMat],
          [ext.sides.plaster, sideMats.plaster],
          [ext.sides.glass, sideMats.glass],
          [ext.sides.stone, sideMats.stone],
        ] as const) {
          const g = merge([...geos]);
          if (!g) continue;
          g.computeBoundingSphere();
          disposables.push(g);
          const m = new THREE.Mesh(g, mat);
          m.castShadow = shadows;
          m.receiveShadow = true;
          meshes.push(m);
        }
      }

      yield;
      // ---- Sân thượng nhà mái bằng (minh họa): tum cầu thang + bồn nước inox trên chân đỡ ----
      const RT = { tum: new Batch(), tank: new Batch(), stand: new Batch() };
      for (const t of kit.rooftops) {
        base.makeRotationY(t.a);
        base.setPosition(t.x, t.z, -t.y);
        if (t.kind === "tum") RT.tum.add(place(base, 0, 1.3, 0, 3.0, 2.6, 2.6), col.set(t.color));
        else {
          RT.stand.add(place(base, 0, 0.25, 0, 1.3, 0.5, 1.1));
          RT.tank.add(place(base, 0, 1.15, 0, 1.0, 1.3, 1.0));
        }
      }
      push(RT.tum.build(box, std({ color: "#FFFFFF" }), shadows));
      push(RT.stand.build(box, std({ color: "#6E6A62", roughness: 0.7 })));
      push(RT.tank.build(cyl, std({ color: "#D5DCE2", metalness: 0.6, roughness: 0.35 }), shadows));

      yield;
      // ---- Mái dốc: chỉ nhà có roof:shape trong dữ liệu ----
      if (kit.pitched.length) {
        const g = pitchedRoofs(kit.pitched);
        disposables.push(g);
        const m = new THREE.Mesh(g, std({ vertexColors: true, roughness: 0.8 }));
        m.castShadow = shadows;
        m.receiveShadow = true;
        meshes.push(m);
      }

      yield;
      // ---- Cột: lưới điện ngầm → cột đèn chiếu sáng bằng thép (không xà, không dây); lưới điện nổi → cột điện bê tông,
      //      xà, cuộn cáp, đèn cách cột ----
      const P = { pole: new Batch(), arm: new Batch(), lampArm: new Batch(), lamp: new Batch(), coil: new Batch(), body: new Batch(), head: new Batch() };
      const overhead = kit.power === "overhead";
      for (const p of kit.poles) {
        lotBase(p.x, p.y, p.toRoad, base);
        if (overhead) {
          P.pole.add(place(base, 0, 4.25, 0, 1, 8.5, 1));
          P.arm.add(place(base, 0, 6.9, 0, 1.6, 0.12, 0.12));
          P.arm.add(place(base, 0, 6.3, 0, 1.2, 0.1, 0.1));
          if (r.next() < 0.55) P.coil.add(place(base, 0.05, 5.6, 0.25, 0.55, 0.55, 0.55));
          if (p.lamp) {
            P.lampArm.add(place(base, 0, 7.4, 1.1, 0.07, 0.07, 2.2));
            P.lamp.add(place(base, 0, 7.32, 2.2, 0.32, 0.12, 0.55));
          }
        } else {
          // cột đèn thép thon: thân 8 m, cần cong vươn ra lòng đường ~2 m (một khối gộp sẵn)
          P.body.add(place(base, 0, 0, 0, 1, 1, 1));
          P.head.add(place(base, 0, 0, 0, 1, 1, 1));
        }
      }
      push(P.pole.build(pole, std(overhead ? { color: "#A7A49C" } : { color: "#5E6B66", metalness: 0.35, roughness: 0.55 }), shadows));
      push(P.arm.build(box, std({ color: "#6E6A62" })));
      push(P.lampArm.build(box, std({ color: "#5C6066", metalness: 0.4 })));
      push(P.lamp.build(box, std({ color: "#F5F1E0", emissive: "#FFF4C2", emissiveIntensity: 0.25 })));
      push(P.body.build(lampBody, std({ color: "#5E6B66", metalness: 0.3, roughness: 0.5 }), shadows));
      push(P.head.build(lampHead, std({ color: "#F5F1E0", emissive: "#FFF4C2", emissiveIntensity: 0.3, roughness: 0.3 })));
      const torus = new THREE.TorusGeometry(0.35, 0.09, 6, 14);
      disposables.push(torus);
      push(P.coil.build(torus, std({ color: "#1C1C1C" })));

      yield;
      // ---- Dây điện võng (một LineSegments) ----
      const wpts: number[] = [];
      for (const w of kit.wires) {
        const N = 10;
        let px = w.a.x;
        let py = w.a.z;
        let pz = -w.a.y;
        for (let i = 1; i <= N; i++) {
          const t = i / N;
          const x = w.a.x + (w.b.x - w.a.x) * t;
          const y = w.a.y + (w.b.y - w.a.y) * t;
          const z = w.a.z + (w.b.z - w.a.z) * t - 4 * w.sag * t * (1 - t);
          wpts.push(px, py, pz, x, z, -y);
          px = x;
          py = z;
          pz = -y;
        }
      }
      if (wpts.length) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(wpts), 3));
        const m = new THREE.LineBasicMaterial({ color: "#1A1A1A" });
        disposables.push(g, m);
        meshes.push(new THREE.LineSegments(g, m));
      }

      // ---- Cây vỉa hè kiểu đồ chơi: thân xám thon, tán tròn mượt nhiều khối (sáng trên – tối dưới), tán rộng hơi vươn ra
      //      lòng đường; bồn cây vuông có viền bê tông ----
      const T = { trunk: new Batch(), crown: new Batch(), pit: new Batch(), soil: new Batch() };
      const GREENS = ["#5DAA45", "#4E9A3F", "#6BB04A", "#47913C", "#79B84E"];
      yield;
      for (let i = 0; i < layout.trees.length; i++) {
        const t = layout.trees[i];
        if (i % 300 === 299) yield;
        const tr = new Rng(1000 + i);
        const s = t.s * 1.1;
        // bồn cây 1,2 m quanh gốc (cây vỉa hè; cây công viên mọc thẳng trên cỏ)
        if (t.pit) {
          base.makeRotationY(t.r);
          base.setPosition(t.x, 0.16, -t.y);
          T.pit.add(place(base, 0, 0, 0, 1.2, 1, 1.2));
          T.soil.add(place(base, 0, 0.01, 0, 1.0, 1, 1.0));
        }
        base.makeTranslation(t.x, 0, -t.y);
        T.trunk.add(place(base, 0, 0, 0, s, 4.6 * s, s), col.set(tr.next() < 0.5 ? "#8C8A84" : "#7D7B76"));
        // tán: khối chính + 4–6 khối vây quanh, tâm tán lệch 0,7 m về phía lòng đường
        const lean = t.pit ? 0.7 : 0.2;
        const lx = Math.cos(t.r) * lean * s;
        const lz = -Math.sin(t.r) * lean * s;
        const top = 5.4 * s;
        col.set(GREENS[tr.int(GREENS.length)]);
        T.crown.add(place(base, lx, top + 0.6 * s, lz, 2.3 * s, 1.9 * s, 2.3 * s), col);
        const nBall = 4 + tr.int(3);
        for (let k = 0; k < nBall; k++) {
          const ang = (k / nBall) * Math.PI * 2 + tr.range(0, 1);
          const rr = tr.range(1.5, 2.1) * s;
          const sz = tr.range(1.25, 1.65) * s;
          col.set(GREENS[tr.int(GREENS.length)]);
          T.crown.add(place(base, lx + Math.cos(ang) * rr, top + tr.range(-0.3, 0.7) * s, lz + Math.sin(ang) * rr, sz, sz * 0.85, sz), col);
        }
      }
      yield;
      push(T.pit.build(treePit, std({ color: "#BDB7AA" })));
      push(T.soil.build(soil, std({ color: "#6E5843", roughness: 1 })));
      push(T.trunk.build(trunk, std({ color: "#FFFFFF" }), shadows));
      const crownMat = std({ color: "#FFFFFF", vertexColors: true, roughness: 0.85 });
      push(tagLod(T.crown.build(crown, crownMat, shadows), "near"));
      push(tagLod(T.crown.build(crownFar, crownMat, shadows), "far"));

      yield;
      // ---- Bó vỉa (mép vỉa hè cao 15 cm) ----
      const C = new Batch();
      for (const e of rn.edges) {
        for (const side of [-1, 1]) {
          const line = offsetPolyline(e.pts, side < 0 ? -(e.left + 0.12) : e.right + 0.12);
          for (let i = 1; i < line.length; i++) {
            const a = line[i - 1];
            const b = line[i];
            const L = Math.hypot(b.x - a.x, b.y - a.y);
            if (L < 0.05) continue;
            base.makeRotationY(Math.atan2(b.y - a.y, b.x - a.x));
            base.setPosition((a.x + b.x) / 2, 0.08, -(a.y + b.y) / 2);
            C.add(place(base, 0, 0, 0, L + 0.02, 0.16, 0.24));
          }
        }
      }
      push(C.build(box, std({ color: "#C9C2B3" })));

      yield;
      // ---- Băng rôn ngang đường ----
      for (const bn of kit.banners) {
        const len = Math.hypot(bn.b.x - bn.a.x, bn.b.y - bn.a.y);
        const t = bannerTexture(bn.text);
        // hai mặt quay lưng vào nhau, mỗi mặt chỉ vẽ phía trước → nhìn từ hướng nào chữ cũng đúng chiều (không bị ngược)
        const m = std({ map: t, roughness: 0.8 });
        disposables.push(t);
        for (const flip of [0, Math.PI]) {
          const mesh = new THREE.Mesh(plane, m);
          mesh.position.set((bn.a.x + bn.b.x) / 2, 5.6, -(bn.a.y + bn.b.y) / 2);
          mesh.rotation.y = Math.atan2(bn.b.y - bn.a.y, bn.b.x - bn.a.x) + flip;
          mesh.scale.set(len * 0.82, 0.9, 1);
          mesh.translateZ(flip ? 0.01 : -0.01);
          meshes.push(mesh);
        }
      }
    }
    // Cắt bỏ theo khoảng cách: khối / ô ở xa hơn tầm nhìn (sương mù che từ ~260 m) thì không vẽ
    const cull: { o: THREE.Object3D; c: THREE.Vector3; r: number; lod?: Lod }[] = [];
    return { meshes, disposables, cull, it: steps(), added: 0, done: false };
  }, [kit, layout, rn, shadows]);

  useEffect(
    () => () => {
      job.it.return();
      job.meshes.forEach((m) => m.removeFromParent());
      job.disposables.forEach((d) => d.dispose());
    },
    [job],
  );
  const group = useRef<THREE.Group>(null);
  const builtRef = useRef(onBuilt);
  builtRef.current = onBuilt;
  useFrame(({ camera }) => {
    const g = group.current;
    if (!job.done && g) {
      const t0 = performance.now();
      while (performance.now() - t0 < BUILD_BUDGET) {
        if (job.it.next().done) {
          job.done = true;
          break;
        }
      }
      for (; job.added < job.meshes.length; job.added++) {
        const m = job.meshes[job.added];
        g.add(m);
        m.traverse((o) => {
          const geo = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
          const im = o as THREE.InstancedMesh;
          const sphere = im.isInstancedMesh ? im.boundingSphere : geo?.boundingSphere;
          if (sphere) job.cull.push({ o, c: sphere.center.clone(), r: sphere.radius, lod: o.userData.lod });
        });
      }
      if (job.done) builtRef.current?.();
    }
    const far = low ? VIEW_DIST_LOW : VIEW_DIST;
    for (const it of job.cull) {
      const d = camera.position.distanceTo(it.c) - it.r;
      it.o.visible = d < far && (it.lod === undefined || (it.lod === "detail" ? d < LOD_DETAIL : (it.lod === "near") === d < LOD_NEAR));
    }
  });
  // Codex — bắt đầu: tên ổn định để camera dò đúng các vật thể phố thật đang được render.
  return <group ref={group} name="journey-street-kit" />;
  // Codex — kết thúc: mốc raycast cho camera góc nhìn ba.
}

/**
 * Nhãn tên công trình (tên lấy từ OSM) trên nóc nhà – luôn vẽ đè lên trên, chỉ hiện khi học sinh ở gần (≤ 110 m) cho đỡ
 * rối mắt. Giúp học sinh nhận ra chỗ quen (vd. "Vincom Center Đồng Khởi").
 */
export function LandmarkLabels({ kit, player }: { kit: StreetKit; player: { x: number; y: number } }) {
  const group = useRef<THREE.Group>(null);
  const built = useMemo(() => {
    const items = kit.landmarks.map((lm) => {
      const t = labelTexture(lm.name);
      // cỡ chữ cố định trên màn hình (không nhỏ dần theo khoảng cách): cao ~3,5 % chiều cao khung hình
      const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, fog: false, sizeAttenuation: false });
      const sp = new THREE.Sprite(m);
      const img = t.image as HTMLCanvasElement;
      const hgt = 0.04;
      sp.scale.set((hgt * img.width) / img.height, hgt, 1);
      sp.position.set(lm.x, lm.z, -lm.y);
      sp.renderOrder = 20;
      return { sp, t, m, lm };
    });
    return items;
  }, [kit]);
  useEffect(() => () => built.forEach((b) => (b.t.dispose(), b.m.dispose())), [built]);
  useFrame(() => {
    for (const b of built) b.sp.visible = Math.hypot(b.lm.x - player.x, b.lm.y - player.y) < 110;
  });
  return (
    <group ref={group}>
      {built.map((b, i) => (
        <primitive key={i} object={b.sp} />
      ))}
    </group>
  );
}
