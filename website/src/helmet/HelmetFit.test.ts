import { describe, expect, it } from "vitest";
import { judgeFit } from "./HelmetFit";

describe("judgeFit", () => {
  it("đúng cả 3 bước: 2 ngón, chữ V dưới dái tai, quai luồn 1–2 ngón", () => {
    expect(judgeFit({ brow: 2, strap: 1, chin: 1 }).every((r) => r.ok)).toBe(true);
    expect(judgeFit({ brow: 2, strap: 1, chin: 2 }).every((r) => r.ok)).toBe(true);
  });
  it("sai từng bước", () => {
    expect(judgeFit({ brow: 4, strap: 1, chin: 2 }).map((r) => r.ok)).toEqual([false, true, true]);
    expect(judgeFit({ brow: 2, strap: 0, chin: 2 }).map((r) => r.ok)).toEqual([true, false, true]);
    expect(judgeFit({ brow: 2, strap: 1, chin: 4 }).map((r) => r.ok)).toEqual([true, true, false]);
    expect(judgeFit({ brow: 2, strap: 1, chin: 0 })[2].ok).toBe(false);
  });
});
