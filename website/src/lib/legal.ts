// KHO CĂN CỨ PHÁP LÝ (đặc tả "Kho căn cứ + Thuật toán A + Thuật toán E", GĐ1 mục 2): kiểu dữ liệu, đọc tệp Excel hai
// trang tính ("Danh muc van ban", "Kho can cu"), kiểm tra từng dòng, hiệu lực theo ngày, chọn phiên bản, kiểm tra mã căn
// cứ mà một câu hỏi / mẫu / quy tắc trỏ tới.
// Cùng quy tắc + cùng mã lỗi với migration 037 (admin_legal_import, legal_codes_problems) – test so khớp hai bên:
// supabase/tests/legalBasis.test.ts. Sửa quy tắc ở đây thì sửa cả SQL (và ngược lại).
// TypeScript thuần, KHÔNG import gì: chạy được ở trình duyệt, Deno (Edge Function) và script Node.

export const LEGAL_SHEET_DOCS = "Danh muc van ban";
export const LEGAL_SHEET_PROVS = "Kho can cu";
/** Dòng gợi ý trong tệp mẫu (bắt đầu bằng ký hiệu này) – bỏ qua khi nhập. Cùng ký hiệu với trang Nhập file của kho đề. */
export const LEGAL_HINT_MARK = "↳";

export const LEGAL_DOC_STATUSES = ["in_force", "amended", "expired"] as const;
export type LegalDocStatus = (typeof LEGAL_DOC_STATUSES)[number];
export const LEGAL_DOC_STATUS_LABELS: Record<LegalDocStatus, string> = { in_force: "Còn hiệu lực", amended: "Đã sửa đổi", expired: "Hết hiệu lực" };

export const LEGAL_KINDS = ["law", "official_advice", "safety_skill"] as const;
export type LegalKind = (typeof LEGAL_KINDS)[number];
export const LEGAL_KIND_LABELS: Record<LegalKind, string> = {
  law: "Quy định pháp luật",
  official_advice: "Khuyến cáo chính thức",
  safety_skill: "Kỹ năng an toàn",
};

export const LEGAL_REVIEW_STATUSES = ["unverified", "verified", "needs_review"] as const;
export type LegalReviewStatus = (typeof LEGAL_REVIEW_STATUSES)[number];
export const LEGAL_REVIEW_LABELS: Record<LegalReviewStatus, string> = { unverified: "Chưa đối chiếu", verified: "Đã đối chiếu", needs_review: "Cần xem lại" };

/** Mã văn bản: chữ in hoa, số, dấu chấm, gạch nối (vd. L36-2024, QCVN41-2024). */
export const LEGAL_DOC_CODE = /^[A-Z0-9][A-Z0-9.-]{1,39}$/;
/** Mã căn cứ: CC-… (vd. CC-001, CC-L36-D22). Không đổi giữa các phiên bản. */
export const LEGAL_PROVISION_CODE = /^CC-[0-9A-Z][0-9A-Z-]{0,30}$/;
/** Khoá cũ trong mã nguồn (vd. D12_K3_C của src/content/law36.ts) – để đếm nơi đang dùng. */
export const LEGAL_LEGACY_KEY = /^[A-Z0-9_]{2,40}$/;
/** Tối đa số mã căn cứ một mục được trỏ tới. */
export const LEGAL_MAX_CODES = 12;

/** Văn bản trong kho (đã chuẩn hoá; ngày dạng YYYY-MM-DD). */
export interface LegalDocument {
  code: string;
  title: string;
  number: string | null;
  issuer: string | null;
  issued_on: string | null;
  effective_from: string | null;
  /** Ngày áp dụng riêng (nếu có) – văn bản được áp dụng từ ngày này. */
  applies_from: string | null;
  /** Ngày đầu tiên văn bản KHÔNG còn hiệu lực (để trống = chưa biết / chưa hết). */
  effective_to: string | null;
  status: LegalDocStatus;
  replaced_by: string | null;
  /** Văn bản ban hành kèm (với QCVN: số Thông tư ban hành). */
  issued_with: string | null;
  source_url: string | null;
  watch_note: string | null;
}

/** Một phiên bản của một căn cứ. */
export interface LegalProvision {
  code: string;
  version: number;
  doc_code: string;
  article: string | null;
  clause: string | null;
  point: string | null;
  /** NGUYÊN VĂN. */
  excerpt: string;
  kind: LegalKind;
  used_for: string | null;
  /** Ngày phiên bản này bắt đầu áp dụng (để trống = theo văn bản). */
  effective_from: string | null;
  /** Ngày đầu tiên phiên bản này KHÔNG còn áp dụng (vd. điều khoản bị bãi bỏ). */
  effective_to: string | null;
  checked_on: string | null;
  checked_by: string | null;
  review_status: LegalReviewStatus;
  legacy_key: string | null;
  note: string | null;
}

export interface LegalKho {
  documents: LegalDocument[];
  provisions: LegalProvision[];
}

// ---------------------------------------------------------------------------------------------------------------------
// Cột của hai trang tính
// ---------------------------------------------------------------------------------------------------------------------
type FieldKind = "code" | "plain" | "prose" | "date" | "enum" | "int";

export interface LegalColumn {
  key: string;
  header: string;
  required?: boolean;
  hint: string;
  width: number;
  kind: FieldKind;
}

