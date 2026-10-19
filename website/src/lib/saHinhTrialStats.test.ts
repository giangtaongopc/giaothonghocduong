import { describe, expect, it } from "vitest";
import type { SaTrialRow } from "./saHinhApi";
import { saTrialSheets, summarizeKeyboard, summarizeRuns } from "./saHinhTrialStats";
import { buildXlsxBook } from "./xlsx";

const base: SaTrialRow = {
  id: "a",
  kind: "run",
  created_at: "2026-10-19T08:00:00Z",
  device: "touch",
  duration_sec: 120,
  moving_sec: 60,
  distance_m: 100,
  max_speed_kmh: 15,
  one_hand_warnings: 3,
  one_hand_faults: 1,
  foot_downs: 2,
  falls: 1,
  line_touches: 4,
  horns: 1,
  signals: 2,
  looks: 2,
  familiar_sec: 30,
  fps_avg: 58,
  screen: "844x390",
  tilt_used: true,
  tilt_inverted: false,
  kb_passed: null,
  kb_failed: null,
  ime_detected: null,
};

describe("tổng hợp buổi thử Sa hình A1", () => {
  it("nhóm theo thiết bị × mức hỗ trợ × engine: cảnh báo / phút chạy, làm quen TB, lệch đường lý tưởng, % về đích", () => {
    const rows: SaTrialRow[] = [base, { ...base, id: "b", one_hand_warnings: 1, moving_sec: 60, familiar_sec: null }, { ...base, id: "c", device: "keyboard" }];
    const s = summarizeRuns(rows);
    const touch = s.find((d) => d.device === "touch")!;
    expect(touch.runs).toBe(2);
    expect(touch.warningsPerMin).toBe(2); // 4 cảnh báo / 2 phút chạy
    expect(touch.familiarSec).toBe(30);
    expect(touch.familiarReached).toBe(1);
    expect(s.map((d) => d.device)).toEqual(["touch", "keyboard"]);
    const g = summarizeRuns([
      { ...base, engine: 2, assist_level: "luyen", route_dev_cm: 20, completed: true },
      { ...base, id: "x", engine: 2, assist_level: "luyen", route_dev_cm: 40, completed: false },
      { ...base, id: "y", engine: 1 },
    ]);
    expect(g.map((d) => `${d.assist}·v${d.engine}`)).toEqual(["thi·v1", "luyen·v2"]);
    expect(g[1]).toMatchObject({ runs: 2, routeDevCm: 30, completedRate: 50 });
  });

  it("kiểm tra bàn phím: đếm lần kẹt phím theo tổ hợp; Excel 3 trang tính", () => {
    const kb: SaTrialRow = { ...base, id: "k", kind: "keyboard", device: "keyboard", kb_passed: ["grip-gas"], kb_failed: ["gas-left-horn"], ime_detected: true };
    const k = summarizeKeyboard([kb, { ...kb, id: "k2", kb_failed: [], ime_detected: false }]);
    expect(k).toMatchObject({ checks: 2, withStuck: 1, imeDetected: 1 });
    expect(k.stuckByCombo[0]).toMatchObject({ id: "gas-left-horn", times: 1 });
    const text = new TextDecoder().decode(buildXlsxBook(saTrialSheets([base, kb])));
    for (let i = 1; i <= 3; i++) expect(text).toContain(`xl/worksheets/sheet${i}.xml`);
  });
});
