// DỰNG HÌNH TRUNG TÂM SÁT HẠCH MÔ PHỎNG theo ảnh tham khảo người dùng gửi 22/10 (chỉ tham khảo bố cục, màu sắc – không
// dùng tên, biển hiệu của trung tâm thật). Toàn bộ dựng bằng khối hình đơn giản, GỘP thành vài hình học tô màu theo đỉnh:
//  - base: mọi camera thấy (cả gương, màn thu nhỏ): đường, sân, hàng rào, chốt giám khảo, nhà chờ, cổng chào, nhà...
//  - chi tiết: CHỈ camera chính (lớp DETAIL_LAYER), dựng dần từng đợt – người (luôn có), xe đậu + song rào, cây
//  - glass (kính), glow (đèn LED – không chịu ánh sáng), wires (dây điện), decals (vòng số xe – ảnh ghép)
// → cả khu chỉ thêm khoảng 6 lệnh vẽ. Hệ toạ độ như sân (x đông, y bắc) → three (x, độ cao, −y); hướng 0 = bắc.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { CenterLayout, Placed } from "./centerLayout";
import type { Pt } from "./course";
import { NUMBER_DECALS, PLATE_BLUE, buildMotorbike } from "./bikeModel";
import { getSkin } from "../skins/store";
import { createModel } from "../drive/vehicleModels";
import { seeded } from "../logic/random";

/** Lớp chỉ camera chính vẽ (người, cây, xe đậu…) – gương chiếu hậu và màn thu nhỏ bỏ qua cho nhẹ máy */
export const DETAIL_LAYER = 3;

/** Số ô trong ảnh ghép vòng số xe (số 1…NUMBER_CELLS) */
export const NUMBER_CELLS = 20;

const C = {
  rice: "#8CBF55",
  yard: "#C6C3BB",
  asphalt: "#4B4F57",
  drive: "#5B5F67",
  sidewalk: "#BDB6AA",
  curb: "#D9D6CF",
  median: "#A7ADB2",
  hedge: "#4E8A3C",
  paint: "#F4F4EE",
  white: "#F2F4F3",
  frame: "#E8ECEE",
  dark: "#3B3F45",
  steel: "#9AA1A8",
  green: "#2E8B57",
  roofMint: "#78C2A4",
  roofGray: "#C3C8CC",
  desk: "#C9A97A",
  deskDark: "#8C6E4A",
  black: "#1C1E22",
  red: "#D62828",
  cone: "#F26A1B",
  blue: "#2E6FD8",
  glassDark: "#2B4A6B",
  trunk: "#6B4F35",
  skin: "#E0B48C",
};

const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpS = new THREE.Vector3(1, 1, 1);
const tmpP = new THREE.Vector3();

/** Ma trận đặt vật: tâm (x, y) trên sân, độ cao z, hướng (0 = bắc, dương = theo chiều kim đồng hồ) */
export const place = (x: number, y: number, z = 0, heading = 0) => new THREE.Matrix4().makeRotationY(-heading).setPosition(x, z, -y);

/** Bộ gom hình: mỗi hình thêm vào được đổi sang không chỉ số + tô màu theo đỉnh, cuối cùng gộp một lần. */
export class Kit {
  private readonly parts: THREE.BufferGeometry[] = [];
  private readonly col = new THREE.Color();
  verts = 0;

  /** Thêm bản sao của g (không đụng tới g). color = null: giữ màu đỉnh sẵn có của g. */
  add(g: THREE.BufferGeometry, color: THREE.ColorRepresentation | null, m?: THREE.Matrix4): void {
    const ng = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(ng.attributes)) if (k !== "position" && k !== "normal" && !(k === "color" && color === null)) ng.deleteAttribute(k);
    if (!ng.getAttribute("normal")) ng.computeVertexNormals();
    if (m) ng.applyMatrix4(m);
    const n = ng.getAttribute("position").count;
    if (color !== null || !ng.getAttribute("color")) {
      this.col.set(color ?? "#FFFFFF");
      const arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        arr[i * 3] = this.col.r;
        arr[i * 3 + 1] = this.col.g;
        arr[i * 3 + 2] = this.col.b;
      }
      ng.setAttribute("color", new THREE.BufferAttribute(arr, 3));
    }
    this.verts += n;
    this.parts.push(ng);
  }

  /** Thêm rồi huỷ hình gốc (hình tạo tại chỗ) */
  prim(g: THREE.BufferGeometry, color: THREE.ColorRepresentation, m: THREE.Matrix4): void {
    this.add(g, color, m);
    g.dispose();
  }

  /** Hộp trong hệ trục cục bộ của m: tâm (cx, cy, cz) theo trục three (−z = phía trước), kích thước w × h × d */
  box(m: THREE.Matrix4, cx: number, cy: number, cz: number, w: number, h: number, d: number, color: string, rx = 0, ry = 0, rz = 0): void {
    this.prim(new THREE.BoxGeometry(w, h, d), color, local(m, cx, cy, cz, rx, ry, rz));
  }

  cyl(m: THREE.Matrix4, cx: number, cy: number, cz: number, rTop: number, rBot: number, h: number, color: string, seg = 10, rx = 0, rz = 0): void {
    this.prim(new THREE.CylinderGeometry(rTop, rBot, h, seg), color, local(m, cx, cy, cz, rx, 0, rz));
  }

  ball(m: THREE.Matrix4, cx: number, cy: number, cz: number, r: number, color: string, seg = 10, sy = 1): void {
    const g = new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.7)));
    g.scale(1, sy, 1);
    this.prim(g, color, local(m, cx, cy, cz));
  }

  /** Thanh tròn nối hai điểm (toạ độ three trong hệ của m) */
  rod(m: THREE.Matrix4, a: THREE.Vector3, b: THREE.Vector3, r: number, color: string, seg = 6): void {
    const d = b.clone().sub(a);
    const g = new THREE.CylinderGeometry(r, r, d.length(), seg);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const l = new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, tmpS);
    this.prim(g, color, m.clone().multiply(l));
  }

  /** Gộp mọi mesh của một vật (đã đặt vị trí) – lấy màu vật liệu; vật liệu có ảnh (biển số) lấy màu thay thế */
  addObject(obj: THREE.Object3D, mapColor = PLATE_BLUE): void {
    obj.updateMatrixWorld(true);
    obj.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh || !mesh.visible) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (mat.transparent && mat.map) return; // dán số – vẽ riêng bằng ảnh ghép
      this.add(mesh.geometry, mat.map ? mapColor : mat.color, mesh.matrixWorld);
    });
  }

  get empty(): boolean {
    return this.parts.length === 0;
  }

  merge(): THREE.BufferGeometry {
    const g = this.parts.length ? (mergeGeometries(this.parts) ?? new THREE.BufferGeometry()) : new THREE.BufferGeometry();
    for (const p of this.parts) p.dispose();
    this.parts.length = 0;
    g.computeBoundingSphere();
    return g;
  }
}

