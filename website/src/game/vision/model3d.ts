// MÔ HÌNH 3D 6 XE SINH TỪ CẢNH HÌNH HỌC (GĐ4 – đặc tả Doc/promptvungmumoi.md): cabin, ô kính, cột A, táp-lô, thân sau /
// rơ moóc, bánh xe, MỌI gương (mặt gương lấy đúng mirrorPoint của phép dò tia) và camera – cùng một nguồn số với trace.ts /
// query.ts. TypeScript thuần (không phụ thuộc three) để test được; VisionVehicle3D.tsx chỉ vẽ lại danh sách này.
// Hệ toạ độ đầu ra = khung xe 3D [x phải, y lên, z ra SAU]: x = u, y = z, z = −v (như cabin.ts).
//
// Những phần CHỈ ĐỂ NHÌN (không tham gia phép tính tầm nhìn) đều ghi GIẢ ĐỊNH ở hằng số bên dưới.

import { mirrorPoint, type Box, type ResolvedMirror, type Scene, type V3 } from "./scene";

/** Đổi [u, v, z] → [x, y, z] của three. */
export const toThree = (p: V3): V3 => [p[0], p[2], -p[1]];

export type PartRole = "cabin" | "kinh" | "cot-a" | "tap-lo" | "than-xe" | "ro-mooc" | "khung-gam" | "banh-xe" | "can" | "tay-guong" | "camera";

/** Hộp trong khung three (tâm + kích thước), có thể xoay quanh trục đứng qua `pivot` (rơ moóc gập). */
export interface BoxPart {
  kind: "box";
  role: PartRole;
  name: string;
  center: V3;
  size: V3;
  /** góc xoay quanh trục y của three (rad) + tâm xoay [x, z] */
  yaw?: number;
  pivot?: [number, number];
  /** CHỈ ĐỂ NHÌN – không nằm trong tập vật che của phép dò tia (ví dụ gầm cabin dưới sàn: tia nhìn không đi qua) */
  visualOnly?: boolean;
}

export interface WheelPart {
  kind: "wheel";
  role: "banh-xe";
  name: string;
  center: V3;
  radius: number;
  width: number;
  yaw?: number;
  pivot?: [number, number];
}

/** Mặt gương dạng lưới (n+1)² đỉnh, theo hàng t rồi cột s; pháp tuyến từng đỉnh (khung three). */
export interface MirrorPart {
  kind: "mirror";
  id: string;
  cls: ResolvedMirror["cls"];
  convex: boolean;
  n: number;
  positions: V3[];
  normals: V3[];
  /** tâm gương + pháp tuyến tâm (khung three) – để vẽ vỏ gương, tay đỡ */
  center: V3;
  normal: V3;
}

export type ModelPart = BoxPart | WheelPart | MirrorPart;

// ---- chỉ để nhìn (GIẢ ĐỊNH – không có nguồn catalogue; không ảnh hưởng vùng mù) ----
/** bán kính bánh xe (lốp 11R22.5 ≈ 1,05 m đường kính – GIẢ ĐỊNH, chờ catalogue) */
export const WHEEL_RADIUS = 0.52;
export const WHEEL_WIDTH = 0.3;
/** độ dày vỏ cabin / tấm kính khi vẽ */
const WALL = 0.05;
/** bề rộng ngang tay đỡ gương */
const ARM = 0.04;

function boxPart(role: PartRole, name: string, min: V3, max: V3, yaw?: number, pivot?: [number, number]): BoxPart {
  // [u, v, z] min/max → three: x = u, y = z, z = −v (đảo min/max theo trục z)
  const a = toThree(min);
  const b = toThree(max);
  const lo: V3 = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])];
  const hi: V3 = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
  const p: BoxPart = {
    kind: "box",
    role,
    name,
    center: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2],
    size: [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]],
  };
  if (yaw !== undefined && pivot) {
    // yaw quanh trục z (lên) của khung [u, v, z] ngược chiều kim đồng hồ nhìn từ trên = quay quanh trục y của three cùng góc
    // (x = u, z = −v: phép quay (u, v) góc θ ↔ (x, z) góc θ quanh y)
    p.yaw = yaw;
    p.pivot = [pivot[0], -pivot[1]];
  }
  return p;
}

/** Tấm phẳng (vỏ cabin / kính) trên mặt u = at hoặc v = at, phủ khoảng a (trục còn lại trên mặt bằng) × z. */
function panel(role: PartRole, name: string, axis: 0 | 1, at: number, a: [number, number], z: [number, number]): BoxPart | null {
  if (a[1] - a[0] < 1e-6 || z[1] - z[0] < 1e-6) return null;
  const w = WALL / 2;
  return axis === 0 ? boxPart(role, name, [at - w, a[0], z[0]], [at + w, a[1], z[1]]) : boxPart(role, name, [a[0], at - w, z[0]], [a[1], at + w, z[1]]);
}

