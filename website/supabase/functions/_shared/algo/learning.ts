// Thuật toán A – HỌC THÍCH ỨNG (đặc tả prompt 2 mục A6, A7). Thuần TypeScript: dùng ở trình duyệt (luyện tập) và Edge
// Function (xếp hạng: cập nhật năng lực học sinh θ, độ khó câu b, lịch ôn).
//
//  - Rasch / Elo cho cả người học và câu hỏi: P(đúng) = 1 / (1 + e^−(θ − b)); sau mỗi câu θ ← θ + K·(y − P),
//    b ← b − K·(y − P), K giảm dần theo số lượt.
//  - Chọn câu thích ứng: b ≈ θ − 0,85 → P(đúng) ≈ 70%.
//  - Ôn tập Leitner trên MÃ HIỂU SAI (không phải câu cụ thể): sai → hộp 1 (ôn sau 1 ngày); đúng → lên hộp (3, 7, 14 ngày).
//    Câu ôn là biến thể MỚI của một mẫu có cùng mã hiểu sai.

/** b ≈ θ − 0,85 → xác suất làm đúng ≈ 70%. */
export const TARGET_OFFSET = 0.85;

export function pCorrect(theta: number, b: number): number {
  return 1 / (1 + Math.exp(-(theta - b)));
}

/** Hệ số K: lớn lúc đầu (học nhanh), giảm dần theo số lượt n, không dưới 0,05. */
export function kFactor(n: number): number {
  return 0.05 + 0.35 / (1 + Math.max(0, n) / 15);
}

export interface EloResult {
  theta: number;
  b: number;
  /** Xác suất làm đúng dự đoán trước khi trả lời. */
  p: number;
}

/** Cập nhật sau một câu: y = 1 nếu đúng. nLearner / nItem: số lượt đã có của học sinh / của câu. */
export function eloUpdate(theta: number, b: number, y: 0 | 1, nLearner: number, nItem: number): EloResult {
  const p = pCorrect(theta, b);
  return { theta: theta + kFactor(nLearner) * (y - p), b: b - kFactor(nItem) * (y - p), p };
}

export const targetDifficulty = (theta: number): number => theta - TARGET_OFFSET;

/** Chọn câu có độ khó gần b mục tiêu nhất; hoà thì giữ thứ tự danh sách (danh sách đã xáo bằng PRNG ở nơi gọi). */
export function pickAdaptive<T extends { b: number }>(items: readonly T[], theta: number): T | null {
  const target = targetDifficulty(theta);
  let best: T | null = null;
  let bestD = Infinity;
  for (const it of items) {
    const d = Math.abs(it.b - target);
    if (d < bestD) {
      best = it;
      bestD = d;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------------------------------------------------
// Leitner theo mã hiểu sai
// ---------------------------------------------------------------------------------------------------------------------
/** Khoảng ôn (ngày) của hộp 1…4. */
export const LEITNER_DAYS = [1, 3, 7, 14] as const;

export interface LeitnerCard {
  code: string;
  box: 1 | 2 | 3 | 4;
  /** Ngày ôn kế tiếp YYYY-MM-DD (giờ Việt Nam ở nơi gọi). */
  due: string;
}

/** Cộng n ngày vào ngày YYYY-MM-DD (lịch dương, không phụ thuộc múi giờ máy). */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d) + n * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}

/**
 * Cập nhật thẻ của một mã hiểu sai sau khi trả lời một câu có mã đó:
 *  - chọn đúng lựa chọn sai mang mã này (y = 0) → hộp 1, ôn sau 1 ngày;
 *  - trả lời đúng câu có mã này → lên một hộp (tối đa hộp 4). Chưa từng sai mã này → không cần thẻ (null).
 */
export function leitnerReview(card: LeitnerCard | null, code: string, correct: boolean, today: string): LeitnerCard | null {
  if (!correct) return { code, box: 1, due: addDays(today, LEITNER_DAYS[0]) };
  if (!card) return null;
  const box = Math.min(4, card.box + 1) as LeitnerCard["box"];
  return { code, box, due: addDays(today, LEITNER_DAYS[box - 1]) };
}

/** Các mã đến hạn ôn (due ≤ hôm nay): hạn sớm trước, cùng hạn thì hộp thấp trước. */
export function dueCodes(cards: readonly LeitnerCard[], today: string): string[] {
  return cards
    .filter((c) => c.due <= today)
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : a.box - b.box || (a.code < b.code ? -1 : 1)))
    .map((c) => c.code);
}
