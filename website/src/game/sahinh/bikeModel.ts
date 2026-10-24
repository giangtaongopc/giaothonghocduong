// XE MÁY 3D dựng bằng hình khối (không dùng file mô hình ngoài – không vướng giấy phép): dáng xe số kiểu phổ thông ở
// Việt Nam (thân đỏ, yên đen, yếm trước, đèn pha, 2 gương chiếu hậu, biển số, chắn bùn, ống xả, bánh căm), người lái đội
// mũ bảo hiểm CÀI QUAI, hai tay nắm tay lái. Người chơi chọn 19/10 (ảnh mẫu xe số màu đỏ).
// Hệ trục: gốc = điểm tiếp đất bánh SAU, đầu xe hướng −Z, +Y lên, +X sang phải. Chiều dài cơ sở = PHYSICS.wheelbase.
// Lớp hiển thị: cả xe + người lái ở LỚP RIDER_LAYER – chỉ góc nhìn thứ ba (màn thu nhỏ, sau lưng) vẽ lớp này. Góc nhìn
// thứ nhất dùng buồng lái + gương chiếu hậu thật của chế độ Lái xe máy (drive/MotorbikeRig – người dùng chọn 19/10).
import * as THREE from "three";
import { PHYSICS } from "./config";

export const RIDER_LAYER = 1;
const WHEEL_R = 0.3;

export interface MotorbikeRig {
  root: THREE.Group;
  /** Xoay quanh trục dọc (−Z) theo độ nghiêng */
  lean: THREE.Group;
  /** Cổ lái: càng, tay lái, đèn pha, bánh trước – xoay theo góc lái (minh hoạ) */
  steer: THREE.Group;
  frontWheel: THREE.Group;
  rearWheel: THREE.Group;
  signalL: THREE.MeshStandardMaterial;
  signalR: THREE.MeshStandardMaterial;
  brake: THREE.MeshStandardMaterial;
  head: THREE.MeshStandardMaterial;
  /** Vị trí mắt người lái (để đặt camera góc nhìn thứ nhất), trong hệ trục của `lean` */
  eye: THREE.Vector3;
  /** Đầu người lái (xoay khi ngoái), mũ (+ kính), quai mũ, tóc – để làm hoạt ảnh đội mũ / cài quai; null khi xe không người */
  riderHead: THREE.Group | null;
  helmet: THREE.Group | null;
  strap: THREE.Group | null;
  hair: THREE.Object3D | null;
  /** Mặt gương trái / phải (xoay khi chỉnh gương) */
  mirrorL: THREE.Group;
  mirrorR: THREE.Group;
  dispose(): void;
}

/** Màu biển số xe sát hạch (ảnh trung tâm: biển xanh dương chữ trắng "XE SÁT HẠCH" + số xe) */
export const PLATE_BLUE = "#1D4ED8";

function plateTexture(no: number | null): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const g = c.getContext("2d")!;
  g.fillStyle = PLATE_BLUE;
  g.fillRect(0, 0, 256, 160);
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 8;
  g.strokeRect(6, 6, 244, 148);
  g.fillStyle = "#FFFFFF";
  g.textAlign = "center";
  g.font = "bold 44px Arial, sans-serif";
  g.fillText("XE SÁT HẠCH", 128, 66);
  g.font = "bold 60px Arial, sans-serif";
  g.fillText(no === null ? "A1" : String(no), 128, 134);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Vòng tròn số xe dán trên yếm và hai bên sườn (ảnh: vòng xanh dương, số trắng) */
export function numberDiscCanvas(no: number, size = 128): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const g = c.getContext("2d")!;
  g.fillStyle = PLATE_BLUE;
  g.beginPath();
  g.arc(size / 2, size / 2, size * 0.46, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#FFFFFF";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `bold ${Math.round(size * (no >= 10 ? 0.5 : 0.62))}px Arial, sans-serif`;
  g.fillText(String(no), size / 2, size / 2 + size * 0.03);
  return c;
}

/** Vị trí dán số xe (trong hệ trục `lean` của xe): mặt yếm trước + hai bên ốp sườn. Dùng chung cho xe đậu (gộp hình). */
export const NUMBER_DECALS: { pos: [number, number, number]; rot: [number, number, number]; size: number }[] = [
  { pos: [0, 0.74, -0.945], rot: [-0.35, Math.PI, 0], size: 0.15 },
  { pos: [0.142, 0.67, -0.1], rot: [0, Math.PI / 2, 0], size: 0.14 },
  { pos: [-0.142, 0.67, -0.1], rot: [0, -Math.PI / 2, 0], size: 0.14 },
];

