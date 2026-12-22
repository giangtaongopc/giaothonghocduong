// Cột A bên trái của ô tô con (BM046) – MỘT nguồn hình học cho script sinh cảnh (scripts/diem-mu-canh/nhom10.ts), hình 3D (Sim/TrangBi3D) và 2D.
// Khung thân xe: gốc tâm xe, x về trước, y sang trái (m). Vị trí cột và mức nghiêng người là số giả định theo hình dáng mô hình xe.
// Vùng khuất = phần đường nằm giữa hai tia từ MẮT người lái đi qua hai mép cột: mắt dịch chỗ thì vùng khuất dịch theo.
import type { Scene, SceneActor, VariantId } from "./types";

type P = [number, number];
const RAD = Math.PI / 180;
/** Mắt người lái ngồi thẳng (khớp ghế lái góc "Mắt bạn" – SeatRig CAR_EYE). */
export const MAT_LAI: P = [0.2, 0.38];
/**
 * Bề rộng che 6° = mức TỐI ĐA cho mỗi cột A theo Quy định UN số 125 mục 5.1.2 ("The angle of obstruction for each 'A' pillar … shall not
 * exceed 6°", đo theo hai điểm mắt E1, E2). Vị trí cột (27°, cách mắt 0,8 m) là số giả định theo hình dáng mô hình xe.
 */
/** Góc tới giữa cột, nửa bề rộng cột (độ, + = trái), khoảng cách mắt – cột (m). */
export const COT_A = { trai: 27, nuaTrai: 3, xa: 0.8 } as const;
/** Nghiêng hết cỡ: ra trước, sang phải (m); thời gian nghiêng ra / ngồi lại (s). */
export const NGHIENG = { truoc: 0.18, phai: 0.16, ra: 0.5, ve: 0.8 } as const;
/** Vùng khuất vẽ trên mặt đường từ R_DAU tới R_KHUAT (m, tính từ mắt); đoạn mắt → R_DAU là tia vẽ đè lên xe. */
export const R_DAU = 2.4;
export const R_KHUAT = 32;

const MEP: P[] = [-1, 1].map((s) => {
  const g = (COT_A.trai + s * COT_A.nuaTrai) * RAD;
  return [MAT_LAI[0] + COT_A.xa * Math.cos(g), MAT_LAI[1] + COT_A.xa * Math.sin(g)];
});

export const muot = (x: number) => {
  const k = Math.max(0, Math.min(1, x));
  return k * k * (3 - 2 * k);
};

/** Mắt khi nghiêng phần k (0–1) và góc hai tia qua hai mép cột (rad, so với mũi xe). */
export function tiaCotA(k: number): { mat: P; goc: P } {
  const mat: P = [MAT_LAI[0] + NGHIENG.truoc * k, MAT_LAI[1] - NGHIENG.phai * k];
  return { mat, goc: MEP.map(([x, y]) => Math.atan2(y - mat[1], x - mat[0])) as P };
}

/** Đa giác phần đường bị cột A che (khung thân xe). */
export function vungCotA(k: number): P[] {
  const { mat, goc } = tiaCotA(k);
  const q = (r: number, g: number): P => [mat[0] + r * Math.cos(g), mat[1] + r * Math.sin(g)];
  return [q(R_DAU, goc[0]), q(R_KHUAT, goc[0]), q(R_KHUAT, (goc[0] + goc[1]) / 2), q(R_KHUAT, goc[1]), q(R_DAU, goc[1])];
}

/** Vùng khuất cột A có đang vẽ không (chỉ từ lúc xe bắt đầu rẽ – khi chạy thẳng nó không liên quan bài học). */
export const hienCotA = (actor: SceneActor, variant: VariantId, t: number) =>
  !!actor.extraZones?.some((z) => t >= (z.tu?.[variant] ?? -Infinity) && t < (z.den?.[variant] ?? Infinity));

/** Mức nghiêng người (0–1) lúc t, theo sự kiện "nhin" của Bạn. */
export function mucNghieng(scene: Scene, variant: VariantId, actor: SceneActor, t: number): number {
  const e = scene.variants[variant].events.find((x) => x.type === "nhin" && x.by === actor.id);
  if (!e) return 0;
  return muot((t - e.t) / NGHIENG.ra) * (e.den === undefined ? 1 : 1 - muot((t - e.den) / NGHIENG.ve));
}
