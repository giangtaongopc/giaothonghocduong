-- =====================================================================
-- 051 – TÀI KHOẢN DEMO HUY HIỆU (người dùng yêu cầu 05/11/2026): tài khoản quản trị của người dùng ("Giang PCS") đi demo
-- được thấy ĐỦ huy hiệu mà không phải chơi: hạng cao nhất + mọi huy hiệu chủ đề bậc 3, tổng điểm hiển thị là một số lẻ
-- (652.847) cho giống thật.
--   * KHÔNG ghi điểm / bài học / tình huống giả → Bảng xếp hạng, thống kê, kết quả thi không đổi. Chỉ badge_state và
--     badge_topic_state (trang /huy-hieu) đọc bảng badge_demo.
--   * Chỉ có hiệu lực khi tài khoản vẫn là quản trị (profiles.role = 'admin'); bỏ quyền quản trị → tự hết demo.
--   * Tắt demo: delete from public.badge_demo where user_id = '<id>';
-- Chạy SAU 050. Chạy lại nhiều lần được.
--
-- SECURITY: bảng badge_demo bật RLS, không cấp cho client; chỉ thêm / xoá bằng SQL trên máy chủ. Hàm badge_is_demo không
-- cấp cho client.
-- =====================================================================

begin;

create table if not exists public.badge_demo (
  user_id     uuid primary key references public.profiles(id) on delete cascade,
  total       int not null check (total between 1 and 100000000),
  created_at  timestamptz not null default now()
);
alter table public.badge_demo enable row level security;
revoke all on public.badge_demo from anon, authenticated;
grant select, insert, update, delete on public.badge_demo to service_role;

create or replace function public.badge_is_demo(p_user uuid)
returns boolean language sql stable set search_path = '' as $$
  select p_user is not null and exists (
    select 1 from public.badge_demo d join public.profiles p on p.id = d.user_id where d.user_id = p_user and p.role = 'admin')
$$;

-- Tài khoản quản trị "Giang PCS" (chỉ thêm nếu đúng là quản trị)
insert into public.badge_demo (user_id, total)
select p.id, 652847 from public.profiles p where p.id = 'd43379c6-7919-43af-a3e4-1b8c7af61f41' and p.role = 'admin'
on conflict (user_id) do update set total = excluded.total;

-- Huy hiệu chủ đề: demo đạt bậc 3 hết
create or replace function public.badge_topic_state(p_user uuid)
returns jsonb language sql stable set search_path = '' as $$
  with t as (select * from public.badge_topic_list(false)),
  v as (select * from public.badge_topic_values(p_user)),
  x as (
    select t.*, f.thresholds as th, f.certs, f.icon, f.name as family, f.sort as fsort, coalesce(v.v1, 0) as v1, coalesce(v.v2, 0) as v2,
           -- ngưỡng thật của 3 bậc: stage là % số tình huống của chặng (≥ 1)
           case when t.source = 'stage' then array[greatest(1, ceil(t.total * f.thresholds[1] / 100.0)::int),
                                                   greatest(1, ceil(t.total * f.thresholds[2] / 100.0)::int),
                                                   greatest(1, ceil(t.total * f.thresholds[3] / 100.0)::int)]
                else f.thresholds end as need
      from t join public.badge_families f on f.source = t.source left join v on v.source = t.source and v.ref = t.ref
  ),
  y0 as (
    -- số đo so với từng bậc (drill bậc 3 so điểm thi thật); bậc đạt = đạt liên tiếp từ bậc 1
    select x.*, array[x.v1, x.v1, case when x.source = 'drill' then x.v2 else x.v1 end] as h from x
  ),
  y as (
    -- 051: tài khoản demo – mỗi bậc ít nhất bằng ngưỡng (đạt bậc 3 hết), số thật lớn hơn thì giữ số thật
    select y0.*, case when public.badge_is_demo(p_user)
                      then array[greatest(y0.h[1], y0.need[1]), greatest(y0.h[2], y0.need[2]), greatest(y0.h[3], y0.need[3])]
                      else y0.h end as have
      from y0
  ),
  z as (
    select y.*, case when y.have[1] < y.need[1] then 0 when y.have[2] < y.need[2] then 1 when y.have[3] < y.need[3] then 2 else 3 end as lvl from y
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'source', z.source, 'ref', z.ref, 'name', z.name, 'family', z.family, 'icon', z.icon, 'level', z.lvl, 'need', to_jsonb(z.need),
           'have', to_jsonb(z.have), 'total', z.total,
           'certs', (select jsonb_agg(replace(replace(z.certs[i], '{topic}', z.name), '{n}', z.need[i]::text) order by i) from generate_series(1, 3) i))
         order by z.fsort, z.sort, z.name), '[]'::jsonb)
    from z
