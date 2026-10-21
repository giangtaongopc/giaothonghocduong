// Hình học sân sa hình (đặc tả mục 3): vạch giới hạn, vạch cản, gờ đường gồ ghề, ô xuất phát / kết thúc, lộ trình
// gợi ý (mũi tên) và vùng từng bài. Thuần TypeScript, tất định (vòng tròn lấy mẫu bằng fsin / fcos).
import { EXAM_COURSE } from "./config";
import { PI, clamp, fatan2, fcos, fsin } from "./fmath";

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
export interface Section {
  id: 1 | 2 | 3 | 4;
  name: string;
  rect: Rect;
}

/** Bài tập làm quen (đặc tả nâng cấp mục 4) – qua bài trước mở bài sau; "ca-bai" = cả bài thi. */
export type DrillId = "thang" | "tron" | "so8" | "ca-bai";
export const DRILLS: { id: DrillId; name: string; hint: string }[] = [
  { id: "thang", name: "Đi thẳng giữa hai vạch", hint: "Giữ xe ở giữa làn đường thẳng, không để bánh đè vạch." },
  { id: "tron", name: "Chạy một vòng tròn", hint: "Chạy trọn một vòng trong làn vòng trên của hình số 8, ngược chiều kim đồng hồ." },
  { id: "so8", name: "Hình số 8 chậm", hint: "Vào cửa trên bên phải, rẽ phải đi vòng trên → chéo qua vòng dưới → chéo lên thêm một vòng trên (nửa hình số 3) → men bên trái xuống cửa ra." },
  { id: "ca-bai", name: "Cả bài", hint: "Hình số 8 → đường thẳng → vạch cản → gồ ghề → kết thúc." },
];

export interface Course {
  drill: DrillId;
  pavement: Rect;
  start: Rect & { x: number; y: number; heading: number };
  finish: Rect & { lineX: number; lineY0: number; lineY1: number };
  /** Vạch giới hạn + vạch cản (bánh xe đè lên = lỗi) */
  lines: Pt[][];
  /** Riêng vạch cản (để vẽ màu khác) */
  obstacles: Pt[][];
  /** Vạch sơn không tính lỗi (vạch xuất phát, vạch đích) */
  marks: Pt[][];
  segments: Segment[];
  surfaces: Surface[];
  bumps: Rect[];
  bumpStrips: Rect[];
  route: Pt[];
  /** Tâm chỗ hở vạch ngoài: cửa vào / cửa ra hình số 8 */
  gates: { in: Pt; out: Pt };
  sections: Section[];
  labels: { text: string; x: number; y: number }[];
  lineHalf: number;
  tireHalf: number;
  approximate: boolean;
}

const inRect = (r: Rect, x: number, y: number) => x >= r.minX && x <= r.maxX && y >= r.minY && y <= r.maxY;
const deg = (d: number) => (d * PI) / 180;

/** Cung tròn theo góc toán học (độ, 0 = đông, ngược chiều kim đồng hồ là dương). */
function arc(cx: number, cy: number, r: number, from: number, to: number, stepDeg = 8): Pt[] {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) / stepDeg));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = deg(from + ((to - from) * i) / n);
    out.push({ x: cx + r * fcos(a), y: cy + r * fsin(a) });
  }
  return out;
}

/** Vòng tròn lấy mẫu, bỏ các điểm `skip` (cửa vào / ra, chỗ nằm trong lòng làn vòng kia) – trả về các đoạn còn lại. */
function circleLines(cx: number, cy: number, r: number, skip: (p: Pt, mathDeg: number) => boolean, n = 288): Pt[][] {
  const pts: Pt[] = [];
  const ang: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = (360 * i) / n;
    pts.push({ x: cx + r * fcos(deg(a)), y: cy + r * fsin(deg(a)) });
    ang.push(a);
  }
  const keep = pts.map((p, i) => !skip(p, ang[i]));
  if (keep.every(Boolean)) return [[...pts, pts[0]]];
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

/** Đường cong mượt Catmull-Rom đi qua các điểm cho trước (nối lộ trình vào / ra hình số 8). */
function smooth(p: Pt[], per = 10): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3);
      out.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

