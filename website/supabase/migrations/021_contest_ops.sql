-- =====================================================================
-- 021 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 8: tối ưu cho ngày thi (gói Free). Chạy SAU 020. Chạy lại nhiều lần được.
--
-- 1. Bớt tin realtime: contest_answer chỉ báo cả phòng khi câu chung ĐÓNG SỚM (mọi đội đã trả lời), không báo từng câu
--    trả lời nữa. Giới hạn gói Free ~100 tin/giây cho cả project – nhiều phòng chạy cùng lúc sẽ chạm trần.
-- 2. Chỉ mục contest_answers(round_id): máy chiếu (2 giây/lần), bảng điều hành, contest_my_state đếm câu trả lời theo lượt.
--
-- SECURITY: không đổi quyền / kiểm tra nào – chỉ bỏ một lần gọi contest_notify và thêm chỉ mục.
-- =====================================================================

begin;

create index if not exists contest_answers_round_idx on public.contest_answers (round_id);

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

  -- Lượt chung: mọi chỗ đang thi câu này đã trả lời → đóng câu sớm → báo cả phòng (mọi máy thấy đáp án ngay)
  if r.seat_id is null and not exists (
       select 1 from public.contest_active_seats(rm.id, i.part) x(id)
        where not exists (select 1 from public.contest_answers y where y.item_id = i.id and y.seat_id = x.id)) then
    update public.contest_rounds set closed_at = now() where id = r.id and closed_at is null;
    perform public.contest_notify(rm.id, 'round');
  end if;
  if i.scoring = 'rank' then perform public.contest_finalize_ranks(i.id); end if;
  -- GĐ8: KHÔNG báo cả phòng cho từng câu trả lời (trước đây: 16 bạn trả lời gần cùng lúc → 16 tin × ~18 máy nghe
  -- ≈ 290 tin realtime trong 1–2 giây, mỗi tin kéo theo một lần gọi contest_my_state). Máy vừa trả lời tự tải lại;
  -- giáo viên (3 giây) và máy chiếu (2 giây) tự hỏi lại tiến độ.
  return jsonb_build_object('ok', true, 'status', 'saved', 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms);
end $$;

commit;

notify pgrst, 'reload schema';
