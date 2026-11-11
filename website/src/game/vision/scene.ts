// CẢNH HÌNH HỌC để dò tia (GĐ2 – đặc tả Doc/promptvungmumoi.md mục 3), dựng từ thông số specs.ts. TypeScript thuần.
//   - Cabin: hộp kín; tia từ mắt (trong cabin) ra ngoài phải đi qua Ô KÍNH (kính chắn gió trên mép táp-lô, trừ hai cột A;
//     kính cửa trái / phải giữa bệ cửa và mép trên, trước mép sau kính). Ra qua vách / trần / sàn / vách sau = bị che.
//   - Vật che bên ngoài (hộp): thân sau cabin (thùng / bồn / rơ moóc / khoang khách), khung gầm đầu kéo, chính cabin
//     (với tia đi từ gương / camera).
//   - Vùng mắt: tâm + 6 điểm biên của elipxoit (đặc tả 3.6). Gương: lưới điểm trên mặt gương phẳng / cầu lồi.
// Toạ độ [u, v, z]: u phải, v trước (âm = sau cản trước), z lên. Xe đi thẳng (rơ moóc thẳng hàng).

import { MIRROR_SETUPS, type MirrorClass, type MirrorSetup, type MirrorSpec, type Vec3, type VehicleSpec } from "./specs";

export type V3 = [number, number, number];
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Phản xạ hướng d qua mặt có pháp tuyến n (đơn vị): r = d − 2(d·n)n. */
export const reflect = (d: V3, n: V3): V3 => sub(d, mul(n, 2 * dot(d, n)));

export interface Box {
  min: V3;
  max: V3;
  name: string;
  /** hộp xoay quanh trục đứng qua `pivot` (rơ moóc gập khi rẽ – GĐ4): góc yaw (rad, dương = quay ngược chiều kim đồng hồ) */
  yaw?: number;
  pivot?: [number, number];
}

/**
 * Giao tia o + t·d với hộp (phương pháp "slab"): trả [tVào, tRa] hoặc null. Dùng cho vật che bên ngoài và để tìm điểm tia
 * ra khỏi cabin.
 */
export function rayBox(o: V3, d: V3, b: Box): [number, number] | null {
  if (b.yaw) {
    // đưa tia về khung của hộp (xoay ngược −yaw quanh pivot) rồi giao như hộp thẳng
    const [px, py] = b.pivot ?? [0, 0];
    const c = Math.cos(-b.yaw);
    const s = Math.sin(-b.yaw);
    const ox = o[0] - px;
    const oy = o[1] - py;
    o = [px + ox * c - oy * s, py + ox * s + oy * c, o[2]];
    d = [d[0] * c - d[1] * s, d[0] * s + d[1] * c, d[2]];
  }
  let t0 = -Infinity;
  let t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-12) {
      if (o[i] < b.min[i] || o[i] > b.max[i]) return null;
    } else {
      let a = (b.min[i] - o[i]) / d[i];
      let c = (b.max[i] - o[i]) / d[i];
      if (a > c) [a, c] = [c, a];
      if (a > t0) t0 = a;
      if (c < t1) t1 = c;
      if (t0 > t1) return null;
    }
  }
  return [t0, t1];
}

/** Ô kính trên một mặt của hộp cabin: mặt (trục + phía) và hình chữ nhật trên hai trục còn lại. */
export interface Window {
  name: string;
  axis: 0 | 1; // 0: mặt u = ±halfWidth (kính cửa), 1: mặt v = −front (kính chắn gió)
  at: number;
  /** [min, max] trên trục u (kính chắn gió) hoặc v (kính cửa), và trên z */
  a: [number, number];
  z: [number, number];
}

export interface ResolvedMirror {
  id: string;
  cls: MirrorClass;
  center: V3;
  /** pháp tuyến tâm gương hướng về phía tài xế */
  normal: V3;
  /** hai trục mặt gương (đơn vị) và nửa kích thước */
  t1: V3;
  t2: V3;
  half: [number, number];
  /** gương cầu lồi: tâm mặt cầu + bán kính */
  sphere?: { c: V3; r: number };
}

export interface ResolvedCamera {
  pos: V3;
  dir: V3;
  hFov: number;
  vFov: number;
}

export interface Scene {
  spec: VehicleSpec;
  cab: Box;
  windows: Window[];
  /** vật che bên ngoài cabin */
  occluders: Box[];
  eyes: V3[];
  eyeCenter: V3;
  /** góc lệch ngang tối đa so với hướng trước khi nhìn trực tiếp (rad) */
  maxYaw: number;
  mirrors: ResolvedMirror[];
  camera: ResolvedCamera;
  /** mặt bằng thân xe (ô nằm trong là THÂN XE) */
  footprint: { uMin: number; uMax: number; vMin: number; vMax: number };
}

