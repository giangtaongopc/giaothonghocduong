// Danh mục lựa chọn trong migration 031 (máy chủ dùng để tự tra kết quả an toàn / suýt / va chạm) phải khớp code:
// thêm / sửa tình huống mà quên cập nhật migration → test đỏ.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITUATIONS } from "./catalog";

const SQL = readFileSync(new URL("../../supabase/migrations/031_situation_results.sql", import.meta.url), "utf8");

describe("danh mục tình huống trong database (migration 031)", () => {
  it("mỗi lựa chọn trong code có đúng một dòng cùng chặng, thứ tự, kết quả – và không thừa dòng", () => {
    const rows = [...SQL.matchAll(/^ {2}\('([^']+)', '([^']+)', '([^']+)', (\d+), '([^']+)'\)/gm)].map((m) => m.slice(1).join("|"));
    const want = SITUATIONS.flatMap((s) => s.choices.map((c) => [s.id, c.id, s.stage, s.no, c.outcome].join("|")));
    expect(rows.sort()).toEqual(want.sort());
  });
});
