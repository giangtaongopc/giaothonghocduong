// Logic thuần của màn "Ngồi ghế tài xế" (không phụ thuộc React – test bằng Vitest):
//  - điểm mẫu trên xe đạp điện + bạn ngồi trên xe, đúng hình khối mô hình Scooter.tsx;
//  - tài xế thấy từng xe bằng cách nào (kính chắn gió / gương trái / gương phải / gương cầu lồi) hay không thể thấy –
//    cùng phép tính với chế độ lái xe (drive/driverView.ts), không ghi tay;
//  - người chơi chạm vào màn hình trúng xe nào: qua kính hay trong một gương (ảnh gương đã lật như gương thật);
//  - hướng nhìn trong cabin (nhìn quanh, phóng to vào gương), lưới chỗ tài xế không thấy, máy trạng thái, điểm.
// Chỉ dùng phần toán của three.js (Vector3, Matrix4, camera) – chạy được trong Vitest.

import * as THREE from "three";
import { visibleChannels, type ViewChannel, type WorldPoint } from "../../drive/driverView";
import { riderPoints } from "../../drive/rider";
import { makeMirrorCamera, mirrorFrame, type MirrorSpec } from "../../drive/mirrorRig";
import { cabinFov, TRUCK_CABIN, type TruckCabinConfig } from "../../drive/truckCabin";
import { rectCorners, toLocal, toWorld } from "../../logic/geometry";
import { simulate, stateAt, tractorFrame, trailerFrame, truckFromFront, TRACTOR_RECT, TRAILER_RECT, TRUCK, type TruckState } from "../../logic/truck";
import type { Mistake } from "../../logic/scoring";
import type { VehiclePose } from "../../traffic/vehicle";
import { LEVEL, POINTS_PER_BIKE, roundDrafts, type BikeSpec, type RoundSpec } from "./config";
import { heavyVersion } from "../../logic/heavy";

// ---------------------------------------------------------------------------
// Điểm mẫu trên xe đạp điện + bạn ngồi trên xe: drive/rider.ts (dùng chung với màn "Đặt đúng vị trí")
// ---------------------------------------------------------------------------

export { RIDER_TOP, riderPoints } from "../../drive/rider";

// ---------------------------------------------------------------------------
// Tài xế thấy từng xe bằng cách nào
// ---------------------------------------------------------------------------

/** Kính chắn gió > gương lớn > gương cầu lồi (xe hiện rất nhỏ). */
const RANK: Record<ViewChannel, number> = { direct: 3, left: 2, right: 2, convex: 1 };
export const CHANNELS: readonly ViewChannel[] = ["direct", "left", "right", "convex"];

export interface BikeSight {
  /** Các điểm thấy được theo từng cách nhìn. */
  points: Record<ViewChannel, WorldPoint[]>;
  /** Những cách nhìn thấy được ít nhất một điểm. */
  channels: ViewChannel[];
  /** Cách thấy rõ nhất; null = tài xế không thể thấy xe này (kính và cả 3 gương đều không với tới). */
  best: ViewChannel | null;
}

export function bikeSight(b: Pick<BikeSpec, "x" | "y" | "theta">, pose: VehiclePose, cfg: TruckCabinConfig = TRUCK_CABIN): BikeSight {
  const points: Record<ViewChannel, WorldPoint[]> = { direct: [], left: [], right: [], convex: [] };
  for (const pt of riderPoints(b.x, b.y, b.theta)) for (const ch of visibleChannels(pt, pose, cfg)) points[ch].push(pt);
  const channels = CHANNELS.filter((c) => points[c].length > 0);
  let best: ViewChannel | null = null;
  for (const c of channels) {
    if (!best || RANK[c] > RANK[best] || (RANK[c] === RANK[best] && points[c].length > points[best].length)) best = c;
  }
  return { points, channels, best };
}

export interface PreparedRound {
  round: RoundSpec;
  state: TruckState;
  pose: VehiclePose;
  sights: Record<string, BikeSight>;
  /** Xe tài xế có thể thấy / không thể thấy (theo thứ tự khai báo). */
  visible: string[];
  hidden: string[];
}

