// "Hành trình đến trường" – lưu sổ lỗi theo tài khoản (migration 070), học sinh xem lịch sử của mình, quản trị xem / xuất.
// SECURITY: máy chủ tự kiểm tra đăng nhập + quyền lưu điểm, mã lỗi, khoảng giá trị và tính lại điểm an toàn từ danh sách lỗi.
// Toạ độ lỗi là mét so với trường trên bản đồ trò chơi (nhà xuất phát do trò chơi chọn ngẫu nhiên, không phải nhà thật).
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import type { MistakeCode } from "@/journey/mistakes";

const r1 = (n: number) => Math.round(n * 10) / 10;

export interface JourneyRunInput {
  map: string;
  kind: "walk" | "bike" | "ebike" | "moto" | "parent" | "bus" | "ride";
  vehicle: "motorbike" | "car" | "bus" | null;
  arrived: boolean;
  startMin: number;
  arriveMin: number;
  playSec: number;
  routeM: number | null;
  selfM: number | null;
  ffM: number | null;
  detours: number;
  mistakes: { code: MistakeCode; t: number; x: number; y: number; vehicleType?: string }[];
}

export interface JourneyMistakeRow {
  code: MistakeCode;
  t: number;
  x: number;
  y: number;
  vehicleType?: string;
}
export interface JourneyRunRow {
  id: string;
  created_at: string;
  map: string;
  kind: JourneyRunInput["kind"];
  vehicle: JourneyRunInput["vehicle"];
  arrived: boolean;
  late: boolean;
  start_min: number;
  arrive_min: number;
  play_sec: number;
  route_m: number | null;
  self_m: number | null;
  ff_m: number | null;
  detours: number;
  safety_score: number;
  mistakes: JourneyMistakeRow[];
}
export type JourneyAdminRow = JourneyRunRow & { user_id: string; display_name: string; class_name: string | null; school_name: string | null };
export interface JourneyMyRuns {
  total: number;
  /** Lượt chưa tới trường (thua: va chạm / vùng mù) – có từ migration 072. */
  failed?: number;
  on_time: number;
  best: number | null;
  top_mistakes: { code: MistakeCode; times: number }[];
  runs: JourneyRunRow[];
}
/** saved: đã lưu; guest: chưa đăng nhập; not_allowed: tài khoản chưa được lưu điểm; error: mất mạng / máy chủ chưa cập nhật */
export type JourneySaveState = "saved" | "guest" | "not_allowed" | "error";

/** Lưu một lượt (đã tới trường, hoặc thua giữa đường: arrived = false). Gửi lại cùng mã lượt = máy chủ bỏ qua. */
export async function saveJourneyRun(id: string, run: JourneyRunInput): Promise<JourneySaveState> {
  if (!supabase) return "error";
  const n = (v: number | null) => (v === null ? null : r1(v));
  const { data, error } = await supabase.rpc("journey_run_save", {
    p_id: id,
    p_data: {
      ...run,
      startMin: r1(run.startMin),
      arriveMin: r1(run.arriveMin),
      playSec: r1(Math.min(7200, run.playSec)),
      routeM: n(run.routeM),
      selfM: n(run.selfM),
      ffM: n(run.ffM),
      detours: Math.min(100, run.detours),
      mistakes: run.mistakes.slice(0, 200).map((m) => ({
        code: m.code,
        t: r1(Math.min(7200, m.t)),
        x: Math.round(m.x),
        y: Math.round(m.y),
        ...(m.vehicleType ? { vehicleType: m.vehicleType } : {}),
      })),
    },
  });
  if (error) return "error";
  const r = data as { saved: boolean; reason?: "guest" | "not_allowed" } | null;
  return r?.saved ? "saved" : (r?.reason ?? "error");
}

export async function myJourneyRuns(limit = 20): Promise<JourneyMyRuns | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("journey_my_runs", { p_limit: limit });
  if (error) return null;
  return data as JourneyMyRuns | null;
}

export async function adminJourneyRuns(days = 30): Promise<JourneyAdminRow[]> {
  const { data, error } = await client().rpc("admin_journey_runs", { p_days: days });
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 070).", "needs_migration");
    if (error.message.includes("mfa_required")) throw new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
    throw new ApiError("Không tải được sổ lỗi Hành trình đến trường.", "admin_failed");
  }
  return (data ?? []) as JourneyAdminRow[];
}
