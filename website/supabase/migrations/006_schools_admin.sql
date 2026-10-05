-- =====================================================================
-- 006 – Dashboard quản trị: trường có tỉnh + xã/phường, địa chỉ, SĐT (ẩn/hiện), logo.
-- Chạy SAU 005. Chạy lại nhiều lần được.
-- SECURITY: mọi hàm security definer + search_path rỗng + tự kiểm tra quyền người gọi.
--   - Admin: tạo/sửa mọi trường.
--   - Giáo viên: chỉ sửa địa chỉ, SĐT, ẩn/hiện SĐT, logo của TRƯỜNG MÌNH.
--   - SĐT: admin + giáo viên của trường luôn thấy; học sinh của trường chỉ thấy khi giáo viên bật hiện.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Cột mới + ràng buộc
-- ---------------------------------------------------------------------
alter table public.schools
  add column if not exists ward_id      integer references public.wards(id),
  add column if not exists address      text,
  add column if not exists phone        text,
  add column if not exists phone_public boolean not null default false,
  add column if not exists logo_path    text,
  add column if not exists updated_at   timestamptz not null default now();

-- SECURITY: chặn ký tự HTML/điều khiển (phòng XSS ở nơi khác hiển thị)
alter table public.schools drop constraint if exists schools_name_chars;
alter table public.schools add constraint schools_name_chars check (name !~ '[<>[:cntrl:]]');
alter table public.schools drop constraint if exists schools_address_valid;
alter table public.schools add constraint schools_address_valid
  check (address is null or (char_length(address) between 2 and 200 and address !~ '[<>[:cntrl:]]'));
alter table public.schools drop constraint if exists schools_phone_valid;
alter table public.schools add constraint schools_phone_valid
  check (phone is null or (phone ~ '^\+?\(?[0-9][0-9 .()-]{6,18}[0-9]$'
                           and char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 8 and 15));
-- Logo nằm trong thư mục mang id của chính trường đó (khớp policy Storage bên dưới)
alter table public.schools drop constraint if exists schools_logo_path_valid;
alter table public.schools add constraint schools_logo_path_valid
  check (logo_path is null or (logo_path ~ '^[0-9a-f-]{36}/[0-9]{10,16}\.(webp|png)$'
                               and split_part(logo_path, '/', 1) = id::text));

-- Chống trùng: cùng tên (không phân biệt hoa/thường) trong cùng xã/phường (xã/phường đã thuộc một tỉnh)
create unique index if not exists schools_name_ward_key on public.schools (ward_id, lower(name)) where ward_id is not null;

-- Cột công khai thêm (KHÔNG có join_code, phone)
grant select (id, name, ward_id, logo_path) on public.schools to anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Hàm phụ
-- ---------------------------------------------------------------------
create or replace function public.clean_text(p text)
returns text language sql immutable set search_path = '' as $$
  select nullif(regexp_replace(btrim(coalesce(p, '')), '\s+', ' ', 'g'), '');
$$;

-- "THCS Nguyễn Du · Nghệ An" – hiện ở bảng xếp hạng, chứng nhận, tra cứu
create or replace function public.school_label(p_school uuid)
returns text language sql security definer set search_path = '' stable as $$
  select s.name || coalesce(' · ' || pv.name, '')
  from public.schools s
  left join public.wards w on w.id = s.ward_id
  left join public.provinces pv on pv.id = w.province_id
  where s.id = p_school;
$$;

-- Ai được sửa logo của trường (dùng cả trong policy Storage – nhận id dạng text để không lỗi ép kiểu)
create or replace function public.can_manage_school(p_school text)
returns boolean language sql security definer set search_path = '' stable as $$
  select public.is_admin() or exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'teacher' and p.school_id::text = p_school
  );
$$;

-- ---------------------------------------------------------------------
-- 3. Hàm cho mọi người / giáo viên
-- ---------------------------------------------------------------------

