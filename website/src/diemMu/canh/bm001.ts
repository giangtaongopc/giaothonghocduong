// BM001 – Xe máy tránh ô tô đỗ, không quan sát sau. Dòng thời gian của cảnh minh hoạ (dùng chung cho 2D và 3D).
// Dựng theo 7 mục bối cảnh chủ dự án nhập ngày 15/12/2026: đường đô thị hai chiều, ô tô đỗ sát lề phải (không mặc định đỗ trái phép),
// ô tô cùng chiều phía sau, mật độ trung bình–cao; cần thấy vùng quan sát qua gương, vùng mù bên trái, xi nhan và quỹ đạo hai xe;
// KHÔNG kết hợp tình huống mở cửa ô tô.
// TypeScript thuần, không ngẫu nhiên: cùng chế độ + cùng thời điểm luôn ra cùng một trạng thái.
// Mọi số đo (bề rộng làn, tốc độ, góc gương…) là GIẢ ĐỊNH để dựng hình, chưa có nguồn đo – không dùng làm số liệu.
//
// Hệ trục: s = quãng đường dọc đường theo chiều đi của xe máy (mét); x = vị trí ngang, 0 là tim đường, x > 0 là nửa đường
// bên phải của chiều đi (Việt Nam đi bên phải). Nửa đường mỗi chiều có 2 làn: làn ô tô sát tim đường, làn hỗn hợp sát lề.

export type CheDo = "sai" | "dung";
export type Nhin = "truoc" | "guong" | "ngoanh";
export type XiNhan = "trai" | "phai" | null;

export const DUONG = {
  /** bề rộng một làn */
  lan: 3.3,
  /** mép lề phải = 2 làn */
  le: 6.6,
  /** bề rộng vỉa hè */
  viaHe: 4,
  /** tâm làn ô tô, tâm làn hỗn hợp */
  xLanOTo: 1.65,
  xLanHonHop: 4.95,
} as const;

/** Ô tô đang đỗ sát lề phải (thân 4,6 × 1,8 m). */
export const XE_DO = { s0: 40, s1: 44.6, x: DUONG.le - 0.15 - 0.9, rong: 1.8 } as const;
export const OTO = { dai: 4.6, rong: 1.8 } as const;
export const XEMAY = { dai: 1.9, rong: 0.7 } as const;

/** Vùng quan sát (giả định, để minh hoạ): gương trái nhìn ra sau lệch 12°, nửa góc 10°; vùng mù trái từ mép gương tới giới hạn khoé mắt. */
export const GOC = {
  guongTam: (12 * Math.PI) / 180,
  guongNua: (10 * Math.PI) / 180,
  guongDai: 24,
  /** góc tính từ hướng thẳng ra sau, về phía trái */
  muTu: (22 * Math.PI) / 180,
  muDen: (75 * Math.PI) / 180,
  muDai: 9,
} as const;

export interface Xe {
  s: number;
  x: number;
  /** góc lệch hướng so với trục đường (rad), dương = chếch sang trái */
  lech: number;
  v: number;
}

export interface TrangThai {
  t: number;
  xeMay: Xe & { nhin: Nhin; xiNhan: XiNhan; phanh: boolean };
  oTo: Xe & { phanh: boolean; coi: boolean };
  /** khoảng trống từ đầu ô tô tới đuôi xe máy khi xe máy đang lấn sang phía làn ô tô (m); null nếu không lấn */
  khoangHo: number | null;
  nguyHiem: boolean;
  /** chỉ số bước đang làm trong "Các bước xử lý" (0..4), −1 nếu không ứng bước nào */
  buoc: number;
  loi: string;
}

const DT = 1 / 60;
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

