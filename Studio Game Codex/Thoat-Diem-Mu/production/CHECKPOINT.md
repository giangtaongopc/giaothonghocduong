# Checkpoint MT-022 · 08/12/2026

## Phạm vi đã thực hiện

Đã hoàn thành bản chơi thử một người chơi cục bộ. Đọc các mốc GameStudio-V2, Master GDD, hướng mỹ thuật V8.8/V9, tài liệu triển khai cùng `CHECKPOINT.md` và `tiendo.md`. Dùng bộ Codex Game Studios để phân công mô phỏng, môi trường và tài nguyên, rồi tích hợp, kiểm thử và sửa qua ảnh chụp. Game có nhà, trường, giao lộ, phương tiện, nhân vật, điện thoại hoạt động và phân tích tình huống điểm mù.

## Kết quả kiểm thử

| Kiểm tra | Kết quả đã ghi nhận |
| --- | --- |
| `npm run typecheck` và `npm run build` | Đạt. Bản build khởi động và render trên máy chủ preview cục bộ. Vite có cảnh báo hướng dẫn `use client` từ Lucide và gói cảnh 3D lớn hơn 500 kB trước nén. |
| `npm test` | 9/9 đạt. Gồm cả hai hành trình từ nhà đến cổng trường, tái lập từ seed, thử điều kiện dừng, trạng thái điện thoại, xe qua đường, vạch dừng và va chạm. |
| Playwright desktop 1280×720 | Chọn xe đạp, đổi camera, mở điện thoại, đổi thẻ, chặn mở điện thoại đang chạy, chờ xe tải rẽ, dừng đúng cổng trường và mở replay. Lượt thứ hai chủ động đi vào điểm mù sau xe tải và ghi va chạm. Không có lỗi console hoặc yêu cầu tải tài nguyên trả lỗi trong hai lượt. |
| Playwright trên bản build | Mở điện thoại khi dừng và bấm trực tiếp mục An toàn trên bề mặt màn hình 3D. Tiêu đề và nội dung thay đổi. |
| Chế độ dự phòng 2D | Mô phỏng trình duyệt không cấp WebGL trên bản build. Three.js báo lỗi khởi tạo như dự kiến, ứng dụng chuyển sang bản đồ 2D và nút bắt đầu vẫn chạy. |
| Chrome giả lập cảm ứng | Màn hình dọc 390×844 hiện yêu cầu xoay. Màn hình ngang 844×390 hiển thị và điều khiển hai điểm chạm cùng lúc, phanh dừng hẳn, đổi sang góc người lái xe tay ga. Không có lỗi console. |
| `npm audit --omit=dev` | Không phát hiện lỗ hổng ở các dependency runtime được registry kiểm tra. |
| Kiểm tra mô hình và video | Bảy tệp mô hình có texture nhúng hoặc không cần texture ngoài. Đã giải mã 96 vùng Meshopt, đối chiếu trang ghi công. Video MP4 H.264 960×540, 24 hình/giây. |

Đã kiểm tra ảnh trước và sau khi chỉnh vị trí hông, mũ, camera và bàn tay. Sau rà soát, hình vạch dừng và mô phỏng dùng chung tọa độ để thời điểm báo vượt đèn và vị trí dừng của ô tô khớp với vạch trong cảnh. Đo 90 khung ở viewport 844×390 trên Chrome máy phát triển cho p50 khoảng 10 ms, p95 dao động khoảng 10–30 ms giữa hai lượt. Kết quả chỉ dùng để so sánh ở môi trường này, chưa xác nhận mục tiêu FPS trên Android/iOS thật.

## Bằng chứng

- [Hành trình và va chạm, video MP4](../evidence/hanh-trinh.mp4)
- [Khởi hành](../evidence/01-khoi-hanh.png), [theo xe](../evidence/02-theo-xe.png), [góc người lái](../evidence/03-goc-nguoi-lai.png) và [điện thoại 3D](../evidence/04-dien-thoai.png)
- [Chờ xe tải rẽ](../evidence/05-nhuong-xe-tai.png), [phân tích sau khi tới trường](../evidence/06-phan-tich.png) và [phân tích va chạm](../evidence/07-va-cham.png)
- [Màn hình dọc 390×844](../evidence/08-doc.png) và [xe tay ga ở màn hình ngang 844×390](../evidence/09-ngang-xe-tay-ga.png)

## Lặp lại kiểm thử

Từ thư mục `Thoat-Diem-Mu`, khởi động `npm run dev` và chuẩn bị thư mục `evidence/`. Sau khi cài Playwright CLI và Chromium, chạy các lệnh sau.

```powershell
playwright-cli -s=diemmu open http://127.0.0.1:5188/
playwright-cli -s=diemmu run-code --filename=tools/smoke-browser.js
playwright-cli -s=diemmu run-code --filename=tools/smoke-touch.js
```

`?qa` đưa vị trí, tốc độ và trạng thái ra thuộc tính dữ liệu để tập lệnh chờ đúng thời điểm. Các bài trình duyệt chỉ thao tác bằng bàn phím, con trỏ và điểm chạm, không ghi trạng thái mô phỏng trực tiếp.

## Giới hạn cần biết khi tiếp quản

Khu phố được dựng minh họa, chưa nhập bản đồ thật. Phần điểm mù dùng cấu hình một xe tải tham chiếu, đường bao người đi xe đạp và gương chính cho hai vai. Vùng quét dùng thông số động học phi thực nghiệm của xe tham chiếu. Góc tài xế xe tải trong replay đặt ở mắt tài xế và nhìn qua môi trường, chưa có cabin đầy đủ hoặc gương phản chiếu trực tiếp. Mẫu xe tay ga có hình gương và đồng hồ, phần trình diễn chưa mô phỏng phản chiếu và kim đồng hồ. Hai vai hiện chia sẻ rig và khuôn mặt, chưa có nhân vật phụ huynh riêng. Chuyển động và mô hình để nghiệm thu bản mẫu, chưa đạt kiểm định mỹ thuật hoặc chuẩn đào tạo chính thức.

Các hệ thống âm thanh, sảnh Nguyễn Huệ, cinematic Trái Đất, lựa chọn ngoại hình đầy đủ, giao thông mở rộng, lớp học và dịch vụ trực tuyến đặt sau mốc này. Tiêu chí L2 gồm âm thanh và nghiệm thu mỹ thuật vẫn đang mở. Dự án chạy độc lập, không có tài khoản, API key hay DB. Bản nghiệm thu hiện ở localhost.
