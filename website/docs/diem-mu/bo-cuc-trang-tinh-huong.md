# Thoát Điểm Mù – bố cục trang tình huống và hướng làm tiếp (chốt 16/12/2026, CHƯA code)

Chủ dự án đã chốt các điểm dưới đây qua trao đổi. Đây là yêu cầu, chưa có code. Khi làm, hỏi lại chủ dự án trước các mục ghi "chờ quyết".

## 1. Bố cục máy tính – trang `/thoat-diem-mu/:id`
- **Mô phỏng lên đầu trang** (bỏ khung ảnh trống to ở đầu như hiện nay).
- **Chia 8 – 4:**
  - Cột trái (8): khung mô phỏng 3D/2D, thanh thời gian, rồi **Căn cứ pháp luật** (và Nguồn tham khảo) bên dưới.
  - Cột phải (4): ảnh thật, Hiện trường, Loại điểm mù, Cái gì che ai, Đừng làm / Nên làm, Các bước xử lý, **bối cảnh 7 mục hiện đầy đủ, không rút ngắn**.
- Máy tính bảng: cầm ngang (≥ 1024 px) 8 – 4; cầm dọc: mô phỏng trải hết bề ngang, thông tin nhanh hai cột bên dưới (22/12). Responsive đủ máy tính, bảng, điện thoại.
- **Không cắt ý:** các khung Đừng làm/Nên làm, Các bước, Luật giãn theo nội dung, **không thanh cuộn con**, chỉ một thanh cuộn của trang. Chỉ khung mô phỏng có chiều cao cố định (vì là hình). Điều luật dài thì để trang dài ra, không "xem thêm".

**Sửa 17/12 (chủ dự án):** trang trải HẾT bề ngang (lưới 12 cột). Hàng trên: mô phỏng 8 + (ảnh thật, Hiện trường, Loại điểm mù, Cái gì che ai) 4. Các phần còn lại trải ngang toàn trang bên dưới: Đừng làm | Nên làm (2 ô ngang), Các bước (thẻ đánh số xếp ngang), Bối cảnh 7 mục (chia cột), Căn cứ pháp luật, Nguồn. Không dồn thành một cột hẹp dài.

## 2. Ảnh thật
Dải thumbnail nhỏ có mũi tên `<` `>`. Bấm thumbnail mở **lightbox** toàn màn hình (mũi tên, vuốt ngang, Esc, bấm ngoài để đóng) và hiện tác giả, giấy phép, nguồn ngay trong lightbox. Có chữ mô tả (alt).

## 3. Nút Trước / Sau
Chỉ đi **trong phạm vi nhóm**. Hết tình huống cuối của nhóm thì nút Sau sang tình huống đầu của nhóm kế (nhóm 1 → nhóm 2), Trước ở tình huống đầu thì về cuối nhóm trước. Không quay vòng ở nhóm đầu/cuối. Ghi tên nhóm trên nút khi sang nhóm khác.

## 4. Mobile (học sinh dùng nhiều)
- Mô phỏng **ghim đầu màn hình** (~40%).
- **Thanh nút dính đáy:** `[◀ Trước] [▶ Chạy] [Cách sai | Cách đúng] [Sau ▶]`, nút ≥ 44 px. Vuốt ngang chỉ là phụ, luôn có nút bấm.
- Nội dung chia thẻ thu gọn/mở (Hiện trường, Cái gì che ai, Các bước, Bối cảnh 7 mục, Luật). Mở thẻ nào hiện đủ chữ, không cuộn con.
- Nút "Danh sách" mở nhanh bảng chọn tình huống trong nhóm; thông báo ngắn khi sang nhóm khác.
- Máy yếu: mặc định 2D, chỉ bật 3D khi máy đủ mạnh hoặc học sinh chọn (đã có đo FPS).
- Chờ quyết: có nhớ tình huống xem dở và cách đang chọn trên máy học sinh không (cần lưu dữ liệu cục bộ).
- Thứ tự làm đề xuất: ghim mô phỏng + thanh đáy → lightbox ảnh → thẻ thu gọn.

## 5. Mô phỏng
- **Chơi được:** học sinh tự điều khiển xe, không chỉ phát lại.
- **Mũi tên quỹ đạo phải mất cùng phương tiện:** khi mô phỏng xong/xe rời cảnh thì vệt mũi tên cũng biến mất. Bản BM001 hiện tại để lại vệt (lỗi cần sửa).
- Nguồn dữ liệu mô phỏng: bộ do chủ dự án sinh trong `nganhangthoatdiemmu/Sinh Tinh Huong Auto/` (`scenes.json` 101 tình huống, `vocab.json`, ngân hàng V4.3). Cần xác nhận web dùng V4.2 hay chuyển hẳn V4.3 (BM001 hai bản trùng tên, 100 tình huống còn lại chưa so).

## 6. Đưa về database
Chủ dự án muốn **mọi thứ nằm trong database** để chủ động thêm/sửa/xoá khi có khiếu nại bản quyền hoặc tình huống mới. Hiện ảnh, nguồn, 7 mục bối cảnh đã có (migration 082). Còn phải đưa vào:
- chữ tình huống (tên, mô tả, đừng làm, nên làm, các bước, nhóm);
- căn cứ luật (điều khoản gắn tình huống + đoạn trích);
- dữ liệu mô phỏng (JSON mỗi tình huống một dòng, tải theo tình huống; cả bộ ~3,2 MB).

Cần thêm bảng + màn hình sửa trong `/admin/thoat-diem-mu`. Migration chỉ viết file, chủ dự án tự chạy; bảng mới bật RLS, kèm GRANT (SQL từ 30/10/2026). Chờ quyết:
1. Xoá hẳn hay **ẩn** khỏi trang công khai (đề xuất ẩn, khôi phục được).
2. Giữ cả hai nguồn luật (trích nguyên văn Luật 36 của kho + cột "Đối chiếu luật" nháp của bộ mô phỏng) hay chỉ một.
3. Thêm tình huống mới: dán JSON vào trang quản trị hay có công cụ sinh.

## 7. Quy tắc làm việc
- Chờ chủ dự án nói "code" mới làm; "đọc/bàn" = không code. Làm từng bước nhỏ, chủ dự án duyệt rồi sửa.
- Giữ dòng "Nội dung mang tính giáo dục, đang chờ thẩm định chuyên môn" trên mọi trang.
- Số đo trong mô phỏng là giả định để dựng hình, ghi rõ; không bịa điều luật.
