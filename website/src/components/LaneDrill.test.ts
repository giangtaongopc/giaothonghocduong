import { describe, expect, it } from "vitest";
import { LAW36 } from "@/content/law36";
import { LANE_ROUNDS, rightIndex } from "./LaneDrill";

describe("LaneDrill", () => {
  it("xe thô sơ: làn bên phải trong cùng; đường không vạch: bên phải", () => {
    for (const r of LANE_ROUNDS) if (r.kind === "place") expect(rightIndex(r)).toBe(r.lanes === 0 ? 1 : r.lanes - 1);
  });
  it("mỗi câu có trích luật tồn tại trong law36.ts", () => {
    for (const r of LANE_ROUNDS) {
      expect(r.laws.length).toBeGreaterThan(0);
      for (const k of r.laws) expect(LAW36[k]).toBeDefined();
    }
  });
  it("câu chuyển làn có 4 ý đúng theo Điều 13 khoản 2", () => {
    const c = LANE_ROUNDS.find((r) => r.kind === "check");
    expect(c?.kind === "check" && c.opts.filter((o) => o.ok).length).toBe(4);
  });
});
