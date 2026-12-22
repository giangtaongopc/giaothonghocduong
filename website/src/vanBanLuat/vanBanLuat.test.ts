// Kho văn bản luật (/van-ban-luat): chữ phải khớp tệp Word trong Doc/, đủ mọi đoạn, neo không trùng, mọi trích dẫn trên web mở
// đúng điều – khoản – điểm. Thiếu thư mục Doc/ (chỉ có website) thì bỏ phần so với tệp Word.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { cleanLawText, LAW36_DOCX, lawParagraphs } from "../../scripts/law_docx.ts";
import { LAW36 } from "@/content/law36";
import { OTHER_LAWS } from "@/content/otherLaws";
import { doanDangTrich, trangDungDieu } from "./dangTrich";
import { napVanBan, VAN_BAN } from "./danhMuc";
import luat36Json from "./data/luat-36-2024.json";
import thuyJson from "./data/luat-duong-thuy-noi-dia.json";
import { LUAT36, neoDieu, tachTenLuat } from "./neo";
import { boDau, timTrongVanBan } from "./tim";
import type { Doan, VanBan } from "./types";

const luat36 = luat36Json as VanBan;
const thuy = thuyJson as VanBan;
const dieuCua = (vb: VanBan) => vb.chuong.flatMap((c) => c.dieu);
const doanCua = (vb: VanBan) => dieuCua(vb).flatMap((d) => d.doan);
const gon = (s: string) =>
  cleanLawText(s)
    .replace(/\[\d+\]/g, "")
    .replace(/ ([.;,])/g, "$1");

describe("cấu trúc", () => {
  it("đủ số điều, neo không trùng", () => {
    expect(dieuCua(luat36).map((d) => d.so)).toEqual(Array.from({ length: 89 }, (_, i) => String(i + 1)));
    expect(dieuCua(thuy)).toHaveLength(114);
    for (const vb of [luat36, thuy]) {
      const neo = [...vb.chuong.map((c) => c.id), ...dieuCua(vb).map((d) => d.id), ...doanCua(vb).flatMap((x) => (x.id ? [x.id] : []))];
      expect(new Set(neo).size).toBe(neo.length);
      for (const d of dieuCua(vb)) if (!d.doan.length) expect(d.ten, d.id).toContain("được bãi bỏ");
    }
  });

  it("danh mục: mỗi văn bản một đường dẫn, văn bản có toàn văn tải được đúng tệp", async () => {
    expect(new Set(VAN_BAN.map((v) => v.slug)).size).toBe(VAN_BAN.length);
    for (const v of VAN_BAN) if (v.nap) expect((await napVanBan(v))?.slug).toBe(v.slug);
  });

  it("chú thích [n] của văn bản hợp nhất đều có nội dung", () => {
    const so = JSON.stringify(thuy.chuong).matchAll(/\[(\d+)\]/g);
    for (const [, n] of so) expect(thuy.chuThich?.[n]?.length, n).toBeGreaterThan(0);
  });
});

describe.skipIf(!existsSync(LAW36_DOCX))("khớp tệp Word", () => {
  const doc = (f: string) => lawParagraphs(fileURLToPath(new URL(`../../../Doc/${f}`, import.meta.url))).map(gon);

  it("Luật 36: đoạn không sửa giống bản gốc, chữ cũ giống bản gốc, không sót đoạn nào", () => {
    const goc = lawParagraphs().map(gon);

    const co = new Set(goc);
    const kho = new Set<string>();
    for (const x of doanCua(luat36))
      for (const t of x.sua ? (x.cu ?? []) : [x.t]) {
        expect(co.has(gon(t)), t.slice(0, 80)).toBe(true);
        kho.add(gon(t));
      }
    const tu = goc.findIndex((p) => p.startsWith("Điều 1. "));
    const den = goc.findIndex((p) => p.startsWith("Luật này được Quốc hội"));
    const thieu = goc.slice(tu, den > 0 ? den : undefined).filter((p) => !kho.has(p) && !/^(Điều \d+\.|Chương |Mục )/.test(p) && p !== p.toUpperCase());
    expect(thieu).toEqual([]);
  });

  it("Luật 36: đoạn sửa đổi, bổ sung lấy nguyên văn từ Luật 118/2025", () => {
    const l118 = doc("118_2025_QH15_682798.docx");
    const cat = (s: string) =>
      gon(s)
        .replace(/^[“"]|[”"][;.]?$/g, "")
        .replace(/[.;]$/, "");
    const l118Cat = l118.map(cat);
    const sua = doanCua(luat36).filter((x): x is Doan & { sua: string } => !!x.sua);
    expect(sua.length).toBeGreaterThan(40);
    for (const x of sua) {
      if (x.sua.startsWith("Bãi bỏ")) continue;
      // khoản 21, 22: thay / bỏ cụm từ – phần còn lại phải y như chữ cũ
      if (/khoản 2[12] Điều 7/.test(x.sua)) {
        const cu = new Set(gon(x.cu![0]).split(/[ ,.;]+/));
        const moi = gon(x.t)
          .split(/[ ,.;]+/)
          .filter((w) => !cu.has(w));
        expect(
          moi.filter((w) => !["Xây", "dựng"].includes(w)),
          x.id,
        ).toEqual([]);
        continue;
      }
      expect(
        l118Cat.some((p) => p.includes(cat(x.t))),
        `${x.id}: ${x.t.slice(0, 80)}`,
      ).toBe(true);
    }
  });

  it("Luật Đường thủy: mọi đoạn có trong văn bản hợp nhất", () => {
    const co = new Set(doc("56_VBHN-VPQH_698684.docx"));
    for (const x of doanCua(thuy)) expect(co.has(gon(x.t)), x.t.slice(0, 80)).toBe(true);
  });
});

