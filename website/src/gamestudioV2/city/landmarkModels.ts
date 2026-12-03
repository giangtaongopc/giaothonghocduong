/**
 * THÀNH PHỐ GĐ4 – mô hình hoạt hình các toà biểu tượng + khuôn viên trường Trần Đại Nghĩa, dựng bằng khối hình học
 * (không tải mô hình ngoài, không có vấn đề bản quyền). Mỗi toà gộp thành tối đa 2 lưới (mờ + kính) bằng màu đỉnh.
 *
 * Quy ước cục bộ: mặt tiền quay +Z, bề ngang mặt tiền theo X (w), chiều sâu theo Z (d), đáy y = 0, tâm mặt bằng ở gốc.
 * Đây là MINH HỌA giữ nét nhận diện (tháp đôi gạch đỏ Nhà thờ, mặt tiền vàng + đồng hồ Bưu điện, vòm Nhà hát,
 * búp sen + sân đỗ trực thăng Bitexco, các ống tầng bậc Landmark 81…), không phải bản sao kiến trúc.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cartoonFacadeTexture } from "../environment/textures";
import type { P2 } from "../world/mapData";
import type { LandmarkKey, SchoolLayout } from "./landmarks";

type Mat = "matte" | "glass";
interface Opt {
  rotY?: number;
  mat?: Mat;
}

/** Bộ ghép khối: thêm từng khối có màu, cuối cùng gộp theo loại vật liệu. */
export class Kit {
  private parts: { g: THREE.BufferGeometry; c: THREE.Color; mat: Mat }[] = [];

