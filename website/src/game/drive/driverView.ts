// isVisibleToDriver – tài xế xe container có nhìn thấy một điểm không, tính THUẦN bằng hình học (đặc tả mục 5).
// Không vẽ tay vùng mù: vùng mù là phần còn lại sau khi trừ mọi cách nhìn thấy:
//  1. Nhìn trực tiếp: điểm nằm trong khung nhìn (frustum) camera chính VÀ tia mắt → điểm ra khỏi cabin qua
//     phần kính: kính chắn gió phía trên mép táp-lô (nắp đầu xe che phía dưới), không trúng cột A; hoặc kính
//     cửa hai bên. Ra qua vách, trần, sàn, vách sau → bị che.
//  2. Qua gương: điểm nằm trong khung nhìn camera của gương (cùng camera dùng để vẽ gương) VÀ tia gương → điểm
//     không bị chính thân đầu kéo / rơ-moóc chắn.
// Dùng cho chấm điểm (GĐ5: IN_BLIND_ZONE, MOTORBIKE_MISSED…) và lớp hiển thị vùng tài xế không thấy khi phát lại.
// Chỉ dùng phần toán của three.js (Vector3, camera) – không vẽ gì, chạy được trong Vitest / phía server.

import * as THREE from "three";
import { TRACTOR_RECT, TRAILER_RECT, TRUCK } from "../logic/truck";
import type { Vehicle, VehiclePose } from "../traffic/vehicle";
import { insideMirror, makeMirrorCamera, type MirrorSpec } from "./mirrorRig";
import { cabinFov, TRUCK_CABIN, type TruckCabinConfig } from "./truckCabin";

export type ViewChannel = "direct" | "left" | "right" | "convex";

export interface Visibility {
  visible: boolean;
  /** Thấy bằng cách nào (null nếu không thấy). */
  via: ViewChannel | null;
}

/** Điểm thế giới: x hướng Đông, y hướng Bắc (như mô phỏng), z độ cao so với mặt đường (m). */
export interface WorldPoint {
  x: number;
  y: number;
  z: number;
}

interface Rig {
  main: THREE.PerspectiveCamera;
  mirrors: { spec: MirrorSpec; cam: THREE.PerspectiveCamera }[];
}

const RIGS = new WeakMap<TruckCabinConfig, Rig>();

/** Camera chính (khung xe) ở tỉ lệ màn hình tham chiếu – cùng cách đặt camera với cảnh 3D. */
export function cabinCamera(cfg: TruckCabinConfig, aspect: number, back = 0): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(cabinFov(cfg, aspect), aspect, 0.05, 320);
  cam.position.set(cfg.eye[0], cfg.eye[1], cfg.eye[2] + back);
  cam.rotation.set(THREE.MathUtils.degToRad(cfg.pitch), -THREE.MathUtils.degToRad(cfg.yaw), 0, "YXZ");
  cam.updateMatrixWorld(true);
  return cam;
}

function rigOf(cfg: TruckCabinConfig): Rig {
  let r = RIGS.get(cfg);
  if (!r) {
    r = {
      main: cabinCamera(cfg, cfg.refAspect),
      mirrors: cfg.mirrors.map((spec) => ({ spec, cam: makeMirrorCamera(spec, cfg.eye) })),
    };
    RIGS.set(cfg, r);
  }
  return r;
}

const P = new THREE.Vector3();
const L = new THREE.Vector3();
const N = new THREE.Vector3();

/** Điểm thế giới → khung xe (gốc cản trước, −Z phía trước, +X bên phải, +Y lên). */
export function toTruckFrame(p: WorldPoint, pose: VehiclePose, out = new THREE.Vector3()): THREE.Vector3 {
  const dx = p.x - pose.x;
  const dy = p.y - pose.y;
  const fx = Math.cos(pose.h);
  const fy = Math.sin(pose.h);
  return out.set(dx * fy - dy * fx, p.z, -(dx * fx + dy * fy));
}

/** Điểm (khung xe) nằm trong khung ảnh của camera (và trong khoảng gần–xa). */
function inView(cam: THREE.PerspectiveCamera, p: THREE.Vector3, spec?: MirrorSpec): boolean {
  L.copy(p).applyMatrix4(cam.matrixWorldInverse);
  if (L.z > -cam.near || L.z < -cam.far) return false;
  N.copy(p).project(cam);
  return spec ? insideMirror(spec, N.x, N.y) : Math.abs(N.x) <= 1 && Math.abs(N.y) <= 1;
}

