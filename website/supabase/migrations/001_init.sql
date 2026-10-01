-- =====================================================================
-- Edu Game Web – migration khởi tạo
-- Nguyên tắc: RLS bật trên MỌI bảng, mặc định từ chối.
-- Client (anon/authenticated) chỉ ĐỌC dữ liệu của chính mình.
-- Mọi thao tác ghi quan trọng đi qua hàm security definer hoặc Edge Function.
-- =====================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_cron;

-- ---------------------------------------------------------------------
-- 1. BẢNG
-- ---------------------------------------------------------------------

create table public.schools (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 120),
  join_code   text not null unique,               -- SECURITY: không bao giờ lộ ra client
  created_at  timestamptz not null default now()
);

create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  display_name     text not null check (char_length(display_name) between 2 and 24),
  certificate_name text check (char_length(certificate_name) <= 60), -- họ tên in trên chứng nhận, chỉ chủ tài khoản thấy
  school_id        uuid references public.schools(id) on delete set null,
  class_name       text check (char_length(class_name) <= 10),
  role             text not null default 'student' check (role in ('student','teacher','admin')),
  created_at       timestamptz not null default now()
);

create table public.levels (
  id               text primary key,                 -- khớp game/levels/*/config.ts
  title            text not null,
  max_score        int  not null check (max_score > 0),
  min_duration_sec int  not null check (min_duration_sec > 0),
  max_duration_sec int  not null check (max_duration_sec > min_duration_sec),
  sort_order       int  not null default 0,
  is_active        boolean not null default true
);

create table public.game_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles(id) on delete cascade,
  level_id    text not null references public.levels(id),
  started_at  timestamptz not null default now(),
  status      text not null default 'started' check (status in ('started','submitted','rejected','expired'))
);
create index on public.game_sessions (user_id, started_at desc);

create table public.attempts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  level_id     text not null references public.levels(id),
  session_id   uuid not null unique references public.game_sessions(id) on delete cascade,
  score        int  not null check (score >= 0),
  duration_sec int  not null check (duration_sec > 0),
  mistakes     jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now()
);
create index on public.attempts (created_at);
create index on public.attempts (user_id, level_id);

create table public.certificates (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  week_start   date not null,
  total_score  int  not null,
  verify_code  text not null unique default encode(gen_random_bytes(9), 'hex'), -- 72 bit ngẫu nhiên, không đoán được
  issued_at    timestamptz not null default now(),
  unique (user_id, week_start)
);

-- ---------------------------------------------------------------------
-- 2. RLS – bật trên mọi bảng
-- ---------------------------------------------------------------------
alter table public.schools       enable row level security;
alter table public.profiles      enable row level security;
alter table public.levels        enable row level security;
alter table public.game_sessions enable row level security;
alter table public.attempts      enable row level security;
alter table public.certificates  enable row level security;

-- Thu hồi quyền mặc định rồi cấp lại đúng cột cần thiết
revoke all on public.schools, public.profiles, public.levels,
              public.game_sessions, public.attempts, public.certificates
  from anon, authenticated;

-- schools: chỉ được đọc id + name, KHÔNG đọc join_code
grant select (id, name) on public.schools to anon, authenticated;
create policy schools_read on public.schools for select to anon, authenticated using (true);

-- levels: ai cũng đọc màn đang mở
grant select on public.levels to anon, authenticated;
create policy levels_read on public.levels for select to anon, authenticated using (is_active);

-- profiles: đọc / tạo / sửa hồ sơ của chính mình; không được tự đổi role hay school
grant select on public.profiles to authenticated;
grant insert (id, display_name, class_name, certificate_name) on public.profiles to authenticated;
grant update (display_name, class_name, certificate_name) on public.profiles to authenticated;
create policy profiles_read_own   on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_insert_own on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- game_sessions, attempts, certificates: chỉ đọc của mình; ghi qua hàm/Edge Function
grant select on public.game_sessions, public.attempts, public.certificates to authenticated;
create policy sessions_read_own on public.game_sessions for select to authenticated using (user_id = (select auth.uid()));
create policy attempts_read_own on public.attempts      for select to authenticated using (user_id = (select auth.uid()));
create policy certs_read_own    on public.certificates  for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- 3. HÀM (security definer, search_path rỗng, chỉ trả cột an toàn)
-- ---------------------------------------------------------------------

-- Tham gia trường bằng mã
create or replace function public.join_school(p_code text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_school uuid; v_name text;
begin
  if (select auth.uid()) is null then raise exception 'not authenticated'; end if;
  select id, name into v_school, v_name from public.schools where join_code = upper(trim(p_code));
  if v_school is null then raise exception 'invalid code'; end if;
  update public.profiles set school_id = v_school where id = (select auth.uid());
  return v_name;
end $$;

-- Bắt đầu một lượt chơi (server ghi started_at)
create or replace function public.start_session(p_level text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_recent int;
begin
  if (select auth.uid()) is null then raise exception 'not authenticated'; end if;
  if not exists (select 1 from public.levels where id = p_level and is_active) then
    raise exception 'invalid level';
  end if;
  -- SECURITY: giới hạn tần suất – tối đa 30 lượt bắt đầu / 10 phút
  select count(*) into v_recent from public.game_sessions
   where user_id = (select auth.uid()) and started_at > now() - interval '10 minutes';
  if v_recent >= 30 then raise exception 'rate limited'; end if;

  insert into public.game_sessions (user_id, level_id)
  values ((select auth.uid()), p_level) returning id into v_id;
  return v_id;
end $$;

-- Bảng xếp hạng tuần: tổng điểm cao nhất mỗi màn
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
  select rank() over (order by t.total desc), p.display_name, p.class_name, s.name, t.total
  from totals t
  join public.profiles p on p.id = t.user_id
  left join public.schools s on s.id = p.school_id
  where p_school is null or p.school_id = p_school
  order by t.total desc
  limit least(greatest(p_limit, 1), 100);
$$;

-- Tra cứu chứng nhận công khai: che bớt họ tên
create or replace function public.verify_certificate(p_code text)
returns table (masked_name text, school_name text, week_start date, total_score int, issued_at timestamptz)
language sql security definer set search_path = '' stable as $$
  select
    case when p.certificate_name is null then p.display_name
         else regexp_replace(p.certificate_name, '(\S)\S*\s', '\1. ', 'g') end,
    s.name, c.week_start, c.total_score, c.issued_at
  from public.certificates c
  join public.profiles p on p.id = c.user_id
  left join public.schools s on s.id = p.school_id
  where c.verify_code = lower(trim(p_code));
$$;

-- Cấp chứng nhận cho tuần vừa kết thúc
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
  select user_id, v_ws::date, total from passed
  on conflict (user_id, week_start) do nothing;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

-- Quyền gọi hàm
revoke all on function public.join_school(text), public.start_session(text),
                       public.get_weekly_leaderboard(uuid, int), public.verify_certificate(text),
                       public.issue_weekly_certificates() from public, anon, authenticated;
grant execute on function public.join_school(text)                    to authenticated;
grant execute on function public.start_session(text)                  to authenticated;
grant execute on function public.get_weekly_leaderboard(uuid, int)    to anon, authenticated;
grant execute on function public.verify_certificate(text)             to anon, authenticated;
-- issue_weekly_certificates: chỉ cron (postgres) gọi

-- ---------------------------------------------------------------------
-- 4. LỊCH CHẠY (pg_cron chạy theo UTC)
-- Chủ nhật 17:00 UTC = 00:00 thứ Hai giờ Việt Nam
-- ---------------------------------------------------------------------
select cron.schedule('issue-weekly-certificates', '0 17 * * 0',
                     $$select public.issue_weekly_certificates()$$);

-- Đánh dấu phiên bỏ dở quá 1 giờ
select cron.schedule('expire-sessions', '*/30 * * * *',
  $$update public.game_sessions set status = 'expired'
    where status = 'started' and started_at < now() - interval '1 hour'$$);

-- ---------------------------------------------------------------------
-- 5. DỮ LIỆU MẪU
-- ---------------------------------------------------------------------
insert into public.levels (id, title, max_score, min_duration_sec, max_duration_sec, sort_order) values
  ('ghe-tai-xe',   'Ngồi ghế tài xế',     100, 20, 600, 1),
  ('dung-vi-tri',  'Đặt đúng vị trí',     100, 15, 600, 2),
  ('den-truong',   'Đến trường an toàn',  100, 40, 900, 3);
