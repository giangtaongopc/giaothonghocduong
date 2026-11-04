-- =====================================================================
-- 045 – CHƠI NHANH: "SẮP XẾP XE" TỰ SINH (GĐ3 việc 1, người dùng 04/11/2026).
--   Thẻ "Sắp xếp xe" trước chỉ có 2 câu trong kho (Sắp ra mắt). Nay máy chủ tự sinh câu từ NGUYÊN VĂN Luật 36 Điều 27
--   (bản trích src/content/dieu27.ts – sinh từ tệp .docx, test so từng chữ; chép vào đây bằng npm run quick:priority):
--     priority_order  : 3–4 loại xe ưu tiên cùng tới nơi giao nhau → xếp thứ tự được đi trước (khoản 2; cùng điểm = cùng mức)
--     priority_choice : 3 loại xe → xe nào được đi trước nhất (khoản 2)
--     priority_match  : ghép xe ưu tiên với màu đèn nhấp nháy (khoản 3)
--   Mỗi lượt chọn xe ngẫu nhiên → không học thuộc vị trí đáp án. Câu trong kho đề phần 3 vẫn được trộn vào.
--   Tách nguồn câu thêm thành 2 hàm quick_extra_candidates / quick_extra_item → lần sau thêm nguồn chỉ sửa 2 hàm này.
-- Chạy SAU 044. Chạy lại nhiều lần được.
--
-- SECURITY: không thêm bảng; đáp án / trích đoạn căn cứ chỉ trả về khi câu đóng (quick_view).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- Dữ liệu Điều 27 (sinh tự động – ĐỪNG sửa tay giữa hai dòng đánh dấu)
-- ---------------------------------------------------------------------
-- P27:BEGIN
create or replace function public.quick_dieu27()
returns jsonb language sql immutable set search_path = '' as $f$
  select $p27${"document":"Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15","article":"Điều 27","levels":[{"level":1,"point":"a","text":"Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy"},{"level":2,"point":"b","text":"Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp"},{"level":2,"point":"b","text":"đoàn xe có xe Cảnh sát giao thông dẫn đường"},{"level":3,"point":"c","text":"Xe cứu thương đi làm nhiệm vụ cấp cứu"},{"level":4,"point":"d","text":"Xe hộ đê đi làm nhiệm vụ"},{"level":4,"point":"d","text":"xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật"},{"level":5,"point":"đ","text":"Đoàn xe tang"}],"lights":[{"point":"a","vehicles":"Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe của lực lượng quân sự đi làm nhiệm vụ khẩn cấp, xe cứu thương đang làm nhiệm vụ cấp cứu","color":"Đèn nhấp nháy màu đỏ"},{"point":"b","vehicles":"Xe của lực lượng công an, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường","color":"Đèn nhấp nháy màu xanh và đỏ"},{"point":"c","vehicles":"Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật","color":"Đèn nhấp nháy màu xanh"}],"excerpt2":"2. Xe ưu tiên được quyền đi trước xe khác khi qua đường giao nhau từ bất kỳ hướng nào tới theo thứ tự ưu tiên từ trên xuống dưới như sau:\na) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy;\nb) Xe của lực lượng quân sự, công an, kiểm sát đi làm nhiệm vụ khẩn cấp; đoàn xe có xe Cảnh sát giao thông dẫn đường;\nc) Xe cứu thương đi làm nhiệm vụ cấp cứu;\nd) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật;\nđ) Đoàn xe tang.","excerpt3":"3. Xe ưu tiên quy định tại các điểm a, b, c và d khoản 2 Điều này phải có tín hiệu ưu tiên theo quy định của pháp luật. Màu của tín hiệu đèn ưu tiên được quy định như sau:\na) Xe chữa cháy của Cảnh sát phòng cháy, chữa cháy và cứu nạn, cứu hộ và xe chữa cháy của các lực lượng khác được huy động đi làm nhiệm vụ chữa cháy, xe của lực lượng quân sự đi làm nhiệm vụ khẩn cấp, xe cứu thương đang làm nhiệm vụ cấp cứu có đèn nhấp nháy màu đỏ;\nb) Xe của lực lượng công an, kiểm sát đi làm nhiệm vụ khẩn cấp, xe Cảnh sát giao thông dẫn đường có đèn nhấp nháy màu xanh và đỏ;\nc) Xe hộ đê đi làm nhiệm vụ; xe đi làm nhiệm vụ cứu nạn, cứu hộ, khắc phục sự cố thiên tai, dịch bệnh hoặc xe đi làm nhiệm vụ trong tình trạng khẩn cấp theo quy định của pháp luật có đèn nhấp nháy màu xanh."}$p27$::jsonb
$f$;
-- P27:END

