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
