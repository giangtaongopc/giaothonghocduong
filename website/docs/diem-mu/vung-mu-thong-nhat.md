# Vùng mù thống nhất – một nguồn cho toàn web (MT-045)

Mở 20/12/2026. Chủ dự án đặt **nhóm 08 Thoát Điểm Mù (BM036, BM037, BM040) ở trạng thái chờ**: làm xong 4 giai đoạn dưới đây
rồi mới quay lại duyệt nhóm 08 và làm các nhóm tiếp theo. Mỗi giai đoạn xong thì dừng chờ chủ dự án duyệt.

## Vấn đề

Web có hai nguồn vùng mù lệch nhau:

| | Trang chủ, chuyên đề điểm mù | Thoát Điểm Mù (mô phỏng) |
|---|---|---|
| Nguồn | `src/game/vision/specs.ts` (kích thước xe, mắt tài xế, gương QCVN 09:2024) → dò tia → `src/game/vision/data/*.json`, `zones.json` | `vocab.json` của ngân hàng tình huống: vài hình chữ nhật / tam giác vẽ tay |
| Có nguồn, có test | Có | Không |

`AGENTS.md` quy định hình học vùng mù lấy từ `specs.ts` → Thoát Điểm Mù phải dùng cùng nguồn.

## Quyết định của chủ dự án (20/12/2026)

1. **Dữ liệu vùng mù lưu trong database, quản trị viên thêm / sửa / xoá được** (trang `/admin`). Bản sinh từ `specs.ts` là dữ
   liệu khởi tạo; web đọc database, database trống / lỗi thì dùng bản đóng gói sẵn.
2. Xe chưa có số liệu đo (ô tô con, SUV, xe van, xe tải nhỏ, xe máy, đầu kéo + rơ-moóc gập…): **chủ dự án tìm catalogue**; trong
   lúc chờ dùng số giả định, đánh dấu rõ "giả định".
3. Lớp hiển thị cắt vùng mù phía sau còn **15 m** (có ghi chú "còn tiếp"); lớp dữ liệu giữ nguyên để tính đúng.
4. Làm 4 giai đoạn trước, rồi mới duyệt nhóm 08.

Đã thống nhất thêm: không thêm thư viện BVH; không dùng stencil (cắt hình bằng toán học); tách **lớp dữ liệu điểm mù thật**
(TypeScript thuần, tái lập được, không `Math.random`) với **lớp hiển thị giáo dục**.

## Bốn giai đoạn

| GĐ | Nội dung | Trạng thái |
|---|---|---|
| 1 | **Một nguồn vùng mù**: bảng database + trang quản trị thêm / sửa / xoá; dữ liệu khởi tạo sinh từ `specs.ts` cho 6 xe lớn + số giả định cho xe còn thiếu; Thoát Điểm Mù đọc vùng từ nguồn này thay `vocab.json`; container tách vùng đầu kéo / rơ-moóc theo chốt kéo; hiển thị phía sau tối đa 15 m | Xong – chờ duyệt; **chờ chạy SQL 083** |
| 2 | **Thuật toán thấy nhau**: A thấy B = B ngoài vùng mù của A **và** đường ngắm không bị nhà / núi / xe khác / đỉnh dốc che; tính hai chiều; vùng chồng nhau (không ai thấy ai) vẽ đậm; cắt theo **chỗ người / xe có thể có mặt** (mặt đường, lề, vỉa hè – bỏ mặt sông, sau lan can, trong nhà; KHÔNG cắt theo vạch làn), bám mặt đường / cầu; bóng che vẽ màu thứ hai | Chờ làm |
| 3 | **Khi rẽ**: vùng mù quay theo cabin / rơ-moóc; vùng bánh sau quét vào trong cua (chênh lệch bánh xe) tính từ quỹ đạo; xi nhan bật → tô nổi vùng bên rẽ + vùng quét | Chờ làm |
| 4 | **Hiển thị giáo dục + điện thoại yếu + Visual QA**: tính vùng 10–15 lần/giây trên máy yếu, giới hạn tam giác; chụp tự động mọi cảnh, đếm điểm ảnh đỏ ngoài mặt đường; cầu vượt / hầm nhiều tầng khi có cảnh cần | Chờ làm |

## Nhật ký

- 20/12/2026: mở việc, ghi kế hoạch. Nhóm 08 tạm chờ (đã lên web: 3fa9c66 … 9beceba).
- 20/12/2026 – GĐ1 xong (chờ duyệt):
  - `npm run diem-mu:vung-mu` (`scripts/gen_diem_mu_vung_mu.ts`) dò tia 6 loại xe lớn của cảnh bằng `src/game/vision/` theo đúng chiều dài
    trong cảnh, 5 dải chiều cao người (0,8 / 1,0 / 1,1 / 1,3 / 1,7 m) → `src/data/diem-mu/vung-mu.json` + dữ liệu khởi tạo trong
    `supabase/migrations/083_vung_mu_xe.sql`. Xe khác giữ vùng giả định của ngân hàng, ghi rõ "Giả định".
  - Bảng `dm_vung_mu` (migration 083 – CHỈ VIẾT TỆP, chưa chạy lên database thật): ai cũng đọc; ghi qua `admin_dm_vung_mu_save/delete`
    (quyền `diem_mu` + 2 lớp), máy chủ kiểm cấu trúc. Trang `/admin/vung-mu-xe`: sửa tên, nguồn, ghi chú, từng vùng + xem trước,
    Lưu / Xoá dòng (quay về dữ liệu đóng gói) / Nạp dữ liệu đóng gói. Chưa chạy SQL thì web tự dùng dữ liệu đóng gói.
  - Động cơ: `chonDai` chọn bộ vùng theo chiều cao người bị khuất của cảnh; script sinh cảnh đặt chiều cao = "Bạn" (xe máy 1,6 m…).
  - Chi tiết thay đổi trên các cảnh: `docs/diem-mu/van-de-du-lieu.md` mục 20/12/2026.
