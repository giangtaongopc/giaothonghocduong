import { describe, expect, it } from "vitest";
import { dongThoiGian, hoNhoNhat, thoiLuong, trangThai, XE_DO } from "./bm001";

describe("cảnh BM001", () => {
  it("cách sai: xe máy lấn vào làn ngay trước ô tô, ô tô phải phanh gấp", () => {
    expect(hoNhoNhat("sai")).toBeLessThan(8);
    expect(dongThoiGian("sai").some((p) => p.oTo.phanh)).toBe(true);
    expect(dongThoiGian("sai").every((p) => p.xeMay.xiNhan === null && p.xeMay.nhin === "truoc")).toBe(true);
  });
  it("cách đúng: chỉ lách khi ô tô đã đi qua, ô tô không phải phanh", () => {
    expect(hoNhoNhat("dung")).toBe(Infinity);
    expect(dongThoiGian("dung").some((p) => p.oTo.phanh)).toBe(false);
    // bật xi nhan trái trước khi bắt đầu lách
    const batDauLach = dongThoiGian("dung").find((p) => p.xeMay.x < 4.9)!;
    expect(batDauLach.xeMay.xiNhan).toBe("trai");
  });
  it("xe máy không đâm vào ô tô đỗ và đi hết cảnh", () => {
    for (const m of ["sai", "dung"] as const) {
      for (const p of dongThoiGian(m)) {
        const ngang = p.xeMay.s + 0.95 > XE_DO.s0 && p.xeMay.s - 0.95 < XE_DO.s1;
        if (ngang) expect(p.xeMay.x + 0.35, `${m} t=${p.t}`).toBeLessThan(XE_DO.x - 0.9);
      }
      expect(trangThai(m, thoiLuong(m)).xeMay.s).toBeGreaterThan(XE_DO.s1 + 5);
    }
  });
  it("tái lập được", () => {
    expect(trangThai("dung", 4.2)).toEqual(trangThai("dung", 4.2));
  });
});
