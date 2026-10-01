-- =====================================================================
-- 004 – Trang quản trị /admin: tạo trường + mã tham gia, cấp/thu quyền giáo viên.
-- SECURITY: mọi hàm tự kiểm tra role = 'admin' của người gọi (không tin client).
-- Admin đầu tiên tạo bằng tay trong SQL Editor (xem README, mục "Tạo admin đầu tiên").
-- =====================================================================

create or replace function public.is_admin()
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

-- Mã tham gia ngẫu nhiên 8 ký tự (A–Z, 2–9, bỏ ký tự dễ nhầm O/0/I/1)
create or replace function public.gen_join_code()
returns text language plpgsql set search_path = '' volatile as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  raw text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  code text := '';
  i int;
begin
  for i in 0..7 loop
    code := code || substr(alphabet, (('x' || substr(raw, i * 4 + 1, 4))::bit(16)::int % 32) + 1, 1);
  end loop;
  return code;
end $$;

-- Danh sách trường (kèm mã, số học sinh/giáo viên)
create or replace function public.admin_list_schools()
returns table (id uuid, name text, join_code text, students bigint, teachers bigint, created_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query
    select s.id, s.name, s.join_code,
           count(p.id) filter (where p.role = 'student'),
           count(p.id) filter (where p.role in ('teacher', 'admin')),
           s.created_at
    from public.schools s
    left join public.profiles p on p.school_id = s.id
    group by s.id
    order by s.created_at desc;
end $$;

-- Tạo trường mới, trả về mã tham gia
create or replace function public.admin_create_school(p_name text)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare v_code text; v_name text := btrim(p_name);
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  if char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'invalid name'; end if;
  loop
    v_code := public.gen_join_code();
    exit when not exists (select 1 from public.schools where join_code = v_code);
  end loop;
  insert into public.schools (name, join_code) values (v_name, v_code);
  return v_code;
end $$;

-- Đổi mã tham gia (khi mã bị lộ). Học sinh đã tham gia không bị ảnh hưởng.
create or replace function public.admin_rotate_join_code(p_school uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare v_code text;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  loop
    v_code := public.gen_join_code();
    exit when not exists (select 1 from public.schools where join_code = v_code);
  end loop;
  update public.schools set join_code = v_code where id = p_school;
  if not found then raise exception 'school not found'; end if;
  return v_code;
end $$;

-- Danh sách giáo viên / quản trị (admin được xem email để quản lý)
create or replace function public.admin_list_staff()
returns table (user_id uuid, email text, display_name text, role text, school_name text)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query
    select p.id, u.email::text, p.display_name, p.role, s.name
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.schools s on s.id = p.school_id
    where p.role in ('teacher', 'admin')
    order by p.role, s.name nulls last, p.display_name;
end $$;

-- Cấp quyền giáo viên theo email. Thầy cô phải đăng nhập website ít nhất 1 lần trước.
create or replace function public.admin_set_teacher(p_email text, p_school uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare v_user uuid; v_role text;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  if not exists (select 1 from public.schools where id = p_school) then raise exception 'school not found'; end if;
  select id into v_user from auth.users where lower(email) = lower(btrim(p_email));
  if v_user is null then raise exception 'user not found'; end if;

  select role into v_role from public.profiles where id = v_user;
  if v_role = 'admin' then
    update public.profiles set school_id = p_school where id = v_user;   -- không hạ quyền admin
    return 'admin';
  elsif v_role is null then
    insert into public.profiles (id, display_name, role, school_id)
    values (v_user, 'Thầy cô ' || left(split_part(btrim(p_email), '@', 1), 14), 'teacher', p_school);
  else
    update public.profiles set role = 'teacher', school_id = p_school where id = v_user;
  end if;
  return 'teacher';
end $$;

-- Thu hồi quyền giáo viên (trở về học sinh). Không áp dụng cho admin.
create or replace function public.admin_revoke_teacher(p_user uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  update public.profiles set role = 'student' where id = p_user and role = 'teacher';
end $$;

revoke all on function public.is_admin(), public.gen_join_code(), public.admin_list_schools(),
                       public.admin_create_school(text), public.admin_rotate_join_code(uuid),
                       public.admin_list_staff(), public.admin_set_teacher(text, uuid),
                       public.admin_revoke_teacher(uuid)
  from public, anon, authenticated;
grant execute on function public.is_admin()                        to authenticated;
grant execute on function public.admin_list_schools()              to authenticated;
grant execute on function public.admin_create_school(text)         to authenticated;
grant execute on function public.admin_rotate_join_code(uuid)      to authenticated;
grant execute on function public.admin_list_staff()                to authenticated;
grant execute on function public.admin_set_teacher(text, uuid)     to authenticated;
grant execute on function public.admin_revoke_teacher(uuid)        to authenticated;
-- gen_join_code: chỉ gọi nội bộ từ các hàm admin (security definer)
