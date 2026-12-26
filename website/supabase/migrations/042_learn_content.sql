-- =====================================================================
-- 042 – NỘI DUNG HỌC TẬP LÊN DATABASE: THÊM / SỬA / ẨN / XOÁ / SẮP XẾP / LỊCH SỬ TRÊN TRANG QUẢN TRỊ (người dùng 03–04/11/2026).
--   Chạy SAU 041. Chạy lại được (dữ liệu gốc không ghi đè chữ quản trị đã sửa; chỉ cập nhật cột "seed" = bản gốc).
--   Các loại nội dung (cột kind) – cùng một bảng learn_items, dữ liệu jsonb, mỗi loại kiểm riêng ở learn_check():
--     route-station   trạm "Con đường đến trường" (nhận diện, đi an toàn + căn cứ)
--     route-question  câu ghép biển của một trạm (parent = mã trạm): cảnh 2D, đáp án, 2 biển nhiễu mức Dễ, 2 mức Khó
--     route-line      tuyến đường (danh sách trạm)
--     vehicle         loại xe ("Nhận biết các loại xe"): nhận biết, căn cứ Luật 36, việc cần làm, đèn ưu tiên, biển liên quan
--     sign-rule       biển nào cấm / không cấm xe nào (trò Ghép biển – ghép xe); id = mã biển
--     helmet-label    chiếc mũ trong trò "Soi nhãn mũ"
--     explode-part    tên + ghi chú bộ phận xe bóc tách 3D (chỉ sửa chữ – hình 3D trong code; không thêm / xoá)
--   Bản trong code là bản gốc / dự phòng: web vẫn chạy khi chưa chạy migration hoặc mất mạng.
--   Căn cứ pháp lý: CHỈ chọn mã đoạn trích có sẵn (law36.ts, otherLaws.ts – nguyên văn đã đối chiếu) và mã biển QCVN 41
--   (qcvn41.ts – chép từ ảnh trang); KHÔNG gõ tay nội dung luật / ý nghĩa biển. Mã hợp lệ nằm ở bảng learn_refs.
--
-- SECURITY:
--   * RLS bật, anon / authenticated không có quyền nào trên bảng – mọi truy cập qua hàm.
--   * Ai cũng đọc được mục ĐANG HIỆN qua learn_catalog() – nội dung công khai.
--   * Thêm / sửa / ẩn / xoá / khôi phục: quản trị có quyền "contest_bank" (Kho đề – nội dung) + đăng nhập 2 lớp.
--   * Máy chủ kiểm độ dài từng trường, mã tham chiếu, ràng buộc chéo; mỗi thay đổi ghi lịch sử (learn_history).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- Bảng
-- ---------------------------------------------------------------------
create table if not exists public.learn_refs (
  kind  text not null check (kind ~ '^[a-z0-9-]{2,30}$'),
  key   text not null check (char_length(key) <= 80),
  label text not null check (char_length(label) <= 200),
  primary key (kind, key)
);
alter table public.learn_refs enable row level security;
revoke all on public.learn_refs from anon, authenticated;
grant select, insert, update, delete on public.learn_refs to service_role;

create table if not exists public.learn_items (
  kind       text not null check (kind in ('route-station', 'route-question', 'route-line', 'vehicle', 'sign-rule', 'helmet-label', 'explode-part')),
  id         text not null check (id ~ '^[A-Za-z0-9][A-Za-z0-9.:_-]{0,79}$'),
  parent     text check (parent is null or parent ~ '^[A-Za-z0-9][A-Za-z0-9.:_-]{0,79}$'),
  ord        smallint not null default 0 check (ord between 0 and 999),
  data       jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 20000),
  -- bản gốc trong code (mục có sẵn) – để "khôi phục bản gốc"
  seed       jsonb,
  builtin    boolean not null default false,
  published  boolean not null default true,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null,
  primary key (kind, id)
);
create index if not exists learn_items_parent on public.learn_items (kind, parent);
alter table public.learn_items enable row level security;
revoke all on public.learn_items from anon, authenticated;
grant select, insert, update, delete on public.learn_items to service_role;

create table if not exists public.learn_history (
  hid        bigint generated always as identity primary key,
  kind       text not null,
  id         text not null,
  action     text not null check (action in ('create', 'update', 'publish', 'hide', 'delete', 'restore', 'revert', 'reorder')),
  parent     text,
  ord        smallint,
  data       jsonb,
  published  boolean,
  at         timestamptz not null default now(),
  updated_by    uuid references public.profiles(id) on delete set null
);
create index if not exists learn_history_item on public.learn_history (kind, id, hid desc);
alter table public.learn_history enable row level security;
revoke all on public.learn_history from anon, authenticated;
grant select, insert, update, delete on public.learn_history to service_role;

