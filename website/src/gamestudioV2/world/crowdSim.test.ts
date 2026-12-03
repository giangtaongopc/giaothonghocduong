import { describe, expect, it } from "vitest";
import { createCrowd, stepCrowd } from "./crowdSim";
import { pedestrianSignalAt } from "../signalSim";
import { SLICE } from "./slice";

const tick = (seed: number, seconds: number) => {
  const c = createCrowd(seed);
  for (let i = 0, t = 0; i < seconds * 60; i++, t += 1 / 60) {
    const s = pedestrianSignalAt(t);
    stepCrowd(c, 1 / 60, s.pedestrian === "walk", s.phaseSeconds);
  }
  return c;
};

describe("đám đông slice Nguyễn Huệ", () => {
  it("tất định theo seed", () => expect(tick(11, 40)).toEqual(tick(11, 40)));

  it("người dạo phố luôn ở trong phố đi bộ", () => {
    for (const p of tick(5, 120).filter((x) => x.role === "stroll")) {
      expect(p.x).toBeGreaterThanOrEqual(SLICE.bounds.x0);
      expect(p.x).toBeLessThanOrEqual(SLICE.bounds.x1);
    }
  });

  it("người qua đường không bước xuống khi đèn đi bộ đỏ", () => {
    const c = createCrowd(3);
    const before = c.filter((p) => p.role === "cross").map((p) => p.x);
    stepCrowd(c, 0.1, false, 10);
    expect(c.filter((p) => p.role === "cross").map((p) => p.x)).toEqual(before);
  });

  it("người qua đường sang được bờ bên kia trong pha xanh", () => {
    const c = tick(3, 8);
    expect(c.filter((p) => p.role === "cross").some((p) => p.a === 1 || p.x < SLICE.crosswalk.from.x - 3)).toBe(true);
  });

  it("người chờ qua đường không đứng vào chỗ chờ của học sinh (và xe dắt bên cạnh)", () => {
    for (const p of createCrowd(3).filter((x) => x.role === "cross" && x.a === 0)) {
      expect(Math.abs(p.z - SLICE.observation.z)).toBeGreaterThan(1.5);
    }
  });
});
