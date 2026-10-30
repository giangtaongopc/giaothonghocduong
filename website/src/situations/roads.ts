// NGÃ BA và KHÚC CUA – hình học dùng chung cho cảnh 3D (NgaBaWorld, KhucCuaWorld) và đường đi của xe trong tình huống.
// Toạ độ bản đồ: x Đông, y Bắc (mét). Kích thước là THÔNG SỐ MINH HOẠ (không trích quy chuẩn); vị trí biển theo QCVN 41
// Điều 16 (bên phải chiều đi, mép biển cách mép phần xe chạy 0,5–1,7 m).
import { PathBuilder, pathOf, type Path, type Pt } from "./timeline";

const N = Math.PI / 2;
const S = -Math.PI / 2;
const E = 0;
const W = Math.PI;

// ---------------------------------------------------------------------------------------------------------------
// NGÃ BA CHỮ T: đường chính chạy Đông – Tây (tim đường y = 0), mỗi chiều 6 m (làn ô tô sát tim 0–3 m, làn xe máy 3–6 m).
// Đường nhánh 2 chiều từ phía Nam đi lên (tim x = 0), mỗi chiều 3,5 m, nối vào mép đường chính y = −6.
// ---------------------------------------------------------------------------------------------------------------
export const NB = {
  half: 6,
  laneSplit: 3,
  branchHalf: 3.5,
  sidewalk: 3,
  len: 140,
  /** Vạch dừng trên đường nhánh (trùng mép đường chính kéo dài, lùi 0,5 m). */
  stopY: -6.5,
} as const;

/** Tâm làn trên đường chính: chiều đi Đông (phía Nam, y âm) / đi Tây (phía Bắc, y dương). */
export const NB_LANE = { car: 1.5, moto: 4.5 } as const;
/** Tâm làn chiều đi lên phía Bắc trên đường nhánh. */
export const NB_BRANCH_X = 1.75;

/** Đi trên đường chính hướng Đông (từ phía Tây tới) ở làn `y` (âm), xuất phát tại x0. */
export const nbEast = (y: number, x0: number = -NB.len): Path => new PathBuilder(x0, y, E).straight(2 * NB.len).build();
/** Đi trên đường chính hướng Tây (từ phía Đông tới) ở làn `y` (dương). */
export const nbWest = (y: number, x0: number = NB.len): Path => new PathBuilder(x0, y, W).straight(2 * NB.len).build();

/** Từ đường nhánh (đi lên phía Bắc, x = NB_BRANCH_X) rẽ TRÁI vào chiều đi Tây ở làn y (> 0). */
export function nbBranchLeft(y: number, y0 = -80): Path {
  const r = Math.max(3, y);
  return new PathBuilder(NB_BRANCH_X, y0, N)
    .straight(y - r - y0)
    .arc(r, 90)
    .straight(NB.len)
    .build();
}
/** Từ đường nhánh rẽ PHẢI vào chiều đi Đông ở làn y (< 0): bán kính nhỏ (đi sát mép). */
export function nbBranchRight(y: number, y0 = -80): Path {
  const r = 3.2;
  return new PathBuilder(NB_BRANCH_X, y0, N)
    .straight(y - r - y0)
    .arc(r, -90)
    .straight(NB.len)
    .build();
}
/** Đi thẳng lên trên đường nhánh tới gần mép đường chính (để dừng ở vạch). */
export const nbBranchUp = (y0 = -80): Path => new PathBuilder(NB_BRANCH_X, y0, N).straight(-y0 + 40).build();

/** Xe trên đường chính hướng Tây rẽ TRÁI vào đường nhánh (đi xuống phía Nam ở x = −1,75). */
export function nbWestTurnLeft(y: number, x0: number = NB.len, r = 5): Path {
  // từ làn y (đi Tây), cung trái tâm (−1,75 + r, y − r) → ra hướng Nam tại x = −1,75
  return new PathBuilder(x0, y, W)
    .straight(x0 - (-1.75 + r))
    .arc(r, 90)
    .straight(NB.len)
    .build();
}

// ---------------------------------------------------------------------------------------------------------------
// KHÚC CUA KHUẤT: đường 2 chiều, mỗi chiều một làn 3,5 m, vạch tim liền (vạch 1.2 – không được lấn làn). Từ phía Nam đi
// thẳng lên phía Bắc tới y = 0 rồi cua TRÁI 90° (tim đường bán kính KC.r, tâm (−KC.r, 0)), sau đó đi về phía Tây.
// Phía trong khúc cua có tường rào + cây che khuất tầm nhìn.
// ---------------------------------------------------------------------------------------------------------------
export const KC = {
  half: 3.5,
  r: 30,
  len: 140,
  shoulder: 1.2,
} as const;

/** Bán kính tâm làn: chiều em (đi lên rồi sang Tây) ở phía NGOÀI cua; chiều ngược lại ở phía TRONG. */
export const KC_LANE = { out: KC.r + 1.75, in: KC.r - 1.75, outEdge: KC.r + 2.9, inEdge: KC.r - 2.9 } as const;

/** Chiều em: đi lên phía Bắc ở lệch `off` m bên phải tim đường, cua trái, đi về phía Tây. */
export function kcUp(off = 1.75, y0 = -120): Path {
  return new PathBuilder(off, y0, N)
    .straight(-y0)
    .arc(KC.r + off, 90)
    .straight(KC.len)
    .build();
}

/**
 * Chiều ngược lại: từ phía Tây đi sang Đông (lệch `off` m bên phải tim của họ = phía trong cua), cua phải, đi xuống
 * phía Nam. `wide` > 0: ôm cua RỘNG – giữa cua lấn sang làn đối diện tối đa `wide` m (xe dài / chạy nhanh "văng" ra).
 */
export function kcDown(off = 1.75, wide = 0, x0: number = -KC.r - KC.len): Path {
  const pts: Pt[] = [];
  const r0 = KC.r - off;
  for (let x = x0; x < -KC.r; x += 2) pts.push({ x, y: r0 });
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    const a = N - (f * Math.PI) / 2; // từ hướng Bắc của tâm (90°) quay về 0°
    const r = r0 + wide * Math.sin(Math.PI * f) ** 1.5;
    pts.push({ x: -KC.r + r * Math.cos(a), y: r * Math.sin(a) });
  }
  for (let y = -2; y > -KC.len; y -= 2) pts.push({ x: -KC.r + r0, y });
  return pathOf(pts);
}

/** Xe máy / xe đạp đi ngược chiều (từ Tây sang Đông, cua phải xuống Nam) sát mép phải của họ. */
export const kcDownEdge = (x0?: number) => kcDown(2.7, 0, x0);

export const HEADINGS = { N, S, E, W } as const;
