// Bố cục hình vẽ của đường (mặt đường, vạch kẻ, vỉa hè, cây, nhà, nút giao, cột đèn) suy ra từ cấu hình
// mạng làn. Thuần TypeScript – dùng chung cho cảnh 3D (RoadView) và bản 2D dự phòng (TrafficCanvas2D).

import type { Vec2 } from "../logic/geometry";
import { Rng } from "../logic/random";
import type { RoadSignSpot } from "../logic/roadSigns";
import type { JunctionConfig, Marking, Network, RoadConfig } from "../traffic/network";
import { makeObb, obbOverlap, setObb, type Obb } from "../traffic/obb";

/** Hình chữ nhật trên mặt đường: tâm (x, y), dài w theo hướng rot, rộng d. Cùng dạng Rect2 của World.tsx. */
export interface Strip {
  x: number;
  y: number;
  w: number;
  d: number;
  rot: number;
}

export interface TreeSpot {
  x: number;
  y: number;
  s: number;
}

export interface BuildingSpot extends Strip {
  h: number;
  color: number;
}

/** Cột đèn tín hiệu của một hướng vào nút giao. */
export interface SignalSpot {
  junction: string;
  group: string;
  /** Chân cột (trên vỉa hè, ngay sau vạch dừng). */
  x: number;
  y: number;
  /** Đầu đèn treo trên cần vươn ra giữa các làn. */
  hx: number;
  hy: number;
  /** Hướng xe đi tới (đèn quay mặt ngược hướng này). */
  rot: number;
}

export interface JunctionShape {
  id: string;
  /** Mặt đường của nút giao: hình chữ thập bo góc. */
  polygon: Vec2[];
}

export interface RoadLayout {
  asphalt: Strip[];
  white: Strip[];
  yellow: Strip[];
  sidewalk: Strip[];
  trees: TreeSpot[];
  buildings: BuildingSpot[];
  junctions: JunctionShape[];
  signals: SignalSpot[];
  /** Biển báo: cảnh báo giao nhau có đèn tín hiệu từ xa, biển nơi người đi bộ sang đường trên cột đèn. */
  signs: RoadSignSpot[];
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
}

export interface LayoutOptions {
  /** Kéo dài mặt đường ở hai đầu tự do (m) để xe vào/ra không bị lơ lửng. */
  extend?: number;
  sidewalk?: number;
  seed?: number;
  buildingColors?: number;
}

const LINE_W = 0.15;

/** Dải chữ nhật dọc đoạn a→b, lệch sang phải `off` mét, rộng `width`, kéo dài ext0 trước a và ext1 sau b. */
function strip(a: Vec2, b: Vec2, off: number, width: number, ext0: number, ext1: number): Strip {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const tx = (b.x - a.x) / len;
  const ty = (b.y - a.y) / len;
  const shift = (ext1 - ext0) / 2;
  return {
    x: (a.x + b.x) / 2 + ty * off + tx * shift,
    y: (a.y + b.y) / 2 - tx * off + ty * shift,
    w: len + ext0 + ext1,
    d: width,
    rot: Math.atan2(ty, tx),
  };
}

/** Dải dọc đoạn a→b từ quãng t0 tới t1 (tính từ a), lệch phải `off`. */
function stripRange(a: Vec2, b: Vec2, off: number, width: number, t0: number, t1: number): Strip {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  return strip(a, b, off, width, -t0, t1 - len);
}

function dashes(a: Vec2, b: Vec2, off: number, t0: number, t1: number, out: Strip[]): void {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const tx = (b.x - a.x) / len;
  const ty = (b.y - a.y) / len;
  for (let t = t0 + 1.5; t < t1 - 1.5; t += 6) {
    out.push({ x: a.x + tx * t + ty * off, y: a.y + ty * t - tx * off, w: 3, d: LINE_W, rot: Math.atan2(ty, tx) });
  }
}

/**
 * Vạch ranh giới trên đoạn a→b, phần quãng [t0, t1] (t tính từ a, có thể âm khi kéo dài).
 * solid0 / solid1: các vạch đứt kẻ LIỀN trong đoạn [t0, solid0) và (solid1, t1] (vạch liền gần nút giao).
 */
