-- =====================================================================
-- 070 – "HÀNH TRÌNH ĐẾN TRƯỜNG" (/hanh-trinh-den-truong) · SỔ LỖI THEO TÀI KHOẢN (người dùng 29/11/2026). Chạy SAU 029.
--   Chạy lại được. Theo đúng khuôn lưu kết quả Sa hình A1 (029):
--   * Người chơi ĐÃ ĐĂNG NHẬP và được phép lưu điểm (can_save_scores: đã xác minh, đủ hồ sơ, phụ huynh đồng ý nếu cần)
--     → mỗi lượt về tới cổng trường lưu 1 dòng: cách đi, quãng đường (tự đi / tua nhanh), giờ xuất phát / tới nơi, đúng giờ
--     hay muộn, sổ lỗi (mã + giây + toạ độ so với trường + loại xe liên quan). Khách: không lưu gì.
--   * Học sinh xem lịch sử của chính mình (journey_my_runs).
--   * Quản trị có quyền "scores" + đăng nhập 2 lớp xem / xuất (admin_journey_runs). Giáo viên KHÔNG xem (như Sa hình).
--
-- SECURITY:
--   * Client không đọc / ghi thẳng bảng (RLS bật, revoke anon / authenticated); chỉ gọi hàm security definer, search_path rỗng.
--   * Mỗi lượt lưu MỘT lần (mã lượt do máy tạo; gửi lại = bỏ qua). Giới hạn 60 lượt / giờ / tài khoản.
--   * Kiểm tra: cách đi / loại xe trong danh sách, mã lỗi trong danh sách cho phép, khoảng giá trị số, ≤ 200 lỗi / lượt.
--   * ĐIỂM AN TOÀN tính lại trên máy chủ từ danh sách lỗi (trọng số khớp src/journey/mistakes.ts MISTAKE_WEIGHT) – không tin
--     điểm trình duyệt gửi. Lỗi do trình duyệt phát hiện (chưa chạy lại mô phỏng trên máy chủ) → chỉ để học / theo dõi,
--     không xếp hạng có thưởng.
--   * Toạ độ là mét so với trường (bản đồ minh họa quanh trường), KHÔNG lưu toạ độ thật của nhà học sinh: điểm xuất phát
--     do trò chơi chọn ngẫu nhiên, không phải nhà thật.
-- =====================================================================

begin;

create table if not exists public.journey_runs (
  id            uuid primary key,
  user_id       uuid not null references public.profiles(id) on delete cascade,
  created_at    timestamptz not null default now(),
  map           text not null default 'tdn' check (map ~ '^[a-z0-9-]{2,20}$'),
  kind          text not null check (kind in ('walk', 'bike', 'ebike', 'parent', 'bus', 'ride')),
  vehicle       text check (vehicle is null or vehicle in ('motorbike', 'car', 'bus')),
  arrived       boolean not null,
  late          boolean not null,
  start_min     numeric(6,1) not null check (start_min between 0 and 1440),
  arrive_min    numeric(6,1) not null check (arrive_min between 0 and 1440),
  play_sec      numeric(7,1) not null check (play_sec between 0 and 7200),
  route_m       numeric(8,1) check (route_m between 0 and 30000),
  self_m        numeric(8,1) check (self_m between 0 and 30000),
  ff_m          numeric(8,1) check (ff_m between 0 and 30000),
  detours       smallint not null default 0 check (detours between 0 and 100),
  safety_score  smallint not null check (safety_score between 0 and 100),
  mistakes      jsonb not null default '[]'::jsonb check (jsonb_typeof(mistakes) = 'array' and jsonb_array_length(mistakes) <= 200)
);
create index if not exists journey_runs_user_idx on public.journey_runs (user_id, created_at desc);
create index if not exists journey_runs_time_idx on public.journey_runs (created_at desc);

alter table public.journey_runs enable row level security;
revoke all on public.journey_runs from anon, authenticated;
grant select, insert, update, delete on public.journey_runs to service_role;

