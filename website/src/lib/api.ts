// Mọi lời gọi tới backend đi qua file này.
// SECURITY: client KHÔNG BAO GIỜ ghi điểm/chứng nhận/role trực tiếp. Điểm đi qua Edge Function
// submit-score; bảng xếp hạng & tra cứu chứng nhận qua hàm security definer chỉ trả cột an toàn.

import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Mistake } from "@/game/logic/scoring";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
  }
}

function client() {
  if (!supabase) throw new ApiError("Chưa kết nối máy chủ (chế độ demo).", "demo_mode");
  return supabase;
}

// ---------------------------------------------------------------------------
// Tuần tính theo giờ Việt Nam (UTC+7, không có giờ mùa hè), bắt đầu thứ Hai 00:00
// ---------------------------------------------------------------------------
const VN_OFFSET_MS = 7 * 3600 * 1000;

export function vnWeekStart(now = new Date()): Date {
  const vn = new Date(now.getTime() + VN_OFFSET_MS);
  const day = (vn.getUTCDay() + 6) % 7; // 0 = thứ Hai
  const mondayVn = Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() - day);
  return new Date(mondayVn - VN_OFFSET_MS);
}

// ---------------------------------------------------------------------------
// Lượt chơi
// ---------------------------------------------------------------------------

export async function startSession(levelId: string): Promise<string> {
  const { data, error } = await client().rpc("start_session", { p_level: levelId });
  if (error) {
    if (error.message.includes("rate limited")) throw new ApiError("Bạn chơi nhanh quá! Nghỉ một chút rồi chơi tiếp nhé.", "rate_limited");
    throw new ApiError("Không bắt đầu được lượt chơi.", "start_failed");
  }
  return data as string;
}

export interface SubmitResult {
  ok: boolean;
  score: number;
  duration_sec: number;
}

const REJECT_MESSAGES: Record<string, string> = {
  too_fast: "Lượt chơi kết thúc nhanh bất thường nên chưa được tính điểm.",
  too_slow: "Lượt chơi quá lâu nên phiên đã hết hạn. Bạn chơi lại nhé!",
  score_over_max: "Điểm không hợp lệ.",
  mistake_time_invalid: "Dữ liệu lượt chơi không hợp lệ.",
  session_closed: "Lượt chơi này đã được nộp rồi.",
  session_not_found: "Không tìm thấy lượt chơi.",
  unauthorized: "Bạn cần đăng nhập lại.",
};

export async function submitScore(sessionId: string, score: number, mistakes: Mistake[]): Promise<SubmitResult> {
  const { data, error } = await client().functions.invoke("submit-score", {
    body: { session_id: sessionId, score, mistakes },
  });
  if (error) {
    let reason = "server_error";
    if (error instanceof FunctionsHttpError) {
      try {
        const body = (await error.context.json()) as { error?: string; reason?: string };
        reason = body.reason ?? body.error ?? reason;
      } catch {
        /* giữ lỗi chung */
      }
    }
    throw new ApiError(REJECT_MESSAGES[reason] ?? "Chưa lưu được điểm, bạn thử lại sau nhé.", reason);
  }
  return data as SubmitResult;
}

// ---------------------------------------------------------------------------
// Bảng xếp hạng
// ---------------------------------------------------------------------------

export interface LeaderboardRow {
  rank: number;
  display_name: string;
  class_name: string | null;
  school_name: string | null;
  total_score: number;
}

export async function getLeaderboard(schoolId: string | null): Promise<LeaderboardRow[]> {
  const { data, error } = await client().rpc("get_weekly_leaderboard", { p_school: schoolId, p_limit: 50 });
  if (error) throw new ApiError("Không tải được bảng xếp hạng.", "leaderboard_failed");
  return (data ?? []) as LeaderboardRow[];
}

export interface ImprovedRow {
  display_name: string;
  class_name: string | null;
  school_name: string | null;
  gain: number;
}

