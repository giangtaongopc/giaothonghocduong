import { describe, expect, it } from "vitest";
import { makeObb, obbCorners, obbOverlap, setObb } from "./obb";

const box = (cx: number, cy: number, theta: number, hl: number, hw: number) => setObb(makeObb(), cx, cy, theta, hl, hw);

describe("OBB 2D", () => {
  it("hai hộp chồng / tách theo trục", () => {
    expect(obbOverlap(box(0, 0, 0, 2, 1), box(3, 0, 0, 2, 1))).toBe(true);
    expect(obbOverlap(box(0, 0, 0, 2, 1), box(4.01, 0, 0, 2, 1))).toBe(false);
    expect(obbOverlap(box(0, 0, 0, 2, 1), box(0, 2.5, 0, 2, 1))).toBe(false);
  });

  it("chạm mép không tính là chồng", () => {
    expect(obbOverlap(box(0, 0, 0, 2, 1), box(4, 0, 0, 2, 1))).toBe(false);
  });

  it("hộp xoay: chỉ trục phân tách của hộp xoay mới tách được", () => {
    const a = box(0, 0, 0, 1, 1);
    // Hộp vuông xoay 45°: đỉnh nhô ra √2 ≈ 1.414 theo trục x
    expect(obbOverlap(a, box(2.3, 0, Math.PI / 4, 1, 1))).toBe(true);
    expect(obbOverlap(a, box(2.5, 0, Math.PI / 4, 1, 1))).toBe(false);
    // Trường hợp hộp bao (AABB) chồng nhau nhưng hộp có hướng thì không
    expect(obbOverlap(box(0, 0, Math.PI / 4, 3, 0.3), box(1.5, -1.5, Math.PI / 4, 3, 0.3))).toBe(false);
  });

  it("margin nới rộng hộp", () => {
    expect(obbOverlap(box(0, 0, 0, 2, 1), box(4.2, 0, 0, 2, 1), 0.3)).toBe(true);
  });

  it("4 góc đúng vị trí (hướng Bắc, rộng 2, dài 4)", () => {
    const out: number[] = [];
    obbCorners(box(0, 0, Math.PI / 2, 2, 1), out);
    const r = (x: number) => Math.round(x * 1e9) / 1e9 + 0; // + 0: bỏ dấu của −0
    const pts = [0, 1, 2, 3].map((i) => [r(out[2 * i]), r(out[2 * i + 1])]);
    expect(pts).toEqual([
      [1, 2],
      [-1, 2],
      [-1, -2],
      [1, -2],
    ]);
  });
});
