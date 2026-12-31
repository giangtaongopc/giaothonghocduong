// Kho văn bản luật (/van-ban-luat): chữ phải khớp tệp Word trong Doc/, đủ mọi đoạn, neo không trùng, mọi trích dẫn trên web mở
// đúng điều – khoản – điểm. Thiếu thư mục Doc/ (chỉ có website) thì bỏ phần so với tệp Word.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cleanLawText, LAW36_DOCX, lawParagraphs, tepWord } from "../../scripts/law_docx.ts";
import { LAW36 } from "@/content/law36";
import { OTHER_LAWS } from "@/content/otherLaws";
import { doanDangTrich, trangDungDieu } from "./dangTrich";
import { napVanBan, VAN_BAN } from "./danhMuc";
import luat36Json from "./data/luat-36-2024.json";
import duongBoJson from "./data/luat-duong-bo-35-2024.json";
import duongSatJson from "./data/luat-duong-sat-95-2025.json";
import thuyJson from "./data/luat-duong-thuy-noi-dia.json";
import nd168Json from "./data/nghi-dinh-168-2024.json";
import qcvn41Json from "./data/qcvn-41-2024.json";
import tt38Json from "./data/thong-tu-38-2024.json";
import { bienTrongTenHinh, LUAT36, neoDieu, tachTenLuat } from "./neo";
import { boDau, timTrongVanBan } from "./tim";
import type { Doan, VanBan } from "./types";

const luat36 = luat36Json as VanBan;
const thuy = thuyJson as VanBan;
const duongBo = duongBoJson as VanBan;
const duongSat = duongSatJson as VanBan;
const nd168 = nd168Json as VanBan;
const qcvn41 = qcvn41Json as VanBan;
const tt38 = tt38Json as VanBan;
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
    const den = (n: number) => Array.from({ length: n }, (_, i) => String(i + 1));
    expect(dieuCua(duongBo).map((d) => d.so)).toEqual(den(86));
    expect(dieuCua(duongSat).map((d) => d.so)).toEqual(den(59));
    expect(dieuCua(nd168).map((d) => d.so)).toEqual(den(55));
    expect(dieuCua(tt38).map((d) => d.so)).toEqual(den(12));
    expect(
      dieuCua(qcvn41)
        .filter((d) => !d.nhan)
        .map((d) => d.so),
    ).toEqual(den(84));
    expect(qcvn41.chuong.filter((c) => c.id.startsWith("phu-luc")).map((c) => c.so)).toEqual([..."ABCDEFG"].map((x) => `Phụ lục ${x}`));
    for (const vb of [luat36, thuy, duongBo, duongSat, nd168, qcvn41, tt38]) {
      const neo = [...vb.chuong.map((c) => c.id), ...dieuCua(vb).map((d) => d.id), ...doanCua(vb).flatMap((x) => (x.id ? [x.id] : []))];
      expect(new Set(neo).size).toBe(neo.length);
      for (const d of dieuCua(vb)) if (!d.doan.length && !/^G\.[12]$/.test(d.so)) expect(d.ten, d.id).toContain("được bãi bỏ");
    }
  });

  it("danh mục: mỗi văn bản một đường dẫn, văn bản có toàn văn tải được đúng tệp", async () => {
    expect(new Set(VAN_BAN.map((v) => v.slug)).size).toBe(VAN_BAN.length);
    for (const v of VAN_BAN) if (v.nap) expect((await napVanBan(v))?.slug).toBe(v.slug);
  });

  it("chú thích [n] của văn bản hợp nhất đều có nội dung", () => {
    for (const vb of [thuy, duongBo, duongSat, tt38])
      for (const [, n] of JSON.stringify(vb.chuong).matchAll(/\[(\d+)\]/g)) expect(vb.chuThich?.[n]?.length, `${vb.slug} [${n}]`).toBeGreaterThan(0);
    expect(Object.keys(duongBo.chuThich!)).toHaveLength(42);
    expect(duongBo.chuThich!["41"][0]).toContain("Điều này được bãi bỏ");
  });
});

