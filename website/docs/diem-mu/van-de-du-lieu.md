# Thoát Điểm Mù – vấn đề dữ liệu cần chủ dự án xem

Ghi lại chỗ dữ liệu ngân hàng tình huống có vấn đề. Code **không** sửa nội dung tệp ngân hàng; chủ dự án quyết định rồi gửi bản mới.

## 14/12/2026

1. **Chưa có `ngan-hang-v4_2.json` trong kho.** Trang `/thoat-diem-mu` đang hiện "Chưa nạp dữ liệu". Chép tệp vào
   `website/src/data/diem-mu/` rồi chạy `npm run diem-mu:gen` (có lỗi thì lệnh in danh sách và không ghi tệp).
2. **Cột ảnh trong Excel V4.0 (sheet `04 Anh Video`) là link tìm kiếm Google Images, không phải tệp ảnh.** Nếu V4.2 giữ các
   link đó trong `anh.url` thì web bỏ qua (chỉ hiện ảnh trong `/images/thoat-diem-mu/` do chủ dự án gửi).
3. Kiểm tra V4.1 (101 tình huống): id, core_id không trùng; mọi mã thao tác có trong từ điển; không mã nào vừa đúng vừa sai;
   mọi tình huống có ít nhất một mã sai. Không phát hiện lỗi cấu trúc. Mã BM nhảy số (1…128) do đã gộp trùng – không phải lỗi.
4. Vai chơi lệch: XE_MAY 63, O_TO 16, DI_BO 10, QUAN_SAT 9, XE_DAP 2, XE_LON 1 (chủ dự án chốt 14/12: chưa bổ sung XE_LON).