export function truckStateOf(r: RoundSpec): TruckState {
  const start = truckFromFront(r.front);
  if (!r.path) return start;
  return stateAt(simulate(start, r.path), r.at ?? 0);
}

export function poseOf(s: TruckState): VehiclePose {
  const tf = tractorFrame(s);
  const rf = trailerFrame(s);
  return { x: tf.x, y: tf.y, h: tf.theta, kx: rf.x, ky: rf.y, th: rf.theta };
}

/** Hộp bao (bản đồ, m) quanh xe container và mọi xe máy của vòng – để camera từ trên cao thấy hết. */
export function topBox(p: PreparedRound, pad = 3): { minX: number; maxX: number; minY: number; maxY: number } {
  const pts: { x: number; y: number }[] = p.round.bikes.map((b) => ({ x: b.x, y: b.y }));
  for (const c of rectCorners(TRACTOR_RECT)) pts.push(toWorld(c, tractorFrame(p.state)));
  for (const c of rectCorners(TRAILER_RECT)) pts.push(toWorld(c, trailerFrame(p.state)));
  const xs = pts.map((q) => q.x);
  const ys = pts.map((q) => q.y);
  return { minX: Math.min(...xs) - pad, maxX: Math.max(...xs) + pad, minY: Math.min(...ys) - pad, maxY: Math.max(...ys) + pad };
}

export function prepareRound(r: RoundSpec): PreparedRound {
  const state = truckStateOf(r);
  const pose = poseOf(state);
  const sights: Record<string, BikeSight> = {};
  for (const b of r.bikes) sights[b.id] = bikeSight(b, pose);
  return {
    round: r,
    state,
    pose,
    sights,
    visible: r.bikes.filter((b) => sights[b.id].best).map((b) => b.id),
    hidden: r.bikes.filter((b) => !sights[b.id].best).map((b) => b.id),
  };
}

/** Xe máy thoả ý định thiết kế chưa. */
function meetsWant(sight: BikeSight, want: BikeSpec["want"]): boolean {
  if (want === "hidden") return !sight.best;
  if (want === "seen") return !!sight.best;
  // thấy qua đúng kênh, và hiện đủ rõ (≥ 30% số điểm mẫu) để phóng to vào gương là chạm trúng
  return sight.best === want && sight.points[want].length >= Math.max(3, 0.3 * RIDER_POINT_COUNT);
}

/** Số điểm mẫu trên hình bạn + xe đạp điện (drive/rider.ts). */
const RIDER_POINT_COUNT = riderPoints(0, 0, 0).length;

/** Xe máy (dài 1,8 m, rộng 0,7 m) không chồng lên thân xe lớn (cách ≥ 0,3 m). */
function clearOfTruck(b: Pick<BikeSpec, "x" | "y" | "theta">, state: TruckState): boolean {
  const fx = Math.cos(b.theta);
  const fy = Math.sin(b.theta);
  const frames = [
    { f: tractorFrame(state), r: TRACTOR_RECT },
    { f: trailerFrame(state), r: TRAILER_RECT },
  ];
  for (const a of [-0.9, 0, 0.9])
    for (const sd of [-0.35, 0, 0.35]) {
      const p = { x: b.x + fx * a + fy * sd, y: b.y + fy * a - fx * sd };
      for (const { f, r } of frames) {
        const l = toLocal(p, f);
        if (l.u > r.uMin - 0.3 && l.u < r.uMax + 0.3 && l.v > r.vMin - 0.3 && l.v < r.vMax + 0.3) return false;
      }
    }
  return true;
}

/**
 * Dời từng xe máy tới chỗ gần chỗ mong muốn nhất (vòng xoắn bước 0,5 m, tối đa 4 m) thoả ý định: không chồng lên thân
 * xe lớn, cách các xe máy khác ≥ 1,6 m; xe "không thể thấy" phải khuất hẳn cả khi nhích sang hai bên / lùi 15 cm.
 * Không tìm được thì giữ chỗ cũ – test sẽ báo.
 */