/**
 * paint / helmet: màu sơn xe, màu mũ; rider = false: xe không người (xe đậu); layer: lớp hiển thị (mặc định chỉ góc nhìn thứ
 * ba thấy); number: số xe sát hạch (vòng số trên thân + biển số); simple: bản nhẹ (bỏ căm, ít cạnh – xe đậu xa);
 * textures = false: không dùng canvas (biển số chỉ tô màu – để gộp hình / chạy trong test).
 */
export function buildMotorbike(
  opts: { paint?: string; helmet?: string; rider?: boolean; layer?: number; number?: number | null; simple?: boolean; textures?: boolean } = {},
): MotorbikeRig {
  const rider = opts.rider ?? true;
  const layer = opts.layer ?? RIDER_LAYER;
  const simple = opts.simple ?? false;
  const textures = opts.textures ?? true;
  const no = opts.number ?? null;
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra });
    mats.push(m);
    return m;
  };
  const RED = mat(opts.paint ?? "#D7262E", { roughness: 0.35, metalness: 0.15 });
  const BLACK = mat("#1C1E22", { roughness: 0.7 });
  const DARK = mat("#3A3D44", { roughness: 0.6 });
  const CHROME = mat("#D4D8DE", { roughness: 0.2, metalness: 0.9 });
  const TYRE = mat("#151515", { roughness: 0.9 });
  const GLASS = mat("#9FB6C8", { roughness: 0.1, metalness: 0.6 });
  const SKIN = mat("#E2B48E");
  const SHIRT = mat("#F4F4EE");
  const PANTS = mat("#1F3A7A");
  const SHOE = mat("#2A2A2A");
  const HELMET = mat(opts.helmet ?? "#FFC20E", { roughness: 0.3, metalness: 0.1 });
  const head = mat("#FFFDF0", { emissive: "#FFF6C8", emissiveIntensity: 0 });
  const brake = mat("#7A1015", { emissive: "#FF1A1A", emissiveIntensity: 0 });
  const signalL = mat("#C77A00", { emissive: "#FFA000", emissiveIntensity: 0 });
  const signalR = mat("#C77A00", { emissive: "#FFA000", emissiveIntensity: 0 });
  const plateTex = textures ? plateTexture(no) : null;
  const PLATE = plateTex ? mat("#FFFFFF", { map: plateTex, roughness: 0.6 }) : mat(PLATE_BLUE, { roughness: 0.6 });

  const add = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, pos: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
    geos.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    mesh.castShadow = true;
    mesh.layers.set(layer);
    parent.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const cyl = (r0: number, r1: number, h: number, seg = 12) => new THREE.CylinderGeometry(r0, r1, h, seg);
  const sph = (r: number, ws = 14, hs = 10) => new THREE.SphereGeometry(r, ws, hs);
  /** thanh tròn nối a → b */
  const rod = (parent: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, r: number, m: THREE.Material) => {
    const d = b.clone().sub(a);
    const mesh = add(parent, cyl(r, r, d.length(), 10), m, [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2]);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return mesh;
  };
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

  const root = new THREE.Group();
  const lean = new THREE.Group();
  root.add(lean);
  const L = PHYSICS.wheelbase;

  // ---------- bánh xe (lốp, vành, may-ơ, căm) ----------
  const wheel = (z: number) => {
    const w = new THREE.Group();
    w.position.set(0, WHEEL_R, z);
    lean.add(w);
    add(w, new THREE.TorusGeometry(WHEEL_R - 0.045, 0.045, simple ? 6 : 10, simple ? 16 : 28), TYRE, [0, 0, 0], [0, Math.PI / 2, 0]);
    if (!simple) add(w, new THREE.TorusGeometry(WHEEL_R - 0.085, 0.012, 6, 28), CHROME, [0, 0, 0], [0, Math.PI / 2, 0]);
    else add(w, cyl(WHEEL_R - 0.085, WHEEL_R - 0.085, 0.04, 14), CHROME, [0, 0, 0], [0, 0, Math.PI / 2]);
    add(w, cyl(0.045, 0.045, 0.12, 12), DARK, [0, 0, 0], [0, 0, Math.PI / 2]);
    for (let i = 0; i < (simple ? 0 : 12); i++) {
      const a = (i / 12) * Math.PI * 2;
      const tip = V(0, Math.sin(a) * (WHEEL_R - 0.09), Math.cos(a) * (WHEEL_R - 0.09));
      rod(w, V((i % 2 ? 1 : -1) * 0.03, 0, 0), tip, 0.0035, CHROME);
    }
    return w;
  };
  const rearWheel = wheel(0);

  // ---------- thân sau: càng sau, giảm xóc, động cơ, ống xả ----------
  rod(lean, V(0.07, WHEEL_R, 0), V(0.07, 0.38, -0.5), 0.022, BLACK);
  rod(lean, V(-0.07, WHEEL_R, 0), V(-0.07, 0.38, -0.5), 0.022, BLACK);
  rod(lean, V(0.11, WHEEL_R + 0.02, -0.02), V(0.11, 0.72, -0.12), 0.02, CHROME);
  rod(lean, V(-0.11, WHEEL_R + 0.02, -0.02), V(-0.11, 0.72, -0.12), 0.02, CHROME);
  add(lean, box(0.24, 0.24, 0.34), DARK, [0, 0.34, -0.58]); // động cơ
  add(lean, cyl(0.07, 0.07, 0.12, 14), CHROME, [0.12, 0.36, -0.58], [0, 0, Math.PI / 2]); // nắp máy
  rod(lean, V(0.06, 0.22, -0.62), V(0.15, 0.24, -0.2), 0.025, CHROME); // cổ pô
  add(lean, cyl(0.045, 0.05, 0.55, 14), CHROME, [0.17, 0.27, 0.06], [Math.PI / 2 - 0.12, 0, 0]); // ống xả
  add(lean, cyl(0.03, 0.03, 0.04, 12), DARK, [0.17, 0.3, 0.34], [Math.PI / 2, 0, 0]);
  // gác chân
  add(lean, box(0.52, 0.025, 0.04), BLACK, [0, 0.3, -0.42]);

  // ---------- thân xe: ốp sườn, yên, baga, đèn hậu, biển số, chắn bùn sau ----------
  add(lean, box(0.28, 0.2, 0.62), RED, [0, 0.66, -0.08], [-0.08, 0, 0]); // ốp sườn
  add(lean, box(0.2, 0.08, 0.42), BLACK, [0, 0.55, 0.12], [-0.25, 0, 0]); // dè sau
  const seat = add(lean, box(0.27, 0.09, 0.78), BLACK, [0, 0.82, -0.18], [0.03, 0, 0]);
  seat.scale.set(1, 1, 1);
  add(lean, box(0.22, 0.03, 0.22), BLACK, [0, 0.86, 0.24]); // baga
  add(lean, box(0.2, 0.07, 0.06), brake, [0, 0.72, 0.34]); // đèn hậu / đèn phanh
  add(lean, box(0.05, 0.035, 0.05), signalL, [-0.15, 0.72, 0.32]);
  add(lean, box(0.05, 0.035, 0.05), signalR, [0.15, 0.72, 0.32]);
  add(lean, new THREE.PlaneGeometry(0.19, 0.12), PLATE, [0, 0.52, 0.39], [0.15, 0, 0]); // biển số (mặt sau)
  // khung xương sống (xe số): ống chéo từ cổ lái xuống động cơ
  rod(lean, V(0, 0.92, -0.98), V(0, 0.45, -0.66), 0.04, BLACK);
  add(lean, box(0.2, 0.22, 0.3), BLACK, [0, 0.55, -0.78], [0.6, 0, 0]); // ốp dưới yếm
  // yếm trước (đỏ) + chắn gió chân
  add(lean, box(0.36, 0.5, 0.06), RED, [0, 0.66, -0.9], [-0.35, 0, 0]);
  add(lean, box(0.2, 0.4, 0.05), DARK, [0, 0.65, -0.86], [-0.35, 0, 0]);

  // ---------- cổ lái: càng trước, bánh trước, chắn bùn, đèn pha, tay lái, gương, đồng hồ ----------
  const steerPivot = new THREE.Group();
  steerPivot.position.set(0, 0.95, -0.98);
  steerPivot.rotation.x = -0.45; // góc nghiêng cổ lái (rake)
  lean.add(steerPivot);
  const steer = new THREE.Group();
  steerPivot.add(steer);
  // trong hệ cổ lái: trục lái là +Y (xuống dưới là −Y)
  const toLocal = (p: THREE.Vector3) => steerPivot.worldToLocal(lean.localToWorld(p.clone()));
  root.updateMatrixWorld(true);
  const hubLocal = toLocal(V(0, WHEEL_R, -L));
  for (const x of [-0.08, 0.08]) {
    rod(steer, V(x, 0.05, 0.02), V(x, hubLocal.y + 0.02, hubLocal.z), 0.022, CHROME);
  }
  const frontWheel = wheel(0);
  lean.remove(frontWheel);
  steer.add(frontWheel);
  frontWheel.position.copy(hubLocal);
  frontWheel.rotation.x = 0.45; // bù góc cổ lái để bánh đứng thẳng
  add(steer, box(0.16, 0.04, 0.5), RED, [0, hubLocal.y + WHEEL_R + 0.06, hubLocal.z + 0.02], [0.45, 0, 0]); // chắn bùn trước
  // đầu đèn + đèn pha + xi nhan trước
  add(steer, box(0.3, 0.16, 0.2), RED, [0, 0.1, -0.05]);
  add(steer, cyl(0.07, 0.07, 0.04, 16), head, [0, 0.09, -0.16], [Math.PI / 2 - 0.45, 0, 0]);
  add(steer, box(0.05, 0.035, 0.05), signalL, [-0.17, 0.08, -0.08]);
  add(steer, box(0.05, 0.035, 0.05), signalR, [0.17, 0.08, -0.08]);
  // tay lái + tay nắm + đồng hồ (người lái nhìn thấy)
  const barY = 0.24;
  add(steer, cyl(0.014, 0.014, 0.66, 10), CHROME, [0, barY, 0.06], [0, 0, Math.PI / 2]);
  for (const x of [-0.29, 0.29]) add(steer, cyl(0.021, 0.021, 0.12, 10), BLACK, [x, barY, 0.06], [0, 0, Math.PI / 2]);
  add(steer, box(0.15, 0.04, 0.09), DARK, [0, barY + 0.005, -0.01], [0.5, 0, 0]); // cụm đồng hồ (thấp, nhỏ)
  add(steer, cyl(0.028, 0.028, 0.008, 18), GLASS, [-0.03, barY + 0.03, 0.0], [0.5 + Math.PI / 2, 0, 0]);
  add(steer, cyl(0.02, 0.02, 0.008, 18), GLASS, [0.04, barY + 0.03, 0.0], [0.5 + Math.PI / 2, 0, 0]);
  // hai gương chiếu hậu: chân gương + mặt gương tròn (mặt gương gắn trên khớp xoay – hoạt ảnh chỉnh gương)
  const mirrors: THREE.Group[] = [];
  for (const s of [-1, 1]) {
    // chân gương ngắn, mặt gương nhỏ đưa ra sát mép (như xe thật) – không chắn tầm nhìn phía trước
    const foot = V(s * 0.24, barY + 0.01, 0.04);
    const top = V(s * 0.36, barY + 0.2, 0.0);
    rod(steer, foot, top, 0.007, BLACK);
    const joint = new THREE.Group();
    joint.position.copy(top);
    steer.add(joint);
    add(joint, cyl(0.048, 0.048, 0.016, 20), BLACK, [0, 0.02, 0], [Math.PI / 2 - 0.15, 0, 0]);
    add(joint, cyl(0.041, 0.041, 0.004, 20), GLASS, [0, 0.02, 0.009], [Math.PI / 2 - 0.15, 0, 0]);
    mirrors.push(joint);
  }

  // ---------- số xe sát hạch: vòng số trên yếm + hai bên sườn ----------
  let numTex: THREE.CanvasTexture | null = null;
  if (no !== null && textures) {
    numTex = new THREE.CanvasTexture(numberDiscCanvas(no));
    numTex.colorSpace = THREE.SRGBColorSpace;
    const NUM = mat("#FFFFFF", { map: numTex, transparent: true, alphaTest: 0.3 });
    for (const d of NUMBER_DECALS) add(lean, new THREE.PlaneGeometry(d.size, d.size), NUM, d.pos, d.rot).castShadow = false;
  }

  // ---------- người lái: chân, thân, đầu, mũ bảo hiểm có CÀI QUAI; hai tay nắm tay lái ----------
  const hip = V(0, 0.92, -0.25);
  let riderHead: THREE.Group | null = null;
  let helmetG: THREE.Group | null = null;
  let strapG: THREE.Group | null = null;
  let hair: THREE.Object3D | null = null;
  if (rider) {
  const shoulder = V(0, 1.38, -0.42);
  add(lean, box(0.3, 0.14, 0.32), PANTS, [hip.x, hip.y, hip.z - 0.06]);
  for (const s of [-1, 1]) {
    const knee = V(s * 0.17, 0.78, -0.62);
    const foot = V(s * 0.22, 0.32, -0.5);
    rod(lean, V(s * 0.1, hip.y, hip.z - 0.05), knee, 0.065, PANTS);
    rod(lean, knee, foot, 0.055, PANTS);
    add(lean, box(0.09, 0.07, 0.2), SHOE, [foot.x, foot.y - 0.02, foot.z - 0.04]);
  }
  rod(lean, V(0, hip.y + 0.05, hip.z - 0.05), shoulder, 0.16, SHIRT); // thân
  add(lean, cyl(0.05, 0.05, 0.1, 10), SKIN, [0, shoulder.y + 0.1, shoulder.z + 0.03]); // cổ
  const headC = V(0, shoulder.y + 0.25, shoulder.z + 0.04);
  // đầu gắn trên khớp cổ: xoay khi ngoái đầu; mũ, quai, tóc bật / tắt theo bước trang bị
  riderHead = new THREE.Group();
  riderHead.position.copy(headC);
  lean.add(riderHead);
  add(riderHead, sph(0.105), SKIN, [0, 0, 0]);
  add(riderHead, box(0.03, 0.03, 0.02), SKIN, [0, -0.01, -0.105]); // mũi – nhìn ra hướng mặt khi ngoái
  hair = add(riderHead, sph(0.11, 16, 10), mat("#1F1A17"), [0, 0.03, 0.015]);
  hair.scale.set(1, 0.78, 1);
  helmetG = new THREE.Group();
  riderHead.add(helmetG);
  // mũ nửa đầu (lộ mặt) như mũ thi thật – trùm kín cả đầu thì không thấy mặt, quai trông như vòng cổ
  add(helmetG, new THREE.SphereGeometry(0.15, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), HELMET, [0, 0.02, 0.01]).scale.set(1, 0.92, 1.08);
  add(helmetG, box(0.2, 0.02, 0.08), HELMET, [0, 0.03, -0.155], [-0.25, 0, 0]); // lưỡi trai
  // quai mũ cài dưới cằm
  strapG = new THREE.Group();
  riderHead.add(strapG);
  // nửa dưới vòng xuyến trong mặt phẳng ngang mặt: từ mép mũ bên tai trái vòng xuống dưới cằm sang tai phải
  add(strapG, new THREE.TorusGeometry(0.128, 0.011, 6, 20, Math.PI), BLACK, [0, 0.02, -0.02], [0.2, 0, Math.PI]);
  add(strapG, box(0.035, 0.025, 0.02), DARK, [0, -0.105, -0.045]); // khoá quai
  // hai tay: vai → khuỷu → nắm tay lái (thấy được ở góc nhìn thứ nhất)
  root.updateMatrixWorld(true);
  for (const s of [-1, 1]) {
    const gripS = V(s * 0.29, barY, 0.06); // tay nắm, trong hệ cổ lái
    const grip = lean.worldToLocal(steer.localToWorld(gripS.clone()));
    const sh = V(s * 0.2, shoulder.y - 0.04, shoulder.z);
    const elbow = V(s * 0.27, (sh.y + grip.y) / 2 - 0.02, (sh.z + grip.z) / 2 + 0.06);
    rod(lean, sh, elbow, 0.045, SHIRT);
    // cẳng tay + bàn tay gắn vào cụm tay lái: tay lái xoay thì tay xoay theo, luôn nắm đúng tay nắm
    const elbowS = steer.worldToLocal(lean.localToWorld(elbow.clone()));
    rod(steer, elbowS, gripS, 0.04, SKIN);
    add(steer, sph(0.04, 10, 8), SKIN, [gripS.x, gripS.y + 0.01, gripS.z]);
  }
  }

  const eye = V(0, 1.38 + 0.25 + 0.01, -0.42 + 0.04 - 0.09);
  return {
    root,
    lean,
    steer,
    frontWheel,
    rearWheel,
    signalL,
    signalR,
    brake,
    head,
    eye,
    riderHead,
    helmet: helmetG,
    strap: strapG,
    hair,
    mirrorL: mirrors[0],
    mirrorR: mirrors[1],
    dispose() {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
      plateTex?.dispose();
      numTex?.dispose();
    },
  };
}

export const WHEEL_RADIUS = WHEEL_R;
