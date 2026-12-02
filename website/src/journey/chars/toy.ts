// Nhân vật phong cách "đồ chơi" cho "Hành trình đến trường": đầu tròn to, thân ngắn bo tròn, tay chân hình viên thuốc,
// mặt đơn giản dễ thương (mắt tròn có đốm sáng, má hồng, miệng cười). Dựng hoàn toàn bằng hình khối three.js (không dùng
// mô hình của game khác). Khớp xoay bằng nhóm lồng nhau → cử động đi bộ / ngồi xe tính trong code.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type HairStyle = "short" | "spiky" | "bob" | "ponytail" | "bun" | "none";
export type Bottom = "pants" | "shorts" | "skirt";

export interface ToyLook {
  skin: string;
  hair: string;
  hairStyle: HairStyle;
  shirt: string;
  /** Áo dài tay (áo khoác, áo hoodie…). */
  longSleeve?: boolean;
  bottom: Bottom;
  pants: string;
  shoes: string;
  /** Chiều cao (m) – trẻ em ~1,3, học sinh ~1,5, người lớn ~1,62. */
  height: number;
  helmet?: string;
  nonla?: boolean;
  backpack?: string;
  /** Thùng hàng sau lưng. */
  box?: string;
  scarf?: boolean;
  bow?: string;
  /** Áo phản quang (vạch vàng ngang). */
  vest?: string;
  collar?: boolean;
  badge?: boolean;
  tie?: string;
}

export interface Toy {
  root: THREE.Group;
  /** Đặt tư thế: phase (rad, 2π / sải) của bước chân, speed 0…1 (biên độ), sit (0 đứng … 1 ngồi xe), run (0 đi … 1 chạy). */
  pose(phase: number, speed: number, sit?: number, run?: number): void;
  /** Độ cao đáy mông (so với gốc) khi ngồi (sit = 1) – đặt root.y = mặt yên − hipSit. */
  hipSit: number;
  /** Các khớp (nhóm xoay) – để "nướng" thành lưới có khung xương. */
  joints: ToyJoints;
  legLen: number;
  // Codex — bắt đầu: chiều dài hai đoạn tay để lớp xe giải IK bám ghi-đông.
  armLen: readonly [upper: number, lowerToHand: number];
  // Codex — kết thúc.
}

export interface ToyJoints {
  body: THREE.Object3D;
  head: THREE.Object3D;
  /** [trái, phải] */
  sh: THREE.Object3D[];
  el: THREE.Object3D[];
  hp: THREE.Object3D[];
  kn: THREE.Object3D[];
  // Codex — bắt đầu: khớp bàn chân riêng để giày không dựng đứng theo cẳng chân.
  /** [trái, phải]; bản nhân vật nướng cũ có thể không giữ khớp riêng này. */
  ft?: THREE.Object3D[];
  // Codex — kết thúc.
}

/** Tư thế đi / ngồi cho bộ khớp (dùng chung cho nhân vật dựng khối và bản đã nướng). */
export function applyPose(j: ToyJoints, legLen: number, phase: number, speed: number, sit = 0, run = 0): void {
  // Chu kỳ bước: phase tăng 2π mỗi sải (hai bước). run 0 = đi bộ, 1 = chạy (pha trộn theo tốc độ).
  const k = speed * (1 - sit);
  const L = (w: number, r: number) => w + (r - w) * run;
  for (let i = 0; i < 2; i++) {
    const ph = phase + (i === 0 ? 0 : Math.PI);
    const sn = Math.sin(ph);
    const cs = Math.cos(ph);
    // đùi: dương = đưa ra trước; chạy vung rộng hơn và lệch ra trước
    const thigh = L(0.5, 0.78) * sn + L(0, 0.14);
    j.hp[i].rotation.x = -thigh * k - sit * 1.45;
    // gối: co nhiều khi chân đang vung ra trước (cs > 0), duỗi gần thẳng lúc chạm đất; chạy co rất cao
    const swing = Math.max(0, cs);
    j.kn[i].rotation.x = (L(0.06, 0.3) + L(0.7, 1.75) * swing * swing) * k + sit * 1.4;
    // tay đánh ngược chân cùng bên; chạy: khuỷu co ~80°, đánh mạnh
    const arm = -L(0.46, 0.85) * sn;
    j.sh[i].rotation.x = -arm * k - sit * 0.95;
    j.el[i].rotation.x = -(L(0.28, 1.4) + L(0.12, 0.3) * Math.max(0, arm)) * k - sit * 0.35;
  }
  // người: đi bộ thấp nhất lúc chạm gót, chạy cao nhất ở pha bật khỏi đất; chạy nghiêng người tới, đầu ngẩng bù
  const c2 = Math.cos(2 * phase);
  j.body.position.y = L(0.022, -0.05) * c2 * k + L(0, 0.02) * k - sit * (legLen - 0.02) * 0.62;
  j.body.rotation.x = L(0.035, 0.2) * k;
  j.head.rotation.x = -L(0.02, 0.12) * k;
}

