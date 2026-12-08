# Hình học xe tải

Bộ dữ liệu này là ảnh chụp cục bộ từ `website/src/game/vision/` của dự án Giao thông học đường. Bản mẫu có thể build độc lập từ thư mục của nó. Các tệp `specs.ts`, `sweep.ts`, `data/mirrorCalibration.ts` và `data/zones.json` được giữ nguyên từ nguồn tại thời điểm tạo bản mẫu.

- `specs.ts` định nghĩa kích thước, cấu trúc cabin, vị trí mắt, gương và động học theo hồ sơ nguồn của phiên bản `2026-11-12.1`.
- `data/zones.json` chứa đa giác tính sẵn cho trường hợp người đi xe đạp và cấu hình chỉ dùng gương chính. Bản mẫu sử dụng cùng trường hợp tham chiếu để hiển thị và phân loại khi thử xe tay ga.
- `sweep.ts` tính riêng vùng thân xe quét khi rẽ. Mô phỏng áp dụng cùng bán kính quay của tâm cầu sau rồi đặt kết quả lên giao lộ.
- Mẫu xe tải thùng dài 8,6 m, rộng 2,4 m, cao 3,45 m. Các giá trị của mẫu và vị trí mắt là ước lượng trong hồ sơ nguồn. Cần đối chiếu với xe thực và kiểm tra chuyên môn trước khi sử dụng kết quả làm dữ liệu giáo dục chính thức.
