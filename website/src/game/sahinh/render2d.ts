// Vẽ sân 2D (canvas): chế độ "nhìn toàn sân" (cả sân vừa màn hình, hướng bắc lên trên) và BẢN ĐỒ NHỎ ở góc màn hình
// khi chạy 3D. Nhẹ cho máy phòng tin học cũ.
import { PHYSICS } from "./config";
import type { Course, Pt } from "./course";
import type { SaSession } from "./session";

const C = {
  grass: "#A9CF8A",
  asphalt: "#5E6571",
  lane: "#4F5560",
  line: "#F8F8F2",
  obstacle: "#FFC20E",
  start: "#FFC20E",
  finish: "#2BA84A",
  bump: "#3F444D",
  strip: "#8A6A3A",
  route: "rgba(255,194,14,0.85)",
  body: "#1F2A44",
  bodyTop: "#E63946",
  helmet: "#F5F5F0",
  lamp: "#FFB000",
  look: "rgba(255,194,14,0.3)",
};

/** Ma trận "vừa khung" cho cả mặt sân. */
function fit(course: Course, w: number, h: number, margin = 0.04) {
  const p = course.pavement;
  const W = p.maxX - p.minX;
  const H = p.maxY - p.minY;
  const k = Math.min((w * (1 - 2 * margin)) / W, (h * (1 - 2 * margin)) / H);
  return { k, ox: w / 2 - ((p.minX + p.maxX) / 2) * k, oy: h / 2 + ((p.minY + p.maxY) / 2) * k };
}

function polyline(ctx: CanvasRenderingContext2D, pl: Pt[]) {
  ctx.beginPath();
  pl.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
  ctx.stroke();
}

