-- =====================================================================
-- 049 – HUY HIỆU CHỦ ĐỀ TỰ GHÉP TỪ DATABASE (người dùng chốt 05/11/2026). Không vẽ tay từng huy hiệu: mỗi CHỦ ĐỀ đang có
-- trong hệ thống tự thành 1 huy hiệu 3 bậc (1 – 2 – 3), dùng chung khuôn khiên + bộ màu 3 bậc (đồng / bạc / vàng):
--   * tag    – thẻ chủ đề kho đề (contest_tags, trừ thẻ khu vực + thẻ phân loại): đúng 10 / 30 / 60 câu KHÁC NHAU có thẻ đó
--   * level  – màn chơi 3D (levels đang bật): điểm cao nhất ≥ 50 / 75 / 90
--   * stage  – chặng tình huống 3D (sit_choices): xử lý an toàn 1 / nửa số / tất cả tình huống của chặng (ngưỡng = %)
--   * kind   – loại câu máy tự sinh của Chơi nhanh (Ghép biển, Xe nào đi trước, Sắp xếp xe): đúng 10 / 30 / 60 câu
--   * drill  – bài Sa hình A1 (đi thẳng, vòng tròn, số 8, cả bài): đạt 1 lần / đạt 3 lần / đạt ≥ 95 điểm ở chế độ thi thật
--   Thêm thẻ chủ đề / màn chơi / chặng mới → huy hiệu mới tự có. Quản trị (/admin/huy-hieu, quyền "scores" + 2 lớp) sửa
--   ngưỡng, 3 mẫu câu chứng nhận ({n} = số, {topic} = tên chủ đề), biểu tượng, bật / tắt từng nhóm; đổi tên / ẩn từng chủ
--   đề; màu 3 bậc. Chưa ràng buộc với hạng tổng (048) – người dùng chốt "chưa làm".
-- Chạy SAU 048. Chạy lại nhiều lần được (giữ nguyên phần quản trị đã sửa).
--
-- SECURITY: bảng mới bật RLS, không cấp cho client; tiến độ chỉ trả cho chính em (badge_topics_me); danh mục chủ đề công khai
-- (badge_topic_catalog) không có dữ liệu người dùng.
-- =====================================================================

begin;

-- Tên chủ đề lấy từ code (chặng tình huống, bài Sa hình, loại câu tự sinh) – sinh từ src/badges/topicNames.ts (npm run badge:topics)
-- TN:BEGIN
create or replace function public.badge_code_names() returns jsonb language sql immutable set search_path = '' as $f$ select $n${"stage":{"khu-dan-cu":"Khu dân cư, hẻm nhỏ","cong-truong-tieu-hoc":"Qua trường tiểu học","vong-xoay":"Vòng xoay","nga-tu-den":"Ngã tư có đèn","nga-ba-khuc-cua":"Ngã ba, khúc cua, xe ưu tiên","cau-duong-ray":"Cầu vượt, đường ray","cong-truong":"Cổng trường"},"drill":{"thang":"Đi thẳng giữa hai vạch","tron":"Chạy một vòng tròn","so8":"Hình số 8 chậm","ca-bai":"Cả bài"},"kind":{"ghep-bien":{"name":"Ghép biển","kinds":["route_sign","sign_vehicle"]},"xe-nao-di-truoc":{"name":"Xe nào đi trước","kinds":["yield_scene"]},"sap-xep-xe":{"name":"Sắp xếp xe ưu tiên","kinds":["priority_order","priority_choice","priority_match"]}}}$n$::jsonb $f$;
-- TN:END

-- Biểu tượng được phép (thêm xe máy, biển báo, tay cầm trò chơi cho huy hiệu chủ đề)
create or replace function public.badge_icons()
returns text[] language sql immutable set search_path = '' as $$
  select array['shield', 'star', 'book', 'road', 'diamond', 'crown', 'helmet', 'trophy', 'bike', 'signpost', 'gamepad']
$$;

-- 048 kiểm biểu tượng theo danh sách cũ → đổi sang badge_icons()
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
  if not (coalesce(p ->> 'icon', '') = any (public.badge_icons())) then raise exception 'badge_invalid:icon' using errcode = '22023'; end if;
  perform public.badge_check_colors(p -> 'colors');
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

