# MT-024 · Xe máy và người lái

Mở [trang xem mẫu](http://localhost:5188/?mau-3d) để thử các động tác đứng, đi bộ, lên xe, chạy thẳng, bẻ lái, phanh và chống chân, xuống xe. Có góc toàn thân, cận nhân vật và góc người lái. Xe và nhân vật cũng được tích hợp vào lựa chọn xe tay ga của game.

- `src/Scooter.tsx` tách hình học từ GLB nguồn. Ghi đông, càng trước, bánh trước, bánh sau và mỗi cần phanh có trục riêng. Đèn hậu tăng cường độ khi phanh. Góc nghiêng áp dụng chung cho xe và người lái.
- `src/Rider.tsx` dùng IK đặt cổ tay theo cụm lái đang quay và đặt chân theo sàn đo từ mô hình. Tay gập ngón khi kéo phanh, thân chồm khi giảm tốc và một chân hạ xuống khi dừng. Trang xem mẫu còn có chuyển động đi bộ, lên xe và xuống xe dựng bằng pose và nội suy.
- Nhân vật là bản chỉnh hình học và vật liệu từ nguồn VRoid CC0. Trang phục đời thường gồm áo nhẹ, quần kaki và giày có đế. Có chỉnh khuôn mặt, tóc và chất liệu da. Phong cách vẫn bán cách điệu. Nguồn được ghi ở [sổ tài nguyên](../ASSETS.md).

Mốc này chưa có animation thu chuyển động người thật. Điểm chạm bàn tay và giày được căn trên mô hình và kiểm tra qua hình ảnh. Chưa kiểm chứng đo lực phanh, giảm xóc hay sai số tiếp xúc qua mọi tư thế. Gương ở trạng thái vật liệu mẫu.

## Bằng chứng

Playwright kiểm tra bảy động tác, ba góc nhìn và ghi nhận 0 lỗi JavaScript trong trang mẫu. Tệp video cho thấy các chuyển động trực tiếp trong trình duyệt. Kiểm tra bộ xe ở góc thứ nhất phát hiện phần cổ áo che camera. Camera và lớp hiển thị đã được sửa, rồi quay lại để xác nhận còn thấy tay nắm và cần phanh.

Chọn xe tay ga trong game, tăng tốc, đổi góc nhìn và phanh dừng trên Chrome đạt. 10 bài kiểm thử mô phỏng đạt. Build gồm kiểm tra TypeScript đạt, có cảnh báo kích thước gói Three.js và chỉ thị của thư viện biểu tượng.

[Cận nhân vật](../evidence/mau-3d/02-can-nhan-vat.png) · [Phanh ở góc người lái](../evidence/mau-3d/07-phanh-goc-nguoi-lai.png) · [Chống chân](../evidence/mau-3d/08-chong-chan.png) · [Video](../evidence/mau-3d/chuyen-dong.mp4)
