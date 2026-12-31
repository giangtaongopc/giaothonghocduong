// Tài khoản (GĐ-A, migration 022): trạng thái "được lưu điểm", lưu hồ sơ, năm sinh, phụ huynh xác nhận.
// SECURITY: giao diện chỉ hiện / ẩn; máy chủ quyết định (hàm security definer + Edge Function parent-consent).

import { FunctionsHttpError } from "@supabase/supabase-js";
import { ApiError, client } from "./api";

export type MissingField = "display_name" | "birth_year" | "province" | "avatar";
export type ParentStatus = "pending" | "granted" | "declined" | "revoked" | "expired";

export interface AccountStatus {
  signed_in: boolean;
  can_save: boolean;
  anonymous?: boolean;
  email_verified?: boolean;
  school_account?: boolean;
  has_profile?: boolean;
  missing?: MissingField[];
  province_id?: number | null;
  province_locked?: boolean;
  birth_year?: number | null;
  /** Cần bố mẹ / người giám hộ xác nhận (máy chủ tính – không hiện ngưỡng tuổi). */
  needs_parent?: boolean;
  parent?: { status: ParentStatus; email: string; requested_at: string; decided_at: string | null } | null;
  archived?: boolean;
}

export const ACCOUNT_MESSAGES: [string, string][] = [
  ["avatar_invalid", "Ảnh đại diện không có trong bộ có sẵn."],
  ["province_invalid", "Tỉnh/thành không có trong danh mục."],
  ["province_required", "Chọn tỉnh/thành của bạn."],
  ["province_change_limit", "Bạn đã đổi khu vực đủ số lần cho phép trong 30 ngày – thử lại sau nhé."],
  ["birth_year_invalid", "Năm sinh chưa hợp lệ."],
  ["birth_year_locked", "Năm sinh đã khai rồi. Muốn sửa, hãy gửi yêu cầu để quản trị viên duyệt."],
  ["birth_year_request_pending", "Bạn đã có một yêu cầu sửa năm sinh đang chờ duyệt."],
  ["birth_year_missing", "Bạn chưa khai năm sinh."],
  ["reason_invalid", "Ghi lý do 3–300 ký tự, không dùng từ ngữ không phù hợp."],
  ["profile_missing", "Hãy lưu hồ sơ trước."],
  ["account_archived", "Tài khoản này đã bị khoá."],
  ["account_anonymous", "Hãy đăng nhập bằng email, Google hoặc mã học sinh."],
  ["check constraint", "Biệt danh 2–24 ký tự, không dùng ký tự đặc biệt hay từ ngữ không phù hợp."],
  ["inappropriate", "Biệt danh có từ ngữ không phù hợp."],
  ["not authenticated", "Cần đăng nhập."],
];

function accountError(e: { message: string; code?: string }): ApiError {
  if (e.code === "PGRST202" || e.code === "42883") return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 022).", "needs_migration");
  const hit = ACCOUNT_MESSAGES.find(([k]) => e.message.includes(k));
  return new ApiError(hit ? hit[1] : "Chưa lưu được, thử lại sau nhé.", hit ? hit[0] : "account_failed");
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw accountError(error);
  return data as T;
}

export const myAccountStatus = () => rpc<AccountStatus>("my_account_status");
/** Thư mục ảnh đại diện của chính mình trong kho công khai – chuỗi băm, không phải mã người dùng (SQL 085). */
export const myAvatarFolder = () => rpc<string>("my_avatar_folder");
export const saveProfile = (p: {
  display_name: string;
  avatar_id: string | null;
  avatar_path?: string | null;
  province_id: number | null;
  class_name?: string | null;
  certificate_name?: string | null;
}) =>
  rpc<AccountStatus>("profile_save", {
    p_display_name: p.display_name,
    p_avatar: p.avatar_id,
    p_avatar_path: p.avatar_path ?? null,
    p_province: p.province_id,
    p_class_name: p.class_name ?? null,
    p_certificate_name: p.certificate_name ?? null,
  });
