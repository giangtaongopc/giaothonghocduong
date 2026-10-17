// Gọi máy chủ cho kho nội dung CHẾ ĐỘ THI ĐẤU (dashboard quản trị) – migration 012, 013 + Edge Function contest-media.
// SECURITY: giao diện chỉ ẩn/hiện; mọi hàm SQL tự kiểm tra quyền (contest_bank / contest_review / audit_log)
// VÀ phiên đăng nhập 2 lớp (aal2). Thiếu 2 lớp → ApiError code "mfa_required" để giao diện hỏi mã xác thực.

import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { ApiError } from "./api";
import type { ContestBasis } from "./contestBasis";
import type {
  BankStatus,
  ContestAnswer,
  ContestKind,
  ContestPart,
  ItemPayload,
  MediaRef,
  MediaSource,
  OptionItem,
} from "@/contest/types";

function client() {
  if (!supabase) throw new ApiError("Chưa kết nối máy chủ (chế độ demo).", "demo_mode");
  return supabase;
}

const MESSAGES: [string, string, string][] = [
  ["mfa_required", "mfa_required", "Cần nhập mã xác thực 2 lớp để mở kho đề."],
  ["not admin", "forbidden", "Tài khoản chưa được bật quyền kho đề / duyệt nội dung."],
  ["contest_conflict", "conflict", "Mục này vừa được người khác sửa. Tải lại để xem bản mới rồi sửa tiếp."],
  ["contest_tag_in_use", "in_use", "Nhãn đang được dùng – bỏ nhãn khỏi các câu / biển trước khi xoá."],
  ["contest_tag_slug_locked", "invalid", "Không đổi được mã nhãn (chỉ đổi tên hiển thị)."],
  ["contest_unknown_tag", "invalid", "Có nhãn chưa có trong danh sách nhãn."],
  ["contest_media_not_deletable", "invalid", "Chỉ xoá được media chưa duyệt."],
  ["contest_status_invalid", "invalid", "Tạo mới chỉ được ở trạng thái nháp hoặc chờ duyệt."],
  ["contest_sign_not_found", "invalid", "Không tìm thấy biển có mã này trong kho."],
  ["contest_media_not_found", "invalid", "Không tìm thấy hình / video theo đường dẫn."],
  ["contest_import_size", "invalid", "Mỗi lần nhập 1–500 dòng."],
  ["contest_puzzle_source", "invalid", "Chỉ làm câu 4 mảnh từ câu biển báo một biển của bộ 600 câu."],
  ["contest_puzzle_tiles", "invalid", "Cần đúng 4 mảnh khác nhau (2 mảnh giống hệt nhau – hình có phần trống đối xứng?)."],
  ["duplicate key", "duplicate", "Mã đã tồn tại (mã biển / mã câu / nhãn trùng)."],
  ["foreign key", "in_use", "Mục đang được dùng ở nơi khác."],
  ["check constraint", "invalid", "Dữ liệu chưa hợp lệ (độ dài, ký tự < >, hoặc số ngoài khoảng cho phép)."],
];

export function contestError(error: { message: string; code?: string }): ApiError {
  if (error.code === "PGRST202" || error.code === "PGRST205" || error.code === "42883" || error.code === "42P01") {
    return new ApiError("Máy chủ chưa được cập nhật: cần chạy migration 012, 013 trong Supabase → SQL Editor.", "needs_migration");
  }
  const hit = MESSAGES.find(([k]) => error.message.includes(k));
  return hit ? new ApiError(hit[2], hit[1]) : new ApiError("Thao tác chưa thành công, thử lại sau.", "contest_failed");
}

/** Sự kiện báo kho đề vừa đổi (thêm / sửa / duyệt / xoá) → ô đếm đầu trang /admin/kho-de tải lại. */
export const BANK_CHANGED = "contest-bank-changed";
const MUTATING = new Set(["admin_contest_save_sign", "admin_contest_save_question", "admin_contest_set_status", "admin_contest_update_media", "admin_contest_import"]);

function bankChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(BANK_CHANGED));
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw contestError(error);
  if (MUTATING.has(fn) && args?.p_dry_run !== true) bankChanged();
  return data as T;
}

// ---------------------------------------------------------------------------------------------------------------
// Quyền
// ---------------------------------------------------------------------------------------------------------------
export interface ContestAdminAccess {
  aal2: boolean;
  can_bank: boolean;
  can_review: boolean;
  can_audit: boolean;
}

export async function getContestAccess(): Promise<ContestAdminAccess> {
  const rows = await rpc<ContestAdminAccess[]>("contest_my_admin");
  return rows[0] ?? { aal2: false, can_bank: false, can_review: false, can_audit: false };
}

