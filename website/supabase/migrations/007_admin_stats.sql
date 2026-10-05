-- =====================================================================
-- 007 – Thống kê cho dashboard quản trị: tổng quan, lượt chơi theo ngày, điểm theo trường,
--       danh sách lượt chơi (xuất Excel), lỗi hay gặp. Chạy SAU 006. Chạy lại nhiều lần được.
-- SECURITY: chỉ admin (is_admin); chỉ trả biệt danh + lớp của học sinh
--           (KHÔNG email, KHÔNG họ tên in chứng nhận, KHÔNG user_id).
-- Ghi chú: lượt chơi tính theo trường HIỆN TẠI của học sinh.
-- =====================================================================

begin;

-- Số liệu tổng quan (7 ngày gần nhất so với 7 ngày trước đó)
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
  if not public.is_admin() then raise exception 'not admin'; end if;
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
    (select count(*) from public.profiles p where p.role = 'student'),
    (select count(*) from public.profiles p where p.role = 'student' and p.school_id is null),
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

-- Lượt chơi mỗi ngày (giờ Việt Nam), đủ cả ngày không có lượt nào
create or replace function public.admin_daily_attempts(p_days int default 14)
returns table (day date, attempts bigint, players bigint, avg_score numeric)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare
  v_days  int  := least(greatest(coalesce(p_days, 14), 1), 90);
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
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

-- Điểm theo trường (mọi trường, kể cả chưa có lượt chơi); lọc theo tỉnh, màn chơi
drop function if exists public.admin_school_scores(int, smallint);
create or replace function public.admin_school_scores(p_days int default 7, p_province smallint default null,
                                                      p_level text default null)
returns table (school_id uuid, name text, province text, ward text, students bigint, players bigint, attempts bigint,
               avg_score numeric, pass_rate numeric, last_played timestamptz)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare v_days int := least(greatest(coalesce(p_days, 7), 1), 366);
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  return query
  with sc as (
    select s.id as sid, s.name as sname, pv.name as pname, w.name as wname, pv.id as pid
    from public.schools s
    left join public.wards w on w.id = s.ward_id
    left join public.provinces pv on pv.id = w.province_id
    where p_province is null or w.province_id = p_province
  ), mem as (
    select p.school_id as sid, count(*) filter (where p.role = 'student') as n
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

-- Danh sách lượt chơi (mới nhất trước) theo bộ lọc – dùng cho bảng và xuất Excel
create or replace function public.admin_attempts(p_days int default 7, p_province smallint default null,
                                                 p_school uuid default null, p_level text default null,
                                                 p_limit int default 500)
returns table (created_at timestamptz, display_name text, class_name text, school text, province text,
               level_id text, level_title text, score int, max_score int, duration_sec int, mistakes int)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare v_days int := least(greatest(coalesce(p_days, 7), 1), 366);
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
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

-- Lỗi hay gặp theo bộ lọc
create or replace function public.admin_common_mistakes(p_days int default 7, p_province smallint default null,
                                                        p_school uuid default null, p_level text default null)
returns table (code text, times bigint)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
declare v_days int := least(greatest(coalesce(p_days, 7), 1), 366);
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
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

revoke all on function public.admin_overview(), public.admin_daily_attempts(int),
                       public.admin_school_scores(int, smallint, text),
                       public.admin_attempts(int, smallint, uuid, text, int),
                       public.admin_common_mistakes(int, smallint, uuid, text)
  from public, anon, authenticated;
grant execute on function public.admin_overview()                                   to authenticated;
grant execute on function public.admin_daily_attempts(int)                          to authenticated;
grant execute on function public.admin_school_scores(int, smallint, text)           to authenticated;
grant execute on function public.admin_attempts(int, smallint, uuid, text, int)     to authenticated;
grant execute on function public.admin_common_mistakes(int, smallint, uuid, text)   to authenticated;

commit;

notify pgrst, 'reload schema';