-- Mã lỗi cho phép + trọng số trừ điểm (khớp src/journey/mistakes.ts)
create or replace function public.journey_mistake_weight(p_code text)
returns int language sql immutable set search_path = '' as $$
  select case p_code
    when 'va-cham' then 30
    when 'vung-mu-xe-lon' then 15
    when 'qua-duong-den-do' then 15
    when 'di-duoi-long-duong' then 10
    when 'xe-dap-tren-via-he' then 10
    when 'khong-doi-mu' then 15
    when 'khong-cai-quai' then 10
    when 'khong-that-day' then 15
    when 'mo-cua-phia-duong' then 15
    when 'xuong-xe-phia-duong' then 10
    when 'khong-kiem-tra-xe' then 10
    else null end;
$$;

-- Số trong p_data[key] nếu là số và nằm trong [lo, hi]; ngoài khoảng / sai kiểu → lỗi 22023; thiếu → null.
create or replace function public.journey_num(p_data jsonb, p_key text, p_lo numeric, p_hi numeric)
returns numeric language plpgsql immutable set search_path = '' as $$
declare v numeric;
begin
  if p_data -> p_key is null or jsonb_typeof(p_data -> p_key) = 'null' then return null; end if;
  if jsonb_typeof(p_data -> p_key) <> 'number' then raise exception 'journey_invalid' using errcode = '22023'; end if;
  v := (p_data ->> p_key)::numeric;
  if v < p_lo or v > p_hi then raise exception 'journey_invalid' using errcode = '22023'; end if;
  return round(v, 1);
end $$;

-- Lưu một lượt. Trả về {saved: true, score} | {saved: false, reason: 'guest' | 'not_allowed'}; dữ liệu sai → lỗi 22023.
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
     or coalesce(p_data ->> 'kind', '') not in ('walk', 'bike', 'ebike', 'parent', 'bus', 'ride')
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

-- Lịch sử của chính mình: tóm tắt + các lượt gần nhất + lỗi hay mắc
create or replace function public.journey_my_runs(p_limit int default 30)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then null else jsonb_build_object(
    'total', (select count(*) from public.journey_runs r where r.user_id = (select auth.uid())),
    'on_time', (select count(*) from public.journey_runs r where r.user_id = (select auth.uid()) and not r.late),
    'best', (select max(r.safety_score) from public.journey_runs r where r.user_id = (select auth.uid())),
    'top_mistakes', coalesce((select jsonb_agg(jsonb_build_object('code', x.code, 'times', x.n) order by x.n desc)
                                from (select m ->> 'code' as code, count(*) as n
                                        from public.journey_runs r, jsonb_array_elements(r.mistakes) m
                                       where r.user_id = (select auth.uid())
                                       group by 1 order by 2 desc limit 5) x), '[]'::jsonb),
    'runs', coalesce((select jsonb_agg(to_jsonb(x) - 'user_id' order by x.created_at desc)
                        from (select * from public.journey_runs r where r.user_id = (select auth.uid())
                               order by r.created_at desc limit least(greatest(coalesce(p_limit, 30), 1), 100)) x), '[]'::jsonb))
  end
$$;

-- Quản trị (quyền "scores" + 2 lớp): các lượt kèm biệt danh, trường, lớp
create or replace function public.admin_journey_runs(p_days int default 30)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['scores']);
  return coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc)
                     from (select r.*, p.display_name, p.class_name, s.name as school_name
                             from public.journey_runs r
                             join public.profiles p on p.id = r.user_id
                             left join public.schools s on s.id = p.school_id
                            where r.created_at > now() - make_interval(days => least(greatest(coalesce(p_days, 30), 1), 400))
                            order by r.created_at desc limit 5000) x), '[]'::jsonb);
end $$;

revoke all on function public.journey_mistake_weight(text), public.journey_num(jsonb, text, numeric, numeric),
  public.journey_run_save(uuid, jsonb), public.journey_my_runs(int), public.admin_journey_runs(int) from public, anon, authenticated;
grant execute on function public.journey_run_save(uuid, jsonb) to authenticated;
grant execute on function public.journey_my_runs(int) to authenticated;
grant execute on function public.admin_journey_runs(int) to authenticated;

commit;

notify pgrst, 'reload schema';
