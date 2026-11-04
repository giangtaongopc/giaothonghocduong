-- =====================================================================
-- 048 – HUY HIỆU THEO ĐIỂM TÍCH LŨY + ĐIỂM SA HÌNH + BÀI HỌC LƯU Ở MÁY CHỦ (người dùng chốt 05/11/2026).
--   1. Điểm xếp hạng mỗi ngày (rank_daily, vẫn trần rank_daily_cap 3.000/ngày) thêm 2 nguồn / đổi 1 nguồn:
--        * Màn chơi 3D: điểm 0–100 × level_points_mult (10) → ngang một câu đúng Chơi nhanh (500–1.000).
--        * Thi mô phỏng Sa hình A1 (cả bài, chế độ thi, chạy hết bài, ĐẠT): lấy lần cao nhất trong ngày:
--            rớt (< 80) = 0 · 80–89 = 1.000 · 90–94 = 1.500 · 95–99 = 2.000 · 100 = 3.000 (app_settings.sa_points sửa được).
--      Điểm tính lại TỪ LỊCH SỬ → điểm cũ tự theo luật mới.
--   2. Bài học đã xong lưu ở máy chủ (lesson_done): máy chủ chấm lại câu hỏi cuối bài (đáp án sinh từ src/content/lessons.ts,
--      test so khớp), đúng ≥ một nửa mới ghi. Trước đây chỉ lưu trong trình duyệt → không dùng làm điều kiện huy hiệu được.
--   3. Hạng huy hiệu (badge_tiers): Đồng → Bạc → Vàng → Bạch kim → Kim cương → Huyền thoại theo TỔNG điểm tích lũy (không
--      bao giờ tụt), mỗi hạng 3 bậc III → II → I; từ Vàng cần thêm điều kiện kiến thức (req). Tên, mốc, dòng chứng nhận,
--      màu, biểu tượng sửa ở /admin/huy-hieu (quyền "scores" + 2 lớp).
-- Chạy SAU 047. Chạy lại nhiều lần được (giữ nguyên các hạng quản trị đã sửa).
--
-- SECURITY: bảng mới bật RLS, không cấp cho client; đọc / ghi qua hàm security definer. Huy hiệu của em chỉ trả về cho chính em
-- (badge_me); danh mục hạng công khai (badge_catalog) không có dữ liệu người dùng.
-- =====================================================================

begin;

insert into public.app_settings (key, value) values
  ('level_points_mult', '10'),
  ('sa_points', '{"80": 1000, "90": 1500, "95": 2000, "100": 3000}')
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- 1. Điểm Sa hình + điểm xếp hạng mỗi ngày
-- ---------------------------------------------------------------------
-- Mức điểm theo điểm thi: app_settings.sa_points = {"80": …, "90": …, "95": …, "100": …}
create or replace function public.sa_points_table()
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('80', 1000, '90', 1500, '95', 2000, '100', 3000)
         || coalesce((select s.value from public.app_settings s where s.key = 'sa_points' and jsonb_typeof(s.value) = 'object'), '{}'::jsonb)
$$;

create or replace function public.sa_points(p_score int)
returns int language sql stable set search_path = '' as $$
  select case
    when p_score is null or p_score < 80 then 0
    when p_score >= 100 then (t ->> '100')::int
    when p_score >= 95 then (t ->> '95')::int
    when p_score >= 90 then (t ->> '90')::int
    else (t ->> '80')::int end
    from (select public.sa_points_table() as t) x
$$;

