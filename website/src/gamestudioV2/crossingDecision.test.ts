import { describe, expect, it } from "vitest";
import { assessCrossing } from "./crossingDecision";

const walk = { pedestrian: "walk" as const, phaseSeconds: 1, remainingSeconds: 6 };
const wait = { pedestrian: "wait" as const, phaseSeconds: 9, remainingSeconds: 9 };

describe("quyết định qua đường V2", () => {
  it("chỉ hoàn thành khi đèn cho phép và không có nguy cơ", () => {
    expect(assessCrossing("cross_now", walk, null).safe).toBe(true);
    expect(assessCrossing("cross_now", wait, null).safe).toBe(false);
    expect(assessCrossing("cross_now", walk, "near_vehicle").safe).toBe(false);
  });

  it("giữ học sinh ở pha chờ khi em chọn chờ", () => {
    expect(assessCrossing("wait_for_walk", wait, null)).toMatchObject({ safe: false, message: expect.stringContaining("chờ") });
  });
});
