import { describe, expect, it } from "vitest";
import { makeRoute } from "@/journey/route";
import type { MissionPlan } from "./missionPlan";
import { BELL_MIN, SPARE_MIN, fmtClock, missionScore, schoolClock, shoppingList, shoppingMistakes, skippedSeconds } from "./missionGoals";

const route = makeRoute([
  { x: 0, y: 0 },
  { x: 2000, y: 0 },
]);
const plan = (destName = "Cổng trường"): MissionPlan => ({
  kind: "school",
  seed: 1,
  mode: "bike",
  home: { x: 0, y: 0, name: "Nhà em" },
  dest: { x: 2000, y: 0, name: destName },
  legs: [{ from: { x: 0, y: 0, name: "Nhà em" }, to: { x: 2000, y: 0, name: destName }, route }],
});

describe("mục tiêu nhiệm vụ (M3)", () => {
  it("đi học: xuất phát sớm đủ thời gian đi + 8 phút dự phòng; xe đạp đi 2 km ~10 phút", () => {
    const c = schoolClock(plan(), "bike");
    expect(c.bell).toBe(BELL_MIN);
    expect(BELL_MIN - c.start).toBeGreaterThanOrEqual(10 + SPARE_MIN);
    expect(BELL_MIN - c.start).toBeLessThanOrEqual(11 + SPARE_MIN);
    expect(fmtClock(c.start)).toMatch(/^06:4\d$/);
    // đi bộ lâu hơn → xuất phát sớm hơn
    expect(schoolClock(plan(), "walk").start).toBeLessThan(c.start);
  });

  it("tua nhanh vẫn tính thời gian quãng đã bỏ qua", () => {
    expect(skippedSeconds(1000, "bike")).toBeCloseTo(300, 0);
  });

  it("đi mua đồ: 2–3 món theo loại cửa hàng + 2 món không cần; chọn đúng = 0 sai", () => {
    const l = shoppingList(plan("Nhà thuốc An Khang"), 5);
    expect(l.need.length).toBeGreaterThanOrEqual(2);
    expect(l.need.length).toBeLessThanOrEqual(3);
    expect(l.options).toHaveLength(l.need.length + 2);
    expect(l.need.every((x) => ["Khẩu trang", "Băng cá nhân", "Nước muối sinh lý", "Kem chống nắng", "Nhiệt kế"].includes(x))).toBe(true);
    expect(shoppingMistakes(l, l.need)).toBe(0);
    const wrong = l.options.filter((x) => !l.need.includes(x));
    expect(shoppingMistakes(l, [l.need[0], wrong[0]])).toBe(l.need.length - 1 + 1);
  });

  it("điểm: 100 trừ theo lỗi; sao theo ngưỡng (luật chơi)", () => {
    expect(missionScore([], false, 0)).toEqual({ score: 100, stars: 3 });
    expect(missionScore(["red_light"], false, 0)).toEqual({ score: 80, stars: 2 });
    expect(missionScore(["collision", "red_light", "wrong_way"], true, 0).stars).toBe(0);
    expect(missionScore([], true, 1)).toEqual({ score: 85, stars: 2 });
  });
});
