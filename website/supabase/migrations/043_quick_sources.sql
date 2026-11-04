-- =====================================================================
-- 043 – CHƠI NHANH LẤY CÂU TỪ NHIỀU NGUỒN (người dùng 04/11/2026): thêm 2 chế độ
--   * "match" – Ghép biển: câu sinh từ NỘI DUNG HỌC TẬP (migration 042, chỉ mục đang hiện):
--       route-question → kind 'route_sign'  : cảnh 2D Con đường đến trường + 3 biển, chọn biển đúng
--                                             (Dễ: biển nhiễu cùng hình dạng; Khó: khác hình dạng / gần nghĩa; Vừa: mỗi loại 1)
--       sign-rule      → kind 'sign_vehicle': biển → xe bị cấm / không bị cấm / dừng đón trả khách, hoặc xe → biển cấm xe đó
--     Thầy cô sửa nội dung ở /admin/noi-dung-hoc-tap → lượt chơi sau dùng ngay.
--   * "yield" – Xe nào đi trước (tự sinh): Thuật toán E sinh ngã tư NGẪU NHIÊN mỗi lượt (hạt giống ngẫu nhiên ở Edge
--     Function quick-room, đáp án + lời giải tính ở máy chủ) → kind 'yield_scene'. Không có kho: chơi bao nhiêu sinh bấy nhiêu.
--   * "mixed" – Tổng hợp: kho đề đã duyệt + Ghép biển (không gồm câu tự sinh – để Tổng hợp vẫn chạy thuần SQL).
-- Mọi câu mới đều là câu CHỌN MỘT (response {choice}) → chấm, điểm theo giây, xếp hạng, phòng nhiều người dùng lại nguyên
-- như cũ (contest_response_ok / contest_is_correct / contest_speed_points). Ảnh chụp nội dung vào quick_items như cũ.
-- Chạy SAU 042. Chạy lại nhiều lần được.
--
-- SECURITY:
--   * Không thêm bảng mới; quyền bảng giữ nguyên (client không đọc / ghi bảng nào).
--   * Câu tự sinh CHỈ nhận từ service_role (Edge Function quick-room); client không gửi được câu / đáp án.
--   * Đáp án, lời giải, căn cứ vẫn chỉ trả về khi câu đã đóng (quick_view). Phương án ghép biển chỉ ghi MÃ biển (không ghi
--     tên biển – tên biển lộ đáp án), tên hiện trong lời giải sau khi đóng câu.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Chế độ mới
-- ---------------------------------------------------------------------
alter table public.quick_sessions drop constraint if exists quick_sessions_mode_check;
alter table public.quick_sessions add constraint quick_sessions_mode_check
  check (mode in ('sign', 'knowledge', 'situation', 'priority', 'mixed', 'match', 'yield'));
alter table public.quick_rooms drop constraint if exists quick_rooms_mode_check;
alter table public.quick_rooms add constraint quick_rooms_mode_check
  check (mode in ('sign', 'knowledge', 'situation', 'priority', 'mixed', 'match', 'yield'));

insert into public.app_settings (key, value) values
  ('quick_yield_enabled', '1')   -- 0: tạm tắt chế độ tự sinh (ví dụ khi Edge Function chưa cập nhật)
on conflict (key) do nothing;

-- Câu của kho đề: chế độ nào lấy phần nào (match / yield không lấy kho đề)
create or replace function public.quick_mode_part_ok(p_mode text, p_part smallint)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(case p_mode
    when 'sign' then p_part = 1
    when 'situation' then p_part = 2
    when 'priority' then p_part = 3
    when 'knowledge' then p_part = 4
    when 'mixed' then p_part between 1 and 4 end, false)
$$;

-- ---------------------------------------------------------------------
-- 2. Câu từ nội dung học tập (042)
-- ---------------------------------------------------------------------
-- Mã câu ổn định (cho điểm xếp hạng "lần đầu đúng trong ngày"): uuid từ md5 của nguồn
create or replace function public.quick_ref_uuid(p text)
returns uuid language sql immutable set search_path = '' as $$
  select md5('quick-src|' || p)::uuid
$$;

-- Xáo 3 phương án, gắn mã a / b / c theo thứ tự đã xáo
create or replace function public.quick_abc(p_opts jsonb)
returns jsonb language sql volatile set search_path = '' as $$
  select coalesce(jsonb_agg(o.v || jsonb_build_object('id', chr(96 + o.n::int)) order by o.n), '[]'::jsonb)
    from (select x.v, row_number() over (order by random()) as n from jsonb_array_elements(p_opts) x(v)) o