  add(g: THREE.BufferGeometry, color: string, x = 0, y = 0, z = 0, o: Opt = {}) {
    const n = g.index ? g.toNonIndexed() : g;
    if (n !== g) g.dispose();
    if (o.rotY) n.rotateY(o.rotY);
    n.translate(x, y, z);
    for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal") n.deleteAttribute(k);
    this.parts.push({ g: n, c: new THREE.Color(color), mat: o.mat ?? "matte" });
    return this;
  }
  /** hộp đáy tại y */
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: string, o?: Opt) {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    return this.add(g, color, x, y, z, o);
  }
  cyl(rt: number, rb: number, h: number, x: number, y: number, z: number, color: string, seg = 16, o?: Opt) {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.translate(0, h / 2, 0);
    return this.add(g, color, x, y, z, o);
  }
  /** chóp (seg = 4 → chóp vuông thẳng cạnh) */
  cone(r: number, h: number, x: number, y: number, z: number, color: string, seg = 4, o?: Opt) {
    const g = new THREE.ConeGeometry(r, h, seg);
    if (seg === 4) g.rotateY(Math.PI / 4);
    g.translate(0, h / 2, 0);
    return this.add(g, color, x, y, z, o);
  }
  sphere(r: number, x: number, y: number, z: number, color: string, o?: Opt & { half?: boolean }) {
    const g = new THREE.SphereGeometry(r, 16, 10, 0, Math.PI * 2, 0, o?.half ? Math.PI / 2 : Math.PI);
    return this.add(g, color, x, y, z, o);
  }
  /** ô vòm: chữ nhật + nửa tròn trên, dày `depth` theo Z (quay bằng rotY), đáy tại y */
  arch(w: number, h: number, depth: number, x: number, y: number, z: number, color: string, o?: Opt) {
    const r = w / 2;
    const rect = Math.max(0, h - r);
    const s = new THREE.Shape();
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    s.lineTo(r, rect);
    s.absarc(0, rect, r, 0, Math.PI, false);
    s.lineTo(-r, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 });
    g.translate(0, 0, -depth / 2);
    return this.add(g, color, x, y, z, o);
  }
  /** mái dốc hai mái: tam giác rộng w cao h, chạy dài `len` theo Z */
  gable(w: number, h: number, len: number, x: number, y: number, z: number, color: string, o?: Opt) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(0, h);
    s.lineTo(-w / 2, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false });
    g.translate(0, 0, -len / 2);
    return this.add(g, color, x, y, z, o);
  }
  /** mái vòm cong (nửa trụ) chạy dọc X (axis "x") hoặc Z, dẹt theo `flat` */
  barrel(r: number, len: number, x: number, y: number, z: number, color: string, axis: "x" | "z" = "x", flat = 1, o?: Opt) {
    const g = new THREE.CylinderGeometry(r, r, len, 20, 1, false, 0, Math.PI);
    g.rotateZ(Math.PI / 2);
    g.scale(1, flat, 1);
    if (axis === "z") g.rotateY(Math.PI / 2);
    return this.add(g, color, x, y, z, o);
  }
  /** đĩa tròn đứng, mặt quay +Z (đồng hồ, cửa sổ hoa hồng) */
  disc(r: number, x: number, y: number, z: number, color: string, o?: Opt) {
    const g = new THREE.CylinderGeometry(r, r, 0.2, 24);
    g.rotateX(Math.PI / 2);
    return this.add(g, color, x, y, z, o);
  }
  /** hàng ô vòm dọc mặt (theo X cục bộ của mặt), bỏ các ô rơi vào khoảng [skip0, skip1] */
  archRow(
    from: number,
    to: number,
    step: number,
    w: number,
    h: number,
    y: number,
    z: number,
    color: string,
    o: Opt & { skip?: [number, number]; frame?: string; at?: P2 } = {},
  ) {
    for (let t = from; t <= to + 1e-6; t += step) {
      if (o.skip && t > o.skip[0] && t < o.skip[1]) continue;
      const rot = o.rotY ?? 0;
      const px = t * Math.cos(rot) + z * Math.sin(rot) + (o.at?.[0] ?? 0);
      const pz = -t * Math.sin(rot) + z * Math.cos(rot) + (o.at?.[1] ?? 0);
      if (o.frame) this.arch(w + 0.7, h + 0.4, 0.3, px, y - 0.2, pz, o.frame, { rotY: rot });
      const f = o.frame ? 0.18 : 0;
      this.arch(w, h, 0.35, px + Math.sin(rot) * f, y, pz + Math.cos(rot) * f, color, { rotY: rot, mat: o.mat });
    }
    return this;
  }

  build(mats: LandmarkMaterials, shadows = true): THREE.Group {
    const group = new THREE.Group();
    for (const kind of ["matte", "glass"] as const) {
      const list = this.parts.filter((p) => p.mat === kind);
      if (!list.length) continue;
      for (const p of list) {
        const n = p.g.getAttribute("position").count;
        const col = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) col.set([p.c.r, p.c.g, p.c.b], i * 3);
        p.g.setAttribute("color", new THREE.BufferAttribute(col, 3));
        if (kind === "glass") {
          // UV theo mét: u dọc mặt kính, v theo độ cao → texture vạch sàn 3,9 m
          const pos = p.g.getAttribute("position");
          const nor = p.g.getAttribute("normal");
          const uv = new Float32Array(n * 2);
          for (let i = 0; i < n; i++) {
            const side = Math.abs(nor.getZ(i)) > Math.abs(nor.getX(i)) ? pos.getX(i) : pos.getZ(i);
            uv[i * 2] = side / 3.2;
            uv[i * 2 + 1] = pos.getY(i) / 3.9;
          }
          p.g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        }
      }
      const merged = mergeGeometries(
        list.map((p) => p.g),
        false,
      )!;
      list.forEach((p) => p.g.dispose());
      const mesh = new THREE.Mesh(merged, kind === "glass" ? mats.glass : mats.matte);
      mesh.castShadow = shadows;
      mesh.receiveShadow = shadows;
      group.add(mesh);
    }
    this.parts = [];
    return group;
  }
}

export interface LandmarkMaterials {
  matte: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  dispose: () => void;
}

/** Texture kính: nền trắng (nhân màu đỉnh), vạch sàn sẫm + đố dọc mảnh. */
function glassLines(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 64);
  grad.addColorStop(0, "#FFFFFF");
  grad.addColorStop(1, "#DDE6EE");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  g.fillStyle = "rgba(40,60,80,0.45)";
  g.fillRect(0, 56, 64, 8);
  g.fillStyle = "rgba(40,60,80,0.18)";
  g.fillRect(0, 0, 3, 56);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export function makeLandmarkMaterials(): LandmarkMaterials {
  const tex = glassLines();
  const matte = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, map: tex, roughness: 0.28, metalness: 0.35 });
  return {
    matte,
    glass,
    dispose: () => {
      matte.dispose();
      glass.dispose();
      tex.dispose();
    },
  };
}

/* ----------------------------------------------------------------------------------------------- các toà */

