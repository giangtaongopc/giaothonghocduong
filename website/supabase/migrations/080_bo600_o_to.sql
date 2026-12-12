-- =====================================================================
-- 080 – Bộ 600 câu ĐỦ 600: nhãn "Ô tô" cho 135 câu chưa nạp (12/12/2026).
-- Chạy SAU 079. Chạy lại nhiều lần được.
--
-- Bối cảnh: đợt 016 (15/10/2026) chỉ nạp 465 câu hợp với học sinh (bỏ câu ô tô, xe tải, vận tải, cấu tạo – sửa chữa).
-- Chủ dự án (12/12/2026) quyết định nạp đủ 600 câu; 135 câu còn lại mang nhãn 'o-to':
--   * học sinh mặc định KHÔNG gặp (Chơi nhanh, gợi ý bộ đề theo khu vực, lấy ngẫu nhiên khi không chọn nhãn);
--   * giáo viên chọn nhãn "Ô tô" khi soạn bộ đề / lấy ngẫu nhiên thì mới có;
--   * không thành huy hiệu chủ đề (thẻ phân loại, không phải nội dung).
-- 14 câu có đáp án dài 301–509 ký tự → giới hạn mỗi đáp án nới 300 → 600 (contest_question_shape_problems).
-- Câu nhập bằng trang Quản trị → Nhập file (tệp Doc/Bộ đề/BO600-THEM-135-CAU-O-TO.xlsx + hình Doc/Bộ đề/img) SAU khi chạy tệp này
-- (trang Nhập file báo "Nhãn chưa có" nếu nhãn 'o-to' chưa tồn tại).
-- Các hàm dưới đây chép nguyên bản mới nhất (046 / 014 / 049), chỉ thêm điều kiện nhãn 'o-to'.
-- =====================================================================

begin;

insert into public.contest_tags (slug, label, is_area, sort_order) values
  ('o-to', 'Ô tô (câu hạng B, C – ngoài bộ học sinh)', false, 104)
on conflict (slug) do nothing;

-- 14 câu ô tô có đáp án dài 301–509 ký tự (nguyên văn bộ 600) → nới giới hạn chữ mỗi đáp án 300 → 600 (012); còn lại giữ nguyên
create or replace function public.contest_question_shape_problems(p_kind text, p_options jsonb, p_answer jsonb)
returns text[] language plpgsql immutable set search_path = '' as $$
declare
  v_probs text[] := '{}';
  v_ids   text[];
  v_left  text[];
  v_right text[];
  v_keys  text[];
