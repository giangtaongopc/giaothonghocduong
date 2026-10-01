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
