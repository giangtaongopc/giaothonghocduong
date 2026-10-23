// Cây, nhà, cột đèn quanh ngã tư – dữ liệu thuần, cây và nhà sinh tất định (seeded). World.tsx vẽ chúng; camera màn
// "Đặt đúng vị trí" dùng để chọn góc nhìn không bị che.

import { seeded } from "./random";
import { LANE, ROAD_EXTENT, ROAD_HALF, SCHOOL, SIDEWALK, TRAFFIC_LIGHT_NB } from "./world";
import { rotateSign, type RoadSignSpot } from "./roadSigns";

export interface TreeSpot {
  x: number;
  y: number;
  /** Tỉ lệ kích thước cây. */
  s: number;
}

/** Kích thước cây khi s = 1 (m): thân trụ cao 2,2 m; tán là khối 20 mặt bán kính 1,5 m. Mọi thứ đặt trên vỉa hè cao 0,15 m. */
export const TREE = { base: 0.15, trunkCenter: 1.1, crownCenter: 3.0, crownRadius: 1.5 } as const;

/** Hàng cây hai bên vỉa hè của bốn nhánh đường, cách nhau 9 m, bắt đầu cách tâm ngã tư 18 m. */
export function treeSpots(): TreeSpot[] {
  const pts: TreeSpot[] = [];
  const rnd = seeded(7);
  const side = ROAD_HALF + SIDEWALK / 2 + 0.6;
  for (let t = 18; t < ROAD_EXTENT - 4; t += 9) {
    for (const s of [1, -1]) {
      for (const k of [1, -1]) {
        pts.push({ x: k * side, y: s * t, s: 0.8 + rnd() * 0.5 });
        pts.push({ x: s * t, y: k * side, s: 0.8 + rnd() * 0.5 });
      }
    }
  }
  return pts;
}

export const BUILDING_COLORS = ["#F4E1C1", "#E9D5B7", "#F7EFD8", "#DDE7EE", "#F2D7C9", "#E4E9D6", "#EADFF0"];

export interface BuildingBox {
  /** Tâm, bề ngang theo x (w), theo y (d), chiều cao (h), màu. */
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  c: string;
}

/** Dãy nhà lùi sau vỉa hè ở bốn góc phố (chừa chỗ cho trường học ở góc Đông Bắc). */
export function buildingBoxes(): BuildingBox[] {
  const rnd = seeded(42);
  const out: BuildingBox[] = [];
  const quads: [number, number][] = [
    [1, -1],
    [-1, 1],
    [-1, -1],
    [1, 1],
  ];
  for (const [sx, sy] of quads) {
    for (const along of ["x", "y"] as const) {
      let t = sx === 1 && sy === 1 && along === "y" ? 32 : 26;
      while (t < ROAD_EXTENT - 8) {
        const w = 6 + rnd() * 6;
        const d = 7 + rnd() * 4;
        const h = 5 + rnd() * 10;
        const c = BUILDING_COLORS[Math.floor(rnd() * BUILDING_COLORS.length)];
        const back = ROAD_HALF + SIDEWALK + 2 + d / 2;
        const isSchoolSide = sx === 1 && sy === 1 && along === "x" && t < SCHOOL.x + SCHOOL.w / 2 + 4;
        if (!isSchoolSide) {
          if (along === "x") out.push({ x: sx * (t + w / 2), y: sy * back, w, d, h, c });
          else out.push({ x: sx * back, y: sy * (t + w / 2), w: d, d: w, h, c });
        }
        t += w + 1.5 + rnd() * 3;
      }
    }
  }
  return out;
}

/** Toà nhà trường học (World.tsx): cao 9 m trên nền 0,15 m. */
export const SCHOOL_HEIGHT = 9;

/**
 * Cột đèn tín hiệu hướng Bắc (góc Đông Nam ngã tư): cột tròn cao 5,4 m, cần vươn ra giữa đường ở độ cao 5,2 m,
 * hộp đèn treo ở đầu cần (phía trên làn ô tô sát làn xe máy).
 */