describe("trích dẫn trên web mở đúng chỗ", () => {
  const kiem = (vb: VanBan, ten: string, l: { article: string; clause: string; lines: readonly string[] }) => {
    const id = neoDieu(l.article, l.clause);
    const dieu = dieuCua(vb).find((d) => d.id === id);
    const doan = doanCua(vb).find((x) => x.id === id);
    expect(!!(dieu || doan), `${ten}: ${id}`).toBe(true);
    if (doan)
      expect(
        l.lines.some((t) => gon(doan.t).includes(gon(t))),
        `${ten}: ${id}`,
      ).toBe(true);
  };
  it("mọi đoạn trích Luật 36", () => {
    for (const [k, l] of Object.entries(LAW36)) kiem(luat36, k, l);
  });
  it("mọi đoạn trích Luật Đường thủy", () => {
    for (const [k, l] of Object.entries(OTHER_LAWS)) if (l.doc === "LUAT_THUY") kiem(thuy, k, l);
  });
  it("điều đang dùng có danh sách trang; văn bản chưa đủ toàn văn có đoạn trích", () => {
    expect(trangDungDieu(LUAT36).get("dieu-27")?.length).toBeGreaterThan(0);
    for (const slug of ["qcvn-41-2024", "luat-duong-bo-35-2024", "luat-duong-sat-95-2025", "nghi-dinh-168-2024", "nghi-dinh-151-2024"])
      expect(doanDangTrich(slug).length, slug).toBeGreaterThan(0);
  });
});

describe("tên văn bản trong câu", () => {
  it("bấm được Luật 36, QCVN 41; số hiệu khác không nhận nhầm", () => {
    expect(tachTenLuat("kèm căn cứ Luật 36/2024 và QCVN 41:2024.")).toEqual([
      "kèm căn cứ ",
      { slug: LUAT36, chu: "Luật 36/2024" },
      " và ",
      { slug: "qcvn-41-2024", chu: "QCVN 41:2024" },
      ".",
    ]);
    expect(tachTenLuat("Law 36/2024/QH15")).toEqual([{ slug: LUAT36, chu: "Law 36/2024/QH15" }]);
    expect(tachTenLuat("Thông tư 136/2024")).toEqual(["Thông tư 136/2024"]);
    for (const m of tachTenLuat("36/2024 QCVN 41:2024 Nghị định 168/2024 151/2024/NĐ-CP"))
      if (typeof m !== "string") expect(VAN_BAN.some((v) => v.slug === m.slug)).toBe(true);
  });
});

describe("tìm", () => {
  it("bỏ dấu giữ nguyên độ dài", () => {
    for (const s of ["Đường hẹp, vòng xuyến", "“Điều 7”; đ) Đoàn xe tang"]) expect(boDau(s)).toHaveLength(s.length);
    expect(boDau("Đường ƯU tiên")).toBe("duong uu tien");
  });
  it("không cần gõ dấu, gõ số ra đúng điều", () => {
    const r = timTrongVanBan(luat36, "mu bao hiem");
    expect(r.tong).toBeGreaterThan(0);
    expect(r.ds[0].khop.toLowerCase()).toBe("mũ bảo hiểm");
    expect(timTrongVanBan(luat36, "điều 27").ds.map((x) => x.neo)).toEqual(["dieu-27"]);
    expect(timTrongVanBan(luat36, "10").ds[0].neo).toBe("dieu-10");
    expect(timTrongVanBan(luat36, "a").tong).toBe(0);
  });
});
