// Bản đồ mô-đun dùng khi LẤY MẪU biến thể (Thuật toán A, bước đặt tác nhân vào khe) – chỉ là dữ liệu hình học, không
// cần engine giao thông → chạy được ở Deno (Edge Function dựng lại cảnh từ hạt giống).
//
// "nga-tu": ngã tư GĐ2 của engine (src/game/traffic/maps/intersection.ts, tâm ở gốc toạ độ, x hướng Đông, y hướng Bắc),
// mỗi chiều 3 làn rộng 3,5 m; làn 3 sát lề là làn xe máy có 2 làn con (−0,85 / +0,85 m). Làn đi vào của chiều d tên
// `${d}v${i}`: s = 0 ở đầu nhánh, s = arm ở vạch dừng. Test algoMaps.test.ts so khớp từng làn với mạng đường thật.
// Kích thước xe khớp src/game/traffic/specs.ts và xe lớn "xe tải" của src/game/logic/heavy.ts (test so khớp).
// Kích thước là THÔNG SỐ TRÒ CHƠI, không phải trích quy chuẩn.

/** Hướng đi: B = lên phía Bắc, D = sang Đông, N = xuống phía Nam, T = sang Tây. */
export type Dir = "B" | "D" | "N" | "T";
export const DIRS: readonly Dir[] = ["B", "D", "N", "T"];

export interface Vec {
  x: number;
  y: number;
}

export const DIR_VEC: Readonly<Record<Dir, Vec>> = { B: { x: 0, y: 1 }, D: { x: 1, y: 0 }, N: { x: 0, y: -1 }, T: { x: -1, y: 0 } };
/** Hướng đi sau khi rẽ phải / rẽ trái / chiều ngược lại. */
export const RIGHT_OF: Readonly<Record<Dir, Dir>> = { B: "D", D: "N", N: "T", T: "B" };
export const LEFT_OF: Readonly<Record<Dir, Dir>> = { B: "T", T: "N", N: "D", D: "B" };
export const OPPOSITE: Readonly<Record<Dir, Dir>> = { B: "N", N: "B", D: "T", T: "D" };

/** Bên phải của hướng f (đơn vị). */
export const rightVec = (f: Vec): Vec => ({ x: f.y, y: -f.x });

export const NGA_TU = {
  id: "nga-tu",
  laneWidth: 3.5,
  /** Từ tâm tới vạch dừng (nửa cạnh vùng nút giao) = 3 làn × 3,5 + bo góc 7 + lùi vạch 6. */
  ixHalf: 23.5,
  roadHalf: 10.5,
  arm: 150,
  /** Làn con của làn xe máy (m so với tim làn, dương = bên phải). */
  subLanes: [-0.85, 0.85] as const,
} as const;

/**
 * Làn đi vào nhìn từ hướng của người chơi: "same" – cùng chiều với người chơi; "oncoming" – chiều đối diện đi tới;
 * "from-right" – xe từ phía bên phải người chơi đi tới (đi về phía bên trái người chơi); "from-left" – ngược lại.
 */
export type Approach = "same" | "oncoming" | "from-right" | "from-left";

export function approachDir(player: Dir, a: Approach): Dir {
  if (a === "same") return player;
  if (a === "oncoming") return OPPOSITE[player];
  return a === "from-right" ? LEFT_OF[player] : RIGHT_OF[player];
}

/** Ngược lại của approachDir: làn đi theo hướng laneDir là loại làn nào so với người chơi. */
export function relativeApproach(player: Dir, laneDir: Dir): Approach {
  if (laneDir === player) return "same";
  if (laneDir === OPPOSITE[player]) return "oncoming";
  return laneDir === LEFT_OF[player] ? "from-right" : "from-left";
}

export const laneIdOf = (dir: Dir, index: 1 | 2 | 3): string => `${dir}v${index}`;

/** Điểm trên tim làn đi vào `${dir}v${index}` tại quãng s, lệch ngang u (dương = bên phải). Hướng đi = DIR_VEC[dir]. */
export function approachPoint(dir: Dir, index: 1 | 2 | 3, s: number, u = 0): Vec {
  const f = DIR_VEC[dir];
  const r = rightVec(f);
  const back = NGA_TU.ixHalf + NGA_TU.arm - s;
  const side = (index - 0.5) * NGA_TU.laneWidth + u;
  return { x: -f.x * back + r.x * side, y: -f.y * back + r.y * side };
}

/** Quãng s của điểm cách vạch dừng `toLine` mét (cản trước). */
export const sAtLine = (toLine: number): number => NGA_TU.arm - toLine;

/**
 * Chỗ đứng của người đi bộ trên vỉa hè quanh ngã tư, đặt theo hướng người chơi (gần = phía người chơi đi tới;
 * phải / trái theo hướng đi của người chơi). Toạ độ trong khung người chơi: dọc (m, âm = trước vạch dừng của người
 * chơi), ngang (m, dương = bên phải).
 */
export const PEDESTRIAN_SPOTS: Readonly<Record<string, { along: number; side: number }>> = {
  "goc-phai-gan": { along: -NGA_TU.ixHalf + 1.5, side: NGA_TU.roadHalf + 2.2 },
  "goc-trai-gan": { along: -NGA_TU.ixHalf + 1.5, side: -(NGA_TU.roadHalf + 2.2) },
  "goc-phai-xa": { along: NGA_TU.ixHalf - 1.5, side: NGA_TU.roadHalf + 2.2 },
  "goc-trai-xa": { along: NGA_TU.ixHalf - 1.5, side: -(NGA_TU.roadHalf + 2.2) },
  "via-he-phai": { along: -NGA_TU.ixHalf - 12, side: NGA_TU.roadHalf + 2.6 },
};

/** Đổi toạ độ khung người chơi (dọc, ngang) → thế giới. */
export function frameToWorld(dir: Dir, along: number, side: number): Vec {
  const f = DIR_VEC[dir];
  const r = rightVec(f);
  return { x: f.x * along + r.x * side, y: f.y * along + r.y * side };
}

/** Loại tác nhân trong mẫu: "heavy" = xe lớn của mẫu (engine: loại "container" với xe lớn đang chọn). */
export type ActorType = "motorbike" | "car" | "bus" | "truck" | "heavy" | "pedestrian";
export type HeavyKind = "xe-tai";

export const ACTOR_DIMS: Readonly<Record<Exclude<ActorType, "heavy">, { length: number; width: number }>> = {
  motorbike: { length: 1.9, width: 0.8 },
  car: { length: 4.5, width: 1.8 },
  bus: { length: 10.5, width: 2.5 },
  truck: { length: 7.5, width: 2.3 },
  pedestrian: { length: 0.5, width: 0.5 },
};
export const HEAVY_DIMS: Readonly<Record<HeavyKind, { length: number; width: number }>> = {
  "xe-tai": { length: 8.6, width: 2.4 },
};

export function dimsOf(type: ActorType, heavy: HeavyKind): { length: number; width: number } {
  return type === "heavy" ? HEAVY_DIMS[heavy] : ACTOR_DIMS[type];
}
