// Xe kiểu "đồ chơi" (bo tròn, màu tươi) cho "Hành trình đến trường". Kích thước theo xe nền của mô phỏng (dài × rộng ở
// traffic/specs.ts), khối đơn giản hoá. Gốc toạ độ: TÂM xe trên mặt đất, +z là đầu xe, −x là bên PHẢI xe.
// Phần "sơn" dùng vật liệu đánh dấu paint (đổi màu theo từng xe khi vẽ hàng loạt), kính dùng vật liệu glass (trong suốt).

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export interface ToyVehicle {
  root: THREE.Group;
  /** Chỗ ngồi (toạ độ trong xe, độ cao mặt yên / mặt ghế): [0] người lái, [1…] người ngồi sau / hành khách. */
  seats: THREE.Vector3[];
  /** Tay lái / vô lăng. */
  bar: THREE.Vector3;
  /** Chiều dài xe (m). */
  length: number;
  /** Bánh xe (để quay khi lăn) và giò đạp (xe đạp). */
  wheels: THREE.Object3D[];
  crank?: THREE.Object3D;
  /** Tư thế chân [đùi, gối] (rad) theo chỗ ngồi – thiếu thì ngồi kiểu ghế. */
  legs?: ([number, number] | undefined)[];
}

/** Mức chi tiết khi dựng: 1 = đầy đủ (xe người chơi / xem thử), 0 = gọn (dòng xe nền vẽ hàng loạt). */
let LOD = 1;
export function withLod<T>(lod: 0 | 1, fn: () => T): T {
  const old = LOD;
  LOD = lod;
  try {
    return fn();
  } finally {
    LOD = old;
  }
}
const lo = (full: number, low: number) => (LOD ? full : low);

