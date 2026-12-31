import { describe, expect, it } from "vitest";
import { coMoPhong } from "./scene/load";
import { NGAN_HANG } from "./data";
import { moTimKiem, nhomMo, tinhHuongMo } from "./timKiem";
import { seoPages } from "@/seo/pages";
import type { Lang } from "@/i18n";

describe("Thoát Điểm Mù – trang cho máy tìm kiếm đọc", () => {
  it("chỉ mở tình huống có mô phỏng và đã duyệt", () => {
    for (const t of NGAN_HANG.tinh_huong) if (moTimKiem(t.id)) expect(coMoPhong(t.id), t.id).toBe(true);
    expect(moTimKiem("BM043")).toBe(true);
    expect(moTimKiem("BM114")).toBe(true);
    for (const id of ["BM117", "BM120", "BM121", "BM125", "BM126", "BM127", "BM128"]) expect(moTimKiem(id)).toBe(true);
    for (const id of ["BM999", undefined]) expect(moTimKiem(id)).toBe(false);
  });

  it("HTML xuất sẵn khớp danh sách mở, nói rõ đang chờ thẩm định", () => {
    const trang = seoPages("vi").filter((p) => p.path.startsWith("/thoat-diem-mu"));
    const mong = ["/thoat-diem-mu", ...nhomMo().flatMap((n) => [`/thoat-diem-mu/nhom/${n.so}`, ...tinhHuongMo(n.so).map((t) => `/thoat-diem-mu/${t.id}`)])];
    expect(trang.map((p) => p.path)).toEqual(mong);
    expect(new Set(trang.map((p) => p.meta.title)).size).toBe(trang.length);
    for (const p of trang) {
      expect(p.body).toContain("đang chờ thẩm định chuyên môn");
      expect(p.meta.description.length, p.path).toBeGreaterThan(40);
    }
  });

  it("bản Anh, Trung, Nhật, Hàn đủ trang như tiếng Việt, không sót chữ Việt", () => {
    const loc = (lang: Lang) => seoPages(lang).filter((p) => p.path.startsWith("/thoat-diem-mu"));
    const vi = loc("vi").map((p) => p.path);
    for (const lang of ["en", "zh", "ja", "ko"] as const) {
      const ds = loc(lang);
      expect(ds.map((p) => p.path)).toEqual(vi);
      expect(new Set(ds.map((p) => p.meta.title)).size).toBe(ds.length);
      for (const p of ds) {
        // tên website, tên các thứ tiếng ở phần đầu trang là chữ Việt có chủ ý → chỉ soát nội dung chính và tiêu đề, mô tả
        const chinh = /<main>([\s\S]*)<\/main>/.exec(p.body)![1].replace(/<[^>]+>/g, " ");
        const chu = `${chinh} ${p.meta.title} ${p.meta.description}`.replaceAll("Giao Thông Học Đường", "");
        expect(chu.match(/[^.<>]{0,30}[ăđơưạ-ỹ][^.<>]{0,30}/i)?.[0], `${lang} ${p.path}`).toBeUndefined();
      }
    }
  });
});