describe.skipIf(!existsSync(LAW36_DOCX))("khớp tệp Word", () => {
  const doc = (f: string) => lawParagraphs(tepWord(f)).map(gon);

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

const TEP = {
  duongBo: "144_2026_VBHN-LQ-VPQH_726677.docx",
  duongSat: "75_VBHN-VPQH_699433.docx",
  tt38: "74_2026_VBHN-TT-BXD.docx",
  tt38Goc: "38_2024_TT-BGTVT_622477.docx",
  nd168: "168_2024_ND-CP_619502.docx",
  nd238: "238_2026_ND-CP_712521.docx",
  qcvn41: "QCVN41_2024_BGTVT_921296.docx",
};
describe.skipIf(!Object.values(TEP).every((f) => existsSync(tepWord(f))))("khớp tệp Word: Luật Đường bộ, Đường sắt, NĐ 168, TT 38, QCVN 41", () => {
  const doc = (f: string) => lawParagraphs(tepWord(f)).map(gon);
  const chuCua = (x: Doan) => (x.bang ? x.bang.flat().map((o) => (typeof o === "string" ? o : o.t)) : [x.t]).map(gon).filter(Boolean);
  const chuDieu = (vb: VanBan) => dieuCua(vb).flatMap((d) => d.doan.flatMap(chuCua));
  /** Đoạn của tệp Word trong phần thân không thấy trên web (bỏ tên điều, chương, mục và dòng tên viết hoa). */
  const sot = (vb: VanBan, goc: readonly string[], tu: RegExp, den: RegExp) => {
    const kho = chuDieu(vb).join("\n");
    const a = goc.findIndex((p) => tu.test(p));
    const b = goc.findIndex((p, i) => i > a && den.test(p));
    return goc.slice(a, b).filter((p) => !/^(Điều \d+\.|Chương |Mục )/i.test(p) && p !== p.toUpperCase() && !kho.includes(p));
  };

  it("Luật Đường bộ, Luật Đường sắt: mọi đoạn có trong văn bản hợp nhất, không sót đoạn nào", () => {
    for (const [vb, f] of [
      [duongBo, TEP.duongBo],
      [duongSat, TEP.duongSat],
    ] as const) {
      const goc = doc(f);
      const noi = goc.join(" ");
      for (const t of chuDieu(vb)) expect(noi.includes(t), t.slice(0, 80)).toBe(true);
      expect(sot(vb, goc, /^Điều 1\. /, /XÁC THỰC|VĂN PHÒNG QUỐC HỘI/)).toEqual([]);
    }
  });

  it("Thông tư 38: bản hợp nhất chỉ khác bản gốc ở Điều 10 và Điều 12", () => {
    const goc = doc(TEP.tt38Goc).join(" ");
    const khac = dieuCua(tt38).filter((d) => d.doan.some((x) => chuCua(x).some((t) => !goc.includes(t))));
    expect(khac.map((d) => d.so).filter((s) => s !== "12")).toEqual(["10"]);
    expect(sot(tt38, doc(TEP.tt38), /^Điều 1\. /, /XÁC THỰC|^BỘ XÂY DỰNG/)).toEqual([]);
  });

  it("Nghị định 168: chỗ không sửa và chữ cũ giống bản gốc, không sót; chỗ sửa lấy từ Nghị định 238", () => {
    const goc = doc(TEP.nd168);
    const co = new Set(goc);
    const kho = new Set<string>();
    for (const x of doanCua(nd168))
      for (const t of x.sua ? (x.cu ?? []) : [x.t]) {
        expect(co.has(gon(t)), t.slice(0, 80)).toBe(true);
        kho.add(gon(t));
      }
    const a = goc.findIndex((p) => p.startsWith("Điều 1. "));
    const b = goc.findIndex((p) => p.startsWith("Nơi nhận"));
    expect(goc.slice(a, b).filter((p) => !kho.has(p) && !/^(Điều \d+\.|Chương |Mục )/.test(p) && p !== p.toUpperCase())).toEqual([]);

    const nd238 = doc(TEP.nd238).map((p) => p.replace(/^"|"[.;]*$/g, ""));
    const sua = doanCua(nd168).filter((x) => x.sua);
    const cum = sua.filter((x) => / Điều 19 /.test(x.sua!));
    expect(cum).toHaveLength(56);
    for (const x of sua) if (!cum.includes(x)) expect(nd238.includes(gon(x.t)), `${x.id}: ${x.t.slice(0, 80)}`).toBe(true);
    // Điều 19 khoản 11: mọi vị trí được nêu không còn chữ "giấy chứng nhận kiểm định"
    for (const x of cum) if (/khoản 11 Điều 19/.test(x.sua!)) expect(x.t, x.id).not.toContain("giấy chứng nhận kiểm định");
  });

  it("QCVN 41: mọi đoạn, mọi ô bảng có trong tệp Word, không sót đoạn nào của 84 điều và Phụ lục A–G", () => {
    // một chỗ tệp Word gõ sai so với bản PDF ký số (trang 108, C.28 điểm c) – đã sửa ở scripts/gen_van_ban_luat.ts
    const goc = doc(TEP.qcvn41).map((t) => t.replace("giảm tốc độ hợp ý.", "giảm tốc độ hợp lý."));
    const noi = goc.join(" ");
    for (const t of chuDieu(qcvn41)) if (!t.startsWith("L = V²W")) expect(noi.includes(t), t.slice(0, 80)).toBe(true);
    const ten = new Set(dieuCua(qcvn41).map((d) => gon(d.ten)));
    const thieu = sot(qcvn41, goc, /^PHẦN 1:/, /^Phụ lục I$/).filter((p) => ![...ten].some((t) => p.endsWith(t)));
    expect(thieu.filter((p) => !/^(Phụ lục [A-G]|V2W)$/.test(p))).toEqual([]);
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
  it("mọi đoạn trích Luật Đường thủy, Đường bộ, Đường sắt", () => {
    const vb = { LUAT_THUY: thuy, LUAT35: duongBo, LUAT118: duongBo, LUAT95: duongSat };
    for (const [k, l] of Object.entries(OTHER_LAWS)) kiem(vb[l.doc], k, l);
  });
  it("biển báo, điều khoản QCVN 41 đang trích đều có trong toàn văn", () => {
    // web trích từ bản PDF ký số, tệp Word lệch vài dấu câu, dấu cách và chữ gõ sai → chỉ so chữ và số
    const chu = (t: string) =>
      gon(t)
        .replace("đương", "đường")
        .replace(/[^\p{L}\p{N}]/gu, "");
    const noi = doanCua(qcvn41)
      .map((x) => chu(x.t))
      .join("\n");
    const thieu = doanDangTrich("qcvn-41-2024").flatMap((x) => x.lines.filter((t) => !noi.includes(chu(t))).map((t) => `${x.nhan}: ${t}`));
    expect(thieu).toEqual([]);
  });
  it("tên hình → mã biển", () => {
    expect(bienTrongTenHinh("Hình C.1 - Biển số W.201 (a,b)")).toEqual(["W.201a", "W.201b"]);
    expect(bienTrongTenHinh("Hình B.1 - Biển số P.101")).toEqual(["P.101"]);
    expect(bienTrongTenHinh("Hình G.1 - Vạch 1.1")).toEqual([]);
  });
  it("điều đang dùng có danh sách trang; văn bản chưa đủ toàn văn có đoạn trích", () => {
    expect(trangDungDieu(LUAT36).get("dieu-27")?.length).toBeGreaterThan(0);
    for (const slug of VAN_BAN.filter((v) => !v.nap).map((v) => v.slug)) expect(doanDangTrich(slug).length, slug).toBeGreaterThan(0);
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