function local(m: THREE.Matrix4, cx: number, cy: number, cz: number, rx = 0, ry = 0, rz = 0): THREE.Matrix4 {
  tmpE.set(rx, ry, rz);
  tmpQ.setFromEuler(tmpE);
  tmpP.set(cx, cy, cz);
  return m.clone().multiply(new THREE.Matrix4().compose(tmpP, tmpQ, tmpS));
}

// ---------------------------------------------------------------------------------------------------------------
// Người (ngồi / đứng) – khối đơn giản
// ---------------------------------------------------------------------------------------------------------------
export interface PersonLook {
  shirt: string;
  pants: string;
  skin?: string;
  hair?: string;
  helmet?: string | null;
}

/** Người đứng: gốc giữa hai chân, mặt về phía trước (−z cục bộ). */
export function standingPerson(k: Kit, p: Placed, o: PersonLook, base = 0): void {
  const m = place(p.x, p.y, base, p.heading);
  const skin = o.skin ?? C.skin;
  for (const s of [-1, 1]) {
    k.box(m, s * 0.09, 0.42, 0, 0.13, 0.84, 0.15, o.pants);
    k.box(m, s * 0.09, 0.04, -0.04, 0.13, 0.08, 0.25, C.black);
    k.box(m, s * 0.26, 1.1, 0, 0.1, 0.56, 0.11, o.shirt);
    k.ball(m, s * 0.26, 0.79, 0, 0.05, skin, 6);
  }
  k.box(m, 0, 1.12, 0, 0.4, 0.58, 0.24, o.shirt);
  k.cyl(m, 0, 1.45, 0, 0.05, 0.05, 0.1, skin, 6);
  k.ball(m, 0, 1.58, 0, 0.11, skin, 10);
  if (o.helmet) k.ball(m, 0, 1.63, 0.01, 0.145, o.helmet, 10, 0.9);
  else k.ball(m, 0, 1.62, 0.02, 0.112, o.hair ?? "#1F1A17", 10, 0.75);
}

/** Người ngồi (ghế cao ~0,45 m): gốc dưới mông, mặt về phía trước. seat: vẽ thêm ghế nhựa đỏ / ghế văn phòng */
export function seatedPerson(k: Kit, p: Placed, o: PersonLook, base = 0, seat: "stool" | "chair" | null = "stool"): void {
  const m = place(p.x, p.y, base, p.heading);
  const skin = o.skin ?? C.skin;
  if (seat === "stool") k.box(m, 0, 0.21, 0.02, 0.32, 0.42, 0.32, C.red);
  if (seat === "chair") {
    k.box(m, 0, 0.42, 0.02, 0.46, 0.06, 0.44, C.dark);
    k.box(m, 0, 0.75, 0.25, 0.44, 0.6, 0.06, C.dark);
    k.cyl(m, 0, 0.21, 0.02, 0.03, 0.03, 0.4, C.steel, 6);
  }
  for (const s of [-1, 1]) {
    k.box(m, s * 0.1, 0.5, -0.2, 0.14, 0.14, 0.46, o.pants);
    k.box(m, s * 0.1, 0.25, -0.42, 0.13, 0.5, 0.13, o.pants);
    k.box(m, s * 0.1, 0.04, -0.48, 0.13, 0.08, 0.25, C.black);
    k.box(m, s * 0.26, 0.8, -0.1, 0.1, 0.5, 0.11, o.shirt, 0.5);
    k.ball(m, s * 0.26, 0.6, -0.3, 0.05, skin, 6);
  }
  k.box(m, 0, 0.84, 0.02, 0.4, 0.6, 0.24, o.shirt, -0.05);
  k.cyl(m, 0, 1.18, 0.03, 0.05, 0.05, 0.1, skin, 6);
  k.ball(m, 0, 1.31, 0.03, 0.11, skin, 10);
  if (o.helmet) k.ball(m, 0, 1.36, 0.04, 0.145, o.helmet, 10, 0.9);
  else k.ball(m, 0, 1.35, 0.05, 0.112, o.hair ?? "#1F1A17", 10, 0.75);
}

