import { describe, expect, it } from "vitest";
import { pct, statsSheets } from "./adminStatsQuick";
import { buildXlsxBook } from "./xlsx";

const data = {
  from: "2026-09-01",
  to: "2026-10-18",
  overview: { rows: [{ period: "2026-10-01", players: 3, accounts: 2, plays: 5, answers: 7, correct: 4, provinces: 1, schools: 0 }], totals: { players: 3, accounts: 2, plays: 5, answers: 7, correct: 4, provinces: 1, schools: 0 } },
  byMode: [{ key: "sign", label: "sign", answers: 7, correct: 4 }],
  byTag: [{ key: "diem-mu", label: "Điểm mù", answers: 2, correct: 2 }],
  progress: {
    cohort: [
      { week_index: 0, users: 2, answers: 3, correct: 1 },
      { week_index: 1, users: 2, answers: 3, correct: 3 },
    ],
    weekly: [{ week: "2026-10-05", players: 3, answers: 4, correct: 3 }],
  },
  hardest: [{ question_id: "q", ref: "TK-3", part: 1, prompt: "Câu khó", answers: 4, wrong: 3, wrong_rate: 0.75 }],
};

describe("thống kê Chơi nhanh → Excel (nghiệm thu GĐ-E: tiến bộ theo tuần xuất được ra Excel)", () => {
  it("trang 'Tiến bộ theo tuần': tỉ lệ đúng từng tuần + chênh so với tuần đầu", () => {
    const sh = statsSheets(data);
    expect(sh[0].name).toBe("Tiến bộ theo tuần");
    expect(sh[0].rows).toEqual([
      [1, 2, 3, 1, 33.3, 0],
      [2, 2, 3, 3, 100, 66.7],
    ]);
    expect(sh.map((s) => s.name)).toEqual(["Tiến bộ theo tuần", "Theo tuần lịch", "Tổng quan", "Tỉ lệ đúng theo chế độ", "Tỉ lệ đúng theo nhãn", "Câu sai nhiều nhất"]);
    expect(sh[3].rows[0][0]).toBe("Biển báo");
    expect(sh[5].rows[0]).toEqual(["TK-3", 1, "Câu khó", 4, 3, 75]);
    expect(pct(0, 0)).toBeNull();
  });

  it("đóng gói thành file .xlsx 6 trang tính, không có dữ liệu cá nhân", () => {
    const text = new TextDecoder().decode(buildXlsxBook(statsSheets(data)));
    for (let i = 1; i <= 6; i++) expect(text).toContain(`xl/worksheets/sheet${i}.xml`);
    expect(text).toContain("Tiến bộ theo tuần");
    expect(text).not.toMatch(/@|user_id/);
  });
});
