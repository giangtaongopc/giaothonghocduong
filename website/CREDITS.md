# Nguồn tài nguyên (CREDITS)

Mỗi tài nguyên bên thứ ba thêm vào dự án phải có một dòng ở đây **và** trong trang `/nguon` (`src/pages/Credits.tsx`).

## Hình ảnh, mô hình 3D

| Tài nguyên | Tác giả / nguồn | Giấy phép |
|---|---|---|
| Xe container, xe đạp điện + người lái, ngã tư, cây, nhà, trường học (dựng bằng hình khối three.js) | Nhóm dự án | Thuộc dự án |
| Linh vật “Bảo”, biển báo minh hoạ, sơ đồ vùng mù (SVG) | Nhóm dự án | Thuộc dự án |
| Ảnh minh hoạ Hoạt động: đèn tín hiệu có đèn xe máy rẽ trái (public/activity-samples/den-tin-hieu-xe-may.jpg) | Andrew Crump – https://commons.wikimedia.org/wiki/File:Saigon_Traffic_Signal.jpg | CC BY 2.0 |
| Ảnh minh hoạ Hoạt động: đèn tín hiệu có đồng hồ đếm ngược (den-tin-hieu-dem.jpg) | Kd289 – https://commons.wikimedia.org/wiki/File:Traffic_light_at_Pasteur%E2%80%93Dien_Bien_Phu,_HCMC,_2025.jpg | CC BY-SA 4.0 |
| Ảnh minh hoạ Hoạt động: mũ bảo hiểm trùm đầu (mu-bao-hiem-trum-dau.jpg) | Ashley Pomeroy – https://commons.wikimedia.org/wiki/File:Full-Face_Helmet_9274.jpg | CC BY-SA 4.0 |
| Ảnh minh hoạ Hoạt động: cổng Trường THCS Trưng Vương (cong-truong-trung-vuong.jpg) | Trần Cương Thiết – https://commons.wikimedia.org/wiki/File:Trung_Vuong_Secondary_School_-_1.jpg | Phạm vi công cộng |
| Ảnh minh hoạ Hoạt động: vạch qua đường, đường Âu Cơ (vach-qua-duong-au-co.jpg) | David McKelvey – https://commons.wikimedia.org/wiki/File:Don%27t_be_fooled_by_the_zebra_crossing,_Au_Co_Road,_T%C3%A2y_H%E1%BB%93_(7067710607).jpg | CC BY 2.0 |
| Ảnh minh hoạ Hoạt động: vạch qua đường, đường Lê Hữu Tựu (vach-qua-duong-le-huu-tuu.jpg) | Ltn12345 – https://commons.wikimedia.org/wiki/File:L%C3%AA_H%E1%BB%AFu_T%E1%BB%B1u_Road,_Hanoi_30.jpg | CC BY-SA 4.0 |

## Phông chữ, biểu tượng, thư viện

| Tài nguyên | Tác giả | Giấy phép |
|---|---|---|
| Be Vietnam Pro (qua @fontsource/be-vietnam-pro) | Lâm Bảo, Tony Le, Việt Anh Nguyễn | SIL Open Font License 1.1 |
| Lucide icons (lucide-react) | Lucide Contributors | ISC |
| three.js | mrdoob và cộng đồng | MIT |
| @react-three/fiber, @react-three/drei, zustand | Poimandres | MIT |
| React, React Router, Vite, Tailwind CSS, Supabase JS, zod, qrcode | các tác giả tương ứng | MIT |
| TipTap (@tiptap/react, starter-kit, text-align, placeholder) – trình soạn bài Hoạt động | Tiptap GmbH và cộng đồng | MIT |
| blurhash – ảnh mờ chờ tải | Wolt | MIT |
| MediaPipe Tasks Vision (@mediapipe/tasks-vision) + mô hình BlazeFace tầm gần – dò khuôn mặt ngay trên máy để làm mờ trước khi tải ảnh | Google | Apache-2.0 |

## Âm thanh

- Sa hình A1 (bản thử điều khiển): tiếng máy, còi, tiếng "tít" khi phạm lỗi, tiếng tạch xi nhan, tiếng chạm đất đều
  **tự tạo bằng Web Audio API** trong trình duyệt (`src/game/sahinh/audio.ts`) – không dùng tệp âm thanh bên ngoài,
  không cần giấy phép. Chưa có giọng loa gọi thí sinh (làm ở GĐ2; nếu dùng giọng có sẵn sẽ ghi nguồn ở đây).

## Tham khảo

| Tài nguyên | Cách dùng |
|---|---|
| pmndrs/racing-game (MIT) | Chỉ tham khảo cách tổ chức thư mục, màn intro, bảng xếp hạng – không sao chép mã |

## Nội dung bài học

Nguồn của từng bài nằm trong trường `sources` ở `src/content/lessons.ts` và `src/content/goldenRules.ts`.
Các nguồn có `checked: null` **chưa được đối chiếu văn bản gốc** – cần thầy cô kiểm tra trước khi phát hành.

## Sẽ thêm (khi dùng)

- Kenney.nl – City Kit (Roads), Car Kit, City Kit (Commercial/Suburban): CC0
- Âm thanh: Kenney audio packs (CC0) / Freesound (kiểm tra giấy phép từng file)
- Model Sketchfab / Poly Pizza: ghi rõ tác giả, link, giấy phép (CC-BY bắt buộc ghi nguồn)
