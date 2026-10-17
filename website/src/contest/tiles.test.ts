import { describe, expect, it } from "vitest";
import { baseName, tileRects } from "./tiles";

describe("cắt biển 4 mảnh", () => {
  it("chia đều 2×2, cạnh lẻ không mất điểm ảnh, thứ tự trên trái → dưới phải", () => {
    const r = tileRects(301, 199);
    expect(r).toEqual([
      { sx: 0, sy: 0, sw: 150, sh: 99 },
      { sx: 150, sy: 0, sw: 151, sh: 99 },
      { sx: 0, sy: 99, sw: 150, sh: 100 },
      { sx: 150, sy: 99, sw: 151, sh: 100 },
    ]);
    expect(r.reduce((n, x) => n + x.sw * x.sh, 0)).toBe(301 * 199);
  });

  it("tên tệp gốc khớp tiêu đề media", () => {
    expect(baseName("c334_1.jpeg")).toBe("c334_1");
    expect(baseName("c362_ghep.png")).toBe("c362_ghep");
  });
});
