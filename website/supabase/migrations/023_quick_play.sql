-- =====================================================================
-- 023 – CHƠI NHANH (GĐ-C, đặc tả Doc/propmptnhiemvuchoinhanh.md mục 2, 3): cách chơi MẶC ĐỊNH của website.
--   * Chơi một mình: chọn chế độ + 5 / 10 / 20 câu → chơi ngay (không cần ai tạo phòng, không cần đăng nhập).
--   * Phòng nhiều người kiểu quiz.com: ai cũng tạo được (qua Edge Function quick-room: Turnstile ẩn + giới hạn),
--     vào bằng mã 6 số + biệt danh, phòng chờ, mời ra, khoá phòng, câu chung cùng lúc, xếp hạng + bục 1–2–3.
-- Câu hỏi CHỈ từ kho đã duyệt (contest_questions status 'approved', có căn cứ). Điểm theo giây: DÙNG LẠI
-- contest_speed_points / contest_is_correct / contest_response_ok / contest_grace (ân hạn 1,5 giây) – không đổi công thức.
-- Chế độ Giải đấu (contest_rooms…) KHÔNG đụng tới.
-- Chạy SAU 022. Chạy lại nhiều lần được.
--
-- SECURITY:
--   * Không đăng nhập vẫn chơi được: người chơi giữ "vé" ngẫu nhiên (~244 bit) trên máy, máy chủ chỉ lưu bản băm SHA-256;
--     mọi lệnh của người chơi / chủ phòng phải kèm vé đúng.
--   * Đáp án đúng, giải thích, căn cứ chỉ gửi khi câu ĐÃ ĐÓNG; đề chỉ hiện từ read_at (không nhìn trước lúc đếm ngược).
--   * Điểm, thời gian tính ở máy chủ. Client không đọc / ghi bảng nào (RLS bật, không cấp quyền bảng).
--   * Chống phá: giới hạn chính theo THIẾT BỊ và TÀI KHOẢN; theo IP chỉ ở ngưỡng RỘNG (cả trường chung 1 IP qua NAT).
--   * Điểm chỉ lưu (quick_score_events) cho tài khoản "được lưu điểm" (can_save_scores – migration 022).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Cấu hình (quản trị đổi được – GĐ-E)
-- ---------------------------------------------------------------------
insert into public.app_settings (key, value) values
  ('quick_rooms_per_device', '3'),          -- phòng đang mở cùng lúc / thiết bị
  ('quick_rooms_per_account', '5'),         -- phòng đang mở cùng lúc / tài khoản
  ('quick_rooms_per_ip_hour', '40'),        -- ngưỡng RỘNG: phòng tạo / IP / giờ
  ('quick_joins_per_ip_tenmin', '400'),      -- ngưỡng RỘNG: lượt vào phòng / IP / 10 phút
  ('quick_room_max_players', '60'),
  ('quick_solo_per_device_hour', '60'),     -- lượt chơi một mình / thiết bị / giờ
  ('quick_solo_per_ip_hour', '1500'),       -- ngưỡng RỘNG
  ('quick_mode_min_questions', '10')        -- chế độ có ít câu hơn → "Sắp ra mắt"
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- 2. Bảng
-- ---------------------------------------------------------------------
-- Lượt chơi một mình
create table if not exists public.quick_sessions (
  id          uuid primary key default gen_random_uuid(),
  mode        text not null check (mode in ('sign', 'knowledge', 'situation', 'priority', 'mixed')),
  total       smallint not null check (total between 1 and 20),
  device_id   uuid not null,
  ticket_hash text not null check (ticket_hash ~ '^[0-9a-f]{64}$'),
  user_id     uuid references public.profiles(id) on delete cascade,
  created_ip  text,
  created_at  timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists quick_sessions_device_idx on public.quick_sessions (device_id, created_at desc);
create index if not exists quick_sessions_ip_idx on public.quick_sessions (created_ip, created_at desc);

-- Phòng nhiều người
create table if not exists public.quick_rooms (
  id               uuid primary key default gen_random_uuid(),
  code             text not null check (code ~ '^[0-9]{6}$'),
  mode             text not null check (mode in ('sign', 'knowledge', 'situation', 'priority', 'mixed')),
  total            smallint not null check (total between 1 and 20),
  host_hash        text not null check (host_hash ~ '^[0-9a-f]{64}$'),
  host_device      uuid not null,
  host_user        uuid references public.profiles(id) on delete set null,
  channel_key      text not null default replace(gen_random_uuid()::text, '-', ''),
  status           text not null default 'lobby' check (status in ('lobby', 'running', 'finished')),
  locked           boolean not null default false,
  current_idx      smallint not null default 0,
  created_ip       text,
  created_at       timestamptz not null default now(),
  started_at       timestamptz,
  finished_at      timestamptz,
  last_activity_at timestamptz not null default now()
);
create unique index if not exists quick_rooms_code_live_key on public.quick_rooms (code) where status <> 'finished';
create index if not exists quick_rooms_host_idx on public.quick_rooms (host_device) where status <> 'finished';
create index if not exists quick_rooms_ip_idx on public.quick_rooms (created_ip, created_at desc);

-- Câu đã chọn (ảnh chụp nội dung lúc tạo – sửa kho sau đó không ảnh hưởng lượt đang chơi). Một mình: thời gian + câu
-- trả lời nằm luôn ở đây; phòng: quick_rounds + quick_answers.
create table if not exists public.quick_items (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid references public.quick_sessions(id) on delete cascade,
  room_id      uuid references public.quick_rooms(id) on delete cascade,
  idx          smallint not null check (idx between 1 and 20),
  question_id  uuid not null,
  part         smallint not null,
  kind         text not null,
  content      jsonb not null,
  answer       jsonb not null,
  explanation  text,
  basis        jsonb,
  read_sec     smallint not null,
  answer_sec   smallint not null,
  max_points   smallint not null,
  min_points   smallint not null,
  piece_sec    smallint,
  piece_order  smallint[],
  -- một mình
  read_at      timestamptz,
  revealed_at  timestamptz,
  deadline_at  timestamptz,
  closed_at    timestamptz,
  idem_key     uuid,
  response     jsonb,
  received_at  timestamptz,
  elapsed_ms   int,
  is_correct   boolean,
  points       smallint,
  constraint quick_items_owner check ((session_id is null) <> (room_id is null))
);
create unique index if not exists quick_items_session_key on public.quick_items (session_id, idx) where session_id is not null;
create unique index if not exists quick_items_room_key on public.quick_items (room_id, idx) where room_id is not null;

create table if not exists public.quick_players (
  id           uuid primary key default gen_random_uuid(),
  room_id      uuid not null references public.quick_rooms(id) on delete cascade,
  nickname     text not null check (public.contest_nickname_ok(nickname)),
  device_id    uuid not null,
  ticket_hash  text not null check (ticket_hash ~ '^[0-9a-f]{64}$'),
  user_id      uuid references public.profiles(id) on delete set null,
  created_ip   text,
  joined_at    timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  kicked_at    timestamptz
);
create unique index if not exists quick_players_nick_key on public.quick_players (room_id, lower(nickname)) where kicked_at is null;
create unique index if not exists quick_players_device_key on public.quick_players (room_id, device_id) where kicked_at is null;
create index if not exists quick_players_ip_idx on public.quick_players (created_ip, joined_at desc);

create table if not exists public.quick_rounds (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.quick_rooms(id) on delete cascade,
  item_id     uuid not null unique references public.quick_items(id) on delete cascade,
  read_at     timestamptz not null,
  revealed_at timestamptz not null,
  deadline_at timestamptz not null,
  closed_at   timestamptz
);

create table if not exists public.quick_answers (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.quick_rooms(id) on delete cascade,
  round_id    uuid not null references public.quick_rounds(id) on delete cascade,
  player_id   uuid not null references public.quick_players(id) on delete cascade,
  idem_key    uuid not null unique,
  response    jsonb not null check (jsonb_typeof(response) = 'object' and pg_column_size(response) <= 2048),
  received_at timestamptz not null default now(),
  elapsed_ms  int not null check (elapsed_ms >= 0),
  is_correct  boolean not null,
  points      smallint not null check (points >= 0),
  constraint quick_answers_once unique (player_id, round_id)
);
create index if not exists quick_answers_round_idx on public.quick_answers (round_id);

-- Điểm của tài khoản "được lưu điểm" – lưu theo từng câu (GĐ-D tính điểm xếp hạng: lần đầu đúng trong ngày, trần ngày)
create table if not exists public.quick_score_events (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  source      text not null check (source in ('solo', 'room')),
  ref_id      uuid not null,               -- lượt chơi một mình / phòng
  question_id uuid not null,
  mode        text not null,
  is_correct  boolean not null,
  points      int not null check (points >= 0),
  answered_at timestamptz not null default now(),
  constraint quick_score_events_once unique (user_id, ref_id, question_id)
);
create index if not exists quick_score_events_user_idx on public.quick_score_events (user_id, answered_at desc);

alter table public.quick_sessions     enable row level security;
alter table public.quick_rooms        enable row level security;
alter table public.quick_items        enable row level security;
alter table public.quick_players      enable row level security;
alter table public.quick_rounds       enable row level security;
alter table public.quick_answers      enable row level security;
alter table public.quick_score_events enable row level security;
-- SECURITY: không cấp quyền bảng nào cho client – mọi truy cập qua hàm bên dưới
revoke all on public.quick_sessions, public.quick_rooms, public.quick_items, public.quick_players, public.quick_rounds,
              public.quick_answers, public.quick_score_events from anon, authenticated;
grant select, insert, update, delete on public.quick_sessions, public.quick_rooms, public.quick_items, public.quick_players,
              public.quick_rounds, public.quick_answers, public.quick_score_events to service_role;

-- ---------------------------------------------------------------------
-- 3. Tiện ích
-- ---------------------------------------------------------------------
create or replace function public.quick_hash(p text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to('quick|' || coalesce(p, ''), 'UTF8')), 'hex')
$$;

