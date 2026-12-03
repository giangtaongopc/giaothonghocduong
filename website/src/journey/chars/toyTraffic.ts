// Dòng xe kiểu đồ chơi: dựng xe (toyVehicles) + người lái / người ngồi sau (toy, tư thế ngồi), rồi "nướng" mỗi tổ hợp
// thành 3 hình học gộp – sơn (nhân màu từng xe), cố định (màu ghi vào đỉnh), kính (trong suốt) – để vẽ hàng loạt.
// Quy ước của dòng xe nền (như drive/vehicleModels.ts): gốc tại tâm CẢN TRƯỚC trên mặt đất, đầu xe hướng −Z.

import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makeToy, type Detail, type Toy, type ToyLook } from "./toy";
import { PED_LOOKS } from "./looks";
import { toyBus, toyCar, toyScooter, toyTruck, toyUnderbone, withLod, type ToyVehicle } from "./toyVehicles";

export interface ToyPair {
  paint: THREE.BufferGeometry;
  fixed: THREE.BufferGeometry;
  glass: THREE.BufferGeometry | null;
}

/** Đặt một nhân vật ngồi vào chỗ ngồi `seat` của xe (nhân vật dựng hướng +z như xe). */
// Codex — bắt đầu: legRatio chỉ dùng khi phương tiện cần chân chạm đúng bộ phận thật, như bàn đạp xe đạp.
export function seatToy(v: ToyVehicle, look: ToyLook, seat: number, detail: Detail, lean = 0, legRatio = 0.3): Toy {
  const t = makeToy(look, detail, legRatio);
  // Codex — kết thúc: legRatio riêng cho người ngồi phương tiện.
  t.pose(0, 0, 1);
  t.joints.body.rotation.x = lean;
  // tư thế chân theo xe (đùi / gối, rad): xe đạp – chân duỗi xuống bàn đạp; xe tay ga – gối co sau ốp trước
  const legs = v.legs?.[seat];
  if (legs)
    for (let i = 0; i < 2; i++) {
      t.joints.hp[i].rotation.x = legs[0];
      t.joints.kn[i].rotation.x = legs[1];
    }
  t.root.traverse((o) => (o.userData.skin = look.skin));
  const s = v.seats[seat];
  t.root.position.set(s.x, s.y - t.hipSit, s.z);
  v.root.add(t.root);
  return t;
}

/** Bản lật mặt (cho khối hở hai mặt như dè, vòm bánh): đảo pháp tuyến + thứ tự đỉnh. */
function backFaces(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const back = g.clone();
  const nor = back.getAttribute("normal") as THREE.BufferAttribute;
  for (let i = 0; i < nor.count; i++) nor.setXYZ(i, -nor.getX(i), -nor.getY(i), -nor.getZ(i));
  for (const name of ["position", "normal", "color"]) {
    const a = back.getAttribute(name) as THREE.BufferAttribute;
    for (let i = 0; i < a.count; i += 3) {
      const x = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)];
      a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2));
      a.setXYZ(i + 2, x[0], x[1], x[2]);
    }
  }
  return back;
}

/**
 * Gộp mọi khối của xe (kèm người) thành 3 hình học theo quy ước dòng xe nền. `front` = true: dời gốc ra cản trước
 * (xe nền); false: giữ gốc ở tâm xe.
 */
export function flattenVehicle(v: ToyVehicle, front = true, weld = true): ToyPair {
  const t = new THREE.Matrix4().makeRotationY(Math.PI);
  if (front) t.premultiply(new THREE.Matrix4().makeTranslation(0, 0, v.length / 2));
  v.root.updateMatrixWorld(true);
  const groups: Record<"paint" | "fixed" | "glass", THREE.BufferGeometry[]> = { paint: [], fixed: [], glass: [] };
  const col = new THREE.Color();
  const skinTint = new THREE.Color();
  v.root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.visible) return;
    const mat = m.material as THREE.MeshStandardMaterial;
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(t, m.matrixWorld));
    col.copy(mat.color);
    // má hồng trong suốt của nhân vật → trộn sẵn với màu da (khối cha là đầu)
    if (mat.transparent && !mat.userData.glass) {
      skinTint.set(m.userData.skin ?? "#F1C29A");
      col.lerp(skinTint, 1 - mat.opacity);
    }
    // đèn phát sáng: làm sáng màu cho dễ thấy khi không có ánh sáng phát xạ
    if (mat.emissive && mat.emissiveIntensity > 0 && !mat.userData.paint) col.lerp(new THREE.Color("#FFFFFF"), 0.15);
    const n = g.getAttribute("position").count;
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.toArray(c, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    const bucket = mat.userData.glass ? groups.glass : mat.userData.paint ? groups.paint : groups.fixed;
    if (m.userData.doubleSide || mat.side === THREE.DoubleSide) bucket.push(backFaces(g));
    bucket.push(g);
  });
  const merge = (list: THREE.BufferGeometry[]) => {
    if (list.length === 0) return null;
    const merged = mergeGeometries(list, false)!;
    list.forEach((x) => x.dispose());
    // weld = false (GameStudio V2): bỏ hàn đỉnh – nhanh hơn nhiều, chỉ thêm ít đỉnh; Hành trình (V1) giữ mặc định hàn đỉnh
    if (!weld) {
      merged.computeBoundingSphere();
      return merged;
    }
    const out = mergeVertices(merged, 1e-4);
    merged.dispose();
    out.computeBoundingSphere();
    return out;
  };
  const empty = () => {
    const e = new THREE.BufferGeometry();
    e.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
    e.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    e.setAttribute("color", new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1], 3));
    return e;
  };
  return { paint: merge(groups.paint) ?? empty(), fixed: merge(groups.fixed) ?? empty(), glass: merge(groups.glass) };
}

