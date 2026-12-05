# Phòng thử góc nhìn người lái

## 05/12/2026 — Tủ đồ nhân vật Việt Nam

- Bản thử tại `/game-3d-lab?muc=nhan-vat-vrm&nv=pixiv`. Ba hồ sơ khớp lưới gồm mẫu thử pixiv (VRM 1.0) và nam/nữ THPT (VRM 0.x). Mẫu VRM và các clip gốc vẫn dùng chung hệ thống Three-VRM của dự án.
- Thử tóc rẽ 7/3, bob, đuôi ngựa, màu tóc, mũ bảo hiểm, khăn quàng đỏ và quần tây xanh đen. Áo trắng trong lựa chọn đồng phục lấy từ áo hiện có của nam/nữ THPT. Mũ ưu tiên hơn tóc; bỏ mũ sẽ khôi phục kiểu tóc đã chọn. Có thể trả về ngoại hình gốc trong lab.
- Script Blender ở `website/art-src/characters/build_vrm_wardrobe.py`; nguồn, phiên bản và giấy phép từng món ở `website/public/gs2/assets/wardrobe-v1/SOURCE.md`. Lưới quần bám xương hông và chân; đuôi ngựa thêm một khớp Spring Bone. Áo dài, áo bà ba, balo và các bộ riêng theo vai nằm ngoài bản thử này.
- Playwright Chrome đã đổi tóc, đội mũ, mặc khăn/quần, thử đi bộ và lái xe rồi trả về ngoại hình gốc trên cả ba mẫu. Kiểm tra đổi tóc liên tiếp và chỉnh màu ở viewport 844×390. Ảnh chọn lọc ở `GameStudio-V2/evidence/lab/vrm-wardrobe/`. Chưa đo hiệu năng trên điện thoại thật hoặc rà mọi tổ hợp động tác.
- Vitest GameStudio V2 đạt 207 test trong 40 tệp với `--pool=vmThreads --maxWorkers=2 --testTimeout=60000`.

## 05/12/2026 — Thư viện nhân vật VRM

- Tab `/game-3d-lab?muc=nhan-vat-vrm` có 18 lựa chọn dự án và một mẫu kỹ thuật pixiv. Các nhóm gồm tiểu học, THCS, THPT, sinh viên, gia đình, nhà trường và đường phố. Có thể mở trực tiếp bằng `&nv=be-gai`, `&nv=nu-thcs`, `&nv=ba` hoặc mã vai trong `lab/vrmRoster.ts`.
- Giữ hai tệp THPT làm nguồn cho 8 VRM mới. Dùng Blender 4.5.17 + VRM Add-on 4.10.5 chạy `website/art-src/characters/build_vrm_roster.py` với hai tham số thư mục nguồn và thư mục xuất, đều là `website/public/gs2/assets/vrm` khi chạy từ gốc repo. Script biến đổi lưới, shape key và các đầu mút xương theo bảng tỷ lệ, giữ metadata CC0 và nguồn VRoid Project. Hai mẫu cao tuổi có tóc bạc. Texture các tệp mới tối đa 512 px.
- Qua ảnh rà soát, bỏ cà vạt/nơ đồng phục trên các bản người lớn và cao tuổi, chỉnh tóc và gấu váy mẫu bà. Các vai dùng chung dáng theo nhóm tuổi và đổi màu trang phục khi chọn. Đây là bộ mẫu trong lab, chưa có bộ mặt hoặc trang phục nghề nghiệp dựng riêng cho từng vai. Chưa đo trên điện thoại thật.
- Playwright Chrome đã nạp đủ 18 lựa chọn, kiểm tra liên kết trực tiếp nữ sinh và THCS, đổi tư thế Đứng / Đi bộ / Lái xe cho nam nữ THPT, và kiểm tra Đứng / Đi bộ cho hai cặp trẻ cùng mẫu gia đình. Có 31 ảnh trong `GameStudio-V2/evidence/lab/nhan-vat-vrm/`, gồm một ảnh ở viewport 844×390. Console 0 lỗi, có cảnh báo deprecation `THREE.Clock` của nền hiện có.
- `npm run typecheck` đạt. `npx vitest run src/gamestudioV2 --pool=vmThreads --maxWorkers=2 --testTimeout=60000` đạt 39 tệp, 204 test. Sau lần xuất VRM cuối, kiểm lại thư mục `v9/vrm` đạt 17/17. Metadata GLB của 10 tệp có CC0 và 54 ánh xạ xương người duy nhất mỗi tệp.
- `npm run build` đạt, prerender 63 trang. Sau lần xuất VRM cuối, chạy lại Vite build và prerender, đã đối chiếu SHA-256 cả 10 tệp VRM trong `dist`. Build có các nhắc nhở đối chiếu nội dung hiện có. Bản thử được xác minh cục bộ, chưa triển khai.

