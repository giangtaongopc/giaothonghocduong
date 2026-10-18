// CẤU HÌNH Sa hình A1 – mọi con số chỉnh được đặt ở đây (đặc tả mục 3, 4, 2.4).
// Kích thước sân: Thông tư 108/2026/TT-BCA không ghi; tiêu chuẩn nằm ở Quy chuẩn kỹ thuật quốc gia về trung tâm sát
// hạch. Hiện dùng giá trị GẦN ĐÚNG (giao diện ghi "Hình sân mô phỏng gần đúng"); có quy chuẩn thì chỉ sửa file này.
// Đơn vị: mét, giây, radian.

export const SA_ENGINE_VERSION = 1;
/** Bước mô phỏng cố định (mục 4): 60 bước / giây, không phụ thuộc tốc độ khung hình. */
export const STEP_DT = 1 / 60;

export const PHYSICS = {
  vehicle: "tay_ga" as "tay_ga" | "xe_so",
  /** Chiều dài cơ sở (trục bánh trước – sau) */
  wheelbase: 1.25,
  /** Góc lái tối đa khi đứng yên; giảm dần khi chạy nhanh (maxSteer / (1 + v²/steerFadeSpeed²)) */
  maxSteer: 0.6,
  steerFadeSpeed: 4,
  /** Tốc độ quay tay lái tối đa (rad/s) */
  steerRate: 2.5,
  /** Gia tốc ga tối đa và tốc độ tối đa của sân tập (6 m/s ≈ 22 km/h – bài sa hình đi chậm, không thưởng tốc độ) */
  accel: 2.2,
  maxSpeed: 6,
  drag: 0.05,
  rolling: 0.15,
  /** Giảm tốc tối đa của phanh trước / phanh sau */
  frontBrake: 5.5,
  rearBrake: 3.0,
  /** Hệ số bám đường (trên đường gồ ghề giảm) */
  grip: 0.7,
  gripBumps: 0.5,
  gravity: 9.81,
  // ---- Thăng bằng (mục 4): tốc độ càng thấp càng chòng chành ----
  /** Dưới tốc độ này xe bắt đầu kém vững */
  stableSpeed: 1.8,
  slowRisk: 0.9,
  steerRisk: 0.8,
  steerJerkRisk: 0.25,
  skidRisk: 3,
  bumpRisk: 0.1,
  bumpThrottleJerkRisk: 0.25,
  recover: 0.6,
  /** Mức nguy cơ: chạm chân (nhẹ) / đổ xe (nặng) */
  footDownAt: 0.7,
  fallAt: 1.0,
  /** Sau khi chạm chân, nguy cơ còn lại và tốc độ còn lại (tỉ lệ) */
  afterFootRisk: 0.35,
  afterFootSpeed: 0.7,
  /** Lúc vừa xuất phát từ chỗ đứng yên: ngần này giây chưa tính chòng chành vì đi chậm (chân còn chạm đất) */
  launchSec: 1.5,
  /** Đang chạy (> movingSpeed) rồi dừng hẳn (< stopSpeed) ngoài ô xuất phát = phải chống chân */
  movingSpeed: 0.5,
  stopSpeed: 0.1,
} as const;

export const CONTROL = {
  // ---- Lỗi "lái một tay" (mục 2.4) ----
  oneHandWarnSec: 0.5,
  oneHandFaultSec: 1.5,
  /** Coi như xe đang chuyển động khi tốc độ trên mức này */
  oneHandMinSpeed: 0.05,
  /** Ngoái đầu: camera quay ra sau trong ~1 giây */
  lookSec: 1.0,
  /** Vạch: lần chạm mới được tính sau khi rời vạch ít nhất ngần này giây */
  lineRetouchSec: 0.3,
  // ---- Bàn phím (mục 2.2) ----
  keySteerRate: 2.2,
  keySteerReturn: 3.5,
  keyThrottleFullSec: 1.5,
  keyBrakeRampSec: 0.2,
  // ---- Cảm ứng (mục 2.1) ----
  /** Quãng trượt ngón cái cho "hết ga / hết phanh" = tỉ lệ cạnh ngắn màn hình */
  thumbRange: 0.2,
  /** Vùng chết của ngón cái (tỉ lệ quãng trượt) */
  thumbDead: 0.18,
  /** Bề rộng mỗi vùng tay nắm (tỉ lệ bề ngang màn hình) */
  gripZone: 0.36,
  /** Nghiêng bao nhiêu độ thì lái hết cỡ; vùng chết quanh vị trí thẳng (độ) */
  tiltFullDeg: 25,
  tiltDeadDeg: 2.5,
  /** Làm mượt cảm biến nghiêng (0..1, lớn = bám nhanh) */
  tiltSmoothing: 0.35,
  // ---- Tạm dừng khi thiết bị đang di chuyển / rung mạnh ----
  shakeAccel: 4,
  shakeSec: 1,
  // ---- Số liệu buổi thử: "đã quen tay" = chạy liên tục ngần này giây không cảnh báo / chạm chân / đổ ----
  familiarCleanSec: 20,
} as const;

/** Sân tập GĐ1 (CHƯA theo Thông tư): một đoạn đường thẳng, một hình số 8 đơn giản, một đoạn gồ ghề. */
export const LAB_COURSE = {
  approximate: true,
  /** Mặt sân */
  pavement: { minX: -12, minY: -7, maxX: 12, maxY: 31 },
  /** Ô xuất phát (được thả tay, chống chân) */
  start: { x: 0, y: -4, heading: 0, w: 2.4, h: 3 },
  /** Vạch kẻ: bề rộng 10 cm; bánh xe coi như dải 8 cm */
  lineWidth: 0.1,
  tireWidth: 0.08,
  straight: { x: 0, y0: 0, y1: 12, width: 1.0 },
  bumps: { x: -6, y0: 0, y1: 9, width: 1.2 },
  figure8: { x: 0, y: 15, radius: 3, width: 1.2 },
} as const;
