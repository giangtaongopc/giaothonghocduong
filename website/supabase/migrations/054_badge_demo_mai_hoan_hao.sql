-- =====================================================================
-- 054 – THÊM TÀI KHOẢN DEMO HUY HIỆU (người dùng yêu cầu 07/11/2026): tài khoản quản trị "Mai Hoàn Hảo"
-- (hao100018@gmail.com) được thấy đủ huy hiệu như 2 tài khoản quản trị ở 051 / 052 (hạng cao nhất + mọi huy hiệu chủ đề
-- bậc 3, tổng hiển thị 652.847).
-- Vẫn KHÔNG ghi điểm giả: bảng xếp hạng, thống kê, kết quả thi không đổi. Chỉ có hiệu lực khi tài khoản còn là quản trị.
-- Tắt: delete from public.badge_demo where user_id = '75d5ddab-52a5-4fc2-89f1-32e2997a6d41';
-- Chạy SAU 052. Chạy lại nhiều lần được.
-- =====================================================================

begin;

-- Chỉ thêm nếu đúng email đó và đang là quản trị
insert into public.badge_demo (user_id, total)
select p.id, 652847
from public.profiles p
join auth.users u on u.id = p.id
where p.id = '75d5ddab-52a5-4fc2-89f1-32e2997a6d41' and lower(u.email) = 'hao100018@gmail.com' and p.role in ('admin', 'super_admin')
on conflict (user_id) do update set total = excluded.total;

commit;
