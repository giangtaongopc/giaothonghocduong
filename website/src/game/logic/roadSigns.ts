// Biển báo trên đường trong các cảnh 3D (minh hoạ – vẽ đơn giản hoá, không thay hình mẫu trong quy chuẩn, không ghi
// mã hiệu biển). Thuần TypeScript: vị trí biển tính ở đây (dùng chung cho vòng xoay, ngã tư, chế độ lái), hình vẽ ở
// components/RoadSigns.tsx.

export type RoadSignKind =
  /** Biển tròn xanh, 3 mũi tên chạy vòng – nơi giao nhau chạy theo vòng xuyến */
  | "vong-xuyen"
  /** Biển tam giác vàng: sắp tới nơi giao nhau chạy theo vòng xuyến */
  | "canh-bao-vong-xuyen"
  /** Biển tam giác vàng: đường người đi bộ cắt ngang */
  | "nguoi-di-bo"
  /** Biển vuông xanh: nơi người đi bộ sang đường */
  | "cho-qua-duong"
  /** Biển tam giác vàng: trẻ em (gần trường học) */
  | "tre-em"
  /** Biển tam giác vàng: giao nhau có đèn tín hiệu */
  | "den-tin-hieu"
  /** Biển tam giác vàng: giao nhau với đường sắt có rào chắn */
  | "duong-sat"
  /** Biển tròn viền đỏ: cấm xe đạp, xe đạp điện (minh hoạ – lên cầu vượt dành cho ô tô) */
  | "cam-xe-dap";

export const ROAD_SIGN_NAMES: Record<RoadSignKind, string> = {
  "vong-xuyen": "Nơi giao nhau chạy theo vòng xuyến",
  "canh-bao-vong-xuyen": "Cảnh báo: sắp tới vòng xuyến",
  "nguoi-di-bo": "Cảnh báo: đường người đi bộ cắt ngang",
  "cho-qua-duong": "Nơi người đi bộ sang đường",
  "tre-em": "Cảnh báo: trẻ em",
  "den-tin-hieu": "Cảnh báo: giao nhau có đèn tín hiệu",
  "duong-sat": "Cảnh báo: giao nhau với đường sắt có rào chắn",
  "cam-xe-dap": "Biển cấm: xe đạp, xe đạp điện",
};

export interface RoadSignSpot {
  kind: RoadSignKind;
  /** Chân cột (toạ độ bản đồ: x Đông, y Bắc). */
  x: number;
  y: number;
  /** Hướng mặt biển nhìn về (rad) – ngược chiều xe đang tới. */
  face: number;
  /** Tâm mặt biển cao bao nhiêu (m), mặc định 2,4. */
  h?: number;
  /** false: gắn lên cột có sẵn (cột đèn) – không dựng cột riêng. */
  pole?: boolean;
}

/** Xoay một biển quanh gốc toạ độ góc `a` (rad, ngược chiều kim đồng hồ) – dùng cho cảnh đối xứng 4 nhánh. */
export function rotateSign(s: RoadSignSpot, a: number): RoadSignSpot {
  const c = Math.cos(a);
  const n = Math.sin(a);
  return { ...s, x: s.x * c - s.y * n, y: s.x * n + s.y * c, face: s.face + a };
}