const C = {
  cream: "#F4EAD8",
  white: "#FFFDF7",
  trim: "#FFF6E6",
  glassDark: "#4F7290",
  slate: "#6F7D8C",
  gold: "#E2B65A",
  brick: "#B85A43",
  brickDark: "#9C4A37",
  spire: "#5E6A78",
  yellow: "#F0C96B",
  green: "#47705F",
  stone: "#DCD6CB",
  steel: "#C9D3DB",
};

function opera(k: Kit, w: number, d: number, H: number) {
  const bw = w * 0.92;
  const bd = d * 0.9;
  const bz = -d * 0.05;
  const fz = bz + bd / 2;
  const bodyH = H * 0.62;
  k.box(bw, bodyH, bd, 0, 0, bz, C.cream);
  k.box(bw + 0.8, 0.8, bd + 0.8, 0, bodyH, bz, C.white);
  k.box(bw + 0.6, 1.1, bd + 0.6, 0, 0, bz, C.stone);
  const P = Math.min(26, w * 0.4);
  const half = bw / 2 - 2;
  // cánh hai bên: hai tầng ô vòm
  k.archRow(-half, half, 4.6, 2.4, 5.2, 1.6, fz + 0.1, C.glassDark, { skip: [-P / 2 - 1, P / 2 + 1], frame: C.white });
  k.archRow(-half, half, 4.6, 2.0, 3.8, bodyH * 0.58, fz + 0.1, C.glassDark, { skip: [-P / 2 - 1, P / 2 + 1], frame: C.white });
  for (const s of [-1, 1])
    k.archRow(-bd / 2 + 3, bd / 2 - 3, 4.6, 2.2, 4.6, 2, bw / 2 + 0.1, C.glassDark, { rotY: (s * Math.PI) / 2, frame: C.white, at: [0, bz] });
  // khối cửa chính nhô ra
  const pz = fz + 2.5;
  const pH = H * 0.73;
  k.box(P, pH, 5, 0, 0, pz, C.cream);
  k.box(P + 1, 0.9, 5.8, 0, pH, pz, C.white);
  const pf = pz + 2.5;
  for (const t of [-P / 3, 0, P / 3]) {
    k.arch(P / 3 - 2.4, 9.5, 0.35, t, 0.6, pf + 0.1, C.white);
    k.arch(P / 3 - 3.6, 8.8, 0.4, t, 0.6, pf + 0.3, C.glassDark);
  }
  k.arch(7.4, 7.6, 0.35, 0, 11.4, pf + 0.1, C.white);
  k.arch(6.2, 7, 0.4, 0, 11.6, pf + 0.3, C.glassDark);
  for (const s of [-1, 1]) {
    k.arch(3.2, 5.2, 0.4, s * (P / 2 - 4.2), 11.8, pf + 0.2, C.glassDark, {});
    // tượng hai bên cửa tầng trên (minh họa)
    k.box(1.6, 1, 1.4, s * (P / 2 - 1.4), 11.2, pf + 0.6, C.white);
    k.cyl(0.45, 0.6, 2.4, s * (P / 2 - 1.4), 12.2, pf + 0.6, C.white, 10);
    k.sphere(0.45, s * (P / 2 - 1.4), 15, pf + 0.6, C.white);
  }
  // vòm đỉnh mặt tiền
  const r = Math.max(4, H - pH - 0.9);
  k.arch(2 * r, r, 1.4, 0, pH + 0.9, pf - 1, C.cream);
  k.arch(2 * r + 1, r + 0.5, 1, 0, pH + 0.9, pf - 1.4, C.white);
  k.disc(r * 0.42, 0, pH + 0.9 + r * 0.42, pf - 0.2, C.gold);
  // mái vòm phía sau
  k.barrel(bd * 0.4, bw * 0.86, 0, bodyH + 0.8, bz - 1, C.slate, "x", 0.42);
}

