import { describe, expect, it } from "vitest";
import { createActor, stepActor, WALK } from "./walkSim";

describe("mô phỏng đi bộ GameStudio V2", () => {
  it("cùng input và timestep cho cùng trạng thái", () => {
    const a = createActor(), b = createActor();
    for (let i = 0; i < 90; i++) { stepActor(a, { forward: 1, turn: i < 30 ? 0.2 : 0 }, 1 / 60); stepActor(b, { forward: 1, turn: i < 30 ? 0.2 : 0 }, 1 / 60); }
    expect(a).toEqual(b);
  });
  it("không vượt biên quảng trường", () => {
    const a = createActor();
    for (let i = 0; i < 900; i++) stepActor(a, { forward: 1, turn: 0 }, 1 / 60);
    expect(Math.abs(a.z)).toBeLessThanOrEqual(WALK.plazaLimit);
  });
  it("nhận profile tốc độ gameplay thay vì bị khoá ở tốc độ đi bộ", () => {
    const walk = createActor(), ebike = createActor();
    for (let i = 0; i < 60; i++) {
      stepActor(walk, { forward: 1, turn: 0 }, 1 / 60, WALK.maxSpeed);
      stepActor(ebike, { forward: 1, turn: 0 }, 1 / 60, 4.2);
    }
    expect(ebike.speed).toBeGreaterThan(walk.speed);
  });
});
