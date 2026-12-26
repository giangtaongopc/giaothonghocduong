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
  objects?: { kind: string }[];
  den?: { x: number; y: number; huong: number; xanh: Record<string, number>; doLuc?: Record<string, number> }[];
  actors: {
    id: string;
    type: string;
    role: string;
    label: string;
    static?: number[];
    hien?: Record<string, number[]>;
    taiXeCua?: string;
    khongNguoi?: boolean;
    mauAo?: boolean;
    color?: string;
  }[];
  variants: Record<
    string,
    {
      duration: number;
      tracks: Record<string, Track>;
      events: Record<string, unknown>[];
      xiNhan?: Record<string, [number, number, 1 | -1][]>;
      outcome?: unknown;
    }
  >;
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

/** Vị trí trên quỹ đạo lúc t (nội suy tuyến tính giữa hai mốc 0,25 s). */
export function taiLuc(tr: Track, t: number): { x: number; y: number; h: number } {
  if (t <= tr[0][0]) return { x: tr[0][1], y: tr[0][2], h: tr[0][3] };
  for (let i = 0; i < tr.length - 1; i++) {
    const a = tr[i];
    const b = tr[i + 1];
    if (t <= b[0]) {
      const k = (t - a[0]) / (b[0] - a[0] || 1);
      let dh = b[3] - a[3];
      if (dh > Math.PI) dh -= 2 * Math.PI;
      if (dh < -Math.PI) dh += 2 * Math.PI;
      return { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k, h: a[3] + dh * k };
    }
  }
  const c = tr[tr.length - 1];
  return { x: c[1], y: c[2], h: c[3] };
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

// ───────────── Hình học xe thật (nhóm 4): đường đi trục sau + thân xe + rơ-moóc ─────────────
export type Doan = { thang: number } | { cung: number; goc: number; phai?: boolean };

/**
 * Đường đi của TRỤC SAU xe (xe thân cứng: thân xe luôn tiếp tuyến với đường của trục sau – đúng động học bánh không
 * trượt). Ghép các đoạn thẳng / cung tròn bán kính `cung`, quay `goc` rad (phai = rẽ phải). Trả về hàm quãng đường → tư thế.
 */
export function duongTrucSau(x0: number, y0: number, h0: number, doan: Doan[]) {
  const moc: { x: number; y: number; h: number; s: number; d: Doan }[] = [];
  let x = x0;
  let y = y0;
  let h = h0;
  let s = 0;
  for (const d of doan) {
    moc.push({ x, y, h, s, d });
    if ("thang" in d) {
      x += d.thang * Math.cos(h);
      y += d.thang * Math.sin(h);
      s += d.thang;
    } else {
      const sg = d.phai ? -1 : 1;
      const cx = x - sg * d.cung * Math.sin(h);
      const cy = y + sg * d.cung * Math.cos(h);
      h += sg * d.goc;
      x = cx + sg * d.cung * Math.sin(h);
      y = cy - sg * d.cung * Math.cos(h);
      s += d.cung * d.goc;
    }
  }
  const tong = s;
  const tai = (q: number): { x: number; y: number; h: number } => {
    let m = moc[0];
    for (const k of moc) if (q >= k.s) m = k;
    const u = q - m.s;
    if ("thang" in m.d || q > tong) {
      const hh = q > tong ? h : m.h;
      const [bx, by, bs] = q > tong ? [x, y, tong] : [m.x, m.y, m.s];
      return { x: bx + (q - bs) * Math.cos(hh), y: by + (q - bs) * Math.sin(hh), h: hh };
    }
    const sg = m.d.phai ? -1 : 1;
    const R = m.d.cung;
    const cx = m.x - sg * R * Math.sin(m.h);
    const cy = m.y + sg * R * Math.cos(m.h);
    const hh = m.h + (sg * Math.min(u, R * m.d.goc)) / R;
    return { x: cx + sg * R * Math.sin(hh), y: cy - sg * R * Math.cos(hh), h: hh };
  };
  return { tai, tong };
}

/** Chuyển làn mượt: hai cung ngược chiều bán kính R, dời ngang `lech` (dương = sang trái) – trả về các đoạn. */
export function doiLan(lech: number, R: number): Doan[] {
  const goc = Math.acos(1 - Math.abs(lech) / (2 * R));
  const phai = lech < 0;
  return [
    { cung: R, goc, phai },
    { cung: R, goc, phai: !phai },
  ];
}

/** 4 góc thân xe (hình chữ nhật) – gốc tham chiếu (x, y), hướng h, thân từ `sau` tới `truoc` dọc xe, rộng 2·nua. */
export function thanXe(x: number, y: number, h: number, sau: number, truoc: number, nua: number): [number, number][] {
  const c = Math.cos(h);
  const s = Math.sin(h);
  return [
    [truoc, nua],
    [truoc, -nua],
    [sau, -nua],
    [sau, nua],
  ].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c] as [number, number]);
}

