-- =====================================================================
-- 020 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 7: hai loại phòng hoàn chỉnh, xếp hạng + xử lý bằng điểm (câu hỏi phụ), chốt kết quả
-- không sửa được, báo cáo xuất Excel, máy chiếu (bảng điểm, câu đang chạy, bục 1–2–3–4). Đặc tả mục 3, 4.5, 9.4, 9.5, 14.
-- Chạy SAU 019. Chạy lại nhiều lần được.
--
-- Xếp hạng (4.5): tổng điểm (phần 1–4) → bằng điểm: TỔNG THỜI GIAN các câu trả lời ĐÚNG ít hơn thắng → vẫn bằng: câu hỏi
-- phụ (giáo viên kích hoạt; chỉ các đội đang bằng; ai đúng nhanh nhất thắng; không cộng điểm).
-- Đủ thiết bị: trận tự kết thúc khi mọi bạn đã xong phần mình (hoặc giáo viên bấm kết thúc).
--
-- SECURITY:
--   * Kết quả chốt = bản ghi contest_results KHÔNG SỬA / XOÁ được (trigger 012) + mã băm sha256 của dữ liệu; sau khi chốt,
--     câu trả lời và lượt của phòng cũng bị khoá (contest_finalized_guard 012).
--   * Bản chốt chỉ giữ biệt danh, đội, lớp (đặc tả 11.10) – không mã học sinh, không họ tên. Họ tên / mã HS chỉ có trong
--     báo cáo SỐNG cho giáo viên chủ phòng (Excel), lấy từ tài khoản hiện có.
--   * Máy chiếu: bảng điểm + câu chung đang chạy; lựa chọn chỉ sau khi hiện đáp án, đáp án đúng chỉ khi câu đã đóng;
--     không thông tin cá nhân.
-- =====================================================================

begin;

alter table public.contest_rooms add column if not exists tiebreak_teams uuid[];   -- đội đang thi câu hỏi phụ

-- Chỗ đang thi phần này. Phần 0 (câu hỏi phụ): mọi chỗ đã duyệt của các đội đang bằng điểm.
create or replace function public.contest_active_seats(p_room uuid, p_part smallint)
returns setof uuid language sql security definer set search_path = '' stable as $$
  select s.id from public.contest_seats s join public.contest_rooms r on r.id = s.room_id
   where s.room_id = p_room and s.status = 'approved'
     and case when p_part = 0 then s.team_id = any (coalesce(r.tiebreak_teams, '{}'))
              else (r.mode = 'per_team' or s.part = p_part)
                   and not exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id = s.id)
                   and not exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id is null
                                     and k.team_id = s.team_id and k.part = p_part) end;
$$;

