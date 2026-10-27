// CẤU HÌNH Sa hình A1 – mọi con số chỉnh được đặt ở đây (đặc tả mục 3, 4, 2.4).
// Kích thước sân: Thông tư 108/2026/TT-BCA không ghi; tiêu chuẩn nằm ở Quy chuẩn kỹ thuật quốc gia về trung tâm sát
// hạch. Hiện dùng giá trị GẦN ĐÚNG (giao diện ghi "Hình sân mô phỏng gần đúng"); có quy chuẩn thì chỉ sửa file này.
// Đơn vị: mét, giây, radian.

/** Phiên bản mô hình chuyển động. 2 (19/10): rẽ theo ĐỘ NGHIÊNG + ga theo nấc (giữ tốc độ). 3 (21/10): chậm hơn, ga giữ / buông. 4 (21/10): buông ga vẫn bò đều, lái nhạy, hỗ trợ bám đường. 5: xe số + chết máy. Lượt cũ không chạy lại. */
export const SA_ENGINE_VERSION = 5;
/** Bước mô phỏng cố định (mục 2): 60 bước / giây, không phụ thuộc tốc độ khung hình. */
export const STEP_DT = 1 / 60;

/**
 * Độ nghiêng HIỂN THỊ so với độ nghiêng mô phỏng (người dùng 27/10: xe nghiêng quá nhiều). Mô phỏng vẫn dùng đủ góc
 * (góc nghiêng quyết định bán kính cua – đổi thì xe cua rộng ra, bài số 8 / vòng tròn khó qua và lệch chấm điểm), chỉ
 * mô hình xe + người lái nghiêng ít hơn: tối đa ~0,55 × 0,4 ≈ 13° khi đi chậm, chạy nhanh còn ít hơn. Buồng lái góc nhìn
 * thứ nhất nghiêng nhẹ hơn nữa (đỡ chóng mặt).
 */
export const VISUAL_LEAN = 0.4;
export const COCKPIT_LEAN = 0.25;

/**
 * MÔ HÌNH CHUYỂN ĐỘNG + THĂNG BẰNG (đặc tả nâng cấp mục 2) – MỘT nơi chứa mọi thông số để chỉnh khi thử với học sinh
 * (bảng chỉnh trực tiếp: mở trang với ?dev=1). Không "as const": bảng chỉnh sửa trực tiếp các con số này.
 */
