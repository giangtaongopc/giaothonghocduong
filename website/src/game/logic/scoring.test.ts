import { describe, expect, it } from "vitest";
import { clampScore, passesCertificate, starsFor } from "./scoring";

describe("scoring", () => {
  it("clampScore giới hạn trong [0, max]", () => {
    expect(clampScore(150, 100)).toBe(100);
    expect(clampScore(-5, 100)).toBe(0);
    expect(clampScore(Number.NaN, 100)).toBe(0);
    expect(clampScore(74.6, 100)).toBe(75);
  });

  it("sao theo ngưỡng 50% / 80% / 100% không lỗi", () => {
    expect(starsFor(40, 100, 3)).toBe(0);
    expect(starsFor(50, 100, 2)).toBe(1);
    expect(starsFor(80, 100, 1)).toBe(2);
    expect(starsFor(100, 100, 0)).toBe(3);
    expect(starsFor(100, 100, 1)).toBe(2);
  });

  it("ngưỡng chứng nhận 80%", () => {
    expect(passesCertificate(80, 100)).toBe(true);
    expect(passesCertificate(79, 100)).toBe(false);
  });
});
