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

/** Người đi bộ (hình đen), hông tại (x, y), cao ~ k ô. */
function walker(ctx: CanvasRenderingContext2D, n: number, x: number, y: number, k: number, stride = 1) {
  const s = k * n;
  ctx.save();
  ctx.translate(x * n, y * n);
  ctx.fillStyle = BLACK;
  ctx.strokeStyle = BLACK;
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
}

/** Mặt sau (tôn xám) đúng hình biển. */
export function drawSignBack(ctx: CanvasRenderingContext2D, code: SignCode, n: number) {
  ctx.clearRect(0, 0, n, n);
  outlinePath(ctx, SHAPE_OF[code], n);
  ctx.fillStyle = "#9AA1AB";
  ctx.fill();
}
