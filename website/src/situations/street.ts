// ĐƯỜNG TRƯỚC CỔNG TRƯỜNG – hình học dùng chung cho cảnh 3D (SchoolStreetWorld) và đường đi của xe trong tình huống.
// Đường thẳng chạy theo trục Bắc – Nam (x = 0 là tim đường), mỗi chiều 6 m: làn ô tô sát tim đường, làn xe máy / xe
// thô sơ sát lề. Cổng trường ở vỉa hè phía Đông (bên phải chiều đi lên phía Bắc), vạch người đi bộ ngay trước cổng.
// Kích thước là THÔNG SỐ MINH HOẠ (không trích quy chuẩn).
import { PathBuilder, type Path } from "./timeline";

export const ST = {
  /** Nửa bề rộng mặt đường (tim → lề), vạch chia làn ô tô / xe máy, bề rộng vỉa hè. */
  half: 6,
  laneSplit: 3.2,
  sidewalk: 4,
  /** Đường vẽ từ y = −len tới y = +len. */
  len: 130,
  /** Cổng trường: tâm theo y, bề rộng lối vào (theo y). */
  gateY: 30,
  gateW: 8,
  /** Vạch người đi bộ: tâm theo y, bề rộng (theo y). */
  zebraY: 21,
  zebraW: 4,
} as const;

/** Tâm làn (x) của chiều đi lên phía Bắc; chiều xuống phía Nam lấy đối xứng (âm). */
export const LANE_X = { car: 1.6, moto: 4.6, motoLeft: 3.7, curb: 5.3 } as const;

const N = Math.PI / 2;
const S = -Math.PI / 2;

/** Đi thẳng lên phía Bắc ở x, bắt đầu tại y0, dài len. */
export const north = (x: number, y0: number, len = 200): Path => new PathBuilder(x, y0, N).straight(len).build();
/** Đi thẳng xuống phía Nam ở x (thường âm), bắt đầu tại y0. */
export const south = (x: number, y0: number, len = 200): Path => new PathBuilder(x, y0, S).straight(len).build();
/** Đi ngang đường (người đi bộ): từ (x0, y) tới x1. */
export const across = (x0: number, x1: number, y: number): Path => new PathBuilder(x0, y, x1 > x0 ? 0 : Math.PI).straight(Math.abs(x1 - x0)).build();

// ---------------------------------------------------------------------------------------------------------------
// HẺM KHU DÂN CƯ: đường hẹp 2 chiều (mỗi chiều một làn 3,5 m), vỉa hè hẹp, nhà sát mép đường che khuất miệng hẻm.
// ---------------------------------------------------------------------------------------------------------------
export const HEM = {
  half: 3.5,
  sidewalk: 1.2,
  len: 110,
  /** Miệng hẻm bên phải (phía Đông) và bên trái (phía Tây): tâm theo y, bề rộng hẻm. */
  alleyEastY: 26,
  alleyWestY: 58,
  alleyW: 3.4,
} as const;

// ---------------------------------------------------------------------------------------------------------------
// ĐƯỜNG NGANG ĐƯỜNG SẮT: đường 2 làn chạy Bắc – Nam, đường ray cắt CHÉO tại y = RAIL.y (lệch `angle` so với trục Đông).
// ---------------------------------------------------------------------------------------------------------------
export const RAIL = {
  half: 3.5,
  y: 40,
  /** Hướng đường ray (rad, từ hướng Đông) – cắt chéo mặt đường. */
  angle: (22 * Math.PI) / 180,
  /** Vạch dừng (chiều đi lên phía Bắc) và thanh chắn: khoảng cách tới tim đường ray theo trục đường. */
  stop: 8,
  barrier: 6,
} as const;

/** Tim đường ray đi qua (0, RAIL.y): y của đường ray tại hoành độ x. */
export const railYAt = (x: number) => RAIL.y + Math.tan(RAIL.angle) * x;

/** Đoàn tàu chạy dọc đường ray từ phía Tây sang Đông (điểm đầu tàu bắt đầu cách giao cắt `before` mét). */
export const trainPath = (before = 160): Path => {
  const c = Math.cos(RAIL.angle);
  const s = Math.sin(RAIL.angle);
  return new PathBuilder(-c * before, RAIL.y - s * before, RAIL.angle).straight(before * 2).build();
};

// ---------------------------------------------------------------------------------------------------------------
// CHÂN CẦU VƯỢT: mỗi chiều 9 m; từ y = OVER.rampY hai làn sát tim đường (0 – 3,5 m) lên cầu vượt (chỉ ô tô), dải phân
// cách 3,5 – 4,5 m, đường gom bên phải 4,5 – 9 m đi dưới mặt đất (xe đạp điện, xe máy).
// ---------------------------------------------------------------------------------------------------------------
export const OVER = {
  half: 9,
  ramp: 3.5,
  gom: 4.5,
  rampY: 42,
  grade: 0.06,
  len: 130,
} as const;

/** Độ cao mặt đường (m) tại (x, y) trong cảnh `scene` – chỉ cầu vượt có dốc. */
export function groundAt(scene: string, x: number, y: number): number {
  if (scene !== "cau-vuot" || y <= OVER.rampY || Math.abs(x) >= OVER.ramp + 0.2) return 0;
  return (y - OVER.rampY) * OVER.grade;
}
