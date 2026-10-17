-- =====================================================================
-- 022 – TÀI KHOẢN (Chơi nhanh · GĐ-A, đặc tả Doc/propmptnhiemvuchoinhanh.md mục 4, 9): hồ sơ bắt buộc (biệt danh, năm
-- sinh, khu vực, ảnh đại diện có sẵn), năm sinh khai một lần (sửa phải xin, quản trị duyệt), giới hạn đổi khu vực, phụ
-- huynh xác nhận cho học sinh nhỏ tuổi, luật "ĐƯỢC LƯU ĐIỂM" dùng chung cho mọi điểm (màn chơi cũ + Chơi nhanh).
-- Chạy SAU 021. Chạy lại nhiều lần được.
--
-- Quyết định đã chốt (17/10/2026):
--   * Tài khoản mã học sinh do trường cấp: khu vực = tỉnh của trường (không tự đổi); chỉ hỏi năm sinh + ảnh đại diện;
--     KHÔNG cần phụ huynh xác nhận (nhà trường chịu trách nhiệm).
--   * Tuổi chỉ theo NĂM sinh, chọn phía an toàn: (năm nay theo giờ VN − năm sinh) ≤ ngưỡng → cần phụ huynh.
--     Ngưỡng nằm trong app_settings, KHÔNG hiện ra màn hình.
--   * Luật lưu điểm áp cho cả màn chơi cũ: submit-score, bảng xếp hạng tuần, "tiến bộ nhất", chứng nhận.
--
-- SECURITY:
--   * Client không ghi được năm sinh / khu vực / trạng thái đồng ý trực tiếp – chỉ qua hàm security definer.
--   * Mã xác nhận gửi phụ huynh: ≈ 244 bit ngẫu nhiên, chỉ lưu bản băm SHA-256; mã được tạo trong Edge Function
--     (service_role) và chỉ đi vào thư gửi phụ huynh – KHÔNG bao giờ trả về máy của học sinh.
--   * Bằng chứng đồng ý: email phụ huynh, thời điểm, phiên bản chính sách. Xoá tài khoản → xoá theo (cascade).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Cấu hình (quản trị đổi được ở GĐ-E) – không cấp quyền đọc cho client
-- ---------------------------------------------------------------------
create table if not exists public.app_settings (
  key        text primary key check (key ~ '^[a-z_]{3,60}$'),
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles(id) on delete set null
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
grant select, insert, update, delete on public.app_settings to service_role;

insert into public.app_settings (key, value) values
  ('privacy_version', '"2026-10-17"'),          -- phiên bản Chính sách dữ liệu đang áp dụng (ghi vào bằng chứng đồng ý)
  ('parent_consent_age', '16'),                 -- ngưỡng tuổi cần phụ huynh (không hiện trên màn hình)
  ('province_changes_per_month', '2'),          -- số lần đổi khu vực trong 30 ngày
  ('consent_requests_per_day', '3'),            -- số thư xin phụ huynh / tài khoản / 24 giờ
  ('consent_requests_per_parent_day', '5'),     -- số thư tới cùng một email phụ huynh / 24 giờ
  ('consent_link_days', '7')                    -- hạn bấm "Đồng ý" trong thư
on conflict (key) do nothing;

create or replace function public.app_setting_int(p_key text, p_default int)
returns int language sql security definer set search_path = '' stable as $$
  select coalesce((select (s.value #>> '{}')::int from public.app_settings s where s.key = p_key), p_default)
$$;

create or replace function public.vn_year()
returns int language sql stable set search_path = '' as $$
  select extract(year from now() at time zone 'Asia/Ho_Chi_Minh')::int
$$;

-- ---------------------------------------------------------------------
-- 2. Ảnh đại diện có sẵn (KHÔNG cho tải ảnh lên) – hình vẽ nằm trong code (src/lib/avatars.ts), DB chỉ giữ mã
-- ---------------------------------------------------------------------
create table if not exists public.avatars (
  id     text primary key check (id ~ '^[a-z0-9-]{2,30}$'),
  label  text not null check (char_length(label) between 2 and 40),
  sort   smallint not null default 0,
  active boolean not null default true
);
alter table public.avatars enable row level security;
revoke all on public.avatars from anon, authenticated;
grant select on public.avatars to anon, authenticated;
grant select, insert, update, delete on public.avatars to service_role;
drop policy if exists avatars_read on public.avatars;
create policy avatars_read on public.avatars for select to anon, authenticated using (active);

insert into public.avatars (id, label, sort) values
  ('xe-dap', 'Xe đạp', 1),
  ('xe-may', 'Xe máy', 2),
  ('o-to', 'Ô tô con', 3),
  ('xe-buyt', 'Xe buýt', 4),
  ('xe-tai', 'Xe tải', 5),
  ('cuu-hoa', 'Xe cứu hoả', 6),
  ('cuu-thuong', 'Xe cứu thương', 7),
  ('den-giao-thong', 'Đèn giao thông', 8),
  ('mu-bao-hiem', 'Mũ bảo hiểm', 9),
  ('coc-giao-thong', 'Cọc giao thông', 10),
  ('cu-meo', 'Cú mèo', 11),
  ('ngoi-sao', 'Ngôi sao', 12)
on conflict (id) do update set label = excluded.label, sort = excluded.sort;

-- ---------------------------------------------------------------------
-- 3. Hồ sơ: năm sinh, khu vực, ảnh đại diện (không cấp quyền ghi cột – chỉ qua hàm)
-- ---------------------------------------------------------------------
alter table public.profiles
  add column if not exists birth_year  smallint check (birth_year between 1900 and 2100),
  add column if not exists province_id smallint references public.provinces(id),
  add column if not exists avatar_id   text references public.avatars(id);

create table if not exists public.profile_province_changes (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  province_id smallint references public.provinces(id),
  changed_at  timestamptz not null default now()
);
create index if not exists profile_province_changes_user_idx on public.profile_province_changes (user_id, changed_at desc);
alter table public.profile_province_changes enable row level security;
revoke all on public.profile_province_changes from anon, authenticated;
grant select, insert, delete on public.profile_province_changes to service_role;

-- Yêu cầu sửa năm sinh (học sinh gửi, quản trị duyệt)
create table if not exists public.birth_year_requests (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  current_year   smallint,
  requested_year smallint not null check (requested_year between 1900 and 2100),
  reason         text not null check (char_length(reason) between 3 and 300),
  status         text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at     timestamptz not null default now(),
  decided_at     timestamptz,
  decided_by     uuid references public.profiles(id) on delete set null,
  decision_note  text check (decision_note is null or char_length(decision_note) <= 300)
);
create unique index if not exists birth_year_requests_pending_key on public.birth_year_requests (user_id) where status = 'pending';
alter table public.birth_year_requests enable row level security;
revoke all on public.birth_year_requests from anon, authenticated;
grant select, insert, update, delete on public.birth_year_requests to service_role;

-- ---------------------------------------------------------------------
-- 4. Phụ huynh xác nhận
-- ---------------------------------------------------------------------
create table if not exists public.parent_consents (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  parent_email   text not null check (char_length(parent_email) between 6 and 254 and parent_email ~ '^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$'),
  token_hash     text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  policy_version text not null,
  status         text not null default 'pending' check (status in ('pending', 'granted', 'declined', 'revoked', 'replaced')),
  requested_at   timestamptz not null default now(),
  expires_at     timestamptz not null,   -- hạn bấm "Đồng ý"; rút lại đồng ý thì không hết hạn
  decided_at     timestamptz,
  revoked_at     timestamptz
);
create index if not exists parent_consents_user_idx on public.parent_consents (user_id, requested_at desc);
create index if not exists parent_consents_email_idx on public.parent_consents (lower(parent_email), requested_at desc);
alter table public.parent_consents enable row level security;
revoke all on public.parent_consents from anon, authenticated;   -- SECURITY: không ai đọc thẳng (kể cả chủ tài khoản)
grant select, insert, update, delete on public.parent_consents to service_role;

-- ---------------------------------------------------------------------
-- 5. Trạng thái tài khoản + luật "được lưu điểm"
-- ---------------------------------------------------------------------
create or replace function public.mask_email(p text)
returns text language sql immutable set search_path = '' as $$
  select case when p is null then null
              else left(split_part(p, '@', 1), 1) || '***@' || split_part(p, '@', 2) end
$$;

-- Tỉnh của trường (qua xã / phường)
create or replace function public.school_province(p_school uuid)
returns smallint language sql security definer set search_path = '' stable as $$
  select w.province_id from public.schools s join public.wards w on w.id = s.ward_id where s.id = p_school
$$;

create or replace function public.needs_parent_consent(p_birth_year int, p_login_code text)
returns boolean language sql security definer set search_path = '' stable as $$
  -- SECURITY: chỉ theo năm sinh → chọn phía an toàn (≤ ngưỡng vẫn cần phụ huynh); tài khoản trường cấp: nhà trường chịu trách nhiệm
  select coalesce(p_login_code is null and p_birth_year is not null
                  and public.vn_year() - p_birth_year <= public.app_setting_int('parent_consent_age', 16), false)
$$;

create or replace function public.account_status(p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  u        auth.users;
  p        public.profiles;
  c        public.parent_consents;
  v_school boolean;
  v_miss   text[] := '{}';
  v_need   boolean;
  v_email  boolean;
  v_prov   smallint;
begin
  select * into u from auth.users where id = p_user;
  if u.id is null then return jsonb_build_object('signed_in', false, 'can_save', false); end if;
  select * into p from public.profiles where id = p_user;
  v_school := p.login_code is not null;
  -- Email đã xác minh (Google: đã xác minh sẵn; mã học sinh: tài khoản trường tạo, coi như đã xác minh)
  v_email := coalesce(not u.is_anonymous and (u.email_confirmed_at is not null or v_school), false);
  if p.id is null then
    v_miss := array['display_name', 'birth_year', 'province', 'avatar'];
  else
    if p.birth_year is null then v_miss := array_append(v_miss, 'birth_year'); end if;
    if p.avatar_id is null then v_miss := array_append(v_miss, 'avatar'); end if;
    v_prov := case when v_school then public.school_province(p.school_id) else p.province_id end;
    if not v_school and v_prov is null then v_miss := array_append(v_miss, 'province'); end if;
  end if;
  v_need := public.needs_parent_consent(p.birth_year, p.login_code);
  select * into c from public.parent_consents x where x.user_id = p_user and x.status <> 'replaced'
   order by x.requested_at desc limit 1;
  return jsonb_build_object(
    'signed_in', true,
    'anonymous', u.is_anonymous,
    'email_verified', v_email,
    'school_account', v_school,
    'has_profile', p.id is not null,
    'missing', to_jsonb(v_miss),
    'province_id', v_prov,
    'province_locked', v_school,
    'birth_year', p.birth_year,
    'needs_parent', v_need,
    'parent', case when c.id is null then null else jsonb_build_object(
                'status', case when c.status = 'pending' and c.expires_at < now() then 'expired' else c.status end,
                'email', public.mask_email(c.parent_email), 'requested_at', c.requested_at, 'decided_at', c.decided_at) end,
    'archived', p.archived_at is not null,
    'can_save', coalesce(v_email and p.id is not null and p.archived_at is null and cardinality(v_miss) = 0
                         and (not v_need or c.status = 'granted'), false));
end $$;

create or replace function public.can_save_scores(p_user uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select coalesce((public.account_status(p_user) ->> 'can_save')::boolean, false)
$$;

create or replace function public.my_account_status()
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then jsonb_build_object('signed_in', false, 'can_save', false)
              else public.account_status((select auth.uid())) end
$$;

-- ---------------------------------------------------------------------
-- 6. Lưu hồ sơ (tạo mới hoặc sửa). Năm sinh: hàm riêng, chỉ khai MỘT lần.
-- ---------------------------------------------------------------------
create or replace function public.profile_save(p_display_name text, p_avatar text, p_province smallint,
                                               p_class_name text default null, p_certificate_name text default null)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid uuid := (select auth.uid());
  p     public.profiles;
  v_n   int;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if exists (select 1 from auth.users u where u.id = v_uid and u.is_anonymous) then
    raise exception 'account_anonymous' using errcode = '42501';
  end if;
  if p_avatar is not null and not exists (select 1 from public.avatars a where a.id = p_avatar and a.active) then
    raise exception 'avatar_invalid' using errcode = '22023';
  end if;
  if p_province is not null and not exists (select 1 from public.provinces x where x.id = p_province) then
    raise exception 'province_invalid' using errcode = '22023';
  end if;
  select * into p from public.profiles where id = v_uid;
  if p.id is null then
    -- SECURITY: tạo hồ sơ luôn vai trò mặc định (student) – không nhận vai trò từ client
    insert into public.profiles (id, display_name, class_name, certificate_name, avatar_id, province_id)
    values (v_uid, p_display_name, nullif(trim(p_class_name), ''), nullif(trim(p_certificate_name), ''), p_avatar, p_province)
    returning * into p;
    if p_province is not null then
      insert into public.profile_province_changes (user_id, province_id) values (v_uid, p_province);
    end if;
    return public.account_status(v_uid);
  end if;
  if p.archived_at is not null then raise exception 'account_archived' using errcode = '42501'; end if;
  -- Tài khoản trường cấp: lớp + khu vực do trường quản lý (bỏ qua giá trị gửi lên)
  if p.login_code is null and p_province is distinct from p.province_id then
    if p_province is null then raise exception 'province_required' using errcode = '22023'; end if;
    if p.province_id is not null then
      -- Lần chọn ĐẦU TIÊN không tính; trong 30 ngày đổi tối đa N lần
      select count(*) into v_n from public.profile_province_changes x
       where x.user_id = v_uid and x.changed_at > now() - interval '30 days'
         and x.id > (select min(z.id) from public.profile_province_changes z where z.user_id = v_uid);
      if v_n >= public.app_setting_int('province_changes_per_month', 2) then
        raise exception 'province_change_limit' using errcode = '22023';
      end if;
    end if;
    insert into public.profile_province_changes (user_id, province_id) values (v_uid, p_province);
  end if;
  update public.profiles
     set display_name = p_display_name,
         avatar_id = coalesce(p_avatar, avatar_id),
         province_id = case when login_code is null then p_province else province_id end,
         class_name = case when login_code is null then nullif(trim(p_class_name), '') else class_name end,
         certificate_name = nullif(trim(p_certificate_name), '')
   where id = v_uid;
  return public.account_status(v_uid);
end $$;

create or replace function public.set_birth_year(p_year int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare v_uid uuid := (select auth.uid());
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if p_year is null or p_year < public.vn_year() - 100 or p_year > public.vn_year() - 4 then
    raise exception 'birth_year_invalid' using errcode = '22023';
  end if;
  -- SECURITY: chỉ khai MỘT lần – đã có thì phải gửi yêu cầu sửa (quản trị duyệt)
  update public.profiles set birth_year = p_year where id = v_uid and birth_year is null;
  if not found then
    if not exists (select 1 from public.profiles where id = v_uid) then raise exception 'profile_missing' using errcode = '22023'; end if;
    raise exception 'birth_year_locked' using errcode = '42501';
  end if;
  return public.account_status(v_uid);
end $$;

create or replace function public.request_birth_year_change(p_year int, p_reason text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_uid uuid := (select auth.uid()); p public.profiles;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = v_uid;
  if p.birth_year is null then raise exception 'birth_year_missing' using errcode = '22023'; end if;
  if p_year is null or p_year < public.vn_year() - 100 or p_year > public.vn_year() - 4 or p_year = p.birth_year then
    raise exception 'birth_year_invalid' using errcode = '22023';
  end if;
  if not public.text_is_clean(p_reason) or char_length(trim(coalesce(p_reason, ''))) not between 3 and 300 then
    raise exception 'reason_invalid' using errcode = '22023';
  end if;
  insert into public.birth_year_requests (user_id, current_year, requested_year, reason)
  values (v_uid, p.birth_year, p_year, left(trim(p_reason), 300));
exception when unique_violation then
  raise exception 'birth_year_request_pending' using errcode = '22023';
end $$;

create or replace function public.my_birth_year_request()
returns jsonb language sql security definer set search_path = '' stable as $$
  select to_jsonb(x) - 'user_id' - 'decided_by' from (
    select r.* from public.birth_year_requests r where r.user_id = (select auth.uid()) order by r.created_at desc limit 1) x
$$;

-- Quản trị duyệt (giao diện ở GĐ-E; tạm dùng quyền "students")
create or replace function public.admin_birth_year_requests(p_status text default 'pending')
returns table (id uuid, display_name text, current_year smallint, requested_year smallint, reason text, status text, created_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.has_admin_perm('students') then raise exception 'not admin' using errcode = '42501'; end if;
  return query select r.id, p.display_name, r.current_year, r.requested_year, r.reason, r.status, r.created_at
    from public.birth_year_requests r join public.profiles p on p.id = r.user_id
   where r.status = p_status order by r.created_at limit 200;
end $$;

create or replace function public.admin_decide_birth_year(p_request uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.birth_year_requests;
begin
  if not public.has_admin_perm('students') then raise exception 'not admin' using errcode = '42501'; end if;
  update public.birth_year_requests
     set status = case when p_approve then 'approved' else 'rejected' end, decided_at = now(),
         decided_by = (select auth.uid()), decision_note = left(nullif(trim(p_note), ''), 300)
   where id = p_request and status = 'pending' returning * into r;
  if r.id is null then raise exception 'request_not_found' using errcode = '22023'; end if;
  if p_approve then update public.profiles set birth_year = r.requested_year where id = r.user_id; end if;
end $$;

-- ---------------------------------------------------------------------
-- 7. Phụ huynh xác nhận: tạo (Edge Function, service_role) → xem / đồng ý / rút lại (trang /phu-huynh, không đăng nhập)
-- ---------------------------------------------------------------------
create or replace function public.consent_hash(p_token text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
$$;

-- Trả { token, nickname } cho Edge Function gửi thư. SECURITY: chỉ service_role gọi được.
create or replace function public.consent_create(p_user uuid, p_parent_email text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  p       public.profiles;
  v_email text := lower(trim(coalesce(p_parent_email, '')));
  -- 2 UUID v4 ngẫu nhiên ≈ 244 bit (gen_random_uuid dùng bộ sinh số ngẫu nhiên an toàn của Postgres)
  v_token text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
begin
  select * into p from public.profiles where id = p_user;
  if p.id is null or p.archived_at is not null then raise exception 'profile_missing' using errcode = '22023'; end if;
  if not public.needs_parent_consent(p.birth_year, p.login_code) then raise exception 'consent_not_needed' using errcode = '22023'; end if;
  if v_email !~ '^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$' or char_length(v_email) > 254 then
    raise exception 'email_invalid' using errcode = '22023';
  end if;
  -- Không dùng chính email của tài khoản làm email phụ huynh
  if exists (select 1 from auth.users u where u.id = p_user and lower(u.email) = v_email) then
    raise exception 'email_is_self' using errcode = '22023';
  end if;
  if exists (select 1 from public.parent_consents x where x.user_id = p_user and x.status = 'granted') then
    raise exception 'consent_already_granted' using errcode = '22023';
  end if;
  -- SECURITY: giới hạn thư theo tài khoản và theo email người nhận (chống dùng website để gửi thư rác)
  if (select count(*) from public.parent_consents x where x.user_id = p_user and x.requested_at > now() - interval '24 hours')
       >= public.app_setting_int('consent_requests_per_day', 3)
     or (select count(*) from public.parent_consents x where lower(x.parent_email) = v_email and x.requested_at > now() - interval '24 hours')
       >= public.app_setting_int('consent_requests_per_parent_day', 5) then
    raise exception 'consent_rate_limited' using errcode = '22023';
  end if;
  update public.parent_consents set status = 'replaced' where user_id = p_user and status in ('pending', 'declined', 'revoked');
  insert into public.parent_consents (user_id, parent_email, token_hash, policy_version, expires_at)
  values (p_user, v_email, public.consent_hash(v_token),
          coalesce((select s.value #>> '{}' from public.app_settings s where s.key = 'privacy_version'), 'unknown'),
          now() + make_interval(days => public.app_setting_int('consent_link_days', 7)));
  return jsonb_build_object('token', v_token, 'nickname', p.display_name, 'parent_email', v_email);
end $$;

-- Gửi thư thất bại → huỷ yêu cầu vừa tạo (không tính vào giới hạn gửi lại? vẫn tính – chống lặp vô hạn)
create or replace function public.consent_discard(p_user uuid)
returns void language sql security definer set search_path = '' volatile as $$
  update public.parent_consents set status = 'replaced'
   where id = (select x.id from public.parent_consents x where x.user_id = p_user and x.status = 'pending'
                order by x.requested_at desc limit 1)
$$;

create or replace function public.consent_view(p_token text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare c public.parent_consents; p public.profiles; v_status text;
begin
  -- SECURITY: mã ≈ 244 bit – dò mã không khả thi; mã sai trả lời chung
  select * into c from public.parent_consents where token_hash = public.consent_hash(p_token) and status <> 'replaced';
  if c.id is null then return jsonb_build_object('ok', false); end if;
  select * into p from public.profiles where id = c.user_id;
  v_status := case when c.status = 'pending' and c.expires_at < now() then 'expired' else c.status end;
  return jsonb_build_object(
    'ok', true, 'status', v_status, 'nickname', p.display_name, 'avatar_id', p.avatar_id,
    'parent_email', public.mask_email(c.parent_email), 'requested_at', c.requested_at, 'expires_at', c.expires_at,
    'decided_at', c.decided_at, 'policy_version', c.policy_version,
    'current_policy', (select s.value #>> '{}' from public.app_settings s where s.key = 'privacy_version'));
end $$;

create or replace function public.consent_decide(p_token text, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare c public.parent_consents;
begin
  update public.parent_consents
     set status = case when p_accept then 'granted' else 'declined' end, decided_at = now()
   where token_hash = public.consent_hash(p_token) and status = 'pending' and expires_at >= now()
   returning * into c;
  if c.id is null then return jsonb_build_object('ok', false); end if;
  return public.consent_view(p_token);
end $$;

create or replace function public.consent_revoke(p_token text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare c public.parent_consents;
begin
  update public.parent_consents set status = 'revoked', revoked_at = now()
   where token_hash = public.consent_hash(p_token) and status = 'granted' returning * into c;
  if c.id is null then return jsonb_build_object('ok', false); end if;
  return public.consent_view(p_token);
end $$;

-- ---------------------------------------------------------------------
-- 8. Màn chơi cũ: phiên đóng mà không lưu điểm + bảng xếp hạng / chứng nhận chỉ tính tài khoản "được lưu điểm"
-- ---------------------------------------------------------------------
alter table public.game_sessions drop constraint if exists game_sessions_status_check;
alter table public.game_sessions add constraint game_sessions_status_check
  check (status in ('started', 'submitted', 'rejected', 'expired', 'unsaved'));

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
  where (p_school is null or p.school_id = p_school)
    and public.can_save_scores(p.id)   -- GĐ-A: chỉ tài khoản đủ điều kiện (đã xác minh, hồ sơ đủ, phụ huynh đồng ý nếu cần)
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
    and public.can_save_scores(p.id)
  order by 4 desc
  limit least(greatest(p_limit, 1), 20);
$$;

create or replace function public.issue_weekly_certificates()
returns int language plpgsql security definer set search_path = '' as $$
declare v_ws timestamp; v_we timestamp; v_count int;
begin
  v_we := date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh');
  v_ws := v_we - interval '7 days';
  with best as (
    select a.user_id, a.level_id, max(a.score) as best
    from public.attempts a
    where (a.created_at at time zone 'Asia/Ho_Chi_Minh') >= v_ws
      and (a.created_at at time zone 'Asia/Ho_Chi_Minh') <  v_we
    group by a.user_id, a.level_id
  ), passed as (
    select b.user_id, sum(b.best) as total
    from best b join public.levels l on l.id = b.level_id and l.is_active
    where b.best >= ceil(l.max_score * 0.8)
    group by b.user_id
    having count(*) = (select count(*) from public.levels where is_active)
  )
  insert into public.certificates (user_id, week_start, total_score)
  select user_id, v_ws::date, total from passed where public.can_save_scores(user_id)
  on conflict (user_id, week_start) do nothing;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

-- ---------------------------------------------------------------------
-- 8b. Đăng nhập Google: KHÔNG giữ họ tên / ảnh tài khoản Google (đặc tả 9: không hỏi họ tên thật, không ảnh).
--     Google gửi kèm name, picture… → xoá ngay khi Supabase Auth ghi vào auth.users / auth.identities.
--     Chỉ giữ email + mã định danh (sub). app_metadata (dùng phân loại tài khoản) không đụng tới.
-- ---------------------------------------------------------------------
create or replace function public.strip_oauth_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  k constant text[] := array['name', 'full_name', 'given_name', 'family_name', 'nickname', 'preferred_username',
                             'picture', 'avatar_url', 'locale'];
begin
  -- SECURITY: hàm không bao giờ báo lỗi (lỗi ở đây sẽ chặn mọi lượt đăng nhập)
  if tg_table_name = 'users' then
    new.raw_user_meta_data := coalesce(new.raw_user_meta_data, '{}'::jsonb) - k;
  else
    new.identity_data := coalesce(new.identity_data, '{}'::jsonb) - k;
  end if;
  return new;
end $$;
revoke all on function public.strip_oauth_profile() from public, anon, authenticated;

do $$
begin
  -- Chỉ tạo trên Supabase thật (bản giả lập trong test không có các cột này)
  if exists (select 1 from information_schema.columns where table_schema = 'auth' and table_name = 'users' and column_name = 'raw_user_meta_data') then
    execute 'drop trigger if exists strip_oauth_profile on auth.users';
    execute 'create trigger strip_oauth_profile before insert or update of raw_user_meta_data on auth.users for each row execute function public.strip_oauth_profile()';
    update auth.users set raw_user_meta_data = raw_user_meta_data
     where raw_user_meta_data ?| array['name', 'full_name', 'given_name', 'family_name', 'nickname', 'preferred_username', 'picture', 'avatar_url', 'locale'];
  end if;
  if exists (select 1 from information_schema.columns where table_schema = 'auth' and table_name = 'identities' and column_name = 'identity_data') then
    execute 'drop trigger if exists strip_oauth_profile on auth.identities';
    execute 'create trigger strip_oauth_profile before insert or update of identity_data on auth.identities for each row execute function public.strip_oauth_profile()';
    update auth.identities set identity_data = identity_data
     where identity_data ?| array['name', 'full_name', 'given_name', 'family_name', 'nickname', 'preferred_username', 'picture', 'avatar_url', 'locale'];
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 9. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.app_setting_int(text, int), public.vn_year(), public.mask_email(text), public.school_province(uuid),
  public.needs_parent_consent(int, text), public.account_status(uuid), public.can_save_scores(uuid),
  public.my_account_status(), public.profile_save(text, text, smallint, text, text), public.set_birth_year(int),
  public.request_birth_year_change(int, text), public.my_birth_year_request(),
  public.admin_birth_year_requests(text), public.admin_decide_birth_year(uuid, boolean, text),
  public.consent_hash(text), public.consent_create(uuid, text), public.consent_discard(uuid),
  public.consent_view(text), public.consent_decide(text, boolean), public.consent_revoke(text)
from public, anon, authenticated;

grant execute on function
  public.my_account_status(), public.profile_save(text, text, smallint, text, text), public.set_birth_year(int),
  public.request_birth_year_change(int, text), public.my_birth_year_request(),
  public.admin_birth_year_requests(text), public.admin_decide_birth_year(uuid, boolean, text)
to authenticated;
grant execute on function public.consent_view(text), public.consent_decide(text, boolean), public.consent_revoke(text)
to anon, authenticated;
-- SECURITY: tạo mã xác nhận + kiểm tra được lưu điểm: chỉ Edge Function (service_role)
grant execute on function public.consent_create(uuid, text), public.consent_discard(uuid), public.can_save_scores(uuid),
  public.account_status(uuid)
to service_role;

commit;

notify pgrst, 'reload schema';
