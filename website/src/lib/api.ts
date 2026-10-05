// Mọi lời gọi tới backend đi qua file này.
// SECURITY: client KHÔNG BAO GIỜ ghi điểm/chứng nhận/role trực tiếp. Điểm đi qua Edge Function
// submit-score; bảng xếp hạng & tra cứu chứng nhận qua hàm security definer chỉ trả cột an toàn.

import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import type { Mistake } from "@/game/logic/scoring";
import type { Province, Ward } from "./adminUnits";
import { compareVi } from "./text";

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

/** Máy chủ chưa có hàm/bảng mới (chưa chạy migration) – PostgREST trả PGRST202/PGRST205. */
function isMissingOnServer(e: { code?: string }): boolean {
  return e.code === "PGRST202" || e.code === "PGRST205" || e.code === "42P01" || e.code === "42883";
}

const NEEDS_MIGRATION = "Máy chủ chưa được cập nhật: cần chạy các file SQL mới (005, 006…) trong Supabase → SQL Editor.";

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
  province: string | null;
}

export async function listSchools(): Promise<School[]> {
  const { data, error } = await client().rpc("list_schools_public");
  if (!error) return (data ?? []) as School[];
  // Máy chủ chưa chạy migration 006 → chỉ có tên trường (bảng schools chỉ cho đọc cột id, name)
  const old = await client().from("schools").select("id, name").order("name");
  if (old.error) throw new ApiError("Không tải được danh sách trường.", "schools_failed");
  return (old.data ?? []).map((r) => ({ ...r, province: null }));
}

// ---------------------------------------------------------------------------
// Tỉnh/thành & xã/phường (dữ liệu công khai – migration 005)
// ---------------------------------------------------------------------------

let provincesCache: Promise<Province[]> | null = null;

export function listProvinces(): Promise<Province[]> {
  provincesCache ??= (async () => {
    const { data, error } = await client().from("provinces").select("id, name, region, region_order").order("id");
    if (error) throw new ApiError(isMissingOnServer(error) ? NEEDS_MIGRATION : "Không tải được danh sách tỉnh/thành.", "provinces_failed");
    return (data ?? []) as Province[];
  })();
  provincesCache.catch(() => (provincesCache = null)); // lỗi thì lần sau tải lại
  return provincesCache;
}

const wardsCache = new Map<number, Promise<Ward[]>>();

