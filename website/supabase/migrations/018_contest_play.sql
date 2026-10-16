-- =====================================================================
-- 018 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 5: lõi câu hỏi thời gian thực (đặc tả Doc/promptcauhoi.md mục 4, 10, 11.6).
-- Chạy SAU 017. Chạy lại nhiều lần được.
--
-- Luồng một câu: giao câu (tạo "lượt" ngay khi tới lượt) → ĐỌC ĐỀ (chưa có lựa chọn) → TRẢ LỜI (tính giờ từ revealed_at)
-- → ĐÓNG (hết giờ + ân hạn 1,5 giây / mọi người đã trả lời / giáo viên đóng) → mới có đáp án, giải thích, điểm.
--   * Đủ thiết bị: mỗi học sinh tự đi câu của PHẦN MÌNH (contest_next) – lượt riêng từng chỗ.
--   * Ít thiết bị: giáo viên giao câu chung cả phòng (contest_team_next), hết phần → cổng sẵn sàng phần sau
--     ("Ai thi phần này?" + Sẵn sàng) → giáo viên mở phần (contest_part_start). Tạm dừng cả phòng: deadline lùi đúng
--     bằng khoảng dừng.
-- Chấm: câu chọn – điểm theo giây (tối đa → sàn khi đúng, 0 khi sai); câu xếp hạng (Phần 3) – 40–30–20–10 (% điểm tối đa)
-- cho người đúng hoàn toàn, chốt khi mọi người cùng câu đã xong.
--
-- SECURITY:
--   * Giờ, thời gian làm, đúng / sai, điểm đều tính ở SERVER (client chỉ gửi lựa chọn). Sửa giờ máy không ảnh hưởng.
--   * Mỗi chỗ mỗi câu MỘT dòng (unique) + khoá idempotency do client tạo: gửi lại bao nhiêu lần cũng một dòng, điểm không đổi.
--   * Trả lời phải đúng chỗ ĐÃ DUYỆT + đúng máy (contest_my_seat), đúng lượt đang mở; quá hạn (sau ân hạn) → từ chối.
--   * Đáp án chỉ trả qua contest_round_view khi câu đã đóng (012) – hàm trả lời không cho biết đúng / sai.
-- =====================================================================

begin;

-- Phòng ít thiết bị: 'play' = đang chạy câu của phần hiện tại · 'gate' = chờ đổi người + sẵn sàng phần tiếp theo
alter table public.contest_rooms add column if not exists part_state text not null default 'play';
alter table public.contest_rooms drop constraint if exists contest_rooms_part_state_check;
alter table public.contest_rooms add constraint contest_rooms_part_state_check check (part_state in ('play', 'gate'));

