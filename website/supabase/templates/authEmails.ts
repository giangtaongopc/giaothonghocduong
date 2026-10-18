// Mẫu thư Supabase Auth (GĐ-B, đặc tả mục 8): tiếng Việt, ngắn gọn, có tên dự án, lý do nhận thư, hạn dùng đường dẫn,
// cách bỏ qua. MỘT NGUỒN cho mọi mẫu → `npm run email:templates` xuất ra supabase/templates/*.html để dán vào
// Supabase → Authentication → Emails → Templates (test supabase/tests/authEmails.test.ts giữ file khớp nguồn).
//
// Biến của Supabase (Go template, máy chủ Supabase thay giá trị): {{ .ConfirmationURL }} {{ .Email }} {{ .NewEmail }}
// {{ .Token }}. Hạn đường dẫn = "Email OTP Expiration" trong Supabase (mặc định 3600 giây = 1 giờ) – đổi ở đó thì
// sửa EXPIRY ở đây.
// SECURITY: không ảnh / script / liên kết ra ngoài (trừ nút xác nhận của Supabase và mailto liên hệ) – thư nhẹ, ít bị
// lọc spam, không theo dõi người đọc.

export const BRAND = "Giao Thông Học Đường";
export const DOMAIN = "giaothonghocduong.com";
export const CONTACT = `lienhe@${DOMAIN}`;
export const EXPIRY = "1 giờ";

export interface AuthEmail {
  /** Tên tệp trong supabase/templates/ */
  file: string;
  /** Tên mẫu trong Supabase → Authentication → Emails → Templates */
  supabaseName: string;
  subject: string;
  html: string;
}

interface Body {
  title: string;
  /** Lý do nhận thư (đã có chỗ cho biến Supabase) */
  reason: string;
  button?: { label: string };
  code?: boolean;
  note: string;
  ignore: string;
}

function layout(b: Body): string {
  const action = b.code
    ? `<tr><td align="center" style="padding:8px 28px 24px"><p style="margin:0;font-size:32px;font-weight:bold;letter-spacing:8px;font-family:'Courier New',monospace">{{ .Token }}</p></td></tr>`
    : `<tr><td align="center" style="padding:8px 28px 24px"><a href="{{ .ConfirmationURL }}" style="background:#FFC20E;color:#1F2A44;padding:14px 28px;border-radius:999px;text-decoration:none;font-weight:bold;font-size:16px;display:inline-block">${b.button!.label}</a></td></tr>`;
  return `<!-- ${BRAND} – mẫu thư Supabase Auth. TỰ SINH từ supabase/templates/authEmails.ts (npm run email:templates) – không sửa tay. -->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFFBEA;padding:24px 0">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border-radius:16px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#1F2A44">
        <tr><td style="height:8px;background:#FFC20E"></td></tr>
        <tr>
          <td style="padding:28px 28px 8px">
            <p style="margin:0 0 4px;font-size:13px;font-weight:bold;letter-spacing:1px;color:#5B6478;text-transform:uppercase">${BRAND}</p>
            <h2 style="margin:0 0 16px;font-size:22px">${b.title}</h2>
            <p style="margin:0 0 12px;line-height:1.5">Chào bạn,</p>
            <p style="margin:0 0 12px;line-height:1.5">${b.reason}</p>
          </td>
        </tr>
        ${action}
        <tr>
          <td style="padding:0 28px 24px">
            <p style="margin:0 0 8px;font-size:14px;color:#5B6478;line-height:1.5">${b.note}</p>
            <p style="margin:0;font-size:14px;color:#5B6478;line-height:1.5">${b.ignore}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px;background:#F5F6F8;font-size:12px;color:#5B6478;line-height:1.5">
            Thư tự động từ ${BRAND} (${DOMAIN}) – website học và chơi về an toàn giao thông. Cần hỗ trợ: <a href="mailto:${CONTACT}" style="color:#1F2A44">${CONTACT}</a>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
`;
}