function boundaryLine(m: Marking, a: Vec2, b: Vec2, off: number, edge: -1 | 0 | 1, t0: number, t1: number, solid0: number, solid1: number, L: RoadLayout): void {
  // Vạch mép đường lùi vào trong 0,2 m
  const o = off - edge * 0.2;
  if (m === "solid") L.white.push(stripRange(a, b, o, LINE_W, t0, t1));
  else if (m === "dashed") {
    const d0 = Math.max(t0, solid0);
    const d1 = Math.min(t1, solid1);
    if (d0 > t0) L.white.push(stripRange(a, b, o, LINE_W, t0, d0));
    if (d1 > d0) dashes(a, b, o, d0, d1, L.white);
    if (d1 < t1) L.white.push(stripRange(a, b, o, LINE_W, Math.max(d1, t0), t1));
  } else if (m === "double-yellow") {
    L.yellow.push(stripRange(a, b, off - 0.15, 0.12, t0, t1));
    L.yellow.push(stripRange(a, b, off + 0.15, 0.12, t0, t1));
  }
}

function stripObb(s: Strip, grow = 0): Obb {
  return setObb(makeObb(), s.x, s.y, s.rot, s.w / 2 + grow, s.d / 2 + grow);
}

/** Đường có đầu nối vào nút giao: đầu đó không kéo dài, không trồng cây / xây nhà sát nút. */
function roadEnds(road: RoadConfig, net: Network): { startFree: boolean; endFree: boolean } {
  const lanes = road.lanes.map((l) => net.byId.get(l.id));
  return {
    startFree: lanes.every((l) => !l || l.prev.length === 0),
    endFree: lanes.every((l) => !l || l.next.length === 0),
  };
}

/** Hình chữ thập bo góc của nút giao (nút giao thẳng góc, hai trục song song trục toạ độ). Đi ngược chiều kim đồng hồ. */
function junctionPolygon(j: JunctionConfig, W: number): Vec2[] {
  const Hs = j.half;
  const Rc = j.curbRadius ?? 0;
  const H = W + Rc;
  // Mỗi góc: tâm cung bo, góc bắt đầu (cung đi theo chiều kim đồng hồ 90°), điểm trước và sau cung
  const corners: { c: Vec2; a0: number; before: Vec2[]; after: Vec2[] }[] = [
    { c: { x: H, y: -H }, a0: Math.PI, before: [{ x: W, y: -Hs }, { x: W, y: -H }], after: [{ x: H, y: -W }, { x: Hs, y: -W }] },
    { c: { x: H, y: H }, a0: -Math.PI / 2, before: [{ x: Hs, y: W }, { x: H, y: W }], after: [{ x: W, y: H }, { x: W, y: Hs }] },
    { c: { x: -H, y: H }, a0: 0, before: [{ x: -W, y: Hs }, { x: -W, y: H }], after: [{ x: -H, y: W }, { x: -Hs, y: W }] },
    { c: { x: -H, y: -H }, a0: Math.PI / 2, before: [{ x: -Hs, y: -W }, { x: -H, y: -W }], after: [{ x: -W, y: -H }, { x: -W, y: -Hs }] },
  ];
  const pts: Vec2[] = [];
  for (const k of corners) {
    pts.push(...k.before);
    if (Rc > 0) {
      const n = 12;
      for (let i = 1; i < n; i++) {
        const a = k.a0 - ((Math.PI / 2) * i) / n;
        pts.push({ x: k.c.x + Rc * Math.cos(a), y: k.c.y + Rc * Math.sin(a) });
      }
    }
    pts.push(...k.after);
  }
  // Bỏ điểm trùng (bán kính bo = 0)
  const out: Vec2[] = [];
  for (const p of pts) {
    const q = out[out.length - 1];
    if (!q || Math.hypot(p.x - q.x, p.y - q.y) > 1e-6) out.push({ x: j.center.x + p.x, y: j.center.y + p.y });
  }
  return out;
}

