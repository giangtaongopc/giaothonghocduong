-- =====================================================================
-- 002 – An toàn biệt danh, góc thầy cô, "tiến bộ nhiều nhất", dọn dữ liệu
-- Nguyên tắc như 001: hàm security definer + search_path rỗng + chỉ trả cột an toàn.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Chỉ mở các màn ĐÃ hoàn thiện. Khi phát hành màn mới: đặt is_active = true
--    (đồng thời đổi status: "open" trong src/game/levels/<id>/config.ts).
--    Lý do: chứng nhận yêu cầu đạt ≥ 80% ở MỌI màn đang mở.
-- ---------------------------------------------------------------------
update public.levels set is_active = (id = 'dung-vi-tri');

-- ---------------------------------------------------------------------
-- 2. Kiểm tra chữ trong hồ sơ (client đã kiểm tra, server kiểm tra lại)
-- ---------------------------------------------------------------------
-- SECURITY: chặn ký tự HTML/điều khiển trong biệt danh, lớp, họ tên (phòng XSS ở nơi khác hiển thị)
alter table public.profiles
  add constraint profiles_display_name_chars check (display_name !~ '[<>"''&/\\[:cntrl:]]'),
  add constraint profiles_class_name_chars check (class_name is null or class_name !~ '[<>"''&\\[:cntrl:]]'),
  add constraint profiles_certificate_name_chars check (certificate_name is null or certificate_name !~ '[<>"&/\\[:cntrl:]]');

create or replace function public.check_profile_text()
returns trigger language plpgsql set search_path = '' as $$
declare v text := lower(new.display_name);
begin
  -- Danh sách ngắn các từ không phù hợp (khớp src/lib/schemas.ts)
  if v ~ '(địt|đụ|lồn|cặc|buồi|đéo|vcl|vkl|dcm|đcm|dmm|đmm|clgt|cmm|dkm|đkm|fuck|shit|bitch)'
     or v ~ '(^|[[:space:]_])(đm|dm|vl|cl|đĩ|cc)([[:space:]_]|$)' then
    raise exception 'display_name not allowed' using errcode = '22023';
  end if;
  return new;
end $$;

create trigger profiles_check_text
  before insert or update of display_name on public.profiles
  for each row execute function public.check_profile_text();

-- ---------------------------------------------------------------------
-- 3. Góc thầy cô – chỉ role teacher/admin, chỉ trường của mình, chỉ số liệu tổng hợp
-- ---------------------------------------------------------------------

-- Mã tham gia trường (để thầy cô phát cho học sinh)
create or replace function public.get_my_school_join_code()
returns text language sql security definer set search_path = '' stable as $$
  select s.join_code
  from public.schools s
  join public.profiles p on p.school_id = s.id
  where p.id = (select auth.uid()) and p.role in ('teacher', 'admin');
$$;

-- Thống kê tuần này theo lớp
create or replace function public.get_school_class_stats()
returns table (class_name text, students bigint, played bigint, certified_ready bigint, avg_total numeric)
language sql security definer set search_path = '' stable as $$
  with me as (
    select p.school_id from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('teacher', 'admin') and p.school_id is not null
  ), wk as (
    select date_trunc('week', now() at time zone 'Asia/Ho_Chi_Minh') as ws
  ), members as (
    select p.id, p.class_name from public.profiles p join me on p.school_id = me.school_id
    where p.role = 'student'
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

-- Lỗi hay gặp trong N ngày gần đây (tổng hợp, không trả từng học sinh)
create or replace function public.get_school_common_mistakes(p_days int default 7)
returns table (code text, times bigint)
language sql security definer set search_path = '' stable as $$
  with me as (
    select p.school_id from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('teacher', 'admin') and p.school_id is not null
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

-- ---------------------------------------------------------------------
-- 4. "Tiến bộ nhiều nhất tuần" – để em điểm thấp vẫn có động lực
--    Chỉ tính người chơi cả tuần trước và tuần này.
-- ---------------------------------------------------------------------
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
  select p.display_name, p.class_name, s.name, (t.t_now - t.t_last)::bigint
  from totals t
  join public.profiles p on p.id = t.user_id
  left join public.schools s on s.id = p.school_id
  where t.had_last > 0 and t.had_now > 0 and t.t_now > t.t_last
    and (p_school is null or p.school_id = p_school)
  order by 4 desc
  limit least(greatest(p_limit, 1), 20);
$$;

-- Quyền gọi hàm
revoke all on function public.get_my_school_join_code(), public.get_school_class_stats(),
                       public.get_school_common_mistakes(int), public.get_weekly_most_improved(uuid, int),
                       public.check_profile_text()
  from public, anon, authenticated;
grant execute on function public.get_my_school_join_code()          to authenticated;
grant execute on function public.get_school_class_stats()           to authenticated;
grant execute on function public.get_school_common_mistakes(int)    to authenticated;
grant execute on function public.get_weekly_most_improved(uuid, int) to anon, authenticated;

-- ---------------------------------------------------------------------
-- 5. Lưu giữ dữ liệu: dọn phiên bỏ dở / bị từ chối sau 30 ngày (01:15 giờ VN mỗi ngày)
-- ---------------------------------------------------------------------
select cron.schedule('cleanup-sessions', '15 18 * * *',
  $$delete from public.game_sessions
    where status in ('expired', 'rejected') and started_at < now() - interval '30 days'$$);
