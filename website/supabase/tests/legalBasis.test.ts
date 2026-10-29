// KHO CĂN CỨ PHÁP LÝ (migration 037) – nghiệm thu GĐ1:
// 1) Kiểm tra từng dòng khi nhập Excel: TypeScript (validateLegalRows) và database (admin_legal_import) ra CÙNG lỗi.
// 2) Không nhập nửa vời: còn một lỗi là không ghi gì; chạy thử không ghi; nhập lại y nguyên = không đổi gì.
// 3) Phiên bản: thêm phiên bản mới không ghi đè bản cũ; căn cứ "Đã đối chiếu" bị khoá nguyên văn; chọn phiên bản theo ngày.
// 4) Mã căn cứ của câu hỏi: TS (contestBasisProblems + kho) và database (contest_basis_problems) ra cùng lỗi;
//    câu trỏ tới căn cứ chưa đối chiếu / hết hiệu lực KHÔNG duyệt được.
// 5) Quyền: học sinh, giáo viên không đọc / sửa được kho; công khai chỉ trả căn cứ đã đối chiếu, còn hiệu lực.
// Dữ liệu ở đây là dữ liệu THỬ (không phải nội dung luật thật).
import { beforeAll, describe, expect, it } from "vitest";
import { contestBasisProblems } from "@/lib/contestBasis";
import { indexLegalKho, provisionAt, validateLegalRows, vnToday, type LegalDocRow, type LegalKho, type LegalProvRow, type LegalRowError } from "@/lib/legal";
import { readMigration, TestDb } from "./harness";

let db: TestDb;
let admin: string;
let teacher: string;
let student: string;
const A2 = () => ({ id: admin, aal: "aal2" as const });

const doc = (row: number, d: Partial<LegalDocRow>): LegalDocRow => ({
  row,
  code: null,
  title: null,
  number: null,
  issuer: null,
  issued_on: null,
  effective_from: null,
  applies_from: null,
  effective_to: null,
  status: null,
  replaced_by: null,
  issued_with: null,
  source_url: null,
  watch_note: null,
  ...d,
});
const prov = (row: number, p: Partial<LegalProvRow>): LegalProvRow => ({
  row,
  code: null,
  version: null,
  doc_code: null,
  article: null,
  clause: null,
  point: null,
  excerpt: null,
  kind: null,
  used_for: null,
  effective_from: null,
  effective_to: null,
  checked_on: null,
  checked_by: null,
  review_status: null,
  legacy_key: null,
  note: null,
  ...p,
});

const GOOD_DOC = (row: number, code = "VB-THU", extra: Partial<LegalDocRow> = {}) =>
  doc(row, { code, title: "Văn bản thử nghiệm", number: "01/2026/TT", issuer: "Cơ quan thử", effective_from: "2025-01-01", status: "in_force", ...extra });
const GOOD_PROV = (row: number, code = "CC-T01", version = "1", extra: Partial<LegalProvRow> = {}) =>
  prov(row, { code, version, doc_code: "VB-THU", article: "Điều 1", clause: "khoản 2", excerpt: "Nguyên văn thử\ncó xuống dòng.", kind: "law", ...extra });

async function kho(): Promise<LegalKho> {
  const [r] = await db.su<{ d: LegalKho["documents"]; p: LegalKho["provisions"] }>(
    `select coalesce((select jsonb_agg(to_jsonb(d) order by d.code) from public.legal_documents d), '[]'::jsonb) as d,
            coalesce((select jsonb_agg(to_jsonb(p) order by p.code, p.version) from public.legal_provisions p), '[]'::jsonb) as p`,
  );
  return { documents: r.d, provisions: r.p };
}

interface ImportResult {
  ok: boolean;
  dry_run: boolean;
  errors: LegalRowError[];
  counts: Record<string, number> | null;
}

async function importSql(docs: LegalDocRow[], provs: LegalProvRow[], dryRun = true): Promise<ImportResult> {
  const res = await db.as<{ r: ImportResult }>(A2(), "select public.admin_legal_import($1::jsonb, $2::jsonb, $3) as r", [
    JSON.stringify(docs),
    JSON.stringify(provs),
    dryRun,
  ]);
  if (res.error) throw new Error(res.error);
  return res.rows![0].r;
}

