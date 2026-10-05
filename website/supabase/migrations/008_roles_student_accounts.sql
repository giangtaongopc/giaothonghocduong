-- =====================================================================
-- 008 – Phân quyền super admin / admin + tài khoản học sinh do giáo viên cấp (mã + mật khẩu).
-- Chạy SAU 007. Chạy lại nhiều lần được.
--
-- Vai trò: student < teacher < admin < super_admin.
--   - super_admin: toàn quyền, quản lý các admin và chọn admin được xem / thao tác mục nào.
--   - admin: chỉ làm được những mục super_admin bật (bảng admin_permissions).
--   - teacher: thống kê trường mình, sửa liên hệ trường, cấp tài khoản học sinh trường mình.
-- Tài khoản học sinh: mã dạng HN-ND-7A2-05 (tỉnh-trường-lớp-số thứ tự), cấp theo năm học.
--   Tạo / cấp lại mật khẩu / khoá tài khoản đi qua Edge Function manage-students (cần service role);
--   các hàm dưới đây chỉ đọc và kiểm tra quyền.
-- SECURITY: mọi hàm security definer + search_path rỗng + tự kiểm tra quyền người gọi.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Vai trò super_admin
-- ---------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('student', 'teacher', 'admin', 'super_admin'));

-- Admin hiện có (người lập dự án) thành super admin – chỉ khi chưa có super admin nào (chạy lại không ảnh hưởng)
update public.profiles set role = 'super_admin'
 where role = 'admin' and not exists (select 1 from public.profiles where role = 'super_admin');

-- ---------------------------------------------------------------------
-- 2. Quyền của từng admin (super admin bật / tắt)
-- ---------------------------------------------------------------------
create table if not exists public.admin_permissions (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  perms      text[] not null default '{}'
             check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export']),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);
-- SECURITY: không ai đọc/ghi trực tiếp qua API – chỉ qua hàm bên dưới
alter table public.admin_permissions enable row level security;
revoke all on public.admin_permissions from anon, authenticated;
grant select, insert, update, delete on public.admin_permissions to service_role;

-- ---------------------------------------------------------------------
-- 3. Mã tỉnh (2 chữ, cố định) + mã trường (2–4 chữ, không trùng trong tỉnh)
-- ---------------------------------------------------------------------
alter table public.provinces add column if not exists code text;
update public.provinces p set code = v.code
from (values
  ('Lạng Sơn', 'LS'), ('Cao Bằng', 'CB'), ('Thái Nguyên', 'TN'), ('Tuyên Quang', 'TQ'), ('Phú Thọ', 'PT'),
  ('Lào Cai', 'LC'), ('Lai Châu', 'LU'), ('Điện Biên', 'DB'), ('Sơn La', 'SL'),
  ('Hà Nội', 'HN'), ('Hải Phòng', 'HP'), ('Ninh Bình', 'NB'), ('Hưng Yên', 'HY'), ('Bắc Ninh', 'BN'), ('Quảng Ninh', 'QN'),
  ('Thanh Hóa', 'TH'), ('Nghệ An', 'NA'), ('Hà Tĩnh', 'HT'), ('Quảng Trị', 'QT'), ('Huế', 'HU'),
  ('Đà Nẵng', 'DN'), ('Quảng Ngãi', 'QG'), ('Gia Lai', 'GL'), ('Đắk Lắk', 'DL'), ('Khánh Hòa', 'KH'), ('Lâm Đồng', 'LD'),
  ('Thành phố Hồ Chí Minh', 'HC'), ('Đồng Nai', 'DI'), ('Tây Ninh', 'TY'),
  ('Cần Thơ', 'CT'), ('Vĩnh Long', 'VL'), ('Đồng Tháp', 'DT'), ('An Giang', 'AG'), ('Cà Mau', 'CM')
) as v(name, code)
where p.name = v.name;

do $$
begin
  if exists (select 1 from public.provinces where code is null) then
    raise exception 'Thiếu mã tỉnh cho: %', (select string_agg(name, ', ') from public.provinces where code is null);
  end if;
end $$;

alter table public.provinces alter column code set not null;
alter table public.provinces drop constraint if exists provinces_code_valid;
alter table public.provinces add constraint provinces_code_valid check (code ~ '^[A-Z]{2}$');
create unique index if not exists provinces_code_key on public.provinces (code);

alter table public.schools
  add column if not exists code        text,
  add column if not exists province_id smallint references public.provinces(id);
alter table public.schools drop constraint if exists schools_code_valid;
alter table public.schools add constraint schools_code_valid check (code is null or code ~ '^[A-Z]{2,4}$');

-- province_id luôn đi theo xã/phường (để chặn trùng mã trường trong cùng tỉnh)
create or replace function public.schools_sync_province()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.province_id := (select w.province_id from public.wards w where w.id = new.ward_id);
  return new;
end $$;
drop trigger if exists schools_sync_province on public.schools;
create trigger schools_sync_province before insert or update of ward_id on public.schools
  for each row execute function public.schools_sync_province();
update public.schools s set province_id = w.province_id from public.wards w where w.id = s.ward_id;

create unique index if not exists schools_province_code_key on public.schools (province_id, code) where code is not null;

-- ---------------------------------------------------------------------
-- 4. Tài khoản học sinh (cấp theo năm học)
-- ---------------------------------------------------------------------
alter table public.profiles
  add column if not exists login_code           text,
  add column if not exists school_year          text,
  add column if not exists must_change_password boolean not null default false,
  add column if not exists archived_at          timestamptz,
  add column if not exists issued_by            uuid references public.profiles(id) on delete set null;

alter table public.profiles drop constraint if exists profiles_login_code_valid;
alter table public.profiles add constraint profiles_login_code_valid
  check (login_code is null or login_code ~ '^[A-Z]{2}-[A-Z]{2,4}-[0-9][A-Z0-9]{0,4}-[0-9]{2}$');
alter table public.profiles drop constraint if exists profiles_school_year_valid;
alter table public.profiles add constraint profiles_school_year_valid
  check (school_year is null or school_year ~ '^[0-9]{4}-[0-9]{4}$');

-- Một mã chỉ thuộc về MỘT tài khoản đang dùng (tài khoản đã khoá giữ lại mã để tra lịch sử)
create unique index if not exists profiles_login_code_active_key on public.profiles (login_code)
  where login_code is not null and archived_at is null;
create index if not exists profiles_school_class_idx on public.profiles (school_id, school_year, class_name)
  where login_code is not null;

-- Học sinh có mã không tự đổi được lớp (lớp nằm trong mã) – giáo viên đổi qua hàm của server
create or replace function public.profiles_lock_student_fields()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.login_code is not null and current_user in ('authenticated', 'anon') then
    new.class_name := old.class_name;
  end if;
  return new;
end $$;
drop trigger if exists profiles_lock_student_fields on public.profiles;
create trigger profiles_lock_student_fields before update of class_name on public.profiles
  for each row execute function public.profiles_lock_student_fields();

-- ---------------------------------------------------------------------
-- 5. Hàm kiểm tra quyền
-- ---------------------------------------------------------------------
create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export'];
$$;

-- Vào được trang quản trị (admin hoặc super admin)
create or replace function public.is_admin()
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('admin', 'super_admin') and p.archived_at is null
  );
