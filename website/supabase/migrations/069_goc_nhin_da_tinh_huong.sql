-- =====================================================================
-- 069 – MÀN "GÓC NHÌN ĐA TÌNH HUỐNG" (/goc-nhin-da-tinh-huong).
--   Chạy SAU 022 (hàm chứng nhận tuần). Chạy lại được.
--   1. Thêm màn chơi goc-nhin-da-tinh-huong vào public.levels (khớp src/game/levels/goc-nhin-da-tinh-huong/config.ts:
--      max_score 100, min_duration_sec 30, max_duration_sec 1800). Điểm nộp qua Edge Function submit-score như các màn khác.
--   2. Cột levels.in_weekly_certificate: màn có tính vào điều kiện CHỨNG NHẬN TUẦN không. Màn mới = false, nên học sinh
--      vẫn nhận chứng nhận khi đạt đủ 3 màn của bản đồ /choi như trước (không bị khó thêm vì có màn mới).
--   3. Thay issue_weekly_certificates (bản 022) – chỉ thêm điều kiện in_weekly_certificate, phần còn lại giữ nguyên.
--   Màn mới tự hiện trong thống kê thầy cô / quản trị và danh sách chủ đề huy hiệu (badge_topic_list đọc mọi màn đang mở).
-- SECURITY: không đổi quyền. create or replace giữ nguyên revoke của 001 (chỉ cron gọi hàm chứng nhận);
--   hàm vẫn security definer + search_path rỗng.
-- =====================================================================

begin;

alter table public.levels add column if not exists in_weekly_certificate boolean not null default true;

insert into public.levels (id, title, max_score, min_duration_sec, max_duration_sec, sort_order, is_active, in_weekly_certificate)
values ('goc-nhin-da-tinh-huong', 'Góc nhìn đa tình huống', 100, 30, 1800, 10, true, false)
on conflict (id) do update
  set title = excluded.title,
      max_score = excluded.max_score,
      min_duration_sec = excluded.min_duration_sec,
      max_duration_sec = excluded.max_duration_sec,
      sort_order = excluded.sort_order,
      is_active = excluded.is_active,
      in_weekly_certificate = excluded.in_weekly_certificate;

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
    from best b join public.levels l on l.id = b.level_id and l.is_active and l.in_weekly_certificate
    where b.best >= ceil(l.max_score * 0.8)
    group by b.user_id
    having count(*) = (select count(*) from public.levels where is_active and in_weekly_certificate)
  )
  insert into public.certificates (user_id, week_start, total_score)
  select user_id, v_ws::date, total from passed where public.can_save_scores(user_id)
  on conflict (user_id, week_start) do nothing;
  get diagnostics v_count = row_count;
  return v_count;
end $$;

commit;