export function placeRound(r: RoundSpec): RoundSpec {
  const state = truckStateOf(r);
  const pose = poseOf(state);
  const placed: BikeSpec[] = [];
  for (const b of r.bikes) {
    const ok = (c: BikeSpec) => {
      if (!clearOfTruck(c, state) || !placed.every((q) => Math.hypot(q.x - c.x, q.y - c.y) >= 1.6)) return false;
      if (!meetsWant(bikeSight(c, pose), c.want)) return false;
      if (c.want !== "hidden") return true;
      const fx = Math.cos(c.theta);
      const fy = Math.sin(c.theta);
      return [
        [0.15, 0],
        [-0.15, 0],
        [0, -0.15],
      ].every(([sd, a]) => !bikeSight({ ...c, x: c.x + fy * sd + fx * a, y: c.y - fx * sd + fy * a }, pose).best);
    };
    let at: BikeSpec | null = null;
    search: for (let rad = 0; rad <= 4; rad += 0.5) {
      const n = Math.max(1, Math.ceil((2 * Math.PI * rad) / 0.5));
      for (let k = 0; k < n; k++) {
        const ang = (2 * Math.PI * k) / n;
        const c = { ...b, x: Math.round((b.x + rad * Math.cos(ang)) * 100) / 100, y: Math.round((b.y + rad * Math.sin(ang)) * 100) / 100 };
        if (ok(c)) {
          at = c;
          break search;
        }
      }
    }
    if (at) placed.push(at);
    else if (!b.optional) placed.push(b); // không tìm được: giữ chỗ cũ – test sẽ báo
  }
  return { ...r, bikes: placed, expectHidden: placed.filter((b) => b.want === "hidden").map((b) => b.id) };
}

let cache: { ver: number; list: PreparedRound[] } | null = null;
/** Tính một lần cho mỗi xe rồi dùng lại (tư thế xe, xe máy đều đứng yên); đổi xe → đặt lại xe máy, tính lại. */
export function preparedRounds(): PreparedRound[] {
  if (!cache || cache.ver !== heavyVersion()) cache = { ver: heavyVersion(), list: roundDrafts().map(placeRound).map(prepareRound) };
  return cache.list;
}

// ---------------------------------------------------------------------------
// Cabin + gương theo tư thế xe (toạ độ three.js: x Đông, y lên trên, z = −Bắc)
// ---------------------------------------------------------------------------

export type MirrorId = MirrorSpec["id"];

export interface MirrorRig {
  id: MirrorId;
  /** Camera của gương (thế giới) – cùng cách đặt với lúc vẽ gương (rigShared.renderMirrors). */
  cam: THREE.PerspectiveCamera;
  /** Mặt gương: ma trận (thế giới) của hình chữ nhật rộng w, cao h dựng trong mặt phẳng XY. */
  quad: THREE.Matrix4;
  w: number;
  h: number;
}

export interface CabinRig {
  /** Ma trận nhóm cabin (khung xe → thế giới) và phép xoay của nó. */
  group: THREE.Matrix4;
  quat: THREE.Quaternion;
  mirrors: MirrorRig[];
}

const UP = new THREE.Vector3(0, 1, 0);

/** Khung xe (gốc cản trước, đầu xe −Z) → thế giới, như nhóm cabin trong cảnh 3D. */
export function cabinRig(pose: VehiclePose, cfg: TruckCabinConfig = TRUCK_CABIN): CabinRig {
  const quat = new THREE.Quaternion().setFromAxisAngle(UP, pose.h - Math.PI / 2);
  const group = new THREE.Matrix4().compose(new THREE.Vector3(pose.x, 0, -pose.y), quat, new THREE.Vector3(1, 1, 1));
  const mirrors = cfg.mirrors.map((m) => {
    const cam = makeMirrorCamera(m, cfg.eye);
    cam.position.applyMatrix4(group);
    cam.quaternion.premultiply(quat);
    cam.updateMatrixWorld(true);
    const f = mirrorFrame(m, cfg.eye);
    const local = new THREE.Matrix4().compose(new THREE.Vector3(...m.center).addScaledVector(f.normal, 0.002), f.surface, new THREE.Vector3(1, 1, 1));
    const [w, h] = m.size ?? [0.2, 0.3];
    return { id: m.id, cam, quad: group.clone().multiply(local), w, h };
  });
  return { group, quat, mirrors };
}

