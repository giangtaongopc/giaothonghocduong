# Vertical slice · Đi học qua giao lộ

Từ MT-023, bản chơi dùng tuyến đường và mặt bằng OpenStreetMap trong khu vực Pasteur, Lý Tự Trọng và Đồng Khởi. Xem [quyết định và đối chiếu dữ liệu bản cập nhật](../production/QUAN-1.md). Các nhận định về khu phố hư cấu ở dưới mô tả mốc MT-022 trước khi thay bản đồ.

## Trải nghiệm

Người chơi xuất phát trước nhà, chọn xe đạp với vai học sinh hoặc xe tay ga với vai người trưởng thành. Tuyến chạy đi thẳng, rẽ phải qua giao lộ rồi dừng cạnh cổng trường. Ô dừng xe đánh dấu trên đường cho phép mở bản đồ và hướng dẫn an toàn trong điện thoại 3D. Một ô tô di chuyển theo đèn và một xe tải rẽ phải sau khi người chơi đến gần.

Trò chơi cho người chơi tự điều khiển. Chạm xe đang chạy sẽ dừng mô phỏng và mở replay. Điều kiện hoàn thành kiểm tra vị trí và tốc độ ở cổng trường. Phân tích ghi thời gian ở điểm mù và vùng quét riêng biệt, cùng trạng thái đã dừng chờ. Có thể tua, phát và chuyển góc nhìn trong replay.

## Quyết định kỹ thuật

| Quyết định | Lý do và phạm vi |
| --- | --- |
| Dự án Vite riêng cùng cấp bộ Codex Game Studios | Chạy và build độc lập với website, V1 và V2. Single player, toàn bộ trạng thái phiên nằm trên máy. |
| Mô phỏng thuần TypeScript ở 60 bước/giây | Đồng hồ mô phỏng tách khỏi Three.js. Seed và cùng chuỗi điều khiển cho kết quả có thể tái hiện. Replay lấy mẫu mỗi sáu bước và chụp khung cuối. |
| Tách cầu nối render khỏi trạng thái giao thông | React quản lý HUD và tương tác, R3F đọc trực tiếp khung mô phỏng. Cảnh 3D tải động. Hình tĩnh nhiều chi tiết dùng instancing, DPR giới hạn 1,5. |
| Giữ hình học điểm mù có phiên bản | Chụp phần dữ liệu xe tải cần thiết từ công cụ vision sẵn có. Vùng khuất theo tư thế xe tải. Vùng quét tính theo quỹ đạo cầu sau và giữ nguyên trong tọa độ giao lộ. |
| Khu phố hư cấu lấy cảm hứng đô thị Việt Nam | Mặt tiền và đường phố do dự án dựng. Tên trường dùng theo đề bài. Chưa nhập dữ liệu GIS và chưa xác minh mặt tiền, vị trí cổng hay tuyến đường thật. |
| Mô hình hoàn chỉnh có nguồn | VRM, xe và mũ từ kho đã dùng trước đây với sổ giấy phép. Điện thoại tự dựng bằng Blender. Đạo cụ có nội dung cập nhật theo trạng thái, có vùng bấm trên bề mặt và nút HTML tương ứng. |
| Dùng một rig nhân vật trong mốc đầu | Hai vai dùng chung mẫu hình thể và khuôn mặt. Tay bám các điểm nắm đo riêng ở từng xe bằng IK. Hệ thống ngón, chân đạp và chớp mắt chỉ phục vụ bản chơi thử. |

Tuyến thật trong mốc sau sẽ cần quyết định nguồn ở từng lớp dữ liệu và quy tắc ghi công. Đã đối chiếu hướng dẫn cấp phép của hai nguồn ứng viên. [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overture Maps](https://docs.overturemaps.org/attribution/)

## Bản đồ mã nguồn

| Tệp | Trách nhiệm |
| --- | --- |
| `src/simulation.ts`, `src/vision/` | Quy tắc lái, đèn và xe qua đường, va chạm, replay, dữ liệu điểm mù và vùng quét. |
| `src/App.tsx`, `src/input.ts`, `src/CourseMap.tsx` | Chọn vai, bàn phím và cảm ứng, điều kiện mở điện thoại, HUD, chế độ 2D và trình điều khiển replay. |
| `src/Scene.tsx`, `src/Neighborhood.tsx` | Cầu nối mô phỏng–3D, môi trường, các góc camera, vật thể điện thoại và lớp phân tích. |
| `src/Rider.tsx`, `src/riderRig.ts`, `src/models.ts` | Tải GLB/VRM, thông số gắn tay, IK và thao tác nhân vật. |
| `tools/smoke-browser.js`, `tools/smoke-touch.js` | Các thao tác kiểm thử trên trình duyệt và cách lấy bằng chứng. |

## Backlog sau bản chơi thử

| Thứ tự | Mốc | Điều kiện nghiệm thu |
| --- | --- | --- |
| 1 | Hiệu chỉnh trải nghiệm xe và mỹ thuật | Chốt nhân vật trưởng thành riêng, mốc cầm nắm và chống chân, bộ phận xe có rig, camera chống xuyên nhất quán. Chơi thử trên Android/iOS thật và ghi FPS, bộ nhớ, lỗi tư thế. |
| 2 | Mở rộng bài học điểm mù và giao thông | Hiệu chỉnh theo xe thực, mở rộng người quan sát, cấu hình nhiều gương và phản chiếu, thêm góc cabin và tình huống quy tắc có nguồn kiểm chứng. |
| 3 | Tuyến đường địa lý thật | Xác minh vị trí trường và ảnh mặt tiền được phép, dữ liệu đường, quyền ghi công, rồi sinh một tuyến nhỏ trước khi mở bán kính 10 km. |
| 4 | Đời sống, sảnh và hệ thống trường học | Thêm mở đầu, âm thanh, đón trả khách và điện thoại theo tiến độ. Chỉ thiết kế hệ thống tài khoản, lớp học và phần chơi trực tuyến sau khi mốc một người chơi đạt. |
