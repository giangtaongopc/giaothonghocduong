// Căn cứ pháp lý của nội dung CHẾ ĐỘ THI ĐẤU (câu hỏi, biển báo, dữ liệu xe ưu tiên).
// Cùng quy tắc, cùng mã lỗi với hàm SQL public.contest_basis_problems (migration 012): database là nơi CHẶN duyệt,
// file này để dashboard báo lỗi sớm từng dòng khi nhập / import. Test so khớp hai bên:
// supabase/tests/contestBasis.test.ts – sửa quy tắc ở đây thì sửa cả SQL (và ngược lại).
//
// Viết TypeScript thuần, không phụ thuộc thư viện (chạy được cả trong trình duyệt lẫn script Node).
// (037) basis.provisions = ["CC-…"]: mã trong KHO CĂN CỨ PHÁP LÝ – kiểm bằng legalCodesProblems (src/lib/legal.ts).

import { LEGAL_CODE_PROBLEMS, LEGAL_CODE_PROBLEM_LABELS, legalCodesFormatProblem, legalCodesProblems, type LegalIndex } from "./legal.ts";

export const CONTEST_BASIS_TYPES = ["law", "official_advice", "safety_skill"] as const;
export type ContestBasisType = (typeof CONTEST_BASIS_TYPES)[number];

export interface ContestBasis {
  type: ContestBasisType;
  /** Tên văn bản: "Luật Trật tự, an toàn giao thông đường bộ 2024", "QCVN 41:2024/BGTVT"… */
  document?: string;
  article?: string;
  clause?: string;
  /** Số câu trong bộ 600 câu hỏi sát hạch (1–600). */
  question_no_600?: number | string;
  /** Mã biển theo QCVN 41:2024 (P.102, W.201a…). */
  sign_code?: string;
  /** Trích đoạn nguyên văn – bắt buộc với 'law'. */
  excerpt?: string;
  url?: string;
  /** Cơ quan ban hành (với 'official_advice'). */
  issuer?: string;
  /** Ngày thầy cô đối chiếu văn bản gốc, YYYY-MM-DD. */
  checked_date?: string;
  reviewer?: string;
  /** Mã căn cứ trong kho căn cứ pháp lý (CC-…), tối đa 12 – phải ĐÃ ĐỐI CHIẾU và còn hiệu lực mới duyệt được. */
  provisions?: string[];
}

export const CONTEST_BASIS_PROBLEMS = [
  "todo",
  "fine_amount",
  "basis_missing",
  "basis_type_invalid",
  "url_not_https",
  "q600_invalid",
  "sign_code_invalid",
  "law_document_missing",
  "law_article_missing",
  "law_excerpt_missing",
  "advice_issuer_missing",
  "advice_source_missing",
  "safety_words",
  "checked_date_missing",
  "checked_date_invalid",
  "reviewer_missing",
  ...LEGAL_CODE_PROBLEMS,
] as const;
export type ContestBasisProblem = (typeof CONTEST_BASIS_PROBLEMS)[number];

export const CONTEST_BASIS_PROBLEM_LABELS: Record<ContestBasisProblem, string> = {
  todo: 'Còn chữ "TODO" – cần thầy cô cung cấp căn cứ.',
  fine_amount: "Có mức phạt tiền – câu hỏi thi đấu không đưa mức phạt tiền.",
  basis_missing: "Thiếu căn cứ.",
  basis_type_invalid: "Loại căn cứ phải là law, official_advice hoặc safety_skill.",
  url_not_https: "Đường dẫn căn cứ phải bắt đầu bằng https://",
  q600_invalid: "Số câu trong bộ 600 câu phải là số nguyên từ 1 đến 600.",
  sign_code_invalid: "Mã biển chưa đúng dạng (ví dụ P.102, W.201a).",
  law_document_missing: "Căn cứ luật thiếu tên văn bản.",
  law_article_missing: "Căn cứ luật thiếu số điều/khoản hoặc mã biển.",
  law_excerpt_missing: "Căn cứ luật thiếu trích đoạn nguyên văn.",
  advice_issuer_missing: "Khuyến cáo chính thức thiếu cơ quan ban hành.",
  advice_source_missing: "Khuyến cáo chính thức thiếu đường dẫn hoặc số câu trong bộ 600 câu.",
  safety_words: 'Kỹ năng an toàn không được dùng chữ "luật", "quy định", "phạt".',
  checked_date_missing: "Chưa có ngày đối chiếu văn bản gốc.",
  checked_date_invalid: "Ngày đối chiếu phải dạng YYYY-MM-DD, có thật trên lịch (năm 2000–2099).",
  reviewer_missing: "Chưa có người đối chiếu.",
  ...LEGAL_CODE_PROBLEM_LABELS,
};

