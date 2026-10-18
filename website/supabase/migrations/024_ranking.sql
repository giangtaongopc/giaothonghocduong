-- =====================================================================
-- 024 – ĐIỂM & BẢNG XẾP HẠNG (GĐ-D, đặc tả Doc/propmptnhiemvuchoinhanh.md mục 5, 6). Chạy SAU 023. Chạy lại nhiều lần được.
--
-- Điểm xếp hạng = CỘNG DỒN theo ngày (giờ Việt Nam), tính lại TỪ LỊCH SỬ mỗi lần làm mới (đổi luật → tính lại được):
--   * Chơi nhanh (quick_score_events): mỗi câu chỉ tính LẦN ĐẦU TRẢ LỜI ĐÚNG TRONG NGÀY.
--   * Màn chơi 3D (attempts): mỗi màn tính điểm CAO NHẤT trong ngày (quyết định 18/10: gộp màn 3D).
--   * Trần điểm xếp hạng mỗi ngày: app_settings.rank_daily_cap (mặc định 3.000 – quyết định 18/10).
--   * Chỉ tài khoản "được lưu điểm" (can_save_scores – migration 022) mới có mặt; rút đồng ý / bị khoá → biến mất.
-- Bảng: NGÀY / TUẦN (thứ Hai) / THÁNG, TOÀN QUỐC + TỈNH. Có khu vực mới có ở bảng tỉnh (tài khoản mã HS: tỉnh của
-- trường). Danh mục 34 tỉnh: migration 005 – nguồn file Excel của nhóm dự án, CẦN ĐỐI CHIẾU VĂN BẢN CHÍNH THỨC.
-- Làm mới: materialized view rank_daily + pg_cron 5 phút / lần (nhẹ cho gói Free).
--
-- SECURITY:
--   * Bảng xếp hạng chỉ trả: hạng, ảnh đại diện có sẵn, biệt danh, tỉnh, điểm. Không email, năm sinh, mã người dùng.
--     Nút "Báo cáo" dùng report_key = băm có pepper (Vault) của mã người dùng – không suy ngược được.
--   * rank_daily (materialized view) KHÔNG cấp quyền cho client (view không có RLS) – chỉ đọc qua hàm.
--   * Báo cáo: phải đăng nhập, giới hạn / ngày, không tự báo cáo mình.
-- =====================================================================

begin;

insert into public.app_settings (key, value) values
  ('rank_daily_cap', '3000'),
  ('rank_reports_per_day', '10'),
  ('rank_burst_events_per_day', '300'),     -- số câu trả lời được ghi / ngày vượt ngưỡng → ghi nhận bất thường
  ('province_source', '"File Excel của nhóm dự án (Doc/vietnam-sap-nhap-phuong-xa-moi.xlsx) – CẦN ĐỐI CHIẾU VĂN BẢN CHÍNH THỨC"')
on conflict (key) do nothing;

create or replace function public.vn_date(p timestamptz)
returns date language sql immutable set search_path = '' as $$
  select (p at time zone 'Asia/Ho_Chi_Minh')::date
$$;

-- ---------------------------------------------------------------------
-- 1. Điểm theo ngày (từ lịch sử)
-- ---------------------------------------------------------------------
drop materialized view if exists public.rank_daily;
create materialized view public.rank_daily as
with q as (
  -- Mỗi câu: lần ĐẦU đúng trong ngày
  select distinct on (e.user_id, public.vn_date(e.answered_at), e.question_id)
         e.user_id, public.vn_date(e.answered_at) as day, e.points
    from public.quick_score_events e
   where e.is_correct
   order by e.user_id, public.vn_date(e.answered_at), e.question_id, e.answered_at, e.id
), lv as (
  -- Mỗi màn 3D: điểm cao nhất trong ngày
  select a.user_id, public.vn_date(a.created_at) as day, max(a.score) as points
    from public.attempts a
   group by a.user_id, public.vn_date(a.created_at), a.level_id
), raw as (
  select user_id, day, points from q union all select user_id, day, points from lv
)
select user_id, day,
       least(sum(points), public.app_setting_int('rank_daily_cap', 3000))::int as points,
       sum(points)::int as raw_points
  from raw
 group by user_id, day;

create unique index rank_daily_key on public.rank_daily (user_id, day);
create index rank_daily_day_idx on public.rank_daily (day);
-- SECURITY: view không có RLS → không cấp quyền gì cho client
revoke all on public.rank_daily from public, anon, authenticated;
grant select on public.rank_daily to service_role;

