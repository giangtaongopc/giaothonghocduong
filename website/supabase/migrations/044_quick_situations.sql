-- =====================================================================
-- 044 – CHƠI NHANH: TÌNH HUỐNG 3D CẢNH MÁY TỰ SINH (GĐ2, người dùng 04/11/2026) – chế độ "scene3d".
--   Mỗi câu = một tình huống trên đường đang hiện (sit_items – migration 032, thầy cô sửa ở Nội dung tình huống) + một HẠT
--   GIỐNG NGẪU NHIÊN do máy chủ chọn. Máy học sinh dựng cảnh 3D từ hạt giống bằng Thuật toán A (src/situations/variants.ts:
--   đổi tốc độ, vị trí, màu xe, có / không xe phụ, cách bố trí biển; biến thể chỉ dùng khi mô phỏng lại vẫn chứng minh bài
--   học). Hạt giống chỉ đổi CẢNH, không đổi ĐÁP ÁN → đáp án lấy từ sit_choices (outcome 'safe'), chấm ở máy chủ như mọi câu.
--   Cảnh chạy tới lúc phải quyết định rồi dừng; đóng câu thì phát cách xử lý đúng.
-- Không gộp vào Tổng hợp (cảnh 3D nặng – phòng đông điện thoại yếu). Chạy SAU 043. Chạy lại nhiều lần được.
--
-- SECURITY: không thêm bảng; hạt giống do máy chủ chọn; đáp án / lời giải / căn cứ chỉ trả về khi câu đóng (quick_view).
-- =====================================================================

begin;

alter table public.quick_sessions drop constraint if exists quick_sessions_mode_check;
alter table public.quick_sessions add constraint quick_sessions_mode_check
  check (mode in ('sign', 'knowledge', 'situation', 'priority', 'mixed', 'match', 'yield', 'scene3d'));
alter table public.quick_rooms drop constraint if exists quick_rooms_mode_check;
alter table public.quick_rooms add constraint quick_rooms_mode_check
  check (mode in ('sign', 'knowledge', 'situation', 'priority', 'mixed', 'match', 'yield', 'scene3d'));

-- Danh sách chế độ một chỗ (lần sau thêm chế độ chỉ sửa hàm này + ràng buộc bảng)
create or replace function public.quick_mode_valid(p_mode text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p_mode in ('sign', 'knowledge', 'situation', 'priority', 'mixed', 'match', 'yield', 'scene3d'), false)
$$;

-- Tình huống chơi được: đang hiện + kịch bản 3D có đúng một lựa chọn an toàn + đủ 3 lựa chọn khớp sit_choices
create or replace function public.quick_sit_candidates()
returns table (id text) language sql stable set search_path = '' as $$
  select i.id from public.sit_items i
   where i.published
     and (select count(*) from public.sit_choices c where c.situation_id = i.base_id and c.outcome = 'safe') = 1
     and (select count(*) from jsonb_array_elements(i.choices) x
           where exists (select 1 from public.sit_choices c where c.situation_id = i.base_id and c.choice_id = x ->> 'id')) = 3
$$;

create or replace function public.quick_sit_item(p_id text)
returns jsonb language plpgsql volatile set search_path = '' as $$
declare
  i     public.sit_items;
  v_opt jsonb;
  v_ok  text;
begin
  select * into i from public.sit_items x where x.id = p_id and x.published;
  if i.id is null then return null; end if;
  v_ok := (select c.choice_id from public.sit_choices c where c.situation_id = i.base_id and c.outcome = 'safe');
  if v_ok is null then return null; end if;
  v_opt := public.quick_abc((select jsonb_agg(jsonb_build_object('text', x ->> 'text', 'k', ((x ->> 'id') = v_ok)::int)) from jsonb_array_elements(i.choices) x));
  return jsonb_build_object(
    'question_id', public.quick_ref_uuid('situation:' || i.id), 'part', 2, 'kind', 'situation_3d',
    'read_sec', 10, 'answer_sec', 30, 'max_points', 100, 'min_points', 0,
    'content', jsonb_build_object(
      'prompt', i.question,
      -- SECURITY: hạt giống do máy chủ chọn (0 … 2^32 − 1); máy học sinh chỉ dựng lại cảnh
      'scene', jsonb_build_object('type', 'situation', 'situation', i.base_id, 'seed', floor(random() * 4294967296)::bigint,
                                  'title', i.title, 'brief', i.brief),
      'options', (select jsonb_agg(o - 'k') from jsonb_array_elements(v_opt) o)),
    'answer', jsonb_build_object('choice', (select o ->> 'id' from jsonb_array_elements(v_opt) o where (o ->> 'k') = '1')),
    'explanation', left(trim(coalesce((select x ->> 'explain' from jsonb_array_elements(i.choices) x where x ->> 'id' = v_ok), '') || ' ' || i.lesson), 1500),
    'basis', jsonb_build_object('codes', coalesce((
      select jsonb_agg(jsonb_build_object('doc', 'LUAT36', 'ref', l ->> 'key', 'label', r.label))
        from jsonb_array_elements(i.laws) l join public.learn_refs r on r.kind = 'law36' and r.key = l ->> 'key'), '[]'::jsonb)));
end $$;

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
      union all
      select 'sit', s.id from public.quick_sit_candidates() s
       where p_mode = 'scene3d'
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
      pl := case when c.src = 'sit' then public.quick_sit_item(c.ref) else public.quick_match_item(c.src, c.ref, p_difficulty) end;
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
    'modes', (select jsonb_agg(jsonb_build_object('mode', c.mode, 'count', c.n, 'generated', c.mode = 'scene3d',
                       'enabled', c.n >= case when c.mode = 'scene3d' then 5 else public.app_setting_int('quick_mode_min_questions', 10) end)) from c)
             || jsonb_build_array(jsonb_build_object('mode', 'yield', 'count', null, 'generated', true,
                       'enabled', public.app_setting_int('quick_yield_enabled', 1) = 1)),
    'tags', coalesce((select jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label, 'count', x.n) order by t.sort_order, t.label)
                        from public.contest_tags t
                        join lateral (select count(*) n from public.contest_questions q
                                       where q.status = 'approved' and t.slug = any (q.tags)) x on x.n > 0), '[]'::jsonb))
$$;

create or replace function public.quick_solo_create(p_mode text, p_count int, p_device uuid, p_difficulty int, p_tag text,
                                                    p_user uuid, p_ip text, p_gen jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ticket text := public.quick_new_ticket();
  v_id     uuid;
  v_n      int;
begin
  if not public.quick_mode_valid(p_mode) or p_count not in (5, 10, 20) or p_device is null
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
  if not public.quick_mode_valid(v_mode) or v_count not in (5, 10, 20) or v_device is null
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

revoke all on function public.quick_mode_valid(text), public.quick_sit_candidates(), public.quick_sit_item(text),
  public.quick_fill_items(uuid, uuid, text, int, smallint, text, jsonb),
  public.quick_solo_create(text, int, uuid, int, text, uuid, text, jsonb)
  from public, anon, authenticated;
grant execute on function public.quick_room_create(jsonb) to service_role;
grant execute on function public.quick_catalog() to anon, authenticated;

commit;

notify pgrst, 'reload schema';