/**
 * Biển báo quanh ngã tư (minh hoạ): mỗi hướng vào có biển cảnh báo giao nhau có đèn tín hiệu từ xa và biển nơi người
 * đi bộ sang đường gắn trên cột đèn; hai hướng đi qua trường học (từ phía Bắc xuống, từ phía Đông sang) có biển trẻ em.
 * Vị trí tính cho hướng Bắc (vỉa hè bên phải, xen giữa hai cây) rồi xoay k·90°.
 */
export const JUNCTION_SIGNS: RoadSignSpot[] = (() => {
  const side = ROAD_HALF + 1.0;
  const south = -Math.PI / 2;
  const out: RoadSignSpot[] = [];
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    out.push(rotateSign({ kind: "den-tin-hieu", x: side, y: -49.5, face: south }, a));
    out.push(rotateSign({ kind: "cho-qua-duong", x: TRAFFIC_LIGHT_NB.x, y: TRAFFIC_LIGHT_NB.y, face: south, h: 2.7, pole: false }, a));
    // k = 1: xe đi về hướng Tây (từ phía Đông tới), k = 2: xe đi về hướng Nam (từ phía Bắc tới) – ngang cổng trường
    if (k === 1 || k === 2) out.push(rotateSign({ kind: "tre-em", x: side, y: -31.5, face: south }, a));
  }
  return out;
})();

export const TRAFFIC_LIGHT = {
  poleHeight: 5.4,
  armHeight: 5.2,
  headX: LANE * 1.2,
  head: { w: 0.55, h: 1.45, d: 0.45, centerHeight: 4.55 },
} as const;

/** Vật cản hình hộp thẳng trục: tâm (x, y), bề ngang theo x (w), theo y (d), từ độ cao h0 tới h1. */
export interface Obstacle {
  x: number;
  y: number;
  w: number;
  d: number;
  h0: number;
  h1: number;
}

/** Nhà và trường học (khối lớn – camera không được nằm trong hay sau chúng). */
export function buildingObstacles(): Obstacle[] {
  const out: Obstacle[] = buildingBoxes().map((b) => ({ x: b.x, y: b.y, w: b.w, d: b.d, h0: 0, h1: 0.15 + b.h }));
  out.push({ x: SCHOOL.x, y: SCHOOL.y, w: SCHOOL.w, d: SCHOOL.d, h0: 0, h1: 0.15 + SCHOOL_HEIGHT });
  return out;
}

/** Nhà, trường học, cột đèn – những thứ có thể che camera. */
export function obstacles(): Obstacle[] {
  const out = buildingObstacles();
  const { x, y } = TRAFFIC_LIGHT_NB;
  const { poleHeight, armHeight, headX, head } = TRAFFIC_LIGHT;
  const nb: Obstacle[] = [
    { x, y, w: 0.3, d: 0.3, h0: 0, h1: poleHeight },
    { x: (x + headX) / 2, y, w: x - headX, d: 0.14, h0: armHeight - 0.07, h1: armHeight + 0.07 },
    { x: headX, y, w: head.w, d: head.d, h0: head.centerHeight - head.h / 2, h1: head.centerHeight + head.h / 2 },
  ];
  // 4 cột đèn: cột hướng Bắc xoay quanh tâm ngã tư k·90° (ngược chiều kim đồng hồ)
  for (let k = 0; k < 4; k++) {
    for (const o of nb) {
      const [rx, ry] = k === 0 ? [o.x, o.y] : k === 1 ? [-o.y, o.x] : k === 2 ? [-o.x, -o.y] : [o.y, -o.x];
      out.push({ ...o, x: rx, y: ry, w: k % 2 ? o.d : o.w, d: k % 2 ? o.w : o.d });
    }
  }
  return out;
}

type P3 = { x: number; y: number; h: number };

