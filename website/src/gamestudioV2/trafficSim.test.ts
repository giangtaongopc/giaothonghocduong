import { describe, expect, it } from "vitest";
import { createTraffic, stepTraffic } from "./trafficSim";
describe("traffic V2", () => {
  it("cùng seed và tick cho cùng dòng xe", () => { const a = createTraffic(42), b = createTraffic(42); for (let i = 0; i < 120; i++) { stepTraffic(a, 1 / 60); stepTraffic(b, 1 / 60); } expect(a).toEqual(b); });
  it("xe lặp lại trong biên tuyến", () => { const s = createTraffic(5, 1); for (let i = 0; i < 5000; i++) stepTraffic(s, 1 / 60); expect(Math.abs(s.vehicles[0].z)).toBeLessThanOrEqual(11); });
});
