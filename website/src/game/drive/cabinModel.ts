// Mô hình lòng cabin xe container nhìn từ ghế lái (táp-lô, cột A, cửa, vô lăng, vỏ gương) – dùng chung cho chế độ
// lái xe (TruckRig.tsx) và nút "Nhìn từ ghế tài xế" của màn "Đặt đúng vị trí". Hình học lấy từ truckCabin.ts – cùng
// dữ liệu với isVisibleToDriver.

import * as THREE from "three";
import { mirrorFrame } from "./mirrorRig";
import { box, boxQ, colored, mergeParts, rod, type V3 } from "./rigShared";
import type { TruckCabinConfig } from "./truckCabin";

const DASH = "#2A3142";
const TRIM = "#3B4457";
const PILLAR = "#262D3B";
const ROOF = "#4C5568";
const BLACK = "#15181F";

/** Vô lăng: tâm, độ nghiêng mặt vô lăng (rad, quanh trục X) và tỉ số lái (vô lăng quay / bánh xe quay). */
export const WHEEL_TILT = -Math.PI / 4;
export const STEERING_RATIO = 16;
/** Cụm đồng hồ trước mặt tài xế: nghiêng mặt về phía mắt. */
export const CLUSTER_TILT = -0.38;

// Vô-lăng ngay dưới mép táp-lô, cụm đồng hồ nhô lên trên táp-lô, cả hai phía trước mắt tài xế (như cabin xe tải:
// −0,08 m / +0,06 m so với táp-lô; −0,45 m / −0,7 m so với mắt) – nhưng không cao hơn / xa hơn chỗ cũ: xe tải, container
// giữ nguyên từng cm; xe buýt, xe khách (táp-lô thấp, mắt gần kính) không còn vô-lăng chắn ngay trước mắt.
export function wheelCenter(cfg: TruckCabinConfig): V3 {
  return [cfg.eye[0], Math.min(1.97, cfg.dashY - 0.08), Math.min(1.05, cfg.eye[2] - 0.45)];
}

export function clusterPos(cfg: TruckCabinConfig): V3 {
  return [cfg.eye[0], Math.min(2.11, cfg.dashY + 0.06), Math.min(0.8, cfg.eye[2] - 0.7)];
}

/** Lòng cabin nhìn từ ghế lái (gộp một hình học, màu theo đỉnh). */
export function cabinGeometry(cfg: TruckCabinConfig): THREE.BufferGeometry {
  const { halfWidth: W, front: F, back: B, floor: FL, roof: R } = cfg.cab;
  const D = cfg.dashY;
  const T = cfg.windshieldTop;
  const sw = cfg.sideWindow;
  const pw = cfg.pillar.width;
  const pd = cfg.pillar.depth;
  const parts: THREE.BufferGeometry[] = [
    // Táp-lô rộng hết cabin – mặt trên trùng mép dưới kính chắn gió
    box([0, (FL + D) / 2, F + 0.32], [2 * W, D - FL, 0.64], DASH),
    // Cột A hai bên
    box([-(W - pw / 2), (D + T) / 2, F + pd / 2], [pw, T - D + 0.12, pd], PILLAR),
    box([W - pw / 2, (D + T) / 2, F + pd / 2], [pw, T - D + 0.12, pd], PILLAR),
    // Khung trên kính chắn gió, trần
    box([0, (T + R) / 2, F + 0.1], [2 * W, R - T, 0.2], TRIM),
    box([0, R + 0.03, (F + B) / 2], [2 * W + 0.12, 0.06, B - F], ROOF),
    // Cửa hai bên: phần dưới mép kính, khung trên kính, cột B + vách sau cửa
    box([-W - 0.03, (FL + sw.sillLeft) / 2, (F + sw.rearZ) / 2], [0.06, sw.sillLeft - FL, sw.rearZ - F], TRIM),
    box([W + 0.03, (FL + sw.sillRight) / 2, (F + sw.rearZ) / 2], [0.06, sw.sillRight - FL, sw.rearZ - F], TRIM),
    box([-W - 0.03, (sw.top + R) / 2, (F + sw.rearZ) / 2], [0.06, R - sw.top, sw.rearZ - F], TRIM),
    box([W + 0.03, (sw.top + R) / 2, (F + sw.rearZ) / 2], [0.06, R - sw.top, sw.rearZ - F], TRIM),
    box([-W - 0.03, (FL + R) / 2, (sw.rearZ + B) / 2], [0.06, R - FL, B - sw.rearZ], TRIM),
    box([W + 0.03, (FL + R) / 2, (sw.rearZ + B) / 2], [0.06, R - FL, B - sw.rearZ], TRIM),
  ];
  // Cụm đồng hồ (mặt nghiêng về phía mắt) – thấp hơn đường ngắm qua mép kính dưới nên không che thêm gì
  const cp = clusterPos(cfg);
  parts.push(box(cp, [0.62, 0.2, 0.06], BLACK, CLUSTER_TILT));
  // Cột lái từ táp-lô tới tâm vô lăng
  const wc = wheelCenter(cfg);
  parts.push(rod([wc[0], 1.75, 0.7], [wc[0], wc[1] - 0.03, wc[2] + 0.03], 0.04, BLACK));
  // Gương: cần gương từ vách cabin ra vỏ gương, vỏ gương phía sau mặt kính
  for (const m of cfg.mirrors) {
    const f = mirrorFrame(m, cfg.eye);
    const [w, h] = m.size ?? [0.2, 0.3];
    const c = new THREE.Vector3(...m.center);
    parts.push(boxQ(c.clone().addScaledVector(f.normal, -0.04), [w + 0.05, h + 0.05, 0.06], f.surface, BLACK));
    const sx = Math.sign(m.center[0]);
    const baseZ = m.center[2] < -0.3 ? 0.18 : 0.38;
    if (m.id !== "convex") {
      parts.push(rod([sx * (W + 0.08), 2.62, baseZ], [m.center[0], m.center[1] + h / 2, m.center[2]], 0.018, BLACK));
      parts.push(rod([sx * (W + 0.08), 1.95, baseZ], [m.center[0], m.center[1] - h / 2, m.center[2]], 0.018, BLACK));
    } else {
      parts.push(rod([sx * (W + 0.08), 3.0, baseZ], [m.center[0], m.center[1] + h / 2, m.center[2]], 0.016, BLACK));
    }
  }
  return mergeParts(parts);
}

/** Vô lăng: vành, moay-ơ, 3 nan (nằm trong mặt phẳng XY, trục quay +Z). */
export function wheelGeometry(): THREE.BufferGeometry {
  const rim = new THREE.TorusGeometry(0.23, 0.024, 8, 32);
  const hub = new THREE.CylinderGeometry(0.055, 0.055, 0.06, 16);
  hub.rotateX(Math.PI / 2);
  const parts: THREE.BufferGeometry[] = [colored(rim, BLACK), colored(hub, "#2E3546")];
  for (const a of [Math.PI / 2, (7 * Math.PI) / 6, (11 * Math.PI) / 6]) {
    const g = new THREE.BoxGeometry(0.2, 0.032, 0.02);
    g.translate(0.1, 0, 0);
    g.rotateZ(a);
    parts.push(colored(g, "#2E3546"));
  }
  return mergeParts(parts);
}
