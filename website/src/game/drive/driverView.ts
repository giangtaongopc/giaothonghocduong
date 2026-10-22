// isVisibleToDriver – tài xế xe lớn (xe đang chọn – heavy.ts) có nhìn thấy một điểm không, tính THUẦN bằng hình học (đặc tả mục 5).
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
import { heavyVersion } from "../logic/heavy";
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

const RIGS = new WeakMap<TruckCabinConfig, Rig & { ver: number }>();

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
  // cabin của xe đang chọn được sửa tại chỗ khi đổi xe → so phiên bản để dựng lại camera
  if (!r || r.ver !== heavyVersion()) {
    r = {
      ver: heavyVersion(),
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
// (xe đang chọn – đọc mỗi lần tính vì đổi được xe)
const tractorHL = () => (TRACTOR_RECT.vMax - TRACTOR_RECT.vMin) / 2;
const trailerHL = () => (TRAILER_RECT.vMax - TRAILER_RECT.vMin) / 2;
const trailerCenter = () => (TRAILER_RECT.vMax + TRAILER_RECT.vMin) / 2;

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
  const TRACTOR_HL = tractorHL();
  const tcx = pose.x - fx * TRACTOR_HL;
  const tcy = pose.y - fy * TRACTOR_HL;
  if (segmentHitsBox(ax, ay, my, p.x, p.y, p.z, tcx, tcy, pose.h, TRACTOR_HL, hw, cfg.body.bottom, cfg.body.tractorTop)) return true;
  const rcx = pose.kx + Math.cos(pose.th) * trailerCenter();
  const rcy = pose.ky + Math.sin(pose.th) * trailerCenter();
  return segmentHitsBox(ax, ay, my, p.x, p.y, p.z, rcx, rcy, pose.th, trailerHL(), hw, cfg.body.bottom, cfg.body.trailerTop);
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
 * MỌI cách tài xế thấy điểm p (cùng phép thử với isVisibleToDriver, nhưng không dừng ở cách đầu tiên): một điểm có thể
 * vừa ở trong gương phải vừa ở trong gương cầu lồi. Dùng khi người chơi chạm vào ảnh xe máy trong một gương cụ thể.
 */
export function visibleChannels(p: WorldPoint, pose: VehiclePose, cfg: TruckCabinConfig = TRUCK_CABIN): ViewChannel[] {
  const rig = rigOf(cfg);
  toTruckFrame(p, pose, P);
  const out: ViewChannel[] = [];
  if (inView(rig.main, P) && throughGlass(cfg, P)) out.push("direct");
  for (const m of rig.mirrors) {
    if (inView(m.cam, P, m.spec) && !bodyBlocks(cfg, m.spec, p, pose)) out.push(m.spec.id);
  }
  return out;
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

/**
 * Mức tài xế thấy một xe máy (tâm x, y, hướng heading):
 *  - "seen": thấy ít nhất một điểm qua kính hoặc qua gương lớn trái / phải;
 *  - "convex": chỉ thấy qua gương cầu lồi nhỏ (vật hiện nhỏ, rất dễ bỏ sót);
 *  - "hidden": không thấy điểm nào – xe máy nằm trong vùng tài xế không thấy.
 */
export type BikeVisibility = "seen" | "convex" | "hidden";

export function motorbikeVisibility(x: number, y: number, heading: number, pose: VehiclePose, cfg: TruckCabinConfig = TRUCK_CABIN): BikeVisibility {
  let convex = false;
  for (const pt of motorbikePoints(x, y, heading)) {
    const via = isVisibleToDriver(pt, pose, cfg).via;
    if (via === "convex") convex = true;
    else if (via !== null) return "seen";
  }
  return convex ? "convex" : "hidden";
}

/** Tài xế thấy được ít nhất một điểm của xe máy không. */
export function motorbikeVisible(x: number, y: number, heading: number, pose: VehiclePose, cfg: TruckCabinConfig = TRUCK_CABIN): boolean {
  return motorbikePoints(x, y, heading).some((pt) => isVisibleToDriver(pt, pose, cfg).visible);
}

/** Một xe máy ở sát xe container. */
export interface BikeNear {
  v: Vehicle;
  /** Tài xế không thấy điểm nào của xe máy. */
  hidden: boolean;
  vis: BikeVisibility;
  /** Tâm xe máy lệch ngang so với trục xe container (m, dương = bên phải) và dọc so với cản trước (dương = phía trước). */
  lat: number;
  fwd: number;
  /** Khoảng cách từ tâm xe máy tới thân xe container gần nhất (m). */
  dist: number;
}

/**
 * Các xe máy đang ở sát xe container (tư thế lấy từ mô phỏng): cách thân đầu kéo / rơ-moóc không quá `near`
 * mét, hoặc ngay trước đầu xe trong khoảng `ahead` mét. Kèm mức tài xế thấy xe máy đó. Dùng cho nút "CÓ XE!",
 * chấm điểm (GĐ5) và lớp hiển thị vùng tài xế không thấy khi phát lại.
 */
export function motorbikesNear(
  vehicles: readonly Vehicle[],
  truck: Vehicle,
  near = NEAR_BODY,
  ahead = AHEAD,
  cfg: TruckCabinConfig = TRUCK_CABIN,
): BikeNear[] {
  const out: BikeNear[] = [];
  const hf = Math.cos(truck.pose.h);
  const hs = Math.sin(truck.pose.h);
  for (const v of vehicles) {
    if (v === truck || v.type !== "motorbike") continue;
    const cx = v.pose.x - Math.cos(v.pose.h) * (v.length / 2);
    const cy = v.pose.y - Math.sin(v.pose.h) * (v.length / 2);
    if (Math.abs(cx - truck.pose.x) > 30 || Math.abs(cy - truck.pose.y) > 30) continue;
    let dist = Infinity;
    for (let i = 0; i < truck.obbCount; i++) {
      const o = truck.obbs[i];
      const dx = cx - o.cx;
      const dy = cy - o.cy;
      const l = Math.abs(dx * o.fx + dy * o.fy) - o.hl;
      const w = Math.abs(dx * o.fy - dy * o.fx) - o.hw;
      dist = Math.min(dist, Math.hypot(Math.max(l, 0), Math.max(w, 0)));
    }
    // Ngay trước đầu xe: trong khoảng ahead mét, lệch ngang không quá nửa thân xe + 1 m
    const fwd = (cx - truck.pose.x) * hf + (cy - truck.pose.y) * hs;
    const lat = (cx - truck.pose.x) * hs - (cy - truck.pose.y) * hf;
    const close = dist <= near || (fwd >= 0 && fwd <= ahead && Math.abs(lat) <= TRUCK.width / 2 + 1);
    if (!close) continue;
    const vis = motorbikeVisibility(cx, cy, v.pose.h, truck.pose, cfg);
    out.push({ v, hidden: vis === "hidden", vis, lat, fwd, dist });
  }
  return out;
}

/** Một ô của lưới vùng tài xế không thấy, toạ độ theo khung xe: dọc (m, dương = trước cản trước), ngang (m, dương = phải). */
export interface BlindCell {
  fwd: number;
  lat: number;
  vis: Exclude<BikeVisibility, "seen">;
}

/** Vùng "sát xe" mà trò chơi xét (chấm điểm, nút "CÓ XE!"): cách thân xe không quá NEAR_BODY m, hoặc trước đầu xe AHEAD m. */
export const NEAR_BODY = 3;
export const AHEAD = 6;

/** Khoảng cách từ điểm (dọc a, ngang l trong khung của một khối) tới hình chữ nhật [a0, a1] × [−hw, hw]. */
function rectDist(a: number, l: number, a0: number, a1: number, hw: number): number {
  const da = a < a0 ? a0 - a : a > a1 ? a - a1 : 0;
  const dl = Math.max(Math.abs(l) - hw, 0);
  return Math.hypot(da, dl);
}

/**
 * Lưới vùng tài xế không thấy quanh xe container ở tư thế `pose` (chỉ phụ thuộc góc gập rơ-moóc so với đầu kéo):
 * mỗi ô là chỗ một xe máy (cùng hướng với đầu kéo) đặt tâm ở đó thì tài xế không thấy / chỉ thấy qua gương cầu
 * lồi. Tính hoàn toàn từ isVisibleToDriver – không vẽ tay. Bỏ các ô nằm dưới thân xe.
 * near (m): chỉ giữ các ô cách thân xe không quá chừng này, hoặc ngay trước đầu xe trong AHEAD m – vùng "sát xe"
 * mà trò chơi chấm điểm (xa hơn thì xe máy không còn ở cạnh xe container).
 */
export function blindZoneCells(
  pose: VehiclePose,
  opts: { cell?: number; fwd?: [number, number]; lat?: [number, number]; near?: number } = {},
  cfg: TruckCabinConfig = TRUCK_CABIN,
): BlindCell[] {
  const cell = opts.cell ?? 1;
  const [f0, f1] = opts.fwd ?? [-24, 8];
  const [l0, l1] = opts.lat ?? [-6, 7];
  // Đặt xe ở gốc, hướng như cũ: vùng mù chỉ phụ thuộc hình dạng xe, không phụ thuộc vị trí
  const p: VehiclePose = { x: 0, y: 0, h: pose.h, kx: pose.kx - pose.x, ky: pose.ky - pose.y, th: pose.th };
  const hf = Math.cos(p.h);
  const hs = Math.sin(p.h);
  const tf = Math.cos(p.th);
  const ts = Math.sin(p.th);
  const hw = TRUCK.width / 2 + 0.4;
  const TRACTOR_HL = tractorHL();
  const out: BlindCell[] = [];
  for (let fwd = f0 + cell / 2; fwd < f1; fwd += cell) {
    for (let lat = l0 + cell / 2; lat < l1; lat += cell) {
      const x = hf * fwd + hs * lat;
      const y = hs * fwd - hf * lat;
      // Dưới thân đầu kéo / rơ-moóc → bỏ
      if (Math.abs(lat) < hw && fwd <= 0.4 && fwd >= -TRACTOR_HL * 2 - 0.4) continue;
      const ta = (x - p.kx) * tf + (y - p.ky) * ts;
      const tl = (x - p.kx) * ts - (y - p.ky) * tf;
      if (Math.abs(tl) < hw && ta <= TRAILER_RECT.vMax + 0.4 && ta >= TRAILER_RECT.vMin - 0.4) continue;
      if (opts.near !== undefined) {
        const body = TRUCK.width / 2;
        const d = Math.min(rectDist(fwd, lat, -TRACTOR_HL * 2, 0, body), rectDist(ta, tl, TRAILER_RECT.vMin, TRAILER_RECT.vMax, body));
        const ahead = fwd >= 0 && fwd <= AHEAD && Math.abs(lat) <= body + 1;
        if (d > opts.near && !ahead) continue;
      }
      const vis = motorbikeVisibility(x, y, p.h, p, cfg);
      if (vis !== "seen") out.push({ fwd, lat, vis });
    }
  }
  return out;
}
