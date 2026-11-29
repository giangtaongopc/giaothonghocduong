// Tìm đường nhà → trường trên mạng đường gọn của cả vùng 10 km (scripts/journey/osm_graph.py), chọn nhà ngẫu nhiên theo
// hạt giống, đo tiến độ dọc tuyến và tìm điểm dừng khi tua nhanh. Thuần TypeScript. Toạ độ: mét so với trường.

import type { Vec2 } from "@/game/logic/geometry";
import { Rng } from "@/game/logic/random";

export interface RawGraph {
  unit: number;
  classes: string[];
  n: number[];
  e: number[];
  g: number[][];
  s: number[];
}

export interface RoadGraph {
  /** Toạ độ nút (m): x = xs[i], y = ys[i]. */
  xs: Float64Array;
  ys: Float64Array;
  /** Danh sách kề: với nút i, các cạnh adj[off[i]..off[i+1]) – chỉ số cạnh. */
  off: Int32Array;
  adj: Int32Array;
  eu: Int32Array;
  ev: Int32Array;
  elen: Float32Array;
  ecls: Uint8Array;
  eoneway: Uint8Array;
  /** Hình dạng đoạn (điểm giữa, m) theo chiều u → v. */
  egeo: Vec2[][];
  classes: string[];
  signal: Uint8Array;
  /** Lưới 200 m để tìm nút gần nhất. */
  grid: Map<string, number[]>;
}

const CELL = 200;
const cellKey = (x: number, y: number) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;

export function decodeGraph(raw: RawGraph): RoadGraph {
  const N = raw.n.length / 2;
  const xs = new Float64Array(N);
  const ys = new Float64Array(N);
  let x = 0;
  let y = 0;
  for (let i = 0; i < N; i++) {
    x += raw.n[2 * i];
    y += raw.n[2 * i + 1];
    xs[i] = x * raw.unit;
    ys[i] = y * raw.unit;
  }
  const E = raw.e.length / 5;
  const eu = new Int32Array(E);
  const ev = new Int32Array(E);
  const elen = new Float32Array(E);
  const ecls = new Uint8Array(E);
  const eoneway = new Uint8Array(E);
  const deg = new Int32Array(N + 1);
  const egeo: Vec2[][] = [];
  for (let k = 0; k < E; k++) {
    eu[k] = raw.e[5 * k];
    ev[k] = raw.e[5 * k + 1];
    elen[k] = raw.e[5 * k + 2] * raw.unit;
    ecls[k] = raw.e[5 * k + 3];
    eoneway[k] = raw.e[5 * k + 4];
    deg[eu[k]]++;
    deg[ev[k]]++;
    const g = raw.g[k] ?? [];
    const pts: Vec2[] = [];
    let gx = xs[eu[k]] / raw.unit;
    let gy = ys[eu[k]] / raw.unit;
    for (let i = 0; i + 1 < g.length; i += 2) {
      gx += g[i];
      gy += g[i + 1];
      pts.push({ x: gx * raw.unit, y: gy * raw.unit });
    }
    egeo.push(pts);
  }
  const off = new Int32Array(N + 1);
  for (let i = 0; i < N; i++) off[i + 1] = off[i] + deg[i];
  const fill = off.slice(0, N);
  const adj = new Int32Array(off[N]);
  for (let k = 0; k < E; k++) {
    adj[fill[eu[k]]++] = k;
    adj[fill[ev[k]]++] = k;
  }
  const signal = new Uint8Array(N);
  for (const i of raw.s) signal[i] = 1;
  const grid = new Map<string, number[]>();
  for (let i = 0; i < N; i++) {
    const kk = cellKey(xs[i], ys[i]);
    (grid.get(kk) ?? grid.set(kk, []).get(kk)!).push(i);
  }
  return { xs, ys, off, adj, eu, ev, elen, ecls, eoneway, egeo, classes: raw.classes, signal, grid };
}

