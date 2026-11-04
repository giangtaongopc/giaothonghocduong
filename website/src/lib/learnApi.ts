// Quản lý nội dung học tập (migration 042; quyền "contest_bank" + đăng nhập 2 lớp). Máy chủ kiểm lại mọi trường.
import { ApiError, client } from "./api";
import type { LearnItem, LearnKind, LearnRef } from "@/learn/types";

export type LearnAdminItem = LearnItem & { builtin: boolean; published: boolean; edited: boolean; updated_at: string; updated_by_name: string | null };

export interface LearnHistoryRow {
  hid: number;
  action: "create" | "update" | "publish" | "hide" | "delete" | "restore" | "revert" | "reorder";
  ord: number | null;
  data: Record<string, unknown> | null;
  published: boolean | null;
  at: string;
  by_name: string | null;
}

/** Tên trường bị từ chối (learn_invalid:<trường>) → câu dễ hiểu. */
const FIELD: Record<string, string> = {
  no: "số thứ tự trạm",
  name: "tên",
  emoji: "biểu tượng",
  short: "câu giới thiệu",
  recognize: "phần nhận diện",
  recognize_basis: "căn cứ phần nhận diện",
  safe: "phần đi an toàn",
  safe_basis: "căn cứ phần đi an toàn",
  basis: "căn cứ (mã luật / biển không có trong danh mục)",
  pending: "ghi chú chờ văn bản",
  parent: "mục cha (trạm / xe)",
  art: "cảnh vẽ",
  props: "vật trong cảnh",
  props_dup: "vật trong cảnh bị trùng",
  answer: "biển đúng",
  answer_in_options: "biển đúng không được nằm trong phương án nhiễu",
  easy: "2 biển nhiễu mức Dễ",
  easy_dup: "2 biển nhiễu mức Dễ bị trùng",
  hard: "2 biển nhiễu mức Khó",
  hard_dup: "2 biển nhiễu mức Khó bị trùng",
  prompt: "câu hỏi",
  why: "lời giải thích",
  stations: "danh sách trạm",
  stations_dup: "trạm bị trùng trong tuyến",
  group: "nhóm xe",
  model: "mẫu hình xe",
  todo: "việc cần làm",
  todo_law: "căn cứ của việc cần làm",
  law: "căn cứ Luật 36",
  law_dup: "căn cứ Luật 36 bị trùng",
  light: "màu đèn ưu tiên",
  signs: "biển liên quan",
  signs_dup: "biển liên quan bị trùng",
  blindSpot: "trang điểm mù",
  sign: "mã biển",
  vehicles: "danh sách xe (xe phải có; ≥ 1 xe đúng, ≥ 2 xe nhiễu)",
  yes_no_overlap: "một xe vừa bị cấm vừa không bị cấm",
  vehicles_dup: "xe bị trùng",
  color: "màu (#rrggbb)",
  title: "tên mũ",
  items: "mục nhãn",
  items_dup: "mục nhãn bị trùng",
  overrideA: "chữ thay mục a)",
  part: "bộ phận",
  note: "ghi chú",
  id: "mã (chữ không dấu, số, dấu - . : _)",
  ord: "thứ tự",
  size: "dữ liệu quá lớn",
};

function learnError(error: { code?: string; message: string }, fallback: string): ApiError {
  const m = error.message;
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 042).", "needs_migration");
  if (m.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (m.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Kho đề thi đấu” để sửa nội dung.", "forbidden");
  if (m.includes("learn_exists")) return new ApiError("Mã này đã có – đặt mã khác.", "exists");
  if (m.includes("learn_in_use"))
    return new ApiError("Mục đang được dùng (trạm có câu hỏi / nằm trong tuyến; xe nằm trong bảng biển – xe) – gỡ ra trước rồi xoá.", "in_use");
  if (m.includes("learn_fixed")) return new ApiError("Bộ phận bóc tách gắn với hình 3D trong code – chỉ sửa chữ, không thêm được.", "invalid");
  if (m.includes("learn_not_found")) return new ApiError("Không tìm thấy mục (có thể đã bị xoá).", "not_found");
  const f = m.match(/learn_invalid:([A-Za-z_]+)/);
  if (f) return new ApiError(`Dữ liệu chưa hợp lệ: ${FIELD[f[1]] ?? f[1]}.`, "invalid");
  return new ApiError(fallback, "admin_failed");
}

export async function adminLearnItems(kind: LearnKind): Promise<LearnAdminItem[]> {
  const { data, error } = await client().rpc("admin_learn_items", { p_kind: kind });
  if (error) throw learnError(error, "Không tải được danh sách.");
  return (data ?? []) as LearnAdminItem[];
}

export async function adminLearnRefs(): Promise<LearnRef[]> {
  const { data, error } = await client().rpc("admin_learn_refs");
  if (error) throw learnError(error, "Không tải được danh mục mã.");
  return (data ?? []) as LearnRef[];
}

export async function adminLearnSave(item: LearnItem, isNew: boolean): Promise<void> {
  const { error } = await client().rpc("admin_learn_save", {
    p_kind: item.kind,
    p_id: item.id,
    p_parent: item.parent,
    p_ord: item.ord,
    p_data: item.data,
    p_new: isNew,
  });
  if (error) throw learnError(error, "Không lưu được.");
}

export async function adminLearnPublish(kind: LearnKind, id: string, published: boolean): Promise<void> {
  const { error } = await client().rpc("admin_learn_publish", { p_kind: kind, p_id: id, p_published: published });
  if (error) throw learnError(error, "Không đổi được trạng thái.");
}

/** 'deleted': xoá hẳn; 'hidden': mục có sẵn → chỉ ẩn (khôi phục được). */
export async function adminLearnDelete(kind: LearnKind, id: string): Promise<"deleted" | "hidden"> {
  const { data, error } = await client().rpc("admin_learn_delete", { p_kind: kind, p_id: id });
  if (error) throw learnError(error, "Không xoá được.");
  return data as "deleted" | "hidden";
}

export async function adminLearnRestore(kind: LearnKind, id: string): Promise<void> {
  const { error } = await client().rpc("admin_learn_restore", { p_kind: kind, p_id: id });
  if (error) throw learnError(error, "Không khôi phục được.");
}

export async function adminLearnHistory(kind: LearnKind, id: string): Promise<LearnHistoryRow[]> {
  const { data, error } = await client().rpc("admin_learn_history", { p_kind: kind, p_id: id });
  if (error) throw learnError(error, "Không tải được lịch sử.");
  return (data ?? []) as LearnHistoryRow[];
}

export async function adminLearnRevert(hid: number): Promise<void> {
  const { error } = await client().rpc("admin_learn_revert", { p_hid: hid });
  if (error) throw learnError(error, "Không quay về được bản này.");
}

export async function adminLearnReorder(kind: LearnKind, parent: string | null, ids: string[]): Promise<void> {
  const { error } = await client().rpc("admin_learn_reorder", { p_kind: kind, p_parent: parent, p_ids: ids });
  if (error) throw learnError(error, "Không sắp lại được thứ tự.");
}