/** Chia đường gấp khúc thành các điểm cách đều ~step mét (lộ trình gợi ý, mũi tên). */
function resample(pl: Pt[], step = 0.5): Pt[] {
  const out: Pt[] = [pl[0]];
  for (let i = 1; i < pl.length; i++) {
    const a = pl[i - 1];
    const b = pl[i];
    const d = Math.sqrt((b.x - a.x) * (b.x - a.x) + (b.y - a.y) * (b.y - a.y));
    const n = Math.max(1, Math.ceil(d / step));
    for (let k = 1; k <= n; k++) out.push({ x: a.x + ((b.x - a.x) * k) / n, y: a.y + ((b.y - a.y) * k) / n });
  }
  return out;
}

export function buildCourse(drill: DrillId = "ca-bai", c = EXAM_COURSE): Course {
  const lines: Pt[][] = [];
  const obstacles: Pt[][] = [];
  const marks: Pt[][] = [];
  const surfaces: Surface[] = [];
  const bumpStrips: Rect[] = [];
  /** hệ số phóng to sân – các khoảng đệm nhỏ bên dưới nhân theo */
  const k = c.unit;

  // ---- Bài 1: hình số 8 ----
  const f = c.figure8;
  const r0 = f.radius - f.width / 2;
  const r1 = f.radius + f.width / 2;
  const loops = [
    { cx: f.x, cy: f.yTop },
    { cx: f.x, cy: f.yBottom },
  ];
  const waistY = (f.yTop + f.yBottom) / 2;
  /** điểm trên vòng l, bán kính r, góc toán học a (độ) */
  const on = (l: { cx: number; cy: number }, r: number, a: number): Pt => ({ x: l.cx + r * fcos(deg(a)), y: l.cy + r * fsin(deg(a)) });
  // cửa vào: góc trên bên phải VÒNG TRÊN; cửa ra: bên trái VÒNG DƯỚI (sơ đồ người dùng 21/10) – vạch ngoài bị bỏ ở đó
  const gates = { in: on(loops[0], r1, f.gateInDeg), out: on(loops[1], r1, f.gateOutDeg) };
  const inGate = (p: Pt) =>
    [gates.in, gates.out].some((g) => Math.sqrt((p.x - g.x) * (p.x - g.x) + (p.y - g.y) * (p.y - g.y)) < f.gateWidth / 2);
  // hai đoạn vạch ngắn ("trụ cửa") chìa ra ngoài ở hai mép mỗi cửa, theo hướng bán kính
  const sg = f.gateWidth / 2 / r1;
  const half = (fatan2(sg, Math.sqrt(1 - sg * sg)) * 180) / PI; // asin – tính bằng fatan2 (tất định)
  for (const [l, a] of [
    [loops[0], f.gateInDeg],
    [loops[1], f.gateOutDeg],
  ] as const)
    for (const e of [a - half, a + half]) lines.push([on(l, r1, e), on(l, r1 + f.gateStub, e)]);
  for (const l of loops) surfaces.push({ kind: "ring", cx: l.cx, cy: l.cy, r0, r1 });
  loops.forEach((l, i) => {
    const o = loops[1 - i];
    const insideOther = (p: Pt) => {
      const d = Math.sqrt((p.x - o.cx) * (p.x - o.cx) + (p.y - o.cy) * (p.y - o.cy));
      return d > r0 + c.lineWidth && d < r1 - c.lineWidth;
    };
    lines.push(...circleLines(l.cx, l.cy, r0, (p) => insideOther(p)));
    lines.push(...circleLines(l.cx, l.cy, r1, (p) => insideOther(p) || inGate(p)));
  });

  // ---- Làn thẳng (bài 2, 3, 4) ----
  const lane = (y: number, xa: number, xb: number, w: number, bumpy = false) => {
    const x0 = Math.min(xa, xb);
    const x1 = Math.max(xa, xb);
    surfaces.push({ kind: "rect", rect: { minX: x0, minY: y - w / 2, maxX: x1, maxY: y + w / 2 }, bumps: bumpy });
    for (const yy of [y - w / 2, y + w / 2])
      lines.push([
        { x: x0, y: yy },
        { x: x1, y: yy },
      ]);
  };
  const st = c.straight;
  lane(st.y, st.x0, st.x1, st.width);
  const sl = c.slalom;
  lane(sl.y, sl.x0, sl.x1, sl.width);
  sl.bars.forEach((x, i) => {
    const top = i % 2 === 0;
    const y0 = top ? sl.y + sl.width / 2 : sl.y - sl.width / 2;
    const y1 = top ? y0 - sl.barLen : y0 + sl.barLen;
    const bar = [
      { x, y: y0 },
      { x, y: y1 },
    ];
    lines.push(bar);
    obstacles.push(bar);
  });
  const bu = c.bumps;
  lane(bu.y, bu.x0, bu.x1, bu.width, true);
  const bx0 = Math.min(bu.x0, bu.x1);
  const bx1 = Math.max(bu.x0, bu.x1);
  for (let x = bx0 + bu.step / 2; x < bx1; x += bu.step)
    bumpStrips.push({ minX: x - bu.strip / 2, maxX: x + bu.strip / 2, minY: bu.y - bu.width / 2, maxY: bu.y + bu.width / 2 });

  // ---- Xuất phát / kết thúc ----
  const s = c.start;
  const fi = c.finish;
  let start: Course["start"] = { x: s.x, y: s.y, heading: deg(s.headingDeg), minX: s.x - s.w / 2, maxX: s.x + s.w / 2, minY: s.y - s.h / 2, maxY: s.y + s.h / 2 };
  let finish: Course["finish"] = { lineX: fi.x, lineY0: bu.y - bu.width / 2, lineY1: bu.y + bu.width / 2, minX: fi.boxMinX, maxX: fi.boxMaxX, minY: fi.boxMinY, maxY: fi.boxMaxY };
  marks.push([
    { x: fi.x, y: finish.lineY0 },
    { x: fi.x, y: finish.lineY1 },
  ]);

  // ---- Lộ trình gợi ý ----
  // Hình số 8 (sơ đồ người dùng 21/10): từ ô xuất phát đi chéo xuống tây nam vào CỬA VÀO (góc trên phải vòng trên) →
  // RẼ PHẢI đi vòng trên NGƯỢC chiều kim đồng hồ → qua khúc eo sang vòng dưới THUẬN chiều kim đồng hồ (hết một vòng số
  // 8) → qua khúc eo lên thêm một vòng trên (NỬA HÌNH SỐ 3) → men mép trái xuống CỬA RA (bên trái vòng dưới) → đường thẳng.
  const T = loops[0];
  const B = loops[1];
  const R = f.radius;
  const tr = c.turnRadius;
  const aIn = f.gateInDeg;
  const so8: Pt[] = [
    ...smooth([{ x: s.x, y: s.y }, on(T, r1 + f.gateStub + 0.6 * k, aIn), on(T, r1, aIn), on(T, R, aIn + 14), on(T, R, aIn + 35)]), // vào giữa cửa, rẽ phải
    ...arc(T.cx, T.cy, R, aIn + 35, 270), // vòng trên, ngược chiều kim đồng hồ
    ...arc(B.cx, B.cy, R, 90, -270), // vòng dưới, thuận chiều kim đồng hồ – hết một vòng số 8
    ...arc(T.cx, T.cy, R, 270, 560), // nửa hình số 3: thêm một vòng trên, tới mép trái
    // men mép trái qua khúc eo (phía trong chỗ thắt của vạch ngoài) xuống cửa ra
    ...smooth([on(T, R, 200), { x: f.x - 1.3 * k, y: waistY }, on(B, R, 150), on(B, R, f.gateOutDeg), on(B, r1, f.gateOutDeg), on(B, r1 + f.gateStub + 0.6 * k, f.gateOutDeg)]),
  ];
  let route: Pt[] = resample([
    ...so8,
    { x: st.x0, y: st.y }, // vào đầu đường thẳng (hướng tây)
    { x: st.x1, y: st.y },
    ...arc(st.x1, (st.y + sl.y) / 2, tr, -90, -270),
    { x: sl.x0, y: sl.y },
    ...sl.bars.map((x, i) => ({ x, y: sl.y + (i % 2 === 0 ? -1 : 1) * (sl.width / 2 - sl.barLen / 2 - 0.05 * k) * 0.95 })),
    { x: sl.x1, y: sl.y },
    ...arc(sl.x1, (sl.y + bu.y) / 2, tr, -90, 90),
    { x: bu.x0, y: bu.y },
    { x: fi.x - 1.2 * k, y: bu.y },
  ]);

  // ---- Bài tập làm quen: cùng sân, khác điểm xuất phát / lộ trình / đích ----
  const boxAt = (p: Pt, h = 1.2) => {
    const half = h * k;
    return { minX: p.x - half, maxX: p.x + half, minY: p.y - half, maxY: p.y + half };
  };
  if (drill === "thang") {
    const a = { x: st.x0 + 2.5 * k, y: st.y };
    const b = { x: st.x1 - 1.5 * k, y: st.y };
    route = resample([a, b]);
    start = { ...a, heading: deg(-90), ...boxAt(a) };
  } else if (drill === "tron") {
    route = resample(arc(T.cx, T.cy, R, 0, 360, 4)); // vòng trên, ngược chiều kim đồng hồ, xuất phát mép đông hướng bắc
    start = { ...route[0], heading: 0, ...boxAt(route[0], 0.7) };
  } else if (drill === "so8") {
    const last = so8[so8.length - 1];
    route = resample([...so8, { x: last.x - 1.6 * k, y: last.y }]);
  }
  if (drill !== "ca-bai") {
    const end = route[route.length - 1];
    const fb = boxAt(end, drill === "tron" ? 0.7 : 1.1);
    finish = { lineX: end.x, lineY0: end.y, lineY1: end.y, ...fb };
    marks.length = 0;
  }

  const pad = 0.6 * k;
  const sections: Section[] = [
    { id: 1, name: "Hình số 8", rect: { minX: f.x - r1 - 0.1 * k, maxX: f.x + r1 + pad, minY: f.yBottom - r1 - pad, maxY: f.yTop + r1 + pad } }, // mép tây sát hình: khúc quay đầu bài 3 → 4 nằm ngay cạnh
    { id: 2, name: "Đường thẳng", rect: { minX: Math.min(st.x0, st.x1), maxX: Math.max(st.x0, st.x1), minY: st.y - st.width / 2 - pad, maxY: st.y + st.width / 2 + pad } },
    { id: 3, name: "Đường có vạch cản", rect: { minX: Math.min(sl.x0, sl.x1), maxX: Math.max(sl.x0, sl.x1), minY: sl.y - sl.width / 2 - pad, maxY: sl.y + sl.width / 2 + pad } },
    { id: 4, name: "Đường gồ ghề", rect: { minX: bx0, maxX: bx1, minY: bu.y - bu.width / 2 - pad, maxY: bu.y + bu.width / 2 + pad } },
  ];

  const segments: Segment[] = [];
  for (const pl of lines) for (let i = 1; i < pl.length; i++) segments.push({ ax: pl[i - 1].x, ay: pl[i - 1].y, bx: pl[i].x, by: pl[i].y });

  return {
    drill,
    pavement: { ...c.pavement },
    start,
    finish,
    lines,
    obstacles,
    marks,
    segments,
    surfaces,
    bumps: [{ minX: bx0, maxX: bx1, minY: bu.y - bu.width / 2, maxY: bu.y + bu.width / 2 }],
    bumpStrips,
    route,
    gates,
    sections,
    labels: [
      // đặt sau lưng xe lúc xuất phát (xe quay về tây nam) để biển không chắn tầm nhìn
      ...(drill === "ca-bai" || drill === "so8" ? [{ text: "Xuất phát", x: s.x + 1.6 * k, y: s.y + 1.9 * k }] : []),
      { text: "1 · Hình số 8", x: f.x + r1 + 1.6 * k, y: waistY },
      { text: "2 · Đường thẳng", x: (st.x0 + st.x1) / 2, y: st.y - 1.4 * k },
      { text: "3 · Vạch cản", x: (sl.x0 + sl.x1) / 2, y: sl.y - 2 * k },
      { text: "4 · Gồ ghề", x: (bu.x0 + bu.x1) / 2, y: bu.y + 1.4 * k },
      { text: drill === "ca-bai" ? "Kết thúc" : "Đích bài tập", x: (finish.minX + finish.maxX) / 2, y: finish.maxY + 0.8 * k },
    ],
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

/** Bánh xe đang chạm VẠCH CẢN (để tách lỗi đè vạch cản với đè vạch giới hạn). */
export function onObstacle(course: Course, x: number, y: number): boolean {
  const pad = course.lineHalf + course.tireHalf;
  for (const pl of course.obstacles)
    for (let i = 1; i < pl.length; i++) {
      const a = pl[i - 1];
      const b = pl[i];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? clamp(((x - a.x) * dx + (y - a.y) * dy) / len2, 0, 1) : 0;
      const px = a.x + t * dx - x;
      const py = a.y + t * dy - y;
      if (px * px + py * py <= pad * pad) return true;
    }
  return false;
}

/** Bánh xe (dải rộng tireWidth) chạm vạch (rộng lineWidth). */
export const wheelOnLine = (course: Course, x: number, y: number) => distToLines(course, x, y) <= course.lineHalf + course.tireHalf;
export const onBumps = (course: Course, x: number, y: number) => course.bumps.some((r) => inRect(r, x, y));
export const inStart = (course: Course, x: number, y: number) => inRect(course.start, x, y);
export const inFinish = (course: Course, x: number, y: number) => inRect(course.finish, x, y);
export const onPavement = (course: Course, x: number, y: number) => inRect(course.pavement, x, y);
export const sectionAt = (course: Course, x: number, y: number) => course.sections.find((s) => inRect(s.rect, x, y)) ?? null;
/** Hướng (rad, 0 = bắc) từ a tới b */
export const headingTo = (a: Pt, b: Pt) => fatan2(b.x - a.x, b.y - a.y);

/** Sân thi đầy đủ (giữ tên cũ). */
export const buildExamCourse = (c = EXAM_COURSE) => buildCourse("ca-bai", c);

/** Theo dõi tiến độ trên lộ trình chuẩn: chỉ số điểm gần nhất (không lùi), độ lệch tức thời (m). */
export class RouteTracker {
  idx = 0;
  dev = 0;
  constructor(private readonly route: Pt[]) {}
  update(x: number, y: number, window = 30): void {
    const r = this.route;
    let best = this.idx;
    let bd = Infinity;
    for (let j = this.idx; j < Math.min(r.length, this.idx + window); j++) {
      const d = (r[j].x - x) * (r[j].x - x) + (r[j].y - y) * (r[j].y - y);
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    this.idx = best;
    this.dev = Math.sqrt(bd);
  }
  /** 0..1 */
  get progress(): number {
    return this.route.length > 1 ? this.idx / (this.route.length - 1) : 1;
  }
  /** Điểm trên lộ trình cách điểm hiện tại khoảng `ahead` mét về phía trước (để camera nhìn trước vào khúc cua). */
  pointAhead(ahead: number, step = 0.5): Pt {
    const r = this.route;
    return r[Math.min(r.length - 1, this.idx + Math.max(1, Math.round(ahead / step)))];
  }
}

/** Khe hở (m) giữa bánh xe và mép vạch gần nhất ở BÊN TRÁI / BÊN PHẢI xe (Infinity = không có vạch gần) + điểm vạch đó. */
export function lineClearance(
  course: Course,
  wheels: Pt[],
  heading: number,
  within = 1.5,
): { left: number; right: number; leftAt: Pt | null; rightAt: Pt | null } {
  const hx = Math.sin(heading);
  const hy = Math.cos(heading);
  const out = { left: Infinity, right: Infinity, leftAt: null as Pt | null, rightAt: null as Pt | null };
  const pad = course.lineHalf + course.tireHalf;
  for (const w of wheels)
    for (const sg of course.segments) {
      const dx = sg.bx - sg.ax;
      const dy = sg.by - sg.ay;
      const len2 = dx * dx + dy * dy;
      const t = len2 > 0 ? clamp(((w.x - sg.ax) * dx + (w.y - sg.ay) * dy) / len2, 0, 1) : 0;
      const px = sg.ax + t * dx - w.x;
      const py = sg.ay + t * dy - w.y;
      const d = Math.sqrt(px * px + py * py);
      if (d > within) continue;
      const gap = Math.max(0, d - pad);
      const at = { x: w.x + px, y: w.y + py };
      // vạch ở bên phải xe nếu tích có hướng (hướng xe × vector tới vạch) âm
      if (hx * py - hy * px < 0) {
        if (gap < out.right) {
          out.right = gap;
          out.rightAt = at;
        }
      } else if (gap < out.left) {
        out.left = gap;
        out.leftAt = at;
      }
    }
  return out;
}
