// VẼ BIỂN QCVN 41:2024 lên canvas 2D (dùng cho mặt biển 3D và hình biển trong lời giải thích). Không tải ảnh ngoài.
// Quy cách lấy từ Điều 11 (nhóm biển: hình dạng, màu nền, viền, màu hình vẽ) và Bảng 1 (kích thước hệ số 1, mm):
//  - biển tròn D = 700, viền đỏ B = 100, vạch đỏ A = 50 (vạch chéo 45°);
//  - biển bát giác (R.122) D = 600, viền trắng 30;
//  - biển tam giác cạnh L = 700, viền đỏ 50, bán kính lượn góc 35.
// Hình vẽ bên trong (mũi tên, ngã ba, người đi bộ…) vẽ theo hình mẫu ở Phụ lục B–E nhưng ĐƠN GIẢN HOÁ – không thay hình
// mẫu chi tiết ở Phụ lục M (thông số thiết kế từng biển).
import type { SignCode } from "./qcvn41";

export const SIGN_COLORS = {
  red: "#D7262B",
  yellow: "#FFD200",
  blue: "#0058A9",
  black: "#111111",
  white: "#FFFFFF",
} as const;
const { red: RED, yellow: YELLOW, blue: BLUE, black: BLACK, white: WHITE } = SIGN_COLORS;

export type SignShape = "circle" | "triangle" | "triangle-down" | "octagon" | "diamond" | "square";

export const SHAPE_OF: Record<SignCode, SignShape> = {
  "P.101": "circle",
  "P.102": "circle",
  "P.123a": "circle",
  "P.123b": "circle",
  "P.124a": "circle",
  "P.130": "circle",
  "P.131a": "circle",
  "P.132": "circle",
  "W.201a": "triangle",
  "W.201b": "triangle",
  "W.203b": "triangle",
  "W.203c": "triangle",
  "W.204": "triangle",
  "W.205a": "triangle",
  "W.205b": "triangle",
  "W.205c": "triangle",
  "W.205d": "triangle",
  "W.207b": "triangle",
  "W.207c": "triangle",
  "W.208": "triangle-down",
  "W.209": "triangle",
  "W.224": "triangle",
  "W.225": "triangle",
  "R.122": "octagon",
  "R.301a": "circle",
  "R.301d": "circle",
  "R.301e": "circle",
  "I.401": "diamond",
  "I.402": "diamond",
  "I.406": "square",
  "I.407a": "square",
  "I.408": "square",
  "P.110a": "circle",
  "P.112": "circle",
  "P.103a": "circle",
  "P.104": "circle",
  "P.105": "circle",
  "P.106a": "circle",
  "P.107": "circle",
  "P.107a": "circle",
  "P.108a": "circle",
  "P.111a": "circle",
  "P.111d": "circle",
  "W.206": "triangle",
  "W.210": "triangle",
  "W.211": "triangle",
  "W.212": "triangle",
  "W.216a": "triangle",
  "W.216b": "triangle",
  "W.217": "triangle",
  "W.219": "triangle",
  "W.220": "triangle",
  "W.221a": "triangle",
  "W.222a": "triangle",
  "W.226": "triangle",
  "W.227": "triangle",
  "W.228a": "triangle",
  "W.228b": "triangle",
  "W.228d": "triangle",
  "W.230": "triangle",
  "R.302a": "circle",
  "R.303": "circle",
  "R.305": "circle",
  // R.420 / R.421 là biển chữ nhật nằm ngang – vẽ trong ô vuông (minh hoạ)
  "R.420": "square",
  "R.421": "square",
  "I.423a": "square",
  "I.424a": "square",
  "I.424c": "square",
  "I.434a": "square",
};

/** Cạnh / đường kính của biển hệ số 1 (m) theo Bảng 1 – để đặt biển 3D đúng cỡ. */
export function signSizeM(code: SignCode, factor = 1): number {
  // biển chỉ dẫn hình thoi / vuông: lấy cạnh 700 như biển tròn (Bảng 1 không ghi riêng – minh hoạ)
  return ((SHAPE_OF[code] === "octagon" ? 600 : 700) / 1000) * factor;
}

type Pt = readonly [number, number];

/** Đường viền ngoài của hình biển trong ô vuông n × n (dùng cả cho mặt sau màu tôn). */
export function outlinePath(ctx: CanvasRenderingContext2D, shape: SignShape, n: number, inset = 0) {
  const c = n / 2;
  ctx.beginPath();
  if (shape === "circle") ctx.arc(c, c, c * 0.98 - inset, 0, Math.PI * 2);
  else if (shape === "octagon") {
    const r = (c * 0.98 - inset) / Math.cos(Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const a = Math.PI / 8 + (i * Math.PI) / 4;
      const x = c + r * Math.cos(a);
      const y = c + r * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  } else if (shape === "diamond") {
    const r = c * 0.98 - inset * Math.SQRT2;
    ctx.moveTo(c, c - r);
    ctx.lineTo(c + r, c);
    ctx.lineTo(c, c + r);
    ctx.lineTo(c - r, c);
    ctx.closePath();
  } else if (shape === "square") {
    const m = n * 0.04 + inset;
    roundRect(ctx, m, m, n - 2 * m, n - 2 * m, n * 0.04);
  } else {
    // tam giác đều cạnh L, góc lượn bán kính L·35/700 (Bảng 1)
    const tri = triangle(n, shape === "triangle-down", inset);
    roundPoly(ctx, tri, (n * 0.98 * 35) / 700);
  }
}

/** Tam giác đều cạnh 0,98·n đặt giữa ô; `inset` lùi đều ba cạnh vào trong (giữ nguyên tâm nội tiếp) – để vẽ viền. */
function triangle(n: number, down: boolean, inset: number): Pt[] {
  const h0 = (n * 0.98 * Math.sqrt(3)) / 2;
  const yc = (n - h0) / 2 + (2 * h0) / 3;
  const L = n * 0.98 - inset * 2 * Math.sqrt(3);
  const h = (L * Math.sqrt(3)) / 2;
  const cx = n / 2;
  const top = yc - (2 * h) / 3;
  const base = yc + h / 3;
  const f = (y: number) => (down ? n - y : y);
  return down
    ? [
        [cx - L / 2, f(base)],
        [cx + L / 2, f(base)],
        [cx, f(top)],
      ]
    : [
        [cx, top],
        [cx + L / 2, base],
        [cx - L / 2, base],
      ];
}

function roundPoly(ctx: CanvasRenderingContext2D, pts: Pt[], r: number) {
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i + n - 1) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const a = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]);
    const b = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const s: Pt = [p1[0] + ((p0[0] - p1[0]) * r * 1.7) / a, p1[1] + ((p0[1] - p1[1]) * r * 1.7) / a];
    const e: Pt = [p1[0] + ((p2[0] - p1[0]) * r * 1.7) / b, p1[1] + ((p2[1] - p1[1]) * r * 1.7) / b];
    if (i === 0) ctx.moveTo(s[0], s[1]);
    else ctx.lineTo(s[0], s[1]);
    ctx.quadraticCurveTo(p1[0], p1[1], e[0], e[1]);
  }
  ctx.closePath();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Đường gấp khúc dày + đầu mũi tên tam giác ở điểm cuối (toạ độ theo tỉ lệ ô 0…1). */