// ---------------------------------------------------------------------------
// Chạm vào màn hình trúng xe nào
// ---------------------------------------------------------------------------

export interface ScreenPoint {
  x: number;
  y: number;
}

const V = new THREE.Vector3();

/** Điểm (thế giới three.js) → toạ độ màn hình (px, gốc trên-trái); null nếu ở sau camera / ngoài khoảng gần–xa. */
export function toScreen(v: THREE.Vector3, cam: THREE.Camera, width: number, height: number): ScreenPoint | null {
  V.copy(v).project(cam);
  if (!(V.z >= -1 && V.z <= 1)) return null;
  return { x: ((V.x + 1) / 2) * width, y: ((1 - V.y) / 2) * height };
}

function three(p: WorldPoint): THREE.Vector3 {
  return new THREE.Vector3(p.x, p.z, -p.y);
}

/** Một điểm thấy được trong gương m hiện ở đâu trên mặt gương (thế giới) – ảnh gương lật ngang như gương thật. */
export function mirrorImage(m: MirrorRig, p: WorldPoint): THREE.Vector3 {
  const ndc = three(p).project(m.cam);
  // Ảnh camera gương dán lên mặt gương với u' = 1 − u (rigShared/mirrorRig.flipHorizontally)
  return new THREE.Vector3((-ndc.x * m.w) / 2, (ndc.y * m.h) / 2, 0).applyMatrix4(m.quad);
}

/** 4 góc mặt gương trên màn hình (null nếu gương ra sau camera). */
export function mirrorOnScreen(m: MirrorRig, cam: THREE.Camera, width: number, height: number): ScreenPoint[] | null {
  const out: ScreenPoint[] = [];
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const s = toScreen(new THREE.Vector3((sx * m.w) / 2, (sy * m.h) / 2, 0).applyMatrix4(m.quad), cam, width, height);
    if (!s) return null;
    out.push(s);
  }
  return out;
}

/** Khoảng cách (px) từ điểm tới đa giác lồi (0 nếu ở trong). */
export function distToPolygon(p: ScreenPoint, poly: readonly ScreenPoint[]): number {
  let inside = true;
  let sign = 0;
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
    if (cross !== 0) {
      if (sign === 0) sign = Math.sign(cross);
      else if (Math.sign(cross) !== sign) inside = false;
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy || 1;
    const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
    best = Math.min(best, Math.hypot(p.x - (a.x + dx * t), p.y - (a.y + dy * t)));
  }
  return inside ? 0 : best;
}

/** Hình chữ nhật bao (px) của ảnh xe `id` qua cách nhìn `ch` trên màn hình; null nếu không thấy / ngoài màn hình. */
export function bikeScreenBox(
  sight: BikeSight,
  ch: ViewChannel,
  cam: THREE.Camera,
  rig: CabinRig,
  width: number,
  height: number,
): { x0: number; y0: number; x1: number; y1: number } | null {
  const pts = sight.points[ch];
  if (pts.length === 0) return null;
  const mirror = ch === "direct" ? null : rig.mirrors.find((m) => m.id === ch);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of pts) {
    const s = toScreen(mirror ? mirrorImage(mirror, p) : three(p), cam, width, height);
    if (!s) continue;
    x0 = Math.min(x0, s.x);
    y0 = Math.min(y0, s.y);
    x1 = Math.max(x1, s.x);
    y1 = Math.max(y1, s.y);
  }
  if (x0 > x1) return null;
  return { x0, y0, x1, y1 };
}

export interface PickResult {
  /** Xe máy bị chạm trúng (null nếu không trúng xe nào). */
  bike: string | null;
  /** Chạm vào kính (nhìn trực tiếp) hay vào một gương. */
  channel: ViewChannel;
  /** Gương bị chạm (để phóng to vào gương đó khi không trúng xe nào). */
  mirror: MirrorId | null;
}

