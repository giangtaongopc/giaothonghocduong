// Vẽ "Bộ đồ họa phố Việt": dãy nhà ống (mặt tiền, cửa sổ, cửa chớp, ban công, mái hiên, biển hiệu, bồn nước, máy lạnh),
// nhà lớn có cửa sổ, cột đèn chiếu sáng (lưới điện ngầm) hoặc cột điện + dây (lưới điện nổi), cây tán tròn, bó vỉa,
// băng rôn.
// Mỗi loại chi tiết là MỘT InstancedMesh (vài chục lệnh vẽ cho cả khu phố) – nhẹ cho điện thoại.

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { offsetPolyline } from "@/game/traffic/network";
import { Rng } from "@/game/logic/random";
import { AWNING_COLORS, FACADE_COLORS, FLOOR_H, SHOP_SIGNS, SHUTTER_COLORS, type BigBuilding, type StreetKit, type WallMaterial } from "../kit/frontage";
import { bannerTexture, glassTexture, labelTexture, signTexture, stoneTexture, windowWallTexture } from "../kit/textures";
import type { MapLayout } from "../layout";
import type { RoadNet } from "../roadnet";

/** Một ô ảnh vật liệu tương ứng bao nhiêu mét (ngang, cao). */
const UV_SCALE: Record<WallMaterial, [number, number]> = { glass: [3, FLOOR_H], stone: [3, FLOOR_H], plaster: [4, FLOOR_H] };

const SIGN_BG = ["#C8102E", "#1F4E8C", "#0B7A45", "#B5651D", "#5A2A82", "#D4A017", "#2C3E50", "#AD1457", "#00796B", "#E65100"];

/** Cạnh ô chia khu phố (m): mỗi ô một InstancedMesh riêng → máy bỏ qua ô ngoài khung nhìn / ở quá xa. 140 m: cân bằng số lệnh vẽ và phần cắt bỏ. */
const TILE = 140;
/** Tầm vẽ (m) – xa hơn thì sương mù đã che gần hết. */
const VIEW_DIST = 240;
/** Tầm vẽ khi máy yếu (tự hạ đồ họa). */
const VIEW_DIST_LOW = 150;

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
      } else caps.push(part);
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

interface Props {
  kit: StreetKit;
  layout: MapLayout;
  rn: RoadNet;
  /** Bóng đổ (máy đủ mạnh). */
  shadows: boolean;
  /** Máy yếu: tầm vẽ ngắn hơn. */
  low?: boolean;
}