-- ---------------------------------------------------------------------
-- 1. Bảng xếp hạng
-- ---------------------------------------------------------------------
create or replace function public.contest_standings(p_room uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  with ans as (
    select a.*, i.part, s.team_id from public.contest_answers a
      join public.contest_room_items i on i.id = a.item_id
      join public.contest_seats s on s.id = a.seat_id
     where a.room_id = p_room and public.contest_round_closed(a.round_id, a.seat_id)),
  main as (
    select t.id as team_id,
           coalesce(sum(a.points) filter (where a.part between 1 and 4), 0)::int as points,
           coalesce(sum(a.elapsed_ms) filter (where a.part between 1 and 4 and a.is_correct), 0)::bigint as time_ms,
           count(a.id) filter (where a.part between 1 and 4 and a.is_correct)::int as correct,
           count(a.id) filter (where a.part between 1 and 4)::int as answered,
           jsonb_build_object('1', coalesce(sum(a.points) filter (where a.part = 1), 0), '2', coalesce(sum(a.points) filter (where a.part = 2), 0),
                              '3', coalesce(sum(a.points) filter (where a.part = 3), 0), '4', coalesce(sum(a.points) filter (where a.part = 4), 0)) as by_part
      from public.contest_teams t left join ans a on a.team_id = t.id
     where t.room_id = p_room group by t.id),
  tb_item as (select a.item_id, a.team_id, min(a.elapsed_ms) as best from ans a where a.part = 0 and a.is_correct group by a.item_id, a.team_id),
  tb_win as (select distinct on (x.item_id) x.item_id, x.team_id from tb_item x order by x.item_id, x.best),
  tb as (select x.team_id, count(w.item_id)::int as wins, min(x.best)::int as best
           from tb_item x left join tb_win w on w.item_id = x.item_id and w.team_id = x.team_id group by x.team_id),
  ranked as (
    select t.id, t.idx, t.name, t.color, m.points, m.time_ms, m.correct, m.answered, m.by_part,
           coalesce(b.wins, 0) as tb_wins, b.best as tb_best_ms,
           rank() over (order by m.points desc, m.time_ms asc, coalesce(b.wins, 0) desc, coalesce(b.best, 2147483647) asc) as rk
      from public.contest_teams t join main m on m.team_id = t.id left join tb b on b.team_id = t.id
     where t.room_id = p_room)
  select coalesce(jsonb_agg(jsonb_build_object(
           'team_id', r.id, 'idx', r.idx, 'name', r.name, 'color', r.color, 'points', r.points, 'time_ms', r.time_ms,
           'correct', r.correct, 'answered', r.answered, 'by_part', r.by_part, 'tb_wins', r.tb_wins, 'tb_best_ms', r.tb_best_ms,
           'rank', r.rk, 'tied', (select count(*) from ranked r2 where r2.rk = r.rk) > 1)
         order by r.rk, r.idx), '[]'::jsonb)
    from ranked r;
$$;

-- Kết thúc trận (dùng chung: giáo viên bấm / đủ thiết bị tự kết thúc khi mọi bạn xong)
create or replace function public.contest_finish_internal(p_room uuid, p_by text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  update public.contest_pauses set ended_at = now() where room_id = p_room and ended_at is null;
  update public.contest_rounds set closed_at = now() where room_id = p_room and closed_at is null and voided_at is null;
  perform public.contest_finalize_room(p_room);
  update public.contest_rooms set status = 'finished', finished_at = now() where id = p_room and status in ('running', 'paused');
  perform public.contest_log(p_room, 'room.finish', jsonb_build_object('by', p_by));
  perform public.contest_notify(p_room, 'finish');
end $$;

create or replace function public.contest_room_finish(p_room uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare rm public.contest_rooms := public.contest_room_owned(p_room);
begin
  if rm.status not in ('running', 'paused') then raise exception 'contest_not_running' using errcode = '22023'; end if;
  perform public.contest_finish_internal(rm.id, 'teacher');
end $$;

-- ---------------------------------------------------------------------
-- 2. Câu hỏi phụ (4.5): trận đã kết thúc, chưa chốt, còn đội bằng hạng → giao câu phụ chung cho các đội đó
-- ---------------------------------------------------------------------
create or replace function public.contest_tiebreak_start(p_room uuid)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  rm     public.contest_rooms := public.contest_room_owned(p_room);
  v_tied uuid[];
  v_item uuid;
  v_rid  uuid;
begin
  if rm.status <> 'finished' then raise exception 'contest_not_finished' using errcode = '22023'; end if;
  if exists (select 1 from public.contest_results x where x.room_id = rm.id) then raise exception 'contest_room_finalized' using errcode = '42501'; end if;
  select array_agg((e ->> 'team_id')::uuid) into v_tied
    from jsonb_array_elements(public.contest_standings(rm.id)) e where (e ->> 'tied')::boolean;
  if coalesce(cardinality(v_tied), 0) < 2 then raise exception 'contest_no_tie' using errcode = '22023'; end if;
  select i.id into v_item from public.contest_room_items i
   where i.room_id = rm.id and i.part = 0
     and not exists (select 1 from public.contest_rounds r where r.item_id = i.id and r.voided_at is null)
   order by i.position limit 1;
  if v_item is null then raise exception 'contest_no_tiebreak_item' using errcode = '22023'; end if;
  update public.contest_rooms
     set status = 'running', finished_at = null, current_part = 0, part_state = 'play', current_item_id = v_item, tiebreak_teams = v_tied
   where id = rm.id;
  v_rid := public.contest_round_open(v_item, null, 1::smallint, now() + interval '3 seconds');
  perform public.contest_log(rm.id, 'play.tiebreak', jsonb_build_object('item', v_item, 'teams', to_jsonb(v_tied)));
  perform public.contest_notify(rm.id, 'round');
  return v_rid;
end $$;

-- ---------------------------------------------------------------------
-- 3. Học sinh: lượt chung (câu hỏi phụ) + không cộng điểm câu phụ; trạng thái; câu tiếp (tự kết thúc trận)
-- ---------------------------------------------------------------------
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
  if r.seat_id is not null and r.seat_id <> s.id then raise exception 'not allowed' using errcode = '42501'; end if;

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
  -- Lượt chung (phòng ít thiết bị, câu hỏi phụ): đúng câu đang chạy của phòng
  if r.seat_id is null and (i.part <> rm.current_part or rm.part_state <> 'play' or rm.current_item_id is distinct from i.id) then
    return jsonb_build_object('ok', false, 'error', 'closed');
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
  -- Câu hỏi phụ (phần 0) chỉ để phân định khi bằng điểm – không cộng điểm
  v_pts := case when i.part = 0 then 0
                when i.scoring = 'rank' then null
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

  -- Lượt chung: mọi chỗ đang thi câu này đã trả lời → đóng câu sớm
  if r.seat_id is null and not exists (
       select 1 from public.contest_active_seats(rm.id, i.part) x(id)
        where not exists (select 1 from public.contest_answers y where y.item_id = i.id and y.seat_id = x.id)) then
    update public.contest_rounds set closed_at = now() where id = r.id and closed_at is null;
  end if;
  if i.scoring = 'rank' then perform public.contest_finalize_ranks(i.id); end if;
  perform public.contest_notify(rm.id, 'answer');
  return jsonb_build_object('ok', true, 'status', 'saved', 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms);
end $$;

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

  if rm.mode = 'per_student' and coalesce(rm.current_part, 1) <> 0 then
    select r.id into v_round from public.contest_rounds r
     where r.seat_id = s.id and r.voided_at is null order by r.created_at desc limit 1;
  else
    -- Phòng ít thiết bị, hoặc câu hỏi phụ (lượt chung cả phòng)
    select r.id into v_round from public.contest_rounds r
     where r.item_id = rm.current_item_id and r.seat_id is null and r.voided_at is null limit 1;
  end if;
  v_part := case when rm.mode = 'per_student' and coalesce(rm.current_part, 1) <> 0 then s.part else rm.current_part end;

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
                             -- Câu hỏi phụ: chỉ các đội đang bằng điểm thi
                             'skipped', case when rm.current_part = 0 then not (s.team_id = any (coalesce(rm.tiebreak_teams, '{}')))
                                             else exists (select 1 from public.contest_skips k where k.room_id = rm.id
                                                 and (k.seat_id = s.id or (k.seat_id is null and k.team_id = s.team_id
                                                                           and k.part = rm.current_part))) end),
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
  if coalesce(rm.current_part, 1) = 0 then return public.contest_my_state(p_room, p_device); end if;   -- đang câu hỏi phụ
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
    -- Cả phòng đã xong phần của mình → trận tự kết thúc (đặc tả 3.1)
    if not exists (select 1 from public.contest_seats x where x.room_id = p_room and x.status = 'approved' and x.finished_at is null
                     and not exists (select 1 from public.contest_skips k where k.room_id = p_room and k.seat_id = x.id)) then
      perform public.contest_finish_internal(p_room, 'auto');
    end if;
    perform public.contest_notify(p_room);
  else
    perform public.contest_round_open(v_item, s.id, 1::smallint, now());
  end if;
  return public.contest_my_state(p_room, p_device);
end $$;

-- Bảng xếp hạng cho học sinh trong phòng (tên đội, điểm, hạng – không thông tin cá nhân)
create or replace function public.contest_my_standings(p_room uuid, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare s public.contest_seats := public.contest_my_seat(p_room, p_device);
begin
  return jsonb_build_object('my_team', s.team_id, 'standings', public.contest_standings(p_room),
                            'finalized', exists (select 1 from public.contest_results x where x.room_id = p_room));
end $$;

-- Ít thiết bị: "Câu tiếp" không dùng trong lúc câu hỏi phụ (bản 018 + một dòng chặn)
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
  -- Câu hỏi phụ (phần 0) chỉ mở bằng contest_tiebreak_start; "Câu tiếp" ở đây sẽ kéo phòng về cổng Phần 1
  if rm.current_part = 0 then raise exception 'contest_tiebreak_running' using errcode = '22023'; end if;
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

-- ---------------------------------------------------------------------
-- 4. Giáo viên: bảng xếp hạng + chốt kết quả + báo cáo (Excel)
-- ---------------------------------------------------------------------
create or replace function public.contest_room_standings(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  rm public.contest_rooms := public.contest_room_owned(p_room);
  x  public.contest_results;
begin
  select * into x from public.contest_results where room_id = rm.id;
  return jsonb_build_object(
    'status', rm.status, 'mode', rm.mode, 'current_part', rm.current_part,
    'standings', case when x.room_id is not null then x.data -> 'standings' else public.contest_standings(rm.id) end,
    'finalized', case when x.room_id is null then null
                      else jsonb_build_object('at', x.finalized_at, 'sha256', x.data_sha256) end,
    'tiebreak_left', (select count(*) from public.contest_room_items i where i.room_id = rm.id and i.part = 0
                        and not exists (select 1 from public.contest_rounds r where r.item_id = i.id and r.voided_at is null)));
end $$;

-- Dữ liệu từng người / từng câu (dùng cho bản chốt và báo cáo). p_personal: kèm mã HS + họ tên (chỉ báo cáo sống).
create or replace function public.contest_room_detail(p_room uuid, p_personal boolean)
returns jsonb language sql security definer set search_path = '' stable as $$
  with ans as (
    select a.*, i.part, i.position, s.team_id from public.contest_answers a
      join public.contest_room_items i on i.id = a.item_id
      join public.contest_seats s on s.id = a.seat_id
     where a.room_id = p_room and public.contest_round_closed(a.round_id, a.seat_id))
  select jsonb_build_object(
    'people', coalesce((
      select jsonb_agg(x order by x ->> 'team_idx', x ->> 'part', x ->> 'nickname') from (
        -- Đủ thiết bị: mỗi chỗ một người; ít thiết bị: mỗi thành viên đội (điểm theo phần đã thi)
        select jsonb_build_object(
                 'team_idx', t.idx, 'team', t.name, 'part', s.part, 'slot', s.slot, 'nickname', s.nickname,
                 'class_name', p.class_name,
                 'login_code', case when p_personal then p.login_code end,
                 'full_name', case when p_personal then (select n.full_name from public.student_names n where n.user_id = s.user_id) end,
                 'points', coalesce((select sum(a.points) from ans a where a.seat_id = s.id and a.part between 1 and 4), 0),
                 'correct', (select count(*) from ans a where a.seat_id = s.id and a.is_correct and a.part between 1 and 4),
                 'time_ms', coalesce((select sum(a.elapsed_ms) from ans a where a.seat_id = s.id and a.is_correct and a.part between 1 and 4), 0)) as x
          from public.contest_seats s join public.contest_teams t on t.id = s.team_id
          left join public.profiles p on p.id = s.user_id
         where s.room_id = p_room and s.status = 'approved'
           and (select r.mode from public.contest_rooms r where r.id = p_room) = 'per_student'
        union all
        select jsonb_build_object(
                 'team_idx', t.idx, 'team', t.name, 'part', m.part, 'slot', null, 'nickname', m.nickname,
                 'class_name', p.class_name,
                 'login_code', case when p_personal then p.login_code end,
                 'full_name', case when p_personal then (select n.full_name from public.student_names n where n.user_id = m.user_id) end,
                 'points', coalesce((select sum(a.points) from ans a where a.member_id = m.id), 0),
                 'correct', (select count(*) from ans a where a.member_id = m.id and a.is_correct),
                 'time_ms', coalesce((select sum(a.elapsed_ms) from ans a where a.member_id = m.id and a.is_correct), 0))
          from public.contest_team_members m join public.contest_teams t on t.id = m.team_id
          left join public.profiles p on p.id = m.user_id
         where m.room_id = p_room) y), '[]'::jsonb),
    'answers', coalesce((
      select jsonb_agg(jsonb_build_object(
               'team_idx', t.idx, 'team', t.name,
               'nickname', coalesce((select m.nickname from public.contest_team_members m where m.id = a.member_id), s.nickname),
               'part', a.part, 'position', a.position, 'is_correct', a.is_correct, 'points', a.points, 'rank', a.rank,
               'elapsed_ms', a.elapsed_ms)
             order by t.idx, a.part, a.position)
        from ans a join public.contest_seats s on s.id = a.seat_id join public.contest_teams t on t.id = s.team_id), '[]'::jsonb),
    -- Câu nào cả phòng sai nhiều nhất (tính trên số lượt đã trả lời; kèm số chỗ không kịp trả lời)
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
               'part', i.part, 'position', i.position, 'kind', i.kind, 'prompt', i.content ->> 'prompt',
               'answered', (select count(*) from ans a where a.item_id = i.id),
               'wrong', (select count(*) from ans a where a.item_id = i.id and not a.is_correct),
               'missed', (select count(*) from public.contest_rounds r where r.item_id = i.id and r.voided_at is null
                            and public.contest_round_closed(r.id, r.seat_id) and r.seat_id is not null
                            and not exists (select 1 from public.contest_answers a2 where a2.round_id = r.id)))
             order by i.part, i.position)
        from public.contest_room_items i where i.room_id = p_room), '[]'::jsonb));