-- ---------------------------------------------------------------------
-- Dữ liệu gốc (sinh tự động từ code bằng: npm run learn:seed – ĐỪNG sửa tay giữa hai dòng đánh dấu)
-- ---------------------------------------------------------------------
-- SEED:BEGIN
with r as (select * from jsonb_to_recordset($seed$[
{"kind":"sign","key":"P.101","label":"Đường cấm"},
{"kind":"sign","key":"P.102","label":"Cấm đi ngược chiều"},
{"kind":"sign","key":"P.123a","label":"Cấm rẽ trái"},
{"kind":"sign","key":"P.123b","label":"Cấm rẽ phải"},
{"kind":"sign","key":"P.124a","label":"Cấm quay đầu xe"},
{"kind":"sign","key":"P.130","label":"Cấm dừng xe và đỗ xe"},
{"kind":"sign","key":"P.131a","label":"Cấm đỗ xe"},
{"kind":"sign","key":"P.132","label":"Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp"},
{"kind":"sign","key":"W.201a","label":"Chỗ ngoặt nguy hiểm"},
{"kind":"sign","key":"W.201b","label":"Chỗ ngoặt nguy hiểm"},
{"kind":"sign","key":"W.203b","label":"Đường bị thu hẹp"},
{"kind":"sign","key":"W.203c","label":"Đường bị thu hẹp"},
{"kind":"sign","key":"W.204","label":"Đường hai chiều"},
{"kind":"sign","key":"W.205a","label":"Đường giao nhau"},
{"kind":"sign","key":"W.205b","label":"Đường giao nhau"},
{"kind":"sign","key":"W.205c","label":"Đường giao nhau"},
{"kind":"sign","key":"W.205d","label":"Đường giao nhau"},
{"kind":"sign","key":"W.207b","label":"Giao nhau với đường không ưu tiên (đường nhánh)"},
{"kind":"sign","key":"W.207c","label":"Giao nhau với đường không ưu tiên (đường nhánh)"},
{"kind":"sign","key":"W.208","label":"Giao nhau với đường ưu tiên (đường chính)"},
{"kind":"sign","key":"W.209","label":"Giao nhau có tín hiệu đèn"},
{"kind":"sign","key":"W.224","label":"Đường người đi bộ cắt ngang"},
{"kind":"sign","key":"W.225","label":"Trẻ em"},
{"kind":"sign","key":"R.122","label":"Dừng lại"},
{"kind":"sign","key":"R.301a","label":"Hướng đi phải theo"},
{"kind":"sign","key":"R.301d","label":"Hướng đi phải theo"},
{"kind":"sign","key":"R.301e","label":"Hướng đi phải theo"},
{"kind":"sign","key":"I.401","label":"Bắt đầu đường ưu tiên"},
{"kind":"sign","key":"I.402","label":"Hết đoạn đường ưu tiên"},
{"kind":"sign","key":"I.406","label":"Được ưu tiên qua đường hẹp"},
{"kind":"sign","key":"I.407a","label":"Đường một chiều"},
{"kind":"sign","key":"I.408","label":"Nơi đỗ xe"},
{"kind":"sign","key":"P.110a","label":"Cấm xe đạp"},
{"kind":"sign","key":"P.103a","label":"Cấm xe ô tô"},
{"kind":"sign","key":"P.104","label":"Cấm xe máy"},
{"kind":"sign","key":"P.105","label":"Cấm xe ô tô và xe máy"},
{"kind":"sign","key":"P.106a","label":"Cấm xe ô tô tải"},
{"kind":"sign","key":"P.107","label":"Cấm xe ô tô khách và xe ô tô tải"},
{"kind":"sign","key":"P.107a","label":"Cấm xe ô tô khách"},
{"kind":"sign","key":"P.108a","label":"Cấm xe sơ-mi rơ-moóc"},
{"kind":"sign","key":"P.111a","label":"Cấm xe gắn máy"},
{"kind":"sign","key":"P.111d","label":"Cấm xe ba bánh loại không có động cơ"},
{"kind":"sign","key":"P.112","label":"Cấm người đi bộ"},
{"kind":"sign","key":"W.206","label":"Giao nhau chạy theo vòng xuyến"},
{"kind":"sign","key":"W.210","label":"Giao nhau với đường sắt có rào chắn"},
{"kind":"sign","key":"W.211","label":"Giao nhau với đường sắt không có rào chắn"},
{"kind":"sign","key":"W.212","label":"Cầu hẹp"},
{"kind":"sign","key":"W.216a","label":"Đường ngầm"},
{"kind":"sign","key":"W.216b","label":"Đường ngầm có nguy cơ lũ quét"},
{"kind":"sign","key":"W.217","label":"Bến phà"},
{"kind":"sign","key":"W.219","label":"Dốc xuống nguy hiểm"},
{"kind":"sign","key":"W.220","label":"Dốc lên nguy hiểm"},
{"kind":"sign","key":"W.221a","label":"Đường lồi lõm"},
{"kind":"sign","key":"W.222a","label":"Đường trơn"},
{"kind":"sign","key":"W.226","label":"Đường người đi xe đạp cắt ngang"},
{"kind":"sign","key":"W.227","label":"Công trường"},
{"kind":"sign","key":"W.228a","label":"Đá lở"},
{"kind":"sign","key":"W.228b","label":"Đá lở"},
{"kind":"sign","key":"W.228d","label":"Nền đường yếu"},
{"kind":"sign","key":"W.230","label":"Gia súc"},
{"kind":"sign","key":"R.302a","label":"Hướng phải đi vòng chướng ngại vật"},
{"kind":"sign","key":"R.303","label":"Nơi giao nhau chạy theo vòng xuyến"},
{"kind":"sign","key":"R.305","label":"Đường dành cho người đi bộ"},
{"kind":"sign","key":"R.420","label":"Bắt đầu khu đông dân cư"},
{"kind":"sign","key":"R.421","label":"Hết khu đông dân cư"},
{"kind":"sign","key":"I.423a","label":"Vị trí người đi bộ sang ngang"},
{"kind":"sign","key":"I.424a","label":"Cầu vượt qua đường cho người đi bộ"},
{"kind":"sign","key":"I.424c","label":"Hầm chui qua đường cho người đi bộ"},
{"kind":"sign","key":"I.434a","label":"Bến xe buýt"},
{"kind":"sign","key":"C1.3","label":"Đường thủy – Báo hiệu cấm thả neo, cấm kéo rê neo, cáp hoặc xích"},
{"kind":"sign","key":"C1.4","label":"Đường thủy – Báo hiệu cấm đỗ"},
{"kind":"sign","key":"C1.6","label":"Đường thủy – Báo hiệu hạn chế tạo sóng"},
{"kind":"sign","key":"C1.12","label":"Đường thủy – Cấm hoạt động thể thao"},
{"kind":"sign","key":"C1.15","label":"Đường thủy – Cấm bơi lội"},
{"kind":"sign","key":"C4.2","label":"Đường thủy – Được phép neo đậu"},
{"kind":"sign","key":"C4.6","label":"Đường thủy – Biển báo hiệu có bến phà, bến khách ngang sông"},
{"kind":"sign","key":"C4.7","label":"Đường thủy – Báo hiệu chỉ điểm kết thúc một tình huống"},
{"kind":"law36","key":"D11_K4_B","label":"Luật 36 – Điều 11, khoản 4, điểm b"},
{"kind":"law36","key":"D11_K4_C","label":"Luật 36 – Điều 11, khoản 4, điểm c"},
{"kind":"law36","key":"D11_K5_A","label":"Luật 36 – Điều 11, khoản 5, điểm a"},
{"kind":"law36","key":"D12_K2","label":"Luật 36 – Điều 12, khoản 2"},
{"kind":"law36","key":"D12_K3_B","label":"Luật 36 – Điều 12, khoản 3, điểm b"},
{"kind":"law36","key":"D17_K1","label":"Luật 36 – Điều 17, khoản 1"},
{"kind":"law36","key":"D17_K2_C","label":"Luật 36 – Điều 17, khoản 2, điểm c"},
{"kind":"law36","key":"D24_K1","label":"Luật 36 – Điều 24, khoản 1"},
{"kind":"law36","key":"D31_K4","label":"Luật 36 – Điều 31, khoản 4"},
{"kind":"law36","key":"D33_K3_A","label":"Luật 36 – Điều 33, khoản 3, điểm a"},
{"kind":"law36","key":"D9_K5","label":"Luật 36 – Điều 9, khoản 5"},
{"kind":"law36","key":"D11_K2_A","label":"Luật 36 – Điều 11, khoản 2, điểm a"},
{"kind":"law36","key":"D12_K3_A","label":"Luật 36 – Điều 12, khoản 3, điểm a"},
{"kind":"law36","key":"D12_K3_C","label":"Luật 36 – Điều 12, khoản 3, điểm c"},
{"kind":"law36","key":"D12_K3_H","label":"Luật 36 – Điều 12, khoản 3, điểm h"},
{"kind":"law36","key":"D15_K4","label":"Luật 36 – Điều 15, khoản 4"},
{"kind":"law36","key":"D19_K2","label":"Luật 36 – Điều 19, khoản 2"},
{"kind":"law36","key":"D30_K2_A","label":"Luật 36 – Điều 30, khoản 2, điểm a"},
{"kind":"law36","key":"D31_K2","label":"Luật 36 – Điều 31, khoản 2"},
{"kind":"law36","key":"D33_K3_B","label":"Luật 36 – Điều 33, khoản 3, điểm b"},
{"kind":"law36","key":"D10_K1","label":"Luật 36 – Điều 10, khoản 1"},
{"kind":"law36","key":"D12_K3_D","label":"Luật 36 – Điều 12, khoản 3, điểm d"},
{"kind":"law36","key":"D13_K2","label":"Luật 36 – Điều 13, khoản 2"},
{"kind":"law36","key":"D22_K3","label":"Luật 36 – Điều 22, khoản 3"},
{"kind":"law36","key":"D12_K3_E","label":"Luật 36 – Điều 12, khoản 3, điểm e"},
{"kind":"law36","key":"D12_K3_I","label":"Luật 36 – Điều 12, khoản 3, điểm i"},
{"kind":"law36","key":"D12_K3_K","label":"Luật 36 – Điều 12, khoản 3, điểm k"},
{"kind":"law36","key":"D13_K3","label":"Luật 36 – Điều 13, khoản 3"},
{"kind":"law36","key":"D14_K2","label":"Luật 36 – Điều 14, khoản 2"},
{"kind":"law36","key":"D15_K2","label":"Luật 36 – Điều 15, khoản 2"},
{"kind":"law36","key":"D15_K3","label":"Luật 36 – Điều 15, khoản 3"},
{"kind":"law36","key":"D16_K1","label":"Luật 36 – Điều 16, khoản 1"},
{"kind":"law36","key":"D16_K2","label":"Luật 36 – Điều 16, khoản 2"},
{"kind":"law36","key":"D30_K1_B","label":"Luật 36 – Điều 30, khoản 1, điểm b"},
{"kind":"law36","key":"D31_K3","label":"Luật 36 – Điều 31, khoản 3"},
{"kind":"law36","key":"D34_K2_B","label":"Luật 36 – Điều 34, khoản 2, điểm b"},
{"kind":"law36","key":"D46_K1_A","label":"Luật 36 – Điều 46, khoản 1, điểm a"},
{"kind":"law36","key":"D51_K3","label":"Luật 36 – Điều 51, khoản 3"},
{"kind":"law36","key":"D22_K1","label":"Luật 36 – Điều 22, khoản 1"},
{"kind":"law36","key":"D14_K3","label":"Luật 36 – Điều 14, khoản 3"},
{"kind":"law36","key":"D14_K6_C","label":"Luật 36 – Điều 14, khoản 6, điểm c"},
{"kind":"law36","key":"D14_K6_G","label":"Luật 36 – Điều 14, khoản 6, điểm g"},
{"kind":"law36","key":"D27_K4","label":"Luật 36 – Điều 27, khoản 4"},
{"kind":"law36","key":"D27_K5","label":"Luật 36 – Điều 27, khoản 5"},
{"kind":"law36","key":"D11_K3","label":"Luật 36 – Điều 11, khoản 3"},
{"kind":"law36","key":"D22_K2","label":"Luật 36 – Điều 22, khoản 2"},
{"kind":"law36","key":"D22_DAN","label":"Luật 36 – Điều 22, đoạn mở đầu"},
{"kind":"law36","key":"D27_K2","label":"Luật 36 – Điều 27, khoản 2"},
{"kind":"law36","key":"D12_K3_DD","label":"Luật 36 – Điều 12, khoản 3, điểm đ"},
{"kind":"law36","key":"D12_K3_G","label":"Luật 36 – Điều 12, khoản 3, điểm g"},
{"kind":"law36","key":"D12_K3_M","label":"Luật 36 – Điều 12, khoản 3, điểm m"},
{"kind":"law36","key":"D23_K1","label":"Luật 36 – Điều 23, khoản 1"},
{"kind":"law36","key":"D23_K3_A","label":"Luật 36 – Điều 23, khoản 3, điểm a"},
{"kind":"law36","key":"D23_K3_B","label":"Luật 36 – Điều 23, khoản 3, điểm b"},
{"kind":"law36","key":"D24_K2","label":"Luật 36 – Điều 24, khoản 2"},
{"kind":"law36","key":"D30_K1_A","label":"Luật 36 – Điều 30, khoản 1, điểm a"},
{"kind":"law36","key":"D30_K1_C","label":"Luật 36 – Điều 30, khoản 1, điểm c"},
{"kind":"law36","key":"D33_K2","label":"Luật 36 – Điều 33, khoản 2"},
{"kind":"law36","key":"D31_K1","label":"Luật 36 – Điều 31, khoản 1"},
{"kind":"law36","key":"D34_K2_A","label":"Luật 36 – Điều 34, khoản 2, điểm a"},
{"kind":"law36","key":"D35_K1_A","label":"Luật 36 – Điều 35, khoản 1, điểm a"},
{"kind":"law36","key":"D33_K1_C","label":"Luật 36 – Điều 33, khoản 1, điểm c"},
{"kind":"law36","key":"D33_K4","label":"Luật 36 – Điều 33, khoản 4"},
{"kind":"law36","key":"D32_K3","label":"Luật 36 – Điều 32, khoản 3"},
{"kind":"law36","key":"D34_K1_A","label":"Luật 36 – Điều 34, khoản 1, điểm a"},
{"kind":"law36","key":"D34_K1_C","label":"Luật 36 – Điều 34, khoản 1, điểm c"},
{"kind":"law36","key":"D34_K1_E","label":"Luật 36 – Điều 34, khoản 1, điểm e"},
{"kind":"law36","key":"D34_K1_G","label":"Luật 36 – Điều 34, khoản 1, điểm g"},
{"kind":"law36","key":"D34_K2_C","label":"Luật 36 – Điều 34, khoản 2, điểm c"},
{"kind":"law36","key":"D59_K1_A","label":"Luật 36 – Điều 59, khoản 1, điểm a"},
{"kind":"law36","key":"D59_K1_B","label":"Luật 36 – Điều 59, khoản 1, điểm b"},
{"kind":"law36","key":"D27_K1","label":"Luật 36 – Điều 27, khoản 1"},
{"kind":"law36","key":"D27_K3_A","label":"Luật 36 – Điều 27, khoản 3, điểm a"},
{"kind":"law36","key":"D27_K3_B","label":"Luật 36 – Điều 27, khoản 3, điểm b"},
{"kind":"law36","key":"D27_K3_C","label":"Luật 36 – Điều 27, khoản 3, điểm c"},
{"kind":"law36","key":"D20_K1","label":"Luật 36 – Điều 20, khoản 1"},
{"kind":"law36","key":"D20_K2_A","label":"Luật 36 – Điều 20, khoản 2, điểm a"},
{"kind":"law36","key":"D10_K2","label":"Luật 36 – Điều 10, khoản 2"},
{"kind":"other","key":"LDB_D8_K1_D","label":"Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15) – Điều 8, khoản 1, điểm d"},
{"kind":"other","key":"LDB_D8_K1_DD","label":"Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15) – Điều 8, khoản 1, điểm đ"},
{"kind":"other","key":"LDB_D32_K4","label":"Luật Đường bộ số 35/2024/QH15 – Điều 32, khoản 4"},
{"kind":"other","key":"LDS_D6_K2","label":"Luật Đường sắt số 95/2025/QH15 – Điều 6, khoản 2"},
{"kind":"other","key":"LTND_D3_K15","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 3, khoản 15"},
{"kind":"other","key":"LTND_D13_K2","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 13, khoản 2"},
{"kind":"other","key":"LTND_D8_K7","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 8, khoản 7"},
{"kind":"other","key":"LTND_D24_K3_A","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 24, khoản 3, điểm a"},
{"kind":"other","key":"LTND_D78_K3_D","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 78, khoản 3, điểm d"},
{"kind":"other","key":"LTND_D79_K2_A","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 79, khoản 2, điểm a"},
{"kind":"other","key":"LTND_D79_K2_B","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 79, khoản 2, điểm b"},
{"kind":"other","key":"LTND_D79_K2_C","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 79, khoản 2, điểm c"},
{"kind":"other","key":"LTND_D79_K2_D","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 79, khoản 2, điểm d"},
{"kind":"other","key":"LTND_D79_K3","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 79, khoản 3"},
{"kind":"other","key":"LTND_D83_K2_C","label":"Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026) – Điều 83, khoản 2, điểm c"},
{"kind":"backdrop","key":"pho","label":"Phố, nhà cao tầng"},
{"kind":"backdrop","key":"ngo","label":"Ngõ hẻm, nhà sát đường"},
{"kind":"backdrop","key":"lang","label":"Làng quê, ruộng"},
{"kind":"backdrop","key":"nui","label":"Núi, vách đá"},
{"kind":"backdrop","key":"song","label":"Sông, bến phà"},
{"kind":"backdrop","key":"vao-pho","label":"Từ đồng vào xóm"},
{"kind":"backdrop","key":"ra-pho","label":"Từ xóm ra đồng"},
{"kind":"road","key":"thang","label":"Đường thẳng"},
{"kind":"road","key":"cua-trai","label":"Cua sang trái"},
{"kind":"road","key":"doc-xuong","label":"Xuống dốc"},
{"kind":"road","key":"doc-len","label":"Lên dốc"},
{"kind":"road","key":"cau","label":"Qua cầu hẹp"},
{"kind":"road","key":"ngam","label":"Đường ngầm qua suối"},
{"kind":"road","key":"mat-song","label":"Mặt sông (nhìn từ trên đò)"},
{"kind":"prop","key":"vach-qua-duong","label":"Vạch qua đường"},
{"kind":"prop","key":"duong-sat-rao","label":"Đường sắt có rào chắn"},
{"kind":"prop","key":"duong-sat-tran","label":"Đường sắt không rào chắn"},
{"kind":"prop","key":"o-ga","label":"Ổ gà"},
{"kind":"prop","key":"bo","label":"Đàn bò qua đường"},
{"kind":"prop","key":"tre-em-qua-duong","label":"Trẻ em qua đường"},
{"kind":"prop","key":"hoc-sinh-via-he","label":"Học sinh trên vỉa hè"},
{"kind":"prop","key":"xe-dap-nhap","label":"Xe đạp từ ngõ nhập ra"},
{"kind":"prop","key":"cong-truong","label":"Công trường đang sửa đường"},
{"kind":"prop","key":"rao-giua-duong","label":"Rào chắn giữa đường"},
{"kind":"prop","key":"nga-tu","label":"Ngã tư"},
{"kind":"prop","key":"den-tin-hieu","label":"Đèn tín hiệu"},
{"kind":"prop","key":"vong-xuyen","label":"Vòng xuyến"},
{"kind":"prop","key":"ben-xe-buyt","label":"Bến xe buýt"},
{"kind":"prop","key":"ben-pha","label":"Bến phà"},
{"kind":"prop","key":"da-lo","label":"Đá lở"},
{"kind":"prop","key":"cau-vuot","label":"Cầu vượt cho người đi bộ"},
{"kind":"prop","key":"ham-chui","label":"Hầm chui cho người đi bộ"},
{"kind":"prop","key":"pho-di-bo","label":"Phố đi bộ"},
{"kind":"prop","key":"xe-chay-nhanh","label":"Xe chạy nhanh, lan can cầu"},
{"kind":"prop","key":"nuoc-tran","label":"Nước tràn qua đường"},
{"kind":"prop","key":"lu-quet","label":"Lũ quét"},
{"kind":"prop","key":"truong-hoc","label":"Trường học"},
{"kind":"prop","key":"vach-dung","label":"Vạch dừng"},
{"kind":"prop","key":"ben-do","label":"Bến đò bên bờ sông"},
{"kind":"vehicle-group","key":"tho-so","label":"Xe thô sơ"},
{"kind":"vehicle-group","key":"hai-banh","label":"Xe hai bánh có động cơ"},
{"kind":"vehicle-group","key":"o-to","label":"Xe ô tô"},
{"kind":"vehicle-group","key":"uu-tien","label":"Xe ưu tiên"},
{"kind":"model","key":"xe-dap","label":"Xe đạp"},
{"kind":"model","key":"xe-dap-dien","label":"Xe đạp điện"},
{"kind":"model","key":"xich-lo","label":"Xích lô"},
{"kind":"model","key":"xe-gan-may","label":"Xe gắn máy (50 cm³)"},
{"kind":"model","key":"xe-mo-to","label":"Xe mô tô (xe máy)"},
{"kind":"model","key":"xe-may-dien","label":"Xe máy điện"},
{"kind":"model","key":"xe-con","label":"Xe ô tô con"},
{"kind":"model","key":"xe-buyt","label":"Xe buýt"},
{"kind":"model","key":"xe-khach","label":"Xe ô tô khách"},
{"kind":"model","key":"xe-tai","label":"Xe ô tô tải"},
{"kind":"model","key":"xe-container","label":"Xe đầu kéo sơ mi rơ moóc (container)"},
{"kind":"model","key":"xe-bon","label":"Xe bồn (xe xi téc)"},
{"kind":"model","key":"xe-chua-chay","label":"Xe chữa cháy"},
{"kind":"model","key":"xe-cuu-thuong","label":"Xe cứu thương"},
{"kind":"model","key":"xe-quan-su","label":"Xe quân sự"},
{"kind":"model","key":"xe-cong-an","label":"Xe công an"},
{"kind":"model","key":"xe-csgt","label":"Xe Cảnh sát giao thông dẫn đường"},
{"kind":"blind-spot","key":"","label":"Điểm mù – trang chung (xe container)"},
{"kind":"blind-spot","key":"xe-tai","label":"Điểm mù – xe-tai"},
{"kind":"blind-spot","key":"xe-tron-be-tong","label":"Điểm mù – xe-tron-be-tong"},
{"kind":"blind-spot","key":"xe-bon-xang-dau","label":"Điểm mù – xe-bon-xang-dau"},
{"kind":"blind-spot","key":"xe-buyt","label":"Điểm mù – xe-buyt"},
{"kind":"blind-spot","key":"xe-giuong-nam","label":"Điểm mù – xe-giuong-nam"},
{"kind":"label-item","key":"a","label":"Mục a) QCVN 2:2021 mục 2.3.1"},
{"kind":"label-item","key":"b","label":"Mục b) QCVN 2:2021 mục 2.3.1"},
{"kind":"label-item","key":"c","label":"Mục c) QCVN 2:2021 mục 2.3.1"},
{"kind":"label-item","key":"d","label":"Mục d) QCVN 2:2021 mục 2.3.1"},
{"kind":"label-item","key":"đ","label":"Mục đ) QCVN 2:2021 mục 2.3.1"},
{"kind":"label-item","key":"e","label":"Mục e) QCVN 2:2021 mục 2.3.1"},
{"kind":"label-item","key":"g","label":"Mục g) QCVN 2:2021 mục 2.3.1"},
{"kind":"label-item","key":"h","label":"Mục h) QCVN 2:2021 mục 2.3.1"},
{"kind":"explode-part","key":"xe-dap:khung","label":"Khung xe (khung nữ)"},
{"kind":"explode-part","key":"xe-dap:phuoc","label":"Phuộc, cổ phuộc"},
{"kind":"explode-part","key":"xe-dap:ghi-dong","label":"Tay lái (ghi đông)"},
{"kind":"explode-part","key":"xe-dap:phanh","label":"Phanh, tay phanh"},
{"kind":"explode-part","key":"xe-dap:chuong","label":"Chuông"},
{"kind":"explode-part","key":"xe-dap:gio","label":"Giỏ xe"},
{"kind":"explode-part","key":"xe-dap:yen","label":"Yên lò xo, cọc yên"},
{"kind":"explode-part","key":"xe-dap:ba-ga","label":"Ba-ga"},
{"kind":"explode-part","key":"xe-dap:chan-bun","label":"Chắn bùn"},
{"kind":"explode-part","key":"xe-dap:chan-vay","label":"Tấm chắn váy"},
{"kind":"explode-part","key":"xe-dap:banh-truoc","label":"Bánh trước"},
{"kind":"explode-part","key":"xe-dap:banh-sau","label":"Bánh sau"},
{"kind":"explode-part","key":"xe-dap:dui-dia","label":"Đùi đĩa, xích, bàn đạp"},
{"kind":"explode-part","key":"xe-dap:hop-xich","label":"Hộp che xích"},
{"kind":"explode-part","key":"xe-dap:phan-quang-sau","label":"Phản quang sau"},
{"kind":"explode-part","key":"xe-dap:chan-chong","label":"Chân chống"},
{"kind":"explode-part","key":"xe-dap-the-thao:khung","label":"Khung xe"},
{"kind":"explode-part","key":"xe-dap-the-thao:phuoc","label":"Phuộc nhún"},
{"kind":"explode-part","key":"xe-dap-the-thao:ghi-dong","label":"Ghi đông, tay phanh – tay đề"},
{"kind":"explode-part","key":"xe-dap-the-thao:chuong","label":"Chuông"},
{"kind":"explode-part","key":"xe-dap-the-thao:phan-quang-truoc","label":"Phản quang trước"},
{"kind":"explode-part","key":"xe-dap-the-thao:yen","label":"Yên, cọc yên"},
{"kind":"explode-part","key":"xe-dap-the-thao:phan-quang-sau","label":"Phản quang sau"},
{"kind":"explode-part","key":"xe-dap-the-thao:chan-bun","label":"Chắn bùn"},
{"kind":"explode-part","key":"xe-dap-the-thao:banh-truoc","label":"Bánh trước"},
{"kind":"explode-part","key":"xe-dap-the-thao:banh-sau","label":"Bánh sau"},
{"kind":"explode-part","key":"xe-dap-the-thao:phanh","label":"Phanh đĩa trước, sau"},
{"kind":"explode-part","key":"xe-dap-the-thao:bo-de","label":"Giò đĩa, xích, líp, bộ đề"},
{"kind":"explode-part","key":"xe-dap-the-thao:binh-nuoc","label":"Bình nước"},
{"kind":"explode-part","key":"xe-dap-the-thao:chan-chong","label":"Chân chống"},
{"kind":"explode-part","key":"xe-dap-dien:than-xe","label":"Thân xe, sàn để chân"},
{"kind":"explode-part","key":"xe-dap-dien:yen","label":"Yên xe, tay dắt"},
{"kind":"explode-part","key":"xe-dap-dien:hoc-yen","label":"Hộc dưới yên (mũ bảo hiểm)"},
{"kind":"explode-part","key":"xe-dap-dien:ac-quy","label":"Pin (ắc quy) dưới sàn"},
{"kind":"explode-part","key":"xe-dap-dien:bo-dieu-khien","label":"Bộ điều khiển điện"},
{"kind":"explode-part","key":"xe-dap-dien:dong-co","label":"Bánh sau – động cơ điện"},
{"kind":"explode-part","key":"xe-dap-dien:banh-truoc","label":"Bánh trước, phanh tang trống"},
{"kind":"explode-part","key":"xe-dap-dien:phuoc","label":"Giảm xóc trước"},
{"kind":"explode-part","key":"xe-dap-dien:chan-bun","label":"Chắn bùn"},
{"kind":"explode-part","key":"xe-dap-dien:phanh","label":"Tay lái, hai tay phanh"},
{"kind":"explode-part","key":"xe-dap-dien:guong","label":"Gương chiếu hậu"},
{"kind":"explode-part","key":"xe-dap-dien:dong-ho","label":"Đồng hồ (mức pin, tốc độ)"},
{"kind":"explode-part","key":"xe-dap-dien:den-truoc","label":"Đèn chiếu sáng, xi nhan trước"},
{"kind":"explode-part","key":"xe-dap-dien:den-sau","label":"Đèn hậu, phản quang, xi nhan sau"},
{"kind":"explode-part","key":"xe-dap-dien:truyen-dong","label":"Càng sau, giảm xóc sau, chân chống"},
{"kind":"explode-part","key":"xe-dap-dien:dui-dia","label":"Bàn đạp"},
{"kind":"explode-part","key":"xe-may-dien:than-xe","label":"Thân xe, yếm, sàn để chân"},
{"kind":"explode-part","key":"xe-may-dien:yen","label":"Yên xe, tay dắt sau"},
{"kind":"explode-part","key":"xe-may-dien:cop","label":"Cốp dưới yên (pin, mũ bảo hiểm)"},
{"kind":"explode-part","key":"xe-may-dien:ac-quy","label":"Pin"},
{"kind":"explode-part","key":"xe-may-dien:bo-dieu-khien","label":"Bộ điều khiển động cơ"},
{"kind":"explode-part","key":"xe-may-dien:dong-co","label":"Bánh sau – động cơ điện"},
{"kind":"explode-part","key":"xe-may-dien:banh-truoc","label":"Bánh trước, phanh đĩa"},
{"kind":"explode-part","key":"xe-may-dien:phuoc","label":"Giảm xóc trước"},
{"kind":"explode-part","key":"xe-may-dien:giam-xoc-sau","label":"Càng sau, giảm xóc sau"},
{"kind":"explode-part","key":"xe-may-dien:chan-bun","label":"Chắn bùn"},
{"kind":"explode-part","key":"xe-may-dien:phanh","label":"Tay lái, hai tay phanh"},
{"kind":"explode-part","key":"xe-may-dien:guong","label":"Gương chiếu hậu"},
{"kind":"explode-part","key":"xe-may-dien:dong-ho","label":"Đồng hồ (tốc độ, mức pin)"},
{"kind":"explode-part","key":"xe-may-dien:den-truoc","label":"Đèn pha LED, xi nhan trước"},
{"kind":"explode-part","key":"xe-may-dien:den-sau","label":"Đèn hậu, xi nhan sau, phản quang"},
{"kind":"explode-part","key":"xe-may-dien:bien-so","label":"Biển số xe"},
{"kind":"explode-part","key":"xe-may-dien:chan-chong","label":"Chân chống giữa, chân chống nghiêng"},
{"kind":"explode-part","key":"xe-may:than-xe","label":"Thân xe, yếm, ốp sườn"},
{"kind":"explode-part","key":"xe-may:yen","label":"Yên xe, tay dắt sau"},
{"kind":"explode-part","key":"xe-may:cop","label":"Hộc đồ dưới yên"},
{"kind":"explode-part","key":"xe-may:binh-xang","label":"Bình xăng"},
{"kind":"explode-part","key":"xe-may:dong-co","label":"Động cơ"},
{"kind":"explode-part","key":"xe-may:ong-xa","label":"Ống xả"},
{"kind":"explode-part","key":"xe-may:hop-xich","label":"Hộp xích"},
{"kind":"explode-part","key":"xe-may:banh-truoc","label":"Bánh trước, phanh đùm"},
{"kind":"explode-part","key":"xe-may:banh-sau","label":"Bánh sau, phanh đùm"},
{"kind":"explode-part","key":"xe-may:phuoc","label":"Giảm xóc trước"},
{"kind":"explode-part","key":"xe-may:giam-xoc-sau","label":"Càng sau, giảm xóc sau"},
{"kind":"explode-part","key":"xe-may:chan-bun","label":"Chắn bùn"},
{"kind":"explode-part","key":"xe-may:tay-lai","label":"Tay lái, tay ga, tay phanh"},
{"kind":"explode-part","key":"xe-may:guong","label":"Gương chiếu hậu"},
{"kind":"explode-part","key":"xe-may:dong-ho","label":"Đồng hồ (tốc độ, xăng, số)"},
{"kind":"explode-part","key":"xe-may:o-khoa","label":"Ổ khóa"},
{"kind":"explode-part","key":"xe-may:den-pha","label":"Đèn pha, xi nhan trước"},
{"kind":"explode-part","key":"xe-may:den-hau","label":"Đèn hậu, xi nhan sau"},
{"kind":"explode-part","key":"xe-may:bien-so","label":"Biển số xe"},
{"kind":"explode-part","key":"xe-may:can-so","label":"Cần số"},
{"kind":"explode-part","key":"xe-may:phanh-chan","label":"Bàn đạp phanh sau"},
{"kind":"explode-part","key":"xe-may:can-dap","label":"Cần đạp khởi động"},
{"kind":"explode-part","key":"xe-may:chan-chong","label":"Chân chống, gác chân"}
]$seed$::jsonb) as x(kind text, key text, label text)),
del as (delete from public.learn_refs t where not exists (select 1 from r where r.kind = t.kind and r.key = t.key))
insert into public.learn_refs (kind, key, label) select kind, key, label from r
on conflict (kind, key) do update set label = excluded.label;

