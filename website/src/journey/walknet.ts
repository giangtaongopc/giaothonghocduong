// Mạng đường đi bộ từ OSM (vỉa hè, lối đi, vạch qua đường) + mặt đường cho xe để biết một điểm đang ở đâu.
// Thuần TypeScript.

import type { Vec2 } from "@/game/logic/geometry";
import { dedupe, dist, insidePolygon, polylineLength, projectPolyline, segIntersect } from "./geom";
import type { OsmData } from "./osm";
import type { RoadNet } from "./roadnet";

const WALK_TYPES = new Set(["footway", "pedestrian", "path", "steps", "living_street"]);

export interface WalkEdge {
  id: number;
  a: number;
  b: number;
  pts: Vec2[];
  length: number;
  /** Vạch người đi bộ qua đường. */
  crossing: boolean;
  /** Vạch qua đường cắt ngang cạnh đường nào, ở nút giao nào, nhánh trục đèn nào (người đi bộ được đi khi trục đó đỏ). */
  road?: string;
  junction?: string;
  axis?: "A" | "B";
}

export interface WalkNet {
  nodes: Map<number, Vec2>;
  edges: WalkEdge[];
  /** Cạnh nối vào từng nút. */
  adj: Map<number, number[]>;
}

export function buildWalkNet(data: OsmData, rn: RoadNet, radius: number): WalkNet {
  const ways = data.roads.filter((w) => WALK_TYPES.has(w.highway) && w.area !== "yes" && w.nodes.length >= 2);
  const use = new Map<number, number>();
  const ends = new Set<number>();
  const nodes = new Map<number, Vec2>();
  for (const w of ways) {
    w.nodes.forEach((n, i) => {
      use.set(n, (use.get(n) ?? 0) + 1);
      nodes.set(n, { x: w.pts[i][0], y: w.pts[i][1] });
    });
    ends.add(w.nodes[0]);
    ends.add(w.nodes[w.nodes.length - 1]);
  }
  const edges: WalkEdge[] = [];
  for (const w of ways) {
    const crossing = w.footway === "crossing" || (w.crossing !== undefined && w.crossing !== "no");
    let start = 0;
    for (let i = 1; i < w.nodes.length; i++) {
      if (i < w.nodes.length - 1 && !ends.has(w.nodes[i]) && (use.get(w.nodes[i]) ?? 0) < 2) continue;
      const pts = dedupe(w.pts.slice(start, i + 1).map((p) => ({ x: p[0], y: p[1] })));
      const a = w.nodes[start];
      const b = w.nodes[i];
      start = i;
      if (pts.length < 2 || a === b) continue;
      if (Math.hypot(pts[0].x, pts[0].y) > radius && Math.hypot(pts[pts.length - 1].x, pts[pts.length - 1].y) > radius) continue;
      edges.push({ id: edges.length, a, b, pts, length: polylineLength(pts), crossing });
    }
  }
  // Chỉ giữ thành phần liên thông lớn nhất (người đi bộ không bị kẹt trên đoạn lẻ)
  const adjAll = new Map<number, number[]>();
  for (const e of edges) for (const v of [e.a, e.b]) (adjAll.get(v) ?? adjAll.set(v, []).get(v)!).push(e.id);
  const comp = new Map<number, number>();
  let best = -1;
  let bestSize = 0;
  for (const v of adjAll.keys()) {
    if (comp.has(v)) continue;
    const id = comp.size + v;
    const stack = [v];
    comp.set(v, id);
    let size = 0;
    while (stack.length) {
      const u = stack.pop()!;
      size++;
      for (const ei of adjAll.get(u)!) {
        const e = edges[ei];
        const w = e.a === u ? e.b : e.a;
        if (!comp.has(w)) {
          comp.set(w, id);
          stack.push(w);
        }
      }
    }
    if (size > bestSize) {
      bestSize = size;
      best = id;
    }
  }
  const kept = edges.filter((e) => comp.get(e.a) === best).map((e, i) => ({ ...e, id: i }));
  const adj = new Map<number, number[]>();
  for (const e of kept) for (const v of [e.a, e.b]) (adj.get(v) ?? adj.set(v, []).get(v)!).push(e.id);
  // Vạch qua đường: cắt cạnh đường nào; gần nút có đèn → trục đèn của nhánh đó
  for (const e of kept) {
    if (!e.crossing) continue;
    for (const re of rn.edges) {
      let hit: Vec2 | null = null;
      for (let i = 1; i < e.pts.length && !hit; i++)
        for (let k = 1; k < re.pts.length && !hit; k++) hit = segIntersect(e.pts[i - 1], e.pts[i], re.pts[k - 1], re.pts[k]);
      if (!hit) continue;
      e.road = re.id;
      const L = polylineLength(re.pts);
      const s = projectPolyline(re.pts, hit).s;
      const end = s < L / 2 ? "a" : "b";
      const jid = end === "a" ? re.endA : re.endB;
      const j = jid ? rn.junctions.find((x) => x.id === jid) : undefined;
      if (j && j.signalized && dist(hit, j.center) < j.half + 18) {
        const arm = j.arms.find((x) => x.edge === re.id && x.end === end);
        if (arm?.axis) {
          e.junction = j.id;
          e.axis = arm.axis;
        }
      }
      break;
    }
    // Vạch qua đường nằm trong vùng nút giao (cắt mặt nút chứ không cắt cạnh đường)
    if (!e.road) {
      const mid = e.pts[Math.floor(e.pts.length / 2)];
      for (const j of rn.junctions) {
        if (j.polygon.length >= 3 && insidePolygon(mid, j.polygon) && j.signalized) {
          // nhánh gần nhất
          let bestArm = j.arms[0];
          let bd = Infinity;
          for (const a of j.arms) {
            const d = dist(mid, a.at);
            if (d < bd) {
              bd = d;
              bestArm = a;
            }
          }
          e.road = bestArm.edge;
          e.junction = j.id;
          e.axis = bestArm.axis ?? undefined;
        }
      }
    }
  }
  return { nodes, edges: kept, adj };
}

