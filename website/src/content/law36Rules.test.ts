// Danh mục Luật 36 cho AI (supabase/functions/_shared/law36Rules.json) phải đúng nguyên văn văn bản gốc, đã áp Luật 118/2025.
// Thiếu tệp .docx (chỉ có thư mục website) thì bỏ qua phần so với văn bản gốc.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildRules, LAW118_DOCX, OUT } from "../../scripts/law36_rules.ts";
import { LAW36_DOCX, lawParagraphs } from "../../scripts/law_docx.ts";
import { LAW36 } from "./law36";

const saved = JSON.parse(readFileSync(OUT, "utf8")) as { units: Record<string, { lines: string[]; amended?: string; clause: string }> };

describe("danh mục Luật 36 cho AI", () => {
  it("có đủ các điều trong phạm vi, mã đúng dạng", () => {
    const ids = Object.keys(saved.units);
    expect(ids.length).toBeGreaterThan(200);
    for (const n of [9, 10, 14, 22, 27, 33, 59])
      expect(
        ids.some((k) => k.startsWith(`D${n}_`)),
        `Điều ${n}`,
      ).toBe(true);
    for (const k of ids) expect(k).toMatch(/^D\d+_(DAN|K\d+A?(_([A-Z]|DD))?)$/);
  });

  it("đã áp Luật 118/2025: xe quân sự chuyển sang đèn xanh và đỏ", () => {
    expect(saved.units.D27_K3_A.lines[1]).not.toContain("quân sự");
    expect(saved.units.D27_K3_B.lines[1]).toContain("quân sự");
    expect(saved.units.D27_K3_B.amended).toBeTruthy();
    expect(saved.units.D10_K3.lines[0]).toContain("dưới 10 tuổi và chiều cao dưới 1,35 mét");
  });

  it("mục chưa bị sửa trùng chữ với trích dẫn đang dùng trên web (law36.ts)", () => {
    for (const [k, l] of Object.entries(LAW36)) {
      const u = saved.units[k];
      if (!u || u.amended) continue;
      expect(u.lines.slice(0, l.lines.length), k).toEqual([...l.lines]);
    }
  });

  it.skipIf(!existsSync(LAW36_DOCX) || !existsSync(LAW118_DOCX))("sinh lại từ văn bản gốc ra đúng tệp đã lưu", () => {
    expect(buildRules(lawParagraphs(), lawParagraphs(LAW118_DOCX))).toEqual(saved.units);
  });
});