export async function getMostImproved(schoolId: string | null): Promise<ImprovedRow[]> {
  const { data, error } = await client().rpc("get_weekly_most_improved", { p_school: schoolId, p_limit: 5 });
  if (error) throw new ApiError("Không tải được danh sách tiến bộ.", "improved_failed");
  return (data ?? []) as ImprovedRow[];
}

export interface School {
  id: string;
  name: string;
}

export async function listSchools(): Promise<School[]> {
  // Bảng schools chỉ cấp quyền đọc cột id, name → phải ghi rõ cột.
  const { data, error } = await client().from("schools").select("id, name").order("name");
  if (error) throw new ApiError("Không tải được danh sách trường.", "schools_failed");
  return data ?? [];
}

// ---------------------------------------------------------------------------
// Hồ sơ
// ---------------------------------------------------------------------------

export interface Profile {
  id: string;
  display_name: string;
  class_name: string | null;
  certificate_name: string | null;
  school_id: string | null;
  role: "student" | "teacher" | "admin";
}

export async function getMyProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await client()
    .from("profiles")
    .select("id, display_name, class_name, certificate_name, school_id, role")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw new ApiError("Không tải được hồ sơ.", "profile_failed");
  return data as Profile | null;
}

export async function createProfile(p: { id: string; display_name: string; class_name: string; certificate_name?: string }) {
  const { error } = await client().from("profiles").insert({
    id: p.id,
    display_name: p.display_name,
    class_name: p.class_name || null,
    certificate_name: p.certificate_name || null,
  });
  if (error) throw new ApiError(error.message.includes("display_name") ? "Biệt danh chưa hợp lệ." : "Không tạo được hồ sơ.", "profile_create_failed");
}

export async function updateProfile(id: string, p: { display_name: string; class_name: string; certificate_name: string }) {
  const { error } = await client()
    .from("profiles")
    .update({
      display_name: p.display_name,
      class_name: p.class_name || null,
      certificate_name: p.certificate_name || null,
    })
    .eq("id", id);
  if (error) throw new ApiError("Không lưu được hồ sơ.", "profile_update_failed");
}

export async function joinSchool(code: string): Promise<string> {
  const { data, error } = await client().rpc("join_school", { p_code: code });
  if (error) throw new ApiError("Mã trường không đúng. Bạn hỏi lại thầy cô nhé.", "invalid_code");
  return data as string;
}

export async function getSchoolName(schoolId: string): Promise<string | null> {
  const { data } = await client().from("schools").select("id, name").eq("id", schoolId).maybeSingle();
  return data?.name ?? null;
}

export async function deleteMyAccount(): Promise<void> {
  const { error } = await client().functions.invoke("delete-account", { body: { confirm: true } });
  if (error) throw new ApiError("Chưa xoá được tài khoản, bạn thử lại sau.", "delete_failed");
  await client().auth.signOut();
}

// ---------------------------------------------------------------------------
// Tiến độ tuần & chứng nhận
// ---------------------------------------------------------------------------

export interface AttemptRow {
  level_id: string;
  score: number;
  created_at: string;
}

export async function getMyAttemptsThisWeek(): Promise<AttemptRow[]> {
  const { data, error } = await client()
    .from("attempts")
    .select("level_id, score, created_at")
    .gte("created_at", vnWeekStart().toISOString())
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new ApiError("Không tải được tiến độ.", "attempts_failed");
  return data ?? [];
}

export interface Certificate {
  id: string;
  week_start: string;
  total_score: number;
  verify_code: string;
  issued_at: string;
}

export async function getMyCertificates(): Promise<Certificate[]> {
  const { data, error } = await client()
    .from("certificates")
    .select("id, week_start, total_score, verify_code, issued_at")
    .order("week_start", { ascending: false });
  if (error) throw new ApiError("Không tải được chứng nhận.", "certs_failed");
  return data ?? [];
}

export interface VerifyResult {
  masked_name: string;
  school_name: string | null;
  week_start: string;
  total_score: number;
  issued_at: string;
}