drop materialized view if exists public.rank_daily;
create materialized view public.rank_daily as
with q as (
  -- Mọi câu trả lời đúng
  select e.user_id, public.vn_date(e.answered_at) as day, e.points
    from public.quick_score_events e
   where e.is_correct
), lv as (
  -- Mỗi màn 3D: điểm cao nhất trong ngày × hệ số
  select a.user_id, public.vn_date(a.created_at) as day, max(a.score) * public.app_setting_int('level_points_mult', 10) as points
    from public.attempts a
   group by a.user_id, public.vn_date(a.created_at), a.level_id
), sa as (
  -- Thi mô phỏng Sa hình A1: lần ĐẠT cao nhất trong ngày
  select r.user_id, public.vn_date(r.created_at) as day, public.sa_points(max(r.score)) as points
    from public.sa_results r
   where r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed and r.passed
   group by r.user_id, public.vn_date(r.created_at)
), raw as (
  select user_id, day, points from q union all select user_id, day, points from lv union all select user_id, day, points from sa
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

create or replace function public.rank_today_raw(p_user uuid)
returns int language sql security definer set search_path = '' stable as $$
  select (coalesce((select sum(e.points) from public.quick_score_events e
                     where e.user_id = p_user and e.is_correct and public.vn_date(e.answered_at) = public.vn_date(now())), 0)
        + coalesce((select sum(y.best) * public.app_setting_int('level_points_mult', 10) from (
             select max(a.score) as best from public.attempts a
              where a.user_id = p_user and public.vn_date(a.created_at) = public.vn_date(now()) group by a.level_id) y), 0)
        + public.sa_points((select max(r.score) from public.sa_results r
                             where r.user_id = p_user and r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed and r.passed
                               and public.vn_date(r.created_at) = public.vn_date(now()))))::int
$$;
revoke all on function public.rank_today_raw(uuid) from public, anon, authenticated;

-- ---------------------------------------------------------------------
-- 2. Bài học đã xong (chấm lại ở máy chủ)
-- ---------------------------------------------------------------------
create table if not exists public.lesson_done (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  slug     text not null check (slug ~ '^[a-z0-9-]{3,60}$'),
  correct  smallint not null,
  total    smallint not null,
  done_at  timestamptz not null default now(),
  primary key (user_id, slug)
);
alter table public.lesson_done enable row level security;
revoke all on public.lesson_done from anon, authenticated;
grant select, insert, update, delete on public.lesson_done to service_role;

-- Đáp án câu hỏi cuối bài (chỉ số phương án đúng, theo thứ tự câu) – sinh từ src/content/lessons.ts (npm run badge:lessons)
-- LK:BEGIN
create or replace function public.lesson_keys() returns jsonb language sql immutable set search_path = '' as $f$ select $k${"bien-bao-quanh-truong":[1,1,2],"xe-dap-dien-xe-may-dien":[1,1],"mu-bao-hiem":[1,1],"di-dung-lan":[2,1],"qua-giao-lo":[1,1],"diem-mu-xe-lon":[2,1,2,1,1,2]}$k$::jsonb $f$;
-- LK:END

-- Nộp bài: p_picks = phương án em chọn cho từng câu (0, 1, 2…). Đúng ≥ một nửa → ghi đã xong (giữ lần đúng nhiều nhất).
create or replace function public.lesson_submit(p_slug text, p_picks int[])
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid   uuid := (select auth.uid());
  v_keys  jsonb := public.lesson_keys() -> p_slug;
  v_n     int;
  v_ok    int := 0;
begin
  if v_keys is null or p_picks is null or coalesce(array_length(p_picks, 1), 0) <> jsonb_array_length(v_keys) then
    raise exception 'lesson_invalid' using errcode = '22023';
  end if;
  v_n := jsonb_array_length(v_keys);
  for i in 1 .. v_n loop
    if p_picks[i] = (v_keys ->> (i - 1))::int then v_ok := v_ok + 1; end if;
  end loop;
  if v_uid is null then return jsonb_build_object('saved', false, 'reason', 'guest', 'correct', v_ok, 'total', v_n); end if;
  if not public.can_save_scores(v_uid) then return jsonb_build_object('saved', false, 'reason', 'not_allowed', 'correct', v_ok, 'total', v_n); end if;
  if v_ok * 2 < v_n then return jsonb_build_object('saved', false, 'reason', 'not_passed', 'correct', v_ok, 'total', v_n); end if;
  insert into public.lesson_done (user_id, slug, correct, total) values (v_uid, p_slug, v_ok, v_n)
  on conflict (user_id, slug) do update set correct = greatest(public.lesson_done.correct, excluded.correct), total = excluded.total;
  return jsonb_build_object('saved', true, 'correct', v_ok, 'total', v_n);
end $$;

create or replace function public.lesson_my_done()
returns text[] language sql security definer set search_path = '' stable as $$
  select coalesce(array_agg(d.slug order by d.done_at), '{}') from public.lesson_done d where d.user_id = (select auth.uid())
$$;

-- ---------------------------------------------------------------------
-- 3. Hạng huy hiệu
-- ---------------------------------------------------------------------
create table if not exists public.badge_tiers (
  code        text primary key check (code ~ '^[a-z0-9-]{2,30}$'),
  sort        smallint not null,
  name        text not null check (char_length(name) between 1 and 40),
  min_points  int not null check (min_points between 0 and 100000000),
  steps       smallint not null default 3 check (steps between 1 and 5),
  cert_text   text not null check (char_length(cert_text) between 1 and 160),
  -- điều kiện kiến thức: lessons (số bài đã xong), situations (số tình huống 3D đã chọn an toàn), sa_pass (số lần đạt thi
  -- mô phỏng Sa hình), sa_score (điểm thi Sa hình cao nhất phải đạt)
  req         jsonb not null default '{}'::jsonb,
  -- màu: base (thân khiên), light (ánh sáng), dark (bóng tối), rim (viền), text (chữ), glow (hào quang)
  colors      jsonb not null,
  icon        text not null default 'shield',
  enabled     boolean not null default true,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) on delete set null
);
alter table public.badge_tiers enable row level security;
revoke all on public.badge_tiers from anon, authenticated;
grant select, insert, update, delete on public.badge_tiers to service_role;

