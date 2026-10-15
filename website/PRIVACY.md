# Chính sách dữ liệu (bản dễ hiểu)

Nội dung này hiển thị cho học sinh và phụ huynh tại trang `/quyen-rieng-tu` (`src/pages/Privacy.tsx`). Sửa ở cả hai nơi.

## Website thu những gì?
- Biệt danh do học sinh tự chọn (hiện trên bảng xếp hạng).
- Lớp và trường (khi nhập mã trường do thầy cô phát).
- Họ tên in trên chứng nhận – chỉ khi học sinh tự điền, và chỉ chủ tài khoản thấy.
- Tài khoản mã học sinh: giáo viên của trường có thể ghi **họ tên thật** (bảng `student_names`, không cấp quyền bảng – chỉ đọc / ghi qua hàm của giáo viên trường / quản trị quyền "students") để đối chiếu khi cho vào phòng thi đấu (quyết định của quản trị 15/10/2026).
- Điểm và mã lỗi của từng lượt chơi.
- Email – chỉ khi chủ động gắn để giữ tài khoản, hoặc khi thầy cô đăng nhập.

## Website KHÔNG thu
- Số điện thoại, ngày sinh, địa chỉ, ảnh, camera, micro, vị trí.
- Không quảng cáo, không công cụ theo dõi của bên thứ ba.

## Dùng để làm gì?
- Tính điểm, xếp hạng tuần, cấp chứng nhận.
- Chế độ thi đấu: đối chiếu đúng người trước khi cho vào phòng; điểm từng phần ghi đúng thành viên đã thi phần đó.
- Thầy cô xem số liệu **tổng hợp theo lớp** của trường mình để dạy tốt hơn.

## Ai thấy gì?
- Công khai: biệt danh, lớp, trường, điểm tuần.
- Trang tra cứu chứng nhận: họ tên đã che bớt, trường, tuần, điểm, ngày cấp.
- Giáo viên: số liệu tổng hợp của trường mình.
- Họ tên thật của học sinh: chỉ giáo viên của trường đó và quản trị – không bao giờ lên màn hình chung (máy chiếu, bảng điểm) hay máy học sinh khác (chỉ biệt danh + tên đội).

## Lưu giữ & xoá
- Lượt chơi bỏ dở / không hợp lệ tự động xoá sau 30 ngày (pg_cron).
- Nút “Xoá tài khoản” trong trang Hồ sơ xoá vĩnh viễn toàn bộ dữ liệu (Edge Function `delete-account`, cascade).

## Trước khi triển khai thật
- Nhà trường thông báo và xin ý kiến đồng ý của phụ huynh; website có ô xác nhận khi đăng ký.
- Đối chiếu quy định hiện hành về bảo vệ dữ liệu cá nhân, đặc biệt với trẻ em.
- Bật sao lưu cơ sở dữ liệu; quy trình sự cố: xoay khoá → tắt tính năng lỗi → điều tra log → thông báo nhà trường.
