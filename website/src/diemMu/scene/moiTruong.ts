// Điều kiện môi trường (nhóm 12: mưa, nắng thấp, đèn pha, sương mù, đường tối) – MỘT nguồn "quãng nhìn" của Bạn cho mảng tím, vòng tím,
// hình 3D, hình 2D và script dựng cảnh (scripts/diem-mu-canh/nhom12.ts). Thuần TS, không ngẫu nhiên, chỉ nhập kiểu (chạy được bằng node
// --experimental-strip-types). Quãng nhìn là SỐ GIẢ ĐỊNH để dựng hình, không phải số đo (docs/diem-mu/van-de-du-lieu.md).
import type { MoiTruong, Pt, Scene, VariantId } from "./types";

/** Quãng nhìn (m) lúc t: nội suy các mốc [giây, mét]. */
export function quangNhin(mt: MoiTruong, variant: VariantId, t: number): number {
  const m = mt.nhin[variant];
  if (t <= m[0][0]) return m[0][1];
  for (let i = 1; i < m.length; i++) {
    const [a, ra] = m[i - 1];
    const [b, rb] = m[i];
    if (t <= b) return ra + ((rb - ra) * (t - a)) / (b - a || 1);
  }
  return m[m.length - 1][1];
}

/** Bán kính nhìn được theo góc lệch `a` (rad) so với hướng xe. */
const banKinh = (mt: MoiTruong, R: number, a: number) => (mt.non && Math.abs(a) > mt.non.nua ? Math.min(R, mt.non.gan) : R);

const XA = 60;
/**
 * Vùng nhìn quanh mắt lúc t. `trong` = true: đa giác là chỗ THẤY được, ngoài ra không thấy (mưa, sương, tối); false: đa giác là chỗ KHÔNG
 * thấy (quạt chói nắng từ quãng nhìn trở ra).
 */
export function vungNhinMoi(mt: MoiTruong, variant: VariantId, t: number, mat: { x: number; y: number }, h: number): { trong: boolean; poly: Pt[] } {
  const R = quangNhin(mt, variant, t);
  const tai = (r: number, g: number): Pt => [mat.x + r * Math.cos(g), mat.y + r * Math.sin(g)];
  if (mt.choi) {
    const { huong, nua } = mt.choi;
    const n = 10;
    const g = Array.from({ length: n + 1 }, (_, i) => huong - nua + (2 * nua * i) / n);
    return { trong: false, poly: [...g.map((a) => tai(R, a)), ...g.reverse().map((a) => tai(XA, a))] };
  }
  const goc = Array.from({ length: 49 }, (_, i) => -Math.PI + (2 * Math.PI * i) / 48);
  if (mt.non) for (const s of [-1, 1]) goc.push(s * mt.non.nua, s * (mt.non.nua + 1e-3));
  goc.sort((a, b) => a - b);
  return { trong: true, poly: goc.map((a) => tai(banKinh(mt, R, a), h + a)) };
}

/** Một điểm có nằm trong tầm nhìn (theo thời tiết / ánh sáng) của mắt không. */
export function thayDiemMoi(mt: MoiTruong, variant: VariantId, t: number, mat: { x: number; y: number }, h: number, [x, y]: Pt): boolean {
  const d = Math.hypot(x - mat.x, y - mat.y);
  const R = quangNhin(mt, variant, t);
  const lech = (g: number) => Math.atan2(Math.sin(g), Math.cos(g));
  const g = Math.atan2(y - mat.y, x - mat.x);
  if (mt.choi) return d <= R || Math.abs(lech(g - mt.choi.huong)) > mt.choi.nua;
  return d <= banKinh(mt, R, lech(g - h));
}

export type CheDoDen = "tat" | "gan" | "xa";
/** Đèn chiếu sáng phía trước của xe lúc t; cảnh không ghi thì chiếu gần. */
export function denXe(scene: Scene, variant: VariantId, id: string, t: number): CheDoDen {
  let k: CheDoDen = "gan";
  for (const [t0, x] of scene.moiTruong?.den?.[variant]?.[id] ?? []) if (t >= t0) k = x;
  return k;
}

/** Mức lóa / chói 0..1 (màn trắng ở góc Mắt bạn). */
export function mucLoa(mt: MoiTruong, variant: VariantId, t: number): number {
  const m = mt.loa?.[variant];
  if (!m?.length) return 0;
  return quangNhin({ ...mt, nhin: { wrong: m, right: m } }, variant, t);
}