// ---------------------------------------------------------------------------------------------------------------
// Xe máy thi đậu (gộp hình từ mô hình xe của người chơi, bản nhẹ, không người lái)
// ---------------------------------------------------------------------------------------------------------------
const tmpDecal = new THREE.Matrix4();

/** Xe thi đậu (dựa chân chống, hơi nghiêng trái) + vòng số (ô số trong ảnh ghép) */
function parkedBike(k: Kit, p: Placed & { no: number }, uvKit: UvKit | null, simple: boolean): void {
  // xe đậu cùng màu xe thi (giao diện xe "xe-thi-a1")
  const rig = buildMotorbike({ paint: getSkin("xe-thi-a1").colors.paint, rider: false, simple, textures: false, layer: 0 });
  rig.root.position.set(p.x, 0, -p.y);
  rig.root.rotation.y = -p.heading;
  rig.lean.rotation.z = 0.09; // dựa chân chống nghiêng
  k.addObject(rig.root);
  if (uvKit) {
    rig.lean.updateMatrixWorld(true);
    for (const d of NUMBER_DECALS) {
      tmpE.set(...d.rot);
      tmpQ.setFromEuler(tmpE);
      tmpP.set(...d.pos);
      tmpDecal.copy(rig.lean.matrixWorld).multiply(new THREE.Matrix4().compose(tmpP, tmpQ, tmpS));
      uvKit.quad(tmpDecal, d.size, d.size, (Math.min(p.no, NUMBER_CELLS) - 1) / NUMBER_CELLS, 0, 1 / NUMBER_CELLS, 1);
    }
  }
  rig.dispose();
}

/** Gom các mặt phẳng có toạ độ ảnh (vòng số xe trong một ảnh ghép) */
export class UvKit {
  private readonly parts: THREE.BufferGeometry[] = [];
  quad(m: THREE.Matrix4, w: number, h: number, u0: number, v0: number, du: number, dv: number): void {
    const g = new THREE.PlaneGeometry(w, h).toNonIndexed();
    const uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * du, v0 + uv.getY(i) * dv);
    g.applyMatrix4(m);
    this.parts.push(g);
  }
  merge(): THREE.BufferGeometry {
    const g = this.parts.length ? (mergeGeometries(this.parts) ?? new THREE.BufferGeometry()) : new THREE.BufferGeometry();
    for (const p of this.parts) p.dispose();
    this.parts.length = 0;
    return g;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Các công trình
// ---------------------------------------------------------------------------------------------------------------
/** Mái chóp 4 mặt (kim tự tháp) phủ hình chữ nhật w × d, đỉnh cao h */
function hipRoof(k: Kit, m: THREE.Matrix4, cy: number, w: number, d: number, h: number, color: string): void {
  const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1);
  g.rotateY(Math.PI / 4);
  g.scale(w, h, d);
  k.prim(g, color, local(m, 0, cy + h / 2, 0));
}