export interface SceneOptions {
  /** dời mắt (phân tích độ nhạy) [u, v, z] */
  eyeShift?: V3;
  /** chỉ lấy tâm vùng mắt (test) */
  eyeCenterOnly?: boolean;
  /** xoay hướng chỉnh mọi gương quanh trục đứng (độ – phân tích độ nhạy) */
  mirrorYawDeg?: number;
}

/**
 * Đặt một gương theo hướng chỉnh `aim` (tia phản xạ ở tâm gương): pháp tuyến n ∝ aim − d0 (d0: mắt → tâm gương), hướng
 * về phía tài xế. Dùng khi dựng cảnh và khi hiệu chỉnh gương theo QCVN 33:2024 Phụ lục A (calibrate.ts).
 */
export function resolveMirror(m: MirrorSpec, eyeCenter: V3, aimIn: Vec3, yawDeg = 0): ResolvedMirror {
  const yawRot = (yawDeg * Math.PI) / 180;
  const rotZ = (a: V3): V3 => [a[0] * Math.cos(yawRot) - a[1] * Math.sin(yawRot), a[0] * Math.sin(yawRot) + a[1] * Math.cos(yawRot), a[2]];
  const center: V3 = [m.center[0].v, m.center[1].v, m.center[2].v];
  const d0 = norm(sub(center, eyeCenter)); // mắt → tâm gương
  const aim = norm(rotZ(aimIn));
  const normal = norm(sub(aim, d0));
  // trục mặt gương: t2 gần phương thẳng đứng, t1 nằm ngang
  let t1 = cross([0, 0, 1], normal);
  if (Math.hypot(...t1) < 1e-6) t1 = [1, 0, 0];
  t1 = norm(t1);
  const t2 = norm(cross(normal, t1));
  const out: ResolvedMirror = { id: m.id, cls: m.cls, center, normal, t1, t2, half: [m.size[0].v / 2, m.size[1].v / 2] };
  if (m.shape === "convex" && m.radius) out.sphere = { c: sub(center, mul(normal, m.radius.v)), r: m.radius.v };
  return out;
}

/** Dựng cảnh từ thông số xe. */
export function buildScene(spec: VehicleSpec, opt: SceneOptions = {}): Scene {
  const c = spec.cab;
  const hw = c.halfWidth.v;
  const front = c.front.v;
  const cab: Box = { name: "cabin", min: [-hw, -c.back.v, c.floor.v], max: [hw, -front, c.roof.v] };
  const pa = c.pillarA;
  const sw = c.sideWindow;
  const windows: Window[] = [
    // kính chắn gió: trên mép táp-lô, giữa hai cột A
    { name: "kinh-chan-gio", axis: 1, at: -front, a: [-hw + pa.width.v, hw - pa.width.v], z: [c.dash.z.v, c.windshieldTop.v] },
    // kính cửa trái / phải: từ sau cột A tới mép sau kính, giữa bệ cửa và mép trên
    { name: "kinh-cua-trai", axis: 0, at: -hw, a: [-sw.back.v, -front - pa.depth.v], z: [sw.sillLeft.v, sw.top.v] },
    { name: "kinh-cua-phai", axis: 0, at: hw, a: [-sw.back.v, -front - pa.depth.v], z: [sw.sillRight.v, sw.top.v] },
  ];

  const L = spec.dims.length.v;
  const b = spec.body;
  const bw = b.width.v / 2;
  const occluders: Box[] = [cab];
  const k = spec.kinematics;
  if (spec.articulated && k.kingpinBack) {
    // GIẢ ĐỊNH hình học: đầu thùng rơ moóc nhô 1,2 m trước chốt kéo (như mô hình cũ heavy.ts); khung gầm đầu kéo cao 1,3 m
    const trailerFront = k.kingpinBack.v - 1.2;
    occluders.push({ name: "ro-mooc", min: [-bw, -L, b.bottom.v], max: [bw, -trailerFront, b.top.v], yaw: 0, pivot: [0, -k.kingpinBack.v] });
    const tractorRear = k.frontOverhang.v + k.wheelbase.v + k.rearOverhang.v;
    occluders.push({ name: "khung-dau-keo", min: [-hw, -tractorRear, 0.35], max: [hw, -c.back.v, 1.3] });
  } else {
    // thân sau cabin cách vách sau cabin 0,15 m (giả định)
    occluders.push({ name: "than-xe", min: [-bw, -L, b.bottom.v], max: [bw, -(c.back.v + 0.15), b.top.v] });
  }

  const sh = opt.eyeShift ?? [0, 0, 0];
  const eyeCenter: V3 = add([spec.eye.center[0].v, spec.eye.center[1].v, spec.eye.center[2].v], sh);
  const r = spec.eye.radius;
  const eyes: V3[] = opt.eyeCenterOnly
    ? [eyeCenter]
    : [
        eyeCenter,
        add(eyeCenter, [r.lateral.v, 0, 0]),
        add(eyeCenter, [-r.lateral.v, 0, 0]),
        add(eyeCenter, [0, r.foreAft.v, 0]),
        add(eyeCenter, [0, -r.foreAft.v, 0]),
        add(eyeCenter, [0, 0, r.vertical.v]),
        add(eyeCenter, [0, 0, -r.vertical.v]),
      ];

  const mirrors: ResolvedMirror[] = spec.mirrors.map((m) => resolveMirror(m, eyeCenter, m.aim, opt.mirrorYawDeg ?? 0));

  const cam = spec.camera;
  const camera: ResolvedCamera = {
    pos: [cam.pos[0].v, cam.pos[1].v, cam.pos[2].v],
    dir: norm(cam.dir),
    hFov: (cam.hFovDeg.v * Math.PI) / 180,
    vFov: (cam.vFovDeg.v * Math.PI) / 180,
  };

  return {
    spec,
    cab,
    windows,
    occluders,
    eyes,
    eyeCenter,
    maxYaw: ((spec.eye.headYawMaxDeg.v + spec.eye.fieldHalfDeg.v) * Math.PI) / 180,
    mirrors,
    camera,
    footprint: { uMin: -spec.dims.width.v / 2, uMax: spec.dims.width.v / 2, vMin: -L, vMax: 0 },
  };
}