/** Điểm trên cạnh đi bộ tại quãng s (tính từ đầu a). */
export function walkPoint(e: WalkEdge, s: number): { p: Vec2; h: number } {
  let acc = 0;
  for (let i = 1; i < e.pts.length; i++) {
    const a = e.pts[i - 1];
    const b = e.pts[i];
    const L = dist(a, b);
    if (acc + L >= s || i === e.pts.length - 1) {
      const t = L > 0 ? Math.max(0, Math.min(1, (s - acc) / L)) : 0;
      return { p: { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, h: Math.atan2(b.y - a.y, b.x - a.x) };
    }
    acc += L;
  }
  return { p: { ...e.pts[0] }, h: 0 };
}

// ---------------------------------------------------------------------------------------------------------------
// Một điểm đang ở đâu: lòng đường (cạnh đường / mặt nút giao), vạch qua đường – dùng lưới ô 16 m cho nhanh
// ---------------------------------------------------------------------------------------------------------------

const CELL = 16;

export interface WhereIndex {
  roadAt(p: Vec2): { edge: string | null; junction: string | null; side: number; heading: number } | null;
  crossingAt(p: Vec2, margin?: number): WalkEdge | null;
}

export function buildWhereIndex(rn: RoadNet, walk: WalkNet): WhereIndex {
  const grid = new Map<string, { edges: number[]; juncs: number[]; xs: number[] }>();
  const key = (i: number, j: number) => `${i},${j}`;
  const cell = (i: number, j: number) => grid.get(key(i, j)) ?? grid.set(key(i, j), { edges: [], juncs: [], xs: [] }).get(key(i, j))!;
  const addBox = (minX: number, minY: number, maxX: number, maxY: number, f: (c: ReturnType<typeof cell>) => void) => {
    for (let i = Math.floor(minX / CELL); i <= Math.floor(maxX / CELL); i++)
      for (let j = Math.floor(minY / CELL); j <= Math.floor(maxY / CELL); j++) f(cell(i, j));
  };
  rn.edges.forEach((e, idx) => {
    const m = Math.max(e.left, e.right) + 1;
    for (let k = 1; k < e.pts.length; k++) {
      const a = e.pts[k - 1];
      const b = e.pts[k];
      addBox(Math.min(a.x, b.x) - m, Math.min(a.y, b.y) - m, Math.max(a.x, b.x) + m, Math.max(a.y, b.y) + m, (c) => {
        if (!c.edges.includes(idx)) c.edges.push(idx);
      });
    }
  });
  rn.junctions.forEach((j, idx) => {
    if (j.polygon.length < 3) return;
    const xs = j.polygon.map((p) => p.x);
    const ys = j.polygon.map((p) => p.y);
    addBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (c) => c.juncs.push(idx));
  });
  walk.edges.forEach((e) => {
    if (!e.crossing) return;
    const xs = e.pts.map((p) => p.x);
    const ys = e.pts.map((p) => p.y);
    addBox(Math.min(...xs) - 3, Math.min(...ys) - 3, Math.max(...xs) + 3, Math.max(...ys) + 3, (c) => c.xs.push(e.id));
  });
  const at = (p: Vec2) => grid.get(key(Math.floor(p.x / CELL), Math.floor(p.y / CELL)));
  return {
    roadAt(p) {
      const c = at(p);
      if (!c) return null;
      for (const ji of c.juncs) {
        const j = rn.junctions[ji];
        if (insidePolygon(p, j.polygon)) return { edge: null, junction: j.id, side: 0, heading: 0 };
      }
      for (const ei of c.edges) {
        const e = rn.edges[ei];
        const pr = projectPolyline(e.pts, p);
        const L = polylineLength(e.pts);
        if (pr.s <= 0.01 || pr.s >= L - 0.01) continue;
        if (pr.side >= -e.left && pr.side <= e.right) {
          // hướng đường tại chỗ đó
          let acc = 0;
          let h = 0;
          for (let k = 1; k < e.pts.length; k++) {
            const segL = dist(e.pts[k - 1], e.pts[k]);
            if (acc + segL >= pr.s) {
              h = Math.atan2(e.pts[k].y - e.pts[k - 1].y, e.pts[k].x - e.pts[k - 1].x);
              break;
            }
            acc += segL;
          }
          return { edge: e.id, junction: null, side: pr.side, heading: h };
        }
      }
      return null;
    },
    crossingAt(p, margin = 2.4) {
      const c = at(p);
      if (!c) return null;
      for (const xi of c.xs) {
        const e = walk.edges[xi];
        if (projectPolyline(e.pts, p).d <= margin) return e;
      }
      return null;
    },
  };
}
