-- =====================================================================
-- 030 – SA HÌNH A1 · PHÒNG THI THỬ NHIỀU NGƯỜI (người dùng 22/10, GĐ1a). Chạy SAU 029. Chạy lại được.
--   * Ai cũng tạo được phòng (không cần đăng nhập): chọn bài (mặc định Cả bài), mức (Thi thật / Luyện tập), khoảng cách
--     xuất phát giữa hai thí sinh. Thí sinh vào bằng mã 6 số / QR / link + biệt danh (như Chơi nhanh, không bắt đăng nhập).
--   * Mỗi người chạy trên SÂN RIÊNG (máy của mình). Giám khảo bấm Bắt đầu → máy chủ xếp SỐ BÁO DANH theo thứ tự vào phòng,
--     xe số 1–4 xoay vòng, GIỜ XUẤT PHÁT LẦN LƯỢT (sbd 1 lúc bắt đầu + chuẩn bị, sbd 2 sau thêm "khoảng cách"…).
--   * Hết lượt, máy thí sinh nộp kết quả MỘT lần; máy chủ tính lại điểm từ danh sách lỗi (như 029). Ai đăng nhập + được lưu
--     điểm thì lưu thêm vào sa_results (lịch sử, quản trị).
--   * Phòng thi đấu (gắn chế độ Giải đấu) là giai đoạn sau – không đụng contest_*.
--
-- SECURITY:
--   * Như Chơi nhanh: "vé" ngẫu nhiên giữ trên máy, máy chủ chỉ lưu SHA-256; mọi lệnh kèm vé. Client không đọc / ghi bảng.
--   * Kênh realtime công khai có khoá ngẫu nhiên; tin chỉ báo "đã đổi" (không dữ liệu) – máy tự gọi hàm trạng thái.
--   * Chống phá: phòng đang mở / thiết bị, phòng tạo / IP / giờ (ngưỡng rộng – cả trường chung IP), tối đa 40 thí sinh.
--   * Điểm do trình duyệt chấm, máy chủ kiểm lại từ danh sách lỗi → thi thử / học, chưa dùng trao giải (chờ chấm lại
--     chuỗi lệnh trên máy chủ).
-- =====================================================================

begin;

insert into public.app_settings (key, value) values
  ('sa_rooms_per_device', '3'),
  ('sa_rooms_per_ip_hour', '40'),
  ('sa_room_max_players', '40')
on conflict (key) do nothing;

create table if not exists public.sa_rooms (
  id               uuid primary key default gen_random_uuid(),
  code             text not null check (code ~ '^[0-9]{6}$'),
  drill            text not null default 'ca-bai' check (drill in ('thang', 'tron', 'so8', 'ca-bai')),
  assist_level     text not null default 'thi' check (assist_level in ('luyen', 'thi')),
  gap_sec          smallint not null default 20 check (gap_sec between 10 and 120),
  lead_sec         smallint not null default 40 check (lead_sec between 15 and 120),
  host_hash        text not null check (host_hash ~ '^[0-9a-f]{64}$'),
  host_device      uuid not null,
  host_user        uuid references public.profiles(id) on delete set null,
  channel_key      text not null default replace(gen_random_uuid()::text, '-', ''),
  status           text not null default 'lobby' check (status in ('lobby', 'running', 'finished')),
  locked           boolean not null default false,
  created_ip       text,
  created_at       timestamptz not null default now(),
  started_at       timestamptz,
  finished_at      timestamptz,
  last_activity_at timestamptz not null default now()
);
create unique index if not exists sa_rooms_code_live_key on public.sa_rooms (code) where status <> 'finished';
create index if not exists sa_rooms_host_idx on public.sa_rooms (host_device) where status <> 'finished';
create index if not exists sa_rooms_ip_idx on public.sa_rooms (created_ip, created_at desc);