function arrow(ctx: CanvasRenderingContext2D, n: number, pts: Pt[], w: number, color: string, head = 2.4) {
  const P = pts.map(([x, y]) => [x * n, y * n] as const);
  const W = w * n;
  const [ax, ay] = P[P.length - 2];
  const [bx, by] = P[P.length - 1];
  const d = Math.hypot(bx - ax, by - ay);
  const ux = (bx - ax) / d;
  const uy = (by - ay) / d;
  const hl = W * head * 0.85;
  // thân dừng ở chân đầu mũi tên
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = W;
  ctx.lineCap = "butt";
  ctx.lineJoin = "round";
  ctx.beginPath();
  P.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : i === P.length - 1 ? ctx.lineTo(x - ux * hl, y - uy * hl) : ctx.lineTo(x, y)));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx - ux * hl - (uy * (W * head)) / 2, by - uy * hl + (ux * (W * head)) / 2);
  ctx.lineTo(bx - ux * hl + (uy * (W * head)) / 2, by - uy * hl - (ux * (W * head)) / 2);
  ctx.closePath();
  ctx.fill();
}

function poly(ctx: CanvasRenderingContext2D, n: number, pts: Pt[], w: number, color: string, cap: CanvasLineCap = "butt") {
  ctx.strokeStyle = color;
  ctx.lineWidth = w * n;
  ctx.lineCap = cap;
  ctx.lineJoin = "round";
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * n, y * n) : ctx.lineTo(x * n, y * n)));
  ctx.stroke();
}

function disc(ctx: CanvasRenderingContext2D, n: number, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x * n, y * n, r * n, 0, Math.PI * 2);
  ctx.fill();
}

/** Đa giác tô kín (toạ độ theo tỉ lệ ô 0…1). */
function fillPoly(ctx: CanvasRenderingContext2D, n: number, pts: Pt[], color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x * n, y * n) : ctx.lineTo(x * n, y * n)));
  ctx.closePath();
  ctx.fill();
}

/** Xe đạp nhìn ngang, giữa hai trục bánh tại (x, y), bán kính bánh r. */
function bicycle(ctx: CanvasRenderingContext2D, n: number, x: number, y: number, r: number, color: string = BLACK) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = n * r * 0.28;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const d = r * 1.35;
  for (const cx of [x - d, x + d]) {
    ctx.beginPath();
    ctx.arc(cx * n, y * n, r * n, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo((x - d) * n, y * n);
  ctx.lineTo((x - 0.1 * r) * n, y * n);
  ctx.lineTo((x + d * 0.75) * n, (y - r * 1.05) * n);
  ctx.lineTo((x - d * 0.35) * n, (y - r * 1.05) * n);
  ctx.lineTo((x - d) * n, y * n);
  ctx.moveTo((x - 0.1 * r) * n, y * n);
  ctx.lineTo((x - d * 0.45) * n, (y - r * 1.35) * n);
  ctx.moveTo((x + d) * n, y * n);
  ctx.lineTo((x + d * 0.7) * n, (y - r * 1.45) * n);
  ctx.stroke();
  ctx.restore();
}

/** Ba mũi tên cong quanh tâm (x, y), chạy ngược chiều kim đồng hồ (vòng xuyến). */
function ringArrows(ctx: CanvasRenderingContext2D, n: number, x: number, y: number, r: number, w: number, color: string) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w * n;
  ctx.lineCap = "butt";
  for (let i = 0; i < 3; i++) {
    const a0 = (i * 2 * Math.PI) / 3 + 0.35;
    const a1 = a0 + 1.35;
    ctx.beginPath();
    ctx.arc(x * n, y * n, r * n, -a0, -a1, true);
    ctx.stroke();
    // đầu mũi tên ở cuối cung, hướng theo tiếp tuyến
    const cx = Math.cos(-a1);
    const sy = Math.sin(-a1);
    const hx = x + r * cx;
    const hy = y + r * sy;
    const L = w * 1.1;
    fillPoly(
      ctx,
      n,
      [
        [hx + cx * L, hy + sy * L],
        [hx - cx * L, hy - sy * L],
        [hx + sy * L * 1.6, hy - cx * L * 1.6],
      ],
      color,
    );
  }
}