-- ---------------------------------------------------------------------
-- 2. Báo cáo + bất thường
-- ---------------------------------------------------------------------
create table if not exists public.rank_reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reason      text not null check (reason in ('name', 'cheat', 'other')),
  note        text check (note is null or char_length(note) <= 300),
  status      text not null default 'open' check (status in ('open', 'dismissed', 'actioned')),
  created_at  timestamptz not null default now(),
  handled_by  uuid references public.profiles(id) on delete set null,
  handled_at  timestamptz
);
create unique index if not exists rank_reports_open_key on public.rank_reports (reporter_id, reported_id, reason) where status = 'open';
create index if not exists rank_reports_status_idx on public.rank_reports (status, created_at desc);

create table if not exists public.rank_anomalies (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  day        date not null,
  kind       text not null check (kind in ('cap_reached', 'burst')),
  detail     jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint rank_anomalies_once unique (user_id, day, kind)
);

alter table public.rank_reports   enable row level security;
alter table public.rank_anomalies enable row level security;
revoke all on public.rank_reports, public.rank_anomalies from anon, authenticated;
grant select, insert, update, delete on public.rank_reports, public.rank_anomalies to service_role;

-- ---------------------------------------------------------------------
-- 3. Làm mới (pg_cron) + ghi nhận bất thường
-- ---------------------------------------------------------------------
create or replace function public.rank_refresh()
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_cap int := public.app_setting_int('rank_daily_cap', 3000);
begin
  refresh materialized view concurrently public.rank_daily;
  -- Chạm trần điểm ngày
  insert into public.rank_anomalies (user_id, day, kind, detail)
  select d.user_id, d.day, 'cap_reached', jsonb_build_object('raw_points', d.raw_points, 'cap', v_cap)
    from public.rank_daily d where d.raw_points > v_cap and d.day >= public.vn_date(now()) - 1
  on conflict on constraint rank_anomalies_once do update set detail = excluded.detail;
  -- Số câu trả lời được ghi trong ngày cao bất thường
  insert into public.rank_anomalies (user_id, day, kind, detail)
  select e.user_id, public.vn_date(e.answered_at), 'burst', jsonb_build_object('events', count(*))
    from public.quick_score_events e
   where e.answered_at >= now() - interval '2 days'
   group by e.user_id, public.vn_date(e.answered_at)
  having count(*) > public.app_setting_int('rank_burst_events_per_day', 300)
  on conflict on constraint rank_anomalies_once do update set detail = excluded.detail;
  insert into public.app_settings (key, value) values ('rank_refreshed_at', to_jsonb(now()))
  on conflict (key) do update set value = excluded.value, updated_at = now();
end $$;

select cron.schedule('rank-refresh', '*/5 * * * *', $$select public.rank_refresh()$$);

-- ---------------------------------------------------------------------
-- 4. Bảng xếp hạng
-- ---------------------------------------------------------------------
create or replace function public.rank_period_start(p_period text)
returns date language sql stable set search_path = '' as $$
  select case p_period
    when 'day' then public.vn_date(now())
    when 'week' then date_trunc('week', public.vn_date(now()))::date
    when 'month' then date_trunc('month', public.vn_date(now()))::date end
$$;

-- Khu vực trên bảng tỉnh: tài khoản trường cấp → tỉnh của trường; còn lại → khu vực tự chọn (null → không có ở bảng tỉnh)
create or replace function public.rank_user_province(p_user uuid)
returns smallint language sql security definer set search_path = '' stable as $$
  select case when p.login_code is not null then public.school_province(p.school_id) else p.province_id end
    from public.profiles p where p.id = p_user
$$;

create or replace function public.rank_report_key(p_user uuid)
returns text language sql security definer set search_path = '' stable as $$
  select left(public.contest_hash('rank_report', p_user::text), 32)
$$;

create or replace function public.rank_board(p_period text, p_province smallint default null, p_limit int default 50)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_me uuid := (select auth.uid());
begin
  if p_period not in ('day', 'week', 'month') then raise exception 'rank_invalid' using errcode = '22023'; end if;
  return (
    with t as (
      select d.user_id, sum(d.points)::int as points
        from public.rank_daily d
       where d.day >= public.rank_period_start(p_period) and d.day <= public.vn_date(now())
       group by d.user_id having sum(d.points) > 0),
    e as (
      select t.user_id, t.points, p.display_name, p.avatar_id, public.rank_user_province(p.id) as province_id
        from t join public.profiles p on p.id = t.user_id
       where p.archived_at is null and public.can_save_scores(p.id)),
    f as (select e.* from e where p_province is null or e.province_id = p_province),
    r as (select f.*, rank() over (order by f.points desc)::int as rk from f)
    select jsonb_build_object(
      'period', p_period, 'from', public.rank_period_start(p_period), 'to', public.vn_date(now()),
      'province', (select pv.name from public.provinces pv where pv.id = p_province),
      'refreshed_at', (select s.value #>> '{}' from public.app_settings s where s.key = 'rank_refreshed_at'),
      'total', (select count(*) from r),
      'rows', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'rank', x.rk, 'nickname', x.display_name, 'avatar_id', x.avatar_id,
                 'province', (select pv.name from public.provinces pv where pv.id = x.province_id),
                 'points', x.points, 'report_key', public.rank_report_key(x.user_id), 'me', x.user_id = v_me)
               order by x.rk, x.display_name)
          from (select * from r order by r.rk, r.display_name limit least(greatest(coalesce(p_limit, 50), 1), 100)) x), '[]'::jsonb),
      'me', (select jsonb_build_object('rank', r.rk, 'points', r.points) from r where r.user_id = v_me)));
