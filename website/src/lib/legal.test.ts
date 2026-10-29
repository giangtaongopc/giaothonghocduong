// Kho căn cứ pháp lý (src/lib/legal.ts): đọc ô Excel, đọc 2 trang tính (dòng gợi ý, nhãn tiếng Việt), xuất → nhập lại
// ra y nguyên (qua tệp .xlsx thật), hiệu lực theo ngày, chọn phiên bản, kiểm mã căn cứ trong nội dung mã nguồn.
// Dữ liệu ở đây là dữ liệu THỬ (không phải nội dung luật thật).
import { describe, expect, it } from "vitest";
import { checkProvisionCodes } from "../../scripts/check_content_basis";
import {
  docInForce,
  indexLegalKho,
  legalCitation,
  legalCodesProblems,
  legalRowsToKho,
  legalWorkbookTables,
  normalizeLegalDate,
  parseLegalWorkbook,
  provisionAt,
  validateLegalRows,
  vnToday,
  type LegalDocument,
  type LegalKho,
  type LegalProvision,
} from "./legal";
import { buildXlsxBook } from "./xlsx";
import { readXlsxSheets } from "./xlsxRead";

const DOC = (code: string, extra: Partial<LegalDocument> = {}): LegalDocument => ({
  code,
  title: `Văn bản thử ${code}`,
  number: "01/2026/TT",
  issuer: "Cơ quan thử",
  issued_on: "2024-11-15",
  effective_from: "2025-01-01",
  applies_from: null,
  effective_to: null,
  status: "in_force",
  replaced_by: null,
  issued_with: null,
  source_url: null,
  watch_note: null,
  ...extra,
});
const PROV = (code: string, version: number, extra: Partial<LegalProvision> = {}): LegalProvision => ({
  code,
  version,
  doc_code: "VB-A",
  article: "Điều 1",
  clause: "khoản 2",
  point: null,
  excerpt: `Nguyên văn ${code} v${version}`,
  kind: "law",
  used_for: null,
  effective_from: null,
  effective_to: null,
  checked_on: "2026-10-29",
  checked_by: "Cô Thử",
  review_status: "verified",
  legacy_key: null,
  note: null,
  ...extra,
});

