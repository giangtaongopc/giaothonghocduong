// BÁO HIỆU ĐƯỜNG THỦY NỘI ĐỊA THEO QCVN 39:2020/BGTVT (thay QCVN 39:2011) – chỉ các biển dùng ở chế độ "Con đường đến
// trường" (trạm Bến phà, bến đò). Tên, nhóm và ý nghĩa CHÉP TỪ ẢNH TRANG của tệp Doc/QCVN 39-2020BGTVT.pdf (người dùng
// cung cấp 13/11/2026; trang = số trang in ở chân trang = số trang PDF). Lớp chữ của PDF lỗi phông (mất chữ có dấu) nên
// không so khớp tự động được như QCVN 41 – Claude chép 13/11/2026, CHỜ thầy cô đối chiếu. Khoảng trắng bị dính trong
// PDF ("tạinơi", "kéo rêneo") đã tách lại; chữ giữ nguyên.
// Hình vẽ theo mục "Hình dáng – Màu sắc" và hình minh hoạ cùng trang: biển hình vuông; nhóm C1 nền trắng, viền và gạch
// chéo đỏ, dấu hiệu đen; nhóm C4 nền xanh lam, dấu hiệu trắng.

export type WaterSignGroup = "C1" | "C4";

export interface Qcvn39Sign {
  code: string;
  /** Tên báo hiệu (nguyên văn tiêu đề mục). */
  name: string;
  group: WaterSignGroup;
  /** Trang PDF có tiêu đề + hình báo hiệu. */
  page: number;
  /** Số hình minh hoạ trong quy chuẩn. */
  figure: number;
  /** Ý nghĩa (nguyên văn). */
  meaning: readonly string[];
}

export const WATER_GROUP_NAMES: Record<WaterSignGroup, string> = {
  C1: "Báo hiệu thông báo cấm (C1)",
  C4: "Báo hiệu chỉ dẫn thông tin (C4)",
};

const S = <T extends Qcvn39Sign>(x: T) => x;

export const QCVN39 = {
  "C1.3": S({
    code: "C1.3",
    name: "Báo hiệu cấm thả neo, cấm kéo rê neo, cáp hoặc xích",
    group: "C1",
    page: 20,
    figure: 34,
    meaning: [
      "Báo “Cấm mọi phương tiện thả neo, kéo rê neo, cáp hoặc xích trong phạm vi hiệu lực của báo hiệu” Không áp dụng với những di chuyển nhỏ tại nơi neo đậu hoặc ma nơ",
    ],
  }),
  "C1.4": S({ code: "C1.4", name: "Báo hiệu cấm đỗ", group: "C1", page: 20, figure: 35, meaning: ["Báo “Cấm mọi phương tiện thả neo và cấm đỗ”"] }),
  "C1.6": S({
    code: "C1.6",
    name: "Báo hiệu hạn chế tạo sóng",
    group: "C1",
    page: 20,
    figure: 37,
    meaning: ["Báo “Phải điều khiển phương tiện để hạn chế tạo sóng, không gây nguy hiểm cho các đối tượng khác”"],
  }),
  "C1.12": S({ code: "C1.12", name: "Cấm hoạt động thể thao", group: "C1", page: 22, figure: 43, meaning: ["“Cấm mọi hoạt động thể thao hoặc giải trí”"] }),
  "C1.15": S({ code: "C1.15", name: "Cấm bơi lội", group: "C1", page: 22, figure: 46, meaning: ["“Cấm mọi hình thức bơi lội”"] }),
  "C4.2": S({
    code: "C4.2",
    name: "Được phép neo đậu",
    group: "C4",
    page: 28,
    figure: 68,
    meaning: [
      "Báo “Được phép neo đậu hoặc trú ẩn tránh bão lũ trong phạm vi vùng nước giới hạn bởi hiệu lực của biển báo hiệu, hoặc phạm vi giới hạn khu vực cảng bến”",
    ],
  }),
  "C4.6": S({
    code: "C4.6",
    name: "Biển báo hiệu có bến phà, bến khách ngang sông",
    group: "C4",
    page: 29,
    figure: 72,
    meaning: ["Báo “Phía trước có bến phà, bến khách ngang sông, phương tiện cần thận trọng”"],
  }),
  "C4.7": S({
    code: "C4.7",
    name: "Báo hiệu chỉ điểm kết thúc một tình huống",
    group: "C4",
    page: 29,
    figure: 73,
    meaning: ["Báo điểm kết thúc của một quy định cấm hoặc quy định hạn chế"],
  }),
} as const satisfies Record<string, Qcvn39Sign>;

export type WaterSignCode = keyof typeof QCVN39;

export const WATER_SIGN_SOURCE = "QCVN 39:2020/BGTVT";

export const isWaterSign = (v: unknown): v is WaterSignCode => typeof v === "string" && Object.hasOwn(QCVN39, v);

/** "Báo hiệu số C1.15 – Cấm bơi lội" */
export function waterSignLabel(code: WaterSignCode): string {
  return `Báo hiệu số ${code} – ${QCVN39[code].name}`;
}

// ── Hình vẽ (canvas, toạ độ theo tỉ lệ cạnh biển n) ──────────────────────────────────────────────────────────────
const RED = "#E8321E";
const BLUE = "#2F5FE0";
const WHITE = "#FFFFFF";
const BLACK = "#111111";

