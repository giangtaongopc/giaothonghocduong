-- =====================================================================
-- 047 – THỐNG KÊ CÂU TỰ SINH / NỘI DUNG HỌC TẬP TRONG CHƠI NHANH (GĐ3 việc 4, người dùng 04/11/2026).
--   Câu sinh ra (ghép biển, tình huống 3D, sắp xếp xe, xe nào đi trước) không nằm trong kho đề và lượt chơi bị dọn sau
--   1 ngày → ghi thêm vào nhật ký bền quick_answer_log (026): loại câu (kind), chủ đề (topic + nhãn) và – khi sai – em
--   đã chọn gì: MÃ HIỂU SAI (câu "Xe nào đi trước": phương án nhiễu sinh từ bảng quy tắc lỗi) hoặc chữ phương án đã chọn.
--   Thầy cô xem ở /admin/thong-ke: loại câu nào hay sai, tình huống / biển nào hay sai, hiểu sai nào phổ biến.
-- Chạy SAU 046. Chạy lại nhiều lần được.
--
-- SECURITY: chỉ quyền "stats" xem; nhật ký không có tên / email học sinh (như 026). Mã hiểu sai lưu trong basis.miss của
-- câu (chỉ ở máy chủ – quick_view không gửi trường này xuống máy học sinh).
-- =====================================================================

begin;

alter table public.quick_answer_log add column if not exists kind text;
alter table public.quick_answer_log add column if not exists topic text;
alter table public.quick_answer_log add column if not exists topic_label text;
alter table public.quick_answer_log add column if not exists miss text;
create index if not exists quick_answer_log_kind_idx on public.quick_answer_log (kind, answered_at) where topic is not null;

-- Chủ đề + chỗ sai của một câu trả lời (null với câu kho đề – đã có thống kê theo mã câu)
create or replace function public.quick_log_meta(i public.quick_items, p_resp jsonb, p_ok boolean)
returns table (topic text, label text, miss text) language plpgsql immutable set search_path = '' as $$
declare
  v_choice text := p_resp ->> 'choice';
  v_idx    int;
begin
  topic := case i.kind
    when 'situation_3d' then i.content -> 'scene' ->> 'situation'
    when 'route_sign' then 'bien:' || (select o ->> 'sign' from jsonb_array_elements(i.content -> 'options') o where o ->> 'id' = i.answer ->> 'choice')
    when 'sign_vehicle' then coalesce('bien:' || (i.content -> 'scene' ->> 'sign'), 'xe:' || (i.content -> 'scene' ->> 'vehicle'))
    when 'yield_scene' then i.content ->> 'prompt'
    when 'priority_order' then 'xep-thu-tu'
    when 'priority_choice' then 'di-truoc-nhat'
    when 'priority_match' then 'mau-den'
    else null end;
  if topic is null then return next; return; end if;
  label := left(case i.kind
    when 'situation_3d' then i.content -> 'scene' ->> 'title'
    when 'sign_vehicle' then coalesce(i.content -> 'scene' ->> 'label', i.content ->> 'prompt')
    else i.content ->> 'prompt' end, 200);
  if not coalesce(p_ok, false) and v_choice is not null then
    v_idx := (select o.n - 1 from jsonb_array_elements(i.content -> 'options') with ordinality o(x, n) where o.x ->> 'id' = v_choice);
    miss := left(case
      when i.kind = 'yield_scene' then nullif(i.basis -> 'miss' ->> v_idx, '')
      else (select o ->> 'text' from jsonb_array_elements(i.content -> 'options') o where o ->> 'id' = v_choice) end, 200);
  end if;
  return next;
end $$;