export function listWards(provinceId: number): Promise<Ward[]> {
  let p = wardsCache.get(provinceId);
  if (!p) {
    p = (async () => {
      const { data, error } = await client().from("wards").select("id, province_id, name").eq("province_id", provinceId).limit(1000);
      if (error) throw new ApiError("Không tải được danh sách xã/phường.", "wards_failed");
      return ((data ?? []) as Ward[]).sort((a, b) => compareVi(a.name, b.name));
    })();
    p.catch(() => wardsCache.delete(provinceId));
    wardsCache.set(provinceId, p);
  }
  return p;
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

/** Trường của người đang đăng nhập. SĐT chỉ có khi giáo viên bật "hiện" (hoặc người xem là giáo viên/admin). */
export interface MySchool {
  id: string;
  name: string;
  /** "THCS Nguyễn Du · Nghệ An" */
  label: string;
  province_id: number | null;
  province: string | null;
  ward_id: number | null;
  ward: string | null;
  address: string | null;
  logo_path: string | null;
  phone: string | null;
  phone_public: boolean;
  can_edit: boolean;
}

export async function getMySchool(schoolId: string): Promise<MySchool | null> {
  const { data, error } = await client().rpc("get_my_school");
  if (!error) return ((data ?? []) as MySchool[])[0] ?? null;
  // Máy chủ chưa chạy migration 006 → chỉ có tên trường
  const old = await client().from("schools").select("id, name").eq("id", schoolId).maybeSingle();
  if (!old.data) return null;
  return {
    ...old.data,
    label: old.data.name,
    province_id: null,
    province: null,
    ward_id: null,
    ward: null,
    address: null,
    logo_path: null,
    phone: null,
    phone_public: false,
    can_edit: false,
  };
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
  province_id: number | null;
  province: string | null;
  ward_id: number | null;
  ward: string | null;
  address: string | null;
  phone: string | null;
  phone_public: boolean;
  logo_path: string | null;
  students: number;
  teachers: number;
  created_at: string;
}

export interface SchoolInput {
  name: string;
  ward_id: number;
  address: string;
  phone: string;
  phone_public: boolean;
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
  "not allowed": "Tài khoản không có quyền sửa trường này.",
  "user not found": "Chưa có tài khoản với email này. Nhờ thầy cô đăng nhập website một lần (tab Thầy cô) rồi cấp quyền lại.",
  "school not found": "Không tìm thấy trường.",
  "invalid name": "Tên trường cần từ 2 đến 120 ký tự.",
  "invalid ward": "Chọn xã/phường trong danh sách.",
  "duplicate school": "Đã có trường cùng tên ở xã/phường này. Kiểm tra lại danh sách trước khi tạo mới.",
  schools_name_ward_key: "Đã có trường cùng tên ở xã/phường này. Kiểm tra lại danh sách trước khi tạo mới.",
  schools_phone_valid: "Số điện thoại chưa đúng (8–15 chữ số, ví dụ 0238 3844 123).",
  schools_address_valid: "Địa chỉ cần 2–200 ký tự và không chứa ký tự < >.",
  schools_name_chars: "Tên trường không được chứa ký tự < >.",
};

function adminError(error: { message: string; code?: string }): ApiError {
  if (isMissingOnServer(error)) return new ApiError(NEEDS_MIGRATION, "needs_migration");
  const key = Object.keys(ADMIN_ERRORS).find((k) => error.message.includes(k));
  return new ApiError(key ? ADMIN_ERRORS[key] : "Thao tác chưa thành công, thử lại sau.", key ?? "admin_failed");
}

export async function adminListSchools(): Promise<AdminSchool[]> {
  const { data, error } = await client().rpc("admin_list_schools");
  if (error) throw adminError(error);
  return (data ?? []) as AdminSchool[];
}

export async function adminCreateSchool(input: SchoolInput): Promise<{ id: string; join_code: string }> {
  const { data, error } = await client().rpc("admin_create_school", {
    p_name: input.name,
    p_ward: input.ward_id,
    p_address: input.address,
    p_phone: input.phone,
    p_phone_public: input.phone_public,
  });
  if (error) throw adminError(error);
  const row = ((data ?? []) as { id: string; join_code: string }[])[0];
  if (!row) throw new ApiError("Chưa tạo được trường.", "admin_failed");
  return row;
}

export async function adminUpdateSchool(id: string, input: SchoolInput): Promise<void> {
  const { error } = await client().rpc("admin_update_school", {
    p_school: id,
    p_name: input.name,
    p_ward: input.ward_id,
    p_address: input.address,
    p_phone: input.phone,
    p_phone_public: input.phone_public,
  });
  if (error) throw adminError(error);
}

export async function adminRotateJoinCode(schoolId: string): Promise<string> {
  const { data, error } = await client().rpc("admin_rotate_join_code", { p_school: schoolId });
  if (error) throw adminError(error);
  return data as string;
}

export async function adminListStaff(): Promise<StaffRow[]> {
  const { data, error } = await client().rpc("admin_list_staff");
  if (error) throw adminError(error);
  return (data ?? []) as StaffRow[];
}

export async function adminSetTeacher(email: string, schoolId: string): Promise<string> {
  const { data, error } = await client().rpc("admin_set_teacher", { p_email: email, p_school: schoolId });
  if (error) throw adminError(error);
  return data as string;
}

export async function adminRevokeTeacher(userId: string): Promise<void> {
  const { error } = await client().rpc("admin_revoke_teacher", { p_user: userId });
  if (error) throw adminError(error);
}

// ---------------------------------------------------------------------------
// Thông tin trường do giáo viên sửa + logo (Storage bucket school-logos – migration 006)
// SECURITY: quyền kiểm tra ở server (teacher_update_my_school, set_school_logo, policy Storage).
// ---------------------------------------------------------------------------

export async function updateMySchoolContact(input: { address: string; phone: string; phone_public: boolean }): Promise<void> {
  const { error } = await client().rpc("teacher_update_my_school", {
    p_address: input.address,
    p_phone: input.phone,
    p_phone_public: input.phone_public,
  });
  if (error) throw adminError(error);
}

const LOGO_BUCKET = "school-logos";

export function schoolLogoUrl(path: string | null | undefined): string | null {
  if (!path || !supabase) return null;
  return supabase.storage.from(LOGO_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Tải logo (đã thu nhỏ bằng prepareLogo) lên, gắn vào trường rồi xoá file logo cũ. Trả về đường dẫn mới. */
export async function uploadSchoolLogo(schoolId: string, file: Blob): Promise<string> {
  const c = client();
  const path = `${schoolId}/${Date.now()}.${file.type === "image/png" ? "png" : "webp"}`;
  const up = await c.storage.from(LOGO_BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
  if (up.error) throw new ApiError("Chưa tải được logo lên. Kiểm tra quyền và ảnh (PNG/JPG/WebP, ≤ 300 KB).", "logo_upload_failed");
  const { data: old, error } = await c.rpc("set_school_logo", { p_school: schoolId, p_path: path });
  if (error) {
    await c.storage.from(LOGO_BUCKET).remove([path]);
    throw adminError(error);
  }
  if (typeof old === "string" && old) await c.storage.from(LOGO_BUCKET).remove([old]);
  return path;
}

export async function removeSchoolLogo(schoolId: string): Promise<void> {
  const c = client();
  const { data: old, error } = await c.rpc("set_school_logo", { p_school: schoolId, p_path: null });
  if (error) throw adminError(error);
  if (typeof old === "string" && old) await c.storage.from(LOGO_BUCKET).remove([old]);
}

// ---------------------------------------------------------------------------
// Thống kê quản trị (migration 007) – server chỉ trả biệt danh + lớp, không email/họ tên
// ---------------------------------------------------------------------------

export interface AdminOverview {
  schools: number;
  students: number;
  students_no_school: number;
  teachers: number;
  attempts_7d: number;
  attempts_prev_7d: number;
  players_7d: number;
  players_prev_7d: number;
  avg_score_7d: number;
  pass_rate_7d: number;
  certificates_total: number;
  certificates_last_week: number;
}

export interface DailyAttempts {
  day: string; // YYYY-MM-DD (giờ Việt Nam)
  attempts: number;
  players: number;
  avg_score: number;
}

export interface SchoolScore {
  school_id: string;
  name: string;
  province: string | null;
  ward: string | null;
  students: number;
  players: number;
  attempts: number;
  avg_score: number;
  pass_rate: number; // %
  last_played: string | null;
}

export interface AttemptLog {
  created_at: string;
  display_name: string;
  class_name: string | null;
  school: string | null;
  province: string | null;
  level_id: string;
  level_title: string;
  score: number;
  max_score: number;
  duration_sec: number;
  mistakes: number;
}

export interface StatsFilter {
  days: number;
  provinceId: number | null;
  schoolId: string | null;
  levelId: string | null;
}

function filterArgs(f: StatsFilter) {
  return { p_days: f.days, p_province: f.provinceId, p_school: f.schoolId, p_level: f.levelId };
}

export async function adminOverview(): Promise<AdminOverview> {
  const { data, error } = await client().rpc("admin_overview");
  if (error) throw adminError(error);
  const row = ((data ?? []) as AdminOverview[])[0];
  if (!row) throw new ApiError("Không tải được số liệu.", "admin_failed");
  return row;
}

export async function adminDailyAttempts(days = 14): Promise<DailyAttempts[]> {
  const { data, error } = await client().rpc("admin_daily_attempts", { p_days: days });
  if (error) throw adminError(error);
  return (data ?? []) as DailyAttempts[];
}

export async function adminSchoolScores(days: number, provinceId: number | null, levelId: string | null = null): Promise<SchoolScore[]> {
  const { data, error } = await client().rpc("admin_school_scores", { p_days: days, p_province: provinceId, p_level: levelId });
  if (error) throw adminError(error);
  return (data ?? []) as SchoolScore[];
}

export async function adminAttempts(f: StatsFilter, limit = 500): Promise<AttemptLog[]> {
  const { data, error } = await client().rpc("admin_attempts", { ...filterArgs(f), p_limit: limit });
  if (error) throw adminError(error);
  return (data ?? []) as AttemptLog[];
}

export async function adminCommonMistakes(f: StatsFilter): Promise<MistakeStat[]> {
  const { data, error } = await client().rpc("admin_common_mistakes", filterArgs(f));
  if (error) throw adminError(error);
  return (data ?? []) as MistakeStat[];
}
