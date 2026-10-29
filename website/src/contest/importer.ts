// Nhập hàng loạt biển báo / câu hỏi từ Excel hoặc CSV (đặc tả mục 9.2): mẫu cột, đọc cột tiếng Việt, kiểm tra
// từng dòng phía trình duyệt (báo lỗi theo đúng số dòng trong Excel). Server kiểm tra lại toàn bộ và chỉ ghi khi
// mọi dòng hợp lệ (hàm SQL admin_contest_import). Hàm thuần – có test (importer.test.ts).

import { legalCodesFormatProblem, LEGAL_MAX_CODES } from "@/lib/legal";
import { foldVi } from "@/lib/text";
import type { BankStatus, ContestKind, ContestPart } from "./types";

export type ImportEntity = "sign" | "question";

export interface ColumnSpec {
  key: string;
  header: string;
  required?: boolean;
  hint: string;
  width?: number;
}

/** Dòng gợi ý ngay dưới tiêu đề trong tệp mẫu – bắt đầu bằng dấu này thì bỏ qua khi nhập. */
export const HINT_MARK = "↳";

export const SIGN_COLUMNS: ColumnSpec[] = [
  { key: "code", header: "Mã biển", required: true, hint: "Mã theo QCVN 41:2024/BGTVT, chép đúng trích đoạn (dạng P.xxx, W.xxx)", width: 12 },
  { key: "group_name", header: "Nhóm biển", required: true, hint: "Ví dụ: Biển báo cấm", width: 18 },
  { key: "name", header: "Tên biển", required: true, hint: "Chép đúng tên trong QCVN 41:2024", width: 28 },
  { key: "meaning", header: "Ý nghĩa", required: true, hint: "Chép đúng ý nghĩa trong QCVN 41:2024", width: 40 },
  { key: "image", header: "Hình", required: true, hint: "Tên tệp hình chọn cùng lúc khi nhập (vd. bien-01.svg) hoặc đường dẫn media đã có", width: 22 },
  { key: "tags", header: "Nhãn", hint: "Mã hoặc tên nhãn, cách nhau dấu phẩy (vd. Thường gặp, truong-hoc)", width: 22 },
  { key: "difficulty", header: "Độ khó", hint: "1 dễ · 2 vừa · 3 khó (bỏ trống = 2)", width: 9 },
  { key: "key_tile", header: "Mảnh đặc trưng", hint: "Biển 4 mảnh: mảnh chứa ký hiệu đặc trưng (1 trên-trái, 2 trên-phải, 3 dưới-trái, 4 dưới-phải)", width: 12 },
  { key: "article", header: "Điều / Phụ lục", hint: "Vị trí trong QCVN (nếu có)", width: 16 },
  { key: "excerpt", header: "Trích đoạn", hint: "Trích nguyên văn đoạn QCVN 41:2024 về biển này (bắt buộc để duyệt)", width: 40 },
  { key: "url", header: "Đường dẫn văn bản", hint: "https://…", width: 22 },
  { key: "checked_date", header: "Ngày đối chiếu", hint: "Ngày thầy cô đối chiếu văn bản gốc (12/10/2026)", width: 14 },
  { key: "reviewer", header: "Người đối chiếu", hint: "Họ tên thầy cô đối chiếu", width: 18 },
  { key: "status", header: "Trạng thái", hint: "nháp / chờ duyệt (bỏ trống = chờ duyệt)", width: 12 },
  { key: "provisions", header: "Mã căn cứ", hint: "Mã CC-… trong Kho căn cứ, cách nhau dấu phẩy (đã đối chiếu mới duyệt được)", width: 16 },
];

