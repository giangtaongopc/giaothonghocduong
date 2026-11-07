import { describe, expect, it } from "vitest";
import { formatSeconds, reportFilename, reportSheets } from "./standings";
import { buildXlsxBook } from "@/lib/xlsx";
import type { RoomReport } from "@/lib/contestRoomsApi";

const report: RoomReport = {
  room: { title: "Chung kết Khối 12", mode: "per_team", status: "finished", started_at: "2026-10-17T01:00:00Z", finished_at: "2026-10-17T02:00:00Z" },
  finalized: { at: "2026-10-17T02:05:00Z", sha256: "a".repeat(64) },
  standings: [
    { team_id: "t2", idx: 2, name: "Đội Tím", color: "purple", points: 90, time_ms: 5000, correct: 1, answered: 1, by_part: { "1": 90, "2": 0, "3": 0, "4": 0 }, tb_wins: 1, tb_best_ms: 4000, rank: 1, tied: false },
    { team_id: "t1", idx: 1, name: "Đội Cam", color: "orange", points: 90, time_ms: 5000, correct: 1, answered: 1, by_part: { "1": 90, "2": 0, "3": 0, "4": 0 }, tb_wins: 0, tb_best_ms: 6000, rank: 2, tied: false },
  ],
  people: [{ team_idx: 1, team: "Đội Cam", part: 1, slot: null, nickname: "Bạn 1", class_name: "12A1", login_code: "CT-KQ-12A1-01", full_name: "Nguyễn Văn Một", points: 90, correct: 1, time_ms: 5000 }],
  answers: [{ team_idx: 1, team: "Đội Cam", nickname: "Bạn 1", part: 0, position: 1, is_correct: true, points: 0, rank: null, elapsed_ms: 6000 }],
  items: [
    { part: 1, position: 1, kind: "sign_full", prompt: "Câu dễ", answered: 2, wrong: 0, missed: 0 },
    { part: 2, position: 1, kind: "situation", prompt: "Câu khó", answered: 1, wrong: 1, missed: 1 },
    { part: 4, position: 1, kind: "safety_image", prompt: "Chưa ai làm", answered: 0, wrong: 0, missed: 0 },
  ],
};

describe("kết quả trận – Excel", () => {
  it("định dạng giây + tên file không dấu", () => {
    expect(formatSeconds(12345)).toBe("12,3 giây");
    expect(formatSeconds(null)).toBe("–");
    expect(reportFilename("Chung kết Khối 12 – Đường đua")).toBe("ket-qua-chung-ket-khoi-12-duong-dua.xlsx");
  });

  it("5 trang tính: giữ thứ tự hạng của máy chủ; từng người có mã HS + họ tên; câu sai nhiều nhất xếp đầu, bỏ câu chưa ai làm", () => {
    const sh = reportSheets(report);
    expect(sh.map((x) => x.name)).toEqual(["Tổng hợp đội", "Từng người", "Từng câu", "Câu sai nhiều nhất", "Thông tin"]);
    expect(sh[0].rows.map((r) => [r[0], r[1], r[9]])).toEqual([[1, "Đội Tím", 5], [2, "Đội Cam", 5]]);
    expect(sh[1].rows[0]).toEqual(["Đội Cam", "Phần 1", "CT-KQ-12A1-01", "Nguyễn Văn Một", "12A1", "Bạn 1", 90, 1, 5]);
    expect(sh[2].rows[0].slice(2, 5)).toEqual(["Câu phụ", 1, "Đúng"]);
    expect(sh[3].rows.map((r) => [r[2], r[6]])).toEqual([["Câu khó", 100], ["Câu dễ", 0]]);
    expect(sh[4].rows.find((r) => r[0] === "Mã băm SHA-256 của bản đã xác nhận")?.[1]).toBe("a".repeat(64));
  });

  it("file .xlsx nhiều trang tính: đủ phần của từng trang, tên trang hợp lệ", () => {
    const bytes = buildXlsxBook([...reportSheets(report), { name: "Tổng hợp đội", header: ["x"], rows: [] }, { name: "a/b:c*d?[e]", header: ["x"], rows: [] }]);
    const text = new TextDecoder().decode(bytes);
    for (let i = 1; i <= 7; i++) expect(text).toContain(`xl/worksheets/sheet${i}.xml`);
    expect(text).toContain('<sheet name="Tổng hợp đội (2)" sheetId="6" r:id="rId6"/>');
    expect(text).toContain('<sheet name="a b c d  e" sheetId="7"');
    expect(text).toContain('Id="rId8" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles"');
    expect(text).toContain("Nguyễn Văn Một");
  });
});
