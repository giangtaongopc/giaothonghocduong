// Sa hình A1 – GĐ1: gửi số liệu buổi thử ẩn danh (migration 027) + quản trị xem / xuất.
// SECURITY: chỉ số đếm, không tên / tài khoản / dữ liệu cảm biến; máy chủ kiểm tra khoảng giá trị và giới hạn tần suất.
import { ApiError, client } from "./api";
import type { TrialStats } from "@/game/sahinh/session";
import { supabase } from "./supabase";

export type TrialRun = TrialStats & { fpsAvg: number | null; screen: string; tiltUsed: boolean; tiltInverted: boolean };
export interface TrialKeyboard {
  device: "keyboard";
  engine: number;
  kbPassed: string[];
  kbFailed: string[];
  imeDetected: boolean;
  screen: string;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Gửi (hoặc cập nhật) một dòng số liệu. Trả về false nếu chưa lưu được (máy chủ chưa cập nhật / mất mạng) – không chặn người chơi. */
export async function logTrial(id: string, kind: "run" | "keyboard", data: TrialRun | TrialKeyboard): Promise<boolean> {
  if (!supabase) return false;
  const payload =
    kind === "run"
      ? Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === "number" ? round1(v) : v]))
      : data;
  const { error } = await supabase.rpc("sa_trial_log", { p_id: id, p_kind: kind, p_data: payload });
  return !error;
}

export interface SaTrialRow {
  id: string;
  kind: "run" | "keyboard";
  created_at: string;
  device: "touch" | "keyboard" | "gamepad";
  duration_sec: number | null;
  moving_sec: number | null;
  distance_m: number | null;
  max_speed_kmh: number | null;
  one_hand_warnings: number | null;
  one_hand_faults: number | null;
  foot_downs: number | null;
  falls: number | null;
  line_touches: number | null;
  horns: number | null;
  signals: number | null;
  looks: number | null;
  familiar_sec: number | null;
  fps_avg: number | null;
  screen: string | null;
  tilt_used: boolean | null;
  tilt_inverted: boolean | null;
  kb_passed: string[] | null;
  kb_failed: string[] | null;
  ime_detected: boolean | null;
  /** migration 028 */
  engine?: number | null;
  assist_level?: "quen" | "luyen" | "thi" | null;
  drill?: "thang" | "tron" | "so8" | "ca-bai" | null;
  route_dev_cm?: number | null;
  completed?: boolean | null;
}

export async function adminSaTrials(days = 30): Promise<SaTrialRow[]> {
  const { data, error } = await client().rpc("admin_sa_trials", { p_days: days });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 027).", "needs_migration");
    if (error.message.includes("mfa_required")) throw new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
    throw new ApiError("Không tải được số liệu buổi thử.", "admin_failed");
  }
  return (data ?? []) as SaTrialRow[];
}
