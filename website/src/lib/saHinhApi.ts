// Sa hình A1 – GĐ1: gửi số liệu buổi thử ẩn danh (migration 027) + quản trị xem / xuất.
// SECURITY: chỉ số đếm, không tên / tài khoản / dữ liệu cảm biến; máy chủ kiểm tra khoảng giá trị và giới hạn tần suất.
import { ApiError, client } from "./api";
import type { FailReason, TrialStats } from "@/game/sahinh/session";
import type { Fault, FaultCode } from "@/game/sahinh/faults";
import type { DrillId } from "@/game/sahinh/course";
import type { AssistLevel } from "@/game/sahinh/config";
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

// ---- Kết quả theo tài khoản (migration 029): người đã đăng nhập + được lưu điểm; khách vẫn chỉ số liệu ẩn danh ở trên ----

export interface SaResultFault {
  code: FaultCode;
  t: number;
  points: number | null;
}
export interface SaResultRow {
  id: string;
  created_at: string;
  engine: number;
  device: "touch" | "keyboard" | "gamepad";
  drill: DrillId;
  assist_level: AssistLevel;
  score: number;
  passed: boolean;
  completed: boolean;
  fail_reason: FailReason | null;
  duration_sec: number;
  distance_m: number | null;
  route_dev_cm: number | null;
  faults: SaResultFault[];
}
export type SaAdminResultRow = SaResultRow & { user_id: string; display_name: string; class_name: string | null; school_name: string | null };
export interface SaMyResults {
  total: number;
  passed: number;
  best_exam: number | null;
  runs: SaResultRow[];
}
/** saved: đã lưu; guest: chưa đăng nhập; not_allowed: tài khoản chưa được lưu điểm; error: mất mạng / máy chủ chưa cập nhật */
export type SaSaveState = "saved" | "guest" | "not_allowed" | "error";

/** Lưu một lượt vào tài khoản (máy chủ tự kiểm tra đăng nhập + quyền lưu điểm, tính lại điểm từ danh sách lỗi). */
export async function saveSaResult(id: string, stats: TrialStats, faults: Fault[]): Promise<SaSaveState> {
  if (!supabase) return "error";
  const { data, error } = await supabase.rpc("sa_result_save", {
    p_id: id,
    p_data: {
      engine: stats.engine,
      device: stats.device,
      drill: stats.drill,
      assist: stats.assist,
      completed: stats.completed,
      failReason: stats.failReason,
      durationSec: round1(stats.durationSec),
      distanceM: round1(stats.distanceM),
      routeDevCm: round1(stats.routeDevCm),
      faults: faults.slice(0, 60).map((f) => ({ code: f.code, t: round1(f.t), points: f.points })),
    },
  });
  if (error) return "error";
  const r = data as { saved: boolean; reason?: "guest" | "not_allowed" } | null;
  return r?.saved ? "saved" : (r?.reason ?? "error");
}

export async function mySaResults(limit = 30): Promise<SaMyResults | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("sa_my_results", { p_limit: limit });
  if (error) return null;
  return data as SaMyResults | null;
}

export async function adminSaResults(days = 30): Promise<SaAdminResultRow[]> {
  const { data, error } = await client().rpc("admin_sa_results", { p_days: days });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 029).", "needs_migration");
    if (error.message.includes("mfa_required")) throw new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
    throw new ApiError("Không tải được kết quả Sa hình.", "admin_failed");
  }
  return (data ?? []) as SaAdminResultRow[];
}
