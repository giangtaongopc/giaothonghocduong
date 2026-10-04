# Việc cần làm – Thoát Điểm Mù

> Ghi lại ngày 01/10/2026 để mai làm tiếp.
> Web: https://giaothonghocduong.vercel.app · Repo: https://github.com/giangtaongopc/giaothonghocduong

## Đã xong
- [x] Trang quản trị `/admin` (code đã đẩy lên GitHub, commit đứng tên `giangtaongopc`, không có `.env`).
  - Tạo trường: nhập tên, hệ thống tự sinh mã tham gia 8 ký tự (bỏ ký tự dễ nhầm O/0, I/1). Có nút sao chép và nút **Đổi mã** khi mã bị lộ.
  - Cấp quyền giáo viên: nhập email + chọn trường. Thu hồi quyền chỉ cần 1 nút.
  - Bảo mật: mọi thao tác đều được server kiểm tra lại có phải admin không.
- [x] Đã kiểm tra cú pháp SQL, build và 53 test đều qua.
- [x] Đã chạy file 004 trên Supabase (04/10/2026). Còn: thử trang `/admin` trên database thật.

> Làm theo thứ tự dưới đây – tất cả trong dashboard, **không gửi key/mật khẩu qua chat**.

## Bước 1 – Chạy SQL
- [ ] Nếu chưa chạy `003_service_role_grants.sql` thì chạy trước.
- [x] Mở `website/supabase/migrations/004_admin.sql`, dán vào **SQL Editor** → **Run**. (đã chạy 04/10/2026)

## Bước 2 – Cài đặt gửi email (bắt buộc, nếu không sẽ không nhận được email đăng nhập)
- [ ] Gmail: bật **Xác minh 2 bước**, rồi tạo **App Password** tại `myaccount.google.com/apppasswords` (mã 16 ký tự).
- [ ] Supabase → **Authentication → Emails → SMTP Settings**, bật Custom SMTP:
  - Host: `smtp.gmail.com` · Port: `465`
  - Username: địa chỉ Gmail
  - Password: App Password vừa tạo (chỉ dán ở đây, không gửi cho ai)
  - Sender name: `Thoát Điểm Mù`
- [ ] **Emails → Templates → Magic link**: dán nội dung `website/supabase/templates/magic-link.html`.
  Subject: `Đường dẫn đăng nhập Thoát Điểm Mù`
- [ ] **Authentication → URL Configuration**:
  - Site URL: `https://giaothonghocduong.vercel.app`
  - Redirect URLs: thêm `https://giaothonghocduong.vercel.app/**` và `http://localhost:5173/**`

## Bước 3 – Tự cấp quyền admin cho mình
- [ ] Mở web → **Đăng nhập → tab Thầy cô**, nhập Gmail, bấm đường dẫn trong email, hoàn tất hồ sơ.
- [ ] Vào SQL Editor, chạy (thay email của bạn, gõ trực tiếp trong Supabase):
  ```sql
  update public.profiles set role = 'admin'
  where id = (select id from auth.users where email = 'email-cua-ban@gmail.com');
  ```
- [ ] Vào `giaothonghocduong.vercel.app/admin`, tạo trường đầu tiên, phát mã cho học sinh.

## Lưu ý
- Khi cấp quyền giáo viên: thầy cô phải **đăng nhập web một lần trước** (tab Thầy cô, bấm link trong email), sau đó mới cấp quyền cho email đó trong `/admin` được.
- Kẹt bước nào thì chụp màn hình gửi Claude.

## Để sau
- [ ] Deploy 2 hàm API (`submit-score`, `delete-account`) lên Supabase + đặt `ALLOWED_ORIGIN`.
- [ ] Bật CAPTCHA (Cloudflare Turnstile) trước khi cho học sinh dùng thật.
- [ ] Màn 1 “Ngồi ghế tài xế”, màn 3 “Đến trường an toàn”.
- [ ] Thầy cô đối chiếu nội dung pháp lý trong bài học.
