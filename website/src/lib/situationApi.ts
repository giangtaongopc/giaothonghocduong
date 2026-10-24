// Tình huống trên đường – lưu kết quả theo tài khoản + thống kê (migration 031).
// SECURITY: chỉ gửi mã tình huống, mã lựa chọn, lần chọn thứ mấy; máy chủ tự tra kết quả trong danh mục (không tin
// trình duyệt), kiểm tra đăng nhập + quyền lưu điểm, giới hạn tần suất. Khách không lưu.
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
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