/** Chạm trong khoảng này (px) quanh mặt gương vẫn tính là chạm vào gương. */
const MIRROR_PAD = 6;

/**
 * Người chơi chạm vào điểm `tap` (px) trên canvas rộng `width` × cao `height`, camera chính `cam` (đã cập nhật ma
 * trận): trúng ảnh xe máy nào – qua kính hay trong gương nào. Chỉ những điểm THẤY ĐƯỢC của xe (theo đúng phép tính
 * tầm nhìn) mới tạo thành ảnh để chạm, cộng thêm `tolerance` px cho dễ chạm bằng ngón tay.
 */
export function pickBike(tap: ScreenPoint, p: PreparedRound, rig: CabinRig, cam: THREE.Camera, width: number, height: number, tolerance: number): PickResult {
  // Chạm vào gương nào (gương ở trước kính – che khuất phần cảnh phía sau nó)
  let mirror: MirrorRig | null = null;
  let mirrorDist = Infinity;
  for (const m of rig.mirrors) {
    const poly = mirrorOnScreen(m, cam, width, height);
    if (!poly) continue;
    const d = distToPolygon(tap, poly);
    if (d <= MIRROR_PAD && d < mirrorDist) {
      mirror = m;
      mirrorDist = d;
    }
  }
  const channel: ViewChannel = mirror ? mirror.id : "direct";
  let bike: string | null = null;
  let bestScore = Infinity;
  for (const b of p.round.bikes) {
    const box = bikeScreenBox(p.sights[b.id], channel, cam, rig, width, height);
    if (!box) continue;
    const dx = Math.max(box.x0 - tap.x, 0, tap.x - box.x1);
    const dy = Math.max(box.y0 - tap.y, 0, tap.y - box.y1);
    const d = Math.hypot(dx, dy);
    if (d > tolerance) continue;
    // Trùng nhau thì lấy ảnh có tâm gần chỗ chạm hơn
    const score = d * 4 + Math.hypot((box.x0 + box.x1) / 2 - tap.x, (box.y0 + box.y1) / 2 - tap.y);
    if (score < bestScore) {
      bestScore = score;
      bike = b.id;
    }
  }
  return { bike, channel, mirror: mirror ? mirror.id : null };
}

// ---------------------------------------------------------------------------
// Hướng nhìn trong cabin
// ---------------------------------------------------------------------------

/**
 * Hướng nhìn (độ): yaw dương = quay sang phải, pitch dương = ngẩng lên; fov = góc nhìn dọc của PHẦN MÀN HÌNH CÒN
 * TRỐNG (không bị thanh trên / bảng chữ che).
 */
export interface Look {
  yaw: number;
  pitch: number;
  fov: number;
}

export type LookPreset = "front" | "left" | "right";

/**
 * Tài xế ngồi nhìn về phía trước: màn hình chỉ được cho thấy phần nằm trong khung nhìn này (rộng hơn khung tham
 * chiếu của isVisibleToDriver – test kiểm tra mọi xe trong màn có cùng kết quả ở cả hai khung, nên vẽ gì thì tính
 * nấy dù màn hình rộng hay hẹp).
 */
export const LOOK_LIMITS = { left: -55, right: 65, down: -57, up: 43 };
/** Khung nhìn rộng nhất dùng để test (hướng như khung tham chiếu, rộng 130°, cao 100°) – phủ trọn LOOK_LIMITS. */
export const WIDE_CABIN: TruckCabinConfig = {
  ...TRUCK_CABIN,
  fov: 100,
  refAspect: Math.tan((65 * Math.PI) / 180) / Math.tan((50 * Math.PI) / 180),
};
/** Phóng to nhất (độ). */
export const MIN_FOV = 14;
/**
 * Góc nhìn dọc rộng nhất (độ): rộng hơn nữa thì hình méo, xe máy nhỏ xíu. Điện thoại dọc vì thế không thấy hết cả 3
 * gương cùng lúc – bấm "Gương trái" / "Gương phải" hoặc kéo để nhìn sang.
 */