export function StreetKitView({ kit, layout, rn, shadows, low = false }: Props) {
  const built = useMemo(() => {
    const disposables: { dispose(): void }[] = [];
    const meshes: THREE.Object3D[] = [];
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
    const push = (m: THREE.Object3D | null) => {
      if (m) meshes.push(m);
    };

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
      grille: new Batch(),
      awning: new Batch(),
      door: new Batch(),
      tank: new Batch(),
      ac: new Batch(),
      signs: SHOP_SIGNS.map(() => new Batch()),
      signBack: new Batch(),
    };
    const base = new THREE.Matrix4();
    const r = new Rng(17);
    for (const l of kit.lots) {
      lotBase(l.x, l.y, l.n, base);
      const H = l.floors * FLOOR_H;
      const W = l.width;
      B.body.add(place(base, 0, H / 2, -l.depth / 2, W - 0.06, H, l.depth), col.set(FACADE_COLORS[l.color]));
      const facade = col.clone();
      // gờ chia tầng + gờ mái
      for (let f = 1; f <= l.floors; f++) B.band.add(place(base, 0, f * FLOOR_H - 0.09, 0.06, W - 0.06, 0.18, 0.14), facade.clone().offsetHSL(0, -0.05, 0.08));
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
        B.shop.add(place(base, 0, 1.4, 0.02, W - 0.6, 2.8, 0.04));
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
    const facadeMat = std({ color: "#FFFFFF" });
    push(B.body.build(box, facadeMat, shadows));
    push(B.band.build(box, facadeMat));
    push(B.glass.build(box, std({ color: "#5C7184", roughness: 0.25, metalness: 0.3 })));
    push(B.shutter.build(box, std({ color: "#FFFFFF" })));
    push(B.slab.build(box, facadeMat));
    push(B.rail.build(box, std({ color: "#FFFFFF", roughness: 0.5 })));
    push(B.plant.build(box, std({ color: "#FFFFFF" })));
    push(B.shop.build(box, std({ color: "#2A2622", roughness: 1 })));
    push(B.grille.build(box, std({ color: "#9AA0A6", metalness: 0.4, roughness: 0.5 })));
    push(B.awning.build(box, std({ color: "#FFFFFF" })));
    push(B.door.build(box, std({ color: "#7A4E2D" })));
    push(B.tank.build(cyl, std({ color: "#D5DCE2", metalness: 0.6, roughness: 0.35 }), shadows));
    push(B.ac.build(box, std({ color: "#E6E6E6" })));
    push(B.signBack.build(box, std({ color: "#3A3A3A" })));
    SHOP_SIGNS.forEach((text, i) => {
      const t = signTexture(text, SIGN_BG[i % SIGN_BG.length]);
      disposables.push(t);
      push(B.signs[i].build(plane, std({ map: t, roughness: 0.6 })));
    });

    // ---- Nhà lớn, khối 3D (theo màu / vật liệu / độ cao OSM nếu có) + khối phía sau dãy mặt tiền ----
    const wallTex = windowWallTexture();
    const glassTex = glassTexture();
    const stoneTex = stoneTexture();
    disposables.push(wallTex, glassTex, stoneTex);
    const capMat = std({ vertexColors: true, color: "#E8E2D6" });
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

    // ---- Cột: lưới điện ngầm → cột đèn chiếu sáng bằng thép (không xà, không dây); lưới điện nổi → cột điện bê tông,
    //      xà, cuộn cáp, đèn cách cột ----
    const P = { pole: new Batch(), arm: new Batch(), lampArm: new Batch(), lamp: new Batch(), coil: new Batch() };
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
        // cột đèn thép thon: thân 8 m, cần vươn ra lòng đường 1,8 m
        P.pole.add(place(base, 0, 4.0, 0, 0.62, 8.0, 0.62));
        P.lampArm.add(place(base, 0, 7.95, 0.9, 0.07, 0.07, 1.8));
        P.lamp.add(place(base, 0, 7.88, 1.85, 0.3, 0.12, 0.62));
      }
    }
    push(P.pole.build(pole, std(overhead ? { color: "#A7A49C" } : { color: "#5E6B66", metalness: 0.35, roughness: 0.55 }), shadows));
    push(P.arm.build(box, std({ color: "#6E6A62" })));
    push(P.lampArm.build(box, std({ color: "#5C6066", metalness: 0.4 })));
    push(P.lamp.build(box, std({ color: "#F5F1E0", emissive: "#FFF4C2", emissiveIntensity: 0.25 })));
    const torus = new THREE.TorusGeometry(0.35, 0.09, 6, 14);
    disposables.push(torus);
    push(P.coil.build(torus, std({ color: "#1C1C1C" })));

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

    // ---- Cây tán tròn nhiều tầng: lá xanh, thân xám ----
    const T = { trunk: new Batch(), crown: new Batch() };
    const GREENS = ["#4E9A3F", "#5DAA45", "#3F8735", "#6BB04A", "#47913C"];
    layout.trees.forEach((t, i) => {
      const tr = new Rng(1000 + i);
      const s = t.s * 1.15;
      base.makeTranslation(t.x, 0, -t.y);
      T.trunk.add(place(base, 0, 2.4 * s, 0, 0.34 * s, 4.8 * s, 0.34 * s), col.set(tr.next() < 0.5 ? "#8C8A84" : "#7D7B76"));
      const nBall = 3 + tr.int(3);
      for (let k = 0; k < nBall; k++) {
        const a = (k / nBall) * Math.PI * 2 + tr.range(0, 1);
        const rr = k === 0 ? 0 : tr.range(0.7, 1.3) * s;
        const sz = (k === 0 ? 1.7 : tr.range(1.0, 1.4)) * s;
        col.set(GREENS[tr.int(GREENS.length)]);
        T.crown.add(place(base, Math.cos(a) * rr, (k === 0 ? 5.6 : tr.range(4.9, 6.1)) * s, Math.sin(a) * rr, sz, sz * 0.85, sz), col);
      }
    });
    push(T.trunk.build(cyl, std({ color: "#FFFFFF" }), shadows));
    push(T.crown.build(ball, std({ color: "#FFFFFF", flatShading: true, roughness: 0.9 }), shadows));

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

    // ---- Băng rôn ngang đường ----
    for (const bn of kit.banners) {
      const len = Math.hypot(bn.b.x - bn.a.x, bn.b.y - bn.a.y);
      const t = bannerTexture(bn.text);
      const m = std({ map: t, side: THREE.DoubleSide, roughness: 0.8 });
      disposables.push(t);
      const mesh = new THREE.Mesh(plane, m);
      mesh.position.set((bn.a.x + bn.b.x) / 2, 5.6, -(bn.a.y + bn.b.y) / 2);
      mesh.rotation.y = Math.atan2(bn.b.y - bn.a.y, bn.b.x - bn.a.x);
      mesh.scale.set(len * 0.82, 0.9, 1);
      meshes.push(mesh);
    }
    return { meshes, disposables };
  }, [kit, layout, rn, shadows]);

  useEffect(() => () => built.disposables.forEach((d) => d.dispose()), [built]);
  // Cắt bỏ theo khoảng cách: khối / ô ở xa hơn tầm nhìn (sương mù che từ ~260 m) thì không vẽ
  const cull = useMemo(() => {
    const list: { o: THREE.Object3D; c: THREE.Vector3; r: number }[] = [];
    for (const m of built.meshes)
      m.traverse((o) => {
        const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
        const im = o as THREE.InstancedMesh;
        const sphere = im.isInstancedMesh ? im.boundingSphere : g?.boundingSphere;
        if (sphere) list.push({ o, c: sphere.center.clone(), r: sphere.radius });
      });
    return list;
  }, [built]);
  useFrame(({ camera }) => {
    const far = low ? VIEW_DIST_LOW : VIEW_DIST;
    for (const it of cull) it.o.visible = camera.position.distanceTo(it.c) - it.r < far;
  });
  return (
    <>
      {built.meshes.map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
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
