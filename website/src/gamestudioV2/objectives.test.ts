import { describe, expect, it } from "vitest";
import { OBSERVATION_POINT, reachedObservation } from "./objectives";
import { createActor } from "./walkSim";
describe("mục tiêu quan sát V2", () => {
  it("chỉ hoàn tất trong bán kính điểm quan sát", () => {
    const a = createActor();
    expect(reachedObservation(a)).toBe(false);
    a.x = OBSERVATION_POINT.x; a.z = OBSERVATION_POINT.z;
    expect(reachedObservation(a)).toBe(true);
  });
});