insert into public.learn_items as t (kind, id, parent, ord, data, seed, builtin, published)
select x.kind, x.id, x.parent, x.ord, x.data, x.data, true, true
  from jsonb_to_recordset($seed$[
{"kind":"route-station","id":"ngo-hem","parent":null,"ord":1,"data":{"no":1,"name":"Ngõ, hẻm khu dân cư","emoji":"🏘️","short":"Ra khỏi nhà: ngõ hẹp, nhà sát đường, xe ra vào cổng bất ngờ.","recognize":[{"text":"Ngõ, hẻm hẹp, nhà cửa sát mép đường, nhiều chỗ không có vỉa hè."},{"text":"Xe máy, xe đạp ra vào cổng nhà bất ngờ; em nhỏ hay chơi trước cửa."},{"text":"Theo Luật Đường bộ, ngõ, ngách, kiệt, hẻm trong đô thị là một phần của đường đô thị.","basis":[{"other":"LDB_D8_K1_DD"}]}],"safe":[{"text":"Ngõ không có vỉa hè: đi sát mép đường bên phải theo chiều đi của mình.","basis":[{"law36":"D30_K1_A"}]},{"text":"Đạp xe ra đầu ngõ, chỗ tầm nhìn bị che khuất: quan sát, giảm tốc độ hoặc dừng lại rồi mới ra đường lớn.","basis":[{"law36":"D12_K3_C"}]},{"text":"Trong khu đông dân cư, người điều khiển xe phải quan sát, giảm tốc độ.","basis":[{"law36":"D12_K3_E"}]}]}},
{"kind":"route-question","id":"ngo-hem.vao-khu-dan-cu","parent":"ngo-hem","ord":1,"data":{"art":{"backdrop":"vao-pho","road":"thang"},"prompt":"Đường từ cánh đồng đi vào xóm đông nhà. Biển nào báo cho người đi đường: từ đây bắt đầu khu đông dân cư?","answer":"R.420","easy":["I.434a","I.424a"],"hard":["R.421","W.225"],"why":"Biển R.420 có hình nhà cửa, cao ốc màu trắng trên nền xanh. Biển R.421 cũng hình đó nhưng có vạch chéo – là HẾT khu đông dân cư."}},
{"kind":"route-question","id":"ngo-hem.het-khu-dan-cu","parent":"ngo-hem","ord":2,"data":{"art":{"backdrop":"ra-pho","road":"thang"},"prompt":"Ra khỏi xóm, phía trước là đồng ruộng. Biển nào báo: hết khu đông dân cư?","answer":"R.421","easy":["I.423a","I.407a"],"hard":["R.420","P.101"],"why":"Vạch chéo trên biển R.421 cho biết các quy định đi đường của khu đông dân cư đã hết hiệu lực."}},
{"kind":"route-station","id":"duong-lang","parent":null,"ord":2,"data":{"no":2,"name":"Đường làng, đường thôn","emoji":"🌾","short":"Đường nhỏ giữa đồng: không vỉa hè, trâu bò, ổ gà.","recognize":[{"text":"Đường nhỏ nối các xóm, hai bên là ruộng, vườn; thường không có vỉa hè, có khi không có cả lề."},{"text":"Hay gặp trâu bò, xe công nông, xe chở nông sản; mặt đường có thể gồ ghề, ổ gà."},{"text":"Luật Đường bộ gọi đây là đường thôn.","basis":[{"other":"LDB_D8_K1_D"}]}],"safe":[{"text":"Không có vỉa hè, lề đường: đi sát mép đường bên phải theo chiều đi của mình.","basis":[{"law36":"D30_K1_A"}]},{"text":"Luật cấm thả vật nuôi trên đường – nhưng em vẫn có thể gặp trâu bò: đi chậm, quan sát, chờ chúng qua hết.","basis":[{"law36":"D32_K3"},{"law36":"D12_K3_G"}]},{"text":"Gặp biển cảnh báo hay chướng ngại vật trên đường: quan sát, giảm tốc độ.","basis":[{"law36":"D12_K3_B"}]}]}},
{"kind":"route-question","id":"duong-lang.gia-suc","parent":"duong-lang","ord":1,"data":{"art":{"backdrop":"lang","road":"thang","props":["bo"]},"prompt":"Đoạn đường làng hay có trâu bò được lùa qua đường. Biển nào báo trước cho người đi đường?","answer":"W.230","easy":["W.225","W.211"],"hard":["W.224","P.112"],"why":"Biển tam giác có hình con bò là W.230 \"Gia súc\": đi chậm, quan sát, dừng lại để gia súc qua đường an toàn."}},
{"kind":"route-question","id":"duong-lang.loi-lom","parent":"duong-lang","ord":2,"data":{"art":{"backdrop":"lang","road":"thang","props":["o-ga"]},"prompt":"Phía trước, mặt đường đang tốt bỗng gập ghềnh, nhiều ổ gà. Biển nào báo trước?","answer":"W.221a","easy":["W.230","W.209"],"hard":["W.216a","W.203b"],"why":"W.221a vẽ hai mô lồi trên mặt đường. Đừng nhầm với W.216a: mặt đường trũng xuống – đó là đường ngầm qua suối."}},
{"kind":"route-station","id":"cau-duong-ngam","parent":null,"ord":3,"data":{"no":3,"name":"Cầu hẹp, đường ngầm","emoji":"🌉","short":"Qua suối, qua sông: cầu chỉ đủ một xe, đường tràn nước lũ.","recognize":[{"text":"Cầu hẹp: phần xe chạy chỉ đủ cho một xe, xe hai đầu cầu phải nhường nhau."},{"text":"Đường ngầm (đường tràn): đoạn đường vượt qua suối, mùa mưa nước có thể chảy tràn qua mặt đường.","basis":[{"sign":"W.216a"}]}],"safe":[{"text":"Qua cầu hẹp, đường ngầm: quan sát, giảm tốc độ hoặc dừng lại.","basis":[{"law36":"D12_K3_DD"}]},{"text":"Gặp cầu hẹp: đi chậm, nhường nhau, dừng lại chờ ở đầu cầu khi có xe đang qua.","basis":[{"sign":"W.212"}]},{"text":"Nước đang chảy tràn qua đường ngầm: không lội, không cố đi xe qua – chờ nước rút hoặc đi đường khác."}]}},
{"kind":"route-question","id":"cau-duong-ngam.cau-hep","parent":"cau-duong-ngam","ord":1,"data":{"art":{"backdrop":"lang","road":"cau"},"prompt":"Phía trước là cây cầu chỉ đủ cho một xe đi. Biển nào báo trước?","answer":"W.212","easy":["W.211","W.230"],"hard":["W.203b","W.216a"],"why":"W.212 \"Cầu hẹp\" vẽ hai mép cầu thắt lại. W.203b \"Đường bị thu hẹp\" chỉ báo một bên đường hẹp lại, không phải cầu."}},
{"kind":"route-question","id":"cau-duong-ngam.duong-ngam","parent":"cau-duong-ngam","ord":2,"data":{"art":{"backdrop":"nui","road":"ngam","props":["nuoc-tran"]},"prompt":"Đường vượt qua một con suối cạn, mùa mưa nước tràn qua mặt đường. Biển nào báo trước?","answer":"W.216a","easy":["W.212","W.217"],"hard":["W.221a","W.222a"],"why":"W.216a \"Đường ngầm\" vẽ mặt đường trũng xuống chỗ nước chảy qua."}},
{"kind":"route-question","id":"cau-duong-ngam.lu-quet","parent":"cau-duong-ngam","ord":3,"data":{"art":{"backdrop":"nui","road":"ngam","props":["lu-quet"],"rain":true},"prompt":"Đường ngầm này thường xuyên có lũ quét. Biển nào phải đặt?","answer":"W.216b","easy":["W.209","W.226"],"hard":["W.216a","W.222a"],"why":"W.216b giống W.216a nhưng có thêm dấu chấm than – báo nguy cơ lũ quét."}},
{"kind":"route-station","id":"duong-sat","parent":null,"ord":4,"data":{"no":4,"name":"Chỗ cắt đường sắt","emoji":"🚆","short":"Đường ngang: rào chắn, đèn đỏ nhấp nháy, chuông kêu.","recognize":[{"text":"Chỗ đường bộ cắt ngang đường sắt gọi là đường ngang."},{"text":"Có nơi có rào chắn, đèn đỏ nhấp nháy, chuông và người gác; có nơi không có gì cả – phải tự quan sát."},{"text":"Tàu hoả rất nặng, không thể dừng gấp hay đánh lái tránh người."}],"safe":[{"text":"Có hiệu lệnh của người gác, đèn đỏ nhấp nháy, chuông kêu hoặc rào chắn đang hạ: dừng lại bên phải đường, trước vạch dừng.","basis":[{"law36":"D24_K1"}]},{"text":"Đường ngang không có người gác, rào chắn, chuông, đèn: dừng trước vạch, nhìn hai phía, không có tàu mới đi qua.","basis":[{"law36":"D24_K2"}]},{"text":"Không tự mở lối đi tắt qua đường sắt.","basis":[{"other":"LDS_D6_K2"}]}]}},
{"kind":"route-question","id":"duong-sat.co-rao-chan","parent":"duong-sat","ord":1,"data":{"art":{"backdrop":"lang","road":"thang","props":["duong-sat-rao"]},"prompt":"Phía trước, đường cắt qua đường sắt có rào chắn. Biển nào báo trước?","answer":"W.210","easy":["W.212","W.230"],"hard":["W.211","W.205a"],"why":"W.210 vẽ hàng rào chắn. W.211 vẽ đầu máy tàu – dùng khi KHÔNG có rào chắn."}},
{"kind":"route-question","id":"duong-sat.khong-rao-chan","parent":"duong-sat","ord":2,"data":{"art":{"backdrop":"lang","road":"thang","props":["duong-sat-tran"]},"prompt":"Đường cắt qua đường sắt, không có rào chắn, không có người gác. Biển nào báo trước?","answer":"W.211","easy":["W.227","W.221a"],"hard":["W.210","W.205a"],"why":"W.211 vẽ đầu máy tàu hoả: không có rào chắn, em phải tự dừng lại nhìn hai phía."}},
{"kind":"route-station","id":"duong-pho","parent":null,"ord":5,"data":{"no":5,"name":"Đường phố lớn","emoji":"🏙️","short":"Nhiều làn, xe tải, xe buýt, có làn và đường riêng cho từng loại xe.","recognize":[{"text":"Đường phố là một loại đường đô thị.","basis":[{"other":"LDB_D8_K1_DD"}]},{"text":"Nhiều làn xe, có vỉa hè, dải phân cách; xe tải, xe buýt, ô tô chạy nhanh."},{"text":"Có đường dành riêng cho người đi bộ, có đoạn cấm một số loại xe."}],"safe":[{"text":"Đi xe đạp: đi hàng một, nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó.","basis":[{"law36":"D31_K4"}]},{"text":"Đi bộ: không vượt qua dải phân cách, không đu bám vào xe đang chạy.","basis":[{"law36":"D30_K1_C"}]},{"text":"Tránh xa đầu xe và hông phải xe tải, xe buýt – đó là vùng tài xế khó nhìn thấy (xem chuyên đề Điểm mù)."}]}},
{"kind":"route-question","id":"duong-pho.pho-di-bo","parent":"duong-pho","ord":1,"data":{"art":{"backdrop":"pho","road":"thang","props":["pho-di-bo"]},"prompt":"Con phố này chỉ dành cho người đi bộ, xe cơ giới không được đi vào. Biển nào đặt ở đầu phố?","answer":"R.305","easy":["R.303","R.302a"],"hard":["P.112","W.224"],"why":"R.305 là biển hiệu lệnh tròn nền xanh: đường DÀNH CHO người đi bộ. P.112 cùng hình người nhưng là biển CẤM người đi bộ."}},
{"kind":"route-question","id":"duong-pho.cam-xe-dap","parent":"duong-pho","ord":2,"data":{"art":{"backdrop":"pho","road":"doc-len","props":["xe-chay-nhanh"]},"prompt":"Lối lên cầu này không cho xe đạp đi qua. Biển nào đặt ở đầu lối lên?","answer":"P.110a","easy":["P.112","P.102"],"hard":["W.226","R.305"],"why":"P.110a: vòng đỏ, vạch chéo đỏ, hình xe đạp – cấm xe đạp. Người dắt xe đạp thì không bị cấm."}},
{"kind":"route-question","id":"duong-pho.xe-dap-cat-ngang","parent":"duong-pho","ord":3,"data":{"art":{"backdrop":"pho","road":"thang","props":["xe-dap-nhap"]},"prompt":"Từ ngõ nhỏ bên phải hay có học sinh đạp xe đi ra đường lớn. Biển nào báo trước cho tài xế?","answer":"W.226","easy":["W.224","W.225"],"hard":["P.110a","W.230"],"why":"W.226 là biển tam giác cảnh báo có người đi xe đạp cắt ngang – tài xế phải chú ý. P.110a lại là biển cấm xe đạp."}},
{"kind":"route-station","id":"nga-tu","parent":null,"ord":6,"data":{"no":6,"name":"Ngã tư","emoji":"🚦","short":"Đèn tín hiệu, vạch dừng, xe rẽ cắt ngang.","recognize":[{"text":"Hai hay nhiều đường cắt nhau. Có nơi có đèn xanh – vàng – đỏ, có nơi không có đèn."},{"text":"Có vạch dừng, vạch qua đường cho người đi bộ; xe rẽ phải, rẽ trái cắt ngang đường em đi."}],"safe":[{"text":"Đèn đỏ là cấm đi.","basis":[{"law36":"D11_K4_C"}]},{"text":"Đèn vàng phải dừng lại trước vạch dừng (trừ khi đã đi trên hoặc qua vạch dừng).","basis":[{"law36":"D11_K4_B"}]},{"text":"Đi bộ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường và làm theo tín hiệu.","basis":[{"law36":"D30_K1_B"}]}]}},
{"kind":"route-question","id":"nga-tu.co-den","parent":"nga-tu","ord":1,"data":{"art":{"backdrop":"pho","road":"thang","props":["nga-tu","den-tin-hieu"]},"prompt":"Sắp tới ngã tư có đèn tín hiệu, nhưng đèn bị cây che khó nhìn. Biển nào báo trước?","answer":"W.209","easy":["W.211","W.226"],"hard":["W.205a","R.122"],"why":"W.209 \"Giao nhau có tín hiệu đèn\" vẽ cột đèn ba màu."}},
{"kind":"route-question","id":"nga-tu.khong-uu-tien","parent":"nga-tu","ord":2,"data":{"art":{"backdrop":"lang","road":"thang","props":["nga-tu"]},"prompt":"Ngoài phố, sắp tới ngã tư hai đường cùng cấp, không đường nào ưu tiên, không có đèn. Biển nào báo trước?","answer":"W.205a","easy":["W.230","W.224"],"hard":["W.209","I.401"],"why":"W.205a vẽ dấu cộng – nơi đường giao nhau cùng cấp. I.401 lại báo đường em đang đi được ưu tiên."}},
{"kind":"route-question","id":"nga-tu.dung-lai","parent":"nga-tu","ord":3,"data":{"art":{"backdrop":"lang","road":"thang","props":["nga-tu","vach-dung"]},"prompt":"Mọi xe phải dừng hẳn trước vạch rồi mới được đi tiếp. Biển nào?","answer":"R.122","easy":["P.101","P.102"],"hard":["W.208","P.130"],"why":"R.122 \"Dừng lại\" hình bát giác đỏ, chữ STOP: buộc mọi xe dừng lại trước biển hoặc trước vạch."}},
{"kind":"route-station","id":"vong-xuyen","parent":null,"ord":7,"data":{"no":7,"name":"Vòng xuyến","emoji":"🔄","short":"Đảo tròn giữa nút giao, xe chạy vòng quanh.","recognize":[{"text":"Nơi giao nhau có đảo tròn ở giữa; xe muốn rẽ phải chạy vòng quanh đảo theo chiều mũi tên."}],"safe":[{"text":"Nơi có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên trái.","basis":[{"law36":"D22_K3"}]},{"text":"Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường đường cho xe đến từ bên phải.","basis":[{"law36":"D22_K2"}]}]}},
{"kind":"route-question","id":"vong-xuyen.bao-truoc-vong-xuyen","parent":"vong-xuyen","ord":1,"data":{"art":{"backdrop":"pho","road":"thang","props":["vong-xuyen"]},"prompt":"Phía trước là nút giao có đảo tròn ở giữa. Biển nào BÁO TRƯỚC cho người đi đường?","answer":"W.206","easy":["W.209","W.225"],"hard":["R.303","I.407a"],"why":"W.206 là biển tam giác (báo trước). R.303 cùng hình mũi tên vòng nhưng là biển tròn xanh – lệnh bắt buộc chạy vòng, đặt ngay tại nút giao."}},
{"kind":"route-question","id":"vong-xuyen.bat-buoc-vong","parent":"vong-xuyen","ord":2,"data":{"art":{"backdrop":"pho","road":"thang","props":["vong-xuyen"]},"prompt":"Ngay tại nút giao: biển nào BẮT BUỘC xe muốn chuyển hướng phải chạy vòng quanh đảo?","answer":"R.303","easy":["R.301a","R.302a"],"hard":["W.206","I.407a"],"why":"Biển tròn nền xanh là biển hiệu lệnh – bắt buộc làm theo. R.303: chạy vòng theo đảo an toàn theo hướng mũi tên."}},
{"kind":"route-station","id":"thi-cong","parent":null,"ord":8,"data":{"no":8,"name":"Đoạn đường thi công","emoji":"🚧","short":"Rào chắn, máy xúc, công nhân, đường thu hẹp.","recognize":[{"text":"Đoạn đường đang đào, sửa, làm mới: có rào chắn, cọc tiêu, máy xúc, công nhân mặc áo phản quang."},{"text":"Mặt đường bị thu hẹp, có đất đá, hố đào."}],"safe":[{"text":"Nơi thi công phải có người cảnh báo, hướng dẫn, báo hiệu và rào chắn – em đi theo hướng dẫn, không vào trong rào.","basis":[{"other":"LDB_D32_K4"}]},{"text":"Khu vực đang thi công: quan sát, giảm tốc độ.","basis":[{"law36":"D12_K3_E"}]}]}},
{"kind":"route-question","id":"thi-cong.cong-truong","parent":"thi-cong","ord":1,"data":{"art":{"backdrop":"pho","road":"thang","props":["cong-truong"]},"prompt":"Phía trước có người và máy móc đang sửa mặt đường. Biển nào báo trước?","answer":"W.227","easy":["W.225","W.224"],"hard":["W.228a","W.221a"],"why":"W.227 \"Công trường\" vẽ người cầm xẻng bên đống vật liệu: giảm tốc, không gây nguy hiểm cho người và máy đang làm việc."}},
{"kind":"route-question","id":"thi-cong.di-vong","parent":"thi-cong","ord":2,"data":{"art":{"backdrop":"pho","road":"thang","props":["rao-giua-duong"]},"prompt":"Rào thi công chắn phía bên trái, xe phải đi vòng sang bên phải rào. Biển nào đặt trước rào?","answer":"R.302a","easy":["R.303","R.305"],"hard":["R.301d","I.407a"],"why":"R.302a: mũi tên chéo xuống bên phải – đi vòng chướng ngại vật sang phải. R.301d chỉ được rẽ phải ở nơi giao nhau, không phải đi vòng rào."}},
{"kind":"route-station","id":"ben-xe-buyt","parent":null,"ord":9,"data":{"no":9,"name":"Bến xe buýt","emoji":"🚌","short":"Đi học bằng xe buýt: chờ, lên, xuống, qua đường.","recognize":[{"text":"Chỗ xe buýt dừng đón trả khách, thường có mái chờ và biển ghi số tuyến."}],"safe":[{"text":"Không đu, bám vào xe đang chạy.","basis":[{"law36":"D30_K1_C"}]},{"text":"Gần điểm dừng có khách đang lên, xuống xe, người điều khiển xe phải quan sát, giảm tốc độ.","basis":[{"law36":"D12_K3_I"}]},{"text":"Xuống xe buýt: đợi xe đi khỏi, rồi mới qua đường ở nơi có vạch kẻ đường – không băng qua ngay trước đầu xe."}]}},
{"kind":"route-question","id":"ben-xe-buyt.ben-xe-buyt","parent":"ben-xe-buyt","ord":1,"data":{"art":{"backdrop":"pho","road":"thang","props":["ben-xe-buyt"]},"prompt":"Chỗ xe buýt dừng đón trả khách. Biển nào chỉ dẫn chỗ này?","answer":"I.434a","easy":["I.424a","I.423a"],"hard":["P.130","W.225"],"why":"I.434a là biển chỉ dẫn (nền xanh, hình chữ nhật), có hình xe buýt và chữ \"Bến xe buýt\"."}},
{"kind":"route-station","id":"qua-duong","parent":null,"ord":10,"data":{"no":10,"name":"Qua đường","emoji":"🚸","short":"Vạch kẻ đường, cầu vượt, hầm chui cho người đi bộ.","recognize":[{"text":"Chỗ qua đường có thể là vạch kẻ đường, đèn tín hiệu cho người đi bộ, cầu vượt hoặc hầm chui."},{"text":"Biển cho tài xế (tam giác vàng) đặt TRƯỚC chỗ qua đường; biển chỉ dẫn (xanh) đặt NGAY TẠI chỗ qua đường."}],"safe":[{"text":"Chỉ qua đường ở nơi có đèn tín hiệu, vạch kẻ đường, cầu vượt hoặc hầm. Không có thì quan sát xe tới, qua khi an toàn và giơ tay ra hiệu.","basis":[{"law36":"D30_K1_B"}]},{"text":"Tại vạch kẻ đường dành cho người đi bộ, người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.","basis":[{"law36":"D12_K3_A"}]},{"text":"Không trèo qua dải phân cách giữa đường.","basis":[{"law36":"D30_K1_C"}]}]}},
{"kind":"route-question","id":"qua-duong.bao-truoc-qua-duong","parent":"qua-duong","ord":1,"data":{"art":{"backdrop":"pho","road":"thang","props":["vach-qua-duong"]},"prompt":"Biển nào đặt TRƯỚC để báo cho tài xế: sắp tới chỗ người đi bộ cắt ngang?","answer":"W.224","easy":["W.225","W.226"],"hard":["I.423a","R.305"],"why":"W.224 là biển tam giác cảnh báo: các xe phải giảm tốc độ, nhường người đi bộ. I.423a cùng hình người trên vạch nhưng đặt ngay tại vị trí sang ngang."}},
{"kind":"route-question","id":"qua-duong.vi-tri-sang-ngang","parent":"qua-duong","ord":2,"data":{"art":{"backdrop":"pho","road":"thang","props":["vach-qua-duong","tre-em-qua-duong"]},"prompt":"Biển nào đặt NGAY TẠI chỗ người đi bộ sang ngang để chỉ dẫn vị trí này?","answer":"I.423a","easy":["I.434a","I.407a"],"hard":["W.224","P.112"],"why":"I.423a là biển chỉ dẫn nền xanh, trong có tam giác trắng hình người đi trên vạch: chỉ vị trí người đi bộ sang ngang."}},
{"kind":"route-question","id":"qua-duong.cau-vuot","parent":"qua-duong","ord":3,"data":{"art":{"backdrop":"pho","road":"thang","props":["cau-vuot"]},"prompt":"Đường rộng, xe chạy nhanh, có cầu vượt cho người đi bộ. Biển nào chỉ dẫn em lên cầu vượt?","answer":"I.424a","easy":["I.434a","I.406"],"hard":["I.424c","W.224"],"why":"I.424a vẽ người đi LÊN bậc thang – cầu vượt. I.424c vẽ người đi XUỐNG – hầm chui."}},
{"kind":"route-question","id":"qua-duong.ham-chui","parent":"qua-duong","ord":4,"data":{"art":{"backdrop":"pho","road":"thang","props":["ham-chui"]},"prompt":"Có hầm chui dưới đường cho người đi bộ. Biển nào chỉ dẫn lối xuống hầm?","answer":"I.424c","easy":["I.423a","I.434a"],"hard":["I.424a","R.305"],"why":"I.424c: hầm chui qua đường cho người đi bộ."}},
{"kind":"route-question","id":"qua-duong.cam-di-bo","parent":"qua-duong","ord":5,"data":{"art":{"backdrop":"pho","road":"doc-len","props":["xe-chay-nhanh"]},"prompt":"Lối lên cầu này chỉ cho xe chạy, cấm người đi bộ qua lại. Biển nào?","answer":"P.112","easy":["P.110a","P.102"],"hard":["R.305","W.224"],"why":"P.112 \"Cấm người đi bộ\": vòng đỏ, vạch chéo đỏ trên hình người. R.305 cùng hình người nhưng nền xanh – đường DÀNH CHO người đi bộ."}},
{"kind":"route-station","id":"cong-truong-hoc","parent":null,"ord":11,"data":{"no":11,"name":"Cổng trường","emoji":"🏫","short":"Giờ tan học: đông học sinh, xe đón đứng lộn xộn.","recognize":[{"text":"Trước cổng trường giờ vào học, tan học rất đông học sinh, phụ huynh đứng đón, xe dừng đỗ hai bên đường."}],"safe":[{"text":"Khu vực có trường học: người điều khiển xe phải quan sát, giảm tốc độ hoặc dừng lại.","basis":[{"law36":"D12_K3_E"}]},{"text":"Đi trên vỉa hè, lề đường; không chạy ùa ra lòng đường.","basis":[{"law36":"D30_K1_A"}]},{"text":"Qua đường ở vạch kẻ đường, nơi có người hướng dẫn.","basis":[{"law36":"D30_K1_B"}]}]}},
{"kind":"route-question","id":"cong-truong-hoc.tre-em","parent":"cong-truong-hoc","ord":1,"data":{"art":{"backdrop":"pho","road":"thang","props":["truong-hoc","hoc-sinh-via-he"]},"prompt":"Sắp tới cổng trường, học sinh hay đi ngang qua đường. Biển nào nhắc tài xế đi chậm, cẩn thận?","answer":"W.225","easy":["W.230","W.227"],"hard":["W.224","I.423a"],"why":"W.225 \"Trẻ em\" vẽ hai em nhỏ đang chạy: đi chậm và thận trọng vì trẻ em có thể xuất hiện bất ngờ."}},
{"kind":"route-station","id":"deo-nui","parent":null,"ord":12,"data":{"no":12,"name":"Đường đèo núi","emoji":"⛰️","short":"Cua gấp, dốc dài, vực sâu, đá lở, đường trơn.","recognize":[{"text":"Đường men theo sườn núi: một bên vách đá, một bên vực sâu."},{"text":"Nhiều khúc cua gấp, khuất tầm nhìn; dốc lên, dốc xuống dài."},{"text":"Trời mưa: đường trơn, có thể có đá lở, sương mù."}],"safe":[{"text":"Đường hẹp, đường vòng, đường đèo, dốc: quan sát, giảm tốc độ hoặc dừng lại.","basis":[{"law36":"D12_K3_D"}]},{"text":"Trời mưa, sương, đường trơn, nhiều đất đá: quan sát, giảm tốc độ.","basis":[{"law36":"D12_K3_M"}]},{"text":"Khu vực đá lở sau mưa lớn: không dừng, không đỗ xe.","basis":[{"sign":"W.228a"}]}]}},
{"kind":"route-question","id":"deo-nui.cua-trai","parent":"deo-nui","ord":1,"data":{"art":{"backdrop":"nui","road":"cua-trai"},"prompt":"Phía trước đường ngoặt gấp sang bên trái, khuất tầm nhìn. Biển nào báo trước?","answer":"W.201a","easy":["W.219","W.230"],"hard":["W.201b","P.123a"],"why":"W.201a: chỗ ngoặt nguy hiểm vòng bên TRÁI. W.201b vòng bên phải. P.123a là biển cấm rẽ trái – không liên quan."}},
{"kind":"route-question","id":"deo-nui.doc-xuong","parent":"deo-nui","ord":2,"data":{"art":{"backdrop":"nui","road":"doc-xuong"},"prompt":"Phía trước là đoạn xuống dốc dài, nguy hiểm. Biển nào báo trước?","answer":"W.219","easy":["W.212","W.227"],"hard":["W.220","W.228a"],"why":"W.219 \"Dốc xuống nguy hiểm\": mặt dốc thấp dần từ trái sang phải. W.220 ngược lại – dốc lên."}},
{"kind":"route-question","id":"deo-nui.doc-len","parent":"deo-nui","ord":3,"data":{"art":{"backdrop":"nui","road":"doc-len"},"prompt":"Phía trước là đoạn lên dốc cao, nguy hiểm. Biển nào báo trước?","answer":"W.220","easy":["W.230","W.226"],"hard":["W.219","W.221a"],"why":"W.220 \"Dốc lên nguy hiểm\": mặt dốc cao dần về phía trước."}},
{"kind":"route-question","id":"deo-nui.da-lo","parent":"deo-nui","ord":4,"data":{"art":{"backdrop":"nui","road":"thang","props":["da-lo"],"rain":true},"prompt":"Vách núi bên đường hay sạt lở đất đá sau mưa. Biển nào báo trước?","answer":"W.228a","easy":["W.225","W.209"],"hard":["W.219","W.221a"],"why":"W.228a \"Đá lở\" vẽ đất đá rơi từ vách núi: không dừng, không đỗ xe ở khu vực này sau mưa lớn."}},
{"kind":"route-question","id":"deo-nui.duong-tron","parent":"deo-nui","ord":5,"data":{"art":{"backdrop":"nui","road":"cua-trai","rain":true},"prompt":"Trời mưa phùn, đoạn đèo này mặt đường rất trơn. Biển nào báo trước?","answer":"W.222a","easy":["W.211","W.230"],"hard":["W.221a","W.216a"],"why":"W.222a \"Đường trơn\" vẽ xe trượt với hai vệt bánh ngoằn ngoèo: giảm tốc độ, thận trọng."}},
{"kind":"route-station","id":"ben-pha","parent":null,"ord":13,"data":{"no":13,"name":"Bến phà, bến đò","emoji":"⛴️","short":"Qua sông: xếp hàng, xuống xe, lên xuống theo hướng dẫn.","recognize":[{"text":"Nơi người và xe lên phà, lên đò để sang sông; có cầu dẫn, người hướng dẫn."},{"text":"Bến đò chở khách từ bờ này sang bờ kia có tên trong luật là bến khách ngang sông – một loại bến thủy nội địa.","basis":[{"other":"LTND_D13_K2"}]},{"text":"Mỗi chiếc đò, chiếc phà được chở một số người tối đa (sức chở người). Chỉ người lái, thuyền viên và em bé dưới một tuổi không tính vào số đó – em là học sinh thì em được tính là một người.","basis":[{"other":"LTND_D3_K15"}]},{"text":"Mặt nước sâu, đò có thể chòng chành khi sóng to hoặc khi người trên đò đứng dậy, dồn về một bên."}],"safe":[{"text":"Đến bến phà: xếp hàng theo quy định, không làm cản trở giao thông.","basis":[{"law36":"D23_K1"}]},{"text":"Khi xe xuống phà, ở trên phà và khi lên bến, mọi người phải rời khỏi xe – trừ người lái xe và những người luật cho ở lại: trẻ em, phụ nữ mang thai, người già yếu, người khuyết tật, người bệnh…","basis":[{"law36":"D23_K3_A"}]},{"text":"Khi lên bến: người đi bộ lên trước, xe lên sau, theo hướng dẫn của người điều khiển giao thông.","basis":[{"law36":"D23_K3_B"}]},{"text":"Trên đò, trên phà: làm đúng theo hướng dẫn của người lái đò, thuyền trưởng – lên, xuống, ngồi chỗ nào, để xe ở đâu.","basis":[{"other":"LTND_D79_K3"},{"other":"LTND_D83_K2_C"},{"other":"LTND_D79_K2_B"}]},{"text":"Đò chở người phải có đủ áo phao hoặc dụng cụ cứu sinh cho số người được chở, và không được chở quá số người cho phép. Thấy đò đã đông kín người hoặc không có áo phao: đừng lên, chờ chuyến sau.","basis":[{"other":"LTND_D24_K3_A"},{"other":"LTND_D79_K2_A"},{"other":"LTND_D8_K7"},{"other":"LTND_D79_K2_D"}]},{"text":"Đò chỉ được rời bến khi mọi người đã ngồi ổn định, xe đạp, xe máy đã xếp gọn: dắt xe lên đò thì để xe đúng chỗ người lái chỉ, rồi ngồi xuống.","basis":[{"other":"LTND_D79_K2_C"}]},{"text":"Có giông, bão: đò không được rời bến. Em đừng nài người lái chở đi cho kịp giờ học – chờ trời yên hoặc báo thầy cô, bố mẹ.","basis":[{"other":"LTND_D78_K3_D"}]},{"text":"Mặc áo phao, cài chặt khóa suốt chuyến đi, kể cả khi em biết bơi. Ngồi yên giữa đò: không đứng dậy, không đùa nghịch, không ngồi lên mép đò, không thò tay chân xuống nước."}]}},
{"kind":"route-question","id":"ben-pha.ben-pha","parent":"ben-pha","ord":1,"data":{"art":{"backdrop":"song","road":"thang","props":["ben-pha"]},"prompt":"Đường dẫn xuống bến phà sang sông. Biển nào báo trước?","answer":"W.217","easy":["W.212","W.211"],"hard":["W.216a","I.434a"],"why":"W.217 \"Bến phà\" vẽ ô tô trên phà, dưới là sóng nước: người tham gia giao thông phải tuân theo nội quy bến phà."}},
{"kind":"route-question","id":"ben-pha.doc-xuong-ben","parent":"ben-pha","ord":2,"data":{"art":{"backdrop":"song","road":"doc-xuong","props":["ben-pha"]},"prompt":"Đường dẫn xuống bến dốc và dài, xe dễ trôi về phía mép nước. Biển nào báo trước?","answer":"W.219","easy":["W.220","W.221a"],"hard":["W.220","P.130"],"why":"W.219 \"Dốc xuống nguy hiểm\" vẽ dốc đi xuống từ trái sang phải. W.220 vẽ ngược lại là dốc LÊN. Xuống dốc ra bến: bóp phanh đều, đi chậm, không thả trôi."}},
{"kind":"route-question","id":"ben-pha.cau-dan-hep","parent":"ben-pha","ord":3,"data":{"art":{"backdrop":"song","road":"thang","props":["ben-pha"]},"prompt":"Cầu dẫn xuống phà hẹp, chỉ một xe đi được. Biển nào bắt em dừng lại nhường xe đang đi ngược chiều lên bến?","answer":"P.132","easy":["P.102","P.130"],"hard":["I.406","W.203b"],"why":"P.132 là biển tròn viền đỏ, có hai mũi tên ngược chiều: em phải dừng lại nhường xe đi ngược chiều. I.406 cũng hai mũi tên nhưng là biển vuông nền xanh – ngược lại, chiều của em được ưu tiên đi trước."}},
{"kind":"route-question","id":"ben-pha.cam-dung-do-ben","parent":"ben-pha","ord":4,"data":{"art":{"backdrop":"song","road":"thang","props":["ben-pha"]},"prompt":"Sát bến phà, đường phải luôn thông thoáng cho xe lên xuống phà. Biển nào cấm cả dừng xe lẫn đỗ xe?","answer":"P.130","easy":["P.131a","P.102"],"hard":["P.131a","I.434a"],"why":"P.130 có HAI vạch chéo đỏ: cấm cả dừng lẫn đỗ. P.131a chỉ có MỘT vạch chéo: cấm đỗ, nhưng vẫn được dừng chốc lát."}},
{"kind":"route-question","id":"ben-pha.bao-hieu-ben-khach","parent":"ben-pha","ord":5,"data":{"art":{"backdrop":"lang","road":"mat-song","props":["ben-do"]},"prompt":"Em đang ngồi trên đò giữa sông. Báo hiệu nào trên bờ báo cho tàu thuyền: phía trước có bến khách ngang sông?","answer":"C4.6","easy":["C4.2","C4.7"],"hard":["C4.2","C1.15"],"why":"Báo hiệu đường thủy C4.6 nền xanh lam, vẽ con phà màu trắng trên dải nước: tàu thuyền đi qua phải thận trọng. Biển này khác biển W.217 tam giác vàng ở đường bộ."}},
{"kind":"route-question","id":"ben-pha.cam-boi-loi","parent":"ben-pha","ord":6,"data":{"art":{"backdrop":"lang","road":"mat-song","props":["ben-do"]},"prompt":"Gần bến đò nước sâu, tàu thuyền qua lại liên tục. Báo hiệu nào cấm mọi hình thức bơi lội?","answer":"C1.15","easy":["C1.12","C1.6"],"hard":["C1.12","C4.6"],"why":"C1.15 vẽ người bơi trên sóng nước, có viền và gạch chéo đỏ: cấm bơi lội. Thấy báo hiệu này, em tuyệt đối không xuống tắm, bơi, kể cả khi đi cùng bạn bè."}},
{"kind":"route-question","id":"ben-pha.han-che-tao-song","parent":"ben-pha","ord":7,"data":{"art":{"backdrop":"lang","road":"mat-song","props":["ben-do"]},"prompt":"Đò nhỏ đang đón khách ở bến. Báo hiệu nào bắt tàu thuyền chạy qua phải hạn chế tạo sóng?","answer":"C1.6","easy":["C1.15","C1.3"],"hard":["C1.4","C4.7"],"why":"C1.6 vẽ hai làn sóng: người lái tàu phải điều khiển để hạn chế tạo sóng, không gây nguy hiểm cho đò nhỏ và người đang lên xuống bến."}},
{"kind":"route-line","id":"thanh-pho","parent":null,"ord":1,"data":{"name":"Tuyến thành phố","emoji":"🏙️","stations":["ngo-hem","duong-pho","nga-tu","vong-xuyen","thi-cong","ben-xe-buyt","qua-duong","cong-truong-hoc"]}},
{"kind":"route-line","id":"song-nuoc","parent":null,"ord":2,"data":{"name":"Tuyến đồng bằng, sông nước","emoji":"🌾","stations":["ngo-hem","duong-lang","cau-duong-ngam","ben-pha","duong-sat","qua-duong","cong-truong-hoc"]}},
{"kind":"route-line","id":"mien-nui","parent":null,"ord":3,"data":{"name":"Tuyến miền núi","emoji":"⛰️","stations":["ngo-hem","duong-lang","deo-nui","cau-duong-ngam","qua-duong","cong-truong-hoc"]}},
{"kind":"vehicle","id":"xe-dap","parent":null,"ord":1,"data":{"model":"xe-dap","name":"Xe đạp","group":"tho-so","recognize":["Có bàn đạp, chạy bằng sức người.","Có phanh, chuông, đèn hoặc tấm phản quang."],"law":["D34_K2_A"],"todo":[{"text":"Chỉ chở một người (trừ chở thêm một trẻ em dưới 7 tuổi).","law":"D31_K1"}],"signs":["P.110a"]}},
{"kind":"vehicle","id":"xe-dap-dien","parent":null,"ord":2,"data":{"model":"xe-dap-dien","name":"Xe đạp điện","group":"tho-so","recognize":["Có bàn đạp và đạp chạy được; có ắc quy, động cơ trợ lực.","Trợ lực ngắt khi dừng đạp hoặc khi đạt 25 km/h."],"law":["D34_K2_B"],"todo":[{"text":"Người điều khiển và người ngồi sau đều phải đội mũ bảo hiểm, cài quai.","law":"D31_K3"}]}},
{"kind":"vehicle","id":"xich-lo","parent":null,"ord":3,"data":{"model":"xich-lo","name":"Xích lô","group":"tho-so","recognize":["Ba bánh, ghế ngồi khách phía trước, người đạp ngồi phía sau."],"law":["D34_K2_C"],"todo":[{"text":"Xích lô đi chậm, chiếm nhiều chỗ – vượt cẩn thận, giữ khoảng cách."}],"signs":["P.111d"]}},
{"kind":"vehicle","id":"xe-gan-may","parent":null,"ord":4,"data":{"model":"xe-gan-may","name":"Xe gắn máy (50 cm³)","group":"hai-banh","recognize":["Xe hai bánh nhỏ, chạy không quá 50 km/h.","Động cơ xăng không quá 50 cm³ (hoặc động cơ điện không quá 4 kW)."],"law":["D34_K1_G"],"todo":[{"text":"Đội mũ bảo hiểm và cài quai đúng quy cách – cả người ngồi sau.","law":"D33_K2"}],"signs":["P.111a"]}},
{"kind":"vehicle","id":"xe-mo-to","parent":null,"ord":5,"data":{"model":"xe-mo-to","name":"Xe mô tô (xe máy)","group":"hai-banh","recognize":["Xe hai bánh chạy bằng động cơ, lớn hơn xe gắn máy (ví dụ xe số, xe tay ga thường gặp)."],"law":["D34_K1_E"],"todo":[{"text":"Đội mũ bảo hiểm và cài quai đúng quy cách – cả người ngồi sau.","law":"D33_K2"}],"signs":["P.104"]}},
{"kind":"vehicle","id":"xe-may-dien","parent":null,"ord":6,"data":{"model":"xe-may-dien","name":"Xe máy điện","group":"hai-banh","recognize":["Xe hai bánh chạy bằng động cơ điện, KHÔNG có bàn đạp – khác xe đạp điện.","Không có ống xả, chạy êm."],"law":["D34_K1_G","D34_K1_E"],"todo":[{"text":"Đội mũ bảo hiểm và cài quai đúng quy cách – cả người ngồi sau.","law":"D33_K2"}]}},
{"kind":"vehicle","id":"xe-con","parent":null,"ord":7,"data":{"model":"xe-con","name":"Xe ô tô con","group":"o-to","recognize":["Ô tô bốn bánh, chở ít người (thường 4–7 chỗ)."],"law":["D34_K1_A"],"todo":[{"text":"Không đứng sát cửa xe đang đỗ – cửa có thể mở bất ngờ."}],"signs":["P.103a"]}},
{"kind":"vehicle","id":"xe-buyt","parent":null,"ord":8,"data":{"model":"xe-buyt","name":"Xe buýt","group":"o-to","recognize":["Xe dài, nhiều cửa sổ, có biển số tuyến phía trước; dừng ở bến xe buýt đón trả khách."],"law":["D34_K1_A"],"todo":[{"text":"Xuống xe đợi xe đi khỏi rồi mới qua đường, không băng qua trước đầu xe."},{"text":"Đứng xa đầu xe và bên phải xe lớn – tài xế ngồi cao, có những vùng không nhìn thấy em (xem chuyên đề Điểm mù)."}],"signs":["I.434a"],"blindSpot":"xe-buyt"}},
{"kind":"vehicle","id":"xe-khach","parent":null,"ord":9,"data":{"model":"xe-khach","name":"Xe ô tô khách","group":"o-to","recognize":["Xe chở khách đường dài, thân cao, cửa kính lớn, khoang hành lý dưới gầm."],"law":["D34_K1_A"],"todo":[{"text":"Đứng xa đầu xe và bên phải xe lớn – tài xế ngồi cao, có những vùng không nhìn thấy em (xem chuyên đề Điểm mù)."}],"signs":["P.107a"],"blindSpot":"xe-giuong-nam"}},
{"kind":"vehicle","id":"xe-tai","parent":null,"ord":10,"data":{"model":"xe-tai","name":"Xe ô tô tải","group":"o-to","recognize":["Có cabin phía trước và thùng chở hàng phía sau."],"law":["D34_K1_A"],"todo":[{"text":"Đứng xa đầu xe và bên phải xe lớn – tài xế ngồi cao, có những vùng không nhìn thấy em (xem chuyên đề Điểm mù)."}],"signs":["P.106a"],"blindSpot":"xe-tai"}},
{"kind":"vehicle","id":"xe-container","parent":null,"ord":11,"data":{"model":"xe-container","name":"Xe đầu kéo sơ mi rơ moóc (container)","group":"o-to","recognize":["Đầu kéo phía trước kéo một sơ mi rơ moóc chở thùng container rất dài.","Khi rẽ, phần thùng phía sau cắt vào phía trong khúc cua."],"law":["D34_K1_C"],"todo":[{"text":"Đứng xa đầu xe và bên phải xe lớn – tài xế ngồi cao, có những vùng không nhìn thấy em (xem chuyên đề Điểm mù)."}],"signs":["P.108a"],"blindSpot":""}},
{"kind":"vehicle","id":"xe-bon","parent":null,"ord":12,"data":{"model":"xe-bon","name":"Xe bồn (xe xi téc)","group":"o-to","recognize":["Phía sau là bồn hình trụ chở chất lỏng như xăng dầu, nước."],"law":["D34_K1_A"],"todo":[{"text":"Đứng xa đầu xe và bên phải xe lớn – tài xế ngồi cao, có những vùng không nhìn thấy em (xem chuyên đề Điểm mù)."}],"blindSpot":"xe-bon-xang-dau"}},
{"kind":"vehicle","id":"xe-chua-chay","parent":null,"ord":13,"data":{"model":"xe-chua-chay","name":"Xe chữa cháy","group":"uu-tien","recognize":["Thân xe màu đỏ, có thang, vòi; đi làm nhiệm vụ có còi và đèn nhấp nháy màu đỏ."],"law":["D27_K1","D27_K3_A"],"todo":[{"text":"Nghe còi, thấy đèn ưu tiên: giảm tốc độ, đi sát lề bên phải hoặc dừng lại nhường đường.","law":"D27_K5"}],"light":"do"}},
{"kind":"vehicle","id":"xe-cuu-thuong","parent":null,"ord":14,"data":{"model":"xe-cuu-thuong","name":"Xe cứu thương","group":"uu-tien","recognize":["Xe màu trắng, chữ CẤP CỨU; đi cấp cứu có còi và đèn nhấp nháy màu đỏ."],"law":["D27_K1","D27_K3_A"],"todo":[{"text":"Nghe còi, thấy đèn ưu tiên: giảm tốc độ, đi sát lề bên phải hoặc dừng lại nhường đường.","law":"D27_K5"}],"light":"do"}},
{"kind":"vehicle","id":"xe-quan-su","parent":null,"ord":15,"data":{"model":"xe-quan-su","name":"Xe quân sự","group":"uu-tien","recognize":["Xe màu xanh quân đội; đi làm nhiệm vụ khẩn cấp có đèn nhấp nháy màu xanh và đỏ."],"law":["D27_K1","D27_K3_B"],"todo":[{"text":"Nghe còi, thấy đèn ưu tiên: giảm tốc độ, đi sát lề bên phải hoặc dừng lại nhường đường.","law":"D27_K5"}],"light":"xanh-do"}},
{"kind":"vehicle","id":"xe-cong-an","parent":null,"ord":16,"data":{"model":"xe-cong-an","name":"Xe công an","group":"uu-tien","recognize":["Xe chữ CÔNG AN; đi làm nhiệm vụ khẩn cấp có đèn nhấp nháy màu xanh và đỏ."],"law":["D27_K1","D27_K3_B"],"todo":[{"text":"Nghe còi, thấy đèn ưu tiên: giảm tốc độ, đi sát lề bên phải hoặc dừng lại nhường đường.","law":"D27_K5"}],"light":"xanh-do"}},
{"kind":"vehicle","id":"xe-csgt","parent":null,"ord":17,"data":{"model":"xe-csgt","name":"Xe Cảnh sát giao thông dẫn đường","group":"uu-tien","recognize":["Xe mô tô hoặc ô tô Cảnh sát giao thông đi đầu đoàn xe; có đèn nhấp nháy màu xanh và đỏ."],"law":["D27_K1","D27_K3_B"],"todo":[{"text":"Nghe còi, thấy đèn ưu tiên: giảm tốc độ, đi sát lề bên phải hoặc dừng lại nhường đường.","law":"D27_K5"}],"light":"xanh-do"}},
{"kind":"sign-rule","id":"P.103a","parent":null,"ord":1,"data":{"ban":true,"yes":["xe-con","xe-buyt","xe-khach","xe-tai","xe-bon"],"no":["xe-mo-to","xe-gan-may","xe-dap"]}},
{"kind":"sign-rule","id":"P.104","parent":null,"ord":2,"data":{"ban":true,"yes":["xe-mo-to"],"no":["xe-dap","xe-con","xe-buyt"]}},
{"kind":"sign-rule","id":"P.105","parent":null,"ord":3,"data":{"ban":true,"yes":["xe-con","xe-mo-to","xe-tai"],"no":["xe-dap","xich-lo"]}},
{"kind":"sign-rule","id":"P.106a","parent":null,"ord":4,"data":{"ban":true,"yes":["xe-tai"],"no":["xe-con","xe-mo-to","xe-dap","xe-buyt"]}},
{"kind":"sign-rule","id":"P.107","parent":null,"ord":5,"data":{"ban":true,"yes":["xe-khach","xe-tai"],"no":["xe-con","xe-mo-to","xe-dap"]}},
{"kind":"sign-rule","id":"P.107a","parent":null,"ord":6,"data":{"ban":true,"yes":["xe-khach"],"no":["xe-buyt","xe-con","xe-mo-to"]}},
{"kind":"sign-rule","id":"P.108a","parent":null,"ord":7,"data":{"ban":true,"yes":["xe-container"],"no":["xe-con","xe-mo-to","xe-dap"]}},
{"kind":"sign-rule","id":"P.111a","parent":null,"ord":8,"data":{"ban":true,"yes":["xe-gan-may"],"no":["xe-dap","xe-con"]}},
{"kind":"sign-rule","id":"P.111d","parent":null,"ord":9,"data":{"ban":true,"yes":["xich-lo"],"no":["xe-con","xe-mo-to","xe-dap"]}},
{"kind":"sign-rule","id":"P.110a","parent":null,"ord":10,"data":{"ban":true,"yes":["xe-dap"],"no":["xe-con","xe-mo-to"]}},
{"kind":"sign-rule","id":"I.434a","parent":null,"ord":11,"data":{"ban":false,"yes":["xe-buyt"],"no":["xe-khach","xe-tai","xe-con"]}},
{"kind":"helmet-label","id":"mu-1","parent":null,"ord":1,"data":{"title":"Mũ số 1","color":"#E5383B","items":["a","b","c","d","đ","e","g","h"],"cr":true}},
{"kind":"helmet-label","id":"mu-2","parent":null,"ord":2,"data":{"title":"Mũ số 2","color":"#1E6FD9","items":["a","b","c","d","đ","e","g","h"],"cr":false}},
{"kind":"helmet-label","id":"mu-3","parent":null,"ord":3,"data":{"title":"Mũ số 3","color":"#2BA84A","items":["b","c","đ","e","h"],"cr":true}},
{"kind":"helmet-label","id":"mu-4","parent":null,"ord":4,"data":{"title":"Mũ số 4","color":"#9B59B6","items":["a","c"],"overrideA":"Mũ thời trang – đi phố, dã ngoại","cr":false}},
{"kind":"explode-part","id":"xe-dap:khung","parent":"xe-dap","ord":1,"data":{"name":"Khung xe (khung nữ)","note":"Khung thấp hai ống cong – dễ lên xuống, kể cả khi mặc váy, áo dài. Xe đạp vận hành do sức người qua bàn đạp."}},
{"kind":"explode-part","id":"xe-dap:phuoc","parent":"xe-dap","ord":2,"data":{"name":"Phuộc, cổ phuộc","note":"Giữ bánh trước, xoay theo tay lái."}},
{"kind":"explode-part","id":"xe-dap:ghi-dong","parent":"xe-dap","ord":3,"data":{"name":"Tay lái (ghi đông)","note":"Giữ hướng xe – luôn cầm lái bằng hai tay."}},
{"kind":"explode-part","id":"xe-dap:phanh","parent":"xe-dap","ord":4,"data":{"name":"Phanh, tay phanh","note":"Phanh trước kẹp vành; phanh sau là phanh đùm ở trục bánh sau (có lò xo, dây phanh). Tay phanh phải điều khiển phanh sau, tay trái điều khiển phanh trước. Phanh phải có hiệu lực."}},
{"kind":"explode-part","id":"xe-dap:chuong","parent":"xe-dap","ord":5,"data":{"name":"Chuông","note":"Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước."}},
{"kind":"explode-part","id":"xe-dap:gio","parent":"xe-dap","ord":6,"data":{"name":"Giỏ xe","note":"Đựng cặp sách – xếp gọn, không che tầm nhìn, không quá nặng làm lệch tay lái."}},
{"kind":"explode-part","id":"xe-dap:yen","parent":"xe-dap","ord":7,"data":{"name":"Yên lò xo, cọc yên","note":"Lò xo dưới yên giảm xóc. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng."}},
{"kind":"explode-part","id":"xe-dap:ba-ga","parent":"xe-dap","ord":8,"data":{"name":"Ba-ga","note":"Chỗ chở người hoặc đồ phía sau – chỉ được chở một người (trừ chở thêm trẻ em dưới 07 tuổi)."}},
{"kind":"explode-part","id":"xe-dap:chan-bun","parent":"xe-dap","ord":9,"data":{"name":"Chắn bùn","note":"Che nước, bùn bắn lên người khi trời mưa."}},
{"kind":"explode-part","id":"xe-dap:chan-vay","parent":"xe-dap","ord":10,"data":{"name":"Tấm chắn váy","note":"Che phía trên bánh sau để váy, áo dài, vạt áo không cuốn vào nan xe."}},
{"kind":"explode-part","id":"xe-dap:banh-truoc","parent":"xe-dap","ord":11,"data":{"name":"Bánh trước","note":"Lốp cao su có gai – bơm đủ hơi. Phản quang cam gắn trên nan giúp người khác thấy xe từ bên hông."}},
{"kind":"explode-part","id":"xe-dap:banh-sau","parent":"xe-dap","ord":12,"data":{"name":"Bánh sau","note":"Nhận lực từ bàn đạp qua xích và líp."}},
{"kind":"explode-part","id":"xe-dap:dui-dia","parent":"xe-dap","ord":13,"data":{"name":"Đùi đĩa, xích, bàn đạp","note":"Đạp bàn đạp → đùi đĩa quay → xích kéo líp làm bánh sau quay. Bàn đạp có phản quang cam."}},
{"kind":"explode-part","id":"xe-dap:hop-xich","parent":"xe-dap","ord":14,"data":{"name":"Hộp che xích","note":"Che kín xích để quần áo không bị cuốn vào."}},
{"kind":"explode-part","id":"xe-dap:phan-quang-sau","parent":"xe-dap","ord":15,"data":{"name":"Phản quang sau","note":"Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ)."}},
{"kind":"explode-part","id":"xe-dap:chan-chong","parent":"xe-dap","ord":16,"data":{"name":"Chân chống","note":"Gạt lên trước khi đi để không quệt xuống đường."}},
{"kind":"explode-part","id":"xe-dap-the-thao:khung","parent":"xe-dap-the-thao","ord":17,"data":{"name":"Khung xe","note":"Khung nhôm kiểu kim cương, ống dưới to bản. Xe đạp vận hành do sức người qua bàn đạp."}},
{"kind":"explode-part","id":"xe-dap-the-thao:phuoc","parent":"xe-dap-the-thao","ord":18,"data":{"name":"Phuộc nhún","note":"Lò xo trong phuộc giảm rung khi đi đường xấu; núm xanh để khóa hoặc mở nhún."}},
{"kind":"explode-part","id":"xe-dap-the-thao:ghi-dong","parent":"xe-dap-the-thao","ord":19,"data":{"name":"Ghi đông, tay phanh – tay đề","note":"Ghi đông thẳng; mỗi bên có tay phanh liền cần bấm đề để đổi số. Luôn cầm lái bằng hai tay."}},
{"kind":"explode-part","id":"xe-dap-the-thao:chuong","parent":"xe-dap-the-thao","ord":20,"data":{"name":"Chuông","note":"Bộ phận phát âm thanh cảnh báo – bấm chuông để báo cho người đi trước."}},
{"kind":"explode-part","id":"xe-dap-the-thao:phan-quang-truoc","parent":"xe-dap-the-thao","ord":21,"data":{"name":"Phản quang trước","note":"Phía trước có đèn chiếu sáng hoặc tấm phản quang. Xe thể thao thường không có đèn sẵn – đi buổi tối nên lắp thêm đèn."}},
{"kind":"explode-part","id":"xe-dap-the-thao:yen","parent":"xe-dap-the-thao","ord":22,"data":{"name":"Yên, cọc yên","note":"Yên thể thao hẹp. Chỉnh độ cao yên vừa người để chân chạm đất khi dừng."}},
{"kind":"explode-part","id":"xe-dap-the-thao:phan-quang-sau","parent":"xe-dap-the-thao","ord":23,"data":{"name":"Phản quang sau","note":"Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ)."}},
{"kind":"explode-part","id":"xe-dap-the-thao:chan-bun","parent":"xe-dap-the-thao","ord":24,"data":{"name":"Chắn bùn","note":"Chắn bùn nhựa rời: trước gắn ở phuộc, sau gắn ở cọc yên – che nước, bùn khi trời mưa."}},
{"kind":"explode-part","id":"xe-dap-the-thao:banh-truoc","parent":"xe-dap-the-thao","ord":25,"data":{"name":"Bánh trước","note":"Lốp gai to bám đường đất, sỏi – bơm đủ hơi, gai mòn thì thay. Phản quang cam gắn trên nan."}},
{"kind":"explode-part","id":"xe-dap-the-thao:banh-sau","parent":"xe-dap-the-thao","ord":26,"data":{"name":"Bánh sau","note":"Nhận lực từ bàn đạp qua xích và líp nhiều tầng."}},
{"kind":"explode-part","id":"xe-dap-the-thao:phanh","parent":"xe-dap-the-thao","ord":27,"data":{"name":"Phanh đĩa trước, sau","note":"Bóp tay phanh → má phanh kẹp chặt đĩa thép gắn ở bánh xe. Phanh phải có hiệu lực."}},
{"kind":"explode-part","id":"xe-dap-the-thao:bo-de","parent":"xe-dap-the-thao","ord":28,"data":{"name":"Giò đĩa, xích, líp, bộ đề","note":"Đạp bàn đạp → giò đĩa kéo xích → líp quay bánh sau. Bộ đề chuyển xích sang đĩa, líp khác để đạp nhẹ hơn khi lên dốc."}},
{"kind":"explode-part","id":"xe-dap-the-thao:binh-nuoc","parent":"xe-dap-the-thao","ord":29,"data":{"name":"Bình nước","note":"Giá bình gắn trên ống dưới. Chỉ uống nước khi đã dừng xe ở nơi an toàn."}},
{"kind":"explode-part","id":"xe-dap-the-thao:chan-chong","parent":"xe-dap-the-thao","ord":30,"data":{"name":"Chân chống","note":"Gạt lên trước khi đi để không quệt xuống đường."}},
{"kind":"explode-part","id":"xe-dap-dien:than-xe","parent":"xe-dap-dien","ord":31,"data":{"name":"Thân xe, sàn để chân","note":"Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ. Sàn phẳng để đặt chân; sau yếm có ổ khóa và móc treo đồ."}},
{"kind":"explode-part","id":"xe-dap-dien:yen","parent":"xe-dap-dien","ord":32,"data":{"name":"Yên xe, tay dắt","note":"Yên trước cho người điều khiển, yên sau cho người được chở. Tay dắt giữa hai yên để dắt xe."}},
{"kind":"explode-part","id":"xe-dap-dien:hoc-yen","parent":"xe-dap-dien","ord":33,"data":{"name":"Hộc dưới yên (mũ bảo hiểm)","note":"Hộc đựng đồ dưới yên để cất mũ khi gửi xe. Khi đi xe, người điều khiển và người được chở phải đội mũ bảo hiểm, cài quai đúng quy cách."}},
{"kind":"explode-part","id":"xe-dap-dien:ac-quy","parent":"xe-dap-dien","ord":34,"data":{"name":"Pin (ắc quy) dưới sàn","note":"Nguồn điện cho động cơ, đặt dưới sàn để chân – tổng điện áp danh định không lớn hơn 48 V."}},
{"kind":"explode-part","id":"xe-dap-dien:bo-dieu-khien","parent":"xe-dap-dien","ord":35,"data":{"name":"Bộ điều khiển điện","note":"Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h."}},
{"kind":"explode-part","id":"xe-dap-dien:dong-co","parent":"xe-dap-dien","ord":36,"data":{"name":"Bánh sau – động cơ điện","note":"Động cơ điện nằm trong may-ơ bánh sau, có phanh cơ. Công suất không lớn hơn 250 W; chạy bằng động cơ không quá 25 km/h."}},
{"kind":"explode-part","id":"xe-dap-dien:banh-truoc","parent":"xe-dap-dien","ord":37,"data":{"name":"Bánh trước, phanh tang trống","note":"Bánh trước đổi hướng theo tay lái; phanh tang trống trong may-ơ tác động lên bánh trước."}},
{"kind":"explode-part","id":"xe-dap-dien:phuoc","parent":"xe-dap-dien","ord":38,"data":{"name":"Giảm xóc trước","note":"Giảm rung cho tay lái khi đi qua chỗ xóc, ổ gà."}},
{"kind":"explode-part","id":"xe-dap-dien:chan-bun","parent":"xe-dap-dien","ord":39,"data":{"name":"Chắn bùn","note":"Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau."}},
{"kind":"explode-part","id":"xe-dap-dien:phanh","parent":"xe-dap-dien","ord":40,"data":{"name":"Tay lái, hai tay phanh","note":"Hai tay phanh điều khiển hai hệ thống phanh độc lập: một phanh bánh trước, một phanh bánh sau."}},
{"kind":"explode-part","id":"xe-dap-dien:guong","parent":"xe-dap-dien","ord":41,"data":{"name":"Gương chiếu hậu","note":"Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe."}},
{"kind":"explode-part","id":"xe-dap-dien:dong-ho","parent":"xe-dap-dien","ord":42,"data":{"name":"Đồng hồ (mức pin, tốc độ)","note":"Thiết bị hiển thị mức năng lượng điện; màn hình còn báo tốc độ và quãng đường."}},
{"kind":"explode-part","id":"xe-dap-dien:den-truoc","parent":"xe-dap-dien","ord":43,"data":{"name":"Đèn chiếu sáng, xi nhan trước","note":"Bắt buộc có đèn chiếu sáng phía trước. Xi nhan hai bên để báo hiệu khi chuyển hướng."}},
{"kind":"explode-part","id":"xe-dap-dien:den-sau","parent":"xe-dap-dien","ord":44,"data":{"name":"Đèn hậu, phản quang, xi nhan sau","note":"Bắt buộc có tấm phản quang phía sau. Đèn hậu sáng khi bóp phanh để xe sau biết."}},
{"kind":"explode-part","id":"xe-dap-dien:truyen-dong","parent":"xe-dap-dien","ord":45,"data":{"name":"Càng sau, giảm xóc sau, chân chống","note":"Càng sau giữ bánh sau, giảm xóc sau làm êm khi đi; chân chống giữa để dựng xe."}},
{"kind":"explode-part","id":"xe-dap-dien:dui-dia","parent":"xe-dap-dien","ord":46,"data":{"name":"Bàn đạp","note":"Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có thì là mô tô điện / xe máy điện."}},
{"kind":"explode-part","id":"xe-may-dien:than-xe","parent":"xe-may-dien","ord":47,"data":{"name":"Thân xe, yếm, sàn để chân","note":"Xe máy điện chạy hoàn toàn bằng động cơ điện, không có bàn đạp. Tùy công suất động cơ và vận tốc thiết kế, xe là xe gắn máy (không lớn hơn 04 kW, không lớn hơn 50 km/h) hoặc xe mô tô."}},
{"kind":"explode-part","id":"xe-may-dien:yen","parent":"xe-may-dien","ord":48,"data":{"name":"Yên xe, tay dắt sau","note":"Người lái chỉ được chở một người; được chở tối đa hai người trong một số trường hợp luật cho phép, như chở trẻ em dưới 12 tuổi."}},
{"kind":"explode-part","id":"xe-may-dien:cop","parent":"xe-may-dien","ord":49,"data":{"name":"Cốp dưới yên (pin, mũ bảo hiểm)","note":"Cốp rộng chứa pin và đồ dùng. Khi đi xe, người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách."}},
{"kind":"explode-part","id":"xe-may-dien:ac-quy","parent":"xe-may-dien","ord":50,"data":{"name":"Pin","note":"Nguồn điện của xe, đặt trong cốp dưới yên. Sạc ở nơi khô ráo, thoáng mát; không tự ý tháo, sửa pin."}},
{"kind":"explode-part","id":"xe-may-dien:bo-dieu-khien","parent":"xe-may-dien","ord":51,"data":{"name":"Bộ điều khiển động cơ","note":"Nhận lệnh từ tay ga để điều khiển động cơ. Khi giảm ga, động cơ phát điện sạc lại pin (phanh tái sinh)."}},
{"kind":"explode-part","id":"xe-may-dien:dong-co","parent":"xe-may-dien","ord":52,"data":{"name":"Bánh sau – động cơ điện","note":"Động cơ điện nằm ngay trong may-ơ bánh sau. Phanh tái sinh thu hồi năng lượng khi giảm ga, giúp tăng quãng đường và đỡ mòn má phanh. Bánh sau có phanh đùm (tang trống) ở bên trái."}},
{"kind":"explode-part","id":"xe-may-dien:banh-truoc","parent":"xe-may-dien","ord":53,"data":{"name":"Bánh trước, phanh đĩa","note":"Vành đúc 5 chấu kép. Phanh đĩa ở bên trái bánh trước, điều khiển bằng tay phanh phải."}},
{"kind":"explode-part","id":"xe-may-dien:phuoc","parent":"xe-may-dien","ord":54,"data":{"name":"Giảm xóc trước","note":"Ống lồng có giảm chấn thủy lực, giúp xe êm khi đi qua chỗ xóc, ổ gà."}},
{"kind":"explode-part","id":"xe-may-dien:giam-xoc-sau","parent":"xe-may-dien","ord":55,"data":{"name":"Càng sau, giảm xóc sau","note":"Hai giảm xóc lò xo có giảm chấn thủy lực; càng sau giữ bánh sau, càng bên trái to bản."}},
{"kind":"explode-part","id":"xe-may-dien:chan-bun","parent":"xe-may-dien","ord":56,"data":{"name":"Chắn bùn","note":"Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau."}},
{"kind":"explode-part","id":"xe-may-dien:phanh","parent":"xe-may-dien","ord":57,"data":{"name":"Tay lái, hai tay phanh","note":"Tay phải: tay ga và phanh trước; tay trái: phanh sau. Khi cần dừng, bóp đều cả hai phanh."}},
{"kind":"explode-part","id":"xe-may-dien:guong","parent":"xe-may-dien","ord":58,"data":{"name":"Gương chiếu hậu","note":"Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe."}},
{"kind":"explode-part","id":"xe-may-dien:dong-ho","parent":"xe-may-dien","ord":59,"data":{"name":"Đồng hồ (tốc độ, mức pin)","note":"Báo tốc độ, mức pin, quãng đường. Nhìn đồng hồ để đi đúng tốc độ cho phép."}},
{"kind":"explode-part","id":"xe-may-dien:den-truoc","parent":"xe-may-dien","ord":60,"data":{"name":"Đèn pha LED, xi nhan trước","note":"Đèn pha LED dạng thấu kính chiếu sáng phía trước; dải LED trên yếm là đèn xi nhan báo rẽ."}},
{"kind":"explode-part","id":"xe-may-dien:den-sau","parent":"xe-may-dien","ord":61,"data":{"name":"Đèn hậu, xi nhan sau, phản quang","note":"Đèn hậu LED sáng hơn khi bóp phanh; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối."}},
{"kind":"explode-part","id":"xe-may-dien:bien-so","parent":"xe-may-dien","ord":62,"data":{"name":"Biển số xe","note":"Xe máy điện là xe cơ giới: phải đăng ký và gắn biển số."}},
{"kind":"explode-part","id":"xe-may-dien:chan-chong","parent":"xe-may-dien","ord":63,"data":{"name":"Chân chống giữa, chân chống nghiêng","note":"Dựng xe khi dừng, đỗ. Gạt chân chống lên trước khi cho xe chạy."}},
{"kind":"explode-part","id":"xe-may:than-xe","parent":"xe-may","ord":64,"data":{"name":"Thân xe, yếm, ốp sườn","note":"Xe gắn máy có dung tích xi-lanh không lớn hơn 50 cm³; người đủ 16 tuổi được điều khiển. Xe số cùng dáng nhưng dung tích lớn hơn 50 cm³ là xe mô tô: phải đủ 18 tuổi và có giấy phép lái xe hạng A1."}},
{"kind":"explode-part","id":"xe-may:yen","parent":"xe-may","ord":65,"data":{"name":"Yên xe, tay dắt sau","note":"Người lái chỉ được chở một người; được chở tối đa hai người trong một số trường hợp luật cho phép, như chở trẻ em dưới 12 tuổi."}},
{"kind":"explode-part","id":"xe-may:cop","parent":"xe-may","ord":66,"data":{"name":"Hộc đồ dưới yên","note":"Hộc nhỏ để giấy tờ xe và bộ dụng cụ. Người lái và người được chở phải đội mũ bảo hiểm đúng quy chuẩn và cài quai đúng quy cách."}},
{"kind":"explode-part","id":"xe-may:binh-xang","parent":"xe-may","ord":67,"data":{"name":"Bình xăng","note":"Nằm dưới yên, nắp xăng mở khi lật yên. Chỉ đổ xăng khi đã tắt máy; không hút thuốc, không dùng lửa gần nơi đổ xăng."}},
{"kind":"explode-part","id":"xe-may:dong-co","parent":"xe-may","ord":68,"data":{"name":"Động cơ","note":"Động cơ xăng, xi-lanh nằm ngang chĩa ra trước. Nắp tròn to bên phải che bộ ly hợp, nắp nhỏ bên trái che bộ phát điện."}},
{"kind":"explode-part","id":"xe-may:ong-xa","parent":"xe-may","ord":69,"data":{"name":"Ống xả","note":"Bên phải xe, dẫn khí thải ra phía sau. Ống xả rất nóng khi xe vừa chạy: không chạm tay, chân vào; lên xuống xe ở bên trái."}},
{"kind":"explode-part","id":"xe-may:hop-xich","parent":"xe-may","ord":70,"data":{"name":"Hộp xích","note":"Bên trái xe, che xích tải truyền lực từ động cơ tới bánh sau; giữ xích sạch, tránh quấn quần áo."}},
{"kind":"explode-part","id":"xe-may:banh-truoc","parent":"xe-may","ord":71,"data":{"name":"Bánh trước, phanh đùm","note":"Vành nan hoa 17 inch. Phanh đùm (tang trống) bánh trước điều khiển bằng tay phanh phải."}},
{"kind":"explode-part","id":"xe-may:banh-sau","parent":"xe-may","ord":72,"data":{"name":"Bánh sau, phanh đùm","note":"Nhận lực từ động cơ qua xích. Phanh đùm bánh sau điều khiển bằng bàn đạp phanh bên phải."}},
{"kind":"explode-part","id":"xe-may:phuoc","parent":"xe-may","ord":73,"data":{"name":"Giảm xóc trước","note":"Ống lồng có lò xo và dầu giảm chấn, giúp xe êm khi đi qua chỗ xóc, ổ gà."}},
{"kind":"explode-part","id":"xe-may:giam-xoc-sau","parent":"xe-may","ord":74,"data":{"name":"Càng sau, giảm xóc sau","note":"Hai giảm xóc lò xo đỡ phần sau xe; càng sau giữ trục bánh sau."}},
{"kind":"explode-part","id":"xe-may:chan-bun","parent":"xe-may","ord":75,"data":{"name":"Chắn bùn","note":"Chắn nước, bùn từ bánh xe bắn lên người đi xe và người phía sau. Biển số gắn trên chắn bùn sau."}},
{"kind":"explode-part","id":"xe-may:tay-lai","parent":"xe-may","ord":76,"data":{"name":"Tay lái, tay ga, tay phanh","note":"Tay phải: tay ga, tay phanh trước, nút đề. Tay trái: công tắc đèn pha/cốt, xi nhan, còi – không có tay phanh. Khi dừng, bóp phanh trước và đạp phanh sau cùng lúc."}},
{"kind":"explode-part","id":"xe-may:guong","parent":"xe-may","ord":77,"data":{"name":"Gương chiếu hậu","note":"Quan sát phía sau trước khi chuyển hướng, chuyển làn hoặc dừng xe."}},
{"kind":"explode-part","id":"xe-may:dong-ho","parent":"xe-may","ord":78,"data":{"name":"Đồng hồ (tốc độ, xăng, số)","note":"Báo tốc độ, mức xăng, số đang gài (N, 1–4), đèn xi nhan, đèn pha. Nhìn đồng hồ để đi đúng tốc độ cho phép."}},
{"kind":"explode-part","id":"xe-may:o-khoa","parent":"xe-may","ord":79,"data":{"name":"Ổ khóa","note":"Bật, tắt máy và khóa cổ xe; có nắp che chống bẻ khóa. Rút chìa khóa khi rời xe."}},
{"kind":"explode-part","id":"xe-may:den-pha","parent":"xe-may","ord":80,"data":{"name":"Đèn pha, xi nhan trước","note":"Đèn pha chiếu sáng phía trước khi trời tối; hai đèn xi nhan báo rẽ, chuyển làn."}},
{"kind":"explode-part","id":"xe-may:den-hau","parent":"xe-may","ord":81,"data":{"name":"Đèn hậu, xi nhan sau","note":"Đèn hậu sáng hơn khi phanh; xi nhan sau báo rẽ; tấm phản quang đỏ giúp xe phía sau nhận ra xe khi trời tối."}},
{"kind":"explode-part","id":"xe-may:bien-so","parent":"xe-may","ord":82,"data":{"name":"Biển số xe","note":"Xe gắn máy là xe cơ giới: phải đăng ký và gắn biển số."}},
{"kind":"explode-part","id":"xe-may:can-so","parent":"xe-may","ord":83,"data":{"name":"Cần số","note":"Bên trái, gạt bằng chân trái để sang số: đạp mũi chân để lên số, đạp gót chân để về số. Đèn N trên đồng hồ sáng khi xe ở số 0."}},
{"kind":"explode-part","id":"xe-may:phanh-chan","parent":"xe-may","ord":84,"data":{"name":"Bàn đạp phanh sau","note":"Bên phải, đạp bằng chân phải để phanh bánh sau."}},
{"kind":"explode-part","id":"xe-may:can-dap","parent":"xe-may","ord":85,"data":{"name":"Cần đạp khởi động","note":"Bên phải. Dùng để nổ máy khi ắc quy yếu hoặc đề không nổ; gập cần lại sau khi máy đã nổ."}},
{"kind":"explode-part","id":"xe-may:chan-chong","parent":"xe-may","ord":86,"data":{"name":"Chân chống, gác chân","note":"Chân chống giữa và chân chống nghiêng (bên trái) dựng xe khi đỗ; gạt chân chống lên trước khi cho xe chạy. Người ngồi sau đặt chân lên gác chân sau."}}
]$seed$::jsonb) as x(kind text, id text, parent text, ord smallint, data jsonb)
on conflict (kind, id) do update
  set data = case when t.data is not distinct from t.seed then excluded.data else t.data end, seed = excluded.seed, builtin = true;
