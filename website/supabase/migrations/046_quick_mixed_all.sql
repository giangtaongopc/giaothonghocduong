-- =====================================================================
-- 046 – CHƠI NHANH: "TỔNG HỢP" TRỘN TẤT CẢ (GĐ3 việc 2, người dùng 04/11/2026).
--   Tổng hợp = kho đề (4 phần) + Ghép biển + Tình huống 3D + Sắp xếp xe tự sinh + Xe nào đi trước tự sinh.
--   * Câu "Xe nào đi trước" sinh bằng Thuật toán E ở Edge Function quick-room → Tổng hợp bắt đầu qua Edge Function
--     (gửi kèm p_gen). Gọi thẳng quick_solo_start('mixed') vẫn chạy được (chỉ thiếu câu tự sinh E).
--   * Chọn câu CHIA ĐỀU THEO NHÓM: mỗi nhóm nguồn (từng phần kho đề, ghép biển, 3D, sắp xếp xe, E) có cơ hội như nhau,
--     không để kho đề 467 câu lấn hết các nguồn nhỏ (lấy mẫu có trọng số không lặp: khoá −ln(u) × cỡ nhóm).
-- Chạy SAU 045. Chạy lại nhiều lần được.
--
-- SECURITY: câu tự sinh chỉ nhận từ service_role, kiểm dạng (quick_gen_ok); đáp án chỉ trả về khi câu đóng.
-- =====================================================================

begin;

create or replace function public.quick_extra_candidates(p_mode text, p_tag text, p_count int)
returns table (src text, ref text) language sql volatile set search_path = '' as $$
  select m.src, m.ref from public.quick_match_candidates() m where p_mode in ('match', 'mixed') and p_tag is null
  union all
  select 'sit', s.id from public.quick_sit_candidates() s where p_mode in ('scene3d', 'mixed') and p_tag is null
  union all
  -- câu sinh: đủ số câu yêu cầu; ghép đèn tối đa 1 câu / lượt
  select 'prio', (array['order', 'choice'])[1 + floor(random() * 2)::int] from generate_series(1, p_count)
   where p_mode in ('priority', 'mixed') and p_tag is null
  union all
  select 'prio', 'match' where p_mode in ('priority', 'mixed') and p_tag is null
$$;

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

-- Danh mục: Tổng hợp đếm kho đề + ghép biển + tình huống 3D, đánh dấu có câu máy tự sinh
create or replace function public.quick_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  with m(mode) as (values ('sign'), ('knowledge'), ('situation'), ('priority'), ('mixed'), ('match'), ('scene3d')),
  learn as (select count(*) n from public.quick_match_candidates()),
  sit as (select count(*) n from public.quick_sit_candidates()),
  c as (
    select m.mode,
           (select count(*) from public.contest_questions q where q.status = 'approved' and public.quick_mode_part_ok(m.mode, q.part))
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

revoke all on function public.quick_extra_candidates(text, text, int), public.quick_fill_items(uuid, uuid, text, int, smallint, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.quick_catalog() to anon, authenticated;

commit;

notify pgrst, 'reload schema';
