// Kiểm tra bất biến của mô phỏng – ĐỘC LẬP với phần tìm xe trước/sau bên trong mô phỏng
// (để test không "tự chấm bài của mình"). Dùng cho Vitest và nút "Kiểm tra 10 phút" ở trang demo.

import { idmAccel } from "./idm";
import type { JunctionState } from "./junction";
import type { Network } from "./network";
import { DT, MIN_SIGNAL, TrafficSim, vehiclesOverlap, type SimOptions } from "./sim";
import type { Vehicle } from "./vehicle";

/** Các cặp xe có thân chồng nhau (OBB giao nhau). */
export function findOverlaps(vs: readonly Vehicle[]): [Vehicle, Vehicle][] {
  const out: [Vehicle, Vehicle][] = [];
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i];
    for (let j = i + 1; j < vs.length; j++) {
      const b = vs[j];
      // Lọc nhanh: thân xe nằm trong vòng tròn bán kính (dài + rộng) quanh cản trước
      const r = a.length + a.width + b.length + b.width;
      const dx = a.pose.x - b.pose.x;
      const dy = a.pose.y - b.pose.y;
      if (dx * dx + dy * dy > r * r) continue;
      if (vehiclesOverlap(a, b)) out.push([a, b]);
    }
  }
  return out;
}

/**
 * Khoảng cách đầu–đuôi nhỏ nhất giữa hai xe cùng làn, cùng hàng ngang (dải u ± rộng/2 chồng nhau),
 * tính thẳng từ (s, u) – không dùng bảng chiếm chỗ của mô phỏng. Infinity nếu không có cặp nào.
 */
export function minSameLaneGap(vs: readonly Vehicle[]): number {
  let min = Infinity;
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i];
    for (let j = i + 1; j < vs.length; j++) {
      const b = vs[j];
      if (a.lane !== b.lane) continue;
      if (Math.abs(a.u - b.u) >= (a.width + b.width) / 2) continue;
      const [lead, follow] = a.s >= b.s ? [a, b] : [b, a];
      const gap = lead.s - lead.length - follow.s;
      if (gap < min) min = gap;
    }
  }
  return min;
}

export interface LaneChangeCheck {
  /** Khoảng trống tới xe phía sau / phía trước ở làn đích (m). */
  gapBack: number;
  gapFront: number;
  /** Gia tốc IDM của xe phía sau nếu xe này chen vào (m/s², âm = phải phanh). */
  followerAccel: number;
}

/**
 * Kiểm tra độc lập ngay lúc một xe BẮT ĐẦU lượn (xe đã ở khung làn đích, lc.u1 là vị trí đích):
 * xét các xe cùng làn đích có dải ngang chồng với dải đích, tính bằng (s, u) thuần.
 */
export function laneChangeCheck(vs: readonly Vehicle[], c: Vehicle): LaneChangeCheck {
  const u1 = c.lc ? c.lc.u1 : c.u;
  let gapBack = Infinity;
  let gapFront = Infinity;
  let followerAccel = Infinity;
  for (const o of vs) {
    if (o === c || o.lane !== c.lane) continue;
    if (Math.abs(o.u - u1) >= (o.width + c.width) / 2) continue;
    if (o.s <= c.s) {
      const gap = c.s - c.length - o.s;
      gapBack = Math.min(gapBack, gap);
      const a = idmAccel(o.v, Math.min(o.v0, o.lane.speedLimit), gap, o.v - c.v, o.spec.idm);
      followerAccel = Math.min(followerAccel, a);
    } else {
      gapFront = Math.min(gapFront, o.s - o.length - c.s);
    }
  }
  return { gapBack, gapFront, followerAccel };
}

const SAMPLE = 0.25;
let marks = new Int32Array(0);
let markStamp = 0;

/**
 * Kiểm tra độc lập ô giữ chỗ: lấy mẫu dày các điểm trên thân mọi xe; điểm nào nằm trong vùng nút giao
 * thì ô chứa nó phải đang do CHÍNH xe đó giữ. Trả về số điểm vi phạm (phải bằng 0).
 */
export function junctionCoverageViolations(sim: TrafficSim): number {
  let bad = 0;
  for (const jn of sim.junctions) bad += coverageOf(jn, sim.vehicles);
  return bad;
}

