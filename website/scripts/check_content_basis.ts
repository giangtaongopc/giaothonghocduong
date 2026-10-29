// Kiểm tra căn cứ pháp lý của nội dung nằm trong mã nguồn – chạy tự động trong bước build (plugin trong
// vite.config.ts) và chạy riêng được: npm run check:content
//  1) Lời giải thích lỗi chế độ lái (src/content/feedback.json) – đặc tả GĐ5, mục 9.2.
//  2) Dữ liệu xe ưu tiên Điều 27 cho chế độ thi đấu (src/content/dieu27.ts – tự sinh từ tệp luật).
//  3) (037) Mã căn cứ basis.provisions = ["CC-…"] trong các tệp nội dung trên: đối chiếu bản chụp KHO CĂN CỨ PHÁP LÝ
//     src/content/legal/khoCanCu.json (tạo bằng: npm run legal:snapshot -- "<tệp Kho_can_cu_phap_ly.xlsx>").
// Kho câu hỏi / biển báo của chế độ thi đấu nằm trong database: database tự chặn duyệt khi thiếu căn cứ
// (migration 012) và dashboard có trang "Kiểm tra căn cứ" quét toàn bộ kho.
//
// Build THẤT BẠI khi:
//  - mục thiếu basis (basis = null / không có);
//  - type 'law' thiếu văn bản (document) hoặc điều (article);
//  - type 'official_advice' thiếu cơ quan ban hành (issuer) hoặc đường dẫn (url);
//  - type 'safety_skill' có chữ "luật", "quy định", "phạt";
//  - còn chữ "TODO" ở bất kỳ đâu trong mục;
//  - có mức phạt tiền (game không đưa mức phạt tiền);
//  - trỏ tới mã căn cứ không có trong kho, CHƯA ĐỐI CHIẾU (hoặc "Cần xem lại"), HẾT HIỆU LỰC hôm nay, sai loại căn cứ,
//    hoặc chỉ dựa trên căn cứ "kỹ năng an toàn" mà lời giải thích có chữ "luật", "quy định", "phạt";
//  - mã trùng, thiếu tiêu đề / lời giải thích, url không phải https, ngày đối chiếu sai dạng YYYY-MM-DD.
// Chỉ CẢNH BÁO (không chặn build): chưa có ngày đối chiếu / người đối chiếu, mục 'law' chưa có trích đoạn.
//
// Chỉ dùng thư viện có sẵn của Node, viết TypeScript thuần (chạy được bằng node --experimental-strip-types).

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DIEU27_ARTICLE, DIEU27_CLAUSES, DIEU27_DOCUMENT, PRIORITY_LEVELS, PRIORITY_SIGNALS } from "../src/content/dieu27.ts";
import { indexLegalKho, LEGAL_CODE_PROBLEM_LABELS, legalCodesProblems, vnToday, type LegalIndex, type LegalKho } from "../src/lib/legal.ts";

export type IssueLevel = "error" | "warn";

export interface ContentIssue {
  level: IssueLevel;
  code: string;
  message: string;
}

const BASIS_TYPES = ["law", "official_advice", "safety_skill"];
/** Chữ không được dùng trong mục kỹ năng an toàn (không phải căn cứ pháp luật). */
const SAFETY_BANNED = /luật|quy\s*định|phạt/iu;
/** Mức phạt tiền: "mức phạt", số tiền kèm đơn vị (đồng, đ, VNĐ, triệu…). */
const MONEY = /mức\s*phạt|\d[\d.,\s]*\s*(?:đồng|vnđ|vnd|triệu|nghìn đồng|ngàn đồng)|\d[\d.,]*\s*đ(?![\p{L}])/iu;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function str(x: unknown): string | null {
  return typeof x === "string" && x.trim() !== "" ? x.normalize("NFC") : null;
}

/** Tất cả chuỗi trong một giá trị JSON (để dò "TODO", mức phạt tiền). */
function allStrings(x: unknown, out: string[] = []): string[] {
  if (typeof x === "string") out.push(x.normalize("NFC"));
  else if (Array.isArray(x)) for (const v of x) allStrings(v, out);
  else if (x && typeof x === "object") for (const v of Object.values(x)) allStrings(v, out);
  return out;
}

export const LEGAL_SNAPSHOT_PATH = fileURLToPath(new URL("../src/content/legal/khoCanCu.json", import.meta.url));

/** Bản chụp kho căn cứ trong mã nguồn (null = chưa có tệp). */
export function loadLegalSnapshot(path: string = LEGAL_SNAPSHOT_PATH): LegalKho | null {
  if (!existsSync(path)) return null;
  const data = JSON.parse(readFileSync(path, "utf8")) as Partial<LegalKho>;
  return { documents: data.documents ?? [], provisions: data.provisions ?? [] };
}