-- Bộ 6 màu của một huy hiệu (badge_invalid:colors | color_<tên>)
create or replace function public.badge_check_colors(c jsonb)
returns void language plpgsql immutable set search_path = '' as $$
declare k text;
begin
  if jsonb_typeof(c) is distinct from 'object' or (select count(*) from jsonb_object_keys(c)) <> 6 then
    raise exception 'badge_invalid:colors' using errcode = '22023';
  end if;
  foreach k in array array['base', 'light', 'dark', 'rim', 'text', 'glow'] loop
    if coalesce(c ->> k, '') !~ '^#[0-9A-Fa-f]{6}$' then raise exception 'badge_invalid:color_%', k using errcode = '22023'; end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Nhóm huy hiệu chủ đề (5 nguồn) + màu 3 bậc + đổi tên / ẩn từng chủ đề
-- ---------------------------------------------------------------------
create table if not exists public.badge_families (
  source      text primary key check (source in ('tag', 'level', 'stage', 'kind', 'drill')),
  sort        smallint not null,
  name        text not null check (char_length(name) between 1 and 60),
  icon        text not null,
  -- ngưỡng bậc 1, 2, 3 (tag / kind: số câu đúng khác nhau · level: điểm · stage: % tình huống · drill: lần đạt, lần đạt, điểm thi)
  thresholds  int[] not null check (array_length(thresholds, 1) = 3),
  -- mẫu câu chứng nhận bậc 1, 2, 3: {n} = số, {topic} = tên chủ đề
  certs       text[] not null check (array_length(certs, 1) = 3),
  enabled     boolean not null default true,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) on delete set null
);
alter table public.badge_families enable row level security;
revoke all on public.badge_families from anon, authenticated;
grant select, insert, update, delete on public.badge_families to service_role;

create table if not exists public.badge_topic_overrides (
  source      text not null check (source in ('tag', 'level', 'stage', 'kind', 'drill')),
  ref         text not null check (ref ~ '^[a-z0-9_-]{1,60}$'),
  name        text check (name is null or char_length(name) between 1 and 40),
  hidden      boolean not null default false,
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) on delete set null,
  primary key (source, ref)
);
alter table public.badge_topic_overrides enable row level security;
revoke all on public.badge_topic_overrides from anon, authenticated;
grant select, insert, update, delete on public.badge_topic_overrides to service_role;

create or replace function public.badge_family_defaults()
returns jsonb language sql immutable set search_path = '' as $$
  select $d$[
    {"source":"tag","sort":1,"name":"Kiến thức theo chủ đề","icon":"book","thresholds":[10,30,60],
     "certs":["Trả lời đúng {n} câu về {topic}","Trả lời đúng {n} câu về {topic}","Thông thạo {topic} – đúng {n} câu"]},
    {"source":"stage","sort":2,"name":"Tình huống trên đường","icon":"road","thresholds":[1,50,100],
     "certs":["Xử lý an toàn tình huống ở {topic}","Xử lý an toàn {n} tình huống ở {topic}","Xử lý an toàn mọi tình huống ở {topic}"]},
    {"source":"kind","sort":3,"name":"Thử thách máy tự sinh","icon":"signpost","thresholds":[10,30,60],
     "certs":["Làm đúng {n} câu {topic}","Làm đúng {n} câu {topic}","Cao thủ {topic} – đúng {n} câu"]},
    {"source":"level","sort":4,"name":"Màn chơi 3D","icon":"gamepad","thresholds":[50,75,90],
     "certs":["Đạt {n} điểm màn {topic}","Đạt {n} điểm màn {topic}","Xuất sắc màn {topic} – {n} điểm"]},
    {"source":"drill","sort":5,"name":"Sa hình A1","icon":"bike","thresholds":[1,3,95],
     "certs":["Hoàn thành bài {topic}","Hoàn thành bài {topic} {n} lần","Thi thật bài {topic} đạt {n} điểm"]}
  ]$d$::jsonb
$$;

insert into public.badge_families (source, sort, name, icon, thresholds, certs)
select d ->> 'source', (d ->> 'sort')::smallint, d ->> 'name', d ->> 'icon',
       array(select jsonb_array_elements_text(d -> 'thresholds')::int), array(select jsonb_array_elements_text(d -> 'certs'))
  from jsonb_array_elements(public.badge_family_defaults()) d