/** Tia mắt → điểm ra khỏi lòng cabin qua phần kính (không trúng táp-lô, cột A, vách, trần, sàn). */
export function throughGlass(cfg: TruckCabinConfig, p: THREE.Vector3, eye = cfg.eye): boolean {
  const { halfWidth: W, front, back, floor, roof } = cfg.cab;
  const [ex, ey, ez] = eye;
  const dx = p.x - ex;
  const dy = p.y - ey;
  const dz = p.z - ez;
  type Face = "left" | "right" | "roof" | "floor" | "front" | "back";
  const hits: [number, Face][] = [];
  if (dx > 1e-9) hits.push([(W - ex) / dx, "right"]);
  else if (dx < -1e-9) hits.push([(-W - ex) / dx, "left"]);
  if (dy > 1e-9) hits.push([(roof - ey) / dy, "roof"]);
  else if (dy < -1e-9) hits.push([(floor - ey) / dy, "floor"]);
  if (dz < -1e-9) hits.push([(front - ez) / dz, "front"]);
  else if (dz > 1e-9) hits.push([(back - ez) / dz, "back"]);
  // Mặt mà tia đi ra khỏi lòng cabin đầu tiên
  let t = Infinity;
  let face: Face = "back";
  for (const [tt, f] of hits) {
    if (tt >= 0 && tt < t) {
      t = tt;
      face = f;
    }
  }
  if (t >= 1) return true; // điểm ở ngay trong cabin
  const X = ex + dx * t;
  const Y = ey + dy * t;
  const Z = ez + dz * t;
  const sw = cfg.sideWindow;
  switch (face) {
    case "front":
      return Y >= cfg.dashY && Y <= cfg.windshieldTop && Math.abs(X) <= W - cfg.pillar.width;
    case "left":
      return Y >= sw.sillLeft && Y <= sw.top && Z >= front + cfg.pillar.depth && Z <= sw.rearZ;
    case "right":
      return Y >= sw.sillRight && Y <= sw.top && Z >= front + cfg.pillar.depth && Z <= sw.rearZ;
    default:
      return false;
  }
}

// Hộp thân xe (mặt bằng): đầu kéo gốc cản trước, rơ-moóc gốc chốt kéo – giống OBB của mô phỏng
const TRACTOR_HL = (TRACTOR_RECT.vMax - TRACTOR_RECT.vMin) / 2;
const TRAILER_HL = (TRAILER_RECT.vMax - TRAILER_RECT.vMin) / 2;
const TRAILER_CENTER = (TRAILER_RECT.vMax + TRAILER_RECT.vMin) / 2;

/**
 * Đoạn thẳng (ax, ay, az) → (bx, by, bz) (thế giới) có xuyên qua hộp đứng tâm (cx, cy), hướng h, nửa dài hl,
 * nửa rộng hw, cao từ bottom tới top không.
 */
function segmentHitsBox(
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number,
  cx: number,
  cy: number,
  h: number,
  hl: number,
  hw: number,
  bottom: number,
  top: number,
): boolean {
  const fx = Math.cos(h);
  const fy = Math.sin(h);
  // Sang khung hộp: trục dọc (fx, fy), trục ngang (fy, −fx)
  const a0 = (ax - cx) * fx + (ay - cy) * fy;
  const a1 = (ax - cx) * fy - (ay - cy) * fx;
  const d0 = (bx - ax) * fx + (by - ay) * fy;
  const d1 = (bx - ax) * fy - (by - ay) * fx;
  let t0 = 0;
  let t1 = 1;
  for (const [a, d, half] of [
    [a0, d0, hl],
    [a1, d1, hw],
  ] as const) {
    if (Math.abs(d) < 1e-12) {
      if (Math.abs(a) > half) return false;
      continue;
    }
    let lo = (-half - a) / d;
    let hi = (half - a) / d;
    if (lo > hi) [lo, hi] = [hi, lo];
    t0 = Math.max(t0, lo);
    t1 = Math.min(t1, hi);
    if (t0 > t1) return false;
  }
  // Trong khoảng [t0, t1] đoạn thẳng nằm trên mặt bằng của hộp: có chạm khoảng chiều cao không
  const z0 = az + (bz - az) * t0;
  const z1 = az + (bz - az) * t1;
  return Math.max(z0, z1) >= bottom && Math.min(z0, z1) <= top;
}

/** Tia từ gương (khung xe) tới điểm có bị chính đầu kéo / rơ-moóc che không. */
function bodyBlocks(cfg: TruckCabinConfig, mirror: MirrorSpec, p: WorldPoint, pose: VehiclePose): boolean {
  const fx = Math.cos(pose.h);
  const fy = Math.sin(pose.h);
  // Gương (khung xe) → thế giới: +X bên phải = (fy, −fx), −Z phía trước = (fx, fy)
  const [mx, my, mz] = mirror.center;
  const ax = pose.x + fy * mx - fx * mz;
  const ay = pose.y - fx * mx - fy * mz;
  const hw = TRUCK.width / 2;
  const tcx = pose.x - fx * TRACTOR_HL;
  const tcy = pose.y - fy * TRACTOR_HL;
  if (segmentHitsBox(ax, ay, my, p.x, p.y, p.z, tcx, tcy, pose.h, TRACTOR_HL, hw, cfg.body.bottom, cfg.body.tractorTop)) return true;
  const rcx = pose.kx + Math.cos(pose.th) * TRAILER_CENTER;
  const rcy = pose.ky + Math.sin(pose.th) * TRAILER_CENTER;
  return segmentHitsBox(ax, ay, my, p.x, p.y, p.z, rcx, rcy, pose.th, TRAILER_HL, hw, cfg.body.bottom, cfg.body.trailerTop);
}

