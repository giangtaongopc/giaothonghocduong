// Vùng mù thống nhất (MT-045 GĐ1): dữ liệu đóng gói hợp lệ, cùng nguồn với trang chủ, chọn đúng dải chiều cao, ghi đè database.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import zonesFile from "../game/vision/data/zones.json";
import type { ZonesFile } from "../game/vision/visionData";
import { chonDai } from "./scene/engine";
import type { Vocab, Zone } from "./scene/types";
import { apVungMu, dienTich, loiVung, loiVungMuXe, type VungMuBo } from "./vungMu";

const D = resolve(__dirname, "../data/diem-mu");
const bo = JSON.parse(readFileSync(resolve(D, "vung-mu.json"), "utf8")) as VungMuBo;
const vocab = JSON.parse(readFileSync(resolve(D, "scenes/vocab.json"), "utf8")) as Vocab;
const SQL = readFileSync(resolve(__dirname, "../../supabase/migrations/083_vung_mu_xe.sql"), "utf8");

describe("vùng mù thống nhất – dữ liệu đóng gói", () => {
  it("mọi loại xe hợp lệ, có trong vocab; xe lớn tính từ thông số, còn lại ghi rõ giả định", () => {
    for (const x of Object.values(bo.xe)) {
      expect(loiVungMuXe(x), x.loai).toBeNull();
      expect(vocab.vehicles[x.loai], x.loai).toBeTruthy();
      expect(!!vocab.vehicles[x.loai].trailer).toBe(!!x.trailerZones);
    }
    for (const k of ["xe_tai", "xe_buyt", "xe_khach", "xe_container", "xe_dua_don", "xe_cuu_ho"]) expect(bo.xe[k].nguon).toBe("thong-so");
    for (const k of ["o_to_con", "xe_may", "xe_tai_nho"]) {
      expect(bo.xe[k].nguon).toBe("gia-dinh");
      expect(bo.xe[k].ghiChu).toMatch(/GIẢ ĐỊNH/);
    }
  });

  it("xe tải: vùng trước đầu xe dải 1,7 m khớp vùng của trang chủ (zones.json – cùng thuật toán, cùng cabin; lệch do lưới 0,25 m đặt khác gốc)", () => {
    const L = vocab.vehicles.xe_tai.L;
    const trangChu = (zonesFile as unknown as ZonesFile).vehicles["xe-tai"].find((z) => z.zone === "FRONT")!.outer[0];
    const moi = bo.xe.xe_tai.zones.find((z) => z.name === "truoc" && z.hmax === 1.7)!;
    expect(moi).toBeTruthy();
    const doi = trangChu.map((p) => [Math.round((p.v + L / 2) * 100) / 100, Math.round(-p.u * 100) / 100]);
    const a = Math.abs(dienTich(moi.poly));
    const b = Math.abs(dienTich(doi as [number, number][]));
    expect(Math.abs(a - b) / b).toBeLessThan(0.2);
    // mép trước xa nhất cách mũi xe như nhau (±0,25 m)
    const xa = (p: number[][]) => Math.max(...p.map((q) => q[0])) - L / 2;
    expect(Math.abs(xa(moi.poly) - xa(doi))).toBeLessThanOrEqual(0.25 + 1e-9);
  });

  it("người càng thấp vùng càng rộng (cùng bộ điểm đặc trưng: dải 0,8 m ≥ 1,0 ≥ 1,3 m) và phía sau cắt ở sauToiDa", () => {
    for (const k of ["xe_tai", "xe_buyt", "xe_khach"]) {
      const x = bo.xe[k];
      const dt = (h: number) => x.zones.filter((z) => z.hmax === h).reduce((s, z) => s + Math.abs(dienTich(z.poly)), 0);
      expect(dt(0.8), k).toBeGreaterThanOrEqual(dt(1.0));
      expect(dt(1.0), k).toBeGreaterThanOrEqual(dt(1.3));
      const L = vocab.vehicles[k].L;
      for (const z of x.zones) for (const [px] of z.poly) expect(px).toBeGreaterThanOrEqual(-L / 2 - bo.sauToiDa - 1e-6);
    }
    // container: vùng sau rơ-moóc tính từ đuôi rơ-moóc (khung gốc tại chốt kéo)
    const tl = vocab.vehicles.xe_container.trailer!;
    for (const z of bo.xe.xe_container.trailerZones!) for (const [px] of z.poly) expect(px).toBeGreaterThanOrEqual(-tl.L - bo.sauToiDa - 1e-6);
  });

  it("dữ liệu khởi tạo trong migration 083 trùng dữ liệu đóng gói", () => {
    for (const x of Object.values(bo.xe)) expect(SQL).toContain(`'${JSON.stringify(x.zones).replace(/'/g, "''")}'::jsonb`);
    expect(SQL).toContain("on conflict (loai) do nothing");
  });
});

