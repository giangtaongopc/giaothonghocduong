// Xe container của người chơi chạy trên mạng làn bằng động học thật (articulated.ts): đầu kéo lái bằng
// pure pursuit bám tim làn (giữ làn tự động), rơ-moóc theo khớp nối. Thuần TypeScript.
//
// Khác xe container máy tính (đầu kéo "bám ray" theo tim làn – vehicle.ts): ở đây hướng đầu kéo được TÍCH PHÂN
// từ góc lái δ có giới hạn và tốc độ đánh lái có giới hạn, nên vô lăng xoay đúng như xe thật và bán kính quay
// không nhỏ hơn mức xe làm được. Toạ độ làn (làn, s, u) của xe suy ra bằng cách chiếu cản trước lên làn
// – nhờ vậy bảng chiếm chỗ, IDM của xe máy tính và ô giữ chỗ ở nút giao vẫn dùng chung như mọi xe.

import { lateralProfile } from "./laneChange";
import { projectToLane, type LaneCoord, type LanePoint } from "./network";
import { obbCorners, setObb } from "./obb";
import { lookaheadFor, purePursuitSteer, stepArticulated, type ArticulatedParams, type ArticulatedState } from "./articulated";
import { ACTIVE_TRACTOR_RECT as TRACTOR_RECT, ACTIVE_TRAILER_RECT as TRAILER_RECT } from "../logic/heavy";
import { pathPoint, type Vehicle } from "./vehicle";

// Xe lớn đang chọn (heavy.ts) – đọc mỗi lần tính vì đổi được xe
const tractorHL = () => (TRACTOR_RECT.vMax - TRACTOR_RECT.vMin) / 2;

const pt: LanePoint = { x: 0, y: 0, tx: 1, ty: 0 };
const lc: LaneCoord = { s: 0, u: 0 };

/** Độ lệch ngang mục tiêu (khung làn hiện tại) tại điểm nhìn trước cách `ahead` mét – theo kế hoạch lượn. */
function targetOffset(v: Vehicle, ahead: number): number {
  const m = v.lc;
  if (!m) return 0;
  const p = Math.min(1, m.p + ahead / Math.max(v.v, 1) / m.duration);
  return m.u0 + (m.u1 - m.u0) * lateralProfile(p);
}

/**
 * Lái và tích phân một bước: đi quãng ds trong dt, đầu kéo bám tim làn (cộng độ lệch đang lượn) bằng pure
 * pursuit. Không đổi làn / toạ độ làn – gọi syncTruckLane sau đó.
 */
export function driveTruck(v: Vehicle, k: ArticulatedState, kp: ArticulatedParams, ds: number, dt: number): void {
  const ld = lookaheadFor(v.v);
  const sRear = v.s - kp.frontToRear;
  const p = pathPoint(v, sRear + ld, pt);
  const u = targetOffset(v, ld);
  const tx = p.x + p.ty * u;
  const ty = p.y - p.tx * u;
  stepArticulated(k, ds, purePursuitSteer(k, tx, ty, kp), dt, kp);
}

/** Toạ độ làn của xe từ tư thế thật: s = vị trí cản trước dọc làn hiện tại, u = độ lệch tâm đầu kéo. */
export function syncTruckLane(v: Vehicle, k: ArticulatedState, kp: ArticulatedParams): void {
  const fx = Math.cos(k.th);
  const fy = Math.sin(k.th);
  const frontX = k.x + fx * kp.frontToRear;
  const frontY = k.y + fy * kp.frontToRear;
  projectToLane(v.lane, frontX, frontY, lc, v.s - 6, v.s + 6);
  v.s = lc.s;
  projectToLane(v.lane, frontX - fx * tractorHL(), frontY - fy * tractorHL(), lc, v.s - 10, v.s + 2);
  v.u = lc.u;
  v.uRate = 0;
}

/** Đặt xe thẳng hàng trên làn: cản trước tại (v.lane, v.s), lệch ngang v.u. */
export function alignTruck(v: Vehicle, k: ArticulatedState, kp: ArticulatedParams): void {
  const r = pathPoint(v, v.s - kp.frontToRear, pt);
  k.x = r.x + r.ty * v.u;
  k.y = r.y - r.tx * v.u;
  const f = pathPoint(v, v.s, { x: 0, y: 0, tx: 1, ty: 0 });
  const h = Math.atan2(f.y - r.y, f.x - r.x);
  k.th = h;
  k.tt = h;
  k.steer = 0;
}

/** Tư thế + OBB của xe từ trạng thái động học (cùng dạng với xe container máy tính trong vehicle.ts). */
export function setTruckGeometry(v: Vehicle, k: ArticulatedState, kp: ArticulatedParams): void {
  const fx = Math.cos(k.th);
  const fy = Math.sin(k.th);
  const pose = v.pose;
  pose.x = k.x + fx * kp.frontToRear;
  pose.y = k.y + fy * kp.frontToRear;
  pose.h = k.th;
  pose.kx = k.x;
  pose.ky = k.y;
  pose.th = k.tt;
  const hw = v.spec.width / 2;
  const TRACTOR_HL = tractorHL();
  const TRAILER_HL = (TRAILER_RECT.vMax - TRAILER_RECT.vMin) / 2;
  const TRAILER_CENTER = (TRAILER_RECT.vMax + TRAILER_RECT.vMin) / 2;
  setObb(v.obbs[0], pose.x - fx * TRACTOR_HL, pose.y - fy * TRACTOR_HL, k.th, TRACTOR_HL, hw);
  const tfx = Math.cos(k.tt);
  const tfy = Math.sin(k.tt);
  setObb(v.obbs[1], k.x + tfx * TRAILER_CENTER, k.y + tfy * TRAILER_CENTER, k.tt, TRAILER_HL, hw);
  v.obbCount = 2;
  obbCorners(v.obbs[0], v.corners, 0);
  obbCorners(v.obbs[1], v.corners, 8);
}