export const PHYSICS = {
  /** Người dùng chốt 21/10: XE SỐ (4 số, ly hợp tự động kiểu Wave – dừng xe ở số thấp không chết máy) */
  vehicle: "xe_so" as "tay_ga" | "xe_so",
  // ---- XE SỐ (người dùng mô tả 21/10): số 1 – đường khó đi, số 2 – lên dốc cầu: KÉO RẤT MẠNH, phóng nhanh, nhả ga ghìm
  //      mạnh; số 3 – ga trung bình, êm: THI SA HÌNH CHẠY SỐ 3 SUỐT (kể cả xuất phát); số 4 – ga yếu, chạy đường dài.
  //      Chỉ số 0 = số N (không truyền lực – nổ máy ở N rồi mới vào số). Theo từng số: tốc độ tối đa, tốc độ bò khi buông
  //      ga, hệ số kéo (tăng tốc), độ nhạy ga, hệ số ghìm máy khi nhả ga;
  //      Số nào cũng chạy được cả bài (người dùng 22/10: khoá cứng số 3 là sai thực tế).
  //      gearStall: ĐANG CHẠY ở số đó (đã nhanh hơn 1 m/s) mà để xe chậm dưới mức này (m/s) liên tục stallSec giây – kể cả
  //      khi phanh – = CHẾT MÁY (mục 3.6, quên về số). Xuất phát từ chỗ đứng yên ở số 4 không chết máy, chỉ lên tốc chậm ----
  gearMax: [0, 3.0, 3.4, 3.6, 4.0],
  gearIdle: [0, 1.3, 1.4, 1.5, 1.7],
  gearAccel: [0, 2.6, 2.0, 1.0, 0.55],
  gearGain: [0, 2.2, 1.7, 1.0, 0.7],
  gearEngineBrake: [0, 2.2, 1.6, 1.0, 0.6],
  gearStall: [0, 0, 0, 0, 0.5],
  stallSec: 0,
  /** Chiều dài cơ sở (trục bánh trước – sau) – dùng để tìm vị trí bánh trước */
  wheelbase: 1.25,
  // ---- Rẽ theo độ nghiêng: lệnh lái → độ nghiêng mục tiêu; hướng đổi theo nghiêng × tốc độ × hệ số rẽ ----
  /** Độ nghiêng tối đa khi đi chậm (rad); chạy nhanh giảm dần: maxLean / (1 + v²/leanFadeSpeed²) */
  maxLean: 0.55,
  leanFadeSpeed: 3.6,
  /** Hệ số rẽ: tốc độ quay (rad/s) = turnGain × nghiêng × tốc độ  →  bán kính vòng = 1 / (turnGain × nghiêng) */
  turnGain: 1.0,
  /** Lò xo + giảm chấn của độ nghiêng (chống lắc): độ cứng, tỉ số giảm chấn (1 = vừa đủ, không lắc) */
  leanStiffness: 55,
  leanDamping: 1.0,
  // ---- Lệnh ga (0..1) = tốc độ muốn đạt (tỉ lệ của maxSpeed); xe tự tăng / giảm tốc tới đó. Buông ga = 0 → chậm dần ----
  /** Tốc độ tối đa trong sân (3,6 m/s ≈ 13 km/h – sa hình đi chậm, không thưởng tốc độ; người dùng thử máy thật 21/10: 18 km/h quá nhanh) */
  maxSpeed: 3.6,
  /** Độ "bám" tốc độ của bộ giữ ga (1/s), gia tốc tối đa khi tăng ga, giảm tốc khi nhả ga (phanh động cơ) */
  cruiseGain: 1.3,
  accel: 1.1,
  engineBrake: 1.0,
  rolling: 0.15,
  /** Giảm tốc tối đa của phanh trước / phanh sau */
  frontBrake: 5.5,
  rearBrake: 3.0,
  /** Hệ số bám đường (trên đường gồ ghề giảm) */
  grip: 0.7,
  gripBumps: 0.5,
  gravity: 9.81,
  // ---- Thăng bằng: đi càng chậm càng chòng chành ----
  /** Dưới tốc độ này xe bắt đầu kém vững */
  stableSpeed: 1.2,
  slowRisk: 0.9,
  /** Nghiêng nhiều khi đi chậm, đổi nghiêng giật (lái gắt) khi đi chậm */
  leanRisk: 0.8,
  leanJerkRisk: 0.25,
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
  /** Đang chạy (> movingSpeed) rồi dừng hẳn (< stopSpeed) ngoài ô xuất phát quá footStopSec giây = phải chống chân.
   *  Phanh dừng rồi lên ga đi tiếp ngay (trong footStopSec) thì không tính – người dùng chốt 21/10 (game, không quá khắt khe). */
  movingSpeed: 0.5,
  stopSpeed: 0.1,
  footStopSec: 1,
};
export type PhysicsParams = typeof PHYSICS;

/** BA MỨC HỖ TRỢ (đặc tả nâng cấp mục 4). Xếp hạng / giải đấu chỉ tính mức "thi". */
export type AssistLevel = "quen" | "luyen" | "thi";
/** steerAssist: mức kéo tay lái về lộ trình chuẩn (0 = không) – như "hỗ trợ lái" của game đua xe, người dùng góp ý 21/10 xe dễ văng khỏi làn */
export const ASSIST: Record<AssistLevel, { label: string; hint: string; balance: number; autoThrottle: boolean; steerAssist: number; predict: boolean; ideal: boolean; nearLine: boolean }> = {
  quen: { label: "Làm quen", hint: "Xe tự giữ thăng bằng, ga tự động, tự bám đường – chỉ cần lái", balance: 0, autoThrottle: true, steerAssist: 0.85, predict: true, ideal: true, nearLine: true },
  luyen: { label: "Luyện tập", hint: "Hỗ trợ giữ thăng bằng + bám đường một phần, tự bấm ga / phanh, có đường dự đoán", balance: 0.5, autoThrottle: false, steerAssist: 0.5, predict: true, ideal: false, nearLine: true },
  thi: { label: "Thi thật", hint: "Không hỗ trợ – như bài thi", balance: 1, autoThrottle: false, steerAssist: 0, predict: false, ideal: false, nearLine: false },
};
/** Ga tự động (mức Làm quen): tốc độ giữ theo đoạn (tỉ lệ maxSpeed) */
export const AUTO_THROTTLE = { curve: 0.42, straight: 0.55, slow: 0.42 };

