import { describe, expect, it } from "vitest";
import { Rng, seeded } from "./random";

describe("random (mulberry32)", () => {
  // Khoá cứng dãy số: scenery.ts dùng seeded(7) cho cây và seeded(42) cho nhà ở trang chuyên đề và màn chơi.
  // Đổi thuật toán sẽ làm cảnh /chuyen-de/diem-mu khác đi → test này phải báo.
  it("giữ nguyên dãy số cũ của cảnh 3D", () => {
    const r7 = seeded(7);
    expect([r7(), r7(), r7(), r7(), r7()]).toEqual([
      0.011704753153026104, 0.06195825757458806, 0.97690763277933, 0.6990287057124078, 0.5214452685322613,
    ]);
    const r42 = seeded(42);
    expect([r42(), r42(), r42(), r42(), r42()]).toEqual([
      0.6011037519201636, 0.44829055899754167, 0.8524657934904099, 0.6697340414393693, 0.17481389874592423,
    ]);
  });

  it("cùng seed → cùng dãy; khác seed → khác dãy", () => {
    const a = new Rng(123);
    const b = new Rng(123);
    const c = new Rng(124);
    const sa = Array.from({ length: 20 }, () => a.next());
    expect(Array.from({ length: 20 }, () => b.next())).toEqual(sa);
    expect(Array.from({ length: 20 }, () => c.next())).not.toEqual(sa);
  });

  it("range / int / weighted nằm trong miền giá trị", () => {
    const r = new Rng(9);
    for (let i = 0; i < 1000; i++) {
      const x = r.range(2, 5);
      expect(x).toBeGreaterThanOrEqual(2);
      expect(x).toBeLessThan(5);
      const k = r.int(7);
      expect(Number.isInteger(k) && k >= 0 && k < 7).toBe(true);
    }
    const counts = { a: 0, b: 0, c: 0 };
    for (let i = 0; i < 6000; i++) counts[r.weighted([["a", 1], ["b", 2], ["c", 0]] as const)]++;
    expect(counts.c).toBe(0);
    expect(counts.b / counts.a).toBeGreaterThan(1.7);
    expect(counts.b / counts.a).toBeLessThan(2.3);
  });
});
