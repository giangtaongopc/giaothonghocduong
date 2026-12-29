// Từ điển theo câu (MT-015 GĐ2): mọi câu tiếng Việt của từng khu vực phải có bản dịch ở cả 4 thứ tiếng, giữ nguyên
// chỗ điền {…} và thẻ <b>/<l>. Sửa một câu tiếng Việt mà quên sửa khoá trong từ điển thì test này báo.
// Thêm khu vực mới: thêm một mục vào AREAS (src/i18n/dictAreas.ts) và 4 tệp dict/<tiếng>/<khu vực>.ts.
import { describe, expect, it } from "vitest";
import { lawRef, type Area } from "./tx";
import { AREAS, requiredKeys, type AreaSpec } from "./dictAreas";

const tokens = (s: string) => (s.match(/\{\w+\}|<\/?\w>/g) ?? []).sort();

for (const [area, spec] of Object.entries(AREAS) as [Area, AreaSpec][]) {
  describe(`từ điển ${area}`, () => {
    it("4 thứ tiếng có cùng bộ khoá, không câu dịch rỗng, giữ nguyên {…} và thẻ", () => {
      const keys = Object.keys(spec.dicts.en).sort();
      for (const [lang, d] of Object.entries(spec.dicts)) {
        expect(Object.keys(d).sort(), lang).toEqual(keys);
        for (const [k, v] of Object.entries(d)) {
          expect(v.trim(), `${lang}: ${k}`).not.toBe("");
          expect(tokens(v), `${lang}: ${k}`).toEqual(tokens(k));
        }
      }
    });

    it('phủ hết nội dung và câu tx("…") trong các tệp giao diện', () => {
      // HTML xuất sẵn dùng seoTx, tra tất cả khu vực trước khi giữ nguyên câu tiếng Việt.
      const dicts = area === "seo" ? Object.values(AREAS).map((item) => item.dicts.en) : [spec.dicts.en];
      const missing = requiredKeys(area).filter((s) => !dicts.some((dict) => s in dict));
      expect(missing).toEqual([]);
    });
  });
}

describe("lawRef", () => {
  it("số hiệu điều luật dịch được, tiếng Việt giữ nguyên", () => {
    const en = AREAS.diemMu.dicts.en;
    const tx = (k: string, v?: Record<string, string | number>) => (en[k] ?? k).replace(/\{(\w+)\}/g, (_, x: string) => String(v?.[x]));
    expect(lawRef("Điều 15", tx)).toBe("Article 15");
    expect(lawRef("khoản 4, điểm b", tx)).toBe("clause 4, point b");
    const vi = (k: string, v?: Record<string, string | number>) => k.replace(/\{(\w+)\}/g, (_, x: string) => String(v?.[x]));
    expect(lawRef("điều 34 khoản 2, điểm b", vi)).toBe("điều 34 khoản 2, điểm b");
  });
});