create or replace function public.quick_new_ticket()
returns text language sql volatile set search_path = '' as $$
  select replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '')
$$;

-- Người dùng thật đã có hồ sơ (không tính phiên ẩn danh; chưa có hồ sơ → chơi như khách – đằng nào cũng chưa được lưu điểm)
create or replace function public.quick_uid()
returns uuid language sql security definer set search_path = '' stable as $$
  select u.id from auth.users u join public.profiles p on p.id = u.id
   where u.id = (select auth.uid()) and not coalesce(u.is_anonymous, false)
$$;

-- Chế độ ↔ phần của kho: 1 biển báo · 2 tình huống · 3 xe ưu tiên · 4 quy tắc an toàn / kiến thức
create or replace function public.quick_mode_part_ok(p_mode text, p_part smallint)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(case p_mode
    when 'sign' then p_part = 1
    when 'situation' then p_part = 2
    when 'priority' then p_part = 3
    when 'knowledge' then p_part = 4
    when 'mixed' then p_part between 1 and 4 end, false)
$$;

-- Danh mục chế độ + nhãn (trang chọn chế độ). Chế độ ít câu hơn ngưỡng → enabled = false ("Sắp ra mắt").
create or replace function public.quick_catalog()
returns jsonb language sql security definer set search_path = '' stable as $$
  with m(mode) as (values ('sign'), ('knowledge'), ('situation'), ('priority'), ('mixed')),
  c as (
    select m.mode, (select count(*) from public.contest_questions q
                     where q.status = 'approved' and public.quick_mode_part_ok(m.mode, q.part)) as n
      from m)
  select jsonb_build_object(
    'modes', (select jsonb_agg(jsonb_build_object('mode', c.mode, 'count', c.n,
                       'enabled', c.n >= public.app_setting_int('quick_mode_min_questions', 10))) from c),
    'tags', coalesce((select jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label, 'count', x.n) order by t.sort_order, t.label)
                        from public.contest_tags t
                        join lateral (select count(*) n from public.contest_questions q
                                       where q.status = 'approved' and t.slug = any (q.tags)) x on x.n > 0), '[]'::jsonb))
