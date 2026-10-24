// Tình huống trên đường – lưu kết quả theo tài khoản + thống kê (migration 031).
// SECURITY: chỉ gửi mã tình huống, mã lựa chọn, lần chọn thứ mấy; máy chủ tự tra kết quả trong danh mục (không tin
// trình duyệt), kiểm tra đăng nhập + quyền lưu điểm, giới hạn tần suất. Khách không lưu.
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import type { SitItem } from "@/situations/content";
import type { Outcome } from "@/situations/types";

/** saved: đã lưu; guest: chưa đăng nhập; not_allowed: tài khoản chưa được lưu điểm; error: mất mạng / máy chủ chưa cập nhật */
export type SitSaveState = "saved" | "guest" | "not_allowed" | "error";

export async function saveSituationResult(id: string, situation: string, choice: string, attempt: number): Promise<SitSaveState> {
  if (!supabase) return "error";
  const { data, error } = await supabase.rpc("sit_result_save", { p_id: id, p_situation: situation, p_choice: choice, p_attempt: Math.min(20, Math.max(1, attempt)) });
  if (error) return "error";
  const r = data as { saved: boolean; reason?: "guest" | "not_allowed" } | null;
  return r?.saved ? "saved" : (r?.reason ?? "error");
}

export interface SitMine {
  situation_id: string;
  plays: number;
  ever_safe: boolean;
  first_safe: boolean;
  last_at: string;
}

/** Các tình huống mình đã làm (null: chưa đăng nhập / máy chủ chưa cập nhật). */
export async function mySituationResults(): Promise<SitMine[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("sit_my_results");
  if (error) return null;
  return data as SitMine[] | null;
}

export interface SitGroup {
  situation_id: string;
  choice_id: string;
  outcome: Outcome;
  school_name: string | null;
  picks: number;
  first_picks: number;
  users: number;
}
export interface SitRecent {
  created_at: string;
  situation_id: string;
  choice_id: string;
  outcome: Outcome;
  attempt: number;
  display_name: string;
  class_name: string | null;
  school_name: string | null;
}
export interface SitStats {
  groups: SitGroup[];
  users: number;
  recent: SitRecent[];
}

export async function adminSituationStats(days = 30): Promise<SitStats> {
  const { data, error } = await client().rpc("admin_sit_stats", { p_days: days });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 031).", "needs_migration");
    if (error.message.includes("mfa_required")) throw new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
    throw new ApiError("Không tải được thống kê tình huống.", "admin_failed");
  }
  return data as SitStats;
}

// ---- Quản lý nội dung tình huống (migration 032; quyền "contest_bank" + đăng nhập 2 lớp) ----

export type SitAdminItem = SitItem & { builtin: boolean; published: boolean; updated_at: string; updated_by_name: string | null; results: number };

function contentError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01") return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 032).", "needs_migration");
  if (error.message.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (error.message.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Kho đề thi đấu” để sửa nội dung.", "forbidden");
  if (error.message.includes("sit_item_exists")) return new ApiError("Mã tình huống này đã có – đặt mã khác.", "exists");
  if (error.message.includes("sit_item_invalid")) return new ApiError("Dữ liệu chưa hợp lệ: kiểm tra độ dài các ô, đủ 3 cách xử lý, căn cứ luật.", "invalid");
  return new ApiError(fallback, "admin_failed");
}

export async function adminSitItems(): Promise<SitAdminItem[]> {
  const { data, error } = await client().rpc("admin_sit_items");
  if (error) throw contentError(error, "Không tải được danh sách tình huống.");
  return (data ?? []) as SitAdminItem[];
}

export async function adminSitSave(item: SitItem & { published: boolean }, isNew: boolean): Promise<void> {
  const { error } = await client().rpc("admin_sit_save", { p: item, p_new: isNew });
  if (error) throw contentError(error, "Không lưu được tình huống.");
}

export async function adminSitPublish(id: string, published: boolean): Promise<void> {
  const { error } = await client().rpc("admin_sit_publish", { p_id: id, p_published: published });
  if (error) throw contentError(error, "Không đổi được trạng thái.");
}

/** 'deleted': đã xoá hẳn; 'hidden': tình huống có sẵn / đã có học sinh làm → chỉ ẩn để giữ số liệu. */
export async function adminSitDelete(id: string): Promise<"deleted" | "hidden"> {
  const { data, error } = await client().rpc("admin_sit_delete", { p_id: id });
  if (error) throw contentError(error, "Không xoá được tình huống.");
  return data as "deleted" | "hidden";
}