/** Chốt giám khảo: nhà container trắng, mái chóp xanh, mặt kính 3 phía, hiên tôn phía trước; bàn, 2 màn hình (ảnh 1, 2, 3, 9) */
function examinerBooth(k: Kit, glass: Kit, glow: Kit, l: CenterLayout): void {
  const b = l.booth;
  const m = place(b.x, b.y, 0, Math.PI); // mặt trước (−z cục bộ) quay về phía sân (nam)
  const w = b.w;
  const d = b.d;
  const fz = -d / 2;
  const bz = d / 2;
  const hx = w / 2;
  const fy = 0.25; // sàn (container kê trên bánh xe)
  k.box(m, 0, 0.13, 0, w, 0.22, d, C.dark);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(m, sx * (hx - 0.3), 0.1, sz * (d / 2 - 0.3), 0.1, 0.1, 0.08, C.black, 10, 0, Math.PI / 2);
  k.box(m, 0, fy, 0, w, 0.05, d, "#A9AEB3");
  // vách dưới trắng + vách sau cao; phía trên là kính
  k.box(m, 0, fy + 0.47, fz, w, 0.94, 0.06, C.white);
  for (const sx of [-1, 1]) k.box(m, sx * hx, fy + 0.47, 0, 0.06, 0.94, d, C.white);
  k.box(m, 0, fy + 1.15, bz, w, 2.3, 0.06, C.white);
  glass.box(m, 0, fy + 1.55, fz, w - 0.06, 1.2, 0.02, C.white);
  for (const sx of [-1, 1]) glass.box(m, sx * hx, fy + 1.55, 0, 0.02, 1.2, d - 0.06, C.white);
  // khung nhôm
  for (const x of [-hx, -hx / 2, 0, hx / 2, hx]) k.box(m, x, fy + 1.55, fz, 0.06, 1.2, 0.07, C.frame);
  for (const sx of [-1, 1]) for (const z of [0, bz]) k.box(m, sx * hx, fy + 1.55, z, 0.07, 1.2, 0.06, C.frame);
  for (const y of [fy + 0.95, fy + 2.17]) {
    k.box(m, 0, y, fz, w + 0.04, 0.06, 0.08, C.frame);
    for (const sx of [-1, 1]) k.box(m, sx * hx, y, 0, 0.08, 0.06, d, C.frame);
  }
  // mái bằng + mái chóp xanh ngọc
  k.box(m, 0, fy + 2.3, 0, w + 0.3, 0.14, d + 0.3, C.white);
  hipRoof(k, m, fy + 2.37, w + 1.1, d + 1.1, 1.0, C.roofMint);
  // hiên tôn phía trước + 2 cột
  k.box(m, 0, 3.0, fz - 0.9, w + 1.6, 0.05, 1.9, C.roofGray, -0.08);
  for (const sx of [-1, 1]) k.cyl(m, sx * (hx + 0.6), 1.5, fz - 1.75, 0.05, 0.05, 3.0, C.steel, 8);
  // camera giám sát ở góc mái
  k.box(m, -hx + 0.1, fy + 2.15, fz - 0.12, 0.14, 0.1, 0.26, C.white);
  // bàn làm việc dọc kính trước, 2 màn hình + bàn phím, tủ hồ sơ, quạt
  k.box(m, 0, fy + 0.74, fz + 0.42, w - 0.3, 0.05, 0.62, C.desk);
  k.box(m, 0, fy + 0.37, fz + 0.14, w - 0.3, 0.72, 0.03, C.deskDark);
  for (const sx of [-1.25, 1.25]) {
    k.box(m, sx, fy + 0.85, fz + 0.5, 0.08, 0.2, 0.06, C.black);
    k.box(m, sx, fy + 1.12, fz + 0.5, 0.58, 0.37, 0.04, C.black);
    glow.box(m, sx, fy + 1.12, fz + 0.522, 0.52, 0.31, 0.004, "#3B82F6"); // màn hình sáng (quay về phía giám khảo)
    k.box(m, sx, fy + 0.775, fz + 0.78, 0.42, 0.02, 0.14, C.dark);
  }
  k.box(m, hx - 0.45, fy + 0.5, bz - 0.3, 0.6, 1.0, 0.4, "#D5D8DC");
  k.cyl(m, -hx + 0.35, fy + 0.9, bz - 0.3, 0.02, 0.02, 0.6, C.steel, 6);
  k.cyl(m, -hx + 0.35, fy + 1.25, bz - 0.3, 0.16, 0.16, 0.06, "#E5E7EB", 14, Math.PI / 2);
}

/** Nhà chờ khung thép xanh, mái tôn (ảnh 1, 9): cột, vì kèo chéo, mái dốc ra phía trước */
function waitingShelter(k: Kit, l: CenterLayout): void {
  const r = l.shelter;
  const n = Math.max(2, Math.round((r.maxX - r.minX) / 3.4) + 1);
  const front = r.minY + 0.2;
  const back = r.maxY - 0.2;
  const hF = 3.4;
  const hB = 3.9;
  const M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) {
    const x = r.minX + 0.2 + ((r.maxX - r.minX - 0.4) * i) / (n - 1);
    k.box(place(x, front), 0, hF / 2, 0, 0.14, hF, 0.14, C.green);
    k.box(place(x, back), 0, hB / 2, 0, 0.14, hB, 0.14, C.green);
    // vì kèo: thanh giằng + 2 thanh chéo (nhìn từ dưới thấy như ảnh)
    const a = new THREE.Vector3(x, hF - 0.35, -front);
    const b = new THREE.Vector3(x, hB - 0.35, -back);
    const top = new THREE.Vector3(x, (hF + hB) / 2 + 0.25, -(front + back) / 2);
    k.rod(M, a, b, 0.05, C.green);
    k.rod(M, a, top, 0.04, C.green);
    k.rod(M, top, b, 0.04, C.green);
    k.rod(M, new THREE.Vector3(x, hF, -front), new THREE.Vector3(x, hB, -back), 0.06, C.green);
  }
  for (const [y, h] of [
    [front, hF],
    [back, hB],
  ] as const)
    k.box(place((r.minX + r.maxX) / 2, y), 0, h - 0.05, 0, r.maxX - r.minX, 0.16, 0.16, C.green);
  // mái tôn: dốc từ sau ra trước, chìa ra hai đầu
  const tilt = Math.atan2(hB - hF, back - front);
  k.box(place((r.minX + r.maxX) / 2, (front + back) / 2), 0, (hF + hB) / 2 + 0.12, 0, r.maxX - r.minX + 1, 0.05, back - front + 1.4, C.roofGray, -tilt);
  // biển "KHU VỰC THI" (chân biển – mặt chữ vẽ riêng)
  const s = place(l.sign.x, l.sign.y, 0, l.sign.heading);
  for (const sx of [-0.55, 0.55]) k.cyl(s, sx, 0.6, 0, 0.025, 0.025, 1.2, C.steel, 6);
  k.box(s, 0, 1.3, 0, 1.5, 1.1, 0.04, C.white);
}

