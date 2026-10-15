-- =====================================================================
-- 017 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 4: phòng thi & bảo mật vào phòng (đặc tả Doc/promptcauhoi.md mục 3, 9.4, 11 +
-- yêu cầu bổ sung B1–B10 ngày 15/10/2026). Chạy SAU 016. Chạy lại nhiều lần được.
--
-- Gồm: tạo phòng từ bộ đề "sẵn sàng" (chép cố định câu hỏi), mã phòng + mã / QR chỗ ngồi (1 lần, có hạn, chỉ lưu bản băm
-- có pepper), học sinh vào bằng TÀI KHOẢN MÃ HỌC SINH cùng trường + mã chỗ, phòng chờ duyệt, giới hạn thử theo tài khoản /
-- phòng / IP, vào lại (cùng máy: tự vào; đổi máy: mã vào lại + giáo viên xác nhận, máy cũ bị đẩy ra), mời ra (chặn khỏi
-- phòng), khoá phòng khi bắt đầu, cổng sẵn sàng + bỏ qua người vắng (bắt buộc lý do), đồng bộ giờ, máy chiếu chỉ xem
-- bằng mã riêng, phòng ít thiết bị: thành viên đội gắn tài khoản + "Ai thi phần này?" (điểm ghi đúng người),
-- họ tên thật của học sinh (chỉ giáo viên trường / quản trị thấy).
--
-- SECURITY:
--   * Mã chỗ / mã vào lại / mã máy chiếu: sinh ngẫu nhiên an toàn (gen_random_uuid = pg_strong_random), bảng chữ 31 ký tự
--     không gây nhầm (bỏ 0 O 1 I L); database chỉ lưu sha256(pepper | loại | mã). Pepper nằm trong Supabase Vault.
--   * Nhận chỗ = MỘT câu UPDATE có điều kiện (chưa ai nhận, còn hạn, phòng chưa khoá) + unique (phòng, tài khoản):
--     hai người nhận cùng lúc chỉ một người được.
--   * Hàm vào phòng TRẢ KẾT QUẢ (không raise) khi sai mã để lần thử sai được ghi lại (raise sẽ huỷ cả bản ghi).
--   * Học sinh chỉ thấy dữ liệu của chính mình + biệt danh đội mình; không thấy mã băm, danh sách chỗ, họ tên, mã HS
--     của người khác. Họ tên thật chỉ trong bảng student_names (không cấp quyền bảng) – đọc qua hàm của giáo viên.
--   * Máy chiếu: mã xem riêng (không dùng nhận chỗ / phòng chờ), không bao giờ trả đáp án.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Pepper (Vault) + băm mã + sinh mã ngẫu nhiên
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'contest_token_pepper') then
    perform vault.create_secret(
      encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text || clock_timestamp()::text, 'UTF8')), 'hex'),
      'contest_token_pepper', 'Pepper băm mã chỗ ngồi / mã vào lại / mã máy chiếu – chế độ thi đấu');
  end if;
end $$;

create or replace function public.contest_hash(p_kind text, p_code text)
returns text language plpgsql security definer set search_path = '' stable as $$
declare v_pepper text;
begin
  select s.decrypted_secret into v_pepper from vault.decrypted_secrets s where s.name = 'contest_token_pepper' limit 1;
  if v_pepper is null or char_length(v_pepper) < 32 then raise exception 'contest_pepper_missing'; end if;
  -- SECURITY: so khớp không phân biệt hoa thường, bỏ dấu cách; loại mã (seat / rejoin / viewer) nằm trong bản băm →
  -- mã máy chiếu không dùng làm mã chỗ được và ngược lại
  return encode(sha256(convert_to(v_pepper || '|' || p_kind || '|' || upper(regexp_replace(coalesce(p_code, ''), '[[:space:]-]', '', 'g')),
                                  'UTF8')), 'hex');
end $$;

-- Mã ngẫu nhiên từ 31 ký tự không gây nhầm (bỏ 0 O 1 I L). Nguồn ngẫu nhiên: gen_random_uuid() (pg_strong_random);
-- bỏ 2 byte phiên bản / biến thể của UUID v4 và loại byte ≥ 248 (= 8 × 31) để phân phối đều.
create or replace function public.contest_random_code(p_len int)
returns text language plpgsql volatile set search_path = '' as $$
declare
  c_alpha constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_out   text := '';
  v_bytes bytea;
  v_b     int;
begin
  while char_length(v_out) < p_len loop
    v_bytes := uuid_send(gen_random_uuid());
    for i in 0..15 loop
      continue when i in (6, 8);
      v_b := get_byte(v_bytes, i);
      continue when v_b >= 248;
      v_out := v_out || substr(c_alpha, (v_b % 31) + 1, 1);
      exit when char_length(v_out) >= p_len;
    end loop;
  end loop;
  return v_out;
end $$;

-- IP người gọi (PostgREST đưa header vào request.headers; cf-connecting-ip do Cloudflare của Supabase đặt)
create or replace function public.contest_request_ip()
returns text language sql stable set search_path = '' as $$
  select left(nullif(btrim(coalesce(
           nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-connecting-ip',
           split_part(nullif(current_setting('request.headers', true), '')::jsonb ->> 'x-forwarded-for', ',', 1))), ''), 64);
$$;

-- ---------------------------------------------------------------------
-- 2. Bảng / cột mới
-- ---------------------------------------------------------------------
-- B1: họ tên thật của học sinh – chỉ giáo viên của trường / quản trị (quyền "students") đọc, ghi qua hàm
create table if not exists public.student_names (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  full_name  text not null check (public.contest_plain_ok(full_name, 2, 80)),
  updated_by uuid,
  updated_at timestamptz not null default now()
);

alter table public.contest_rooms add column if not exists start_at timestamptz;   -- mốc đếm ngược 3–2–1 (giờ server)

alter table public.contest_seats add column if not exists pending_device_id uuid;          -- máy mới chờ giáo viên xác nhận
alter table public.contest_seats add column if not exists pending_device_at timestamptz;

-- B2: thành viên đội (phòng ít thiết bị) gắn tài khoản; phần thi chọn ở đầu mỗi phần ("Ai thi phần này?")
alter table public.contest_team_members add column if not exists user_id uuid references public.profiles(id) on delete set null;
alter table public.contest_team_members alter column part drop not null;
create unique index if not exists contest_team_members_user_key on public.contest_team_members (room_id, user_id)
  where user_id is not null;
-- B2: câu trả lời của phòng ít thiết bị ghi kèm thành viên đang thi phần đó (điểm ghi đúng người)
alter table public.contest_answers add column if not exists member_id uuid references public.contest_team_members(id) on delete set null;

-- Giới hạn thử theo phòng + giáo viên gỡ chặn
alter table public.contest_attempt_log add column if not exists room_id uuid;
alter table public.contest_attempt_log add column if not exists cleared_at timestamptz;
create index if not exists contest_attempt_log_room_idx on public.contest_attempt_log (room_id, at desc) where not ok;

