// Chấm điểm dùng chung cho mọi màn. Server vẫn kiểm tra lại giới hạn (xem Edge Function submit-score).

export interface Mistake {
  /** Mã lỗi, khớp regex ^[A-Z_]{2,40}$ phía server. */
  code: string;
  /** Giây kể từ lúc bắt đầu lượt chơi. */
  t: number;
}

export interface LevelResult {
  score: number;
  maxScore: number;
  mistakes: Mistake[];
}

export function clampScore(score: number, maxScore: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(maxScore, Math.round(score)));
}

/** Sao: ≥ 50% = 1 sao, ≥ 80% = 2 sao, 100% và không lỗi = 3 sao. */
export function starsFor(score: number, maxScore: number, mistakeCount: number): 0 | 1 | 2 | 3 {
  const pct = maxScore > 0 ? score / maxScore : 0;
  if (pct >= 1 && mistakeCount === 0) return 3;
  if (pct >= 0.8) return 2;
  if (pct >= 0.5) return 1;
  return 0;
}

/** Ngưỡng chứng nhận mặc định: ≥ 80% điểm tối đa ở mọi màn đang mở. */
export const CERTIFICATE_THRESHOLD = 0.8;

export function passesCertificate(score: number, maxScore: number): boolean {
  return score >= Math.ceil(maxScore * CERTIFICATE_THRESHOLD);
}

// ---- Chế độ lái xe góc nhìn thứ nhất (GĐ5) ----------------------------------------------------------------
// Mức trừ / cộng điểm là THÔNG SỐ TRÒ CHƠI (chỉnh để khen nhiều hơn phạt), không phải mức phạt theo pháp luật.
// Căn cứ pháp lý của từng mã: src/content/feedback.json (Luật Trật tự, an toàn giao thông đường bộ 36/2024/QH15).

export type DriveRole = "motorbike" | "container";

export const DRIVE_CODES = [
  "IN_BLIND_ZONE",
  "LANE_CHANGE_NO_SIGNAL",
  "LANE_CHANGE_UNSAFE",
  "COLLISION",
  "RED_LIGHT",
  /** Đèn vàng mà còn đủ quãng phanh êm vẫn đi qua vạch dừng (Điều 11 khoản 4 điểm b). */
  "YELLOW_LIGHT",
  "MOTORBIKE_SPOTTED",
  "MOTORBIKE_MISSED",
  "TURN_WITH_BIKE_RIGHT",
  "HARSH_STEERING",
] as const;

export type DriveCode = (typeof DRIVE_CODES)[number];

/** Các mã là điểm cộng (hành vi đúng) – không tính là lỗi. */
export const DRIVE_POSITIVE: ReadonlySet<DriveCode> = new Set<DriveCode>(["MOTORBIKE_SPOTTED"]);

/** Mã lỗi theo vai (đặc tả 9.1). */
export const DRIVE_ROLE_CODES: Record<DriveRole, readonly DriveCode[]> = {
  motorbike: ["IN_BLIND_ZONE", "LANE_CHANGE_NO_SIGNAL", "LANE_CHANGE_UNSAFE", "COLLISION", "RED_LIGHT", "YELLOW_LIGHT"],
  container: [
    "MOTORBIKE_SPOTTED",
    "MOTORBIKE_MISSED",
    "TURN_WITH_BIKE_RIGHT",
    "HARSH_STEERING",
    "COLLISION",
    "RED_LIGHT",
    "YELLOW_LIGHT",
    "LANE_CHANGE_NO_SIGNAL",
    "LANE_CHANGE_UNSAFE",
  ],
};

export interface DriveEvent extends Mistake {
  code: DriveCode;
  /** IN_BLIND_ZONE: số giây liên tục ở trong vùng tài xế không thấy. */
  dur?: number;
}

/** Mỗi mã: điểm trừ (hoặc cộng) mỗi lần và mức tối đa cho cả lượt. */
export const DRIVE_POINTS: Record<DriveCode, { each: number; cap: number }> = {
  /** Mỗi giây quá 1 giây đầu (đi ngang qua nhanh thì không bị trừ). */
  IN_BLIND_ZONE: { each: 4, cap: 40 },
  LANE_CHANGE_NO_SIGNAL: { each: 8, cap: 24 },
  LANE_CHANGE_UNSAFE: { each: 15, cap: 30 },
  COLLISION: { each: 25, cap: 50 },
  RED_LIGHT: { each: 20, cap: 40 },
  YELLOW_LIGHT: { each: 10, cap: 20 },
  MOTORBIKE_SPOTTED: { each: 5, cap: 15 },
  MOTORBIKE_MISSED: { each: 25, cap: 75 },
  TURN_WITH_BIKE_RIGHT: { each: 25, cap: 50 },
  HARSH_STEERING: { each: 5, cap: 15 },
};

/** Thời gian đầu mỗi lần vào vùng mù không bị trừ (s). */
export const BLIND_GRACE = 1;

export interface DriveScore {
  score: number;
  /** Điểm trừ theo từng mã (đã chặn mức tối đa). */
  deductions: Partial<Record<DriveCode, number>>;
  bonus: number;
  /** Số lỗi (không tính điểm cộng). */
  mistakeCount: number;
}

/**
 * Điểm một lượt lái 0–100: 100 − tổng điểm trừ (mỗi mã có mức tối đa) + điểm cộng (MOTORBIKE_SPOTTED, chỉ bù
 * lại điểm đã mất, không vượt 100).
 */
export function scoreDriveRun(events: readonly DriveEvent[]): DriveScore {
  const raw: Partial<Record<DriveCode, number>> = {};
  let mistakeCount = 0;
  for (const e of events) {
    const p = DRIVE_POINTS[e.code];
    if (!p) continue;
    const amount = e.code === "IN_BLIND_ZONE" ? p.each * Math.max(0, (e.dur ?? 0) - BLIND_GRACE) : p.each;
    raw[e.code] = (raw[e.code] ?? 0) + amount;
    if (!DRIVE_POSITIVE.has(e.code)) mistakeCount++;
  }
  const deductions: Partial<Record<DriveCode, number>> = {};
  let lost = 0;
  let bonus = 0;
  for (const code of DRIVE_CODES) {
    const v = raw[code];
    if (v === undefined) continue;
    const capped = Math.round(Math.min(v, DRIVE_POINTS[code].cap));
    if (DRIVE_POSITIVE.has(code)) bonus += capped;
    else {
      deductions[code] = capped;
      lost += capped;
    }
  }
  return { score: clampScore(100 - lost + bonus, 100), deductions, bonus, mistakeCount };
}

/** Danh sách lỗi gửi lên máy chủ (mã + thời điểm), bỏ điểm cộng. */
export function driveMistakes(events: readonly DriveEvent[]): Mistake[] {
  return events.filter((e) => !DRIVE_POSITIVE.has(e.code)).map((e) => ({ code: e.code, t: Math.round(e.t * 10) / 10 }));
}