function coverageOf(jn: JunctionState, vs: readonly Vehicle[]): number {
  const g = jn.g;
  const n = g.n;
  if (marks.length < n * n) marks = new Int32Array(n * n);
  const reach = g.cfg.half + g.cfg.exitApron + 20;
  let bad = 0;
  for (const v of vs) {
    if (Math.abs(v.pose.x - g.cfg.center.x) > reach || Math.abs(v.pose.y - g.cfg.center.y) > reach) continue;
    markStamp++;
    const r = v.res && v.res.jn === jn ? v.res : null;
    if (r) for (let k = r.next; k < r.path.cells.length; k++) marks[r.path.cells[k]] = markStamp;
    for (let i = 0; i < v.obbCount; i++) {
      const o = v.obbs[i];
      const nl = Math.ceil((2 * o.hl) / SAMPLE);
      const nw = Math.ceil((2 * o.hw) / SAMPLE);
      for (let a = 0; a <= nl; a++) {
        const l = -o.hl + (2 * o.hl * a) / nl;
        for (let b = 0; b <= nw; b++) {
          const w = -o.hw + (2 * o.hw * b) / nw;
          const x = o.cx + o.fx * l + o.fy * w;
          const y = o.cy + o.fy * l - o.fx * w;
          const ci = Math.floor((x - g.x0) / g.cell);
          const cj = Math.floor((y - g.y0) / g.cell);
          if (ci < 0 || cj < 0 || ci >= n || cj >= n) continue;
          const c = cj * n + ci;
          if (g.active[c] && marks[c] !== markStamp) bad++;
        }
      }
    }
  }
  return bad;
}

export interface InvariantReport {
  seed: number;
  targetCount: number;
  seconds: number;
  /** Số bước có ít nhất một cặp xe chồng nhau (phải = 0). */
  overlapSteps: number;
  firstOverlap: { t: number; a: number; b: number } | null;
  /** Khoảng cách đầu–đuôi cùng làn nhỏ nhất (m, phải > 0). */
  minGap: number;
  /** Đứng yên liên tục lâu nhất (s) – kể cả lúc chờ đèn đỏ. */
  maxStopped: number;
  /** Đứng yên liên tục lâu nhất khi đèn xanh / không có đèn (s, phải < 60 – không kẹt cứng). */
  maxStoppedGreen: number;
  /** Nút giao: số lần xe máy tính vượt đèn đỏ, vào nút mà không giữ ô (đều phải = 0). */
  redLightRuns: number;
  unreservedEntries: number;
  /** Kiểm tra độc lập: số bước có thân xe nằm trên ô nó không giữ (phải = 0). */
  coverageSteps: number;
  firstCoverage: { t: number; points: number } | null;
  /** Số lượt qua nút giao, số lượt được ưu tiên vì chờ lâu, lần chờ ở vạch lâu nhất khi đèn xanh (s). */
  junctionGrants: number;
  priorityGrants: number;
  maxWait: number;
  /** Số xe trung bình / nhỏ nhất sau thời gian khởi động. */
  avgVehicles: number;
  minVehicles: number;
  laneChanges: number;
  signalTooShort: number;
  /** Kiểm tra độc lập: số lần lượn khi xi nhan chưa đủ 1 s (theo mốc thời gian sự kiện). */
  shortSignals: number;
  /** Kiểm tra độc lập: số lần lượn làm xe sau ở làn đích phải phanh gắt hơn b_safe hoặc thiếu khoảng trống. */
  unsafeLaneChanges: number;
  emergencyBrakes: number;
  forcedManeuverEnd: number;
  spawned: number;
  /** Dấu vân tay trạng thái cuối: cùng seed + cùng mật độ → luôn cùng một chuỗi. */
  fingerprint: string;
}

/** Băm FNV-1a 32 bit của trạng thái các xe (để so nhanh hai lần chạy). */
export function fingerprint(sim: TrafficSim): string {
  let h = 0x811c9dc5;
  const mix = (n: number) => {
    // Làm tròn 1e-6 để chuỗi ổn định, rồi băm từng byte của số nguyên
    let x = Math.round(n * 1e6) | 0;
    for (let i = 0; i < 4; i++) {
      h ^= x & 0xff;
      h = Math.imul(h, 0x01000193);
      x >>>= 8;
    }
  };
  for (const v of sim.vehicles) {
    mix(v.id);
    mix(v.lane.index);
    mix(v.s);
    mix(v.u);
    mix(v.v);
  }
  mix(sim.tick);
  return (h >>> 0).toString(16).padStart(8, "0");
}