describe("đọc ô", () => {
  it("ngày: yyyy-mm-dd, dd/mm/yyyy, số ngày Excel; sai → giữ nguyên chữ để báo lỗi", () => {
    expect(normalizeLegalDate("2025-01-01")).toBe("2025-01-01");
    expect(normalizeLegalDate(" 1/7/2026 ")).toBe("2026-07-01");
    expect(normalizeLegalDate("31.12.2025")).toBe("2025-12-31");
    expect(normalizeLegalDate("45658")).toBe("2025-01-01");
    expect(normalizeLegalDate("45658.0")).toBe("2025-01-01");
    expect(normalizeLegalDate("30/02/2026")).toBe("30/02/2026");
    expect(normalizeLegalDate("hôm qua")).toBe("hôm qua");
    expect(normalizeLegalDate("  ")).toBeNull();
  });

  it("hai trang tính: tiêu đề có (*), dòng gợi ý ↳, nhãn tiếng Việt, xuống dòng, phiên bản 1.0, dòng trống", () => {
    const p = parseLegalWorkbook([
      { name: "Ghi chú", rows: [["bỏ qua"]] },
      {
        name: "Danh muc van ban",
        rows: [
          [],
          ["Mã VB (*)", "Tên văn bản (*)", "Tình trạng (*)", "Ngày hiệu lực", "Cột lạ"],
          ["↳ gợi ý", "", "", "", ""],
          ["vb-a", "  Văn   bản  thử ", "Còn hiệu lực", "1/1/2025", "x"],
          ["", "", "", "", ""],
          ["VB-B", "Văn bản B", "đã sửa đổi", "45658", ""],
        ],
      },
      {
        name: "Kho can cu",
        rows: [
          ["Mã căn cứ (*)", "Phiên bản (*)", "Mã VB (*)", "Nguyên văn (*)", "Loại căn cứ (*)", "Trạng thái"],
          ["cc-001", "1.0", "VB-A", "Dòng 1  \r\nDòng 2", "Quy định pháp luật", "Đã đối chiếu"],
          ["CC-002", "2", "VB-B", "Chữ", "kỹ năng an toàn", ""],
        ],
      },
    ]);
    expect(p.fileErrors).toEqual([]);
    expect(p.unknownColumns).toEqual(["Danh muc van ban: Cột lạ"]);
    expect(p.docs.map((d) => [d.row, d.code, d.title, d.status, d.effective_from])).toEqual([
      [4, "VB-A", "Văn bản thử", "in_force", "2025-01-01"],
      [6, "VB-B", "Văn bản B", "amended", "2025-01-01"],
    ]);
    expect(p.provs.map((x) => [x.row, x.code, x.version, x.excerpt, x.kind, x.review_status])).toEqual([
      [2, "CC-001", "1", "Dòng 1\nDòng 2", "law", "verified"],
      [3, "CC-002", "2", "Chữ", "safety_skill", null],
    ]);
  });

  it("thiếu trang tính / thiếu cột bắt buộc → lỗi cả tệp", () => {
    expect(parseLegalWorkbook([{ name: "Sheet1", rows: [["a"]] }]).fileErrors).toEqual([
      "Thiếu trang tính “Danh muc van ban”.",
      "Thiếu trang tính “Kho can cu”.",
    ]);
    const p = parseLegalWorkbook([
      { name: "Danh mục văn bản", rows: [["Mã VB", "Tên văn bản"]] },
      { name: "Kho căn cứ", rows: [["Mã căn cứ", "Phiên bản", "Mã VB", "Nguyên văn", "Loại căn cứ"]] },
    ]);
    expect(p.fileErrors).toEqual(["Trang “Danh muc van ban” thiếu cột: “Tình trạng”."]);
  });
});

describe("xuất → nhập lại", () => {
  it("qua tệp .xlsx thật: ra y nguyên kho (ngày dd/mm/yyyy, nhãn tiếng Việt, xuống dòng, dòng gợi ý bị bỏ qua)", () => {
    const kho: LegalKho = {
      documents: [
        DOC("VB-A", { watch_note: "Dự thảo sẽ thay thế\nnăm sau", source_url: "https://vidu.vn/van-ban" }),
        DOC("VB-CU", { status: "expired", effective_to: "2025-01-01", replaced_by: "VB-A", effective_from: "2020-07-01" }),
      ],
      provisions: [
        PROV("CC-001", 1, { excerpt: "Dòng 1\nDòng 2: d < 1,0 mét", legacy_key: "D11_K4_B", used_for: "nhường đường" }),
        PROV("CC-001", 2, { effective_from: "2026-07-01", review_status: "unverified", checked_on: null, checked_by: null }),
        PROV("CC-002", 1, { doc_code: "VB-CU", kind: "official_advice", review_status: "needs_review", point: "điểm a", note: "Ghi chú" }),
      ],
    };
    const tables = legalWorkbookTables(kho);
    const bytes = buildXlsxBook(tables.map((t) => ({ name: t.name, header: t.header, rows: [t.hint, ...t.rows], widths: t.widths })));
    const parsed = parseLegalWorkbook(readXlsxSheets(bytes));
    expect(parsed.fileErrors).toEqual([]);
    expect(validateLegalRows(parsed.docs, parsed.provs)).toEqual([]);
    expect(legalRowsToKho(parsed.docs, parsed.provs)).toEqual(kho);
  });
});