export function drawWaterSign(ctx: CanvasRenderingContext2D, code: WaterSignCode, n: number) {
  ctx.clearRect(0, 0, n, n);
  const s = QCVN39[code];
  const P = (x: number, y: number): [number, number] => [x * n, y * n];
  const poly = (pts: [number, number][], fill: string) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x * n, y * n) : ctx.moveTo(x * n, y * n)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  };
  const stroke = (w: number, color: string, f: () => void) => {
    ctx.beginPath();
    f();
    ctx.lineWidth = w * n;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  if (s.group === "C1") {
    // nền trắng, viền đỏ, gạch chéo đỏ từ góc trên trái xuống góc dưới phải
    ctx.fillStyle = RED;
    ctx.fillRect(0, 0, n, n);
    ctx.fillStyle = WHITE;
    ctx.fillRect(n * 0.1, n * 0.1, n * 0.8, n * 0.8);
    ctx.save();
    ctx.beginPath();
    ctx.rect(n * 0.1, n * 0.1, n * 0.8, n * 0.8);
    ctx.clip();
    stroke(0.075, RED, () => {
      ctx.moveTo(...P(0.1, 0.1));
      ctx.lineTo(...P(0.9, 0.9));
    });
    ctx.restore();
  } else {
    ctx.fillStyle = BLUE;
    ctx.fillRect(0, 0, n, n);
  }
  ctx.strokeStyle = "rgba(0,0,0,0.55)";
  ctx.lineWidth = Math.max(1, n * 0.01);
  ctx.strokeRect(0, 0, n, n);

  switch (code) {
    case "C1.3": {
      // mỏ neo: vòng, thân, thanh ngang, cung đáy có hai ngạnh
      stroke(0.035, BLACK, () => ctx.arc(n * 0.5, n * 0.24, n * 0.045, 0, Math.PI * 2));
      stroke(0.05, BLACK, () => {
        ctx.moveTo(...P(0.5, 0.29));
        ctx.lineTo(...P(0.5, 0.76));
        ctx.moveTo(...P(0.4, 0.35));
        ctx.lineTo(...P(0.6, 0.35));
      });
      stroke(0.05, BLACK, () => ctx.arc(n * 0.5, n * 0.52, n * 0.25, Math.PI * 0.15, Math.PI * 0.85));
      poly(
        [
          [0.22, 0.6],
          [0.32, 0.6],
          [0.25, 0.7],
        ],
        BLACK,
      );
      poly(
        [
          [0.78, 0.6],
          [0.68, 0.6],
          [0.75, 0.7],
        ],
        BLACK,
      );
      return;
    }
    case "C1.4":
    case "C4.2": {
      ctx.fillStyle = code === "C1.4" ? BLACK : WHITE;
      ctx.font = `bold ${n * 0.56}px Arial, Helvetica, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("P", n * 0.5, n * 0.53);
      return;
    }
    case "C1.6": {
      // hai đường sóng đen
      for (const y of [0.37, 0.64])
        stroke(0.06, BLACK, () => {
          ctx.moveTo(...P(0.2, y));
          ctx.bezierCurveTo(...P(0.32, y - 0.12), ...P(0.42, y - 0.12), ...P(0.5, y));
          ctx.bezierCurveTo(...P(0.58, y + 0.12), ...P(0.68, y + 0.12), ...P(0.8, y));
        });
      return;
    }
    case "C1.12": {
      ctx.fillStyle = BLACK;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `${n * 0.1}px Arial, Helvetica, sans-serif`;
      ctx.fillText("Thể thao", n * 0.52, n * 0.24);
      ctx.font = `bold ${n * 0.11}px Arial, Helvetica, sans-serif`;
      ctx.fillText("SPORT", n * 0.5, n * 0.76);
      return;
    }
    case "C1.15": {
      // người bơi: đầu, thân + tay vươn, hai dòng sóng phía dưới
      ctx.fillStyle = BLACK;
      ctx.beginPath();
      ctx.arc(n * 0.7, n * 0.42, n * 0.065, 0, Math.PI * 2);
      ctx.fill();
      poly(
        [
          [0.2, 0.55],
          [0.36, 0.43],
          [0.5, 0.36],
          [0.6, 0.4],
          [0.56, 0.45],
          [0.47, 0.44],
          [0.52, 0.52],
          [0.62, 0.55],
        ],
        BLACK,
      );
      for (const y of [0.62, 0.72])
        stroke(0.045, BLACK, () => {
          ctx.moveTo(...P(0.16, y));
          for (let k = 0; k < 4; k++) ctx.quadraticCurveTo(...P(0.16 + k * 0.17 + 0.085, y - 0.05), ...P(0.16 + (k + 1) * 0.17, y));
        });
      return;
    }
    case "C4.6": {
      // dải trắng ngang giữa biển (mặt nước) + hình con phà màu trắng phía trên
      ctx.fillStyle = WHITE;
      ctx.fillRect(0, n * 0.52, n, n * 0.07);
      poly(
        [
          [0.22, 0.4],
          [0.78, 0.4],
          [0.7, 0.5],
          [0.3, 0.5],
        ],
        WHITE,
      );
      ctx.fillRect(n * 0.45, n * 0.32, n * 0.12, n * 0.09);
      return;
    }
    case "C4.7": {
      // một vạch chéo trắng
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, n, n);
      ctx.clip();
      ctx.lineWidth = n * 0.14;
      ctx.strokeStyle = WHITE;
      ctx.beginPath();
      ctx.moveTo(-n * 0.05, n * 0.15);
      ctx.lineTo(n * 0.85, n * 1.05);
      ctx.stroke();
      ctx.restore();
      return;
    }
  }
}
