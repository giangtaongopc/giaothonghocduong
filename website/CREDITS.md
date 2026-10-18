# Nguồn tài nguyên (CREDITS)

Mỗi tài nguyên bên thứ ba thêm vào dự án phải có một dòng ở đây **và** trong trang `/nguon` (`src/pages/Credits.tsx`).

## Hình ảnh, mô hình 3D

| Tài nguyên | Tác giả / nguồn | Giấy phép |
|---|---|---|
| Xe container, xe đạp điện + người lái, ngã tư, cây, nhà, trường học (dựng bằng hình khối three.js) | Nhóm dự án | Thuộc dự án |
| Linh vật “Bảo”, biển báo minh hoạ, sơ đồ vùng mù (SVG) | Nhóm dự án | Thuộc dự án |

## Phông chữ, biểu tượng, thư viện

| Tài nguyên | Tác giả | Giấy phép |
|---|---|---|
| Be Vietnam Pro (qua @fontsource/be-vietnam-pro) | Lâm Bảo, Tony Le, Việt Anh Nguyễn | SIL Open Font License 1.1 |
| Lucide icons (lucide-react) | Lucide Contributors | ISC |
| three.js | mrdoob và cộng đồng | MIT |
| @react-three/fiber, @react-three/drei, zustand | Poimandres | MIT |
| React, React Router, Vite, Tailwind CSS, Supabase JS, zod, qrcode | các tác giả tương ứng | MIT |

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