/** Người đi bộ (hình đen), hông tại (x, y), cao ~ k ô. */
function walker(ctx: CanvasRenderingContext2D, n: number, x: number, y: number, k: number, stride = 1, color: string = BLACK) {
  const s = k * n;
  ctx.save();
  ctx.translate(x * n, y * n);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = s * 0.13;
  ctx.beginPath();
  ctx.arc(s * 0.06, -s * 0.62, s * 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(s * 0.04, -s * 0.46);
  ctx.lineTo(0, 0);
  ctx.lineTo(-s * 0.2 * stride, s * 0.36);
  ctx.moveTo(0, 0);
  ctx.lineTo(s * 0.12, s * 0.16);
  ctx.lineTo(s * 0.2 * stride, s * 0.36);
  ctx.moveTo(s * 0.02, -s * 0.38);
  ctx.lineTo(-s * 0.18, -s * 0.18);
  ctx.moveTo(s * 0.02, -s * 0.38);
  ctx.lineTo(s * 0.2, -s * 0.2);
  ctx.stroke();
  ctx.restore();
}

/** Hình xe màu đen trong biển cấm theo loại xe (Hình B.3–B.11), toạ độ theo tỉ lệ ô 0…1 quanh (cx, cy), cỡ k. */
type VehIcon = "car-front" | "car" | "motorbike" | "truck" | "bus" | "semi" | "moped" | "cyclo";
function vehIcon(ctx: CanvasRenderingContext2D, n: number, kind: VehIcon, cx: number, cy: number, k: number) {
  const X = (x: number) => (cx + x * k) * n;
  const Y = (y: number) => (cy + y * k) * n;
  const wheel = (x: number, y: number, r: number, hollow = false) => {
    ctx.beginPath();
    ctx.arc(X(x), Y(y), r * k * n, 0, Math.PI * 2);
    if (hollow) {
      ctx.lineWidth = r * 0.35 * k * n;
      ctx.stroke();
    } else ctx.fill();
  };
  const rect = (x: number, y: number, w: number, h: number) => ctx.fillRect(X(x), Y(y), w * k * n, h * k * n);
  ctx.save();
  ctx.fillStyle = BLACK;
  ctx.strokeStyle = BLACK;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  switch (kind) {
    case "car-front": {
      // ô tô nhìn chính diện (Hình B.3a)
      ctx.beginPath();
      ctx.moveTo(X(-0.32), Y(-0.05));
      ctx.lineTo(X(-0.24), Y(-0.32));
      ctx.lineTo(X(0.24), Y(-0.32));
      ctx.lineTo(X(0.32), Y(-0.05));
      ctx.closePath();
      ctx.fill();
      rect(-0.42, -0.08, 0.84, 0.3);
      rect(-0.38, 0.2, 0.16, 0.14);
      rect(0.22, 0.2, 0.16, 0.14);
      ctx.fillStyle = WHITE;
      ctx.fillRect(X(-0.2), Y(-0.27), 0.4 * k * n, 0.17 * k * n);
      wheel(-0.28, 0.06, 0.06);
      wheel(0.28, 0.06, 0.06);
      break;
    }
    case "car": {
      ctx.beginPath();
      ctx.moveTo(X(-0.45), Y(0.08));
      ctx.lineTo(X(-0.45), Y(-0.08));
      ctx.lineTo(X(-0.25), Y(-0.1));
      ctx.lineTo(X(-0.14), Y(-0.28));
      ctx.lineTo(X(0.16), Y(-0.28));
      ctx.lineTo(X(0.3), Y(-0.1));
      ctx.lineTo(X(0.45), Y(-0.06));
      ctx.lineTo(X(0.45), Y(0.08));
      ctx.closePath();
      ctx.fill();
      wheel(-0.26, 0.1, 0.1);
      wheel(0.26, 0.1, 0.1);
      break;
    }
    case "truck": {
      rect(-0.5, -0.32, 0.66, 0.38); // thùng
      ctx.beginPath(); // cabin phía trước (phải)
      ctx.moveTo(X(0.2), Y(0.06));
      ctx.lineTo(X(0.2), Y(-0.22));
      ctx.lineTo(X(0.38), Y(-0.22));
      ctx.lineTo(X(0.5), Y(-0.06));
      ctx.lineTo(X(0.5), Y(0.06));
      ctx.closePath();
      ctx.fill();
      rect(-0.5, 0.04, 1.0, 0.07);
      wheel(-0.32, 0.14, 0.1);
      wheel(0.32, 0.14, 0.1);
      break;
    }
    case "semi": {
      rect(-0.55, -0.3, 0.72, 0.34); // sơ-mi rơ-moóc
      ctx.beginPath(); // đầu kéo
      ctx.moveTo(X(0.22), Y(0.08));
      ctx.lineTo(X(0.22), Y(-0.22));
      ctx.lineTo(X(0.42), Y(-0.22));
      ctx.lineTo(X(0.55), Y(-0.06));
      ctx.lineTo(X(0.55), Y(0.08));
      ctx.closePath();
      ctx.fill();
      rect(-0.55, 0.04, 1.1, 0.06);
      wheel(-0.4, 0.13, 0.09);
      wheel(-0.2, 0.13, 0.09);
      wheel(0.4, 0.13, 0.09);
      break;
    }
    case "bus": {
      ctx.beginPath();
      ctx.moveTo(X(-0.55), Y(0.08));
      ctx.lineTo(X(-0.55), Y(-0.24));
      ctx.lineTo(X(0.48), Y(-0.24));
      ctx.lineTo(X(0.55), Y(-0.12));
      ctx.lineTo(X(0.55), Y(0.08));
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = WHITE;
      for (let i = 0; i < 6; i++) ctx.fillRect(X(-0.48 + i * 0.16), Y(-0.19), 0.12 * k * n, 0.1 * k * n);
      ctx.fillStyle = BLACK;
      wheel(-0.32, 0.1, 0.09);
      wheel(0.32, 0.1, 0.09);
      break;
    }
    case "motorbike":
    case "moped": {
      const big = kind === "motorbike";
      ctx.lineWidth = 0.06 * k * n;
      // xe máy (Hình B.4): bánh đặc, thân dày; xe gắn máy (Hình B.11a): bánh rỗng, nhỏ
      wheel(-0.32, 0.12, big ? 0.16 : 0.15, !big);
      wheel(0.32, 0.12, big ? 0.16 : 0.15, !big);
      if (big) {
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(X(-0.32), Y(0.12), 0.05 * k * n, 0, Math.PI * 2);
        ctx.arc(X(0.32), Y(0.12), 0.05 * k * n, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = BLACK;
        ctx.beginPath(); // bình xăng + thân máy
        ctx.moveTo(X(-0.2), Y(0.06));
        ctx.lineTo(X(-0.1), Y(-0.12));
        ctx.lineTo(X(0.18), Y(-0.14));
        ctx.lineTo(X(0.22), Y(0.0));
        ctx.lineTo(X(0.06), Y(0.12));
        ctx.closePath();
        ctx.fill();
      }
      ctx.beginPath(); // thân xe
      ctx.moveTo(X(-0.32), Y(0.12));
      ctx.lineTo(X(-0.12), Y(-0.06));
      ctx.lineTo(X(0.16), Y(-0.06));
      ctx.lineTo(X(0.32), Y(0.12));
      ctx.moveTo(X(0.16), Y(-0.06));
      ctx.lineTo(X(0.24), Y(-0.24));
      ctx.stroke();
      if (big) {
        // người lái (Hình B.4)
        ctx.beginPath();
        ctx.arc(X(0.02), Y(-0.42), 0.07 * k * n, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 0.1 * k * n;
        ctx.beginPath();
        ctx.moveTo(X(-0.02), Y(-0.32));
        ctx.lineTo(X(-0.06), Y(-0.08));
        ctx.lineTo(X(0.08), Y(0.0));
        ctx.moveTo(X(0.0), Y(-0.28));
        ctx.lineTo(X(0.2), Y(-0.22));
        ctx.stroke();
      } else {
        rect(-0.2, -0.16, 0.24, 0.08); // yên + bàn đạp (Hình B.11a)
        ctx.beginPath();
        ctx.arc(X(-0.04), Y(0.1), 0.05 * k * n, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case "cyclo": {
      // xích lô: ghế phía trước + người đạp phía sau (Hình B.11d)
      ctx.lineWidth = 0.05 * k * n;
      wheel(-0.36, 0.12, 0.12, true);
      wheel(0.34, 0.12, 0.17, true);
      ctx.beginPath();
      ctx.moveTo(X(-0.5), Y(-0.24));
      ctx.quadraticCurveTo(X(-0.3), Y(-0.36), X(-0.12), Y(-0.08));
      ctx.lineTo(X(-0.38), Y(-0.02));
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(X(-0.12), Y(-0.04));
      ctx.lineTo(X(0.34), Y(0.12));
      ctx.moveTo(X(0.16), Y(0.04));
      ctx.lineTo(X(0.22), Y(-0.2));
      ctx.lineTo(X(0.12), Y(-0.24));
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

/** Mặt trước của biển `code` trong ô vuông n × n px (nền trong suốt ngoài hình biển). */
export function drawSign(ctx: CanvasRenderingContext2D, code: SignCode, n: number) {
  const shape = SHAPE_OF[code];
  ctx.clearRect(0, 0, n, n);
  const c = n / 2;
  const R = c * 0.98;

  // ── nền + viền theo nhóm ─────────────────────────────────────────────────────────────────────────────────
  if (code === "P.102") {
    disc(ctx, n, 0.5, 0.5, 0.49, RED);
    ctx.fillStyle = WHITE;
    ctx.fillRect(n * 0.18, n * 0.42, n * 0.64, n * 0.16);
    return;
  }
  if (shape === "circle" && code.startsWith("P.")) {
    const fill = code === "P.130" || code === "P.131a" ? BLUE : WHITE;
    disc(ctx, n, 0.5, 0.5, 0.49, RED);
    // viền B = 100 / D 700 → bán kính trong = 250 / 350 bán kính ngoài
    disc(ctx, n, 0.5, 0.5, 0.49 * (250 / 350), fill);
  } else if (shape === "circle") {
    disc(ctx, n, 0.5, 0.5, 0.49, WHITE);
    disc(ctx, n, 0.5, 0.5, 0.475, BLUE);
  } else if (shape === "triangle" || shape === "triangle-down") {
    outlinePath(ctx, shape, n);
    ctx.fillStyle = RED;
    ctx.fill();
    // viền đỏ 50 / cạnh 700 ≈ 7% cạnh → lùi vào theo pháp tuyến
    outlinePath(ctx, shape, n, n * 0.98 * (50 / 700));
    ctx.fillStyle = YELLOW;
    ctx.fill();
  } else if (shape === "octagon") {
    outlinePath(ctx, shape, n);
    ctx.fillStyle = WHITE;
    ctx.fill();
    outlinePath(ctx, shape, n, n * 0.98 * (30 / 600));
    ctx.fillStyle = RED;
    ctx.fill();
  } else if (shape === "diamond") {
    outlinePath(ctx, shape, n);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = n * 0.012;
    ctx.stroke();
    outlinePath(ctx, shape, n, n * 0.11);
    ctx.fillStyle = YELLOW;
    ctx.fill();
    ctx.strokeStyle = BLACK;
    ctx.lineWidth = n * 0.008;
    ctx.stroke();
  } else if (shape === "square") {
    outlinePath(ctx, shape, n);
    ctx.fillStyle = WHITE;
    ctx.fill();
    outlinePath(ctx, shape, n, n * 0.025);
    ctx.fillStyle = BLUE;
    ctx.fill();
  }

  // ── hình vẽ bên trong ────────────────────────────────────────────────────────────────────────────────────
  const slash = () => {
    // vạch chéo đỏ A = 50 / D 700, 45° từ trên trái xuống dưới phải, nằm trong vòng trong
    const r = R * (250 / 350);
    const k = Math.SQRT1_2 * r;
    ctx.strokeStyle = RED;
    ctx.lineWidth = n * (50 / 700) * 0.98;
    ctx.lineCap = "butt";
    ctx.beginPath();
    ctx.moveTo(c - k, c - k);
    ctx.lineTo(c + k, c + k);
    ctx.stroke();
  };
  const T = 0.075; // độ dày nét hình vẽ (tỉ lệ ô)
  const inner = () => {
    switch (code) {
      case "P.101":
        return;
      case "P.123a":
        arrow(
          ctx,
          n,
          [
            [0.56, 0.78],
            [0.56, 0.44],
            [0.3, 0.44],
          ],
          T,
          BLACK,
        );
        return slash();
      case "P.123b":
        arrow(
          ctx,
          n,
          [
            [0.44, 0.78],
            [0.44, 0.44],
            [0.7, 0.44],
          ],
          T,
          BLACK,
        );
        return slash();
      case "P.124a": {
        // chữ U: lên ở bên phải, vòng qua trái, mũi tên chúc xuống
        ctx.strokeStyle = BLACK;
        ctx.lineWidth = T * n;
        ctx.beginPath();
        ctx.moveTo(0.62 * n, 0.76 * n);
        ctx.lineTo(0.62 * n, 0.44 * n);
        ctx.arc(0.5 * n, 0.44 * n, 0.12 * n, 0, Math.PI, true);
        ctx.lineTo(0.38 * n, 0.52 * n);
        ctx.stroke();
        arrow(
          ctx,
          n,
          [
            [0.38, 0.5],
            [0.38, 0.7],
          ],
          T,
          BLACK,
        );
        return slash();
      }
      case "P.130": {
        const r = R * (250 / 350);
        const k = Math.SQRT1_2 * r;
        ctx.strokeStyle = RED;
        ctx.lineWidth = n * (50 / 700) * 0.98;
        ctx.beginPath();
        ctx.moveTo(c - k, c - k);
        ctx.lineTo(c + k, c + k);
        ctx.moveTo(c + k, c - k);
        ctx.lineTo(c - k, c + k);
        ctx.stroke();
        return;
      }
      case "P.131a":
        return slash();
      case "P.132":
        // mũi tên đen chúc xuống bên trái, mũi tên đỏ đi lên bên phải (Hình B.32)
        arrow(
          ctx,
          n,
          [
            [0.4, 0.24],
            [0.4, 0.78],
          ],
          0.07,
          BLACK,
        );
        arrow(
          ctx,
          n,
          [
            [0.6, 0.76],
            [0.6, 0.22],
          ],
          0.07,
          RED,
        );
        return;
      case "W.201a":
        // đường vòng sang trái
        poly(
          ctx,
          n,
          [
            [0.56, 0.8],
            [0.56, 0.6],
            [0.44, 0.5],
            [0.44, 0.38],
          ],
          T,
          BLACK,
        );
        return;
      case "W.201b":
        poly(
          ctx,
          n,
          [
            [0.44, 0.8],
            [0.44, 0.6],
            [0.56, 0.5],
            [0.56, 0.38],
          ],
          T,
          BLACK,
        );
        return;
      case "W.203b":
        // phía trái thu hẹp: mép trái lấn vào
        poly(
          ctx,
          n,
          [
            [0.38, 0.82],
            [0.38, 0.64],
            [0.46, 0.56],
            [0.46, 0.4],
          ],
          0.06,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.62, 0.82],
            [0.62, 0.4],
          ],
          0.06,
          BLACK,
        );
        return;
      case "W.203c":
        poly(
          ctx,
          n,
          [
            [0.38, 0.82],
            [0.38, 0.4],
          ],
          0.06,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.62, 0.82],
            [0.62, 0.64],
            [0.54, 0.56],
            [0.54, 0.4],
          ],
          0.06,
          BLACK,
        );
        return;
      case "W.204":
        arrow(
          ctx,
          n,
          [
            [0.42, 0.38],
            [0.42, 0.82],
          ],
          0.055,
          BLACK,
        );
        arrow(
          ctx,
          n,
          [
            [0.58, 0.82],
            [0.58, 0.38],
          ],
          0.055,
          BLACK,
        );
        return;
      case "W.205a":
        poly(
          ctx,
          n,
          [
            [0.5, 0.82],
            [0.5, 0.38],
          ],
          0.09,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.3, 0.62],
            [0.7, 0.62],
          ],
          0.09,
          BLACK,
        );
        return;
      case "W.205b":
        poly(
          ctx,
          n,
          [
            [0.44, 0.82],
            [0.44, 0.38],
          ],
          0.09,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.44, 0.62],
            [0.7, 0.62],
          ],
          0.09,
          BLACK,
        );
        return;
      case "W.205c":
        poly(
          ctx,
          n,
          [
            [0.56, 0.82],
            [0.56, 0.38],
          ],
          0.09,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.3, 0.62],
            [0.56, 0.62],
          ],
          0.09,
          BLACK,
        );
        return;
      case "W.205d":
        poly(
          ctx,
          n,
          [
            [0.5, 0.82],
            [0.5, 0.5],
          ],
          0.09,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.28, 0.5],
            [0.72, 0.5],
          ],
          0.09,
          BLACK,
        );
        return;
      case "W.207b":
        // đường chính nét đậm (đi thẳng), đường nhánh nét mảnh bên phải
        poly(
          ctx,
          n,
          [
            [0.47, 0.82],
            [0.47, 0.36],
          ],
          0.11,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.47, 0.62],
            [0.68, 0.62],
          ],
          0.05,
          BLACK,
        );
        return;
      case "W.207c":
        poly(
          ctx,
          n,
          [
            [0.53, 0.82],
            [0.53, 0.36],
          ],
          0.11,
          BLACK,
        );
        poly(
          ctx,
          n,
          [
            [0.32, 0.62],
            [0.53, 0.62],
          ],
          0.05,
          BLACK,
        );
        return;
      case "W.208":
        return;
      case "W.209":
        ctx.fillStyle = BLACK;
        ctx.beginPath();
        roundRect(ctx, 0.43 * n, 0.4 * n, 0.14 * n, 0.4 * n, 0.03 * n);
        ctx.fill();
        disc(ctx, n, 0.5, 0.47, 0.042, RED);
        disc(ctx, n, 0.5, 0.6, 0.042, YELLOW);
        disc(ctx, n, 0.5, 0.73, 0.042, "#1FA34A");
        return;
      case "W.224":
        // người đi bộ trên vạch qua đường
        ctx.fillStyle = BLACK;
        for (let i = 0; i < 4; i++) ctx.fillRect((0.3 + i * 0.11) * n, 0.75 * n, 0.07 * n, 0.06 * n);
        walker(ctx, n, 0.5, 0.58, 0.28);
        return;
      case "W.225":
        walker(ctx, n, 0.42, 0.62, 0.24);
        walker(ctx, n, 0.6, 0.66, 0.2);
        return;
      case "R.122": {
        ctx.fillStyle = WHITE;
        ctx.font = `bold ${Math.round(n * 0.27)}px Arial, Helvetica, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("STOP", c, c + n * 0.01);
        return;
      }
      case "R.301a":
        arrow(
          ctx,
          n,
          [
            [0.5, 0.8],
            [0.5, 0.2],
          ],
          0.09,
          WHITE,
          2.2,
        );
        return;
      case "R.301d":
        arrow(
          ctx,
          n,
          [
            [0.4, 0.8],
            [0.4, 0.38],
            [0.76, 0.38],
          ],
          0.09,
          WHITE,
          2.2,
        );
        return;
      case "R.301e":
        arrow(
          ctx,
          n,
          [
            [0.6, 0.8],
            [0.6, 0.38],
            [0.24, 0.38],
          ],
          0.09,
          WHITE,
          2.2,
        );
        return;
      case "I.401":
        return;
      case "I.402": {
        // dải đen chéo cắt ngang (Hình E.2)
        ctx.save();
        outlinePath(ctx, "diamond", n);
        ctx.clip();
        ctx.strokeStyle = BLACK;
        ctx.lineWidth = n * 0.13;
        ctx.beginPath();
        ctx.moveTo(n * 0.15, n * 0.85);
        ctx.lineTo(n * 0.85, n * 0.15);
        ctx.stroke();
        ctx.restore();
        return;
      }
      case "I.406":
        // mũi tên đỏ chúc xuống bên trái (nhỏ), mũi tên trắng đi lên bên phải (Hình E.6)
        arrow(
          ctx,
          n,
          [
            [0.38, 0.22],
            [0.38, 0.8],
          ],
          0.07,
          RED,
        );
        arrow(
          ctx,
          n,
          [
            [0.62, 0.8],
            [0.62, 0.2],
          ],
          0.07,
          WHITE,
        );
        return;
      case "P.110a":
        bicycle(ctx, n, 0.5, 0.58, 0.11);
        slash();
        return;
      case "P.103a":
        vehIcon(ctx, n, "car-front", 0.5, 0.52, 0.62);
        slash();
        return;
      case "P.104":
        vehIcon(ctx, n, "motorbike", 0.5, 0.6, 0.6);
        slash();
        return;
      case "P.105":
        vehIcon(ctx, n, "car", 0.56, 0.38, 0.34);
        vehIcon(ctx, n, "motorbike", 0.44, 0.68, 0.36);
        slash();
        return;
      case "P.106a":
        vehIcon(ctx, n, "truck", 0.5, 0.54, 0.6);
        slash();
        return;
      case "P.107":
        vehIcon(ctx, n, "bus", 0.58, 0.36, 0.36);
        vehIcon(ctx, n, "truck", 0.42, 0.66, 0.34);
        slash();
        return;
      case "P.107a":
        vehIcon(ctx, n, "bus", 0.5, 0.54, 0.58);
        slash();
        return;
      case "P.108a":
        vehIcon(ctx, n, "semi", 0.5, 0.55, 0.55);
        slash();
        return;
      case "P.111a":
        vehIcon(ctx, n, "moped", 0.5, 0.56, 0.62);
        slash();
        return;
      case "P.111d":
        vehIcon(ctx, n, "cyclo", 0.5, 0.56, 0.6);
        slash();
        return;
      case "P.112":
        walker(ctx, n, 0.5, 0.55, 0.42);
        slash();
        return;
      case "W.206":
        ringArrows(ctx, n, 0.5, 0.62, 0.13, 0.045, BLACK);
        return;
      case "W.210":
        // hàng rào chắn (Hình C.12)
        ctx.fillStyle = BLACK;
        ctx.fillRect(0.3 * n, 0.6 * n, 0.4 * n, 0.04 * n);
        ctx.fillRect(0.3 * n, 0.7 * n, 0.4 * n, 0.04 * n);
        for (let i = 0; i < 6; i++) ctx.fillRect((0.31 + i * 0.07) * n, 0.55 * n, 0.035 * n, 0.25 * n);
        return;
      case "W.211":
        // đầu máy hơi nước (Hình C.13)
        fillPoly(
          ctx,
          n,
          [
            [0.27, 0.74],
            [0.27, 0.62],
            [0.33, 0.62],
            [0.33, 0.54],
            [0.37, 0.54],
            [0.37, 0.62],
            [0.56, 0.62],
            [0.56, 0.52],
            [0.71, 0.52],
            [0.71, 0.74],
          ],
          BLACK,
        );
        fillPoly(
          ctx,
          n,
          [
            [0.59, 0.55],
            [0.68, 0.55],
            [0.68, 0.6],
            [0.59, 0.6],
          ],
          YELLOW,
        );
        for (const x of [0.33, 0.45, 0.6]) disc(ctx, n, x, 0.77, 0.045, BLACK);
        disc(ctx, n, 0.36, 0.47, 0.035, BLACK);
        disc(ctx, n, 0.41, 0.42, 0.028, BLACK);
        return;
      case "W.212":
        // hai mép cầu thắt vào giữa ")(" (Hình C.14)
        ctx.strokeStyle = BLACK;
        ctx.lineWidth = n * 0.055;
        ctx.lineCap = "butt";
        for (const sgn of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo((0.5 + sgn * 0.14) * n, 0.45 * n);
          ctx.quadraticCurveTo((0.5 + sgn * 0.02) * n, 0.62 * n, (0.5 + sgn * 0.14) * n, 0.8 * n);
          ctx.stroke();
        }
        return;
      case "W.216a":
      case "W.216b":
        // mặt đường trũng xuống (Hình C.18); W.216b thêm dấu "!"
        ctx.fillStyle = BLACK;
        ctx.beginPath();
        ctx.moveTo(0.26 * n, 0.66 * n);
        ctx.lineTo(0.34 * n, 0.66 * n);
        ctx.quadraticCurveTo(0.5 * n, 0.76 * n, 0.66 * n, 0.66 * n);
        ctx.lineTo(0.74 * n, 0.66 * n);
        ctx.lineTo(0.74 * n, 0.79 * n);
        ctx.lineTo(0.26 * n, 0.79 * n);
        ctx.closePath();
        ctx.fill();
        if (code === "W.216b") {
          ctx.fillRect(0.48 * n, 0.44 * n, 0.04 * n, 0.12 * n);
          disc(ctx, n, 0.5, 0.61, 0.022, BLACK);
        }
        return;
      case "W.217":
        // ô tô trên phà, dưới là sóng nước (Hình C.19)
        fillPoly(
          ctx,
          n,
          [
            [0.34, 0.62],
            [0.39, 0.53],
            [0.6, 0.53],
            [0.65, 0.62],
          ],
          BLACK,
        );
        ctx.fillStyle = BLACK;
        ctx.fillRect(0.3 * n, 0.61 * n, 0.4 * n, 0.06 * n);
        fillPoly(
          ctx,
          n,
          [
            [0.24, 0.68],
            [0.76, 0.68],
            [0.72, 0.73],
            [0.28, 0.73],
          ],
          BLACK,
        );
        for (const y of [0.77, 0.82])
          poly(
            ctx,
            n,
            Array.from({ length: 9 }, (_, i) => [0.27 + i * 0.058, y + (i % 2 ? 0.015 : -0.015)] as const),
            0.022,
            BLACK,
          );
        return;
      case "W.219":
      case "W.220": {
        // mặt dốc đen + độ dốc (Hình C.21, C.22): W.219 cao bên trái, W.220 cao bên phải
        const down = code === "W.219";
        fillPoly(
          ctx,
          n,
          // vẽ rộng ra ngoài, phần thừa bị cắt theo nền vàng → mặt dốc chạm sát hai cạnh nền (Hình C.21, C.22)
          down
            ? [
                [0, 0.42],
                [1, 0.92],
                [1, 1],
                [0, 1],
              ]
            : [
                [0, 0.92],
                [1, 0.42],
                [1, 1],
                [0, 1],
              ],
          BLACK,
        );
        ctx.save();
        ctx.translate(n * (down ? 0.57 : 0.43), n * 0.56);
        ctx.rotate(down ? 0.46 : -0.46);
        ctx.fillStyle = BLACK;
        ctx.font = `bold ${Math.round(n * 0.1)}px Arial, Helvetica, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("10%", 0, 0);
        ctx.restore();
        return;
      }
      case "W.221a":
        // hai mô lồi trên mặt đường (Hình C.23a)
        ctx.fillStyle = BLACK;
        ctx.beginPath();
        ctx.moveTo(0.26 * n, 0.77 * n);
        ctx.quadraticCurveTo(0.34 * n, 0.6 * n, 0.42 * n, 0.72 * n);
        ctx.lineTo(0.58 * n, 0.72 * n);
        ctx.quadraticCurveTo(0.66 * n, 0.6 * n, 0.74 * n, 0.77 * n);
        ctx.lineTo(0.74 * n, 0.8 * n);
        ctx.lineTo(0.26 * n, 0.8 * n);
        ctx.closePath();
        ctx.fill();
        return;
      case "W.222a":
        // xe trượt, hai vệt bánh ngoằn ngoèo (Hình C.24a)
        fillPoly(
          ctx,
          n,
          [
            [0.4, 0.42],
            [0.6, 0.42],
            [0.64, 0.5],
            [0.66, 0.6],
            [0.34, 0.6],
            [0.36, 0.5],
          ],
          BLACK,
        );
        ctx.strokeStyle = BLACK;
        ctx.lineWidth = n * 0.022;
        for (const x0 of [0.4, 0.58]) {
          ctx.beginPath();
          ctx.moveTo(x0 * n, 0.62 * n);
          ctx.bezierCurveTo((x0 - 0.08) * n, 0.68 * n, (x0 + 0.08) * n, 0.72 * n, (x0 - 0.02) * n, 0.8 * n);
          ctx.stroke();
        }
        return;
      case "W.226":
        // người đi xe đạp (Hình C.28)
        bicycle(ctx, n, 0.5, 0.74, 0.07);
        disc(ctx, n, 0.52, 0.45, 0.04, BLACK);
        poly(
          ctx,
          n,
          [
            [0.5, 0.5],
            [0.46, 0.62],
            [0.52, 0.7],
          ],
          0.04,
          BLACK,
          "round",
        );
        poly(
          ctx,
          n,
          [
            [0.5, 0.52],
            [0.58, 0.6],
          ],
          0.035,
          BLACK,
          "round",
        );
        return;
      case "W.227":
        // người làm việc cầm xẻng bên đống vật liệu (Hình C.29)
        walker(ctx, n, 0.42, 0.66, 0.28);
        poly(
          ctx,
          n,
          [
            [0.47, 0.58],
            [0.6, 0.76],
          ],
          0.025,
          BLACK,
        );
        fillPoly(
          ctx,
          n,
          [
            [0.56, 0.8],
            [0.66, 0.62],
            [0.76, 0.8],
          ],
          BLACK,
        );
        return;
      case "W.228a":
      case "W.228b": {
        // W.228a: vách đá bên trái, đá rơi xuống (Hình C.30a); W.228b: hình lật ngang, vách đá bên phải
        const gx = (x: number) => (code === "W.228b" ? 1 - x : x);
        fillPoly(
          ctx,
          n,
          [
            [gx(0.22), 0.8],
            [gx(0.36), 0.42],
            [gx(0.42), 0.55],
            [gx(0.48), 0.8],
          ],
          BLACK,
        );
        for (const [x, y, r] of [
          [0.54, 0.6, 0.03],
          [0.6, 0.7, 0.035],
          [0.56, 0.76, 0.025],
          [0.66, 0.78, 0.03],
          [0.5, 0.5, 0.022],
        ] as const)
          disc(ctx, n, gx(x), y, r, BLACK);
        return;
      }
      case "W.228d": {
        // dấu chấm than trên hai dải mặt đường gãy khúc (Hình C.30d)
        fillPoly(
          ctx,
          n,
          [
            [0.475, 0.4],
            [0.525, 0.4],
            [0.512, 0.55],
            [0.488, 0.55],
          ],
          BLACK,
        );
        disc(ctx, n, 0.5, 0.4, 0.025, BLACK);
        disc(ctx, n, 0.5, 0.59, 0.022, BLACK);
        const gay = (y: number, day: number) => {
          const tren = [0.29, 0.37, 0.43, 0.51, 0.57, 0.65, 0.71].map((x, i): Pt => [x, y + (i % 2 ? 0 : 0.025)]);
          fillPoly(ctx, n, [...tren, ...tren.map(([x, v]): Pt => [x, v + day]).reverse()], BLACK);
        };
        gay(0.645, 0.055);
        gay(0.735, 0.032);
        return;
      }
      case "W.230":
        // con bò nhìn ngang (Hình C.32) – hạ thấp xuống phần nền vàng rộng, không chạm viền
        ctx.save();
        ctx.translate(0, n * 0.04);
        ctx.fillStyle = BLACK;
        ctx.beginPath();
        roundRect(ctx, 0.3 * n, 0.55 * n, 0.32 * n, 0.14 * n, 0.04 * n);
        ctx.fill();
        fillPoly(
          ctx,
          n,
          [
            [0.6, 0.57],
            [0.7, 0.55],
            [0.73, 0.62],
            [0.66, 0.65],
            [0.6, 0.63],
          ],
          BLACK,
        );
        ctx.fillStyle = BLACK;
        for (const x of [0.32, 0.37, 0.53, 0.58]) ctx.fillRect(x * n, 0.66 * n, 0.03 * n, 0.13 * n);
        poly(
          ctx,
          n,
          [
            [0.3, 0.57],
            [0.27, 0.67],
          ],
          0.015,
          BLACK,
        );
        ctx.restore();
        return;
      case "R.302a":
        arrow(
          ctx,
          n,
          [
            [0.27, 0.27],
            [0.73, 0.73],
          ],
          0.09,
          WHITE,
          2.2,
        );
        return;
      case "R.303":
        ringArrows(ctx, n, 0.5, 0.5, 0.25, 0.08, WHITE);
        return;
      case "R.305":
        walker(ctx, n, 0.5, 0.55, 0.42, 1, WHITE);
        return;
      case "R.420":
      case "R.421":
        // hình bóng nhà cửa, cao ốc màu trắng (Hình D.19); R.421 thêm vạch chéo (Hình D.20 – ảnh trang là bản xám, vẽ vạch đỏ)
        fillPoly(
          ctx,
          n,
          [
            [0.14, 0.74],
            [0.14, 0.56],
            [0.22, 0.48],
            [0.3, 0.56],
            [0.36, 0.56],
            [0.36, 0.3],
            [0.42, 0.22],
            [0.48, 0.3],
            [0.48, 0.42],
            [0.56, 0.42],
            [0.56, 0.26],
            [0.66, 0.26],
            [0.66, 0.5],
            [0.74, 0.44],
            [0.82, 0.52],
            [0.86, 0.52],
            [0.86, 0.74],
          ],
          WHITE,
        );
        if (code === "R.421")
          poly(
            ctx,
            n,
            [
              [0.12, 0.86],
              [0.88, 0.14],
            ],
            0.05,
            RED,
          );
        return;
      case "I.423a":
        // tam giác trắng, người đi bộ trên vạch (Hình E.23a)
        fillPoly(
          ctx,
          n,
          [
            [0.5, 0.14],
            [0.86, 0.8],
            [0.14, 0.8],
          ],
          WHITE,
        );
        ctx.fillStyle = BLACK;
        for (let i = 0; i < 6; i++) ctx.fillRect((0.27 + i * 0.08) * n, 0.7 * n, 0.05 * n, 0.03 * n);
        walker(ctx, n, 0.5, 0.56, 0.24);
        return;
      case "I.424a":
      case "I.424c": {
        // người đi trên bậc thang: cầu vượt đi lên, hầm chui đi xuống (Hình E.24, E.25 – đơn giản hoá)
        const up = code === "I.424a";
        const steps: Pt[] = [];
        for (let i = 0; i < 5; i++) {
          const x = 0.2 + i * 0.12;
          const y = up ? 0.8 - i * 0.08 : 0.48 + i * 0.08;
          steps.push([x, y], [x + 0.12, y]);
        }
        poly(ctx, n, steps, 0.035, WHITE);
        walker(ctx, n, up ? 0.55 : 0.4, up ? 0.44 : 0.36, 0.28, 1, WHITE);
        return;
      }
      case "I.434a":
        // ô trắng có hình xe buýt, dải xanh bên dưới ghi "BẾN XE BUÝT" (Hình E.36)
        ctx.fillStyle = WHITE;
        ctx.fillRect(0.14 * n, 0.12 * n, 0.72 * n, 0.5 * n);
        ctx.fillStyle = BLACK;
        ctx.beginPath();
        roundRect(ctx, 0.22 * n, 0.3 * n, 0.56 * n, 0.17 * n, 0.03 * n);
        ctx.fill();
        ctx.fillStyle = WHITE;
        for (let i = 0; i < 4; i++) ctx.fillRect((0.3 + i * 0.11) * n, 0.33 * n, 0.08 * n, 0.05 * n);
        disc(ctx, n, 0.32, 0.48, 0.035, BLACK);
        disc(ctx, n, 0.66, 0.48, 0.035, BLACK);
        ctx.fillStyle = WHITE;
        ctx.font = `bold ${Math.round(n * 0.085)}px Arial, Helvetica, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("BẾN XE BUÝT", c, 0.75 * n);
        return;
      case "I.408":
        // chữ P trắng trên nền xanh (Hình E.8)
        ctx.fillStyle = WHITE;
        ctx.font = `bold ${Math.round(n * 0.62)}px Arial, Helvetica, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("P", c, 0.54 * n);
        return;
      case "I.407a":
        arrow(
          ctx,
          n,
          [
            [0.5, 0.82],
            [0.5, 0.18],
          ],
          0.12,
          WHITE,
          2,
        );
        return;
    }
  };
  // Hình vẽ nằm gọn trong phần nền (vàng / trắng / xanh), không tràn lên viền – như hình biển trong bộ 600 câu.
  const insetOf: Record<SignShape, number> = {
    circle: code.startsWith("P.") ? n * 0.14 : n * 0.015,
    triangle: n * 0.98 * (50 / 700),
    "triangle-down": n * 0.98 * (50 / 700),
    octagon: n * 0.98 * (30 / 600),
    diamond: n * 0.11,
    square: n * 0.025,
  };
  ctx.save();
  outlinePath(ctx, shape, n, insetOf[shape]);
  ctx.clip();
  inner();
  ctx.restore();
}

/** Mặt sau (tôn xám) đúng hình biển. */
export function drawSignBack(ctx: CanvasRenderingContext2D, code: SignCode, n: number) {
  ctx.clearRect(0, 0, n, n);
  outlinePath(ctx, SHAPE_OF[code], n);
  ctx.fillStyle = "#9AA1AB";
  ctx.fill();
}
