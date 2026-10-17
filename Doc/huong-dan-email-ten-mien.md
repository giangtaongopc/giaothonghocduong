# Hướng dẫn email + tên miền (GĐ-B) – giaothonghocduong.com

Mục tiêu: thư **xác minh email, quên mật khẩu, xin phép phụ huynh** gửi từ `no-reply@giaothonghocduong.com`, vào **hộp thư
chính** của Gmail (không vào Spam); phụ huynh / thầy cô trả lời thì thư về `lienhe@giaothonghocduong.com` → Gmail của bạn.

Phần code đã xong (mẫu thư tiếng Việt, hàm gửi thư phụ huynh, chuyển hướng tên miền). Dưới đây là phần **bạn** làm trên
các trang quản lý – khoảng 30–45 phút. **Không gửi khoá (API key) qua chat**: tự dán vào đúng ô ghi bên dưới.

Tên miền đang dùng DNS ở **Cloudflare** (`anton.ns.cloudflare.com`, `stephane.ns.cloudflare.com`) → mọi bản ghi DNS thêm ở
Cloudflare → chọn `giaothonghocduong.com` → **DNS → Records**.

---

## Bước 1 – Hộp thư nhận lienhe@ (Cloudflare Email Routing, miễn phí)
1. Cloudflare → `giaothonghocduong.com` → **Email** → **Email Routing** → **Bắt đầu / Get started**.
2. *Custom address*: `lienhe` → *Destination*: Gmail của bạn → Cloudflare gửi thư xác nhận vào Gmail → bấm xác nhận.
3. Cloudflare đề nghị **thêm bản ghi MX + TXT** → bấm **Add records and enable**.
4. Thử: gửi một thư tới `lienhe@giaothonghocduong.com` → thư phải về Gmail của bạn.

## Bước 2 – Resend (dịch vụ gửi thư)
1. Vào **resend.com** → đăng ký (nên dùng Gmail của dự án).
2. **Domains → Add Domain** → nhập `giaothonghocduong.com` → *Region*: **Tokyo (ap-northeast-1)** (gần Việt Nam).
3. Resend hiện 3 bản ghi (DKIM + 2 bản ghi tên miền con `send`). Hai cách thêm:
   - **Tự động**: nếu Resend có nút đăng nhập Cloudflare (*Auto configure*) → bấm, cho phép là xong.
   - **Tay**: Cloudflare → DNS → **Add record**, chép **đúng** từng dòng của Resend:

     | Loại | Name | Nội dung (lấy y nguyên từ Resend) | Ghi chú |
     |---|---|---|---|
     | TXT | `resend._domainkey` | `p=MIGfMA0G…` (khoá DKIM rất dài) | |
     | MX | `send` | `feedback-smtp.ap-northeast-1.amazonses.com` | Priority `10` |
     | TXT | `send` | `v=spf1 include:amazonses.com ~all` | |
4. Quay lại Resend → **Verify DNS Records** → chờ vài phút tới khi ghi **Verified**.
5. **API Keys → Create API Key**: tên `supabase`, *Permission* **Sending access**, *Domain* `giaothonghocduong.com` →
   bấm tạo → **chép khoá ngay** (chỉ hiện một lần). Dùng khoá này ở Bước 4 và Bước 6.