$$;

-- Hạng tổng: demo lên hạng cao nhất
create or replace function public.badge_state(p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_total   int := coalesce((select sum(d.points) from public.rank_daily d where d.user_id = p_user), 0);
  v_have    jsonb;
  v_cur     public.badge_tiers;
  v_next    public.badge_tiers;
  v_after   public.badge_tiers;
  t         public.badge_tiers;
  v_miss    jsonb;
  v_step    int;
  v_span    numeric;
begin
  v_have := jsonb_build_object(
    'lessons', (select count(*) from public.lesson_done l where l.user_id = p_user),
    'situations', (select count(distinct r.situation_id) from public.sit_results r where r.user_id = p_user and r.outcome = 'safe'),
    'sa_pass', (select count(*) from public.sa_results r
                 where r.user_id = p_user and r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed and r.passed),
    'sa_score', coalesce((select max(r.score) from public.sa_results r
                           where r.user_id = p_user and r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed), 0),
    -- 050: số huy hiệu chủ đề (049) đã đạt bậc 3 – chỉ tính chủ đề đang hiện, nhóm đang bật
    'topics3', (select count(*) from jsonb_array_elements(public.badge_topic_state(p_user)) e where (e ->> 'level')::int = 3));
  -- 051: tài khoản demo – tổng điểm demo + mọi điều kiện ít nhất bằng mức cao nhất các hạng yêu cầu (số thật lớn hơn thì giữ)
  if public.badge_is_demo(p_user) then
    v_total := greatest(v_total, (select d.total from public.badge_demo d where d.user_id = p_user));
    v_have := (select jsonb_object_agg(k, greatest(coalesce((v_have ->> k)::int, 0),
                                                   coalesce((select max((b.req ->> k)::int) from public.badge_tiers b where b.enabled), 0)))
                 from jsonb_object_keys(v_have) k);
  end if;
  -- leo lần lượt từng hạng: đủ điểm + đủ điều kiện mới lên; dừng ở hạng đầu tiên chưa đạt
  for t in select * from public.badge_tiers b where b.enabled order by b.min_points, b.sort loop
    v_miss := coalesce((select jsonb_agg(jsonb_build_object('key', r.key, 'need', r.value::int, 'have', (v_have ->> r.key)::int))
                          from jsonb_each_text(t.req) r where (v_have ->> r.key)::int < r.value::int), '[]'::jsonb);
    if v_total >= t.min_points and jsonb_array_length(v_miss) = 0 then
      v_cur := t;
    else
      v_next := t;
      exit;
    end if;
  end loop;
  -- bậc III → I trong hạng hiện tại: chia đều khoảng điểm tới mốc hạng kế
  if v_cur.code is not null then
    select * into v_after from public.badge_tiers b where b.enabled and (b.min_points, b.sort) > (v_cur.min_points, v_cur.sort)
     order by b.min_points, b.sort limit 1;
    if v_after.code is null or v_cur.steps <= 1 then v_step := 1;
    else
      v_span := greatest(v_after.min_points - v_cur.min_points, 1)::numeric / v_cur.steps;
      v_step := least(v_cur.steps, floor((v_total - v_cur.min_points) / v_span)::int + 1);
    end if;
  end if;
  return jsonb_build_object(
    'total', v_total,
    'have', v_have,
    'tier', case when v_cur.code is null then null else public.badge_json(v_cur) || jsonb_build_object('step', v_step) end,
    'next', case when v_next.code is null then null else public.badge_json(v_next) || jsonb_build_object(
              'points_left', greatest(v_next.min_points - v_total, 0),
              'missing', coalesce((select jsonb_agg(jsonb_build_object('key', r.key, 'need', r.value::int, 'have', (v_have ->> r.key)::int))
                                     from jsonb_each_text(v_next.req) r where (v_have ->> r.key)::int < r.value::int), '[]'::jsonb)) end);
end $$;

revoke all on function public.badge_is_demo(uuid), public.badge_topic_state(uuid), public.badge_state(uuid) from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