/** Nội suy tuyến tính theo các mốc [t, giá trị]. */
function moc(ds: readonly (readonly [number, number])[], t: number): number {
  if (t <= ds[0][0]) return ds[0][1];
  for (let i = 1; i < ds.length; i++) {
    const [t1, v1] = ds[i];
    if (t <= t1) {
      const [t0, v0] = ds[i - 1];
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return ds[ds.length - 1][1];
}

interface KichBan {
  thoiLuong: number;
  /** tốc độ xe máy theo thời gian (m/s) */
  vXeMay: readonly (readonly [number, number])[];
  /** lách: bắt đầu ở s, xong ở s, x khi đi ngang xe đỗ; trở lại làn từ s → s */
  lach: { tu: number; den: number; x: number; ve0: number; ve1: number };
  nhin: readonly (readonly [number, number, Nhin])[];
  xiNhan: readonly (readonly [number, number, XiNhan])[];
  buoc: readonly (readonly [number, number, number, string])[];
}

const KICH_BAN: Record<CheDo, KichBan> = {
  sai: {
    thoiLuong: 9,
    vXeMay: [
      [0, 8],
      [9, 8],
    ],
    lach: { tu: 28, den: 35, x: 2.75, ve0: 47, ve1: 53 },
    nhin: [],
    xiNhan: [],
    buoc: [
      [0, 3.4, -1, "Xe máy chạy khoảng 29 km/h, sắp tới ô tô đang đỗ sát lề."],
      [3.4, 4.5, -1, "Không giảm tốc, không nhìn gương, không ngoảnh đầu, không bật xi nhan – đánh lái sang trái."],
      [4.5, 6.4, -1, "Ô tô phía sau đang ở vùng mù bên trái nên người lái xe máy không thấy. Ô tô phải phanh gấp."],
      [6.4, 9, -1, "Suýt va chạm. Chỉ cần ô tô chạy nhanh hơn hoặc phanh chậm một chút là xảy ra tai nạn."],
    ],
  },
  dung: {
    thoiLuong: 13,
    vXeMay: [
      [0, 8],
      [1.2, 8],
      [2.6, 4],
      [4.2, 2.5],
      [5.6, 2.5],
      [6.8, 4.5],
      [13, 5.5],
    ],
    lach: { tu: 31.5, den: 37.5, x: 3.7, ve0: 47, ve1: 53 },
    nhin: [
      [1.9, 2.9, "guong"],
      [2.9, 3.7, "ngoanh"],
      [4.6, 5.2, "guong"],
      [5.2, 5.8, "ngoanh"],
    ],
    xiNhan: [
      [3.8, 9.3, "trai"],
      [9.6, 11.4, "phai"],
    ],
    buoc: [
      [0, 1.2, -1, "Xe máy chạy khoảng 29 km/h, thấy ô tô đang đỗ sát lề phía trước."],
      [1.2, 1.9, 0, "Giảm tốc độ."],
      [1.9, 2.9, 1, "Nhìn gương chiếu hậu: thấy ô tô đang tới phía sau."],
      [2.9, 3.8, 2, "Ngoảnh đầu kiểm tra vùng khuất mà gương không thấy: ô tô đang ở ngay bên trái."],
      [3.8, 4.6, 3, "Bật xi nhan trái, vẫn đi trong làn của mình, chờ ô tô đi qua."],
      [4.6, 5.8, 1, "Nhìn gương và ngoảnh đầu lần nữa: phía sau đã trống."],
      [5.8, 9.3, 4, "Đủ khoảng trống mới lách sang trái, vượt qua ô tô đỗ."],
      [9.3, 13, -1, "Bật xi nhan phải, trở về làn sát lề khi đã an toàn."],
    ],
  },
};

export const thoiLuong = (m: CheDo) => KICH_BAN[m].thoiLuong;

function laneX(k: KichBan, s: number): { x: number; lech: number } {
  const { tu, den, x: xl, ve0, ve1 } = k.lach;
  const x0: number = DUONG.xLanHonHop;
  let x = x0;
  if (s < tu) x = x0;
  else if (s < den) x = x0 + (xl - x0) * ease((s - tu) / (den - tu));
  else if (s < ve0) x = xl;
  else if (s < ve1) x = xl + (x0 - xl) * ease((s - ve0) / (ve1 - ve0));
  // góc lệch từ độ dốc của quỹ đạo
  const h = 0.25;
  const xa =
    s - h < tu
      ? x0
      : s - h < den
        ? x0 + (xl - x0) * ease((s - h - tu) / (den - tu))
        : s - h < ve0
          ? xl
          : x0 + (xl - x0) * (1 - ease((s - h - ve0) / (ve1 - ve0)));
  const lech = Math.atan2(xa - x, h); // x giảm khi đi tới (sang trái) → lệch dương
  return { x, lech: s < tu || s > ve1 ? 0 : lech };
}

/** Xe máy đã rời làn sát lề, lấn về phía làn ô tô (x nhỏ hơn mức này). */
const LAN_LAN = 4.6;
/** Thời gian phản xạ của tài xế ô tô (giả định). */
const PHAN_XA = 0.6;

function tinhToan(cd: CheDo): TrangThai[] {
  const k = KICH_BAN[cd];
  const out: TrangThai[] = [];
  let sM = 0;
  let sO = -20;
  let vO = 11;
  let phanhO = false;
  let thayTu: number | null = null;
  const n = Math.round(k.thoiLuong / DT);
  for (let i = 0; i <= n; i++) {
    const t = i * DT;
    const vM = moc(k.vXeMay, t);
    const ln = laneX(k, sM);
    const nhin = k.nhin.find(([a, b]) => t >= a && t < b)?.[2] ?? "truoc";
    const xn = k.xiNhan.find(([a, b]) => t >= a && t < b)?.[2] ?? null;
    const b = k.buoc.find(([a, c]) => t >= a && t < c) ?? k.buoc[k.buoc.length - 1];
    const xeMay = { s: sM, x: ln.x, lech: ln.lech, v: vM, nhin, xiNhan: xn, phanh: vM < moc(k.vXeMay, t - 0.2) - 0.05 };
    // khoảng trống từ đầu ô tô tới đuôi xe máy (dọc đường)
    const ho = sM - XEMAY.dai / 2 - (sO + OTO.dai / 2);
    // xe máy lấn sang phía làn ô tô ngay trước mặt → tài xế thấy sau thời gian phản xạ rồi phanh gấp (8 m/s²)
    const lan = ln.x < LAN_LAN && ho > -2 && ho < 25;
    if (lan) thayTu ??= t;
    else thayTu = null;
    phanhO = lan && thayTu !== null && t - thayTu >= PHAN_XA && vO > vM - 0.6;
    const oTo = { s: sO, x: DUONG.xLanOTo, lech: 0, v: vO, phanh: phanhO, coi: phanhO };
    out.push({ t, xeMay, oTo, khoangHo: lan ? ho : null, nguyHiem: lan && ho < 8, buoc: b[2], loi: b[3] });
    // bước tiếp
    sM += vM * DT;
    if (phanhO) vO = Math.max(vM - 0.6, vO - 8 * DT);
    else if (!(thayTu !== null && vO <= vM)) vO = Math.min(11, vO + 2 * DT);
    sO += vO * DT;
  }
  return out;
}

const CACHE: Partial<Record<CheDo, TrangThai[]>> = {};
export function dongThoiGian(cd: CheDo): TrangThai[] {
  return (CACHE[cd] ??= tinhToan(cd));
}

/** Trạng thái tại thời điểm t (giây). */
export function trangThai(cd: CheDo, t: number): TrangThai {
  const d = dongThoiGian(cd);
  const i = Math.min(d.length - 1, Math.max(0, Math.round(t / DT)));
  return d[i];
}

/** Quỹ đạo cả cảnh (mỗi 0,25 s) để vẽ vệt đường đi. */
export function quyDao(cd: CheDo): { xeMay: [number, number][]; oTo: [number, number][] } {
  const d = dongThoiGian(cd).filter((_, i) => i % 15 === 0);
  return { xeMay: d.map((p) => [p.xeMay.s, p.xeMay.x]), oTo: d.map((p) => [p.oTo.s, p.oTo.x]) };
}

/** Khoảng trống nhỏ nhất (m) giữa đầu ô tô và đuôi xe máy lúc xe máy lấn làn, trong cả cảnh. */
export function hoNhoNhat(cd: CheDo): number {
  let m = Infinity;
  for (const p of dongThoiGian(cd)) if (p.khoangHo !== null) m = Math.min(m, p.khoangHo);
  return m;
}

/**
 * Xe cộ xung quanh (mật độ trung bình–cao), chạy đều. Không tham gia tình huống: cùng chiều thì ở phía trước xe đỗ,
 * ngược chiều ở nửa đường bên kia.
 */
export interface XeNen {
  id: string;
  loai: "oto" | "xemay";
  mau: string;
  s0: number;
  v: number;
  x: number;
  /** 1 = cùng chiều, −1 = ngược chiều */
  chieu: 1 | -1;
}
export const XE_NEN: readonly XeNen[] = [
  { id: "c1", loai: "xemay", mau: "#2E86DE", s0: 52, v: 7, x: 5.3, chieu: 1 },
  { id: "c2", loai: "xemay", mau: "#E84393", s0: 60, v: 7.5, x: 4.4, chieu: 1 },
  { id: "c3", loai: "oto", mau: "#F1F2F6", s0: 70, v: 9, x: DUONG.xLanOTo, chieu: 1 },
  { id: "c4", loai: "xemay", mau: "#6C5CE7", s0: 48, v: 6.5, x: 5.6, chieu: 1 },
  { id: "n1", loai: "oto", mau: "#636E72", s0: 110, v: 10, x: -DUONG.xLanOTo, chieu: -1 },
  { id: "n2", loai: "xemay", mau: "#00B894", s0: 80, v: 7, x: -5, chieu: -1 },
  { id: "n3", loai: "xemay", mau: "#FDCB6E", s0: 95, v: 7.5, x: -4.3, chieu: -1 },
  { id: "n4", loai: "oto", mau: "#D63031", s0: 160, v: 10, x: -DUONG.xLanOTo, chieu: -1 },
  { id: "n5", loai: "xemay", mau: "#0984E3", s0: 130, v: 6.5, x: -5.4, chieu: -1 },
];
export const sXeNen = (x: XeNen, t: number) => x.s0 + x.chieu * x.v * t;
