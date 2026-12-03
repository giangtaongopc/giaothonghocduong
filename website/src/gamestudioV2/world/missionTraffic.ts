/**
 * NHIỆM VỤ TỪ NHÀ – M2: dòng xe trên đường thật quanh người chơi (thuần TypeScript, tất định theo hạt giống, test
 * missionTraffic.test.ts). Toạ độ ĐÔNG/BẮC.
 *  - xe chạy dọc các cạnh của mạng đường, ĐÚNG CHIỀU (đường một chiều chỉ u → v), lệch sang phải tim đường;
 *  - tới cuối cạnh: chọn ngẫu nhiên cạnh kế tiếp được phép đi (không quay đầu trừ đường cụt);
 *  - dừng trước nút có đèn đỏ / vàng, giữ khoảng cách xe phía trước, dừng khi người chơi ở ngay phía trước;
 *  - luôn giữ ~N xe trong vòng 120–320 m quanh người chơi, bỏ xe đã ra xa.
 * Tốc độ là nhịp gameplay (không phải số đo).
 */
import type { Vec2 } from "@/game/logic/geometry";
import { Rng } from "@/game/logic/random";
import type { RoadGraph } from "@/journey/route";
import { HALF_WIDTH, edgePoints, signalLight } from "./missionStreet";

export type TrafficKind = "motorbike" | "car" | "bus";

export interface TVehicle {
  id: number;
  kind: TrafficKind;
  color: number;
  e: number;
  /** đi theo chiều u → v */
  fwd: boolean;
  /** quãng đã đi trên cạnh theo chiều đang chạy (m) */
  t: number;
  speed: number;
  length: number;
  x: number;
  y: number;
  /** hướng (rad, đông/bắc) */
  h: number;
}

export interface MissionTraffic {
  vehicles: TVehicle[];
  rng: Rng;
  nextId: number;
  time: number;
}

const SPEC: Record<TrafficKind, { v: number; len: number; w: number }> = {
  motorbike: { v: 7, len: 1.9, w: 0.7 },
  car: { v: 8, len: 4.4, w: 1.8 },
  bus: { v: 6, len: 10.5, w: 2.5 },
};
export const TRAFFIC_COUNT = 22;
const SPAWN_MIN = 50;
const SPAWN_MAX = 220;
const DESPAWN = 360;

export function createMissionTraffic(seed: number): MissionTraffic {
  return { vehicles: [], rng: new Rng(seed ^ 0x2545f491), nextId: 1, time: 0 };
}

interface Poly {
  pts: Vec2[];
  cum: number[];
  len: number;
}
const polyCache = new WeakMap<RoadGraph, Map<number, Poly>>();
function poly(g: RoadGraph, e: number, fwd: boolean): Poly {
  let m = polyCache.get(g);
  if (!m) polyCache.set(g, (m = new Map()));
  const k = fwd ? e : -e - 1;
  let p = m.get(k);
  if (!p) {
    const pts = edgePoints(g, e);
    if (!fwd) pts.reverse();
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    p = { pts, cum, len: cum[cum.length - 1] };
    m.set(k, p);
  }
  return p;
}

/** Điểm + hướng tại quãng t trên cạnh, lệch sang PHẢI chiều chạy `side` m. */
export function placeOn(g: RoadGraph, e: number, fwd: boolean, t: number, side: number): Vec2 & { h: number } {
  const p = poly(g, e, fwd);
  const s = Math.max(0, Math.min(p.len, t));
  let i = 1;
  while (i < p.cum.length - 1 && p.cum[i] < s) i++;
  const a = p.pts[i - 1];
  const b = p.pts[i];
  const L = p.cum[i] - p.cum[i - 1] || 1;
  const k = (s - p.cum[i - 1]) / L;
  const dx = (b.x - a.x) / L;
  const dy = (b.y - a.y) / L;
  return { x: a.x + (b.x - a.x) * k + dy * side, y: a.y + (b.y - a.y) * k - dx * side, h: Math.atan2(dy, dx) };
}

const allowed = (g: RoadGraph, e: number, fromNode: number) => g.eu[e] === fromNode || !g.eoneway[e];
const laneSide = (g: RoadGraph, e: number, kind: TrafficKind) => {
  const half = HALF_WIDTH[g.classes[g.ecls[e]]] ?? 3.2;
  // xe máy sát phải hơn, ô tô / xe buýt giữa làn phải; đường một chiều vẫn đi bên phải
  return Math.min(half - SPEC[kind].w / 2 - 0.4, kind === "motorbike" ? half * 0.7 : half * 0.45);
};

function nodesNear(g: RoadGraph, p: Vec2, r0: number, r1: number): number[] {
  const out: number[] = [];
  const C = 200;
  for (let i = Math.floor((p.x - r1) / C); i <= Math.floor((p.x + r1) / C); i++)
    for (let j = Math.floor((p.y - r1) / C); j <= Math.floor((p.y + r1) / C); j++)
      for (const n of g.grid.get(`${i},${j}`) ?? []) {
        const d = Math.hypot(g.xs[n] - p.x, g.ys[n] - p.y);
        if (d >= r0 && d <= r1) out.push(n);
      }
  return out;
}

