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
  // ---- Lỗi "lái một tay" (mục 2.4) – bản dễ chơi 19/10: bàn phím / nút bấm coi như hai tay luôn nắm ----
  oneHandWarnSec: 0.5,
  oneHandFaultSec: 1.5,
  oneHandMinSpeed: 0.05,
  /** Ngoái đầu: camera quay ra sau trong ~1 giây */
  lookSec: 1.0,
  /** Đứng yên (dưới mức này) thì phím / nút trái-phải = ngoái đầu quan sát */
  lookWhenBelow: 0.15,
  /** Vạch: lần chạm mới được tính sau khi rời vạch ít nhất ngần này giây */
  lineRetouchSec: 0.3,
  // ---- Bàn phím / nút bấm: góc lái và ga tăng dần, không giật ----
  keySteerRate: 2.4,
  keySteerReturn: 3.5,
  keyThrottleFullSec: 1.2,
  keyBrakeRampSec: 0.2,
  // ---- Nghiêng máy (tuỳ chọn) ----
  tiltFullDeg: 25,
  tiltDeadDeg: 2.5,
  tiltSmoothing: 0.35,
  // ---- Tạm dừng khi thiết bị đang di chuyển / rung mạnh ----
  shakeAccel: 4,
  shakeSec: 1,
  // ---- Số liệu buổi thử: "đã quen tay" = chạy liên tục ngần này giây không chạm chân / đổ xe ----
  familiarCleanSec: 20,
} as const;

/**
 * SÂN SA HÌNH A1 – 4 bài theo thứ tự: 1) hình số 8 → 2) đường thẳng → 3) đường có vạch cản → 4) đường gồ ghề.
 * Bố cục theo sơ đồ sân người dùng gửi 19/10 (xuất phát góc trên phải, vào hình số 8, ra cửa dưới trái, chạy đường
 * thẳng sang trái, quay đầu vào đường vạch cản sang phải, quay đầu vào đường gồ ghề sang trái tới đích).
 * KÍCH THƯỚC GẦN ĐÚNG – chờ Quy chuẩn trung tâm sát hạch. Lộ trình trong hình số 8 là TẠM (chờ giải nghĩa cụm
 * "nửa hình số 3" ở mục 1.1 Thông tư 108/2026/TT-BCA).
 */
export const EXAM_COURSE = {
  approximate: true,
  pavement: { minX: -13, minY: -9.5, maxX: 21.5, maxY: 13.5 },
  /** Ô xuất phát + hướng xe (độ, 0 = bắc, dương = theo chiều kim đồng hồ) */
  start: { x: 19.3, y: 10.8, headingDeg: -135, w: 2.6, h: 2.6 },
  lineWidth: 0.1,
  tireWidth: 0.08,
  /** Bài 1: hai vòng tròn tiếp xúc (tâm trên, tâm dưới), bán kính đường tâm, bề rộng làn; cửa vào / ra (độ, toán học) */
  figure8: { x: 14, yTop: 5.5, yBottom: 0, radius: 2.75, width: 1.3, entryDeg: 45, exitDeg: 225, gapDeg: 20 },
  /** Bài 2: đường thẳng (chạy từ x0 sang x1) */
  straight: { y: -6, x0: 8, x1: -8, width: 1.0 },
  /** Bài 3: đường có vạch cản – vạch cản mọc xen kẽ từ mép trên / mép dưới */
  slalom: { y: -1, x0: -8, x1: 7, width: 2.4, barLen: 1.15, bars: [-5, -2, 1, 4] },
  /** Bài 4: đường gồ ghề – các gờ ngang làn */
  bumps: { y: 4, x0: 7, x1: -8, width: 1.2, step: 1.0, strip: 0.3 },
  /** Vạch đích (sau đường gồ ghề) và ô kết thúc */
  finish: { x: -9.3, boxMinX: -12.5, boxMaxX: -9.6, boxMinY: 2.4, boxMaxY: 5.6 },
  /** Bán kính hai đoạn quay đầu (sân trống, không vạch) */
  turnRadius: 2.5,
} as const;
