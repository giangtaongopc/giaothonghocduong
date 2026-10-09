// Cây và nhà quanh ngã tư – dữ liệu thuần, sinh tất định (seeded). World.tsx vẽ chúng; camera màn "Đặt đúng vị trí"
// dùng để chọn góc nhìn không bị tán cây hay nhà che.

import { seeded } from "./random";
import { ROAD_EXTENT, ROAD_HALF, SCHOOL, SIDEWALK } from "./world";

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
export const SCHOOL_BOX: BuildingBox = { x: SCHOOL.x, y: SCHOOL.y, w: SCHOOL.w, d: SCHOOL.d, h: 9, c: "#FFF6DC" };

type P3 = { x: number; y: number; h: number };

/**
 * Đoạn thẳng a → b (toạ độ bản đồ, h = độ cao) có đi qua tán cây hoặc nhà nào không. `margin` nới rộng vật cản (m).
 * Bỏ qua thân cây, cột đèn (mảnh).
 */
export function sightBlocked(a: P3, b: P3, trees: readonly TreeSpot[], boxes: readonly BuildingBox[], margin = 0.3): boolean {
  for (const t of trees) {
    const r = TREE.crownRadius * t.s + margin;
    if (segmentPointDistance(a, b, { x: t.x, y: t.y, h: TREE.base + TREE.crownCenter * t.s }) < r) return true;
  }
  for (const box of boxes) {
    if (segmentHitsBox(a, b, box, margin)) return true;
  }
  return false;
}

function segmentPointDistance(a: P3, b: P3, p: P3): number {
  const ab = { x: b.x - a.x, y: b.y - a.y, h: b.h - a.h };
  const ap = { x: p.x - a.x, y: p.y - a.y, h: p.h - a.h };
  const len2 = ab.x * ab.x + ab.y * ab.y + ab.h * ab.h;
  const t = len2 > 0 ? Math.max(0, Math.min(1, (ap.x * ab.x + ap.y * ab.y + ap.h * ab.h) / len2)) : 0;
  return Math.hypot(ap.x - ab.x * t, ap.y - ab.y * t, ap.h - ab.h * t);
}

/** Thuật toán "tấm chắn" (slab) cho hộp thẳng trục. */
function segmentHitsBox(a: P3, b: P3, box: BuildingBox, margin: number): boolean {
  const min = { x: box.x - box.w / 2 - margin, y: box.y - box.d / 2 - margin, h: 0 };
  const max = { x: box.x + box.w / 2 + margin, y: box.y + box.d / 2 + margin, h: 0.15 + box.h + margin };
  let t0 = 0;
  let t1 = 1;
  for (const k of ["x", "y", "h"] as const) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-9) {
      if (a[k] < min[k] || a[k] > max[k]) return false;
      continue;
    }
    let ta = (min[k] - a[k]) / d;
    let tb = (max[k] - a[k]) / d;
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta);
    t1 = Math.min(t1, tb);
    if (t0 > t1) return false;
  }
  return true;
}