function postOffice(k: Kit, w: number, d: number, H: number) {
  const bw = w * 0.96;
  const bd = d * 0.92;
  const fz = bd / 2;
  const bodyH = H - 2;
  k.box(bw + 0.4, 1.1, bd + 0.4, 0, 0, 0, C.stone);
  k.box(bw, bodyH, bd, 0, 0, 0, C.yellow);
  k.box(bw + 0.8, 0.9, bd + 0.8, 0, bodyH, 0, C.trim);
  k.box(bw - 1, 0.4, bd - 1, 0, bodyH + 0.9, 0, "#B9B2A6");
  // mái vòm sảnh chính chạy dọc chiều sâu
  k.barrel(bw * 0.2, bd * 0.82, 0, bodyH + 0.9, -1, "#5E6B66", "z", 0.55);
  const P = bw * 0.22;
  const pH = H + 3.5;
  k.box(P, pH, 3, 0, 0, fz + 1.5, C.yellow);
  k.box(P + 0.8, 0.9, 3.6, 0, pH, fz + 1.5, C.trim);
  k.arch(P * 0.55 + 0.8, 11, 0.35, 0, 1.2, fz + 3.1, C.trim);
  k.arch(P * 0.55, 10.4, 0.4, 0, 1.3, fz + 3.3, C.green);
  // đồng hồ giữa mặt tiền
  const cy = pH - 2.6;
  k.disc(2, 0, cy, fz + 3.15, C.trim);
  k.disc(1.6, 0, cy, fz + 3.3, "#FFFFFF");
  k.box(0.18, 1.1, 0.1, 0, cy, fz + 3.42, "#2D3440");
  k.box(0.9, 0.18, 0.1, 0.4, cy, fz + 3.42, "#2D3440");
  k.arch(P * 0.6, P * 0.3, 1.2, 0, pH + 0.9, fz + 1.5, C.yellow);
  // hai đầu hồi
  for (const s of [-1, 1]) {
    const ex = s * (bw / 2 - bw * 0.05);
    k.box(bw * 0.1, H + 0.8, 2, ex, 0, fz + 1, C.yellow);
    k.box(bw * 0.1 + 0.6, 0.7, 2.6, ex, H + 0.8, fz + 1, C.trim);
    k.cone(bw * 0.06, 2.6, ex, H + 1.5, fz + 0.4, "#5E6B66");
  }
  const half = bw / 2 - bw * 0.12;
  k.archRow(-half, half, 4.4, 2.4, 4.2, 1.8, fz + 0.1, C.green, { skip: [-P / 2 - 1, P / 2 + 1], frame: C.trim });
  k.archRow(-half, half, 4.4, 2.0, 2.8, bodyH * 0.6, fz + 0.1, C.green, { skip: [-P / 2 - 1, P / 2 + 1], frame: C.trim });
  for (const s of [-1, 1]) k.archRow(-bd / 2 + 4, bd / 2 - 4, 4.4, 2.2, 3.8, 2, bw / 2 + 0.1, C.green, { rotY: (s * Math.PI) / 2, frame: C.trim });
}