const site = `website <strong>${BRAND}</strong> – học và chơi về an toàn giao thông`;

export const AUTH_EMAILS: AuthEmail[] = [
  {
    file: "confirm-signup.html",
    supabaseName: "Confirm sign up",
    subject: `Xác minh email – ${BRAND}`,
    html: layout({
      title: "Xác minh email của bạn",
      reason: `Bạn nhận thư này vì địa chỉ <strong>{{ .Email }}</strong> vừa được dùng để tạo tài khoản trên ${site}. Bấm nút dưới đây để xác minh email – xác minh xong, điểm của bạn mới được lưu.`,
      button: { label: "Xác minh email" },
      note: `Nút chỉ dùng được một lần và hết hạn sau ${EXPIRY}.`,
      ignore: "Không phải bạn tạo tài khoản? Hãy bỏ qua thư này – tài khoản sẽ không được kích hoạt.",
    }),
  },
  {
    file: "magic-link.html",
    supabaseName: "Magic link",
    subject: `Đường dẫn đăng nhập – ${BRAND}`,
    html: layout({
      title: "Đăng nhập không cần mật khẩu",
      reason: `Bạn nhận thư này vì có người vừa yêu cầu đăng nhập vào ${site} bằng địa chỉ <strong>{{ .Email }}</strong>. Bấm nút dưới đây để đăng nhập:`,
      button: { label: "Đăng nhập" },
      note: `Nút chỉ dùng được một lần và hết hạn sau ${EXPIRY}.`,
      ignore: "Không phải bạn yêu cầu? Hãy bỏ qua thư này – không ai đăng nhập được nếu không bấm nút trong thư.",
    }),
  },
  {
    file: "reset-password.html",
    supabaseName: "Reset password",
    subject: `Đặt lại mật khẩu – ${BRAND}`,
    html: layout({
      title: "Đặt lại mật khẩu",
      reason: `Bạn nhận thư này vì có người vừa yêu cầu đặt lại mật khẩu cho tài khoản <strong>{{ .Email }}</strong> trên ${site}. Bấm nút dưới đây để đặt mật khẩu mới:`,
      button: { label: "Đặt mật khẩu mới" },
      note: `Nút chỉ dùng được một lần và hết hạn sau ${EXPIRY}.`,
      ignore: "Không phải bạn yêu cầu? Hãy bỏ qua thư này – mật khẩu hiện tại vẫn giữ nguyên.",
    }),
  },
  {
    file: "change-email.html",
    supabaseName: "Change email address",
    subject: `Xác nhận đổi email – ${BRAND}`,
    html: layout({
      title: "Xác nhận đổi email",
      reason: `Bạn nhận thư này vì tài khoản trên ${site} vừa yêu cầu đổi email đăng nhập từ <strong>{{ .Email }}</strong> sang <strong>{{ .NewEmail }}</strong>. Bấm nút dưới đây để xác nhận:`,
      button: { label: "Xác nhận đổi email" },
      note: `Nút chỉ dùng được một lần và hết hạn sau ${EXPIRY}.`,
      ignore: `Không phải bạn yêu cầu? Hãy bỏ qua thư này và đổi mật khẩu ngay; cần giúp thì viết cho ${CONTACT}.`,
    }),
  },
  {
    file: "reauthentication.html",
    supabaseName: "Reauthentication",
    subject: `Mã xác nhận – ${BRAND}`,
    html: layout({
      title: "Mã xác nhận của bạn",
      reason: `Bạn nhận thư này vì tài khoản <strong>{{ .Email }}</strong> trên ${site} vừa yêu cầu một thao tác cần xác nhận lại (ví dụ đổi mật khẩu). Nhập mã dưới đây vào website:`,
      code: true,
      note: `Mã chỉ dùng được một lần và hết hạn sau ${EXPIRY}. Không đưa mã này cho ai.`,
      ignore: "Không phải bạn yêu cầu? Hãy bỏ qua thư này và đổi mật khẩu ngay.",
    }),
  },
];
