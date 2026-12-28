import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { buildNganHang, xeLonLienQuan } from "./build";
import { chinhLoi } from "./chinhLoi";
import { DA_BO } from "./daBo";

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
    const r = buildNganHang(fixture());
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
    // ảnh trong ngân hàng gốc (link Google Images) bị bỏ – ảnh quản lý trong database
    expect("anh" in a).toBe(false);
    const json = JSON.stringify(d);
    expect(json).not.toContain("dieu_luat");
    expect(json).not.toContain("nội bộ");
    expect(json).not.toContain("truong_la");
    expect(json).not.toContain("google.com");
  });

  it("báo lỗi mã thao tác lạ, vai lạ, nhóm lạ, id trùng", () => {
    const f = fixture();
    f.tinh_huong[0].thao_tac.bat_buoc.push("MA_LA");
    f.tinh_huong[1].vai_choi = "PHI_CONG";
    f.tinh_huong[1].nhom = 9;
    const r = buildNganHang(f);
    expect(r.data).toBeNull();
    const all = r.errors.join("\n");
    expect(all).toContain("MA_LA");
    expect(all).toContain("PHI_CONG");
    expect(all).toContain("số nhóm 9");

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
    const r = buildNganHang(readJson(src));
    expect(r.errors).toEqual([]);
    expect({ ...r.data!, tinh_huong: r.data!.tinh_huong.filter((t) => !(t.id in DA_BO)).map(chinhLoi) }).toEqual(gen); // trừ tình huống đã bỏ, lời đã chỉnh
    expect(r.data!.nhom).toHaveLength(26);
  });
});

describe("căn cứ pháp luật", () => {
  const cc = readJson(join(DATA, "can-cu.gen.json"));
  const ids = readJson(join(DATA, "thoat-diem-mu.gen.json")).tinh_huong.map((t: { id: string }) => t.id);
  it("đủ mọi tình huống; không có điều khoản thì phải có ghi chú phạm vi", () => {
    for (const id of ids) {
      const c = cc.theo_tinh_huong[id];
      expect(c, id).toBeTruthy();
      for (const cach of [c.sai, c.dung]) if (!cach.length) expect(c.ghi_chu, id).toBeTruthy();
      for (const r of [...c.sai, ...c.dung]) expect(cc.trich[r]?.lines.length, `${id} ${r}`).toBeGreaterThan(0);
    }
  });
  const luat = resolve(__dirname, "../../../Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt");
  it.skipIf(!existsSync(luat))("mọi đoạn trích có nguyên văn trong tệp luật", () => {
    const flat = readFileSync(luat, "utf8").replace(/\s+/g, " ");
    for (const t of Object.values(cc.trich) as { ma: string; lines: string[]; van_ban?: string }[])
      if (!t.van_ban) for (const l of t.lines) expect(flat.includes(l.replace(/\s+/g, " ")), `${t.ma}: ${l.slice(0, 40)}`).toBe(true);
  });
  it("vạch tim đường liền màu vàng (BM036, BM037, BM059, BM077), bên Đừng làm: có Luật 36 Điều 11 khoản 2 điểm d + QCVN 41 Vạch 1.2 không được lấn làn, đè vạch", () => {
    for (const id of ["BM036", "BM037", "BM059", "BM077"]) {
      expect(cc.theo_tinh_huong[id].sai).toEqual(expect.arrayContaining(["11.2.d", "QCVN41:G.1.2"]));
    }
    const v = cc.trich["QCVN41:G.1.2"];
    expect(v.van_ban).toContain("QCVN 41:2024/BGTVT");
    expect(v.lines.join(" ")).toContain("xe không được lấn làn, không được đè lên vạch");
    // chỉ mã QCVN41 mới được lấy ngoài Luật 36
    for (const [ma, t] of Object.entries(cc.trich) as [string, { van_ban?: string }][]) expect(!!t.van_ban, ma).toBe(ma.startsWith("QCVN41:"));
  });
  it("mọi cảnh: Bạn đè / qua vạch vàng liền ở Đừng làm thì phải trích luật về vạch; Nên làm không được đè vạch liền", () => {
    type P2 = [number, number];
    const cat = (a: P2, b: P2, c: P2, d: P2) => {
      const g = (p: P2, q: P2, r: P2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
      return g(a, b, c) * g(a, b, d) < 0 && g(c, d, a) * g(c, d, b) < 0;
    };
    let co = 0;
    for (const f of readdirSync(join(DATA, "scenes")).filter((x) => /^BM\d+\.json$/.test(x))) {
      const sc = readJson(join(DATA, "scenes", f));
      // vạch tim 15 cm; vạch vàng 10 cm ở bến xe buýt là loại khác
      const lien = sc.markings.filter((m: { style: string; color: string; w: number }) => m.style === "solid" && m.color === "yellow" && m.w >= 0.15);
      const nuaRong = (sc.actors.find((a: { id: string }) => a.id === "p")?.w ?? 0.7) / 2;
      const deVach = (v: "wrong" | "right") => {
        const t: number[][] = sc.variants[v].tracks.p ?? [];
        for (const ben of [-1, 0, 1]) {
          const q = t.map((k): P2 => [k[1] - Math.sin(k[3]) * nuaRong * ben, k[2] + Math.cos(k[3]) * nuaRong * ben]);
          for (const m of lien)
            for (let i = 1; i < q.length; i++) for (let j = 1; j < m.pts.length; j++) if (cat(q[i - 1], q[i], m.pts[j - 1], m.pts[j])) return true;
        }
        return false;
      };
      expect(deVach("right"), `${sc.id}: Nên làm đè vạch liền`).toBe(false);
      if (!deVach("wrong")) continue;
      co++;
      expect(cc.theo_tinh_huong[sc.id].sai, sc.id).toEqual(expect.arrayContaining(["11.2.d", "QCVN41:G.1.2"]));
    }
    expect(co).toBeGreaterThanOrEqual(4);
  });
});