create table if not exists public.sa_room_players (
  id            uuid primary key default gen_random_uuid(),
  room_id       uuid not null references public.sa_rooms(id) on delete cascade,
  nickname      text not null check (public.contest_nickname_ok(nickname)),
  device_id     uuid not null,
  ticket_hash   text not null check (ticket_hash ~ '^[0-9a-f]{64}$'),
  user_id       uuid references public.profiles(id) on delete set null,
  created_ip    text,
  joined_at     timestamptz not null default now(),
  last_seen_at  timestamptz not null default now(),
  kicked_at     timestamptz,
  sbd           smallint check (sbd between 1 and 99),
  xe            smallint check (xe between 1 and 4),
  start_at      timestamptz,
  -- kết quả (nộp một lần)
  submitted_at  timestamptz,
  score         smallint check (score between 0 and 100),
  passed        boolean,
  completed     boolean,
  fail_reason   text check (fail_reason is null or fail_reason ~ '^[A-Z0-9_]{3,40}$'),
  duration_sec  numeric(7,1),
  faults        jsonb
);
create unique index if not exists sa_room_players_nick_key on public.sa_room_players (room_id, lower(nickname)) where kicked_at is null;
create unique index if not exists sa_room_players_device_key on public.sa_room_players (room_id, device_id) where kicked_at is null;
create index if not exists sa_room_players_ip_idx on public.sa_room_players (created_ip, joined_at desc);

alter table public.sa_rooms enable row level security;
alter table public.sa_room_players enable row level security;
revoke all on public.sa_rooms, public.sa_room_players from anon, authenticated;
grant select, insert, update, delete on public.sa_rooms, public.sa_room_players to service_role;

-- ---------------------------------------------------------------------
-- Kiểm tra + chuẩn hoá một kết quả (dùng chung cho phòng; cùng luật 029). Dữ liệu sai → lỗi 22023.
-- ---------------------------------------------------------------------
create or replace function public.sa_result_check(p_data jsonb)
returns jsonb language plpgsql set search_path = '' immutable as $$
declare
  v_faults jsonb := coalesce(p_data -> 'faults', '[]'::jsonb);
  v_fault  jsonb;
  v_minus  int := 0;
  v_score  int;
  v_fail   text := p_data ->> 'failReason';
  v_done   boolean;
  v_clean  jsonb := '[]'::jsonb;
begin
  if jsonb_typeof(p_data) <> 'object' or pg_column_size(p_data) > 8000
     or coalesce(p_data ->> 'device', '') not in ('touch', 'keyboard', 'gamepad')
     or jsonb_typeof(v_faults) <> 'array' or jsonb_array_length(v_faults) > 60
     or jsonb_typeof(p_data -> 'completed') is distinct from 'boolean' then
    raise exception 'sa_result_invalid' using errcode = '22023';
  end if;
  for v_fault in select * from jsonb_array_elements(v_faults) loop
    if jsonb_typeof(v_fault) <> 'object' or not ((v_fault ->> 'code') = any(public.sa_fault_codes()))
       or jsonb_typeof(v_fault -> 't') <> 'number' or (v_fault ->> 't')::numeric not between 0 and 7200
       or not (jsonb_typeof(v_fault -> 'points') = 'null' or (jsonb_typeof(v_fault -> 'points') = 'number' and (v_fault ->> 'points')::numeric = 5)) then
      raise exception 'sa_result_invalid' using errcode = '22023';
    end if;
    v_minus := v_minus + coalesce((v_fault ->> 'points')::int, 0);
    v_clean := v_clean || jsonb_build_array(jsonb_build_object('code', v_fault ->> 'code', 't', round((v_fault ->> 't')::numeric, 1),
                                                                'points', v_fault -> 'points'));
  end loop;
  if v_fail is not null and v_fail <> 'DUOI_80_DIEM' and not (v_fail = any(public.sa_fault_codes())) then
    raise exception 'sa_result_invalid' using errcode = '22023';
  end if;
  v_score := greatest(0, 100 - v_minus);
  v_done := (p_data ->> 'completed')::boolean;
  return jsonb_build_object('score', v_score, 'passed', v_done and v_fail is null and v_score >= 80, 'completed', v_done,
    'fail_reason', v_fail, 'faults', v_clean, 'device', p_data ->> 'device',
    'engine', public.sa_num(p_data, 'engine', 1, 1000), 'duration_sec', coalesce(public.sa_num(p_data, 'durationSec', 0, 7200), 0),
    'distance_m', public.sa_num(p_data, 'distanceM', 0, 100000), 'route_dev_cm', public.sa_num(p_data, 'routeDevCm', 0, 100000));