$$;

create or replace function public.is_super_admin()
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'super_admin');
$$;

create or replace function public.has_admin_perm(p_perm text)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.profiles p
    left join public.admin_permissions ap on ap.user_id = p.id
    where p.id = (select auth.uid())
      and (p.role = 'super_admin' or (p.role = 'admin' and p_perm = any (coalesce(ap.perms, '{}'))))
  );
$$;

create or replace function public.has_any_admin_perm(p_perms text[])
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.profiles p
    left join public.admin_permissions ap on ap.user_id = p.id
    where p.id = (select auth.uid())
      and (p.role = 'super_admin' or (p.role = 'admin' and coalesce(ap.perms, '{}') && p_perms))
  );
$$;

-- Vai trò + quyền của người đang đăng nhập (giao diện dùng để ẩn/hiện mục)
create or replace function public.get_my_permissions()
returns table (role text, perms text[])
language sql security definer set search_path = '' stable as $$
  select p.role,
         case p.role when 'super_admin' then public.admin_perm_list()
                     when 'admin' then coalesce(ap.perms, '{}')
                     else '{}'::text[] end
  from public.profiles p
  left join public.admin_permissions ap on ap.user_id = p.id
  where p.id = (select auth.uid());
$$;

-- Ai được sửa logo / thông tin trường (dùng cả trong policy Storage)
create or replace function public.can_manage_school(p_school text)
returns boolean language sql security definer set search_path = '' stable as $$
  select public.has_admin_perm('schools_edit') or exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'teacher' and p.school_id::text = p_school
  );
$$;