/** Nút gần điểm p nhất (bán kính tìm tối đa ~600 m), -1 nếu không có. */
export function nearestNode(g: RoadGraph, p: Vec2, filter?: (i: number) => boolean): number {
  const cx = Math.floor(p.x / CELL);
  const cy = Math.floor(p.y / CELL);
  let best = -1;
  let bd = Infinity;
  for (let r = 0; r <= 3; r++) {
    for (let i = cx - r; i <= cx + r; i++)
      for (let j = cy - r; j <= cy + r; j++) {
        if (Math.max(Math.abs(i - cx), Math.abs(j - cy)) !== r) continue;
        for (const n of g.grid.get(`${i},${j}`) ?? []) {
          if (filter && !filter(n)) continue;
          const d = Math.hypot(g.xs[n] - p.x, g.ys[n] - p.y);
          if (d < bd) {
            bd = d;
            best = n;
          }
        }
      }
    if (best >= 0 && bd < r * CELL) break;
  }
  return best;
}

/**
 * walk: không cần theo chiều đường; bike: đúng chiều, tránh đường trục lớn; drive (xe máy, ô tô): đúng chiều;
 * bus: đúng chiều, chỉ đường từ cấp tertiary trở lên (đường mô phỏng cho phép xe buýt chạy – roadnet.ts).
 */
export type RouteMode = "walk" | "bike" | "drive" | "bus";

/** Loại đường xe buýt được chạy trong mô phỏng (khớp ROAD_CLASS.heavy của roadnet.ts). */
const BUS_CLASSES = new Set(["trunk", "primary", "secondary", "tertiary", "trunk_link", "primary_link", "secondary_link", "tertiary_link"]);
export const busRoad = (cls: string) => BUS_CLASSES.has(cls);

export interface Route {
  /** Đường gấp khúc từ nhà tới trường (m). */
  pts: Vec2[];
  /** Quãng tích luỹ tại từng điểm. */
  cum: number[];
  length: number;
  /** Quãng (dọc tuyến) của các nút giao có đèn – chỗ dừng khi tua nhanh. */
  signals: number[];
}

/** Hệ số chi phí theo loại đường: xe đạp tránh đường trục lớn, đi bộ như nhau. */
function costFactor(mode: RouteMode, cls: string): number {
  if (mode !== "bike") return 1;
  return cls === "trunk" ? 1.6 : cls === "primary" ? 1.15 : 1;
}