$$;

create or replace function public.quick_sign_label(p_code text)
returns text language sql stable set search_path = '' as $$
  select coalesce((select r.label from public.learn_refs r where r.kind = 'sign' and r.key = p_code), '')
$$;

-- Xe đang hiện: id → {name, model}
create or replace function public.quick_vehicle(p_id text)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('name', v.data ->> 'name', 'model', v.data ->> 'model')
    from public.learn_items v where v.kind = 'vehicle' and v.id = p_id and v.published
$$;

-- Ứng viên câu "Ghép biển": route:<mã câu> | rule:<mã biển> | veh:<mã xe>
create or replace function public.quick_match_candidates()
returns table (src text, ref text) language sql stable set search_path = '' as $$
  select 'route', q.id from public.learn_items q
   where q.kind = 'route-question' and q.published
     and exists (select 1 from public.learn_items s where s.kind = 'route-station' and s.id = q.parent and s.published)
  union all
  select 'rule', r.id from public.learn_items r
   where r.kind = 'sign-rule' and r.published
     and (select count(*) from jsonb_array_elements_text(r.data -> 'yes') y where public.quick_vehicle(y) is not null) >= 1
     and (select count(*) from jsonb_array_elements_text(r.data -> 'no') y where public.quick_vehicle(y) is not null) >= 2
  union all
  -- xe → biển: xe bị ≥ 1 biển cấm cấm và ≥ 2 biển cấm khác không cấm
  select 'veh', v.id from public.learn_items v
   where v.kind = 'vehicle' and v.published
     and exists (select 1 from public.learn_items r where r.kind = 'sign-rule' and r.published and coalesce((r.data ->> 'ban')::boolean, true) and r.data -> 'yes' ? v.id)
     and (select count(*) from public.learn_items r where r.kind = 'sign-rule' and r.published and coalesce((r.data ->> 'ban')::boolean, true) and r.data -> 'no' ? v.id) >= 2
$$;

-- Một câu dạng ảnh chụp quick_items: {question_id, part, kind, content, answer, explanation, basis, read_sec, answer_sec, max_points, min_points}
create or replace function public.quick_match_item(p_src text, p_ref text, p_difficulty smallint)
returns jsonb language plpgsql volatile set search_path = '' as $$
declare
  q     public.learn_items;
  d     jsonb;
  v_ans text;
  v_wr  jsonb;
  v_opt jsonb;
  v_ok  text;
  v_yes text[];
  v_no  text[];
  v_flip boolean;
  v_prompt text;
  v_veh jsonb;
  base  jsonb := jsonb_build_object('part', 1, 'read_sec', 5, 'answer_sec', 30, 'max_points', 100, 'min_points', 0);