## 05/12/2026 — Mô hình xe tải về

Cả 6 mẫu được giao có hai tệp GLB trong `website/public/gs2/vehicles/<id>/`. Metadata của 9 tệp nguồn và 12 tệp tối ưu đều ghi CC-BY 4.0. Tab [Mô hình xe tải về](http://localhost:5173/game-3d-lab?muc=xe-tai-ve) giữ tên tác giả, liên kết nguồn, giấy phép và thông báo đã tối ưu cho từng mẫu.

| Mẫu | Máy yếu (byte) | Máy mạnh (byte) | Tam giác yếu / mạnh |
| --- | ---: | ---: | ---: |
| `nha-cho-xe-buyt` | 632.528 | 2.462.928 | 11.616 / 11.616 |
| `xe-so-dream` | 330.912 | 402.352 | 35.771 / 46.871 |
| `xe-tay-ga` | 1.212.648 | 1.306.468 | 56.482 / 56.482 |
| `xe-tai-nho-elf` | 2.769.580 | 3.181.620 | 109.785 / 109.785 |
| `xe-cub` | 1.067.112 | 1.450.952 | 51.337 / 51.337 |
| `xe-buyt` | 2.968.132 | 4.258.840 | 102.792 / 102.792 |

- Dùng quy trình của `scripts/gs2/optimize-vehicle.mjs` với glTF Transform 4.5.1. Khi npx chậm, gọi bản CLI trong bộ nhớ đệm hoặc chạy cùng chuỗi biến đổi qua API của gói đó. Dream máy yếu dùng mục tiêu 30.000 tam giác. Xe tải nhỏ máy yếu dùng texture tối đa 896 px. Xe buýt chạy thêm `metalrough` trước khi tối ưu, resize tối đa 768 / 1.536 px và WebP chất lượng 78 / 84.
- Mọi tệp đều dưới 3.000.000 / 8.000.000 byte. Ngưỡng sai số hình học 0,002 được giữ nguyên, nên một số mẫu chưa xuống tới số tam giác mục tiêu. Xe buýt còn 92 vật liệu sau khi gộp.
- Super Cub giữ cấu trúc lưới gốc (bỏ bước flatten/join) và dùng 16 bit cho UV. Gộp lưới làm đổi thứ tự vẽ vật liệu trong suốt, khiến đèn pha và yếm hiển thị sai khi so với tệp gốc.
- Giữ bóng đổ của mô hình trên sàn phòng thử và bỏ bóng tự đổ lên mô hình để tránh vân trên bề mặt.
- Playwright Chrome tại `localhost:5173`: đã mở cả hai bậc của từng mẫu, kiểm tra ảnh 1440×1040 và chụp thêm canvas xe buýt ở viewport ngang 844×390. Ảnh ở `GameStudio-V2/evidence/lab/xe-tai-ve/`. Không thấy lỗi console khi tải các mô hình. Cảnh báo `THREE.Clock` xuất hiện cả ở mẫu xe đạp nền. Chưa đo trên điện thoại thật.
- `npm run typecheck` đạt (exit 0). Vitest theo lệnh mặc định gặp timeout 5 giây ở các bài mô phỏng. Chạy lại bằng `npx vitest run src/gamestudioV2 --pool=vmThreads --maxWorkers=2 --testTimeout=60000` đạt 39 tệp, 203 test.
- `npx vitest run src/gamestudioV2/lab/vehicleModels.test.ts --pool=vmThreads` đạt 2/2 sau khi cập nhật Super Cub. `npm run build` đạt (exit 0, prerender 63 trang). Đã đối chiếu SHA-256 của cả 12 GLB trong `dist` với `public`. Build vẫn in các nhắc nhở đối chiếu nội dung. Kết quả xác minh tại máy phát triển, chưa triển khai.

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