create or replace function public.quick_log_solo()
returns trigger language plpgsql security definer set search_path = '' as $$
declare s public.quick_sessions; pr record; m record;
begin
  if new.session_id is null or new.response is null or old.response is not null then return new; end if;
  select * into s from public.quick_sessions where id = new.session_id;
  select * into pr from public.quick_log_profile(s.user_id);
  select * into m from public.quick_log_meta(new, new.response, new.is_correct);
  insert into public.quick_answer_log (answered_at, source, ref_id, mode, question_id, part, is_correct, elapsed_ms, user_id, province_id, school_id,
                                       kind, topic, topic_label, miss)
  values (coalesce(new.received_at, now()), 'solo', s.id, s.mode, new.question_id, new.part, coalesce(new.is_correct, false),
          new.elapsed_ms, s.user_id, pr.province_id, pr.school_id, new.kind, m.topic, m.label, m.miss);
  return new;
exception when others then
  raise warning 'quick_log_solo failed: %', sqlerrm;   -- thống kê không được làm hỏng lượt chơi
  return new;
end $$;

create or replace function public.quick_log_room()
returns trigger language plpgsql security definer set search_path = '' as $$
declare r public.quick_rooms; i public.quick_items; pl public.quick_players; pr record; m record;
begin
  select * into r from public.quick_rooms where id = new.room_id;
  select it.* into i from public.quick_rounds rd join public.quick_items it on it.id = rd.item_id where rd.id = new.round_id;
  select * into pl from public.quick_players where id = new.player_id;
  select * into pr from public.quick_log_profile(pl.user_id);
  select * into m from public.quick_log_meta(i, new.response, new.is_correct);
  insert into public.quick_answer_log (answered_at, source, ref_id, mode, question_id, part, is_correct, elapsed_ms, user_id, province_id, school_id,
                                       kind, topic, topic_label, miss)
  values (new.received_at, 'room', r.id, r.mode, i.question_id, i.part, new.is_correct, new.elapsed_ms, pl.user_id, pr.province_id, pr.school_id,
          i.kind, m.topic, m.label, m.miss);
  return new;
exception when others then
  raise warning 'quick_log_room failed: %', sqlerrm;
  return new;
end $$;

-- Thống kê câu ngoài kho đề: theo loại câu, theo chủ đề (sai nhiều nhất), chỗ sai / hiểu sai phổ biến
create or replace function public.admin_stats_generated(p_from date, p_to date, p_min_answers int default 3)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['stats']);
  return (
    with l as (select * from public.quick_answer_log x where x.topic is not null and public.vn_date(x.answered_at) between p_from and p_to)
    select jsonb_build_object(
      'kinds', coalesce((select jsonb_agg(jsonb_build_object('kind', k.kind, 'answers', k.n, 'correct', k.c) order by k.n desc)
                           from (select kind, count(*) n, count(*) filter (where is_correct) c from l group by kind) k), '[]'::jsonb),
      'topics', coalesce((select jsonb_agg(t.x order by (t.x ->> 'wrong_rate')::numeric desc, (t.x ->> 'answers')::int desc) from (
                  select jsonb_build_object('kind', kind, 'topic', topic, 'label', max(topic_label), 'answers', count(*),
                                            'wrong', count(*) filter (where not is_correct),
                                            'wrong_rate', round(count(*) filter (where not is_correct)::numeric / count(*), 4)) as x
                    from l group by kind, topic having count(*) >= greatest(coalesce(p_min_answers, 3), 1)
                   order by count(*) filter (where not is_correct)::numeric / count(*) desc limit 60) t), '[]'::jsonb),
      'misses', coalesce((select jsonb_agg(jsonb_build_object('kind', m.kind, 'miss', m.miss, 'n', m.n) order by m.n desc) from (
                  select kind, miss, count(*) n from l where miss is not null group by kind, miss order by count(*) desc limit 40) m), '[]'::jsonb)));
end $$;

revoke all on function public.quick_log_meta(public.quick_items, jsonb, boolean), public.quick_log_solo(), public.quick_log_room(),
  public.admin_stats_generated(date, date, int) from public, anon, authenticated;
grant execute on function public.admin_stats_generated(date, date, int) to authenticated;

commit;

notify pgrst, 'reload schema';