export const LEGAL_DOC_COLUMNS: readonly LegalColumn[] = [
  { key: "code", header: "Mã VB", required: true, hint: "Chữ in hoa, số, dấu . hoặc - (vd. L36-2024, QCVN41-2024)", width: 14, kind: "code" },
  { key: "title", header: "Tên văn bản", required: true, hint: "Tên đầy đủ của văn bản", width: 40, kind: "plain" },
  { key: "number", header: "Số hiệu", hint: "vd. 36/2024/QH15", width: 18, kind: "plain" },
  { key: "issuer", header: "Cơ quan ban hành", hint: "vd. Quốc hội, Chính phủ, Bộ Công an", width: 20, kind: "plain" },
  { key: "issued_on", header: "Ngày ban hành", hint: "dd/mm/yyyy hoặc yyyy-mm-dd", width: 13, kind: "date" },
  { key: "effective_from", header: "Ngày hiệu lực", hint: "dd/mm/yyyy", width: 13, kind: "date" },
  { key: "applies_from", header: "Ngày áp dụng riêng", hint: "Nếu văn bản áp dụng từ ngày khác ngày hiệu lực", width: 14, kind: "date" },
  { key: "effective_to", header: "Ngày hết hiệu lực", hint: "Ngày đầu tiên văn bản KHÔNG còn hiệu lực (bỏ trống nếu chưa hết)", width: 14, kind: "date" },
  { key: "status", header: "Tình trạng", required: true, hint: "Còn hiệu lực · Đã sửa đổi · Hết hiệu lực", width: 14, kind: "enum" },
  { key: "replaced_by", header: "Văn bản thay thế", hint: "Mã VB thay thế văn bản này (nếu có)", width: 14, kind: "code" },
  { key: "issued_with", header: "Văn bản ban hành kèm", hint: "Với QCVN: số Thông tư ban hành", width: 24, kind: "plain" },
  { key: "source_url", header: "Link nguồn chính thức", hint: "https://… (cổng văn bản chính thức)", width: 28, kind: "plain" },
  { key: "watch_note", header: "Ghi chú theo dõi", hint: "vd. dự thảo đang soạn sẽ thay thế", width: 30, kind: "prose" },
];

export const LEGAL_PROV_COLUMNS: readonly LegalColumn[] = [
  { key: "code", header: "Mã căn cứ", required: true, hint: "CC-… (giữ nguyên mã khi thêm phiên bản mới)", width: 12, kind: "code" },
  {
    key: "version",
    header: "Phiên bản",
    required: true,
    hint: "1, 2, … (văn bản mới thay thế → thêm dòng phiên bản mới, không sửa dòng cũ)",
    width: 9,
    kind: "int",
  },
  { key: "doc_code", header: "Mã VB", required: true, hint: "Mã ở trang Danh muc van ban", width: 14, kind: "code" },
  { key: "article", header: "Điều / Mục", hint: "vd. Điều 22 · Mục 6.3 · Phụ lục I, mục B.III", width: 16, kind: "plain" },
  { key: "clause", header: "Khoản", hint: "vd. khoản 1", width: 10, kind: "plain" },
  { key: "point", header: "Điểm", hint: "vd. điểm a", width: 8, kind: "plain" },
  { key: "excerpt", header: "Nguyên văn", required: true, hint: "Chép ĐÚNG từng chữ văn bản gốc", width: 60, kind: "prose" },
  { key: "kind", header: "Loại căn cứ", required: true, hint: "Quy định pháp luật · Khuyến cáo chính thức · Kỹ năng an toàn", width: 18, kind: "enum" },
  { key: "used_for", header: "Dùng cho", hint: "vd. nhường đường nơi giao nhau; điểm mù xe lớn", width: 22, kind: "prose" },
  { key: "effective_from", header: "Ngày hiệu lực", hint: "Bỏ trống = theo văn bản", width: 13, kind: "date" },
  { key: "effective_to", header: "Ngày hết hiệu lực", hint: "Ngày đầu tiên không còn áp dụng (vd. bị bãi bỏ)", width: 14, kind: "date" },
  { key: "checked_on", header: "Ngày kiểm tra", hint: "Ngày đối chiếu với văn bản gốc", width: 13, kind: "date" },
  { key: "checked_by", header: "Người kiểm tra", hint: "Họ tên thầy cô đối chiếu", width: 18, kind: "plain" },
  { key: "review_status", header: "Trạng thái", hint: "Chưa đối chiếu · Đã đối chiếu · Cần xem lại (bỏ trống = chưa đối chiếu)", width: 14, kind: "enum" },
  { key: "legacy_key", header: "Mã cũ trong mã nguồn", hint: "Nếu có (vd. D12_K3_C) – để đếm nơi đang dùng", width: 14, kind: "code" },
  { key: "note", header: "Ghi chú", hint: "", width: 30, kind: "prose" },
];

// ---------------------------------------------------------------------------------------------------------------------
// Chuẩn hoá ô
// ---------------------------------------------------------------------------------------------------------------------
/** Bỏ dấu tiếng Việt, chữ thường, gộp khoảng trắng (để so tên cột / tên trang / nhãn). */
export function legalFold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();
}