on conflict (source) do nothing;

-- Màu 3 bậc dùng chung (bậc 1 đồng, bậc 2 bạc, bậc 3 vàng)
insert into public.app_settings (key, value) values ('badge_level_colors', $c$[
  {"base":"#B87333","light":"#F0B98A","dark":"#6E3B12","rim":"#F7D3B0","text":"#FFFFFF","glow":"#FFB37A"},
  {"base":"#9AA6B6","light":"#F2F5F9","dark":"#4E5968","rim":"#FFFFFF","text":"#1F2A44","glow":"#DDE6F2"},
  {"base":"#E9A800","light":"#FFE58A","dark":"#8A5A00","rim":"#FFF4C2","text":"#3B2A00","glow":"#FFD84D"}
]$c$::jsonb)
on conflict (key) do nothing;

-- Thẻ kho đề KHÔNG thành huy hiệu: thẻ phân loại đề (không phải nội dung)
create or replace function public.badge_skip_tags()
returns text[] language sql immutable set search_path = '' as $$ select array['thuong-gap', 'bo-600', 'tang-1', 'tang-2', 'tang-3'] $$;

-- Mọi chủ đề hiện có: {source, ref, name, total} (total: số tình huống của chặng – dùng cho ngưỡng %), kèm tên quản trị đặt
create or replace function public.badge_topic_list(p_all boolean default false)
returns table (source text, ref text, name text, base_name text, total int, hidden boolean, sort int)
language sql stable set search_path = '' as $$
  with raw as (
    select 'tag'::text as source, t.slug as ref, t.label as base_name, null::int as total, t.sort_order::int as sort
      from public.contest_tags t where not t.is_area and not (t.slug = any (public.badge_skip_tags()))
    union all
    select 'level', l.id, l.title, null, l.sort_order::int from public.levels l where l.is_active
    union all
    select 'stage', c.stage, coalesce(public.badge_code_names() -> 'stage' ->> c.stage, c.stage), count(distinct c.situation_id)::int,
           (select o.n::int from jsonb_each(public.badge_code_names() -> 'stage') with ordinality o(k, v, n) where o.k = c.stage)
      from public.sit_choices c group by c.stage
    union all
    select 'kind', k.key, k.value ->> 'name', null, k.n::int from jsonb_each(public.badge_code_names() -> 'kind') with ordinality k(key, value, n)
    union all
    select 'drill', d.key, d.value #>> '{}', null, d.n::int from jsonb_each(public.badge_code_names() -> 'drill') with ordinality d(key, value, n)
  )
  select r.source, r.ref, coalesce(o.name, r.base_name), r.base_name, r.total, coalesce(o.hidden, false), coalesce(r.sort, 999)
    from raw r
    join public.badge_families f on f.source = r.source and (f.enabled or p_all)
    left join public.badge_topic_overrides o on o.source = r.source and o.ref = r.ref
   where p_all or not coalesce(o.hidden, false)
$$;

-- Số đo của một người theo từng chủ đề: v1 (đếm / điểm cao nhất), v2 (chỉ drill: điểm thi thật cao nhất)
create or replace function public.badge_topic_values(p_user uuid)
returns table (source text, ref text, v1 int, v2 int) language sql stable set search_path = '' as $$
  -- thẻ kho đề: số câu KHÁC NHAU đã trả lời đúng có thẻ đó
  select 'tag'::text, t.tag, count(distinct e.question_id)::int, null::int
    from public.quick_score_events e
    join public.contest_questions q on q.id = e.question_id
    cross join lateral unnest(q.tags) t(tag)
   where e.user_id = p_user and e.is_correct
   group by t.tag
  union all
  -- màn 3D: điểm cao nhất
  select 'level', a.level_id, max(a.score)::int, null from public.attempts a where a.user_id = p_user group by a.level_id
  union all
  -- chặng tình huống: số tình huống khác nhau đã chọn cách an toàn
  select 'stage', c.stage, count(distinct r.situation_id)::int, null
    from public.sit_results r join public.sit_choices c on c.situation_id = r.situation_id and c.choice_id = r.choice_id
   where r.user_id = p_user and r.outcome = 'safe'
   group by c.stage
  union all
  -- loại câu tự sinh: số câu đúng (nhật ký Chơi nhanh 047 + luyện "Xe nào đi trước" xếp hạng 041)
  select 'kind', k.key, (
           (select count(distinct l.question_id) from public.quick_answer_log l
             where l.user_id = p_user and l.is_correct and l.kind in (select jsonb_array_elements_text(k.value -> 'kinds')))
         + case when k.key = 'xe-nao-di-truoc' then
             (select count(distinct e.question_id) from public.quick_score_events e where e.user_id = p_user and e.is_correct and e.source = 'yield')
           else 0 end)::int, null
    from jsonb_each(public.badge_code_names() -> 'kind') k
  union all
  -- bài Sa hình: số lần đạt (luyện tập / thi thật, chạy hết bài) + điểm thi thật cao nhất
  select 'drill', r.drill, (count(*) filter (where r.passed and r.completed and r.assist_level in ('luyen', 'thi')))::int,
         coalesce(max(r.score) filter (where r.completed and r.assist_level = 'thi'), 0)::int
    from public.sa_results r where r.user_id = p_user group by r.drill