## Bước 3 – DMARC (Cloudflare → DNS → Add record)
| Loại | Name | Nội dung |
|---|---|---|
| TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:lienhe@giaothonghocduong.com; adkim=r; aspf=r` |

`p=none` = chỉ theo dõi, chưa chặn. Sau 2–4 tuần thư đều đạt → đổi thành `p=quarantine` (thư giả mạo tên miền vào Spam).
Báo cáo DMARC (tệp .zip/.xml) sẽ về lienhe@ → Gmail – không cần mở, chỉ để tham khảo.

## Bước 4 – Supabase gửi thư bằng Resend (SMTP)
Supabase → **Authentication → Emails → SMTP Settings** → bật **Enable Custom SMTP**:

| Ô | Giá trị |
|---|---|
| Sender email | `no-reply@giaothonghocduong.com` |
| Sender name | `Thoát Điểm Mù` |
| Host | `smtp.resend.com` |
| Port | `465` |
| Minimum interval between emails | `60` (giây) |
| Username | `resend` |
| Password | **khoá API Resend** (Bước 2.5) |

Bấm **Save**. Sau đó **Authentication → Rate Limits → Rate limit for sending emails**: đặt `30` thư / giờ (gói miễn phí
của Resend: **100 thư / ngày, 3.000 thư / tháng** – ngày có nhiều học sinh đăng ký thì xem mục "Giới hạn" cuối trang).

## Bước 5 – Mẫu thư tiếng Việt
Supabase → **Authentication → Emails → Templates**. Mỗi mẫu: dán **Subject**, chuyển ô nội dung sang **Source** rồi dán
toàn bộ tệp `.html` (trong thư mục `website/supabase/templates/`):

| Mẫu | Subject | Tệp |
|---|---|---|
| Confirm sign up | Xác minh email – Thoát Điểm Mù | `confirm-signup.html` |
| Magic link | Đường dẫn đăng nhập – Thoát Điểm Mù | `magic-link.html` |
| Reset password | Đặt lại mật khẩu – Thoát Điểm Mù | `reset-password.html` |
| Change email address | Xác nhận đổi email – Thoát Điểm Mù | `change-email.html` |
| Reauthentication | Mã xác nhận – Thoát Điểm Mù | `reauthentication.html` |

Kiểm tra **Authentication → Sign In / Providers → Email → Email OTP Expiration** = `3600` (thư ghi "hết hạn sau 1 giờ").

## Bước 6 – Khoá cho thư gửi phụ huynh
Supabase → **Edge Functions → Secrets** → **Add new secret**: Name `RESEND_API_KEY`, Value = **khoá API Resend** → Save.
(`MAIL_FROM`, `MAIL_REPLY_TO`, `SITE_URL` đã được đặt sẵn.)

## Bước 7 – Tên miền trên Vercel
1. Vercel → project → **Settings → Domains** → **Add** `www.giaothonghocduong.com` → chọn **Redirect to
   giaothonghocduong.com** (308). Sửa xong lỗi chứng chỉ của `www`.
2. Cloudflare → DNS: các bản ghi trỏ về Vercel (A của `giaothonghocduong.com`, CNAME `www`) để **DNS only** (đám mây xám).
3. `giaothonghocduong.vercel.app` tự chuyển về `.com` (đã cài trong `vercel.json`).

## Bước 8 – Kiểm tra
- Nhờ Claude chạy (hoặc tự chạy trong thư mục `website`): `npm run check:email-dns` → mọi dòng **ĐẠT**.
- Thử thật với một Gmail:
  1. Đăng ký tài khoản email mới trên website → thư **Xác minh email**.
  2. "Quên mật khẩu" → thư **Đặt lại mật khẩu**.
  3. Tài khoản khai năm sinh nhỏ tuổi → Hồ sơ → "Gửi thư" cho bố mẹ → thư **xin phép phụ huynh**.
- Mỗi thư: phải ở **Hộp thư đến** (không phải Spam / Quảng cáo). Mở thư → ⋮ → **Hiển thị bản gốc** → ba dòng
  **SPF: PASS**, **DKIM: PASS**, **DMARC: PASS**.

## Giới hạn & khi nào nâng cấp
- Resend miễn phí: 100 thư / ngày. Một buổi cho cả trường đăng ký bằng email (mỗi bạn 1 thư xác minh) có thể vượt → dùng
  **mã học sinh do trường cấp** hoặc **Google** (không tốn thư), hoặc nâng gói Resend trong tháng cao điểm.
- Supabase Auth giới hạn số thư theo giờ (Bước 4) – nếu học sinh báo "đợi vài phút", tăng giới hạn đó.