-- Danh sách trường cho bộ lọc bảng xếp hạng (chỉ tên + tỉnh)
create or replace function public.list_schools_public()
returns table (id uuid, name text, province text)
language sql security definer set search_path = '' stable as $$
  select s.id, s.name, pv.name
  from public.schools s
  left join public.wards w on w.id = s.ward_id
  left join public.provinces pv on pv.id = w.province_id
  order by pv.id nulls last, s.name;
$$;

-- Trường của người đang đăng nhập
create or replace function public.get_my_school()
returns table (id uuid, name text, label text, province_id smallint, province text, ward_id integer, ward text,
               address text, logo_path text, phone text, phone_public boolean, can_edit boolean)
language sql security definer set search_path = '' stable as $$
  select s.id, s.name, public.school_label(s.id), pv.id, pv.name, w.id, w.name, s.address, s.logo_path,
         -- SECURITY: học sinh chỉ thấy SĐT khi giáo viên bật "hiện"
         case when s.phone_public or me.role in ('teacher', 'admin') then s.phone end,
         s.phone_public,
         me.role in ('teacher', 'admin')
  from public.profiles me
  join public.schools s on s.id = me.school_id
  left join public.wards w on w.id = s.ward_id
  left join public.provinces pv on pv.id = w.province_id
  where me.id = (select auth.uid());
$$;