function cathedral(k: Kit, w: number, d: number, H: number) {
  const s = Math.min(10, w * 0.27);
  const naveW = w * 0.52;
  const naveL = d * 0.74;
  const nz = -d * 0.07;
  const naveFront = nz + naveL / 2;
  const front = d / 2;
  const naveH = 20;
  k.box(w * 0.9, 11, naveL - 4, 0, 0, nz, C.brick);
  k.box(w * 0.92, 0.6, naveL - 3.4, 0, 11, nz, C.brickDark);
  k.box(naveW, naveH, naveL, 0, 0, nz, C.brick);
  k.gable(naveW + 1, 7, naveL, 0, naveH, nz, "#56616E");
  // cánh ngang + gian cung thánh
  k.box(w * 1.02, 18, d * 0.12, 0, 0, nz - naveL * 0.18, C.brick);
  k.gable(d * 0.12 + 1, 6, w * 1.02, 0, 18, nz - naveL * 0.18, "#56616E", { rotY: Math.PI / 2 });
  const az = nz - naveL / 2;
  k.cyl(naveW * 0.5, naveW * 0.5, 17, 0, 0, az, C.brick, 16);
  k.cone(naveW * 0.55, 6, 0, 17, az, "#56616E", 16);
  // cửa sổ nhọn hai bên
  for (const sd of [-1, 1]) {
    k.archRow(-naveL / 2 + 5, naveL / 2 - 5, 6, 1.6, 5, 12.6, naveW / 2 + 0.1, C.glassDark, { rotY: (sd * Math.PI) / 2, at: [0, nz] });
    k.archRow(-naveL / 2 + 7, naveL / 2 - 7, 6, 1.6, 4.6, 3, w * 0.45 + 0.1, C.glassDark, { rotY: (sd * Math.PI) / 2, at: [0, nz] });
  }
  // mặt tiền giữa hai tháp
  const mid = w - 2 * s;
  k.box(mid, 22, front - naveFront + 1, 0, 0, (front + naveFront) / 2 - 0.5, C.brick);
  k.gable(mid, 5.5, 1.5, 0, 22, front - 0.8, C.brick);
  k.disc(3.6, 0, 15, front + 0.05, C.trim);
  k.disc(3, 0, 15, front + 0.2, "#7FA7C9");
  k.arch(4.6, 7.6, 0.3, 0, 0.4, front + 0.1, C.trim);
  k.arch(3.8, 7, 0.4, 0, 0.4, front + 0.25, "#5B3A2E");
  // hai tháp chuông + chóp
  const towerH = 37;
  for (const sd of [-1, 1]) {
    const tx = sd * (w / 2 - s / 2);
    const tz = front - s / 2;
    k.box(s, towerH, s, tx, 0, tz, C.brick);
    for (const y of [11.5, 23, towerH - 1]) k.box(s + 0.5, 0.7, s + 0.5, tx, y, tz, C.trim);
    k.arch(3, 6, 0.3, tx, 0.4, tz + s / 2 + 0.05, C.trim);
    k.arch(2.4, 5.4, 0.4, tx, 0.4, tz + s / 2 + 0.2, "#5B3A2E");
    for (let f = 0; f < 4; f++) {
      const a = (f * Math.PI) / 2;
      const ox = Math.sin(a) * (s / 2 + 0.15);
      const oz = Math.cos(a) * (s / 2 + 0.15);
      k.arch(2.2, 6.5, 0.3, tx + ox, 26, tz + oz, "#3E4A57", { rotY: a });
      k.arch(1.6, 4, 0.3, tx + ox, 14.5, tz + oz, C.glassDark, { rotY: a });
    }
    const spireH = Math.max(8, H - towerH - 2.2);
    k.box(s * 0.82, 1.4, s * 0.82, tx, towerH - 0.3, tz, C.trim);
    k.cone(s * 0.55, spireH, tx, towerH + 1.1, tz, C.spire, 8);
    for (const cx of [-1, 1]) for (const cz of [-1, 1]) k.cone(0.45, 3, tx + cx * (s / 2 - 0.4), towerH + 0.4, tz + cz * (s / 2 - 0.4), C.spire, 4);
    // thánh giá đỉnh
    const top = towerH + 1.1 + spireH;
    k.box(0.16, 2.2, 0.16, tx, top - 0.2, tz, "#3B434D");
    k.box(1.1, 0.16, 0.16, tx, top + 1.2, tz, "#3B434D");
  }
}

/** Tượng Đức Mẹ Hòa Bình giữa công trường trước Nhà thờ (vị trí MINH HỌA, đặt trước mặt tiền). */
function maryStatue(k: Kit, z: number) {
  k.cyl(3.2, 3.6, 0.5, 0, 0, z, C.stone, 20);
  k.box(2.4, 3, 2.4, 0, 0.5, z, "#ECE7DD");
  k.cyl(0.55, 1.0, 3.2, 0, 3.5, z, C.white, 12);
  k.sphere(0.48, 0, 7.1, z, C.white);
}

function lensRing(a: number, b: number, y: number, n: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const c = Math.cos(t);
    out.push(a * c, y, b * Math.sin(t) * (1 - 0.3 * c * c));
  }
  return out;
}

