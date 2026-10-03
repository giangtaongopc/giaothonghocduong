// Bảng "chiếm chỗ" theo làn: mỗi bước, mỗi xe được đăng ký vào MỌI làn mà thân xe chạm tới
// (làn hiện tại, làn kề khi thân xe lấn sang – nhất là lúc đang chuyển làn – và các làn vừa rời khi đuôi xe
// còn nằm ở đó). Mỗi mục là khung bao của các góc thân xe chiếu lên làn: [sR, sF] × [uL, uR].
//
// Nhờ vậy việc tìm xe phía trước/sau chỉ còn là so khoảng 1 chiều có chồng lấn ngang, và vì khung bao
// được tính từ chính các góc OBB nên "không chồng khung" ⇒ "không chồng thân xe".

import { projectToLane, type Lane, type LaneCoord, type Network } from "./network";
import type { Vehicle } from "./vehicle";

/** Biên ngang (m): hai dải cách nhau ít hơn mức này coi như cùng một hàng xe. */
export const LAT_MARGIN = 0.2;

/** main: làn hiện tại; side: thân xe lấn sang làn kề; tail: đuôi xe còn ở các làn vừa rời. */
export type EntryKind = "main" | "side" | "tail";

export interface Band {
  sF: number;
  sR: number;
  uL: number;
  uR: number;
}

export interface OccEntry extends Band {
  veh: Vehicle;
  lane: Lane;
  kind: EntryKind;
  mid: number;
}

export interface ScanResult {
  leadGap: number;
  leadV: number;
  lead: Vehicle | null;
  followGap: number;
  followV: number;
  follow: Vehicle | null;
}

export function emptyScan(): ScanResult {
  return { leadGap: Infinity, leadV: 0, lead: null, followGap: Infinity, followV: 0, follow: null };
}

const coord: LaneCoord = { s: 0, u: 0 };

/**
 * Khung bao các góc thân xe chiếu lên một làn. sAt (tuỳ chọn): vị trí cản trước của xe trong khung toạ độ
 * của làn này – chỉ xét các đoạn làn quanh thân xe (làn cong nhiều đoạn).
 */
export function projectBody(v: Vehicle, lane: Lane, out: Band, sAt = NaN): Band {
  let sF = -Infinity;
  let sR = Infinity;
  let uL = Infinity;
  let uR = -Infinity;
  const n = v.cornerCount;
  const hint = lane.points.length > 2 && Number.isFinite(sAt);
  const sMin = hint ? sAt - v.length - 4 : -Infinity;
  const sMax = hint ? sAt + 4 : Infinity;
  for (let i = 0; i < n; i++) {
    projectToLane(lane, v.corners[2 * i], v.corners[2 * i + 1], coord, sMin, sMax);
    if (coord.s > sF) sF = coord.s;
    if (coord.s < sR) sR = coord.s;
    if (coord.u < uL) uL = coord.u;
    if (coord.u > uR) uR = coord.u;
  }
  out.sF = sF;
  out.sR = sR;
  out.uL = uL;
  out.uR = uR;
  return out;
}

function overlapsLat(o: Band, uL: number, uR: number): boolean {
  return o.uL < uR + LAT_MARGIN && o.uR > uL - LAT_MARGIN;
}

export class Occupancy {
  readonly lists: OccEntry[][];
  private store: OccEntry[] = [];
  private used = 0;
  private readonly band: Band = { sF: 0, sR: 0, uL: 0, uR: 0 };
  private readonly tail: Band = { sF: 0, sR: 0, uL: 0, uR: 0 };

  constructor(net: Network) {
    this.lists = net.lanes.map(() => []);
  }

  reset(vehicles: readonly Vehicle[]): void {
    for (const l of this.lists) l.length = 0;
    for (const v of vehicles) v.entries.length = 0;
    this.used = 0;
  }

  private push(v: Vehicle, lane: Lane, kind: EntryKind, sF: number, sR: number, uL: number, uR: number): void {
    let e: OccEntry;
    if (this.used < this.store.length) e = this.store[this.used];
    else {
      e = { veh: v, lane, kind, sF, sR, uL, uR, mid: 0 };
      this.store.push(e);
    }
    this.used++;
    e.veh = v;
    e.lane = lane;
    e.kind = kind;
    e.sF = sF;
    e.sR = sR;
    e.uL = uL;
    e.uR = uR;
    e.mid = (sF + sR) / 2;
    this.lists[lane.index].push(e);
    v.entries.push(e);
  }

