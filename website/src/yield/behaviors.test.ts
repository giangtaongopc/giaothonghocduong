import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { LAW36 } from "@/content/law36";
import { BEHAVIOR_CODES, BEHAVIORS } from "./behaviors";

describe("Hành vi AI thấy trong hình / câu", () => {
  it("mỗi hành vi gắn điều luật có trích nguyên văn", () => {
    for (const c of BEHAVIOR_CODES) {
      expect(BEHAVIORS[c].law.length).toBeGreaterThan(0);
      for (const k of BEHAVIORS[c].law) expect(LAW36[k], `${c} → ${k}`).toBeTruthy();
    }
  });
  it("máy chủ situation-ai dùng đúng danh sách mã", () => {
    const src = readFileSync("supabase/functions/situation-ai/index.ts", "utf8");
    const block = src.slice(src.indexOf("const BEHAVIORS = ["), src.indexOf("] as const;", src.indexOf("const BEHAVIORS = [")));
    const server = [...block.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);
    expect(server.sort()).toEqual([...BEHAVIOR_CODES].sort());
  });
});