-- Bộ hạng mặc định (dùng để gieo lần đầu và nút "Khôi phục mặc định")
create or replace function public.badge_defaults()
returns jsonb language sql immutable set search_path = '' as $$
  select $d$[
    {"code":"dong","sort":1,"name":"Đồng","min_points":5000,"steps":3,"icon":"star",
     "cert_text":"Chứng nhận bước đầu học an toàn giao thông","req":{},
     "colors":{"base":"#B87333","light":"#F0B98A","dark":"#6E3B12","rim":"#F7D3B0","text":"#FFFFFF","glow":"#FFB37A"}},
    {"code":"bac","sort":2,"name":"Bạc","min_points":20000,"steps":3,"icon":"star",
     "cert_text":"Chứng nhận chăm chỉ luyện tập an toàn giao thông","req":{},
     "colors":{"base":"#9AA6B6","light":"#F2F5F9","dark":"#4E5968","rim":"#FFFFFF","text":"#1F2A44","glow":"#DDE6F2"}},
    {"code":"vang","sort":3,"name":"Vàng","min_points":60000,"steps":3,"icon":"book",
     "cert_text":"Chứng nhận hoàn thành 6 bài học an toàn giao thông","req":{"lessons":6},
     "colors":{"base":"#E9A800","light":"#FFE58A","dark":"#8A5A00","rim":"#FFF4C2","text":"#3B2A00","glow":"#FFD84D"}},
    {"code":"bach-kim","sort":4,"name":"Bạch kim","min_points":150000,"steps":3,"icon":"road",
     "cert_text":"Chứng nhận xử lý an toàn các tình huống trên đường","req":{"lessons":6,"situations":20},
     "colors":{"base":"#5FC3CE","light":"#E6FBFF","dark":"#23707B","rim":"#FFFFFF","text":"#0E3036","glow":"#A6F1FF"}},
    {"code":"kim-cuong","sort":5,"name":"Kim cương","min_points":300000,"steps":3,"icon":"diamond",
     "cert_text":"Chứng nhận vượt qua thi mô phỏng sa hình A1","req":{"lessons":6,"situations":20,"sa_pass":1},
     "colors":{"base":"#3F6FF2","light":"#B9D3FF","dark":"#1A2A85","rim":"#E5F0FF","text":"#FFFFFF","glow":"#8FB8FF"}},
    {"code":"huyen-thoai","sort":6,"name":"Huyền thoại","min_points":600000,"steps":1,"icon":"crown",
     "cert_text":"Chứng nhận gương mẫu an toàn giao thông","req":{"lessons":6,"situations":20,"sa_pass":1,"sa_score":100},
     "colors":{"base":"#8E2DE2","light":"#FF9BDE","dark":"#3A0B6B","rim":"#FFD36E","text":"#FFFFFF","glow":"#FF7AD9"}}
  ]$d$::jsonb
$$;