const sortErrors = (e: readonly LegalRowError[]) => [...e].map((x) => `${x.sheet}:${x.row}:${x.field}:${x.code}`).sort();

beforeAll(async () => {
  db = await TestDb.create();
  admin = await db.user("qt-cancu@vidu.vn", "admin", "Quản trị căn cứ");
  await db.su("insert into public.admin_permissions (user_id, perms) values ($1, '{legal,contest_review,contest_bank}')", [admin]);
  teacher = await db.user("gv-cancu@vidu.vn", "teacher", "Giáo viên thử");
  student = await db.user("hs-cancu@vidu.vn", "student", "Học sinh thử");
}, 120_000);

// ---------------------------------------------------------------------------------------------------------------------
// 1) So khớp lỗi từng dòng TS ↔ SQL (kho rỗng)
// ---------------------------------------------------------------------------------------------------------------------
const ROW_CASES: [string, LegalDocRow[], LegalProvRow[]][] = [
  ["đủ, hai phiên bản", [GOOD_DOC(2)], [GOOD_PROV(2), GOOD_PROV(3, "CC-T01", "2", { effective_from: "2026-01-01" })]],
  ["văn bản: thiếu mã, tên, tình trạng", [doc(2, {})], []],
  [
    "văn bản: mã sai, tên ngắn, số hiệu có <, ngày sai, tình trạng sai, link http",
    [doc(2, { code: "vb thu", title: "Ab", number: "<b>", issued_on: "2026-02-30", effective_from: "31/12/2025", status: "con", source_url: "http://x.vn" })],
    [],
  ],
  [
    "văn bản: trùng mã, tự thay thế, thay thế không có",
    [GOOD_DOC(2), GOOD_DOC(3, "VB-THU", { replaced_by: "VB-THU" }), GOOD_DOC(4, "VB-HAI", { replaced_by: "VB-KHONG" })],
    [],
  ],
  ["văn bản: ngày hết hiệu lực trước ngày hiệu lực", [GOOD_DOC(2, "VB-THU", { effective_to: "2024-12-31" })], []],
  ["văn bản: thay thế bằng văn bản ở dòng sau (được)", [GOOD_DOC(2, "VB-CU", { replaced_by: "VB-MOI", status: "expired" }), GOOD_DOC(3, "VB-MOI")], []],
  ["văn bản: ghi chú quá dài", [GOOD_DOC(2, "VB-THU", { watch_note: "x".repeat(1001) })], []],
  ["căn cứ: thiếu hết", [GOOD_DOC(2)], [prov(5, {})]],
  [
    "căn cứ: mã sai, phiên bản 0 / chữ / 100, văn bản không có",
    [GOOD_DOC(2)],
    [
      GOOD_PROV(2, "cc-1"),
      GOOD_PROV(3, "CC-T02", "0"),
      GOOD_PROV(4, "CC-T03", "abc"),
      GOOD_PROV(5, "CC-T04", "100"),
      GOOD_PROV(6, "CC-T05", "1", { doc_code: "VB-KHONG" }),
    ],
  ],
  ["căn cứ: trùng mã + phiên bản", [GOOD_DOC(2)], [GOOD_PROV(2), GOOD_PROV(3)]],
  [
    "căn cứ: loại sai, trạng thái sai, đã đối chiếu thiếu người / ngày, mã cũ sai",
    [GOOD_DOC(2)],
    [
      GOOD_PROV(2, "CC-T01", "1", { kind: "luat" }),
      GOOD_PROV(3, "CC-T02", "1", { review_status: "da xem" }),
      GOOD_PROV(4, "CC-T03", "1", { review_status: "verified", checked_on: "2026-10-29" }),
      GOOD_PROV(5, "CC-T04", "1", { review_status: "verified", checked_by: "Cô Thử" }),
      GOOD_PROV(6, "CC-T05", "1", { review_status: "verified", checked_by: "Cô Thử", checked_on: "29/10" }),
      GOOD_PROV(7, "CC-T06", "1", { legacy_key: "d12_k3" }),
    ],
  ],
  [
    "căn cứ: thiếu phiên bản liền trước, ngày phiên bản mới không sau bản cũ, ngày hết trước ngày hiệu lực",
    [GOOD_DOC(2)],
    [
      GOOD_PROV(2, "CC-T01", "2"),
      GOOD_PROV(3, "CC-T02", "1", { effective_from: "2026-01-01" }),
      GOOD_PROV(4, "CC-T02", "2", { effective_from: "2026-01-01" }),
      GOOD_PROV(5, "CC-T03", "1", { effective_from: "2026-01-01", effective_to: "2025-06-01" }),
    ],
  ],
  [
    "căn cứ: điều quá dài, có ký tự điều khiển trong nguyên văn, dùng cho quá dài",
    [GOOD_DOC(2)],
    [
      GOOD_PROV(2, "CC-T01", "1", { article: "Đ".repeat(121) }),
      GOOD_PROV(3, "CC-T02", "1", { excerpt: "Nguyên văn\u0007lạ" }),
      GOOD_PROV(4, "CC-T03", "1", { used_for: "x".repeat(301) }),
    ],
  ],
  ["căn cứ: nguyên văn có dấu < (được – vd. d < 1,0 mét)", [GOOD_DOC(2)], [GOOD_PROV(2, "CC-T01", "1", { excerpt: "Trường hợp d < 1,0 mét" })]],
];

