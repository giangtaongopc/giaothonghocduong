// Quản trị người dùng + thống kê Chơi nhanh (GĐ-E, migration 026). Mọi hàm cần quyền "users" / "stats" + đăng nhập 2 lớp.
// SECURITY: giao diện chỉ ẩn / hiện; máy chủ kiểm tra quyền + aal2 + ghi nhật ký mọi thao tác.
import { ApiError, client } from "./api";

const MESSAGES: Record<string, string> = {
  mfa_required: "Cần đăng nhập 2 lớp (mã 6 số trên ứng dụng xác thực).",
  "not admin": "Tài khoản chưa được cấp quyền này.",
  reason_invalid: "Ghi lý do 3–300 ký tự, không dùng từ ngữ không phù hợp.",
  user_protected: "Không thao tác được trên quản trị cao nhất hoặc chính mình.",
  user_not_found: "Không tìm thấy người dùng.",
  nickname_invalid: "Biệt danh 2–24 ký tự, không ký tự đặc biệt / từ ngữ không phù hợp.",
  report_not_found: "Báo cáo đã được xử lý.",
  report_invalid: "Trạng thái xử lý không hợp lệ.",
  setting_not_allowed: "Không sửa được mục này ở đây.",
  setting_out_of_range: "Giá trị nằm ngoài khoảng cho phép.",
  stats_invalid: "Khoảng thời gian chưa hợp lệ (tối đa khoảng 2 năm).",
  request_not_found: "Yêu cầu đã được xử lý.",
};

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 026).", "needs_migration");
    const k = Object.keys(MESSAGES).find((x) => error.message.includes(x));
    throw new ApiError(k ? MESSAGES[k] : "Chưa thực hiện được, thử lại sau.", k ?? "admin_failed");
  }
  return data as T;
}

export interface AdminUserRow {
  id: string;
  display_name: string;
  email: string | null;
  login_code: string | null;
  role: string;
  created_at: string;
  avatar_id: string | null;
  province: string | null;
  school: string | null;
  email_verified: string;
  needs_parent: boolean;
  parent_status: string | null;
  can_save: boolean;
  missing: string[];
  locked: boolean;
  locked_reason: string | null;
  rank_hidden: boolean;
  archived: boolean;
  last_answer_at: string | null;
}
export interface AdminUserDetail {
  user: AdminUserRow;
  days: { day: string; points: number; raw_points: number }[];
  answers_by_day: { day: string; answers: number; correct: number }[];
  anomalies: { day: string; kind: string; detail: Record<string, unknown> }[];
  reports: { id: string; reason: string; note: string | null; status: string; created_at: string }[];
  birth_year_requests: { id: string; current_year: number; requested_year: number; reason: string; status: string; created_at: string }[];
  actions: { created_at: string; action: string; reason: string | null; detail: Record<string, unknown>; actor: string | null }[];
}
export interface AdminReport {
  id: string;
  reason: "name" | "cheat" | "other";
  note: string | null;
  status: string;
  created_at: string;
  reported_id: string;
  reported: string;
  reporter: string;
  open_reports: number;
}
export interface AdminSetting {
  key: string;
  label: string;
  min: number;
  max: number;
  unit: string;
  value: number;
  updated_at: string | null;
}
export interface AdminAction {
  id: number;
  created_at: string;
  action: string;
  detail: Record<string, unknown>;
  reason: string | null;
  actor: string | null;
  target: string | null;
  target_id: string | null;
}

export const adminMyAccess = () => rpc<{ aal2: boolean; users: boolean; stats: boolean }>("admin_my_access");
export const searchUsers = (q: string) => rpc<AdminUserRow[]>("admin_users_search", { p_q: q, p_limit: 50 });
export const userDetail = (id: string) => rpc<AdminUserDetail>("admin_user_detail", { p_user: id });
export const lockUser = (id: string, locked: boolean, reason: string) =>
  rpc<AdminUserRow>("admin_user_lock", { p_user: id, p_locked: locked, p_reason: reason });
export const renameUser = (id: string, name: string, reason: string) => rpc<AdminUserRow>("admin_user_rename", { p_user: id, p_name: name, p_reason: reason });
export const hideFromRank = (id: string, hidden: boolean, reason: string) =>
  rpc<AdminUserRow>("admin_user_rank_hide", { p_user: id, p_hidden: hidden, p_reason: reason });
export const listReports = (status: "open" | "dismissed" | "actioned") => rpc<AdminReport[]>("admin_reports", { p_status: status });
export const decideReport = (id: string, status: "dismissed" | "actioned", note: string | null) =>
  rpc<void>("admin_report_decide", { p_report: id, p_status: status, p_note: note });
export const listAnomalies = (days = 30) =>
  rpc<{ day: string; kind: string; detail: Record<string, number>; user_id: string; display_name: string }[]>("admin_anomalies", { p_days: days });
export const birthYearRequests = () =>
  rpc<{ id: string; display_name: string; current_year: number; requested_year: number; reason: string; status: string; created_at: string }[]>(
    "admin_birth_year_requests",
    { p_status: "pending" },
  );
export const decideBirthYear = (id: string, approve: boolean, note: string | null) =>
  rpc<void>("admin_decide_birth_year", { p_request: id, p_approve: approve, p_note: note });
export const listSettings = () => rpc<AdminSetting[]>("admin_settings");
export const setSetting = (key: string, value: number, reason: string) => rpc<void>("admin_setting_set", { p_key: key, p_value: value, p_reason: reason });
export const adminActions = (before?: number) => rpc<AdminAction[]>("admin_actions_list", { p_limit: 100, p_before: before ?? null });

// ---------------- Thống kê ----------------
export type Grain = "day" | "week" | "month";
export interface StatsRow {
  period: string;
  players: number;
  accounts: number;
  plays: number;
  answers: number;
  correct: number;
  provinces: number;
  schools: number;
}
export interface StatsOverview {
  rows: StatsRow[];
  totals: Omit<StatsRow, "period">;
}
export interface CorrectRow {
  key: string;
  label: string;
  answers: number;
  correct: number;
}
export interface Progress {
  cohort: { week_index: number; users: number; answers: number; correct: number }[];
  weekly: { week: string; players: number; answers: number; correct: number }[];
}
export interface HardRow {
  question_id: string;
  ref: string | null;
  part: number;
  prompt: string;
  answers: number;
  wrong: number;
  wrong_rate: number;
}
export const statsOverview = (from: string, to: string, grain: Grain) => rpc<StatsOverview>("admin_stats_overview", { p_from: from, p_to: to, p_grain: grain });
export const statsCorrect = (from: string, to: string, dim: "mode" | "part" | "tag") =>
  rpc<CorrectRow[]>("admin_stats_correct", { p_from: from, p_to: to, p_dim: dim });
export const statsProgress = (weeks = 8) => rpc<Progress>("admin_stats_progress", { p_weeks: weeks });
export const statsHardest = (from: string, to: string) => rpc<HardRow[]>("admin_stats_hardest", { p_from: from, p_to: to, p_limit: 50, p_min_answers: 3 });

/** Thống kê câu ngoài kho đề của Chơi nhanh (migration 047). */
export interface GeneratedStats {
  kinds: { kind: string; answers: number; correct: number }[];
  topics: { kind: string; topic: string; label: string | null; answers: number; wrong: number; wrong_rate: number }[];
  misses: { kind: string; miss: string; n: number }[];
}
export const statsGenerated = (from: string, to: string) => rpc<GeneratedStats>("admin_stats_generated", { p_from: from, p_to: to, p_min_answers: 3 });