-- Kiểm một hạng gửi lên (lỗi badge_invalid:<trường>)
create or replace function public.badge_check(p jsonb)
returns void language plpgsql immutable set search_path = '' as $$
declare k text; v_max int;
begin
  if jsonb_typeof(p) <> 'object' then raise exception 'badge_invalid:data' using errcode = '22023'; end if;
  if coalesce(p ->> 'code', '') !~ '^[a-z0-9-]{2,30}$' then raise exception 'badge_invalid:code' using errcode = '22023'; end if;
  if char_length(btrim(coalesce(p ->> 'name', ''))) not between 1 and 40 then raise exception 'badge_invalid:name' using errcode = '22023'; end if;
  if char_length(btrim(coalesce(p ->> 'cert_text', ''))) not between 1 and 160 then raise exception 'badge_invalid:cert_text' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'min_points') <> 'number' or (p ->> 'min_points')::numeric not between 0 and 100000000
     or (p ->> 'min_points')::numeric <> floor((p ->> 'min_points')::numeric) then raise exception 'badge_invalid:min_points' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'steps') <> 'number' or (p ->> 'steps')::numeric not in (1, 2, 3, 4, 5) then raise exception 'badge_invalid:steps' using errcode = '22023'; end if;
  if coalesce(p ->> 'icon', '') not in ('shield', 'star', 'book', 'road', 'diamond', 'crown', 'helmet', 'trophy') then
    raise exception 'badge_invalid:icon' using errcode = '22023';
  end if;
  if jsonb_typeof(p -> 'colors') <> 'object' then raise exception 'badge_invalid:colors' using errcode = '22023'; end if;
  foreach k in array array['base', 'light', 'dark', 'rim', 'text', 'glow'] loop
    if coalesce(p -> 'colors' ->> k, '') !~ '^#[0-9A-Fa-f]{6}$' then raise exception 'badge_invalid:color_%', k using errcode = '22023'; end if;
  end loop;
  if (select count(*) from jsonb_object_keys(p -> 'colors')) <> 6 then raise exception 'badge_invalid:colors' using errcode = '22023'; end if;
  if jsonb_typeof(coalesce(p -> 'req', '{}'::jsonb)) <> 'object' then raise exception 'badge_invalid:req' using errcode = '22023'; end if;
  for k in select jsonb_object_keys(coalesce(p -> 'req', '{}'::jsonb)) loop
    if k not in ('lessons', 'situations', 'sa_pass', 'sa_score') then raise exception 'badge_invalid:req' using errcode = '22023'; end if;
    v_max := case k when 'sa_score' then 100 else 1000 end;   -- tính trước: "then" của case trong điều kiện IF làm PL/pgSQL cắt sai
    if jsonb_typeof(p -> 'req' -> k) <> 'number' or (p -> 'req' ->> k)::numeric not between 0 and v_max
       or (p -> 'req' ->> k)::numeric <> floor((p -> 'req' ->> k)::numeric) then
      raise exception 'badge_invalid:req_%', k using errcode = '22023';
    end if;
  end loop;
end $$;

insert into public.badge_tiers (code, sort, name, min_points, steps, cert_text, req, colors, icon)
select d ->> 'code', (d ->> 'sort')::smallint, d ->> 'name', (d ->> 'min_points')::int, (d ->> 'steps')::smallint, d ->> 'cert_text', d -> 'req',
       d -> 'colors', d ->> 'icon'
  from jsonb_array_elements(public.badge_defaults()) d
on conflict (code) do nothing;

-- Một hạng → jsonb gửi xuống máy (không có updated_by)
create or replace function public.badge_json(t public.badge_tiers)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('code', t.code, 'sort', t.sort, 'name', t.name, 'min_points', t.min_points, 'steps', t.steps,
                            'cert_text', t.cert_text, 'req', t.req, 'colors', t.colors, 'icon', t.icon, 'enabled', t.enabled)
$$;

-- Danh mục hạng đang bật (công khai – không có dữ liệu người dùng)
create or replace function public.badge_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(public.badge_json(t) order by t.min_points, t.sort), '[]'::jsonb) from public.badge_tiers t where t.enabled
$$;

-- Cách tính điểm đang dùng (công khai – để trang Huy hiệu ghi đúng số khi quản trị sửa)
create or replace function public.badge_rules()
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object('sa_points', public.sa_points_table(), 'level_points_mult', public.app_setting_int('level_points_mult', 10),
                            'daily_cap', public.app_setting_int('rank_daily_cap', 3000))
$$;

-- Huy hiệu của một người: tổng điểm tích lũy, tiến độ điều kiện, hạng + bậc hiện tại, hạng kế tiếp còn thiếu gì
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
                           where r.user_id = p_user and r.drill = 'ca-bai' and r.assist_level = 'thi' and r.completed), 0));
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

-- Huy hiệu của chính em (kèm tên hiển thị để in lên khiên)
create or replace function public.badge_me()
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then null else
    public.badge_state((select auth.uid())) || jsonb_build_object('name', (select p.display_name from public.profiles p where p.id = (select auth.uid())))
  end
$$;

-- Quản trị (quyền "scores" + 2 lớp)
create or replace function public.admin_badge_list()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['scores']);
  return jsonb_build_object(
    'tiers', coalesce((select jsonb_agg(public.badge_json(t) || jsonb_build_object('updated_at', t.updated_at,
                         'updated_by_name', (select p.display_name from public.profiles p where p.id = t.updated_by)) order by t.min_points, t.sort)
                         from public.badge_tiers t), '[]'::jsonb),
    'defaults', public.badge_defaults(),
    'sa_points', public.sa_points_table(),
    'level_points_mult', public.app_setting_int('level_points_mult', 10),
    'daily_cap', public.app_setting_int('rank_daily_cap', 3000));
end $$;

