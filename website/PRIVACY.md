# Chính sách dữ liệu (bản dễ hiểu) – phiên bản 2026-12-07

Nội dung này hiển thị cho học sinh và phụ huynh tại trang `/quyen-rieng-tu` (`src/pages/Privacy.tsx`), kèm Điều khoản
sử dụng ở `/dieu-khoan` (`src/pages/Terms.tsx`). Sửa ở cả hai nơi và **tăng phiên bản** ở `src/lib/site.ts`
(`PRIVACY_VERSION`) + `app_settings.privacy_version` (migration 022) – phiên bản được ghi vào bằng chứng phụ huynh đồng ý.

## Website thu những gì?
- Biệt danh + ảnh đại diện: chọn từ **bộ hình có sẵn** hoặc **tự tải lên** (JPG/PNG/WebP ≤ 5 MB, kho Storage công khai
  `profile-avatars/<uid>/`, migration 076–077) – ảnh hiện công khai cạnh biệt danh; trang khuyên không dùng ảnh lộ mặt / thông tin cá nhân.
- **Năm sinh** (chỉ năm) – để biết có cần phụ huynh xác nhận; không hiện cho ai. Khai một lần; sửa phải gửi yêu cầu, quản trị duyệt.
- **Khu vực** (tỉnh/thành, danh mục 34 tỉnh – migration 005) – để xếp hạng theo tỉnh; đổi tối đa 2 lần / 30 ngày (cấu hình
  `app_settings.province_changes_per_month`). Tài khoản mã học sinh: khu vực theo tỉnh của trường.
- **Email** khi đăng ký bằng email / Google / Facebook. Đăng nhập Google hoặc Facebook: trigger `strip_oauth_profile` xoá họ tên, ảnh khỏi
  `auth.users` / `auth.identities` – chỉ giữ email + mã định danh.
- **Email phụ huynh** (khi tài khoản cần phụ huynh xác nhận), thời điểm trả lời, phiên bản chính sách (bảng
  `parent_consents`, không cấp quyền bảng cho client; mã xác nhận chỉ lưu bản băm).
- Lớp và trường (nếu có). Họ tên in trên chứng nhận – chỉ khi học sinh tự điền, và chỉ chủ tài khoản thấy.
- Tài khoản mã học sinh: giáo viên của trường có thể ghi **họ tên thật** (bảng `student_names`, chỉ đọc / ghi qua hàm của giáo
  viên trường / quản trị quyền "students") để đối chiếu khi cho vào phòng thi đấu (quyết định của quản trị 15/10/2026).
- Điểm và mã lỗi của từng lượt chơi.

## Website KHÔNG thu
- Họ tên thật (trừ hai trường hợp ở trên), số điện thoại, ngày tháng sinh, địa chỉ, ảnh trong máy (trừ ảnh đại diện tự tải lên), camera, micro, vị trí.
- Không quảng cáo, không công cụ theo dõi của bên thứ ba.

## Khi nào điểm được lưu? (luật "được lưu điểm" – hàm `can_save_scores`, migration 022)
- Không đăng nhập: chơi được, không lưu điểm.
- Đăng nhập: email đã xác minh + hồ sơ đủ (biệt danh, năm sinh, khu vực, ảnh) + phụ huynh đồng ý nếu cần. Áp cho mọi điểm
  (màn chơi, bảng xếp hạng tuần, "tiến bộ nhất", chứng nhận, Chơi nhanh).
- Cần phụ huynh khi: không phải tài khoản trường cấp và (năm nay theo giờ VN − năm sinh) ≤ `app_settings.parent_consent_age`
  (16) – chỉ biết năm nên chọn phía an toàn. Ngưỡng không hiện trên màn hình.
- Tài khoản mã học sinh do trường cấp: nhà trường chịu trách nhiệm thông báo / xin ý kiến phụ huynh → không cần bước này.

## Dùng để làm gì?
- Tính điểm, xếp hạng, cấp chứng nhận.
- Chế độ thi đấu: đối chiếu đúng người trước khi cho vào phòng; điểm từng phần ghi đúng thành viên đã thi phần đó.
- Thầy cô xem số liệu **tổng hợp** của trường mình để dạy tốt hơn.

## Ai thấy gì?
- Công khai: biệt danh, ảnh đại diện, lớp, trường, tỉnh, điểm. Không lộ email, năm sinh, mã người dùng.
- Trang tra cứu chứng nhận: họ tên đã che bớt, trường, tuần, điểm, ngày cấp.
- Phụ huynh (trang `/phu-huynh`, qua đường dẫn trong thư): biệt danh, ảnh đại diện, trạng thái đồng ý.
- Giáo viên: số liệu tổng hợp của trường mình. Quản trị: khi xử lý yêu cầu / vi phạm.
- Họ tên thật của học sinh: chỉ giáo viên của trường đó và quản trị – không bao giờ lên màn hình chung.

## Lưu giữ & xoá
- Hồ sơ, điểm, bằng chứng đồng ý: giữ tới khi xoá tài khoản.
- Lượt chơi bỏ dở / không hợp lệ tự động xoá sau 30 ngày (pg_cron).
- Nút "Xoá tài khoản" trong trang Hồ sơ xoá vĩnh viễn toàn bộ dữ liệu (Edge Function `delete-account`, cascade). Test
  `supabase/tests/accounts.test.ts` kiểm tra mọi bảng có khoá ngoại tới tài khoản đều sạch. Còn lại (không xoá được):
  chỗ ngồi thi đấu chỉ giữ biệt danh (`user_id` thành null) và nhật ký điều hành thi đấu (chỉ thêm, mã người dùng không
  còn liên kết với ai).

## Trước khi triển khai thật
- Đối chiếu quy định hiện hành về bảo vệ dữ liệu cá nhân, đặc biệt với trẻ em; xin ý kiến nhà trường; duyệt nội dung
  Chính sách + Điều khoản (bản hiện tại là bản nháp của nhóm dự án).
- Bật sao lưu cơ sở dữ liệu; quy trình sự cố: xoay khoá → tắt tính năng lỗi → điều tra log → thông báo nhà trường.

## Hướng dẫn xoá dữ liệu (`/quyen-rieng-tu#xoa-du-lieu` – URL xoá dữ liệu khai cho ứng dụng Facebook)
- Đăng nhập → Hồ sơ → "Xoá tài khoản" → Edge Function `delete-account`: xoá tệp trong `profile-avatars/<uid>/` rồi
  `auth.admin.deleteUser` (các bảng nối `on delete cascade`).
- Đăng nhập bằng Facebook: hướng dẫn gỡ ứng dụng "Giao Thông Học Đường" trong Cài đặt Facebook → Ứng dụng và trang web.
- Không đăng nhập được: nhắn trang Facebook "Giao thông học đường", quản trị xác minh rồi xoá.