$$;

-- Huy hiệu chủ đề của một người: mỗi chủ đề bậc đã đạt (0–3), số đo hiện tại, cần bao nhiêu cho bậc kế, câu chứng nhận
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
  y as (
    -- số đo so với từng bậc (drill bậc 3 so điểm thi thật); bậc đạt = đạt liên tiếp từ bậc 1
    select x.*, array[x.v1, x.v1, case when x.source = 'drill' then x.v2 else x.v1 end] as have from x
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

-- Công khai: nhóm + màu 3 bậc + danh sách chủ đề (để hiện huy hiệu chưa mở) – không có dữ liệu người dùng
create or replace function public.badge_topic_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'colors', (select s.value from public.app_settings s where s.key = 'badge_level_colors'),
    'topics', public.badge_topic_state(null))
$$;

-- Của chính em
create or replace function public.badge_topics_me()
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then null else jsonb_build_object(
    'colors', (select s.value from public.app_settings s where s.key = 'badge_level_colors'),
    'topics', public.badge_topic_state((select auth.uid()))) end
$$;

-- ---------------------------------------------------------------------
-- Quản trị (quyền "scores" + 2 lớp)
-- ---------------------------------------------------------------------
create or replace function public.admin_badge_topics()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['scores']);
  return jsonb_build_object(
    'families', (select coalesce(jsonb_agg(jsonb_build_object('source', f.source, 'sort', f.sort, 'name', f.name, 'icon', f.icon,
                   'thresholds', to_jsonb(f.thresholds), 'certs', to_jsonb(f.certs), 'enabled', f.enabled,
                   'topics', (select count(*) from public.badge_topic_list(true) l where l.source = f.source)) order by f.sort), '[]'::jsonb)
                   from public.badge_families f),
    'defaults', public.badge_family_defaults(),
    'colors', (select s.value from public.app_settings s where s.key = 'badge_level_colors'),
    'topics', (select coalesce(jsonb_agg(jsonb_build_object('source', l.source, 'ref', l.ref, 'name', l.name, 'base_name', l.base_name,
                 'total', l.total, 'hidden', l.hidden) order by l.source, l.sort, l.name), '[]'::jsonb) from public.badge_topic_list(true) l));
end $$;

