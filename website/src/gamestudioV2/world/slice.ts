/**
 * Bố cục vertical slice Nguyễn Huệ (V8.8 ART-04) theo hệ toạ độ bản đồ `public/gs2/maps/nguyen-hue.json`
 * (gốc = trung điểm trục Nguyễn Huệ, +Z về Trụ sở UBND TP.HCM, +X bên TRÁI khi nhìn về UBND – hệ tay phải của three.js, mét).
 * 03/12/2026: bản đồ v2 bị lật gương (x = phải) – đã lật lại, mọi hoành độ dưới đây đổi dấu so với trước.
 *
 * Căn cứ dữ liệu OSM (ODbL) đã trích:
 * - Làn xe một chiều phía Tây của Nguyễn Huệ: tim đường x ≈ +18,2 tại z ≈ 198, 3 làn, chiều chạy −Z (về phía sông).
 * - Lối đi bộ cắt ngang làn phía Tây (footway z ≈ 198–199, x 12 → 28) + nút "crossing" (16,76; 198,63).
 * - Phố đi bộ (khoảng giữa hai làn xe) x ≈ −16,6 → +13.
 * Độ rộng làn 3,3 m là giả định thiết kế (inferred), chưa đo thực địa.
 */
export const LANE_WIDTH = 3.3;
export const WEST_ROAD_CENTER = 18.2;
/** Hướng (dấu x) từ phố đi bộ ra mép ngoài làn phía Tây. */
export const OUTWARD = Math.sign(WEST_ROAD_CENTER);

