// Trạng thái một xe trong mô phỏng + hình học thân xe (tư thế, OBB). Thuần TypeScript.
//
// Trạng thái theo đặc tả: { id, type, laneId, s, v, a, length, width, intent, signal, state }.
//  - s: vị trí CẢN TRƯỚC dọc theo làn (m);
//  - u: độ lệch ngang của TÂM thân xe so với tim làn (m, dương = bên phải);
//  - vị trí/hướng 3D suy ra từ (làn, s) + u (khi đang chuyển làn).
// Container: đầu kéo bám làn; rơ-moóc theo động học khớp nối dθt/ds = sin(θc − θt) / L2
// (cùng mô hình với src/game/logic/truck.ts) → khi rẽ, đuôi rơ-moóc cắt vào phía trong cua.

import { angleDiff } from "../logic/geometry";
// loại "container" = xe lớn đang chọn (heavy.ts): kích thước đọc mỗi lần tính (đổi được xe)
import { ACTIVE, ACTIVE_TRACTOR_RECT as TRACTOR_RECT, ACTIVE_TRAILER_RECT as TRAILER_RECT } from "../logic/heavy";
import type { Reservation } from "./junction";
import { lanePoint, type Lane, type LanePoint } from "./network";
import { makeObb, obbCorners, setObb, type Obb } from "./obb";
import type { OccEntry } from "./occupancy";
import { trailerWheelbase, VEHICLE_SPECS, type VehicleSpec } from "./specs";
import type { Controller, DriveState, Intent, Signal, VehicleType } from "./types";

/** Đích của một lần chuyển làn / làn con. */
export interface LaneTarget {
  lane: Lane;
  /** Độ lệch ngang đích trong khung của làn đích. */
  u: number;
  dir: "left" | "right";
  /** u(khung làn hiện tại) − u(khung làn đích) của cùng một điểm. 0 nếu chỉ đổi làn con. */
  shift: number;
}

/** Đang lượn ngang. */
export interface Maneuver {
  /** Làn xuất phát (để biết xe vẫn còn chiếm một phần làn cũ). */
  from: Lane;
  u0: number;
  u1: number;
  /** Tiến độ 0 → 1. */
  p: number;
  duration: number;
  dir: "left" | "right";
}

export interface VehiclePose {
  /** Tâm cản trước (m). */
  x: number;
  y: number;
  /** Hướng thân (đầu kéo), rad, đo ngược chiều kim đồng hồ từ hướng Đông. */
  h: number;
  /** Chốt kéo (container) – các loại khác: trùng cản trước. */
  kx: number;
  ky: number;
  /** Hướng rơ-moóc (container) – các loại khác: bằng h. */
  th: number;
}

function makePose(): VehiclePose {
  return { x: 0, y: 0, h: 0, kx: 0, ky: 0, th: 0 };
}

export function copyPose(dst: VehiclePose, src: VehiclePose): void {
  dst.x = src.x;
  dst.y = src.y;
  dst.h = src.h;
  dst.kx = src.kx;
  dst.ky = src.ky;
  dst.th = src.th;
}

