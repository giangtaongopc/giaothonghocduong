-- =====================================================================
-- 053 – MỖI HUY HIỆU CHỦ ĐỀ MỘT BIỂU TƯỢNG RIÊNG (người dùng 06/11/2026: "sao cái nào cũng là cuốn sách"). Trước đây biểu
-- tượng theo NHÓM (cả 13 thẻ kho đề cùng hình sách). Nay:
--   * 29 biểu tượng mới (5 cái tự vẽ: biển nhường đường, đèn giao thông, vòng xoay, mũ bảo hiểm xe máy, đi thẳng giữa hai vạch –
--     src/badges/customIcons.tsx), danh sách khớp BADGE_ICONS ở src/lib/badgeApi.ts (test so khớp).
--   * Biểu tượng mặc định cho từng chủ đề hiện có (badge_topic_icons); chủ đề mới chưa có trong bảng → dùng biểu tượng của nhóm.
--   * Quản trị đổi biểu tượng từng chủ đề ở /admin/huy-hieu (badge_topic_overrides.icon; null = theo mặc định).
-- Chạy SAU 052. Chạy lại nhiều lần được.
--
-- SECURITY: không thêm bảng; cột mới nằm trong bảng đã bật RLS, không cấp cho client; quản trị vẫn quyền "scores" + 2 lớp.
-- =====================================================================

begin;

create or replace function public.badge_icons()
returns text[] language sql immutable set search_path = '' as $$
  select array['shield','star','book','road','helmet','trophy','diamond','crown','bike','signpost','gamepad','motorbike','warning','yield','cone','lanes','gauge','parking','siren','fire','handshake','nodrink','truck','roundabout','house','light','school','train','fork','backpack','eye','target','footprints','puzzle','list','car','straight','circle','eight','medal']
$$;

alter table public.badge_topic_overrides add column if not exists icon text;

-- Biểu tượng mặc định theo chủ đề ("nguồn:mã")
create or replace function public.badge_topic_icons()
returns jsonb language sql immutable set search_path = '' as $$
  select $i${"tag:xe-may-xe-dap-dien":"motorbike","tag:bien-bao":"warning","tag:sa-hinh":"cone","tag:nhuong-duong":"yield","tag:vuot-xe":"lanes",
    "tag:toc-do":"gauge","tag:dung-do-xe":"parking","tag:xe-uu-tien":"siren","tag:pccc":"fire","tag:van-hoa-gt":"handshake",
    "tag:mu-bao-hiem":"helmet","tag:ruou-bia":"nodrink","tag:xe-lon":"truck",
    "stage:vong-xoay":"roundabout","stage:khu-dan-cu":"house","stage:nga-tu-den":"light","stage:cong-truong":"school",
    "stage:cau-duong-ray":"train","stage:nga-ba-khuc-cua":"fork","stage:cong-truong-tieu-hoc":"backpack",
    "level:ghe-tai-xe":"eye","level:dung-vi-tri":"target","level:den-truong":"footprints",
    "kind:ghep-bien":"puzzle","kind:sap-xep-xe":"list","kind:xe-nao-di-truoc":"car",
    "drill:thang":"straight","drill:tron":"circle","drill:so8":"eight","drill:ca-bai":"medal"}$i$::jsonb
$$;

-- Đổi kiểu trả về (thêm topic_icon, default_icon) → phải drop rồi tạo lại
drop function if exists public.badge_topic_list(boolean);
create or replace function public.badge_topic_list(p_all boolean default false)
returns table (source text, ref text, name text, base_name text, total int, hidden boolean, sort int, topic_icon text, default_icon text)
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
  select r.source, r.ref, coalesce(o.name, r.base_name), r.base_name, r.total, coalesce(o.hidden, false), coalesce(r.sort, 999),
         coalesce(o.icon, public.badge_topic_icons() ->> (r.source || ':' || r.ref), f.icon), coalesce(public.badge_topic_icons() ->> (r.source || ':' || r.ref), f.icon)
    from raw r
    join public.badge_families f on f.source = r.source and (f.enabled or p_all)
    left join public.badge_topic_overrides o on o.source = r.source and o.ref = r.ref
   where p_all or not coalesce(o.hidden, false)
$$;

create or replace function public.badge_topic_state(p_user uuid)
returns jsonb language sql stable set search_path = '' as $$
  with t as (select * from public.badge_topic_list(false)),
  v as (select * from public.badge_topic_values(p_user)),
  x as (
    select t.*, f.thresholds as th, f.certs, t.topic_icon as icon, f.name as family, f.sort as fsort, coalesce(v.v1, 0) as v1, coalesce(v.v2, 0) as v2,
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
                 'total', l.total, 'hidden', l.hidden, 'icon', l.topic_icon, 'default_icon', l.default_icon) order by l.source, l.sort, l.name), '[]'::jsonb) from public.badge_topic_list(true) l));
end $$;

create or replace function public.admin_badge_topic_save(p jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_name text := nullif(btrim(coalesce(p ->> 'name', '')), ''); v_icon text := nullif(btrim(coalesce(p ->> 'icon', '')), '');
begin
  perform public.contest_require(array['scores']);
  if not exists (select 1 from public.badge_topic_list(true) l where l.source = p ->> 'source' and l.ref = p ->> 'ref') then
    raise exception 'badge_invalid:topic' using errcode = '22023';
  end if;
  if v_name is not null and char_length(v_name) > 40 then raise exception 'badge_invalid:name' using errcode = '22023'; end if;
  if v_icon is not null and not (v_icon = any (public.badge_icons())) then raise exception 'badge_invalid:icon' using errcode = '22023'; end if;
  -- biểu tượng trùng mặc định → lưu null (đổi mặc định sau này vẫn theo)
  if v_icon = (select l.default_icon from public.badge_topic_list(true) l where l.source = p ->> 'source' and l.ref = p ->> 'ref') then v_icon := null; end if;
  insert into public.badge_topic_overrides (source, ref, name, hidden, icon, updated_at, updated_by)
  values (p ->> 'source', p ->> 'ref', v_name, coalesce((p ->> 'hidden')::boolean, false), v_icon, now(), (select auth.uid()))
  on conflict (source, ref) do update set name = excluded.name, hidden = excluded.hidden, icon = excluded.icon, updated_at = now(),
                                          updated_by = excluded.updated_by;
end $$;

revoke all on function public.badge_icons(), public.badge_topic_icons(), public.badge_topic_list(boolean), public.badge_topic_state(uuid),
  public.admin_badge_topics(), public.admin_badge_topic_save(jsonb) from public, anon, authenticated;
grant execute on function public.admin_badge_topics(), public.admin_badge_topic_save(jsonb) to authenticated;

commit;

notify pgrst, 'reload schema';