const MAX_FOV = 84;

const RAD = Math.PI / 180;

/** Góc nhìn ngang (độ) ứng với góc nhìn dọc `fov` ở tỉ lệ khung `aspect` (rộng / cao). */
export function hFov(fov: number, aspect: number): number {
  return (2 * Math.atan(Math.tan((fov * RAD) / 2) * aspect)) / RAD;
}

function vFovOf(h: number, aspect: number): number {
  return (2 * Math.atan(Math.tan((h * RAD) / 2) / aspect)) / RAD;
}

/** Góc nhìn ngang của tài xế khi nhìn thẳng (khung tham chiếu 16:9 của isVisibleToDriver, ≈ 94°). */
export const REF_HFOV = hFov(cabinFov(TRUCK_CABIN, TRUCK_CABIN.refAspect), TRUCK_CABIN.refAspect);

/** Góc nhìn mặc định: rộng như tài xế nhìn thẳng (cả 3 gương lọt khung trên màn hình ngang), không quá MAX_FOV dọc. */
export function defaultFov(aspect: number): number {
  return Math.min(MAX_FOV, vFovOf(REF_HFOV, aspect));
}

/** Giữ hướng nhìn trong giới hạn: cả khung hình nằm trong LOOK_LIMITS, không phóng to / thu nhỏ quá mức. */
export function clampLook(l: Look, aspect: number): Look {
  const fov = Math.min(Math.max(l.fov, MIN_FOV), defaultFov(aspect));
  const hh = hFov(fov, aspect) / 2;
  const vh = fov / 2;
  const L = LOOK_LIMITS;
  const yaw = L.right - L.left <= 2 * hh ? (L.left + L.right) / 2 : Math.min(Math.max(l.yaw, L.left + hh), L.right - hh);
  const pitch = L.up - L.down <= 2 * vh ? (L.down + L.up) / 2 : Math.min(Math.max(l.pitch, L.down + vh), L.up - vh);
  return { yaw, pitch, fov };
}

function aimAt(target: readonly [number, number, number], cfg: TruckCabinConfig): { yaw: number; pitch: number; dist: number } {
  const dx = target[0] - cfg.eye[0];
  const dy = target[1] - cfg.eye[1];
  const dz = target[2] - cfg.eye[2];
  const flat = Math.hypot(dx, dz);
  return { yaw: Math.atan2(dx, -dz) / RAD, pitch: Math.atan2(dy, flat) / RAD, dist: Math.hypot(flat, dy) };
}

/** Nhìn thẳng (kính chắn gió), nhìn gương trái, nhìn gương phải (cả gương cầu lồi phía trên). */
export function presetLook(id: LookPreset, aspect: number, cfg: TruckCabinConfig = TRUCK_CABIN): Look {
  if (id === "front") return clampLook({ yaw: cfg.yaw, pitch: cfg.pitch, fov: defaultFov(aspect) }, aspect);
  const mirror = (k: MirrorId) => cfg.mirrors.find((m) => m.id === k)!;
  if (id === "left") {
    const m = mirror("left");
    const a = aimAt(m.center, cfg);
    const span = (2 * Math.atan((m.size?.[1] ?? 0.3) / 2 / a.dist)) / RAD;
    return clampLook({ yaw: a.yaw, pitch: a.pitch, fov: span / 0.62 }, aspect);
  }
  const r = mirror("right");
  const c = mirror("convex");
  const top = c.center[1] + (c.size?.[1] ?? 0.2) / 2;
  const bottom = r.center[1] - (r.size?.[1] ?? 0.3) / 2;
  const mid: [number, number, number] = [(r.center[0] + c.center[0]) / 2, (top + bottom) / 2, (r.center[2] + c.center[2]) / 2];
  const a = aimAt(mid, cfg);
  const span = (2 * Math.atan((top - bottom) / 2 / a.dist)) / RAD;
  return clampLook({ yaw: a.yaw, pitch: a.pitch, fov: span / 0.78 }, aspect);
}

