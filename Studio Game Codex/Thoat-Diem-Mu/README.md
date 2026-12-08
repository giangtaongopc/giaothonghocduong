# Giao thông học đường – Thoát Điểm Mù

Bản chơi thử 3D độc lập. Lái từ nhà đến trường qua giao lộ có xe tải rẽ phải. Sau khi dừng đúng điểm đến hoặc va chạm, xem lại hành trình và bật riêng lớp điểm mù hoặc lớp vùng thân xe quét qua.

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

Trên màn hình cảm ứng, xoay ngang và giữ nút đạp/ga đồng thời với nút rẽ. Khi đến gần xe tải, dừng ở phía sau và chờ xe rẽ xong. Rẽ phải ở ngã tư khi hướng đi thông thoáng, sau đó phanh tới khi dừng hẳn ở cổng trường. Có thể dùng điện thoại khi dừng ở nhà hoặc ô dừng ven đường.

## Bàn giao

- [Thiết kế, quyết định kỹ thuật và backlog](design/vertical-slice.md)
- [Checkpoint và kiểm thử](production/CHECKPOINT.md)
- [Nguồn và giấy phép mô hình](ASSETS.md)
- [Nguồn cấu hình hình học điểm mù](src/vision/NGUON.md)

Ứng dụng chạy một người chơi trên máy, không yêu cầu tài khoản, khóa API hoặc cấu hình Supabase. Mô hình phạm vi điểm mù hiện dùng xe tải tham chiếu, cần kiểm chứng chuyên môn trước khi sử dụng trong giáo trình chính thức.
