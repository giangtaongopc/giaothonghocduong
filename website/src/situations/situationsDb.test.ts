// Danh mục lựa chọn trong migration 031 + 039 (máy chủ dùng để tự tra kết quả an toàn / suýt / va chạm) phải khớp code:
// thêm / sửa tình huống mà quên cập nhật migration → test đỏ.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITUATIONS } from "./catalog";
import { applyItem, itemFromSituation, type SitItem } from "./content";

const SQL = ["031_situation_results.sql", "039_situations_nga_ba.sql"]
  .map((f) => readFileSync(new URL(`../../supabase/migrations/${f}`, import.meta.url), "utf8"))
  .join(String.fromCharCode(10));

describe("danh mục tình huống trong database (migration 031 + 039)", () => {
  it("mỗi lựa chọn trong code có đúng một dòng cùng chặng, thứ tự, kết quả – và không thừa dòng", () => {
    const rows = [...SQL.matchAll(/^ {2}\('([^']+)', '([^']+)', '([^']+)', (\d+), '([^']+)'\)/gm)].map((m) => m.slice(1).join("|"));
    const want = SITUATIONS.flatMap((s) => s.choices.map((c) => [s.id, c.id, s.stage, s.no, c.outcome].join("|")));
    expect(rows.sort()).toEqual(want.sort());
  });
});

describe("nội dung tình huống trong database (migration 032 + 039)", () => {
  const seedOf = (f: string) => JSON.parse(readFileSync(new URL(`../../supabase/migrations/${f}`, import.meta.url), "utf8").split("$seed$")[1]) as SitItem[];
  const seed = [...seedOf("032_situation_content.sql"), ...seedOf("039_situations_nga_ba.sql")];

  it("mọi tình huống có sẵn được nạp đúng chữ trong code (sinh tự động)", () => {
    const byId = (a: SitItem, b: SitItem) => a.id.localeCompare(b.id);
    expect([...seed].sort(byId)).toEqual(SITUATIONS.map(itemFromSituation).sort(byId));
  });

  it("migration 039 mở chặng mới trong ràng buộc sit_items", () => {
    const m = readFileSync(new URL("../../supabase/migrations/039_situations_nga_ba.sql", import.meta.url), "utf8");
    for (const st of new Set(SITUATIONS.map((s) => s.stage))) expect(m).toContain(`'${st}'`);
  });

  it("ghép chữ từ database với kịch bản 3D: giữ nguyên chuyển động + hậu quả, đổi chữ, bỏ mã luật lạ", () => {
    for (const s of SITUATIONS) {
      const back = applyItem(itemFromSituation(s))!;
      expect(back.actors).toBe(s.actors);
      expect(back.choices.map((c) => [c.id, c.outcome, c.text])).toEqual(s.choices.map((c) => [c.id, c.outcome, c.text]));
    }
    const base = SITUATIONS[0];
    const custom = applyItem({
      ...itemFromSituation(base),
      id: "kd-thu",
      title: "Tình huống thử",
      laws: [
        { key: "D99_K9", gist: "không có" },
        { key: "D12_K3_C", gist: "có" },
      ],
    })!;
    expect(custom.id).toBe("kd-thu");
    expect(custom.actors).toBe(base.actors);
    expect(custom.basis.laws?.map((l) => l.key)).toEqual(["D12_K3_C"]);
    // lựa chọn không thuộc kịch bản gốc → không dùng được
    expect(
      applyItem({ ...itemFromSituation(base), choices: [{ id: "khong-co", text: "x", explain: "y" }, ...itemFromSituation(base).choices.slice(1)] }),
    ).toBeNull();
    expect(applyItem({ ...itemFromSituation(base), base_id: "zz-khong-co" })).toBeNull();
  });
});
