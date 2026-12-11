// Tư thế người ngồi trên xe hai bánh – TS thuần (không React/three), dùng chung cho hình vẽ (components/RiderModel.tsx) và
// điểm mẫu tầm nhìn (drive/rider.ts): vẽ thế nào thì tính thế ấy.
// Toạ độ theo khung của các mô hình xe chi tiết ở vehicles3d/: X về phía trước, Y lên trên, Z sang ngang, gốc giữa hai bánh
// trên mặt đất. Bàn tay đặt đúng tay nắm, mông đặt trên yên, bàn chân trên sàn để chân / bàn đạp / gác chân – các khớp
// khuỷu tay, đầu gối tính ngược (IK hai đoạn) nên tay chân luôn chạm xe dù xe khác cỡ.

import { PERSONS } from "../vision/specs";

export type Ride = "xe-dap-dien" | "xe-dap" | "xe-may";
export type Vec3 = [number, number, number];

/** Điểm tựa trên từng mô hình xe (đo từ vehicles3d/ebikeScooter.tsx, bicycles.tsx – CityBike, moped.tsx). */
export const RIDE_FIT: Record<Ride, { grip: Vec3; seat: [number, number]; footL: Vec3; footR: Vec3 }> = {
  // tay nắm cao su [0,213; 1,005; ±0,30], yên cao 0,75 m, sàn để chân phẳng cao 0,36 m
  "xe-dap-dien": { grip: [0.213, 1.005, 0.3], seat: [-0.25, 0.75], footL: [0.14, 0.36, 0.13], footR: [0.14, 0.36, -0.13] },
  // ghi đông cong vểnh về người lái, yên lò xo cao 0,99 m, hai bàn đạp lệch nhau (đùi quay -0,35 rad)
  "xe-dap": { grip: [0.14, 1.037, 0.265], seat: [-0.29, 0.99], footL: [-0.225, 0.327, 0.12], footR: [0.085, 0.213, -0.12] },
  // tay nắm [0,203; 0,985; ±0,26], yên 0,73 m, gác chân trước [−0,07; 0,215; ±0,18]
  "xe-may": { grip: [0.203, 0.985, 0.26], seat: [-0.25, 0.73], footL: [-0.07, 0.215, 0.18], footR: [-0.07, 0.215, -0.18] },
};

/** Kích thước chính của xe đạp điện chi tiết – khớp EB ở vehicles3d/ebikeScooter.tsx (sửa cả hai). */
export const EBIKE_GEOM = { r: 0.205, front: 0.61, rear: -0.61, length: 1.72 } as const;

/** Vóc người (m) – học sinh THCS/THPT. */
export const BODY_DIM = {
  hipUp: 0.09, // khớp hông cao hơn mặt yên
  hipHalf: 0.09,
  shoulderHalf: 0.17,
  upperArm: 0.27,
  forearm: 0.26,
  thigh: 0.43,
  shin: 0.44,
  ankle: 0.06, // cổ chân cao hơn mặt đặt bàn chân
  neckHead: 0.2, // giữa hai vai → tâm đầu
  headR: 0.1,
  helmetTop: 0.125, // tâm đầu → đỉnh mũ bảo hiểm
  helmetScale: 0.125, // mô hình mũ (helmet/HelmetScene, nửa bề rộng 1) thu về nửa bề rộng 12,5 cm
} as const;

/** Đỉnh mũ của học sinh ngồi trên xe đạp điện (m) – bảng thông số vùng mù (vision/specs.ts). */
export const EBIKE_HELMET_TOP = PERSONS["xe-dap"].points.find((p) => p.id === "head")!.z.v;

const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
const norm = (a: Vec3): Vec3 => mul(a, 1 / (len(a) || 1));

/** IK hai đoạn: khớp giữa (khuỷu / gối) nối a → c, chĩa về phía `pole`. Xa quá tầm thì duỗi thẳng về phía c. */
export function twoBone(a: Vec3, c: Vec3, l1: number, l2: number, pole: Vec3): { mid: Vec3; end: Vec3 } {
  const v = sub(c, a);
  const dir = norm(v);
  const d = Math.min(len(v), l1 + l2 - 1e-4);
  const end = add(a, mul(dir, d));
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = sub(pole, mul(dir, dot(pole, dir)));
  return { mid: add(add(a, mul(dir, x)), mul(norm(p), h)), end };
}

export interface Side {
  shoulder: Vec3;
  elbow: Vec3;
  hand: Vec3;
  hip: Vec3;
  knee: Vec3;
  ankle: Vec3;
  /** Chỗ đặt bàn chân (đế giày). */
  foot: Vec3;
}