// ---------------------------------------------------------------------------------------------------------------
// Nhãn
// ---------------------------------------------------------------------------------------------------------------
export interface BankTag {
  slug: string;
  label: string;
  is_area: boolean;
  sort_order: number;
  questions: number;
  signs: number;
}

export const listTags = () => rpc<BankTag[]>("admin_contest_tags");
export const saveTag = (t: Pick<BankTag, "slug" | "label" | "is_area" | "sort_order">) =>
  rpc<void>("admin_contest_save_tag", { p_slug: t.slug, p_label: t.label, p_is_area: t.is_area, p_sort: t.sort_order });
export const deleteTag = (slug: string) => rpc<void>("admin_contest_delete_tag", { p_slug: slug });

// ---------------------------------------------------------------------------------------------------------------
// Media
// ---------------------------------------------------------------------------------------------------------------
export interface MediaPermission {
  document: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface BankMedia {
  id: string;
  kind: "image" | "video";
  storage: "bundle" | "r2";
  path: string;
  mime: string;
  bytes: number | null;
  width: number | null;
  height: number | null;
  duration_ms: number | null;
  source: MediaSource;
  privacy_checked: boolean;
  permission: MediaPermission | null;
  title: string | null;
  status: BankStatus;
  version: number;
  created_at: string;
  created_by_name: string | null;
  updated_at: string;
  used_by: number;
  problems: string[];
}

export const listMedia = (f: { id?: string; kind?: string; status?: string; search?: string } = {}) =>
  rpc<BankMedia[]>("admin_contest_media", { p_id: f.id ?? null, p_kind: f.kind ?? null, p_status: f.status ?? null, p_search: f.search || null });

export const updateMedia = (id: string, version: number, patch: Partial<Pick<BankMedia, "title" | "source" | "privacy_checked" | "permission" | "duration_ms">>) =>
  rpc<number>("admin_contest_update_media", { p_id: id, p_version: version, p: patch });

const UPLOAD_ERRORS: Record<string, string> = {
  mfa_required: "Cần nhập mã xác thực 2 lớp.",
  forbidden: "Tài khoản chưa được bật quyền kho đề.",
  too_large: "Tệp quá lớn (ảnh ≤ 2 MB, SVG ≤ 300 KB, video ≤ 4 MB).",
  storage_not_configured: "Máy chủ chưa cấu hình kho lưu trữ R2 (thiếu R2_* trong secrets của Edge Function).",
  storage_failed: "Không lưu được tệp lên R2, thử lại sau.",
  // Lỗi cấu hình R2 – sửa secret ở Supabase → Edge Functions → Secrets (không cần deploy lại)
  r2_unreachable: "Không kết nối được R2 – kiểm tra R2_ACCOUNT_ID (Mã tài khoản, 32 ký tự).",
  r2_InvalidAccessKeyId: "R2 không nhận khoá – kiểm tra R2_ACCESS_KEY_ID (ID khoá truy cập, không phải dòng \"Token value\").",
  r2_SignatureDoesNotMatch: "R2 báo sai chữ ký – kiểm tra R2_SECRET_ACCESS_KEY (Khoá truy cập bí mật) và R2_ACCESS_KEY_ID.",
  r2_NoSuchBucket: "R2 không có bucket này – kiểm tra R2_BUCKET đúng tên bucket.",
  r2_InvalidBucketName: "Tên bucket không hợp lệ – kiểm tra R2_BUCKET.",
  r2_AccessDenied: "Token R2 không có quyền ghi – tạo token \"Đọc và ghi đối tượng\" cho đúng bucket.",
  r2_Unauthorized: "R2 từ chối khoá – kiểm tra R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY và R2_ACCOUNT_ID.",
  r2_InvalidArgument: "R2 báo khoá sai định dạng – kiểm tra R2_ACCESS_KEY_ID (32 ký tự) và R2_ACCOUNT_ID.",
  in_use: "Media đang được dùng – không xoá được.",
  not_deletable: "Chỉ xoá được media chưa duyệt.",
  unsupported_type: "Loại tệp không nhận (chỉ JPG, PNG, WebP, SVG, MP4, WebM).",
  image_too_big: "Ảnh lớn hơn 4096 điểm ảnh mỗi chiều.",
  image_size_unknown: "Không đọc được kích thước ảnh – tệp có thể bị hỏng.",
  svg_encoding: "SVG phải lưu mã hoá UTF-8.",
  svg_not_svg: "Tệp không phải SVG.",
  svg_doctype: "SVG có khai báo DOCTYPE/ENTITY – xuất lại SVG thuần.",
  svg_stylesheet: "SVG gọi tệp CSS bên ngoài – không nhận.",
  svg_element: "SVG có script, ảnh nhúng hoặc phần tử không an toàn – xuất lại SVG chỉ có hình vẽ.",
  svg_event: "SVG có mã chạy sự kiện (on…) – không nhận.",
  svg_scheme: "SVG có đường dẫn javascript: / data: – không nhận.",
  svg_external_link: "SVG liên kết ra ngoài – không nhận.",
  svg_external_url: "SVG dùng url() ra ngoài – không nhận.",
  svg_css: "SVG có CSS @import / expression – không nhận.",
  svg_animate_href: "SVG có hiệu ứng đổi liên kết – không nhận.",
  mp4_structure: "Tệp MP4 hỏng hoặc không đúng cấu trúc.",
  mp4_no_moov: "Tệp MP4 thiếu phần mô tả phim – xuất lại video.",
  mp4_too_large: "Tệp MP4 quá lớn.",
  jpeg_structure: "Tệp JPG hỏng.",
  png_structure: "Tệp PNG hỏng.",
  webp_structure: "Tệp WebP hỏng.",
};

async function functionError(error: unknown): Promise<ApiError> {
  let code = "server_error";
  if (error instanceof FunctionsHttpError) {
    try {
      const body = (await error.context.json()) as { error?: string; reason?: string };
      code = body.reason ?? body.error ?? code;
    } catch {
      /* giữ server_error */
    }
  }
  return new ApiError(UPLOAD_ERRORS[code] ?? "Thao tác với tệp chưa thành công, thử lại sau.", code);
}

export interface UploadMeta {
  source: MediaSource;
  title?: string;
  privacy_checked?: boolean;
  permission?: MediaPermission;
  duration_ms?: number;
}

/** Tải tệp lên kho (Edge Function làm sạch EXIF / SVG, lưu R2). Cùng tệp đã có → trả về media cũ (duplicate). */
export async function uploadMedia(file: Blob, name: string, meta: UploadMeta): Promise<{ media: BankMedia; duplicate: boolean }> {
  const form = new FormData();
  form.append("file", file, name);
  form.append("meta", JSON.stringify(meta));
  const { data, error } = await client().functions.invoke("contest-media", { body: form });
  if (error) throw await functionError(error);
  bankChanged();
  return data as { media: BankMedia; duplicate: boolean };
}

export async function signMedia(ids: string[]): Promise<Record<string, string>> {
  if (ids.length === 0) return {};
  const { data, error } = await client().functions.invoke("contest-media", { body: { action: "sign", ids } });
  if (error) throw await functionError(error);
  return (data as { urls: Record<string, string> }).urls;
}

export async function deleteMedia(id: string): Promise<void> {
  const { error } = await client().functions.invoke("contest-media", { body: { action: "delete", id } });
  if (error) throw await functionError(error);
  bankChanged();
}

// ---------------------------------------------------------------------------------------------------------------
// Biển báo
// ---------------------------------------------------------------------------------------------------------------
export interface BankSign {
  id: string;
  code: string;
  group_name: string;
  name: string;
  meaning: string;
  image_media_id: string | null;
  image: MediaRef | null;
  tiles_media_ids: string[] | null;
  key_tile: number | null;
  tags: string[];
  difficulty: number;
  basis: Partial<ContestBasis>;
  status: BankStatus;
  version: number;
  updated_at: string;
  updated_by_name: string | null;
  used_by: number;
  problems: string[];
}

export const listSigns = (f: { id?: string; status?: string; search?: string } = {}) =>
  rpc<BankSign[]>("admin_contest_signs", { p_id: f.id ?? null, p_status: f.status ?? null, p_search: f.search || null });

export type SignInput = Partial<Pick<BankSign, "id" | "version" | "tiles_media_ids" | "key_tile" | "status">> &
  Pick<BankSign, "code" | "group_name" | "name" | "meaning" | "image_media_id" | "tags" | "difficulty" | "basis">;

export async function saveSign(input: SignInput): Promise<{ id: string; version: number }> {
  const rows = await rpc<{ id: string; version: number }[]>("admin_contest_save_sign", { p: input });
  return rows[0];
}

// ---------------------------------------------------------------------------------------------------------------
// Câu hỏi
// ---------------------------------------------------------------------------------------------------------------
export interface BankQuestion {
  id: string;
  ref: string | null;
  part: ContestPart;
  kind: ContestKind;
  prompt: string;
  options: OptionItem[];
  answer: ContestAnswer;
  explanation: string | null;
  media_id: string | null;
  media: MediaRef | null;
  sign_id: string | null;
  sign_code: string | null;
  read_sec: number;
  answer_sec: number;
  max_points: number;
  min_points: number;
  piece_sec: number | null;
  difficulty: number;
  tags: string[];
  /** Căn cứ đang có hiệu lực (câu biển báo để trống → căn cứ của biển). */
  basis: Partial<ContestBasis>;
  inherited_basis: boolean;
  status: BankStatus;
  version: number;
  updated_at: string;
  updated_by_name: string | null;
  used_in_sets: number;
  problems: string[];
}

export const listQuestions = (f: { id?: string; part?: number; status?: string; tag?: string; search?: string } = {}) =>
  rpc<BankQuestion[]>("admin_contest_questions", {
    p_id: f.id ?? null,
    p_part: f.part ?? null,
    p_status: f.status ?? null,
    p_tag: f.tag ?? null,
    p_search: f.search || null,
  });

export type QuestionInput = Partial<Pick<BankQuestion, "id" | "version" | "status" | "piece_sec">> &
  Pick<BankQuestion, "ref" | "part" | "kind" | "prompt" | "options" | "answer" | "explanation" | "media_id" | "sign_id" |
    "read_sec" | "answer_sec" | "max_points" | "min_points" | "difficulty" | "tags" | "basis">;

export async function saveQuestion(input: QuestionInput): Promise<{ id: string; version: number }> {
  const rows = await rpc<{ id: string; version: number }[]>("admin_contest_save_question", { p: input });
  return rows[0];
}

export const previewQuestion = (id: string) => rpc<ItemPayload>("admin_contest_preview", { p_id: id });

// ---------------------------------------------------------------------------------------------------------------
// Trạng thái, lịch sử, quét căn cứ, import
// ---------------------------------------------------------------------------------------------------------------
export type BankEntity = "question" | "sign" | "media";

export interface StatusResult {
  id: string;
  ok: boolean;
  problems: string[];
}

export const setStatus = (entity: BankEntity, ids: string[], status: BankStatus, reason?: string) =>
  rpc<StatusResult[]>("admin_contest_set_status", { p_entity: entity, p_ids: ids, p_status: status, p_reason: reason ?? null });

export interface Revision {
  id: number;
  version: number | null;
  action: "insert" | "update" | "delete";
  changed_at: string;
  changed_by_name: string;
  changes: Record<string, unknown>;
}

export const listRevisions = (entity: BankEntity | "tag", id: string) => rpc<Revision[]>("admin_contest_revisions", { p_entity: entity, p_id: id });

export interface ScanRow {
  entity: BankEntity;
  id: string;
  label: string;
  status: BankStatus;
  problems: string[];
}
export const scanBank = () => rpc<ScanRow[]>("admin_contest_scan");

export interface CountRow {
  entity: BankEntity;
  part: number | null;
  status: BankStatus;
  n: number;
}
export const bankCounts = () => rpc<CountRow[]>("admin_contest_counts");

export interface ImportResult {
  ok: boolean;
  dry_run: boolean;
  committed: boolean;
  created: number;
  updated: number;
  errors: { row: number; state?: string; constraint?: string | null; message?: string }[];
  warnings: { row: number; problems: string[] }[];
  ids: string[];
}

// ---------------------------------------------------------------------------------------------------------------
// Biển 4 mảnh từ câu một biển của bộ 600 câu (migration 019)
// ---------------------------------------------------------------------------------------------------------------
export interface PuzzleCandidate {
  id: string;
  ref: string | null;
  prompt: string;
  difficulty: number;
  options: OptionItem[];
  media: MediaRef | null;
  media_title: string | null;
  puzzle: { id: string; status: BankStatus; key_tile: number | null } | null;
}
export const puzzleCandidates = () => rpc<PuzzleCandidate[]>("admin_contest_puzzle_candidates");
export const makePuzzle = (from: string, tiles: string[], keyTile: number | null, pieceSec: number) =>
  rpc<{ id: string; ref: string; status: BankStatus; problems: string[] }>("admin_contest_make_puzzle", {
    p_from: from,
    p_tiles: tiles,
    p_key_tile: keyTile,
    p_piece_sec: pieceSec,
  });

export const importRows = (entity: "sign" | "question", rows: Record<string, unknown>[], dryRun: boolean) =>
  rpc<ImportResult>("admin_contest_import", { p_entity: entity, p_rows: rows, p_dry_run: dryRun });

// ---------------------------------------------------------------------------------------------------------------
// Nhật ký hệ thống (quyền audit_log + 2 lớp)
// ---------------------------------------------------------------------------------------------------------------
export interface AuditEvent {
  id: number;
  created_at: string;
  room_id: string | null;
  room_title: string | null;
  actor: string;
  actor_role: string | null;
  action: string;
  target: Record<string, unknown>;
  reason: string | null;
}

export const listAuditEvents = (days: number) => rpc<AuditEvent[]>("admin_contest_events", { p_days: days, p_room: null, p_limit: 1000 });