$$;

-- CHỐT KẾT QUẢ: bản KHÔNG SỬA ĐƯỢC + mã băm (đặc tả 9.5). Chỉ sau khi trận kết thúc.
create or replace function public.contest_results_finalize(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  rm     public.contest_rooms := public.contest_room_owned(p_room);
  v_data jsonb;
  v_sha  text;
begin
  if rm.status <> 'finished' then raise exception 'contest_not_finished' using errcode = '22023'; end if;
  if exists (select 1 from public.contest_results x where x.room_id = rm.id) then raise exception 'contest_room_finalized' using errcode = '42501'; end if;
  perform public.contest_finalize_room(rm.id);
  v_data := jsonb_build_object(
    'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'mode', rm.mode, 'started_at', rm.started_at, 'finished_at', rm.finished_at,
                               'set_title', (select st.title from public.contest_sets st where st.id = rm.set_id)),
    'standings', public.contest_standings(rm.id))
    || public.contest_room_detail(rm.id, false);   -- SECURITY: bản chốt không có mã HS / họ tên
  v_sha := encode(sha256(convert_to(v_data::text, 'UTF8')), 'hex');
  insert into public.contest_results (room_id, finalized_by, data, data_sha256) values (rm.id, (select auth.uid()), v_data, v_sha);
  perform public.contest_log(rm.id, 'room.finalize', jsonb_build_object('sha256', v_sha));
  perform public.contest_notify(rm.id, 'finish');
  return jsonb_build_object('sha256', v_sha);
