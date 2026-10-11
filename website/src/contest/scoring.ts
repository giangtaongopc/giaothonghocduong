// Chấm một câu (đặc tả mục 4.3, 4.4). Dùng cho XEM TRƯỚC ở dashboard; ở trận thật server tính điểm (giai đoạn 5 viết
// hàm SQL tương ứng và test so khớp với file này).

import type { ContestAnswer, ContestKind, ContestResponse } from "./types";

/** Đúng hoàn toàn mới tính (câu xếp thứ tự / ghép: sai một vị trí là sai). */
export function isCorrect(kind: ContestKind, answer: ContestAnswer, response: ContestResponse): boolean {
  if (kind === "priority_order") {
    const levels = answer.levels ?? {};
    const order = response.order ?? [];
    const ids = Object.keys(levels);
    if (order.length !== ids.length || new Set(order).size !== order.length || !order.every((id) => id in levels)) return false;
    // Nhiều xe cùng mức (Điều 27 khoản 2) → đúng khi mức không giảm từ trên xuống
    return order.every((id, i) => i === 0 || levels[order[i - 1]] <= levels[id]);
  }
  if (kind === "priority_match") {
    const pairs = answer.pairs ?? {};
    const got = response.pairs ?? {};
    const keys = Object.keys(pairs);
    return keys.length > 0 && keys.length === Object.keys(got).length && keys.every((k) => got[k] === pairs[k]);
  }
  return typeof response.choice === "string" && response.choice === answer.choice;
}

/**
 * Điểm theo từng giây: đúng → điểm tối đa × thời gian còn lại / thời gian trả lời (không thấp hơn điểm sàn); sai → 0.
 * elapsed tính từ lúc hiện đáp án, đã chặn trong [0, thời gian trả lời] (trả lời trong ân hạn 1,5 s vẫn nhận).
 */
export function speedPoints(correct: boolean, maxPoints: number, minPoints: number, answerSec: number, elapsedMs: number): number {
  if (!correct) return 0;
  const limitMs = answerSec * 1000;
  const elapsed = Math.min(Math.max(elapsedMs, 0), limitMs);
  return Math.max(minPoints, Math.round((maxPoints * (limitMs - elapsed)) / limitMs));
}

/** Mức điểm xếp hạng 40–30–20–10 quy theo điểm tối đa của câu (người nhanh nhất được điểm tối đa). */
export const RANK_SHARES = [1, 0.75, 0.5, 0.25] as const;

export function rankPoints(rank: number, maxPoints: number): number {
  return rank >= 1 && rank <= RANK_SHARES.length ? Math.round(maxPoints * RANK_SHARES[rank - 1]) : 0;
}
