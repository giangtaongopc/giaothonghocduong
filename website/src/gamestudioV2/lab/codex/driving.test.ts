import { expect, it } from "vitest";
import { driveStep, nearStop, startDriving } from "./driving";

it("chỉ công nhận điểm dừng khi xe ở trong vùng và đã dừng hẳn", () => {
  const state = startDriving();
  expect(nearStop(state, [0, -8])).toBe(false);
  for (let i = 0; i < 43; i++) driveStep(state, true, false, 0, 0.05);
  expect(nearStop(state, [0, -8])).toBe(false);
  for (let i = 0; i < 20; i++) driveStep(state, false, true, 0, 0.05);
  expect(nearStop(state, [0, -8])).toBe(true);
});
