// Hình học để vẽ bản đồ (thuần TypeScript, không phụ thuộc three.js): mặt đường, vạch kẻ, vỉa hè, vạch qua đường,
// đế tòa nhà. Đầu ra là danh sách tam giác trên mặt phẳng (x Đông, y Bắc) – cảnh 3D chỉ việc nâng lên độ cao.

import type { Vec2 } from "@/game/logic/geometry";
import { offsetPolyline } from "@/game/traffic/network";
import { Rng } from "@/game/logic/random";
import { dedupe, polylineLength, pointAt } from "./geom";
import type { OsmData } from "./osm";
import { classInfo, LANE_W, type RoadNet } from "./roadnet";
import type { WalkNet } from "./walknet";

/** Tam giác phẳng: x0,y0,x1,y1,x2,y2,… */
export type Tris = number[];

export interface MapLayout {
  asphalt: Tris;
  sidewalk: Tris;
  footway: Tris;
  white: Tris;
  yellow: Tris;
  zebra: Tris;
  park: Tris;
  schoolYard: Tris;
  buildings: { pts: Vec2[]; h: number; color: number }[];
  /** Cây trên vỉa hè. */
  /** Cây vỉa hè (minh họa – OSM không ghi từng cây): r = hướng ra lòng đường (rad), tán hơi vươn về phía đó. */
  trees: { x: number; y: number; s: number; r: number }[];
}

const SIDEWALK = 3;

function stripTris(pts: readonly Vec2[], left: number, right: number, out: Tris): void {
  if (pts.length < 2) return;
  const L = offsetPolyline(pts, -left);
  const R = offsetPolyline(pts, right);
  for (let i = 1; i < pts.length; i++) {
    out.push(L[i - 1].x, L[i - 1].y, R[i - 1].x, R[i - 1].y, R[i].x, R[i].y);
    out.push(L[i - 1].x, L[i - 1].y, R[i].x, R[i].y, L[i].x, L[i].y);
  }
}

/** Hình chữ nhật tâm c, hướng h, dài len (theo h), rộng w. */
function rectTris(c: Vec2, h: number, len: number, w: number, out: Tris): void {
  const fx = Math.cos(h) * (len / 2);
  const fy = Math.sin(h) * (len / 2);
  const rx = Math.sin(h) * (w / 2);
  const ry = -Math.cos(h) * (w / 2);
  const a = [c.x - fx - rx, c.y - fy - ry];
  const b = [c.x + fx - rx, c.y + fy - ry];
  const d = [c.x + fx + rx, c.y + fy + ry];
  const e = [c.x - fx + rx, c.y - fy + ry];
  out.push(a[0], a[1], b[0], b[1], d[0], d[1], a[0], a[1], d[0], d[1], e[0], e[1]);
}

function dashedLine(pts: readonly Vec2[], off: number, out: Tris, dash = 3, gap = 3, w = 0.14): void {
  const line = offsetPolyline(pts, off);
  const L = polylineLength(line);
  for (let s = 1; s + dash < L - 1; s += dash + gap) {
    const a = pointAt(line, s + dash / 2);
    rectTris(a.p, a.h, dash, w, out);
  }
}

function solidLine(pts: readonly Vec2[], off: number, out: Tris, w = 0.14): void {
  stripTris(offsetPolyline(pts, off), w / 2, w / 2, out);
}

/** Tam giác hoá đa giác lồi / gần lồi (quạt từ trọng tâm). */
function fanTris(poly: readonly Vec2[], out: Tris): void {
  if (poly.length < 3) return;
  const cx = poly.reduce((s, p) => s + p.x, 0) / poly.length;
  const cy = poly.reduce((s, p) => s + p.y, 0) / poly.length;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    out.push(cx, cy, a.x, a.y, b.x, b.y);
  }
}

