import { describe, expect, it } from "vitest";
import { createPedestrians, stepPedestrians } from "./pedSim";

describe("người đi bộ V2", () => {
  it("đi tất định và quay đầu trong biên vạch", () => {
    const a = createPedestrians(), b = createPedestrians();
    for (let i = 0; i < 600; i++) { stepPedestrians(a, 1 / 60); stepPedestrians(b, 1 / 60); }
    expect(a).toEqual(b);
    expect(a.every((x) => Math.abs(x.x) <= 2.2)).toBe(true);
  });

  it("đứng chờ khi đèn chưa cho qua", () => {
    const pedestrians = createPedestrians();
    const before = structuredClone(pedestrians);
    stepPedestrians(pedestrians, 1, false);
    expect(pedestrians).toEqual(before);
  });
});