// ---------------------------------------------------------------------------
// Lưới chỗ tài xế không thấy (vẽ khi xem từ trên cao)
// ---------------------------------------------------------------------------

export interface BlindCell {
  /** Tâm ô (thế giới). */
  x: number;
  y: number;
  /** Không thể thấy / chỉ thấy rất nhỏ trong gương cầu lồi. */
  vis: "hidden" | "convex";
}

/** Sát xe: cách thân xe không quá NEAR m, hoặc ngay trước đầu xe trong AHEAD m (như chế độ lái xe). */
const NEAR = 3;
const AHEAD = 6;

function rectDist(a: number, l: number, a0: number, a1: number, hw: number): number {
  const da = a < a0 ? a0 - a : a > a1 ? a - a1 : 0;
  const dl = Math.max(Math.abs(l) - hw, 0);
  return Math.hypot(da, dl);
}

/**
 * Các ô `cell` m quanh xe (thẳng hàng với đầu kéo) mà một xe đạp điện (cùng hướng đầu kéo) đặt tâm ở đó thì tài xế
 * không thể thấy / chỉ thấy qua gương cầu lồi – cùng phép tính với từng xe trong màn. Bỏ các ô dưới thân xe.
 */
export function blindCells(p: PreparedRound, cell = 1): BlindCell[] {
  const { pose } = p;
  const hf = Math.cos(pose.h);
  const hs = Math.sin(pose.h);
  const tf = Math.cos(pose.th);
  const ts = Math.sin(pose.th);
  const body = TRUCK.width / 2;
  const hw = body + 0.4;
  const tractorLen = -TRACTOR_RECT.vMin;
  const out: BlindCell[] = [];
  for (let fwd = -28 + cell / 2; fwd < AHEAD + 2; fwd += cell) {
    for (let lat = -7 + cell / 2; lat < 7; lat += cell) {
      const x = pose.x + hf * fwd + hs * lat;
      const y = pose.y + hs * fwd - hf * lat;
      // Dưới thân đầu kéo / rơ-moóc → bỏ
      if (Math.abs(lat) < hw && fwd <= 0.4 && fwd >= -tractorLen - 0.4) continue;
      const ta = (x - pose.kx) * tf + (y - pose.ky) * ts;
      const tl = (x - pose.kx) * ts - (y - pose.ky) * tf;
      if (Math.abs(tl) < hw && ta <= TRAILER_RECT.vMax + 0.4 && ta >= TRAILER_RECT.vMin - 0.4) continue;
      const d = Math.min(rectDist(fwd, lat, -tractorLen, 0, body), rectDist(ta, tl, TRAILER_RECT.vMin, TRAILER_RECT.vMax, body));
      const ahead = fwd >= 0 && fwd <= AHEAD && Math.abs(lat) <= body + 1;
      if (d > NEAR && !ahead) continue;
      let convex = false;
      let seen = false;
      for (const pt of riderPoints(x, y, pose.h)) {
        for (const ch of visibleChannels(pt, pose)) {
          if (ch === "convex") convex = true;
          else seen = true;
        }
        if (seen) break;
      }
      if (!seen) out.push({ x, y, vis: convex ? "convex" : "hidden" });
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Máy trạng thái các vòng chơi, điểm
// ---------------------------------------------------------------------------

/** Đang nhìn tìm xe máy → xem từ trên cao (kết quả vòng) → hết màn. */
export type Phase = "look" | "reveal" | "done";

export type MistakeCode = "MISSED_WINDSHIELD" | "MISSED_LEFT_MIRROR" | "MISSED_RIGHT_MIRROR" | "MISSED_CONVEX_MIRROR" | "GUESSED_HIDDEN";

const MISSED_CODE: Record<ViewChannel, MistakeCode> = {
  direct: "MISSED_WINDSHIELD",
  left: "MISSED_LEFT_MIRROR",
  right: "MISSED_RIGHT_MIRROR",
  convex: "MISSED_CONVEX_MIRROR",
};

export interface RoundResult {
  roundId: string;
  /** Xe tìm thấy (tài xế thấy được) và thấy qua đâu. */
  found: Record<string, ViewChannel>;
  /** Xe tài xế thấy được mà bạn bỏ sót. */
  missed: string[];
  /** Bản 2D: xe bạn tưởng tài xế thấy nhưng thật ra không thể thấy. */
  wrong: string[];
  /** Giây kể từ khi bắt đầu lượt chơi, lúc bấm "xong". */
  t: number;
}

export interface GameState {
  round: number;
  phase: Phase;
  found: Record<string, ViewChannel>;
  wrong: string[];
  results: RoundResult[];
}

export type GameAction =
  /** Chạm trúng ảnh xe máy qua kính / trong gương `via` (bản 3D). */
  | { type: "spot"; bikeId: string; via: ViewChannel }
  /** Bản 2D: chạm vào xe trên sơ đồ – đoán tài xế thấy được xe này; chạm lại để bỏ chọn. */
  | { type: "guess"; bikeId: string }
  | { type: "unguess"; bikeId: string }
  | { type: "finish"; t: number }
  | { type: "next" }
  | { type: "reset" };

export const initialState: GameState = { round: 0, phase: "look", found: {}, wrong: [], results: [] };

export function reducer(state: GameState, action: GameAction, rounds = preparedRounds()): GameState {
  const current = rounds[state.round];
  switch (action.type) {
    case "spot": {
      if (state.phase !== "look" || state.found[action.bikeId]) return state;
      const sight = current.sights[action.bikeId];
      if (!sight || !sight.channels.includes(action.via)) return state;
      return { ...state, found: { ...state.found, [action.bikeId]: action.via } };
    }
    case "guess": {
      if (state.phase !== "look" || state.found[action.bikeId] || state.wrong.includes(action.bikeId)) return state;
      const sight = current.sights[action.bikeId];
      if (!sight) return state;
      if (sight.best) return { ...state, found: { ...state.found, [action.bikeId]: sight.best } };
      return { ...state, wrong: [...state.wrong, action.bikeId] };
    }
    case "unguess": {
      if (state.phase !== "look") return state;
      if (state.found[action.bikeId]) {
        const found = { ...state.found };
        delete found[action.bikeId];
        return { ...state, found };
      }
      if (state.wrong.includes(action.bikeId)) return { ...state, wrong: state.wrong.filter((id) => id !== action.bikeId) };
      return state;
    }
    case "finish": {
      if (state.phase !== "look") return state;
      const result: RoundResult = {
        roundId: current.round.id,
        found: state.found,
        missed: current.visible.filter((id) => !state.found[id]),
        wrong: state.wrong,
        t: Math.max(0, action.t),
      };
      return { ...state, phase: "reveal", results: [...state.results, result] };
    }
    case "next":
      if (state.phase !== "reveal") return state;
      if (state.round + 1 >= rounds.length) return { ...state, phase: "done" };
      return { ...state, round: state.round + 1, phase: "look", found: {}, wrong: [] };
    case "reset":
      return initialState;
  }
}

/** Điểm một vòng: mỗi xe tìm thấy +10; bản 2D đoán nhầm xe không thể thấy thì trừ lại 10 (không âm). */
export function roundScore(r: Pick<RoundResult, "found" | "wrong">): number {
  return Math.max(0, Object.keys(r.found).length - r.wrong.length) * POINTS_PER_BIKE;
}

export function scoreOf(results: readonly RoundResult[]): number {
  return Math.min(
    LEVEL.maxScore,
    results.reduce((s, r) => s + roundScore(r), 0),
  );
}

export function mistakesOf(results: readonly RoundResult[], rounds = preparedRounds()): Mistake[] {
  const out: Mistake[] = [];
  for (const r of results) {
    const p = rounds.find((x) => x.round.id === r.roundId);
    if (!p) continue;
    const t = Math.round(r.t * 10) / 10;
    for (const id of r.missed) {
      const best = p.sights[id]?.best;
      if (best) out.push({ code: MISSED_CODE[best], t });
    }
    for (let i = 0; i < r.wrong.length; i++) out.push({ code: "GUESSED_HIDDEN", t });
  }
  return out;
}
