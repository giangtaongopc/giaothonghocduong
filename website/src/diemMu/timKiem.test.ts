import { describe, expect, it } from "vitest";
import { coMoPhong } from "./scene/load";
import { NGAN_HANG } from "./data";
import { moTimKiem, nhomMo, tinhHuongMo } from "./timKiem";
import { seoPages } from "@/seo/pages";

describe("Thoát Điểm Mù – trang cho máy tìm kiếm đọc", () => {
  it("chỉ mở tình huống có mô phỏng và đã duyệt", () => {
    for (const t of NGAN_HANG.tinh_huong) if (moTimKiem(t.id)) expect(coMoPhong(t.id), t.id).toBe(true);
    expect(moTimKiem("BM043")).toBe(true);
    expect(moTimKiem("BM114")).toBe(true);
    for (const id of ["BM117", "BM120"]) expect(moTimKiem(id)).toBe(true);
    // BM121: nhóm 25 chưa duyệt; BM126: chưa dựng cảnh
    for (const id of ["BM121", "BM126", undefined]) expect(moTimKiem(id)).toBe(false);
  });

  it("HTML xuất sẵn khớp danh sách mở, chỉ có bản tiếng Việt, nói rõ đang chờ thẩm định", () => {
    const trang = seoPages("vi").filter((p) => p.path.startsWith("/thoat-diem-mu"));
    const mong = ["/thoat-diem-mu", ...nhomMo().flatMap((n) => [`/thoat-diem-mu/nhom/${n.so}`, ...tinhHuongMo(n.so).map((t) => `/thoat-diem-mu/${t.id}`)])];
    expect(trang.map((p) => p.path)).toEqual(mong);
    expect(new Set(trang.map((p) => p.meta.title)).size).toBe(trang.length);
    for (const p of trang) {
      expect(p.body).toContain("đang chờ thẩm định chuyên môn");
      expect(p.meta.description.length, p.path).toBeGreaterThan(40);
    }
    expect(seoPages("en").some((p) => p.path.startsWith("/thoat-diem-mu"))).toBe(false);
  });
});
