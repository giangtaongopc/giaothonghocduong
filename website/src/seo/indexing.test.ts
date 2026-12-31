import { describe, expect, it } from "vitest";
import { LANGS } from "@/i18n";
import { needsNoIndex, vietnameseOnly } from "./indexing";
import { seoPages } from "./pages";

// seo:check chỉ đọc HTML tĩnh; noindex do React gắn khi chạy nên phải so riêng với danh sách trang trong sitemap.
describe("noindex khi chạy trên trình duyệt", () => {
  it("không gắn vào trang nào có trong sitemap", () => {
    for (const { code } of LANGS) {
      expect(
        seoPages(code)
          .filter((p) => needsNoIndex(p.path, code))
          .map((p) => `${code} ${p.path}`),
      ).toEqual([]);
    }
  });

  it("trang chỉ có tiếng Việt trùng với cờ chiTiengViet của HTML xuất sẵn", () => {
    for (const p of seoPages("vi")) expect([p.path, vietnameseOnly(p.path)]).toEqual([p.path, !!p.chiTiengViet]);
  });

  it("gắn cho phòng, tài khoản và bản ngoại ngữ của trang chỉ có tiếng Việt", () => {
    for (const path of ["/dang-nhap", "/thi", "/verify/ABC", "/vao/123456"]) expect(needsNoIndex(path, "vi")).toBe(true);
    expect(needsNoIndex("/van-ban-luat", "en")).toBe(true);
    for (const { code } of LANGS) expect(needsNoIndex("/thoat-diem-mu/BM001", code)).toBe(false);
  });
});