-- B5: bị mời ra → tài khoản bị chặn khỏi phòng này
create table if not exists public.contest_room_bans (
  room_id    uuid not null references public.contest_rooms(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  reason     text,
  created_by uuid,
  created_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

-- B6: bỏ qua người vắng – phòng đủ thiết bị: một chỗ (phần của chỗ đó); phòng ít thiết bị: cả đội ở phần đó
create table if not exists public.contest_skips (
  id         bigint generated always as identity primary key,
  room_id    uuid not null references public.contest_rooms(id) on delete cascade,
  team_id    uuid not null references public.contest_teams(id) on delete cascade,
  seat_id    uuid references public.contest_seats(id) on delete cascade,
  part       smallint not null check (part between 1 and 4),
  reason     text not null check (public.contest_prose_ok(reason, 3, 300)),
  created_by uuid,
  created_at timestamptz not null default now()
);
create unique index if not exists contest_skips_key on public.contest_skips
  (room_id, team_id, part, coalesce(seat_id, '00000000-0000-0000-0000-000000000000'::uuid));

alter table public.student_names     enable row level security;
alter table public.contest_room_bans enable row level security;
alter table public.contest_skips     enable row level security;
revoke all on public.student_names, public.contest_room_bans, public.contest_skips from anon, authenticated;
grant all on public.student_names, public.contest_room_bans, public.contest_skips to service_role;

-- ---------------------------------------------------------------------
-- 3. Giới hạn thử (B4): theo TÀI KHOẢN là chính – không chặn cả lớp dùng chung IP
--    tài khoản: 5 lần sai / 10 phút · phòng: 60 lần sai / 10 phút (chỉ chặn tài khoản đã nhập sai ở phòng đó)
--    · IP: 300 lần sai / 10 phút (chống dò diện rộng). Hết ngưỡng → chờ tới khi lần sai cũ nhất ra khỏi cửa sổ.
-- ---------------------------------------------------------------------
create or replace function public.contest_attempt(p_kind text, p_ok boolean, p_room uuid)
returns void language sql security definer set search_path = '' volatile as $$
  insert into public.contest_attempt_log (user_id, ip, kind, ok, room_id)
  values ((select auth.uid()), public.contest_request_ip(), p_kind, p_ok, p_room);
$$;

create or replace function public.contest_wait_seconds(p_user uuid, p_ip text, p_room uuid)
returns int language plpgsql security definer set search_path = '' stable as $$
declare
  c_win   constant interval := interval '10 minutes';
  v_until timestamptz;
  v_t     timestamptz;
begin
  if p_user is not null then
    select min(x.at) + c_win into v_until
      from (select l.at from public.contest_attempt_log l
             where l.user_id = p_user and not l.ok and l.cleared_at is null and l.at > now() - c_win
             order by l.at desc limit 5) x
    having count(*) >= 5;
  end if;
  if p_room is not null and p_user is not null and exists (
       select 1 from public.contest_attempt_log l
        where l.room_id = p_room and l.user_id = p_user and not l.ok and l.cleared_at is null and l.at > now() - c_win) then
    select min(x.at) + c_win into v_t
      from (select l.at from public.contest_attempt_log l
             where l.room_id = p_room and not l.ok and l.cleared_at is null and l.at > now() - c_win
             order by l.at desc limit 60) x
    having count(*) >= 60;
    v_until := greatest(v_until, v_t);
  end if;
  if p_ip is not null then
    select min(x.at) + c_win into v_t
      from (select l.at from public.contest_attempt_log l
             where l.ip = p_ip and not l.ok and l.cleared_at is null and l.at > now() - c_win
             order by l.at desc limit 300) x
    having count(*) >= 300;
    v_until := greatest(v_until, v_t);
  end if;
  return case when v_until is null or v_until <= now() then 0 else ceil(extract(epoch from v_until - now()))::int end;
end $$;

-- ---------------------------------------------------------------------
-- 4. B1 – họ tên thật học sinh (giáo viên của trường / quản trị quyền "students")
-- ---------------------------------------------------------------------
-- p_rows: [{user_id, full_name}] – full_name trống = xoá họ tên đã lưu
create or replace function public.set_student_full_names(p_school uuid, p_rows jsonb)
returns int language plpgsql security definer set search_path = '' volatile as $$
declare
  v_n   int := 0;
  v_row record;
  v_name text;
begin
  if not public.can_manage_students(p_school) then raise exception 'not allowed' using errcode = '42501'; end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' or jsonb_array_length(p_rows) > 1000 then
    raise exception 'invalid' using errcode = '22023';
  end if;
  for v_row in select * from jsonb_to_recordset(p_rows) as x(user_id uuid, full_name text) loop
    -- SECURITY: chỉ học sinh (tài khoản mã) của đúng trường này
    if not exists (select 1 from public.profiles p where p.id = v_row.user_id and p.school_id = p_school and p.login_code is not null) then
      raise exception 'student_not_in_school' using errcode = '22023';
    end if;
    v_name := nullif(public.clean_text(v_row.full_name), '');
    if v_name is null then
      delete from public.student_names where user_id = v_row.user_id;
    else
      insert into public.student_names (user_id, full_name, updated_by) values (v_row.user_id, v_name, (select auth.uid()))
      on conflict (user_id) do update set full_name = excluded.full_name, updated_by = excluded.updated_by, updated_at = now();
    end if;
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

drop function if exists public.list_school_students(uuid, boolean);
create function public.list_school_students(p_school uuid, p_include_archived boolean default false)
returns table (user_id uuid, login_code text, display_name text, class_name text, school_year text,
               activated boolean, last_sign_in_at timestamptz, created_at timestamptz, archived_at timestamptz, full_name text)
language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.can_manage_students(p_school) then raise exception 'not allowed'; end if;
  return query
    select p.id, p.login_code, p.display_name, p.class_name, p.school_year,
           not p.must_change_password, u.last_sign_in_at, p.created_at, p.archived_at, n.full_name
    from public.profiles p
    join auth.users u on u.id = p.id
    left join public.student_names n on n.user_id = p.id
    where p.school_id = p_school and p.login_code is not null
      and (p_include_archived or p.archived_at is null)
    order by p.school_year desc, p.class_name, p.login_code;
end $$;

-- ---------------------------------------------------------------------
-- 5. Tiện ích phòng
-- ---------------------------------------------------------------------
-- SECURITY: chỉ CHỦ phòng (giáo viên / quản trị tạo phòng) điều hành; phòng người khác như không tồn tại
create or replace function public.contest_room_owned(p_room uuid)
returns public.contest_rooms language plpgsql security definer set search_path = '' stable as $$
declare rm public.contest_rooms;
begin
  perform public.contest_staff_require();
  select * into rm from public.contest_rooms r where r.id = p_room and r.owner_id = (select auth.uid());
  if rm.id is null then raise exception 'contest_room_not_found' using errcode = '22023'; end if;
  return rm;
end $$;

create or replace function public.contest_seat_code_expiry(p_room public.contest_rooms)
returns timestamptz language sql stable set search_path = '' as $$
  -- Mã chỗ: hết hạn sau 12 giờ, không quá hạn của phòng
  select least(now() + interval '12 hours', p_room.expires_at);
$$;

-- Cấp mã mới cho một chỗ (mã cũ mất hiệu lực). Trả về mã gốc – chỉ hiện MỘT lần cho giáo viên.
create or replace function public.contest_seat_new_code(p_seat uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  v_code text;
  rm     public.contest_rooms;
begin
  select r.* into rm from public.contest_rooms r join public.contest_seats s on s.room_id = r.id where s.id = p_seat;
  loop
    v_code := public.contest_random_code(8);
    begin
      update public.contest_seats
         set token_hash = public.contest_hash('seat', v_code), token_expires_at = public.contest_seat_code_expiry(rm)
       where id = p_seat;
      exit;
    exception when unique_violation then
      -- trùng bản băm (gần như không xảy ra) → sinh mã khác
    end;
  end loop;
  return v_code;
end $$;

-- Thông tin học sinh cho GIÁO VIÊN (phòng chờ, danh sách thành viên): mã HS, lớp, họ tên thật, biệt danh
create or replace function public.contest_student_card(p_user uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when p.id is null then null else jsonb_build_object(
    'user_id', p.id, 'login_code', p.login_code, 'class_name', p.class_name, 'display_name', p.display_name,
    'full_name', (select n.full_name from public.student_names n where n.user_id = p.id)) end
  from (select 1) one left join public.profiles p on p.id = p_user;
$$;

-- Điểm đã chốt (câu đã đóng) của một chỗ / một thành viên / một đội
create or replace function public.contest_points_closed(p_seat uuid, p_member uuid default null)
returns int language sql security definer set search_path = '' stable as $$
  select coalesce(sum(a.points), 0)::int from public.contest_answers a
   where a.seat_id = p_seat and (p_member is null or a.member_id = p_member)
     and public.contest_round_closed(a.round_id, a.seat_id);
$$;

-- Cổng sẵn sàng: còn chỗ / đội nào chưa sẵn sàng ở phần hiện tại (và chưa được bỏ qua)?
create or replace function public.contest_gate(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  rm        public.contest_rooms;
  v_missing jsonb;
  v_active  int;
begin
  select * into rm from public.contest_rooms where id = p_room;
  if rm.mode = 'per_student' then
    select coalesce(jsonb_agg(jsonb_build_object('team_id', s.team_id, 'seat_id', s.id, 'slot', s.slot, 'part', s.part,
                                                 'status', s.status, 'ready', s.ready_at is not null)
                              order by t.idx, s.slot), '[]'::jsonb)
      into v_missing
      from public.contest_seats s join public.contest_teams t on t.id = s.team_id
     where s.room_id = p_room
       and not (s.status = 'approved' and s.ready_at is not null and s.part is not null)
       and not exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id = s.id);
    select count(*) into v_active from public.contest_seats s
     where s.room_id = p_room and s.status = 'approved' and s.ready_at is not null
       and not exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id = s.id);
  else
    select coalesce(jsonb_agg(jsonb_build_object('team_id', s.team_id, 'seat_id', s.id, 'part', rm.current_part,
                                                 'status', s.status, 'ready', s.ready_at is not null,
                                                 'member', exists (select 1 from public.contest_team_members m
                                                                    where m.team_id = s.team_id and m.part = rm.current_part))
                              order by t.idx), '[]'::jsonb)
      into v_missing
      from public.contest_seats s join public.contest_teams t on t.id = s.team_id
     where s.room_id = p_room
       and not (s.status = 'approved' and s.ready_at is not null and s.ready_part = rm.current_part
                and exists (select 1 from public.contest_team_members m where m.team_id = s.team_id and m.part = rm.current_part))
       and not exists (select 1 from public.contest_skips k
                        where k.room_id = p_room and k.team_id = s.team_id and k.part = rm.current_part and k.seat_id is null);
    select count(*) into v_active from public.contest_seats s
     where s.room_id = p_room and s.status = 'approved' and s.ready_at is not null and s.ready_part = rm.current_part
       and not exists (select 1 from public.contest_skips k
                        where k.room_id = p_room and k.team_id = s.team_id and k.part = rm.current_part and k.seat_id is null);
  end if;
  return jsonb_build_object('missing', v_missing, 'active', v_active,
                            'can_start', jsonb_array_length(v_missing) = 0 and v_active > 0);
end $$;

-- ---------------------------------------------------------------------
-- 6. Tạo phòng (giáo viên) – từ bộ đề "sẵn sàng" của mình; câu hỏi CHÉP CỐ ĐỊNH vào phòng (B8)
--    p: {set_id, title, mode: per_student|per_team, auto_approve?, rejoin_needs_teacher?, school_id? (quản trị),
--        teams: [{name, color?, members?: [user_id…] (per_team: 1–4 học sinh cùng trường)}] (2–4 đội)}
--    Trả về mã phòng + mã từng chỗ (mã gốc chỉ hiện lần này – mất thì "cấp lại mã").
-- ---------------------------------------------------------------------
create or replace function public.contest_room_create(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  c_colors constant text[] := array['red', 'blue', 'yellow', 'green'];
  v_uid    uuid := (select auth.uid());
  me       public.profiles;
  st       public.contest_sets;
  rm       public.contest_rooms;
  v_school uuid;
  v_mode   text := p ->> 'mode';
  v_teams  jsonb := p -> 'teams';
  v_team   jsonb;
  v_team_id uuid;
  v_seat_id uuid;
  v_codes  jsonb := '[]'::jsonb;
  v_member uuid;
  v_nick   text;
  v_bad    text;
  v_all    uuid[] := '{}';
  v_k      int;
  v_m      int;
begin
  perform public.contest_staff_require();
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'contest_room_invalid' using errcode = '22023'; end if;
  select k into v_bad from jsonb_object_keys(p) k
   where k not in ('set_id', 'title', 'mode', 'auto_approve', 'rejoin_needs_teacher', 'school_id', 'teams') limit 1;
  if v_bad is not null then raise exception 'contest_room_invalid' using errcode = '22023', detail = 'field:' || v_bad; end if;
  if v_mode is null or v_mode not in ('per_student', 'per_team') then raise exception 'contest_room_invalid' using errcode = '22023', detail = 'mode'; end if;
  if v_teams is null or jsonb_typeof(v_teams) <> 'array' or jsonb_array_length(v_teams) not between 2 and 4 then
    raise exception 'contest_room_invalid' using errcode = '22023', detail = 'teams';
  end if;

  select * into me from public.profiles where id = v_uid;
  select * into st from public.contest_sets s where s.id = nullif(p ->> 'set_id', '')::uuid and s.owner_id = v_uid;
  if st.id is null then raise exception 'contest_set_not_found' using errcode = '22023'; end if;
  -- Chỉ bộ đề "sẵn sàng" và còn hợp lệ (đủ 4 phần, câu còn được duyệt)
  if st.status <> 'ready' or cardinality(public.contest_set_problems(st.id)) > 0 then
    raise exception 'contest_set_not_ready' using errcode = '22023';
  end if;

  -- SECURITY: trường của phòng = trường giáo viên quản lý (quản trị: trường chọn, cần quyền quản lý học sinh trường đó)
  if me.role = 'teacher' then
    v_school := me.school_id;
  else
    v_school := nullif(p ->> 'school_id', '')::uuid;
    if v_school is not null and not public.can_manage_students(v_school) then v_school := null; end if;
  end if;
  if v_school is null then raise exception 'contest_no_school' using errcode = '22023'; end if;

  -- Thành viên đội (phòng ít thiết bị): 1–4 học sinh / đội, cùng trường, không trùng giữa các đội
  if v_mode = 'per_team' then
    for v_k in 0 .. jsonb_array_length(v_teams) - 1 loop
      v_team := v_teams -> v_k;
      if jsonb_typeof(v_team -> 'members') <> 'array' or jsonb_array_length(v_team -> 'members') not between 1 and 4 then
        raise exception 'contest_room_invalid' using errcode = '22023', detail = 'members';
      end if;
      for v_m in 0 .. jsonb_array_length(v_team -> 'members') - 1 loop
        v_member := (v_team -> 'members' ->> v_m)::uuid;
        if v_member = any (v_all) then raise exception 'contest_member_duplicate' using errcode = '22023'; end if;
        if not exists (select 1 from public.profiles x where x.id = v_member and x.role = 'student' and x.login_code is not null
                          and x.archived_at is null and x.school_id = v_school) then
          raise exception 'contest_member_not_in_school' using errcode = '22023';
        end if;
        v_all := v_all || v_member;
      end loop;
    end loop;
  end if;

  -- Phòng + mã phòng (6 ký tự, không trùng phòng đang mở)
  loop
    begin
      insert into public.contest_rooms (owner_id, school_id, set_id, title, mode, status, code, auto_approve,
                                        rejoin_needs_teacher, current_part)
      values (v_uid, v_school, st.id, coalesce(public.clean_text(p ->> 'title'), st.title), v_mode, 'lobby',
              public.contest_random_code(6), coalesce((p ->> 'auto_approve')::boolean, false),
              coalesce((p ->> 'rejoin_needs_teacher')::boolean, true), case when v_mode = 'per_team' then 1 end)
      returning * into rm;
      exit;
    exception when unique_violation then
      -- trùng mã phòng đang mở → sinh mã khác
    end;
  end loop;

  -- Câu hỏi: chép từ bộ đề (nội dung + đáp án + căn cứ đúng như kho lúc này, cộng phần chỉnh của giáo viên)
  insert into public.contest_room_items (room_id, part, position, question_id, question_version, kind, scoring, content,
                                         answer, explanation, basis, read_sec, answer_sec, max_points, min_points,
                                         piece_sec, piece_mode)
  select rm.id, i.part, i.position, q.id, (x.pl ->> 'question_version')::int, q.kind, x.pl ->> 'scoring', x.pl -> 'content',
         x.pl -> 'answer', x.pl ->> 'explanation', coalesce(x.pl -> 'basis', '{}'::jsonb), (x.pl ->> 'read_sec')::smallint,
         (x.pl ->> 'answer_sec')::smallint, (x.pl ->> 'max_points')::smallint, (x.pl ->> 'min_points')::smallint,
         (x.pl ->> 'piece_sec')::smallint, x.pl ->> 'piece_mode'
    from public.contest_set_items i
    join public.contest_questions q on q.id = i.question_id
    cross join lateral (select public.contest_apply_overrides(
                                 public.contest_question_payload(q, rm.id::text || i.id::text),
                                 jsonb_strip_nulls(jsonb_build_object('read_sec', i.read_sec, 'answer_sec', i.answer_sec,
                                                                      'max_points', i.max_points, 'min_points', i.min_points,
                                                                      'piece_sec', i.piece_sec, 'piece_mode', i.piece_mode))) as pl) x
   where i.set_id = st.id;

  -- Đội, chỗ ngồi, mã chỗ
  for v_k in 0 .. jsonb_array_length(v_teams) - 1 loop
    v_team := v_teams -> v_k;
    insert into public.contest_teams (room_id, idx, name, color)
    values (rm.id, v_k + 1, public.clean_text(v_team ->> 'name'), coalesce(nullif(v_team ->> 'color', ''), c_colors[v_k + 1]))
    returning id into v_team_id;
    for v_m in 1 .. case when v_mode = 'per_student' then 4 else 1 end loop
      insert into public.contest_seats (room_id, team_id, slot, part)
      values (rm.id, v_team_id, v_m, case when v_mode = 'per_student' then v_m end)
      returning id into v_seat_id;
      v_codes := v_codes || jsonb_build_object('seat_id', v_seat_id, 'team_idx', v_k + 1, 'slot', v_m,
                                               'part', case when v_mode = 'per_student' then v_m end,
                                               'code', public.contest_seat_new_code(v_seat_id));
    end loop;
    if v_mode = 'per_team' then
      for v_m in 0 .. jsonb_array_length(v_team -> 'members') - 1 loop
        v_member := (v_team -> 'members' ->> v_m)::uuid;
        select x.display_name into v_nick from public.profiles x where x.id = v_member;
        if not public.contest_nickname_ok(v_nick) then v_nick := 'Thành viên ' || (v_m + 1); end if;
        insert into public.contest_team_members (room_id, team_id, part, nickname, user_id)
        values (rm.id, v_team_id, null, v_nick, v_member);
      end loop;
    end if;
  end loop;

  perform public.contest_log(rm.id, 'room.create', jsonb_build_object('set', st.id, 'mode', v_mode,
                             'teams', jsonb_array_length(v_teams),
                             'items', (select count(*) from public.contest_room_items where room_id = rm.id)));
  return jsonb_build_object('room_id', rm.id, 'code', rm.code, 'seat_codes', v_codes);
end $$;

-- ---------------------------------------------------------------------
-- 7. Giáo viên xem phòng (phòng chờ, cổng sẵn sàng, bị chặn, máy chiếu)
-- ---------------------------------------------------------------------
create or replace function public.contest_room_list()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_staff_require();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', r.id, 'title', r.title, 'mode', r.mode, 'status', r.status, 'code', r.code, 'created_at', r.created_at,
             'start_at', r.start_at, 'expires_at', r.expires_at,
             'seats', (select count(*) from public.contest_seats s where s.room_id = r.id),
             'approved', (select count(*) from public.contest_seats s where s.room_id = r.id and s.status = 'approved'),
             'pending', (select count(*) from public.contest_seats s where s.room_id = r.id and s.status = 'pending'))
           order by r.created_at desc)
      from public.contest_rooms r where r.owner_id = (select auth.uid())), '[]'::jsonb);