-- Ai được cấp / quản lý tài khoản học sinh của trường: giáo viên của trường, hoặc admin được bật quyền "students"
create or replace function public.can_manage_students(p_school uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select public.has_admin_perm('students') or exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'teacher' and p.school_id = p_school and p.archived_at is null
  );
$$;

-- ---------------------------------------------------------------------
-- 6. Super admin quản lý admin
-- ---------------------------------------------------------------------
create or replace function public.sa_list_admins()
returns table (user_id uuid, email text, display_name text, role text, perms text[], school_name text)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.is_super_admin() then raise exception 'not super admin'; end if;
  return query
    select p.id, u.email::text, p.display_name, p.role,
           case when p.role = 'super_admin' then public.admin_perm_list() else coalesce(ap.perms, '{}') end,
           public.school_label(p.school_id)
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.admin_permissions ap on ap.user_id = p.id
    where p.role in ('admin', 'super_admin')
    order by p.role desc, u.email;
end $$;

create or replace function public.clean_perms(p_perms text[])
returns text[] language sql immutable set search_path = '' as $$
  select coalesce(array_agg(distinct x order by x), '{}')
  from unnest(coalesce(p_perms, '{}')) as x
  where x = any (public.admin_perm_list());
$$;

-- Cấp quyền admin theo email (người đó phải đăng nhập website ít nhất 1 lần) + chọn quyền
create or replace function public.sa_set_admin(p_email text, p_perms text[])
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_user uuid; v_role text; v_code text;
begin
  if not public.is_super_admin() then raise exception 'not super admin'; end if;
  select id into v_user from auth.users where lower(email) = lower(btrim(p_email));
  if v_user is null then raise exception 'user not found'; end if;
  select role, login_code into v_role, v_code from public.profiles where id = v_user;
  if v_role = 'super_admin' then raise exception 'cannot change super admin'; end if;
  if v_code is not null then raise exception 'student account'; end if;
  if v_role is null then
    insert into public.profiles (id, display_name, role)
    values (v_user, 'Quản trị ' || left(split_part(btrim(p_email), '@', 1), 14), 'admin');
  else
    update public.profiles set role = 'admin' where id = v_user;
  end if;
  insert into public.admin_permissions (user_id, perms, updated_at, updated_by)
  values (v_user, public.clean_perms(p_perms), now(), (select auth.uid()))
  on conflict (user_id) do update
    set perms = excluded.perms, updated_at = excluded.updated_at, updated_by = excluded.updated_by;
end $$;

create or replace function public.sa_set_admin_perms(p_user uuid, p_perms text[])
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  if not public.is_super_admin() then raise exception 'not super admin'; end if;
  if not exists (select 1 from public.profiles where id = p_user and role = 'admin') then raise exception 'user not found'; end if;
  insert into public.admin_permissions (user_id, perms, updated_at, updated_by)
  values (p_user, public.clean_perms(p_perms), now(), (select auth.uid()))
  on conflict (user_id) do update
    set perms = excluded.perms, updated_at = excluded.updated_at, updated_by = excluded.updated_by;
end $$;

