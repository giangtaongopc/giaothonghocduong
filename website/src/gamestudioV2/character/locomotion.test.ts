import { describe, expect, it } from "vitest";
import { CLIP_SPEED, chooseLocomotion } from "./locomotion";
import { CHARACTER_ASSETS, CHARACTER_CLIPS } from "../assets/registry";

describe("chọn animation di chuyển V8.8", () => {
  it("đứng yên dùng Idle", () => expect(chooseLocomotion(0).clip).toBe("Idle"));
  it("đi chậm dùng Walk với tốc độ phát khớp vận tốc", () => {
    const r = chooseLocomotion(CLIP_SPEED.Walk * 1.25, 1.25);
    expect(r.clip).toBe("Walk");
    expect(r.timeScale).toBeCloseTo(1, 5);
  });
  it("tốc độ tối đa đi bộ của slice (2,4 m/s) chuyển sang Run, không tua Walk quá nhanh", () => {
    const r = chooseLocomotion(2.4, 1.25);
    expect(r.clip).toBe("Run");
    expect(r.timeScale).toBeGreaterThan(0.9);
    expect(r.timeScale).toBeLessThan(1.2);
  });
  it("lùi dùng clip WalkBack (phát xuôi, tốc độ khớp vận tốc)", () => {
    const r = chooseLocomotion(-CLIP_SPEED.WalkBack * 1.25, 1.25);
    expect(r.clip).toBe("WalkBack");
    expect(r.timeScale).toBeCloseTo(1, 5);
  });
  it("mọi nhân vật trong sổ asset khai báo đủ clip nền và phụ kiện mũ", () => {
    for (const a of Object.values(CHARACTER_ASSETS)) {
      expect(a.clips).toEqual(CHARACTER_CLIPS);
      expect(a.accessories).toContain("acc_helmet");
      expect(a.status).not.toBe("APPROVED");
    }
  });
});