create or replace function public.quick_prio_item(p_kind text)
returns jsonb language plpgsql volatile set search_path = '' as $$
declare
  d      jsonb := public.quick_dieu27();
  v_pick jsonb;
  v_opt  jsonb;
  v_ids  text[] := array['a', 'b', 'c', 'd'];
  v_n    int;
  base   jsonb := jsonb_build_object('part', 3, 'read_sec', 6, 'max_points', 100, 'min_points', 0);
  v_basis2 jsonb := jsonb_build_object('type', 'law', 'document', d ->> 'document', 'article', d ->> 'article', 'clause', 'khoản 2', 'excerpt', d ->> 'excerpt2');
begin
  if p_kind in ('order', 'choice') then
    v_n := case when p_kind = 'order' then 3 + floor(random() * 2)::int else 3 end;
    -- n mức KHÁC nhau (mỗi điểm của khoản 2 một mức), mỗi mức một nhóm xe ngẫu nhiên
    select jsonb_agg(x.g order by random()) into v_pick from (
      select distinct on (l ->> 'level') l as g
        from jsonb_array_elements(d -> 'levels') l
       order by l ->> 'level', random()) x
     where x.g is not null;
    select jsonb_agg(e order by n) into v_pick from jsonb_array_elements(v_pick) with ordinality t(e, n) where n <= v_n;
    v_opt := (select jsonb_agg(jsonb_build_object('id', v_ids[n], 'text', e ->> 'text', 'level', (e ->> 'level')::int) order by n)
                from jsonb_array_elements(v_pick) with ordinality t(e, n));
    if p_kind = 'order' then
      return base || jsonb_build_object(
        'question_id', public.quick_ref_uuid('prio-order:' || (select string_agg(o ->> 'level', '-' order by o ->> 'level') from jsonb_array_elements(v_opt) o)),
        'kind', 'priority_order', 'answer_sec', 60,
        'content', jsonb_build_object('prompt', 'Các xe ưu tiên sau cùng tới một nơi giao nhau. Sắp xếp theo thứ tự được đi trước (trên cùng = đi trước nhất).',
                                      'options', (select jsonb_agg(o - 'level') from jsonb_array_elements(v_opt) o)),
        'answer', jsonb_build_object('levels', (select jsonb_object_agg(o ->> 'id', (o ->> 'level')::int) from jsonb_array_elements(v_opt) o)),
        'explanation', 'Thứ tự đi trước khi qua đường giao nhau theo Điều 27 khoản 2: ' ||
                       (select string_agg('mức ' || (o ->> 'level') || ' – ' || (o ->> 'text'), '; ' order by (o ->> 'level')::int) from jsonb_array_elements(v_opt) o) || '.',
        'basis', v_basis2);
    end if;
    return base || jsonb_build_object(
      'question_id', public.quick_ref_uuid('prio-first:' || (select string_agg(o ->> 'level', '-' order by o ->> 'level') from jsonb_array_elements(v_opt) o)),
      'kind', 'priority_choice', 'answer_sec', 30,
      'content', jsonb_build_object('prompt', 'Các xe ưu tiên sau cùng tới một nơi giao nhau. Xe nào được đi trước nhất?',
                                    'options', (select jsonb_agg(o - 'level') from jsonb_array_elements(v_opt) o)),
      'answer', jsonb_build_object('choice', (select o ->> 'id' from jsonb_array_elements(v_opt) o order by (o ->> 'level')::int limit 1)),
      'explanation', 'Theo Điều 27 khoản 2, xe ở điểm trên được đi trước: ' ||
                     (select o ->> 'text' from jsonb_array_elements(v_opt) o order by (o ->> 'level')::int limit 1) || '.',
      'basis', v_basis2);
  end if;

  if p_kind = 'match' then
    -- trái: nhóm xe (l1…), phải: màu đèn (r1…) xáo thứ tự
    select jsonb_agg(x order by n) into v_pick from (
      select e as x, row_number() over (order by random()) as n from jsonb_array_elements(d -> 'lights') e) t;
    v_opt := (select jsonb_agg(jsonb_build_object('id', 'l' || n, 'text', e ->> 'vehicles', 'side', 'left') order by n)
                from jsonb_array_elements(v_pick) with ordinality t(e, n))
          || (select jsonb_agg(jsonb_build_object('id', 'r' || n, 'text', e ->> 'color', 'side', 'right') order by random())
                from jsonb_array_elements(v_pick) with ordinality t(e, n));
    return base || jsonb_build_object(
      'question_id', public.quick_ref_uuid('prio-light'), 'kind', 'priority_match', 'answer_sec', 60,
      'content', jsonb_build_object('prompt', 'Ghép mỗi nhóm xe ưu tiên với màu đèn nhấp nháy của nhóm đó.', 'options', v_opt),
      'answer', jsonb_build_object('pairs', (select jsonb_object_agg('l' || n, 'r' || n) from jsonb_array_elements(v_pick) with ordinality t(e, n))),
      'explanation', 'Màu tín hiệu đèn ưu tiên theo Điều 27 khoản 3.',
      'basis', jsonb_build_object('type', 'law', 'document', d ->> 'document', 'article', d ->> 'article', 'clause', 'khoản 3', 'excerpt', d ->> 'excerpt3'));
  end if;
  return null;
