// Hình học sân (đặc tả mục 3): vạch giới hạn dạng đường gấp khúc, vùng gồ ghề, ô xuất phát. Thuần TypeScript,
// tất định (vòng tròn lấy mẫu bằng fsin / fcos).
import { LAB_COURSE } from "./config";
import { TWO_PI, clamp, fcos, fsin } from "./fmath";

export interface Pt {
  x: number;
  y: number;
}
export interface Rect {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
export interface Segment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}
/** Mặt đường để vẽ (làn thẳng / vòng hình số 8) */
export type Surface = { kind: "rect"; rect: Rect; bumps?: boolean } | { kind: "ring"; cx: number; cy: number; r0: number; r1: number };

export interface Course {
  pavement: Rect;
  start: Rect & { x: number; y: number; heading: number };
  lines: Pt[][];
  segments: Segment[];
  surfaces: Surface[];
  bumps: Rect[];
  lineHalf: number;
  tireHalf: number;
  approximate: boolean;
}

const inRect = (r: Rect, x: number, y: number) => x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY;

/** Vòng tròn lấy mẫu, bỏ những đoạn nằm trong lòng làn của vòng kia (chỗ hai vòng số 8 cắt nhau không có vạch). */
function circleLines(cx: number, cy: number, r: number, skip: (p: Pt) => boolean, n = 120): Pt[][] {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (TWO_PI * i) / n;
    pts.push({ x: cx + r * fsin(a), y: cy + r * fcos(a) });
  }
  const keep = pts.map((p) => !skip(p));
  if (keep.every(Boolean)) return [[...pts, pts[0]]];
  // bắt đầu từ một điểm bị bỏ để các đoạn giữ lại không bị cắt đôi ở chỗ nối vòng
  const s = keep.indexOf(false);
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (let k = 1; k <= n; k++) {
    const i = (s + k) % n;
    if (keep[i]) cur.push(pts[i]);
    else if (cur.length) {
      if (cur.length > 1) out.push(cur);
      cur = [];
    }
  }
  if (cur.length > 1) out.push(cur);
  return out;
}

export function buildLabCourse(c = LAB_COURSE): Course {
  const lines: Pt[][] = [];
  const surfaces: Surface[] = [];
  const lane = (x: number, y0: number, y1: number, w: number, bumps = false) => {
    surfaces.push({ kind: "rect", rect: { minX: x - w / 2, minY: y0, maxX: x + w / 2, maxY: y1 }, bumps });
    lines.push(
      [
        { x: x - w / 2, y: y0 },
        { x: x - w / 2, y: y1 },
      ],
      [
        { x: x + w / 2, y: y0 },
        { x: x + w / 2, y: y1 },
      ],
    );
  };
  lane(c.straight.x, c.straight.y0, c.straight.y1, c.straight.width);
  lane(c.bumps.x, c.bumps.y0, c.bumps.y1, c.bumps.width, true);

  const f = c.figure8;
  const r0 = f.radius - f.width / 2;
  const r1 = f.radius + f.width / 2;
  const loops = [
    { cx: f.x, cy: f.y + f.radius },
    { cx: f.x, cy: f.y + 3 * f.radius },
  ];
  for (const l of loops) surfaces.push({ kind: "ring", cx: l.cx, cy: l.cy, r0, r1 });
  loops.forEach((l, i) => {
    const o = loops[1 - i];
    const insideOther = (p: Pt) => {
      const d = Math.sqrt((p.x - o.cx) * (p.x - o.cx) + (p.y - o.cy) * (p.y - o.cy));
      return d > r0 + c.lineWidth && d < r1 - c.lineWidth;
    };
    lines.push(...circleLines(l.cx, l.cy, r0, insideOther), ...circleLines(l.cx, l.cy, r1, insideOther));
  });

  const segments: Segment[] = [];
  for (const pl of lines) for (let i = 1; i < pl.length; i++) segments.push({ ax: pl[i - 1].x, ay: pl[i - 1].y, bx: pl[i].x, by: pl[i].y });

  const s = c.start;
  return {
    pavement: { ...c.pavement },
    start: { x: s.x, y: s.y, heading: s.heading, minX: s.x - s.w / 2, maxX: s.x + s.w / 2, minY: s.y - s.h / 2, maxY: s.y + s.h / 2 },
    lines,
    segments,
    surfaces,
    bumps: [{ minX: c.bumps.x - c.bumps.width / 2, maxX: c.bumps.x + c.bumps.width / 2, minY: c.bumps.y0, maxY: c.bumps.y1 }],
    lineHalf: c.lineWidth / 2,
    tireHalf: c.tireWidth / 2,
    approximate: c.approximate,
  };
}

/** Khoảng cách nhỏ nhất từ điểm tới vạch kẻ. */
export function distToLines(course: Course, x: number, y: number): number {
  let best = Infinity;
  for (const s of course.segments) {
    const dx = s.bx - s.ax;
    const dy = s.by - s.ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 > 0 ? clamp(((x - s.ax) * dx + (y - s.ay) * dy) / len2, 0, 1) : 0;
    const px = s.ax + t * dx - x;
    const py = s.ay + t * dy - y;
    const d2 = px * px + py * py;
    if (d2 < best) best = d2;
  }
  return Math.sqrt(best);
}

/** Bánh xe (dải rộng tireWidth) chạm vạch (rộng lineWidth). */
export const wheelOnLine = (course: Course, x: number, y: number) => distToLines(course, x, y) <= course.lineHalf + course.tireHalf;
export const onBumps = (course: Course, x: number, y: number) => course.bumps.some((r) => inRect(r, x, y));
export const inStart = (course: Course, x: number, y: number) => inRect(course.start, x, y);
export const onPavement = (course: Course, x: number, y: number) => inRect(course.pavement, x, y);