$$;

-- Chọn ngẫu nhiên câu đã duyệt + chụp nội dung vào quick_items
create or replace function public.quick_fill_items(p_session uuid, p_room uuid, p_mode text, p_count int,
                                                   p_difficulty smallint, p_tag text)
returns int language plpgsql security definer set search_path = '' volatile as $$
declare
  q  public.contest_questions;
  pl jsonb;
  n  int := 0;
  v_key smallint;
begin
  for q in
    select x.* from public.contest_questions x
     where x.status = 'approved' and public.quick_mode_part_ok(p_mode, x.part)
       and (p_difficulty is null or x.difficulty = p_difficulty)
       and (p_tag is null or p_tag = any (x.tags))
     order by random() limit p_count
  loop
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
  end loop;
  return n;
end $$;

-- Màn hình một câu (cùng dạng RoundView của Giải đấu → dùng lại QuestionView).
-- SECURITY: trước read_at không có đề; lựa chọn từ revealed_at; đáp án / giải thích / căn cứ chỉ khi đã đóng.
create or replace function public.quick_view(i public.quick_items, p_round uuid, p_read timestamptz, p_rev timestamptz,
                                             p_dead timestamptz, p_closed boolean, p_my jsonb, p_result jsonb)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_now   timestamptz := now();
  v_phase text := case when p_closed then 'closed' when v_now < p_rev then 'reading' else 'answering' end;
  v_open  int;
  v_out   jsonb;
begin
  v_out := jsonb_build_object(
    'round_id', p_round, 'item_id', i.id, 'part', i.part, 'position', i.idx, 'kind', i.kind, 'scoring', 'speed',
    'attempt', 1, 'phase', v_phase, 'read_at', p_read, 'revealed_at', p_rev, 'deadline_at', p_dead,
    'answer_sec', i.answer_sec, 'max_points', i.max_points, 'paused', false);
  if v_now < p_read and not p_closed then return v_out; end if;   -- đang đếm ngược: chưa có đề
  v_out := v_out || jsonb_build_object('prompt', i.content -> 'prompt');
  if i.kind = 'sign_puzzle' then
    v_open := case when v_phase = 'closed' then 4 when v_phase = 'reading' then 1
                   else least(4, 1 + floor(extract(epoch from (v_now - p_rev)) / coalesce(i.piece_sec, 10))::int) end;
    v_out := v_out || jsonb_build_object(
      'piece_sec', coalesce(i.piece_sec, 10), 'pieces_open', v_open,
      'tiles', (select coalesce(jsonb_agg(jsonb_build_object('pos', o.pos, 'media', i.content -> 'tiles' -> (o.pos - 1)) order by o.n), '[]'::jsonb)
                  from unnest(coalesce(i.piece_order, array[1, 2, 3, 4]::smallint[])) with ordinality as o(pos, n)
                 where o.n <= v_open));
  else
    v_out := v_out || jsonb_build_object('media', i.content -> 'media');
  end if;
  if v_phase in ('answering', 'closed') then v_out := v_out || jsonb_build_object('options', i.content -> 'options'); end if;
  if p_my is not null then v_out := v_out || jsonb_build_object('my_answer', p_my); end if;
  if v_phase = 'closed' then
    v_out := v_out || jsonb_build_object(
      'answer', i.answer, 'explanation', i.explanation,
      'basis', jsonb_strip_nulls(jsonb_build_object(
        'type', i.basis -> 'type', 'document', i.basis -> 'document', 'article', i.basis -> 'article',
        'clause', i.basis -> 'clause', 'question_no_600', i.basis -> 'question_no_600', 'sign_code', i.basis -> 'sign_code',
        'excerpt', i.basis -> 'excerpt', 'url', i.basis -> 'url')),
      'full_image', case when i.kind = 'sign_puzzle' then i.content -> 'full_image' end,
      'result', coalesce(p_result, jsonb_build_object('answered', false, 'points', 0)));
  end if;
  return v_out;
end $$;

-- Ghi điểm cho tài khoản được lưu điểm (bỏ qua người chưa đăng nhập / chưa đủ điều kiện)
create or replace function public.quick_record_score(p_user uuid, p_source text, p_ref uuid, p_question uuid, p_mode text,
                                                     p_correct boolean, p_points int)
returns boolean language plpgsql security definer set search_path = '' volatile as $$
begin
  if p_user is null or not public.can_save_scores(p_user) then return false; end if;
  insert into public.quick_score_events (user_id, source, ref_id, question_id, mode, is_correct, points)
  values (p_user, p_source, p_ref, p_question, p_mode, p_correct, greatest(p_points, 0))
  on conflict on constraint quick_score_events_once do nothing;
  return true;
end $$;

