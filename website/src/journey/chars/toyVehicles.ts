// Xe kiểu "đồ chơi" (bo tròn, màu tươi) cho "Hành trình đến trường". Kích thước gần với xe thật nhưng khối đơn giản hoá;
// gốc toạ độ: giữa hai trục bánh trên mặt đất, +z là đầu xe. Chỗ ngồi trả về để đặt người lái / người ngồi sau.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export interface ToyVehicle {
  root: THREE.Group;
  /** Chỗ ngồi (toạ độ trong xe): người lái, người ngồi sau – độ cao mặt yên. */
  seats: THREE.Vector3[];
  /** Tay lái (để đặt tay người lái). */
  bar: THREE.Vector3;
}

const mats = new Map<string, THREE.MeshStandardMaterial>();
function mat(color: string, rough = 0.45, metal = 0): THREE.MeshStandardMaterial {
  const k = `${color}|${rough}|${metal}`;
  let m = mats.get(k);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
    mats.set(k, m);
  }
  return m;
}

function shade(c: string, l: number): string {
  return new THREE.Color(c).offsetHSL(0, 0, l).getStyle();
}

/** Bánh xe: lốp (xuyến), vành, moay-ơ – trục theo trục x. */
function wheel(r: number, tyre: number, width: number): THREE.Group {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.TorusGeometry(r - tyre, tyre, 16, 36), mat("#26262A", 0.85));
  t.rotation.y = Math.PI / 2;
  t.scale.z = width / (2 * tyre);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(r - tyre * 1.6, r - tyre * 1.6, width * 0.7, 28), mat("#C9CED6", 0.3, 0.4));
  rim.rotation.z = Math.PI / 2;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.22, width * 1.1, 16), mat("#8E949C", 0.35, 0.5));
  hub.rotation.z = Math.PI / 2;
  g.add(t, rim, hub);
  g.traverse((o) => ((o as THREE.Mesh).castShadow = true));
  return g;
}

/**
 * Dè chắn bùn: cung ống ôm bánh. Góc trong mặt phẳng y–z của bánh: 0 = phía trước, π/2 = đỉnh bánh, π = phía sau.
 */
function fender(r: number, width: number, color: string, from: number, to: number): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(r, r, width, 28, 1, true, from, to - from);
  const m = new THREE.Mesh(geo, mat(color, 0.4));
  (m.material as THREE.Material).side = THREE.DoubleSide;
  m.rotation.z = Math.PI / 2;
  m.castShadow = true;
  return m;
}

/**
 * Xe tay ga: bánh 0,27 m, chiều dài trục 1,28 m; thân sau phủ phía trên bánh sau (có khe hở + dè), sàn để chân thấp
 * giữa hai bánh, ốp trước sau bánh trước, phuộc + dè trước, gương chĩa xéo ra ngoài – ra sau.
 */