/**
 * Tài xế xe container (tư thế `pose` – cùng dạng VehiclePose của mô phỏng) có nhìn thấy điểm p không.
 * Thử nhìn trực tiếp trước, rồi lần lượt từng gương.
 */
export function isVisibleToDriver(p: WorldPoint, pose: VehiclePose, cfg: TruckCabinConfig = TRUCK_CABIN): Visibility {
  const rig = rigOf(cfg);
  toTruckFrame(p, pose, P);
  if (inView(rig.main, P) && throughGlass(cfg, P)) return { visible: true, via: "direct" };
  for (const m of rig.mirrors) {
    if (inView(m.cam, P, m.spec) && !bodyBlocks(cfg, m.spec, p, pose)) return { visible: true, via: m.spec.id };
  }
  return { visible: false, via: null };
}

/**
 * Các điểm mẫu trên một xe máy có người lái (thế giới), (x, y) là tâm xe: thân xe dài 1,9 m từ bánh tới yên,
 * người lái ngồi lệch về sau tâm xe (như mô hình xe máy trong dòng xe), cao tới đỉnh mũ bảo hiểm 1,72 m.
 */
export function motorbikePoints(x: number, y: number, heading: number): WorldPoint[] {
  const fx = Math.cos(heading);
  const fy = Math.sin(heading);
  const out: WorldPoint[] = [];
  const add = (along: number, side: number, z: number) => out.push({ x: x + fx * along + fy * side, y: y + fy * along - fx * side, z });
  for (const along of [-0.9, -0.45, 0, 0.45, 0.9]) for (const side of [-0.3, 0, 0.3]) for (const z of [0.35, 0.7, 1.0]) add(along, side, z);
  for (const along of [-0.35, -0.15, 0.05]) for (const side of [-0.2, 0, 0.2]) for (const z of [1.2, 1.45]) add(along, side, z);
  for (const along of [-0.3, -0.15, 0]) add(along, 0, 1.72);
  return out;
}

/** Tài xế thấy được ít nhất một điểm của xe máy không. */
export function motorbikeVisible(x: number, y: number, heading: number, pose: VehiclePose, cfg: TruckCabinConfig = TRUCK_CABIN): boolean {
  return motorbikePoints(x, y, heading).some((pt) => isVisibleToDriver(pt, pose, cfg).visible);
}

/**
 * Các xe máy đang ở sát xe container (tư thế lấy từ mô phỏng): cách thân đầu kéo / rơ-moóc không quá `near`
 * mét, hoặc ngay trước đầu xe trong khoảng `ahead` mét. Kèm cờ hidden = tài xế không thấy bất kỳ điểm nào
 * của xe máy đó. Dùng cho nút "CÓ XE!" ở chế độ tự lái (GĐ5 sẽ chấm điểm từ đây).
 */
export function motorbikesNear(
  vehicles: readonly Vehicle[],
  truck: Vehicle,
  near = 3,
  ahead = 6,
  cfg: TruckCabinConfig = TRUCK_CABIN,
): { v: Vehicle; hidden: boolean }[] {
  const out: { v: Vehicle; hidden: boolean }[] = [];
  const hf = Math.cos(truck.pose.h);
  const hs = Math.sin(truck.pose.h);
  for (const v of vehicles) {
    if (v === truck || v.type !== "motorbike") continue;
    const cx = v.pose.x - Math.cos(v.pose.h) * (v.length / 2);
    const cy = v.pose.y - Math.sin(v.pose.h) * (v.length / 2);
    if (Math.abs(cx - truck.pose.x) > 30 || Math.abs(cy - truck.pose.y) > 30) continue;
    let close = false;
    for (let i = 0; i < truck.obbCount && !close; i++) {
      const o = truck.obbs[i];
      const dx = cx - o.cx;
      const dy = cy - o.cy;
      const l = Math.abs(dx * o.fx + dy * o.fy) - o.hl;
      const w = Math.abs(dx * o.fy - dy * o.fx) - o.hw;
      if (Math.hypot(Math.max(l, 0), Math.max(w, 0)) <= near) close = true;
    }
    if (!close) {
      // Ngay trước đầu xe: trong khoảng ahead mét, lệch ngang không quá nửa thân xe + 1 m
      const fwd = (cx - truck.pose.x) * hf + (cy - truck.pose.y) * hs;
      const lat = (cx - truck.pose.x) * hs - (cy - truck.pose.y) * hf;
      close = fwd >= 0 && fwd <= ahead && Math.abs(lat) <= TRUCK.width / 2 + 1;
    }
    if (close) out.push({ v, hidden: !motorbikeVisible(cx, cy, v.pose.h, truck.pose, cfg) });
  }
  return out;
}