begin
  if p_src = 'route' then
    select * into q from public.learn_items x where x.kind = 'route-question' and x.id = p_ref and x.published;
    if q.id is null then return null; end if;
    d := q.data;
    v_ans := d ->> 'answer';
    -- Dễ: 2 biển cùng hình dạng; Khó: 2 biển khác hình dạng; Vừa / mọi mức: 1 + 1
    v_wr := case coalesce(p_difficulty, 2)
              when 1 then d -> 'easy'
              when 3 then d -> 'hard'
              else jsonb_build_array(d -> 'easy' -> floor(random() * 2)::int, d -> 'hard' -> floor(random() * 2)::int) end;
    v_opt := public.quick_abc(
      jsonb_build_array(jsonb_build_object('text', v_ans, 'sign', v_ans, 'k', 1))
      || (select jsonb_agg(jsonb_build_object('text', w #>> '{}', 'sign', w #>> '{}', 'k', 0)) from jsonb_array_elements(v_wr) w));
    return base || jsonb_build_object(
      'question_id', public.quick_ref_uuid('route-question:' || q.id), 'kind', 'route_sign',
      'difficulty', coalesce(p_difficulty, 2),
      'content', jsonb_build_object('prompt', d ->> 'prompt', 'scene', jsonb_build_object('type', 'route', 'art', d -> 'art'),
                                    'options', (select jsonb_agg(o - 'k') from jsonb_array_elements(v_opt) o)),
      'answer', jsonb_build_object('choice', (select o ->> 'id' from jsonb_array_elements(v_opt) o where (o ->> 'k') = '1')),
      'explanation', (d ->> 'why') || ' Biển ' || v_ans || ': ' || public.quick_sign_label(v_ans) || '.',
      'basis', jsonb_build_object('sign_code', v_ans));

  elsif p_src = 'rule' then
    select * into q from public.learn_items x where x.kind = 'sign-rule' and x.id = p_ref and x.published;
    if q.id is null then return null; end if;
    v_yes := array(select y from jsonb_array_elements_text(q.data -> 'yes') y where public.quick_vehicle(y) is not null order by random());
    v_no := array(select y from jsonb_array_elements_text(q.data -> 'no') y where public.quick_vehicle(y) is not null order by random());
    if cardinality(v_yes) < 1 or cardinality(v_no) < 2 then return null; end if;
    -- biển cấm có ≥ 2 xe bị cấm: 40% hỏi ngược "không cấm xe nào"
    v_flip := coalesce((q.data ->> 'ban')::boolean, true) and cardinality(v_yes) >= 2 and random() < 0.4;
    v_ok := case when v_flip then v_no[1] else v_yes[1] end;
    v_prompt := case when not coalesce((q.data ->> 'ban')::boolean, true) then 'Xe nào dừng đón, trả khách ở chỗ có biển này?'
                     when v_flip then 'Biển này KHÔNG cấm xe nào?' else 'Biển này CẤM xe nào đi vào?' end;
    v_opt := public.quick_abc(
      (select jsonb_agg(jsonb_build_object('text', public.quick_vehicle(x) ->> 'name', 'vehicle', public.quick_vehicle(x) ->> 'model', 'k', (x = v_ok)::int))
         from unnest(array[v_ok] || case when v_flip then v_yes[1:2] else v_no[1:2] end) x));
    return base || jsonb_build_object(
      'question_id', public.quick_ref_uuid('sign-rule:' || q.id || ':' || v_ok || ':' || v_flip::text), 'kind', 'sign_vehicle',
      'difficulty', 2,
      'content', jsonb_build_object('prompt', v_prompt, 'scene', jsonb_build_object('type', 'sign', 'sign', q.id),
                                    'options', (select jsonb_agg(o - 'k') from jsonb_array_elements(v_opt) o)),
      'answer', jsonb_build_object('choice', (select o ->> 'id' from jsonb_array_elements(v_opt) o where (o ->> 'k') = '1')),
      'explanation', 'Biển ' || q.id || ': ' || public.quick_sign_label(q.id) || ' – đáp án: ' || (public.quick_vehicle(v_ok) ->> 'name') || '.',
      'basis', jsonb_build_object('sign_code', q.id));

  elsif p_src = 'veh' then
    v_veh := public.quick_vehicle(p_ref);
    if v_veh is null then return null; end if;
    v_ok := (select r.id from public.learn_items r where r.kind = 'sign-rule' and r.published and coalesce((r.data ->> 'ban')::boolean, true)
               and r.data -> 'yes' ? p_ref order by random() limit 1);
    v_no := array(select r.id from public.learn_items r where r.kind = 'sign-rule' and r.published and coalesce((r.data ->> 'ban')::boolean, true)
                    and r.data -> 'no' ? p_ref order by random() limit 2);
    if v_ok is null or cardinality(v_no) < 2 then return null; end if;
    v_opt := public.quick_abc(
      (select jsonb_agg(jsonb_build_object('text', x, 'sign', x, 'k', (x = v_ok)::int)) from unnest(array[v_ok] || v_no) x));
    return base || jsonb_build_object(
      'question_id', public.quick_ref_uuid('vehicle-sign:' || p_ref || ':' || v_ok), 'kind', 'sign_vehicle',
      'difficulty', 2,
      'content', jsonb_build_object('prompt', 'Biển nào cấm ' || lower(v_veh ->> 'name') || ' đi vào?',
                                    'scene', jsonb_build_object('type', 'vehicle', 'vehicle', v_veh ->> 'model', 'label', v_veh ->> 'name'),
                                    'options', (select jsonb_agg(o - 'k') from jsonb_array_elements(v_opt) o)),
      'answer', jsonb_build_object('choice', (select o ->> 'id' from jsonb_array_elements(v_opt) o where (o ->> 'k') = '1')),
      'explanation', 'Biển ' || v_ok || ': ' || public.quick_sign_label(v_ok) || '.',
      'basis', jsonb_build_object('sign_code', v_ok));
  end if;
  return null;
end $$;

-- Câu tự sinh (Edge Function gửi lên – service_role): kiểm dạng trước khi chụp vào quick_items
create or replace function public.quick_gen_ok(g jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  v_ids text[];
begin
  if jsonb_typeof(g) <> 'object' or g ->> 'kind' is distinct from 'yield_scene' or pg_column_size(g) > 40000 then return false; end if;
  if jsonb_typeof(g -> 'content') <> 'object' or jsonb_typeof(g -> 'content' -> 'options') <> 'array'
     or jsonb_array_length(g -> 'content' -> 'options') not between 2 and 6
     or jsonb_typeof(g -> 'content' -> 'prompt') <> 'string' or jsonb_typeof(g -> 'content' -> 'scene') <> 'object' then
    return false;
  end if;
  v_ids := array(select o ->> 'id' from jsonb_array_elements(g -> 'content' -> 'options') o);
  if exists (select 1 from unnest(v_ids) i where i is null or i !~ '^[a-f]$') or (select count(distinct i) from unnest(v_ids) i) <> cardinality(v_ids) then
    return false;
  end if;
  return coalesce((g -> 'answer' ->> 'choice') = any (v_ids), false)
     and coalesce((g ->> 'question_id') ~ '^[0-9a-f-]{36}$', false)
     and coalesce((g ->> 'answer_sec')::int between 10 and 120, false);
end $$;

-- ---------------------------------------------------------------------
-- 3. Chọn câu: kho đề + ghép biển + câu tự sinh
-- ---------------------------------------------------------------------
drop function if exists public.quick_fill_items(uuid, uuid, text, int, smallint, text);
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
      select m.src, m.ref from public.quick_match_candidates() m
       where p_mode in ('match', 'mixed') and p_tag is null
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
      pl := public.quick_match_item(c.src, c.ref, p_difficulty);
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

-- Danh mục chế độ: match đếm câu ghép biển (+ kho đề với mixed); yield = máy tự sinh (count null)
create or replace function public.quick_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  with m(mode) as (values ('sign'), ('knowledge'), ('situation'), ('priority'), ('mixed'), ('match')),
  learn as (select count(*) n from public.quick_match_candidates()),
  c as (
    select m.mode,
           (select count(*) from public.contest_questions q where q.status = 'approved' and public.quick_mode_part_ok(m.mode, q.part))
           + case when m.mode in ('match', 'mixed') then (select n from learn) else 0 end as n
      from m)
  select jsonb_build_object(
    'modes', (select jsonb_agg(jsonb_build_object('mode', c.mode, 'count', c.n,
                       'enabled', c.n >= public.app_setting_int('quick_mode_min_questions', 10))) from c)
             || jsonb_build_array(jsonb_build_object('mode', 'yield', 'count', null, 'generated', true,
                       'enabled', public.app_setting_int('quick_yield_enabled', 1) = 1)),
    'tags', coalesce((select jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label, 'count', x.n) order by t.sort_order, t.label)
                        from public.contest_tags t
                        join lateral (select count(*) n from public.contest_questions q
                                       where q.status = 'approved' and t.slug = any (q.tags)) x on x.n > 0), '[]'::jsonb))
$$;

-- ---------------------------------------------------------------------
-- 4. Bắt đầu lượt một mình / tạo phòng
-- ---------------------------------------------------------------------
-- Phần chung (kiểm chế độ, giới hạn, tạo lượt, chọn câu). p_gen chỉ đến từ service_role.
create or replace function public.quick_solo_create(p_mode text, p_count int, p_device uuid, p_difficulty int, p_tag text,
                                                    p_user uuid, p_ip text, p_gen jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ticket text := public.quick_new_ticket();
  v_id     uuid;
  v_n      int;
begin
  if p_mode not in ('sign', 'knowledge', 'situation', 'priority', 'mixed', 'match', 'yield') or p_count not in (5, 10, 20) or p_device is null
     or (p_difficulty is not null and p_difficulty not between 1 and 3) then
    raise exception 'quick_invalid' using errcode = '22023';
  end if;
  if not ((public.quick_catalog() -> 'modes') @> jsonb_build_array(jsonb_build_object('mode', p_mode, 'enabled', true))) then
    raise exception 'quick_mode_unavailable' using errcode = '22023';
  end if;
  -- SECURITY: giới hạn chính theo thiết bị; theo IP chỉ ngưỡng rộng
  if (select count(*) from public.quick_sessions s where s.device_id = p_device and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('quick_solo_per_device_hour', 60)
     or (p_ip is not null and (select count(*) from public.quick_sessions s where s.created_ip = p_ip and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('quick_solo_per_ip_hour', 1500)) then
    raise exception 'quick_rate_limited' using errcode = '22023';
  end if;
  insert into public.quick_sessions (mode, total, device_id, ticket_hash, user_id, created_ip)
  values (p_mode, p_count, p_device, public.quick_hash(v_ticket), p_user, p_ip)
  returning id into v_id;
  v_n := public.quick_fill_items(v_id, null, p_mode, p_count, p_difficulty::smallint, nullif(trim(p_tag), ''), p_gen);
  if v_n = 0 then raise exception 'quick_no_questions' using errcode = '22023'; end if;
  update public.quick_sessions set total = v_n where id = v_id;
  return jsonb_build_object('session_id', v_id, 'ticket', v_ticket, 'total', v_n);
end $$;

-- Trình duyệt gọi thẳng (mọi chế độ trừ yield – câu tự sinh phải qua Edge Function)
create or replace function public.quick_solo_start(p_mode text, p_count int, p_device uuid,
                                                   p_difficulty int default null, p_tag text default null)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
begin
  if p_mode = 'yield' then raise exception 'quick_invalid' using errcode = '22023'; end if;
  return public.quick_solo_create(p_mode, p_count, p_device, p_difficulty, p_tag, public.quick_uid(), public.contest_request_ip(), null);
end $$;

-- Edge Function quick-room (service_role): lượt một mình có câu tự sinh
create or replace function public.quick_solo_start_gen(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
begin
  return public.quick_solo_create(p ->> 'mode', nullif(p ->> 'count', '')::int, nullif(p ->> 'device_id', '')::uuid,
                                  nullif(p ->> 'difficulty', '')::int, null, nullif(p ->> 'user_id', '')::uuid,
                                  left(nullif(p ->> 'ip', ''), 64), p -> 'gen');
end $$;

create or replace function public.quick_room_create(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_mode   text := p ->> 'mode';
  v_count  int := nullif(p ->> 'count', '')::int;
  v_device uuid := nullif(p ->> 'device_id', '')::uuid;
  v_user   uuid := nullif(p ->> 'user_id', '')::uuid;
  v_ip     text := left(nullif(p ->> 'ip', ''), 64);
  v_diff   int := nullif(p ->> 'difficulty', '')::int;
  v_ticket text := public.quick_new_ticket();
  v_code   text;
  v_id     uuid;
  v_n      int;
begin
  if v_mode not in ('sign', 'knowledge', 'situation', 'priority', 'mixed', 'match', 'yield') or v_count not in (5, 10, 20) or v_device is null
     or (v_diff is not null and v_diff not between 1 and 3) then
    raise exception 'quick_invalid' using errcode = '22023';
  end if;
  if not ((public.quick_catalog() -> 'modes') @> jsonb_build_array(jsonb_build_object('mode', v_mode, 'enabled', true))) then
    raise exception 'quick_mode_unavailable' using errcode = '22023';
  end if;
  -- SECURITY: chống tạo phòng hàng loạt – theo thiết bị, tài khoản; IP ngưỡng rộng
  if (select count(*) from public.quick_rooms r where r.host_device = v_device and r.status <> 'finished')
       >= public.app_setting_int('quick_rooms_per_device', 3)
     or (v_user is not null and (select count(*) from public.quick_rooms r where r.host_user = v_user and r.status <> 'finished')
       >= public.app_setting_int('quick_rooms_per_account', 5)) then
    raise exception 'quick_room_limit' using errcode = '22023';
  end if;
  if v_ip is not null and (select count(*) from public.quick_rooms r where r.created_ip = v_ip and r.created_at > now() - interval '1 hour')
       >= public.app_setting_int('quick_rooms_per_ip_hour', 40) then
    raise exception 'quick_rate_limited' using errcode = '22023';
  end if;
  for k in 1 .. 30 loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.quick_rooms r where r.code = v_code and r.status <> 'finished');
    v_code := null;
  end loop;
  if v_code is null then raise exception 'quick_busy' using errcode = '22023'; end if;
  insert into public.quick_rooms (code, mode, total, host_hash, host_device, host_user, created_ip)
  values (v_code, v_mode, v_count, public.quick_hash(v_ticket), v_device, v_user, v_ip) returning id into v_id;
  v_n := public.quick_fill_items(null, v_id, v_mode, v_count, v_diff::smallint, nullif(trim(p ->> 'tag'), ''), p -> 'gen');
  if v_n = 0 then raise exception 'quick_no_questions' using errcode = '22023'; end if;
  update public.quick_rooms set total = v_n where id = v_id;
  return jsonb_build_object('room_id', v_id, 'code', v_code, 'host_ticket', v_ticket,
                            'channel', 'quick:' || v_id::text || ':' || (select r.channel_key from public.quick_rooms r where r.id = v_id));
end $$;

-- ---------------------------------------------------------------------
-- 5. Màn hình một câu: thêm cảnh (scene) + căn cứ dạng danh sách mã (câu tự sinh)
-- ---------------------------------------------------------------------
create or replace function public.quick_view(i public.quick_items, p_round uuid, p_read timestamptz, p_rev timestamptz,
                                             p_dead timestamptz, p_closed boolean, p_my jsonb, p_result jsonb)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_now   timestamptz := now();
  v_phase text := case when p_closed then 'closed' when v_now < p_rev then 'reading' else 'answering' end;
  v_open  int;
  v_out   jsonb;
begin
  v_out := jsonb_build_object(
    'round_id', p_round, 'item_id', i.id, 'part', i.part, 'position', i.idx, 'kind', i.kind, 'scoring', 'speed',
    'attempt', 1, 'phase', v_phase, 'read_at', p_read, 'revealed_at', p_rev, 'deadline_at', p_dead,
    'answer_sec', i.answer_sec, 'max_points', i.max_points, 'paused', false);
  if v_now < p_read and not p_closed then return v_out; end if;   -- đang đếm ngược: chưa có đề
  v_out := v_out || jsonb_build_object('prompt', i.content -> 'prompt');
  if i.content ? 'scene' then v_out := v_out || jsonb_build_object('scene', i.content -> 'scene'); end if;
  if i.kind = 'sign_puzzle' then
    v_open := case when v_phase = 'closed' then 4 when v_phase = 'reading' then 1
                   else least(4, 1 + floor(extract(epoch from (v_now - p_rev)) / coalesce(i.piece_sec, 10))::int) end;
    v_out := v_out || jsonb_build_object(
      'piece_sec', coalesce(i.piece_sec, 10), 'pieces_open', v_open,
      'tiles', (select coalesce(jsonb_agg(jsonb_build_object('pos', o.pos, 'media', i.content -> 'tiles' -> (o.pos - 1)) order by o.n), '[]'::jsonb)
                  from unnest(coalesce(i.piece_order, array[1, 2, 3, 4]::smallint[])) with ordinality as o(pos, n)
                 where o.n <= v_open));
  else
    v_out := v_out || jsonb_build_object('media', i.content -> 'media');
  end if;
  if v_phase in ('answering', 'closed') then v_out := v_out || jsonb_build_object('options', i.content -> 'options'); end if;
  if p_my is not null then v_out := v_out || jsonb_build_object('my_answer', p_my); end if;
  if v_phase = 'closed' then
    v_out := v_out || jsonb_build_object(
      'answer', i.answer, 'explanation', i.explanation,
      'basis', jsonb_strip_nulls(jsonb_build_object(
        'type', i.basis -> 'type', 'document', i.basis -> 'document', 'article', i.basis -> 'article',
        'clause', i.basis -> 'clause', 'question_no_600', i.basis -> 'question_no_600', 'sign_code', i.basis -> 'sign_code',
        'excerpt', i.basis -> 'excerpt', 'url', i.basis -> 'url', 'codes', i.basis -> 'codes')),
      'full_image', case when i.kind = 'sign_puzzle' then i.content -> 'full_image' end,
      'result', coalesce(p_result, jsonb_build_object('answered', false, 'points', 0)));
  end if;
  return v_out;
end $$;

revoke all on function public.quick_ref_uuid(text), public.quick_abc(jsonb), public.quick_sign_label(text), public.quick_vehicle(text),
  public.quick_match_candidates(), public.quick_match_item(text, text, smallint), public.quick_gen_ok(jsonb),
  public.quick_fill_items(uuid, uuid, text, int, smallint, text, jsonb),
  public.quick_solo_create(text, int, uuid, int, text, uuid, text, jsonb), public.quick_solo_start_gen(jsonb),
  public.quick_view(public.quick_items, uuid, timestamptz, timestamptz, timestamptz, boolean, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.quick_solo_start_gen(jsonb), public.quick_room_create(jsonb) to service_role;
grant execute on function public.quick_catalog(), public.quick_solo_start(text, int, uuid, int, text) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
