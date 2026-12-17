// Kiểu + hàm dựng quỹ đạo dùng chung cho các bản vá cảnh Thoát Điểm Mù (gen_diem_mu_scenes.ts và các tệp nhom*.ts).
// Toạ độ cảnh: x đông, y bắc, hướng h tính từ +x ngược chiều kim đồng hồ; mốc quỹ đạo [t, x, y, h, v] mỗi 0,25 s.

export interface Sign {
  code: string;
  x: number;
  y: number;
  facing: number;
  label: string;
}
export type Track = [number, number, number, number, number][];
export interface SceneJson {
  id: string;
  signs: Sign[];
  labels?: { x: number; y: number; text: string }[];
  actors: { id: string; type: string; role: string; label: string; static?: number[]; hien?: Record<string, number[]>; taiXeCua?: string; color?: string }[];
  variants: Record<string, { duration: number; tracks: Record<string, Track>; events: Record<string, unknown>[]; outcome?: unknown }>;
  conflict?: { x: number; y: number; note: string };
}

export const r2 = (n: number) => Math.round(n * 100) / 100;
/** Làm tròn lên bội 0,25 s. */
export const tron4 = (t: number) => Math.ceil(t * 4 - 1e-9) / 4;

/**
 * Quỹ đạo từ các mốc [t, x, y] (đi thẳng đều giữa hai mốc), lấy mẫu 0,25 s trong [0, het].
 * h: hướng đi (người) – đứng yên thì giữ hướng trước; `hCo` cố định hướng đầu xe (xe lùi: hướng ngược chiều di chuyển).
 */
export function quyDao(moc: [number, number, number][], het: number, h0: number, hCo?: number): Track {
  const tai = (t: number): [number, number] => {
    if (t <= moc[0][0]) return [moc[0][1], moc[0][2]];
    for (let i = 0; i < moc.length - 1; i++) {
      const [ta, xa, ya] = moc[i];
      const [tb, xb, yb] = moc[i + 1];
      if (t <= tb) {
        const k = (t - ta) / (tb - ta || 1);
        return [xa + (xb - xa) * k, ya + (yb - ya) * k];
      }
    }
    const c = moc[moc.length - 1];
    return [c[1], c[2]];
  };
  const out: Track = [];
  let h = h0;
  for (let i = 0; i * 0.25 <= het + 1e-9; i++) {
    const t = i * 0.25;
    const [x, y] = tai(t);
    const [x2, y2] = tai(t + 0.25);
    const d = Math.hypot(x2 - x, y2 - y);
    if (hCo === undefined && d > 0.01) h = Math.atan2(y2 - y, x2 - x);
    out.push([t, r2(x), r2(y), r2(hCo ?? h), r2(d / 0.25)]);
  }
  return out;
}

/**
 * Quãng đường đã đi theo thời gian của xe chạy thẳng có tăng/giảm tốc đều – các đoạn [t bắt đầu, gia tốc] nối nhau,
 * tốc độ kẹp trong [0, vMax]. `tDung`: va chạm → đứng yên từ lúc đó.
 */
export function quangDuong(v0: number, doan: [number, number][], vMax: number, tDung = Infinity) {
  const tinh = (t: number): { s: number; v: number } => {
    if (t > tDung) return { s: tinh(tDung).s, v: 0 };
    let s = 0;
    let v = v0;
    let tc = 0;
    const moc = [...doan, [Infinity, 0] as [number, number]];
    let a = 0;
    for (let i = 0; i < moc.length; i++) {
      const tk = Math.min(moc[i][0], t);
      // đi từ tc tới tk với gia tốc a, tốc độ kẹp [0, vMax] – tích phân từng bước nhỏ cho gọn
      for (let u = tc; u < tk - 1e-9;) {
        const du = Math.min(0.01, tk - u);
        const v2 = Math.min(vMax, Math.max(0, v + a * du));
        s += ((v + v2) / 2) * du;
        v = v2;
        u += du;
      }
      tc = tk;
      if (t <= moc[i][0]) break;
      a = moc[i][1];
    }
    return { s, v };
  };
  return tinh;
}

/** Quỹ đạo xe chạy thẳng theo hướng h từ (x0, y0), quãng đường theo hàm `qd`. */
export function vetThang(x0: number, y0: number, h: number, qd: (t: number) => { s: number; v: number }, het: number): Track {
  const out: Track = [];
  for (let i = 0; i * 0.25 <= het + 1e-9; i++) {
    const t = i * 0.25;
    const { s, v } = qd(t);
    out.push([t, r2(x0 + s * Math.cos(h)), r2(y0 + s * Math.sin(h)), r2(h), r2(v)]);
  }
  return out;
}