end $$;

create or replace function public.contest_room_get(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare rm public.contest_rooms;
begin
  rm := public.contest_room_owned(p_room);
  return jsonb_build_object(
    'server_now', now(),
    'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'mode', rm.mode, 'status', rm.status, 'code', rm.code,
                               'auto_approve', rm.auto_approve, 'rejoin_needs_teacher', rm.rejoin_needs_teacher,
                               'locked_at', rm.locked_at, 'start_at', rm.start_at, 'current_part', rm.current_part,
                               'expires_at', rm.expires_at, 'created_at', rm.created_at, 'set_id', rm.set_id),
    'items', (select coalesce(jsonb_object_agg(x.part, x.n), '{}'::jsonb)
                from (select i.part, count(*) n from public.contest_room_items i where i.room_id = rm.id group by i.part) x),
    'teams', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', t.id, 'idx', t.idx, 'name', t.name, 'color', t.color,
                'members', (select coalesce(jsonb_agg(jsonb_build_object(
                               'id', m.id, 'part', m.part, 'nickname', m.nickname,
                               'student', public.contest_student_card(m.user_id),
                               'points', (select coalesce(sum(a.points), 0) from public.contest_answers a
                                           where a.member_id = m.id and public.contest_round_closed(a.round_id, a.seat_id)))
                             order by m.part nulls last, m.nickname), '[]'::jsonb)
                              from public.contest_team_members m where m.team_id = t.id))
              order by t.idx), '[]'::jsonb) from public.contest_teams t where t.room_id = rm.id),
    'seats', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', s.id, 'team_id', s.team_id, 'slot', s.slot, 'part', s.part, 'status', s.status, 'nickname', s.nickname,
                'student', public.contest_student_card(s.user_id),
                'claimed_at', s.claimed_at, 'approved_at', s.approved_at,
                'ready', s.ready_at is not null, 'ready_part', s.ready_part, 'last_seen_at', s.last_seen_at,
                'device_pending', s.pending_device_id is not null,
                -- SECURITY: chỉ cho biết còn mã hay không – không trả bản băm
                'code_active', s.token_hash is not null and s.token_expires_at > now(), 'code_expires_at', s.token_expires_at,
                'rejoin_active', s.rejoin_hash is not null and s.rejoin_expires_at > now(),
                'skipped', exists (select 1 from public.contest_skips k where k.room_id = rm.id and k.seat_id = s.id),
                'points', public.contest_points_closed(s.id))
              order by t.idx, s.slot), '[]'::jsonb)
                from public.contest_seats s join public.contest_teams t on t.id = s.team_id where s.room_id = rm.id),
    'skips', (select coalesce(jsonb_agg(jsonb_build_object('team_id', k.team_id, 'seat_id', k.seat_id, 'part', k.part,
                                                           'reason', k.reason, 'created_at', k.created_at) order by k.id), '[]'::jsonb)
                from public.contest_skips k where k.room_id = rm.id),
    'viewers', (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'created_at', v.created_at, 'expires_at', v.expires_at,
                                                             'revoked_at', v.revoked_at) order by v.created_at desc), '[]'::jsonb)
                  from public.contest_viewer_tokens v where v.room_id = rm.id),
    -- Học sinh của trường đang bị tạm chặn vì nhập sai mã (giáo viên gỡ được)
    'blocked', (select coalesce(jsonb_agg(jsonb_build_object('student', public.contest_student_card(b.user_id),
                                                             'wait_seconds', b.w)), '[]'::jsonb)
                  from (select l.user_id, public.contest_wait_seconds(l.user_id, null, rm.id) w
                          from public.contest_attempt_log l join public.profiles pr on pr.id = l.user_id
                         where not l.ok and l.cleared_at is null and l.at > now() - interval '10 minutes'
                           and pr.school_id = rm.school_id
                         group by l.user_id) b
                 where b.w > 0),
    'banned', (select coalesce(jsonb_agg(jsonb_build_object('student', public.contest_student_card(b.user_id), 'reason', b.reason,
                                                            'created_at', b.created_at)), '[]'::jsonb)
                 from public.contest_room_bans b where b.room_id = rm.id),
    'gate', public.contest_gate(rm.id));