export const QUESTION_COLUMNS: ColumnSpec[] = [
  { key: "ref", header: "Mã câu", hint: "Mã tự đặt (vd. TH-001). Nhập lại cùng mã → cập nhật câu cũ", width: 10 },
  { key: "part", header: "Phần", required: true, hint: "1 biển báo · 2 tình huống · 3 xe ưu tiên · 4 quy tắc an toàn", width: 7 },
  { key: "kind", header: "Dạng câu", required: true, hint: "biển đầy đủ · biển 4 mảnh · tình huống · sắp xếp · ghép · hình an toàn", width: 14 },
  { key: "prompt", header: "Đề", required: true, hint: "Câu hỏi học sinh đọc", width: 40 },
  { key: "opt_a", header: "Đáp án A", hint: "Câu chọn: 2–4 đáp án, điền liền từ A", width: 22 },
  { key: "opt_b", header: "Đáp án B", hint: "", width: 22 },
  { key: "opt_c", header: "Đáp án C", hint: "", width: 22 },
  { key: "opt_d", header: "Đáp án D", hint: "", width: 22 },
  { key: "correct", header: "Đáp án đúng", hint: "A / B / C / D", width: 10 },
  { key: "options_json", header: "Lựa chọn (JSON)", hint: "Chỉ phần 3: [{\"id\":\"x1\",\"text\":\"…\"}] (nên soạn ở dashboard)", width: 20 },
  { key: "answer_json", header: "Đáp án (JSON)", hint: "Chỉ phần 3: {\"levels\":{\"x1\":1}} hoặc {\"pairs\":{\"v1\":\"d1\"}}", width: 20 },
  { key: "explanation", header: "Giải thích", hint: "Giải thích ngắn hiện sau khi trả lời", width: 36 },
  { key: "sign_code", header: "Mã biển", hint: "Phần 1: mã biển đã có trong kho (bỏ trống căn cứ = dùng căn cứ của biển)", width: 10 },
  { key: "media", header: "Hình / video", hint: "Phần 2, 4: tên tệp chọn cùng lúc khi nhập hoặc đường dẫn media đã có", width: 22 },
  { key: "read", header: "Đọc đề", hint: "Giây (5) hoặc phút:giây (0:05). Bỏ trống = 5 giây", width: 9 },
  { key: "answer", header: "Trả lời", hint: "60 · 1:30 · 1,5 phút · 90 giây (5 giây – 3 phút). Bỏ trống = 60", width: 9 },
  { key: "max_points", header: "Điểm tối đa", hint: "10–1000 (bỏ trống = 100)", width: 10 },
  { key: "min_points", header: "Điểm sàn", hint: "Điểm thấp nhất khi trả lời đúng (bỏ trống = 0)", width: 9 },
  { key: "piece_sec", header: "Giây mỗi mảnh", hint: "Biển 4 mảnh: mở thêm 1 mảnh mỗi … giây (bỏ trống = 10)", width: 10 },
  { key: "difficulty", header: "Độ khó", hint: "1 dễ · 2 vừa · 3 khó", width: 8 },
  { key: "tags", header: "Nhãn", hint: "Mã hoặc tên nhãn, cách nhau dấu phẩy", width: 18 },
  { key: "basis_type", header: "Loại căn cứ", hint: "luật · khuyến cáo · kỹ năng an toàn", width: 12 },
  { key: "document", header: "Văn bản", hint: "Tên văn bản (Luật 36/2024/QH15, bộ 600 câu…)", width: 22 },
  { key: "article", header: "Điều", hint: "Điều (luật)", width: 9 },
  { key: "clause", header: "Khoản", hint: "Khoản, điểm", width: 9 },
  { key: "q600", header: "Câu số (bộ 600)", hint: "Số câu trong bộ 600 câu (1–600)", width: 9 },
  { key: "excerpt", header: "Trích đoạn", hint: "Trích nguyên văn (bắt buộc với căn cứ luật)", width: 36 },
  { key: "url", header: "Đường dẫn văn bản", hint: "https://…", width: 22 },
  { key: "issuer", header: "Cơ quan ban hành", hint: "Với khuyến cáo chính thức (vd. Cục CSGT)", width: 18 },
  { key: "checked_date", header: "Ngày đối chiếu", hint: "12/10/2026", width: 12 },
  { key: "reviewer", header: "Người đối chiếu", hint: "Họ tên thầy cô đối chiếu", width: 16 },
  { key: "status", header: "Trạng thái", hint: "nháp / chờ duyệt (bỏ trống = chờ duyệt)", width: 12 },
  { key: "provisions", header: "Mã căn cứ", hint: "Mã CC-… trong Kho căn cứ, cách nhau dấu phẩy (đã đối chiếu mới duyệt được)", width: 16 },
];

export const columnsFor = (e: ImportEntity) => (e === "sign" ? SIGN_COLUMNS : QUESTION_COLUMNS);