end $$;

-- ---------------------------------------------------------------------
-- Nguồn câu ngoài kho đề (một chỗ): ghép biển, tình huống 3D, sắp xếp xe tự sinh
-- ---------------------------------------------------------------------
create or replace function public.quick_extra_candidates(p_mode text, p_tag text, p_count int)
returns table (src text, ref text) language sql volatile set search_path = '' as $$
  select m.src, m.ref from public.quick_match_candidates() m where p_mode in ('match', 'mixed') and p_tag is null
  union all
  select 'sit', s.id from public.quick_sit_candidates() s where p_mode = 'scene3d'
  union all
  -- câu sinh: đủ số câu yêu cầu (trộn ngẫu nhiên với câu kho đề phần 3); ghép đèn tối đa 1 câu / lượt
  select 'prio', (array['order', 'choice'])[1 + floor(random() * 2)::int] from generate_series(1, p_count) where p_mode = 'priority' and p_tag is null
  union all
  select 'prio', 'match' where p_mode = 'priority' and p_tag is null
$$;

create or replace function public.quick_extra_item(p_src text, p_ref text, p_difficulty smallint)
returns jsonb language sql volatile set search_path = '' as $$
  select case p_src
    when 'sit' then public.quick_sit_item(p_ref)
    when 'prio' then public.quick_prio_item(p_ref)
    else public.quick_match_item(p_src, p_ref, p_difficulty) end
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
begin
  if p_mode = 'yield' then
    -- SECURITY: chỉ nhận câu đã kiểm dạng; số câu không vượt số yêu cầu
    for g in select x from jsonb_array_elements(coalesce(p_gen, '[]'::jsonb)) x limit p_count loop
      if not public.quick_gen_ok(g) then raise exception 'quick_invalid' using errcode = '22023'; end if;
      n := n + 1;
      insert into public.quick_items (session_id, room_id, idx, question_id, part, kind, content, answer, explanation, basis,
                                      read_sec, answer_sec, max_points, min_points)
      values (p_session, p_room, n, (g ->> 'question_id')::uuid, 2, 'yield_scene', g -> 'content', g -> 'answer',
              left(g ->> 'explanation', 1500), g -> 'basis', coalesce((g ->> 'read_sec')::smallint, 8), (g ->> 'answer_sec')::smallint, 100, 0);
    end loop;
    return n;
  end if;

  for c in
    select z.src, z.ref from (
      select 'bank'::text as src, x.id::text as ref from public.contest_questions x
       where x.status = 'approved' and public.quick_mode_part_ok(p_mode, x.part)
         and (p_difficulty is null or x.difficulty = p_difficulty)
         and (p_tag is null or p_tag = any (x.tags))
      union all
      select e.src, e.ref from public.quick_extra_candidates(p_mode, p_tag, p_count) e
    ) z order by random()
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

-- Danh mục: "Sắp xếp xe" luôn mở (máy tự sinh) – count = số câu kho đề phần 3, generated = true
create or replace function public.quick_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  with m(mode) as (values ('sign'), ('knowledge'), ('situation'), ('priority'), ('mixed'), ('match'), ('scene3d')),
  learn as (select count(*) n from public.quick_match_candidates()),
  c as (
    select m.mode,
           (select count(*) from public.contest_questions q where q.status = 'approved' and public.quick_mode_part_ok(m.mode, q.part))
           + case when m.mode in ('match', 'mixed') then (select n from learn) else 0 end
           + case when m.mode = 'scene3d' then (select count(*) from public.quick_sit_candidates()) else 0 end as n
      from m)
  select jsonb_build_object(
    'modes', (select jsonb_agg(jsonb_build_object('mode', c.mode,
                       'count', case when c.mode = 'priority' then null else c.n end,
                       'generated', c.mode in ('scene3d', 'priority'),
                       'enabled', c.mode = 'priority'
                                  or c.n >= case when c.mode = 'scene3d' then 5 else public.app_setting_int('quick_mode_min_questions', 10) end)) from c)
             || jsonb_build_array(jsonb_build_object('mode', 'yield', 'count', null, 'generated', true,
                       'enabled', public.app_setting_int('quick_yield_enabled', 1) = 1)),
    'tags', coalesce((select jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label, 'count', x.n) order by t.sort_order, t.label)
                        from public.contest_tags t
                        join lateral (select count(*) n from public.contest_questions q
                                       where q.status = 'approved' and t.slug = any (q.tags)) x on x.n > 0), '[]'::jsonb))
$$;

revoke all on function public.quick_dieu27(), public.quick_prio_item(text), public.quick_extra_candidates(text, text, int),
  public.quick_extra_item(text, text, smallint), public.quick_fill_items(uuid, uuid, text, int, smallint, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.quick_catalog() to anon, authenticated;

commit;

notify pgrst, 'reload schema';