const keyOf = (s: string) =>
  legalFold(s)
    .replace(/\(\*\)|\*/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Ngày dạng YYYY-MM-DD có thật trên lịch, năm 1900–2099 (khớp legal_is_iso_date). */
export function isLegalIsoDate(s: string): boolean {
  const m = /^(19|20)(\d{2})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const y = Number(m[1] + m[2]);
  const mo = Number(m[3]);
  const d = Number(m[4]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

/**
 * Ô ngày → YYYY-MM-DD. Nhận: yyyy-mm-dd, dd/mm/yyyy (hoặc dấu - .), số ngày kiểu Excel (vd. 45658).
 * Không đọc được → trả lại nguyên chữ (máy chủ báo date_invalid); ô trống → null.
 */
export function normalizeLegalDate(raw: string): string | null {
  const s = raw.normalize("NFC").trim();
  if (!s) return null;
  if (isLegalIsoDate(s)) return s;
  const vn = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  if (vn) {
    const iso = `${vn[3]}-${pad2(Number(vn[2]))}-${pad2(Number(vn[1]))}`;
    return isLegalIsoDate(iso) ? iso : s;
  }
  // Số ngày Excel (ô định dạng ngày): ngày 0 = 30/12/1899 (đúng cho mọi ngày sau 01/3/1900)
  if (/^\d{4,5}(\.0+)?$/.test(s)) {
    const n = Math.floor(Number(s));
    if (n >= 1 && n <= 73050) {
      const dt = new Date(Date.UTC(1899, 11, 30) + n * 86400000);
      const iso = `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(dt.getUTCDate())}`;
      return isLegalIsoDate(iso) ? iso : s;
    }
  }
  return s;
}

const ENUM_ALIASES: Record<string, Record<string, string>> = {
  status: {
    "con hieu luc": "in_force",
    in_force: "in_force",
    "da sua doi": "amended",
    "con hieu luc (da sua doi)": "amended",
    "da duoc sua doi": "amended",
    amended: "amended",
    "het hieu luc": "expired",
    expired: "expired",
  },
  kind: {
    "quy dinh phap luat": "law",
    "quy dinh": "law",
    luat: "law",
    law: "law",
    "khuyen cao chinh thuc": "official_advice",
    "khuyen cao": "official_advice",
    official_advice: "official_advice",
    "ky nang an toan": "safety_skill",
    "ky nang": "safety_skill",
    safety_skill: "safety_skill",
  },
  review_status: {
    "chua doi chieu": "unverified",
    unverified: "unverified",
    "da doi chieu": "verified",
    verified: "verified",
    "can xem lai": "needs_review",
    needs_review: "needs_review",
  },
};

function normalizeCell(kind: FieldKind, key: string, raw: string): string | null {
  const s = raw.normalize("NFC");
  switch (kind) {
    case "code": {
      const t = s.replace(/\s+/g, " ").trim().toUpperCase();
      return t || null;
    }
    case "plain": {
      const t = s.replace(/\s+/g, " ").trim();
      return t || null;
    }
    case "prose": {
      const t = s
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((l) => l.replace(/[ \t]+$/g, ""))
        .join("\n")
        .trim();
      return t || null;
    }
    case "date":
      return normalizeLegalDate(s);
    case "enum": {
      const t = s.replace(/\s+/g, " ").trim();
      if (!t) return null;
      return ENUM_ALIASES[key]?.[legalFold(t)] ?? t;
    }
    case "int": {
      const t = s.trim();
      if (!t) return null;
      const m = /^(\d+)(\.0+)?$/.exec(t);
      return m ? String(Number(m[1])) : t;
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Dòng gửi lên máy chủ (mọi giá trị là chữ đã chuẩn hoá hoặc null; row = số dòng trong Excel)
// ---------------------------------------------------------------------------------------------------------------------
export interface LegalDocRow {
  row: number;
  code: string | null;
  title: string | null;
  number: string | null;
  issuer: string | null;
  issued_on: string | null;
  effective_from: string | null;
  applies_from: string | null;
  effective_to: string | null;
  status: string | null;
  replaced_by: string | null;
  issued_with: string | null;
  source_url: string | null;
  watch_note: string | null;
}

export interface LegalProvRow {
  row: number;
  code: string | null;
  version: string | null;
  doc_code: string | null;
  article: string | null;
  clause: string | null;
  point: string | null;
  excerpt: string | null;
  kind: string | null;
  used_for: string | null;
  effective_from: string | null;
  effective_to: string | null;
  checked_on: string | null;
  checked_by: string | null;
  review_status: string | null;
  legacy_key: string | null;
  note: string | null;
}

export interface LegalSheetInput {
  name: string;
  rows: readonly (readonly string[])[];
}

export interface ParsedLegalWorkbook {
  docs: LegalDocRow[];
  provs: LegalProvRow[];
  /** Lỗi cả tệp (thiếu trang tính, thiếu cột bắt buộc) – có lỗi này thì không nhập được. */
  fileErrors: string[];
  /** Cột không dùng tới (báo cho người nhập biết). */
  unknownColumns: string[];
}

function findSheet(sheets: readonly LegalSheetInput[], name: string, fallback: string): LegalSheetInput | undefined {
  const want = legalFold(name);
  return sheets.find((s) => legalFold(s.name) === want) ?? sheets.find((s) => legalFold(s.name).includes(fallback));
}

function parseSheet<T extends { row: number }>(
  sheet: LegalSheetInput,
  columns: readonly LegalColumn[],
  label: string,
  fileErrors: string[],
  unknownColumns: string[],
): T[] {
  // Dòng tiêu đề = dòng khác rỗng đầu tiên
  const headerAt = sheet.rows.findIndex((r) => r.some((c) => c.trim() !== ""));
  if (headerAt < 0) {
    fileErrors.push(`Trang “${label}” trống.`);
    return [];
  }
  const index: Record<string, number> = {};
  sheet.rows[headerAt].forEach((h, i) => {
    const k = keyOf(h);
    if (!k) return;
    const col = columns.find((c) => keyOf(c.header) === k || c.key === k);
    if (col && !(col.key in index)) index[col.key] = i;
    else unknownColumns.push(`${label}: ${h.trim()}`);
  });
  const missing = columns.filter((c) => c.required && !(c.key in index));
  if (missing.length) {
    fileErrors.push(`Trang “${label}” thiếu cột: ${missing.map((c) => `“${c.header}”`).join(", ")}.`);
    return [];
  }
  const out: T[] = [];
  sheet.rows.forEach((cells, i) => {
    if (i <= headerAt) return;
    if (cells.every((c) => c.trim() === "")) return;
    if ((cells[0] ?? "").trim().startsWith(LEGAL_HINT_MARK)) return;
    const rec: Record<string, unknown> = { row: i + 1 };
    for (const c of columns) rec[c.key] = c.key in index ? normalizeCell(c.kind, c.key, cells[index[c.key]] ?? "") : null;
    out.push(rec as T);
  });
  return out;
}

/** Đọc hai trang tính của tệp kho căn cứ (bảng chữ do readXlsxSheets trả về). */
export function parseLegalWorkbook(sheets: readonly LegalSheetInput[]): ParsedLegalWorkbook {
  const fileErrors: string[] = [];
  const unknownColumns: string[] = [];
  const ds = findSheet(sheets, LEGAL_SHEET_DOCS, "van ban");
  const ps = findSheet(sheets, LEGAL_SHEET_PROVS, "can cu");
  if (!ds) fileErrors.push(`Thiếu trang tính “${LEGAL_SHEET_DOCS}”.`);
  if (!ps) fileErrors.push(`Thiếu trang tính “${LEGAL_SHEET_PROVS}”.`);
  const docs = ds ? parseSheet<LegalDocRow>(ds, LEGAL_DOC_COLUMNS, LEGAL_SHEET_DOCS, fileErrors, unknownColumns) : [];
  const provs = ps ? parseSheet<LegalProvRow>(ps, LEGAL_PROV_COLUMNS, LEGAL_SHEET_PROVS, fileErrors, unknownColumns) : [];
  return { docs, provs, fileErrors, unknownColumns };
}

// ---------------------------------------------------------------------------------------------------------------------
// Kiểm tra từng dòng (khớp admin_legal_import của migration 037)
// ---------------------------------------------------------------------------------------------------------------------
export const LEGAL_ROW_ERRORS = [
  "required",
  "code_invalid",
  "duplicate",
  "text_invalid",
  "date_invalid",
  "dates_order",
  "status_invalid",
  "replaced_by_unknown",
  "replaced_by_self",
  "url_invalid",
  "version_invalid",
  "doc_unknown",
  "excerpt_invalid",
  "kind_invalid",
  "review_invalid",
  "verified_needs_checker",
  "legacy_key_invalid",
  "version_gap",
  "version_date_order",
  "verified_locked",
] as const;
export type LegalRowErrorCode = (typeof LEGAL_ROW_ERRORS)[number];

export const LEGAL_ROW_ERROR_LABELS: Record<LegalRowErrorCode, string> = {
  required: "Bắt buộc phải có.",
  code_invalid: "Mã sai dạng (văn bản: chữ in hoa, số, . -; căn cứ: CC-…).",
  duplicate: "Trùng với một dòng phía trên (mã văn bản / mã căn cứ + phiên bản).",
  text_invalid: "Chữ quá dài hoặc có ký tự không cho phép (< > hoặc ký tự điều khiển).",
  date_invalid: "Ngày không đọc được (dd/mm/yyyy hoặc yyyy-mm-dd, năm 1900–2099).",
  dates_order: "Ngày hết hiệu lực phải sau ngày hiệu lực.",
  status_invalid: "Tình trạng phải là: Còn hiệu lực · Đã sửa đổi · Hết hiệu lực.",
  replaced_by_unknown: "Văn bản thay thế không có trong danh mục.",
  replaced_by_self: "Văn bản không thể tự thay thế chính nó.",
  url_invalid: "Link phải bắt đầu bằng https:// (tối đa 500 ký tự).",
  version_invalid: "Phiên bản phải là số nguyên 1–99.",
  doc_unknown: "Mã VB không có trong danh mục văn bản.",
  excerpt_invalid: "Nguyên văn trống, quá dài (> 20.000 ký tự) hoặc có ký tự điều khiển.",
  kind_invalid: "Loại căn cứ phải là: Quy định pháp luật · Khuyến cáo chính thức · Kỹ năng an toàn.",
  review_invalid: "Trạng thái phải là: Chưa đối chiếu · Đã đối chiếu · Cần xem lại.",
  verified_needs_checker: "“Đã đối chiếu” phải có ngày kiểm tra và người kiểm tra.",
  legacy_key_invalid: "Mã cũ sai dạng (chữ in hoa, số, gạch dưới – vd. D12_K3_C).",
  version_gap: "Thiếu phiên bản liền trước (thêm phiên bản 2 thì phải có phiên bản 1).",
  version_date_order: "Ngày hiệu lực của phiên bản mới phải sau phiên bản liền trước.",
  verified_locked:
    "Căn cứ này đã đối chiếu – muốn đổi nguyên văn / văn bản / điều khoản thì thêm phiên bản mới (hoặc đổi trạng thái sang “Cần xem lại” trước).",
};

export interface LegalRowError {
  sheet: "docs" | "provs";
  row: number;
  field: string;
  code: LegalRowErrorCode;
}

/** Dữ liệu đang có trong kho (để kiểm tra tham chiếu / phiên bản / căn cứ đã khoá). Bỏ trống = kho rỗng. */
export interface LegalExisting {
  documents?: readonly LegalDocument[];
  provisions?: readonly LegalProvision[];
}

const CTRL_PLAIN = /[\u0000-\u001f\u007f]/;
const CTRL_PROSE = /[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/** Chữ một dòng: tối đa max ký tự, không < >, không ký tự điều khiển (khớp legal_plain_ok). */
export function legalPlainOk(s: string | null, max: number): boolean {
  return s === null || (s.length >= 1 && s.length <= max && s === s.trim() && !/[<>]/.test(s) && !CTRL_PLAIN.test(s));
}

/** Đoạn văn: min–max ký tự, cho xuống dòng / tab, chặn ký tự điều khiển khác (khớp legal_prose_ok). */
export function legalProseOk(s: string | null, min: number, max: number): boolean {
  return s !== null && s.length >= min && s.length <= max && !CTRL_PROSE.test(s);
}

// Độ dài tính theo ký tự Unicode (code point) như char_length của Postgres
const len = (s: string) => [...s].length;
const plainOk = (s: string | null, max: number) => s === null || (legalPlainOk(s, Number.MAX_SAFE_INTEGER) && len(s) <= max);
const proseOk = (s: string | null, min: number, max: number) => s !== null && legalProseOk(s, 0, Number.MAX_SAFE_INTEGER) && len(s) >= min && len(s) <= max;

export function validateLegalRows(docs: readonly LegalDocRow[], provs: readonly LegalProvRow[], existing: LegalExisting = {}): LegalRowError[] {
  const errors: LegalRowError[] = [];
  const add = (sheet: LegalRowError["sheet"], row: number, field: string, code: LegalRowErrorCode) => errors.push({ sheet, row, field, code });
  const dbDocs = new Set((existing.documents ?? []).map((d) => d.code));
  const fileDocs = new Set(docs.map((d) => d.code).filter((c): c is string => !!c));
  const dateOk = (v: string | null) => v === null || isLegalIsoDate(v);

  // --- Danh mục văn bản ---
  const seenDocs = new Set<string>();
  for (const d of docs) {
    const add1 = (field: string, code: LegalRowErrorCode) => add("docs", d.row, field, code);
    if (d.code === null) add1("code", "required");
    else if (!LEGAL_DOC_CODE.test(d.code)) add1("code", "code_invalid");
    else if (seenDocs.has(d.code)) add1("code", "duplicate");
    if (d.code !== null) seenDocs.add(d.code);
    if (d.title === null) add1("title", "required");
    else if (!plainOk(d.title, 500) || len(d.title) < 3) add1("title", "text_invalid");
    if (!plainOk(d.number, 80)) add1("number", "text_invalid");
    if (!plainOk(d.issuer, 200)) add1("issuer", "text_invalid");
    for (const f of ["issued_on", "effective_from", "applies_from", "effective_to"] as const) if (!dateOk(d[f])) add1(f, "date_invalid");
    if (d.effective_from && d.effective_to && dateOk(d.effective_from) && dateOk(d.effective_to) && d.effective_to <= d.effective_from)
      add1("effective_to", "dates_order");
    if (d.status === null) add1("status", "required");
    else if (!(LEGAL_DOC_STATUSES as readonly string[]).includes(d.status)) add1("status", "status_invalid");
    if (d.replaced_by !== null) {
      if (d.replaced_by === d.code) add1("replaced_by", "replaced_by_self");
      else if (!fileDocs.has(d.replaced_by) && !dbDocs.has(d.replaced_by)) add1("replaced_by", "replaced_by_unknown");
    }
    if (!plainOk(d.issued_with, 300)) add1("issued_with", "text_invalid");
    if (d.source_url !== null && !(/^https:\/\/[^\s<>"]+$/.test(d.source_url) && len(d.source_url) <= 500)) add1("source_url", "url_invalid");
    if (d.watch_note !== null && !proseOk(d.watch_note, 1, 1000)) add1("watch_note", "text_invalid");
  }

  // --- Kho căn cứ ---
  const versionKey = (code: string, v: number) => `${code}#${v}`;
  const dbProvs = new Map((existing.provisions ?? []).map((p) => [versionKey(p.code, p.version), p]));
  const fileProvs = new Map<string, LegalProvRow>();
  for (const p of provs) {
    const v = p.version !== null && /^[0-9]{1,2}$/.test(p.version) ? Number(p.version) : NaN;
    if (p.code && LEGAL_PROVISION_CODE.test(p.code) && v >= 1 && v <= 99 && !fileProvs.has(versionKey(p.code, v))) fileProvs.set(versionKey(p.code, v), p);
  }
  const seenProvs = new Set<string>();
  for (const p of provs) {
    const add1 = (field: string, code: LegalRowErrorCode) => add("provs", p.row, field, code);
    const codeOk = p.code !== null && LEGAL_PROVISION_CODE.test(p.code);
    if (p.code === null) add1("code", "required");
    else if (!codeOk) add1("code", "code_invalid");
    const v = p.version !== null && /^[0-9]{1,2}$/.test(p.version) ? Number(p.version) : NaN;
    const vOk = v >= 1 && v <= 99;
    if (p.version === null) add1("version", "required");
    else if (!vOk) add1("version", "version_invalid");
    let dup = false;
    if (codeOk && vOk) {
      const k = versionKey(p.code!, v);
      if (seenProvs.has(k)) {
        add1("version", "duplicate");
        dup = true;
      }
      seenProvs.add(k);
    }
    if (p.doc_code === null) add1("doc_code", "required");
    else if (!fileDocs.has(p.doc_code) && !dbDocs.has(p.doc_code)) add1("doc_code", "doc_unknown");
    if (!plainOk(p.article, 120)) add1("article", "text_invalid");
    if (!plainOk(p.clause, 120)) add1("clause", "text_invalid");
    if (!plainOk(p.point, 120)) add1("point", "text_invalid");
    if (p.excerpt === null) add1("excerpt", "required");
    else if (!proseOk(p.excerpt, 1, 20000)) add1("excerpt", "excerpt_invalid");
    if (p.kind === null) add1("kind", "required");
    else if (!(LEGAL_KINDS as readonly string[]).includes(p.kind)) add1("kind", "kind_invalid");
    if (p.used_for !== null && !proseOk(p.used_for, 1, 300)) add1("used_for", "text_invalid");
    for (const f of ["effective_from", "effective_to", "checked_on"] as const) if (!dateOk(p[f])) add1(f, "date_invalid");
    if (p.effective_from && p.effective_to && dateOk(p.effective_from) && dateOk(p.effective_to) && p.effective_to <= p.effective_from)
      add1("effective_to", "dates_order");
    if (!plainOk(p.checked_by, 120)) add1("checked_by", "text_invalid");
    const review = p.review_status ?? "unverified";
    if (!(LEGAL_REVIEW_STATUSES as readonly string[]).includes(review)) add1("review_status", "review_invalid");
    else if (review === "verified" && (p.checked_on === null || !dateOk(p.checked_on) || p.checked_by === null || !plainOk(p.checked_by, 120)))
      add1("review_status", "verified_needs_checker");
    if (p.legacy_key !== null && !LEGAL_LEGACY_KEY.test(p.legacy_key)) add1("legacy_key", "legacy_key_invalid");
    if (p.note !== null && !proseOk(p.note, 1, 1000)) add1("note", "text_invalid");
    if (codeOk && vOk && !dup) {
      if (v > 1) {
        const prevFile = fileProvs.get(versionKey(p.code!, v - 1));
        const prevDb = dbProvs.get(versionKey(p.code!, v - 1));
        if (!prevFile && !prevDb) add1("version", "version_gap");
        else {
          const prevFrom = prevFile
            ? prevFile.effective_from !== null && dateOk(prevFile.effective_from)
              ? prevFile.effective_from
              : null
            : prevDb!.effective_from;
          if (prevFrom && p.effective_from && dateOk(p.effective_from) && p.effective_from <= prevFrom) add1("effective_from", "version_date_order");
        }
      }
      const old = dbProvs.get(versionKey(p.code!, v));
      if (
        old &&
        old.review_status === "verified" &&
        (old.doc_code !== p.doc_code ||
          old.article !== p.article ||
          old.clause !== p.clause ||
          old.point !== p.point ||
          old.excerpt !== p.excerpt ||
          old.kind !== p.kind)
      )
        add1("excerpt", "verified_locked");
    }
  }
  return errors;
}

/** Dòng đã hợp lệ → bản ghi kho (để xem trước / bản chụp). Gọi sau validateLegalRows không lỗi. */
export function legalRowsToKho(docs: readonly LegalDocRow[], provs: readonly LegalProvRow[]): LegalKho {
  return {
    documents: docs.map((d) => ({
      code: d.code!,
      title: d.title!,
      number: d.number,
      issuer: d.issuer,
      issued_on: d.issued_on,
      effective_from: d.effective_from,
      applies_from: d.applies_from,
      effective_to: d.effective_to,
      status: d.status as LegalDocStatus,
      replaced_by: d.replaced_by,
      issued_with: d.issued_with,
      source_url: d.source_url,
      watch_note: d.watch_note,
    })),
    provisions: provs.map((p) => ({
      code: p.code!,
      version: Number(p.version),
      doc_code: p.doc_code!,
      article: p.article,
      clause: p.clause,
      point: p.point,
      excerpt: p.excerpt!,
      kind: p.kind as LegalKind,
      used_for: p.used_for,
      effective_from: p.effective_from,
      effective_to: p.effective_to,
      checked_on: p.checked_on,
      checked_by: p.checked_by,
      review_status: (p.review_status ?? "unverified") as LegalReviewStatus,
      legacy_key: p.legacy_key,
      note: p.note,
    })),
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// Hiệu lực theo ngày + chọn phiên bản (khớp legal_doc_in_force / legal_provision_at)
// ---------------------------------------------------------------------------------------------------------------------
/** Hôm nay theo giờ Việt Nam (UTC+7, không đổi giờ), YYYY-MM-DD. */
export function vnToday(now: number = Date.now()): string {
  return new Date(now + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

/** Ngày văn bản bắt đầu áp dụng: ngày áp dụng riêng nếu có, không thì ngày hiệu lực. */
export const docStart = (d: LegalDocument) => d.applies_from ?? d.effective_from;

/**
 * Văn bản còn hiệu lực tại ngày `at`: đã tới ngày áp dụng (hoặc chưa ghi ngày), chưa tới ngày hết hiệu lực;
 * "Hết hiệu lực" mà không ghi ngày hết → coi là đã hết.
 */
export function docInForce(d: LegalDocument, at: string): boolean {
  if (d.status === "expired" && !d.effective_to) return false;
  const start = docStart(d);
  if (start && at < start) return false;
  if (d.effective_to && at >= d.effective_to) return false;
  return true;
}

export interface LegalIndex {
  docs: Map<string, LegalDocument>;
  /** Các phiên bản của từng mã, tăng dần theo số phiên bản. */
  versions: Map<string, LegalProvision[]>;
}

export function indexLegalKho(kho: LegalKho): LegalIndex {
  const docs = new Map(kho.documents.map((d) => [d.code, d]));
  const versions = new Map<string, LegalProvision[]>();
  for (const p of kho.provisions) {
    const list = versions.get(p.code) ?? [];
    list.push(p);
    versions.set(p.code, list);
  }
  for (const list of versions.values()) list.sort((a, b) => a.version - b.version);
  return { docs, versions };
}

/** Phiên bản áp dụng tại ngày `at`: phiên bản cao nhất đã bắt đầu (theo ngày của nó, không có thì theo văn bản) và chưa hết. */
export function provisionAt(idx: LegalIndex, code: string, at: string): LegalProvision | null {
  const list = idx.versions.get(code);
  if (!list) return null;
  let best: LegalProvision | null = null;
  for (const p of list) {
    const doc = idx.docs.get(p.doc_code);
    const start = p.effective_from ?? (doc ? docStart(doc) : null);
    if (start && at < start) continue;
    if (p.effective_to && at >= p.effective_to) continue;
    if (!best || p.version > best.version) best = p;
  }
  return best;
}

// ---------------------------------------------------------------------------------------------------------------------
// Kiểm tra mã căn cứ của một mục (câu hỏi, biển, mẫu tình huống, quy tắc) – khớp legal_codes_problems
// ---------------------------------------------------------------------------------------------------------------------
export const LEGAL_CODE_PROBLEMS = [
  "provisions_invalid",
  "provision_unknown",
  "provision_not_in_force",
  "provision_unverified",
  "provision_kind_mismatch",
  "provision_safety_words",
] as const;
export type LegalCodeProblem = (typeof LEGAL_CODE_PROBLEMS)[number];

export const LEGAL_CODE_PROBLEM_LABELS: Record<LegalCodeProblem, string> = {
  provisions_invalid: `Danh sách mã căn cứ sai dạng (mã CC-…, không trùng, tối đa ${LEGAL_MAX_CODES} mã).`,
  provision_unknown: "Có mã căn cứ không có trong kho căn cứ.",
  provision_not_in_force: "Có căn cứ hết hiệu lực / chưa có hiệu lực tại ngày áp dụng.",
  provision_unverified: "Có căn cứ chưa được đối chiếu (hoặc đang “Cần xem lại”).",
  provision_kind_mismatch: "Loại căn cứ của mục không khớp loại của các căn cứ trỏ tới.",
  provision_safety_words: "Chỉ dựa trên căn cứ “kỹ năng an toàn” nhưng chữ hiển thị có “luật”, “quy định”, “phạt”.",
};

/** Chữ hiển thị có từ chỉ dành cho căn cứ pháp luật (khớp safety_words của contest_basis_problems). */
export const LEGAL_WORDS = /luật|quy\s*định|phạt/iu;

/**
 * Lỗi của danh sách mã căn cứ `codes` tại ngày `at`.
 * basisType: loại căn cứ của mục ("law" cần ≥ 1 căn cứ luật; "official_advice" cần ≥ 1 khuyến cáo; "safety_skill" chỉ
 * được trỏ căn cứ kỹ năng) – null = không kiểm. texts: chữ học sinh thấy (đề, lựa chọn, giải thích).
 * Mỗi mã lỗi xuất hiện tối đa một lần, theo thứ tự LEGAL_CODE_PROBLEMS.
 */
/** Chỉ kiểm dạng danh sách mã (không cần kho): null = đúng dạng hoặc không có. */
export function legalCodesFormatProblem(codes: unknown): "provisions_invalid" | null {
  if (codes === undefined || codes === null) return null;
  if (!Array.isArray(codes)) return "provisions_invalid";
  if (codes.length === 0) return null;
  if (codes.length > LEGAL_MAX_CODES || codes.some((c) => typeof c !== "string" || !LEGAL_PROVISION_CODE.test(c)) || new Set(codes).size !== codes.length)
    return "provisions_invalid";
  return null;
}

export function legalCodesProblems(codes: unknown, basisType: string | null, texts: readonly string[], idx: LegalIndex, at: string): LegalCodeProblem[] {
  const format = legalCodesFormatProblem(codes);
  if (format) return [format];
  if (!Array.isArray(codes) || codes.length === 0) return [];
  const found = new Set<LegalCodeProblem>();
  const kinds: LegalKind[] = [];
  for (const code of codes as string[]) {
    if (!idx.versions.has(code)) {
      found.add("provision_unknown");
      continue;
    }
    const p = provisionAt(idx, code, at);
    const doc = p ? idx.docs.get(p.doc_code) : undefined;
    if (!p || !doc || !docInForce(doc, at)) {
      found.add("provision_not_in_force");
      continue;
    }
    if (p.review_status !== "verified") found.add("provision_unverified");
    kinds.push(p.kind);
  }
  if (kinds.length > 0) {
    const mismatch =
      (basisType === "law" && !kinds.includes("law")) ||
      (basisType === "official_advice" && !kinds.includes("official_advice")) ||
      (basisType === "safety_skill" && kinds.some((k) => k !== "safety_skill"));
    if (mismatch) found.add("provision_kind_mismatch");
    if (kinds.every((k) => k === "safety_skill") && LEGAL_WORDS.test(texts.join("\n").normalize("NFC").toLowerCase())) found.add("provision_safety_words");
  }
  return LEGAL_CODE_PROBLEMS.filter((c) => found.has(c));
}

// ---------------------------------------------------------------------------------------------------------------------
// Hiển thị + bảng Excel (tệp mẫu, xuất kho)
// ---------------------------------------------------------------------------------------------------------------------
/** "Điều 22, khoản 1, điểm a" (bỏ phần trống). */
export function legalLocation(p: Pick<LegalProvision, "article" | "clause" | "point">): string {
  return [p.article, p.clause, p.point].filter((x): x is string => !!x).join(", ");
}

/** "Điều 22, khoản 1 – Luật Trật tự, an toàn giao thông đường bộ (36/2024/QH15)". */
export function legalCitation(p: Pick<LegalProvision, "article" | "clause" | "point">, d: Pick<LegalDocument, "title" | "number"> | undefined): string {
  const where = legalLocation(p);
  const doc = d ? `${d.title}${d.number && !d.title.includes(d.number) ? ` (${d.number})` : ""}` : "";
  return [where, doc].filter(Boolean).join(" – ");
}

/** dd/mm/yyyy (để xuất Excel cho thầy cô đọc). */
export function vnDate(iso: string | null): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export interface LegalSheetTable {
  name: string;
  header: string[];
  hint: string[];
  rows: string[][];
  widths: number[];
}

function tableOf(name: string, cols: readonly LegalColumn[], rows: string[][]): LegalSheetTable {
  return {
    name,
    header: cols.map((c) => (c.required ? `${c.header} (*)` : c.header)),
    hint: cols.map((c, i) => (i === 0 ? `${LEGAL_HINT_MARK} ${c.hint}` : c.hint)),
    rows,
    widths: cols.map((c) => c.width),
  };
}

/** Hai trang tính của tệp kho (rows rỗng = tệp mẫu). Nhập lại chính tệp này được (dòng gợi ý bị bỏ qua). */
export function legalWorkbookTables(kho: LegalKho = { documents: [], provisions: [] }): LegalSheetTable[] {
  const docs = kho.documents.map((d) => [
    d.code,
    d.title,
    d.number ?? "",
    d.issuer ?? "",
    vnDate(d.issued_on),
    vnDate(d.effective_from),
    vnDate(d.applies_from),
    vnDate(d.effective_to),
    LEGAL_DOC_STATUS_LABELS[d.status],
    d.replaced_by ?? "",
    d.issued_with ?? "",
    d.source_url ?? "",
    d.watch_note ?? "",
  ]);
  const provs = [...kho.provisions]
    .sort((a, b) => (a.code === b.code ? a.version - b.version : a.code < b.code ? -1 : 1))
    .map((p) => [
      p.code,
      String(p.version),
      p.doc_code,
      p.article ?? "",
      p.clause ?? "",
      p.point ?? "",
      p.excerpt,
      LEGAL_KIND_LABELS[p.kind],
      p.used_for ?? "",
      vnDate(p.effective_from),
      vnDate(p.effective_to),
      vnDate(p.checked_on),
      p.checked_by ?? "",
      LEGAL_REVIEW_LABELS[p.review_status],
      p.legacy_key ?? "",
      p.note ?? "",
    ]);
  return [tableOf(LEGAL_SHEET_DOCS, LEGAL_DOC_COLUMNS, docs), tableOf(LEGAL_SHEET_PROVS, LEGAL_PROV_COLUMNS, provs)];
}