export function buildLayout(data: OsmData, rn: RoadNet, walk: WalkNet, seed = 7): MapLayout {
  const L: MapLayout = { asphalt: [], sidewalk: [], footway: [], white: [], yellow: [], zebra: [], park: [], schoolYard: [], buildings: [], trees: [] };
  const rng = new Rng(seed);
  for (const e of rn.edges) {
    stripTris(e.pts, e.left, e.right, L.asphalt);
    // vỉa hè hai bên
    stripTris(offsetPolyline(e.pts, -e.left - SIDEWALK / 2), SIDEWALK / 2, SIDEWALK / 2, L.sidewalk);
    stripTris(offsetPolyline(e.pts, e.right + SIDEWALK / 2), SIDEWALK / 2, SIDEWALK / 2, L.sidewalk);
    // vạch: tim đường hai chiều = vạch vàng đôi; giữa các làn cùng chiều = vạch trắng đứt; mép = trắng liền
    if (!e.oneway) {
      solidLine(e.pts, -0.15, L.yellow, 0.12);
      solidLine(e.pts, 0.15, L.yellow, 0.12);
    }
    solidLine(e.pts, -e.left + 0.25, L.white);
    solidLine(e.pts, e.right - 0.25, L.white);
    const lanesRight = e.oneway ? e.lanesF : e.lanesF;
    const lanesLeft = e.oneway ? 0 : e.lanesB;
    // ranh giới làn bên phải tim (hai chiều) / trong lòng đường một chiều
    const widthsR = laneWidths(lanesRight);
    let off = e.oneway ? -e.left : 0;
    for (let k = 0; k < widthsR.length - 1; k++) {
      off += widthsR[k];
      dashedLine(e.pts, off, L.white);
    }
    const widthsL = laneWidths(lanesLeft);
    off = 0;
    for (let k = 0; k < widthsL.length - 1; k++) {
      off += widthsL[k];
      dashedLine(e.pts, -off, L.white);
    }
    // cây trên vỉa hè
    const len = polylineLength(e.pts);
    for (let s = 6; s < len - 6; s += 14 + rng.range(-3, 3)) {
      const a = pointAt(e.pts, s);
      for (const side of [-1, 1]) {
        if (rng.next() < 0.35) continue;
        const o = side < 0 ? -(e.left + SIDEWALK * 0.75) : e.right + SIDEWALK * 0.75;
        L.trees.push({
          x: a.p.x + Math.sin(a.h) * o,
          y: a.p.y - Math.cos(a.h) * o,
          s: rng.range(0.85, 1.25),
          r: Math.atan2(Math.cos(a.h) * side, -Math.sin(a.h) * side),
        });
      }
    }
  }
  for (const j of rn.junctions) {
    fanTris(j.polygon, L.asphalt);
    // vạch dừng ở nhánh có làn đi vào
    for (const a of j.arms) {
      if (a.inLanes.length === 0) continue;
      const edge = rn.edges.find((e) => e.id === a.edge)!;
      const inH = a.out + Math.PI;
      const off = edge.oneway ? -a.inWidth / 2 : 0; // tim → làn vào nằm bên phải chiều xe vào
      const w = a.inWidth;
      const c = { x: a.at.x + Math.sin(inH) * (off + w / 2) - Math.cos(inH) * 0.3, y: a.at.y - Math.cos(inH) * (off + w / 2) - Math.sin(inH) * 0.3 };
      rectTris(c, inH + Math.PI / 2, w, 0.4, L.white);
    }
  }
  for (const a of rn.alleys) stripTris(a.pts, a.width / 2, a.width / 2, L.asphalt);
  // Đường ngoài vòng mạng làn (bản thử chỉ dựng xe trong bán kính rn.radius): vẫn vẽ mặt đường nhựa theo đường OSM để xe
  // ra / vào bản đồ trên mặt đường, không chạy trên nền gạch. Bề rộng ước lượng theo loại đường.
  for (const w of data.roads) {
    const ci = classInfo(w.highway);
    if (!ci || w.area === "yes" || w.pts.length < 2) continue;
    const pts = w.pts.map((p) => ({ x: p[0], y: p[1] }));
    const oneway = w.oneway === "yes" || w.oneway === "-1" || w.junction === "roundabout";
    const perDir = oneway ? ci.oneWay : ci.twoWay;
    const half = ((oneway ? 1 : 2) * perDir * LANE_W.car) / 2;
    for (let i = 1; i < pts.length; i++) {
      const m = { x: (pts[i - 1].x + pts[i].x) / 2, y: (pts[i - 1].y + pts[i].y) / 2 };
      if (Math.hypot(m.x, m.y) < rn.radius - 3) continue;
      stripTris([pts[i - 1], pts[i]], half, half, L.asphalt);
    }
  }
  // vỉa hè / lối đi riêng của OSM và vạch người đi bộ
  for (const e of walk.edges) {
    if (!e.crossing) {
      stripTris(e.pts, 1.1, 1.1, L.footway);
      continue;
    }
    const len = polylineLength(e.pts);
    const pts = dedupe(e.pts);
    for (let s = 0.6; s < len - 0.3; s += 0.95) {
      const a = pointAt(pts, s);
      // vạch ngựa vằn: dải dài 3 m song song với tim đường (vuông góc hướng đi qua đường), rộng 0,45 m
      rectTris(a.p, a.h, 0.45, 3.2, L.zebra);
    }
  }
  for (const a of data.areas) {
    const poly = a.pts.map((p) => ({ x: p[0], y: p[1] }));
    if (a.kind === "school") fanTris(poly, L.schoolYard);
    else if (["park", "grass", "recreation_ground", "playground", "pitch"].includes(a.kind)) fanTris(poly, L.park);
  }
  for (const b of data.buildings) {
    if (b.pts.length < 3) continue;
    const pts = b.pts.map((p) => ({ x: p[0], y: p[1] }));
    const lv = Number.parseFloat(b.building_levels ?? "");
    const hh = Number.parseFloat(b.height ?? "");
    // OSM thiếu chiều cao: giả định theo hạt giống (ghi rõ là giả định – không phải số đo)
    const h = Number.isFinite(hh) ? hh : Number.isFinite(lv) ? lv * 3.4 : rng.range(9, 26);
    L.buildings.push({ pts, h: Math.max(4, Math.min(h, 120)), color: rng.int(6) });
  }
  return L;
}

function laneWidths(n: number): number[] {
  if (n <= 0) return [];
  if (n === 1) return [LANE_W.single];
  return [...Array(n - 1).fill(LANE_W.car), LANE_W.moto];
}