-- SEED:END

-- ---------------------------------------------------------------------
-- Kiểm tra dữ liệu (dùng chung cho thêm / sửa). Trả về data đã làm sạch (trim chữ).
-- ---------------------------------------------------------------------
create or replace function public.learn_fail(p_what text)
returns void language plpgsql set search_path = '' immutable as $$
begin
  raise exception 'learn_invalid:%', p_what using errcode = '22023';
end $$;

-- chữ bắt buộc, độ dài [lo, hi]
create or replace function public.learn_txt(p jsonb, p_key text, p_lo int, p_hi int)
returns text language plpgsql set search_path = '' immutable as $$
declare v text := trim(coalesce(p ->> p_key, ''));
begin
  if jsonb_typeof(p -> p_key) is distinct from 'string' or char_length(v) not between p_lo and p_hi then perform public.learn_fail(p_key); end if;
  return v;
end $$;

-- chữ không bắt buộc (null / rỗng → null)
create or replace function public.learn_opt(p jsonb, p_key text, p_hi int)
returns text language plpgsql set search_path = '' immutable as $$
declare v text := nullif(trim(coalesce(p ->> p_key, '')), '');
begin
  if p ? p_key and jsonb_typeof(p -> p_key) not in ('string', 'null') then perform public.learn_fail(p_key); end if;
  if v is not null and char_length(v) > p_hi then perform public.learn_fail(p_key); end if;
  return v;