end $$;

create or replace function public.sa_room_notify(p_room uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare k text;
begin
  select channel_key into k from public.sa_rooms where id = p_room;
  perform realtime.send(jsonb_build_object('at', (extract(epoch from clock_timestamp()) * 1000)::bigint),
                        'changed', 'sahinh:' || p_room::text || ':' || k, false);
exception when others then
  raise warning 'sa_room_notify failed: %', sqlerrm;
end $$;

create or replace function public.sa_room_channel(r public.sa_rooms)
returns text language sql immutable set search_path = '' as $$ select 'sahinh:' || r.id::text || ':' || r.channel_key $$;

-- ---------------------------------------------------------------------
-- Tạo phòng / vé
-- ---------------------------------------------------------------------
create or replace function public.sa_room_create(p_device uuid, p_drill text, p_assist text, p_gap int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ip     text := public.contest_request_ip();
  v_ticket text := public.quick_new_ticket();
  v_code   text;
  r        public.sa_rooms;
begin
  if p_device is null or coalesce(p_drill, '') not in ('thang', 'tron', 'so8', 'ca-bai') or coalesce(p_assist, '') not in ('luyen', 'thi')
     or p_gap is null or p_gap not between 10 and 120 then
    raise exception 'sa_room_invalid' using errcode = '22023';
  end if;
  if (select count(*) from public.sa_rooms x where x.host_device = p_device and x.status <> 'finished')
       >= public.app_setting_int('sa_rooms_per_device', 3) then
    raise exception 'sa_room_limit' using errcode = '22023';
  end if;
  if v_ip is not null and (select count(*) from public.sa_rooms x where x.created_ip = v_ip and x.created_at > now() - interval '1 hour')
       >= public.app_setting_int('sa_rooms_per_ip_hour', 40) then
    raise exception 'sa_room_rate_limited' using errcode = '22023';
  end if;
  for k in 1 .. 30 loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from public.sa_rooms x where x.code = v_code and x.status <> 'finished');
    v_code := null;
  end loop;
  if v_code is null then raise exception 'sa_room_busy' using errcode = '22023'; end if;
  insert into public.sa_rooms (code, drill, assist_level, gap_sec, host_hash, host_device, host_user, created_ip)
  values (v_code, p_drill, p_assist, p_gap, public.quick_hash(v_ticket), p_device, public.quick_uid(), v_ip) returning * into r;
  return jsonb_build_object('room_id', r.id, 'code', r.code, 'host_ticket', v_ticket, 'channel', public.sa_room_channel(r));
end $$;

create or replace function public.sa_room_host(p_room uuid, p_ticket text)
returns public.sa_rooms language plpgsql security definer set search_path = '' stable as $$
declare r public.sa_rooms;
begin
  select * into r from public.sa_rooms where id = p_room and host_hash = public.quick_hash(p_ticket);
  if r.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return r;
end $$;

create or replace function public.sa_room_player(p_room uuid, p_ticket text)
returns public.sa_room_players language plpgsql security definer set search_path = '' stable as $$
declare pl public.sa_room_players;
begin
  select * into pl from public.sa_room_players where room_id = p_room and ticket_hash = public.quick_hash(p_ticket);
  if pl.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if pl.kicked_at is not null then raise exception 'sa_room_kicked' using errcode = '42501'; end if;
  return pl;
end $$;

create or replace function public.sa_room_join(p_code text, p_nickname text, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ip     text := public.contest_request_ip();
  v_nick   text := btrim(coalesce(p_nickname, ''));
  v_ticket text := public.quick_new_ticket();
  r        public.sa_rooms;
  pl       public.sa_room_players;
begin
  if p_device is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  if v_ip is not null and (select count(*) from public.sa_room_players x where x.created_ip = v_ip and x.joined_at > now() - interval '10 minutes')
       >= public.app_setting_int('quick_joins_per_ip_tenmin', 400) then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;
  select * into r from public.sa_rooms x where x.code = regexp_replace(coalesce(p_code, ''), '\D', '', 'g') and x.status <> 'finished';
  if r.id is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if exists (select 1 from public.sa_room_players x where x.room_id = r.id and x.device_id = p_device and x.kicked_at is not null) then
    return jsonb_build_object('ok', false, 'error', 'kicked');
  end if;
  -- vào lại (tải lại trang / rớt mạng): cùng thiết bị → vé mới, giữ số báo danh + kết quả
  select * into pl from public.sa_room_players x where x.room_id = r.id and x.device_id = p_device and x.kicked_at is null;
  if pl.id is not null then
    update public.sa_room_players set ticket_hash = public.quick_hash(v_ticket), last_seen_at = now() where id = pl.id;
    return jsonb_build_object('ok', true, 'rejoined', true, 'room_id', r.id, 'player_id', pl.id, 'nickname', pl.nickname, 'ticket', v_ticket);
  end if;
  if r.status <> 'lobby' then return jsonb_build_object('ok', false, 'error', 'started'); end if;
  if r.locked then return jsonb_build_object('ok', false, 'error', 'locked'); end if;
  if not public.contest_nickname_ok(v_nick) then return jsonb_build_object('ok', false, 'error', 'nickname_invalid'); end if;
  if (select count(*) from public.sa_room_players x where x.room_id = r.id and x.kicked_at is null)
       >= public.app_setting_int('sa_room_max_players', 40) then
    return jsonb_build_object('ok', false, 'error', 'full');
  end if;
  begin
    insert into public.sa_room_players (room_id, nickname, device_id, ticket_hash, user_id, created_ip)
    values (r.id, v_nick, p_device, public.quick_hash(v_ticket), public.quick_uid(), v_ip) returning * into pl;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'nickname_taken');
  end;
  update public.sa_rooms set last_activity_at = now() where id = r.id;
  perform public.sa_room_notify(r.id);
  return jsonb_build_object('ok', true, 'rejoined', false, 'room_id', r.id, 'player_id', pl.id, 'nickname', pl.nickname, 'ticket', v_ticket);
end $$;

-- ---------------------------------------------------------------------
-- Trạng thái
-- ---------------------------------------------------------------------
create or replace function public.sa_room_info(r public.sa_rooms)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', r.id, 'code', r.code, 'drill', r.drill, 'assist', r.assist_level, 'gap_sec', r.gap_sec,
                            'lead_sec', r.lead_sec, 'status', r.status, 'locked', r.locked, 'started_at', r.started_at,
                            'channel', public.sa_room_channel(r))