/** Nhà để xe thi (ảnh 8): mái tôn, vách sau tấm trắng, xe đậu thành hàng quay đuôi (biển xanh) ra sân */
function parkingShelter(k: Kit, l: CenterLayout): void {
  const r = l.parking;
  const cx = (r.minX + r.maxX) / 2;
  const n = Math.max(2, Math.round((r.maxX - r.minX) / 4) + 1);
  for (let i = 0; i < n; i++) {
    const x = r.minX + 0.2 + ((r.maxX - r.minX - 0.4) * i) / (n - 1);
    for (const y of [r.minY + 0.2, r.maxY - 0.2]) k.box(place(x, y), 0, 1.75, 0, 0.12, 3.5, 0.12, "#55595F");
  }
  k.box(place(cx, (r.minY + r.maxY) / 2), 0, 3.6, 0, r.maxX - r.minX + 0.8, 0.05, r.maxY - r.minY + 0.8, C.roofGray, 0.06);
  k.box(place(cx, r.maxY - 0.1), 0, 1.1, 0, r.maxX - r.minX, 2.2, 0.1, "#E4E6E8");
  for (let x = r.minX + 1.2; x < r.maxX; x += 1.2) k.box(place(x, r.maxY - 0.16), 0, 1.1, 0, 0.03, 2.2, 0.02, "#C8CCD0");
}

/** Bảng LED (khung, chân) – mặt chữ là ảnh động vẽ riêng */
function ledBoardFrame(k: Kit, l: CenterLayout): void {
  const b = l.led;
  const m = place(b.x, b.y, 0, Math.PI);
  for (const sx of [-1, 1]) k.cyl(m, sx * (b.w / 2 - 0.4), b.base / 2, 0, 0.11, 0.13, b.base, C.steel, 10);
  k.box(m, 0, b.base + b.h / 2, 0.08, b.w + 0.24, b.h + 0.24, 0.22, "#22262C");
}

/** Nhà điều hành 3 tầng: tường trắng, sọc xanh dương, dải kính mỗi tầng, mái sảnh (ảnh chụp từ trên cao) */
function adminBuilding(k: Kit, glass: Kit, l: CenterLayout): void {
  const a = l.admin;
  const cx = (a.minX + a.maxX) / 2;
  const cy = (a.minY + a.maxY) / 2;
  const w = a.maxX - a.minX;
  const d = a.maxY - a.minY;
  k.box(place(cx, cy), 0, a.h / 2, 0, w, a.h, d, C.white);
  k.box(place(cx, cy), 0, a.h + 0.4, 0, w + 0.2, 0.8, d + 0.2, "#E6E9EC");
  const front = place(cx, a.minY, 0, Math.PI);
  for (let f = 0; f < 3; f++) glass.box(front, 0, 1.6 + f * 3.4, -0.06, w - 2.4, 1.5, 0.04, C.white);
  for (let x = -w / 2 + 1.2; x <= w / 2 - 1.2; x += 4) k.box(front, x, a.h / 2, -0.12, 0.7, a.h, 0.2, C.blue);
  k.box(front, 0, 3.3, -1.6, 6, 0.25, 3.2, C.white);
  for (const sx of [-2.8, 2.8]) k.cyl(front, sx, 1.65, -3, 0.15, 0.15, 3.3, C.white, 10);
}

/** Cổng chào: 2 trụ tròn trắng, khung thép vòm có dải LED xanh lá (ảnh 11), chốt bảo vệ mái xanh */
function gateArch(k: Kit, glow: Kit, l: CenterLayout): void {
  const a = l.arch;
  const M = new THREE.Matrix4();
  for (const x of [a.x0, a.x1]) {
    k.cyl(place(x, a.y), 0, a.height / 2, 0, 0.85, 0.85, a.height, C.white, 18);
    glow.prim(new THREE.TorusGeometry(0.95, 0.06, 6, 24), "#3BE36B", local(place(x, a.y), 0, a.height, 0, Math.PI / 2));
  }
  // vòm: dây cung trên / dưới uốn nhẹ, các thanh đứng, dải LED dọc hai mép
  const seg = 12;
  const pt = (t: number, top: number) => {
    const x = a.x0 + (a.x1 - a.x0) * t;
    return new THREE.Vector3(x, a.height + top + 0.7 * Math.sin(Math.PI * t), -a.y);
  };
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg;
    const t1 = (i + 1) / seg;
    for (const [top, r] of [
      [0.1, 0.1],
      [1.7, 0.08],
    ] as const)
      k.rod(M, pt(t0, top), pt(t1, top), r, "#2E6B3A");
    k.rod(M, pt(t0, 0.1), pt(t0, 1.7), 0.05, "#2E6B3A");
    for (const top of [0.02, 1.8]) glow.rod(M, pt(t0, top), pt(t1, top), 0.035, "#3BE36B", 5);
  }
  // chốt bảo vệ (tường vàng nhạt, mái chóp xanh)
  const g = l.guardBooth;
  const gm = place(g.x, g.y, 0, Math.PI / 2);
  k.box(gm, 0, 1.3, 0, g.w, 2.6, g.d, "#EFE3BD");
  hipRoof(k, gm, 2.6, g.w + 0.8, g.d + 0.8, 0.8, C.roofMint);
}