/** Tệp mẫu: dòng tiêu đề + dòng gợi ý (bắt đầu bằng ↳, tự bỏ qua khi nhập). */
export function templateTable(entity: ImportEntity): { header: string[]; hint: string[]; widths: number[] } {
  const cols = columnsFor(entity);
  return {
    header: cols.map((c) => (c.required ? `${c.header} (*)` : c.header)),
    hint: cols.map((c, i) => (i === 0 ? `${HINT_MARK} ${c.hint}` : c.hint)),
    widths: cols.map((c) => c.width ?? 14),
  };
}

const keyOf = (s: string) =>
  foldVi(s)
    .replace(/\(\*\)|\*/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

// ---------------------------------------------------------------------------------------------------------------
// Đọc từng loại ô
// ---------------------------------------------------------------------------------------------------------------

/** "60" · "60s" · "90 giây" · "1:30" · "1p30" · "1,5 phút" · "2 phut" · "2m" → số giây (null nếu không đọc được). */
export function parseDurationSec(raw: string): number | null {
  const s = foldVi(raw).replace(/,/g, ".").replace(/\s+/g, "");
  if (s === "") return null;
  let m = s.match(/^(\d+):(\d{1,2})$/);
  if (m) return Number(m[2]) < 60 ? Number(m[1]) * 60 + Number(m[2]) : null;
  m = s.match(/^(\d+(?:\.\d+)?)(?:p|ph|phut|m|min|minute|minutes)(?:(\d{1,2})(?:s|giay|sec)?)?$/);
  if (m) {
    const total = Number(m[1]) * 60 + (m[2] ? Number(m[2]) : 0);
    return Number.isInteger(total) ? total : null;
  }
  m = s.match(/^(\d+)(?:s|giay|sec|seconds?)?$/);
  return m ? Number(m[1]) : null;
}

/** "2026-10-12" · "12/10/2026" · "12-10-2026" · số ngày của Excel (46307) → "YYYY-MM-DD". */
export function parseDateIso(raw: string): string | null {
  const s = raw.trim();
  if (s === "") return null;
  let y: number, mo: number, d: number;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  else if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/))) [d, mo, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
  else if ((m = s.match(/^(\d{5})(?:\.\d+)?$/))) {
    const date = new Date(Date.UTC(1899, 11, 30) + Number(m[1]) * 86_400_000);
    return date.toISOString().slice(0, 10);
  } else return null;
  const date = new Date(Date.UTC(y, mo - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}

export function parseDifficulty(raw: string): 1 | 2 | 3 | null {
  const k = keyOf(raw);
  if (k === "1" || k === "de") return 1;
  if (k === "2" || k === "vua" || k === "trung_binh") return 2;
  if (k === "3" || k === "kho") return 3;
  return null;
}

export function parseStatus(raw: string): Extract<BankStatus, "draft" | "pending"> | null {
  const k = keyOf(raw);
  if (k === "" || k === "cho_duyet" || k === "pending") return "pending";
  if (k === "nhap" || k === "draft" || k === "ban_nhap") return "draft";
  return null;
}

const KIND_ALIASES: Record<string, ContestKind> = {
  bien_day_du: "sign_full", bien_du: "sign_full", sign_full: "sign_full",
  bien_4_manh: "sign_puzzle", bien_bon_manh: "sign_puzzle", sign_puzzle: "sign_puzzle",
  tinh_huong: "situation", tinh_huong_video_hinh: "situation", situation: "situation",
  sap_xep: "priority_order", sap_xep_thu_tu: "priority_order", sap_xep_thu_tu_uu_tien: "priority_order", priority_order: "priority_order",
  ghep: "priority_match", ghep_chuc_nang: "priority_match", ghep_xe_chuc_nang: "priority_match", priority_match: "priority_match",
  hinh_an_toan: "safety_image", hinh_anh_quy_tac_an_toan: "safety_image", quy_tac_an_toan: "safety_image", safety_image: "safety_image",
};
export const parseKind = (raw: string): ContestKind | null => KIND_ALIASES[keyOf(raw)] ?? null;

export function parseBasisType(raw: string): "law" | "official_advice" | "safety_skill" | null {
  const k = keyOf(raw);
  if (["luat", "law", "van_ban_phap_luat", "phap_luat"].includes(k)) return "law";
  if (["khuyen_cao", "official_advice", "khuyen_cao_chinh_thuc"].includes(k)) return "official_advice";
  if (["ky_nang", "ky_nang_an_toan", "safety_skill"].includes(k)) return "safety_skill";
  return null;
}

/** Nhãn ghi bằng mã (truong-hoc) hoặc tên (Khu vực trường học), không phân biệt dấu / hoa thường. */
export function parseTags(raw: string, tags: readonly { slug: string; label: string }[]): { slugs: string[]; unknown: string[] } {
  const slugs: string[] = [];
  const unknown: string[] = [];
  for (const part of raw.split(/[,;\n]/).map((p) => p.trim()).filter(Boolean)) {
    const t = tags.find((x) => x.slug === part.toLowerCase() || foldVi(x.label) === foldVi(part));
    if (!t) unknown.push(part);
    else if (!slugs.includes(t.slug)) slugs.push(t.slug);
  }
  return { slugs, unknown };
}

const looksLikeStoredPath = (s: string) => /^(media|contest)\/[A-Za-z0-9/_.-]+$/.test(s);

// ---------------------------------------------------------------------------------------------------------------
// Chuẩn bị dữ liệu gửi lên
// ---------------------------------------------------------------------------------------------------------------

export interface ImportContext {
  tags: readonly { slug: string; label: string }[];
  /** Tên các tệp hình / video người dùng chọn kèm. */
  files: readonly string[];
}

export interface PreparedRow {
  /** Số dòng trong Excel (dòng tiêu đề là 1). */
  line: number;
  data: Record<string, unknown>;
  /** Tệp cần tải lên trước khi ghi (tên khớp một tệp đã chọn). */
  file?: string;
  fileField?: "image_media_id" | "media_id";
  errors: string[];
}

export interface PreparedImport {
  rows: PreparedRow[];
  headerErrors: string[];
  /** Cột trong tệp không dùng tới (thông báo cho người nhập). */
  unknownColumns: string[];
}

function clean(obj: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== ""));
}

