// Vẽ sân nhìn từ trên xuống (đặc tả mục 3: 2D cho điện thoại yếu / máy phòng tin học cũ). Camera bám theo xe,
// thu phóng nhẹ, tuỳ chọn "xoay theo xe". Khi ngoái đầu: camera lùi ra sau và tô vùng quan sát phía sau.
import { PHYSICS } from "./config";
import type { Course } from "./course";
import type { SaSession } from "./session";
import type { ThumbSide, TouchAdapter } from "./touch";

export interface ViewOptions {
  headingUp: boolean;
  zoom: number;
  reducedMotion: boolean;
}

const C = {
  grass: "#A9CF8A",
  asphalt: "#5E6571",
  lane: "#4F5560",
  line: "#F8F8F2",
  start: "#FFC20E",
  bump: "#3F444D",
  bumpDot: "#FFC20E",
  body: "#1F2A44",
  bodyTop: "#FFC20E",
  helmet: "#E5383B",
  lamp: "#FFB000",
  look: "rgba(255,194,14,0.28)",
  warn: "rgba(229,56,59,0.18)",
};

/** Camera mượt (lùi ra sau khi ngoái đầu) – trạng thái hình ảnh, không thuộc mô phỏng. */
export class Camera {
  back = 0;
  update(target: number, dt: number, reduced: boolean) {
    const k = reduced ? 1 : Math.min(1, dt * 6);
    this.back += (target - this.back) * k;
  }
}

function drawCourse(ctx: CanvasRenderingContext2D, course: Course) {
  const p = course.pavement;
  ctx.fillStyle = C.asphalt;
  ctx.fillRect(p.minX, p.minY, p.maxX - p.minX, p.maxY - p.minY);
  for (const s of course.surfaces) {
    if (s.kind === "rect") {
      const r = s.rect;
      ctx.fillStyle = s.bumps ? C.bump : C.lane;
      ctx.fillRect(r.minX, r.minY, r.maxX - r.minX, r.maxY - r.minY);
      if (s.bumps) {
        ctx.fillStyle = C.bumpDot;
        for (let y = r.minY + 0.3; y < r.maxY; y += 0.6)
          for (let x = r.minX + 0.2; x < r.maxX; x += 0.4) {
            ctx.beginPath();
            ctx.arc(x + (Math.round(y / 0.6) % 2) * 0.2, y, 0.05, 0, Math.PI * 2);
            ctx.fill();
          }
      }
    } else {
      ctx.fillStyle = C.lane;
      ctx.beginPath();
      ctx.arc(s.cx, s.cy, s.r1, 0, Math.PI * 2);
      ctx.arc(s.cx, s.cy, s.r0, 0, Math.PI * 2, true);
      ctx.fill("evenodd");
    }
  }
  const st = course.start;
  ctx.strokeStyle = C.start;
  ctx.lineWidth = 0.12;
  ctx.setLineDash([0.4, 0.25]);
  ctx.strokeRect(st.minX, st.minY, st.maxX - st.minX, st.maxY - st.minY);
  ctx.setLineDash([]);
  ctx.strokeStyle = C.line;
  ctx.lineWidth = course.lineHalf * 2;
  ctx.lineCap = "butt";
  for (const pl of course.lines) {
    ctx.beginPath();
    pl.forEach((pt, i) => (i ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y)));
    ctx.stroke();
  }
}

