// Thông báo lỗi đăng nhập / đăng ký / quên mật khẩu (đặc tả 4.2).
// SECURITY: thông báo CHUNG CHUNG – không cho biết email nào đã có tài khoản. Mọi mã lỗi kiểu "không tồn tại",
// "đã tồn tại", "sai mật khẩu" đều ra cùng một câu.

export type AuthWho = "student" | "email";

/** Mã lỗi Supabase Auth cho biết email có / chưa có tài khoản – phải che như sai mật khẩu. */
const ACCOUNT_PROBE = new Set(["invalid_credentials", "user_not_found", "email_exists", "user_already_exists", "identity_not_found"]);

export const GENERIC_LOGIN = { student: "Mã học sinh hoặc mật khẩu chưa đúng. Quên mật khẩu thì nhờ thầy cô cấp lại nhé.", email: "Email hoặc mật khẩu không đúng." };

export function authMessage(err: { code?: string } | null | undefined, who: AuthWho): string {
  const code = err?.code ?? "";
  if (ACCOUNT_PROBE.has(code)) return GENERIC_LOGIN[who];
  if (code === "user_banned") return who === "student" ? "Tài khoản này đã bị khoá (chuyển trường hoặc hết năm học). Hỏi thầy cô mã mới nhé." : "Tài khoản này đang bị khoá.";
  if (code === "email_not_confirmed") return "Email chưa được xác minh. Mở thư xác nhận và bấm nút trong thư (xem cả mục Spam).";
  if (code.startsWith("captcha")) return "Xác minh “không phải người máy” chưa đạt, thử lại nhé.";
  if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "Thử quá nhiều lần, đợi vài phút rồi thử lại nhé.";
  if (code === "weak_password") return "Mật khẩu quá yếu, chọn mật khẩu dài hơn.";
  if (code === "signup_disabled") return "Website đang tạm dừng đăng ký tài khoản mới.";
  return "Chưa thực hiện được, thử lại sau ít phút.";
}

/** Đăng ký: email đã có tài khoản cũng báo "kiểm tra email" như bình thường. */
export function signupIsProbe(err: { code?: string } | null | undefined): boolean {
  return ACCOUNT_PROBE.has(err?.code ?? "");
}
