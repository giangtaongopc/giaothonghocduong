-- =====================================================================
-- 027 – SA HÌNH A1 · GĐ1 "BẢN THỬ ĐIỀU KHIỂN" (đặc tả Doc/promptchedoxahinha1 mục 13). Chạy SAU 026. Chạy lại được.
--   Ghi số liệu buổi thử với học sinh – ẨN DANH: số lần cảnh báo "lái một tay", số lần mất thăng bằng, thời gian làm
--   quen, thiết bị; kết quả màn kiểm tra bàn phím (tổ hợp bị kẹt phím, có bộ gõ tiếng Việt chặn phím không).
--   Không có tài khoản, tên, email; dữ liệu cảm biến nghiêng KHÔNG gửi lên (chỉ có cờ "đã dùng nghiêng").
--
-- SECURITY:
--   * Client không đọc / ghi thẳng bảng; chỉ gọi sa_trial_log (khách cũng gọi được – buổi thử không cần đăng nhập).
--   * Mỗi dòng gắn mã ngẫu nhiên do máy tạo (uuid) – gửi lại cùng mã thì cập nhật dòng đó (cuối lượt gửi bản đầy đủ).
--   * Giới hạn tần suất theo IP ĐÃ BĂM (không lưu IP thật), ngưỡng rộng vì cả phòng máy chung một IP.
--   * Kiểm tra khoảng giá trị từng trường; quản trị (quyền "stats" + 2 lớp) xem / xuất Excel.
-- =====================================================================

begin;

create table if not exists public.sa_trial_logs (
  id             uuid primary key,
  kind           text not null check (kind in ('run', 'keyboard')),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  ip_hash        text,
  engine         smallint not null check (engine between 1 and 1000),
  device         text not null check (device in ('touch', 'keyboard', 'gamepad')),
  -- lượt chạy
  duration_sec   numeric(7,1) check (duration_sec between 0 and 7200),
  moving_sec     numeric(7,1) check (moving_sec between 0 and 7200),
  distance_m     numeric(8,1) check (distance_m between 0 and 100000),
  max_speed_kmh  numeric(5,1) check (max_speed_kmh between 0 and 100),
  one_hand_warnings int check (one_hand_warnings between 0 and 100000),
  one_hand_faults   int check (one_hand_faults between 0 and 100000),
  foot_downs     int check (foot_downs between 0 and 100000),
  falls          int check (falls between 0 and 100000),
  line_touches   int check (line_touches between 0 and 100000),
  horns          int check (horns between 0 and 100000),
  signals        int check (signals between 0 and 100000),
  looks          int check (looks between 0 and 100000),
  familiar_sec   numeric(7,1) check (familiar_sec between 0 and 7200),
  fps_avg        numeric(5,1) check (fps_avg between 0 and 500),
  screen         text check (screen ~ '^[0-9]{2,5}x[0-9]{2,5}$'),
  tilt_used      boolean,
  tilt_inverted  boolean,
  -- kiểm tra bàn phím
  kb_passed      text[] check (kb_passed is null or cardinality(kb_passed) <= 20),
  kb_failed      text[] check (kb_failed is null or cardinality(kb_failed) <= 20),
  ime_detected   boolean
);
create index if not exists sa_trial_logs_time_idx on public.sa_trial_logs (created_at desc);
create index if not exists sa_trial_logs_ip_idx on public.sa_trial_logs (ip_hash, created_at desc);

alter table public.sa_trial_logs enable row level security;
revoke all on public.sa_trial_logs from anon, authenticated;
grant select, insert, update, delete on public.sa_trial_logs to service_role;

-- Ngưỡng: số dòng / IP (đã băm) / giờ
insert into public.app_settings (key, value) values ('sa_trial_logs_per_ip_hour', '600') on conflict (key) do nothing;

create or replace function public.sa_num(p jsonb, k text, lo numeric, hi numeric)
returns numeric language plpgsql immutable set search_path = '' as $$
declare v numeric;
begin
  if p ->> k is null then return null; end if;
  if jsonb_typeof(p -> k) <> 'number' then raise exception 'sa_trial_invalid' using errcode = '22023'; end if;
  v := (p ->> k)::numeric;
  if v < lo or v > hi then raise exception 'sa_trial_invalid' using errcode = '22023'; end if;
  return v;
end $$;

create or replace function public.sa_ids(p jsonb, k text)
returns text[] language plpgsql immutable set search_path = '' as $$
declare v text[];
begin
  if p -> k is null or jsonb_typeof(p -> k) = 'null' then return null; end if;
  if jsonb_typeof(p -> k) <> 'array' or jsonb_array_length(p -> k) > 20 then raise exception 'sa_trial_invalid' using errcode = '22023'; end if;
  select coalesce(array_agg(x), '{}') into v from jsonb_array_elements_text(p -> k) x;
  if exists (select 1 from unnest(v) x where x !~ '^[a-z-]{1,30}$') then raise exception 'sa_trial_invalid' using errcode = '22023'; end if;
  return v;
end $$;

create or replace function public.sa_bool(p jsonb, k text)
returns boolean language plpgsql immutable set search_path = '' as $$
begin
  if p -> k is null or jsonb_typeof(p -> k) = 'null' then return null; end if;
  if jsonb_typeof(p -> k) <> 'boolean' then raise exception 'sa_trial_invalid' using errcode = '22023'; end if;
  return (p ->> k)::boolean;