-- Lưu một hạng (thêm mới hoặc sửa theo mã)
create or replace function public.admin_badge_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare v_uid uuid := (select auth.uid()); v_sort smallint;
begin
  perform public.contest_require(array['scores']);
  perform public.badge_check(p);
  v_sort := coalesce((select b.sort from public.badge_tiers b where b.code = p ->> 'code'),
                     (select coalesce(max(b.sort), 0) + 1 from public.badge_tiers b));
  if (select count(*) from public.badge_tiers) >= 20 and not exists (select 1 from public.badge_tiers b where b.code = p ->> 'code') then
    raise exception 'badge_invalid:too_many' using errcode = '22023';
  end if;
  insert into public.badge_tiers as b (code, sort, name, min_points, steps, cert_text, req, colors, icon, enabled, updated_at, updated_by)
  values (p ->> 'code', v_sort, btrim(p ->> 'name'), (p ->> 'min_points')::int, (p ->> 'steps')::smallint, btrim(p ->> 'cert_text'),
          coalesce(p -> 'req', '{}'::jsonb), p -> 'colors', p ->> 'icon', coalesce((p ->> 'enabled')::boolean, true), now(), v_uid)
  on conflict (code) do update set name = excluded.name, min_points = excluded.min_points, steps = excluded.steps,
    cert_text = excluded.cert_text, req = excluded.req, colors = excluded.colors, icon = excluded.icon, enabled = excluded.enabled,
    updated_at = now(), updated_by = v_uid;
  return (select public.badge_json(b) from public.badge_tiers b where b.code = p ->> 'code');
end $$;

-- Xoá một hạng tự thêm (6 hạng gốc chỉ tắt được, không xoá)
create or replace function public.admin_badge_delete(p_code text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['scores']);
  if exists (select 1 from jsonb_array_elements(public.badge_defaults()) d where d ->> 'code' = p_code) then
    raise exception 'badge_builtin' using errcode = '22023';
  end if;
  delete from public.badge_tiers where code = p_code;
end $$;

-- Đặt lại điểm Sa hình / hệ số màn 3D (sửa ở /admin/huy-hieu): p = {sa_points?: {"80","90","95","100"}, level_points_mult?: n}
create or replace function public.admin_badge_points(p jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare k text; v_uid uuid := (select auth.uid()); v jsonb;
begin
  perform public.contest_require(array['scores']);
  if p ? 'sa_points' then
    v := p -> 'sa_points';
    if jsonb_typeof(v) <> 'object' or (select count(*) from jsonb_object_keys(v)) <> 4 then raise exception 'badge_invalid:sa_points' using errcode = '22023'; end if;
    foreach k in array array['80', '90', '95', '100'] loop
      if jsonb_typeof(v -> k) is distinct from 'number' or (v ->> k)::numeric not between 0 and 100000 or (v ->> k)::numeric <> floor((v ->> k)::numeric) then
        raise exception 'badge_invalid:sa_points_%', k using errcode = '22023';
      end if;
    end loop;
    insert into public.app_settings (key, value, updated_at, updated_by) values ('sa_points', v, now(), v_uid)
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = v_uid;
  end if;
  if p ? 'level_points_mult' then
    if jsonb_typeof(p -> 'level_points_mult') <> 'number' or (p ->> 'level_points_mult')::numeric not between 1 and 100
       or (p ->> 'level_points_mult')::numeric <> floor((p ->> 'level_points_mult')::numeric) then
      raise exception 'badge_invalid:level_points_mult' using errcode = '22023';
    end if;
    insert into public.app_settings (key, value, updated_at, updated_by) values ('level_points_mult', p -> 'level_points_mult', now(), v_uid)
    on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = v_uid;
  end if;
end $$;

revoke all on function public.sa_points_table(), public.sa_points(int), public.lesson_keys(), public.lesson_submit(text, int[]), public.lesson_my_done(),
  public.badge_defaults(), public.badge_check(jsonb), public.badge_json(public.badge_tiers), public.badge_catalog(), public.badge_rules(),
  public.badge_state(uuid), public.badge_me(), public.admin_badge_list(), public.admin_badge_save(jsonb), public.admin_badge_delete(text),
  public.admin_badge_points(jsonb) from public, anon, authenticated;
grant execute on function public.lesson_submit(text, int[]), public.badge_catalog(), public.badge_rules(), public.badge_me() to anon, authenticated;
grant execute on function public.lesson_my_done(), public.admin_badge_list(), public.admin_badge_save(jsonb),
  public.admin_badge_delete(text), public.admin_badge_points(jsonb) to authenticated;

commit;

select public.rank_refresh();

notify pgrst, 'reload schema';
