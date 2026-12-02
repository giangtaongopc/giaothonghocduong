/**
 * Thư viện nhà phố GĐ1 (thành phố hoạt hình dựng trên mạng đường thật) – thuần TypeScript, không phụ thuộc Three.
 * Dữ liệu: public/gs2/assets/city/CITY-BLD-QUAT-001.json do art-src/city/build_buildings.py sinh ra
 * (Quaternius Ultimate Textured Building Pack – CC0; đã bỏ mẫu có biển hiệu, phóng 1 tầng ≈ 3,3 m).
 */
import LIB from "../../../public/gs2/assets/city/CITY-BLD-QUAT-001.json";

export interface BuildingModel {
  name: string;
  source: string;
  /** m, dọc mặt tiền */
  width: number;
  /** m, từ mặt tiền vào trong (gồm phần nhô ban công/bậc) */
  depth: number;
  height: number;
  floors: number;
  tris: number;
  trisSource: number;
  /** m, từ tâm tới mép trước (phần nhô ra phía mặt tiền) */
  frontDepth: number;
}

export const CITY_BUILDINGS = {
  id: LIB.id,
  url: `/gs2/assets/city/${LIB.id}.glb`,
  source: LIB.source,
  license: LIB.license,
  scale: LIB.scale,
  floorM: LIB.floorM,
  models: LIB.buildings as BuildingModel[],
} as const;

/**
 * Bảng màu tường nhà phố (pastel, gần nhà ống Sài Gòn: vàng kem, vàng chanh nhạt, xanh ngọc, xanh trời, hồng đào, trắng ngà).
 * Tô theo mặt nạ trong kênh alpha của màu đỉnh: tường chính tô đủ, tường phụ/gạch tô nhạt hơn.
 */
export const WALL_PALETTE = ["#F2D98B", "#F6E7C1", "#BFE3D6", "#BCD7EE", "#F4C7B5", "#F7F1E3", "#E8C9DC", "#D9E7B0", "#F0B98F", "#CFD5DD"] as const;

function lcg(s: number): number {
  return (Math.imul(s >>> 0, 1664525) + 1013904223) >>> 0;
}

export interface BuildingPick {
  model: BuildingModel;
  /** Phóng ngang/dọc để vừa mặt bằng (giữ trong [0,75; 1,35] để không méo quá). */
  sx: number;
  sz: number;
  /** Màu tường (WALL_PALETTE). Nhà > 6 tầng và toà nhà biểu tượng không dùng thư viện này (GĐ2/GĐ4 dựng riêng). */
  color: string;
}

/**
 * Chọn mẫu nhà cho một mặt bằng (mặt tiền rộng `front` m, sâu `deep` m, số tầng mong muốn) – tất định theo seed.
 * Ưu tiên mẫu đúng số tầng, rồi mẫu có tỉ lệ mặt bằng gần nhất; phóng nhẹ cho vừa.
 */
export function pickBuilding(front: number, deep: number, floors: number, seed: number): BuildingPick {
  const models = CITY_BUILDINGS.models;
  const want = Math.max(1, Math.min(6, Math.round(floors)));
  let best: BuildingModel = models[0];
  let bestScore = Infinity;
  let s = lcg(seed);
  for (const m of models) {
    s = lcg(s);
    const floorPenalty = Math.abs(m.floors - want) * 4;
    const fit = Math.abs(Math.log(front / m.width)) + 0.6 * Math.abs(Math.log(deep / m.depth));
    const jitter = (s % 1000) / 4000; // cùng điểm số → đổi mẫu theo seed cho phố đỡ lặp
    const score = floorPenalty + fit + jitter;
    if (score < bestScore) {
      bestScore = score;
      best = m;
    }
  }
  const clamp = (v: number) => Math.max(0.75, Math.min(1.35, v));
  s = lcg(s ^ 0x9e3779b9);
  return { model: best, sx: clamp(front / best.width), sz: clamp(deep / best.depth), color: WALL_PALETTE[s % WALL_PALETTE.length] };
}
