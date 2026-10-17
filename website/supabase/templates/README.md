# Mẫu thư Supabase Auth (tiếng Việt)

TỰ SINH từ `authEmails.ts` (`npm run email:templates`) – không sửa tay các tệp .html.
Dán vào Supabase → Authentication → Emails → Templates: chọn mẫu, dán **Subject**, chuyển ô Body sang chế độ Source rồi dán toàn bộ tệp .html.
Hạn đường dẫn trong thư ghi "1 giờ" = Email OTP Expiration 3600 giây (Authentication → Sign In / Providers → Email).

| Mẫu trong Supabase | Subject | Tệp |
|---|---|---|
| Confirm sign up | Xác minh email – Thoát Điểm Mù | `confirm-signup.html` |
| Magic link | Đường dẫn đăng nhập – Thoát Điểm Mù | `magic-link.html` |
| Reset password | Đặt lại mật khẩu – Thoát Điểm Mù | `reset-password.html` |
| Change email address | Xác nhận đổi email – Thoát Điểm Mù | `change-email.html` |
| Reauthentication | Mã xác nhận – Thoát Điểm Mù | `reauthentication.html` |

Mẫu "Invite user" không dùng (website không mời tài khoản qua email). Thư xin phụ huynh đồng ý gửi bằng Edge Function
`parent-consent` (mẫu ở `supabase/functions/_shared/consentEmail.ts`), không nằm ở đây.
