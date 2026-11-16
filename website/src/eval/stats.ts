// Tính số liệu trước – sau từ kết quả máy chủ (eval_results) + dựng file Excel. Chỉ ghép bài của CÙNG số thứ tự.
import type { XlsxSheet } from "@/lib/xlsx";
import { EVAL_BY_ID } from "./questions";

export type EvalPhase = "pre" | "post" | "closed";

export interface EvalQuestionResult {
  id: string;
  ord: number;
  prompt: string;
  choices: string[];
  correct: number;
  pre: { n: number; right: number };
  post: { n: number; right: number };
}
export interface EvalResponse {
  phase: "pre" | "post";
  seat: number;
  score: number;
  total: number;
  answers: number[];
  at: string;
}
export interface EvalResults {
  campaign: { id: string; title: string; code: string; seats: number; phase: EvalPhase; created_at: string };
  questions: EvalQuestionResult[];
  responses: EvalResponse[];
}

export interface SeatRow {
  seat: number;
  pre: number | null;
  post: number | null;
  total: number;
}
export interface EvalSummary {
  preCount: number;
  postCount: number;
  paired: number;
  /** % điểm trung bình, chỉ tính em có đủ hai bài */
  preAvg: number | null;
  postAvg: number | null;
  improved: number;
  same: number;
  worse: number;
  seats: SeatRow[];
}

const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null);

export function summarize(r: EvalResults): EvalSummary {
  const by = new Map<number, SeatRow>();
  for (const x of r.responses) {
    const row = by.get(x.seat) ?? { seat: x.seat, pre: null, post: null, total: x.total };
    row[x.phase] = x.score;
    by.set(x.seat, row);
  }
  const seats = [...by.values()].sort((a, b) => a.seat - b.seat);
  const pairs = seats.filter((s) => s.pre !== null && s.post !== null) as (SeatRow & { pre: number; post: number })[];
  const sum = (f: (s: (typeof pairs)[number]) => number) => pairs.reduce((t, s) => t + f(s), 0);
  return {
    preCount: seats.filter((s) => s.pre !== null).length,
    postCount: seats.filter((s) => s.post !== null).length,
    paired: pairs.length,
    preAvg: pct(
      sum((s) => s.pre),
      sum((s) => s.total),
    ),
    postAvg: pct(
      sum((s) => s.post),
      sum((s) => s.total),
    ),
    improved: pairs.filter((s) => s.post > s.pre).length,
    same: pairs.filter((s) => s.post === s.pre).length,
    worse: pairs.filter((s) => s.post < s.pre).length,
    seats,
  };
}

/** Tỉ lệ đúng (%) của một câu ở một giai đoạn; null khi chưa có bài. */
export const rate = (x: { n: number; right: number }) => pct(x.right, x.n);

export function evalSheets(r: EvalResults, s: EvalSummary): XlsxSheet[] {
  const topic = (id: string) => EVAL_BY_ID.get(id)?.topic ?? id;
  const diff = (a: number | null, b: number | null) => (a === null || b === null ? null : Math.round((b - a) * 10) / 10);
  return [
    {
      name: "Tổng hợp",
      header: ["Mục", "Giá trị"],
      widths: [44, 30],
      rows: [
        ["Lớp / đợt", r.campaign.title],
        ["Ngày tạo", new Date(r.campaign.created_at).toLocaleDateString("vi-VN")],
        ["Sĩ số", r.campaign.seats],
        ["Số em làm bài trước", s.preCount],
        ["Số em làm bài sau", s.postCount],
        ["Số em làm đủ hai bài (dùng để so sánh)", s.paired],
        ["Điểm trung bình bài trước (%)", s.preAvg],
        ["Điểm trung bình bài sau (%)", s.postAvg],
        ["Mức tăng (điểm %)", diff(s.preAvg, s.postAvg)],
        ["Số em tiến bộ", s.improved],
        ["Số em giữ nguyên", s.same],
        ["Số em giảm", s.worse],
      ],
    },
    {
      name: "Từng câu",
      header: ["Câu", "Chủ đề", "Câu hỏi", "Đáp án đúng", "Đúng – bài trước (%)", "Đúng – bài sau (%)", "Chênh lệch"],
      widths: [6, 30, 70, 50, 18, 18, 12],
      rows: r.questions.map((q) => [q.ord, topic(q.id), q.prompt, q.choices[q.correct], rate(q.pre), rate(q.post), diff(rate(q.pre), rate(q.post))]),
    },
    {
      name: "Từng em",
      header: ["Số thứ tự", "Bài trước (câu đúng)", "Bài sau (câu đúng)", "Tổng số câu", "Chênh lệch"],
      widths: [12, 20, 20, 14, 12],
      rows: s.seats.map((x) => [x.seat, x.pre, x.post, x.total, x.pre === null || x.post === null ? null : x.post - x.pre]),
    },
  ];
}
