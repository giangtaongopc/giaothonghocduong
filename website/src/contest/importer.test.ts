import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "three/examples/jsm/libs/fflate.module.js";
import { buildXlsx } from "@/lib/xlsx";
import { readXlsx, columnIndex } from "@/lib/xlsxRead";
import { csvCell, detectDelimiter, parseCsv } from "@/lib/csv";
import {
  HINT_MARK,
  QUESTION_COLUMNS,
  SIGN_COLUMNS,
  parseDateIso,
  parseDifficulty,
  parseDurationSec,
  parseKind,
  parseStatus,
  parseTags,
  prepareImport,
  templateTable,
} from "./importer";

const TAGS = [
  { slug: "thuong-gap", label: "Thường gặp" },
  { slug: "truong-hoc", label: "Khu vực trường học" },
];

describe("đọc ô", () => {
  it("thời gian: giây hoặc phút (lưu bằng giây)", () => {
    expect(parseDurationSec("60")).toBe(60);
    expect(parseDurationSec("90 giây")).toBe(90);
    expect(parseDurationSec("45s")).toBe(45);
    expect(parseDurationSec("1:30")).toBe(90);
    expect(parseDurationSec("0:05")).toBe(5);
    expect(parseDurationSec("1p30")).toBe(90);
    expect(parseDurationSec("1,5 phút")).toBe(90);
    expect(parseDurationSec("3 phut")).toBe(180);
    expect(parseDurationSec("2m")).toBe(120);
    expect(parseDurationSec("1:75")).toBeNull();
    expect(parseDurationSec("abc")).toBeNull();
    expect(parseDurationSec("")).toBeNull();
    expect(parseDurationSec("1.25 phút")).toBe(75);
    expect(parseDurationSec("0.01 phút")).toBeNull();
  });

  it("ngày: ISO, kiểu Việt Nam, ô ngày của Excel", () => {
    expect(parseDateIso("2026-10-12")).toBe("2026-10-12");
    expect(parseDateIso("12/10/2026")).toBe("2026-10-12");
    expect(parseDateIso("1-2-2026")).toBe("2026-02-01");
    expect(parseDateIso("46307")).toBe("2026-10-12");
    expect(parseDateIso("31/02/2026")).toBeNull();
    expect(parseDateIso("2026/10/12")).toBeNull();
  });

  it("độ khó, trạng thái, dạng câu, nhãn", () => {
    expect([parseDifficulty("1"), parseDifficulty("Vừa"), parseDifficulty("khó"), parseDifficulty("4")]).toEqual([1, 2, 3, null]);
    expect([parseStatus(""), parseStatus("Chờ duyệt"), parseStatus("nháp"), parseStatus("đã duyệt")]).toEqual(["pending", "pending", "draft", null]);
    expect(parseKind("Biển đầy đủ")).toBe("sign_full");
    expect(parseKind("biển 4 mảnh")).toBe("sign_puzzle");
    expect(parseKind("Tình huống (video / hình)")).toBe("situation");
    expect(parseKind("Sắp xếp")).toBe("priority_order");
    expect(parseKind("ghép")).toBe("priority_match");
    expect(parseKind("hình an toàn")).toBe("safety_image");
    expect(parseKind("trắc nghiệm")).toBeNull();
    expect(parseTags("Thường gặp, truong-hoc; khu vuc truong hoc, lạ", TAGS)).toEqual({ slugs: ["thuong-gap", "truong-hoc"], unknown: ["lạ"] });
  });
});