-- Giáo viên sửa thông tin liên hệ của trường mình (tên, xã/phường do admin sửa)
create or replace function public.teacher_update_my_school(p_address text, p_phone text, p_phone_public boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_school uuid;
begin
  select p.school_id into v_school from public.profiles p
   where p.id = (select auth.uid()) and p.role in ('teacher', 'admin');
  if v_school is null then raise exception 'not allowed'; end if;
  update public.schools
     set address = public.clean_text(p_address), phone = public.clean_text(p_phone),
         phone_public = coalesce(p_phone_public, false), updated_at = now()
   where id = v_school;
end $$;

-- Gắn/bỏ logo (file đã tải lên Storage). Trả về đường dẫn logo cũ để client xoá file cũ.
create or replace function public.set_school_logo(p_school uuid, p_path text)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare v_old text;
begin
  if not public.can_manage_school(p_school::text) then raise exception 'not allowed'; end if;
  select s.logo_path into v_old from public.schools s where s.id = p_school for update;
  if not found then raise exception 'school not found'; end if;
  update public.schools set logo_path = nullif(p_path, ''), updated_at = now() where id = p_school;
  return v_old;
end $$;

-- ---------------------------------------------------------------------
-- 4. Hàm admin (thay bản 004)
-- ---------------------------------------------------------------------
drop function if exists public.admin_list_schools();
create function public.admin_list_schools()
returns table (id uuid, name text, join_code text, province_id smallint, province text, ward_id integer, ward text,
               address text, phone text, phone_public boolean, logo_path text,
               students bigint, teachers bigint, created_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query
    select s.id, s.name, s.join_code, pv.id, pv.name, w.id, w.name,
           s.address, s.phone, s.phone_public, s.logo_path,
           count(p.id) filter (where p.role = 'student'),
           count(p.id) filter (where p.role in ('teacher', 'admin')),
           s.created_at
    from public.schools s
    left join public.wards w on w.id = s.ward_id
    left join public.provinces pv on pv.id = w.province_id
    left join public.profiles p on p.school_id = s.id
    group by s.id, pv.id, w.id
    order by pv.id nulls last, s.name;
end $$;

drop function if exists public.admin_create_school(text);
create or replace function public.admin_create_school(p_name text, p_ward integer, p_address text default null,
                                                      p_phone text default null, p_phone_public boolean default false)
returns table (id uuid, join_code text)
language plpgsql security definer set search_path = '' volatile as $$
declare v_name text := public.clean_text(p_name); v_code text; v_id uuid;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  if v_name is null or char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'invalid name'; end if;
  if not exists (select 1 from public.wards w where w.id = p_ward) then raise exception 'invalid ward'; end if;
  if exists (select 1 from public.schools s where s.ward_id = p_ward and lower(s.name) = lower(v_name)) then
    raise exception 'duplicate school';
  end if;
  loop
    v_code := public.gen_join_code();
    exit when not exists (select 1 from public.schools s where s.join_code = v_code);
  end loop;
  insert into public.schools (name, join_code, ward_id, address, phone, phone_public)
  values (v_name, v_code, p_ward, public.clean_text(p_address), public.clean_text(p_phone), coalesce(p_phone_public, false))
  returning schools.id into v_id;
  return query select v_id, v_code;
end $$;

create or replace function public.admin_update_school(p_school uuid, p_name text, p_ward integer, p_address text,
                                                      p_phone text, p_phone_public boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_name text := public.clean_text(p_name);
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  if v_name is null or char_length(v_name) < 2 or char_length(v_name) > 120 then raise exception 'invalid name'; end if;
  if not exists (select 1 from public.wards w where w.id = p_ward) then raise exception 'invalid ward'; end if;
  if exists (select 1 from public.schools s
             where s.ward_id = p_ward and lower(s.name) = lower(v_name) and s.id <> p_school) then
    raise exception 'duplicate school';
  end if;
  update public.schools
     set name = v_name, ward_id = p_ward, address = public.clean_text(p_address),
         phone = public.clean_text(p_phone), phone_public = coalesce(p_phone_public, false), updated_at = now()
   where id = p_school;
  if not found then raise exception 'school not found'; end if;
end $$;

-- Danh sách nhân sự: tên trường kèm tỉnh
create or replace function public.admin_list_staff()
returns table (user_id uuid, email text, display_name text, role text, school_name text)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query
    select p.id, u.email::text, p.display_name, p.role, public.school_label(p.school_id)
    from public.profiles p
    join auth.users u on u.id = p.id
    where p.role in ('teacher', 'admin')
    order by p.role, 5 nulls last, p.display_name;
end $$;

-- ---------------------------------------------------------------------
-- 5. Tên trường kèm tỉnh ở bảng xếp hạng, "tiến bộ nhất", tra cứu chứng nhận, tham gia trường
--    (giữ nguyên chữ ký hàm của 001/002 – chỉ đổi cột tên trường)
-- ---------------------------------------------------------------------
create or replace function public.get_weekly_leaderboard(p_school uuid default null, p_limit int default 50)
returns table (rank bigint, display_name text, class_name text, school_name text, total_score bigint)
language sql security definer set search_path = '' stable as $$
  with week as (
    select date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh') as ws
  ), best as (
    select a.user_id, a.level_id, max(a.score) as best
    from public.attempts a, week
    where (a.created_at at time zone 'Asia/Ho_Chi_Minh') >= week.ws
    group by a.user_id, a.level_id
  ), totals as (
    select user_id, sum(best) as total from best group by user_id
  )
  select rank() over (order by t.total desc), p.display_name, p.class_name, public.school_label(p.school_id), t.total
  from totals t
  join public.profiles p on p.id = t.user_id
  where p_school is null or p.school_id = p_school
  order by t.total desc
  limit least(greatest(p_limit, 1), 100);
$$;

create or replace function public.get_weekly_most_improved(p_school uuid default null, p_limit int default 5)
returns table (display_name text, class_name text, school_name text, gain bigint)
language sql security definer set search_path = '' stable as $$
  with wk as (
    select date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh') as ws
  ), best as (
    select a.user_id, a.level_id,
           max(a.score) filter (where (a.created_at at time zone 'Asia/Ho_Chi_Minh') >= wk.ws) as this_w,
           max(a.score) filter (where (a.created_at at time zone 'Asia/Ho_Chi_Minh') < wk.ws) as last_w
    from public.attempts a cross join wk
    where (a.created_at at time zone 'Asia/Ho_Chi_Minh') >= wk.ws - interval '7 days'
    group by a.user_id, a.level_id
  ), totals as (
    select user_id,
           coalesce(sum(this_w), 0) as t_now,
           coalesce(sum(last_w), 0) as t_last,
           count(last_w) as had_last,
           count(this_w) as had_now
    from best group by user_id
  )
  select p.display_name, p.class_name, public.school_label(p.school_id), (t.t_now - t.t_last)::bigint
  from totals t
  join public.profiles p on p.id = t.user_id
  where t.had_last > 0 and t.had_now > 0 and t.t_now > t.t_last
    and (p_school is null or p.school_id = p_school)
  order by 4 desc
  limit least(greatest(p_limit, 1), 20);
$$;

create or replace function public.verify_certificate(p_code text)
returns table (masked_name text, school_name text, week_start date, total_score int, issued_at timestamptz)
language sql security definer set search_path = '' stable as $$
  select
    case when p.certificate_name is null then p.display_name
         else regexp_replace(p.certificate_name, '(\S)\S*\s', '\1. ', 'g') end,
    public.school_label(p.school_id), c.week_start, c.total_score, c.issued_at
  from public.certificates c
  join public.profiles p on p.id = c.user_id
  where c.verify_code = lower(trim(p_code));
$$;

create or replace function public.join_school(p_code text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_school uuid;
begin
  if (select auth.uid()) is null then raise exception 'not authenticated'; end if;
  select id into v_school from public.schools where join_code = upper(trim(p_code));
  if v_school is null then raise exception 'invalid code'; end if;
  update public.profiles set school_id = v_school where id = (select auth.uid());
  return public.school_label(v_school);
end $$;

-- ---------------------------------------------------------------------
-- 6. Storage: logo trường (ai cũng xem; chỉ admin / giáo viên của trường tải lên, xoá)
--    SECURITY: chỉ PNG/JPG/WebP ≤ 300 KB – không nhận SVG (có thể chứa script).
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('school-logos', 'school-logos', true, 307200, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists school_logos_insert on storage.objects;
create policy school_logos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'school-logos' and public.can_manage_school((storage.foldername(name))[1]));
drop policy if exists school_logos_select on storage.objects;
create policy school_logos_select on storage.objects for select to authenticated
  using (bucket_id = 'school-logos' and public.can_manage_school((storage.foldername(name))[1]));
drop policy if exists school_logos_delete on storage.objects;
create policy school_logos_delete on storage.objects for delete to authenticated
  using (bucket_id = 'school-logos' and public.can_manage_school((storage.foldername(name))[1]));

-- ---------------------------------------------------------------------
-- 7. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function public.clean_text(text), public.school_label(uuid), public.can_manage_school(text),
                       public.list_schools_public(), public.get_my_school(),
                       public.teacher_update_my_school(text, text, boolean), public.set_school_logo(uuid, text),
                       public.admin_list_schools(), public.admin_create_school(text, integer, text, text, boolean),
                       public.admin_update_school(uuid, text, integer, text, text, boolean)
  from public, anon, authenticated;
grant execute on function public.can_manage_school(text)                                   to authenticated;
grant execute on function public.list_schools_public()                                     to anon, authenticated;
grant execute on function public.get_my_school()                                           to authenticated;
grant execute on function public.teacher_update_my_school(text, text, boolean)             to authenticated;
grant execute on function public.set_school_logo(uuid, text)                               to authenticated;
grant execute on function public.admin_list_schools()                                      to authenticated;
grant execute on function public.admin_create_school(text, integer, text, text, boolean)   to authenticated;
grant execute on function public.admin_update_school(uuid, text, integer, text, text, boolean) to authenticated;

commit;

-- Cho API nhận hàm/cột mới ngay
notify pgrst, 'reload schema';