export class Vehicle {
  id = 0;
  type: VehicleType = "car";
  spec: VehicleSpec = VEHICLE_SPECS.car;
  controller: Controller = "ai";
  lane!: Lane;
  /**
   * Các làn vừa đi qua mà thân xe còn nằm một phần ở đó, gần nhất trước (vd. container đã vào làn ra
   * của nút giao nhưng rơ-moóc còn vắt qua làn nối và làn đi vào).
   */
  readonly trail: Lane[] = [];
  /** Làn sẽ đi tiếp khi hết làn hiện tại. */
  nextLane: Lane | null = null;
  s = 0;
  u = 0;
  /** Tốc độ ngang du/dt (m/s). */
  uRate = 0;
  v = 0;
  a = 0;
  /** Tốc độ mong muốn riêng của xe (m/s). */
  v0 = 10;
  politeness = 0.3;
  /** Biến thể màu sắc khi vẽ (không ảnh hưởng mô phỏng). */
  variant = 0;
  intent: Intent = "straight";
  signal: Signal = "none";
  state: DriveState = "drive";
  /** Đích chuyển làn đang chờ (khi state = "signal"). */
  target: LaneTarget | null = null;
  lc: Maneuver | null = null;
  /** Đã bật xi nhan bao lâu (s) / cần bật ít nhất bao lâu trước khi lượn. */
  signalT = 0;
  signalLead = 1.2;
  cooldown = 0;
  nextDecision = 0;
  /** Thời gian đứng yên liên tục (s). */
  stopped = 0;
  /** Thời gian đứng yên liên tục, chỉ tính lúc đèn của làn đang xanh hoặc không có đèn (s). */
  stoppedGreen = 0;
  /** Ô giữ chỗ đang giữ ở nút giao phía trước / đang đi qua (null nếu không có). */
  res: Reservation | null = null;
  /** Đã chờ ở vạch dừng bao lâu khi đèn xanh mà chưa được cấp ô (s) – quá hạn thì được ưu tiên. */
  waitT = 0;
  /** Bị từ chối cấp ô thì chưa xin lại trước thời điểm này (s). */
  resRetry = 0;
  /**
   * Cách đầu xe bám đường: "lane" – bám đúng tim làn (xe máy tính, xe máy người chơi); "pursuit" – lái bằng
   * pure pursuit theo động học xe đầu kéo (container người chơi). Ô giữ chỗ ở nút giao tính theo đúng cách này.
   */
  follower: "lane" | "pursuit" = "lane";
  /**
   * Xe kịch bản (GĐ5): không tự đổi làn; lớp kịch bản chỉnh tốc độ mong muốn v0 để giữ vị trí so với người
   * chơi. Vẫn bám xe trước (IDM), dừng đèn đỏ và xin ô ở nút giao như mọi xe máy tính.
   */
  scripted = false;
  /** Hướng muốn đi ở nút giao (xe kịch bản) – null: chọn ngẫu nhiên theo trọng số của làn. */
  wantTurn: Intent | null = null;
  /** Bật xi nhan rẽ khi còn cách vạch dừng chừng này (m). */
  signalDist = 50;
  /** Khoảng cách tới xe phía trước gần nhất (m) – giới hạn an toàn khi tích phân. */
  gapLimit = Infinity;
  leaderV = 0;

  readonly pose: VehiclePose = makePose();
  /** Tư thế ở bước trước – để nội suy khi vẽ (khung hình không trùng bước mô phỏng). */
  readonly prev: VehiclePose = makePose();
  readonly obbs: [Obb, Obb] = [makeObb(), makeObb()];
  obbCount = 1;
  /** Các góc thân xe (x0, y0, …), 4 góc cho mỗi OBB. */
  readonly corners: number[] = new Array(16).fill(0);
  /** Các mục chiếm chỗ của xe trong bước hiện tại (mục đầu = làn hiện tại). */
  readonly entries: OccEntry[] = [];

  get laneId(): string {
    return this.lane.id;
  }
  /** Làn vừa rời (thân xe có thể còn nằm một phần ở đó). */
  get prevLane(): Lane | null {
    return this.trail.length > 0 ? this.trail[0] : null;
  }
  get length(): number {
    return this.spec.length;
  }
  get width(): number {
    return this.spec.width;
  }
  get cornerCount(): number {
    return this.obbCount * 4;
  }
}

const MAX_TILT = 0.3;
/** Giữ làn cũ trong trail thêm chừng này (m) sau khi đuôi xe (theo chiều dài) đã qua – rơ-moóc cắt cua lệch chút ít. */
const TRAIL_MARGIN = 1;

/**
 * Điểm trên tim đường đi của xe tại quãng s (khung làn hiện tại): s < 0 → lùi vào các làn đã đi qua,
 * s > độ dài làn → làn sẽ đi tiếp. Nhờ vậy hướng thân xe liên tục khi đi từ làn thẳng sang làn rẽ cong.
 */
export function pathPoint(v: Vehicle, s: number, out: LanePoint): LanePoint {
  let lane = v.lane;
  if (s < 0) {
    for (const prev of v.trail) {
      s += prev.length;
      lane = prev;
      if (s >= 0) break;
    }
  } else if (s > lane.length && v.nextLane) {
    s -= lane.length;
    lane = v.nextLane;
  }
  return lanePoint(lane, s, out);
}

