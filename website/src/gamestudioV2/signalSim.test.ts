import { describe, expect, it } from "vitest";
import { pedestrianSignalAt, SIGNAL_CYCLE_SECONDS } from "./signalSim";

describe("đèn dành cho người đi bộ V2", () => {
  it("có chu kỳ walk/wait xác định", () => {
    expect(pedestrianSignalAt(0)).toMatchObject({ pedestrian: "walk", remainingSeconds: 7 });
    expect(pedestrianSignalAt(7)).toMatchObject({ pedestrian: "wait", remainingSeconds: 11 });
    expect(pedestrianSignalAt(SIGNAL_CYCLE_SECONDS + 2)).toMatchObject({ pedestrian: "walk", remainingSeconds: 5 });
  });

  it("không tạo thời gian âm khi frame bị lệch", () => {
    expect(pedestrianSignalAt(-4)).toMatchObject({ pedestrian: "walk", phaseSeconds: 0 });
  });
});
