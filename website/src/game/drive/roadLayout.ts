// Bố cục hình vẽ của đường (mặt đường, vạch kẻ, vỉa hè, cây, nhà) suy ra từ cấu hình mạng làn.
// Thuần TypeScript – dùng chung cho cảnh 3D (RoadView) và bản 2D dự phòng (TrafficCanvas2D).

import type { Vec2 } from "../logic/geometry";
import { Rng } from "../logic/random";
import type { Marking, Network } from "../traffic/network";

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

export interface RoadLayout {
  asphalt: Strip[];
  white: Strip[];
  yellow: Strip[];
  sidewalk: Strip[];
  trees: TreeSpot[];
  buildings: BuildingSpot[];
  bounds: { minX: number; maxX: number; minY: number; maxY: number };
}

export interface LayoutOptions {
  /** Kéo dài mặt đường ở hai đầu (m) để xe vào/ra không bị lơ lửng. */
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

function dashes(a: Vec2, b: Vec2, off: number, ext0: number, ext1: number, out: Strip[]): void {
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  const tx = (b.x - a.x) / len;
  const ty = (b.y - a.y) / len;
  for (let t = -ext0 + 1.5; t < len + ext1 - 1.5; t += 6) {
    out.push({ x: a.x + tx * t + ty * off, y: a.y + ty * t - tx * off, w: 3, d: LINE_W, rot: Math.atan2(ty, tx) });
  }
}

function boundaryLine(m: Marking, a: Vec2, b: Vec2, off: number, edge: -1 | 0 | 1, ext0: number, ext1: number, L: RoadLayout): void {
  // Vạch mép đường lùi vào trong 0,2 m
  const o = off - edge * 0.2;
  if (m === "solid") L.white.push(strip(a, b, o, LINE_W, ext0, ext1));
  else if (m === "dashed") dashes(a, b, o, ext0, ext1, L.white);
  else if (m === "double-yellow") {
    L.yellow.push(strip(a, b, off - 0.15, 0.12, ext0, ext1));
    L.yellow.push(strip(a, b, off + 0.15, 0.12, ext0, ext1));
  }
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
    bounds: { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity },
  };

  for (const road of net.roads) {
    const W = road.lanes.reduce((s, l) => s + l.width, 0);
    const pts = road.points;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const ext0 = i === 0 ? extend : 0;
      const ext1 = i === pts.length - 2 ? extend : 0;
      L.asphalt.push(strip(a, b, W / 2, W, ext0, ext1));
      L.sidewalk.push(strip(a, b, W + sw / 2, sw, ext0, ext1));
      let off = 0;
      for (let k = 0; k <= road.lanes.length; k++) {
        const edge = k === 0 ? -1 : k === road.lanes.length ? 1 : 0;
        boundaryLine(road.markings[k], a, b, off, edge, ext0, ext1, L);
        if (k < road.lanes.length) off += road.lanes[k].width;
      }
      // Cây trên vỉa hè, nhà phía sau vỉa hè
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const tx = (b.x - a.x) / len;
      const ty = (b.y - a.y) / len;
      const at = (t: number, o: number): Vec2 => ({ x: a.x + tx * t + ty * o, y: a.y + ty * t - tx * o });
      for (let t = -ext0 + 6; t < len + ext1 - 4; t += 12 + rng.range(-2, 2)) {
        L.trees.push({ ...at(t, W + sw * 0.62), s: 0.8 + rng.next() * 0.5 });
      }
      for (let t = -ext0; t < len + ext1 - 6; ) {
        const w = 7 + rng.next() * 7;
        const d = 8 + rng.next() * 5;
        const h = 6 + rng.next() * 12;
        const c = at(t + w / 2, W + sw + 2.5 + d / 2);
        L.buildings.push({ x: c.x, y: c.y, w, d, h, rot: Math.atan2(ty, tx), color: Math.floor(rng.next() * nColors) });
        t += w + 1.5 + rng.next() * 3;
      }
    }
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