let legalIndexCache: LegalIndex | null | undefined;
function legalIndex(): LegalIndex | null {
  if (legalIndexCache === undefined) {
    const kho = loadLegalSnapshot();
    legalIndexCache = kho ? indexLegalKho(kho) : null;
  }
  return legalIndexCache;
}

/** Lỗi mã căn cứ của một mục (rỗng nếu mục không trỏ mã nào). `idx` = null: chưa có bản chụp kho. */
export function checkProvisionCodes(
  code: string,
  basis: Record<string, unknown>,
  texts: string[],
  idx: LegalIndex | null = legalIndex(),
  at: string = vnToday(),
): ContentIssue[] {
  if (!("provisions" in basis) || basis.provisions === null || (Array.isArray(basis.provisions) && basis.provisions.length === 0)) return [];
  if (!idx) return [{ level: "error", code, message: "Có mã căn cứ nhưng chưa có bản chụp kho căn cứ (src/content/legal/khoCanCu.json)." }];
  const type = typeof basis.type === "string" ? basis.type : null;
  return legalCodesProblems(basis.provisions, type, texts, idx, at).map((p) => ({ level: "error" as const, code, message: LEGAL_CODE_PROBLEM_LABELS[p] }));
}

export function checkFeedback(data: unknown): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const err = (code: string, message: string) => issues.push({ level: "error", code, message });
  const warn = (code: string, message: string) => issues.push({ level: "warn", code, message });
  const items = (data as { items?: unknown } | null)?.items;
  if (!Array.isArray(items)) {
    err("(tệp)", "Thiếu mảng items.");
    return issues;
  }
  const seen = new Set<string>();
  items.forEach((raw, i) => {
    const it = (raw ?? {}) as Record<string, unknown>;
    const code = str(it.code) ?? `(mục ${i + 1})`;
    if (!/^[A-Z_]{2,40}$/.test(code)) err(code, "Mã lỗi phải dạng CHỮ_HOA (khớp kiểm tra của máy chủ).");
    if (seen.has(code)) err(code, "Mã bị trùng.");
    seen.add(code);
    if (!str(it.title)) err(code, "Thiếu tiêu đề (title).");
    if (!str(it.text)) err(code, "Thiếu lời giải thích (text).");
    const strings = allStrings(it);
    if (strings.some((s) => /TODO/i.test(s))) err(code, 'Còn chữ "TODO" – cần thầy cô cung cấp căn cứ.');
    if (strings.some((s) => MONEY.test(s))) err(code, "Có mức phạt tiền – game không đưa mức phạt tiền.");

    const b = it.basis as Record<string, unknown> | null | undefined;
    if (b === null || b === undefined) {
      err(code, "Thiếu căn cứ (basis).");
      return;
    }
    const type = str(b.type);
    if (!type || !BASIS_TYPES.includes(type)) {
      err(code, `basis.type phải là một trong: ${BASIS_TYPES.join(", ")}.`);
      return;
    }
    const url = str(b.url);
    if (url && !/^https:\/\/[^\s]+$/.test(url)) err(code, "basis.url phải là đường dẫn https://");
    if (type === "law") {
      if (!str(b.document)) err(code, "Mục 'law' thiếu tên văn bản (document).");
      if (!str(b.article)) err(code, "Mục 'law' thiếu điều (article).");
      if (!str(b.excerpt)) warn(code, "Mục 'law' chưa có trích đoạn văn bản (excerpt).");
    } else if (type === "official_advice") {
      if (!str(b.issuer)) err(code, "Mục 'official_advice' thiếu cơ quan ban hành (issuer).");
      if (!url) err(code, "Mục 'official_advice' thiếu đường dẫn (url).");
    } else {
      for (const field of ["title", "text"] as const) {
        const s = str(it[field]);
        if (s && SAFETY_BANNED.test(s)) err(code, `Mục 'safety_skill' không được dùng chữ "luật", "quy định", "phạt" (ở ${field}).`);
      }
    }
    const shown = [str(it.title), str(it.text)].filter((x): x is string => x !== null);
    issues.push(...checkProvisionCodes(code, b, shown));
    const date = str(b.checked_date);
    if (date && !DATE.test(date)) err(code, "basis.checked_date phải dạng YYYY-MM-DD.");
    if (!date) warn(code, "Chưa có ngày đối chiếu (checked_date).");
    if (!str(b.reviewer)) warn(code, "Chưa có người đối chiếu (reviewer).");
  });
  return issues;
}