describe("vùng mù thống nhất – áp dụng", () => {
  const z = (name: string, hmax: number): Zone => ({
    name,
    label: "Vùng thử",
    hmax,
    poly: [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
  });

  it("chonDai: cùng tên nhiều mức → mức nhỏ nhất ≥ chiều cao mục tiêu; tên một mức giữ nguyên", () => {
    const ds = [z("truoc", 0.8), z("truoc", 1.3), z("truoc", 1.7), z("sau", 9), z("thap", 0.6)];
    expect(chonDai(ds, 1.1).map((x) => `${x.name}@${x.hmax}`)).toEqual(["truoc@1.3", "sau@9", "thap@0.6"]);
    expect(chonDai(ds, 0.8).map((x) => `${x.name}@${x.hmax}`)).toEqual(["truoc@0.8", "sau@9", "thap@0.6"]);
    expect(chonDai(ds, 1.8).map((x) => x.name)).toEqual(["sau", "thap"]);
  });

  it("apVungMu thay vùng vẽ tay; dòng database ghi đè; dòng hỏng bị bỏ qua; vocab gốc không đổi", () => {
    const goc = JSON.stringify(vocab);
    const v = apVungMu(vocab, bo, [
      { loai: "o_to_con", ten: "Ô tô con", nguon: "catalogue", ghiChu: "", zones: [z("sau", 1.5)] },
      { loai: "xe_may", ten: "Xe máy", nguon: "catalogue", ghiChu: "", zones: [{ ...z("sau", 1.5), poly: [[0, 0]] }] },
    ]);
    expect(v.vehicles.xe_tai.zones).toEqual(bo.xe.xe_tai.zones);
    expect(v.vehicles.xe_container.trailer!.zones).toEqual(bo.xe.xe_container.trailerZones);
    expect(v.vehicles.xe_container.trailer!.hitch).toBe(vocab.vehicles.xe_container.trailer!.hitch);
    expect(v.vehicles.o_to_con.zones).toEqual([z("sau", 1.5)]);
    expect(v.vehicles.xe_may.zones).toEqual(bo.xe.xe_may.zones);
    expect(JSON.stringify(vocab)).toBe(goc);
  });

  it("loiVung bắt dữ liệu sai", () => {
    expect(loiVung("x")).toMatch(/danh sách/);
    expect(loiVung([{ ...z("Sai Ten", 1) }])).toMatch(/mã vùng/);
    expect(loiVung([{ ...z("a", 0) }])).toMatch(/hmax/);
    expect(
      loiVung([
        {
          ...z("a", 1),
          poly: [
            [0, 0],
            [1, 1],
            [500, 0],
          ],
        },
      ]),
    ).toMatch(/±100/);
    expect(
      loiVung([
        {
          ...z("a", 1),
          poly: [
            [0, 0],
            [1, 1],
            [2, 2],
          ],
        },
      ]),
    ).toMatch(/diện tích/);
    expect(loiVung([z("a", 1)])).toBeNull();
  });
});