end $$;

create or replace function public.learn_ref_ok(p_kind text, p_key text)
returns boolean language sql set search_path = '' stable as $$
  select exists (select 1 from public.learn_refs r where r.kind = p_kind and r.key = p_key);
$$;

-- mảng mã tham chiếu: đúng loại, không trùng, số phần tử [lo, hi]
create or replace function public.learn_refs_arr(p jsonb, p_key text, p_kind text, p_lo int, p_hi int)
returns jsonb language plpgsql set search_path = '' stable as $$
declare
  a jsonb := p -> p_key;
  e jsonb;
begin
  if jsonb_typeof(a) is distinct from 'array' or jsonb_array_length(a) not between p_lo and p_hi then perform public.learn_fail(p_key); end if;
  for e in select * from jsonb_array_elements(a) loop
    if jsonb_typeof(e) <> 'string' or not public.learn_ref_ok(p_kind, e #>> '{}') then perform public.learn_fail(p_key); end if;
  end loop;
  if (select count(distinct x) from jsonb_array_elements_text(a) x) <> jsonb_array_length(a) then perform public.learn_fail(p_key || '_dup'); end if;
  return a;
end $$;

-- mảng chữ: số phần tử [lo, hi], mỗi chữ dài [clo, chi]
create or replace function public.learn_strs(p jsonb, p_key text, p_lo int, p_hi int, p_clo int, p_chi int)
returns jsonb language plpgsql set search_path = '' immutable as $$
declare
  a jsonb := p -> p_key;
  out jsonb := '[]'::jsonb;
  e jsonb;
begin
  if jsonb_typeof(a) is distinct from 'array' or jsonb_array_length(a) not between p_lo and p_hi then perform public.learn_fail(p_key); end if;
  for e in select * from jsonb_array_elements(a) loop
    if jsonb_typeof(e) <> 'string' or char_length(trim(e #>> '{}')) not between p_clo and p_chi then perform public.learn_fail(p_key); end if;
    out := out || to_jsonb(trim(e #>> '{}'));
  end loop;
  return out;
end $$;

-- một căn cứ: đúng MỘT trong {law36, other, sign}; mã có trong danh mục
create or replace function public.learn_basis(e jsonb)
returns jsonb language plpgsql set search_path = '' stable as $$
declare
  k text;
begin
  if jsonb_typeof(e) <> 'object' or (select count(*) from jsonb_object_keys(e)) <> 1 then perform public.learn_fail('basis'); end if;
  k := (select x from jsonb_object_keys(e) x);
  if k not in ('law36', 'other', 'sign') or jsonb_typeof(e -> k) <> 'string' or not public.learn_ref_ok(k, e ->> k) then perform public.learn_fail('basis'); end if;
  return jsonb_build_object(k, e ->> k);
end $$;

-- danh sách ý (nhận diện / đi an toàn): {text, basis?}
create or replace function public.learn_tips(p jsonb, p_key text)
returns jsonb language plpgsql set search_path = '' stable as $$
declare
  a jsonb := p -> p_key;
  out jsonb := '[]'::jsonb;
  e jsonb;
  t jsonb;
  b jsonb;
begin
  if jsonb_typeof(a) is distinct from 'array' or jsonb_array_length(a) not between 1 and 8 then perform public.learn_fail(p_key); end if;
  for e in select * from jsonb_array_elements(a) loop
    if jsonb_typeof(e) <> 'object' then perform public.learn_fail(p_key); end if;
    t := jsonb_build_object('text', public.learn_txt(e, 'text', 3, 400));
    if e ? 'basis' and jsonb_typeof(e -> 'basis') <> 'null' then
      if jsonb_typeof(e -> 'basis') <> 'array' or jsonb_array_length(e -> 'basis') not between 1 and 4 then perform public.learn_fail(p_key || '_basis'); end if;
      select jsonb_agg(public.learn_basis(x)) into b from jsonb_array_elements(e -> 'basis') x;
      t := t || jsonb_build_object('basis', b);
    end if;
    out := out || jsonb_build_array(t);
  end loop;
  return out;
end $$;

create or replace function public.learn_bool(p jsonb, p_key text, p_default boolean)
returns boolean language plpgsql set search_path = '' immutable as $$
begin
  if not p ? p_key or jsonb_typeof(p -> p_key) = 'null' then return p_default; end if;
  if jsonb_typeof(p -> p_key) <> 'boolean' then perform public.learn_fail(p_key); end if;
  return (p ->> p_key)::boolean;
end $$;

create or replace function public.learn_check(p_kind text, p_id text, p_parent text, p jsonb)
returns jsonb language plpgsql set search_path = '' stable as $$
declare
  v jsonb;
  ans text;
  easy jsonb;
  hard jsonb;
  yes jsonb;
  nos jsonb;
  t jsonb;
  todo jsonb := '[]'::jsonb;
  e jsonb;
  art jsonb;
  props jsonb;
begin
  if jsonb_typeof(p) is distinct from 'object' then perform public.learn_fail('data'); end if;
  case p_kind
  when 'route-station' then
    if p_parent is not null then perform public.learn_fail('parent'); end if;
    if jsonb_typeof(p -> 'no') <> 'number' or (p ->> 'no')::numeric not between 1 and 99 or (p ->> 'no')::numeric <> floor((p ->> 'no')::numeric) then
      perform public.learn_fail('no');
    end if;
    v := jsonb_build_object('no', (p ->> 'no')::int, 'name', public.learn_txt(p, 'name', 3, 80), 'emoji', public.learn_txt(p, 'emoji', 1, 8),
      'short', public.learn_txt(p, 'short', 5, 200), 'recognize', public.learn_tips(p, 'recognize'), 'safe', public.learn_tips(p, 'safe'));
    if public.learn_opt(p, 'pending', 600) is not null then v := v || jsonb_build_object('pending', public.learn_opt(p, 'pending', 600)); end if;

  when 'route-question' then
    if p_parent is null or not exists (select 1 from public.learn_items i where i.kind = 'route-station' and i.id = p_parent) then
      perform public.learn_fail('parent');
    end if;
    art := p -> 'art';
    if jsonb_typeof(art) is distinct from 'object' or not public.learn_ref_ok('backdrop', coalesce(art ->> 'backdrop', ''))
       or not public.learn_ref_ok('road', coalesce(art ->> 'road', '')) then
      perform public.learn_fail('art');
    end if;
    props := case when art ? 'props' and jsonb_typeof(art -> 'props') <> 'null' then public.learn_refs_arr(art, 'props', 'prop', 0, 6) else '[]'::jsonb end;
    ans := public.learn_txt(p, 'answer', 1, 20);
    if not public.learn_ref_ok('sign', ans) then perform public.learn_fail('answer'); end if;
    easy := public.learn_refs_arr(p, 'easy', 'sign', 2, 2);
    hard := public.learn_refs_arr(p, 'hard', 'sign', 2, 2);
    if easy ? ans or hard ? ans then perform public.learn_fail('answer_in_options'); end if;
    v := jsonb_build_object('art', jsonb_build_object('backdrop', art ->> 'backdrop', 'road', art ->> 'road')
           || case when jsonb_array_length(props) > 0 then jsonb_build_object('props', props) else '{}'::jsonb end
           || case when public.learn_bool(art, 'rain', false) then jsonb_build_object('rain', true) else '{}'::jsonb end,
         'prompt', public.learn_txt(p, 'prompt', 5, 160), 'answer', ans, 'easy', easy, 'hard', hard, 'why', public.learn_txt(p, 'why', 5, 400));

  when 'route-line' then
    if p_parent is not null then perform public.learn_fail('parent'); end if;
    if jsonb_typeof(p -> 'stations') is distinct from 'array' or jsonb_array_length(p -> 'stations') not between 2 and 15 or exists (
         select 1 from jsonb_array_elements(p -> 'stations') s
          where jsonb_typeof(s) <> 'string' or not exists (select 1 from public.learn_items i where i.kind = 'route-station' and i.id = s #>> '{}')) then
      perform public.learn_fail('stations');
    end if;
    if (select count(distinct x) from jsonb_array_elements_text(p -> 'stations') x) <> jsonb_array_length(p -> 'stations') then perform public.learn_fail('stations_dup'); end if;
    v := jsonb_build_object('name', public.learn_txt(p, 'name', 3, 60), 'emoji', public.learn_txt(p, 'emoji', 1, 8), 'stations', p -> 'stations');

  when 'vehicle' then
    if p_parent is not null then perform public.learn_fail('parent'); end if;
    if not public.learn_ref_ok('vehicle-group', coalesce(p ->> 'group', '')) then perform public.learn_fail('group'); end if;
    if not public.learn_ref_ok('model', coalesce(p ->> 'model', '')) then perform public.learn_fail('model'); end if;
    if jsonb_typeof(p -> 'todo') is distinct from 'array' or jsonb_array_length(p -> 'todo') not between 1 and 5 then perform public.learn_fail('todo'); end if;
    for e in select * from jsonb_array_elements(p -> 'todo') loop
      if jsonb_typeof(e) <> 'object' then perform public.learn_fail('todo'); end if;
      t := jsonb_build_object('text', public.learn_txt(e, 'text', 3, 300));
      if e ? 'law' and jsonb_typeof(e -> 'law') <> 'null' then
        if jsonb_typeof(e -> 'law') <> 'string' or not public.learn_ref_ok('law36', e ->> 'law') then perform public.learn_fail('todo_law'); end if;
        t := t || jsonb_build_object('law', e ->> 'law');
      end if;
      todo := todo || jsonb_build_array(t);
    end loop;
    v := jsonb_build_object('model', p ->> 'model', 'name', public.learn_txt(p, 'name', 2, 80), 'group', p ->> 'group',
      'recognize', public.learn_strs(p, 'recognize', 1, 6, 3, 300), 'law', public.learn_refs_arr(p, 'law', 'law36', 1, 4), 'todo', todo);
    if p ? 'light' and jsonb_typeof(p -> 'light') <> 'null' then
      if (p ->> 'light') not in ('do', 'xanh-do') then perform public.learn_fail('light'); end if;
      v := v || jsonb_build_object('light', p ->> 'light');
    end if;
    if p ? 'signs' and jsonb_typeof(p -> 'signs') <> 'null' then
      v := v || jsonb_build_object('signs', public.learn_refs_arr(p, 'signs', 'sign', 0, 4));
    end if;
    if p ? 'blindSpot' and jsonb_typeof(p -> 'blindSpot') <> 'null' then
      if jsonb_typeof(p -> 'blindSpot') <> 'string' or not public.learn_ref_ok('blind-spot', p ->> 'blindSpot') then perform public.learn_fail('blindSpot'); end if;
      v := v || jsonb_build_object('blindSpot', p ->> 'blindSpot');
    end if;

  when 'sign-rule' then
    if p_parent is not null then perform public.learn_fail('parent'); end if;
    if not public.learn_ref_ok('sign', p_id) then perform public.learn_fail('sign'); end if;
    for e in select * from jsonb_array_elements(coalesce(p -> 'yes', '[]'::jsonb) || coalesce(p -> 'no', '[]'::jsonb)) loop
      if jsonb_typeof(e) <> 'string' or not exists (select 1 from public.learn_items i where i.kind = 'vehicle' and i.id = e #>> '{}') then
        perform public.learn_fail('vehicles');
      end if;
    end loop;
    if jsonb_typeof(p -> 'yes') is distinct from 'array' or jsonb_array_length(p -> 'yes') not between 1 and 12
       or jsonb_typeof(p -> 'no') is distinct from 'array' or jsonb_array_length(p -> 'no') not between 2 and 12 then
      perform public.learn_fail('vehicles');
    end if;
    yes := p -> 'yes';
    nos := p -> 'no';
    if exists (select 1 from jsonb_array_elements_text(yes) y where nos ? y) then perform public.learn_fail('yes_no_overlap'); end if;
    if (select count(distinct x) from jsonb_array_elements_text(yes || nos) x) <> jsonb_array_length(yes) + jsonb_array_length(nos) then
      perform public.learn_fail('vehicles_dup');
    end if;
    v := jsonb_build_object('ban', public.learn_bool(p, 'ban', true), 'yes', yes, 'no', nos);

  when 'helmet-label' then
    if p_parent is not null then perform public.learn_fail('parent'); end if;
    if coalesce(p ->> 'color', '') !~ '^#[0-9A-Fa-f]{6}$' then perform public.learn_fail('color'); end if;
    v := jsonb_build_object('title', public.learn_txt(p, 'title', 2, 60), 'color', p ->> 'color', 'items', public.learn_refs_arr(p, 'items', 'label-item', 0, 8),
      'cr', public.learn_bool(p, 'cr', false));
    if public.learn_opt(p, 'overrideA', 120) is not null then v := v || jsonb_build_object('overrideA', public.learn_opt(p, 'overrideA', 120)); end if;

  when 'explode-part' then
    if not public.learn_ref_ok('explode-part', p_id) or p_parent is distinct from split_part(p_id, ':', 1) then perform public.learn_fail('part'); end if;
    v := jsonb_build_object('name', public.learn_txt(p, 'name', 2, 60), 'note', public.learn_txt(p, 'note', 3, 400));

  else
    perform public.learn_fail('kind');
  end case;
  return v;
end $$;

-- ---------------------------------------------------------------------
-- Công khai: mọi mục đang hiện (bản gọn – web tự dựng lại cấu trúc)
-- ---------------------------------------------------------------------
create or replace function public.learn_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('kind', i.kind, 'id', i.id, 'parent', i.parent, 'ord', i.ord, 'data', i.data)
           order by i.kind, i.parent nulls first, i.ord, i.id), '[]'::jsonb)
    from public.learn_items i
   where i.published
     -- câu của trạm đang ẩn thì cũng ẩn
     and (i.kind <> 'route-question' or exists (select 1 from public.learn_items s where s.kind = 'route-station' and s.id = i.parent and s.published));
$$;

-- ---------------------------------------------------------------------
-- Quản trị
-- ---------------------------------------------------------------------
create or replace function public.learn_log(p_kind text, p_id text, p_action text)
returns void language sql security definer set search_path = '' volatile as $$
  insert into public.learn_history (kind, id, action, parent, ord, data, published, updated_by)
  select p_kind, p_id, p_action, i.parent, i.ord, i.data, i.published, (select auth.uid())
    from public.learn_items i where i.kind = p_kind and i.id = p_id;
$$;

-- Danh sách theo loại (kể cả đang ẩn) + đã sửa so với bản gốc chưa + người sửa cuối
create or replace function public.admin_learn_items(p_kind text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank']);
  return coalesce((select jsonb_agg(jsonb_build_object('kind', i.kind, 'id', i.id, 'parent', i.parent, 'ord', i.ord, 'data', i.data,
             'builtin', i.builtin, 'published', i.published, 'edited', i.builtin and i.seed is distinct from i.data,
             'updated_at', i.updated_at, 'updated_by_name', (select p.display_name from public.profiles p where p.id = i.updated_by))
           order by i.parent nulls first, i.ord, i.id)
    from public.learn_items i where i.kind = p_kind), '[]'::jsonb);
end $$;

-- Danh mục mã được phép (cho ô chọn trên trang quản trị)
create or replace function public.admin_learn_refs()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank']);
  return coalesce((select jsonb_agg(jsonb_build_object('kind', r.kind, 'key', r.key, 'label', r.label) order by r.kind, r.key) from public.learn_refs r), '[]'::jsonb);
end $$;

-- Thêm (p_new = true) hoặc sửa một mục. Trả về {kind, id}.
create or replace function public.admin_learn_save(p_kind text, p_id text, p_parent text, p_ord int, p_data jsonb, p_new boolean)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_old   public.learn_items;
  v_clean jsonb;
begin
  perform public.contest_require(array['contest_bank']);
  if coalesce(p_id, '') !~ '^[A-Za-z0-9][A-Za-z0-9.:_-]{0,79}$' then perform public.learn_fail('id'); end if;
  if p_ord is null or p_ord not between 0 and 999 then perform public.learn_fail('ord'); end if;
  if pg_column_size(p_data) > 20000 then perform public.learn_fail('size'); end if;
  select * into v_old from public.learn_items i where i.kind = p_kind and i.id = p_id;
  if p_new then
    if v_old.id is not null then raise exception 'learn_exists' using errcode = '23505'; end if;
    if p_kind = 'explode-part' then raise exception 'learn_fixed' using errcode = '22023'; end if;
  elsif v_old.id is null then
    raise exception 'learn_not_found' using errcode = 'P0002';
  elsif p_parent is distinct from v_old.parent and p_kind = 'route-question' and v_old.builtin then
    -- câu có sẵn không chuyển sang trạm khác (giữ nguyên chỗ của bản gốc)
    perform public.learn_fail('parent');
  end if;
  v_clean := public.learn_check(p_kind, p_id, p_parent, p_data);

  insert into public.learn_items as i (kind, id, parent, ord, data, builtin, published, updated_at, updated_by)
  values (p_kind, p_id, p_parent, p_ord, v_clean, false, true, now(), (select auth.uid()))
  on conflict (kind, id) do update set parent = excluded.parent, ord = excluded.ord, data = excluded.data, updated_at = now(),
    updated_by = excluded.updated_by;
  perform public.learn_log(p_kind, p_id, case when p_new then 'create' else 'update' end);
  return jsonb_build_object('kind', p_kind, 'id', p_id);
end $$;

-- Ẩn / hiện
create or replace function public.admin_learn_publish(p_kind text, p_id text, p_published boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank']);
  update public.learn_items set published = p_published, updated_at = now(), updated_by = (select auth.uid()) where kind = p_kind and id = p_id;
  if not found then raise exception 'learn_not_found' using errcode = 'P0002'; end if;
  perform public.learn_log(p_kind, p_id, case when p_published then 'publish' else 'hide' end);
end $$;

-- Xoá mục thêm mới. Mục có sẵn → chỉ ẩn. Đang được mục khác dùng (trạm có câu / nằm trong tuyến; xe nằm trong quy tắc
-- biển – xe) → từ chối 'learn_in_use'. Trả về 'deleted' | 'hidden'.
create or replace function public.admin_learn_delete(p_kind text, p_id text)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.learn_items;
begin
  perform public.contest_require(array['contest_bank']);
  select * into v from public.learn_items i where i.kind = p_kind and i.id = p_id;
  if v.id is null then raise exception 'learn_not_found' using errcode = 'P0002'; end if;
  if v.builtin then
    update public.learn_items set published = false, updated_at = now(), updated_by = (select auth.uid()) where kind = p_kind and id = p_id;
    perform public.learn_log(p_kind, p_id, 'hide');
    return 'hidden';
  end if;
  if (p_kind = 'route-station' and exists (
        select 1 from public.learn_items i where (i.kind = 'route-question' and i.parent = p_id) or (i.kind = 'route-line' and i.data -> 'stations' ? p_id)))
     or (p_kind = 'vehicle' and exists (
        select 1 from public.learn_items i where i.kind = 'sign-rule' and (i.data -> 'yes' ? p_id or i.data -> 'no' ? p_id))) then
    raise exception 'learn_in_use' using errcode = '23503';
  end if;
  perform public.learn_log(p_kind, p_id, 'delete');
  delete from public.learn_items where kind = p_kind and id = p_id;
  return 'deleted';
end $$;

-- Khôi phục bản gốc (mục có sẵn)
create or replace function public.admin_learn_restore(p_kind text, p_id text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank']);
  update public.learn_items set data = seed, published = true, updated_at = now(), updated_by = (select auth.uid())
   where kind = p_kind and id = p_id and builtin and seed is not null;
  if not found then raise exception 'learn_not_found' using errcode = 'P0002'; end if;
  perform public.learn_log(p_kind, p_id, 'restore');
end $$;

-- Lịch sử sửa của một mục (mới nhất trước, tối đa 30 bản)
create or replace function public.admin_learn_history(p_kind text, p_id text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank']);
  return coalesce((select jsonb_agg(x order by x.hid desc) from (
    select h.hid, h.action, h.ord, h.data, h.published, h.at, (select p.display_name from public.profiles p where p.id = h.updated_by) as by_name
      from public.learn_history h where h.kind = p_kind and h.id = p_id order by h.hid desc limit 30) x), '[]'::jsonb);
end $$;

-- Quay về một bản trong lịch sử (kiểm tra lại dữ liệu như khi lưu – mã tham chiếu có thể đã đổi)
create or replace function public.admin_learn_revert(p_hid bigint)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  h public.learn_history;
  v_clean jsonb;
begin
  perform public.contest_require(array['contest_bank']);
  select * into h from public.learn_history x where x.hid = p_hid;
  if h.hid is null or h.data is null then raise exception 'learn_not_found' using errcode = 'P0002'; end if;
  if not exists (select 1 from public.learn_items i where i.kind = h.kind and i.id = h.id) then raise exception 'learn_not_found' using errcode = 'P0002'; end if;
  v_clean := public.learn_check(h.kind, h.id, h.parent, h.data);
  update public.learn_items set data = v_clean, ord = coalesce(h.ord, ord), updated_at = now(), updated_by = (select auth.uid())
   where kind = h.kind and id = h.id;
  perform public.learn_log(h.kind, h.id, 'revert');
  return jsonb_build_object('kind', h.kind, 'id', h.id);
end $$;

-- Sắp lại thứ tự trong một loại (cùng cha): p_ids theo thứ tự mới → ord = 1, 2, 3…
create or replace function public.admin_learn_reorder(p_kind text, p_parent text, p_ids text[])
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  i int;
begin
  perform public.contest_require(array['contest_bank']);
  if p_ids is null or cardinality(p_ids) > 200 then perform public.learn_fail('ids'); end if;
  for i in 1 .. cardinality(p_ids) loop
    update public.learn_items set ord = i, updated_at = now(), updated_by = (select auth.uid())
     where kind = p_kind and id = p_ids[i] and parent is not distinct from p_parent;
    if not found then raise exception 'learn_not_found' using errcode = 'P0002'; end if;
  end loop;
  insert into public.learn_history (kind, id, action, parent, updated_by) values (p_kind, coalesce(p_parent, '*'), 'reorder', p_parent, (select auth.uid()));
end $$;

revoke all on function public.learn_fail(text), public.learn_txt(jsonb, text, int, int), public.learn_opt(jsonb, text, int), public.learn_ref_ok(text, text),
  public.learn_refs_arr(jsonb, text, text, int, int), public.learn_strs(jsonb, text, int, int, int, int), public.learn_basis(jsonb),
  public.learn_tips(jsonb, text), public.learn_bool(jsonb, text, boolean), public.learn_check(text, text, text, jsonb), public.learn_log(text, text, text),
  public.learn_catalog(), public.admin_learn_items(text), public.admin_learn_refs(), public.admin_learn_save(text, text, text, int, jsonb, boolean),
  public.admin_learn_publish(text, text, boolean), public.admin_learn_delete(text, text), public.admin_learn_restore(text, text),
  public.admin_learn_history(text, text), public.admin_learn_revert(bigint), public.admin_learn_reorder(text, text, text[])
  from public, anon, authenticated;
grant execute on function public.learn_catalog() to anon, authenticated;
grant execute on function public.admin_learn_items(text), public.admin_learn_refs(), public.admin_learn_save(text, text, text, int, jsonb, boolean),
  public.admin_learn_publish(text, text, boolean), public.admin_learn_delete(text, text), public.admin_learn_restore(text, text),
  public.admin_learn_history(text, text), public.admin_learn_revert(bigint), public.admin_learn_reorder(text, text, text[]) to authenticated;

commit;

notify pgrst, 'reload schema';