  /** Đăng ký một xe vào các làn nó chiếm (dùng hình học thân xe hiện tại). */
  register(v: Vehicle): void {
    const lane = v.lane;
    const b = projectBody(v, lane, this.band, v.s);
    if (v.lc) {
      // Đang lượn: chiếm luôn dải đích để xe khác nhìn thấy trước
      const hw = v.width / 2 + 0.05;
      b.uL = Math.min(b.uL, v.lc.u1 - hw);
      b.uR = Math.max(b.uR, v.lc.u1 + hw);
    }
    this.push(v, lane, "main", b.sF, b.sR, b.uL, b.uR);
    const half = lane.width / 2;
    // Thân xe lấn sang làn kề → đăng ký cả ở làn kề (đổi khung toạ độ ngang; làn kề song song nên s giữ nguyên)
    if (b.uL < -half && lane.left) {
      const d = lane.left.dist;
      this.push(v, lane.left.lane, "side", b.sF, b.sR, b.uL + d, b.uR + d);
    }
    if (b.uR > half && lane.right) {
      const d = lane.right.dist;
      this.push(v, lane.right.lane, "side", b.sF, b.sR, b.uL - d, b.uR - d);
    }
    // Đuôi xe còn nằm ở các làn vừa rời (xe dài đi qua làn nối ngắn có thể vắt qua 3 làn)
    let start = 0; // đầu làn trail[k-1] trong khung làn hiện tại
    for (const prev of v.trail) {
      if (b.sR >= start) break;
      const t = projectBody(v, prev, this.tail, v.s - start + prev.length);
      this.push(v, prev, "tail", t.sF, t.sR, t.uL, t.uR);
      start -= prev.length;
    }
  }

  /** Gỡ mọi mục của xe (trước khi đăng ký lại giữa bước, vd. khi bắt đầu lượn). */
  unregister(v: Vehicle): void {
    for (const e of v.entries) {
      const list = this.lists[e.lane.index];
      const k = list.indexOf(e);
      if (k >= 0) list.splice(k, 1);
    }
    v.entries.length = 0;
  }

  /** Xe gần nhất phía trước (chồng lấn ngang với [uL, uR]) trong MỘT làn. Khoảng cách âm = đang chồng nhau. */
  scanLead(lane: Lane, self: Vehicle | null, sF: number, sR: number, uL: number, uR: number, res: ScanResult): void {
    const mid = (sF + sR) / 2;
    for (const o of this.lists[lane.index]) {
      if (o.veh === self || o.mid <= mid || !overlapsLat(o, uL, uR)) continue;
      const g = o.sR - sF;
      if (g < res.leadGap) {
        res.leadGap = g;
        res.leadV = o.veh.v;
        res.lead = o.veh;
      }
    }
  }

  /** Xe gần nhất phía sau trong MỘT làn. */
  scanFollow(lane: Lane, self: Vehicle | null, sF: number, sR: number, uL: number, uR: number, res: ScanResult): void {
    const mid = (sF + sR) / 2;
    for (const o of this.lists[lane.index]) {
      if (o.veh === self || o.mid > mid || !overlapsLat(o, uL, uR)) continue;
      const g = sR - o.sF;
      if (g < res.followGap) {
        res.followGap = g;
        res.followV = o.veh.v;
        res.follow = o.veh;
      }
    }
  }

  /** Xe phía trước gần nhất; nếu làn này trống thì tìm tiếp sang làn nối tiếp (theo nextOf) trong phạm vi lookahead. */
  leader(
    lane: Lane,
    self: Vehicle | null,
    sF: number,
    sR: number,
    uL: number,
    uR: number,
    lookahead: number,
    nextOf: (lane: Lane) => Lane | null,
    res: ScanResult,
  ): ScanResult {
    res.leadGap = Infinity;
    res.leadV = 0;
    res.lead = null;
    this.scanLead(lane, self, sF, sR, uL, uR, res);
    let cur = lane;
    let offset = 0;
    while (!res.lead) {
      offset += cur.length;
      if (offset - sF > lookahead) break;
      const n = nextOf(cur);
      if (!n) break;
      this.scanLead(n, self, sF - offset, sR - offset, uL, uR, res);
      cur = n;
    }
    return res;
  }

  /** Xe phía sau gần nhất; tìm lùi sang các làn phía trước (predecessor) nếu cần. */
  follower(lane: Lane, self: Vehicle | null, sF: number, sR: number, uL: number, uR: number, lookback: number, res: ScanResult): ScanResult {
    res.followGap = Infinity;
    res.followV = 0;
    res.follow = null;
    this.scanFollow(lane, self, sF, sR, uL, uR, res);
    if (!res.follow && sR < lookback) {
      for (const p of lane.prev) this.scanFollow(p, self, sF + p.length, sR + p.length, uL, uR, res);
    }
    return res;
  }

  /** Vùng [sMin, sMax] × [uL, uR] của làn có trống không (dùng khi sinh xe). */
  isClear(lane: Lane, sMin: number, sMax: number, uL: number, uR: number): boolean {
    for (const o of this.lists[lane.index]) {
      if (overlapsLat(o, uL, uR) && o.sR < sMax && o.sF > sMin) return false;
    }
    return true;
  }
}