/** Điểm p trên mặt gương ứng với toạ độ (s, t) ∈ [−1, 1]² và pháp tuyến tại đó. */
export function mirrorPoint(m: ResolvedMirror, s: number, t: number): { p: V3; n: V3 } {
  const q = add(m.center, add(mul(m.t1, s * m.half[0]), mul(m.t2, t * m.half[1])));
  if (!m.sphere) return { p: q, n: m.normal };
  // gương cầu lồi: chiếu điểm trên mặt phẳng tiếp xúc lên mặt cầu, pháp tuyến hướng ra ngoài (về phía tài xế)
  const n = norm(sub(q, m.sphere.c));
  return { p: add(m.sphere.c, mul(n, m.sphere.r)), n };
}

/** Tia từ mắt (trong cabin) ra ngoài theo hướng d có đi qua ô kính không; trả t ra khỏi cabin (null = bị che). */
export function exitsThroughGlass(sc: Scene, eye: V3, d: V3): number | null {
  const hit = rayBox(eye, d, sc.cab);
  if (!hit) return null;
  const t = hit[1];
  if (t <= 0) return null;
  const p = add(eye, mul(d, t));
  const eps = 1e-6;
  for (const w of sc.windows) {
    if (Math.abs(p[w.axis] - w.at) > eps) continue;
    const a = w.axis === 0 ? p[1] : p[0];
    if (a >= w.a[0] && a <= w.a[1] && p[2] >= w.z[0] && p[2] <= w.z[1]) return t;
  }
  return null;
}

/** Đoạn từ o theo d (tới t = tMax) có bị vật che nào chắn không (bỏ qua vật trong danh sách skip). */
export function blocked(sc: Scene, o: V3, d: V3, tMin: number, tMax: number, skipCab = false): boolean {
  for (const b of sc.occluders) {
    if (skipCab && b === sc.cab) continue;
    const h = rayBox(o, d, b);
    if (h && h[1] > tMin && h[0] < tMax) return true;
  }
  return false;
}

/** Đặt góc gập rơ moóc so với đầu kéo (rad; dương = quay ngược chiều kim đồng hồ quanh chốt kéo → đuôi rơ moóc văng sang PHẢI). Xe thân liền: không tác dụng. */
export function setTrailerYaw(sc: Scene, yaw: number) {
  for (const b of sc.occluders) if (b.name === "ro-mooc") b.yaw = yaw;
}

/** Các nhóm gương / camera được dùng trong một cấu hình. */
export function setupChannels(setup: MirrorSetup) {
  return MIRROR_SETUPS[setup];
}
