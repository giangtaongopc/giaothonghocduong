// Chuyển làn của xe máy tính – mô hình MOBIL (Kesting, Treiber & Helbing 2007) dùng IDM:
//  - AN TOÀN: xe phía sau ở làn đích không phải phanh gắt hơn b_safe; bản thân xe cũng vậy;
//             dải quét từ vị trí hiện tại tới vị trí đích còn khoảng trống tối thiểu trước và sau.
//  - LỢI ÍCH: (ã_mình − a_mình) + p·[(ã_sau_mới − a_sau_mới) + (ã_sau_cũ − a_sau_cũ)] > ngưỡng (± ưu tiên đi bên phải);
//             số hạng xe sau cũ chỉ tính khi sang phải / đổi làn con (dạng MOBIL bất đối xứng cho luật đi bên phải).
// Xe máy có thêm lựa chọn đổi "làn con" ngay trong làn xe máy.

import { idmAccel } from "./idm";
import type { Lane } from "./network";
import { emptyScan, projectBody, type Band, type Occupancy } from "./occupancy";
import type { LaneTarget, Vehicle } from "./vehicle";

/** Khoảng trống tối thiểu (m) phía trước / phía sau ở làn đích, ngoài điều kiện IDM. */
export const MIN_GAP_FRONT = 1.0;
export const MIN_GAP_BACK = 1.0;
/** Phải còn đủ đường để lượn xong trước khi hết làn có làn nối tiếp (m, cộng thêm quãng lượn). */
export const LANE_END_MARGIN = 10;
const LOOKAHEAD = 150;
const LOOKBACK = 80;

export function effectiveV0(v: Vehicle, lane: Lane): number {
  return Math.min(v.v0, lane.speedLimit);
}

/** Độ lệch ngang hiển thị khi xe vào một làn: xe máy đi theo làn con gần nhất, xe khác đi giữa làn. */
export function laneSlot(v: Vehicle, lane: Lane, uNear: number): number {
  if (v.type !== "motorbike" || lane.subLanes.length === 0) return 0;
  let best = lane.subLanes[0];
  for (const off of lane.subLanes) if (Math.abs(off - uNear) < Math.abs(best - uNear)) best = off;
  return best;
}

/** Các lựa chọn chuyển làn hợp lệ về luật làn (vạch đứt, loại xe được phép). */
export function laneTargets(v: Vehicle): LaneTarget[] {
  const out: LaneTarget[] = [];
  const lane = v.lane;
  // Đoạn đầu đường kẻ vạch liền (vừa ra khỏi nút giao): chỉ được đổi làn con, không sang làn khác
  const solid = v.s < lane.solidStart;
  if (v.type === "motorbike" && lane.subLanes.length > 1) {
    let k = 0;
    for (let i = 1; i < lane.subLanes.length; i++) if (Math.abs(lane.subLanes[i] - v.u) < Math.abs(lane.subLanes[k] - v.u)) k = i;
    if (k > 0) out.push({ lane, u: lane.subLanes[k - 1], dir: "left", shift: 0 });
    if (k < lane.subLanes.length - 1) out.push({ lane, u: lane.subLanes[k + 1], dir: "right", shift: 0 });
  }
  for (const dir of ["left", "right"] as const) {
    const nb = lane[dir];
    if (solid || !nb || !nb.canChange || !nb.lane.allowed.has(v.type)) continue;
    const shift = dir === "left" ? -nb.dist : nb.dist;
    out.push({ lane: nb.lane, u: laneSlot(v, nb.lane, v.u - shift), dir, shift });
  }
  return out;
}

export interface LaneChangeEval {
  safe: boolean;
  gain: number;
  /** Lý do không an toàn (để gỡ lỗi / hiển thị). */
  reason: "" | "lane_end" | "gap_front" | "gap_back" | "brake_self" | "brake_follower";
}

const band: Band = { sF: 0, sR: 0, uL: 0, uR: 0 };
const scanSwept = emptyScan();
const scanT = emptyScan();
const scanOld = emptyScan();

/**
 * Đánh giá một lựa chọn chuyển làn với trạng thái chiếm chỗ hiện tại.
 * Yêu cầu: v.a, v.gapLimit, v.leaderV của các xe đã được tính trong bước này.
 */