/** Chữ cái tiếng Việt viết thường – thay \p{L} để khớp đúng hàm SQL (không phụ thuộc locale máy chủ). */
const LETTER = "a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ";
const MONEY = new RegExp(
  `mức\\s*phạt|\\d[\\d.,\\s]*(?:đồng|vnđ|vnd|triệu|nghìn đồng|ngàn đồng)|\\d[\\d.,]*\\s*đ(?![${LETTER}])`,
  "u",
);
const SAFETY_BANNED = /luật|quy\s*định|phạt/u;
const SIGN_CODE = /^[A-Z]{1,3}(\.[0-9A-Z]{1,4}[a-z]?){1,3}$/;

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

/** Chuỗi khác rỗng (đã chuẩn hoá NFC, bỏ khoảng trắng đầu/cuối) – khớp public.contest_jstr. */
function str(b: Record<string, unknown>, key: string): string | null {
  const v = b[key];
  if (typeof v !== "string") return null;
  const s = v.normalize("NFC").trim();
  return s === "" ? null : s;
}

/** Có giá trị (không phải thiếu, null hay chuỗi rỗng). */
function present(v: unknown): boolean {
  return v !== undefined && v !== null && v !== "";
}

function allStrings(x: unknown, out: string[] = []): string[] {
  if (typeof x === "string") out.push(x);
  else if (Array.isArray(x)) for (const v of x) allStrings(v, out);
  else if (isRecord(x)) for (const v of Object.values(x)) allStrings(v, out);
  return out;
}

/** YYYY-MM-DD, có thật trên lịch, năm 2000–2099 – khớp public.contest_is_iso_date. */
export function isIsoDate(s: string): boolean {
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/** Kho căn cứ đã tải (trang quản trị) + ngày áp dụng – để kiểm mã căn cứ ngay trên máy như máy chủ. */
export interface LegalContext {
  idx: LegalIndex;
  /** YYYY-MM-DD (thường là hôm nay theo giờ Việt Nam – vnToday()). */
  at: string;
}

/**
 * Danh sách lỗi căn cứ của một mục (rỗng = đủ điều kiện duyệt về mặt căn cứ).
 * @param texts chữ học sinh thấy: đề, các lựa chọn, giải thích (dò "TODO", mức phạt tiền, chữ cấm của safety_skill).
 * @param legal kho căn cứ (nếu đã tải) – không có thì chỉ kiểm DẠNG danh sách mã căn cứ, phần còn lại máy chủ kiểm.
 */
export function contestBasisProblems(basis: unknown, texts: readonly (string | null | undefined)[] = [], legal?: LegalContext): ContestBasisProblem[] {
  const probs: ContestBasisProblem[] = [];
  const shown = texts
    .filter((t): t is string => typeof t === "string")
    .join("\n")
    .normalize("NFC")
    .toLowerCase();
  let all = shown;
  if (isRecord(basis)) all += `\n${allStrings(basis).join("\n").normalize("NFC").toLowerCase()}`;

  if (/todo/i.test(all)) probs.push("todo");
  if (MONEY.test(all)) probs.push("fine_amount");

  if (!isRecord(basis) || Object.keys(basis).length === 0) return [...probs, "basis_missing"];
  const type = str(basis, "type");
  if (type === null || !(CONTEST_BASIS_TYPES as readonly string[]).includes(type)) return [...probs, "basis_type_invalid"];

  const url = str(basis, "url");
  if (url !== null && !/^https:\/\/\S+$/u.test(url)) probs.push("url_not_https");

  const q600 = basis.question_no_600;
  if (present(q600)) {
    const s = typeof q600 === "number" || typeof q600 === "string" ? String(q600) : "";
    if (!/^[0-9]{1,3}$/.test(s) || Number(s) < 1 || Number(s) > 600) probs.push("q600_invalid");
  }
  const sign = basis.sign_code;
  if (present(sign) && (typeof sign !== "string" || !SIGN_CODE.test(sign))) probs.push("sign_code_invalid");

  if (type === "law") {
    if (str(basis, "document") === null) probs.push("law_document_missing");
    if (str(basis, "article") === null && str(basis, "sign_code") === null) probs.push("law_article_missing");
    if (str(basis, "excerpt") === null) probs.push("law_excerpt_missing");
  } else if (type === "official_advice") {
    if (str(basis, "issuer") === null) probs.push("advice_issuer_missing");
    if (url === null && !present(q600)) probs.push("advice_source_missing");
  } else if (SAFETY_BANNED.test(shown)) {
    probs.push("safety_words");
  }

  const date = str(basis, "checked_date");
  if (date === null) probs.push("checked_date_missing");
  else if (!isIsoDate(date)) probs.push("checked_date_invalid");
  if (str(basis, "reviewer") === null) probs.push("reviewer_missing");
  // (037) mã căn cứ trong kho – khớp public.legal_codes_problems
  if ("provisions" in basis) {
    const shownTexts = texts.filter((t): t is string => typeof t === "string");
    if (legal) probs.push(...legalCodesProblems(basis.provisions, type, shownTexts, legal.idx, legal.at));
    else {
      const f = legalCodesFormatProblem(basis.provisions);
      if (f) probs.push(f);
    }
  }
  return probs;
}