/** Vỏ cabin có khoét ô kính đúng như cảnh dò tia (sc.windows), kính đặt vào ô khoét, cột A ở hai góc trước. */
function cabinParts(sc: Scene): BoxPart[] {
  const c = sc.cab;
  const [uMin, vMin, zMin] = c.min;
  const [uMax, vMax, zMax] = c.max;
  const out: (BoxPart | null)[] = [];
  out.push(boxPart("cabin", "noc", [uMin, vMin, zMax - WALL], [uMax, vMax, zMax]));
  out.push(boxPart("cabin", "san", [uMin, vMin, zMin], [uMax, vMax, zMin + WALL]));
  out.push(panel("cabin", "vach-sau", 1, vMin, [uMin, uMax], [zMin, zMax]));
  for (const w of sc.windows) {
    if (w.axis === 1) {
      // mặt trước: dưới táp-lô, trên kính, hai cột A
      out.push(panel("cabin", "mat-truoc-duoi", 1, w.at, [uMin, uMax], [zMin, w.z[0]]));
      out.push(panel("cabin", "mat-truoc-tren", 1, w.at, [uMin, uMax], [w.z[1], zMax]));
      out.push(panel("cot-a", "cot-a-trai", 1, w.at, [uMin, w.a[0]], w.z));
      out.push(panel("cot-a", "cot-a-phai", 1, w.at, [w.a[1], uMax], w.z));
      out.push(panel("kinh", w.name, 1, w.at, w.a, w.z));
      // táp-lô: mép trên ở dash.z, lùi vào tới dash.back (như cảnh dò tia – mép che tầm nhìn trước)
      const db = sc.spec.cab.dash.back.v;
      out.push(boxPart("tap-lo", "tap-lo", [uMin + WALL, -db, zMin + WALL], [uMax - WALL, w.at, w.z[0]]));
    } else {
      // mặt bên: dưới bệ cửa, trên mép kính, sau mép sau kính, trước kính (cột A theo chiều sâu)
      out.push(panel("cabin", `${w.name}-duoi`, 0, w.at, [vMin, vMax], [zMin, w.z[0]]));
      out.push(panel("cabin", `${w.name}-tren`, 0, w.at, [vMin, vMax], [w.z[1], zMax]));
      out.push(panel("cabin", `${w.name}-sau`, 0, w.at, [vMin, w.a[0]], w.z));
      out.push(panel("cot-a", `${w.name}-cot-a`, 0, w.at, [w.a[1], vMax], w.z));
      out.push(panel("kinh", w.name, 0, w.at, w.a, w.z));
    }
  }
  return out.filter((p): p is BoxPart => !!p);
}

function occluderPart(b: Box): BoxPart {
  const role: PartRole = b.name === "ro-mooc" ? "ro-mooc" : b.name === "khung-dau-keo" ? "khung-gam" : "than-xe";
  return boxPart(role, b.name, b.min, b.max, b.yaw, b.pivot);
}

/** Bánh xe ở các trục theo động học (trục trước, trục sau, trục rơ moóc) – đặt sát mép thân, hai bên. */
function wheelParts(sc: Scene): WheelPart[] {
  const k = sc.spec.kinematics;
  // mặt ngoài lốp lồi 3 cm khỏi mép thân để thấy được khi nhìn ngang (chỉ để nhìn)
  const halfTrack = Math.max(sc.spec.body.width.v, 2 * sc.spec.cab.halfWidth.v) / 2 - WHEEL_WIDTH / 2 + 0.03;
  const axles: { v: number; name: string; trailer?: boolean }[] = [
    { v: -k.frontOverhang.v, name: "truc-truoc" },
    { v: -(k.frontOverhang.v + k.wheelbase.v), name: "truc-sau" },
  ];
  if (sc.spec.articulated && k.kingpinBack && k.kingpinToTrailerAxle)
    axles.push({ v: -(k.kingpinBack.v + k.kingpinToTrailerAxle.v), name: "truc-ro-mooc", trailer: true });
  const trailer = sc.occluders.find((b) => b.name === "ro-mooc");
  const out: WheelPart[] = [];
  for (const a of axles)
    for (const side of [-1, 1]) {
      const w: WheelPart = {
        kind: "wheel",
        role: "banh-xe",
        name: `${a.name}-${side < 0 ? "trai" : "phai"}`,
        center: toThree([side * halfTrack, a.v, WHEEL_RADIUS]),
        radius: WHEEL_RADIUS,
        width: WHEEL_WIDTH,
      };
      if (a.trailer && trailer?.pivot) {
        w.yaw = trailer.yaw ?? 0;
        w.pivot = [trailer.pivot[0], -trailer.pivot[1]];
      }
      out.push(w);
    }
  return out;
}