-- Thu hồi quyền admin: về giáo viên nếu đã có trường, không thì về tài khoản thường
create or replace function public.sa_revoke_admin(p_user uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  if not public.is_super_admin() then raise exception 'not super admin'; end if;
  update public.profiles
     set role = case when school_id is not null then 'teacher' else 'student' end
   where id = p_user and role = 'admin';
  delete from public.admin_permissions where user_id = p_user;
end $$;

-- ---------------------------------------------------------------------
-- 7. Trường học: có mã trường; mỗi hàm kiểm tra đúng quyền
-- ---------------------------------------------------------------------
drop function if exists public.admin_list_schools();
create function public.admin_list_schools()
returns table (id uuid, name text, code text, province_code text, join_code text, province_id smallint, province text,
               ward_id integer, ward text, address text, phone text, phone_public boolean, logo_path text,
               students bigint, teachers bigint, created_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.has_any_admin_perm(array['schools_view', 'schools_edit', 'teachers', 'students', 'scores']) then
    raise exception 'not admin';
  end if;
  return query
    select s.id, s.name, s.code, pv.code, s.join_code, pv.id, pv.name, w.id, w.name,
           s.address, s.phone, s.phone_public, s.logo_path,
           count(p.id) filter (where p.role = 'student' and p.archived_at is null),
           count(p.id) filter (where p.role in ('teacher', 'admin', 'super_admin')),
           s.created_at
    from public.schools s
    left join public.wards w on w.id = s.ward_id
    left join public.provinces pv on pv.id = w.province_id
    left join public.profiles p on p.school_id = s.id
    group by s.id, pv.id, w.id
    order by pv.id nulls last, s.name;
end $$;

-- Kiểm tra mã trường: đúng dạng, không trùng trong tỉnh, không đổi khi trường đã có tài khoản học sinh
create or replace function public.check_school_code(p_school uuid, p_ward integer, p_code text)
returns text language plpgsql security definer set search_path = '' stable as $$
declare
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_province smallint := (select w.province_id from public.wards w where w.id = p_ward);
  v_old record;
begin
  if v_code !~ '^[A-Z]{2,4}$' then raise exception 'invalid school code'; end if;
  if exists (select 1 from public.schools s
             where s.province_id = v_province and s.code = v_code and s.id is distinct from p_school) then
    raise exception 'duplicate school code';
  end if;
  if p_school is not null then
    select s.code, s.province_id into v_old from public.schools s where s.id = p_school;
    if (v_old.code is distinct from v_code or v_old.province_id is distinct from v_province)
       and exists (select 1 from public.profiles p
                   where p.school_id = p_school and p.login_code is not null and p.archived_at is null) then
      raise exception 'school code locked';
    end if;
  end if;
  return v_code;
end $$;

drop function if exists public.admin_create_school(text, integer, text, text, boolean);
create or replace function public.admin_create_school(p_name text, p_ward integer, p_address text, p_phone text,
                                                      p_phone_public boolean, p_code text)
returns table (id uuid, join_code text)
language plpgsql security definer set search_path = '' volatile as $$
declare v_name text := public.clean_text(p_name); v_code text; v_join text; v_id uuid;
begin
  if not public.has_admin_perm('schools_edit') then raise exception 'not admin'; end if;
  if v_name is null or char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'invalid name'; end if;
  if not exists (select 1 from public.wards w where w.id = p_ward) then raise exception 'invalid ward'; end if;
  if exists (select 1 from public.schools s where s.ward_id = p_ward and lower(s.name) = lower(v_name)) then
    raise exception 'duplicate school';
  end if;
  v_code := public.check_school_code(null, p_ward, p_code);
  loop
    v_join := public.gen_join_code();
    exit when not exists (select 1 from public.schools s where s.join_code = v_join);
  end loop;
  insert into public.schools (name, join_code, ward_id, address, phone, phone_public, code)
  values (v_name, v_join, p_ward, public.clean_text(p_address), public.clean_text(p_phone), coalesce(p_phone_public, false), v_code)
  returning schools.id into v_id;
  return query select v_id, v_join;
end $$;

drop function if exists public.admin_update_school(uuid, text, integer, text, text, boolean);
create or replace function public.admin_update_school(p_school uuid, p_name text, p_ward integer, p_address text,
                                                      p_phone text, p_phone_public boolean, p_code text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_name text := public.clean_text(p_name); v_code text;
begin
  if not public.has_admin_perm('schools_edit') then raise exception 'not admin'; end if;
  if v_name is null or char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'invalid name'; end if;
  if not exists (select 1 from public.wards w where w.id = p_ward) then raise exception 'invalid ward'; end if;
  if exists (select 1 from public.schools s
             where s.ward_id = p_ward and lower(s.name) = lower(v_name) and s.id <> p_school) then
    raise exception 'duplicate school';
  end if;
  v_code := public.check_school_code(p_school, p_ward, p_code);
  update public.schools
     set name = v_name, ward_id = p_ward, address = public.clean_text(p_address), code = v_code,
         phone = public.clean_text(p_phone), phone_public = coalesce(p_phone_public, false), updated_at = now()
   where id = p_school;
  if not found then raise exception 'school not found'; end if;
end $$;

create or replace function public.admin_rotate_join_code(p_school uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare v_code text;
begin
  if not public.has_admin_perm('schools_edit') then raise exception 'not admin'; end if;
  loop
    v_code := public.gen_join_code();
    exit when not exists (select 1 from public.schools where join_code = v_code);
  end loop;
  update public.schools set join_code = v_code where id = p_school;
  if not found then raise exception 'school not found'; end if;
  return v_code;
end $$;

-- ---------------------------------------------------------------------
-- 8. Giáo viên (quyền "teachers")
-- ---------------------------------------------------------------------
create or replace function public.admin_list_staff()
returns table (user_id uuid, email text, display_name text, role text, school_name text)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.has_admin_perm('teachers') then raise exception 'not admin'; end if;
  return query
    select p.id, u.email::text, p.display_name, p.role, public.school_label(p.school_id)
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.role in ('teacher', 'admin', 'super_admin')
    order by case p.role when 'super_admin' then 0 when 'admin' then 1 else 2 end, 5 nulls last, p.display_name;
end $$;

create or replace function public.admin_set_teacher(p_email text, p_school uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare v_user uuid; v_role text; v_code text;
begin
  if not public.has_admin_perm('teachers') then raise exception 'not admin'; end if;
  if not exists (select 1 from public.schools where id = p_school) then raise exception 'school not found'; end if;
  select id into v_user from auth.users where lower(email) = lower(btrim(p_email));
  if v_user is null then raise exception 'user not found'; end if;

  select role, login_code into v_role, v_code from public.profiles where id = v_user;
  if v_code is not null then raise exception 'student account'; end if;
  if v_role in ('admin', 'super_admin') then
    update public.profiles set school_id = p_school where id = v_user;   -- không hạ quyền admin
    return v_role;
  elsif v_role is null then
    insert into public.profiles (id, display_name, role, school_id)
    values (v_user, 'Thầy cô ' || left(split_part(btrim(p_email), '@', 1), 14), 'teacher', p_school);
  else
    update public.profiles set role = 'teacher', school_id = p_school where id = v_user;
  end if;
  return 'teacher';
end $$;

create or replace function public.admin_revoke_teacher(p_user uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  if not public.has_admin_perm('teachers') then raise exception 'not admin'; end if;
  update public.profiles set role = 'student' where id = p_user and role = 'teacher';
end $$;

-- Tự tham gia trường bằng mã: chỉ còn cho tài khoản học sinh cũ (không có mã học sinh).
-- SECURITY: giáo viên/admin không tự chuyển trường được (trước đây có thể).
create or replace function public.join_school(p_code text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_school uuid;
begin
  if (select auth.uid()) is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from public.profiles
                 where id = (select auth.uid()) and role = 'student' and login_code is null) then
    raise exception 'not allowed';
  end if;
  select id into v_school from public.schools where join_code = upper(trim(p_code));
  if v_school is null then raise exception 'invalid code'; end if;
  update public.profiles set school_id = v_school where id = (select auth.uid());
  return public.school_label(v_school);
end $$;

-- ---------------------------------------------------------------------
-- 9. Góc thầy cô: tính cả admin/super admin có gắn trường; bỏ tài khoản đã khoá
-- ---------------------------------------------------------------------
create or replace function public.get_school_class_stats()
returns table (class_name text, students bigint, played bigint, certified_ready bigint, avg_total numeric)
language sql security definer set search_path = '' stable as $$
  with me as (
    select p.school_id from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('teacher', 'admin', 'super_admin') and p.school_id is not null
  ), wk as (
    select date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh') as ws
  ), members as (
    select p.id, p.class_name from public.profiles p join me on p.school_id = me.school_id
    where p.role = 'student' and p.archived_at is null
  ), best as (
    select a.user_id, a.level_id, max(a.score) as best
    from public.attempts a cross join wk
    where a.user_id in (select id from members)
      and (a.created_at at time zone 'Asia/Ho_Chi_Minh') >= wk.ws
    group by a.user_id, a.level_id
  ), per_user as (
    select b.user_id, sum(b.best) as total,
           count(*) filter (where b.best >= ceil(l.max_score * 0.8)) as passed
    from best b join public.levels l on l.id = b.level_id and l.is_active
    group by b.user_id
  ), active_levels as (
    select count(*) as n from public.levels where is_active
  )
  select m.class_name,
         count(*)::bigint,
         count(pu.user_id)::bigint,
         (count(*) filter (where pu.passed = (select n from active_levels)))::bigint,
         coalesce(round(avg(pu.total), 1), 0)
  from members m
  left join per_user pu on pu.user_id = m.id
  group by m.class_name
  order by m.class_name nulls last;
$$;

create or replace function public.get_school_common_mistakes(p_days int default 7)
returns table (code text, times bigint)
language sql security definer set search_path = '' stable as $$
  with me as (
    select p.school_id from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('teacher', 'admin', 'super_admin') and p.school_id is not null
  )
  select m ->> 'code', count(*)::bigint
  from public.attempts a
  join public.profiles p on p.id = a.user_id
  join me on p.school_id = me.school_id
  cross join lateral jsonb_array_elements(a.mistakes) m
  where a.created_at > now() - make_interval(days => least(greatest(p_days, 1), 90))
  group by 1
  order by 2 desc
  limit 10;
$$;

create or replace function public.get_my_school_join_code()
returns text language sql security definer set search_path = '' stable as $$
  select s.join_code
  from public.schools s
  join public.profiles p on p.school_id = s.id
  where p.id = (select auth.uid()) and p.role in ('teacher', 'admin', 'super_admin');
$$;

drop function if exists public.get_my_school();
create function public.get_my_school()
returns table (id uuid, name text, label text, code text, province_code text, province_id smallint, province text,
               ward_id integer, ward text, address text, logo_path text, phone text, phone_public boolean, can_edit boolean)
language sql security definer set search_path = '' stable as $$
  select s.id, s.name, public.school_label(s.id), s.code, pv.code, pv.id, pv.name, w.id, w.name, s.address, s.logo_path,
         -- SECURITY: học sinh chỉ thấy SĐT khi giáo viên bật "hiện"
         case when s.phone_public or me.role in ('teacher', 'admin', 'super_admin') then s.phone end,
         s.phone_public,
         me.role = 'teacher' or public.has_admin_perm('schools_edit')
  from public.profiles me
  join public.schools s on s.id = me.school_id
  left join public.wards w on w.id = s.ward_id
  left join public.provinces pv on pv.id = w.province_id
  where me.id = (select auth.uid());
$$;

create or replace function public.teacher_update_my_school(p_address text, p_phone text, p_phone_public boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_school uuid;
begin
  select p.school_id into v_school from public.profiles p where p.id = (select auth.uid());
  if v_school is null or not public.can_manage_school(v_school::text) then raise exception 'not allowed'; end if;
  update public.schools
     set address = public.clean_text(p_address), phone = public.clean_text(p_phone),
         phone_public = coalesce(p_phone_public, false), updated_at = now()
   where id = v_school;
end $$;

-- ---------------------------------------------------------------------
-- 10. Tài khoản học sinh – đọc danh sách, thông tin để tạo mã, hoàn tất lần đăng nhập đầu
-- ---------------------------------------------------------------------
create or replace function public.get_school_code_info(p_school uuid)
returns table (school_id uuid, name text, label text, code text, province_code text)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.can_manage_students(p_school) then raise exception 'not allowed'; end if;
  return query
    select s.id, s.name, public.school_label(s.id), s.code, pv.code
    from public.schools s
    left join public.provinces pv on pv.id = s.province_id
    where s.id = p_school;
end $$;

-- SECURITY: chỉ trả mã, biệt danh, lớp, trạng thái – không email (email nội bộ), không họ tên in chứng nhận
create or replace function public.list_school_students(p_school uuid, p_include_archived boolean default false)
returns table (user_id uuid, login_code text, display_name text, class_name text, school_year text,
               activated boolean, last_sign_in_at timestamptz, created_at timestamptz, archived_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.can_manage_students(p_school) then raise exception 'not allowed'; end if;
  return query
    select p.id, p.login_code, p.display_name, p.class_name, p.school_year,
           not p.must_change_password, u.last_sign_in_at, p.created_at, p.archived_at
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.school_id = p_school and p.login_code is not null
      and (p_include_archived or p.archived_at is null)
    order by p.school_year desc, p.class_name, p.login_code;
end $$;

-- Học sinh hoàn tất lần đăng nhập đầu: đặt biệt danh (mật khẩu đổi bằng Supabase Auth ngay trước đó)
create or replace function public.complete_first_login(p_display_name text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  update public.profiles
     set display_name = public.clean_text(p_display_name), must_change_password = false
   where id = (select auth.uid()) and login_code is not null and archived_at is null;
  if not found then raise exception 'not allowed'; end if;
end $$;

-- Edge Function manage-students: tìm tài khoản Auth theo email nội bộ (chỉ service role gọi được)
create or replace function public.find_auth_user_by_email(p_email text)
returns uuid language sql security definer set search_path = '' stable as $$
  select id from auth.users where lower(email) = lower(btrim(p_email)) limit 1;
$$;

-- ---------------------------------------------------------------------
-- 11. Thống kê quản trị (007) – kiểm tra quyền "overview" / "scores" / "export"; bỏ tài khoản đã khoá
-- ---------------------------------------------------------------------
create or replace function public.admin_overview()
returns table (schools bigint, students bigint, students_no_school bigint, teachers bigint,
               attempts_7d bigint, attempts_prev_7d bigint, players_7d bigint, players_prev_7d bigint,
               avg_score_7d numeric, pass_rate_7d numeric,
               certificates_total bigint, certificates_last_week bigint)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare
  v_last_week date := (date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh') - interval '7 days')::date;
begin
  if not public.has_admin_perm('overview') then raise exception 'not admin'; end if;
  return query
  with recent as (
    select a.user_id, a.score, a.created_at > now() - interval '7 days' as this_week,
           a.score >= ceil(l.max_score * 0.8) as passed
    from public.attempts a
    join public.levels l on l.id = a.level_id
    where a.created_at > now() - interval '14 days'
  )
  select
    (select count(*) from public.schools),
    (select count(*) from public.profiles p where p.role = 'student' and p.archived_at is null),
    (select count(*) from public.profiles p where p.role = 'student' and p.archived_at is null and p.school_id is null),
    (select count(*) from public.profiles p where p.role = 'teacher'),
    (select count(*) from recent r where r.this_week),
    (select count(*) from recent r where not r.this_week),
    (select count(distinct r.user_id) from recent r where r.this_week),
    (select count(distinct r.user_id) from recent r where not r.this_week),
    (select coalesce(round(avg(r.score), 1), 0) from recent r where r.this_week),
    (select coalesce(round(100.0 * avg(case when r.passed then 1 else 0 end), 1), 0) from recent r where r.this_week),
    (select count(*) from public.certificates),
    (select count(*) from public.certificates c where c.week_start = v_last_week);
end $$;

create or replace function public.admin_daily_attempts(p_days int default 14)
returns table (day date, attempts bigint, players bigint, avg_score numeric)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare
  v_days  int  := least(greatest(coalesce(p_days, 14), 1), 90);
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if not public.has_admin_perm('overview') then raise exception 'not admin'; end if;
  return query
  with d as (
    select generate_series(v_today - (v_days - 1), v_today, interval '1 day')::date as dd
  ), a as (
    select (a.created_at at time zone 'Asia/Ho_Chi_Minh')::date as dd, a.user_id, a.score
    from public.attempts a
    where a.created_at >= (v_today - (v_days - 1))::timestamp at time zone 'Asia/Ho_Chi_Minh'
  )
  select d.dd, count(a.user_id), count(distinct a.user_id), coalesce(round(avg(a.score), 1), 0)
  from d left join a on a.dd = d.dd
  group by d.dd
  order by d.dd;
end $$;

create or replace function public.admin_school_scores(p_days int default 7, p_province smallint default null,
                                                      p_level text default null)
returns table (school_id uuid, name text, province text, ward text, students bigint, players bigint, attempts bigint,
               avg_score numeric, pass_rate numeric, last_played timestamptz)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare v_days int := least(greatest(coalesce(p_days, 7), 1), 366);
begin
  if not public.has_any_admin_perm(array['overview', 'scores']) then raise exception 'not admin'; end if;
  return query
  with sc as (
    select s.id as sid, s.name as sname, pv.name as pname, w.name as wname, pv.id as pid
    from public.schools s
    left join public.wards w on w.id = s.ward_id
    left join public.provinces pv on pv.id = w.province_id
    where p_province is null or w.province_id = p_province
  ), mem as (
    select p.school_id as sid, count(*) filter (where p.role = 'student' and p.archived_at is null) as n
    from public.profiles p
    where p.school_id is not null
    group by p.school_id
  ), att as (
    select p.school_id as sid, count(*) as n, count(distinct a.user_id) as np, avg(a.score) as avg_s,
           avg(case when a.score >= ceil(l.max_score * 0.8) then 1.0 else 0.0 end) as pass_r, max(a.created_at) as last_at
    from public.attempts a
    join public.profiles p on p.id = a.user_id
    join public.levels l on l.id = a.level_id
    where a.created_at > now() - make_interval(days => v_days) and p.school_id is not null
      and (p_level is null or a.level_id = p_level)
    group by p.school_id
  )
  select sc.sid, sc.sname, sc.pname, sc.wname, coalesce(mem.n, 0), coalesce(att.np, 0), coalesce(att.n, 0),
         round(coalesce(att.avg_s, 0), 1), round(coalesce(att.pass_r, 0) * 100, 1), att.last_at
  from sc
  left join mem on mem.sid = sc.sid
  left join att on att.sid = sc.sid
  order by coalesce(att.n, 0) desc, sc.pid nulls last, sc.sname;
end $$;

create or replace function public.admin_attempts(p_days int default 7, p_province smallint default null,
                                                 p_school uuid default null, p_level text default null,
                                                 p_limit int default 500)
returns table (created_at timestamptz, display_name text, class_name text, school text, province text,
               level_id text, level_title text, score int, max_score int, duration_sec int, mistakes int)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare v_days int := least(greatest(coalesce(p_days, 7), 1), 366);
begin
  if not public.has_admin_perm('scores') then raise exception 'not admin'; end if;
  -- Lấy hơn 500 lượt chỉ để xuất Excel → cần thêm quyền "export"
  if coalesce(p_limit, 500) > 500 and not public.has_admin_perm('export') then raise exception 'not admin'; end if;
  return query
  select a.created_at, p.display_name, p.class_name, s.name, pv.name, a.level_id, l.title, a.score, l.max_score,
         a.duration_sec, jsonb_array_length(a.mistakes)
  from public.attempts a
  join public.profiles p on p.id = a.user_id
  join public.levels l on l.id = a.level_id
  left join public.schools s on s.id = p.school_id
  left join public.wards w on w.id = s.ward_id
  left join public.provinces pv on pv.id = w.province_id
  where a.created_at > now() - make_interval(days => v_days)
    and (p_province is null or w.province_id = p_province)
    and (p_school is null or p.school_id = p_school)
    and (p_level is null or a.level_id = p_level)
  order by a.created_at desc
  limit least(greatest(coalesce(p_limit, 500), 1), 5000);
end $$;

create or replace function public.admin_common_mistakes(p_days int default 7, p_province smallint default null,
                                                        p_school uuid default null, p_level text default null)
returns table (code text, times bigint)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare v_days int := least(greatest(coalesce(p_days, 7), 1), 366);
begin
  if not public.has_admin_perm('scores') then raise exception 'not admin'; end if;
  return query
  select m.value ->> 'code', count(*)::bigint
  from public.attempts a
  join public.profiles p on p.id = a.user_id
  left join public.schools s on s.id = p.school_id
  left join public.wards w on w.id = s.ward_id
  cross join lateral jsonb_array_elements(a.mistakes) as m(value)
  where a.created_at > now() - make_interval(days => v_days)
    and (p_province is null or w.province_id = p_province)
    and (p_school is null or p.school_id = p_school)
    and (p_level is null or a.level_id = p_level)
  group by 1
  order by 2 desc
  limit 15;
end $$;

-- ---------------------------------------------------------------------
-- 12. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.admin_perm_list(), public.is_super_admin(), public.has_admin_perm(text), public.has_any_admin_perm(text[]),
  public.get_my_permissions(), public.can_manage_students(uuid), public.clean_perms(text[]),
  public.sa_list_admins(), public.sa_set_admin(text, text[]), public.sa_set_admin_perms(uuid, text[]),
  public.sa_revoke_admin(uuid), public.check_school_code(uuid, integer, text),
  public.admin_list_schools(), public.admin_create_school(text, integer, text, text, boolean, text),
  public.admin_update_school(uuid, text, integer, text, text, boolean, text),
  public.get_my_school(), public.get_school_code_info(uuid), public.list_school_students(uuid, boolean),
  public.complete_first_login(text), public.find_auth_user_by_email(text),
  public.schools_sync_province(), public.profiles_lock_student_fields()
  from public, anon, authenticated;

grant execute on function public.get_my_permissions()                                           to authenticated;
grant execute on function public.can_manage_students(uuid)                                      to authenticated, service_role;
grant execute on function public.sa_list_admins()                                               to authenticated;
grant execute on function public.sa_set_admin(text, text[])                                     to authenticated;
grant execute on function public.sa_set_admin_perms(uuid, text[])                               to authenticated;
grant execute on function public.sa_revoke_admin(uuid)                                          to authenticated;
grant execute on function public.admin_list_schools()                                           to authenticated;
grant execute on function public.admin_create_school(text, integer, text, text, boolean, text)  to authenticated;
grant execute on function public.admin_update_school(uuid, text, integer, text, text, boolean, text) to authenticated;
grant execute on function public.get_my_school()                                                to authenticated;
grant execute on function public.get_school_code_info(uuid)                                     to authenticated;
grant execute on function public.list_school_students(uuid, boolean)                            to authenticated;
grant execute on function public.complete_first_login(text)                                     to authenticated;
grant execute on function public.find_auth_user_by_email(text)                                  to service_role;

commit;

notify pgrst, 'reload schema';