/** Cây xăng phía đông (ảnh từ trên cao) – không ghi nhãn hiệu */
function gasStation(k: Kit, glow: Kit, l: CenterLayout): void {
  const r = l.gasStation;
  const cx = (r.minX + r.maxX) / 2;
  const cy = (r.minY + r.maxY) / 2;
  const w = r.maxX - r.minX;
  const d = r.maxY - r.minY;
  k.box(place(cx, cy), 0, 5.6, 0, w, 0.8, d, C.white);
  k.box(place(cx, r.minY), 0, 5.6, 0.02, w, 0.4, 0.06, C.blue);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.box(place(cx + sx * (w / 2 - 2), cy + sy * (d / 2 - 2)), 0, 2.6, 0, 0.5, 5.2, 0.5, C.white);
  for (const sx of [-1, 1]) {
    k.box(place(cx + sx * 3.5, cy), 0, 0.1, 0, 1.4, 0.2, 5, "#9CA3AF");
    for (const sy of [-1.3, 1.3]) {
      k.box(place(cx + sx * 3.5, cy + sy), 0, 0.85, 0, 0.5, 1.5, 0.8, "#E5E7EB");
      k.box(place(cx + sx * 3.5, cy + sy), 0, 1.25, -0.42, 0.4, 0.3, 0.02, "#1E3A8A");
    }
  }
  glow.box(place(cx, cy), 0, 5.15, 0, w - 1, 0.05, d - 1, "#FFFFFF");
}

/** Hàng rào sắt trắng (ảnh 4, 5, 7, 13): trụ mỗi 2,4 m, 2 thanh ngang, song đứng dày (song ở lớp chi tiết) */
function fence(k: Kit, detail: Kit | null, l: CenterLayout): void {
  for (const pl of l.fence)
    for (let i = 1; i < pl.length; i++) {
      const a = pl[i - 1];
      const b = pl[i];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ux = (b.x - a.x) / len;
      const uy = (b.y - a.y) / len;
      const heading = Math.atan2(ux, uy);
      for (const h of [0.25, 1.15]) k.box(place((a.x + b.x) / 2, (a.y + b.y) / 2, 0, heading), 0, h, 0, 0.05, 0.05, len, C.white);
      for (let s = 0; s <= len; s += 2.4) k.box(place(a.x + ux * s, a.y + uy * s, 0, heading), 0, 0.68, 0, 0.09, 1.36, 0.09, C.white);
      if (detail) for (let s = 0.12; s < len; s += 0.15) detail.box(place(a.x + ux * s, a.y + uy * s, 0, heading), 0, 0.64, 0, 0.032, 1.22, 0.032, C.white);
    }
}

/** Đèn đường hai cần (ảnh 4, 5, 7) */
function streetLamp(k: Kit, glow: Kit, p: Placed): void {
  const m = place(p.x, p.y, 0, p.heading);
  k.cyl(m, 0, 4.4, 0, 0.07, 0.11, 8.8, C.steel, 8);
  for (const s of [-1, 1]) {
    k.rod(m, new THREE.Vector3(0, 8.6, 0), new THREE.Vector3(0, 9.0, s * 1.7), 0.045, C.steel, 6);
    k.box(m, 0, 9.0, s * 1.95, 0.24, 0.1, 0.6, "#4B5563");
    glow.box(m, 0, 8.94, s * 1.95, 0.18, 0.02, 0.48, "#FFFBEA");
  }
}

/** Cột điện bê tông + xà ngang; dây điện vẽ riêng */
function powerPole(k: Kit, p: Pt): void {
  const m = place(p.x, p.y);
  k.cyl(m, 0, 5.25, 0, 0.12, 0.17, 10.5, "#A7A9AC", 8);
  k.box(m, 0, 9.7, 0, 0.12, 0.12, 1.8, "#7C8085");
}

/** Cọc tiêu cam sọc trắng (ảnh 1, 3, 4) */
function cone(k: Kit, p: Pt): void {
  const m = place(p.x, p.y);
  k.box(m, 0, 0.02, 0, 0.38, 0.04, 0.38, C.dark);
  k.cyl(m, 0, 0.35, 0, 0.03, 0.17, 0.62, C.cone, 12);
  k.cyl(m, 0, 0.3, 0, 0.115, 0.13, 0.07, "#FFFFFF", 12);
  k.cyl(m, 0, 0.46, 0, 0.08, 0.095, 0.06, "#FFFFFF", 12);
}

/** Cây tán tròn */
function tree(k: Kit, t: CenterLayout["trees"][number], i: number): void {
  const m = place(t.x, t.y);
  const shades = ["#3F7D3A", "#4E8F45", "#5C9E4F", "#46803F"];
  k.cyl(m, 0, t.h * 0.22, 0, 0.14, 0.22, t.h * 0.44, C.trunk, 6);
  const g = new THREE.IcosahedronGeometry(t.r, 1);
  k.prim(g, shades[i % shades.length], local(m, 0, t.h * 0.44 + t.r * 0.7, 0));
  const g2 = new THREE.IcosahedronGeometry(t.r * 0.7, 1);
  k.prim(g2, shades[(i + 1) % shades.length], local(m, t.r * 0.45, t.h * 0.44 + t.r * 1.15, -t.r * 0.2));
}

