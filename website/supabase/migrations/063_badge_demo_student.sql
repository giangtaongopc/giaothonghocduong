-- =====================================================================
-- 063 – TÀI KHOẢN DEMO HUY HIỆU KHÔNG PHẢI QUẢN TRỊ (người dùng yêu cầu 12/11/2026): tài khoản pandanguyen1668@gmail.com
-- (đang là học sinh – role student) được thấy ĐỦ huy hiệu như các tài khoản demo ở 051 / 052 / 054 (hạng cao nhất + mọi
-- huy hiệu chủ đề bậc 3, tổng hiển thị 652.847). Người dùng chọn "demo riêng tài khoản này", KHÔNG nâng lên quản trị.
--   * Thêm cột badge_demo.any_role: dòng nào bật thì demo có hiệu lực dù tài khoản không phải quản trị. Các dòng cũ giữ
--     false → vẫn chỉ hiệu lực khi còn là quản trị như trước.
--   * Vẫn KHÔNG ghi điểm / bài học / tình huống giả → bảng xếp hạng, thống kê, kết quả thi không đổi.
--   * Tắt: delete from public.badge_demo where user_id = '29f944ed-f77c-40a1-b84f-de477f9c6f67';
-- Chạy SAU 054. Chạy lại nhiều lần được.
--
-- SECURITY: bảng badge_demo vẫn bật RLS, không cấp cho client (đã revoke ở 051); badge_is_demo không cấp cho client.
-- =====================================================================

begin;

alter table public.badge_demo add column if not exists any_role boolean not null default false;

create or replace function public.badge_is_demo(p_user uuid)
returns boolean language sql stable set search_path = '' as $$
  select p_user is not null and exists (
    select 1 from public.badge_demo d join public.profiles p on p.id = d.user_id
     where d.user_id = p_user and (d.any_role or p.role in ('admin', 'super_admin')))
$$;
revoke all on function public.badge_is_demo(uuid) from public, anon, authenticated;

-- Chỉ thêm nếu đúng id + email đó
insert into public.badge_demo (user_id, total, any_role)
select p.id, 652847, true
from public.profiles p
join auth.users u on u.id = p.id
where p.id = '29f944ed-f77c-40a1-b84f-de477f9c6f67' and lower(u.email) = 'pandanguyen1668@gmail.com'
on conflict (user_id) do update set total = excluded.total, any_role = true;

commit;

notify pgrst, 'reload schema';
