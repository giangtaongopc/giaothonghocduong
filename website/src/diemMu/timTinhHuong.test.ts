import { describe, expect, it } from "vitest";
import { getTinhHuong, NGAN_HANG } from "./data";
import { timTinhHuong, toDam } from "./timTinhHuong";

const ma = (q: string) => timTinhHuong(q).map((t) => t.id);

describe("tìm tình huống Thoát Điểm Mù", () => {
  it("ô trống hoặc chỉ có dấu câu → không trả gì", () => {
    for (const q of ["", "   ", "…?!"]) expect(ma(q)).toEqual([]);
  });

  it("gõ mã: BM012, bm12, 12 đều ra đúng một tình huống", () => {
    for (const q of ["BM012", "bm12", "bm 12", "12"]) expect(ma(q), q).toEqual(["BM012"]);
    expect(ma("BM006")).toEqual([]); // đã bỏ
  });

  it("không dấu ra như có dấu; thứ tự chữ không quan trọng", () => {
    expect(ma("xe buyt").length).toBeGreaterThan(2);
    expect(new Set(ma("xe buyt"))).toEqual(new Set(ma("xe buýt")));
    expect(ma("hầm").length).toBeGreaterThan(3);
    expect(ma("chói hầm")).toContain("BM107");
  });

  it("gõ có dấu thì khớp đúng dấu: 'tải' không kéo theo 'tài xế'", () => {
    for (const t of timTinhHuong("tải")) {
      const n = NGAN_HANG.nhom.find((x) => x.so === t.nhom)!.ten;
      expect([t.ten, n, t.loai_diem_mu, t.mo_ta, ...t.hanh_dong_sai, ...t.dap_an].join(" ").toLowerCase(), t.id).toContain("tải");
    }
  });

  it("gõ sai dấu vẫn ra (bỏ dấu khi không có kết quả)", () => {
    expect(ma("xe buỷt").length).toBeGreaterThan(0);
  });

  it("cách gọi khác: oto, xe bus, xe lửa", () => {
    expect(ma("oto").length).toBeGreaterThan(5);
    expect(ma("xe bus").length).toBeGreaterThan(2);
    expect(ma("xe lửa").length).toBeGreaterThan(0);
  });

  it("tên khớp cả cụm đứng đầu; tên của mọi tình huống tự tìm ra chính nó", () => {
    for (const t of NGAN_HANG.tinh_huong) expect(ma(t.ten)[0], t.ten).toBe(t.id);
  });

  it("lọc kèm vai", () => {
    const ds = timTinhHuong("xe", "DI_BO");
    expect(ds.length).toBeGreaterThan(0);
    for (const t of ds) expect(t.vai_choi).toBe("DI_BO");
  });

  it("tô đậm đúng chữ, ghép lại nguyên văn", () => {
    const ten = getTinhHuong("BM107")!.ten; // Ra cửa hầm bị chói mắt
    const d = toDam(ten, "ham choi");
    expect(d.map((x) => x[0]).join("")).toBe(ten);
    expect(d.filter((x) => x[1]).map((x) => x[0])).toEqual(["hầm", "chói"]);
  });
});