export const setBirthYear = (year: number) => rpc<AccountStatus>("set_birth_year", { p_year: year });
export const requestBirthYearChange = (year: number, reason: string) => rpc<void>("request_birth_year_change", { p_year: year, p_reason: reason });
export interface BirthYearRequest {
  id: string;
  current_year: number | null;
  requested_year: number;
  reason: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  decided_at: string | null;
  decision_note: string | null;
}
export const myBirthYearRequest = () => rpc<BirthYearRequest | null>("my_birth_year_request");

export const CONSENT_ERRORS: Record<string, string> = {
  email_invalid: "Email chưa đúng dạng.",
  email_is_self: "Hãy nhập email của bố mẹ / người giám hộ, không phải email của bạn.",
  consent_rate_limited: "Đã gửi nhiều thư hôm nay rồi – chờ ngày mai rồi gửi lại nhé.",
  consent_already_granted: "Bố mẹ đã đồng ý rồi.",
  consent_not_needed: "Tài khoản của bạn không cần bước này.",
  email_not_configured: "Website chưa bật gửi thư – nhờ thầy cô / quản trị viên kiểm tra.",
  email_send_failed: "Chưa gửi được thư, thử lại sau ít phút.",
  unauthorized: "Bạn cần đăng nhập lại.",
};

/** Gửi thư xin bố mẹ / người giám hộ đồng ý. Mã xác nhận chỉ nằm trong thư (máy chủ không trả về). */
export async function requestParentConsent(parentEmail: string): Promise<void> {
  const { error } = await client().functions.invoke("parent-consent", { body: { parent_email: parentEmail } });
  if (!error) return;
  let code = "server_error";
  if (error instanceof FunctionsHttpError) {
    try {
      code = ((await error.context.json()) as { error?: string }).error ?? code;
    } catch {
      /* giữ lỗi chung */
    }
  }
  throw new ApiError(CONSENT_ERRORS[code] ?? "Chưa gửi được thư, thử lại sau.", code);
}

// Trang phụ huynh (không cần đăng nhập)
export interface ConsentView {
  ok: boolean;
  status?: ParentStatus;
  nickname?: string;
  avatar_id?: string | null;
  parent_email?: string;
  requested_at?: string;
  expires_at?: string;
  decided_at?: string | null;
  policy_version?: string;
  current_policy?: string;
}
export const consentView = (token: string) => rpc<ConsentView>("consent_view", { p_token: token });
export const consentDecide = (token: string, accept: boolean) => rpc<ConsentView>("consent_decide", { p_token: token, p_accept: accept });
export const consentRevoke = (token: string) => rpc<ConsentView>("consent_revoke", { p_token: token });

/** Việc còn thiếu để được lưu điểm – lời dễ hiểu (không nhắc ngưỡng tuổi). */
export function saveBlockers(s: AccountStatus | null): string[] {
  if (!s?.signed_in || s.can_save) return [];
  const out: string[] = [];
  if (s.anonymous) out.push("Đăng nhập bằng email, Google hoặc mã học sinh");
  if (s.archived) out.push("Tài khoản đã bị khoá");
  if (s.email_verified === false && !s.anonymous) out.push("Xác minh email (mở thư xác nhận và bấm nút trong thư)");
  const m = s.missing ?? [];
  if (m.includes("display_name")) out.push("Đặt biệt danh");
  if (m.includes("birth_year")) out.push("Khai năm sinh");
  if (m.includes("province")) out.push("Chọn khu vực (tỉnh/thành)");
  if (m.includes("avatar")) out.push("Chọn ảnh đại diện");
  if (s.needs_parent && s.parent?.status !== "granted")
    out.push(s.parent?.status === "pending" ? "Chờ bố mẹ / người giám hộ bấm “Đồng ý” trong thư" : "Nhờ bố mẹ / người giám hộ xác nhận qua email");
  return out;
}
