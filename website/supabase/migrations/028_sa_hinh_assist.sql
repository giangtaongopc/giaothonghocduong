-- =====================================================================
-- 028 – SA HÌNH A1 · NÂNG CẤP GĐ1 "CẢM GIÁC LÁI" (đặc tả Doc/nangcapmophongxahinh.md mục 4, 10). Chạy SAU 027. Chạy lại được.
--   Số liệu buổi thử (ẩn danh) thêm: MỨC HỖ TRỢ của lượt (làm quen / luyện tập / thi thật), BÀI TẬP (đi thẳng / vòng tròn /
--   hình số 8 / cả bài), ĐỘ LỆCH TRUNG BÌNH khỏi đường lý tưởng (cm), có về đích không. Cột engine (đã có) phân biệt
--   trước / sau khi đổi mô hình chuyển động (v1 → v2) để thầy cô so sánh.
-- SECURITY: như 027 – client không đọc / ghi thẳng bảng; kiểm tra khoảng giá trị + danh sách cho phép; không lưu IP thật.
-- =====================================================================

begin;

alter table public.sa_trial_logs
  add column if not exists assist_level text check (assist_level is null or assist_level in ('quen', 'luyen', 'thi')),
  add column if not exists drill        text check (drill is null or drill in ('thang', 'tron', 'so8', 'ca-bai')),
  add column if not exists route_dev_cm numeric(7,1) check (route_dev_cm is null or route_dev_cm between 0 and 100000),
  add column if not exists completed    boolean;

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
  if coalesce(p_data ->> 'assist', 'thi') not in ('quen', 'luyen', 'thi')
     or coalesce(p_data ->> 'drill', 'ca-bai') not in ('thang', 'tron', 'so8', 'ca-bai') then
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
    tilt_used, tilt_inverted, kb_passed, kb_failed, ime_detected, assist_level, drill, route_dev_cm, completed)
  values (p_id, p_kind, v_ip, public.sa_num(p_data, 'engine', 1, 1000), v_dev,
    public.sa_num(p_data, 'durationSec', 0, 7200), public.sa_num(p_data, 'movingSec', 0, 7200),
    public.sa_num(p_data, 'distanceM', 0, 100000), public.sa_num(p_data, 'maxSpeedKmh', 0, 100),
    public.sa_num(p_data, 'oneHandWarnings', 0, 100000), public.sa_num(p_data, 'oneHandFaults', 0, 100000),
    public.sa_num(p_data, 'footDowns', 0, 100000), public.sa_num(p_data, 'falls', 0, 100000),
    public.sa_num(p_data, 'lineTouches', 0, 100000), public.sa_num(p_data, 'horns', 0, 100000),
    public.sa_num(p_data, 'signals', 0, 100000), public.sa_num(p_data, 'looks', 0, 100000),
    public.sa_num(p_data, 'familiarSec', 0, 7200), public.sa_num(p_data, 'fpsAvg', 0, 500), p_data ->> 'screen',
    public.sa_bool(p_data, 'tiltUsed'), public.sa_bool(p_data, 'tiltInverted'),
    public.sa_ids(p_data, 'kbPassed'), public.sa_ids(p_data, 'kbFailed'), public.sa_bool(p_data, 'imeDetected'),
    case when p_kind = 'run' then coalesce(p_data ->> 'assist', 'thi') end, case when p_kind = 'run' then coalesce(p_data ->> 'drill', 'ca-bai') end,
    public.sa_num(p_data, 'routeDevCm', 0, 100000), public.sa_bool(p_data, 'completed'))
  on conflict (id) do update set updated_at = now(),
    engine = excluded.engine, device = excluded.device, duration_sec = excluded.duration_sec, moving_sec = excluded.moving_sec,
    distance_m = excluded.distance_m, max_speed_kmh = excluded.max_speed_kmh, one_hand_warnings = excluded.one_hand_warnings,
    one_hand_faults = excluded.one_hand_faults, foot_downs = excluded.foot_downs, falls = excluded.falls,
    line_touches = excluded.line_touches, horns = excluded.horns, signals = excluded.signals, looks = excluded.looks,
    familiar_sec = excluded.familiar_sec, fps_avg = excluded.fps_avg, screen = excluded.screen, tilt_used = excluded.tilt_used,
    tilt_inverted = excluded.tilt_inverted, kb_passed = excluded.kb_passed, kb_failed = excluded.kb_failed,
    ime_detected = excluded.ime_detected, assist_level = excluded.assist_level, drill = excluded.drill,
    route_dev_cm = excluded.route_dev_cm, completed = excluded.completed;
end $$;

revoke all on function public.sa_trial_log(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.sa_trial_log(uuid, text, jsonb) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