/** Hai đa giác lồi chồng lấn (định lý trục tách). */
export function chongLan(A: [number, number][], B: [number, number][]): boolean {
  for (const P of [A, B])
    for (let i = 0; i < P.length; i++) {
      const [x1, y1] = P[i];
      const [x2, y2] = P[(i + 1) % P.length];
      const nx = y1 - y2;
      const ny = x2 - x1;
      const chieu = (Q: [number, number][]) => Q.map(([x, y]) => x * nx + y * ny);
      const a = chieu(A);
      const b = chieu(B);
      if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
    }
  return true;
}

export function trongDaGiac([px, py]: [number, number], poly: [number, number][]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** Thân xe (lồi) đè lên một vùng (đa giác bất kỳ, vd vỉa hè): lấy mẫu dày các cạnh thân xe + đỉnh vùng nằm trong thân. */
export function deLen(than: [number, number][], vung: [number, number][]): boolean {
  for (let i = 0; i < than.length; i++) {
    const [x1, y1] = than[i];
    const [x2, y2] = than[(i + 1) % than.length];
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 0.2);
    for (let k = 0; k <= n; k++) if (trongDaGiac([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n], vung)) return true;
  }
  return vung.some((q) => trongDaGiac(q, than));
}

/**
 * Hướng rơ-moóc theo động học khớp nối: chốt kéo đi theo quỹ đạo `chot(t)` (hướng đầu kéo h1), cụm trục rơ-moóc cách
 * chốt `d` m – dθ₂/ds = sin(θ₁ − θ₂)/d (bánh rơ-moóc không trượt ngang). Tích phân bước nhỏ, trả về hàm t → θ₂.
 */
export function huongRoMooc(chot: (t: number) => { x: number; y: number; h: number }, d: number, het: number, h20: number) {
  const buoc = 0.01;
  const bang: number[] = [h20];
  let th = h20;
  let a = chot(0);
  for (let t = buoc; t <= het + 1e-9; t += buoc) {
    const b = chot(t);
    const ds = Math.hypot(b.x - a.x, b.y - a.y);
    th += (ds / d) * Math.sin(a.h - th);
    bang.push(th);
    a = b;
  }
  return (t: number) => bang[Math.max(0, Math.min(bang.length - 1, Math.round(t / buoc)))];
}

/** Cung tròn (đa giác) – bo góc vỉa hè: tâm (cx, cy), bán kính R, từ góc a tới góc b (rad), n đoạn. */
export function cungTron(cx: number, cy: number, R: number, a: number, b: number, n = 16): [number, number][] {
  return Array.from({ length: n + 1 }, (_, k) => {
    const g = a + ((b - a) * k) / n;
    return [r2(cx + R * Math.cos(g)), r2(cy + R * Math.sin(g))] as [number, number];
  });
}

/** Bao lồi (như baoLoi của src/diemMu/scene/tamNhin.ts – script chạy bằng node không nạp được tệp đó). */
export function baoLoi(pts: [number, number][]): [number, number][] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cheo = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const nua = (ds: [number, number][]) => {
    const r: [number, number][] = [];
    for (const q of ds) {
      while (r.length >= 2 && cheo(r[r.length - 2], r[r.length - 1], q) <= 0) r.pop();
      r.push(q);
    }
    return r.slice(0, -1);
  };
  return [...nua(p), ...nua([...p].reverse())];
}