function drawCourse(ctx: CanvasRenderingContext2D, course: Course, detail: boolean) {
  const p = course.pavement;
  ctx.fillStyle = C.asphalt;
  ctx.fillRect(p.minX, p.minY, p.maxX - p.minX, p.maxY - p.minY);
  for (const s of course.surfaces) {
    if (s.kind === "rect") {
      const r = s.rect;
      ctx.fillStyle = s.bumps ? C.bump : C.lane;
      ctx.fillRect(r.minX, r.minY, r.maxX - r.minX, r.maxY - r.minY);
    } else {
      ctx.fillStyle = C.lane;
      ctx.beginPath();
      ctx.arc(s.cx, s.cy, s.r1, 0, Math.PI * 2);
      ctx.arc(s.cx, s.cy, s.r0, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
    }
  }
  ctx.fillStyle = C.strip;
  for (const r of course.bumpStrips) ctx.fillRect(r.minX, r.minY, r.maxX - r.minX, r.maxY - r.minY);

  const st = course.start;
  const fi = course.finish;
  ctx.lineWidth = 0.12;
  ctx.setLineDash([0.4, 0.25]);
  ctx.strokeStyle = C.start;
  ctx.strokeRect(st.minX, st.minY, st.maxX - st.minX, st.maxY - st.minY);
  ctx.strokeStyle = C.finish;
  ctx.strokeRect(fi.minX, fi.minY, fi.maxX - fi.minX, fi.maxY - fi.minY);
  ctx.setLineDash([]);

  if (detail) {
    ctx.strokeStyle = C.route;
    ctx.lineWidth = 0.07;
    ctx.setLineDash([0.35, 0.3]);
    polyline(ctx, course.route);
    ctx.setLineDash([]);
    // mũi tên chỉ hướng dọc lộ trình
    ctx.fillStyle = C.route;
    let acc = 0;
    for (let i = 1; i < course.route.length; i++) {
      const a = course.route[i - 1];
      const b = course.route[i];
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      acc += d;
      if (acc < 2.2 || d < 1e-6) continue;
      acc = 0;
      const ang = Math.atan2(b.y - a.y, b.x - a.x);
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(0.28, 0);
      ctx.lineTo(-0.16, 0.18);
      ctx.lineTo(-0.16, -0.18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.lineCap = "butt";
  ctx.strokeStyle = C.line;
  ctx.lineWidth = Math.max(course.lineHalf * 2, detail ? 0 : 0.18);
  for (const pl of course.lines) polyline(ctx, pl);
  ctx.strokeStyle = C.obstacle;
  ctx.lineWidth = detail ? 0.14 : 0.25;
  for (const pl of course.obstacles) polyline(ctx, pl);
  ctx.strokeStyle = C.finish;
  ctx.lineWidth = 0.18;
  for (const pl of course.marks) polyline(ctx, pl);
}

function drawBike(ctx: CanvasRenderingContext2D, s: SaSession, scale: number) {
  const b = s.bike;
  const L = PHYSICS.wheelbase;
  const blink = s.t % 0.66 < 0.33;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(-b.heading);
  ctx.scale(scale, scale);
  if (b.fallen) ctx.rotate(1.2);
  const look = s.looking;
  if (look) {
    const side = look === "left" ? -1 : 1;
    ctx.fillStyle = C.look;
    ctx.beginPath();
    ctx.moveTo(0, 0.6);
    for (let a = 100; a <= 175; a += 5) {
      const r = (a * Math.PI) / 180;
      ctx.lineTo(side * 7 * Math.sin(r), 0.6 + 7 * Math.cos(r));
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#111";
  ctx.fillRect(-0.06, -0.28, 0.12, 0.56);
  ctx.fillStyle = C.body;
  ctx.beginPath();
  ctx.roundRect(-0.3, -0.35, 0.6, 1.75, 0.25);
  ctx.fill();
  ctx.fillStyle = C.bodyTop;
  ctx.beginPath();
  ctx.roundRect(-0.22, -0.2, 0.44, 0.8, 0.15);
  ctx.fill();
  ctx.save();
  ctx.translate(0, L);
  ctx.rotate(-b.lean * 0.5); // bánh trước quay theo độ nghiêng (minh hoạ)
  ctx.fillStyle = "#111";
  ctx.fillRect(-0.06, -0.28, 0.12, 0.56);
  ctx.restore();
  ctx.fillStyle = C.helmet;
  ctx.beginPath();
  ctx.arc(look === "left" ? -0.08 : look === "right" ? 0.08 : 0, 0.6, 0.17, 0, Math.PI * 2);
  ctx.fill();
  if (s.signal !== "off" && blink) {
    const x = s.signal === "left" ? -0.34 : 0.34;
    ctx.fillStyle = C.lamp;
    for (const y of [-0.3, 1.35]) {
      ctx.beginPath();
      ctx.arc(x, y, 0.11, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Nhìn toàn sân (chế độ 2D). w, h: kích thước CSS px; dpr: tỉ lệ điểm ảnh. */
export function drawOverview(ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number, s: SaSession, ideal = false): void {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = C.grass;
  ctx.fillRect(0, 0, w, h);
  const f = fit(s.course, w, h);
  ctx.save();
  ctx.translate(f.ox, f.oy);
  ctx.scale(f.k, -f.k);
  drawCourse(ctx, s.course, true);
  if (ideal) {
    // vệt đường lý tưởng (mức Làm quen) – vẽ sau mặt sân để không bị che
    ctx.strokeStyle = "rgba(43,168,74,0.55)";
    ctx.lineWidth = 0.32;
    ctx.lineJoin = "round";
    polyline(ctx, s.course.route);
  }
  // xe phóng to một chút cho dễ thấy trên màn nhỏ
  drawBike(ctx, s, Math.max(1, 28 / (f.k * 1.9)));
  ctx.restore();
  ctx.font = "bold 13px 'Be Vietnam Pro', Arial, sans-serif";
  ctx.textAlign = "center";
  for (const l of s.course.labels) {
    const x = f.ox + l.x * f.k;
    const y = f.oy - l.y * f.k;
    const tw = ctx.measureText(l.text).width + 12;
    ctx.fillStyle = "rgba(31,42,68,0.8)";
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, y - 11, tw, 20, 8);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(l.text, x, y + 4);
  }
}

/** Bản đồ nhỏ góc màn hình khi chạy 3D. */
export function drawMinimap(ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number, s: SaSession): void {
  drawTrackMap(ctx, w, h, dpr, s.course, s.bike);
}

/** Bản đồ sân + xe (dùng chung bản đồ nhỏ và màn hình giám khảo); marks: chỗ phạm lỗi (chấm đỏ). */
export function drawTrackMap(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  course: Course,
  b: { x: number; y: number; heading: number },
  marks: Pt[] = [],
): void {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const f = fit(course, w, h, 0.02);
  ctx.save();
  ctx.translate(f.ox, f.oy);
  ctx.scale(f.k, -f.k);
  ctx.globalAlpha = 0.92;
  drawCourse(ctx, course, false);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = C.route;
  ctx.lineWidth = 0.25;
  ctx.setLineDash([0.6, 0.5]);
  polyline(ctx, course.route);
  ctx.setLineDash([]);
  for (const m of marks) {
    ctx.fillStyle = "rgba(229,56,59,0.85)";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 0.12;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.translate(b.x, b.y);
  ctx.rotate(-b.heading);
  ctx.fillStyle = "#E5383B";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 0.25;
  ctx.beginPath();
  ctx.moveTo(0, 1.6);
  ctx.lineTo(0.9, -0.8);
  ctx.lineTo(-0.9, -0.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