/**
 * Đoạn thẳng a → b (toạ độ bản đồ, h = độ cao) có đi qua tán cây hoặc vật cản nào không. `margin` nới rộng vật cản
 * (m). Bỏ qua thân cây (mảnh).
 */
export function sightBlocked(a: P3, b: P3, trees: readonly TreeSpot[], boxes: readonly Obstacle[], margin = 0.3): boolean {
  for (const t of trees) {
    const r = TREE.crownRadius * t.s + margin;
    if (segmentPointDistance(a, b, { x: t.x, y: t.y, h: TREE.base + TREE.crownCenter * t.s }) < r) return true;
  }
  for (const box of boxes) {
    if (segmentHitsBox(a, b, box, margin)) return true;
  }
  return false;
}

/**
 * Đi từ a tới b, chạm tán cây hoặc vật cản đầu tiên ở đâu: trả về tham số t (0 = a, 1 = b) của chỗ chạm, `null` nếu
 * không chạm gì. `margin` nới rộng vật cản (m).
 */
export function firstHit(a: P3, b: P3, trees: readonly TreeSpot[], boxes: readonly Obstacle[], margin = 0.4): number | null {
  let best: number | null = null;
  const d = { x: b.x - a.x, y: b.y - a.y, h: b.h - a.h };
  const dd = d.x * d.x + d.y * d.y + d.h * d.h;
  if (dd < 1e-12) return null;
  for (const t of trees) {
    // |a + t·d − c|² = r²
    const r = TREE.crownRadius * t.s + margin;
    const m = { x: a.x - t.x, y: a.y - t.y, h: a.h - (TREE.base + TREE.crownCenter * t.s) };
    const bq = m.x * d.x + m.y * d.y + m.h * d.h;
    const c = m.x * m.x + m.y * m.y + m.h * m.h - r * r;
    const disc = bq * bq - dd * c;
    if (disc < 0) continue;
    const t0 = (-bq - Math.sqrt(disc)) / dd;
    if (t0 >= 0 && t0 <= 1 && (best === null || t0 < best)) best = t0;
  }
  for (const box of boxes) {
    const t0 = segmentBoxEntry(a, b, box, margin);
    if (t0 !== null && (best === null || t0 < best)) best = t0;
  }
  return best;
}

function segmentPointDistance(a: P3, b: P3, p: P3): number {
  const ab = { x: b.x - a.x, y: b.y - a.y, h: b.h - a.h };
  const ap = { x: p.x - a.x, y: p.y - a.y, h: p.h - a.h };
  const len2 = ab.x * ab.x + ab.y * ab.y + ab.h * ab.h;
  const t = len2 > 0 ? Math.max(0, Math.min(1, (ap.x * ab.x + ap.y * ab.y + ap.h * ab.h) / len2)) : 0;
  return Math.hypot(ap.x - ab.x * t, ap.y - ab.y * t, ap.h - ab.h * t);
}

function segmentHitsBox(a: P3, b: P3, box: Obstacle, margin: number): boolean {
  return segmentBoxEntry(a, b, box, margin) !== null;
}

/** Thuật toán "tấm chắn" (slab) cho hộp thẳng trục: tham số t chỗ đoạn a → b đi vào hộp (0 nếu a đã ở trong). */
function segmentBoxEntry(a: P3, b: P3, box: Obstacle, margin: number): number | null {
  const min = { x: box.x - box.w / 2 - margin, y: box.y - box.d / 2 - margin, h: box.h0 - margin };
  const max = { x: box.x + box.w / 2 + margin, y: box.y + box.d / 2 + margin, h: box.h1 + margin };
  let t0 = 0;
  let t1 = 1;
  for (const k of ["x", "y", "h"] as const) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-9) {
      if (a[k] < min[k] || a[k] > max[k]) return null;
      continue;
    }
    let ta = (min[k] - a[k]) / d;
    let tb = (max[k] - a[k]) / d;
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta);
    t1 = Math.min(t1, tb);
    if (t0 > t1) return null;
  }
  return t0;
}
