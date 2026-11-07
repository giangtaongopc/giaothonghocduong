// Kết quả trận (giai đoạn 7): định dạng thời gian, bảng Excel nhiều trang tính từ báo cáo phòng.
// Thứ tự xếp hạng do MÁY CHỦ tính (contest_standings) – ở đây chỉ trình bày, không xếp lại.

import type { RoomReport } from "@/lib/contestRoomsApi";
import type { XlsxCell, XlsxSheet } from "@/lib/xlsx";

/** 12345 ms → "12,3 giây" (thời gian trả lời đúng – tiêu chí phụ khi bằng điểm). */
export function formatSeconds(ms: number | null | undefined): string {
  if (ms === null || ms === undefined) return "–";
  return `${(Math.round(ms / 100) / 10).toLocaleString("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} giây`;
}

const sec = (ms: number | null | undefined): XlsxCell => (ms === null || ms === undefined ? null : Math.round(ms / 100) / 10);
const partName = (p: number | null) => (p === 0 ? "Câu phụ" : p ? `Phần ${p}` : "");
const fmtTime = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString("vi-VN") : "");

/** Tên file: ket-qua-<tên phòng không dấu>.xlsx */
export function reportFilename(title: string): string {
  const slug = title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  return `ket-qua-${slug || "tran-dau"}.xlsx`;
}

/**
 * 5 trang tính: Tổng hợp đội · Từng người (mã HS, họ tên, lớp) · Từng câu (từng lượt trả lời) · Câu sai nhiều nhất · Thông tin.
 * SECURITY: file chứa mã HS + họ tên thật – chỉ giáo viên chủ phòng tải được (contest_room_report kiểm tra chủ phòng).
 */
export function reportSheets(r: RoomReport): XlsxSheet[] {
  const teams: XlsxSheet = {
    name: "Tổng hợp đội",
    header: ["Hạng", "Đội", "Tổng điểm", "Phần 1", "Phần 2", "Phần 3", "Phần 4", "Câu đúng", "Câu đã trả lời", "Tổng thời gian câu đúng (giây)", "Câu phụ thắng", "Câu phụ nhanh nhất (giây)", "Đồng hạng"],
    rows: r.standings.map((s) => [
      s.rank, s.name, s.points, s.by_part["1"], s.by_part["2"], s.by_part["3"], s.by_part["4"], s.correct, s.answered,
      sec(s.time_ms), s.tb_wins || null, sec(s.tb_best_ms), s.tied ? "Có" : "",
    ]),
    widths: [7, 22, 11, 9, 9, 9, 9, 10, 14, 18, 13, 16, 10],
  };
  const people: XlsxSheet = {
    name: "Từng người",
    header: ["Đội", "Phần thi", "Mã học sinh", "Họ tên", "Lớp", "Biệt danh", "Điểm", "Câu đúng", "Thời gian câu đúng (giây)"],
    rows: r.people.map((p) => [p.team, partName(p.part), p.login_code, p.full_name, p.class_name, p.nickname, p.points, p.correct, sec(p.time_ms)]),
    widths: [20, 10, 20, 26, 8, 18, 8, 10, 16],
  };
  const answers: XlsxSheet = {
    name: "Từng câu",
    header: ["Đội", "Người trả lời", "Phần", "Câu số", "Đúng / sai", "Điểm", "Thứ tự (Phần 3)", "Thời gian (giây)"],
    rows: r.answers.map((a) => [a.team, a.nickname, partName(a.part), a.position, a.is_correct ? "Đúng" : "Sai", a.points, a.rank, sec(a.elapsed_ms)]),
    widths: [20, 18, 10, 8, 10, 8, 14, 14],
  };
  const hardest = [...r.items]
    .filter((i) => i.answered + i.missed > 0)
    .sort((a, b) => b.wrong + b.missed - (a.wrong + a.missed) || b.wrong - a.wrong || a.part - b.part || a.position - b.position);
  const items: XlsxSheet = {
    name: "Câu sai nhiều nhất",
    header: ["Phần", "Câu số", "Nội dung", "Đã trả lời", "Sai", "Không kịp trả lời", "Tỉ lệ sai + bỏ (%)"],
    rows: hardest.map((i): XlsxCell[] => {
      const all = i.answered + i.missed;
      return [partName(i.part), i.position, i.prompt, i.answered, i.wrong, i.missed, all ? Math.round(((i.wrong + i.missed) / all) * 100) : null];
    }),
    widths: [10, 8, 60, 11, 8, 16, 16],
  };
  const info: XlsxSheet = {
    name: "Thông tin",
    header: ["Mục", "Giá trị"],
    rows: [
      ["Phòng", r.room.title],
      ["Loại phòng", r.room.mode === "per_student" ? "Đủ thiết bị (mỗi bạn một máy)" : "Ít thiết bị (mỗi đội một máy)"],
      ["Bắt đầu", fmtTime(r.room.started_at)],
      ["Kết thúc", fmtTime(r.room.finished_at)],
      ["Xác nhận kết quả", r.finalized ? fmtTime(r.finalized.at) : "Chưa xác nhận – số liệu tạm"],
      ["Mã băm SHA-256 của bản đã xác nhận", r.finalized?.sha256 ?? ""],
      ["Cách xếp hạng", "Tổng điểm giảm dần → tổng thời gian các câu đúng ít hơn → câu hỏi phụ (đúng nhanh nhất)"],
    ],
    widths: [28, 80],
  };
  return [teams, people, answers, items, info];
}
