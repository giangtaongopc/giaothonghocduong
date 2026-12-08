# Giao thông học đường – Thoát Điểm Mù

Bản chơi thử 3D độc lập. Xuất phát trên Pasteur, rẽ vào Lý Tự Trọng, qua Đồng Khởi và dừng trước cổng Trường THCS–THPT Trần Đại Nghĩa. Bản đồ khu vực Quận 1 cũ lấy đường và mặt bằng công trình từ OpenStreetMap. Sau khi dừng đúng điểm đến hoặc va chạm, xem lại hành trình và bật riêng lớp điểm mù hoặc lớp vùng thân xe quét qua.

## Chạy trên máy

Yêu cầu Node.js 22.12 trở lên và trình duyệt có WebGL 2.

```powershell
npm ci
npm run dev
```

Mở [127.0.0.1:5188](http://127.0.0.1:5188/). Để thử bản build trong thư mục `dist/`, dừng máy chủ dev rồi chạy `npm run build` và `npm run preview`.

| Thao tác | Bàn phím |
| --- | --- |
| Đạp xe hoặc lên ga | W hoặc ↑ |
| Phanh | S, ↓ hoặc Space |
| Rẽ | A/D hoặc ←/→ |
| Đổi góc nhìn | C |
| Mở hoặc cất điện thoại | P |
| Bấm chuông | B |

Trên màn hình cảm ứng, xoay ngang và giữ nút đạp/ga đồng thời với nút rẽ. Theo các mốc nhiệm vụ ở góc trái. Khi đến gần xe tải, dừng phía sau và chờ xe rẽ xong. Rẽ phải, đi thẳng qua Đồng Khởi rồi phanh trong ô dừng phía cổng trường. Có thể dùng điện thoại khi dừng ở nhà hoặc ô dừng ven đường. Tiếng xe, chuông và tín hiệu nhiệm vụ mở sau khi bấm **Bắt đầu hành trình**. Nút loa bật/tắt âm thanh.

## Bàn giao

- [Thiết kế, quyết định kỹ thuật và backlog](design/vertical-slice.md)
- [Bản cập nhật tuyến Quận 1](production/QUAN-1.md)
- [Mẫu xe máy và người lái](production/MAU-3D.md)
- [Checkpoint và kiểm thử](production/CHECKPOINT.md)
- [Nguồn và giấy phép mô hình](ASSETS.md)
- [Nguồn cấu hình hình học điểm mù](src/vision/NGUON.md)

Ứng dụng chạy một người chơi trên máy, không yêu cầu tài khoản, khóa API hoặc cấu hình Supabase. Mô hình phạm vi điểm mù hiện dùng xe tải tham chiếu, cần kiểm chứng chuyên môn trước khi sử dụng trong giáo trình chính thức.