$$;

-- Danh sách thí sinh (full: kèm mã + lỗi cho màn giám khảo; còn lại: biệt danh, sbd, xe, giờ xuất phát, điểm, đạt)
create or replace function public.sa_room_board(p_room uuid, p_full boolean)
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'id', case when p_full then p.id end, 'nickname', p.nickname, 'sbd', p.sbd, 'xe', p.xe, 'start_at', p.start_at,
           'online', case when p_full then p.last_seen_at > now() - interval '45 seconds' end,
           'submitted', p.submitted_at is not null, 'score', p.score, 'passed', p.passed, 'completed', p.completed,
           'fail_reason', p.fail_reason, 'duration_sec', p.duration_sec,
           'faults', case when p_full then p.faults end))
         order by p.sbd nulls last, p.joined_at), '[]'::jsonb)
    from public.sa_room_players p where p.room_id = p_room and p.kicked_at is null
$$;

create or replace function public.sa_room_host_state(p_room uuid, p_ticket text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare r public.sa_rooms := public.sa_room_host(p_room, p_ticket);
begin
  return jsonb_build_object('server_now', now(), 'room', public.sa_room_info(r), 'players', public.sa_room_board(r.id, true));
end $$;

create or replace function public.sa_room_player_state(p_room uuid, p_ticket text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  pl public.sa_room_players := public.sa_room_player(p_room, p_ticket);
  r  public.sa_rooms;
begin
  select * into r from public.sa_rooms where id = pl.room_id;
  return jsonb_build_object('server_now', now(), 'room', public.sa_room_info(r) - 'code',
    'me', jsonb_build_object('id', pl.id, 'nickname', pl.nickname, 'sbd', pl.sbd, 'xe', pl.xe, 'start_at', pl.start_at,
                             'submitted', pl.submitted_at is not null, 'score', pl.score, 'passed', pl.passed,
                             'completed', pl.completed, 'fail_reason', pl.fail_reason, 'faults', pl.faults),
    'players', public.sa_room_board(r.id, false));
end $$;

create or replace function public.sa_room_ping(p_room uuid, p_ticket text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare pl public.sa_room_players := public.sa_room_player(p_room, p_ticket);
begin
  update public.sa_room_players set last_seen_at = now() where id = pl.id and last_seen_at < now() - interval '10 seconds';
end $$;

-- ---------------------------------------------------------------------
-- Giám khảo điều khiển
-- ---------------------------------------------------------------------
create or replace function public.sa_room_kick(p_room uuid, p_ticket text, p_player uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.sa_rooms := public.sa_room_host(p_room, p_ticket);
begin
  if r.status <> 'lobby' then raise exception 'sa_room_not_lobby' using errcode = '22023'; end if;
  update public.sa_room_players set kicked_at = now() where id = p_player and room_id = r.id and kicked_at is null;
  update public.sa_rooms set last_activity_at = now() where id = r.id;
  perform public.sa_room_notify(r.id);
end $$;

create or replace function public.sa_room_lock(p_room uuid, p_ticket text, p_locked boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.sa_rooms := public.sa_room_host(p_room, p_ticket);
begin
  if r.status <> 'lobby' then raise exception 'sa_room_not_lobby' using errcode = '22023'; end if;
  update public.sa_rooms set locked = coalesce(p_locked, true), last_activity_at = now() where id = r.id;
  perform public.sa_room_notify(r.id);
end $$;

-- Bắt đầu: xếp số báo danh theo thứ tự vào phòng, xe 1–4 xoay vòng, giờ xuất phát lần lượt
create or replace function public.sa_room_start(p_room uuid, p_ticket text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  r  public.sa_rooms := public.sa_room_host(p_room, p_ticket);
  t0 timestamptz := now() + make_interval(secs => r.lead_sec);
begin
  if r.status <> 'lobby' then raise exception 'sa_room_not_lobby' using errcode = '22023'; end if;
  if not exists (select 1 from public.sa_room_players p where p.room_id = r.id and p.kicked_at is null) then
    raise exception 'sa_room_no_players' using errcode = '22023';
  end if;
  update public.sa_room_players p set sbd = o.n, xe = ((o.n - 1) % 4) + 1,
         start_at = t0 + make_interval(secs => (o.n - 1) * r.gap_sec)
    from (select x.id, row_number() over (order by x.joined_at, x.id)::int as n
            from public.sa_room_players x where x.room_id = r.id and x.kicked_at is null) o
   where p.id = o.id;
  update public.sa_rooms set status = 'running', locked = true, started_at = now(), last_activity_at = now() where id = r.id;
  perform public.sa_room_notify(r.id);
end $$;

create or replace function public.sa_room_finish(p_room uuid, p_ticket text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.sa_rooms := public.sa_room_host(p_room, p_ticket);
begin
  update public.sa_rooms set status = 'finished', finished_at = coalesce(finished_at, now()), last_activity_at = now() where id = r.id;
  perform public.sa_room_notify(r.id);
end $$;

-- Thí sinh nộp kết quả (một lần, sau giờ xuất phát của mình)
create or replace function public.sa_room_submit(p_room uuid, p_ticket text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  pl public.sa_room_players := public.sa_room_player(p_room, p_ticket);
  r  public.sa_rooms;
  c  jsonb;
  v_saved boolean := false;
begin
  select * into r from public.sa_rooms where id = pl.room_id;
  if pl.submitted_at is not null then return jsonb_build_object('ok', true, 'saved', null); end if;
  if r.status <> 'running' or pl.start_at is null or now() < pl.start_at - interval '5 seconds' then
    raise exception 'sa_room_not_running' using errcode = '22023';
  end if;
  c := public.sa_result_check(p_data);
  update public.sa_room_players set submitted_at = now(), score = (c ->> 'score')::int, passed = (c ->> 'passed')::boolean,
         completed = (c ->> 'completed')::boolean, fail_reason = c ->> 'fail_reason', duration_sec = (c ->> 'duration_sec')::numeric,
         faults = c -> 'faults', last_seen_at = now()
   where id = pl.id;
  -- tài khoản được lưu điểm: lưu thêm vào lịch sử (029)
  if pl.user_id is not null and public.can_save_scores(pl.user_id) then
    insert into public.sa_results (id, user_id, engine, device, drill, assist_level, score, passed, completed, fail_reason,
                                   duration_sec, distance_m, route_dev_cm, faults)
    values (pl.id, pl.user_id, coalesce((c ->> 'engine')::int, 1), c ->> 'device', r.drill, r.assist_level, (c ->> 'score')::int,
            (c ->> 'passed')::boolean, (c ->> 'completed')::boolean, c ->> 'fail_reason', (c ->> 'duration_sec')::numeric,
            (c ->> 'distance_m')::numeric, (c ->> 'route_dev_cm')::numeric, c -> 'faults')
    on conflict (id) do nothing;
    v_saved := true;
  end if;
  update public.sa_rooms set last_activity_at = now() where id = r.id;
  perform public.sa_room_notify(r.id);
  return jsonb_build_object('ok', true, 'saved', v_saved);
end $$;

revoke all on function public.sa_result_check(jsonb), public.sa_room_notify(uuid), public.sa_room_channel(public.sa_rooms),
  public.sa_room_create(uuid, text, text, int), public.sa_room_host(uuid, text), public.sa_room_player(uuid, text),
  public.sa_room_join(text, text, uuid), public.sa_room_info(public.sa_rooms), public.sa_room_board(uuid, boolean),
  public.sa_room_host_state(uuid, text), public.sa_room_player_state(uuid, text), public.sa_room_ping(uuid, text),
  public.sa_room_kick(uuid, text, uuid), public.sa_room_lock(uuid, text, boolean), public.sa_room_start(uuid, text),
  public.sa_room_finish(uuid, text), public.sa_room_submit(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.sa_room_create(uuid, text, text, int), public.sa_room_join(text, text, uuid),
  public.sa_room_host_state(uuid, text), public.sa_room_player_state(uuid, text), public.sa_room_ping(uuid, text),
  public.sa_room_kick(uuid, text, uuid), public.sa_room_lock(uuid, text, boolean), public.sa_room_start(uuid, text),
  public.sa_room_finish(uuid, text), public.sa_room_submit(uuid, text, jsonb) to anon, authenticated;

commit;

notify pgrst, 'reload schema';