create or replace function public.quick_saved_points(p_user uuid, p_ref uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when p_user is null then jsonb_build_object('logged_in', false, 'can_save', false)
              else jsonb_build_object('logged_in', true, 'can_save', public.can_save_scores(p_user),
                     'points', (select coalesce(sum(e.points), 0) from public.quick_score_events e where e.user_id = p_user and e.ref_id = p_ref)) end
$$;

-- ---------------------------------------------------------------------
-- 4. CHƠI MỘT MÌNH
-- ---------------------------------------------------------------------
create or replace function public.quick_session_auth(p_session uuid, p_ticket text)
returns public.quick_sessions language plpgsql security definer set search_path = '' stable as $$
declare s public.quick_sessions;
begin
  select * into s from public.quick_sessions where id = p_session and ticket_hash = public.quick_hash(p_ticket);
  if s.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return s;
end $$;

create or replace function public.quick_solo_start(p_mode text, p_count int, p_device uuid,
                                                   p_difficulty int default null, p_tag text default null)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ip     text := public.contest_request_ip();
  v_ticket text := public.quick_new_ticket();
  v_id     uuid;
  v_n      int;
begin
  if p_mode not in ('sign', 'knowledge', 'situation', 'priority', 'mixed') or p_count not in (5, 10, 20) or p_device is null
     or (p_difficulty is not null and p_difficulty not between 1 and 3) then
    raise exception 'quick_invalid' using errcode = '22023';
  end if;
  if not ((public.quick_catalog() -> 'modes') @> jsonb_build_array(jsonb_build_object('mode', p_mode, 'enabled', true))) then
    raise exception 'quick_mode_unavailable' using errcode = '22023';
  end if;
  -- SECURITY: giới hạn chính theo thiết bị; theo IP chỉ ngưỡng rộng
  if (select count(*) from public.quick_sessions s where s.device_id = p_device and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('quick_solo_per_device_hour', 60)
     or (v_ip is not null and (select count(*) from public.quick_sessions s where s.created_ip = v_ip and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('quick_solo_per_ip_hour', 1500)) then
    raise exception 'quick_rate_limited' using errcode = '22023';
  end if;
  insert into public.quick_sessions (mode, total, device_id, ticket_hash, user_id, created_ip)
  values (p_mode, p_count, p_device, public.quick_hash(v_ticket), public.quick_uid(), v_ip)
  returning id into v_id;
  v_n := public.quick_fill_items(v_id, null, p_mode, p_count, p_difficulty::smallint, nullif(trim(p_tag), ''));
  if v_n = 0 then raise exception 'quick_no_questions' using errcode = '22023'; end if;
  update public.quick_sessions set total = v_n where id = v_id;
  return jsonb_build_object('session_id', v_id, 'ticket', v_ticket, 'total', v_n);
end $$;

create or replace function public.quick_solo_closed(i public.quick_items)
returns boolean language sql stable set search_path = '' as $$
  select i.closed_at is not null or (i.deadline_at is not null and now() > i.deadline_at + public.contest_grace())
$$;

create or replace function public.quick_solo_state(p_session uuid, p_ticket text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  s public.quick_sessions := public.quick_session_auth(p_session, p_ticket);
  i public.quick_items;
begin
  select * into i from public.quick_items x where x.session_id = s.id and x.read_at is not null order by x.idx desc limit 1;
  return jsonb_build_object(
    'server_now', now(),
    'session', jsonb_build_object(
      'id', s.id, 'mode', s.mode, 'total', s.total, 'finished', s.finished_at is not null,
      'done', (select count(*) from public.quick_items x where x.session_id = s.id and public.quick_solo_closed(x)),
      'correct', (select count(*) from public.quick_items x where x.session_id = s.id and x.is_correct),
      'score', (select coalesce(sum(x.points), 0) from public.quick_items x where x.session_id = s.id)),
    'round', case when i.id is null then null else public.quick_view(
                i, i.id, i.read_at, i.revealed_at, i.deadline_at, public.quick_solo_closed(i),
                case when i.response is not null then jsonb_build_object('response', i.response, 'received_at', i.received_at, 'elapsed_ms', i.elapsed_ms) end,
                case when i.response is null then jsonb_build_object('answered', false, 'points', 0)
                     else jsonb_build_object('answered', true, 'is_correct', i.is_correct, 'points', i.points) end) end,
    -- Tổng kết: chỉ có khi đã xong (mọi câu đã đóng → không lộ đáp án câu chưa chơi)
    'summary', case when s.finished_at is null then null else (
       select jsonb_agg(jsonb_build_object('idx', x.idx, 'kind', x.kind, 'prompt', x.content ->> 'prompt',
                                           'is_correct', coalesce(x.is_correct, false), 'points', coalesce(x.points, 0),
                                           'answered', x.response is not null) order by x.idx)
         from public.quick_items x where x.session_id = s.id) end,
    'saved', public.quick_saved_points(s.user_id, s.id));
end $$;

create or replace function public.quick_solo_next(p_session uuid, p_ticket text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  s public.quick_sessions := public.quick_session_auth(p_session, p_ticket);
  i public.quick_items;
begin
  if s.finished_at is null then
    select * into i from public.quick_items x where x.session_id = s.id and x.read_at is not null order by x.idx desc limit 1;
    if i.id is null or public.quick_solo_closed(i) then
      if i.id is not null and i.closed_at is null then update public.quick_items set closed_at = now() where id = i.id; end if;
      update public.quick_items x
         set read_at = now(), revealed_at = now() + make_interval(secs => x.read_sec),
             deadline_at = now() + make_interval(secs => x.read_sec + x.answer_sec)
       where x.id = (select y.id from public.quick_items y where y.session_id = s.id and y.read_at is null order by y.idx limit 1);
      if not found then update public.quick_sessions set finished_at = now() where id = s.id; end if;
    end if;
  end if;
  return public.quick_solo_state(p_session, p_ticket);
end $$;

create or replace function public.quick_solo_answer(p_session uuid, p_ticket text, p_item uuid, p_idem uuid, p_response jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  s     public.quick_sessions := public.quick_session_auth(p_session, p_ticket);
  i     public.quick_items;
  v_el  int;
  v_ok  boolean;
  v_pts int;
begin
  select * into i from public.quick_items where id = p_item and session_id = s.id for update;
  if i.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if i.response is not null then
    return jsonb_build_object('ok', true, 'status', 'duplicate', 'state', public.quick_solo_state(p_session, p_ticket));
  end if;
  if p_idem is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  if i.read_at is null or now() < i.revealed_at then return jsonb_build_object('ok', false, 'error', 'not_open'); end if;
  if i.closed_at is not null or now() > i.deadline_at + public.contest_grace() then
    return jsonb_build_object('ok', false, 'error', 'too_late');
  end if;
  if pg_column_size(p_response) > 2048 or not public.contest_response_ok(i.kind, i.content -> 'options', p_response) then
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;
  -- SECURITY: thời gian + điểm tính ở máy chủ (cùng công thức Giải đấu)
  v_el := least(greatest((extract(epoch from (now() - i.revealed_at)) * 1000)::int, 0), i.answer_sec * 1000);
  v_ok := public.contest_is_correct(i.kind, i.answer, p_response);
  v_pts := public.contest_speed_points(v_ok, i.max_points, i.min_points, i.answer_sec, v_el);
  update public.quick_items
     set idem_key = p_idem, response = p_response, received_at = now(), elapsed_ms = v_el, is_correct = v_ok,
         points = v_pts, closed_at = now()
   where id = i.id;
  perform public.quick_record_score(s.user_id, 'solo', s.id, i.question_id, s.mode, v_ok, v_pts);
  return jsonb_build_object('ok', true, 'status', 'saved', 'state', public.quick_solo_state(p_session, p_ticket));
end $$;

-- ---------------------------------------------------------------------
-- 5. PHÒNG NHIỀU NGƯỜI
-- ---------------------------------------------------------------------
create or replace function public.quick_notify(p_room uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare k text;
begin
  select channel_key into k from public.quick_rooms where id = p_room;
  -- SECURITY: kênh công khai (người chơi không cần đăng nhập) nhưng tên kênh có khoá ngẫu nhiên; tin chỉ báo
  -- "có thay đổi" – không chứa dữ liệu, máy tự gọi lại hàm trạng thái (kèm vé).
  perform realtime.send(jsonb_build_object('at', (extract(epoch from clock_timestamp()) * 1000)::bigint),
                        'changed', 'quick:' || p_room::text || ':' || k, false);
exception when others then
  raise warning 'quick_notify failed: %', sqlerrm;
end $$;

-- Tạo phòng – CHỈ Edge Function quick-room gọi (đã kiểm Turnstile, truyền IP + thiết bị + tài khoản)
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
  if v_mode not in ('sign', 'knowledge', 'situation', 'priority', 'mixed') or v_count not in (5, 10, 20) or v_device is null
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
  v_n := public.quick_fill_items(null, v_id, v_mode, v_count, v_diff::smallint, nullif(trim(p ->> 'tag'), ''));
  if v_n = 0 then raise exception 'quick_no_questions' using errcode = '22023'; end if;
  update public.quick_rooms set total = v_n where id = v_id;
  return jsonb_build_object('room_id', v_id, 'code', v_code, 'host_ticket', v_ticket,
                            'channel', 'quick:' || v_id::text || ':' || (select r.channel_key from public.quick_rooms r where r.id = v_id));
end $$;

create or replace function public.quick_room_host(p_room uuid, p_ticket text)
returns public.quick_rooms language plpgsql security definer set search_path = '' stable as $$
declare r public.quick_rooms;
begin
  select * into r from public.quick_rooms where id = p_room and host_hash = public.quick_hash(p_ticket);
  if r.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return r;
end $$;

create or replace function public.quick_room_player(p_room uuid, p_ticket text)
returns public.quick_players language plpgsql security definer set search_path = '' stable as $$
declare pl public.quick_players;
begin
  select * into pl from public.quick_players where room_id = p_room and ticket_hash = public.quick_hash(p_ticket);
  if pl.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  if pl.kicked_at is not null then raise exception 'quick_kicked' using errcode = '42501'; end if;
  return pl;
end $$;

-- Câu hiện tại của phòng (lượt mới nhất) + đã đóng chưa (hết giờ + ân hạn / chủ phòng đóng / mọi người đã trả lời)
create or replace function public.quick_room_round(p_room uuid)
returns public.quick_rounds language sql security definer set search_path = '' stable as $$
  select r.* from public.quick_rounds r join public.quick_items i on i.id = r.item_id
   where r.room_id = p_room order by i.idx desc limit 1
$$;

create or replace function public.quick_round_closed(r public.quick_rounds)
returns boolean language sql security definer set search_path = '' stable as $$
  select r.closed_at is not null or now() > r.deadline_at + public.contest_grace()
$$;

-- Xếp hạng phòng: điểm giảm dần → tổng thời gian câu đúng tăng dần
create or replace function public.quick_room_ranking(p_room uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(x order by (x ->> 'rank')::int, x ->> 'nickname'), '[]'::jsonb) from (
    select jsonb_build_object('player_id', p.id, 'nickname', p.nickname, 'score', t.score, 'correct', t.correct,
                              'rank', rank() over (order by t.score desc, t.time_ms asc)) as x
      from public.quick_players p
      cross join lateral (select coalesce(sum(a.points), 0)::int as score, count(*) filter (where a.is_correct)::int as correct,
                                 coalesce(sum(a.elapsed_ms) filter (where a.is_correct), 0) as time_ms
                            from public.quick_answers a where a.player_id = p.id) t
     where p.room_id = p_room and p.kicked_at is null) y
$$;

create or replace function public.quick_room_join(p_code text, p_nickname text, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ip     text := public.contest_request_ip();
  v_nick   text := btrim(coalesce(p_nickname, ''));
  v_ticket text := public.quick_new_ticket();
  r        public.quick_rooms;
  pl       public.quick_players;
begin
  if p_device is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  -- SECURITY: ngưỡng RỘNG theo IP (16 máy chung 1 IP trường vẫn vào bình thường)
  if v_ip is not null and (select count(*) from public.quick_players x where x.created_ip = v_ip and x.joined_at > now() - interval '10 minutes')
       >= public.app_setting_int('quick_joins_per_ip_tenmin', 400) then
    return jsonb_build_object('ok', false, 'error', 'rate_limited');
  end if;
  select * into r from public.quick_rooms x
   where x.code = regexp_replace(coalesce(p_code, ''), '\D', '', 'g') and x.status <> 'finished';
  if r.id is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
  if exists (select 1 from public.quick_players x where x.room_id = r.id and x.device_id = p_device and x.kicked_at is not null) then
    return jsonb_build_object('ok', false, 'error', 'kicked');
  end if;
  -- Vào lại (rớt mạng / tải lại trang / mất vé): cùng thiết bị → vé mới, giữ biệt danh + điểm, không cần chủ phòng duyệt
  select * into pl from public.quick_players x where x.room_id = r.id and x.device_id = p_device and x.kicked_at is null;
  if pl.id is not null then
    update public.quick_players set ticket_hash = public.quick_hash(v_ticket), last_seen_at = now() where id = pl.id;
    return jsonb_build_object('ok', true, 'rejoined', true, 'room_id', r.id, 'player_id', pl.id, 'nickname', pl.nickname,
                              'ticket', v_ticket, 'channel', 'quick:' || r.id::text || ':' || r.channel_key);
  end if;
  if r.status <> 'lobby' then return jsonb_build_object('ok', false, 'error', 'started'); end if;
  if r.locked then return jsonb_build_object('ok', false, 'error', 'locked'); end if;
  if not public.contest_nickname_ok(v_nick) then return jsonb_build_object('ok', false, 'error', 'nickname_invalid'); end if;
  if (select count(*) from public.quick_players x where x.room_id = r.id and x.kicked_at is null)
       >= public.app_setting_int('quick_room_max_players', 60) then
    return jsonb_build_object('ok', false, 'error', 'full');
  end if;
  begin
    insert into public.quick_players (room_id, nickname, device_id, ticket_hash, user_id, created_ip)
    values (r.id, v_nick, p_device, public.quick_hash(v_ticket), public.quick_uid(), v_ip) returning * into pl;
  exception when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'nickname_taken');
  end;
  update public.quick_rooms set last_activity_at = now() where id = r.id;
  perform public.quick_notify(r.id);
  return jsonb_build_object('ok', true, 'rejoined', false, 'room_id', r.id, 'player_id', pl.id, 'nickname', pl.nickname,
                            'ticket', v_ticket, 'channel', 'quick:' || r.id::text || ':' || r.channel_key);
end $$;

-- Trạng thái cho màn hình chính (chủ phòng)
create or replace function public.quick_room_host_state(p_room uuid, p_ticket text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  r   public.quick_rooms := public.quick_room_host(p_room, p_ticket);
  rd  public.quick_rounds := public.quick_room_round(r.id);
  i   public.quick_items;
  v_closed boolean;
begin
  if rd.id is not null then select * into i from public.quick_items where id = rd.item_id; v_closed := public.quick_round_closed(rd); end if;
  return jsonb_build_object(
    'server_now', now(),
    'room', jsonb_build_object('id', r.id, 'code', r.code, 'mode', r.mode, 'total', r.total, 'status', r.status,
                               'locked', r.locked, 'current_idx', r.current_idx,
                               'channel', 'quick:' || r.id::text || ':' || r.channel_key),
    'players', (select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'nickname', p.nickname,
                                           'online', p.last_seen_at > now() - interval '45 seconds',
                                           'answered', rd.id is not null and exists (select 1 from public.quick_answers a where a.round_id = rd.id and a.player_id = p.id))
                                         order by p.joined_at), '[]'::jsonb)
                  from public.quick_players p where p.room_id = r.id and p.kicked_at is null),
    'round', case when rd.id is null then null else public.quick_view(i, rd.id, rd.read_at, rd.revealed_at, rd.deadline_at, v_closed, null, null) end,
    -- Khi đã đóng: số người chọn từng phương án (màn hình chung)
    'stats', case when rd.id is null or not v_closed then null else jsonb_build_object(
               'answered', (select count(*) from public.quick_answers a where a.round_id = rd.id),
               'correct', (select count(*) from public.quick_answers a where a.round_id = rd.id and a.is_correct),
               'choices', (select coalesce(jsonb_object_agg(c.choice, c.n), '{}'::jsonb) from (
                             select a.response ->> 'choice' as choice, count(*) as n from public.quick_answers a
                              where a.round_id = rd.id and a.response ? 'choice' group by 1) c)) end,
    'answered', case when rd.id is null then 0 else (select count(*) from public.quick_answers a where a.round_id = rd.id) end,
    'ranking', public.quick_room_ranking(r.id));
end $$;

-- Trạng thái cho điện thoại người chơi
create or replace function public.quick_room_player_state(p_room uuid, p_ticket text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  pl  public.quick_players := public.quick_room_player(p_room, p_ticket);
  r   public.quick_rooms;
  rd  public.quick_rounds;
  i   public.quick_items;
  a   public.quick_answers;
  rk  jsonb;
begin
  select * into r from public.quick_rooms where id = pl.room_id;
  rd := public.quick_room_round(r.id);
  if rd.id is not null then
    select * into i from public.quick_items where id = rd.item_id;
    select * into a from public.quick_answers x where x.round_id = rd.id and x.player_id = pl.id;
  end if;
  rk := public.quick_room_ranking(r.id);
  return jsonb_build_object(
    'server_now', now(),
    'room', jsonb_build_object('id', r.id, 'mode', r.mode, 'total', r.total, 'status', r.status, 'locked', r.locked,
                               'current_idx', r.current_idx, 'channel', 'quick:' || r.id::text || ':' || r.channel_key),
    'me', jsonb_build_object('id', pl.id, 'nickname', pl.nickname,
                             'score', (select coalesce(sum(x.points), 0) from public.quick_answers x where x.player_id = pl.id),
                             'rank', (select (e ->> 'rank')::int from jsonb_array_elements(rk) e where e ->> 'player_id' = pl.id::text)),
    'lobby', (select coalesce(jsonb_agg(p.nickname order by p.joined_at), '[]'::jsonb)
                from public.quick_players p where p.room_id = r.id and p.kicked_at is null),
    'round', case when rd.id is null then null else public.quick_view(i, rd.id, rd.read_at, rd.revealed_at, rd.deadline_at,
                public.quick_round_closed(rd),
                case when a.id is not null then jsonb_build_object('response', a.response, 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms) end,
                case when a.id is null then jsonb_build_object('answered', false, 'points', 0)
                     else jsonb_build_object('answered', true, 'is_correct', a.is_correct, 'points', a.points) end) end,
    -- Bảng xếp hạng: chỉ biệt danh + điểm (không mã người chơi của người khác)
    'ranking', case when r.status = 'finished' or (rd.id is not null and public.quick_round_closed(rd))
                    then (select jsonb_agg(e - 'player_id') from (select e from jsonb_array_elements(rk) e limit 10) z) end,
    'saved', case when r.status = 'finished' then public.quick_saved_points(pl.user_id, r.id) end);
end $$;

-- Nhịp online của người chơi (màn hình chính hiện ai đang kết nối)
create or replace function public.quick_room_ping(p_room uuid, p_ticket text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare pl public.quick_players := public.quick_room_player(p_room, p_ticket);
begin
  update public.quick_players set last_seen_at = now() where id = pl.id and last_seen_at < now() - interval '10 seconds';
end $$;

create or replace function public.quick_room_kick(p_room uuid, p_ticket text, p_player uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.quick_rooms := public.quick_room_host(p_room, p_ticket);
begin
  update public.quick_players set kicked_at = now() where id = p_player and room_id = r.id and kicked_at is null;
  update public.quick_rooms set last_activity_at = now() where id = r.id;
  perform public.quick_notify(r.id);
end $$;

create or replace function public.quick_room_lock(p_room uuid, p_ticket text, p_locked boolean)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.quick_rooms := public.quick_room_host(p_room, p_ticket);
begin
  if r.status <> 'lobby' then raise exception 'quick_not_lobby' using errcode = '22023'; end if;
  update public.quick_rooms set locked = coalesce(p_locked, true), last_activity_at = now() where id = r.id;
  perform public.quick_notify(r.id);
end $$;

-- Mở câu idx (đếm ngược p_delay giây trước khi hiện đề)
create or replace function public.quick_room_open(p_room uuid, p_idx int, p_delay int)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare i public.quick_items; v_read timestamptz := now() + make_interval(secs => p_delay);
begin
  select * into i from public.quick_items where room_id = p_room and idx = p_idx;
  insert into public.quick_rounds (room_id, item_id, read_at, revealed_at, deadline_at)
  values (p_room, i.id, v_read, v_read + make_interval(secs => i.read_sec), v_read + make_interval(secs => i.read_sec + i.answer_sec));
  update public.quick_rooms set current_idx = p_idx, last_activity_at = now() where id = p_room;
end $$;

create or replace function public.quick_room_start(p_room uuid, p_ticket text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.quick_rooms := public.quick_room_host(p_room, p_ticket);
begin
  if r.status <> 'lobby' then raise exception 'quick_not_lobby' using errcode = '22023'; end if;
  if not exists (select 1 from public.quick_players p where p.room_id = r.id and p.kicked_at is null) then
    raise exception 'quick_no_players' using errcode = '22023';
  end if;
  -- Bắt đầu thì tự khoá phòng
  update public.quick_rooms set status = 'running', locked = true, started_at = now() where id = r.id;
  perform public.quick_room_open(r.id, 1, 3);
  perform public.quick_notify(r.id);
end $$;

create or replace function public.quick_room_close(p_room uuid, p_ticket text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.quick_rooms := public.quick_room_host(p_room, p_ticket); rd public.quick_rounds := public.quick_room_round(r.id);
begin
  if rd.id is null then raise exception 'quick_not_running' using errcode = '22023'; end if;
  update public.quick_rounds set closed_at = now() where id = rd.id and closed_at is null;
  perform public.quick_notify(r.id);
end $$;

-- Câu tiếp (câu hiện tại phải đã đóng); hết câu → kết thúc
create or replace function public.quick_room_next(p_room uuid, p_ticket text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare r public.quick_rooms := public.quick_room_host(p_room, p_ticket); rd public.quick_rounds := public.quick_room_round(r.id);
begin
  if r.status <> 'running' then raise exception 'quick_not_running' using errcode = '22023'; end if;
  if rd.id is not null and not public.quick_round_closed(rd) then raise exception 'quick_round_open' using errcode = '22023'; end if;
  if rd.id is not null and rd.closed_at is null then update public.quick_rounds set closed_at = now() where id = rd.id; end if;
  if r.current_idx >= r.total then
    update public.quick_rooms set status = 'finished', finished_at = now(), last_activity_at = now() where id = r.id;
    perform public.quick_notify(r.id);
    return jsonb_build_object('finished', true);
  end if;
  perform public.quick_room_open(r.id, r.current_idx + 1, 0);
  perform public.quick_notify(r.id);
  return jsonb_build_object('finished', false, 'idx', r.current_idx + 1);
end $$;

create or replace function public.quick_room_answer(p_room uuid, p_ticket text, p_round uuid, p_idem uuid, p_response jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  pl    public.quick_players := public.quick_room_player(p_room, p_ticket);
  r     public.quick_rooms;
  rd    public.quick_rounds;
  i     public.quick_items;
  a     public.quick_answers;
  v_el  int;
  v_ok  boolean;
  v_pts int;
begin
  if p_idem is null then return jsonb_build_object('ok', false, 'error', 'invalid'); end if;
  select * into a from public.quick_answers where idem_key = p_idem;
  if a.id is not null then
    if a.player_id <> pl.id then raise exception 'not allowed' using errcode = '42501'; end if;
    return jsonb_build_object('ok', true, 'status', 'duplicate');
  end if;
  select * into rd from public.quick_rounds where id = p_round and room_id = pl.room_id;
  if rd.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into r from public.quick_rooms where id = rd.room_id;
  select * into i from public.quick_items where id = rd.item_id;
  if r.status <> 'running' or i.idx <> r.current_idx then return jsonb_build_object('ok', false, 'error', 'closed'); end if;
  if exists (select 1 from public.quick_answers x where x.round_id = rd.id and x.player_id = pl.id) then
    return jsonb_build_object('ok', true, 'status', 'duplicate');
  end if;
  if now() < rd.revealed_at then return jsonb_build_object('ok', false, 'error', 'not_open'); end if;
  if rd.closed_at is not null or now() > rd.deadline_at + public.contest_grace() then
    return jsonb_build_object('ok', false, 'error', 'too_late');
  end if;
  if pg_column_size(p_response) > 2048 or not public.contest_response_ok(i.kind, i.content -> 'options', p_response) then
    return jsonb_build_object('ok', false, 'error', 'invalid');
  end if;
  v_el := least(greatest((extract(epoch from (now() - rd.revealed_at)) * 1000)::int, 0), i.answer_sec * 1000);
  v_ok := public.contest_is_correct(i.kind, i.answer, p_response);
  v_pts := public.contest_speed_points(v_ok, i.max_points, i.min_points, i.answer_sec, v_el);
  begin
    insert into public.quick_answers (room_id, round_id, player_id, idem_key, response, elapsed_ms, is_correct, points)
    values (r.id, rd.id, pl.id, p_idem, p_response, v_el, v_ok, v_pts);
  exception when unique_violation then
    return jsonb_build_object('ok', true, 'status', 'duplicate');
  end;
  update public.quick_players set last_seen_at = now() where id = pl.id;
  perform public.quick_record_score(pl.user_id, 'room', r.id, i.question_id, r.mode, v_ok, v_pts);
  -- Mọi người đã trả lời → đóng câu sớm, báo cả phòng (một tin cho cả câu, không phải mỗi câu trả lời)
  if not exists (select 1 from public.quick_players p where p.room_id = r.id and p.kicked_at is null
                   and not exists (select 1 from public.quick_answers x where x.round_id = rd.id and x.player_id = p.id)) then
    update public.quick_rounds set closed_at = now() where id = rd.id and closed_at is null;
    perform public.quick_notify(r.id);
  end if;
  return jsonb_build_object('ok', true, 'status', 'saved');
end $$;

-- Hình / video được phép cấp đường dẫn (Edge Function quick-media): đúng những gì màn hình đang được thấy
create or replace function public.quick_media_ids(p_kind text, p_id uuid, p_ticket text)
returns uuid[] language plpgsql security definer set search_path = '' stable as $$
declare v jsonb;
begin
  v := case p_kind
         when 'solo' then public.quick_solo_state(p_id, p_ticket) -> 'round'
         when 'host' then public.quick_room_host_state(p_id, p_ticket) -> 'round'
         when 'player' then public.quick_room_player_state(p_id, p_ticket) -> 'round'
       end;
  if v is null then return '{}'::uuid[]; end if;
  return array(
    select distinct x::uuid from (
      select v -> 'media' ->> 'id' as x
      union all select t -> 'media' ->> 'id' from jsonb_array_elements(coalesce(v -> 'tiles', '[]'::jsonb)) t
      union all select v -> 'full_image' ->> 'id') y
     where x is not null and x ~ '^[0-9a-f-]{36}$');
end $$;

-- ---------------------------------------------------------------------
-- 6. Dọn dẹp (pg_cron 10 phút / lần)
-- ---------------------------------------------------------------------
create or replace function public.quick_cleanup()
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  -- Phòng không ai vào trong 30 phút → xoá
  delete from public.quick_rooms r where r.status = 'lobby' and r.created_at < now() - interval '30 minutes'
     and not exists (select 1 from public.quick_players p where p.room_id = r.id and p.kicked_at is null);
  -- Phòng chờ / đang chơi bỏ dở quá 2 giờ; phòng đã chơi xong quá 3 giờ → xoá
  delete from public.quick_rooms r where r.status <> 'finished' and r.last_activity_at < now() - interval '2 hours';
  delete from public.quick_rooms r where r.status = 'finished' and r.finished_at < now() - interval '3 hours';
  -- Lượt chơi một mình quá 1 ngày (điểm đã lưu nằm ở quick_score_events)
  delete from public.quick_sessions s where s.created_at < now() - interval '1 day';
end $$;

select cron.schedule('quick-cleanup', '*/10 * * * *', $$select public.quick_cleanup()$$);

-- ---------------------------------------------------------------------
-- 7. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.quick_hash(text), public.quick_new_ticket(), public.quick_uid(), public.quick_mode_part_ok(text, smallint),
  public.quick_catalog(), public.quick_fill_items(uuid, uuid, text, int, smallint, text),
  public.quick_view(public.quick_items, uuid, timestamptz, timestamptz, timestamptz, boolean, jsonb, jsonb),
  public.quick_record_score(uuid, text, uuid, uuid, text, boolean, int), public.quick_saved_points(uuid, uuid),
  public.quick_session_auth(uuid, text), public.quick_solo_start(text, int, uuid, int, text),
  public.quick_solo_closed(public.quick_items), public.quick_solo_state(uuid, text), public.quick_solo_next(uuid, text),
  public.quick_solo_answer(uuid, text, uuid, uuid, jsonb), public.quick_notify(uuid), public.quick_room_create(jsonb),
  public.quick_room_host(uuid, text), public.quick_room_player(uuid, text), public.quick_room_round(uuid),
  public.quick_round_closed(public.quick_rounds), public.quick_room_ranking(uuid), public.quick_room_join(text, text, uuid),
  public.quick_room_host_state(uuid, text), public.quick_room_player_state(uuid, text), public.quick_room_ping(uuid, text),
  public.quick_room_kick(uuid, text, uuid), public.quick_room_lock(uuid, text, boolean), public.quick_room_open(uuid, int, int),
  public.quick_room_start(uuid, text), public.quick_room_close(uuid, text), public.quick_room_next(uuid, text),
  public.quick_room_answer(uuid, text, uuid, uuid, jsonb), public.quick_media_ids(text, uuid, text), public.quick_cleanup()
from public, anon, authenticated;

-- Không cần đăng nhập (vé trên thiết bị là chìa khoá)
grant execute on function
  public.quick_catalog(), public.quick_solo_start(text, int, uuid, int, text), public.quick_solo_state(uuid, text),
  public.quick_solo_next(uuid, text), public.quick_solo_answer(uuid, text, uuid, uuid, jsonb),
  public.quick_room_join(text, text, uuid), public.quick_room_host_state(uuid, text), public.quick_room_player_state(uuid, text),
  public.quick_room_ping(uuid, text), public.quick_room_kick(uuid, text, uuid), public.quick_room_lock(uuid, text, boolean),
  public.quick_room_start(uuid, text), public.quick_room_close(uuid, text), public.quick_room_next(uuid, text),
  public.quick_room_answer(uuid, text, uuid, uuid, jsonb), public.quick_media_ids(text, uuid, text)
to anon, authenticated;
-- SECURITY: tạo phòng chỉ qua Edge Function quick-room (Turnstile + IP thật)
grant execute on function public.quick_room_create(jsonb), public.quick_cleanup() to service_role;

commit;

notify pgrst, 'reload schema';