export function prepareImport(entity: ImportEntity, table: readonly (readonly string[])[], ctx: ImportContext): PreparedImport {
  const specs = columnsFor(entity);
  const header = table[0] ?? [];
  const index: Record<string, number> = {};
  const unknownColumns: string[] = [];
  header.forEach((h, i) => {
    const k = keyOf(h);
    if (!k) return;
    const spec = specs.find((s) => keyOf(s.header) === k || keyOf(s.key) === k);
    if (spec && !(spec.key in index)) index[spec.key] = i;
    else unknownColumns.push(h);
  });
  const headerErrors = specs.filter((s) => s.required && !(s.key in index)).map((s) => `Thiếu cột “${s.header}”.`);
  if (headerErrors.length > 0) return { rows: [], headerErrors, unknownColumns };

  const rows: PreparedRow[] = [];
  const fileNames = new Map(ctx.files.map((f) => [f.toLowerCase(), f]));
  table.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const get = (k: string) => (k in index ? (cells[index[k]] ?? "").toString().trim() : "");
    if (cells.every((c) => c.trim() === "")) return;
    if (get(specs[0].key).startsWith(HINT_MARK) || (cells[0] ?? "").trim().startsWith(HINT_MARK)) return;
    const errors: string[] = [];
    const row: PreparedRow = { line, data: {}, errors };

    const status = parseStatus(get("status"));
    if (!status) errors.push("Trạng thái chỉ nhận “nháp” hoặc “chờ duyệt”.");
    let difficulty: number | undefined;
    if (get("difficulty")) {
      const d = parseDifficulty(get("difficulty"));
      if (d === null) errors.push("Độ khó chỉ nhận 1, 2, 3 (dễ, vừa, khó).");
      else difficulty = d;
    }
    const tagParse = parseTags(get("tags"), ctx.tags);
    if (tagParse.unknown.length > 0) errors.push(`Nhãn chưa có: ${tagParse.unknown.join(", ")} (thêm ở mục Nhãn trước).`);
    let checkedDate: string | undefined;
    if (get("checked_date")) {
      const d = parseDateIso(get("checked_date"));
      if (!d) errors.push("Ngày đối chiếu chưa đúng (vd. 12/10/2026).");
      else checkedDate = d;
    }
    const url = get("url");
    if (url && !/^https:\/\/\S+$/.test(url)) errors.push("Đường dẫn văn bản phải bắt đầu bằng https://");
    /** Ô "Mã căn cứ": CC-… cách nhau dấu phẩy / chấm phẩy / khoảng trắng → mảng (bỏ trùng); sai dạng → báo lỗi dòng. */
    const provisionCodes = (): string[] | undefined => {
      const raw = get("provisions");
      if (!raw) return undefined;
      const parts = raw.split(/[,;\s]+/).map((c) => c.trim().toUpperCase());
      const codes = [...new Set(parts.filter(Boolean))];
      if (legalCodesFormatProblem(codes)) errors.push(`Mã căn cứ phải dạng CC-… (tối đa ${LEGAL_MAX_CODES} mã).`);
      return codes;
    };

    /** Ô hình / video: tên tệp đã chọn → tải lên; đường dẫn media đã có → dùng luôn. */
    const mediaRef = (value: string, field: "image_media_id" | "media_id", pathKey: "image_path" | "media_path") => {
      if (!value) return;
      const f = fileNames.get(value.toLowerCase());
      if (f) {
        row.file = f;
        row.fileField = field;
      } else if (looksLikeStoredPath(value)) row.data[pathKey] = value;
      else errors.push(`Chưa chọn tệp “${value}” (chọn cùng lúc các tệp hình / video ghi trong cột).`);
    };

    if (entity === "sign") {
      for (const k of ["code", "group_name", "name", "meaning", "image"]) {
        if (!get(k)) errors.push(`Thiếu “${specs.find((s) => s.key === k)!.header}”.`);
      }
      const code = get("code");
      if (code && !/^[A-Z]{1,3}(\.[0-9A-Z]{1,4}[a-z]?){1,3}$/.test(code)) errors.push("Mã biển sai dạng (ví dụ P.102, W.201a).");
      let keyTile: number | undefined;
      if (get("key_tile")) {
        keyTile = Number(get("key_tile"));
        if (![1, 2, 3, 4].includes(keyTile)) errors.push("Mảnh đặc trưng chỉ nhận 1–4.");
      }
      mediaRef(get("image"), "image_media_id", "image_path");
      row.data = {
        ...row.data,
        ...clean({ code, group_name: get("group_name"), name: get("name"), meaning: get("meaning"), difficulty, key_tile: keyTile }),
        tags: tagParse.slugs,
        status: status ?? "pending",
        // Biển báo: căn cứ luôn là QCVN 41:2024/BGTVT, đúng mã biển
        basis: clean({
          type: "law",
          document: "QCVN 41:2024/BGTVT",
          sign_code: code,
          article: get("article"),
          excerpt: get("excerpt"),
          url,
          checked_date: checkedDate,
          reviewer: get("reviewer"),
          provisions: provisionCodes(),
        }),
      };
      rows.push(row);
      return;
    }

    // ---------------- câu hỏi
    for (const k of ["part", "kind", "prompt"]) if (!get(k)) errors.push(`Thiếu “${specs.find((s) => s.key === k)!.header}”.`);
    const part = Number(get("part"));
    if (get("part") && ![1, 2, 3, 4].includes(part)) errors.push("Phần chỉ nhận 1–4.");
    const kind = get("kind") ? parseKind(get("kind")) : null;
    if (get("kind") && !kind) errors.push("Dạng câu không nhận ra (biển đầy đủ, biển 4 mảnh, tình huống, sắp xếp, ghép, hình an toàn).");

    let options: unknown = [];
    let answer: unknown = {};
    if (kind === "priority_order" || kind === "priority_match") {
      try {
        options = JSON.parse(get("options_json") || "[]");
        answer = JSON.parse(get("answer_json") || "{}");
      } catch {
        errors.push("Lựa chọn / đáp án (JSON) sai cú pháp.");
      }
    } else if (kind) {
      const texts = ["opt_a", "opt_b", "opt_c", "opt_d"].map(get);
      const lastFilled = texts.reduce((n, t, i) => (t ? i : n), -1);
      if (texts.slice(0, lastFilled + 1).some((t) => !t)) errors.push("Đáp án phải điền liền từ A (không bỏ trống ô ở giữa).");
      if (lastFilled < 1) errors.push("Cần ít nhất 2 đáp án (A, B).");
      options = texts.slice(0, lastFilled + 1).map((text, i) => ({ id: "abcd"[i], text }));
      const correct = get("correct").toLowerCase();
      if (!/^[a-d]$/.test(correct) || "abcd".indexOf(correct) > lastFilled) errors.push("Đáp án đúng phải là A, B, C hoặc D trong số đáp án đã điền.");
      answer = { choice: correct };
    }

    const readSec = get("read") ? parseDurationSec(get("read")) : 5;
    if (readSec === null || readSec > 120) errors.push("Thời gian đọc đề chưa đúng (0–120 giây).");
    const answerSec = get("answer") ? parseDurationSec(get("answer")) : 60;
    if (answerSec === null || answerSec < 5 || answerSec > 180) errors.push("Thời gian trả lời chưa đúng (5 giây – 3 phút).");
    const num = (k: string, min: number, max: number, label: string) => {
      if (!get(k)) return undefined;
      const n = Number(get(k).replace(",", "."));
      if (!Number.isInteger(n) || n < min || n > max) {
        errors.push(`${label}: số nguyên ${min}–${max}.`);
        return undefined;
      }
      return n;
    };
    const maxPoints = num("max_points", 10, 1000, "Điểm tối đa");
    const minPoints = num("min_points", 0, 1000, "Điểm sàn");
    const pieceSec = num("piece_sec", 3, 60, "Giây mỗi mảnh");

    // Bộ 600 câu (Cục CSGT – quyết định 15/10/2026): câu biển báo dùng hình trong bộ thay cho mã biển QCVN;
    // câu Phần 4 chỉ có chữ được nhận. Câu khác giữ quy tắc cũ.
    const fromBo600 = /^\d{1,3}$/.test(get("q600"));
    if (part === 1 && !get("sign_code") && !(fromBo600 && kind === "sign_full" && get("media"))) {
      errors.push("Câu phần 1 cần “Mã biển” (hoặc câu bộ 600: “Câu số” + “Hình / video”).");
    }
    if ((part === 2 || (part === 4 && !fromBo600)) && !get("media")) errors.push("Câu phần 2, 4 cần “Hình / video”.");
    mediaRef(get("media"), "media_id", "media_path");

    // Căn cứ: bỏ trống hết (câu biển báo) → dùng căn cứ của biển
    const basisCells = ["basis_type", "document", "article", "clause", "q600", "excerpt", "url", "issuer", "checked_date", "reviewer", "provisions"];
    let basis: Record<string, unknown> = {};
    if (basisCells.some((k) => get(k))) {
      const type = parseBasisType(get("basis_type"));
      if (!type) errors.push("Loại căn cứ: luật, khuyến cáo hoặc kỹ năng an toàn.");
      const q600 = get("q600");
      if (q600 && !/^\d{1,3}$/.test(q600)) errors.push("Câu số (bộ 600) phải là số.");
      basis = clean({
        type: type ?? undefined,
        document: get("document"),
        article: get("article"),
        clause: get("clause"),
        question_no_600: q600 ? Number(q600) : undefined,
        excerpt: get("excerpt"),
        url,
        issuer: get("issuer"),
        checked_date: checkedDate,
        reviewer: get("reviewer"),
        provisions: provisionCodes(),
      });
    }

    row.data = {
      ...row.data,
      ...clean({
        ref: get("ref"),
        part: part || undefined,
        kind: kind ?? undefined,
        prompt: get("prompt"),
        explanation: get("explanation"),
        sign_code: get("sign_code"),
        read_sec: readSec ?? undefined,
        answer_sec: answerSec ?? undefined,
        max_points: maxPoints,
        min_points: minPoints,
        piece_sec: pieceSec,
        difficulty,
      }),
      options,
      answer,
      tags: tagParse.slugs,
      basis,
      status: status ?? "pending",
    };
    rows.push(row);
  });
  return { rows, headerErrors, unknownColumns };
}

export const isPart = (n: number): n is ContestPart => n === 1 || n === 2 || n === 3 || n === 4;
