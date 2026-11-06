-- =====================================================================
-- 052 – TÀI KHOẢN DEMO HUY HIỆU cho quản trị cao nhất (người dùng 05/11/2026): người dùng đi demo bằng tài khoản
-- "Admin GTHĐ" (super_admin), 051 chỉ nhận role 'admin' → nhận cả 'super_admin' và thêm tài khoản này.
-- Vẫn KHÔNG ghi điểm giả; tắt: delete from public.badge_demo where user_id = '<id>';
-- Chạy SAU 051. Chạy lại nhiều lần được.
-- =====================================================================

begin;

create or replace function public.badge_is_demo(p_user uuid)
returns boolean language sql stable set search_path = '' as $$
  select p_user is not null and exists (
    select 1 from public.badge_demo d join public.profiles p on p.id = d.user_id where d.user_id = p_user and p.role in ('admin', 'super_admin'))
$$;
revoke all on function public.badge_is_demo(uuid) from public, anon, authenticated;

-- Tài khoản "Admin GTHĐ" (chỉ thêm nếu đúng là quản trị)
insert into public.badge_demo (user_id, total)
select p.id, 652847 from public.profiles p where p.id = '92e79f5b-d087-45b0-91df-14fe1ec3e98a' and p.role in ('admin', 'super_admin')
on conflict (user_id) do update set total = excluded.total;

commit;

notify pgrst, 'reload schema';