end $$;

-- ---------------------------------------------------------------------
-- 8. Giáo viên điều hành (mọi thao tác ghi nhật ký điều hành – B8)
-- ---------------------------------------------------------------------
-- Cấp lại mã chỗ: một chỗ (chưa có người / đã bị từ chối / mời ra) hoặc mọi chỗ còn trống (p_seat null). Phòng đã khoá: không.
create or replace function public.contest_seat_reissue(p_room uuid, p_seat uuid default null)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  rm      public.contest_rooms := public.contest_room_owned(p_room);
  s       record;
  v_codes jsonb := '[]'::jsonb;
begin
  if rm.status <> 'lobby' or rm.locked_at is not null then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  if p_seat is not null and exists (select 1 from public.contest_seats x where x.id = p_seat and x.room_id = rm.id
                                       and x.status in ('pending', 'approved')) then
    raise exception 'contest_seat_in_use' using errcode = '22023';
  end if;
  for s in select x.id, x.slot, x.part, t.idx from public.contest_seats x join public.contest_teams t on t.id = x.team_id
            where x.room_id = rm.id and (x.id = p_seat or (p_seat is null and x.status = 'open'))
              and x.status not in ('pending', 'approved')
            order by t.idx, x.slot loop
    -- Chỗ bị từ chối / mời ra → mở lại cho người khác (tài khoản bị mời ra vẫn bị chặn khỏi phòng)
    update public.contest_seats
       set status = 'open', user_id = null, nickname = null, claimed_at = null, approved_at = null, approved_by = null,
           device_id = null, device_since = null, pending_device_id = null, pending_device_at = null,
           rejoin_hash = null, rejoin_expires_at = null, ready_at = null, ready_part = null, last_seen_at = null
     where id = s.id;
    v_codes := v_codes || jsonb_build_object('seat_id', s.id, 'team_idx', s.idx, 'slot', s.slot, 'part', s.part,
                                             'code', public.contest_seat_new_code(s.id));
  end loop;
  if p_seat is not null and jsonb_array_length(v_codes) = 0 then raise exception 'contest_seat_not_found' using errcode = '22023'; end if;
  perform public.contest_log(rm.id, 'seat.reissue', jsonb_build_object('seats', jsonb_array_length(v_codes), 'seat', p_seat));
  return v_codes;
end $$;

-- Phòng chờ: cho vào / từ chối
create or replace function public.contest_seat_decide(p_room uuid, p_seat uuid, p_approve boolean, p_reason text default null)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  if p_approve then
    update public.contest_seats set status = 'approved', approved_at = now(), approved_by = (select auth.uid())
     where id = p_seat and room_id = rm.id and status = 'pending';
  else
    -- Từ chối: tài khoản không vào phòng; mã đã dùng mất hiệu lực (cấp lại mã để mở chỗ cho người khác)
    update public.contest_seats set status = 'rejected', device_id = null, pending_device_id = null, ready_at = null
     where id = p_seat and room_id = rm.id and status = 'pending';
  end if;
  if not found then raise exception 'contest_seat_not_found' using errcode = '22023'; end if;
  perform public.contest_log(rm.id, case when p_approve then 'seat.approve' else 'seat.reject' end,
                             jsonb_build_object('seat', p_seat), p_reason);
  perform public.contest_notify(rm.id);
end $$;

