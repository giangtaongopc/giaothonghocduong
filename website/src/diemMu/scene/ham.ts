// Ống hầm đường bộ (nhóm 22): đường song song với tim ống – dùng chung cho hình 3D (Sim/Ham.tsx) và 2D (Scene2D.tsx). Thuần TS.
import type { MoiTruong, Pt, SceneObject } from "./types";

/** Đường lệch `s` m sang TRÁI tim ống (âm = sang phải). */
export function lechTim(tim: Pt[], s: number): Pt[] {
  return tim.map(([x, y], i) => {
    const a = tim[Math.max(0, i - 1)];
    const b = tim[Math.min(tim.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / d) * s, y + ((b[0] - a[0]) / d) * s];
  });
}
export const laHam = (o: SceneObject) => o.kieu === "ham" && !!o.poly;
/** Cảnh nằm trọn trong hầm, chỉ có đèn hầm: ánh sáng không phải thứ che tầm nhìn. */
export const chiTrongHam = (mt?: MoiTruong) => mt?.loai === "ham" && !mt.cua;
/** Phần tầng hầm giữ xe (nhóm 24) vẽ riêng ở Sim/TangHam.tsx. */
export const laTangHam = (o: SceneObject) => ["vach_tang_ham", "tran_tang_ham", "khoi_dat", "guong_cau"].includes(o.kieu ?? "");