/** Đường phố hai chiều, dải phân cách có cây bụi, vạch kẻ, vỉa hè (ảnh từ trên cao: đường đỏ song song khu thi) */
function streetAndGround(k: Kit, l: CenterLayout): void {
  const r = l.road;
  const len = r.x1 - r.x0;
  const cx = (r.x0 + r.x1) / 2;
  k.box(place(cx, (l.yard.minY + l.yard.maxY) / 2), 0, -0.08, 0, 760, 0.04, 760, C.rice);
  k.box(place((l.yard.minX + l.yard.maxX) / 2, (l.yard.minY + l.yard.maxY) / 2), 0, -0.03, 0, l.yard.maxX - l.yard.minX, 0.02, l.yard.maxY - l.yard.minY, C.yard);
  const dw = l.driveway;
  k.box(place((dw.minX + dw.maxX) / 2, (dw.minY + dw.maxY) / 2), 0, -0.015, 0, dw.maxX - dw.minX, 0.02, dw.maxY - dw.minY, C.drive);
  k.box(place(cx, (r.north + r.south) / 2), 0, -0.04, 0, len, 0.02, r.north - r.south, C.asphalt);
  // dải phân cách + cây bụi
  const my = (r.median[0] + r.median[1]) / 2;
  k.box(place(cx, my), 0, 0.12, 0, len, 0.25, r.median[1] - r.median[0], C.median);
  k.box(place(cx, my), 0, 0.42, 0, len, 0.35, 0.6, C.hedge);
  // vạch kẻ: nét đứt giữa mỗi chiều, nét liền sát lề
  for (const [y0, y1] of [
    [r.median[1], r.north],
    [r.south, r.median[0]],
  ] as const) {
    const ym = (y0 + y1) / 2;
    for (let x = r.x0; x < r.x1; x += 9) k.box(place(x + 1.5, ym), 0, -0.025, 0, 3, 0.01, 0.15, C.paint);
    for (const ye of [y0 + 0.35, y1 - 0.35]) k.box(place(cx, ye), 0, -0.025, 0, len, 0.01, 0.15, C.paint);
  }
  // vỉa hè (cao 15 cm) + bó vỉa
  for (const s of l.sidewalks) {
    const sx = (s.minX + s.maxX) / 2;
    const sy = (s.minY + s.maxY) / 2;
    k.box(place(sx, sy), 0, 0.07, 0, s.maxX - s.minX, 0.15, s.maxY - s.minY, C.sidewalk);
    for (const ye of [s.minY + 0.12, s.maxY - 0.12]) k.box(place(sx, ye), 0, 0.09, 0, s.maxX - s.minX, 0.17, 0.24, C.curb);
  }
  // bồn cây bê tông dọc sân phía tây
  for (const p of l.planters) {
    const m = place(p.x, p.y);
    k.box(m, 0, 0.3, 0, p.w, 0.6, p.d, "#B9B4AA");
    k.ball(m, 0, 0.85, 0, 0.6, "#4E8F45", 8, 0.7);
  }
}

export interface CenterGeometry {
  base: THREE.BufferGeometry;
  glass: THREE.BufferGeometry;
  glow: THREE.BufferGeometry;
  decals: THREE.BufferGeometry;
  /** Số đỉnh lớp chung (báo cáo hiệu năng / test) */
  verts: number;
  dispose(): void;
}

const CROWD_SHIRTS = ["#F5F5F0", "#D62828", "#1E3A8A", "#6B7280", "#F4A261", "#2A9D8F", "#E9C46A", "#111827", "#C084FC", "#93C5FD"];
const CROWD_PANTS = ["#1F2937", "#374151", "#1E3A8A", "#4B5563", "#111827"];
const SKINS = ["#E0B48C", "#D7A27A", "#EBC39F", "#C9946B"];

/**
 * Phần NHẸ của khu sát hạch (dựng ngay khi vào màn): đường, sân, hàng rào, chốt giám khảo, nhà chờ + 4 xe thi, cổng,
 * nhà, đèn, cọc tiêu. Người, cây, xe đậu… dựng sau, từng đợt (buildDetailStage) – người dùng 22/10: tải mô hình từ từ.
 * hideNo: số xe người chơi đang dùng (xe đó đang ở vạch xuất phát – không vẽ trong nhà chờ).
 */
export function buildCenterGeometry(l: CenterLayout, opts: { hideNo?: number | null } = {}): CenterGeometry {
  const base = new Kit();
  const glass = new Kit();
  const glow = new Kit();
  const decalKit = new UvKit();

  streetAndGround(base, l);
  fence(base, null, l);
  examinerBooth(base, glass, glow, l);
  waitingShelter(base, l);
  parkingShelter(base, l);
  ledBoardFrame(base, l);
  adminBuilding(base, glass, l);
  gateArch(base, glow, l);
  gasStation(base, glow, l);
  for (const p of l.lamps) streetLamp(base, glow, p);
  for (const p of l.poles) powerPole(base, p);
  for (const p of l.cones) cone(base, p);

  // xe thi số 1–4 dưới mái chờ (thấy cả trong gương khi xuất phát) – trừ xe người chơi đang dùng
  for (const b of l.waitingBikes) if (b.no !== opts.hideNo) parkedBike(base, b, decalKit, false);
  // xe buýt sát hạch
  const bus = createModel("bus");
  const busM = place(l.bus.x, l.bus.y, 0, l.bus.heading);
  base.add(bus.paint, "#F4F5F7", busM);
  base.add(bus.fixed, null, busM);
  bus.paint.dispose();
  bus.fixed.dispose();

  const verts = base.verts;
  const out: CenterGeometry = {
    verts,
    base: base.merge(),
    glass: glass.merge(),
    glow: glow.merge(),
    decals: decalKit.merge(),
    dispose() {
      out.base.dispose();
      out.glass.dispose();
      out.glow.dispose();
      out.decals.dispose();
    },
  };
  return out;
}