end $$;

-- Báo cáo một dòng trên bảng xếp hạng (biệt danh không phù hợp / nghi gian lận)
create or replace function public.rank_report(p_key text, p_reason text, p_note text default null)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_me     uuid := public.quick_uid();
  v_target uuid;
begin
  if v_me is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if p_reason not in ('name', 'cheat', 'other') or (p_note is not null and (char_length(p_note) > 300 or not public.text_is_clean(p_note))) then
    raise exception 'rank_invalid' using errcode = '22023';
  end if;
  select d.user_id into v_target from (select distinct x.user_id from public.rank_daily x) d
   where public.rank_report_key(d.user_id) = p_key limit 1;
  if v_target is null then raise exception 'rank_not_found' using errcode = '22023'; end if;
  if v_target = v_me then raise exception 'rank_self' using errcode = '22023'; end if;
  if (select count(*) from public.rank_reports r where r.reporter_id = v_me and r.created_at > now() - interval '1 day')
       >= public.app_setting_int('rank_reports_per_day', 10) then
    raise exception 'rank_rate_limited' using errcode = '22023';
  end if;
  insert into public.rank_reports (reporter_id, reported_id, reason, note)
  values (v_me, v_target, p_reason, nullif(trim(p_note), ''))
  on conflict (reporter_id, reported_id, reason) where status = 'open' do nothing;
  return jsonb_build_object('ok', true);
end $$;

-- Điểm thô hôm nay (cùng luật với rank_daily, tính trực tiếp – dùng để báo chạm trần ngay, không chờ làm mới)
create or replace function public.rank_today_raw(p_user uuid)
returns int language sql security definer set search_path = '' stable as $$
  select (coalesce((select sum(x.points) from (
             select distinct on (e.question_id) e.points from public.quick_score_events e
              where e.user_id = p_user and e.is_correct and public.vn_date(e.answered_at) = public.vn_date(now())
              order by e.question_id, e.answered_at, e.id) x), 0)
        + coalesce((select sum(y.best) from (
             select max(a.score) as best from public.attempts a
              where a.user_id = p_user and public.vn_date(a.created_at) = public.vn_date(now()) group by a.level_id) y), 0))::int
$$;

-- "Đã lưu X điểm" của một lượt Chơi nhanh = điểm XẾP HẠNG thật (chỉ câu lần đầu đúng trong ngày) + báo chạm trần
create or replace function public.quick_saved_points(p_user uuid, p_ref uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when p_user is null then jsonb_build_object('logged_in', false, 'can_save', false)
         else jsonb_build_object(
           'logged_in', true, 'can_save', public.can_save_scores(p_user),
           'points', (select coalesce(sum(e.points), 0) from public.quick_score_events e
                       where e.user_id = p_user and e.ref_id = p_ref and e.is_correct
                         and not exists (select 1 from public.quick_score_events f
                                          where f.user_id = e.user_id and f.question_id = e.question_id and f.is_correct
                                            and public.vn_date(f.answered_at) = public.vn_date(e.answered_at)
                                            and (f.answered_at, f.id) < (e.answered_at, e.id))),
           'cap_reached', public.rank_today_raw(p_user) >= public.app_setting_int('rank_daily_cap', 3000)) end
$$;

-- ---------------------------------------------------------------------
-- 5. Quyền
-- ---------------------------------------------------------------------
revoke all on function public.vn_date(timestamptz), public.rank_refresh(), public.rank_period_start(text),
  public.rank_user_province(uuid), public.rank_report_key(uuid), public.rank_board(text, smallint, int),
  public.rank_report(text, text, text), public.quick_saved_points(uuid, uuid), public.rank_today_raw(uuid)
from public, anon, authenticated;
grant execute on function public.rank_board(text, smallint, int) to anon, authenticated;
grant execute on function public.rank_report(text, text, text) to authenticated;
grant execute on function public.rank_refresh() to service_role;

commit;

-- Lần đầu: có dữ liệu ngay (không chờ pg_cron)
select public.rank_refresh();

notify pgrst, 'reload schema';