/** Thân búp sen: các vòng hình thấu kính thu nhỏ dần, đỉnh vát nhọn. */
function lotusTower(a: number, b: number, H: number): THREE.BufferGeometry {
  const prof: [number, number][] = [
    [0, 0.86],
    [0.18, 0.97],
    [0.34, 1],
    [0.55, 0.95],
    [0.72, 0.84],
    [0.84, 0.7],
    [0.92, 0.52],
    [0.97, 0.3],
    [1, 0.08],
  ];
  const n = 28;
  const rings = prof.map(([t, f]) => lensRing(a * f, b * f * (t > 0.85 ? 0.7 : 1), t * H, n));
  const pos: number[] = [];
  for (let r = 1; r < rings.length; r++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const A = rings[r - 1].slice(i * 3, i * 3 + 3);
      const B = rings[r - 1].slice(j * 3, j * 3 + 3);
      const Cc = rings[r].slice(i * 3, i * 3 + 3);
      const D = rings[r].slice(j * 3, j * 3 + 3);
      pos.push(...A, ...Cc, ...B, ...B, ...Cc, ...D);
    }
  const top = rings[rings.length - 1];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    pos.push(0, H, 0, ...top.slice(j * 3, j * 3 + 3), ...top.slice(i * 3, i * 3 + 3));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

function bitexco(k: Kit, w: number, d: number, H: number) {
  const pw = w * 0.86;
  const pd = d * 0.8;
  k.box(pw, 24, pd, 0, 0, 0, "#E4E0D8");
  for (const y of [5, 12.5, 20]) k.box(pw + 0.3, 3, pd + 0.3, 0, y, 0, "#8FB3CB", { mat: "glass" });
  k.box(pw + 0.8, 0.8, pd + 0.8, 0, 24, 0, C.white);
  const a = Math.min(w, d) * 0.36;
  const b = a * 0.64;
  k.add(lotusTower(a, b, H), "#9DC1D8", 0, 0, 0, { mat: "glass" });
  // sân đỗ trực thăng nhô ra ở khoảng 191 m (tầng 52)
  const hy = H * 0.728;
  const hz = b * 0.62 + 9;
  k.cyl(11, 10, 1.4, 0, hy, hz, "#5C6570", 28);
  k.cyl(10.2, 10.2, 0.15, 0, hy + 1.4, hz, "#E9ECEF", 28);
  k.cyl(8.4, 8.4, 0.2, 0, hy + 1.42, hz, "#5C6570", 28);
  k.box(2.4, 6, 9, 0, hy - 6, hz - 6, C.steel);
}

function museum(k: Kit, w: number, d: number, H: number) {
  const bw = w * 0.92;
  const bd = d * 0.86;
  const fz = bd / 2;
  const bodyH = H - 4.5;
  k.box(bw + 1, 1.4, bd + 1, 0, 0, 0, "#D9D4CB");
  k.box(bw, bodyH, bd, 0, 1.4, 0, "#F1EEE8");
  k.box(bw + 0.8, 0.8, bd + 0.8, 0, bodyH + 1.4, 0, C.white);
  k.gable(bd, 2.4, bw - 1, 0, bodyH + 2.2, 0, "#7E8893", { rotY: Math.PI / 2 });
  const P = bw * 0.24;
  k.box(P, bodyH + 1, 4, 0, 1.4, fz + 2, "#F1EEE8");
  k.gable(P + 0.6, 3.2, 4.4, 0, bodyH + 2.4, fz + 2, C.white);
  for (let i = 0; i < 6; i++) k.cyl(0.42, 0.48, bodyH - 1, -P / 2 + 1.2 + (i * (P - 2.4)) / 5, 1.4, fz + 4.4, C.white, 12);
  for (let i = 0; i < 3; i++) k.box(P * 0.8, 0.45, 1.2, 0, i * 0.45, fz + 6.2 + (2 - i) * 1.1, "#D9D4CB");
  for (const sd of [-1, 1]) k.box(bw * 0.12, bodyH + 1.6, 1.6, sd * (bw / 2 - bw * 0.06), 1.4, fz + 0.8, "#F1EEE8");
  const half = bw / 2 - 3;
  k.archRow(-half, half, 4.5, 2, 3.6, 3, fz + 0.1, "#5D7891", { skip: [-P / 2 - 0.5, P / 2 + 0.5], frame: C.white });
  k.archRow(-half, half, 4.5, 1.8, 3.2, 3 + bodyH * 0.48, fz + 0.1, "#5D7891", { skip: [-P / 2 - 0.5, P / 2 + 0.5], frame: C.white });
  // lầu giữa mái (minh họa)
  k.box(8, 3.4, 8, 0, bodyH + 2.2, -1, "#F1EEE8");
  k.sphere(4.2, 0, bodyH + 5.6, -1, "#8E99A3", { half: true });
}

function landmark81(k: Kit, w: number, d: number, H: number) {
  // mặt bằng OSM là cả khối đế (≈ 120 m) – khối đế phủ mặt bằng, thân tháp giữ bề ngang ~52 m
  const pw = Math.max(w * 0.95, 60);
  const pd = Math.max(d * 0.95, 60);
  k.box(pw, 18, pd, 0, 0, 0, "#E6E2DA");
  k.box(pw + 0.4, 2.6, pd + 0.4, 0, 6, 0, "#8FB3CB", { mat: "glass" });
  k.box(pw + 0.8, 0.8, pd + 0.8, 0, 18, 0, C.white);
  const tw = Math.min(w, d, 52);
  const s = (tw / 3) * 0.96;
  // 9 ống vuông tầng bậc (cao nhất ở giữa-sau), chừa phần ngọn
  const frac = [
    [0.6, 0.76, 0.66],
    [0.82, 0.93, 0.86],
    [0.7, 0.88, 0.74],
  ];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      const x = (i - 1) * (tw / 3);
      const z = (1 - j) * (tw / 3);
      const h = H * frac[j][i];
      k.box(s, h, s, x, 0, z, "#A9C9DD", { mat: "glass" });
      for (let y = 40; y < h - 6; y += 46) k.box(s + 0.5, 1.2, s + 0.5, x, y, z, "#DCE3E8");
      k.box(s + 0.4, 1.6, s + 0.4, x, h, z, "#DCE3E8");
    }
  // ngọn: ống giữa thu nhỏ + kim
  const base = H * 0.93;
  k.box(s * 0.7, H * 0.045, s * 0.7, 0, base, 0, "#A9C9DD", { mat: "glass" });
  k.cone(s * 0.32, H * 0.03, 0, base + H * 0.045, 0, C.steel, 4);
}

