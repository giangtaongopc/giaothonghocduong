# Phòng thử góc nhìn người lái

## 0.0.2

- Thêm điều khiển xe, hai cánh tay với IK hai đoạn, năm ngón có ba xương và trọng số da mỗi ngón, cùng điện thoại 3D dùng nội dung HTML. Neo nắm lấy từ mã dựng VEH-MOTO-001 và đổi sang tọa độ node `steer` sau khi xác nhận GLB đã gộp lưới tay nắm.
- Ba cuốc mô phỏng có điểm đón, điểm trả và điểm thưởng. Xe phải dừng trong vòng tương ứng để đón hoặc giao. Cảnh hỗ trợ FPS, TPS, bàn phím, nút chạm và mở rộng khung lái.
- Dùng lại BikeModel, thuật toán IK hai đoạn của dự án, nhân vật nam/nữ cho TPS, âm thanh còi có sẵn và các thư viện đã khóa phiên bản. Three 0.186.1, React Three Fiber 9.8.1 và drei 10.7.9 đều là MIT theo metadata cài đặt. Qua các nguồn được giao, giữ IK hiện có thay cho CCDIK và dùng drei Html thay cho ảnh giao diện. Không nhập mã hoặc model của các repository tham chiếu.
- Vitest toàn vùng GameStudio V2 đạt 155 test trên lượt chạy có gương và nhân vật TPS. Playwright đã hoàn tất ba chuyến, ví lần lượt đạt 18, 32 và 48 điểm ảo. Đã kiểm thử từ chối cuốc, cất máy, chuyển TPS, đổi nữ sinh, khóa điện thoại khi di chuyển, gương trái và bố cục 667×375. Bằng chứng nằm trong `GameStudio-V2/evidence/lab/fps-0.0.2/`.
- Cần phanh của GLB được tách từ hình học của bản sao trong phòng thử. Camera gương phía sau kết xuất vào texture cỡ 192×128 khi giữ nút nhìn gương. Chuyển động chạm tính đích từ vị trí nút trên màn hình.
- Đếm callback animation frame trong 1,8 giây trên máy chạy Playwright: khoảng 60 FPS ở 1440×900 và 61 FPS ở viewport 844×390 sau khi xe dừng. Đây là phép đo ngắn ở chế độ giả lập kích thước.
- Bản nộp thử còn cần đo trên thiết bị thật và kiểm tra clipping ở nhiều góc lái hơn. Tiếp xúc ngón–điện thoại được điều khiển theo điểm neo và tư thế, chưa có mô phỏng va chạm theo bề mặt. Vé cuốc, tiền và vị trí đều là dữ liệu mô phỏng.

Bản 0.0.1 đang làm. Mở `/game-3d-lab?muc=codex`, chọn FPS. Cảnh dùng SafeCanvas và xe GLB VEH-MOTO-001 từ kho nội bộ. Có chuyển camera và bảng cuốc xe khi xe đang đỗ. Chưa thêm dependency hoặc nhập tài nguyên ngoài.

Ba test Vitest đạt cho các chuyển trạng thái nhận, từ chối, gắn và cất điện thoại. Playwright đã xác minh nút nhận cuốc và chụp canvas ở viewport 1440×900, 844×390. Ảnh sau chỉnh camera nằm trong `.playwright-cli/fps-lab-final-*.png`. Chưa có video hoặc build nghiệm thu.

Phần tiếp theo gồm đo neo của tay lái xe gắn máy, dựng lưới tay có xương ngón, gắn điện thoại 3D vào các neo, làm điều khiển và hành trình thật trong lab. Chỉ chuyển trạng thái nộp thử sau khi kiểm tra đầy đủ các hành động.