const mats = new Map<string, THREE.Material>();
function cached<T extends THREE.Material>(k: string, make: () => T): T {
  let m = mats.get(k) as T | undefined;
  if (!m) {
    m = make();
    mats.set(k, m);
  }
  return m;
}
/** Vật liệu cố định (lốp, kính đèn, ghế…). */
export function mat(color: string, rough = 0.45, metal = 0): THREE.MeshStandardMaterial {
  return cached(`${color}|${rough}|${metal}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
}
/** Vật liệu SƠN: màu thân xe (sáng / tối hơn l). Vẽ hàng loạt thì màu từng xe nhân vào. */
function pm(color: string, l = 0, rough = 0.42): THREE.MeshStandardMaterial {
  return cached(`${color}|${l}|${rough}|paint`, () => {
    const m = new THREE.MeshStandardMaterial({ color: shade(color, l), roughness: rough, metalness: 0.02 });
    m.userData.paint = true;
    return m;
  });
}
/** Kính xe: trong suốt để thấy người lái bên trong. */
export const GLASS = (() => {
  const m = new THREE.MeshStandardMaterial({ color: "#7FA9C6", roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55, depthWrite: false });
  m.userData.glass = true;
  return m;
})();
const lampMat = (color: string, glow: string) =>
  cached(`lamp|${color}`, () => new THREE.MeshStandardMaterial({ color, emissive: glow, emissiveIntensity: 0.5, roughness: 0.15 }));

function shade(c: string, l: number): string {
  return l === 0 ? c : new THREE.Color(c).offsetHSL(0, 0, l).getStyle();
}

/** Khung dựng: thêm khối vào nhóm. */
function kit(g: THREE.Group) {
  const add = <T extends THREE.Object3D>(m: T, x: number, y: number, z: number): T => {
    m.position.set(x, y, z);
    m.traverse((o) => ((o as THREE.Mesh).castShadow = true));
    g.add(m);
    return m;
  };
  const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number, seg = 3) =>
    add(
      new THREE.Mesh(
        new RoundedBoxGeometry(w, h, d, LOD ? seg : Math.max(w, h, d) < 0.35 ? 1 : 2, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)),
        m,
      ),
      x,
      y,
      z,
    );
  const ball = (r: number, m: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
    const b = add(new THREE.Mesh(new THREE.SphereGeometry(r, lo(16, 9), lo(10, 6)), m), x, y, z);
    b.scale.set(sx, sy, sz);
    return b;
  };
  /** Ống tròn nối hai điểm. */
  const tube = (a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material, seg = 10) => {
    const len = a.distanceTo(b);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, lo(seg, Math.min(seg, 6))), m);
    t.position.copy(a).add(b).multiplyScalar(0.5);
    t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    t.castShadow = true;
    g.add(t);
    return t;
  };
  return { add, rbox, ball, tube };
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Vuốt thon khối theo chiều cao: đỉnh co lại tx (ngang), tz (dọc) – kính chắn gió / kính sau nghiêng. */
function taper(geo: THREE.BufferGeometry, tx: number, tz: number) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const t = (p.getY(i) - bb.min.y) / (bb.max.y - bb.min.y);
    p.setX(i, p.getX(i) * (1 - (1 - tx) * t));
    p.setZ(i, p.getZ(i) * (1 - (1 - tz) * t));
  }
  geo.computeVertexNormals();
}

/** Bánh xe máy / ô tô: lốp (xuyến), vành, moay-ơ – trục theo trục x. */
function wheel(r: number, tyre: number, width: number, rimColor = "#C9CED6"): THREE.Group {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(r - tyre, tyre, lo(10, 6), lo(28, 16)), mat("#26262A", 0.85));
  t.rotation.y = Math.PI / 2;
  t.scale.z = width / (2 * tyre);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r - tyre * 1.6, r - tyre * 1.6, width * 0.7, lo(20, 12)), mat(rimColor, 0.3, 0.4));
  rim.rotation.z = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, width * 1.1, lo(12, 6)), mat("#8E949C", 0.35, 0.5));
  hub.rotation.z = Math.PI / 2;
  g.add(t, rim, hub);
  g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
  return g;
}

/** Bánh xe đạp: lốp mảnh, vành, nan hoa, moay-ơ. */
function spokeWheel(r: number): THREE.Group {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(r - 0.025, 0.025, 8, 32), mat("#26262A", 0.85));
  t.rotation.y = Math.PI / 2;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.055, 0.012, 6, 32), mat("#C9CED6", 0.3, 0.5));
  rim.rotation.y = Math.PI / 2;
  g.add(t, rim);
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 2 * (r - 0.06), 4), mat("#D7DBE0", 0.3, 0.5));
    s.rotation.x = (i * Math.PI) / 8;
    g.add(s);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.09, 10), mat("#8E949C", 0.35, 0.5));
  hub.rotation.z = Math.PI / 2;
  g.add(hub);
  g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
  return g;
}

/**
 * Dè chắn bùn / vòm bánh: cung ống ôm bánh. Góc trong mặt phẳng y–z của bánh: 0 = phía trước, π/2 = đỉnh bánh, π = phía sau.
 */
function fender(r: number, width: number, m: THREE.Material, from: number, to: number): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(r, r, width, lo(24, 12), 1, true, from, to - from);
  const f = new THREE.Mesh(geo, m);
  f.rotation.z = Math.PI / 2;
  f.castShadow = true;
  f.userData.doubleSide = true;
  return f;
}

/** Gương chiếu hậu trên tay lái xe hai bánh: cần nghiêng ra ngoài + ra sau, mặt gương bầu dục quay về người lái. */
function handlebarMirrors(g: THREE.Group, x: number, y: number, z: number) {
  const { tube, ball } = kit(g);
  for (const sd of [-1, 1]) {
    const a = V(sd * x, y, z);
    const b = V(sd * (x + 0.08), y + 0.2, z - 0.06);
    tube(a, b, 0.011, mat("#2A2A2E", 0.5), 6);
    const m = ball(0.065, mat("#2A2A2E", 0.4), b.x + sd * 0.02, b.y + 0.04, b.z, 1.2, 0.75, 0.32);
    m.rotation.set(0.15, sd * 0.35, -sd * 0.2);
    const gl = ball(0.054, mat("#DCE6F0", 0.12, 0.8), b.x + sd * 0.02, b.y + 0.04, b.z - 0.02, 1.2, 0.75, 0.12);
    gl.rotation.copy(m.rotation);
  }
}

/** Biển số (nền trắng, viền tối) – không ghi số thật. */
function plate(g: THREE.Group, w: number, h: number, x: number, y: number, z: number, back = true) {
  const { rbox } = kit(g);
  rbox(w + 0.02, h + 0.02, 0.012, 0.006, mat("#2B2B30", 0.5), x, y, z + (back ? 0.004 : -0.004), 2);
  rbox(w, h, 0.012, 0.006, mat("#F2F2EE", 0.5), x, y, z + (back ? -0.004 : 0.004), 2);
}

/**
 * Xe tay ga (dài ~1,9 m): bánh 0,27 m; thân sau phủ phía trên bánh sau (có khe hở + dè), sàn để chân thấp giữa hai bánh,
 * ốp trước sau bánh trước, phuộc + dè trước, gương chĩa xéo. ebike: xe đạp điện (bánh nhỏ hơn, có bàn đạp + giỏ trước).
 */
export function toyScooter(color: string, ebike = false): ToyVehicle {
  const g = new THREE.Group();
  const { add, rbox, ball, tube } = kit(g);
  const R = ebike ? 0.24 : 0.27;
  const zF = ebike ? 0.6 : 0.64;
  const zR = ebike ? -0.6 : -0.64;
  const wf = wheel(R, 0.07, ebike ? 0.1 : 0.13);
  wf.position.set(0, R, zF);
  const wr = wheel(R, 0.075, ebike ? 0.11 : 0.15);
  wr.position.set(0, R, zR);
  g.add(wf, wr);
  // dè trước + phuộc
  const ff = fender(R + 0.05, 0.16, pm(color), Math.PI * 0.18, Math.PI * 0.82);
  ff.position.set(0, R, zF);
  g.add(ff);
  const top = V(0, ebike ? 1.06 : 1.16, zF - 0.17);
  for (const sd of [-1, 1]) tube(V(sd * 0.075, R, zF), V(sd * 0.075, top.y - 0.08, top.z), 0.024, mat("#B8BEC6", 0.3, 0.5));
  // ốp trước (khiên chắn chân) – nằm sau bánh trước, nối từ sàn lên đầu xe
  const shield = rbox(0.42, top.y - 0.38, 0.16, 0.07, pm(color), 0, (top.y + 0.38) / 2, zF - R - 0.11, 4);
  shield.rotation.x = -0.22;
  // cổ lái + đầu xe + tay lái
  rbox(0.34, 0.15, 0.2, 0.06, pm(color), 0, top.y + 0.06, zF - 0.12);
  tube(V(-0.33, top.y + 0.08, zF - 0.16), V(0.33, top.y + 0.08, zF - 0.16), 0.022, mat("#2E2E33", 0.6));
  for (const sd of [-1, 1]) tube(V(sd * 0.27, top.y + 0.08, zF - 0.16), V(sd * 0.36, top.y + 0.08, zF - 0.16), 0.032, mat("#1E1E22", 0.8));
  handlebarMirrors(g, 0.27, top.y + 0.1, zF - 0.19);
  // đèn pha + xi nhan trước
  ball(0.075, lampMat("#FFF8E0", "#FFE7A0"), 0, top.y + 0.04, zF - 0.01, 1, 1, 0.6);
  for (const sd of [-1, 1]) ball(0.03, lampMat("#F2A33A", "#7A4A10"), sd * 0.15, top.y + 0.03, zF - 0.03);
  // sàn để chân thấp giữa hai bánh + khung dưới sàn
  const floorY = ebike ? 0.32 : 0.36;
  rbox(0.4, 0.09, 0.46, 0.035, mat("#3A3A40", 0.7), 0, floorY, 0.04);
  rbox(0.3, 0.14, 0.5, 0.05, pm(color, -0.12), 0, floorY - 0.06, -0.12);
  // thân sau: phủ phía trên bánh sau, đáy cao hơn đỉnh lốp (khe hở ~ 0,06 m)
  const tyreTop = 2 * R;
  rbox(0.38, 0.3, 0.9, 0.13, pm(color), 0, tyreTop + 0.06 + 0.15, zR + 0.16, 4);
  const rf = fender(R + 0.045, 0.17, pm(color, -0.2), Math.PI * 0.45, Math.PI * 0.98);
  rf.position.set(0, R, zR);
  g.add(rf);
  // cụm máy / động cơ điện + giảm xóc bên TRÁI (+x), ống xả bên PHẢI (−x)
  rbox(0.12, 0.16, 0.42, 0.05, mat("#7C828A", 0.35, 0.4), 0.12, R + 0.05, zR + 0.18);
  tube(V(0.13, R + 0.06, zR + 0.0), V(0.13, tyreTop + 0.1, zR + 0.12), 0.02, mat("#D2453A", 0.4), 8);
  if (!ebike) {
    const muffler = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.32, lo(4, 2), lo(10, 6)), mat("#9AA0A8", 0.25, 0.6)), -0.13, R + 0.02, zR - 0.02);
    muffler.rotation.x = Math.PI / 2 + 0.15;
  }
  // yên dài (người lái + người ngồi sau)
  const seatY = tyreTop + 0.06 + 0.3 + 0.05;
  rbox(0.32, 0.1, 0.72, 0.045, mat("#2B2B30", 0.75), 0, seatY, zR + 0.26);
  // tay nắm sau, đèn hậu, biển số
  rbox(0.3, 0.035, 0.14, 0.015, mat("#2E2E33", 0.6), 0, seatY - 0.01, zR - 0.17, 2);
  ball(0.055, lampMat("#E0453A", "#801810"), 0, tyreTop + 0.16, zR - 0.3, 1.4, 0.7, 0.6);
  plate(g, 0.19, 0.11, 0, tyreTop + 0.0, zR - 0.32);
  let crank: THREE.Group | undefined;
  if (ebike) {
    // giỏ trước + bàn đạp (giò đạp quay quanh trục giữa sàn)
    rbox(0.3, 0.18, 0.2, 0.04, mat("#3D4048", 0.6), 0, top.y - 0.06, zF + 0.1);
    crank = new THREE.Group();
    crank.position.set(0, floorY - 0.06, 0.04);
    for (const sd of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.16, 0.025), mat("#2E2E33", 0.6));
      arm.position.set(sd * 0.23, sd * 0.07, 0);
      const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.05), mat("#1E1E22", 0.8));
      pedal.position.set(sd * 0.27, sd * 0.14, 0);
      crank.add(arm, pedal);
    }
    g.add(crank);
  }
  return {
    root: g,
    seats: [V(0, seatY + 0.05, zR + 0.42), V(0, seatY + 0.05, zR + 0.04)],
    bar: V(0, top.y + 0.08, zF - 0.16),
    length: 1.9,
    wheels: [wf, wr],
    crank,
    legs: [
      [-0.7, 0.75],
      [-0.85, 0.95],
    ],
  };
}

/**
 * Xe số (dài ~1,9 m): bánh 0,29 m, khung ống cong dưới yên, khiên chắn chân mảnh, lốc máy lộ ra giữa hai bánh,
 * ống xả bên phải, ốp xích bên trái, hai giảm xóc sau, baga sau.
 */
export function toyUnderbone(color: string): ToyVehicle {
  const g = new THREE.Group();
  const { add, rbox, ball, tube } = kit(g);
  const R = 0.29;
  const zF = 0.63;
  const zR = -0.6;
  const wf = wheel(R, 0.06, 0.1);
  wf.position.set(0, R, zF);
  const wr = wheel(R, 0.065, 0.12);
  wr.position.set(0, R, zR);
  g.add(wf, wr);
  const ff = fender(R + 0.04, 0.12, pm(color), Math.PI * 0.15, Math.PI * 0.75);
  ff.position.set(0, R, zF);
  g.add(ff);
  const head = V(0, 1.0, zF - 0.2);
  for (const sd of [-1, 1]) tube(V(sd * 0.065, R, zF), V(sd * 0.065, head.y - 0.04, head.z), 0.022, mat("#B8BEC6", 0.3, 0.5));
  // đầu đèn + tay lái + gương
  rbox(0.3, 0.2, 0.24, 0.08, pm(color), 0, head.y + 0.04, head.z + 0.04);
  ball(0.07, lampMat("#FFF8E0", "#FFE7A0"), 0, head.y + 0.05, head.z + 0.16, 1, 1, 0.6);
  for (const sd of [-1, 1]) ball(0.028, lampMat("#F2A33A", "#7A4A10"), sd * 0.17, head.y + 0.02, head.z + 0.12);
  tube(V(-0.32, head.y + 0.12, head.z - 0.02), V(0.32, head.y + 0.12, head.z - 0.02), 0.02, mat("#B8BEC6", 0.3, 0.5));
  for (const sd of [-1, 1]) tube(V(sd * 0.26, head.y + 0.12, head.z - 0.02), V(sd * 0.36, head.y + 0.12, head.z - 0.02), 0.03, mat("#1E1E22", 0.8));
  handlebarMirrors(g, 0.25, head.y + 0.14, head.z - 0.04);
  // khiên chắn chân mảnh
  const shield = rbox(0.32, 0.46, 0.1, 0.05, pm(color), 0, 0.72, zF - 0.34, 4);
  shield.rotation.x = -0.3;
  // khung ống cong dưới yên
  const curve = new THREE.CatmullRomCurve3([V(0, head.y - 0.06, head.z - 0.04), V(0, 0.62, 0.08), V(0, 0.54, -0.12), V(0, 0.7, -0.32)]);
  add(new THREE.Mesh(new THREE.TubeGeometry(curve, lo(16, 8), 0.06, lo(10, 6)), pm(color, -0.1)), 0, 0, 0);
  // lốc máy + đầu xi lanh
  rbox(0.26, 0.24, 0.36, 0.07, mat("#9AA0A8", 0.35, 0.45), 0, 0.37, -0.02);
  const cyl = rbox(0.2, 0.18, 0.18, 0.05, mat("#B8BEC6", 0.3, 0.5), 0, 0.46, 0.18);
  cyl.rotation.x = 0.5;
  // gác chân người lái + người sau
  for (const z of [-0.02, -0.38]) tube(V(-0.24, 0.3, z), V(0.24, 0.3, z), 0.014, mat("#2E2E33", 0.6), 6);
  // thân sau + yên + dè sau
  const tyreTop = 2 * R;
  rbox(0.3, 0.2, 0.64, 0.09, pm(color), 0, tyreTop + 0.04 + 0.1, zR + 0.2, 4);
  const seatY = tyreTop + 0.04 + 0.2 + 0.05;
  rbox(0.28, 0.1, 0.7, 0.045, mat("#2B2B30", 0.75), 0, seatY, zR + 0.32);
  const rf = fender(R + 0.04, 0.13, pm(color, -0.2), Math.PI * 0.45, Math.PI * 0.95);
  rf.position.set(0, R, zR);
  g.add(rf);
  // ốp xích bên trái, ống xả bên phải, hai giảm xóc sau
  rbox(0.04, 0.1, 0.6, 0.03, mat("#2B2B30", 0.6), 0.1, R + 0.02, zR + 0.3);
  tube(V(-0.08, 0.32, 0.12), V(-0.15, 0.27, -0.12), 0.025, mat("#9AA0A8", 0.25, 0.6));
  const muffler = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.34, lo(4, 2), lo(10, 6)), mat("#B8BEC6", 0.25, 0.6)), -0.16, 0.3, -0.38);
  muffler.rotation.x = Math.PI / 2 - 0.12;
  for (const sd of [-1, 1]) tube(V(sd * 0.12, R + 0.02, zR + 0.02), V(sd * 0.12, tyreTop + 0.08, zR + 0.12), 0.018, mat("#2B2B30", 0.5), 8);
  // baga sau, đèn hậu, biển số
  rbox(0.26, 0.025, 0.24, 0.01, mat("#9AA0A8", 0.3, 0.5), 0, seatY - 0.02, zR - 0.12, 2);
  ball(0.05, lampMat("#E0453A", "#801810"), 0, tyreTop + 0.1, zR - 0.17, 1.4, 0.7, 0.6);
  plate(g, 0.19, 0.11, 0, tyreTop - 0.04, zR - 0.2);
  return {
    root: g,
    seats: [V(0, seatY + 0.05, zR + 0.52), V(0, seatY + 0.05, zR + 0.1)],
    bar: V(0, head.y + 0.12, head.z - 0.02),
    length: 1.9,
    wheels: [wf, wr],
    legs: [
      [-1.0, 1.35],
      [-1.0, 1.35],
    ],
  };
}

/** Xe đạp (học sinh đi học): khung tam giác, bánh nan hoa, giỏ trước, baga sau, giò đạp quay được. */
export function toyBicycle(color: string): ToyVehicle {
  const g = new THREE.Group();
  const { rbox, tube, ball } = kit(g);
  const R = 0.34;
  const zF = 0.53;
  const zR = -0.53;
  const wf = spokeWheel(R);
  wf.position.set(0, R, zF);
  const wr = spokeWheel(R);
  wr.position.set(0, R, zR);
  g.add(wf, wr);
  const bb = V(0, 0.3, -0.05);
  const seat = V(0, 0.86, -0.26);
  const headTop = V(0, 0.92, 0.36);
  const headBot = V(0, 0.74, 0.4);
  const frame = pm(color);
  tube(bb, seat, 0.022, frame);
  tube(seat.clone().setY(0.82), headTop, 0.022, frame);
  tube(bb, headBot, 0.026, frame);
  tube(headBot, headTop, 0.03, frame);
  for (const sd of [-1, 1]) {
    tube(bb, V(sd * 0.05, R, zR), 0.014, frame);
    tube(V(0, 0.8, -0.24), V(sd * 0.05, R, zR), 0.013, frame);
    tube(headBot, V(sd * 0.05, R, zF), 0.016, mat("#C9CED6", 0.3, 0.5));
  }
  // cọc yên + yên, cổ lái + ghi đông
  tube(seat, seat.clone().setY(0.92), 0.014, mat("#C9CED6", 0.3, 0.5));
  rbox(0.15, 0.06, 0.26, 0.03, mat("#2B2B30", 0.7), 0, 0.94, -0.28);
  const bar = V(0, 1.04, 0.32);
  tube(headTop, bar, 0.016, mat("#C9CED6", 0.3, 0.5));
  tube(V(-0.27, bar.y, bar.z), V(0.27, bar.y, bar.z), 0.014, mat("#C9CED6", 0.3, 0.5));
  for (const sd of [-1, 1]) tube(V(sd * 0.22, bar.y, bar.z), V(sd * 0.3, bar.y, bar.z), 0.024, mat("#1E1E22", 0.8));
  // giỏ trước, đèn trước, baga + phản quang sau, dè
  rbox(0.32, 0.2, 0.24, 0.04, mat("#3D4048", 0.6), 0, 0.92, 0.56);
  ball(0.04, lampMat("#FFF8E0", "#FFE7A0"), 0, 0.82, 0.66, 1, 1, 0.6);
  rbox(0.16, 0.02, 0.32, 0.01, mat("#9AA0A8", 0.3, 0.5), 0, 0.76, zR + 0.06, 2);
  ball(0.03, lampMat("#E0453A", "#801810"), 0, 0.72, zR - 0.12, 1.4, 0.8, 0.5);
  for (const [z, a, b] of [
    [zF, 0.2, 0.7],
    [zR, 0.4, 0.95],
  ] as const) {
    const f = fender(R + 0.03, 0.06, pm(color, -0.1), Math.PI * a, Math.PI * b);
    f.position.set(0, R, z);
    g.add(f);
  }
  // giò đạp + đĩa xích (quay quanh trục giữa)
  const crank = new THREE.Group();
  crank.position.copy(bb);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), mat("#9AA0A8", 0.3, 0.5));
  ring.rotation.y = Math.PI / 2;
  ring.position.x = -0.05;
  crank.add(ring);
  for (const sd of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.025), mat("#2E2E33", 0.6));
    arm.position.set(sd * 0.08, sd * 0.075, 0);
    const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.05), mat("#1E1E22", 0.8));
    pedal.position.set(sd * 0.12, sd * 0.15, 0);
    crank.add(arm, pedal);
  }
  crank.traverse((o) => ((o as THREE.Mesh).castShadow = true));
  g.add(crank);
  return { root: g, seats: [V(0, 0.97, -0.28)], bar, length: 1.75, wheels: [wf, wr], crank, legs: [[-0.75, 1.05]] };
}

/** Ô tô con 4,5 × 1,8 m: thân bo tròn, khoang kính trong suốt có mui + trụ màu xe; sedan (có cốp) / suv (đuôi vuông). */
export function toyCar(color: string, kind: "sedan" | "suv" = "sedan"): ToyVehicle {
  const g = new THREE.Group();
  const { rbox, ball, add, tube } = kit(g);
  const R = 0.33;
  const L = 4.5;
  const zA = 1.42;
  const wheels: THREE.Object3D[] = [];
  for (const z of [zA, -zA])
    for (const sd of [-1, 1]) {
      const w = wheel(R, 0.11, 0.24, "#D7DBE0");
      w.position.set(sd * 0.8, R, z);
      g.add(w);
      wheels.push(w);
      const arch = fender(R + 0.07, 0.12, mat("#2B2B30", 0.8), Math.PI * 0.02, Math.PI * 0.98);
      arch.position.set(sd * 0.85, R, z);
      g.add(arch);
    }
  const suv = kind === "suv";
  const bodyTop = suv ? 1.04 : 0.96;
  rbox(1.78, bodyTop - 0.34, L - 0.1, 0.24, pm(color), 0, (bodyTop + 0.34) / 2, 0, 4);
  // khoang kính vuốt thon lên trên (kính trước / sau nghiêng) + mui + trụ A, B, C
  const cabLen = suv ? 2.85 : 2.3;
  const cabZ = suv ? -0.5 : -0.25;
  const cabH = suv ? 0.68 : 0.6;
  const tz = suv ? 0.86 : 0.66;
  const tx = 0.86;
  const cab = rbox(1.6, cabH, cabLen, 0.2, GLASS, 0, bodyTop + cabH / 2 - 0.02, cabZ, 4);
  taper(cab.geometry, tx, tz);
  const top = bodyTop + cabH - 0.02;
  const roof = rbox(1.6 * tx + 0.06, 0.1, cabLen * tz + 0.02, 0.05, pm(color), 0, top, cabZ, 3);
  roof.position.z = cabZ + (suv ? -0.04 : 0);
  for (const sd of [-1, 1]) {
    const xb = sd * 0.78;
    const xt = sd * 0.78 * tx;
    for (const e of [1, -1])
      tube(V(xb, bodyTop - 0.02, cabZ + (e * cabLen) / 2 - e * 0.1), V(xt, top, cabZ + (e * cabLen * tz) / 2 - e * 0.08), 0.045, pm(color), 8);
    tube(V(sd * 0.79, bodyTop - 0.02, cabZ + 0.05), V(sd * 0.79 * (1 + tx) * 0.5 + sd * 0.01, top, cabZ + 0.05), 0.045, pm(color), 8);
    // gương chiếu hậu ngoài
    rbox(0.18, 0.12, 0.08, 0.04, pm(color), sd * 0.97, bodyTop + 0.06, cabZ + cabLen / 2 - 0.05, 2);
    rbox(0.14, 0.09, 0.01, 0.02, mat("#DCE6F0", 0.12, 0.8), sd * 0.98, bodyTop + 0.06, cabZ + cabLen / 2 - 0.095, 2);
    // đèn pha, đèn hậu, tay nắm cửa
    ball(0.12, lampMat("#FFF8E0", "#FFE7A0"), sd * 0.6, 0.8, L / 2 - 0.08, 1.3, 0.75, 0.5);
    rbox(0.32, 0.12, 0.05, 0.04, lampMat("#E0453A", "#801810"), sd * 0.62, 0.84, -L / 2 + 0.07, 2);
    for (const z of [0.1, -0.85]) rbox(0.02, 0.03, 0.14, 0.01, mat("#C9CED6", 0.3, 0.5), sd * 0.9, bodyTop - 0.1, z, 2);
  }
  // lưới tản nhiệt, cản trước / sau, biển số
  rbox(0.9, 0.18, 0.05, 0.05, mat("#2B2B30", 0.6), 0, 0.66, L / 2 - 0.04, 2);
  rbox(1.84, 0.18, 0.24, 0.08, mat("#5A5F68", 0.6), 0, 0.42, L / 2 - 0.1);
  rbox(1.84, 0.18, 0.24, 0.08, mat("#5A5F68", 0.6), 0, 0.42, -L / 2 + 0.1);
  plate(g, 0.5, 0.12, 0, 0.5, L / 2 + 0.03, false);
  plate(g, 0.5, 0.12, 0, 0.62, -L / 2 - 0.02);
  // ghế (thấy qua kính)
  for (const sd of [-1, 1])
    for (const z of [0.25, -0.6]) {
      add(new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.4, 0.12, 2, 0.05), mat("#3D3D45", 0.8)), sd * 0.38, bodyTop - 0.04, z - 0.28);
    }
  return {
    root: g,
    seats: [V(0.38, 0.46, 0.25), V(-0.38, 0.46, 0.25), V(-0.38, 0.46, -0.6), V(0.38, 0.46, -0.6)],
    bar: V(0.38, bodyTop + 0.08, 0.72),
    length: L,
    wheels,
  };
}

/** Xe buýt 10,5 × 2,5 m: thân dưới màu xe, dải kính dài, mui sáng, cửa lên xuống bên phải, gương tai thỏ, bảng tuyến (minh họa – không ghi số). */
export function toyBus(color: string): ToyVehicle {
  const g = new THREE.Group();
  const { rbox, ball, tube } = kit(g);
  const R = 0.5;
  const L = 10.5;
  const wheels: THREE.Object3D[] = [];
  for (const z of [3.3, -3.0])
    for (const sd of [-1, 1]) {
      const w = wheel(R, 0.14, 0.32, "#D7DBE0");
      w.position.set(sd * 1.05, R, z);
      g.add(w);
      wheels.push(w);
      const arch = fender(R + 0.08, 0.1, mat("#2B2B30", 0.8), Math.PI * 0.02, Math.PI * 0.98);
      arch.position.set(sd * 1.22, R, z);
      g.add(arch);
    }
  rbox(2.5, 1.1, L - 0.1, 0.3, pm(color), 0, 0.95, 0, 4);
  rbox(2.42, 1.0, L - 0.4, 0.25, GLASS, 0, 1.98, 0, 3);
  rbox(2.5, 0.5, L - 0.1, 0.28, pm(color, 0.18), 0, 2.7, 0, 4);
  // trụ cửa sổ hai bên
  for (let z = -4.6; z <= 4.0; z += 1.15)
    for (const sd of [-1, 1])
      if (!(sd < 0 && (Math.abs(z - 4.05) < 0.6 || Math.abs(z + 0.55) < 0.6))) rbox(0.06, 1.0, 0.09, 0.03, pm(color, 0.18), sd * 1.21, 1.98, z, 2);
  // cửa lên xuống bên PHẢI (−x): khung tối + kính
  for (const z of [4.1, -0.55]) {
    rbox(0.05, 1.95, 1.0, 0.04, mat("#2B2B30", 0.6), -1.25, 1.42, z, 2);
    rbox(0.05, 1.6, 0.4, 0.03, GLASS, -1.27, 1.48, z - 0.22, 2);
    rbox(0.05, 1.6, 0.4, 0.03, GLASS, -1.27, 1.48, z + 0.22, 2);
  }
  // mặt trước: bảng tuyến, đèn, cản, gương tai thỏ
  rbox(1.6, 0.26, 0.06, 0.05, lampMat("#F29A2E", "#7A4010"), 0, 2.62, L / 2 - 0.02);
  for (const sd of [-1, 1]) {
    ball(0.13, lampMat("#FFF8E0", "#FFE7A0"), sd * 0.9, 0.85, L / 2 - 0.04, 1.2, 0.8, 0.4);
    rbox(0.22, 0.3, 0.05, 0.05, lampMat("#E0453A", "#801810"), sd * 1.0, 1.0, -L / 2 + 0.03, 2);
    tube(V(sd * 1.15, 2.45, L / 2 - 0.3), V(sd * 1.38, 2.2, L / 2 + 0.25), 0.025, mat("#2B2B30", 0.5), 6);
    rbox(0.16, 0.34, 0.08, 0.04, mat("#2B2B30", 0.5), sd * 1.38, 2.0, L / 2 + 0.28, 2);
  }
  rbox(2.54, 0.24, 0.24, 0.08, mat("#5A5F68", 0.6), 0, 0.45, L / 2 - 0.08);
  rbox(2.54, 0.24, 0.24, 0.08, mat("#5A5F68", 0.6), 0, 0.45, -L / 2 + 0.08);
  plate(g, 0.52, 0.14, 0, 0.62, L / 2 + 0.05, false);
  plate(g, 0.52, 0.14, 0, 0.75, -L / 2 - 0.04);
  // hàng ghế (thấy qua kính)
  for (let z = -4.2; z <= 2.6; z += 1.0) for (const sd of [-1, 1]) rbox(0.85, 0.55, 0.12, 0.05, mat("#3F6FA8", 0.8), sd * 0.62, 1.55, z, 2);
  const seats = [V(0.7, 1.2, 4.3)];
  for (const [x, z] of [
    [0.62, 2.9],
    [-0.62, 1.9],
    [0.62, 0.9],
    [-0.62, -1.1],
    [0.62, -2.1],
    [-0.62, -3.1],
  ])
    seats.push(V(x, 1.2, z));
  return { root: g, seats, bar: V(0.7, 1.75, 4.85), length: L, wheels };
}

/** Xe tải 7,5 × 2,3 m: cabin đầu bằng (kính trong suốt), thùng kín sáng màu + dải màu xe, dải vàng cảnh báo phía sau. */
export function toyTruck(color: string): ToyVehicle {
  const g = new THREE.Group();
  const { rbox, ball } = kit(g);
  const L = 7.5;
  const R = 0.48;
  const wheels: THREE.Object3D[] = [];
  for (const z of [2.7, -1.5, -2.55])
    for (const sd of [-1, 1]) {
      const w = wheel(R, 0.14, 0.32, "#D7DBE0");
      w.position.set(sd * 0.98, R, z);
      g.add(w);
      wheels.push(w);
    }
  for (const sd of [-1, 1]) {
    const arch = fender(R + 0.08, 0.36, pm(color, -0.15), Math.PI * 0.05, Math.PI * 0.75);
    arch.position.set(sd * 0.98, R, 2.7);
    g.add(arch);
    const rear = fender(R + 0.08, 0.36, mat("#2B2B30", 0.8), Math.PI * 0.2, Math.PI * 0.9);
    rear.position.set(sd * 0.98, R, -2.0);
    rear.scale.y = 1;
    g.add(rear);
  }
  // khung gầm
  rbox(1.1, 0.26, 7.1, 0.06, mat("#2B2B30", 0.7), 0, 0.72, -0.1);
  // cabin: thân dưới + kính + mui
  const cz = 2.85;
  rbox(2.3, 1.05, 1.75, 0.24, pm(color), 0, 1.25, cz, 4);
  rbox(2.16, 0.78, 1.6, 0.2, GLASS, 0, 2.15, cz, 3);
  rbox(2.3, 0.26, 1.75, 0.12, pm(color), 0, 2.62, cz, 3);
  for (const sd of [-1, 1]) {
    for (const z of [cz + 0.78, cz - 0.78]) rbox(0.08, 0.8, 0.1, 0.03, pm(color), sd * 1.08, 2.15, z, 2);
    ball(0.14, lampMat("#FFF8E0", "#FFE7A0"), sd * 0.82, 0.98, L / 2 - 0.04, 1.2, 0.8, 0.4);
    rbox(0.06, 0.42, 0.1, 0.03, mat("#2B2B30", 0.5), sd * 1.28, 2.05, cz + 0.72, 2);
    rbox(0.14, 0.36, 0.06, 0.04, mat("#DCE6F0", 0.12, 0.8), sd * 1.32, 2.05, cz + 0.7, 2);
    rbox(0.22, 0.3, 0.05, 0.05, lampMat("#E0453A", "#801810"), sd * 1.0, 1.0, -L / 2 + 0.02, 2);
  }
  rbox(1.3, 0.34, 0.06, 0.06, mat("#2B2B30", 0.6), 0, 1.25, L / 2 - 0.02, 2);
  rbox(2.34, 0.26, 0.26, 0.08, mat("#5A5F68", 0.6), 0, 0.58, L / 2 - 0.1);
  plate(g, 0.52, 0.14, 0, 0.6, L / 2 + 0.04, false);
  // thùng kín + dải màu xe + dải vàng cảnh báo điểm mù (không chữ)
  rbox(2.3, 2.3, 5.4, 0.12, mat("#E9ECEF", 0.55), 0, 2.0, -0.95, 3);
  rbox(2.33, 0.24, 5.42, 0.06, pm(color), 0, 1.2, -0.95, 2);
  rbox(1.8, 0.42, 0.04, 0.02, mat("#FFC20E", 0.5), 0, 2.2, -3.66, 2);
  rbox(0.04, 2.0, 0.04, 0.01, mat("#9AA0A8", 0.4), 0, 2.0, -3.66, 2);
  plate(g, 0.52, 0.14, 0, 0.75, -3.68);
  return { root: g, seats: [V(0.55, 1.35, 2.8), V(-0.55, 1.35, 2.8)], bar: V(0.55, 1.9, 3.3), length: L, wheels };
}