/** A* từ nút a tới nút b. Xe đạp đi đúng chiều đường một chiều; đi bộ thì không cần. */
export function findRoute(g: RoadGraph, a: number, b: number, mode: RouteMode): Route | null {
  const N = g.xs.length;
  const gs = new Float64Array(N).fill(Infinity);
  const via = new Int32Array(N).fill(-1);
  const done = new Uint8Array(N);
  const heap: [number, number][] = [];
  const push = (f: number, n: number) => {
    heap.push([f, n]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = (): [number, number] => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1;
        const r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  const h = (n: number) => Math.hypot(g.xs[n] - g.xs[b], g.ys[n] - g.ys[b]);
  gs[a] = 0;
  push(h(a), a);
  while (heap.length) {
    const [, n] = pop();
    if (done[n]) continue;
    done[n] = 1;
    if (n === b) break;
    for (let k = g.off[n]; k < g.off[n + 1]; k++) {
      const e = g.adj[k];
      const fwd = g.eu[e] === n;
      if (!fwd && mode !== "walk" && g.eoneway[e]) continue;
      if (mode === "bus" && !BUS_CLASSES.has(g.classes[g.ecls[e]])) continue;
      const m = fwd ? g.ev[e] : g.eu[e];
      const c = gs[n] + g.elen[e] * costFactor(mode, g.classes[g.ecls[e]]);
      if (c < gs[m]) {
        gs[m] = c;
        via[m] = e;
        push(c + h(m), m);
      }
    }
  }
  if (!done[b]) return null;
  // dựng lại đường gấp khúc
  const chain: { n: number; e: number }[] = [];
  for (let n = b; n !== a;) {
    const e = via[n];
    chain.push({ n, e });
    n = g.eu[e] === n ? g.ev[e] : g.eu[e];
  }
  chain.reverse();
  const pts: Vec2[] = [{ x: g.xs[a], y: g.ys[a] }];
  const sigNodes: number[] = [];
  for (const { n, e } of chain) {
    const geo = g.eu[e] === n ? [...g.egeo[e]].reverse() : g.egeo[e];
    pts.push(...geo, { x: g.xs[n], y: g.ys[n] });
    if (g.signal[n]) sigNodes.push(pts.length - 1);
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum, length: cum[cum.length - 1], signals: sigNodes.map((i) => cum[i]) };
}

/** Điểm và hướng trên tuyến tại quãng s. */
export function routePoint(r: Route, s: number): Vec2 & { h: number } {
  const t = Math.max(0, Math.min(r.length, s));
  let i = 1;
  while (i < r.cum.length - 1 && r.cum[i] < t) i++;
  const a = r.pts[i - 1];
  const b = r.pts[i];
  const L = r.cum[i] - r.cum[i - 1] || 1;
  const k = (t - r.cum[i - 1]) / L;
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, h: Math.atan2(b.y - a.y, b.x - a.x) };
}

/** Chiếu điểm p lên tuyến, chỉ xét quãng [s0 − back, s0 + ahead]: trả quãng và khoảng cách lệch tuyến. */
export function projectRoute(r: Route, p: Vec2, s0 = 0, back = 150, ahead = 600): { s: number; d: number } {
  let best = { s: s0, d: Infinity };
  for (let i = 1; i < r.pts.length; i++) {
    if (r.cum[i] < s0 - back || r.cum[i - 1] > s0 + ahead) continue;
    const a = r.pts[i - 1];
    const b = r.pts[i];
    const L = r.cum[i] - r.cum[i - 1];
    if (L <= 0) continue;
    const t = Math.max(0, Math.min(L, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / L));
    const qx = a.x + ((b.x - a.x) * t) / L;
    const qy = a.y + ((b.y - a.y) * t) / L;
    const d = Math.hypot(p.x - qx, p.y - qy);
    if (d < best.d) best = { s: r.cum[i - 1] + t, d };
  }
  return best;
}

/** Khoảng cách nhà – trường (đường chim bay, m) theo cách đi. */
export const HOME_RANGE: Record<RouteMode, [number, number]> = { walk: [400, 2000], bike: [1000, 10000], drive: [1000, 10000], bus: [1500, 9500] };
/** Tối thiểu (m) của tuyến được chọn so với vùng dữ liệu (để nhà không nằm sát mép vùng). */
const EDGE_MARGIN = 500;

/**
 * Nhà ngẫu nhiên theo hạt giống: một nút giao trong khoảng HOME_RANGE quanh cổng trường, nằm trên đường nhỏ (đi bộ / xe đạp
 * đều vào được), có tuyến tới trường. Trả nhà + tuyến.
 */
export function pickHome(
  g: RoadGraph,
  gate: Vec2,
  mode: RouteMode,
  seed: number,
  regionRadius: number,
  range: [number, number] = HOME_RANGE[mode],
): { home: number; route: Route } | null {
  const rng = new Rng(seed ^ 0x6a09e667);
  const [lo, hi] = range;
  const school = nearestNode(g, gate);
  if (school < 0) return null;
  for (let tries = 0; tries < 40; tries++) {
    // phân bố đều theo diện tích trong vành khăn [lo, hi]
    const r = Math.sqrt(rng.range(lo * lo, hi * hi));
    const a = rng.range(0, Math.PI * 2);
    const p = { x: gate.x + Math.cos(a) * r, y: gate.y + Math.sin(a) * r };
    if (Math.hypot(p.x, p.y) > regionRadius - EDGE_MARGIN) continue;
    const n = nearestNode(g, p, (i) => {
      for (let k = g.off[i]; k < g.off[i + 1]; k++) {
        const c = g.classes[g.ecls[g.adj[k]]];
        if (c === "residential" || c === "living_street" || c === "unclassified" || c === "tertiary") return true;
      }
      return false;
    });
    if (n < 0 || Math.hypot(g.xs[n] - p.x, g.ys[n] - p.y) > 250) continue;
    const route = findRoute(g, n, school, mode);
    if (route && route.length > lo * 0.8) return { home: n, route };
  }
  return null;
}

/**
 * Nhà xuất phát cho màn mở đầu (chọn trước cách đi): nút đường khu dân cư ngẫu nhiên theo hạt giống trong vòng
 * [400 m, 9 km] quanh cổng trường – khoảng 1/3 số lần ở gần (≤ 1,9 km, đi bộ được), còn lại xa hơn. Trả số nút graph.
 */
export function pickHomeSpot(g: RoadGraph, gate: Vec2, seed: number, regionRadius: number): number | null {
  const rng = new Rng(seed ^ 0x3c6ef372);
  const school = nearestNode(g, gate);
  if (school < 0) return null;
  for (let tries = 0; tries < 60; tries++) {
    const [lo, hi] = rng.next() < 0.35 ? [400, 1900] : [1500, 9000];
    const r = Math.sqrt(rng.range(lo * lo, hi * hi));
    const a = rng.range(0, Math.PI * 2);
    const p = { x: gate.x + Math.cos(a) * r, y: gate.y + Math.sin(a) * r };
    if (Math.hypot(p.x, p.y) > regionRadius - EDGE_MARGIN) continue;
    const n = nearestNode(g, p, (i) => {
      for (let k = g.off[i]; k < g.off[i + 1]; k++) {
        const c = g.classes[g.ecls[g.adj[k]]];
        if (c === "residential" || c === "living_street" || c === "unclassified" || c === "tertiary") return true;
      }
      return false;
    });
    if (n < 0 || Math.hypot(g.xs[n] - p.x, g.ys[n] - p.y) > 250) continue;
    // phải có đường đi bộ tới trường
    if (findRoute(g, n, school, "walk")) return n;
  }
  return null;
}

/** Nối các đoạn đường gấp khúc thành một tuyến (bỏ điểm trùng). */
export function makeRoute(pts: Vec2[], signals: Vec2[] = []): Route {
  const out: Vec2[] = [];
  for (const p of pts) if (!out.length || Math.hypot(p.x - out[out.length - 1].x, p.y - out[out.length - 1].y) > 0.3) out.push(p);
  if (out.length === 1) out.push({ x: out[0].x + 0.5, y: out[0].y });
  const cum = [0];
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y));
  const sig = signals.map((q) => projectRoute({ pts: out, cum, length: cum[cum.length - 1], signals: [] }, q, 0, 0, Infinity).s);
  return { pts: out, cum, length: cum[cum.length - 1], signals: sig.sort((a, b) => a - b) };
}

