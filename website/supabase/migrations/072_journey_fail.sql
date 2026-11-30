-- "Hành trình đến trường" GĐ3 (vùng mù xe lớn): lượt THUA (va chạm xe đang chạy / đứng quá lâu trong vùng mù xe lớn
-- đang rẽ) cũng được lưu với arrived = false (journey_run_save đã nhận sẵn từ 070/071 – không đổi).
-- Sửa thống kê của học sinh: "đúng giờ" và "an toàn cao nhất" chỉ tính lượt đã tới trường; thêm số lượt chưa tới nơi.
-- Giữ security definer + search_path rỗng + quyền như 070 (chỉ authenticated).

create or replace function public.journey_my_runs(p_limit int default 30)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then null else jsonb_build_object(
    'total', (select count(*) from public.journey_runs r where r.user_id = (select auth.uid())),
    'failed', (select count(*) from public.journey_runs r where r.user_id = (select auth.uid()) and not r.arrived),
    'on_time', (select count(*) from public.journey_runs r where r.user_id = (select auth.uid()) and r.arrived and not r.late),
    'best', (select max(r.safety_score) from public.journey_runs r where r.user_id = (select auth.uid()) and r.arrived),
    'top_mistakes', coalesce((select jsonb_agg(jsonb_build_object('code', x.code, 'times', x.n) order by x.n desc)
                                from (select m ->> 'code' as code, count(*) as n
                                        from public.journey_runs r, jsonb_array_elements(r.mistakes) m
                                       where r.user_id = (select auth.uid())
                                       group by 1 order by 2 desc limit 5) x), '[]'::jsonb),
    'runs', coalesce((select jsonb_agg(to_jsonb(x) - 'user_id' order by x.created_at desc)
                        from (select * from public.journey_runs r where r.user_id = (select auth.uid())
                               order by r.created_at desc limit least(greatest(coalesce(p_limit, 30), 1), 100)) x), '[]'::jsonb))
  end
$$;

revoke all on function public.journey_my_runs(int) from public, anon, authenticated;
grant execute on function public.journey_my_runs(int) to authenticated;
