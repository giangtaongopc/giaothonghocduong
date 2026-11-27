// Chế độ "Nhiều xe": sinh dòng xe nền cho một tình huống – TypeScript thuần, tái lập được (hạt giống theo mã tình huống).
//  - 8 làn đi thẳng qua ngã tư (mỗi hướng: làn ô tô + làn xe máy). Xe nền dừng đèn đỏ của hướng mình, bám xe trước,
//    dừng sau xe lớn của người chơi và chờ người đi đường đang ở trong làn (sim.ts – stepTraffic).
//  - Làn nào cắt qua chỗ xe lớn của người chơi sẽ chạy (rẽ, chuyển làn, lùi…) hoặc trùng làn với người đi đường của
//    tình huống thì KHÔNG có xe nền – để bài học của tình huống giữ nguyên (người khuất vẫn khuất, chờ đúng lúc vẫn an
//    toàn – scripts/check_goc_nhin.ts kiểm tra cả hai chế độ). Riêng làn xe lớn đang đứng thì xe nền xếp hàng phía sau.
// Tốc độ, khoảng cách giữa các xe là THÔNG SỐ TRÒ CHƠI, không phải số liệu quy định.

import { HEAVY, type HeavyId } from "../../logic/heavy";
import type { Vec2 } from "../../logic/geometry";
import { TRACTOR_RECT, TRAILER_RECT, tractorFrame, trailerFrame } from "../../logic/truck";
import { toWorld } from "../../logic/geometry";
import { NORTHBOUND, ROAD_EXTENT, STOP_LINE, STOP_LINE_WIDTH } from "../../logic/world";
import type { ScenarioInfo } from "./scenarios";
import { createRun, truckAt, type Axis, type TrafficDef, type TrafficKind } from "./sim";

interface LaneDef {
  id: string;
  start: Vec2;
  dir: Vec2;
  axis: Axis;
  /** Làn ô tô (sát tim đường) hay làn xe máy (sát lề). */
  car: boolean;
}

const END = ROAD_EXTENT - 2;
const C = NORTHBOUND.carLaneX;
const B = NORTHBOUND.bikeLaneX;
export const LANES: readonly LaneDef[] = [
  { id: "B-oto", start: { x: C, y: -END }, dir: { x: 0, y: 1 }, axis: "ns", car: true },
  { id: "B-xm", start: { x: B, y: -END }, dir: { x: 0, y: 1 }, axis: "ns", car: false },
  { id: "N-oto", start: { x: -C, y: END }, dir: { x: 0, y: -1 }, axis: "ns", car: true },
  { id: "N-xm", start: { x: -B, y: END }, dir: { x: 0, y: -1 }, axis: "ns", car: false },
  { id: "D-oto", start: { x: -END, y: -C }, dir: { x: 1, y: 0 }, axis: "ew", car: true },
  { id: "D-xm", start: { x: -END, y: -B }, dir: { x: 1, y: 0 }, axis: "ew", car: false },
  { id: "T-oto", start: { x: END, y: C }, dir: { x: -1, y: 0 }, axis: "ew", car: true },
  { id: "T-xm", start: { x: END, y: B }, dir: { x: -1, y: 0 }, axis: "ew", car: false },
];

/** Nửa bề rộng làn (m) – điểm thân xe lớn rơi vào dải này là làn đó bị xe lớn chiếm / quét qua. */
const LANE_HALF = 1.75;
/** Dải kiểm tra thân xe lớn quét qua: nửa bề rộng xe lớn nền 1,25 m + khoảng "suýt va" 1 m + 0,15 m dư. */
const SWEEP_HALF = 2.4;

interface KindSpec {
  kind: TrafficKind;
  label: string;
  length: number;
  width: number;
  v0: number;
  heavy?: HeavyId;
}
const K = {
  oto: { kind: "o-to", label: "Ô tô", length: 4.5, width: 1.8, v0: 9 },
  xm: { kind: "xe-may", label: "Xe máy", length: 1.9, width: 0.8, v0: 8 },
  xdd: { kind: "xe-dap-dien", label: "Xe đạp điện", length: 1.8, width: 0.7, v0: 5.5 },
  xd: { kind: "xe-dap", label: "Xe đạp", length: 1.75, width: 0.6, v0: 4.5 },
} satisfies Record<string, KindSpec>;
const HEAVY_BG: readonly HeavyId[] = ["xe-buyt", "xe-bon-xang-dau", "xe-tron-be-tong", "xe-giuong-nam"];
function heavySpec(id: HeavyId): KindSpec {
  const d = HEAVY[id].dims;
  return { kind: "xe-lon", label: HEAVY[id].name.replace(/^./, (c) => c.toUpperCase()), length: d.length, width: d.halfWidth * 2, v0: 7, heavy: id };
}

const CAR_COLORS = ["#E5383B", "#F5F5F0", "#2B3140", "#3A7BD5", "#9AA3B2", "#2BA84A", "#F28C28"];
const BIKE_COLORS = ["#E5383B", "#3A7BD5", "#2BA84A", "#8E44AD", "#F5F5F0", "#21A0C9", "#2B3140"];
const HELMETS = ["#FFC20E", "#FFFFFF", "#E5383B", "#3A7BD5", "#2B3140"];