export interface RiderPose {
  ride: Ride;
  /** Góc ngả người về trước (rad, 0 = ngồi thẳng). */
  lean: number;
  hipC: Vec3;
  shoulderC: Vec3;
  head: Vec3;
  /** Đỉnh mũ bảo hiểm (m). */
  top: number;
  sides: [Side, Side];
}

const cache = new Map<Ride, RiderPose>();

/**
 * Tư thế ngồi trên xe: ngả người vừa đủ để tay với tới tay nắm. Thân người của xe đạp điện co giãn sao cho đỉnh mũ đúng
 * chiều cao trong bảng thông số vùng mù; các xe khác dùng cùng thân người đó.
 */
export function riderPose(ride: Ride): RiderPose {
  const hit = cache.get(ride);
  if (hit) return hit;
  const torso = torsoLen();
  // xe đạp: cùng chiều cao đỉnh mũ với xe đạp điện (bảng thông số chung "Học sinh đi xe đạp / xe đạp điện")
  const p = poseWith(ride, torso, ride === "xe-may" ? undefined : EBIKE_HELMET_TOP);
  cache.set(ride, p);
  return p;
}

let torsoCache = 0;
function torsoLen(): number {
  if (torsoCache) return torsoCache;
  // lặp vài lần: chiều dài thân quyết định góc ngả, góc ngả quyết định đỉnh mũ
  let t = 0.55;
  for (let i = 0; i < 8; i++) {
    const p = poseWith("xe-dap-dien", t);
    t += (EBIKE_HELMET_TOP - p.top) / Math.cos(p.lean);
  }
  torsoCache = t;
  return t;
}

function poseWith(ride: Ride, torso0: number, maxTop?: number): RiderPose {
  const D = BODY_DIM;
  const f = RIDE_FIT[ride];
  const hipC: Vec3 = [f.seat[0], f.seat[1] + D.hipUp, 0];
  const reach = 0.93 * (D.upperArm + D.forearm);
  let torso = torso0;
  let lean = 0;
  for (let deg = 4; deg <= 50; deg += 1) {
    lean = (deg * Math.PI) / 180;
    const sh: Vec3 = [hipC[0] + torso * Math.sin(lean), hipC[1] + torso * Math.cos(lean), D.shoulderHalf];
    if (len(sub([f.grip[0], f.grip[1], f.grip[2]], sh)) <= reach) break;
  }
  // yên cao (xe đạp): ngả thêm, rồi thu ngắn thân cho đỉnh mũ không vượt chiều cao trong bảng thông số
  const topOf = (t: number, l: number) => hipC[1] + t * Math.cos(l) + D.neckHead * Math.cos(l * 0.35) + D.helmetTop;
  if (maxTop !== undefined) {
    while (topOf(torso, lean) > maxTop && lean < (40 * Math.PI) / 180) lean += Math.PI / 180;
    if (topOf(torso, lean) > maxTop) torso -= (topOf(torso, lean) - maxTop) / Math.cos(lean);
  }
  const shoulderC: Vec3 = [hipC[0] + torso * Math.sin(lean), hipC[1] + torso * Math.cos(lean), 0];
  // cổ hơi ngẩng lên nhìn đường: đầu đặt gần như thẳng đứng trên vai, nhích về trước theo góc ngả
  const head: Vec3 = [shoulderC[0] + D.neckHead * Math.sin(lean * 0.35), shoulderC[1] + D.neckHead * Math.cos(lean * 0.35), 0];
  const side = (s: 1 | -1): Side => {
    const shoulder: Vec3 = [shoulderC[0], shoulderC[1], s * D.shoulderHalf];
    const grip: Vec3 = [f.grip[0], f.grip[1], s * f.grip[2]];
    // khuỷu tay chĩa ra ngoài, xuống dưới, hơi về sau
    const arm = twoBone(shoulder, grip, D.upperArm, D.forearm, [-0.3, -0.6, s * 0.75]);
    const hip: Vec3 = [hipC[0], hipC[1], s * D.hipHalf];
    const fp = s > 0 ? f.footL : f.footR;
    const ankleT: Vec3 = [fp[0] - 0.03, fp[1] + D.ankle, fp[2]];
    // đầu gối chĩa về trước, lên trên, hơi ra ngoài
    const leg = twoBone(hip, ankleT, D.thigh, D.shin, [0.8, 0.5, s * 0.25]);
    return {
      shoulder,
      elbow: arm.mid,
      hand: arm.end,
      hip,
      knee: leg.mid,
      ankle: leg.end,
      foot: [leg.end[0] + 0.03, leg.end[1] - D.ankle, leg.end[2]],
    };
  };
  return { ride, lean, hipC, shoulderC, head, top: head[1] + D.helmetTop, sides: [side(1), side(-1)] };
}
