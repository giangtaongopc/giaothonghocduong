# Thoát Điểm Mù – vấn đề dữ liệu cần chủ dự án xem

Ghi lại chỗ dữ liệu ngân hàng tình huống có vấn đề. Code **không** sửa nội dung tệp ngân hàng; chủ dự án quyết định rồi gửi bản mới.

## 14/12/2026

1. ~~Chưa có V4.2~~ – đã nạp 14/12 (101 tình huống, 26 nhóm, 0 lỗi).
2. **Cột ảnh trong Excel V4.0 (sheet `04 Anh Video`) là link tìm kiếm Google Images, không phải tệp ảnh.** V4.2 có trường
   `anh` (url null) – web bỏ qua trường này; ảnh quản lý trong database (migration 082, `/admin/thoat-diem-mu`), nhiều ảnh mỗi tình huống.
3. Kiểm tra V4.1 (101 tình huống): id, core_id không trùng; mọi mã thao tác có trong từ điển; không mã nào vừa đúng vừa sai;
   mọi tình huống có ít nhất một mã sai. Không phát hiện lỗi cấu trúc. Mã BM nhảy số (1…128) do đã gộp trùng – không phải lỗi.
4. Vai chơi lệch: XE_MAY 63, O_TO 16, DI_BO 10, QUAN_SAT 9, XE_DAP 2, XE_LON 1 (chủ dự án chốt 14/12: chưa bổ sung XE_LON).

## 17/12/2026 – mô phỏng nhóm 2 (BM006–BM010, Phương tiện lùi xe)

Dữ liệu cảnh chép từ `nganhangthoatdiemmu/Sinh Tinh Huong Auto/scenes.json` bằng `npm run diem-mu:scenes`
(`website/scripts/gen_diem_mu_scenes.ts`). Các bản vá ghi trong script, tệp ngân hàng giữ nguyên:

1. **BM006 – DỰNG LẠI toàn bộ hiện trường** (chủ dự án yêu cầu 17/12, chọn "cách A", bãi công cộng có biển I.408).
   Ngân hàng: lòng đường → ô đỗ vuông góc dính liền lòng đường → vỉa hè (xe đỗ chiếm dải đường – trái Luật 36/2024
   Điều 18 khoản 6) và bản "Đừng làm" cho ô tô chạy tiến. Bản web: đường 2 làn → bó vỉa → vỉa hè (hạ dốc ở lối vào) →
   hàng rào → bãi đỗ nền bê tông (2 dãy ô, lối đi giữa); xe đi bên phải: ô tô đi lệch phải lối đi, lùi vào ô trống ở dãy bên phải; xe máy từ đường rẽ vào bãi, đi bên phải, luồn sau đuôi ô tô.
   Thời điểm va chạm tính bằng hình học (≈ 11,75 s, 13 km/h như ngân hàng). Số đo là GIẢ ĐỊNH. Code dựng:
   `website/scripts/diem-mu-canh/BM006.ts`. Nên sửa bộ sinh cảnh của ngân hàng theo bố cục này.
2. **Biển dừng, đỗ xe** (chủ dự án yêu cầu 17/12): I.408 "Nơi đỗ xe" ở BM001, BM002, BM004, BM006 (cạnh lối vào bãi), BM009; P.130
   "Cấm dừng xe và đỗ xe" ở BM003 (Luật 36/2024 Điều 18 khoản 4 điểm h) và BM005 (điểm b). BM007, BM008, BM010 (sân
   nhà, hẻm, cổng nhà) không đặt biển đường bộ. I.408 thêm vào `signs/qcvn41.ts` từ chữ OCR trang 132 – chờ thầy cô đối chiếu ảnh trang.
3. BM008: điểm va chạm trong dữ liệu nằm ở **hông phải** xe tải (lúc đuôi xe quét vào hẻm), không hẳn "phía sau thùng xe"
   như mô tả; người đi bộ đi dọc vỉa hè về phía miệng hẻm. Web giữ nguyên – chủ dự án xem có cần chỉnh lời mô tả.
4. Mã biển W.207, W.203 (BM003, BM005) thiếu chữ cái phụ (a/b/c…) theo QCVN 41:2024 → web vẽ hình đơn giản, chưa vẽ đúng mặt biển.
