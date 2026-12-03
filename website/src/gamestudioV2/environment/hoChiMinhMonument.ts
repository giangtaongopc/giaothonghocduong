/**
 * Tượng đài Chủ tịch Hồ Chí Minh trước Trụ sở HĐND – UBND TP.HCM (đầu phố đi bộ Nguyễn Huệ, khánh thành 17/5/2015).
 *
 * CĂN CỨ:
 * - Vị trí + mặt bằng bệ: OSM way 695895031 "Chủ tịch Hồ Chí Minh" (historic=memorial) – © OpenStreetMap contributors (ODbL).
 * - Kích thước đứng: thông số công bố khi đổ đồng (VietnamPlus, "TP HCM: Đổ mẻ đồng đầu tiên đúc Tượng đài Chủ tịch Hồ Chí
 *   Minh"): cao tối đa 7,2 m tính từ vỉa hè, tượng 4,5 m, bệ 2,7 m; chất liệu hợp kim đồng.
 * - Dòng chữ trên bệ: "CHỦ TỊCH HỒ CHÍ MINH (1890 - 1969)" như trên tượng đài thật.
 * MINH HỌA (không đo đạc): dáng tượng – Bác đứng, tay phải giơ cao vẫy chào, tay trái buông theo thân, mặc bộ áo bốn túi –
 * dựng bằng khối tròn trơn chất liệu đồng, KHÔNG tạc chân dung chi tiết; bậc đá dưới bệ. Tượng quay mặt ra phố đi bộ (−Z).
 *
 * Toạ độ: gốc = tâm đáy bệ trên mặt vỉa hè, +Y lên, mặt trước tượng hướng −Z (về phía sông Sài Gòn), mét.
 */
import * as THREE from "three";

export const HCM_MONUMENT = {
  osmId: 695895031,
  /** cao tối đa tính từ vỉa hè (m) – nguồn công bố */
  totalHeight: 7.2,
  statueHeight: 4.5,
  pedestalHeight: 2.7,
  /** bậc đá dưới bệ – MINH HỌA */
  stepHeight: 0.2,
  inscription: ["CHỦ TỊCH HỒ CHÍ MINH", "(1890 - 1969)"] as const,
} as const;

/** Dòng chữ khắc mạ vàng trên nền đá đen (CanvasTexture, chỉ tạo ở trình duyệt). */
function inscriptionTexture(): THREE.Texture | null {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d");
  if (!g) return null;
  g.fillStyle = "#17181B";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#E9D9A6";
  g.textAlign = "center";
  g.textBaseline = "middle";
  // chữ tự co cho vừa 88% bề ngang bệ (không bị cắt hai đầu)
  const fit = (text: string, size: number, weight: number, yPos: number) => {
    g.font = `${weight} ${size}px 'Times New Roman', Georgia, serif`;
    const k = Math.min(1, (c.width * 0.88) / g.measureText(text).width);
    g.font = `${weight} ${Math.floor(size * k)}px 'Times New Roman', Georgia, serif`;
    g.fillText(text, c.width / 2, yPos);
  };
  fit(HCM_MONUMENT.inscription[0], 92, 700, 200);
  fit(HCM_MONUMENT.inscription[1], 72, 600, 320);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

/** Khối tròn trơn (viên nang) nối hai điểm, bán kính r1 ở đầu a → r2 ở đầu b. */
function limb(a: readonly number[], b: readonly number[], r1: number, r2: number, mat: THREE.Material): THREE.Mesh {
  _a.set(a[0], a[1], a[2]);
  _b.set(b[0], b[1], b[2]);
  const len = _a.distanceTo(_b);
  const geo = new THREE.CylinderGeometry(r2, r1, len, 14, 1);
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(_a).add(_b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(_up, _b.clone().sub(_a).normalize());
  const g = new THREE.Group();
  g.add(m);
  for (const [p, r] of [
    [_a, r1],
    [_b, r2],
  ] as const) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat);
    s.position.copy(p);
    g.add(s);
  }
  return g as unknown as THREE.Mesh;
}

/**
 * Dựng tượng đài. `pedestal`: mặt bằng bệ (rộng theo X, sâu theo Z) – mặc định theo OSM ≈ 1,7 × 2,05 m.
 * Trả về nhóm + danh sách tài nguyên cần giải phóng.
 */
