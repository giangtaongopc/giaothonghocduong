-- =====================================================================
-- 071 – "HÀNH TRÌNH ĐẾN TRƯỜNG" · THÊM CÁCH ĐI XE MÁY 50CC (người dùng 30/11/2026). Chạy SAU 070. Chạy lại được.
--   * Cách đi mới "moto": học sinh ĐỦ 16 TUỔI tự lái xe gắn máy (Luật 36/2024/QH15, Điều 59 khoản 1 điểm a – trò chơi hỏi
--     tuổi trước khi cho lái; chưa đủ tuổi thì không vào được cách đi này).
--   * Mã lỗi mới "xe-may-tren-via-he" (Điều 33 khoản 3 điểm b), trọng số 10 – khớp src/journey/mistakes.ts MISTAKE_WEIGHT.
--   * Thay ràng buộc cột journey_runs.kind và danh sách cách đi trong journey_run_save; phần còn lại của hàm giữ nguyên 070.
-- SECURITY: không đổi quyền. create or replace giữ nguyên revoke / grant của 070 (hàm vẫn security definer, search_path rỗng).
-- =====================================================================

begin;

alter table public.journey_runs drop constraint if exists journey_runs_kind_check;
alter table public.journey_runs add constraint journey_runs_kind_check
  check (kind in ('walk', 'bike', 'ebike', 'moto', 'parent', 'bus', 'ride'));

create or replace function public.journey_mistake_weight(p_code text)
returns int language sql immutable set search_path = '' as $$
  select case p_code
    when 'va-cham' then 30
    when 'vung-mu-xe-lon' then 15
    when 'qua-duong-den-do' then 15
    when 'di-duoi-long-duong' then 10
    when 'xe-dap-tren-via-he' then 10
    when 'xe-may-tren-via-he' then 10
    when 'khong-doi-mu' then 15
    when 'khong-cai-quai' then 10
    when 'khong-that-day' then 15
    when 'mo-cua-phia-duong' then 15
    when 'xuong-xe-phia-duong' then 10
    when 'khong-kiem-tra-xe' then 10
    else null end;
$$;

-- Lưu một lượt (như 070, thêm cách đi "moto")
create or replace function public.journey_run_save(p_id uuid, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_uid    uuid := (select auth.uid());
  v_list   jsonb := coalesce(p_data -> 'mistakes', '[]'::jsonb);
  v_m      jsonb;
  v_w      int;
  v_minus  int := 0;
  v_clean  jsonb := '[]'::jsonb;
  v_score  int;
  v_start  numeric;
  v_arrive numeric;
begin
  if v_uid is null then return jsonb_build_object('saved', false, 'reason', 'guest'); end if;
  if not public.can_save_scores(v_uid) then return jsonb_build_object('saved', false, 'reason', 'not_allowed'); end if;
  if p_id is null or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 40000
     or coalesce(p_data ->> 'kind', '') not in ('walk', 'bike', 'ebike', 'moto', 'parent', 'bus', 'ride')
     or not (jsonb_typeof(p_data -> 'vehicle') is null or jsonb_typeof(p_data -> 'vehicle') = 'null'
             or (p_data ->> 'vehicle') in ('motorbike', 'car', 'bus'))
     or coalesce(p_data ->> 'map', 'tdn') !~ '^[a-z0-9-]{2,20}$'
     or jsonb_typeof(v_list) <> 'array' or jsonb_array_length(v_list) > 200
     or jsonb_typeof(p_data -> 'arrived') is distinct from 'boolean' then
    raise exception 'journey_invalid' using errcode = '22023';
  end if;
  if exists (select 1 from public.journey_runs r where r.id = p_id) then
    return jsonb_build_object('saved', true);
  end if;
  if (select count(*) from public.journey_runs r where r.user_id = v_uid and r.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'journey_rate_limited' using errcode = '54000';
  end if;

  for v_m in select * from jsonb_array_elements(v_list) loop
    v_w := public.journey_mistake_weight(v_m ->> 'code');
    if jsonb_typeof(v_m) <> 'object' or v_w is null
       or jsonb_typeof(v_m -> 't') <> 'number' or (v_m ->> 't')::numeric not between 0 and 7200
       or jsonb_typeof(v_m -> 'x') <> 'number' or abs((v_m ->> 'x')::numeric) > 15000
       or jsonb_typeof(v_m -> 'y') <> 'number' or abs((v_m ->> 'y')::numeric) > 15000
       or not (v_m -> 'vehicleType' is null or jsonb_typeof(v_m -> 'vehicleType') = 'null'
               or (v_m ->> 'vehicleType') in ('motorbike', 'car', 'bus', 'truck', 'container')) then
      raise exception 'journey_invalid' using errcode = '22023';
    end if;
    v_minus := v_minus + v_w;
    v_clean := v_clean || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
      'code', v_m ->> 'code', 't', round((v_m ->> 't')::numeric, 1),
      'x', round((v_m ->> 'x')::numeric), 'y', round((v_m ->> 'y')::numeric), 'vehicleType', v_m ->> 'vehicleType')));
  end loop;
  v_score := greatest(0, 100 - v_minus);
  v_start := coalesce(public.journey_num(p_data, 'startMin', 0, 1440), 0);
  v_arrive := coalesce(public.journey_num(p_data, 'arriveMin', 0, 1440), v_start);

  insert into public.journey_runs (id, user_id, map, kind, vehicle, arrived, late, start_min, arrive_min, play_sec, route_m, self_m, ff_m,
                                   detours, safety_score, mistakes)
  values (p_id, v_uid, coalesce(p_data ->> 'map', 'tdn'), p_data ->> 'kind', nullif(p_data ->> 'vehicle', ''),
          (p_data ->> 'arrived')::boolean, v_arrive > 420,  -- vào lớp 7:00 (420 phút)
          v_start, v_arrive, coalesce(public.journey_num(p_data, 'playSec', 0, 7200), 0),
          public.journey_num(p_data, 'routeM', 0, 30000), public.journey_num(p_data, 'selfM', 0, 30000), public.journey_num(p_data, 'ffM', 0, 30000),
          coalesce(public.journey_num(p_data, 'detours', 0, 100), 0)::smallint, v_score, v_clean)
  on conflict (id) do nothing;
  return jsonb_build_object('saved', true, 'score', v_score);
end $$;

commit;

notify pgrst, 'reload schema';