-- Sửa một nhóm: {source, name, icon, thresholds[3], certs[3], enabled}
create or replace function public.admin_badge_family_save(p jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_th int[]; v_certs text[]; i int; v_cap int;
begin
  perform public.contest_require(array['scores']);
  if not exists (select 1 from public.badge_families f where f.source = p ->> 'source') then raise exception 'badge_invalid:source' using errcode = '22023'; end if;
  if char_length(btrim(coalesce(p ->> 'name', ''))) not between 1 and 60 then raise exception 'badge_invalid:name' using errcode = '22023'; end if;
  if not (coalesce(p ->> 'icon', '') = any (public.badge_icons())) then raise exception 'badge_invalid:icon' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'thresholds') is distinct from 'array' or jsonb_array_length(p -> 'thresholds') <> 3
     or exists (select 1 from jsonb_array_elements(p -> 'thresholds') e where jsonb_typeof(e) <> 'number' or e::text !~ '^[0-9]+$') then
    raise exception 'badge_invalid:thresholds' using errcode = '22023';
  end if;
  v_th := array(select jsonb_array_elements_text(p -> 'thresholds')::int);
  -- giới hạn: % (stage) ≤ 100, điểm (level, drill bậc 3) ≤ 100; bậc sau không thấp hơn bậc trước (trừ drill bậc 3 là điểm)
  v_cap := case when p ->> 'source' in ('stage', 'level') then 100 else 100000 end;
  for i in 1 .. 3 loop
    if v_th[i] < 1 or v_th[i] > v_cap then raise exception 'badge_invalid:thresholds' using errcode = '22023'; end if;
  end loop;
  if v_th[2] < v_th[1] or (p ->> 'source' <> 'drill' and v_th[3] < v_th[2]) or (p ->> 'source' = 'drill' and v_th[3] > 100) then
    raise exception 'badge_invalid:thresholds' using errcode = '22023';
  end if;
  if jsonb_typeof(p -> 'certs') is distinct from 'array' or jsonb_array_length(p -> 'certs') <> 3
     or exists (select 1 from jsonb_array_elements(p -> 'certs') e where jsonb_typeof(e) <> 'string' or char_length(btrim(e #>> '{}')) not between 1 and 120) then
    raise exception 'badge_invalid:certs' using errcode = '22023';
  end if;
  v_certs := array(select btrim(jsonb_array_elements_text(p -> 'certs')));
  update public.badge_families set name = btrim(p ->> 'name'), icon = p ->> 'icon', thresholds = v_th, certs = v_certs,
         enabled = coalesce((p ->> 'enabled')::boolean, true), updated_at = now(), updated_by = (select auth.uid())
   where source = p ->> 'source';
end $$;

-- Đổi tên / ẩn một chủ đề: {source, ref, name (null = tên gốc), hidden}
create or replace function public.admin_badge_topic_save(p jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_name text := nullif(btrim(coalesce(p ->> 'name', '')), '');
begin
  perform public.contest_require(array['scores']);
  if not exists (select 1 from public.badge_topic_list(true) l where l.source = p ->> 'source' and l.ref = p ->> 'ref') then
    raise exception 'badge_invalid:topic' using errcode = '22023';
  end if;
  if v_name is not null and char_length(v_name) > 40 then raise exception 'badge_invalid:name' using errcode = '22023'; end if;
  insert into public.badge_topic_overrides (source, ref, name, hidden, updated_at, updated_by)
  values (p ->> 'source', p ->> 'ref', v_name, coalesce((p ->> 'hidden')::boolean, false), now(), (select auth.uid()))
  on conflict (source, ref) do update set name = excluded.name, hidden = excluded.hidden, updated_at = now(), updated_by = excluded.updated_by;
end $$;

-- Màu 3 bậc: mảng 3 bộ màu
create or replace function public.admin_badge_level_colors(p jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare c jsonb;
begin
  perform public.contest_require(array['scores']);
  if jsonb_typeof(p) is distinct from 'array' or jsonb_array_length(p) <> 3 then raise exception 'badge_invalid:colors' using errcode = '22023'; end if;
  for c in select jsonb_array_elements(p) loop perform public.badge_check_colors(c); end loop;
  insert into public.app_settings (key, value, updated_at, updated_by) values ('badge_level_colors', p, now(), (select auth.uid()))
  on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by;
end $$;

revoke all on function public.badge_code_names(), public.badge_icons(), public.badge_check_colors(jsonb), public.badge_family_defaults(),
  public.badge_skip_tags(), public.badge_topic_list(boolean), public.badge_topic_values(uuid), public.badge_topic_state(uuid),
  public.badge_topic_catalog(), public.badge_topics_me(), public.admin_badge_topics(), public.admin_badge_family_save(jsonb),
  public.admin_badge_topic_save(jsonb), public.admin_badge_level_colors(jsonb) from public, anon, authenticated;
grant execute on function public.badge_topic_catalog(), public.badge_topics_me() to anon, authenticated;
grant execute on function public.admin_badge_topics(), public.admin_badge_family_save(jsonb), public.admin_badge_topic_save(jsonb),
  public.admin_badge_level_colors(jsonb) to authenticated;

commit;

notify pgrst, 'reload schema';