describe("CSV", () => {
  it("dấu ; (Excel Việt Nam), ngoặc kép, xuống dòng trong ô, BOM", () => {
    const text = '\uFEFFMã biển;Tên biển;Ý nghĩa\r\nP.1;"Biển ""thử""";"Dòng 1\nDòng 2"\r\n;;\r\n';
    expect(detectDelimiter(text)).toBe(";");
    expect(parseCsv(text)).toEqual([
      ["Mã biển", "Tên biển", "Ý nghĩa"],
      ["P.1", 'Biển "thử"', "Dòng 1\nDòng 2"],
    ]);
    expect(parseCsv("a,b\n1,2")).toEqual([["a", "b"], ["1", "2"]]);
  });
  it("ô xuất ra CSV không thành công thức Excel", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`);
    expect(csvCell('a"b')).toBe('"a""b"');
  });
});

describe("Excel (.xlsx)", () => {
  it("đọc lại đúng tệp do website tạo (tệp mẫu)", () => {
    const t = templateTable("sign");
    const data = buildXlsx("Biển báo", t.header, [t.hint, ["P.1", "Nhóm", "Tên <a> & \"b\"", "Nghĩa", "h.svg"]], t.widths);
    const rows = readXlsx(data);
    expect(rows[0]).toEqual(t.header);
    expect(rows[1][0].startsWith(HINT_MARK)).toBe(true);
    expect(rows[2].slice(0, 5)).toEqual(["P.1", "Nhóm", 'Tên <a> & "b"', "Nghĩa", "h.svg"]);
    expect(rows[2]).toHaveLength(t.header.length);
  });

  it("đọc tệp kiểu Excel lưu: chuỗi dùng chung, chữ nhiều định dạng, ô số, ô trống xen giữa, trang tính theo quan hệ", () => {
    const files = {
      "[Content_Types].xml": strToU8("<Types/>"),
      "xl/workbook.xml": strToU8('<workbook><sheets><sheet name="Câu hỏi" sheetId="1" r:id="rId3"/></sheets></workbook>'),
      "xl/_rels/workbook.xml.rels": strToU8('<Relationships><Relationship Id="rId3" Type="x" Target="worksheets/sheetA.xml"/></Relationships>'),
      "xl/sharedStrings.xml": strToU8(
        '<sst><si><t>Phần</t></si><si><r><t>Đề </t></r><r><rPr><b/></rPr><t xml:space="preserve">câu &amp; hỏi</t></r><rPh><t>x</t></rPh></si><si><t>Xe nào đi trước?</t></si></sst>',
      ),
      "xl/worksheets/sheetA.xml": strToU8(
        '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row>' +
          '<row r="3"><c r="A3"><v>2</v></c><c r="C3" t="s"><v>2</v></c><c r="D3" t="b"><v>1</v></c><c r="E3" s="4"><v>46307</v></c></row></sheetData></worksheet>',
      ),
    };
    const rows = readXlsx(zipSync(files));
    expect(rows).toEqual([
      ["Phần", "", "Đề câu & hỏi", "", ""],
      ["", "", "", "", ""],
      ["2", "", "Xe nào đi trước?", "TRUE", "46307"],
    ]);
    expect(columnIndex("A")).toBe(0);
    expect(columnIndex("AA")).toBe(26);
  });

  it("tệp không phải Excel → báo lỗi", () => {
    expect(() => readXlsx(new Uint8Array([1, 2, 3]))).toThrow();
  });
});

describe("chuẩn bị dữ liệu nhập", () => {
  const signTable = (rows: string[][]) => {
    const t = templateTable("sign");
    return [t.header, t.hint, ...rows];
  };

  it("biển báo: đúng cột, căn cứ QCVN 41:2024 tự điền mã biển, bỏ dòng gợi ý và dòng trống; số dòng theo Excel", () => {
    const p = prepareImport(
      "sign",
      signTable([
        ["P.123", "Biển cấm", "Tên thử", "Nghĩa thử", "Bien-01.SVG", "thường gặp", "vừa", "3", "", "Trích đoạn thử", "", "12/10/2026", "Cô Thử", ""],
        ["", "", "", "", "", "", "", "", "", "", "", "", "", ""],
        ["p123", "", "Tên", "", "khong-co.svg", "lạ", "9", "7", "", "", "http://x", "31/2/2026", "", "đã duyệt"],
      ]),
      { tags: TAGS, files: ["bien-01.svg"] },
    );
    expect(p.headerErrors).toEqual([]);
    expect(p.rows).toHaveLength(2);
    const [ok, bad] = p.rows;
    expect(ok).toMatchObject({ line: 3, file: "bien-01.svg", fileField: "image_media_id", errors: [] });
    expect(ok.data).toEqual({
      code: "P.123",
      group_name: "Biển cấm",
      name: "Tên thử",
      meaning: "Nghĩa thử",
      difficulty: 2,
      key_tile: 3,
      tags: ["thuong-gap"],
      status: "pending",
      basis: { type: "law", document: "QCVN 41:2024/BGTVT", sign_code: "P.123", excerpt: "Trích đoạn thử", checked_date: "2026-10-12", reviewer: "Cô Thử" },
    });
    expect(bad.line).toBe(5);
    expect(bad.errors).toEqual(
      expect.arrayContaining([
        "Thiếu “Nhóm biển”.",
        "Thiếu “Ý nghĩa”.",
        "Mã biển sai dạng (ví dụ P.102, W.201a).",
        "Nhãn chưa có: lạ (thêm ở mục Nhãn trước).",
        "Độ khó chỉ nhận 1, 2, 3 (dễ, vừa, khó).",
        "Mảnh đặc trưng chỉ nhận 1–4.",
        "Đường dẫn văn bản phải bắt đầu bằng https://",
        "Ngày đối chiếu chưa đúng (vd. 12/10/2026).",
        "Trạng thái chỉ nhận “nháp” hoặc “chờ duyệt”.",
        "Chưa chọn tệp “khong-co.svg” (chọn cùng lúc các tệp hình / video ghi trong cột).",
      ]),
    );
  });

  it("đọc được cột không dấu / thứ tự khác; báo thiếu cột bắt buộc, cột lạ", () => {
    const p = prepareImport("sign", [["ten bien", "ma bien", "y nghia", "Cột lạ"], ["Tên", "P.1", "Nghĩa", "x"]], { tags: TAGS, files: [] });
    expect(p.headerErrors).toEqual(["Thiếu cột “Nhóm biển”.", "Thiếu cột “Hình”."]);
    expect(p.unknownColumns).toEqual(["Cột lạ"]);
  });

  it("câu tình huống: đáp án A–D, thời gian theo phút / giây, căn cứ, đường dẫn media đã có", () => {
    const t = templateTable("question");
    const col = (k: string) => QUESTION_COLUMNS.findIndex((c) => c.key === k);
    const row = Array<string>(QUESTION_COLUMNS.length).fill("");
    const set = (k: string, v: string) => (row[col(k)] = v);
    set("ref", "TH-001");
    set("part", "2");
    set("kind", "tình huống");
    set("prompt", "Xe nào được đi trước?");
    set("opt_a", "Xe con");
    set("opt_b", "Xe tải");
    set("opt_c", "Xe máy");
    set("correct", "B");
    set("explanation", "Vì thử");
    set("media", "media/2026/abc.webp");
    set("answer", "1,5 phút");
    set("read", "0:08");
    set("basis_type", "luật");
    set("document", "Văn bản thử");
    set("article", "Điều 1");
    set("excerpt", "Trích đoạn thử");
    set("q600", "45");
    set("status", "nháp");
    const p = prepareImport("question", [t.header, row], { tags: TAGS, files: [] });
    expect(p.rows[0].errors).toEqual([]);
    expect(p.rows[0].file).toBeUndefined();
    expect(p.rows[0].data).toEqual({
      media_path: "media/2026/abc.webp",
      ref: "TH-001",
      part: 2,
      kind: "situation",
      prompt: "Xe nào được đi trước?",
      explanation: "Vì thử",
      read_sec: 8,
      answer_sec: 90,
      options: [
        { id: "a", text: "Xe con" },
        { id: "b", text: "Xe tải" },
        { id: "c", text: "Xe máy" },
      ],
      answer: { choice: "b" },
      tags: [],
      basis: { type: "law", document: "Văn bản thử", article: "Điều 1", question_no_600: 45, excerpt: "Trích đoạn thử" },
      status: "draft",
    });
  });

  it("câu biển báo không ghi căn cứ → để trống (dùng căn cứ của biển); lỗi đáp án / thời gian", () => {
    const t = templateTable("question");
    const col = (k: string) => QUESTION_COLUMNS.findIndex((c) => c.key === k);
    const row = Array<string>(QUESTION_COLUMNS.length).fill("");
    row[col("part")] = "1";
    row[col("kind")] = "biển đầy đủ";
    row[col("prompt")] = "Biển gì?";
    row[col("opt_a")] = "A";
    row[col("opt_c")] = "C";
    row[col("correct")] = "D";
    row[col("answer")] = "4 phút";
    const p = prepareImport("question", [t.header, row], { tags: TAGS, files: [] });
    expect(p.rows[0].data.basis).toEqual({});
    expect(p.rows[0].errors).toEqual(
      expect.arrayContaining([
        "Đáp án phải điền liền từ A (không bỏ trống ô ở giữa).",
        "Đáp án đúng phải là A, B, C hoặc D trong số đáp án đã điền.",
        "Thời gian trả lời chưa đúng (5 giây – 3 phút).",
        "Câu phần 1 cần “Mã biển” (hoặc câu bộ 600: “Câu số” + “Hình / video”).",
      ]),
    );
  });

  it("bộ 600 câu: câu biển đầy đủ dùng hình + câu số (không cần mã biển); Phần 4 không bắt buộc hình; Phần 2 vẫn bắt buộc", () => {
    const t = templateTable("question");
    const col = (k: string) => QUESTION_COLUMNS.findIndex((c) => c.key === k);
    const make = (part: string, kind: string, extra: Record<string, string>) => {
      const row = Array<string>(QUESTION_COLUMNS.length).fill("");
      Object.entries({ part, kind, prompt: "Câu hỏi thử?", opt_a: "Một.", opt_b: "Hai.", correct: "B", explanation: "Đáp án đúng: Hai.",
        basis_type: "khuyến cáo", document: "Bộ 600 câu hỏi sát hạch (Cục CSGT, 2025)", issuer: "Cục CSGT", checked_date: "15/10/2026", reviewer: "Quản trị", ...extra })
        .forEach(([k, v]) => (row[col(k)] = v));
      return row;
    };
    const p = prepareImport(
      "question",
      [t.header, make("1", "biển đầy đủ", { q600: "301", media: "c301_1.jpeg" }), make("4", "hình an toàn", { q600: "93" }),
        make("2", "tình huống", { q600: "486" }), make("1", "biển đầy đủ", { media: "c301_1.jpeg" })],
      { tags: TAGS, files: ["c301_1.jpeg"] },
    );
    expect(p.rows[0].errors).toEqual([]);
    expect(p.rows[0].data.basis).toMatchObject({ type: "official_advice", question_no_600: 301 });
    expect(p.rows[1].errors).toEqual([]);
    expect(p.rows[2].errors).toContain("Câu phần 2, 4 cần “Hình / video”.");
    expect(p.rows[3].errors).toContain("Câu phần 1 cần “Mã biển” (hoặc câu bộ 600: “Câu số” + “Hình / video”).");
  });

  it("mẫu cột: mọi cột bắt buộc có trong mẫu, tên cột không trùng sau khi bỏ dấu", () => {
    for (const cols of [SIGN_COLUMNS, QUESTION_COLUMNS]) {
      const keys = templateTable(cols === SIGN_COLUMNS ? "sign" : "question").header.map((h) => h.replace(" (*)", ""));
      expect(new Set(keys).size).toBe(keys.length);
    }
  });
});