/** Các đợt dựng lớp chi tiết: người (luôn có – kể cả máy yếu), xe đậu + song rào + dây điện, cây */
export type DetailStage = "nguoi" | "xe-rao" | "cay";
export const detailStages = (lite: boolean): DetailStage[] => (lite ? ["nguoi"] : ["nguoi", "xe-rao", "cay"]);

export interface DetailGeometry {
  geo: THREE.BufferGeometry;
  decals: THREE.BufferGeometry | null;
  wires: THREE.BufferGeometry | null;
  verts: number;
  dispose(): void;
}

/** Dựng một đợt chi tiết (chỉ camera chính vẽ – lớp DETAIL_LAYER) */
export function buildDetailStage(l: CenterLayout, stage: DetailStage): DetailGeometry {
  const k = new Kit();
  let decals: THREE.BufferGeometry | null = null;
  let wires: THREE.BufferGeometry | null = null;
  if (stage === "nguoi") {
    const rnd = seeded(7);
    for (const e of l.examiners) seatedPerson(k, e, { shirt: "#CBB98A", pants: "#3F4A3C" }, 0.25, "chair");
    l.stools.forEach((s, i) => {
      if (l.seated.includes(s))
        seatedPerson(k, s, {
          shirt: CROWD_SHIRTS[Math.floor(rnd() * CROWD_SHIRTS.length)],
          pants: CROWD_PANTS[Math.floor(rnd() * CROWD_PANTS.length)],
          skin: SKINS[i % SKINS.length],
          helmet: rnd() < 0.25 ? "#F8F8F8" : null,
        });
      else k.box(place(s.x, s.y, 0, s.heading), 0, 0.21, 0.02, 0.32, 0.42, 0.32, C.red);
    });
    standingPerson(k, l.staff[0], { shirt: "#F5F5F0", pants: "#1F2937" });
    standingPerson(k, l.staff[1], { shirt: "#7CC6E8", pants: "#111827" });
  } else if (stage === "xe-rao") {
    const uv = new UvKit();
    for (const b of l.parkedBikes) parkedBike(k, b, uv, true);
    decals = uv.merge();
    fence(new Kit(), k, l); // chỉ lấy song rào (thanh ngang + trụ đã có ở lớp chung)
    // dây điện: 3 sợi võng nhẹ giữa các cột
    if (l.poles.length > 1) {
      const pos: number[] = [];
      const h = (t: number) => 9.7 - 0.7 * 4 * t * (1 - t);
      for (let i = 1; i < l.poles.length; i++) {
        const a = l.poles[i - 1];
        const b = l.poles[i];
        for (const off of [-0.8, 0, 0.8])
          for (let s = 0; s < 8; s++) {
            const t0 = s / 8;
            const t1 = (s + 1) / 8;
            pos.push(a.x + (b.x - a.x) * t0, h(t0), -(a.y + off), a.x + (b.x - a.x) * t1, h(t1), -(a.y + off));
          }
      }
      wires = new THREE.BufferGeometry();
      wires.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    }
  } else {
    l.trees.forEach((t, i) => tree(k, t, i));
  }
  const verts = k.verts;
  const geo = k.merge();
  return {
    geo,
    decals,
    wires,
    verts,
    dispose() {
      geo.dispose();
      decals?.dispose();
      wires?.dispose();
    },
  };
}

/** Mặt chữ (biển hiệu) cần vẽ bằng ảnh: vị trí, hướng (mặt quay về phía heading), kích thước */
export interface TextPanel {
  key: "arch" | "admin" | "sign" | "bus";
  x: number;
  y: number;
  z: number;
  heading: number;
  w: number;
  h: number;
}

export function textPanels(l: CenterLayout): TextPanel[] {
  const a = l.arch;
  const span = a.x1 - a.x0 - 1.8;
  const mid = (a.x0 + a.x1) / 2;
  return [
    { key: "arch", x: mid, y: a.y - 0.12, z: a.height + 1.25, heading: Math.PI, w: span, h: 1.05 },
    { key: "arch", x: mid, y: a.y + 0.12, z: a.height + 1.25, heading: 0, w: span, h: 1.05 },
    { key: "admin", x: (l.admin.minX + l.admin.maxX) / 2, y: l.admin.minY - 0.25, z: l.admin.h - 1.1, heading: Math.PI, w: 17, h: 1.6 },
    { key: "sign", x: l.sign.x, y: l.sign.y - 0.03, z: 1.3, heading: Math.PI, w: 1.42, h: 1.04 },
    // xe buýt đỗ quay đầu về bắc: thân kéo dài về phía nam từ cản trước – chữ dán hông bên đông
    { key: "bus", x: l.bus.x + 1.27, y: l.bus.y - 5.2, z: 2.0, heading: Math.PI / 2, w: 3.6, h: 0.55 },
  ];
}
