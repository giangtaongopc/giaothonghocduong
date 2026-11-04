// Thống kê Chơi nhanh → Excel nhiều trang tính (GĐ-E, nghiệm thu: "số liệu tiến bộ theo tuần xuất được ra Excel").
// Chỉ số liệu tổng hợp – không tên, email, mã người dùng.
import type { CorrectRow, HardRow, Progress, StatsOverview } from "./adminUsersApi";
import type { XlsxSheet } from "./xlsx";

const MODE: Record<string, string> = {
  sign: "Biển báo",
  knowledge: "Câu hỏi",
  situation: "Tình huống",
  priority: "Sắp xếp xe",
  mixed: "Tổng hợp",
  match: "Ghép biển",
  yield: "Xe nào đi trước",
};
const PART: Record<string, string> = { "1": "Phần 1 – Biển báo", "2": "Phần 2 – Tình huống", "3": "Phần 3 – Xe ưu tiên", "4": "Phần 4 – Quy tắc an toàn" };

/** Tỉ lệ % làm tròn 1 chữ số (null khi chưa có câu trả lời). */
export const pct = (correct: number, total: number): number | null => (total > 0 ? Math.round((correct / total) * 1000) / 10 : null);

export function correctLabel(dim: "mode" | "part" | "tag", r: CorrectRow): string {
  if (dim === "mode") return MODE[r.key] ?? r.key;
  if (dim === "part") return PART[r.key] ?? `Phần ${r.key}`;
  return r.label;
}

export function statsSheets(p: {
  from: string;
  to: string;
  overview: StatsOverview;
  byMode: CorrectRow[];
  byTag: CorrectRow[];
  progress: Progress;
  hardest: HardRow[];
}): XlsxSheet[] {
  const base = p.progress.cohort.find((c) => c.week_index === 0);
  const baseRate = base ? pct(base.correct, base.answers) : null;
  return [
    {
      name: "Tiến bộ theo tuần",
      header: ["Tuần thứ (kể từ tuần bắt đầu chơi)", "Số tài khoản", "Số câu trả lời", "Số câu đúng", "Tỉ lệ đúng (%)", "Chênh so với tuần đầu (điểm %)"],
      rows: p.progress.cohort.map((c) => {
        const rate = pct(c.correct, c.answers);
        return [c.week_index + 1, c.users, c.answers, c.correct, rate, rate !== null && baseRate !== null ? Math.round((rate - baseRate) * 10) / 10 : null];
      }),
      widths: [32, 14, 16, 14, 16, 26],
    },
    {
      name: "Theo tuần lịch",
      header: ["Tuần bắt đầu (thứ Hai)", "Người chơi", "Số câu trả lời", "Số câu đúng", "Tỉ lệ đúng (%)"],
      rows: p.progress.weekly.map((w) => [w.week, w.players, w.answers, w.correct, pct(w.correct, w.answers)]),
      widths: [22, 12, 16, 14, 16],
    },
    {
      name: "Tổng quan",
      header: ["Kỳ", "Người chơi", "Tài khoản", "Lượt chơi", "Câu trả lời", "Câu đúng", "Tỉ lệ đúng (%)", "Số tỉnh", "Số trường"],
      rows: [
        ...p.overview.rows.map((r) => [r.period, r.players, r.accounts, r.plays, r.answers, r.correct, pct(r.correct, r.answers), r.provinces, r.schools]),
        [
          `Tổng ${p.from} → ${p.to}`,
          p.overview.totals.players,
          p.overview.totals.accounts,
          p.overview.totals.plays,
          p.overview.totals.answers,
          p.overview.totals.correct,
          pct(p.overview.totals.correct, p.overview.totals.answers),
          p.overview.totals.provinces,
          p.overview.totals.schools,
        ],
      ],
      widths: [24, 12, 12, 12, 14, 12, 14, 10, 10],
    },
    {
      name: "Tỉ lệ đúng theo chế độ",
      header: ["Chế độ", "Câu trả lời", "Câu đúng", "Tỉ lệ đúng (%)"],
      rows: p.byMode.map((r) => [correctLabel("mode", r), r.answers, r.correct, pct(r.correct, r.answers)]),
      widths: [22, 14, 12, 14],
    },
    {
      name: "Tỉ lệ đúng theo nhãn",
      header: ["Nhãn chủ đề", "Câu trả lời", "Câu đúng", "Tỉ lệ đúng (%)"],
      rows: p.byTag.map((r) => [correctLabel("tag", r), r.answers, r.correct, pct(r.correct, r.answers)]),
      widths: [28, 14, 12, 14],
    },
    {
      name: "Câu sai nhiều nhất",
      header: ["Mã câu", "Phần", "Nội dung", "Câu trả lời", "Sai", "Tỉ lệ sai (%)"],
      rows: p.hardest.map((h) => [h.ref, h.part, h.prompt, h.answers, h.wrong, Math.round(h.wrong_rate * 1000) / 10]),
      widths: [14, 8, 70, 12, 8, 12],
    },
  ];
}
