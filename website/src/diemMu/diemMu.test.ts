import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildNganHang, xeLonLienQuan } from "./build";

const DATA = resolve(__dirname, "../data/diem-mu");
const readJson = (p: string) => JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, ""));

// Ngân hàng mẫu tối thiểu – chữ giả, chỉ để thử bộ chuyển đổi.
const fixture = () => ({
  phien_ban: "TEST",
  ngay: "2026-12-14",
  so_tinh_huong: 2,
  tu_dien: {
    vai: { DI_BO: "Người đi bộ", XE_DAP: "Xe đạp", XE_MAY: "Xe máy", O_TO: "Ô tô", XE_LON: "Xe lớn", QUAN_SAT: "Người quan sát (chỉ ra vùng khuất)" },
    nhom: ["Nhóm A", "Nhóm B"],
    thao_tac_dung: { DUNG_HAN: { nhom: "Tốc độ", mo_ta: "Dừng hẳn." }, NHIN_HAI_PHIA: { nhom: "Quan sát", mo_ta: "Nhìn hai phía." } },
    thao_tac_sai: { LAO_RA_KHONG_DUNG: "Lao ra." },
  },
  tinh_huong: [
    {
      id: "BM900",
      core_id: "CORE-900",
      ten: "Thử xe buýt",
      nhom: { so: 1, ten: "Nhóm A" },
      mo_ta: "Mô tả thử",
      loai_diem_mu: "Khuất do xe đỗ",
      vai_choi: "DI_BO",
      vai_tro_goc: "Học sinh",
      do_kho: "Cơ bản",
      do_tuoi: "11–15",
      giai_thich_replay: "Giải thích",
      hanh_dong_sai: "Làm sai",
      dap_an: ["Ý 1", "Ý 2"],
      thao_tac: { bat_buoc: ["DUNG_HAN", "NHIN_HAI_PHIA"], chap_nhan_them: [], sai: ["LAO_RA_KHONG_DUNG"] },
      dieu_luat_doi_chieu: "Điều X khoản Y – nội bộ",
      trang_thai_tham_dinh: "Chờ thẩm định",
      anh: { url: "https://www.google.com/search?tbm=isch&q=x", nguon: "", giay_phep: "", trang_thai: "CHƯA CÓ" },
      truong_la: "không được lộ",
    },
    {
      id: "BM901",
      core_id: "CORE-901",
      ten: "Thử 2",
      nhom: 2,
      mo_ta: "M",
      loai_diem_mu: "L",
      vai_choi: "QUAN_SAT",
      giai_thich_replay: "G",
      hanh_dong_sai: "S",
      dap_an: "D",
      thao_tac: { bat_buoc: ["DUNG_HAN"], chap_nhan_them: ["NHIN_HAI_PHIA"], sai: [] },
    },
  ],
});

describe("buildNganHang", () => {
  it("chuẩn hoá và chỉ giữ trường cho phép", () => {
    const r = buildNganHang(
      fixture(),
      { BM901: { nguyen_nhan: "N", loai_duong: "Hẻm" } },
      { BM901: { url: "/images/thoat-diem-mu/BM901.webp", nguon: "Chủ dự án", giay_phep: "Tự chụp" } },
    );
    expect(r.errors).toEqual([]);
    const d = r.data!;
    expect(d.nhom).toEqual([
      { so: 1, ten: "Nhóm A" },
      { so: 2, ten: "Nhóm B" },
    ]);
    const [a, b] = d.tinh_huong;
    expect(a.nhom).toBe(1);
    expect(b.nhom).toBe(2);
    expect(a.hanh_dong_sai).toEqual(["Làm sai"]);
    expect(a.dap_an).toEqual(["Ý 1", "Ý 2"]);
    expect(a.xe_lon).toEqual(["xe-buyt"]);
    expect(d.thao_tac_sai.LAO_RA_KHONG_DUNG).toEqual({ nhom: "", mo_ta: "Lao ra." });
    // link Google Images không phải ảnh của chủ dự án → bỏ
    expect(a.anh).toBeNull();
    expect(r.warnings.some((w) => w.includes("BM900") && w.includes("ảnh"))).toBe(true);
    expect(b.anh?.url).toBe("/images/thoat-diem-mu/BM901.webp");
    expect(b.boi_canh?.loai_duong).toBe("Hẻm");
    expect(b.boi_canh?.mat_do).toBe("");
    const json = JSON.stringify(d);
    expect(json).not.toContain("dieu_luat");
    expect(json).not.toContain("nội bộ");
    expect(json).not.toContain("truong_la");
  });

  it("báo lỗi mã thao tác lạ, vai lạ, nhóm lạ, id trùng, bối cảnh/ảnh của id không có", () => {
    const f = fixture();
    f.tinh_huong[0].thao_tac.bat_buoc.push("MA_LA");
    f.tinh_huong[1].vai_choi = "PHI_CONG";
    f.tinh_huong[1].nhom = 9;
    const r = buildNganHang(f, { BM999: {} }, { BM998: {} });
    expect(r.data).toBeNull();
    const all = r.errors.join("\n");
    expect(all).toContain("MA_LA");
    expect(all).toContain("PHI_CONG");
    expect(all).toContain("số nhóm 9");
    expect(all).toContain("BM999");
    expect(all).toContain("BM998");

    const g = fixture();
    g.tinh_huong[1].id = "BM900";
    expect(buildNganHang(g).errors.join()).toContain("id trùng");
  });

  it("đọc được tu_dien.nhom dạng đối tượng và mảng {so, ten}", () => {
    const f = fixture();
    const td = f.tu_dien as { nhom: unknown };
    td.nhom = { "01": "Nhóm A", "02": "Nhóm B" };
    expect(buildNganHang(f).errors).toEqual([]);
    td.nhom = [
      { so: 1, ten: "Nhóm A" },
      { so: 2, ten: "Nhóm B" },
    ];
    expect(buildNganHang(f).errors).toEqual([]);
  });

  it("gợi ý trang xe lớn theo từ khoá", () => {
    expect(xeLonLienQuan("Xe đạp sát hông xe tải đang rẽ phải")).toEqual(["xe-tai"]);
    expect(xeLonLienQuan("Học sinh băng trước đầu xe buýt")).toEqual(["xe-buyt"]);
    expect(xeLonLienQuan("Học sinh bước ra giữa hai ô tô đỗ")).toEqual([]);
  });
});

describe("dữ liệu thật trong kho", () => {
  const gen = readJson(join(DATA, "thoat-diem-mu.gen.json"));

  it("bản công khai không chứa trường đối chiếu luật", () => {
    expect(JSON.stringify(gen)).not.toMatch(/dieu_luat/);
  });

  it("không tệp nào trong src nhập ngân hàng gốc (chỉ script sinh đọc)", () => {
    const bad: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx)$/.test(f) && !f.endsWith(".test.ts") && /(from\s+|import\()["'][^"']*ngan-hang-v4/.test(readFileSync(p, "utf8"))) bad.push(p);
      }
    };
    walk(resolve(__dirname, ".."));
    expect(bad).toEqual([]);
  });

  const src = join(DATA, "ngan-hang-v4_2.json");
  it.runIf(existsSync(src))("bản công khai khớp ngân hàng gốc (chạy npm run diem-mu:gen nếu lệch)", () => {
    const r = buildNganHang(readJson(src), readJson(join(DATA, "boi-canh.json")), readJson(join(DATA, "anh.json")));
    expect(r.errors).toEqual([]);
    expect(r.data).toEqual(gen);
    expect(r.data!.nhom).toHaveLength(26);
  });
});