/**
 * Chạy mô phỏng không vẽ trong `seconds` giây, kiểm tra bất biến sau MỖI bước.
 * onProgress (tuỳ chọn) được gọi sau mỗi `chunk` bước – trang demo dùng để cập nhật thanh tiến độ.
 */
export function* runInvariantCheck(
  net: Network,
  opts: Omit<SimOptions, "checkInvariants">,
  seconds: number,
  warmupSeconds = 60,
  chunk = 600,
): Generator<number, InvariantReport> {
  const sim = new TrafficSim(net, { ...opts, checkInvariants: false });
  const signalAt = new Map<number, number>();
  let shortSignals = 0;
  let unsafeLaneChanges = 0;
  sim.onEvent = (e) => {
    if (e.kind === "signal") signalAt.set(e.id, e.t);
    else if (e.kind === "laneChangeStart") {
      const t0 = signalAt.get(e.id);
      if (t0 === undefined || e.t - t0 < MIN_SIGNAL - 1e-9) shortSignals++;
      const c = sim.vehicles.find((v) => v.id === e.id);
      if (c) {
        const k = laneChangeCheck(sim.vehicles, c);
        if (k.gapBack < 1 || k.gapFront < 1 || k.followerAccel < -c.spec.laneChange.bSafe - 1e-9) unsafeLaneChanges++;
      }
    }
  };
  const steps = Math.round(seconds / DT);
  const warm = Math.round(warmupSeconds / DT);
  let overlapSteps = 0;
  let firstOverlap: InvariantReport["firstOverlap"] = null;
  let minGap = Infinity;
  let sum = 0;
  let samples = 0;
  let minVehicles = Infinity;
  let coverageSteps = 0;
  let firstCoverage: InvariantReport["firstCoverage"] = null;
  const hasJunction = sim.junctions.length > 0;
  for (let i = 1; i <= steps; i++) {
    sim.step();
    if (hasJunction) {
      const bad = junctionCoverageViolations(sim);
      if (bad > 0) {
        coverageSteps++;
        if (!firstCoverage) firstCoverage = { t: sim.time, points: bad };
      }
    }
    const overlaps = findOverlaps(sim.vehicles);
    if (overlaps.length > 0) {
      overlapSteps++;
      if (!firstOverlap) firstOverlap = { t: sim.time, a: overlaps[0][0].id, b: overlaps[0][1].id };
    }
    const g = minSameLaneGap(sim.vehicles);
    if (g < minGap) minGap = g;
    if (i > warm) {
      sum += sim.vehicles.length;
      samples++;
      if (sim.vehicles.length < minVehicles) minVehicles = sim.vehicles.length;
    }
    if (i % chunk === 0) yield i / steps;
  }
  return {
    seed: opts.seed,
    targetCount: opts.targetCount,
    seconds,
    overlapSteps,
    firstOverlap,
    minGap,
    maxStopped: sim.stats.maxStopped,
    maxStoppedGreen: sim.stats.maxStoppedGreen,
    redLightRuns: sim.stats.redLightRuns,
    unreservedEntries: sim.stats.unreservedEntries,
    coverageSteps,
    firstCoverage,
    junctionGrants: sim.junctions.reduce((a, j) => a + j.stats.grants, 0),
    priorityGrants: sim.junctions.reduce((a, j) => a + j.stats.priorityGrants, 0),
    maxWait: sim.junctions.reduce((a, j) => Math.max(a, j.stats.maxWait), 0),
    avgVehicles: samples ? sum / samples : 0,
    minVehicles: samples ? minVehicles : 0,
    laneChanges: sim.stats.laneChanges,
    signalTooShort: sim.stats.signalTooShort,
    shortSignals,
    unsafeLaneChanges,
    emergencyBrakes: sim.stats.emergencyBrakes,
    forcedManeuverEnd: sim.stats.forcedManeuverEnd,
    spawned: sim.stats.spawned,
    fingerprint: fingerprint(sim),
  };
}

/** Chạy hết bộ kiểm tra một lèo (cho test). */
export function checkInvariants(net: Network, opts: Omit<SimOptions, "checkInvariants">, seconds: number, warmupSeconds = 60): InvariantReport {
  const it = runInvariantCheck(net, opts, seconds, warmupSeconds, Number.MAX_SAFE_INTEGER);
  for (;;) {
    const r = it.next();
    if (r.done) return r.value;
  }
}
