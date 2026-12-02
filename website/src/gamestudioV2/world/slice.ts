/**
 * Bố cục vertical slice Nguyễn Huệ (V8.8 ART-04) theo hệ toạ độ bản đồ `public/gs2/maps/nguyen-hue.json`
 * (gốc = trung điểm trục Nguyễn Huệ, +Z về Trụ sở UBND TP.HCM, +X bên phải khi nhìn về UBND, mét).
 *
 * Căn cứ dữ liệu OSM (ODbL) đã trích:
 * - Làn xe một chiều phía Tây của Nguyễn Huệ: tim đường x ≈ −18,2 tại z ≈ 198, 3 làn, chiều chạy −Z (về phía sông).
 * - Lối đi bộ cắt ngang làn phía Tây (footway z ≈ 198–199, x −28 → −12) + nút "crossing" (−16,76; 198,63).
 * - Phố đi bộ (khoảng giữa hai làn xe) x ≈ −13 → +16,6.
 * Độ rộng làn 3,3 m là giả định thiết kế (inferred), chưa đo thực địa.
 */
export const LANE_WIDTH = 3.3;
export const WEST_ROAD_CENTER = -18.2;

export const SLICE = {
  start: { x: -3.5, z: 172, heading: 0 },
  observation: { x: -12.4, z: 197.4, radius: 1.5 },
  crosswalk: { from: { x: -12.6, z: 198.5 }, to: { x: -25.6, z: 198.5 }, width: 4 },
  /** Vùng nhân vật được tự đi trong nhiệm vụ: phố đi bộ, không bước xuống làn xe. */
  bounds: { x0: -12.9, x1: 15.8, z0: 120, z1: 199.6 },
  westLanes: [WEST_ROAD_CENTER - LANE_WIDTH, WEST_ROAD_CENTER, WEST_ROAD_CENTER + LANE_WIDTH] as const,
  /** Vạch dừng phía trước lối qua đường (xe đi từ phía UBND xuống, −Z). */
  stopLineZ: 201.6,
  traffic: { spawnZ: 290, despawnZ: 70 },
} as const;

export interface Bounds {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

export function insideBounds(b: Bounds, x: number, z: number): boolean {
  return x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1;
}

/** Điểm trên lối qua đường theo tỉ lệ t ∈ [0, 1]. */
export function crosswalkPoint(t: number): { x: number; z: number } {
  const k = Math.max(0, Math.min(1, t));
  const { from, to } = SLICE.crosswalk;
  return { x: from.x + (to.x - from.x) * k, z: from.z + (to.z - from.z) * k };
}