/** Bỏ khỏi trail các làn mà thân xe đã rời hẳn. */
export function pruneTrail(v: Vehicle): void {
  const rear = v.s - v.length - TRAIL_MARGIN;
  let end = 0; // cuối làn trail[k] trong khung làn hiện tại
  for (let k = 0; k < v.trail.length; k++) {
    if (rear >= end) {
      v.trail.length = k;
      return;
    }
    end -= v.trail[k].length;
  }
}
const pa: LanePoint = { x: 0, y: 0, tx: 1, ty: 0 };
const pb: LanePoint = { x: 0, y: 0, tx: 1, ty: 0 };
const pc: LanePoint = { x: 0, y: 0, tx: 1, ty: 0 };


/**
 * Tính tư thế + OBB từ (làn, s, u). ds: quãng đường vừa đi (để tích phân góc rơ-moóc);
 * resetTrailer = true khi mới sinh xe (rơ-moóc thẳng hàng với đầu kéo).
 */
export function updateGeometry(v: Vehicle, ds: number, resetTrailer = false): void {
  const spec = v.spec;
  // Hướng thân = dây cung giữa trục sau và trục trước trên tim làn (mượt trên đường cong)
  const fa = pathPoint(v, v.s - spec.frontAxle, pa);
  const ra = pathPoint(v, v.s - spec.rearAxle, pb);
  const hLane = Math.atan2(fa.y - ra.y, fa.x - ra.x);
  // Nghiêng thân theo vận tốc ngang khi đang lượn (u dương = sang phải → hướng quay theo chiều kim đồng hồ)
  const tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, -Math.atan2(v.uRate, Math.max(v.v, 3))));
  const h = hLane + tilt;
  const half = spec.bodyLength / 2;
  const c = pathPoint(v, v.s - half, pc);
  const cx = c.x + c.ty * v.u;
  const cy = c.y - c.tx * v.u;
  const fx = Math.cos(h);
  const fy = Math.sin(h);
  const pose = v.pose;
  pose.x = cx + fx * half;
  pose.y = cy + fy * half;
  pose.h = h;

  if (v.type === "container") {
    // Đầu xe: tâm cách cản trước nửa khối; thùng / rơ-moóc: tâm theo khung gắn tại chốt kéo (xe đang chọn)
    const TRACTOR_HL = (TRACTOR_RECT.vMax - TRACTOR_RECT.vMin) / 2;
    const TRAILER_HL = (TRAILER_RECT.vMax - TRAILER_RECT.vMin) / 2;
    const TRAILER_CENTER = (TRAILER_RECT.vMax + TRAILER_RECT.vMin) / 2;
    const k = spec.rearAxle; // chốt kéo (xe tải: điểm gắn thùng) trùng trục sau
    pose.kx = pose.x - fx * k;
    pose.ky = pose.y - fy * k;
    if (resetTrailer || !ACTIVE.articulated) pose.th = h; // xe tải thân liền: thùng luôn cùng hướng
    else {
      const th = pose.th + (ds / trailerWheelbase()) * Math.sin(h - pose.th);
      pose.th = h - angleDiff(h, th); // giữ |θc − θt| < π để nội suy góc không bị nhảy
    }
    setObb(v.obbs[0], pose.x - fx * TRACTOR_HL, pose.y - fy * TRACTOR_HL, h, TRACTOR_HL, spec.width / 2);
    const tfx = Math.cos(pose.th);
    const tfy = Math.sin(pose.th);
    setObb(v.obbs[1], pose.kx + tfx * TRAILER_CENTER, pose.ky + tfy * TRAILER_CENTER, pose.th, TRAILER_HL, spec.width / 2);
    v.obbCount = 2;
  } else {
    pose.kx = pose.x;
    pose.ky = pose.y;
    pose.th = h;
    setObb(v.obbs[0], cx, cy, h, half, spec.width / 2);
    v.obbCount = 1;
  }
  for (let i = 0; i < v.obbCount; i++) obbCorners(v.obbs[i], v.corners, i * 8);
}