export function buildHoChiMinhMonument(pedestal: { w: number; d: number } = { w: 1.7, d: 2.05 }): { group: THREE.Group; dispose: () => void } {
  const group = new THREE.Group();
  group.name = "HCM_MONUMENT";
  const granite = new THREE.MeshStandardMaterial({ color: "#1D1E22", roughness: 0.32, metalness: 0.1 });
  const stone = new THREE.MeshStandardMaterial({ color: "#B9B2A6", roughness: 0.85 });
  const bronze = new THREE.MeshStandardMaterial({ color: "#9A7048", roughness: 0.45, metalness: 0.4 });
  const tex = inscriptionTexture();
  const plaque = new THREE.MeshStandardMaterial({ color: tex ? "#FFFFFF" : "#1D1E22", map: tex, roughness: 0.35, metalness: 0.1 });
  const M = HCM_MONUMENT;

  // bậc đá + bệ đá đen
  const step = new THREE.Mesh(new THREE.BoxGeometry(pedestal.w + 0.9, M.stepHeight, pedestal.d + 0.9), stone);
  step.position.y = M.stepHeight / 2;
  const base = new THREE.Mesh(new THREE.BoxGeometry(pedestal.w, M.pedestalHeight - M.stepHeight, pedestal.d), granite);
  base.position.y = M.stepHeight + (M.pedestalHeight - M.stepHeight) / 2;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(pedestal.w + 0.12, 0.12, pedestal.d + 0.12), granite);
  cap.position.y = M.pedestalHeight - 0.06;
  for (const m of [step, base, cap]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }
  group.add(step, base, cap);
  // dòng chữ trên mặt trước (−Z), phần trên của bệ
  const pw = Math.min(pedestal.w * 0.9, 1.6);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(pw, pw / 2), plaque);
  sign.position.set(0, M.pedestalHeight - 0.75, -pedestal.d / 2 - 0.006);
  sign.rotation.y = Math.PI;
  group.add(sign);

  // tượng đồng: chiều cao 4,5 m, đứng trên mặt bệ, quay mặt −Z (mặt trước nhân vật = −Z → phải nhân vật = +X, trái = −X)
  const H = M.statueHeight;
  const s = new THREE.Group();
  s.position.y = M.pedestalHeight;
  const y = (k: number) => k * H;
  const parts: THREE.Object3D[] = [];
  // chân (quần) + dép
  for (const sx of [1, -1]) {
    parts.push(limb([0.13 * sx, y(0.48), 0], [0.15 * sx, y(0.26), -0.02], 0.15, 0.12, bronze));
    parts.push(limb([0.15 * sx, y(0.26), -0.02], [0.16 * sx, y(0.04), 0.02], 0.12, 0.1, bronze));
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.42), bronze);
    foot.position.set(0.17 * sx, 0.05, -0.08);
    parts.push(foot);
  }
  // thân áo bốn túi: tiện tròn, dẹt theo chiều sâu; vạt áo phủ hông
  const prof: [number, number][] = [
    [0.27, y(0.44)],
    [0.31, y(0.5)],
    [0.3, y(0.58)],
    [0.31, y(0.68)],
    [0.35, y(0.76)],
    [0.33, y(0.81)],
    [0.16, y(0.84)],
    [0.0, y(0.845)],
  ];
  const torso = new THREE.Mesh(
    new THREE.LatheGeometry(
      prof.map(([r, h]) => new THREE.Vector2(r, h)),
      24,
    ),
    bronze,
  );
  torso.scale.set(1, 1, 0.68);
  parts.push(torso);
  // cổ áo + túi áo (gợi khối)
  parts.push(limb([0, y(0.835), 0], [0, y(0.865), -0.01], 0.1, 0.09, bronze));
  for (const [px, py] of [
    [0.15, 0.72],
    [-0.15, 0.72],
    [0.16, 0.55],
    [-0.16, 0.55],
  ]) {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.2, 0.025), bronze);
    pocket.position.set(px, y(py), -0.2);
    parts.push(pocket);
  }
  // đầu + tóc + râu (khối gợi hình, không tạc chân dung)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), bronze);
  head.scale.set(0.95, 1.18, 1);
  head.position.set(0, y(0.925), -0.01);
  parts.push(head);
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.2, 10), bronze);
  beard.rotation.x = Math.PI;
  beard.position.set(0, y(0.86), -0.15);
  parts.push(beard);
  // tay trái buông theo thân (trái nhân vật = −X)
  const shL = [-0.34, y(0.79), 0];
  const elL = [-0.42, y(0.64), -0.02];
  const wrL = [-0.43, y(0.5), -0.06];
  parts.push(limb(shL, elL, 0.1, 0.085, bronze), limb(elL, wrL, 0.085, 0.07, bronze));
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), bronze);
  handL.scale.set(0.7, 1.3, 1);
  handL.position.set(-0.43, y(0.47), -0.06);
  parts.push(handL);
  // tay phải giơ cao vẫy chào (phải nhân vật = +X): cánh tay ngang vai chếch lên, cẳng tay dựng đứng, bàn tay mở
  const shR = [0.34, y(0.79), 0];
  const elR = [0.66, y(0.86), -0.06];
  const wrR = [0.72, y(0.95), -0.1];
  parts.push(limb(shR, elR, 0.1, 0.085, bronze), limb(elR, wrR, 0.085, 0.07, bronze));
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.15), bronze);
  palm.position.set(0.73, y(0.95) + 0.11, -0.11);
  palm.rotation.z = -0.15;
  parts.push(palm);
  for (const p of parts) {
    p.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = true;
    });
    s.add(p);
  }
  // thân hình đầy đặn theo tỉ lệ người lớn (vai ≈ 1/4 chiều cao): nở ngang cả tượng, giữ đầu – râu đúng cỡ
  const K = 1.45;
  s.scale.set(K, 1, K);
  for (const m of [head, beard]) {
    m.scale.x /= K;
    m.scale.z /= K;
    m.scale.multiplyScalar(1.12);
  }
  group.add(s);
  group.userData.landmark = "hcm-monument";
  return {
    group,
    dispose: () => {
      group.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
      for (const m of [granite, stone, bronze, plaque]) m.dispose();
      tex?.dispose();
    },
  };
}

/** Tâm + kích thước bệ theo mặt bằng OSM (trục gần song song trục X/Z của bản đồ). */
export function monumentPlacement(pts: readonly (readonly [number, number])[]): { x: number; z: number; w: number; d: number } {
  const xs = pts.map((p) => p[0]);
  const zs = pts.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  return { x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 };
}