/** Mức chi tiết: high (nhân vật chính, xem thử), low (người đi bộ – ít đỉnh), tiny (người lái trong dòng xe). */
export type Detail = "high" | "low" | "tiny";
function makeGeo(k: number) {
  const n = (v: number) => Math.max(4, Math.round(v * k));
  return {
    sphere: new THREE.SphereGeometry(1, n(32), n(24)),
    half: new THREE.SphereGeometry(1, n(32), n(16), 0, Math.PI * 2, 0, Math.PI / 2),
    capsule: new THREE.CapsuleGeometry(1, 1, n(8), n(20)),
    cyl: new THREE.CylinderGeometry(1, 1, 1, n(24)),
  };
}
const GEO: Record<Detail, ReturnType<typeof makeGeo>> = { high: makeGeo(1), low: makeGeo(0.42), tiny: makeGeo(0.3) };
let geo = GEO.high;
/** Hệ số số đoạn của các hình dựng riêng (xuyến, nón, ống…) theo mức chi tiết hiện tại. */
let SEG = 1;
const sg = (n: number) => Math.max(4, Math.round(n * SEG));

const matCache = new Map<string, THREE.MeshStandardMaterial>();
function mat(color: string, rough = 0.62): THREE.MeshStandardMaterial {
  const key = `${color}|${rough}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 });
    matCache.set(key, m);
  }
  return m;
}

function part(g: THREE.BufferGeometry, color: string, sx: number, sy: number, sz: number, x = 0, y = 0, z = 0, rough?: number): THREE.Mesh {
  const m = new THREE.Mesh(g, mat(color, rough));
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

/** Viên thuốc từ gốc (khớp) chạy xuống dưới chiều dài len, bán kính r. */
function limb(color: string, r: number, len: number): THREE.Mesh {
  const m = new THREE.Mesh(geo.capsule, mat(color));
  // CapsuleGeometry(1,1): tổng cao 3 (1 thân + 2 bán cầu) → co về đúng len
  m.scale.set(r, Math.max(0.01, (len - 2 * r) / 1), r);
  m.position.y = -len / 2;
  m.castShadow = true;
  return m;
}

/** Thân áo bo tròn (tiện xoay): vai tròn, eo thon nhẹ, hông. */
function torsoGeometry(w: number, h: number): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const prof = [
    [0, 0],
    [0.86, 0.02],
    [0.95, 0.12],
    [0.9, 0.4],
    [0.94, 0.7],
    [0.92, 0.86],
    [0.72, 0.97],
    [0.3, 1.02],
    [0, 1.03],
  ];
  for (const [r, y] of prof) pts.push(new THREE.Vector2(r * w, y * h));
  return new THREE.LatheGeometry(pts, sg(32));
}

// Codex — bắt đầu: cho phép vai đặc biệt dùng tỷ lệ chân thật hơn mà không đổi tỷ lệ chung của nhân vật đồ chơi.
export function makeToy(look: ToyLook, detail: Detail = "high", legRatio = 0.3): Toy {
  geo = GEO[detail];
  SEG = detail === "high" ? 1 : detail === "low" ? 0.42 : 0.3;
  const root = new THREE.Group();
  // tỉ lệ đồ chơi: đầu ~ 0,27 chiều cao
  const H = look.height;
  const headR = H * 0.135;
  const legLen = H * legRatio;
// Codex — kết thúc: cho phép vai đặc biệt dùng tỷ lệ chân thật hơn.
  const torsoH = H * 0.27;
  const torsoW = H * 0.115;
  const hipY = legLen + 0.03 * H;
  const shoulderY = hipY + torsoH * 0.88;

  const body = new THREE.Group();
  root.add(body);

  // ---- thân ----
  const torso = new THREE.Mesh(torsoGeometry(torsoW, torsoH), mat(look.shirt));
  torso.position.y = hipY - 0.02 * H;
  torso.scale.z = 0.78;
  torso.castShadow = true;
  body.add(torso);
  // hông / quần
  const hip = part(geo.sphere, look.bottom === "skirt" ? look.pants : look.pants, torsoW * 0.96, torsoW * 0.55, torsoW * 0.76, 0, hipY, 0);
  body.add(hip);
  if (look.bottom === "skirt") {
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(torsoW * 0.95, torsoW * 1.35, legLen * 0.48, sg(32), 1, true), mat(look.pants));
    (skirt.material as THREE.Material).side = THREE.DoubleSide;
    skirt.position.y = hipY - legLen * 0.2;
    skirt.scale.z = 0.82;
    skirt.castShadow = true;
    body.add(skirt);
  }
  if (look.vest) {
    const vest = new THREE.Mesh(torsoGeometry(torsoW * 1.04, torsoH * 0.9), mat(look.vest, 0.5));
    vest.position.y = hipY + torsoH * 0.06;
    vest.scale.z = 0.8;
    body.add(vest);
    for (const yy of [0.35, 0.6]) {
      const band = part(geo.cyl, "#F4F4F0", torsoW * 1.06, torsoH * 0.06, torsoW * 0.84, 0, hipY + torsoH * yy, 0, 0.3);
      body.add(band);
    }
  }
  // cổ
  body.add(part(geo.cyl, look.skin, H * 0.032, H * 0.05, H * 0.032, 0, shoulderY + H * 0.03, 0));

  // ---- đầu ----
  const head = new THREE.Group();
  head.position.y = shoulderY + H * 0.05 + headR * 0.92;
  body.add(head);
  head.add(part(geo.sphere, look.skin, headR, headR * 0.96, headR * 0.94));
  // tai
  for (const sd of [-1, 1]) head.add(part(geo.sphere, look.skin, headR * 0.16, headR * 0.22, headR * 0.12, sd * headR * 0.97, -headR * 0.05, 0));
  // mũi nhỏ
  head.add(part(geo.sphere, shade(look.skin, -0.04), headR * 0.09, headR * 0.075, headR * 0.08, 0, -headR * 0.12, headR * 0.93));
  // mắt: tròng đen bóng + 2 đốm sáng
  for (const sd of [-1, 1]) {
    const ex = sd * headR * 0.36;
    const ey = headR * 0.06;
    const ez = headR * 0.88;
    const eye = part(geo.sphere, "#1B1410", headR * 0.13, headR * 0.17, headR * 0.06, ex, ey, ez, 0.2);
    eye.rotation.y = sd * 0.35;
    head.add(eye);
    const s1 = new THREE.Mesh(geo.sphere, new THREE.MeshBasicMaterial({ color: "#FFFFFF" }));
    s1.scale.setScalar(headR * 0.045);
    s1.position.set(ex + sd * headR * 0.02 + headR * 0.03, ey + headR * 0.07, ez + headR * 0.05);
    const s2 = s1.clone();
    s2.scale.setScalar(headR * 0.022);
    s2.position.set(ex - headR * 0.03, ey - headR * 0.05, ez + headR * 0.055);
    head.add(s1, s2);
    // chân mày
    const brow = part(geo.capsule, shade(look.hair, 0.05), headR * 0.025, headR * 0.09, headR * 0.02, ex, ey + headR * 0.27, headR * 0.86);
    brow.rotation.z = Math.PI / 2 + sd * 0.12;
    head.add(brow);
    // má hồng
    const cheek = new THREE.Mesh(geo.sphere, new THREE.MeshStandardMaterial({ color: "#F08C8C", roughness: 0.8, transparent: true, opacity: 0.55 }));
    cheek.scale.set(headR * 0.12, headR * 0.07, headR * 0.03);
    cheek.position.set(sd * headR * 0.56, -headR * 0.2, headR * 0.79);
    cheek.rotation.y = sd * 0.6;
    head.add(cheek);
  }
  // miệng cười
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(headR * 0.13, headR * 0.028, sg(8), sg(20), Math.PI * 0.8), mat("#8E2F35", 0.4));
  mouth.rotation.z = Math.PI + Math.PI * 0.1;
  mouth.position.set(0, -headR * 0.28, headR * 0.9);
  head.add(mouth);
  addHair(head, look, headR);
  if (look.helmet) addHelmet(head, look.helmet, headR);
  if (look.nonla) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(headR * 2.2, headR * 1.05, sg(40), 1, true), mat("#E8D69C", 0.75));
    (cone.material as THREE.Material).side = THREE.DoubleSide;
    cone.position.y = headR * 1.05;
    cone.castShadow = true;
    head.add(cone);
  }

  // ---- tay ----
  const armR = H * 0.034;
  const upLen = H * 0.15;
  const loLen = H * 0.14;
  const sleeve = look.longSleeve ? look.shirt : look.skin;
  const arms: { sh: THREE.Group; el: THREE.Group }[] = [];
  for (const sd of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(sd * torsoW * 0.95, shoulderY, 0);
    body.add(sh);
    sh.add(part(geo.sphere, look.shirt, armR * 1.2, armR * 1.2, armR * 1.15)); // vai tròn (tay áo)
    const upper = limb(look.longSleeve ? look.shirt : look.shirt, armR * 1.12, upLen);
    // tay áo ngắn: nửa trên áo, nửa dưới da
    sh.add(upper);
    if (!look.longSleeve) {
      const skinUp = limb(look.skin, armR, upLen * 0.6);
      skinUp.position.y = -upLen * 0.7;
      sh.add(skinUp);
    }
    const el = new THREE.Group();
    el.position.y = -upLen;
    sh.add(el);
    el.add(limb(sleeve, armR * (look.longSleeve ? 1.05 : 0.95), loLen));
    el.add(part(geo.sphere, look.skin, armR * 1.5, armR * 1.55, armR * 1.3, 0, -loLen - armR * 0.6, 0)); // bàn tay tròn
    sh.rotation.z = sd * 0.08;
    arms.push({ sh, el });
  }

  // ---- chân ----
  const legR = H * 0.045;
  const thighLen = legLen * 0.5;
  const shinLen = legLen * 0.5;
  const legs: { hp: THREE.Group; kn: THREE.Group; ft: THREE.Group }[] = [];
  for (const sd of [-1, 1]) {
    const hp = new THREE.Group();
    hp.position.set(sd * torsoW * 0.45, hipY, 0);
    body.add(hp);
    const thighColor = look.bottom === "pants" || look.bottom === "shorts" ? look.pants : look.skin;
    hp.add(limb(thighColor, legR * (look.bottom === "skirt" ? 0.85 : 1.08), thighLen));
    const kn = new THREE.Group();
    kn.position.y = -thighLen;
    hp.add(kn);
    kn.add(limb(look.bottom === "pants" ? look.pants : look.skin, legR * (look.bottom === "pants" ? 1.0 : 0.82), shinLen));
    // Codex — bắt đầu: giày có mũi, thân và đế rõ ràng; đặt trong khớp cổ chân riêng.
    const ft = new THREE.Group();
    ft.position.y = -shinLen;
    kn.add(ft);
    const shoe = new THREE.Mesh(new RoundedBoxGeometry(legR * 2.35, legR * 1.15, legR * 3.25, 3, legR * 0.32), mat(look.shoes, 0.72));
    shoe.position.set(0, legR * 0.56, legR * 0.78);
    shoe.castShadow = true;
    ft.add(shoe);
    const sole = new THREE.Mesh(new RoundedBoxGeometry(legR * 2.42, legR * 0.28, legR * 3.35, 2, legR * 0.12), mat("#EEE8DC", 0.85));
    sole.position.set(0, legR * 0.08, legR * 0.78);
    sole.castShadow = true;
    ft.add(sole);
    // Codex — kết thúc: không còn khối nhọn giống gai ở cuối chân.
    legs.push({ hp, kn, ft });
  }

  // ---- chi tiết áo, phụ kiện ----
  const frontZ = torsoW * 0.78;
  if (look.collar) {
    for (const sd of [-1, 1]) {
      const c = new THREE.Mesh(new RoundedBoxGeometry(torsoW * 0.55, torsoW * 0.32, torsoW * 0.06, 2, torsoW * 0.03), mat(shade(look.shirt, -0.04)));
      c.position.set(sd * torsoW * 0.25, shoulderY + H * 0.005, frontZ * 0.62);
      c.rotation.set(-0.35, 0, sd * -0.6);
      body.add(c);
    }
    for (let i = 0; i < 3; i++)
      body.add(part(geo.sphere, "#D9D9D2", torsoW * 0.045, torsoW * 0.045, torsoW * 0.02, 0, shoulderY - torsoH * (0.22 + i * 0.22), frontZ * 0.97));
  }
  if (look.badge) {
    const b = new THREE.Mesh(new RoundedBoxGeometry(torsoW * 0.42, torsoW * 0.18, torsoW * 0.03, 2, torsoW * 0.015), mat("#1F4E8C", 0.4));
    b.position.set(torsoW * 0.45, shoulderY - torsoH * 0.22, frontZ * 0.94);
    b.rotation.y = 0.35;
    body.add(b);
  }
  if (look.scarf) {
    const red = mat("#D7262E", 0.5);
    const knot = new THREE.Mesh(geo.sphere, red);
    knot.scale.setScalar(torsoW * 0.12);
    knot.position.set(0, shoulderY - torsoH * 0.06, frontZ * 0.8);
    body.add(knot);
    for (const sd of [-1, 1]) {
      const t = new THREE.Mesh(new THREE.ConeGeometry(torsoW * 0.14, torsoH * 0.38, sg(4)), red);
      t.position.set(sd * torsoW * 0.08, shoulderY - torsoH * 0.27, frontZ * 0.93);
      t.rotation.set(-0.15, 0, Math.PI + sd * 0.2);
      t.scale.z = 0.3;
      body.add(t);
    }
  }
  if (look.bow) {
    for (const sd of [-1, 1])
      body.add(part(geo.sphere, look.bow, torsoW * 0.17, torsoW * 0.1, torsoW * 0.06, sd * torsoW * 0.15, shoulderY - torsoH * 0.04, frontZ * 0.8, 0.45));
  }
  if (look.tie) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(torsoW * 0.12, torsoH * 0.55, sg(4)), mat(look.tie, 0.5));
    t.position.set(0, shoulderY - torsoH * 0.33, frontZ * 0.98);
    t.rotation.z = Math.PI;
    t.scale.z = 0.3;
    body.add(t);
  }
  if (look.backpack) {
    const bag = new THREE.Mesh(new RoundedBoxGeometry(torsoW * 1.5, torsoH * 0.85, torsoW * 0.75, 4, torsoW * 0.22), mat(look.backpack, 0.6));
    bag.position.set(0, hipY + torsoH * 0.5, -torsoW * 0.95);
    bag.castShadow = true;
    body.add(bag);
    const pocket = new THREE.Mesh(new RoundedBoxGeometry(torsoW * 1.05, torsoH * 0.35, torsoW * 0.3, 3, torsoW * 0.1), mat(shade(look.backpack, -0.07), 0.65));
    pocket.position.set(0, hipY + torsoH * 0.32, -torsoW * 1.3);
    body.add(pocket);
    for (const sd of [-1, 1]) {
      const s = new THREE.Mesh(new THREE.TorusGeometry(torsoH * 0.36, torsoW * 0.07, sg(6), sg(20), Math.PI), mat(shade(look.backpack, -0.1)));
      s.position.set(sd * torsoW * 0.5, hipY + torsoH * 0.55, -torsoW * 0.1);
      s.rotation.set(0, Math.PI / 2, Math.PI / 2 + 0.1);
      s.scale.set(1, 1.15, 1);
      body.add(s);
    }
  }
  if (look.box) {
    const box = new THREE.Mesh(new RoundedBoxGeometry(H * 0.3, H * 0.28, H * 0.26, 4, H * 0.025), mat(look.box, 0.55));
    box.position.set(0, shoulderY - torsoH * 0.15, -torsoW - H * 0.14);
    box.castShadow = true;
    body.add(box);
  }

  root.scale.setScalar(1);
  const joints: ToyJoints = {
    body,
    head,
    sh: arms.map((x) => x.sh),
    el: arms.map((x) => x.el),
    hp: legs.map((x) => x.hp),
    kn: legs.map((x) => x.kn),
    // Codex — bắt đầu: xuất khớp cổ chân cho hoạt ảnh chống chân/dắt lùi.
    ft: legs.map((x) => x.ft),
    // Codex — kết thúc.
  };
  const pose = (phase: number, speed: number, sit = 0, run = 0) => applyPose(joints, legLen, phase, speed, sit, run);
  pose(0, 0, 0);
  const hipSit = hipY - (legLen - 0.02) * 0.62 - torsoW * 0.5;
  // Codex — bắt đầu: đoạn dưới tính tới tâm bàn tay, không chỉ hết cẳng tay.
  const armLen = [upLen, loLen + armR * 0.6] as const;
  // Codex — kết thúc.
  return { root, pose, hipSit, joints, legLen, armLen };
}

function shade(c: string, l: number): string {
  return new THREE.Color(c).offsetHSL(0, 0, l).getStyle();
}

function addHair(head: THREE.Group, look: ToyLook, r: number): void {
  if (look.hairStyle === "none" || look.helmet || look.nonla) {
    if (look.hairStyle !== "none" && (look.helmet || look.nonla)) {
      // tóc lộ dưới mũ: viền sau gáy + tóc mai
      const back = part(geo.sphere, look.hair, r * 0.98, r * 0.7, r * 0.75, 0, -r * 0.12, -r * 0.32, 0.7);
      head.add(back);
      if (look.hairStyle === "bob" || look.hairStyle === "ponytail")
        head.add(part(geo.sphere, look.hair, r * 0.8, r * 0.7, r * 0.6, 0, -r * 0.45, -r * 0.5, 0.7));
    }
    return;
  }
  const hm = mat(look.hair, 0.55);
  // chỏm tóc: bán cầu lệch lên + ra sau
  const cap = new THREE.Mesh(geo.half, hm);
  cap.scale.set(r * 1.06, r * 1.0, r * 1.06);
  cap.position.set(0, r * 0.05, -r * 0.04);
  cap.rotation.x = -0.25;
  cap.castShadow = true;
  head.add(cap);
  // mái
  const fringe = part(geo.sphere, look.hair, r * 0.92, r * 0.36, r * 0.5, 0, r * 0.55, r * 0.45, 0.55);
  fringe.rotation.x = -0.3;
  head.add(fringe);
  if (look.hairStyle === "spiky") {
    for (let i = -2; i <= 2; i++) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(r * 0.2, r * 0.45, sg(8)), hm);
      sp.position.set(i * r * 0.3, r * 0.95 - Math.abs(i) * r * 0.08, r * 0.15);
      sp.rotation.set(0.5, 0, -i * 0.25);
      head.add(sp);
    }
  }
  if (look.hairStyle === "bob" || look.hairStyle === "ponytail" || look.hairStyle === "bun") {
    // tóc phủ hai bên + sau gáy
    head.add(part(geo.sphere, look.hair, r * 1.04, r * 0.95, r * 0.8, 0, -r * 0.12, -r * 0.3, 0.55));
  }
  if (look.hairStyle === "bob")
    for (const sd of [-1, 1]) head.add(part(geo.sphere, look.hair, r * 0.3, r * 0.62, r * 0.55, sd * r * 0.86, -r * 0.3, -r * 0.08, 0.55));
  if (look.hairStyle === "ponytail") {
    const tail = part(geo.capsule, look.hair, r * 0.22, r * 0.5, r * 0.22, 0, -r * 0.35, -r * 1.12, 0.55);
    tail.rotation.x = 0.35;
    head.add(tail);
    head.add(part(geo.sphere, "#D7262E", r * 0.14, r * 0.14, r * 0.14, 0, r * 0.12, -r * 1.02, 0.5));
  }
  if (look.hairStyle === "bun") head.add(part(geo.sphere, look.hair, r * 0.38, r * 0.36, r * 0.38, 0, r * 0.6, -r * 0.75, 0.55));
}

function addHelmet(head: THREE.Group, color: string, r: number): void {
  const shell = new THREE.Mesh(geo.half, mat(color, 0.3));
  shell.scale.set(r * 1.16, r * 1.08, r * 1.2);
  shell.position.y = r * 0.12;
  shell.castShadow = true;
  head.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.15, r * 0.06, sg(8), sg(40)), mat(shade(color, -0.25), 0.4));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = r * 0.12;
  rim.scale.set(1, 1.04, 1);
  head.add(rim);
  const visor = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.0, r * 1.18, r * 0.07, sg(32), 1, false, -0.85, 1.7), mat(shade(color, -0.25), 0.4));
  visor.position.set(0, r * 0.1, r * 0.22);
  visor.scale.z = 1.18;
  head.add(visor);
  // quai dưới cằm
  const strap = new THREE.Mesh(new THREE.TorusGeometry(r * 0.86, r * 0.035, sg(6), sg(32), Math.PI), mat("#2A2A2A", 0.6));
  strap.rotation.set(0, 0, Math.PI);
  strap.position.set(0, r * 0.05, r * 0.12);
  strap.scale.set(1, 1.05, 1);
  strap.rotation.x = -0.35;
  head.add(strap);
}