export const FEEDBACK_PATH = fileURLToPath(new URL("../src/content/feedback.json", import.meta.url));

export function checkFeedbackFile(path: string = FEEDBACK_PATH): ContentIssue[] {
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    return [{ level: "error", code: "(tệp)", message: `Không đọc được ${path}: ${(e as Error).message}` }];
  }
  return checkFeedback(data);
}

/** Dữ liệu xe ưu tiên (Điều 27): đủ văn bản / điều, mỗi nhóm xe là đoạn cắt của đúng điểm luật, không TODO / mức phạt tiền. */
export function checkDieu27(): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const err = (code: string, message: string) => issues.push({ level: "error", code, message });
  if (!/36\/2024\/QH15/.test(DIEU27_DOCUMENT)) err("DIEU27", "Thiếu tên văn bản Luật 36/2024/QH15.");
  if (DIEU27_ARTICLE !== "Điều 27") err("DIEU27", "Sai số điều.");
  const k2 = DIEU27_CLAUSES.find((k) => k.no === 2);
  if (!k2 || k2.points.length !== PRIORITY_LEVELS.length) err("DIEU27", "Khoản 2 (thứ tự ưu tiên) không khớp số mức.");
  for (const l of PRIORITY_LEVELS) {
    const text = k2?.points.find((p) => p.letter === l.point)?.text ?? "";
    if (l.groups.length === 0) err(`DIEU27_${l.point}`, "Mức ưu tiên không có nhóm xe.");
    for (const g of l.groups) if (!text.includes(g)) err(`DIEU27_${l.point}`, `Nhóm xe không phải nguyên văn điểm ${l.point}: ${g.slice(0, 50)}`);
  }
  const k3 = DIEU27_CLAUSES.find((k) => k.no === 3);
  for (const s of PRIORITY_SIGNALS) {
    if (!k3?.points.find((p) => p.letter === s.point)?.text.includes(s.color)) err(`DIEU27_DEN_${s.point}`, "Màu đèn không phải nguyên văn khoản 3.");
  }
  const strings = allStrings([DIEU27_CLAUSES, PRIORITY_LEVELS, PRIORITY_SIGNALS]);
  if (strings.some((s) => /TODO/i.test(s))) err("DIEU27", 'Còn chữ "TODO".');
  if (strings.some((s) => MONEY.test(s))) err("DIEU27", "Có mức phạt tiền.");
  return issues;
}

export const SAHINH_FAULTS_PATH = fileURLToPath(new URL("../src/content/sahinhFaults.json", import.meta.url));

/** Bảng lỗi Sa hình A1: như lời giải thích lỗi + mỗi mục có points (số > 0, hoặc null = đình chỉ) và clause. */
export function checkSahinhFaultsFile(path: string = SAHINH_FAULTS_PATH): ContentIssue[] {
  let data: unknown;
  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    return [{ level: "error", code: "(sahinhFaults)", message: `Không đọc được ${path}: ${(e as Error).message}` }];
  }
  const issues = checkFeedback(data).map((i) => ({ ...i, code: `SAHINH_${i.code}` }));
  const items = ((data as { items?: unknown[] }).items ?? []) as Record<string, unknown>[];
  for (const it of items) {
    const code = `SAHINH_${String(it.code)}`;
    if (!(it.points === null || (typeof it.points === "number" && it.points > 0))) issues.push({ level: "error", code, message: "points phải là số > 0 hoặc null (đình chỉ)." });
    if (!str(it.clause)) issues.push({ level: "error", code, message: "Thiếu clause (mục trong Thông tư / 'Trò chơi')." });
  }
  return issues;
}

/** Mọi kiểm tra căn cứ nội dung trong mã nguồn. */
export function checkAllContent(): ContentIssue[] {
  return [...checkFeedbackFile(), ...checkDieu27(), ...checkSahinhFaultsFile()];
}

export function formatIssues(issues: readonly ContentIssue[]): string {
  return issues.map((i) => `  ${i.level === "error" ? "LỖI " : "nhắc"} ${i.code}: ${i.message}`).join("\n");
}

function main(): void {
  const issues = checkAllContent();
  const errors = issues.filter((i) => i.level === "error");
  const warns = issues.filter((i) => i.level === "warn");
  if (warns.length) console.log(`check_content_basis: ${warns.length} nhắc nhở\n${formatIssues(warns)}`);
  if (errors.length) {
    console.error(`check_content_basis: ${errors.length} LỖI – chưa được build\n${formatIssues(errors)}`);
    process.exit(1);
  }
  console.log("check_content_basis: đạt");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
