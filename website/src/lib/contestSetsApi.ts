// Gọi máy chủ cho BỘ ĐỀ của giáo viên (chế độ thi đấu, migration 014).
// SECURITY: giao diện chỉ ẩn/hiện; mọi hàm SQL tự kiểm tra tài khoản giáo viên / quản trị và chủ bộ đề. Giáo viên chỉ
// thấy câu ĐÃ DUYỆT; danh sách câu không kèm đáp án (chỉ xem trước từng câu mới có).

import { supabase } from "./supabase";
import { ApiError } from "./api";
import type { ContestKind, ContestPart, ItemPayload } from "@/contest/types";
import type { Tx } from "@/i18n/tx";

function client() {
  if (!supabase) throw new ApiError("Chưa kết nối máy chủ (chế độ demo).", "demo_mode");
  return supabase;
}

const MESSAGES: [string, string, string][] = [
  ["not staff", "forbidden", "Tài khoản chưa có quyền giáo viên."],
  ["contest_set_not_found", "not_found", "Không tìm thấy bộ đề (đã xoá, hoặc không phải bộ đề của bạn)."],
  ["contest_conflict", "conflict", "Bộ đề vừa được lưu ở tab / máy khác. Tải lại để xem bản mới rồi sửa tiếp."],
  ["contest_question_not_approved", "not_approved", "Có câu không còn được duyệt (đã ngừng dùng) – gỡ câu đó ra rồi lưu lại."],
  ["contest_question_not_found", "not_found", "Câu hỏi không còn trong kho đã duyệt."],
  ["contest_set_items_question_key", "duplicate", "Một câu bị chọn hai lần trong bộ đề."],
  ["contest_part_mismatch", "invalid", "Câu được xếp sai phần thi."],
  ["contest_tiebreak_kind", "invalid", "Câu hỏi phụ chỉ dùng câu chọn 1 đáp án (biển đầy đủ, tình huống, quy tắc an toàn)."],
  ["contest_unknown_tag", "invalid", "Đặc điểm khu vực không còn trong danh sách nhãn."],
  ["contest_set_size", "invalid", "Bộ đề quá lớn (mỗi phần tối đa 30 câu, câu hỏi phụ tối đa 5)."],
  ["contest_points_invalid", "invalid", "Điểm sàn khi đúng đang lớn hơn điểm tối đa."],
  ["contest_override_invalid", "invalid", "Thời gian / điểm chỉnh chưa hợp lệ."],
  [
    "contest_set_not_ready",
    "not_ready",
    'Chưa đánh dấu "Sẵn sàng" được: bộ đề phải đủ 4 phần, mỗi phần có câu, mọi câu còn được duyệt. Bỏ chọn "Sẵn sàng" để lưu nháp.',
  ],
  ["contest_set_invalid", "invalid", "Dữ liệu bộ đề chưa hợp lệ."],
  ["check constraint", "invalid", "Tên bộ đề 2–120 ký tự, không dùng ký tự < >; thời gian / điểm trong khoảng cho phép."],
  ["out of range", "invalid", "Thời gian / điểm chỉnh quá lớn."],
];

function setsError(error: { message: string; code?: string }): ApiError {
  if (error.code === "PGRST202" || error.code === "42883") {
    return new ApiError("Máy chủ chưa được cập nhật: cần chạy migration 014 (bộ đề) trong Supabase.", "needs_migration");
  }
  const hit = MESSAGES.find(([k]) => error.message.includes(k));
  return hit ? new ApiError(hit[2], hit[1]) : new ApiError("Thao tác chưa thành công, thử lại sau.", "contest_failed");
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw setsError(error);
  return data as T;
}

/** 0 = câu hỏi phụ (phân định khi hai đội bằng điểm). */
export type SetPart = 0 | ContestPart;
export const SET_PARTS: SetPart[] = [1, 2, 3, 4, 0];

/** Tóm tắt một câu ĐÃ DUYỆT (không có đáp án) – hàm SQL contest_question_summary. */
export interface QuestionSummary {
  id: string;
  part: ContestPart;
  kind: ContestKind;
  prompt: string;
  difficulty: 1 | 2 | 3;
  tags: string[];
  status: string;
  read_sec: number;
  answer_sec: number;
  max_points: number;
  min_points: number;
  piece_sec: number | null;
  media_kind: "image" | "video" | "sign" | null;
  video_sec: number | null;
  basis_label: string | null;
  /** Chỉ có khi "gợi ý theo khu vực": nhãn khu vực khớp. */
  matched?: string[];
}