describe("nhập Excel – kiểm tra từng dòng: TypeScript khớp database", () => {
  for (const [name, docs, provs] of ROW_CASES) {
    it(name, async () => {
      const ts = sortErrors(validateLegalRows(docs, provs, await kho()));
      const sql = await importSql(docs, provs, true);
      expect(sortErrors(sql.errors)).toEqual(ts);
      expect(sql.ok).toBe(ts.length === 0);
    });
  }

  it("các ca mẫu ra đúng lỗi mong đợi", () => {
    expect(validateLegalRows([doc(2, {})], [])).toEqual([
      { sheet: "docs", row: 2, field: "code", code: "required" },
      { sheet: "docs", row: 2, field: "title", code: "required" },
      { sheet: "docs", row: 2, field: "status", code: "required" },
    ]);
    expect(validateLegalRows([GOOD_DOC(2)], [GOOD_PROV(2, "CC-T01", "2")]).map((e) => e.code)).toEqual(["version_gap"]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 2) + 3) Ghi vào kho: không nhập nửa vời, chạy lại không đổi, phiên bản, khoá căn cứ đã đối chiếu
// ---------------------------------------------------------------------------------------------------------------------
describe("nhập Excel – ghi vào kho", () => {
  const DOCS = () => [GOOD_DOC(2, "VB-A"), GOOD_DOC(3, "VB-B", { status: "expired", effective_to: "2026-01-01", replaced_by: "VB-A" })];
  const PROVS = () => [
    GOOD_PROV(2, "CC-A1", "1", { doc_code: "VB-A", review_status: "verified", checked_on: "2026-10-29", checked_by: "Cô Thử", legacy_key: "D99_K1" }),
    GOOD_PROV(3, "CC-A2", "1", { doc_code: "VB-A" }),
    GOOD_PROV(4, "CC-B1", "1", { doc_code: "VB-B", review_status: "verified", checked_on: "2026-10-29", checked_by: "Cô Thử" }),
  ];
  const count = async () =>
    (
      await db.su<{ d: number; p: number }>(
        "select (select count(*)::int from public.legal_documents) d, (select count(*)::int from public.legal_provisions) p",
      )
    )[0];

  it("còn một dòng lỗi → không ghi gì; chạy thử → không ghi; nhập thật → ghi đủ; nhập lại y nguyên → không đổi", async () => {
    const before = await count();
    const bad = await importSql(DOCS(), [...PROVS(), GOOD_PROV(9, "CC-A3", "1", { doc_code: "VB-KHONG" })], false);
    expect(bad.ok).toBe(false);
    expect(bad.errors).toEqual([{ sheet: "provs", row: 9, field: "doc_code", code: "doc_unknown" }]);
    expect(await count()).toEqual(before);

    const dry = await importSql(DOCS(), PROVS(), true);
    expect(dry).toMatchObject({ ok: true, dry_run: true, counts: { docs_new: 2, provs_new: 3 } });
    expect(await count()).toEqual(before);

    const real = await importSql(DOCS(), PROVS(), false);
    expect(real).toMatchObject({ ok: true, dry_run: false, counts: { docs_new: 2, docs_changed: 0, provs_new: 3, provs_changed: 0 } });
    expect(await count()).toEqual({ d: before.d + 2, p: before.p + 3 });

    const again = await importSql(DOCS(), PROVS(), false);
    expect(again.counts).toMatchObject({ docs_new: 0, docs_changed: 0, docs_same: 2, provs_new: 0, provs_changed: 0, provs_same: 3 });
    const logs = await db.su<{ n: number }>("select count(*)::int n from public.admin_actions where action = 'legal.import'");
    expect(logs[0].n).toBe(1); // lần nhập không đổi gì không ghi nhật ký
  });

  it("căn cứ đã đối chiếu bị khoá nguyên văn; thêm phiên bản mới không ghi đè bản cũ; chọn phiên bản theo ngày", async () => {
    const changed = PROVS().map((p) => (p.code === "CC-A1" ? { ...p, excerpt: "Nguyên văn đã sửa" } : p));
    const locked = await importSql(DOCS(), changed, false);
    expect(locked.errors).toEqual([{ sheet: "provs", row: 2, field: "excerpt", code: "verified_locked" }]);
    expect(sortErrors(validateLegalRows(DOCS(), changed, await kho()))).toEqual(sortErrors(locked.errors));
    // chưa đối chiếu thì sửa được
    const ok = await importSql(
      DOCS(),
      PROVS().map((p) => (p.code === "CC-A2" ? { ...p, excerpt: "Sửa bản chưa đối chiếu" } : p)),
      false,
    );
    expect(ok.counts).toMatchObject({ provs_changed: 1 });

    // phiên bản 2 có hiệu lực từ 01/07/2026: bản 1 giữ nguyên
    const v2 = GOOD_PROV(5, "CC-A1", "2", { doc_code: "VB-A", excerpt: "Nguyên văn phiên bản 2", effective_from: "2026-07-01" });
    expect((await importSql([], [v2], false)).ok).toBe(true);
    const rows = await db.su<{ version: number; excerpt: string }>(
      "select version, excerpt from public.legal_provisions where code = 'CC-A1' order by version",
    );
    expect(rows).toEqual([
      { version: 1, excerpt: "Nguyên văn thử\ncó xuống dòng." },
      { version: 2, excerpt: "Nguyên văn phiên bản 2" },
    ]);
    const idx = indexLegalKho(await kho());
    for (const at of ["2026-03-01", "2026-07-01", "2027-01-01"]) {
      const [sql] = await db.su<{ v: number | null }>("select (public.legal_provision_at('CC-A1', $1::date)).version as v", [at]);
      expect(sql.v, at).toBe(provisionAt(idx, "CC-A1", at)?.version ?? null);
    }
    expect(provisionAt(idx, "CC-A1", "2026-03-01")?.version).toBe(1);
    expect(provisionAt(idx, "CC-A1", "2026-08-01")?.version).toBe(2);
  });

  it("xoá: chỉ phiên bản cao nhất, chưa đối chiếu, chưa ai dùng", async () => {
    expect((await db.as(A2(), "select public.admin_legal_delete_provision('CC-A1', 1)")).error).toMatch(/legal_verified_locked|legal_not_latest/);
    expect((await db.as(A2(), "select public.admin_legal_delete_document('VB-A')")).error).toMatch(/legal_in_use/);
    expect((await db.as(A2(), "select public.admin_legal_delete_provision('CC-A1', 2)")).error).toBeFalsy();
    expect((await db.as(A2(), "select public.admin_legal_delete_provision('CC-A1', 2)")).error).toMatch(/legal_not_found/);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 4) Mã căn cứ trong câu hỏi – TS khớp database; chưa đối chiếu / hết hiệu lực → không duyệt được
// ---------------------------------------------------------------------------------------------------------------------
const LAW = { type: "law", document: "Văn bản thử", article: "Điều 1", excerpt: "Trích đoạn thử", checked_date: "2026-10-11", reviewer: "Cô thử" };
const SKILL = { type: "safety_skill", checked_date: "2026-10-11", reviewer: "Cô thử" };
const ADVICE = { type: "official_advice", issuer: "Cục thử", url: "https://vidu.vn/a", checked_date: "2026-10-11", reviewer: "Cô thử" };

describe("mã căn cứ của câu hỏi", () => {
  beforeAll(async () => {
    const V = { review_status: "verified", checked_on: "2026-10-29", checked_by: "Cô Thử" };
    const res = await importSql(
      [GOOD_DOC(2, "VB-HL"), GOOD_DOC(3, "VB-HET", { status: "expired", effective_to: "2026-01-01" }), GOOD_DOC(4, "VB-SAU", { effective_from: "2099-01-01" })],
      [
        GOOD_PROV(2, "CC-OK", "1", { doc_code: "VB-HL", ...V }),
        GOOD_PROV(3, "CC-CHUA", "1", { doc_code: "VB-HL" }),
        GOOD_PROV(4, "CC-XEMLAI", "1", { doc_code: "VB-HL", review_status: "needs_review" }),
        GOOD_PROV(5, "CC-HET", "1", { doc_code: "VB-HET", ...V }),
        GOOD_PROV(6, "CC-SAU", "1", { doc_code: "VB-SAU", ...V }),
        GOOD_PROV(7, "CC-KN", "1", { doc_code: "VB-HL", kind: "safety_skill", ...V }),
        GOOD_PROV(8, "CC-KC", "1", { doc_code: "VB-HL", kind: "official_advice", ...V }),
        GOOD_PROV(9, "CC-BAIBO", "1", { doc_code: "VB-HL", effective_to: "2026-01-01", ...V }),
      ],
      false,
    );
    expect(res.ok).toBe(true);
  });

  const CASES: [string, unknown, string[]][] = [
    ["mã đã đối chiếu, còn hiệu lực", { ...LAW, provisions: ["CC-OK"] }, ["Đề"]],
    ["chưa đối chiếu", { ...LAW, provisions: ["CC-CHUA"] }, []],
    ["cần xem lại", { ...LAW, provisions: ["CC-XEMLAI"] }, []],
    ["văn bản hết hiệu lực", { ...LAW, provisions: ["CC-HET"] }, []],
    ["văn bản chưa tới ngày hiệu lực", { ...LAW, provisions: ["CC-SAU"] }, []],
    ["điều khoản đã bị bãi bỏ (hết ngày của phiên bản)", { ...LAW, provisions: ["CC-BAIBO"] }, []],
    ["mã không có trong kho", { ...LAW, provisions: ["CC-KHONG"] }, []],
    ["không phải mảng", { ...LAW, provisions: "CC-OK" }, []],
    ["mã sai dạng", { ...LAW, provisions: ["cc-ok"] }, []],
    ["mã trùng", { ...LAW, provisions: ["CC-OK", "CC-OK"] }, []],
    ["quá 12 mã", { ...LAW, provisions: Array.from({ length: 13 }, (_, i) => `CC-X${i}`) }, []],
    ["mảng rỗng = không có", { ...LAW, provisions: [] }, []],
    ["null = không có", { ...LAW, provisions: null }, []],
    ["căn cứ luật nhưng chỉ trỏ kỹ năng", { ...LAW, provisions: ["CC-KN"] }, ["Đi chậm"]],
    ["chỉ kỹ năng mà chữ có “quy định”", { ...SKILL, provisions: ["CC-KN"] }, ["Theo quy định thì…"]],
    ["kỹ năng trỏ cả căn cứ luật", { ...SKILL, provisions: ["CC-KN", "CC-OK"] }, ["Đi chậm"]],
    ["khuyến cáo trỏ khuyến cáo", { ...ADVICE, provisions: ["CC-KC"] }, []],
    ["khuyến cáo chỉ trỏ luật", { ...ADVICE, provisions: ["CC-OK"] }, []],
    ["nhiều lỗi cùng lúc", { ...LAW, provisions: ["CC-CHUA", "CC-HET", "CC-KHONG", "CC-KN"] }, ["luật"]],
  ];

  for (const [name, basis, texts] of CASES) {
    it(name, async () => {
      const idx = indexLegalKho(await kho());
      const [today] = await db.su<{ d: string }>("select public.legal_today()::text as d");
      expect(today.d).toBe(vnToday());
      const ts = contestBasisProblems(basis, texts, { idx, at: today.d });
      const [row] = await db.su<{ p: string[] }>("select public.contest_basis_problems($1::jsonb, $2::text[]) as p", [JSON.stringify(basis), texts]);
      expect([...row.p].sort()).toEqual([...ts].sort());
    });
  }

  it("các ca mẫu ra đúng lỗi mong đợi", async () => {
    const idx = indexLegalKho(await kho());
    const at = vnToday();
    const p = (b: unknown, t: string[] = []) => contestBasisProblems(b, t, { idx, at });
    expect(p({ ...LAW, provisions: ["CC-OK"] })).toEqual([]);
    expect(p({ ...LAW, provisions: ["CC-CHUA"] })).toEqual(["provision_unverified"]);
    expect(p({ ...LAW, provisions: ["CC-HET"] })).toEqual(["provision_not_in_force"]);
    expect(p({ ...LAW, provisions: ["CC-KHONG"] })).toEqual(["provision_unknown"]);
    expect(p({ ...SKILL, provisions: ["CC-KN"] }, ["kẻo bị phạt"])).toEqual(["safety_words", "provision_safety_words"]);
    // không có kho (trình duyệt chưa tải) → chỉ kiểm dạng
    expect(contestBasisProblems({ ...LAW, provisions: ["CC-CHUA"] }, [])).toEqual([]);
    expect(contestBasisProblems({ ...LAW, provisions: "CC-OK" }, [])).toEqual(["provisions_invalid"]);
  });

  it("NGHIỆM THU: câu trỏ tới căn cứ chưa đối chiếu / hết hiệu lực không duyệt được; đã đối chiếu thì duyệt được", async () => {
    const [m] = await db.su<{ id: string }>(
      `insert into public.contest_media (kind, storage, path, mime, bytes, source, status)
       values ('image', 'bundle', 'contest/p2/can-cu-thu.webp', 'image/webp', 2000, 'drawn', 'approved') returning id`,
    );
    const q = async (provisions: string[]) => {
      try {
        await db.su(
          `insert into public.contest_questions (part, kind, prompt, options, answer, explanation, media_id, basis, status)
           values (2, 'situation', 'Xe nào được đi trước?', '[{"id":"a","text":"Xe con"},{"id":"b","text":"Xe tải"}]',
                   '{"choice":"a"}', 'Giải thích thử', $1, $2::jsonb, 'approved')`,
          [m.id, JSON.stringify({ ...LAW, provisions })],
        );
        return "";
      } catch (e) {
        return (e as Error).message;
      }
    };
    expect(await q(["CC-CHUA"])).toMatch(/provision_unverified/);
    expect(await q(["CC-HET"])).toMatch(/provision_not_in_force/);
    expect(await q(["CC-KHONG"])).toMatch(/provision_unknown/);
    expect(await q(["CC-OK"])).toBe("");
    // nơi đang dùng: 1 câu hỏi trỏ CC-OK; tình huống (khoá cũ) đếm qua legacy_key
    const usage = await db.su<{ code: string; questions: number }>("select code, questions from public.legal_usage() where questions > 0");
    expect(usage).toEqual([{ code: "CC-OK", questions: 1 }]);
    // đang được dùng → không xoá được (dù chưa đối chiếu cũng không áp dụng ở đây vì CC-OK đã đối chiếu)
    expect((await db.as(A2(), "select public.admin_legal_delete_provision('CC-OK', 1)")).error).toMatch(/legal_verified_locked|legal_in_use/);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 5) Quyền
// ---------------------------------------------------------------------------------------------------------------------
describe("quyền", () => {
  it("học sinh, giáo viên, khách không đọc / sửa thẳng bảng; không gọi được hàm quản trị", async () => {
    for (const who of ["anon", { id: student }, { id: teacher }, { id: teacher, aal: "aal2" as const }] as const) {
      expect((await db.as(who, "select * from public.legal_documents")).error, JSON.stringify(who)).toMatch(/permission denied/);
      expect((await db.as(who, "select * from public.legal_provisions")).error).toMatch(/permission denied/);
      expect((await db.as(who, "insert into public.legal_documents (code, title, status) values ('X1', 'Văn bản lạ', 'in_force')")).error).toMatch(
        /permission denied/,
      );
      expect((await db.as(who, "select public.admin_legal_kho()")).error).toBeTruthy();
      expect((await db.as(who, "select public.admin_legal_import('[]'::jsonb, '[]'::jsonb, false)")).error).toBeTruthy();
    }
    // quản trị chưa qua 2 lớp
    expect((await db.as({ id: admin }, "select public.admin_legal_kho()")).error).toMatch(/mfa_required/);
    // có quyền + 2 lớp: đọc được kho, thấy nơi đang dùng
    const k = await db.as<{ k: { provisions: unknown[]; usage: Record<string, unknown>; can_edit: boolean } }>(A2(), "select public.admin_legal_kho() as k");
    expect(k.error).toBeFalsy();
    expect(k.rows![0].k.can_edit).toBe(true);
    expect(k.rows![0].k.usage).toHaveProperty("CC-OK");
  });

  it("công khai: chỉ căn cứ đã đối chiếu, còn hiệu lực; không lộ ghi chú / người kiểm tra", async () => {
    const r = await db.as<{ j: { code: string; excerpt: string }[] }>("anon", "select public.legal_public_provisions($1::text[]) as j", [
      ["CC-OK", "CC-CHUA", "CC-HET", "CC-KHONG", "CC-KN"],
    ]);
    expect(r.error).toBeFalsy();
    expect(r.rows![0].j.map((x) => x.code)).toEqual(["CC-KN", "CC-OK"]);
    expect(Object.keys(r.rows![0].j[0]).sort()).toEqual([
      "article",
      "clause",
      "code",
      "doc_code",
      "doc_number",
      "doc_title",
      "excerpt",
      "kind",
      "point",
      "version",
    ]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// 6) Chạy lại 037: database thật đang có bản nháp đầu (tên văn bản ≤ 300 ký tự) → chạy lại thì khớp tệp
// ---------------------------------------------------------------------------------------------------------------------
describe("chạy lại migration 037", () => {
  it("đang có bản nháp đầu → chạy lại không lỗi, không mất dữ liệu, tên văn bản dài 500 ký tự nhập được", async () => {
    const count = "select (select count(*)::int from public.legal_documents) d, (select count(*)::int from public.legal_provisions) p";
    const before = await db.su(count);
    await db.pg.exec(`alter table public.legal_documents drop constraint legal_documents_title_check;
      alter table public.legal_documents add constraint legal_documents_title_check check (char_length(title) between 3 and 300);`);
    await db.pg.exec(readMigration("037_legal_basis.sql"));
    expect(await db.su(count)).toEqual(before);
    const long = await importSql([GOOD_DOC(2, "VB-DAI", { title: "Văn bản thử có tên rất dài ".padEnd(500, "x") })], [], false);
    expect(long).toMatchObject({ ok: true, counts: { docs_new: 1 } });
  });
});
