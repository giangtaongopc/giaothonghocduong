import { describe, expect, it } from "vitest";
import { NORTH, EAST, pointInPolygon, pointInRect, toLocal, toWorld, angleDiff } from "./geometry";

describe("geometry", () => {
  it("toWorld/toLocal là hai phép ngược nhau", () => {
    const pose = { x: 3, y: -4, theta: 0.7 };
    const p = { u: 1.5, v: -2.25 };
    const back = toLocal(toWorld(p, pose), pose);
    expect(back.u).toBeCloseTo(p.u);
    expect(back.v).toBeCloseTo(p.v);
  });

  it("hướng Bắc: phải = +x, trước = +y", () => {
    const w = toWorld({ u: 2, v: 5 }, { x: 0, y: 0, theta: NORTH });
    expect(w.x).toBeCloseTo(2);
    expect(w.y).toBeCloseTo(5);
  });

  it("hướng Đông: phải = -y (phía Nam)", () => {
    const w = toWorld({ u: 1, v: 0 }, { x: 0, y: 0, theta: EAST });
    expect(w.x).toBeCloseTo(0);
    expect(w.y).toBeCloseTo(-1);
  });

  it("pointInPolygon với hình thang", () => {
    const poly = [
      { u: 0, v: 0 },
      { u: 4, v: 0 },
      { u: 3, v: 3 },
      { u: 1, v: 3 },
    ];
    expect(pointInPolygon({ u: 2, v: 1 }, poly)).toBe(true);
    expect(pointInPolygon({ u: 0.2, v: 2.8 }, poly)).toBe(false);
    expect(pointInPolygon({ u: 5, v: 1 }, poly)).toBe(false);
  });

  it("pointInRect có biên an toàn", () => {
    const r = { uMin: -1, uMax: 1, vMin: -2, vMax: 0 };
    expect(pointInRect({ u: 1.2, v: -1 }, r)).toBe(false);
    expect(pointInRect({ u: 1.2, v: -1 }, r, 0.3)).toBe(true);
  });

  it("angleDiff chuẩn hoá về (-π, π]", () => {
    expect(angleDiff(0.1, 2 * Math.PI)).toBeCloseTo(0.1);
    expect(angleDiff(-3, 3)).toBeCloseTo(2 * Math.PI - 6);
  });
});
