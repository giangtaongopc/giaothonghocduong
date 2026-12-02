import { describe, expect, it } from "vitest";
import { checkPreparation } from "./prepareMission";

describe("nhiệm vụ chuẩn bị V2", () => {
  const readyEbike = { option: "ebike" as const, helmet: true, helmetStrapped: true, tiresChecked: true, brakesChecked: true, bellOrLightsChecked: true };
  it("chặn xe đạp điện khi chưa đội mũ", () => expect(checkPreparation({ ...readyEbike, helmet: false }).ready).toBe(false));
  it("chặn xe đạp điện khi chưa cài quai", () => expect(checkPreparation({ ...readyEbike, helmetStrapped: false }).ready).toBe(false));
  it("chặn phương tiện khi chưa kiểm tra lốp", () => expect(checkPreparation({ ...readyEbike, tiresChecked: false }).ready).toBe(false));
  it("chặn phương tiện khi chưa kiểm tra phanh", () => expect(checkPreparation({ ...readyEbike, brakesChecked: false }).ready).toBe(false));
  it("phân biệt kiểm tra chuông xe đạp và đèn xe đạp điện", () => {
    expect(checkPreparation({ ...readyEbike, option: "bike", helmet: false, helmetStrapped: false, bellOrLightsChecked: false }).message).toContain("chuông");
    expect(checkPreparation({ ...readyEbike, bellOrLightsChecked: false }).message).toContain("đèn");
  });
  it("cho phép đi bộ và xe đạp điện khi checklist đã xong", () => {
    expect(checkPreparation({ option: "walk", helmet: false, helmetStrapped: false, tiresChecked: false, brakesChecked: false, bellOrLightsChecked: false }).ready).toBe(true);
    expect(checkPreparation(readyEbike).ready).toBe(true);
  });
});