end $$;

create or replace function public.sa_trial_log(p_id uuid, p_kind text, p_data jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ip   text := public.contest_hash('sa_trial_ip', coalesce(public.contest_request_ip(), 'khong-ro'));
  v_dev  text := p_data ->> 'device';
  v_old  public.sa_trial_logs;
begin
  if p_id is null or p_kind not in ('run', 'keyboard') or jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 4000
     or v_dev not in ('touch', 'keyboard', 'gamepad') then
    raise exception 'sa_trial_invalid' using errcode = '22023';
  end if;
  if (p_data ->> 'screen') is not null and (p_data ->> 'screen') !~ '^[0-9]{2,5}x[0-9]{2,5}$' then
    raise exception 'sa_trial_invalid' using errcode = '22023';
  end if;
  select * into v_old from public.sa_trial_logs where id = p_id;
  -- SECURITY: chỉ cập nhật dòng của chính máy đó (cùng IP đã băm, trong 6 giờ); dòng mới thì tính vào giới hạn tần suất
  if v_old.id is not null then
    if v_old.ip_hash is distinct from v_ip or v_old.created_at < now() - interval '6 hours' or v_old.kind <> p_kind then
      raise exception 'sa_trial_invalid' using errcode = '22023';
    end if;
  elsif (select count(*) from public.sa_trial_logs l where l.ip_hash = v_ip and l.created_at > now() - interval '1 hour')
        >= public.app_setting_int('sa_trial_logs_per_ip_hour', 600) then
    raise exception 'sa_trial_rate_limited' using errcode = '54000';
  end if;

  insert into public.sa_trial_logs as t (id, kind, ip_hash, engine, device, duration_sec, moving_sec, distance_m, max_speed_kmh,
    one_hand_warnings, one_hand_faults, foot_downs, falls, line_touches, horns, signals, looks, familiar_sec, fps_avg, screen,
    tilt_used, tilt_inverted, kb_passed, kb_failed, ime_detected)
  values (p_id, p_kind, v_ip, public.sa_num(p_data, 'engine', 1, 1000), v_dev,
    public.sa_num(p_data, 'durationSec', 0, 7200), public.sa_num(p_data, 'movingSec', 0, 7200),
    public.sa_num(p_data, 'distanceM', 0, 100000), public.sa_num(p_data, 'maxSpeedKmh', 0, 100),
    public.sa_num(p_data, 'oneHandWarnings', 0, 100000), public.sa_num(p_data, 'oneHandFaults', 0, 100000),
    public.sa_num(p_data, 'footDowns', 0, 100000), public.sa_num(p_data, 'falls', 0, 100000),
    public.sa_num(p_data, 'lineTouches', 0, 100000), public.sa_num(p_data, 'horns', 0, 100000),
    public.sa_num(p_data, 'signals', 0, 100000), public.sa_num(p_data, 'looks', 0, 100000),
    public.sa_num(p_data, 'familiarSec', 0, 7200), public.sa_num(p_data, 'fpsAvg', 0, 500), p_data ->> 'screen',
    public.sa_bool(p_data, 'tiltUsed'), public.sa_bool(p_data, 'tiltInverted'),
    public.sa_ids(p_data, 'kbPassed'), public.sa_ids(p_data, 'kbFailed'), public.sa_bool(p_data, 'imeDetected'))
  on conflict (id) do update set updated_at = now(),
    engine = excluded.engine, device = excluded.device, duration_sec = excluded.duration_sec, moving_sec = excluded.moving_sec,
    distance_m = excluded.distance_m, max_speed_kmh = excluded.max_speed_kmh, one_hand_warnings = excluded.one_hand_warnings,
    one_hand_faults = excluded.one_hand_faults, foot_downs = excluded.foot_downs, falls = excluded.falls,
    line_touches = excluded.line_touches, horns = excluded.horns, signals = excluded.signals, looks = excluded.looks,
    familiar_sec = excluded.familiar_sec, fps_avg = excluded.fps_avg, screen = excluded.screen, tilt_used = excluded.tilt_used,
    tilt_inverted = excluded.tilt_inverted, kb_passed = excluded.kb_passed, kb_failed = excluded.kb_failed,
    ime_detected = excluded.ime_detected;
end $$;

-- Quản trị: xem / xuất số liệu buổi thử (không có IP)
create or replace function public.admin_sa_trials(p_days int default 30)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['stats']);
  return coalesce((select jsonb_agg(to_jsonb(l) - 'ip_hash' order by l.created_at desc)
                     from (select * from public.sa_trial_logs x
                            where x.created_at > now() - make_interval(days => least(greatest(coalesce(p_days, 30), 1), 400))
                            order by x.created_at desc limit 5000) l), '[]'::jsonb);
end $$;

revoke all on function public.sa_num(jsonb, text, numeric, numeric), public.sa_ids(jsonb, text), public.sa_bool(jsonb, text),
  public.sa_trial_log(uuid, text, jsonb), public.admin_sa_trials(int) from public, anon, authenticated;
grant execute on function public.sa_trial_log(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.admin_sa_trials(int) to authenticated;

commit;

notify pgrst, 'reload schema';
