import { describe, expect, it } from "vitest";
import { trafficSafety } from "./safety";
import { createActor } from "./walkSim";
describe("an toàn giao thông V2", () => {
  it("phân biệt vùng gần xe và va chạm", () => {
    const p = createActor(); p.x = 0; p.z = 0;
    expect(trafficSafety(p, [{ id: 1, x: 1.2, z: 0, speed: 1, direction: 1 }])).toBe("near_vehicle");
    expect(trafficSafety(p, [{ id: 1, x: 0.3, z: 0, speed: 1, direction: 1 }])).toBe("collision");
  });
});
