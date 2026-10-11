// Dựng màn hình một câu theo pha – BẢN SAO phía trình duyệt của hàm SQL public.contest_round_view (migration 012).
// Dùng cho "Xem trước đúng như học sinh sẽ thấy" ở dashboard. Test supabase/tests/contestPreview.test.ts so khớp
// kết quả với hàm SQL thật ở mọi pha – sửa một bên thì sửa cả bên kia.

import type { ContestAnswer, ContestKind, ContestResponse, ItemContent, RoundPhase, RoundView } from "./types";
import type { ContestBasis } from "@/lib/contestBasis";

/** Ân hạn nhận câu trả lời sau hạn chót (giờ server) – khớp public.contest_grace(). */
export const GRACE_MS = 1500;

export interface ViewItem {
  id: string;
  part: number;
  position: number;
  kind: ContestKind;
  scoring: "speed" | "rank";
  content: ItemContent;
  answer: ContestAnswer;
  explanation: string | null;
  basis: Partial<ContestBasis>;
  answer_sec: number;
  max_points: number;
  piece_sec: number | null;
}

export interface ViewRound {
  id: string;
  attempt: number;
  read_at: string;
  revealed_at: string;
  deadline_at: string;
  closed_at?: string | null;
  voided_at?: string | null;
  /** Thứ tự mở 4 mảnh (biển 4 mảnh). */
  piece_order?: number[] | null;
  /** Lượt riêng của một học sinh (phòng đủ thiết bị) – trả lời xong là câu đóng với người đó. */
  per_seat: boolean;
}

export interface ViewAnswer {
  response: ContestResponse;
  received_at: string;
  elapsed_ms: number;
  is_correct: boolean;
  points: number | null;
  rank: number | null;
}

const BASIS_KEYS = ["type", "document", "article", "clause", "question_no_600", "sign_code", "excerpt", "url"] as const;

export function roundPhase(round: ViewRound, nowMs: number, answered: boolean): RoundPhase {
  if (round.voided_at) return "voided";
  const closed =
    !!round.closed_at || nowMs > Date.parse(round.deadline_at) + GRACE_MS || (round.per_seat && answered);
  if (closed) return "closed";
  return nowMs < Date.parse(round.revealed_at) ? "reading" : "answering";
}

/** Số mảnh biển đã mở: mảnh 1 mở sẵn, mỗi piece_sec giây mở thêm 1 (tính từ lúc hiện đáp án). */
export function piecesOpen(phase: RoundPhase, revealedAt: string, nowMs: number, pieceSec: number | null): number {
  if (phase === "closed") return 4;
  if (phase === "reading") return 1;
  return Math.min(4, 1 + Math.floor((nowMs - Date.parse(revealedAt)) / 1000 / (pieceSec ?? 10)));
}

/**
 * @param nowMs giờ của phòng (phòng ít thiết bị đang tạm dừng: lúc bắt đầu tạm dừng)
 * @param paused phòng ít thiết bị đang tạm dừng
 */
export function buildRoundView(item: ViewItem, round: ViewRound, nowMs: number, mine: ViewAnswer | null, paused = false): RoundView {
  const phase = roundPhase(round, nowMs, mine !== null);
  const out: RoundView = {
    round_id: round.id,
    item_id: item.id,
    part: item.part,
    position: item.position,
    kind: item.kind,
    scoring: item.scoring,
    attempt: round.attempt,
    phase,
    read_at: round.read_at,
    revealed_at: round.revealed_at,
    deadline_at: round.deadline_at,
    answer_sec: item.answer_sec,
    max_points: item.max_points,
    paused,
  };
  if (phase === "voided") return out;

  out.prompt = item.content.prompt ?? null;
  if (item.kind === "sign_puzzle") {
    const open = piecesOpen(phase, round.revealed_at, nowMs, item.piece_sec);
    out.piece_sec = item.piece_sec ?? 10;
    out.pieces_open = open;
    out.tiles = (round.piece_order ?? [1, 2, 3, 4]).slice(0, open).map((pos) => ({ pos, media: item.content.tiles?.[pos - 1] ?? null }));
  } else {
    out.media = item.content.media ?? null;
  }
  if (phase === "answering" || phase === "closed") out.options = item.content.options ?? null;
  if (mine) out.my_answer = { response: mine.response, received_at: mine.received_at, elapsed_ms: mine.elapsed_ms };

  if (phase === "closed") {
    out.answer = item.answer;
    out.explanation = item.explanation;
    const basis: Partial<ContestBasis> = {};
    for (const k of BASIS_KEYS) {
      const v = item.basis[k];
      if (v !== undefined && v !== null) (basis as Record<string, unknown>)[k] = v;
    }
    out.basis = basis;
    out.full_image = item.kind === "sign_puzzle" ? (item.content.full_image ?? null) : null;
    out.result = mine
      ? { answered: true, is_correct: mine.is_correct, points: mine.points, rank: mine.rank }
      : { answered: false, points: 0 };
  }
  return out;
}
