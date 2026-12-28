import { describe, expect, it } from "vitest";
import { tieuDeAnh } from "./constants";
import { docBangKe, lapKeHoach, type AnhDaCo } from "./nhapAnh";

const MA = new Set(["BM001", "BM002", "BM003"]);
const dong = (id: string, them = {}) => ({
  id,
  tep: `xong/${id}.webp`,
  kind: "minh_hoa",
  license: "Tự chụp / tự vẽ",
  alt: `Mô tả ${id}`,
  caption: "Chú thích",
  ...them,
});
const doc = (...d: unknown[]) => docBangKe(JSON.stringify(d), MA);
const co = (id: string, them: Partial<AnhDaCo> = {}): AnhDaCo => ({
  id: `u-${id}`,
  situation_id: id,
  alt: `Mô tả ${id}`,
  is_cover: false,
  status: "nhap",
  ...them,
});
const tep = (...ids: string[]) => ids.map((i) => ({ name: `${i}.webp` }));

describe("đọc bảng kê ảnh", () => {
  it("bỏ thư mục khỏi tên tệp", () => {
    const r = doc(dong("BM001"));
    expect(r.loi).toEqual([]);
    expect(r.muc[0]).toMatchObject({ id: "BM001", tep: "BM001.webp", kind: "minh_hoa" });
  });
  it("dòng sai bị bỏ qua, dòng đúng vẫn nhận", () => {
    const r = doc(
      dong("BM999"),
      dong("BM001", { alt: "x".repeat(201) }),
      dong("BM002", { kind: "toString" }),
      dong("BM002", { license: "?" }),
      null,
      dong("BM003"),
      dong("BM003"),
    );
    expect(r.muc.map((m) => m.id)).toEqual(["BM003"]);
    expect(r.loi).toHaveLength(6);
  });
  it("tệp hỏng thì báo lỗi, không văng", () => {
    expect(docBangKe("{", MA).loi).toHaveLength(1);
    expect(docBangKe("{}", MA).loi).toHaveLength(1);
  });
});

describe("kế hoạch tải", () => {
  const { muc } = doc(dong("BM001"), dong("BM002"), dong("BM003"));
  it("ảnh mới: tải và đặt bìa; tình huống có bìa khác thì giữ bìa cũ", () => {
    const k = lapKeHoach(muc, tep("BM001", "BM002", "BM003"), [co("BM001", { alt: "Ảnh hiện trường", is_cover: true, status: "da_dang" })]);
    expect(k.viec.map((v) => [v.muc.id, v.datBia])).toEqual([
      ["BM001", false],
      ["BM002", true],
      ["BM003", true],
    ]);
    expect(k.giuBia).toEqual(["BM001"]);
  });
  it("chạy lại: ảnh đã đăng / đã ẩn bỏ qua, ảnh nháp làm nốt mà không tải lại", () => {
    const k = lapKeHoach(muc, tep("BM001", "BM002", "BM003"), [co("BM001", { status: "da_dang", is_cover: true }), co("BM002", { status: "an" }), co("BM003")]);
    expect(k.xong).toEqual(["BM001", "BM002"]);
    expect(k.viec).toEqual([{ muc: muc[2], file: null, anhId: "u-BM003", datBia: true }]);
  });
  it("thiếu tệp thì báo, không tải", () => {
    const k = lapKeHoach(muc, tep("bm001"), []);
    expect(k.viec.map((v) => v.muc.id)).toEqual(["BM001"]);
    expect(k.thieuTep).toEqual(["BM002", "BM003"]);
  });
});

describe("tiêu đề khung ảnh", () => {
  it("ảnh mô phỏng không bao giờ được gọi là ảnh thật", () => {
    expect(tieuDeAnh([])).toBe("Hình ảnh");
    expect(tieuDeAnh(["minh_hoa"])).toBe("Ảnh minh hoạ");
    expect(tieuDeAnh(["so_do", "minh_hoa"])).toBe("Ảnh minh hoạ");
    expect(tieuDeAnh(["hien_truong"])).toBe("Ảnh thật");
    expect(tieuDeAnh(["hien_truong", "minh_hoa"])).toBe("Ảnh thật và minh hoạ");
  });
});