/** Tuyến từ điểm a tới điểm b (toạ độ bất kỳ): đi từ a tới nút gần nhất, theo mạng đường, rồi tới b. */
export function routeBetween(g: RoadGraph, a: Vec2, b: Vec2, mode: RouteMode, aNode = nearestNode(g, a), bNode = nearestNode(g, b)): Route | null {
  if (aNode < 0 || bNode < 0) return null;
  const mid = aNode === bNode ? { pts: [{ x: g.xs[aNode], y: g.ys[aNode] }], cum: [0], length: 0, signals: [] } : findRoute(g, aNode, bNode, mode);
  if (!mid) return null;
  return makeRoute(
    [a, ...mid.pts, b],
    mid.signals.map((s) => routePoint(mid, s)),
  );
}

/**
 * Hướng chạy xe tại điểm p bên đường (trạm xe buýt): đoạn đường gần nhất, quay sao cho p nằm bên PHẢI chiều chạy
 * (xe đi bên phải, trạm ở lề phải). Đường một chiều chỉ có một hướng.
 */
export function curbHeading(g: RoadGraph, p: Vec2, busOnly = false): { h: number; d: number } | null {
  const n = nearestNode(g, p);
  if (n < 0) return null;
  let best: { d: number; h: number } | null = null;
  const seen = new Set<number>();
  const visit = (node: number) => {
    for (let k = g.off[node]; k < g.off[node + 1]; k++) {
      const e = g.adj[k];
      if (seen.has(e)) continue;
      seen.add(e);
      if (busOnly && !BUS_CLASSES.has(g.classes[g.ecls[e]])) continue;
      const pts = [{ x: g.xs[g.eu[e]], y: g.ys[g.eu[e]] }, ...g.egeo[e], { x: g.xs[g.ev[e]], y: g.ys[g.ev[e]] }];
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const L = Math.hypot(b.x - a.x, b.y - a.y);
        if (L < 0.5) continue;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (L * L)));
        const d = Math.hypot(p.x - a.x - (b.x - a.x) * t, p.y - a.y - (b.y - a.y) * t);
        if (best && d >= best.d) continue;
        let h = Math.atan2(b.y - a.y, b.x - a.x);
        // p bên trái chiều a→b (tích có hướng dương) → xe phải đi chiều ngược lại (b→a) để trạm ở bên phải
        const cross = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
        if (cross > 0) {
          if (g.eoneway[e]) continue;
          h += Math.PI;
        }
        best = { d, h };
      }
    }
  };
  visit(n);
  for (let k = g.off[n]; k < g.off[n + 1]; k++) {
    const e = g.adj[k];
    visit(g.eu[e] === n ? g.ev[e] : g.eu[e]);
  }
  return best;
}