export const SLICE = {
  start: { x: 3.5, z: 172, heading: 0 },
  /** Chỗ đứng chờ: lùi khoảng 1,7 m sau mép đường (mép ≈ x 13,25) để xe ở làn sát phố đi bộ không chạy sát người. */
  observation: { x: 11.5, z: 198.3, radius: 1.1 },
  crosswalk: { from: { x: 12.6, z: 198.5 }, to: { x: 25.6, z: 198.5 }, width: 4 },
  /** Vùng nhân vật được tự đi trong nhiệm vụ: phố đi bộ, không bước xuống làn xe. */
  bounds: { x0: -15.8, x1: 12.9, z0: 120, z1: 199.6 },
  /** làn 0 = làn sát mép ngoài (phía vỉa hè), làn 2 = sát phố đi bộ */
  westLanes: [WEST_ROAD_CENTER + OUTWARD * LANE_WIDTH, WEST_ROAD_CENTER, WEST_ROAD_CENTER - OUTWARD * LANE_WIDTH] as const,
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

/**
 * Đường đi khi qua đường từ chỗ đứng chờ `start`: bước tới mép lối qua đường (giữ trong bề rộng vạch) rồi đi thẳng sang bên kia.
 * Trả về độ dài và hàm vị trí + hướng theo quãng đã đi.
 */
export function crossingPath(start: { x: number; z: number }) {
  const { from, to, width } = SLICE.crosswalk;
  const half = width / 2 - 0.6;
  const p1 = { x: from.x, z: Math.max(from.z - half, Math.min(from.z + half, start.z)) };
  const p2 = { x: to.x, z: p1.z };
  const l1 = Math.hypot(p1.x - start.x, p1.z - start.z);
  const l2 = Math.hypot(p2.x - p1.x, p2.z - p1.z);
  const length = l1 + l2;
  const at = (s: number): { x: number; z: number; heading: number } => {
    const d = Math.max(0, Math.min(length, s));
    if (d < l1 && l1 > 1e-6) {
      const k = d / l1;
      return { x: start.x + (p1.x - start.x) * k, z: start.z + (p1.z - start.z) * k, heading: Math.atan2(p1.x - start.x, p1.z - start.z) };
    }
    const k = l2 > 1e-6 ? (d - l1) / l2 : 1;
    return { x: p1.x + (p2.x - p1.x) * k, z: p1.z + (p2.z - p1.z) * k, heading: Math.atan2(p2.x - p1.x, p2.z - p1.z) };
  };
  return { length, at };
}

/** Hướng nhìn khi đi theo lối qua đường (từ phố đi bộ sang vỉa hè phía Tây). Nhân vật nhìn (sin heading, cos heading). */
export const CROSS_HEADING = Math.atan2(SLICE.crosswalk.to.x - SLICE.crosswalk.from.x, SLICE.crosswalk.to.z - SLICE.crosswalk.from.z);

/** Nửa bề rộng mặt đường làn phía Tây (3 làn × 3,3 m – độ rộng làn là giả định thiết kế). */
export const ROAD_HALF_WIDTH = (LANE_WIDTH * 3) / 2;
/** Toạ độ ngang trên làn phía Tây: u > 0 về phía mép ngoài (vỉa hè), u < 0 về phía phố đi bộ. */
export const laneU = (x: number) => (x - WEST_ROAD_CENTER) * OUTWARD;
export const xFromU = (u: number) => WEST_ROAD_CENTER + u * OUTWARD;

/**
 * Đoạn chạy xe gắn máy (03/12/2026): dắt xe qua lối qua đường xong thì ra mép ngoài làn phía Tây Nguyễn Huệ (đường cho xe
 * chạy, ngoài phố đi bộ), nổ máy, vào làn và chạy theo chiều −Z (về phía sông) tới điểm dừng.
 * Đèn tín hiệu thứ hai đặt tại lối qua đường thật z ≈ 115,7 (OSM: nút crossing (16,9; 115,7), nút traffic_signals (16,9; 121,0));
 * PHA ĐÈN LÀ MINH HỌA (lệch `lightOffset` giây so với đèn của lối qua đường nhiệm vụ), chưa đo thực địa. Điểm dừng là minh họa.
 */
export const RIDE = {
  start: { u: 4.55, z: 190 },
  bounds: { u0: -4.6, u1: 4.75, z0: 78, z1: 196 },
  /** vạch dừng trước lối qua đường z ≈ 115,7 (lối rộng ~4 m + 1,5 m) */
  stopLineZ: 119.5,
  lightOffset: 9,
  destination: { u: 4.35, z: 90, radius: 2.4 },
} as const;

export function rideBounds(): Bounds {
  const a = xFromU(RIDE.bounds.u0);
  const b = xFromU(RIDE.bounds.u1);
  return { x0: Math.min(a, b), x1: Math.max(a, b), z0: RIDE.bounds.z0, z1: RIDE.bounds.z1 };
}

/**
 * Căn làn xe phía Tây Nguyễn Huệ theo mô phỏng (03/12/2026). Tim đường OSM (way 341504312, 1122280205) nằm ở x ≈ 16,0–18,3,
 * nhưng với độ rộng làn giả định 3,3 m × 3 làn thì mép trong sẽ đè lên phố đi bộ (mép x ≈ 13). Vì vậy, khi dựng cảnh, đoạn
 * z ∈ [20, 262] được căn thẳng về tim WEST_ROAD_CENTER (lệch ≤ 1,5 m so với OSM – CĂN CHỈNH, không phải số đo). Các nút lối
 * qua đường / đèn tín hiệu nằm trên đoạn đó cũng dời theo, để vạch và trụ đèn khớp mặt đường, dòng xe và xe người chơi.
 */
export const WEST_ALIGN_Z: readonly [number, number] = [20, 262];
export function alignWestCarriageway<M extends { roads: { name?: string; pts: [number, number][] }[]; nodes: { kind?: string; pts: [number, number][] }[] }>(
  map: M,
): M {
  const inZ = (z: number) => z >= WEST_ALIGN_Z[0] && z <= WEST_ALIGN_Z[1];
  const isWest = (r: { name?: string; pts: [number, number][] }) =>
    r.name === "Nguyễn Huệ" && r.pts.every(([x]) => Math.sign(x) === OUTWARD && Math.abs(x - WEST_ROAD_CENTER) < 3.5) && r.pts.some(([, z]) => inZ(z));
  const west = map.roads.filter(isWest);
  const nearWest = (x: number, z: number) =>
    inZ(z) &&
    west.some((r) =>
      r.pts.some((p, i) => {
        if (i === 0) return false;
        const a = r.pts[i - 1];
        const t = Math.max(0, Math.min(1, (z - a[1]) / (p[1] - a[1] || 1e-9)));
        const lx = a[0] + (p[0] - a[0]) * t;
        return z >= Math.min(a[1], p[1]) - 0.5 && z <= Math.max(a[1], p[1]) + 0.5 && Math.abs(x - lx) < 3;
      }),
    );
  return {
    ...map,
    roads: map.roads.map((r) => (west.includes(r) ? { ...r, pts: r.pts.map(([x, z]) => [inZ(z) ? WEST_ROAD_CENTER : x, z] as [number, number]) } : r)),
    nodes: map.nodes.map((n) =>
      (n.kind === "crossing" || n.kind === "traffic_signals") && nearWest(n.pts[0][0], n.pts[0][1])
        ? { ...n, pts: [[WEST_ROAD_CENTER, n.pts[0][1]] as [number, number]] }
        : n,
    ),
  };
}
