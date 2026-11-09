// Mô tả tạm khi tải ảnh lên ngay (kiểu WordPress): đủ ≥ 10 ký tự, không có ký tự HTML (máy chủ chặn < >).
import { describe, expect, it } from "vitest";
import { autoAlt } from "./MediaLibrary";

describe("autoAlt", () => {
  it("lấy từ tên tệp, bỏ đuôi và ký tự lạ", () => {
    expect(autoAlt("buoi_trai-nghiem.diem<mu>.jpg")).toBe("Ảnh buoi trai nghiem diem mu");
    expect(autoAlt("Cổng trường Trưng Vương.webp")).toBe("Ảnh Cổng trường Trưng Vương");
  });
  it("tên ngắn → mô tả theo ngày, luôn ≥ 10 ký tự", () => {
    const a = autoAlt("a.png", new Date(2026, 10, 9));
    expect(a).toMatch(/^Ảnh hoạt động tải lên ngày 9\/11\/2026$/);
    expect(autoAlt("IMG.jpg").length).toBeGreaterThanOrEqual(10);
    expect(autoAlt("<<>>.jpg")).not.toMatch(/[<>]/);
  });
});