/** Lưới mặt gương: ĐÚNG mirrorPoint (cùng hàm phép dò tia dùng để lấy mẫu mặt gương). */
export function mirrorMesh(m: ResolvedMirror, n = 8): MirrorPart {
  const positions: V3[] = [];
  const normals: V3[] = [];
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const q = mirrorPoint(m, -1 + (2 * i) / n, -1 + (2 * j) / n);
      positions.push(toThree(q.p));
      normals.push(toThree(q.n));
    }
  return { kind: "mirror", id: m.id, cls: m.cls, convex: !!m.sphere, n, positions, normals, center: toThree(m.center), normal: toThree(m.normal) };
}

/** Tay đỡ gương: thanh nối điểm gần nhất trên vỏ cabin tới MẶT SAU gương (lùi 3 cm sau tâm theo pháp tuyến) – chỉ để nhìn. */
function armPart(sc: Scene, m: ResolvedMirror): BoxPart {
  const c = sc.cab;
  const back: V3 = [m.center[0] - m.normal[0] * 0.03, m.center[1] - m.normal[1] * 0.03, m.center[2] - m.normal[2] * 0.03];
  const q: V3 = [
    Math.max(c.min[0], Math.min(c.max[0], back[0])),
    Math.max(c.min[1], Math.min(c.max[1], back[1])),
    Math.max(c.min[2], Math.min(c.max[2], back[2])),
  ];
  const lo: V3 = [Math.min(q[0], back[0]) - ARM / 2, Math.min(q[1], back[1]) - ARM / 2, Math.min(q[2], back[2]) - ARM / 2];
  const hi: V3 = [Math.max(q[0], back[0]) + ARM / 2, Math.max(q[1], back[1]) + ARM / 2, Math.max(q[2], back[2]) + ARM / 2];
  return { ...boxPart("tay-guong", `tay-${m.id}`, lo, hi), visualOnly: true };
}

export interface VisionModel {
  id: string;
  parts: ModelPart[];
  /** tâm vùng mắt (khung three) – đặt camera góc nhìn tài xế / vẽ chấm mắt */
  eye: V3;
  /** bao ngoài (khung three) để đặt camera xem */
  bounds: { min: V3; max: V3 };
}

/** Sinh toàn bộ mô hình 3D của một xe từ cảnh hình học (đã có góc gập rơ moóc nếu setTrailerYaw). */
export function visionModel(sc: Scene, opt: { mirrorSegments?: number } = {}): VisionModel {
  const parts: ModelPart[] = [...cabinParts(sc)];
  for (const b of sc.occluders) if (b !== sc.cab) parts.push(occluderPart(b));
  // cản trước (z 0,35–0,75) + gầm cabin (từ mặt cản tới sàn cabin): GIẢ ĐỊNH, CHỈ ĐỂ NHÌN – nằm dưới sàn cabin nên tia
  // nhìn trực tiếp (ra qua ô kính, cao hơn bệ cửa) không bao giờ đi qua; không thêm vào vật che để giữ nguyên kết quả GĐ2–3.
  const sp = sc.spec.cab;
  const hw = sp.halfWidth.v;
  parts.push({ ...boxPart("can", "can-truoc", [-hw, -sp.front.v - 0.02, 0.35], [hw, 0, 0.75]), visualOnly: true });
  parts.push({ ...boxPart("khung-gam", "gam-cabin", [-hw + 0.05, -sp.back.v, 0.75], [hw - 0.05, -sp.front.v, sp.floor.v]), visualOnly: true });
  parts.push(...wheelParts(sc));
  for (const m of sc.mirrors) {
    parts.push(mirrorMesh(m, opt.mirrorSegments ?? 8));
    parts.push(armPart(sc, m));
  }
  // camera điểm mù: khối nhỏ ở vị trí lắp
  const cp = sc.camera.pos;
  parts.push({ ...boxPart("camera", "camera", [cp[0] - 0.06, cp[1] - 0.06, cp[2] - 0.05], [cp[0] + 0.06, cp[1] + 0.06, cp[2] + 0.05]), visualOnly: true });

  const L = sc.spec.dims.length.v;
  const W = sc.spec.dims.width.v / 2;
  return { id: sc.spec.id, parts, eye: toThree(sc.eyeCenter), bounds: { min: [-W - 0.6, 0, 0], max: [W + 0.6, sc.spec.dims.height.v, L] } };
}
