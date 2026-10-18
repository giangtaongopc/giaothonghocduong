-- =====================================================================
-- 025 – ĐIỂM XẾP HẠNG CỘNG DỒN KIỂU DUOLINGO (đổi luật 18/10/2026 theo người dùng). Chạy SAU 024. Chạy lại nhiều lần được.
--   * Chơi nhanh: MỌI câu trả lời đúng đều cộng ĐỦ điểm – chơi lại câu cũ vẫn được điểm (bỏ luật "chỉ tính lần đầu đúng
--     trong ngày" của 024).
--   * Màn 3D: giữ như 024 – mỗi màn tính điểm cao nhất trong ngày.
--   * GIỮ trần điểm xếp hạng mỗi ngày app_settings.rank_daily_cap (3.000) để chặn cày cả ngày / công cụ tự bấm.
-- Điểm được tính lại TỪ LỊCH SỬ (quick_score_events, attempts) → điểm cũ tự theo luật mới, không mất dữ liệu.
-- =====================================================================

begin;

drop materialized view if exists public.rank_daily;
create materialized view public.rank_daily as
with q as (
  -- Mọi câu trả lời đúng
  select e.user_id, public.vn_date(e.answered_at) as day, e.points
    from public.quick_score_events e
   where e.is_correct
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

-- Điểm thô hôm nay (cùng luật) – báo chạm trần ngay, không chờ làm mới
create or replace function public.rank_today_raw(p_user uuid)
returns int language sql security definer set search_path = '' stable as $$
  select (coalesce((select sum(e.points) from public.quick_score_events e
                     where e.user_id = p_user and e.is_correct and public.vn_date(e.answered_at) = public.vn_date(now())), 0)
        + coalesce((select sum(y.best) from (
             select max(a.score) as best from public.attempts a
              where a.user_id = p_user and public.vn_date(a.created_at) = public.vn_date(now()) group by a.level_id) y), 0))::int
$$;

-- "Đã lưu X điểm" của một lượt Chơi nhanh = tổng điểm các câu đúng của lượt (giới hạn bởi phần trần ngày còn lại)
create or replace function public.quick_saved_points(p_user uuid, p_ref uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when p_user is null then jsonb_build_object('logged_in', false, 'can_save', false)
         else jsonb_build_object(
           'logged_in', true, 'can_save', public.can_save_scores(p_user),
           'points', (select coalesce(sum(e.points), 0) from public.quick_score_events e
                       where e.user_id = p_user and e.ref_id = p_ref and e.is_correct),
           'cap_reached', public.rank_today_raw(p_user) >= public.app_setting_int('rank_daily_cap', 3000)) end
$$;

revoke all on function public.rank_today_raw(uuid), public.quick_saved_points(uuid, uuid) from public, anon, authenticated;

commit;

select public.rank_refresh();

notify pgrst, 'reload schema';
