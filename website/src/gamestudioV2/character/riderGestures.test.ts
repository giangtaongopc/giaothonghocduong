import { describe, expect, it } from "vitest";
import { MOUNT_SECONDS, SIGNAL_SECONDS, createGestures, lerpOffset, mountProgress, signalArmDirection, stepGestures, toggleSignal } from "./riderGestures";

const run = (g: ReturnType<typeof createGestures>, seconds: number, riding = true) => {
  for (let t = 0; t < seconds - 1e-9; t += 0.05) stepGestures(g, 0.05, riding);
};

describe("ART-02 phần 2 – cử chỉ người đi xe", () => {
  it("báo rẽ: tay đưa ra mượt, giữ ~3 s rồi tự hạ; bấm lại cùng bên thì hạ sớm", () => {
    const g = createGestures();
    toggleSignal(g, "left");
    run(g, 0.3);
    expect(g.signalWeight).toBe(1);
    run(g, SIGNAL_SECONDS - 0.5);
    expect(g.signal).toBe("left");
    run(g, 1);
    expect(g.signal).toBeNull();
    run(g, 0.5);
    expect(g.signalWeight).toBe(0);
    expect(g.armSide).toBeNull();
    toggleSignal(g, "right");
    toggleSignal(g, "right");
    expect(g.signal).toBeNull();
  });

  it("xuống xe thì hạ tay, thôi phanh", () => {
    const g = createGestures();
    toggleSignal(g, "right");
    g.braking = true;
    run(g, 0.3, false);
    expect(g.signal).toBeNull();
    expect(g.braking).toBe(false);
    expect(g.brakeWeight).toBe(0);
  });

  it("hướng tay: nhân vật nhìn +Z thì tay trái chỉ +X, tay phải chỉ −X; xoay theo hướng nhìn", () => {
    const l = signalArmDirection(0, "left");
    expect(l[0]).toBeGreaterThan(0.99);
    expect(l[1]).toBeLessThan(0);
    expect(signalArmDirection(0, "right")[0]).toBeLessThan(-0.99);
    // nhìn +X (heading = π/2): tay trái chỉ −Z
    const l2 = signalArmDirection(Math.PI / 2, "left");
    expect(l2[2]).toBeLessThan(-0.99);
  });

  it("chuyển tiếp lên/xuống xe 0,5 s, mượt hai đầu", () => {
    expect(mountProgress(0)).toBe(0);
    expect(mountProgress(MOUNT_SECONDS)).toBe(1);
    expect(mountProgress(MOUNT_SECONDS / 2)).toBeCloseTo(0.5, 6);
    expect(mountProgress(MOUNT_SECONDS * 0.1)).toBeLessThan(0.1);
    expect(lerpOffset([-0.46, 0, -0.06], [0, 0, 0], 0.5)).toEqual([-0.23, 0, -0.03]);
  });
});