-- Mời ra khỏi phòng (B5): mã chỗ + mã vào lại mất hiệu lực, tài khoản bị chặn khỏi phòng này. Bắt buộc lý do.
create or replace function public.contest_seat_remove(p_room uuid, p_seat uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  rm     public.contest_rooms := public.contest_room_owned(p_room);
  v_user uuid;
begin
  if not public.contest_prose_ok(p_reason, 3, 300) then raise exception 'contest_reason_required' using errcode = '22023'; end if;
  update public.contest_seats
     set status = 'removed', token_hash = null, token_expires_at = null, rejoin_hash = null, rejoin_expires_at = null,
         device_id = null, pending_device_id = null, pending_device_at = null, ready_at = null
   where id = p_seat and room_id = rm.id and status in ('pending', 'approved')
  returning user_id into v_user;
  if not found then raise exception 'contest_seat_not_found' using errcode = '22023'; end if;
  insert into public.contest_room_bans (room_id, user_id, reason, created_by)
  values (rm.id, v_user, left(public.clean_text(p_reason), 300), (select auth.uid()))
  on conflict (room_id, user_id) do nothing;
  perform public.contest_log(rm.id, 'seat.remove', jsonb_build_object('seat', p_seat), p_reason);
  perform public.contest_notify(rm.id);
end $$;

-- Mã vào lại (đổi máy): 6 ký tự, hết hạn sau 10 phút, dùng 1 lần, chỉ đúng tài khoản đang giữ chỗ dùng được
create or replace function public.contest_seat_rejoin_code(p_room uuid, p_seat uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  rm     public.contest_rooms := public.contest_room_owned(p_room);
  v_code text := public.contest_random_code(6);
begin
  update public.contest_seats
     set rejoin_hash = public.contest_hash('rejoin', v_code), rejoin_expires_at = now() + interval '10 minutes'
   where id = p_seat and room_id = rm.id and status = 'approved';
  if not found then raise exception 'contest_seat_not_found' using errcode = '22023'; end if;
  perform public.contest_log(rm.id, 'seat.rejoin_code', jsonb_build_object('seat', p_seat));
  return v_code;
end $$;

-- Giáo viên xác nhận máy mới → máy cũ bị đẩy ra ("Chỗ của bạn đang được dùng trên thiết bị khác")
create or replace function public.contest_seat_confirm_device(p_room uuid, p_seat uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  update public.contest_seats
     set device_id = pending_device_id, device_since = now(), pending_device_id = null, pending_device_at = null,
         last_seen_at = now()
   where id = p_seat and room_id = rm.id and status = 'approved' and pending_device_id is not null;
  if not found then raise exception 'contest_seat_not_found' using errcode = '22023'; end if;
  perform public.contest_log(rm.id, 'seat.device_switch', jsonb_build_object('seat', p_seat));
  perform public.contest_notify(rm.id);
end $$;

-- Phòng đủ thiết bị: giáo viên xếp phần cho từng chỗ (đổi chỗ với chỗ đang giữ phần đó trong đội)
create or replace function public.contest_seat_set_part(p_room uuid, p_seat uuid, p_part smallint)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  rm  public.contest_rooms := public.contest_room_owned(p_room);
  s   public.contest_seats;
  v_other uuid;
begin
  if rm.mode <> 'per_student' or rm.status <> 'lobby' then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  if p_part is null or p_part not between 1 and 4 then raise exception 'contest_room_invalid' using errcode = '22023'; end if;
  select * into s from public.contest_seats where id = p_seat and room_id = rm.id;
  if s.id is null then raise exception 'contest_seat_not_found' using errcode = '22023'; end if;
  select id into v_other from public.contest_seats where team_id = s.team_id and part = p_part and id <> s.id;
  -- Đổi chỗ: tạm bỏ phần của chỗ kia (ràng buộc unique một phần – một chỗ trong đội); xếp lại thì phải sẵn sàng lại
  update public.contest_seats set part = null, ready_at = null where id = v_other;
  update public.contest_seats set part = p_part, ready_at = null where id = s.id;
  update public.contest_seats set part = s.part where id = v_other;
  perform public.contest_log(rm.id, 'seat.part', jsonb_build_object('seat', p_seat, 'part', p_part, 'swapped_with', v_other));
  perform public.contest_notify(rm.id);
end $$;

-- Phòng ít thiết bị: giáo viên sửa "Ai thi phần này?" (B2). Phần đã có câu trả lời của đội → không đổi được.
create or replace function public.contest_member_set_part(p_room uuid, p_member uuid, p_part smallint)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  rm public.contest_rooms := public.contest_room_owned(p_room);
  m  public.contest_team_members;
begin
  if rm.mode <> 'per_team' or rm.status in ('finished', 'cancelled') then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  if p_part is not null and p_part not between 1 and 4 then raise exception 'contest_room_invalid' using errcode = '22023'; end if;
  select * into m from public.contest_team_members where id = p_member and room_id = rm.id;
  if m.id is null then raise exception 'contest_member_not_found' using errcode = '22023'; end if;
  if exists (select 1 from public.contest_answers a join public.contest_room_items i on i.id = a.item_id
              join public.contest_seats s on s.id = a.seat_id
              where s.team_id = m.team_id and i.part in (p_part, m.part)) then
    raise exception 'contest_part_started' using errcode = '22023';
  end if;
  update public.contest_team_members set part = null where team_id = m.team_id and part = p_part and id <> m.id;
  update public.contest_team_members set part = p_part where id = m.id;
  -- Đổi người thi phần hiện tại → máy đội sẵn sàng lại
  update public.contest_seats set ready_at = null where team_id = m.team_id and ready_part = rm.current_part;
  perform public.contest_log(rm.id, 'member.part', jsonb_build_object('member', p_member, 'part', p_part, 'by', 'teacher'));
  perform public.contest_notify(rm.id);
end $$;

-- Gỡ chặn nhập sai mã cho một học sinh của trường (B4)
create or replace function public.contest_unblock(p_room uuid, p_user uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  if not exists (select 1 from public.profiles x where x.id = p_user and x.school_id = rm.school_id) then
    raise exception 'student_not_in_school' using errcode = '22023';
  end if;
  update public.contest_attempt_log set cleared_at = now()
   where user_id = p_user and not ok and cleared_at is null and at > now() - interval '10 minutes';
  perform public.contest_log(rm.id, 'attempt.unblock', jsonb_build_object('user', p_user));
end $$;

-- Đổi mã phòng (mã cũ hết dùng được)
create or replace function public.contest_room_new_code(p_room uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  rm     public.contest_rooms := public.contest_room_owned(p_room);
  v_code text;
begin
  if rm.status in ('finished', 'cancelled') then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  loop
    v_code := public.contest_random_code(6);
    begin
      update public.contest_rooms set code = v_code where id = rm.id;
      exit;
    exception when unique_violation then
    end;
  end loop;
  perform public.contest_log(rm.id, 'room.new_code', '{}'::jsonb);
  return v_code;
end $$;

-- Mã xem cho máy chiếu (B7): 24 ký tự, mặc định 6 giờ (1–24), huỷ được
create or replace function public.contest_viewer_create(p_room uuid, p_hours int default 6)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  rm     public.contest_rooms := public.contest_room_owned(p_room);
  v_code text := public.contest_random_code(24);
begin
  insert into public.contest_viewer_tokens (room_id, token_hash, created_by, expires_at)
  values (rm.id, public.contest_hash('viewer', v_code), (select auth.uid()),
          now() + make_interval(hours => least(greatest(coalesce(p_hours, 6), 1), 24)));
  perform public.contest_log(rm.id, 'viewer.create', jsonb_build_object('hours', p_hours));
  return v_code;
end $$;

create or replace function public.contest_viewer_revoke(p_room uuid, p_viewer uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  update public.contest_viewer_tokens set revoked_at = now() where id = p_viewer and room_id = rm.id and revoked_at is null;
  if not found then raise exception 'contest_viewer_not_found' using errcode = '22023'; end if;
  perform public.contest_log(rm.id, 'viewer.revoke', jsonb_build_object('viewer', p_viewer));
end $$;

-- Bỏ qua người vắng ở cổng sẵn sàng (B6) – BẮT BUỘC lý do. Đủ thiết bị: chỗ vắng 0 điểm phần của mình;
-- ít thiết bị: cả đội 0 điểm phần hiện tại.
create or replace function public.contest_skip_absent(p_room uuid, p_reason text)
returns int language plpgsql security definer set search_path = '' volatile as $$
declare
  rm  public.contest_rooms := public.contest_room_owned(p_room);
  v_n int := 0;
  g   jsonb;
begin
  if not public.contest_prose_ok(p_reason, 3, 300) then raise exception 'contest_reason_required' using errcode = '22023'; end if;
  if rm.status <> 'lobby' then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  for g in select * from jsonb_array_elements(public.contest_gate(rm.id) -> 'missing') loop
    insert into public.contest_skips (room_id, team_id, seat_id, part, reason, created_by)
    values (rm.id, (g ->> 'team_id')::uuid,
            case when rm.mode = 'per_student' then (g ->> 'seat_id')::uuid end,
            case when rm.mode = 'per_student'
                 then coalesce((g ->> 'part')::smallint, (select x.slot from public.contest_seats x where x.id = (g ->> 'seat_id')::uuid))
                 else rm.current_part end,
            left(public.clean_text(p_reason), 300), (select auth.uid()))
    on conflict do nothing;
    v_n := v_n + 1;
  end loop;
  perform public.contest_log(rm.id, 'gate.skip', jsonb_build_object('count', v_n, 'part', rm.current_part), p_reason);
  perform public.contest_notify(rm.id);
  return v_n;
end $$;

-- Bắt đầu: chỉ khi cổng sẵn sàng đủ (mọi chỗ / đội sẵn sàng hoặc đã bỏ qua có lý do). Phòng KHOÁ (không nhận chỗ mới,
-- kể cả mã chỗ hợp lệ chưa dùng); đếm ngược 3–2–1 tới start_at (giờ server).
create or replace function public.contest_start(p_room uuid)
returns timestamptz language plpgsql security definer set search_path = '' volatile as $$
declare
  rm public.contest_rooms := public.contest_room_owned(p_room);
  g  jsonb;
begin
  if rm.status <> 'lobby' then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  g := public.contest_gate(rm.id);
  if not (g ->> 'can_start')::boolean then raise exception 'contest_gate_not_ready' using errcode = '22023'; end if;
  update public.contest_rooms
     set status = 'running', locked_at = now(), start_at = now() + interval '5 seconds', started_at = now() + interval '5 seconds',
         current_part = coalesce(current_part, 1)
   where id = rm.id
  returning * into rm;
  -- Mã chỗ chưa dùng hết hiệu lực ngay (phòng đã khoá)
  update public.contest_seats set token_hash = null, token_expires_at = null where room_id = rm.id and status = 'open';
  perform public.contest_log(rm.id, 'room.start', jsonb_build_object('start_at', rm.start_at, 'active', g -> 'active'));
  perform public.contest_notify(rm.id, 'start');
  return rm.start_at;
end $$;

create or replace function public.contest_room_cancel(p_room uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  if not public.contest_prose_ok(p_reason, 3, 300) then raise exception 'contest_reason_required' using errcode = '22023'; end if;
  if rm.status in ('finished', 'cancelled') then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  update public.contest_rooms set status = 'cancelled', finished_at = now(), locked_at = coalesce(locked_at, now()) where id = rm.id;
  update public.contest_seats set token_hash = null, token_expires_at = null, rejoin_hash = null where room_id = rm.id;
  update public.contest_viewer_tokens set revoked_at = now() where room_id = rm.id and revoked_at is null;
  perform public.contest_log(rm.id, 'room.cancel', '{}'::jsonb, p_reason);
  perform public.contest_notify(rm.id);
end $$;

-- ---------------------------------------------------------------------
-- 9. Học sinh vào phòng (B1, B3, B4, B6) – trả {ok, error?, wait_seconds?, room_id?}
--    Cần CẢ HAI: tài khoản mã học sinh cùng trường (là ai) + mã chỗ (có mặt trong phòng).
-- ---------------------------------------------------------------------
-- Nhận chỗ: MỘT câu UPDATE có điều kiện – hai yêu cầu cùng lúc chỉ một người được (người sau thấy chỗ đã có người)
create or replace function public.contest_seat_take(p_seat uuid, p_hash text, p_user uuid, p_device uuid, p_nick text, p_auto boolean)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare v_id uuid;
begin
  update public.contest_seats st
     set user_id = p_user, nickname = p_nick, status = case when p_auto then 'approved' else 'pending' end,
         claimed_at = now(), approved_at = case when p_auto then now() end, approved_by = null,
         device_id = p_device, device_since = now(), pending_device_id = null, pending_device_at = null,
         token_hash = null, token_expires_at = null,   -- SECURITY: mã dùng MỘT lần
         ready_at = null, ready_part = null, last_seen_at = now()
   where st.id = p_seat and st.token_hash = p_hash and st.user_id is null and st.status = 'open'
     and st.token_expires_at > now()
     and exists (select 1 from public.contest_rooms r where r.id = st.room_id and r.status = 'lobby' and r.locked_at is null)
  returning st.id into v_id;
  return v_id;
exception when unique_violation then
  return null;   -- tài khoản đã giữ một chỗ khác trong phòng (unique phòng – tài khoản)
end $$;

create or replace function public.contest_join(p_room_code text, p_seat_code text, p_device uuid, p_nickname text default null)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid  uuid := (select auth.uid());
  v_ip   text := public.contest_request_ip();
  me     public.profiles;
  rm     public.contest_rooms;
  s      public.contest_seats;
  mine   public.contest_seats;
  v_wait int;
  v_nick text;
  v_hash text;
  v_id   uuid;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into me from public.profiles where id = v_uid;
  -- SECURITY: chỉ tài khoản mã học sinh do giáo viên cấp
  if me.id is null or me.role <> 'student' or me.login_code is null or me.archived_at is not null then
    return jsonb_build_object('ok', false, 'error', 'not_student');
  end if;
  if p_device is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  v_wait := public.contest_wait_seconds(v_uid, v_ip, null);
  if v_wait > 0 then return jsonb_build_object('ok', false, 'error', 'rate_limited', 'wait_seconds', v_wait); end if;

  select * into rm from public.contest_rooms r
   where r.code = upper(regexp_replace(coalesce(p_room_code, ''), '[[:space:]-]', '', 'g'))
     and r.status in ('lobby', 'running', 'paused');
  if rm.id is null then
    perform public.contest_attempt('room_code', false, null);
    return jsonb_build_object('ok', false, 'error', 'wrong_code');
  end if;
  v_wait := public.contest_wait_seconds(v_uid, v_ip, rm.id);
  if v_wait > 0 then return jsonb_build_object('ok', false, 'error', 'rate_limited', 'wait_seconds', v_wait); end if;
  if exists (select 1 from public.contest_room_bans b where b.room_id = rm.id and b.user_id = v_uid) then
    return jsonb_build_object('ok', false, 'error', 'banned');
  end if;
  -- SECURITY (B1): tài khoản phải thuộc trường của phòng (trường giáo viên quản lý)
  if rm.school_id is null or me.school_id is distinct from rm.school_id then
    perform public.contest_attempt('seat_token', false, rm.id);
    return jsonb_build_object('ok', false, 'error', 'wrong_school');
  end if;

  -- Đã có chỗ trong phòng: cùng máy → vào lại ngay (B5); máy khác → cần mã vào lại
  select * into mine from public.contest_seats x where x.room_id = rm.id and x.user_id = v_uid and x.status in ('pending', 'approved');
  if mine.id is not null then
    if mine.device_id = p_device then return jsonb_build_object('ok', true, 'room_id', rm.id, 'status', mine.status); end if;
    return jsonb_build_object('ok', false, 'error', 'need_rejoin', 'room_id', rm.id);
  end if;
  -- B6: phòng đã bắt đầu → khoá, không nhận chỗ mới (kể cả mã chỗ hợp lệ chưa dùng)
  if rm.status <> 'lobby' or rm.locked_at is not null then
    return jsonb_build_object('ok', false, 'error', 'room_locked');
  end if;

  v_hash := public.contest_hash('seat', p_seat_code);
  select * into s from public.contest_seats x where x.room_id = rm.id and x.token_hash = v_hash and x.token_expires_at > now();
  if s.id is null then
    perform public.contest_attempt('seat_token', false, rm.id);
    -- Mã đã có người dùng (bản băm đã xoá khi nhận chỗ) cũng rơi vào đây: không cho biết mã từng đúng
    return jsonb_build_object('ok', false, 'error', 'wrong_code');
  end if;
  -- B2: máy đội đăng nhập bằng tài khoản một thành viên của đội đó
  if rm.mode = 'per_team' and not exists (select 1 from public.contest_team_members m where m.team_id = s.team_id and m.user_id = v_uid) then
    perform public.contest_attempt('seat_token', false, rm.id);
    return jsonb_build_object('ok', false, 'error', 'not_team_member');
  end if;
  v_nick := coalesce(nullif(btrim(coalesce(p_nickname, '')), ''), me.display_name);
  if not public.contest_nickname_ok(v_nick) then return jsonb_build_object('ok', false, 'error', 'nickname_invalid'); end if;

  v_id := public.contest_seat_take(s.id, v_hash, v_uid, p_device, v_nick, rm.auto_approve);
  if v_id is null then
    perform public.contest_attempt('seat_token', false, rm.id);
    return jsonb_build_object('ok', false, 'error', 'seat_taken');
  end if;
  perform public.contest_attempt('seat_token', true, rm.id);
  perform public.contest_log(rm.id, 'seat.claim', jsonb_build_object('seat', v_id, 'auto', rm.auto_approve));
  perform public.contest_notify(rm.id);
  return jsonb_build_object('ok', true, 'room_id', rm.id, 'status', case when rm.auto_approve then 'approved' else 'pending' end);
end $$;

-- Đổi máy (B5): mã vào lại do giáo viên cấp + đúng tài khoản đang giữ chỗ → máy mới chờ giáo viên xác nhận
create or replace function public.contest_rejoin(p_room_code text, p_rejoin_code text, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid  uuid := (select auth.uid());
  v_ip   text := public.contest_request_ip();
  rm     public.contest_rooms;
  s      public.contest_seats;
  v_wait int;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if p_device is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  v_wait := public.contest_wait_seconds(v_uid, v_ip, null);
  if v_wait > 0 then return jsonb_build_object('ok', false, 'error', 'rate_limited', 'wait_seconds', v_wait); end if;
  select * into rm from public.contest_rooms r
   where r.code = upper(regexp_replace(coalesce(p_room_code, ''), '[[:space:]-]', '', 'g')) and r.status in ('lobby', 'running', 'paused');
  if rm.id is null then
    perform public.contest_attempt('room_code', false, null);
    return jsonb_build_object('ok', false, 'error', 'wrong_code');
  end if;
  if exists (select 1 from public.contest_room_bans b where b.room_id = rm.id and b.user_id = v_uid) then
    return jsonb_build_object('ok', false, 'error', 'banned');
  end if;
  select * into s from public.contest_seats x where x.room_id = rm.id and x.user_id = v_uid and x.status = 'approved';
  if s.id is not null and s.device_id = p_device then return jsonb_build_object('ok', true, 'room_id', rm.id, 'status', 'approved'); end if;
  if s.id is null or s.rejoin_hash is null or s.rejoin_expires_at <= now()
     or s.rejoin_hash <> public.contest_hash('rejoin', p_rejoin_code) then
    perform public.contest_attempt('rejoin_code', false, rm.id);
    return jsonb_build_object('ok', false, 'error', 'wrong_code');
  end if;
  perform public.contest_attempt('rejoin_code', true, rm.id);
  if rm.rejoin_needs_teacher then
    update public.contest_seats set rejoin_hash = null, rejoin_expires_at = null, pending_device_id = p_device, pending_device_at = now()
     where id = s.id;
    perform public.contest_log(rm.id, 'seat.rejoin_request', jsonb_build_object('seat', s.id));
  else
    update public.contest_seats set rejoin_hash = null, rejoin_expires_at = null, device_id = p_device, device_since = now(),
                                    pending_device_id = null, pending_device_at = null, last_seen_at = now()
     where id = s.id;
    perform public.contest_log(rm.id, 'seat.device_switch', jsonb_build_object('seat', s.id, 'by', 'rejoin_code'));
  end if;
  perform public.contest_notify(rm.id);
  return jsonb_build_object('ok', true, 'room_id', rm.id,
                            'status', case when rm.rejoin_needs_teacher then 'device_pending' else 'approved' end);
end $$;

-- ---------------------------------------------------------------------
-- 10. Học sinh trong phòng: trạng thái, nhịp online, sẵn sàng, chọn người thi phần (máy đội), giờ server
-- ---------------------------------------------------------------------
create or replace function public.contest_server_time()
returns timestamptz language sql volatile set search_path = '' as $$
  select clock_timestamp();
$$;

-- Chỗ của chính mình trên ĐÚNG máy này (đã được cho vào)
create or replace function public.contest_my_seat(p_room uuid, p_device uuid)
returns public.contest_seats language plpgsql security definer set search_path = '' stable as $$
declare s public.contest_seats;
begin
  select * into s from public.contest_seats x
   where x.room_id = p_room and x.user_id = (select auth.uid()) and x.status = 'approved';
  if s.id is null or s.device_id is distinct from p_device then raise exception 'not allowed' using errcode = '42501'; end if;
  return s;
end $$;

create or replace function public.contest_my_state(p_room uuid, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_uid   uuid := (select auth.uid());
  rm      public.contest_rooms;
  s       public.contest_seats;
  t       public.contest_teams;
  v_round uuid;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into rm from public.contest_rooms where id = p_room;
  select * into s from public.contest_seats
   where room_id = p_room and user_id = v_uid
   order by (status = 'approved') desc, (status = 'pending') desc, claimed_at desc nulls last
   limit 1;
  -- SECURITY: phòng không tồn tại và "không phải thành viên" trả cùng một kết quả (không dò được phòng)
  if rm.id is null or s.id is null then
    return jsonb_build_object('server_now', now(), 'access', 'none');
  end if;
  if s.status in ('rejected', 'removed') or exists (select 1 from public.contest_room_bans b where b.room_id = rm.id and b.user_id = v_uid) then
    return jsonb_build_object('server_now', now(), 'access', 'removed', 'reason', s.status);
  end if;
  select * into t from public.contest_teams where id = s.team_id;
  if rm.status = 'cancelled' then
    return jsonb_build_object('server_now', now(), 'access', 'cancelled', 'room', jsonb_build_object('title', rm.title));
  end if;
  -- SECURITY: một chỗ – một thiết bị (B5)
  if s.device_id is distinct from p_device then
    if s.pending_device_id = p_device then
      return jsonb_build_object('server_now', now(), 'access', 'device_pending',
                                'room', jsonb_build_object('id', rm.id, 'title', rm.title));
    end if;
    return jsonb_build_object('server_now', now(), 'access', 'other_device',
                              'room', jsonb_build_object('id', rm.id, 'title', rm.title));
  end if;
  if s.status <> 'approved' then
    return jsonb_build_object('server_now', now(), 'access', 'pending',
      'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'status', rm.status, 'mode', rm.mode),
      'team', jsonb_build_object('name', t.name, 'color', t.color),
      'me', jsonb_build_object('nickname', s.nickname, 'slot', s.slot, 'part', s.part));
  end if;

  if rm.mode = 'per_student' then
    select r.id into v_round from public.contest_rounds r
     where r.seat_id = s.id and r.voided_at is null order by r.created_at desc limit 1;
  else
    select r.id into v_round from public.contest_rounds r
     where r.item_id = rm.current_item_id and r.seat_id is null and r.voided_at is null limit 1;
  end if;

  return jsonb_build_object(
    'server_now', now(),
    'access', 'approved',
    'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'mode', rm.mode, 'status', rm.status,
                               'current_part', rm.current_part, 'locked', rm.locked_at is not null, 'start_at', rm.start_at,
                               'paused', exists (select 1 from public.contest_pauses p where p.room_id = rm.id and p.ended_at is null)),
    'team', jsonb_build_object('id', t.id, 'idx', t.idx, 'name', t.name, 'color', t.color),
    'me', jsonb_build_object('seat_id', s.id, 'slot', s.slot, 'part', s.part, 'nickname', s.nickname,
                             'ready_part', s.ready_part, 'ready', s.ready_at is not null,
                             'finished', s.finished_at is not null,
                             'skipped', exists (select 1 from public.contest_skips k where k.room_id = rm.id
                                                 and (k.seat_id = s.id or (k.seat_id is null and k.team_id = s.team_id
                                                                           and k.part = rm.current_part)))),
    -- Đội mình: CHỈ biệt danh (không mã học sinh, không họ tên)
    'roster', case when rm.mode = 'per_team' then
                (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'part', m.part, 'nickname', m.nickname,
                                                              'is_me', coalesce(m.user_id = v_uid, false)) order by m.part nulls last, m.nickname),
                                 '[]'::jsonb)
                   from public.contest_team_members m where m.team_id = t.id)
              else
                (select coalesce(jsonb_agg(jsonb_build_object('slot', x.slot, 'part', x.part, 'nickname', x.nickname,
                                                              'ready', x.ready_at is not null, 'is_me', x.id = s.id) order by x.slot),
                                 '[]'::jsonb)
                   from public.contest_seats x where x.team_id = t.id and x.status = 'approved')
              end,
    'round', public.contest_round_view(v_round, s.id),
    'answered', (select coalesce(jsonb_agg(jsonb_build_object(
                          'item_id', a.item_id, 'part', i.part, 'position', i.position,
                          'closed', public.contest_round_closed(a.round_id, s.id),
                          'is_correct', case when public.contest_round_closed(a.round_id, s.id) then a.is_correct end,
                          'points', case when public.contest_round_closed(a.round_id, s.id) then a.points end)
                        order by i.part, i.position), '[]'::jsonb)
                   from public.contest_answers a join public.contest_room_items i on i.id = a.item_id
                  where a.seat_id = s.id),
    'score', jsonb_build_object(
      'me', public.contest_points_closed(s.id),
      'team', (select coalesce(sum(a.points), 0) from public.contest_answers a
                 join public.contest_seats s2 on s2.id = a.seat_id
                where s2.team_id = t.id and public.contest_round_closed(a.round_id, a.seat_id))));
end $$;

-- Nhịp "đang online" (giáo viên thấy mất kết nối bao lâu)
create or replace function public.contest_heartbeat(p_room uuid, p_device uuid)
returns timestamptz language plpgsql security definer set search_path = '' volatile as $$
begin
  update public.contest_seats set last_seen_at = now()
   where room_id = p_room and user_id = (select auth.uid()) and device_id = p_device and status in ('pending', 'approved');
  return clock_timestamp();
end $$;

-- "Sẵn sàng" (đã tải xong hình / video của phần): đủ thiết bị – cả trận; ít thiết bị – phần hiện tại, cần đã chọn người thi
create or replace function public.contest_ready(p_room uuid, p_device uuid, p_ready boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  s  public.contest_seats := public.contest_my_seat(p_room, p_device);
  rm public.contest_rooms;
begin
  select * into rm from public.contest_rooms where id = p_room;
  if rm.status <> 'lobby' then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  if p_ready then
    if rm.mode = 'per_student' and s.part is null then raise exception 'contest_part_missing' using errcode = '22023'; end if;
    if rm.mode = 'per_team' and not exists (select 1 from public.contest_team_members m
                                             where m.team_id = s.team_id and m.part = rm.current_part) then
      raise exception 'contest_member_missing' using errcode = '22023';
    end if;
    update public.contest_seats set ready_at = now(), ready_part = case when rm.mode = 'per_team' then rm.current_part else 0 end,
                                    last_seen_at = now()
     where id = s.id;
  else
    update public.contest_seats set ready_at = null where id = s.id;
  end if;
  perform public.contest_notify(rm.id);
end $$;

-- Máy đội (phòng ít thiết bị): "Ai thi phần này?" – mỗi thành viên chỉ thi MỘT phần (B2)
create or replace function public.contest_choose_member(p_room uuid, p_device uuid, p_member uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  s  public.contest_seats := public.contest_my_seat(p_room, p_device);
  rm public.contest_rooms;
  m  public.contest_team_members;
begin
  select * into rm from public.contest_rooms where id = p_room;
  if rm.mode <> 'per_team' or rm.status not in ('lobby', 'running', 'paused') then raise exception 'contest_room_locked' using errcode = '22023'; end if;
  select * into m from public.contest_team_members where id = p_member and team_id = s.team_id;
  if m.id is null then raise exception 'contest_member_not_found' using errcode = '22023'; end if;
  if m.part is not null and m.part <> rm.current_part then raise exception 'contest_member_used' using errcode = '22023'; end if;
  -- Phần đã bắt đầu (đội đã có câu trả lời ở phần này) → không đổi người
  if exists (select 1 from public.contest_answers a join public.contest_room_items i on i.id = a.item_id
              where a.seat_id = s.id and i.part = rm.current_part) then
    raise exception 'contest_part_started' using errcode = '22023';
  end if;
  update public.contest_team_members set part = null where team_id = s.team_id and part = rm.current_part and id <> m.id;
  update public.contest_team_members set part = rm.current_part where id = m.id;
  update public.contest_seats set ready_at = null where id = s.id;   -- đổi người → sẵn sàng lại
  perform public.contest_log(rm.id, 'member.part', jsonb_build_object('member', m.id, 'part', rm.current_part, 'by', 'team'));
  perform public.contest_notify(rm.id);
end $$;

-- Hình / video học sinh cần tải trước khi "Sẵn sàng" (Edge Function contest-media cấp đường dẫn ký).
-- SECURITY: chỉ media của phần mình (đủ thiết bị) / phần hiện tại (ít thiết bị); KHÔNG gồm mảnh biển và hình nguyên biển
-- của câu 4 mảnh (mảnh chỉ gửi khi đã mở – contest_round_view).
create or replace function public.contest_room_media_ids(p_room uuid, p_device uuid)
returns uuid[] language plpgsql security definer set search_path = '' stable as $$
declare
  s  public.contest_seats := public.contest_my_seat(p_room, p_device);
  rm public.contest_rooms;
begin
  select * into rm from public.contest_rooms where id = p_room;
  return array(
    select distinct (i.content -> 'media' ->> 'id')::uuid from public.contest_room_items i
     where i.room_id = p_room and i.kind <> 'sign_puzzle' and i.content -> 'media' ->> 'id' is not null
       and i.content -> 'media' ->> 'storage' = 'r2'
       and i.part = case when rm.mode = 'per_student' then s.part else rm.current_part end);
end $$;

-- ---------------------------------------------------------------------
-- 11. Máy chiếu (B7): mã xem riêng – chỉ bảng điểm + biệt danh + tên đội; không đáp án, không thông tin cá nhân
-- ---------------------------------------------------------------------
create or replace function public.contest_viewer_state(p_token text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ip   text := public.contest_request_ip();
  v      public.contest_viewer_tokens;
  rm     public.contest_rooms;
  v_wait int;
begin
  v_wait := public.contest_wait_seconds((select auth.uid()), v_ip, null);
  if v_wait > 0 then return jsonb_build_object('ok', false, 'error', 'rate_limited', 'wait_seconds', v_wait); end if;
  select * into v from public.contest_viewer_tokens x
   where x.token_hash = public.contest_hash('viewer', p_token) and x.revoked_at is null and x.expires_at > now();
  if v.id is null then
    perform public.contest_attempt('viewer_token', false, null);
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;
  select * into rm from public.contest_rooms where id = v.room_id;
  return jsonb_build_object(
    'ok', true, 'server_now', now(), 'expires_at', v.expires_at,
    'room', jsonb_build_object('title', rm.title, 'mode', rm.mode, 'status', rm.status, 'start_at', rm.start_at,
                               'current_part', rm.current_part),
    'teams', (select coalesce(jsonb_agg(jsonb_build_object(
                'idx', t.idx, 'name', t.name, 'color', t.color,
                'score', (select coalesce(sum(a.points), 0) from public.contest_answers a
                            join public.contest_seats s2 on s2.id = a.seat_id
                           where s2.team_id = t.id and public.contest_round_closed(a.round_id, a.seat_id)),
                'players', (select coalesce(jsonb_agg(jsonb_build_object('nickname', s.nickname, 'part', s.part,
                                                                         'ready', s.ready_at is not null) order by s.slot), '[]'::jsonb)
                              from public.contest_seats s where s.team_id = t.id and s.status = 'approved'))
              order by t.idx), '[]'::jsonb) from public.contest_teams t where t.room_id = rm.id));
end $$;

-- ---------------------------------------------------------------------
-- 12. B2 – câu trả lời của phòng ít thiết bị ghi đúng thành viên đang thi phần đó
-- ---------------------------------------------------------------------
create or replace function public.contest_answer_member()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_part smallint;
begin
  if (select r.mode from public.contest_rooms r where r.id = new.room_id) = 'per_team' then
    select i.part into v_part from public.contest_room_items i where i.id = new.item_id;
    if v_part between 1 and 4 then
      select m.id into new.member_id
        from public.contest_team_members m join public.contest_seats s on s.team_id = m.team_id
       where s.id = new.seat_id and m.part = v_part;
      if new.member_id is null then raise exception 'contest_member_missing' using errcode = '22023'; end if;
    end if;
  else
    new.member_id := null;
  end if;
  return new;
end $$;

drop trigger if exists contest_answers_member on public.contest_answers;
create trigger contest_answers_member before insert on public.contest_answers
  for each row execute function public.contest_answer_member();

-- ---------------------------------------------------------------------
-- 13. Dọn dẹp: thêm máy chờ xác nhận
-- ---------------------------------------------------------------------
create or replace function public.contest_cleanup()
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  delete from public.contest_rooms r
   where r.status in ('setup', 'lobby') and r.expires_at < now()
     and not exists (select 1 from public.contest_results x where x.room_id = r.id);
  with expired as (
    update public.contest_rooms set status = 'cancelled', finished_at = now()
     where status in ('running', 'paused') and expires_at < now() - interval '6 hours'
    returning id
  )
  insert into public.contest_events (room_id, action, target)
  select e.id, 'room.expired', '{}'::jsonb from expired e;
  delete from public.contest_rooms r
   where r.status = 'cancelled' and coalesce(r.finished_at, r.updated_at) < now() - interval '7 days'
     and not exists (select 1 from public.contest_results x where x.room_id = r.id);
  update public.contest_seats s
     set token_hash = null, rejoin_hash = null, device_id = null, pending_device_id = null
    from public.contest_rooms r
   where r.id = s.room_id and r.status in ('finished', 'cancelled')
     and (s.token_hash is not null or s.rejoin_hash is not null or s.device_id is not null or s.pending_device_id is not null);
  delete from public.contest_viewer_tokens v where v.expires_at < now() - interval '1 day';
  delete from public.contest_attempt_log where at < now() - interval '1 day';
  delete from public.contest_events where created_at < now() - interval '365 days';
end $$;

-- ---------------------------------------------------------------------
-- 14. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.contest_hash(text, text), public.contest_random_code(int), public.contest_request_ip(),
  public.contest_attempt(text, boolean, uuid), public.contest_wait_seconds(uuid, text, uuid),
  public.set_student_full_names(uuid, jsonb), public.list_school_students(uuid, boolean),
  public.contest_room_owned(uuid), public.contest_seat_code_expiry(public.contest_rooms), public.contest_seat_new_code(uuid),
  public.contest_student_card(uuid), public.contest_points_closed(uuid, uuid), public.contest_gate(uuid),
  public.contest_room_create(jsonb), public.contest_room_list(), public.contest_room_get(uuid),
  public.contest_seat_reissue(uuid, uuid), public.contest_seat_decide(uuid, uuid, boolean, text),
  public.contest_seat_remove(uuid, uuid, text), public.contest_seat_rejoin_code(uuid, uuid),
  public.contest_seat_confirm_device(uuid, uuid), public.contest_seat_set_part(uuid, uuid, smallint),
  public.contest_member_set_part(uuid, uuid, smallint), public.contest_unblock(uuid, uuid), public.contest_room_new_code(uuid),
  public.contest_viewer_create(uuid, int), public.contest_viewer_revoke(uuid, uuid), public.contest_skip_absent(uuid, text),
  public.contest_start(uuid), public.contest_room_cancel(uuid, text),
  public.contest_seat_take(uuid, text, uuid, uuid, text, boolean), public.contest_join(text, text, uuid, text),
  public.contest_rejoin(text, text, uuid), public.contest_server_time(), public.contest_my_seat(uuid, uuid),
  public.contest_my_state(uuid, uuid), public.contest_heartbeat(uuid, uuid), public.contest_ready(uuid, uuid, boolean),
  public.contest_choose_member(uuid, uuid, uuid), public.contest_room_media_ids(uuid, uuid), public.contest_viewer_state(text),
  public.contest_answer_member(), public.contest_cleanup()
  from public, anon, authenticated;

grant execute on function public.set_student_full_names(uuid, jsonb)                 to authenticated;
grant execute on function public.list_school_students(uuid, boolean)                 to authenticated;
grant execute on function public.contest_room_create(jsonb)                          to authenticated;
grant execute on function public.contest_room_list()                                 to authenticated;
grant execute on function public.contest_room_get(uuid)                              to authenticated;
grant execute on function public.contest_seat_reissue(uuid, uuid)                    to authenticated;
grant execute on function public.contest_seat_decide(uuid, uuid, boolean, text)      to authenticated;
grant execute on function public.contest_seat_remove(uuid, uuid, text)               to authenticated;
grant execute on function public.contest_seat_rejoin_code(uuid, uuid)               to authenticated;
grant execute on function public.contest_seat_confirm_device(uuid, uuid)            to authenticated;
grant execute on function public.contest_seat_set_part(uuid, uuid, smallint)        to authenticated;
grant execute on function public.contest_member_set_part(uuid, uuid, smallint)      to authenticated;
grant execute on function public.contest_unblock(uuid, uuid)                        to authenticated;
grant execute on function public.contest_room_new_code(uuid)                        to authenticated;
grant execute on function public.contest_viewer_create(uuid, int)                   to authenticated;
grant execute on function public.contest_viewer_revoke(uuid, uuid)                  to authenticated;
grant execute on function public.contest_skip_absent(uuid, text)                    to authenticated;
grant execute on function public.contest_start(uuid)                                to authenticated;
grant execute on function public.contest_room_cancel(uuid, text)                    to authenticated;
grant execute on function public.contest_join(text, text, uuid, text)               to authenticated;
grant execute on function public.contest_rejoin(text, text, uuid)                   to authenticated;
grant execute on function public.contest_my_state(uuid, uuid)                       to authenticated;
grant execute on function public.contest_heartbeat(uuid, uuid)                      to authenticated;
grant execute on function public.contest_ready(uuid, uuid, boolean)                 to authenticated;
grant execute on function public.contest_choose_member(uuid, uuid, uuid)            to authenticated;
grant execute on function public.contest_room_media_ids(uuid, uuid)                 to authenticated;
-- Máy chiếu không cần đăng nhập; đồng hồ server dùng chung
grant execute on function public.contest_viewer_state(text)                         to anon, authenticated;
grant execute on function public.contest_server_time()                              to anon, authenticated;
-- Ràng buộc / trigger chạy khi service role ghi
grant execute on function public.contest_answer_member()                            to service_role;

commit;

notify pgrst, 'reload schema';