/**
 * CHẤM ĐIỂM (bản đầu, trước GĐ2) – người dùng chốt 21/10: 100 điểm cho CẢ 4 BÀI; bánh xe chạm vạch (bài nào cũng vậy)
 * trừ 5 điểm / lần; dưới 80 điểm là TRƯỢT, kết thúc lượt ngay. Hai bánh cùng đè một chỗ trong penaltyGapSec giây chỉ
 * tính một lần. Người dùng chốt thêm 21/10: CHỐNG CHÂN (dừng hẳn quá footStopSec giây, hoặc mất thăng bằng chạm chân)
 * bị trừ điểm – footDown = 5 là số TẠM, chờ người dùng xác nhận; CHẠY SAI ĐƯỜNG (lệch lộ trình quá offRouteM mét liên
 * tục offRouteSec giây) = TRƯỢT; TẮT MÁY khi xe đang chạy = TRƯỢT; đổ xe tạm bỏ qua (không trừ).
 */
export const PENALTY = { startScore: 100, passScore: 80, penaltyGapSec: 1, offRouteM: 3, offRouteSec: 1.5, timeLimitSec: 180, overtimeStepSec: 15 };
// Số điểm từng lỗi + căn cứ: src/content/sahinhFaults.json (faults.ts). timeLimitSec / overtimeStepSec: mục 3.8 – quá 03 phút
// thì cứ mỗi 15 giây trọn vẹn trừ một lần (chỉ tính ở "Cả bài").

/** Hỗ trợ canh vạch (mục 3) */
export const AIDS = {
  /** Báo gần vạch khi khe hở bánh xe – mép vạch dưới mức này (m); bíp nhanh dần */
  nearLineWarn: 0.35,
  /** Hai thanh khoảng cách trái / phải hiện khi khe hở dưới mức này (m) */
  nearLineShow: 1.0,
  /** Đường dự đoán: mô phỏng trước ngần này giây, mỗi điểm cách nhau (giây) */
  predictSec: 1.5,
  predictStep: 0.1,
};

export const CONTROL = {
  // ---- Lỗi "lái một tay" (giữ cho tay nắm sau này) – bàn phím / nút bấm coi như hai tay luôn nắm ----
  oneHandWarnSec: 0.5,
  oneHandFaultSec: 1.5,
  oneHandMinSpeed: 0.05,
  /** Ngoái đầu: camera quay ra sau trong ~1 giây */
  lookSec: 1.0,
  /** Đứng yên (dưới mức này) thì phím / nút trái-phải = ngoái đầu quan sát */
  lookWhenBelow: 0.15,
  /** Vạch: lần chạm mới được tính sau khi rời vạch ít nhất ngần này giây */
  lineRetouchSec: 0.3,
  // ---- Lái MƯỢT: lệnh lái tăng / giảm dần, thả ra tự trả về từ từ ----
  keySteerRate: 3.5,
  keySteerReturn: 4,
  /** Phanh bóp mạnh dần trong ngần này giây */
  keyBrakeRampSec: 0.2,
  /** GA: giữ nút thì độ mở ga tăng (phần / giây); buông thì về mức ga không tải (phần / giây) */
  throttleRise: 1.2,
  throttleFall: 1.2,
  /** Buông ga mà xe đang chạy: vẫn bò đều như xe số để số 2 nhả ga (0,4 × maxSpeed ≈ 5 km/h) – không tụt tốc, không
   *  chòng chành khi ôm cua (người dùng góp ý 21/10). Phanh tới dừng hẳn (< creepFrom m/s) thì đứng yên. */
  idleThrottle: 0.4,
  creepFrom: 0.3,
  // ---- Tạm dừng khi thiết bị đang di chuyển / rung mạnh ----
  shakeAccel: 4,
  shakeSec: 1,
  // ---- Số liệu buổi thử: "đã quen tay" = chạy liên tục ngần này giây không chạm chân / đổ xe ----
  familiarCleanSec: 20,
};