export function buildLandmarkModel(
  key: LandmarkKey,
  w: number,
  d: number,
  H: number,
  mats: LandmarkMaterials,
  opts: { shadows?: boolean; statue?: boolean } = {},
): THREE.Group {
  const k = new Kit();
  if (key === "opera") opera(k, w, d, H);
  else if (key === "postoffice") postOffice(k, w, d, H);
  else if (key === "cathedral") {
    cathedral(k, w, d, H);
    if (opts.statue !== false) maryStatue(k, d / 2 + 34);
  } else if (key === "bitexco") bitexco(k, w, d, H);
  else if (key === "museum") museum(k, w, d, H);
  else landmark81(k, w, d, H);
  return k.build(mats, opts.shadows ?? true);
}

/* ----------------------------------------------------------------------------------------------- trường TĐN */

/** Tên trên bảng cổng rút gọn từ tên OSM: "Trung học cơ sở" → THCS, "Trung học phổ thông" → THPT. */
export function gateSignText(name: string): string {
  return name
    .replace(/Trung học cơ sở/i, "THCS")
    .replace(/Trung học phổ thông/i, "THPT")
    .toLocaleUpperCase("vi");
}

function textTexture(text: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 128);
  g.fillStyle = fg;
  let size = 64;
  g.font = `bold ${size}px system-ui, 'Segoe UI', sans-serif`;
  while (g.measureText(text).width > 980 && size > 24) g.font = `bold ${(size -= 2)}px system-ui, 'Segoe UI', sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 512, 68);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Cờ Tổ quốc: nền đỏ, sao vàng năm cánh ở giữa (tỉ lệ 2:3). */
function flagTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 300;
  c.height = 200;
  const g = c.getContext("2d")!;
  g.fillStyle = "#DA251D";
  g.fillRect(0, 0, 300, 200);
  g.fillStyle = "#FFFF00";
  g.beginPath();
  const R = 60;
  const r = R * 0.382;
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    g.lineTo(150 + rr * Math.cos(a), 100 + rr * Math.sin(a));
  }
  g.closePath();
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const shapeOf = (pts: readonly P2[]) => {
  const ring = pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1] ? pts.slice(0, -1) : pts;
  return new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
};

/**
 * Khuôn viên trường TĐN: sân bê tông theo vùng OSM, các dãy nhà theo mặt bằng thật (tường vàng kem, hành lang lan can
 * trắng – MINH HỌA), hàng rào + cổng có bảng tên ở cạnh giáp đường gần nhất, cột cờ giữa sân. Trả nhóm + hàm giải phóng.
 */
export function buildSchool(layout: SchoolLayout, mats: LandmarkMaterials): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  const own: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => (own.push(x), x);
  // sân
  const yard = new THREE.ShapeGeometry(shapeOf(layout.area));
  yard.rotateX(-Math.PI / 2);
  yard.translate(0, 0.034, 0);
  const yardMesh = new THREE.Mesh(keep(yard), keep(new THREE.MeshStandardMaterial({ color: "#E3DCCD", roughness: 0.92 })));
  yardMesh.receiveShadow = true;
  group.add(yardMesh);
  // các dãy nhà
  const wallMat = keep(new THREE.MeshStandardMaterial({ map: keep(cartoonFacadeTexture("#F4D27A", 1)), roughness: 0.85 }));
  const roofMat = keep(new THREE.MeshStandardMaterial({ color: "#C9C3B8", roughness: 0.9 }));
  const trimMat = keep(new THREE.MeshStandardMaterial({ color: "#FFFDF7", roughness: 0.8 }));
  for (const b of layout.buildings) {
    const floors = Math.max(1, Math.round((b.height - 0.6) / 3.4));
    const H = floors * 3.4;
    const body = new THREE.ExtrudeGeometry(shapeOf(b.pts), { depth: H, bevelEnabled: false });
    body.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(keep(body), [roofMat, wallMat]);
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    const cap = new THREE.ExtrudeGeometry(shapeOf(b.pts), { depth: 0.6, bevelEnabled: false });
    cap.rotateX(-Math.PI / 2);
    cap.translate(0, H, 0);
    const cm = new THREE.Mesh(keep(cap), [roofMat, trimMat]);
    cm.castShadow = cm.receiveShadow = true;
    group.add(cm);
  }
  // hàng rào + cổng + cột cờ (gộp bằng Kit)
  const k = new Kit();
  const ring = layout.area;
  const gate = layout.gate;
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i - 1];
    const b = ring[i];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.5) continue;
    const dir: P2 = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const rot = Math.atan2(dir[0], dir[1]);
    // chia đoạn, bỏ khoảng cổng
    const step = 2.5;
    for (let t = 0; t < L; t += step) {
      const t1 = Math.min(L, t + step);
      const mx = a[0] + dir[0] * ((t + t1) / 2);
      const mz = a[1] + dir[1] * ((t + t1) / 2);
      if (Math.hypot(mx - gate.x, mz - gate.z) < gate.width / 2 + 1.4) continue;
      const len = t1 - t;
      k.box(0.25, 0.5, len, mx, 0, mz, "#E9E2D3", { rotY: rot });
      k.box(0.1, 0.1, len, mx, 1.75, mz, "#3E5568", { rotY: rot });
      k.box(0.08, 0.08, len, mx, 1.0, mz, "#3E5568", { rotY: rot });
      for (let q = 0.4; q < len; q += 0.4) k.box(0.05, 1.3, 0.05, a[0] + dir[0] * (t + q), 0.5, a[1] + dir[1] * (t + q), "#3E5568");
      k.box(0.2, 1.9, 0.2, a[0] + dir[0] * t, 0, a[1] + dir[1] * t, "#3E5568");
    }
  }
  const gx = Math.sin(gate.rotY);
  const gz = Math.cos(gate.rotY);
  const ax: P2 = [gz, -gx]; // dọc cạnh cổng
  for (const s of [-1, 1])
    k.box(1.2, 4.4, 1.2, gate.x + ax[0] * s * (gate.width / 2 + 0.6), 0, gate.z + ax[1] * s * (gate.width / 2 + 0.6), "#F6EEDC", { rotY: gate.rotY });
  k.box(gate.width + 2.6, 1.7, 0.5, gate.x, 4.4, gate.z, "#1F5FA8", { rotY: gate.rotY });
  // cột cờ
  const [fx, fz] = layout.flag;
  k.box(1.8, 0.5, 1.8, fx, 0, fz, "#D8D0C2");
  k.cyl(0.07, 0.11, 11, fx, 0.5, fz, "#D7DEE4", 10);
  k.sphere(0.16, fx, 11.6, fz, C.gold);
  group.add(k.build(mats));
  // bảng tên cổng + lá cờ (texture riêng)
  const signTex = keep(textTexture(gateSignText(layout.name), "#1F5FA8", "#FFFFFF"));
  const sign = new THREE.Mesh(keep(new THREE.PlaneGeometry(gate.width + 2.4, 1.5)), keep(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.6 })));
  sign.position.set(gate.x + gx * 0.27, 5.25, gate.z + gz * 0.27);
  sign.rotation.y = gate.rotY;
  group.add(sign);
  const flag = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(2.4, 1.6)),
    keep(new THREE.MeshStandardMaterial({ map: keep(flagTexture()), side: THREE.DoubleSide, roughness: 0.7 })),
  );
  flag.position.set(fx + 1.25, 10.6, fz);
  group.add(flag);
  return { group, dispose: () => own.forEach((o) => o.dispose()) };
}