begin
  if p_options is null or jsonb_typeof(p_options) <> 'array' then return array['options_invalid']; end if;
  if p_answer is null or jsonb_typeof(p_answer) <> 'object' then return array['answer_invalid']; end if;
  if exists (select 1 from jsonb_array_elements(p_options) o
             where jsonb_typeof(o) is distinct from 'object'
                or jsonb_typeof(o -> 'id') is distinct from 'string'
                or jsonb_typeof(o -> 'text') is distinct from 'string'
                or (o ->> 'id') !~ '^[a-z0-9_]{1,20}$'
                or not public.contest_prose_ok(o ->> 'text', 1, 600)) then
    return array['option_invalid'];
  end if;
  v_ids := array(select o ->> 'id' from jsonb_array_elements(p_options) o);
  if cardinality(v_ids) <> (select count(distinct x) from unnest(v_ids) x) then
    v_probs := v_probs || 'option_id_duplicate'::text;
  end if;

  if p_kind in ('sign_full', 'sign_puzzle', 'situation', 'safety_image') then
    if cardinality(v_ids) not between 2 and 4 then v_probs := v_probs || 'option_count'::text; end if;
    if exists (select 1 from unnest(v_ids) x where x not in ('a', 'b', 'c', 'd')) then
      v_probs := v_probs || 'option_id_choice'::text;
    end if;
    if jsonb_typeof(p_answer -> 'choice') is distinct from 'string'
       or not coalesce((p_answer ->> 'choice') = any (v_ids), false) then
      v_probs := v_probs || 'answer_choice'::text;
    end if;
  elsif p_kind = 'priority_order' then
    -- Điều 27 Luật 36/2024: nhiều loại xe cùng một mức ưu tiên → đáp án là MỨC (1–5) của từng xe, không phải
    -- một thứ tự duy nhất; xếp đúng = mức không giảm dần từ trên xuống.
    if cardinality(v_ids) not between 3 and 6 then v_probs := v_probs || 'option_count'::text; end if;
    if jsonb_typeof(p_answer -> 'levels') is distinct from 'object' then
      v_probs := v_probs || 'answer_levels'::text;
    else
      v_keys := array(select k from jsonb_object_keys(p_answer -> 'levels') k order by k);
      if v_keys is distinct from array(select x from unnest(v_ids) x order by x)
         or exists (select 1 from jsonb_each(p_answer -> 'levels') e
                    where jsonb_typeof(e.value) <> 'number' or (e.value #>> '{}') !~ '^[1-5]$') then
        v_probs := v_probs || 'answer_levels'::text;
      elsif (select count(distinct e.value) from jsonb_each(p_answer -> 'levels') e) < 2 then
        v_probs := v_probs || 'answer_levels_flat'::text;
      end if;
    end if;
  elsif p_kind = 'priority_match' then
    if exists (select 1 from jsonb_array_elements(p_options) o
               where (o ->> 'side') is null or (o ->> 'side') not in ('left', 'right')) then
      return v_probs || 'option_side'::text;
    end if;
    v_left := array(select o ->> 'id' from jsonb_array_elements(p_options) o where o ->> 'side' = 'left' order by 1);
    v_right := array(select o ->> 'id' from jsonb_array_elements(p_options) o where o ->> 'side' = 'right');
    if cardinality(v_left) not between 2 and 5 or cardinality(v_right) not between 2 and 6 then
      v_probs := v_probs || 'option_count'::text;
    end if;
    if jsonb_typeof(p_answer -> 'pairs') is distinct from 'object' then
      v_probs := v_probs || 'answer_pairs'::text;
    else
      v_keys := array(select k from jsonb_object_keys(p_answer -> 'pairs') k order by k);
      if v_keys is distinct from v_left
         or exists (select 1 from jsonb_each(p_answer -> 'pairs') e
                    where jsonb_typeof(e.value) <> 'string' or not ((e.value #>> '{}') = any (v_right)))
         or (select count(distinct e.value) from jsonb_each(p_answer -> 'pairs') e)
            <> (select count(*) from jsonb_each(p_answer -> 'pairs')) then
        v_probs := v_probs || 'answer_pairs'::text;
      end if;
    end if;
  else
    v_probs := v_probs || 'kind_invalid'::text;
  end if;
  return v_probs;
end $$;

create or replace function public.badge_skip_tags()
returns text[] language sql immutable set search_path = '' as $$ select array['thuong-gap', 'bo-600', 'tang-1', 'tang-2', 'tang-3', 'o-to'] $$;

-- Chơi nhanh: lấy câu (046) – bỏ câu ô tô trừ khi chọn nhãn 'o-to'
create or replace function public.quick_fill_items(p_session uuid, p_room uuid, p_mode text, p_count int,
                                                   p_difficulty smallint, p_tag text, p_gen jsonb default null)
returns int language plpgsql security definer set search_path = '' volatile as $$
declare
  c     record;
  q     public.contest_questions;
  pl    jsonb;
  g     jsonb;
  n     int := 0;
  v_key smallint;
  v_gen jsonb := case when p_mode in ('yield', 'mixed') and jsonb_typeof(p_gen) = 'array' then p_gen else '[]'::jsonb end;
begin
  -- SECURITY: câu tự sinh phải đúng dạng, không quá số câu yêu cầu
  if jsonb_array_length(v_gen) > p_count or exists (select 1 from jsonb_array_elements(v_gen) x where not public.quick_gen_ok(x)) then
    raise exception 'quick_invalid' using errcode = '22023';
  end if;

  for c in
    select z.src, z.ref from (
      select y.*, count(*) over (partition by y.grp) as size from (
        select 'bank'::text as src, x.id::text as ref, 'bank' || x.part as grp from public.contest_questions x
         where x.status = 'approved' and public.quick_mode_part_ok(p_mode, x.part)
           and (p_difficulty is null or x.difficulty = p_difficulty)
           and (p_tag is null or p_tag = any (x.tags))
           -- câu ô tô (nhãn 'o-to') chỉ ra khi chọn đúng nhãn đó
           and (p_tag = 'o-to' or not ('o-to' = any (x.tags)))
        union all
        select e.src, e.ref, e.src from public.quick_extra_candidates(p_mode, p_tag, p_count) e
        union all
        select 'gen', (o.n - 1)::text, 'gen' from jsonb_array_elements(v_gen) with ordinality o(x, n)
      ) y
    ) z
    -- lấy mẫu chia đều theo nhóm: nhóm to hay nhỏ đều có cơ hội như nhau
    order by -ln(1 - random()) * z.size
  loop
    exit when n >= p_count;
    if c.src = 'bank' then
      select * into q from public.contest_questions x where x.id = c.ref::uuid;
      n := n + 1;
      pl := public.contest_question_payload(q, coalesce(p_session, p_room)::text);
      v_key := nullif(pl -> 'content' ->> 'key_tile', '')::smallint;
      insert into public.quick_items (session_id, room_id, idx, question_id, part, kind, content, answer, explanation, basis,
                                      read_sec, answer_sec, max_points, min_points, piece_sec, piece_order)
      values (p_session, p_room, n, q.id, q.part, q.kind, pl -> 'content', pl -> 'answer', pl ->> 'explanation', pl -> 'basis',
              (pl ->> 'read_sec')::smallint, (pl ->> 'answer_sec')::smallint, (pl ->> 'max_points')::smallint,
              (pl ->> 'min_points')::smallint, nullif(pl ->> 'piece_sec', '')::smallint,
              -- Biển 4 mảnh: thứ tự mở ngẫu nhiên, mảnh đặc trưng (nếu có) mở sau cùng
              case when q.kind = 'sign_puzzle' then
                (select array_agg(p order by (p = v_key), random()) from unnest(array[1, 2, 3, 4]::smallint[]) p) end);
    elsif c.src = 'gen' then
      g := v_gen -> c.ref::int;
      n := n + 1;
      insert into public.quick_items (session_id, room_id, idx, question_id, part, kind, content, answer, explanation, basis,
                                      read_sec, answer_sec, max_points, min_points)
      values (p_session, p_room, n, (g ->> 'question_id')::uuid, 2, 'yield_scene', g -> 'content', g -> 'answer',
              left(g ->> 'explanation', 1500), g -> 'basis', coalesce((g ->> 'read_sec')::smallint, 8), (g ->> 'answer_sec')::smallint, 100, 0);
    else
      pl := public.quick_extra_item(c.src, c.ref, p_difficulty);
      continue when pl is null;
      n := n + 1;
      insert into public.quick_items (session_id, room_id, idx, question_id, part, kind, content, answer, explanation, basis,
                                      read_sec, answer_sec, max_points, min_points)
      values (p_session, p_room, n, (pl ->> 'question_id')::uuid, (pl ->> 'part')::smallint, pl ->> 'kind', pl -> 'content', pl -> 'answer',
              pl ->> 'explanation', pl -> 'basis', (pl ->> 'read_sec')::smallint, (pl ->> 'answer_sec')::smallint,
              (pl ->> 'max_points')::smallint, (pl ->> 'min_points')::smallint);
    end if;
  end loop;
  return n;
end $$;

-- Chơi nhanh: danh mục (046) – số câu mỗi chế độ không tính câu ô tô
create or replace function public.quick_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  with m(mode) as (values ('sign'), ('knowledge'), ('situation'), ('priority'), ('mixed'), ('match'), ('scene3d')),
  learn as (select count(*) n from public.quick_match_candidates()),
  sit as (select count(*) n from public.quick_sit_candidates()),
  c as (
    select m.mode,
           (select count(*) from public.contest_questions q where q.status = 'approved' and public.quick_mode_part_ok(m.mode, q.part)
                                                       and not ('o-to' = any (q.tags)))
           + case when m.mode in ('match', 'mixed') then (select n from learn) else 0 end
           + case when m.mode in ('scene3d', 'mixed') then (select n from sit) else 0 end as n
      from m)
  select jsonb_build_object(
    'modes', (select jsonb_agg(jsonb_build_object('mode', c.mode,
                       'count', case when c.mode = 'priority' then null else c.n end,
                       'generated', c.mode in ('scene3d', 'priority', 'mixed'),
                       'enabled', c.mode = 'priority'
                                  or c.n >= case when c.mode = 'scene3d' then 5 else public.app_setting_int('quick_mode_min_questions', 10) end)) from c)
             || jsonb_build_array(jsonb_build_object('mode', 'yield', 'count', null, 'generated', true,
                       'enabled', public.app_setting_int('quick_yield_enabled', 1) = 1)),
    'tags', coalesce((select jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label, 'count', x.n) order by t.sort_order, t.label)
                        from public.contest_tags t
                        join lateral (select count(*) n from public.contest_questions q
                                       where q.status = 'approved' and t.slug = any (q.tags)) x on x.n > 0), '[]'::jsonb))
$$;

-- Giáo viên: lấy ngẫu nhiên (014)
create or replace function public.contest_set_random(p_part smallint, p_count int, p_tags text[] default null,
                                                     p_difficulty smallint default null, p_exclude uuid[] default '{}')
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_staff_require();
  if p_part is null or p_part not between 0 and 4 or p_count is null or p_count not between 1 and 30 then
    raise exception 'contest_set_invalid' using errcode = '22023';
  end if;
  return coalesce((
    select jsonb_agg(public.contest_question_summary(q) order by pick.n)
      from (select q.id, row_number() over (order by random()) as n from public.contest_questions q
             where q.status = 'approved'
               and ((p_part = 0 and q.kind in ('sign_full', 'situation', 'safety_image')) or q.part = p_part)
               and (p_difficulty is null or q.difficulty = p_difficulty)
               and (coalesce(cardinality(p_tags), 0) = 0 or public.contest_question_tags(q) && p_tags)
               -- câu ô tô chỉ ra khi giáo viên chọn nhãn 'o-to'
               and ('o-to' = any (coalesce(p_tags, '{}')) or not ('o-to' = any (q.tags)))
               and not (q.id = any (coalesce(p_exclude, '{}')))
             order by n
             limit p_count) pick
      join public.contest_questions q on q.id = pick.id), '[]'::jsonb);
end $$;

-- Giáo viên: gợi ý bộ đề theo khu vực (014) – không gợi ý câu ô tô
create or replace function public.contest_set_suggest(p_area_tags text[], p_counts int[])
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare v_area text[];
begin
  perform public.contest_staff_require();
  if p_counts is null or cardinality(p_counts) <> 4 or exists (select 1 from unnest(p_counts) c where c is null or c not between 0 and 30) then
    raise exception 'contest_set_invalid' using errcode = '22023';
  end if;
  v_area := array(select t.slug from public.contest_tags t where t.is_area and t.slug = any (coalesce(p_area_tags, '{}')));
  return coalesce((
    select jsonb_agg(x.summary || jsonb_build_object('matched', to_jsonb(x.matched)) order by x.part, x.rk)
      from (select q.part, public.contest_question_summary(q) as summary,
                   array(select t from unnest(public.contest_question_tags(q)) t where t = any (v_area) order by t) as matched,
                   row_number() over (partition by q.part
                                      order by cardinality(array(select t from unnest(public.contest_question_tags(q)) t
                                                                  where t = any (v_area))) desc,
                                               ('thuong-gap' = any (public.contest_question_tags(q))) desc,
                                               random()) as rk
              from public.contest_questions q where q.status = 'approved' and not ('o-to' = any (q.tags))) x
     where x.rk <= p_counts[x.part]), '[]'::jsonb);
end $$;

revoke all on function public.quick_fill_items(uuid, uuid, text, int, smallint, text, jsonb) from public, anon, authenticated;
grant execute on function public.quick_catalog() to anon, authenticated;
grant execute on function public.contest_set_random(smallint, int, text[], smallint, uuid[]) to authenticated;
grant execute on function public.contest_set_suggest(text[], int[]) to authenticated;

commit;

notify pgrst, 'reload schema';