const ADULT = (i: number) => PED_LOOKS[i];
/** Người lái xe máy: lấy vai người lớn, luôn đội mũ bảo hiểm (màu khác nhau), bỏ cặp / thùng / nón lá. */
function rider(base: ToyLook, helmet: string, extra: Partial<ToyLook> = {}): ToyLook {
  return { ...base, helmet, nonla: false, backpack: undefined, ...extra };
}

/** Các tổ hợp xe máy của dòng xe nền: kiểu xe + người lái (+ người ngồi sau). */
const MOTO: { bike: "scooter" | "underbone"; driver: ToyLook; back?: ToyLook }[] = [
  { bike: "scooter", driver: rider(ADULT(4), "#E9839B") },
  { bike: "underbone", driver: rider(ADULT(6), "#F2B21B", { vest: undefined }) },
  { bike: "scooter", driver: rider(ADULT(5), "#2F5D8C", { tie: undefined }), back: rider(ADULT(0), "#F5C431", { height: 1.38 }) },
  { bike: "underbone", driver: rider(ADULT(8), "#E8E8E8") },
  { bike: "scooter", driver: rider(ADULT(13), "#7A5AC8") },
  { bike: "underbone", driver: rider(ADULT(16), "#3BAA6E"), back: rider(ADULT(22), "#F2F2F2") },
];
export const MOTO_VARIANTS = MOTO.length;

/** Người lái ô tô / xe buýt / xe tải (không cần mũ). */
const DRIVERS = [ADULT(5), ADULT(23), ADULT(6)].map((l) => ({ ...l, helmet: undefined }));

export type ToyKey = string;

const solid = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.02 });
const glassy = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.55, depthWrite: false });
/** Gộp xe (gốc tâm xe, đầu xe −z) thành vài lưới để vẽ một chiếc riêng lẻ ít lệnh vẽ. */
export function bakedGroup(v: ToyVehicle, shadows: boolean): THREE.Group {
  const p = flattenVehicle(v, false);
  const g = new THREE.Group();
  for (const [geo, m] of [
    [p.paint, solid],
    [p.fixed, solid],
    [p.glass, glassy],
  ] as const) {
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = shadows && m === solid;
    if (m === glassy) mesh.renderOrder = 2;
    g.add(mesh);
  }
  return g;
}

/**
 * Phần xe kiểu đồ chơi (xe máy + người, ô tô, xe buýt, xe tải) – chỉ dùng three.js thuần, không đụng DOM / kho dữ liệu nên
 * chạy được trong Web Worker (chars/toyWorker.ts). Đây là phần nặng (gộp lưới, gộp đỉnh – vài giây trên điện thoại). Cả bộ
 * (kèm container / rơ-moóc của web): chars/toyLibrary.ts.
 */
export function buildToyOnly(): Record<ToyKey, ToyPair> {
  return withLod(0, buildAll);
}

function buildAll(): Record<ToyKey, ToyPair> {
  const W = "#FFFFFF";
  const out: Record<ToyKey, ToyPair> = {};
  MOTO.forEach((m, i) => {
    const v = m.bike === "scooter" ? toyScooter(W) : toyUnderbone(W);
    seatToy(v, m.driver, 0, "tiny", 0.12);
    if (m.back) seatToy(v, m.back, 1, "tiny", 0.05);
    out[`motorbike:${i}`] = flattenVehicle(v);
  });
  (["sedan", "suv"] as const).forEach((kind, i) => {
    const v = toyCar(W, kind);
    seatToy(v, DRIVERS[i], 0, "tiny");
    out[`car:${i}`] = flattenVehicle(v);
  });
  {
    const v = toyBus(W);
    seatToy(v, DRIVERS[0], 0, "tiny");
    [1, 9, 18].forEach((look, k) => seatToy(v, { ...PED_LOOKS[look], nonla: false, helmet: undefined }, k * 2 + 1, "tiny"));
    out.bus = flattenVehicle(v);
  }
  {
    const v = toyTruck(W);
    seatToy(v, DRIVERS[2], 0, "tiny");
    out.truck = flattenVehicle(v);
  }
  return out;
}

export function disposeToyTraffic(m: Record<ToyKey, ToyPair>): void {
  for (const p of Object.values(m)) {
    p.paint.dispose();
    p.fixed.dispose();
    p.glass?.dispose();
  }
}
