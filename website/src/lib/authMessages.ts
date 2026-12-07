// Thông báo lỗi đăng nhập / đăng ký / quên mật khẩu (đặc tả 4.2).
// SECURITY: thông báo CHUNG CHUNG – không cho biết email nào đã có tài khoản. Mọi mã lỗi kiểu "không tồn tại",
// "đã tồn tại", "sai mật khẩu" đều ra cùng một câu.

import { VI, type UiKey } from "@/i18n/vi";

export type AuthWho = "student" | "email";
export type AuthMessageKey = Extract<UiKey, `auth.${string}`>;

/** Mã lỗi Supabase Auth cho biết email có / chưa có tài khoản – phải che như sai mật khẩu. */
const ACCOUNT_PROBE = new Set(["invalid_credentials", "user_not_found", "email_exists", "user_already_exists", "identity_not_found"]);

export const GENERIC_LOGIN = { student: VI.ui["auth.genericStudent"], email: VI.ui["auth.genericEmail"] };

/** Khoá câu thông báo (src/i18n/vi.ts – mục "auth.") – trang dùng `t(authMessageKey(...))` để hiện theo ngôn ngữ đang chọn. */
export function authMessageKey(err: { code?: string } | null | undefined, who: AuthWho): AuthMessageKey {
  const code = err?.code ?? "";
  if (ACCOUNT_PROBE.has(code)) return who === "student" ? "auth.genericStudent" : "auth.genericEmail";
  if (code === "user_banned") return who === "student" ? "auth.bannedStudent" : "auth.banned";
  if (code === "email_not_confirmed") return "auth.unconfirmed";
  if (code.startsWith("captcha")) return "auth.captcha";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "auth.rate";
  if (code === "weak_password") return "auth.weak";
  if (code === "signup_disabled") return "auth.signupOff";
  return "auth.unknown";
}

/** Câu thông báo tiếng Việt (bản gốc). */
export function authMessage(err: { code?: string } | null | undefined, who: AuthWho): string {
  return VI.ui[authMessageKey(err, who)];
}

/** Đăng ký: email đã có tài khoản cũng báo "kiểm tra email" như bình thường. */
export function signupIsProbe(err: { code?: string } | null | undefined): boolean {
  return ACCOUNT_PROBE.has(err?.code ?? "");
}
