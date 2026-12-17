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

1. **BM006 – ĐÃ BỎ khỏi web** (chủ dự án quyết định 17/12/2026): tình huống "xe máy chen sau ô tô đang lùi" không hợp lý – ngân hàng đặt ô đỗ vuông góc dính liền lòng đường và cho ô tô chạy tiến; dựng lại 2 lần (bãi đỗ sau vỉa hè, đi bên phải) chủ dự án vẫn thấy sai logic. Tệp ngân hàng giữ nguyên; web bỏ qua qua `website/src/diemMu/daBo.ts`. Nhóm 2 còn BM007–BM010. Database có thể còn ảnh / bối cảnh của BM006 – không hiện ra đâu, chủ dự án tự xoá nếu muốn.
2. **Biển dừng, đỗ xe** (chủ dự án yêu cầu 17/12): I.408 "Nơi đỗ xe" ở BM001, BM002, BM004, BM009; P.130
   "Cấm dừng xe và đỗ xe" ở BM003 (Luật 36/2024 Điều 18 khoản 4 điểm h) và BM005 (điểm b). BM007, BM008, BM010 (sân
   nhà, hẻm, cổng nhà) không đặt biển đường bộ. I.408 thêm vào `signs/qcvn41.ts` từ chữ OCR trang 132 – chờ thầy cô đối chiếu ảnh trang.
3. **BM008 – dựng lại quỹ đạo xe tải** (chủ dự án 17/12: "lùi góc hẹp, leo lề – bị phạt"): quỹ đạo ngân hàng quay gắt
   (bán kính ≈ 4,7 m), đuôi/hông thùng cắt qua góc vỉa hè ở 34 thời điểm; người đi bộ ở "Nên làm" đứng mãi không đi.
   Web dựng lại: xe tải lùi trong làn phải, vòng cung bán kính 6 m vào giữa hẻm, thân xe luôn cách mép vỉa hè ≥ 0,5 m,
   lùi ≈ 4 km/h; Đừng làm va chạm ở miệng hẻm (tính từ hình học); Nên làm người đi bộ chờ xe vào hẳn hẻm rồi đi tiếp.
   Bán kính 6 m là số giả định gần bán kính quay nhỏ nhất của xe tải nhỏ, chưa đối chiếu catalogue. Ngân hàng nên cập nhật
   `scenes.json` BM008 cho khớp.
4. Mã biển W.207, W.203 (BM003, BM005) thiếu chữ cái phụ (a/b/c…) theo QCVN 41:2024 → web vẽ hình đơn giản, chưa vẽ đúng mặt biển.
5. **BM007 "Nên làm" – dựng lại** (chủ dự án 17/12: "đứng yên chờ chết hả? tài xế không xuống kiểm tra?"): dữ liệu ngân hàng
   chỉ cho xe đứng yên 16 s, trẻ vẫn ngồi trong vùng khuất – trái với chính lời kể của ngân hàng ("Tài xế đi một vòng quanh
   xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm"). Web dựng lại theo lời kể: tài xế xuống xe (1,0 s), đi dọc hông trái
   ra sau đuôi, thấy trẻ (3,6 s), dắt trẻ vòng hông xe vào nhà (trẻ vào nhà 15,6 s), lên xe (16,6 s), lùi chậm ≈ 4 km/h
   từ 17,0 s, không va chạm. Ngân hàng nên cập nhật `scenes.json` BM007 phương án right cho khớp (thêm người tài xế).
   Trường mới của dữ liệu cảnh (bản vá web): `hien` (khoảng thời gian một người xuất hiện), `taiXeCua` (tài xế đã xuống xe).