export function toyScooter(color: string): ToyVehicle {
  const g = new THREE.Group();
  const R = 0.27;
  const zF = 0.64;
  const zR = -0.64;
  const add = (m: THREE.Mesh, x: number, y: number, z: number) => {
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  const wf = wheel(R, 0.075, 0.13);
  wf.position.set(0, R, zF);
  const wr = wheel(R, 0.08, 0.15);
  wr.position.set(0, R, zR);
  g.add(wf, wr);
  // dè trước + phuộc (hai ống từ cổ lái xuống trục trước)
  const ff = fender(R + 0.05, 0.16, color, Math.PI * 0.18, Math.PI * 0.82);
  ff.position.set(0, R, zF);
  g.add(ff);
  // phuộc: hai ống từ trục bánh trước lên tới đầu xe (cổ lái)
  const axle = new THREE.Vector3(0, R, zF);
  const top = new THREE.Vector3(0, 1.16, zF - 0.17);
  const fl = axle.distanceTo(top);
  const tilt = Math.atan2(top.z - axle.z, top.y - axle.y);
  for (const sd of [-1, 1]) {
    const fork = add(
      new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, fl, 10), mat("#B8BEC6", 0.3, 0.5)),
      sd * 0.075,
      (axle.y + top.y) / 2,
      (axle.z + top.z) / 2,
    );
    fork.rotation.x = tilt;
  }
  // ốp trước (khiên chắn chân) dày, cong nhẹ – nằm sau bánh trước, không chạm bánh, nối từ sàn lên đầu xe
  const shield = add(new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.78, 0.22, 5, 0.1), mat(color)), 0, 0.78, zF - 0.4);
  shield.rotation.x = -0.22;
  // cổ lái + đầu xe + tay lái
  const neck = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.32, 14), mat(color)), 0, 1.08, zF - 0.17);
  neck.rotation.x = -0.28;
  add(new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.15, 0.2, 3, 0.06), mat(color)), 0, 1.22, zF - 0.12);
  const bar = add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.66, 12), mat("#2E2E33", 0.6)), 0, 1.24, zF - 0.16);
  bar.rotation.z = Math.PI / 2;
  for (const sd of [-1, 1]) {
    const grip = add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 12), mat("#1E1E22", 0.8)), sd * 0.31, 1.24, zF - 0.16);
    grip.rotation.z = Math.PI / 2;
    // gương: cần nghiêng ra ngoài + ra sau, mặt gương hình bầu dục quay về phía người lái
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.26, 8), mat("#2A2A2E", 0.5));
    stem.position.set(sd * 0.27, 1.34, zF - 0.19);
    stem.rotation.set(-0.25, 0, -sd * 0.42);
    stem.castShadow = true;
    g.add(stem);
    const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), mat("#2A2A2E", 0.4));
    mirror.scale.set(1.15, 0.75, 0.32);
    mirror.position.set(sd * 0.34, 1.45, zF - 0.23);
    mirror.rotation.set(0.15, sd * 0.35, -sd * 0.2);
    mirror.castShadow = true;
    g.add(mirror);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.058, 16, 10), mat("#AFC6D8", 0.1, 0.6));
    glass.scale.set(1.15, 0.75, 0.12);
    glass.position.copy(mirror.position).add(new THREE.Vector3(0, 0, -0.02));
    glass.rotation.copy(mirror.rotation);
    g.add(glass);
  }
  // đèn pha + xi nhan trước
  const lamp = add(
    new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 20, 14),
      new THREE.MeshStandardMaterial({ color: "#FFF8E0", emissive: "#FFE7A0", emissiveIntensity: 0.6, roughness: 0.1 }),
    ),
    0,
    1.2,
    zF - 0.01,
  );
  lamp.scale.z = 0.6;
  for (const sd of [-1, 1]) add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mat("#F2A33A", 0.2)), sd * 0.15, 1.19, zF - 0.03);
  // sàn để chân thấp giữa hai bánh
  add(new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.09, 0.46, 3, 0.035), mat("#3A3A40", 0.7)), 0, 0.36, 0.04);
  // khung dưới sàn nối lên thân sau
  add(new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.14, 0.5, 3, 0.05), mat(shade(color, -0.12))), 0, 0.3, -0.12);
  // thân sau: phủ phía trên bánh sau, đáy cao hơn đỉnh lốp (khe hở ~ 0,06 m)
  const tyreTop = 2 * R;
  add(new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.3, 0.9, 5, 0.13), mat(color)), 0, tyreTop + 0.06 + 0.15, zR + 0.16);
  // dè sau ôm bánh sau (bên dưới thân sau)
  const rf = fender(R + 0.045, 0.17, shade(color, -0.2), Math.PI * 0.45, Math.PI * 0.98);
  rf.position.set(0, R, zR);
  g.add(rf);
  // cụm máy + giảm xóc bên trái bánh sau
  add(new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.16, 0.42, 3, 0.05), mat("#7C828A", 0.35, 0.4)), -0.12, R + 0.05, zR + 0.18);
  const shock = add(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), mat("#D2453A", 0.4)), -0.13, R + 0.2, zR + 0.03);
  shock.rotation.x = 0.35;
  // ống xả bên phải
  const muffler = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.32, 6, 12), mat("#9AA0A8", 0.25, 0.6)), 0.13, R + 0.02, zR - 0.02);
  muffler.rotation.x = Math.PI / 2 + 0.15;
  // yên dài (người lái + người ngồi sau)
  const seatY = tyreTop + 0.06 + 0.3 + 0.05;
  add(new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.1, 0.72, 4, 0.045), mat("#2B2B30", 0.75)), 0, seatY, zR + 0.26);
  // tay nắm sau, đèn hậu, biển số
  add(new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.035, 0.14, 2, 0.015), mat("#2E2E33", 0.6)), 0, seatY - 0.01, zR - 0.17);
  add(
    new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 10), new THREE.MeshStandardMaterial({ color: "#E0453A", emissive: "#801810", roughness: 0.2 })),
    0,
    tyreTop + 0.16,
    zR - 0.3,
  ).scale.set(1.4, 0.7, 0.6);
  const plate = add(new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.12, 0.015, 2, 0.006), mat("#F2F2EE", 0.5)), 0, tyreTop + 0.0, zR - 0.31);
  plate.rotation.x = 0.15;
  return {
    root: g,
    seats: [new THREE.Vector3(0, seatY + 0.05, zR + 0.48), new THREE.Vector3(0, seatY + 0.05, zR + 0.06)],
    bar: new THREE.Vector3(0, 1.24, zF - 0.16),
  };
}