export function roadLayout(net: Network, opts: LayoutOptions = {}): RoadLayout {
  const extend = opts.extend ?? 40;
  const sw = opts.sidewalk ?? 4;
  const rng = new Rng(opts.seed ?? 7);
  const nColors = opts.buildingColors ?? 7;
  const L: RoadLayout = {
    asphalt: [],
    white: [],
    yellow: [],
    sidewalk: [],
    trees: [],
    buildings: [],
    junctions: [],
    signals: [],
    signs: [],
    bounds: { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
  };
  const trees: TreeSpot[] = [];
  const buildings: BuildingSpot[] = [];

  for (const road of net.roads) {
    const W = road.lanes.reduce((s, l) => s + l.width, 0);
    const pts = road.points;
    const ends = roadEnds(road, net);
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) total += Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    let segStart = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const ext0 = i === 0 && ends.startFree ? extend : 0;
      const ext1 = i === pts.length - 2 && ends.endFree ? extend : 0;
      L.asphalt.push(strip(a, b, W / 2, W, ext0, ext1));
      L.sidewalk.push(strip(a, b, W + sw / 2, sw, ext0, ext1));
      // Đoạn vạch liền ở đầu / cuối đường, đổi sang toạ độ của đoạn polyline này
      const solid0 = road.solidStart ? road.solidStart - segStart : -Infinity;
      const solid1 = road.solidEnd ? total - road.solidEnd - segStart : Infinity;
      let off = 0;
      for (let k = 0; k <= road.lanes.length; k++) {
        const edge = k === 0 ? -1 : k === road.lanes.length ? 1 : 0;
        boundaryLine(road.markings[k], a, b, off, edge, -ext0, len + ext1, solid0, solid1, L);
        if (k < road.lanes.length) off += road.lanes[k].width;
      }
      // Làn xe máy chia 2 làn con: kẻ vạch đứt ở giữa → 2 làn được phân biệt bằng vạch kẻ phân làn, nên quy tắc
      // chuyển làn (Luật TTATGTĐB 36/2024/QH15, Điều 13 khoản 2) áp dụng đúng khi xe máy đổi làn con.
      // Đứt suốt chiều dài: mô phỏng cho xe máy đổi làn con cả ở đoạn gần vạch dừng.
      let laneLeft = 0;
      for (const lane of road.lanes) {
        if (lane.subLanes && lane.subLanes.length === 2) {
          const mid = laneLeft + lane.width / 2 + (lane.subLanes[0] + lane.subLanes[1]) / 2;
          boundaryLine("dashed", a, b, mid, 0, -ext0, len + ext1, -Infinity, Infinity, L);
        }
        laneLeft += lane.width;
      }
      // Cây trên vỉa hè, nhà phía sau vỉa hè
      const tx = (b.x - a.x) / len;
      const ty = (b.y - a.y) / len;
      const at = (t: number, o: number): Vec2 => ({ x: a.x + tx * t + ty * o, y: a.y + ty * t - tx * o });
      for (let t = -ext0 + 6; t < len + ext1 - 4; t += 12 + rng.range(-2, 2)) {
        trees.push({ ...at(t, W + sw * 0.62), s: 0.8 + rng.next() * 0.5 });
      }
      for (let t = -ext0; t < len + ext1 - 6; ) {
        const w = 7 + rng.next() * 7;
        const d = 8 + rng.next() * 5;
        const h = 6 + rng.next() * 12;
        const c = at(t + w / 2, W + sw + 2.5 + d / 2);
        buildings.push({ x: c.x, y: c.y, w, d, h, rot: Math.atan2(ty, tx), color: Math.floor(rng.next() * nColors) });
        t += w + 1.5 + rng.next() * 3;
      }
      segStart += len;
    }
  }

  // Nút giao: mặt đường bo góc, vỉa hè góc, vạch người đi bộ, vạch dừng, cột đèn
  const keepOut: Obb[] = [];
  for (const j of net.junctions) {
    const approaches = Object.keys(j.approaches);
    const roads = net.roads.filter((r) => r.lanes.some((l) => approaches.includes(l.id)));
    const W = Math.max(...roads.map((r) => r.lanes.reduce((s, l) => s + l.width, 0)));
    const Hs = j.half;
    const H = W + (j.curbRadius ?? 0);
    L.junctions.push({ id: j.id, polygon: junctionPolygon(j, W) });
    const corner = Hs - W;
    for (const [sx, sy] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ]) {
      L.sidewalk.push({ x: j.center.x + sx * (W + corner / 2), y: j.center.y + sy * (W + corner / 2), w: corner, d: corner, rot: 0 });
    }
    keepOut.push(setObb(makeObb(), j.center.x, j.center.y, 0, Hs + sw + 1, Hs + sw + 1));

    // Đầu đường nối vào nút: vạch người đi bộ (giữa vạch dừng và chỗ bo góc), vạch dừng, cột đèn
    const zebra = Hs - H >= 5.5;
    for (const road of net.roads) {
      const isApproach = road.lanes.some((l) => approaches.includes(l.id));
      const touches = isApproach || road.lanes.some((l) => net.byId.get(l.id)?.prev.some((p) => p.junction === j.id));
      if (!touches) continue;
      const Wr = road.lanes.reduce((s, l) => s + l.width, 0);
      const n = road.points.length;
      // Đầu đường sát nút (p) và hướng từ đó đi VÀO nút (g)
      const p = isApproach ? road.points[n - 1] : road.points[0];
      const q = isApproach ? road.points[n - 2] : road.points[1];
      const len = Math.hypot(p.x - q.x, p.y - q.y);
      const gx = (p.x - q.x) / len;
      const gy = (p.y - q.y) / len;
      // Các làn nằm bên phải chiều xe chạy: làn vào chạy theo g, làn ra chạy ngược g
      const rx = isApproach ? gy : -gy;
      const ry = isApproach ? -gx : gx;
      const rot = Math.atan2(gy, gx);
      if (zebra) {
        // Vạch người đi bộ rộng 4 m, cách vạch dừng 1 m về phía trong nút
        for (let o = 0.55; o < Wr - 0.3; o += 0.9) {
          L.white.push({ x: p.x + gx * 3 + rx * o, y: p.y + gy * 3 + ry * o, w: 4, d: 0.45, rot });
        }
      }
      if (isApproach) {
        L.white.push({ x: p.x - gx * 0.2 + rx * (Wr / 2), y: p.y - gy * 0.2 + ry * (Wr / 2), w: 0.4, d: Wr, rot });
        const group = j.approaches[road.lanes[0].id];
        L.signals.push({
          junction: j.id,
          group,
          x: p.x + gx * 0.8 + rx * (Wr + 1.2),
          y: p.y + gy * 0.8 + ry * (Wr + 1.2),
          hx: p.x + gx * 0.8 + rx * (Wr * 0.45),
          hy: p.y + gy * 0.8 + ry * (Wr * 0.45),
          rot,
        });
        const sx = p.x + gx * 0.8 + rx * (Wr + 1.2);
        const sy = p.y + gy * 0.8 + ry * (Wr + 1.2);
        if (zebra) L.signs.push({ kind: "cho-qua-duong", x: sx - gx * 0.25, y: sy - gy * 0.25, face: rot + Math.PI, h: 2.7, pole: false });
        // cảnh báo từ xa: chỉ khi đoạn đường cuối đủ dài (không cắm lẫn vào nút giao phía trước)
        if (len >= 50) L.signs.push({ kind: "den-tin-hieu", x: p.x - gx * 42 + rx * (Wr + 1.0), y: p.y - gy * 42 + ry * (Wr + 1.0), face: rot + Math.PI });
      }
    }
  }

  // Bỏ cây / nhà đè lên mặt đường, vỉa hè của đường khác hoặc vùng nút giao
  const asphaltObbs = L.asphalt.map((s) => stripObb(s, 0.5));
  const sidewalkObbs = L.sidewalk.map((s) => stripObb(s, 0.5));
  const treeBox = makeObb();
  for (const t of trees) {
    setObb(treeBox, t.x, t.y, 0, 1.2 * t.s, 1.2 * t.s);
    if (asphaltObbs.some((o) => obbOverlap(o, treeBox)) || keepOut.some((o) => obbOverlap(o, treeBox))) continue;
    L.trees.push(t);
  }
  const placed: Obb[] = [];
  for (const b of buildings) {
    const box = stripObb(b);
    if (asphaltObbs.some((o) => obbOverlap(o, box)) || sidewalkObbs.some((o) => obbOverlap(o, box))) continue;
    if (keepOut.some((o) => obbOverlap(o, box)) || placed.some((o) => obbOverlap(o, box))) continue;
    placed.push(box);
    L.buildings.push(b);
  }

  const grow = (s: Strip) => {
    const r = Math.hypot(s.w, s.d) / 2;
    L.bounds.minX = Math.min(L.bounds.minX, s.x - r);
    L.bounds.maxX = Math.max(L.bounds.maxX, s.x + r);
    L.bounds.minY = Math.min(L.bounds.minY, s.y - r);
    L.bounds.maxY = Math.max(L.bounds.maxY, s.y + r);
  };
  L.asphalt.forEach(grow);
  L.sidewalk.forEach(grow);
  return L;
}
