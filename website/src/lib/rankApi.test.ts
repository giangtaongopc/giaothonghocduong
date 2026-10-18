import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PROVINCE_SOURCE } from "./rankApi";

describe("nguồn danh mục 34 tỉnh (đặc tả 6.3)", () => {
  it("dòng ghi nguồn trên trang khớp app_settings.province_source (migration 024) và còn nhắc đối chiếu văn bản chính thức", () => {
    const sql = readFileSync(new URL("../../supabase/migrations/024_ranking.sql", import.meta.url), "utf8");
    expect(sql).toContain(`('province_source', '"${PROVINCE_SOURCE}"')`);
    expect(PROVINCE_SOURCE).toMatch(/CẦN ĐỐI CHIẾU VĂN BẢN CHÍNH THỨC/);
  });
});
