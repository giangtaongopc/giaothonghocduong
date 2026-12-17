import { describe, expect, it } from "vitest";
import { lamSachBoiCanh, lamSachMuc } from "./boiCanhGoc";
import { boiCanhGoc, NGAN_HANG } from "./data";
import { BOI_CANH_MUC } from "./build";

describe("bối cảnh từ ngân hàng V4.3", () => {
  it("bỏ câu ghi chú dựng game + nhãn lặp, giữ câu sư phạm", () => {
    expect(lamSachMuc("Đối tượng/phương tiện thường gặp: Xe máy, ô tô.")).toBe("Xe máy, ô tô.");
    expect(lamSachMuc("Mật độ / thời điểm giả định để mô phỏng: Cao giờ tan tầm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.")).toBe(
      "Giả định: Cao giờ tan tầm. Đây là kịch bản sư phạm đề xuất, không phải số liệu thống kê tai nạn.",
    );
    const x = lamSachBoiCanh({
      xe_co_mat: "Thành phần hiện trường: Xe tải đỗ. Vật thể và người ở đây là tài nguyên tối thiểu để dựng chính xác vùng che khuất.",
    });
    expect(x.xe_co_mat).toBe("Xe tải đỗ.");
  });

  it("đủ 7 mục cho mọi tình huống trên web, không còn chữ dành cho người dựng game", () => {
    for (const t of NGAN_HANG.tinh_huong) {
      const b = boiCanhGoc(t.id);
      for (const m of BOI_CANH_MUC) {
        expect(b[m.key], `${t.id} ${m.key}`).toBeTruthy();
        expect(b[m.key]).not.toMatch(/game|tài nguyên tối thiểu|Chỉ hiển thị khi/i);
      }
    }
  });
});