function spawn(tr: MissionTraffic, g: RoadGraph, at: Vec2, near: number[] = []): void {
  // một nửa số lần: rải trên chính các đoạn quanh người chơi (đường đang đi không vắng tanh)
  const nodes = near.length && tr.rng.next() < 0.5 ? near : nodesNear(g, at, SPAWN_MIN, SPAWN_MAX);
  if (!nodes.length) return;
  const n = nodes[tr.rng.int(nodes.length)];
  const out: number[] = [];
  for (let k = g.off[n]; k < g.off[n + 1]; k++) if (allowed(g, g.adj[k], n)) out.push(g.adj[k]);
  if (!out.length) return;
  const e = out[tr.rng.int(out.length)];
  const cls = g.classes[g.ecls[e]];
  const r = tr.rng.next();
  const big = cls === "trunk" || cls === "primary" || cls === "secondary";
  const kind: TrafficKind = r < 0.62 ? "motorbike" : big && r > 0.95 ? "bus" : "car";
  const fwd = g.eu[e] === n;
  const v: TVehicle = { id: tr.nextId++, kind, color: tr.rng.int(8), e, fwd, t: 0, speed: SPEC[kind].v * 0.6, length: SPEC[kind].len, x: 0, y: 0, h: 0 };
  const p = placeOn(g, e, fwd, 0, laneSide(g, e, kind));
  Object.assign(v, { x: p.x, y: p.y, h: p.h });
  tr.vehicles.push(v);
}

function nextEdge(tr: MissionTraffic, g: RoadGraph, v: TVehicle): boolean {
  const node = v.fwd ? g.ev[v.e] : g.eu[v.e];
  const opts: number[] = [];
  for (let k = g.off[node]; k < g.off[node + 1]; k++) {
    const e = g.adj[k];
    if (e !== v.e && allowed(g, e, node)) opts.push(e);
  }
  if (!opts.length) {
    if (!allowed(g, v.e, node)) return false; // đường một chiều cụt – bỏ xe
    opts.push(v.e);
  }
  const e = opts[tr.rng.int(opts.length)];
  v.e = e;
  v.fwd = g.eu[e] === node;
  v.t = 0;
  return true;
}

export interface TrafficPlayer extends Vec2 {
  h: number;
}

/** Một bước dòng xe. */
export function stepMissionTraffic(tr: MissionTraffic, g: RoadGraph, player: TrafficPlayer, dt: number): void {
  const step = Math.max(0, Math.min(dt, 0.1));
  tr.time += step;
  tr.vehicles = tr.vehicles.filter((v) => Math.hypot(v.x - player.x, v.y - player.y) < DESPAWN);
  if (tr.vehicles.length < TRAFFIC_COUNT) spawn(tr, g, player, nodesNear(g, player, 35, 120));
  for (const v of tr.vehicles) {
    const p = poly(g, v.e, v.fwd);
    const spec = SPEC[v.kind];
    let target = spec.v;
    // đèn ở nút cuối cạnh: đỏ / vàng → dừng trước nút 8 m
    const end = v.fwd ? g.ev[v.e] : g.eu[v.e];
    const toEnd = p.len - v.t;
    if (g.signal[end] && toEnd < 22 && toEnd > 5.5) {
      const light = signalLight(g, end, v.h, tr.time);
      if (light !== "green") target = Math.min(target, Math.max(0, (toEnd - 8) * 0.8));
    }
    // xe phía trước cùng cạnh, cùng chiều
    for (const o of tr.vehicles) {
      if (o === v || o.e !== v.e || o.fwd !== v.fwd || o.t <= v.t) continue;
      const gap = o.t - v.t - (o.length + v.length) / 2;
      if (gap < 9) target = Math.min(target, Math.max(0, (gap - 2) * 1.2));
    }
    // người chơi ngay phía trước (trong 10 m, lệch ngang < 2,4 m)
    const fx = Math.cos(v.h);
    const fy = Math.sin(v.h);
    const ax = player.x - v.x;
    const ay = player.y - v.y;
    const along = ax * fx + ay * fy;
    const lat = Math.abs(-ax * fy + ay * fx);
    if (along > 0 && along < 10 + v.length / 2 && lat < 2.4) target = Math.min(target, Math.max(0, (along - v.length / 2 - 2.5) * 1.2));
    v.speed = target > v.speed ? Math.min(target, v.speed + 2 * step) : Math.max(target, v.speed - 7 * step);
    v.t += v.speed * step;
    if (v.t >= p.len) {
      const over = v.t - p.len;
      if (!nextEdge(tr, g, v)) {
        v.t = p.len;
        v.speed = 0;
        continue;
      }
      v.t = over;
    }
    const q = placeOn(g, v.e, v.fwd, v.t, laneSide(g, v.e, v.kind));
    v.x = q.x;
    v.y = q.y;
    v.h = q.h;
  }
  tr.vehicles = tr.vehicles.filter((v) => !(v.speed === 0 && poly(g, v.e, v.fwd).len - v.t < 0.01 && !nextEdgeExists(g, v)));
}

function nextEdgeExists(g: RoadGraph, v: TVehicle): boolean {
  const node = v.fwd ? g.ev[v.e] : g.eu[v.e];
  for (let k = g.off[node]; k < g.off[node + 1]; k++) if (allowed(g, g.adj[k], node)) return true;
  return false;
}

/** Người chơi chạm xe (khung chữ nhật của xe, nới 0,3 m). */
export function hitVehicle(tr: MissionTraffic, p: Vec2): TVehicle | null {
  for (const v of tr.vehicles) {
    const fx = Math.cos(v.h);
    const fy = Math.sin(v.h);
    const ax = p.x - v.x;
    const ay = p.y - v.y;
    if (Math.abs(ax * fx + ay * fy) <= v.length / 2 + 0.3 && Math.abs(-ax * fy + ay * fx) <= SPEC[v.kind].w / 2 + 0.3) return v;
  }
  return null;
}