function drawBike(ctx: CanvasRenderingContext2D, s: SaSession, view: ViewOptions) {
  const b = s.bike;
  const L = PHYSICS.wheelbase;
  const blink = s.t % 0.66 < 0.33;
  const sway = view.reducedMotion ? 0 : b.risk * 0.12 * Math.sin(s.t * 9);
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(-b.heading);
  ctx.translate(sway, 0);
  if (b.fallen) ctx.rotate(1.2);

  // vùng quan sát khi ngoái đầu
  const look = s.looking;
  if (look) {
    const side = look === "left" ? -1 : 1;
    ctx.fillStyle = C.look;
    ctx.beginPath();
    ctx.moveTo(0, 0.6);
    for (let a = 100; a <= 175; a += 5) {
      const r = (a * Math.PI) / 180;
      ctx.lineTo(side * 9 * Math.sin(r), 0.6 + 9 * Math.cos(r));
    }
    ctx.closePath();
    ctx.fill();
  }
  // còi
  if (s.horn) {
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.lineWidth = 0.06;
    for (const r of [0.5, 0.8, 1.1]) {
      ctx.beginPath();
      ctx.arc(0, L + 0.3, r, Math.PI / 2 - 0.5, Math.PI / 2 + 0.5);
      ctx.stroke();
    }
  }
  // bánh sau, thân, bánh trước (xoay theo tay lái)
  ctx.fillStyle = "#111";
  ctx.fillRect(-0.05, -0.28, 0.1, 0.56);
  ctx.fillStyle = C.body;
  ctx.beginPath();
  ctx.roundRect(-0.3, -0.35, 0.6, 1.75, 0.25);
  ctx.fill();
  ctx.fillStyle = C.bodyTop;
  ctx.beginPath();
  ctx.roundRect(-0.2, -0.2, 0.4, 0.75, 0.15);
  ctx.fill();
  ctx.save();
  ctx.translate(0, L);
  ctx.rotate(-b.steer);
  ctx.fillStyle = "#111";
  ctx.fillRect(-0.05, -0.28, 0.1, 0.56);
  ctx.strokeStyle = "#D6DAE0";
  ctx.lineWidth = 0.07;
  ctx.beginPath();
  ctx.moveTo(-0.38, -0.22);
  ctx.lineTo(0.38, -0.22);
  ctx.stroke();
  ctx.restore();
  // người lái (đầu quay sang bên khi ngoái)
  ctx.fillStyle = "#2B3A5C";
  ctx.beginPath();
  ctx.ellipse(0, 0.55, 0.3, 0.17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = C.helmet;
  ctx.beginPath();
  ctx.arc(look === "left" ? -0.08 : look === "right" ? 0.08 : 0, look ? 0.5 : 0.62, 0.15, 0, Math.PI * 2);
  ctx.fill();
  // đèn xi nhan
  if (s.signal !== "off" && blink) {
    const x = s.signal === "left" ? -0.32 : 0.32;
    ctx.fillStyle = C.lamp;
    for (const y of [-0.3, 1.35]) {
      ctx.beginPath();
      ctx.arc(x, y, 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Vẽ một khung hình. w, h: kích thước CSS px; dpr: tỉ lệ điểm ảnh. */
export function drawFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  dpr: number,
  s: SaSession,
  cam: Camera,
  view: ViewOptions,
  labels: { text: string; x: number; y: number }[],
): void {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = C.grass;
  ctx.fillRect(0, 0, w, h);
  const ppm = (Math.min(w, h * 1.4) / 11) * view.zoom;
  const b = s.bike;
  const back = cam.back;
  ctx.save();
  ctx.translate(w / 2, h * 0.6);
  ctx.scale(ppm, -ppm);
  if (view.headingUp) ctx.rotate(b.heading);
  // lùi camera về phía sau xe khi ngoái đầu (theo hướng xe)
  ctx.translate(-(b.x - back * Math.sin(b.heading)), -(b.y - back * Math.cos(b.heading)));
  drawCourse(ctx, s.course);
  drawBike(ctx, s, view);
  const m = ctx.getTransform();
  ctx.restore();

  // nhãn chữ không xoay theo camera
  ctx.font = "bold 13px 'Be Vietnam Pro', Arial, sans-serif";
  ctx.textAlign = "center";
  for (const l of labels) {
    const p = m.transformPoint(new DOMPoint(l.x, l.y));
    const x = p.x / dpr;
    const y = p.y / dpr;
    if (x < -80 || x > w + 80 || y < -20 || y > h + 20) continue;
    ctx.fillStyle = "rgba(31,42,68,0.75)";
    const tw = ctx.measureText(l.text).width + 12;
    ctx.beginPath();
    ctx.roundRect(x - tw / 2, y - 11, tw, 20, 8);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText(l.text, x, y + 4);
  }
}

const INTENT_COLOR = { throttle: "#2BA84A", brake: "#E5383B", signal: "#FFB000", horn: "#1E6FD9", look: "#FFC20E" };

/** Hai tay nắm ảo dưới ngón cái (màn hình cảm ứng). */
export function drawTouchGrips(ctx: CanvasRenderingContext2D, w: number, h: number, t: TouchAdapter): void {
  for (const side of ["left", "right"] as ThumbSide[]) {
    const th = t.thumbs[side];
    const r = t.range;
    const ax = th ? th.ax : side === "left" ? w * 0.13 : w * 0.87;
    const ay = th ? th.ay : h * 0.62;
    ctx.lineWidth = 3;
    ctx.strokeStyle = th ? "rgba(255,194,14,0.95)" : "rgba(255,255,255,0.7)";
    ctx.fillStyle = th ? "rgba(255,194,14,0.18)" : "rgba(31,42,68,0.25)";
    ctx.beginPath();
    ctx.arc(ax, ay, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!th) {
      ctx.fillStyle = "#fff";
      ctx.font = "bold 13px 'Be Vietnam Pro', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(side === "left" ? "Đặt ngón cái trái" : "Đặt ngón cái phải", ax, ay + 4);
      continue;
    }
    const it = t.intent(side);
    const color = it.throttle
      ? INTENT_COLOR.throttle
      : it.frontBrake || it.rearBrake
        ? INTENT_COLOR.brake
        : it.horn
          ? INTENT_COLOR.horn
          : it.swipe
            ? INTENT_COLOR.signal
            : it.look
              ? INTENT_COLOR.look
              : "#FFFFFF";
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(th.x, th.y, 18, 0, Math.PI * 2);
    ctx.fill();
  }
}