end $$;

-- Báo cáo cho giáo viên chủ phòng (xuất Excel): xếp hạng + từng người (kèm mã HS, họ tên) + từng câu + câu sai nhiều
create or replace function public.contest_room_report(p_room uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  rm public.contest_rooms := public.contest_room_owned(p_room);
  x  public.contest_results;
begin
  select * into x from public.contest_results where room_id = rm.id;
  return jsonb_build_object(
    'room', jsonb_build_object('title', rm.title, 'mode', rm.mode, 'status', rm.status, 'started_at', rm.started_at, 'finished_at', rm.finished_at),
    'finalized', case when x.room_id is null then null else jsonb_build_object('at', x.finalized_at, 'sha256', x.data_sha256) end,
    'standings', case when x.room_id is not null then x.data -> 'standings' else public.contest_standings(rm.id) end)
    || public.contest_room_detail(rm.id, true);
end $$;

-- ---------------------------------------------------------------------
-- 5. Máy chiếu: bảng điểm + hạng, câu chung đang chạy, tiến độ từng đội, bục cuối trận
-- ---------------------------------------------------------------------
create or replace function public.contest_viewer_state(p_token text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ip   text := public.contest_request_ip();
  v      public.contest_viewer_tokens;
  rm     public.contest_rooms;
  cur    public.contest_rounds;
  i      public.contest_room_items;
  v_now  timestamptz;
  v_wait int;
  v_closed boolean;
  v_round jsonb;
begin
  v_wait := public.contest_wait_seconds((select auth.uid()), v_ip, null);
  if v_wait > 0 then return jsonb_build_object('ok', false, 'error', 'rate_limited', 'wait_seconds', v_wait); end if;
  select * into v from public.contest_viewer_tokens x
   where x.token_hash = public.contest_hash('viewer', p_token) and x.revoked_at is null and x.expires_at > now();
  if v.id is null then
    perform public.contest_attempt('viewer_token', false, null);
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;
  select * into rm from public.contest_rooms where id = v.room_id;
  v_now := public.contest_room_now(rm.id);
  -- Câu chung đang chạy (ít thiết bị / câu hỏi phụ): đề + mốc giờ; lựa chọn sau khi hiện đáp án; đáp án đúng khi đã đóng
  select * into cur from public.contest_rounds r where r.item_id = rm.current_item_id and r.seat_id is null and r.voided_at is null;
  if cur.id is not null then
    select * into i from public.contest_room_items where id = cur.item_id;
    v_closed := public.contest_round_closed(cur.id, null);
    v_round := jsonb_build_object(
      'part', i.part, 'position', i.position, 'kind', i.kind, 'prompt', i.content ->> 'prompt',
      'total', (select count(*) from public.contest_room_items x where x.room_id = rm.id and x.part = i.part),
      'read_at', cur.read_at, 'revealed_at', cur.revealed_at, 'deadline_at', cur.deadline_at, 'closed', v_closed,
      'answered', (select count(*) from public.contest_answers a where a.round_id = cur.id),
      'active', (select count(*) from public.contest_active_seats(rm.id, i.part)),
      'options', case when v_now >= cur.revealed_at and i.kind in ('sign_full', 'sign_puzzle', 'situation', 'safety_image')
                      then i.content -> 'options' end,
      'correct', case when v_closed and i.kind in ('sign_full', 'sign_puzzle', 'situation', 'safety_image') then i.answer ->> 'choice' end);
  end if;
  return jsonb_build_object(
    'ok', true, 'server_now', now(), 'room_now', v_now, 'expires_at', v.expires_at,
    'room', jsonb_build_object('title', rm.title, 'mode', rm.mode, 'status', rm.status, 'start_at', rm.start_at,
                               'current_part', rm.current_part, 'part_state', rm.part_state,
                               'paused', exists (select 1 from public.contest_pauses p where p.room_id = rm.id and p.ended_at is null),
                               'finalized', exists (select 1 from public.contest_results x where x.room_id = rm.id)),
    'round', v_round,
    'standings', public.contest_standings(rm.id),
    'teams', (select coalesce(jsonb_agg(jsonb_build_object(
                'idx', t.idx, 'name', t.name, 'color', t.color,
                'players', (select coalesce(jsonb_agg(jsonb_build_object(
                              'nickname', s.nickname, 'part', s.part, 'ready', s.ready_at is not null,
                              'finished', s.finished_at is not null,
                              'answered', (select count(*) from public.contest_answers a where a.seat_id = s.id),
                              'total', (select count(*) from public.contest_room_items x where x.room_id = rm.id and x.part = s.part))
                            order by s.slot), '[]'::jsonb)
                              from public.contest_seats s where s.team_id = t.id and s.status = 'approved'))
              order by t.idx), '[]'::jsonb) from public.contest_teams t where t.room_id = rm.id));
end $$;

-- ---------------------------------------------------------------------
-- 6. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.contest_active_seats(uuid, smallint), public.contest_standings(uuid), public.contest_finish_internal(uuid, text),
  public.contest_room_finish(uuid), public.contest_tiebreak_start(uuid), public.contest_answer(uuid, uuid, uuid, jsonb),
  public.contest_my_state(uuid, uuid), public.contest_next(uuid, uuid), public.contest_my_standings(uuid, uuid),
  public.contest_room_standings(uuid), public.contest_room_detail(uuid, boolean), public.contest_results_finalize(uuid),
  public.contest_room_report(uuid), public.contest_viewer_state(text)
  from public, anon, authenticated;

grant execute on function public.contest_room_finish(uuid)                    to authenticated;
grant execute on function public.contest_tiebreak_start(uuid)                 to authenticated;
grant execute on function public.contest_answer(uuid, uuid, uuid, jsonb)      to authenticated;
grant execute on function public.contest_my_state(uuid, uuid)                 to authenticated;
grant execute on function public.contest_next(uuid, uuid)                     to authenticated;
grant execute on function public.contest_my_standings(uuid, uuid)             to authenticated;
grant execute on function public.contest_room_standings(uuid)                 to authenticated;
grant execute on function public.contest_results_finalize(uuid)               to authenticated;
grant execute on function public.contest_room_report(uuid)                    to authenticated;
grant execute on function public.contest_viewer_state(text)                   to anon, authenticated;

commit;

notify pgrst, 'reload schema';
