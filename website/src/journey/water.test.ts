import { describe, expect, it } from "vitest";
import type { OsmData } from "./osm";
import { buildWaterIndex } from "./world";

describe("Mặt nước", () => {
  it("nhận ra điểm trên sông, trừ cù lao (lỗ) và bờ", () => {
    const data = {
      areas: [
        {
          id: 3_000_000_001,
          kind: "water",
          pts: [
            [0, 0],
            [100, 0],
            [100, 60],
            [0, 60],
          ],
          holes: [
            [
              [40, 20],
              [60, 20],
              [60, 40],
              [40, 40],
            ],
          ],
        },
        {
          id: 7,
          kind: "park",
          pts: [
            [200, 0],
            [260, 0],
            [260, 50],
          ],
        },
      ],
    } as unknown as OsmData;
    const w = buildWaterIndex(data);
    expect(w.at({ x: 10, y: 10 })).toBe(true);
    expect(w.at({ x: 50, y: 30 })).toBe(false); // cù lao
    expect(w.at({ x: -5, y: 10 })).toBe(false); // bờ
    expect(w.at({ x: 250, y: 10 })).toBe(false); // công viên không phải nước
  });
});