export async function verifyCertificate(code: string): Promise<VerifyResult | null> {
  const { data, error } = await client().rpc("verify_certificate", { p_code: code });
  if (error) throw new ApiError("Không tra cứu được, bạn thử lại sau.", "verify_failed");
  const rows = (data ?? []) as VerifyResult[];
  return rows[0] ?? null;
}

// ---------------------------------------------------------------------------
// Góc thầy cô (hàm kiểm tra role = teacher ở server)
// ---------------------------------------------------------------------------

export interface ClassStat {
  class_name: string | null;
  students: number;
  played: number;
  certified_ready: number;
  avg_total: number;
}

export interface MistakeStat {
  code: string;
  times: number;
}

export async function getSchoolStats(): Promise<{ classes: ClassStat[]; mistakes: MistakeStat[]; joinCode: string | null }> {
  const c = client();
  const [classes, mistakes, code] = await Promise.all([
    c.rpc("get_school_class_stats"),
    c.rpc("get_school_common_mistakes", { p_days: 7 }),
    c.rpc("get_my_school_join_code"),
  ]);
  if (classes.error || mistakes.error) throw new ApiError("Không tải được thống kê. Tài khoản cần quyền giáo viên.", "teacher_only");
  return {
    classes: (classes.data ?? []) as ClassStat[],
    mistakes: (mistakes.data ?? []) as MistakeStat[],
    joinCode: (code.data as string | null) ?? null,
  };
}

// ---------------------------------------------------------------------------
// Quản trị (/admin) – server tự kiểm tra role = 'admin' trong từng hàm
// ---------------------------------------------------------------------------

export interface AdminSchool {
  id: string;
  name: string;
  join_code: string;
  students: number;
  teachers: number;
  created_at: string;
}

/** Vai trò nhân sự nhà trường – chỉ ĐỌC từ server (admin_list_staff), client không gửi role. */
export type StaffRole = Exclude<Profile["role"], "student">;

export interface StaffRow {
  user_id: string;
  email: string;
  display_name: string;
  // SECURITY: chỉ đọc – role do server cấp qua hàm admin_set_teacher (kiểm tra admin phía server)
  role: StaffRole;
  school_name: string | null;
}

const ADMIN_ERRORS: Record<string, string> = {
  "not admin": "Tài khoản không có quyền quản trị.",
  "user not found": "Chưa có tài khoản với email này. Nhờ thầy cô đăng nhập website một lần (tab Thầy cô) rồi cấp quyền lại.",
  "school not found": "Không tìm thấy trường.",
  "invalid name": "Tên trường cần từ 2 đến 120 ký tự.",
};

function adminError(message: string): ApiError {
  const key = Object.keys(ADMIN_ERRORS).find((k) => message.includes(k));
  return new ApiError(key ? ADMIN_ERRORS[key] : "Thao tác chưa thành công, thử lại sau.", key ?? "admin_failed");
}

export async function adminListSchools(): Promise<AdminSchool[]> {
  const { data, error } = await client().rpc("admin_list_schools");
  if (error) throw adminError(error.message);
  return (data ?? []) as AdminSchool[];
}

export async function adminCreateSchool(name: string): Promise<string> {
  const { data, error } = await client().rpc("admin_create_school", { p_name: name });
  if (error) throw adminError(error.message);
  return data as string;
}

export async function adminRotateJoinCode(schoolId: string): Promise<string> {
  const { data, error } = await client().rpc("admin_rotate_join_code", { p_school: schoolId });
  if (error) throw adminError(error.message);
  return data as string;
}

export async function adminListStaff(): Promise<StaffRow[]> {
  const { data, error } = await client().rpc("admin_list_staff");
  if (error) throw adminError(error.message);
  return (data ?? []) as StaffRow[];
}

export async function adminSetTeacher(email: string, schoolId: string): Promise<string> {
  const { data, error } = await client().rpc("admin_set_teacher", { p_email: email, p_school: schoolId });
  if (error) throw adminError(error.message);
  return data as string;
}

export async function adminRevokeTeacher(userId: string): Promise<void> {
  const { error } = await client().rpc("admin_revoke_teacher", { p_user: userId });
  if (error) throw adminError(error.message);
}