/** Nghiêng điện thoại để lái (tuỳ chọn) – thông số RIÊNG Android / iOS (cảm biến hai loại máy khác độ nhiễu) */
export const TILT = {
  android: { fullDeg: 24, deadDeg: 2.5, smoothing: 0.3 },
  ios: { fullDeg: 22, deadDeg: 2, smoothing: 0.4 },
};

/**
 * SÂN SA HÌNH A1 – 4 bài theo thứ tự: 1) hình số 8 → 2) đường thẳng → 3) đường có vạch cản → 4) đường gồ ghề.
 * Bố cục theo sơ đồ sân người dùng gửi 19/10 + 21/10 (xuất phát góc trên phải, vào cửa trên phải vòng trên của hình
 * số 8, ra cửa bên trái vòng dưới, chạy đường
 * thẳng sang trái, quay đầu vào đường vạch cản sang phải, quay đầu vào đường gồ ghề sang trái tới đích).
 * KÍCH THƯỚC GẦN ĐÚNG – chờ Quy chuẩn trung tâm sát hạch. Lộ trình hình số 8 theo sơ đồ người dùng gửi 21/10.
 */
/**
 * Hệ số phóng to sân (người dùng góp ý 19/10: sân hẹp + ngắn so với tốc độ, khó canh bài vạch cản → "làm bự ra dài ra",
 * giữ đúng tỉ lệ sơ đồ sân đã gửi). Nhân mọi vị trí / bán kính / bề rộng làn / khoảng cách; không nhân bề rộng vạch sơn,
 * bề rộng lốp, góc. Đây là tỉ lệ cho DỄ TẬP trong mô phỏng, KHÔNG phải kích thước sân theo Quy chuẩn (chưa có số liệu).
 */
export const COURSE_SCALE = 1.5;

const EXAM_COURSE_BASE = {
  approximate: true,
  unit: 1,
  pavement: { minX: -13, minY: -12, maxX: 25.5, maxY: 8 },
  /** Ô xuất phát + hướng xe (độ, 0 = bắc, dương = theo chiều kim đồng hồ) */
  start: { x: 22.4, y: 3.9, headingDeg: 225, w: 2.6, h: 2.6 },
  /** Bề rộng vạch sơn (m) – người dùng 22/10: vạch dày, rõ như sơ đồ sân */
  lineWidth: 0.15,
  tireWidth: 0.08,
  /**
   * Bài 1: hai vòng tròn tiếp xúc (tâm trên, tâm dưới), bán kính đường tâm, bề rộng làn. Theo sơ đồ người dùng gửi
   * 21/10: CỬA VÀO ở góc trên bên phải VÒNG TRÊN (gateInDeg, góc toán học: 0 = đông, ngược chiều kim đồng hồ là dương),
   * CỬA RA ở bên trái VÒNG DƯỚI (gateOutDeg); gateWidth = độ rộng chỗ hở vạch ngoài = bề rộng làn (sơ đồ: cửa hẹp vừa
   * làn); gateStub = 2 đoạn vạch ngắn chìa ra ngoài ở hai mép cửa (như khung cửa trên sơ đồ). Thông tư 05/2024/TT-BGTVT: "tiến
   * đến cửa vào hình số 8, rẽ phải đi một vòng hình số 8, tiến qua nửa hình số 3 đến cửa ra hình số 8".
   */
  figure8: { x: 17.5, yTop: -1, yBottom: -6.5, radius: 2.75, width: 1.3, gateInDeg: 45, gateOutDeg: 172, gateWidth: 1.3, gateStub: 0.8 },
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
};

/** Các khoá KHÔNG phóng to: góc (độ), bề rộng vạch sơn, bề rộng lốp */
const NO_SCALE = new Set(["headingDeg", "gateInDeg", "gateOutDeg", "lineWidth", "tireWidth"]);

function scaleCourse<T>(v: T, k: number, key = ""): T {
  if (typeof v === "number") return (NO_SCALE.has(key) ? v : v * k) as T;
  if (Array.isArray(v)) return v.map((x) => scaleCourse(x, k, key)) as T;
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([kk, x]) => [kk, scaleCourse(x, k, kk)])) as T;
  return v;
}

/** Sân dùng trong mô phỏng = sơ đồ gốc × COURSE_SCALE (`unit` = hệ số, để các khoảng đệm nhỏ trong course.ts nhân theo). */
export const EXAM_COURSE = scaleCourse(EXAM_COURSE_BASE, COURSE_SCALE);
