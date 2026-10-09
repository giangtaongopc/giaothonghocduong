// Bố cục ngã tư dùng chung cho cảnh 3D, bản 2D dự phòng và trang chuyên đề.
// Gốc toạ độ ở tâm ngã tư. Mỗi chiều 2 làn: làn trong (ô tô) và làn ngoài (xe máy, xe đạp).

export const LANE = 3.5;
export const ROAD_HALF = 2 * LANE; // 7 m tính từ tim đường
export const SIDEWALK = 4;
export const ROAD_EXTENT = 90; // chiều dài mỗi nhánh đường tính từ tâm
export const STOP_LINE = 11; // khoảng cách vạch dừng tới tâm ngã tư
export const STOP_LINE_WIDTH = 0.45; // bề rộng vạch dừng
export const CROSSWALK = { near: 10.5, far: 7.6 }; // vạch người đi bộ

/** Xe đạp điện của bạn học sinh (mô hình Scooter) dài 1,8 m. */
export const BIKE_LENGTH = 1.8;

/**
 * Khoảng cách từ đuôi xe đạp điện đang dừng ở vạch tới mũi xe lớn dừng phía sau (m). Xe lớn dừng sát sau xe nhỏ thì
 * cabin cao che khuất, tài xế KHÔNG thấy xe nhỏ – phải chừa khoảng này để xe đạp điện nằm ngoài vùng mù phía trước của
 * mọi xe lớn trên web (dài nhất: xe trộn bê tông 3,2 m) và tài xế thấy được bạn qua kính chắn gió (có test kiểm tra).
 */
export const BIG_WAIT_GAP = 3.5;

/**
 * Chỗ dừng chờ đèn đỏ ở làn hướng Bắc (toạ độ y). Vạch dừng dành cho xe nhỏ dừng trước: xe đạp điện dừng sát vạch,
 * bánh trước cách mép vạch 0,1 m – không đè, không vượt vạch. Xe lớn dừng PHÍA SAU, cách đuôi xe đạp điện
 * BIG_WAIT_GAP – không dừng sát vạch, không dừng sát xe nhỏ.
 */
export const NB_WAIT = {
  /** Tâm xe đạp điện. */
  bikeY: -STOP_LINE - STOP_LINE_WIDTH / 2 - 0.1 - BIKE_LENGTH / 2,
  /** Mũi (cản trước) xe lớn. */
  bigFrontY: -STOP_LINE - STOP_LINE_WIDTH / 2 - 0.1 - BIKE_LENGTH - BIG_WAIT_GAP,
};

/** Đường rẽ phải của xe container (bán kính 14,75 m, đã thử không leo lề) bắt đầu đánh lái khi mũi xe tới đây. */
export const NB_TURN_FROM_Y = -11.5;
/** Đường rẽ trái của xe container (bán kính 12 m, đã thử không leo lề) bắt đầu đánh lái khi mũi xe tới đây. */
export const NB_LEFT_TURN_FROM_Y = -5.25;

/** Tâm các làn hướng Bắc (nhánh phía Nam, x dương). */
export const NORTHBOUND = {
  carLaneX: LANE / 2, // 1.75
  bikeLaneX: LANE * 1.5, // 5.25
};

/** Tâm các làn hướng Đông (nhánh phía Tây/Đông, y âm). */
export const EASTBOUND = { carLaneY: -LANE / 2, bikeLaneY: -LANE * 1.5 };
/** Tâm các làn hướng Tây (y dương). */
export const WESTBOUND = { carLaneY: LANE / 2, bikeLaneY: LANE * 1.5 };

/** Vị trí đèn tín hiệu cho hướng Bắc (góc Đông Nam). */
export const TRAFFIC_LIGHT_NB = { x: 8.6, y: -12.2 };

/** Cổng trường (góc Đông Bắc) – để cảnh có "đường đến trường". */
export const SCHOOL = { x: 30, y: 21, w: 24, d: 12 };

/** Bán kính bo góc vỉa hè (m). Đủ lớn để xe container rẽ không leo lề (đã kiểm tra bằng mô phỏng). */
export const CURB_RADIUS = 8;

/**
 * Đa giác một góc phố (sx, sy = ±1 chọn góc phần tư). offset = 0: mép vỉa hè; offset = SIDEWALK: mép đất bên trong.
 * Góc phía ngã tư được bo tròn, tâm cung tại (ROAD_HALF + CURB_RADIUS) theo cả hai trục.
 */
export function quadrantPolygon(sx: number, sy: number, offset: number, arcSteps = 12): { x: number; y: number }[] {
  const a = ROAD_HALF + offset;
  const R = CURB_RADIUS - offset;
  const c = ROAD_HALF + CURB_RADIUS;
  const far = ROAD_EXTENT;
  const pts = [
    { x: sx * c, y: sy * a },
    { x: sx * far, y: sy * a },
    { x: sx * far, y: sy * far },
    { x: sx * a, y: sy * far },
    { x: sx * a, y: sy * c },
  ];
  for (let i = 1; i <= arcSteps; i++) {
    const t = Math.PI + (i / arcSteps) * (Math.PI / 2);
    pts.push({ x: sx * (c + R * Math.cos(t)), y: sy * (c + R * Math.sin(t)) });
  }
  return pts;
}

export const QUADRANTS: readonly [number, number][] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