export function evaluateTarget(occ: Occupancy, v: Vehicle, t: LaneTarget, nextOf: (lane: Lane) => Lane | null): LaneChangeEval {
  const spec = v.spec;
  const lc = spec.laneChange;
  // Phải lượn xong trong làn (không lượn vắt qua nút giao / chỗ nối làn) và trước đoạn vạch liền
  const need = Math.max(v.v, v.v0) * lc.duration;
  if (t.lane.next.length > 0 && t.lane.length - v.s < need + LANE_END_MARGIN) {
    return { safe: false, gain: 0, reason: "lane_end" };
  }
  if (t.lane !== v.lane && t.lane.solidEnd > 0 && t.lane.length - t.lane.solidEnd - v.s < need) {
    return { safe: false, gain: 0, reason: "lane_end" };
  }
  projectBody(v, t.lane, band);
  const hw = v.width / 2 + 0.05;
  // (1) Dải QUÉT – từ vị trí hiện tại tới vị trí đích: suốt lúc lượn không được có xe nào chồng hay quá sát
  occ.leader(t.lane, v, band.sF, band.sR, Math.min(band.uL, t.u - hw), Math.max(band.uR, t.u + hw), LOOKAHEAD, nextOf, scanSwept);
  occ.follower(t.lane, v, band.sF, band.sR, Math.min(band.uL, t.u - hw), Math.max(band.uR, t.u + hw), LOOKBACK, scanSwept);
  if (scanSwept.leadGap < MIN_GAP_FRONT) return { safe: false, gain: 0, reason: "gap_front" };
  if (scanSwept.followGap < MIN_GAP_BACK) return { safe: false, gain: 0, reason: "gap_back" };
  // (2) Dải ĐÍCH – xe trước / xe sau mới sau khi lượn xong (an toàn IDM + tính lợi ích)
  occ.leader(t.lane, v, band.sF, band.sR, t.u - hw, t.u + hw, LOOKAHEAD, nextOf, scanT);
  occ.follower(t.lane, v, band.sF, band.sR, t.u - hw, t.u + hw, LOOKBACK, scanT);

  const aSelf = idmAccel(v.v, effectiveV0(v, t.lane), scanT.leadGap, v.v - scanT.leadV, spec.idm);
  if (aSelf < -lc.bSafe) return { safe: false, gain: 0, reason: "brake_self" };

  let dFollowNew = 0;
  const f = scanT.follow;
  if (f) {
    const aF = idmAccel(f.v, effectiveV0(f, f.lane), scanT.followGap, f.v - v.v, f.spec.idm);
    if (aF < -lc.bSafe) return { safe: false, gain: 0, reason: "brake_follower" };
    dFollowNew = aF - f.a;
  }

  // Xe phía sau ở làn hiện tại được lợi khi mình rời đi. Chỉ tính khi sang PHẢI hoặc đổi làn con:
  // xe chậm nhường đường bằng cách đi về bên phải, không tạt sang làn trái (làn nhanh) để "nhường".
  let dFollowOld = 0;
  const me = v.entries[0];
  if (me && (t.dir === "right" || t.lane === v.lane)) {
    occ.follower(v.lane, v, me.sF, me.sR, me.uL, me.uR, LOOKBACK, scanOld);
    const o = scanOld.follow;
    if (o) {
      const gapNew = Number.isFinite(v.gapLimit) ? scanOld.followGap + v.length + v.gapLimit : Infinity;
      const aO = idmAccel(o.v, effectiveV0(o, o.lane), gapNew, o.v - v.leaderV, o.spec.idm);
      dFollowOld = aO - o.a;
    }
  }

  const bias = t.dir === "right" ? lc.keepRight : -lc.keepRight;
  const gain = aSelf - v.a + v.politeness * (dFollowNew + dFollowOld) - lc.threshold + bias;
  return { safe: true, gain, reason: "" };
}

/** Hồ sơ lượn ngang mượt (đạo hàm bằng 0 ở hai đầu): tỉ lệ quãng ngang đã đi tại tiến độ p ∈ [0, 1]. */
export function lateralProfile(p: number): number {
  return (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, p)))) / 2;
}

/** Vận tốc ngang chuẩn hoá (đơn vị: quãng ngang / thời lượng) tại tiến độ p. */
export function lateralRate(p: number): number {
  return p <= 0 || p >= 1 ? 0 : (Math.PI / 2) * Math.sin(Math.PI * p);
}