describe("hiệu lực + phiên bản", () => {
  const kho: LegalKho = {
    documents: [
      DOC("VB-A"),
      DOC("VB-SAU", { effective_from: "2026-07-01", applies_from: "2027-03-01" }),
      DOC("VB-HET", { status: "expired", effective_to: "2026-01-01" }),
      DOC("VB-HET-KHONG-NGAY", { status: "expired" }),
    ],
    provisions: [
      PROV("CC-001", 1),
      PROV("CC-001", 2, { effective_from: "2026-07-01", excerpt: "Bản 2", review_status: "unverified", checked_on: null, checked_by: null }),
      PROV("CC-SAU", 1, { doc_code: "VB-SAU" }),
      PROV("CC-HET", 1, { doc_code: "VB-HET" }),
      PROV("CC-BAIBO", 1, { effective_to: "2026-01-01" }),
    ],
  };
  const idx = indexLegalKho(kho);

  it("văn bản: ngày áp dụng riêng, ngày hết hiệu lực, hết hiệu lực không ghi ngày", () => {
    expect(docInForce(kho.documents[0], "2025-01-01")).toBe(true);
    expect(docInForce(kho.documents[0], "2024-12-31")).toBe(false);
    expect(docInForce(kho.documents[1], "2026-10-30")).toBe(false); // hiệu lực 01/7/2026 nhưng áp dụng từ 01/3/2027
    expect(docInForce(kho.documents[1], "2027-03-01")).toBe(true);
    expect(docInForce(kho.documents[2], "2025-12-31")).toBe(true);
    expect(docInForce(kho.documents[2], "2026-01-01")).toBe(false);
    expect(docInForce(kho.documents[3], "2025-06-01")).toBe(false);
  });

  it("phiên bản áp dụng theo ngày; điều khoản bị bãi bỏ", () => {
    expect(provisionAt(idx, "CC-001", "2026-06-30")?.version).toBe(1);
    expect(provisionAt(idx, "CC-001", "2026-07-01")?.excerpt).toBe("Bản 2");
    expect(provisionAt(idx, "CC-001", "2024-01-01")).toBeNull(); // trước khi văn bản có hiệu lực
    expect(provisionAt(idx, "CC-BAIBO", "2025-12-31")?.version).toBe(1);
    expect(provisionAt(idx, "CC-BAIBO", "2026-01-01")).toBeNull();
    expect(provisionAt(idx, "CC-KHONG", "2026-01-01")).toBeNull();
  });

  it("kiểm mã căn cứ của một mục", () => {
    expect(legalCodesProblems(["CC-001"], "law", [], idx, "2026-10-30")).toEqual(["provision_unverified"]); // bản 2 chưa đối chiếu
    expect(legalCodesProblems(["CC-001"], "law", [], idx, "2026-06-01")).toEqual([]);
    expect(legalCodesProblems(["CC-SAU", "CC-HET", "CC-X"], "law", [], idx, "2026-10-30")).toEqual(["provision_unknown", "provision_not_in_force"]);
    expect(legalCitation(PROV("CC-001", 1, { point: "điểm a" }), DOC("VB-A", { title: "Luật thử", number: "36/2024/QH15" }))).toBe(
      "Điều 1, khoản 2, điểm a – Luật thử (36/2024/QH15)",
    );
  });

  it("bước build: nội dung mã nguồn trỏ mã chưa đối chiếu / hết hiệu lực → lỗi; chưa có bản chụp kho → lỗi", () => {
    const law = { type: "law", provisions: ["CC-001"] };
    expect(checkProvisionCodes("X", law, ["Giải thích"], idx, "2026-06-01")).toEqual([]);
    expect(checkProvisionCodes("X", law, ["Giải thích"], idx, "2026-10-30").map((i) => i.message)).toEqual([
      "Có căn cứ chưa được đối chiếu (hoặc đang “Cần xem lại”).",
    ]);
    expect(checkProvisionCodes("X", { type: "law", provisions: ["CC-HET"] }, [], idx, "2026-10-30")[0].level).toBe("error");
    expect(checkProvisionCodes("X", { type: "law" }, [], null)).toEqual([]);
    expect(checkProvisionCodes("X", law, [], null)[0].message).toMatch(/chưa có bản chụp kho/);
    expect(vnToday(Date.UTC(2026, 9, 29, 17, 30))).toBe("2026-10-30"); // 0 giờ 30 ngày 30/10 giờ Việt Nam
  });
});