-- ---------------------------------------------------------------------
-- 1. Chấm (bản SQL của src/contest/scoring.ts – test so khớp)
-- ---------------------------------------------------------------------
-- Lựa chọn hợp lệ với dạng câu (chỉ id có trong câu; cỡ giới hạn) – chặn dữ liệu lạ trước khi chấm
-- SECURITY: mọi nhánh trả true / false (không bao giờ NULL – NULL trong "if not …" sẽ lọt qua kiểm tra)
create or replace function public.contest_response_ok(p_kind text, p_options jsonb, p_response jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  v_ids text[] := array(select o ->> 'id' from jsonb_array_elements(coalesce(p_options, '[]'::jsonb)) o);
  v_n   int;
begin
  if p_response is null or jsonb_typeof(p_response) <> 'object' then return false; end if;
  if p_kind = 'priority_order' then
    if (select count(*) from jsonb_object_keys(p_response) k where k <> 'order') > 0 then return false; end if;
    if jsonb_typeof(p_response -> 'order') <> 'array' then return false; end if;
    v_n := jsonb_array_length(p_response -> 'order');
    return coalesce(v_n between 1 and 6
       and not exists (select 1 from jsonb_array_elements(p_response -> 'order') e
                        where jsonb_typeof(e) <> 'string' or not coalesce((e #>> '{}') = any (v_ids), false)), false);
  elsif p_kind = 'priority_match' then
    if (select count(*) from jsonb_object_keys(p_response) k where k <> 'pairs') > 0 then return false; end if;
    if jsonb_typeof(p_response -> 'pairs') <> 'object' then return false; end if;
    return coalesce((select count(*) from jsonb_object_keys(p_response -> 'pairs')) between 1 and 6
       and not exists (select 1 from jsonb_each(p_response -> 'pairs') e
                        where not coalesce(e.key = any (v_ids), false) or jsonb_typeof(e.value) <> 'string'
                           or not coalesce((e.value #>> '{}') = any (v_ids), false)), false);
  else
    if (select count(*) from jsonb_object_keys(p_response) k where k <> 'choice') > 0 then return false; end if;
    return coalesce(jsonb_typeof(p_response -> 'choice') = 'string' and (p_response ->> 'choice') = any (v_ids), false);
  end if;
end $$;

create or replace function public.contest_is_correct(p_kind text, p_answer jsonb, p_response jsonb)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  v_order text[];
  v_keys  text[];
begin
  if p_kind = 'priority_order' then
    v_order := array(select jsonb_array_elements_text(coalesce(p_response -> 'order', '[]'::jsonb)));
    v_keys := array(select k from jsonb_object_keys(coalesce(p_answer -> 'levels', '{}'::jsonb)) k);
    if cardinality(v_order) <> cardinality(v_keys) or cardinality(v_order) = 0
       or (select count(distinct x) from unnest(v_order) x) <> cardinality(v_order)
       or exists (select 1 from unnest(v_order) x where not (x = any (v_keys))) then
      return false;
    end if;
    -- Nhiều xe cùng mức (Điều 27 khoản 2) → đúng khi mức không giảm từ trên xuống
    return not exists (
      select 1 from unnest(v_order) with ordinality o(id, n)
        join unnest(v_order) with ordinality p(id, n) on p.n = o.n - 1
       where (p_answer -> 'levels' ->> p.id)::int > (p_answer -> 'levels' ->> o.id)::int);
  elsif p_kind = 'priority_match' then
    v_keys := array(select k from jsonb_object_keys(coalesce(p_answer -> 'pairs', '{}'::jsonb)) k);
    return coalesce(cardinality(v_keys) > 0
       and (select count(*) from jsonb_object_keys(coalesce(p_response -> 'pairs', '{}'::jsonb))) = cardinality(v_keys)
       and not exists (select 1 from unnest(v_keys) k
                        where (p_response -> 'pairs' ->> k) is distinct from (p_answer -> 'pairs' ->> k)), false);
  else
    return coalesce(jsonb_typeof(p_response -> 'choice') = 'string' and (p_response ->> 'choice') = (p_answer ->> 'choice'), false);
  end if;
end $$;

-- Điểm theo giây: đúng → từ điểm tối đa giảm dần về điểm sàn khi hết giờ; sai → 0 (khớp speedPoints)
create or replace function public.contest_speed_points(p_correct boolean, p_max int, p_min int, p_answer_sec int, p_elapsed_ms int)
returns int language sql immutable set search_path = '' as $$
  select case when not p_correct then 0
              else greatest(p_min, round(p_max::numeric * (p_answer_sec * 1000 - least(greatest(p_elapsed_ms, 0), p_answer_sec * 1000))
                                         / (p_answer_sec * 1000))::int) end;
$$;

-- ---------------------------------------------------------------------
-- 2. Tiện ích lượt
-- ---------------------------------------------------------------------
-- Thứ tự mở 4 mảnh biển: ngẫu nhiên; 'key_last' → mảnh chứa ký hiệu đặc trưng mở sau cùng
create or replace function public.contest_piece_order(p_item public.contest_room_items)
returns smallint[] language sql volatile set search_path = '' as $$
  select array(select x.pos::smallint from (select p as pos from generate_series(1, 4) p) x
                order by case when p_item.piece_mode = 'key_last'
                                   and x.pos = nullif(p_item.content ->> 'key_tile', '')::int then 1 else 0 end,
                         random());
$$;

-- Tạo lượt mới cho một câu (giờ server). Phòng đang tạm dừng → không giao câu.
create or replace function public.contest_round_open(p_item uuid, p_seat uuid, p_attempt smallint, p_at timestamptz)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  i    public.contest_room_items;
  v_id uuid;
begin
  select * into i from public.contest_room_items where id = p_item;
  insert into public.contest_rounds (room_id, item_id, seat_id, attempt, read_at, revealed_at, deadline_at, piece_order)
  values (i.room_id, i.id, p_seat, p_attempt, p_at, p_at + make_interval(secs => i.read_sec),
          p_at + make_interval(secs => i.read_sec + i.answer_sec),
          case when i.kind = 'sign_puzzle' then public.contest_piece_order(i) end)
  returning id into v_id;
  return v_id;
end $$;

-- Chỗ / đội đang thi phần này (đã duyệt, không bị bỏ qua)
create or replace function public.contest_active_seats(p_room uuid, p_part smallint)
returns setof uuid language sql security definer set search_path = '' stable as $$
  select s.id from public.contest_seats s join public.contest_rooms r on r.id = s.room_id
   where s.room_id = p_room and s.status = 'approved'
     and (r.mode = 'per_team' or s.part = p_part)
     and not exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id = s.id)
     and not exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id is null
                       and k.team_id = s.team_id and k.part = p_part);
$$;

-- Câu xếp hạng (40–30–20–10): chốt hạng khi mọi chỗ đang thi câu đó đã trả lời hoặc lượt của họ đã đóng.
-- Hạng tính trong số câu trả lời ĐÚNG HOÀN TOÀN, nhanh hơn trước (thời gian server), bằng nhau → nhận trước.
create or replace function public.contest_finalize_ranks(p_item uuid)
returns boolean language plpgsql security definer set search_path = '' volatile as $$
declare
  i public.contest_room_items;
  c_share constant numeric[] := array[1, 0.75, 0.5, 0.25];
begin
  select * into i from public.contest_room_items where id = p_item;
  if i.id is null or i.scoring <> 'rank' then return false; end if;
  if not exists (select 1 from public.contest_answers a where a.item_id = i.id and a.points is null) then return true; end if;
  if exists (
    select 1 from public.contest_active_seats(i.room_id, i.part) s(id)
     where not exists (select 1 from public.contest_answers a where a.item_id = i.id and a.seat_id = s.id)
       and not exists (select 1 from public.contest_rounds r
                        where r.item_id = i.id and r.voided_at is null and (r.seat_id = s.id or r.seat_id is null)
                          and public.contest_round_closed(r.id, s.id))) then
    return false;
  end if;
  update public.contest_answers a
     set rank = x.rk, points = case when x.rk between 1 and 4 then round(i.max_points * c_share[x.rk])::int else 0 end
    from (select a2.id, case when a2.is_correct then row_number() over (partition by a2.is_correct order by a2.elapsed_ms, a2.received_at) end as rk
            from public.contest_answers a2 where a2.item_id = i.id) x
   where a.id = x.id;
  return true;
end $$;

-- Chốt hạng mọi câu xếp hạng còn treo của phòng (gọi kèm các thao tác ghi: trả lời, câu tiếp, nhịp online)
create or replace function public.contest_finalize_room(p_room uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v_item uuid;
begin
  for v_item in select distinct a.item_id from public.contest_answers a join public.contest_room_items i on i.id = a.item_id
                 where a.room_id = p_room and i.scoring = 'rank' and a.points is null loop
    perform public.contest_finalize_ranks(v_item);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 3. Học sinh: câu tiếp (đủ thiết bị) · trả lời · media của lượt
-- ---------------------------------------------------------------------
-- Đủ thiết bị: mỗi bạn tự đi câu của phần mình. Câu đang mở chưa đóng → trả lại câu đó (không bỏ qua được).
create or replace function public.contest_next(p_room uuid, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  s      public.contest_seats := public.contest_my_seat(p_room, p_device);
  rm     public.contest_rooms;
  r      public.contest_rounds;
  v_item uuid;
begin
  select * into rm from public.contest_rooms where id = p_room;
  if rm.mode <> 'per_student' then raise exception 'contest_wrong_mode' using errcode = '22023'; end if;
  if rm.status <> 'running' then raise exception 'contest_not_running' using errcode = '22023'; end if;
  if now() < rm.start_at then raise exception 'contest_not_started' using errcode = '22023'; end if;
  if exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id = s.id) then
    raise exception 'contest_skipped' using errcode = '22023';
  end if;
  perform public.contest_finalize_room(p_room);
  select * into r from public.contest_rounds x where x.seat_id = s.id and x.voided_at is null order by x.created_at desc limit 1;
  if r.id is not null and not public.contest_round_closed(r.id, s.id) then
    return public.contest_my_state(p_room, p_device);
  end if;
  select i.id into v_item from public.contest_room_items i
   where i.room_id = p_room and i.part = s.part
     and not exists (select 1 from public.contest_rounds x where x.item_id = i.id and x.seat_id = s.id and x.voided_at is null)
   order by i.position limit 1;
  if v_item is null then
    -- Hết câu: "Bạn đã hoàn thành phần thi – chờ kết quả"
    update public.contest_seats set finished_at = coalesce(finished_at, now()) where id = s.id;
    perform public.contest_notify(p_room);
  else
    perform public.contest_round_open(v_item, s.id, 1::smallint, now());
  end if;
  return public.contest_my_state(p_room, p_device);
end $$;

-- Trả lời. p_idem: khoá do client tạo cho lượt này (gửi lại khi mất mạng – cùng khoá → cùng một dòng).
-- Trả {ok, status: 'saved' | 'duplicate', received_at, elapsed_ms} hoặc {ok: false, error}. KHÔNG trả đúng / sai.
create or replace function public.contest_answer(p_round uuid, p_device uuid, p_idem uuid, p_response jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  r      public.contest_rounds;
  rm     public.contest_rooms;
  s      public.contest_seats;
  i      public.contest_room_items;
  a      public.contest_answers;
  v_now  timestamptz;
  v_el   int;
  v_ok   boolean;
  v_pts  int;
begin
  if p_idem is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  select * into r from public.contest_rounds where id = p_round;
  if r.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  s := public.contest_my_seat(r.room_id, p_device);   -- SECURITY: chỗ đã duyệt + đúng máy
  select * into rm from public.contest_rooms where id = r.room_id;
  select * into i from public.contest_room_items where id = r.item_id;
  -- SECURITY: lượt riêng của chỗ khác → từ chối ngay (trước cả kiểm tra trùng)
  if rm.mode = 'per_student' and r.seat_id is distinct from s.id then raise exception 'not allowed' using errcode = '42501'; end if;

  -- Idempotency: cùng khoá → trả lại kết quả cũ, không ghi thêm
  select * into a from public.contest_answers x where x.idem_key = p_idem;
  if a.id is not null then
    if a.seat_id <> s.id then raise exception 'not allowed' using errcode = '42501'; end if;
    return jsonb_build_object('ok', true, 'status', 'duplicate', 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms);
  end if;
  select * into a from public.contest_answers x where x.seat_id = s.id and x.item_id = i.id;
  if a.id is not null then
    return jsonb_build_object('ok', true, 'status', 'duplicate', 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms);
  end if;

  -- Đúng lượt đang mở của chính mình
  if r.voided_at is not null or rm.status not in ('running', 'paused') then return jsonb_build_object('ok', false, 'error', 'closed'); end if;
  if rm.mode = 'per_student' then
    if r.seat_id is distinct from s.id then raise exception 'not allowed' using errcode = '42501'; end if;
  else
    if r.seat_id is not null or i.part <> rm.current_part or rm.part_state <> 'play' then
      return jsonb_build_object('ok', false, 'error', 'closed');
    end if;
  end if;
  if not exists (select 1 from public.contest_active_seats(rm.id, i.part) x(id) where x.id = s.id) then
    return jsonb_build_object('ok', false, 'error', 'skipped');
  end if;
  if exists (select 1 from public.contest_pauses p where p.room_id = rm.id and p.ended_at is null) then
    return jsonb_build_object('ok', false, 'error', 'paused');
  end if;
  v_now := public.contest_room_now(rm.id);
  if v_now < r.revealed_at then return jsonb_build_object('ok', false, 'error', 'not_open'); end if;
  -- Ân hạn 1,5 giây theo giờ server nhận (mạng chậm) – quá ân hạn / đã đóng → từ chối
  if r.closed_at is not null or v_now > r.deadline_at + public.contest_grace() then
    return jsonb_build_object('ok', false, 'error', 'too_late');
  end if;
  if pg_column_size(p_response) > 2048 or not public.contest_response_ok(i.kind, i.content -> 'options', p_response) then
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;

  -- SECURITY: thời gian làm tính ở server, chặn trong [0, thời gian trả lời] (trong ân hạn = hết giờ)
  v_el := least(greatest((extract(epoch from (v_now - r.revealed_at)) * 1000)::int, 0), i.answer_sec * 1000);
  v_ok := public.contest_is_correct(i.kind, i.answer, p_response);
  v_pts := case when i.scoring = 'rank' then null
                else public.contest_speed_points(v_ok, i.max_points, i.min_points, i.answer_sec, v_el) end;
  begin
    insert into public.contest_answers (room_id, round_id, item_id, seat_id, idem_key, response, received_at, elapsed_ms,
                                        is_correct, points)
    values (rm.id, r.id, i.id, s.id, p_idem, p_response, v_now, v_el, v_ok, v_pts)
    returning * into a;
  exception when unique_violation then
    -- Hai lần gửi cùng lúc: lần kia đã ghi trước
    select * into a from public.contest_answers x where x.seat_id = s.id and x.item_id = i.id;
    return jsonb_build_object('ok', true, 'status', 'duplicate', 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms);
  end;

  -- Ít thiết bị: mọi đội đang thi đã trả lời → đóng câu sớm
  if rm.mode = 'per_team' and not exists (
       select 1 from public.contest_active_seats(rm.id, i.part) x(id)
        where not exists (select 1 from public.contest_answers y where y.item_id = i.id and y.seat_id = x.id)) then
    update public.contest_rounds set closed_at = now() where id = r.id and closed_at is null;
  end if;
  if i.scoring = 'rank' then perform public.contest_finalize_ranks(i.id); end if;
  perform public.contest_notify(rm.id, 'answer');
  return jsonb_build_object('ok', true, 'status', 'saved', 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms);
end $$;

-- Hình / video của lượt đang xem (Edge Function contest-media cấp đường dẫn ký): chỉ đúng những gì contest_round_view
-- đang cho chỗ này thấy (mảnh biển ĐÃ mở, hình nguyên biển khi đã đóng).
create or replace function public.contest_round_media_ids(p_round uuid, p_device uuid)
returns uuid[] language plpgsql security definer set search_path = '' stable as $$
declare
  r public.contest_rounds;
  s public.contest_seats;
  v jsonb;
begin
  select * into r from public.contest_rounds where id = p_round;
  if r.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  s := public.contest_my_seat(r.room_id, p_device);
  v := public.contest_round_view(p_round, s.id);
  if v is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return array(
    select distinct x::uuid from (
      select v -> 'media' ->> 'id' as x
      union all select t -> 'media' ->> 'id' from jsonb_array_elements(coalesce(v -> 'tiles', '[]'::jsonb)) t
      union all select v -> 'full_image' ->> 'id') y
     where x is not null);
end $$;

-- ---------------------------------------------------------------------
-- 4. Giáo viên điều hành trận
-- ---------------------------------------------------------------------
-- Ít thiết bị: giao câu tiếp theo của phần hiện tại cho cả phòng. Hết câu của phần → cổng sẵn sàng phần sau.
create or replace function public.contest_team_next(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  rm     public.contest_rooms := public.contest_room_owned(p_room);
  cur    public.contest_rounds;
  v_pos  smallint;
  v_item uuid;
  v_rid  uuid;
begin
  if rm.mode <> 'per_team' then raise exception 'contest_wrong_mode' using errcode = '22023'; end if;
  if rm.status <> 'running' or rm.part_state <> 'play' then raise exception 'contest_not_running' using errcode = '22023'; end if;
  if exists (select 1 from public.contest_pauses p where p.room_id = rm.id and p.ended_at is null) then
    raise exception 'contest_paused' using errcode = '22023';
  end if;
  perform public.contest_finalize_room(rm.id);
  select * into cur from public.contest_rounds r where r.item_id = rm.current_item_id and r.seat_id is null and r.voided_at is null;
  if cur.id is not null and not public.contest_round_closed(cur.id, null) then
    raise exception 'contest_round_open' using errcode = '22023';
  end if;
  select i.position into v_pos from public.contest_room_items i where i.id = rm.current_item_id and i.part = rm.current_part;
  select i.id into v_item from public.contest_room_items i
   where i.room_id = rm.id and i.part = rm.current_part and i.position > coalesce(v_pos, 0)
   order by i.position limit 1;
  if v_item is null then
    if rm.current_part >= 4 then
      update public.contest_rooms set current_item_id = null where id = rm.id;
      perform public.contest_log(rm.id, 'play.parts_done', '{}'::jsonb);
      perform public.contest_notify(rm.id);
      return jsonb_build_object('done', true);
    end if;
    -- Sang phần sau: đổi người + sẵn sàng lại (cổng sẵn sàng)
    update public.contest_rooms set current_part = rm.current_part + 1, current_item_id = null, part_state = 'gate'
     where id = rm.id;
    update public.contest_seats set ready_at = null where room_id = rm.id;
    perform public.contest_log(rm.id, 'play.part_gate', jsonb_build_object('part', rm.current_part + 1));
    perform public.contest_notify(rm.id);
    return jsonb_build_object('gate', rm.current_part + 1);
  end if;
  v_rid := public.contest_round_open(v_item, null, 1::smallint, greatest(now(), coalesce(rm.start_at, now())));
  update public.contest_rooms set current_item_id = v_item where id = rm.id;
  perform public.contest_log(rm.id, 'play.next', jsonb_build_object('item', v_item, 'round', v_rid));
  perform public.contest_notify(rm.id, 'round');
  return jsonb_build_object('round', v_rid);
end $$;

-- Ít thiết bị: mở phần mới sau cổng sẵn sàng (mọi đội sẵn sàng / đã bỏ qua) – đếm ngược 5 giây theo giờ server
create or replace function public.contest_part_start(p_room uuid)
returns timestamptz language plpgsql security definer set search_path = '' volatile as $$
declare
  rm public.contest_rooms := public.contest_room_owned(p_room);
  g  jsonb;
begin
  if rm.mode <> 'per_team' or rm.status <> 'running' or rm.part_state <> 'gate' then
    raise exception 'contest_not_running' using errcode = '22023';
  end if;
  g := public.contest_gate(rm.id);
  if not (g ->> 'can_start')::boolean then raise exception 'contest_gate_not_ready' using errcode = '22023'; end if;
  update public.contest_rooms set part_state = 'play', start_at = now() + interval '5 seconds' where id = rm.id returning * into rm;
  perform public.contest_log(rm.id, 'play.part_start', jsonb_build_object('part', rm.current_part, 'start_at', rm.start_at));
  perform public.contest_notify(rm.id, 'start');
  return rm.start_at;
end $$;

-- Đóng câu ngay (ít thiết bị: lượt chung; đủ thiết bị: mọi lượt đang mở của câu đó)
create or replace function public.contest_round_close(p_room uuid, p_round uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  rm public.contest_rooms := public.contest_room_owned(p_room);
  v_item uuid;
begin
  update public.contest_rounds set closed_at = now()
   where id = p_round and room_id = rm.id and closed_at is null and voided_at is null
  returning item_id into v_item;
  if v_item is null then raise exception 'contest_round_not_found' using errcode = '22023'; end if;
  perform public.contest_finalize_ranks(v_item);
  perform public.contest_log(rm.id, 'play.close', jsonb_build_object('round', p_round));
  perform public.contest_notify(rm.id);
end $$;

-- Cộng thêm thời gian cho lượt đang mở (5–120 giây) – bắt buộc lý do
create or replace function public.contest_round_extend(p_room uuid, p_round uuid, p_seconds int, p_reason text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  if p_seconds is null or p_seconds not between 5 and 120 then raise exception 'contest_room_invalid' using errcode = '22023'; end if;
  if not public.contest_prose_ok(p_reason, 3, 300) then raise exception 'contest_reason_required' using errcode = '22023'; end if;
  update public.contest_rounds set deadline_at = deadline_at + make_interval(secs => p_seconds)
   where id = p_round and room_id = rm.id and closed_at is null and voided_at is null
     and public.contest_room_now(rm.id) <= deadline_at + public.contest_grace();
  if not found then raise exception 'contest_round_not_found' using errcode = '22023'; end if;
  perform public.contest_log(rm.id, 'play.extend', jsonb_build_object('round', p_round, 'seconds', p_seconds), p_reason);
  perform public.contest_notify(rm.id);
end $$;

-- Cho làm lại câu (bắt buộc lý do): huỷ lượt + câu trả lời của lượt đó, mở lượt mới (lần thử + 1)
create or replace function public.contest_round_retry(p_room uuid, p_round uuid, p_reason text)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  rm  public.contest_rooms := public.contest_room_owned(p_room);
  r   public.contest_rounds;
  v_n int;
  v_new uuid;
begin
  if not public.contest_prose_ok(p_reason, 3, 300) then raise exception 'contest_reason_required' using errcode = '22023'; end if;
  select * into r from public.contest_rounds where id = p_round and room_id = rm.id and voided_at is null;
  if r.id is null or rm.status not in ('running', 'paused') then raise exception 'contest_round_not_found' using errcode = '22023'; end if;
  if r.attempt >= 9 then raise exception 'contest_room_invalid' using errcode = '22023'; end if;
  update public.contest_rounds set voided_at = now() where id = r.id;
  -- Câu trả lời của lượt bị huỷ không tính (xoá để làm lại được – unique chỗ + câu); số dòng ghi vào nhật ký
  with d as (delete from public.contest_answers a where a.round_id = r.id returning 1) select count(*) into v_n from d;
  v_new := public.contest_round_open(r.item_id, r.seat_id, (r.attempt + 1)::smallint, now());
  perform public.contest_log(rm.id, 'play.retry', jsonb_build_object('round', r.id, 'new_round', v_new, 'answers_removed', v_n), p_reason);
  perform public.contest_notify(rm.id, 'round');
  return v_new;
end $$;

-- Tạm dừng cả phòng (ít thiết bị) – bắt buộc lý do. Đồng hồ phòng đứng yên (contest_room_now), không nhận trả lời.
create or replace function public.contest_pause(p_room uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  if rm.mode <> 'per_team' or rm.status <> 'running' then raise exception 'contest_not_running' using errcode = '22023'; end if;
  if not public.contest_prose_ok(p_reason, 3, 300) then raise exception 'contest_reason_required' using errcode = '22023'; end if;
  insert into public.contest_pauses (room_id, started_by, reason) values (rm.id, (select auth.uid()), left(public.clean_text(p_reason), 300));
  update public.contest_rooms set status = 'paused' where id = rm.id;
  perform public.contest_log(rm.id, 'play.pause', '{}'::jsonb, p_reason);
  perform public.contest_notify(rm.id, 'pause');
end $$;

-- Tiếp tục: mọi mốc chưa tới của lượt đang chạy (và đếm ngược) lùi đúng bằng khoảng dừng
create or replace function public.contest_resume(p_room uuid)
returns interval language plpgsql security definer set search_path = '' volatile as $$
declare
  rm public.contest_rooms := public.contest_room_owned(p_room);
  p  public.contest_pauses;
  d  interval;
begin
  select * into p from public.contest_pauses where room_id = rm.id and ended_at is null;
  if p.id is null then raise exception 'contest_not_paused' using errcode = '22023'; end if;
  update public.contest_pauses set ended_at = now(), ended_by = (select auth.uid()) where id = p.id returning * into p;
  d := p.ended_at - p.started_at;
  update public.contest_rounds
     set read_at = case when read_at > p.started_at then read_at + d else read_at end,
         revealed_at = case when revealed_at > p.started_at then revealed_at + d else revealed_at end,
         deadline_at = deadline_at + d
   where room_id = rm.id and voided_at is null and closed_at is null and deadline_at + public.contest_grace() > p.started_at;
  update public.contest_rooms set status = 'running',
         start_at = case when start_at > p.started_at then start_at + d else start_at end
   where id = rm.id;
  perform public.contest_log(rm.id, 'play.resume', jsonb_build_object('paused_seconds', round(extract(epoch from d))));
  perform public.contest_notify(rm.id, 'resume');
  return d;
end $$;

-- Kết thúc trận (giai đoạn 7 thêm chốt kết quả không sửa được + xuất Excel)
create or replace function public.contest_room_finish(p_room uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  if rm.status not in ('running', 'paused') then raise exception 'contest_not_running' using errcode = '22023'; end if;
  update public.contest_pauses set ended_at = now(), ended_by = (select auth.uid()) where room_id = rm.id and ended_at is null;
  update public.contest_rounds set closed_at = now() where room_id = rm.id and closed_at is null and voided_at is null;
  perform public.contest_finalize_room(rm.id);
  update public.contest_rooms set status = 'finished', finished_at = now() where id = rm.id;
  perform public.contest_log(rm.id, 'room.finish', '{}'::jsonb);
  perform public.contest_notify(rm.id, 'finish');
end $$;

-- Tiến độ trận cho giáo viên: từng chỗ (câu mấy / bao nhiêu câu, đã xong, điểm) + lượt chung đang chạy (ít thiết bị)
create or replace function public.contest_room_play(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  rm  public.contest_rooms := public.contest_room_owned(p_room);
  cur public.contest_rounds;
begin
  select * into cur from public.contest_rounds r where r.item_id = rm.current_item_id and r.seat_id is null and r.voided_at is null;
  return jsonb_build_object(
    'server_now', now(), 'room_now', public.contest_room_now(rm.id), 'status', rm.status, 'part_state', rm.part_state,
    'current_part', rm.current_part, 'start_at', rm.start_at,
    'paused', exists (select 1 from public.contest_pauses p where p.room_id = rm.id and p.ended_at is null),
    'seats', (select coalesce(jsonb_agg(jsonb_build_object(
                'seat_id', s.id, 'team_id', s.team_id, 'part', s.part, 'nickname', s.nickname,
                'total', (select count(*) from public.contest_room_items i where i.room_id = rm.id
                           and i.part = case when rm.mode = 'per_student' then s.part else rm.current_part end),
                'answered', (select count(*) from public.contest_answers a join public.contest_room_items i on i.id = a.item_id
                              where a.seat_id = s.id and (rm.mode = 'per_student' or i.part = rm.current_part)),
                'current', (select jsonb_build_object('round_id', r.id, 'position', i.position, 'deadline_at', r.deadline_at,
                                                      'closed', public.contest_round_closed(r.id, s.id))
                              from public.contest_rounds r join public.contest_room_items i on i.id = r.item_id
                             where r.seat_id = s.id and r.voided_at is null order by r.created_at desc limit 1),
                'finished', s.finished_at is not null, 'points', public.contest_points_closed(s.id),
                'last_seen_at', s.last_seen_at)
              order by s.team_id, s.slot), '[]'::jsonb)
                from public.contest_seats s where s.room_id = rm.id and s.status = 'approved'),
    'round', case when cur.id is null then null else jsonb_build_object(
               'round_id', cur.id, 'attempt', cur.attempt, 'read_at', cur.read_at, 'revealed_at', cur.revealed_at,
               'deadline_at', cur.deadline_at, 'closed', public.contest_round_closed(cur.id, null),
               'position', (select i.position from public.contest_room_items i where i.id = cur.item_id),
               'total', (select count(*) from public.contest_room_items i where i.room_id = rm.id and i.part = rm.current_part),
               'prompt', (select i.content ->> 'prompt' from public.contest_room_items i where i.id = cur.item_id),
               'answered', (select count(*) from public.contest_answers a where a.round_id = cur.id),
               'active', (select count(*) from public.contest_active_seats(rm.id, rm.current_part))) end);
end $$;

-- ---------------------------------------------------------------------
-- 5. Cập nhật hàm GĐ4 cho cổng sẵn sàng GIỮA các phần (ít thiết bị) + trạng thái học sinh
-- ---------------------------------------------------------------------
create or replace function public.contest_ready(p_room uuid, p_device uuid, p_ready boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  s  public.contest_seats := public.contest_my_seat(p_room, p_device);
  rm public.contest_rooms;
begin
  select * into rm from public.contest_rooms where id = p_room;
  -- Phòng chờ, hoặc cổng sẵn sàng trước mỗi phần của phòng ít thiết bị
  if not (rm.status = 'lobby' or (rm.mode = 'per_team' and rm.status = 'running' and rm.part_state = 'gate')) then
    raise exception 'contest_room_locked' using errcode = '22023';
  end if;
  if p_ready then
    if rm.mode = 'per_student' and s.part is null then raise exception 'contest_part_missing' using errcode = '22023'; end if;
    if rm.mode = 'per_team' and not exists (select 1 from public.contest_team_members m
                                             where m.team_id = s.team_id and m.part = rm.current_part) then
      raise exception 'contest_member_missing' using errcode = '22023';
    end if;
    update public.contest_seats set ready_at = now(), ready_part = case when rm.mode = 'per_team' then rm.current_part else 0 end,
                                    last_seen_at = now()
     where id = s.id;
  else
    update public.contest_seats set ready_at = null where id = s.id;
  end if;
  perform public.contest_notify(rm.id);
end $$;

create or replace function public.contest_skip_absent(p_room uuid, p_reason text)
returns int language plpgsql security definer set search_path = '' volatile as $$
declare
  rm  public.contest_rooms := public.contest_room_owned(p_room);
  v_n int := 0;
  g   jsonb;
begin
  if not public.contest_prose_ok(p_reason, 3, 300) then raise exception 'contest_reason_required' using errcode = '22023'; end if;
  if not (rm.status = 'lobby' or (rm.mode = 'per_team' and rm.status = 'running' and rm.part_state = 'gate')) then
    raise exception 'contest_room_locked' using errcode = '22023';
  end if;
  for g in select * from jsonb_array_elements(public.contest_gate(rm.id) -> 'missing') loop
    insert into public.contest_skips (room_id, team_id, seat_id, part, reason, created_by)
    values (rm.id, (g ->> 'team_id')::uuid,
            case when rm.mode = 'per_student' then (g ->> 'seat_id')::uuid end,
            case when rm.mode = 'per_student'
                 then coalesce((g ->> 'part')::smallint, (select x.slot from public.contest_seats x where x.id = (g ->> 'seat_id')::uuid))
                 else rm.current_part end,
            left(public.clean_text(p_reason), 300), (select auth.uid()))
    on conflict do nothing;
    v_n := v_n + 1;
  end loop;
  perform public.contest_log(rm.id, 'gate.skip', jsonb_build_object('count', v_n, 'part', rm.current_part), p_reason);
  perform public.contest_notify(rm.id);
  return v_n;
end $$;

-- Nhịp online: kèm chốt hạng câu xếp hạng còn treo (người cuối cùng hết giờ không bấm tiếp vẫn được chốt)
create or replace function public.contest_heartbeat(p_room uuid, p_device uuid)
returns timestamptz language plpgsql security definer set search_path = '' volatile as $$
begin
  update public.contest_seats set last_seen_at = now()
   where room_id = p_room and user_id = (select auth.uid()) and device_id = p_device and status in ('pending', 'approved');
  if found then perform public.contest_finalize_room(p_room); end if;
  return clock_timestamp();
end $$;

-- Trạng thái học sinh: thêm part_state, tiến độ phần mình (câu đã làm / tổng) – còn lại như 017
create or replace function public.contest_my_state(p_room uuid, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_uid   uuid := (select auth.uid());
  rm      public.contest_rooms;
  s       public.contest_seats;
  t       public.contest_teams;
  v_round uuid;
  v_part  smallint;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into rm from public.contest_rooms where id = p_room;
  select * into s from public.contest_seats
   where room_id = p_room and user_id = v_uid
   order by (status = 'approved') desc, (status = 'pending') desc, claimed_at desc nulls last
   limit 1;
  -- SECURITY: phòng không tồn tại và "không phải thành viên" trả cùng một kết quả (không dò được phòng)
  if rm.id is null or s.id is null then
    return jsonb_build_object('server_now', now(), 'access', 'none');
  end if;
  if s.status in ('rejected', 'removed') or exists (select 1 from public.contest_room_bans b where b.room_id = rm.id and b.user_id = v_uid) then
    return jsonb_build_object('server_now', now(), 'access', 'removed', 'reason', s.status);
  end if;
  select * into t from public.contest_teams where id = s.team_id;
  if rm.status = 'cancelled' then
    return jsonb_build_object('server_now', now(), 'access', 'cancelled', 'room', jsonb_build_object('title', rm.title));
  end if;
  -- SECURITY: một chỗ – một thiết bị (B5)
  if s.device_id is distinct from p_device then
    if s.pending_device_id = p_device then
      return jsonb_build_object('server_now', now(), 'access', 'device_pending', 'room', jsonb_build_object('id', rm.id, 'title', rm.title));
    end if;
    return jsonb_build_object('server_now', now(), 'access', 'other_device', 'room', jsonb_build_object('id', rm.id, 'title', rm.title));
  end if;
  if s.status <> 'approved' then
    return jsonb_build_object('server_now', now(), 'access', 'pending',
      'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'status', rm.status, 'mode', rm.mode),
      'team', jsonb_build_object('name', t.name, 'color', t.color),
      'me', jsonb_build_object('nickname', s.nickname, 'slot', s.slot, 'part', s.part));
  end if;

  if rm.mode = 'per_student' then
    select r.id into v_round from public.contest_rounds r
     where r.seat_id = s.id and r.voided_at is null order by r.created_at desc limit 1;
  else
    select r.id into v_round from public.contest_rounds r
     where r.item_id = rm.current_item_id and r.seat_id is null and r.voided_at is null limit 1;
  end if;
  v_part := case when rm.mode = 'per_student' then s.part else rm.current_part end;

  return jsonb_build_object(
    'server_now', now(),
    'room_now', public.contest_room_now(rm.id),
    'access', 'approved',
    'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'mode', rm.mode, 'status', rm.status,
                               'current_part', rm.current_part, 'part_state', rm.part_state,
                               'locked', rm.locked_at is not null, 'start_at', rm.start_at,
                               'paused', exists (select 1 from public.contest_pauses p where p.room_id = rm.id and p.ended_at is null)),
    'team', jsonb_build_object('id', t.id, 'idx', t.idx, 'name', t.name, 'color', t.color),
    'me', jsonb_build_object('seat_id', s.id, 'slot', s.slot, 'part', s.part, 'nickname', s.nickname,
                             'ready_part', s.ready_part, 'ready', s.ready_at is not null,
                             'finished', s.finished_at is not null,
                             'skipped', exists (select 1 from public.contest_skips k where k.room_id = rm.id
                                                 and (k.seat_id = s.id or (k.seat_id is null and k.team_id = s.team_id
                                                                           and k.part = rm.current_part)))),
    'progress', jsonb_build_object(
      'total', (select count(*) from public.contest_room_items i where i.room_id = rm.id and i.part = v_part),
      'done', (select count(*) from public.contest_rounds r join public.contest_room_items i on i.id = r.item_id
                where r.room_id = rm.id and r.voided_at is null and i.part = v_part
                  and (r.seat_id = s.id or (rm.mode = 'per_team' and r.seat_id is null))
                  and public.contest_round_closed(r.id, s.id))),
    -- Đội mình: CHỈ biệt danh (không mã học sinh, không họ tên)
    'roster', case when rm.mode = 'per_team' then
                (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'part', m.part, 'nickname', m.nickname,
                                                              'is_me', coalesce(m.user_id = v_uid, false)) order by m.part nulls last, m.nickname),
                                 '[]'::jsonb)
                   from public.contest_team_members m where m.team_id = t.id)
              else
                (select coalesce(jsonb_agg(jsonb_build_object('slot', x.slot, 'part', x.part, 'nickname', x.nickname,
                                                              'ready', x.ready_at is not null, 'is_me', x.id = s.id) order by x.slot),
                                 '[]'::jsonb)
                   from public.contest_seats x where x.team_id = t.id and x.status = 'approved')
              end,
    'round', public.contest_round_view(v_round, s.id),
    'answered', (select coalesce(jsonb_agg(jsonb_build_object(
                          'item_id', a.item_id, 'part', i.part, 'position', i.position,
                          'closed', public.contest_round_closed(a.round_id, s.id),
                          'is_correct', case when public.contest_round_closed(a.round_id, s.id) then a.is_correct end,
                          'points', case when public.contest_round_closed(a.round_id, s.id) then a.points end)
                        order by i.part, i.position), '[]'::jsonb)
                   from public.contest_answers a join public.contest_room_items i on i.id = a.item_id
                  where a.seat_id = s.id),
    'score', jsonb_build_object(
      'me', public.contest_points_closed(s.id),
      'team', (select coalesce(sum(a.points), 0) from public.contest_answers a
                 join public.contest_seats s2 on s2.id = a.seat_id
                where s2.team_id = t.id and public.contest_round_closed(a.round_id, a.seat_id))));
end $$;

-- Giáo viên xem phòng: thêm part_state (cổng sẵn sàng giữa các phần) – còn lại như 017
create or replace function public.contest_room_get(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare rm public.contest_rooms;
begin
  rm := public.contest_room_owned(p_room);
  return jsonb_build_object(
    'server_now', now(),
    'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'mode', rm.mode, 'status', rm.status, 'code', rm.code,
                               'auto_approve', rm.auto_approve, 'rejoin_needs_teacher', rm.rejoin_needs_teacher,
                               'locked_at', rm.locked_at, 'start_at', rm.start_at, 'current_part', rm.current_part,
                               'expires_at', rm.expires_at, 'created_at', rm.created_at, 'set_id', rm.set_id,
                               'part_state', rm.part_state),
    'items', (select coalesce(jsonb_object_agg(x.part, x.n), '{}'::jsonb)
                from (select i.part, count(*) n from public.contest_room_items i where i.room_id = rm.id group by i.part) x),
    'teams', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', t.id, 'idx', t.idx, 'name', t.name, 'color', t.color,
                'members', (select coalesce(jsonb_agg(jsonb_build_object(
                               'id', m.id, 'part', m.part, 'nickname', m.nickname,
                               'student', public.contest_student_card(m.user_id),
                               'points', (select coalesce(sum(a.points), 0) from public.contest_answers a
                                           where a.member_id = m.id and public.contest_round_closed(a.round_id, a.seat_id)))
                             order by m.part nulls last, m.nickname), '[]'::jsonb)
                              from public.contest_team_members m where m.team_id = t.id))
              order by t.idx), '[]'::jsonb) from public.contest_teams t where t.room_id = rm.id),
    'seats', (select coalesce(jsonb_agg(jsonb_build_object(
                'id', s.id, 'team_id', s.team_id, 'slot', s.slot, 'part', s.part, 'status', s.status, 'nickname', s.nickname,
                'student', public.contest_student_card(s.user_id),
                'claimed_at', s.claimed_at, 'approved_at', s.approved_at,
                'ready', s.ready_at is not null, 'ready_part', s.ready_part, 'last_seen_at', s.last_seen_at,
                'device_pending', s.pending_device_id is not null,
                -- SECURITY: chỉ cho biết còn mã hay không – không trả bản băm
                'code_active', s.token_hash is not null and s.token_expires_at > now(), 'code_expires_at', s.token_expires_at,
                'rejoin_active', s.rejoin_hash is not null and s.rejoin_expires_at > now(),
                'skipped', exists (select 1 from public.contest_skips k where k.room_id = rm.id and k.seat_id = s.id),
                'points', public.contest_points_closed(s.id))
              order by t.idx, s.slot), '[]'::jsonb)
                from public.contest_seats s join public.contest_teams t on t.id = s.team_id where s.room_id = rm.id),
    'skips', (select coalesce(jsonb_agg(jsonb_build_object('team_id', k.team_id, 'seat_id', k.seat_id, 'part', k.part,
                                                           'reason', k.reason, 'created_at', k.created_at) order by k.id), '[]'::jsonb)
                from public.contest_skips k where k.room_id = rm.id),
    'viewers', (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'created_at', v.created_at, 'expires_at', v.expires_at,
                                                             'revoked_at', v.revoked_at) order by v.created_at desc), '[]'::jsonb)
                  from public.contest_viewer_tokens v where v.room_id = rm.id),
    -- Học sinh của trường đang bị tạm chặn vì nhập sai mã (giáo viên gỡ được)
    'blocked', (select coalesce(jsonb_agg(jsonb_build_object('student', public.contest_student_card(b.user_id),
                                                             'wait_seconds', b.w)), '[]'::jsonb)
                  from (select l.user_id, public.contest_wait_seconds(l.user_id, null, rm.id) w
                          from public.contest_attempt_log l join public.profiles pr on pr.id = l.user_id
                         where not l.ok and l.cleared_at is null and l.at > now() - interval '10 minutes'
                           and pr.school_id = rm.school_id
                         group by l.user_id) b
                 where b.w > 0),
    'banned', (select coalesce(jsonb_agg(jsonb_build_object('student', public.contest_student_card(b.user_id), 'reason', b.reason,
                                                            'created_at', b.created_at)), '[]'::jsonb)
                 from public.contest_room_bans b where b.room_id = rm.id),
    'gate', public.contest_gate(rm.id));
end $$;

-- ---------------------------------------------------------------------
-- 6. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.contest_response_ok(text, jsonb, jsonb), public.contest_is_correct(text, jsonb, jsonb),
  public.contest_speed_points(boolean, int, int, int, int), public.contest_piece_order(public.contest_room_items),
  public.contest_round_open(uuid, uuid, smallint, timestamptz), public.contest_active_seats(uuid, smallint),
  public.contest_finalize_ranks(uuid), public.contest_finalize_room(uuid),
  public.contest_next(uuid, uuid), public.contest_answer(uuid, uuid, uuid, jsonb), public.contest_round_media_ids(uuid, uuid),
  public.contest_team_next(uuid), public.contest_part_start(uuid), public.contest_round_close(uuid, uuid),
  public.contest_round_extend(uuid, uuid, int, text), public.contest_round_retry(uuid, uuid, text),
  public.contest_pause(uuid, text), public.contest_resume(uuid), public.contest_room_finish(uuid), public.contest_room_play(uuid),
  public.contest_ready(uuid, uuid, boolean), public.contest_skip_absent(uuid, text), public.contest_heartbeat(uuid, uuid),
  public.contest_my_state(uuid, uuid), public.contest_room_get(uuid)
  from public, anon, authenticated;

grant execute on function public.contest_next(uuid, uuid)                         to authenticated;
grant execute on function public.contest_answer(uuid, uuid, uuid, jsonb)          to authenticated;
grant execute on function public.contest_round_media_ids(uuid, uuid)              to authenticated;
grant execute on function public.contest_team_next(uuid)                          to authenticated;
grant execute on function public.contest_part_start(uuid)                         to authenticated;
grant execute on function public.contest_round_close(uuid, uuid)                  to authenticated;
grant execute on function public.contest_round_extend(uuid, uuid, int, text)      to authenticated;
grant execute on function public.contest_round_retry(uuid, uuid, text)            to authenticated;
grant execute on function public.contest_pause(uuid, text)                        to authenticated;
grant execute on function public.contest_resume(uuid)                             to authenticated;
grant execute on function public.contest_room_finish(uuid)                        to authenticated;
grant execute on function public.contest_room_play(uuid)                          to authenticated;
grant execute on function public.contest_ready(uuid, uuid, boolean)               to authenticated;
grant execute on function public.contest_skip_absent(uuid, text)                  to authenticated;
grant execute on function public.contest_heartbeat(uuid, uuid)                    to authenticated;
grant execute on function public.contest_my_state(uuid, uuid)                     to authenticated;
grant execute on function public.contest_room_get(uuid)                           to authenticated;
-- Test so khớp bản TypeScript (supabase/tests) gọi bằng chủ database – không mở cho client

commit;

notify pgrst, 'reload schema';