/** Bộ sinh số giả ngẫu nhiên có hạt giống (mulberry32) – không dùng Math.random để tái lập được. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Điểm thân xe lớn của người chơi trên toàn bộ quãng đường có thể chạy (đứng chờ, chạy chậm, rẽ / chuyển làn / lùi). */
function truckSweep(sc: ScenarioInfo): Vec2[] {
  createRun(sc); // đặt đúng loại xe (kích thước) trước khi tính
  const out: Vec2[] = [];
  const add = (st: ReturnType<typeof truckAt>) => {
    for (const [fr, r] of [
      [tractorFrame(st), TRACTOR_RECT],
      [trailerFrame(st), TRAILER_RECT],
    ] as const)
      for (let k = 0; k <= 12; k++) for (const u of [r.uMin, 0, r.uMax]) out.push(toWorld({ u, v: r.vMin + ((r.vMax - r.vMin) * k) / 12 }, fr));
  };
  const cruise = sc.move.cruise?.stopS ?? 0;
  const starts = cruise > 0 ? [0, cruise / 3, (2 * cruise) / 3, cruise] : [0];
  for (const goS of starts) for (let s = goS; s <= goS + sc.move.length + 1e-6; s += 0.5) add(truckAt(sc, s, goS));
  return out;
}

function laneHas(l: LaneDef, p: Vec2, half = LANE_HALF): boolean {
  const rx = p.x - l.start.x;
  const ry = p.y - l.start.y;
  const along = rx * l.dir.x + ry * l.dir.y;
  const lat = rx * l.dir.y - ry * l.dir.x;
  return Math.abs(lat) < half && along > -2 && along < 2 * END + 2;
}

/** Làn nào có xe nền: không cắt qua đường đi của xe lớn (trừ làn xe lớn đang đứng – xếp hàng phía sau), không trùng làn người đi đường. */
export function busyLanes(sc: ScenarioInfo): { lane: LaneDef; queue: boolean }[] {
  const sweep = truckSweep(sc);
  const f = sc.move.front;
  const fd = { x: Math.cos(f.theta), y: Math.sin(f.theta) };
  const out: { lane: LaneDef; queue: boolean }[] = [];
  for (const l of LANES) {
    // Làn của người đi đường trong tình huống (đi dọc cùng chiều làn)
    const used = sc.actors.some((a) =>
      a.path.some((p, k) => {
        if (k === 0) return false;
        const q = a.path[k - 1];
        const len = Math.hypot(p.x - q.x, p.y - q.y);
        if (len < 3) return false;
        const dot = ((p.x - q.x) * l.dir.x + (p.y - q.y) * l.dir.y) / len;
        return Math.abs(dot) > 0.9 && laneHas(l, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
      }),
    );
    if (used) continue;
    // Làn xe lớn đang đứng (cùng chiều): xe nền xếp hàng phía sau – chỉ khi đuôi xe lớn cách đầu làn đủ xa để xe vào
    const rear = sweep.reduce((m, p) => Math.min(m, (p.x - l.start.x) * l.dir.x + (p.y - l.start.y) * l.dir.y), Infinity);
    const own = laneHas(l, f, 0.6) && fd.x * l.dir.x + fd.y * l.dir.y > 0.95 && sc.move.kind !== "reverse" && rear > 25;
    // Quét: dải làn nới thêm ~1 m (xe nền đứng sát mép làn cũng không bị thân xe lớn sượt qua trong vòng 1 m)
    const hit = sweep.some((p) => laneHas(l, p, SWEEP_HALF));
    if (hit && !own) continue;
    out.push({ lane: l, queue: own });
  }
  return out;
}

/** Tình huống ở chế độ "Nhiều xe": thêm dòng xe nền (giữ nguyên mã, người đi đường, đèn, xe lớn). */
export function withTraffic(sc: ScenarioInfo): ScenarioInfo {
  const rand = rng(hash(sc.id));
  const pick = <T>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length) % xs.length];
  const traffic: TrafficDef[] = [];
  const stopNose = END - (STOP_LINE + STOP_LINE_WIDTH / 2 + 0.2);
  for (const { lane, queue } of busyLanes(sc)) {
    // Làn xe lớn đang đứng: ít xe hơn (xếp hàng phía sau); làn khác: 4–5 xe chạy vòng
    const n = queue ? 2 : lane.car ? 4 : 5;
    const period = (2 * END) / (lane.car ? 8 : 6) + 10;
    for (let k = 0; k < n; k++) {
      const r = rand();
      const spec: KindSpec = lane.car ? (r < 0.62 ? K.oto : r < 0.8 ? heavySpec(pick(HEAVY_BG)) : K.xm) : r < 0.5 ? K.xm : r < 0.8 ? K.xdd : K.xd;
      const two = spec.kind !== "o-to" && spec.kind !== "xe-lon";
      traffic.push({
        id: `nen-${lane.id}-${k}`,
        kind: spec.kind,
        heavy: spec.heavy,
        label: spec.label,
        color: two ? pick(BIKE_COLORS) : pick(CAR_COLORS),
        helmet: pick(HELMETS),
        start: lane.start,
        dir: lane.dir,
        total: 2 * END,
        length: spec.length,
        width: spec.width,
        v0: spec.v0 * (0.9 + 0.2 * rand()),
        t0: -30 + (k * period) / n + rand() * 2.5,
        stopS: stopNose - spec.length / 2,
        axis: lane.axis,
        lane: lane.id,
      });
    }
  }
  return { ...sc, traffic };
}