/** Phần giáo viên chỉnh cho một câu trong bộ đề (null = theo kho). */
export interface ItemOverrides {
  read_sec: number | null;
  answer_sec: number | null;
  max_points: number | null;
  min_points: number | null;
  piece_sec: number | null;
  piece_mode: "random" | "key_last" | null;
}

export interface SetItem extends ItemOverrides {
  part: SetPart;
  position?: number;
  question_id: string;
  question: QuestionSummary;
}

export type SetStatus = "draft" | "ready";

export interface SetDetail {
  id: string;
  title: string;
  area_tags: string[];
  version: number;
  status: SetStatus;
  created_at: string;
  updated_at: string;
  items: SetItem[];
  problems: string[];
}

export interface SetListRow {
  id: string;
  title: string;
  area_tags: string[];
  version: number;
  status: SetStatus;
  created_at: string;
  updated_at: string;
  parts: Record<"0" | "1" | "2" | "3" | "4", number>;
  problems: string[];
}

export interface TeacherTag {
  slug: string;
  label: string;
  is_area: boolean;
  sort_order: number;
  approved: number;
}

export interface BankCount {
  part: ContestPart;
  difficulty: number;
  n: number;
}

export const listTeacherTags = () => rpc<TeacherTag[]>("contest_teacher_tags");
export const teacherCounts = () => rpc<BankCount[]>("contest_teacher_counts");

export const listApproved = (f: { part?: SetPart | null; tags?: string[]; difficulty?: number | null; search?: string } = {}) =>
  rpc<QuestionSummary[]>("contest_teacher_bank", {
    p_part: f.part ?? null,
    p_tags: f.tags && f.tags.length > 0 ? f.tags : null,
    p_difficulty: f.difficulty ?? null,
    p_search: f.search?.trim() || null,
    p_limit: 300,
  });

export const previewApproved = (questionId: string, over: Partial<ItemOverrides> | null) =>
  rpc<ItemPayload & { piece_mode?: string }>("contest_teacher_preview", { p_question: questionId, p_over: over ?? null });

export const listSets = () => rpc<SetListRow[]>("contest_set_list");
export const getSet = (id: string) => rpc<SetDetail>("contest_set_get", { p_id: id });

export interface SetInput {
  id?: string;
  version?: number;
  title: string;
  area_tags: string[];
  status: SetStatus;
  items: (Partial<ItemOverrides> & { part: SetPart; question_id: string })[];
}

export async function saveSet(input: SetInput): Promise<{ id: string; version: number }> {
  const rows = await rpc<{ id: string; version: number }[]>("contest_set_save", { p: input });
  return rows[0];
}

export const deleteSet = (id: string) => rpc<void>("contest_set_delete", { p_id: id });
export const copySet = (id: string) => rpc<string>("contest_set_copy", { p_id: id });

export const randomQuestions = (part: SetPart, count: number, f: { tags?: string[]; difficulty?: number | null; exclude?: string[] } = {}) =>
  rpc<QuestionSummary[]>("contest_set_random", {
    p_part: part,
    p_count: count,
    p_tags: f.tags && f.tags.length > 0 ? f.tags : null,
    p_difficulty: f.difficulty ?? null,
    p_exclude: f.exclude ?? [],
  });

/** counts: số câu mỗi phần [P1, P2, P3, P4]. */
export const suggestByArea = (areaTags: string[], counts: [number, number, number, number]) =>
  rpc<QuestionSummary[]>("contest_set_suggest", { p_area_tags: areaTags, p_counts: counts });

/** Lời giải thích cho mã lỗi của bộ đề (contest_set_problems). */
/** `tx` dịch câu theo thứ tiếng (mặc định giữ tiếng Việt, chỉ điền {biến}). */
export function setProblemText(
  code: string,
  titleOf: (questionId: string) => string | undefined,
  tx: Tx = (s, v) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v?.[k] ?? "")),
): string {
  const [kind, arg] = code.split(":");
  if (kind === "part_empty") return tx("Phần {n} chưa có câu nào.", { n: arg });
  if (kind === "not_approved") {
    const t = titleOf(arg);
    return t ? tx("Câu đã bị ngừng dùng – gỡ ra khỏi bộ đề: “{title}”.", { title: t }) : tx("Câu đã bị ngừng dùng – gỡ ra khỏi bộ đề.");
  }
  return code;
}
