-- =====================================================================
-- 041 – THUẬT TOÁN E · KHO CÂU "XE NÀO ĐI TRƯỚC" SINH SẴN + CHẾ ĐỘ XẾP HẠNG CHẤM Ở EDGE FUNCTION (GĐ4, 30/10/2026).
--   Chạy SAU 038, 040. Chạy lại được.
--   * yield_batches / yield_items: kho câu sinh sẵn {phiên bản bảng quy tắc, phiên bản cách sinh câu, hạt giống, mã băm
--     toàn bộ câu (cảnh + phương án + lời giải), đáp án, mã hiểu sai từng phương án, độ khó}. Trang quản trị sinh lô bằng
--     cùng mã TypeScript (supabase/functions/_shared/algo/yield/question.ts), nhập theo lô; người duyệt xem đủ số câu
--     ngẫu nhiên trong lô (vẽ lại từ hạt giống) rồi mới bật.
--   * Xếp hạng: yield_sessions / yield_plays. Edge Function yield-play bốc câu từ lô đã duyệt, DỰNG LẠI câu từ hạt giống
--     (Deno), đối chiếu mã băm + đáp án với kho, chỉ gửi CẢNH + chữ phương án; chấm khi trả lời. Điểm vào bảng xếp hạng
--     cộng dồn (quick_score_events, nguồn 'yield'). Năng lực θ dùng chung scen_learners; ôn tập Leitner theo mã hiểu sai
--     dùng chung scen_reviews (mã E đổi "-" thành "_").
--
-- SECURITY:
--   * RLS bật mọi bảng; anon / authenticated KHÔNG có quyền bảng (kho câu có đáp án + hạt giống). GRANT tường minh chỉ cho
--     service_role (Supabase không tự cấp quyền bảng mới từ 30/10/2026).
--   * Nhập / xem mẫu lô: quyền "contest_bank"; duyệt lô: "contest_review"; cả hai cần đăng nhập 2 lớp (contest_require).
--   * Hàm phiên xếp hạng CHỈ service_role (Edge Function) gọi; hạt giống do máy chủ chọn từ kho, không nhận từ client;
--     đáp án + lời giải chỉ trả SAU khi câu đã trả lời / hết giờ (Edge Function); giờ tính ở máy chủ.
-- =====================================================================

begin;

insert into public.app_settings (key, value) values
  ('yield_review_sample', '10'),            -- số câu ngẫu nhiên phải xem khi duyệt một lô
  ('yield_answer_sec', '60'),               -- thời gian trả lời một câu (giây)
  ('yield_points_max', '1000'),
  ('yield_points_min', '500'),
  ('yield_sessions_per_device_hour', '30'),
  ('yield_sessions_per_ip_hour', '1500')
on conflict (key) do nothing;

create table if not exists public.yield_batches (
  id           uuid primary key default gen_random_uuid(),
  ruleset      text not null check (ruleset ~ '^E-[0-9]{4}\.[0-9]{2}\.[0-9]{2}$'),
  engine       smallint not null check (engine between 1 and 999),
  n_items      int not null default 0,
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'disabled')),
  review       jsonb,
  created_by   uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  reviewed_by  uuid references public.profiles(id) on delete set null,
  reviewed_at  timestamptz
);

create table if not exists public.yield_items (
  id             uuid primary key default gen_random_uuid(),
  batch_id       uuid not null references public.yield_batches(id) on delete cascade,
  ruleset        text not null,
  engine         smallint not null,
  seed           bigint not null check (seed between 0 and 4294967295),
  digest         text not null check (digest ~ '^[0-9a-f]{32}$'),
  ask            text not null check (ask in ('thu-tu', 'di-truoc', 'duoc-di')),
  answer         smallint not null check (answer between 0 and 5),
  misconceptions text[] not null,
  difficulty     real not null check (difficulty between -3 and 3),
  b              real,
  n_attempts     int not null default 0,
  n_correct      int not null default 0,
  created_at     timestamptz not null default now(),
  unique (ruleset, engine, seed),
  check (cardinality(misconceptions) between 2 and 6 and answer < cardinality(misconceptions))
);
create index if not exists yield_items_batch_idx on public.yield_items (batch_id);

create table if not exists public.yield_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles(id) on delete cascade,
  device_id   uuid not null,
  ticket_hash text not null check (ticket_hash ~ '^[0-9a-f]{64}$'),
  total       smallint not null check (total between 1 and 20),
  created_ip  text,
  created_at  timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists yield_sessions_device_idx on public.yield_sessions (device_id, created_at desc);
create index if not exists yield_sessions_ip_idx on public.yield_sessions (created_ip, created_at desc);

create table if not exists public.yield_plays (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references public.yield_sessions(id) on delete cascade,
  idx          smallint not null check (idx >= 0),
  item_id      uuid not null references public.yield_items(id) on delete cascade,
  delivered_at timestamptz,
  deadline_at  timestamptz,
  answered_at  timestamptz,
  choice       smallint,
  is_correct   boolean,
  points       int,
  elapsed_ms   int,
  unique (session_id, idx)
);
create index if not exists yield_plays_item_idx on public.yield_plays (item_id);

alter table public.yield_batches  enable row level security;
alter table public.yield_items    enable row level security;
alter table public.yield_sessions enable row level security;
alter table public.yield_plays    enable row level security;
-- SECURITY: không ai đọc / ghi thẳng qua API; mọi truy cập qua hàm security definer bên dưới
revoke all on public.yield_batches, public.yield_items, public.yield_sessions, public.yield_plays from anon, authenticated;
grant select, insert, update, delete on public.yield_batches, public.yield_items, public.yield_sessions, public.yield_plays to service_role;

-- Điểm xếp hạng: thêm nguồn 'yield' (câu "xe nào đi trước")
alter table public.quick_score_events drop constraint if exists quick_score_events_source_check;
alter table public.quick_score_events add constraint quick_score_events_source_check check (source in ('solo', 'room', 'scenario', 'yield'));

-- ---------------------------------------------------------------------
-- Quản trị: nhập lô, danh sách, xem mẫu ngẫu nhiên, duyệt
-- ---------------------------------------------------------------------
create or replace function public.admin_yield_batch_import(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_batch uuid;
  v_n int;
  it jsonb;
begin
  perform public.contest_require(array['contest_bank']);
  if jsonb_typeof(p) <> 'object' or jsonb_typeof(p -> 'items') <> 'array' or jsonb_array_length(p -> 'items') not between 1 and 2000
     or octet_length(p::text) > 2000000 or coalesce(p ->> 'ruleset', '') !~ '^E-[0-9]{4}\.[0-9]{2}\.[0-9]{2}$'
     or jsonb_typeof(p -> 'engine') <> 'number' then
    raise exception 'yield_invalid' using errcode = '22023';
  end if;
  for it in select e from jsonb_array_elements(p -> 'items') e loop
    if jsonb_typeof(it) <> 'object' or coalesce(it ->> 'seed', '') !~ '^[0-9]{1,10}$' or (it ->> 'seed')::bigint > 4294967295
       or coalesce(it ->> 'digest', '') !~ '^[0-9a-f]{32}$' or coalesce(it ->> 'ask', '') not in ('thu-tu', 'di-truoc', 'duoc-di')
       or jsonb_typeof(it -> 'answer') <> 'number' or jsonb_typeof(it -> 'misconceptions') <> 'array'
       or jsonb_array_length(it -> 'misconceptions') not between 2 and 6
       or (it ->> 'answer')::int not between 0 and jsonb_array_length(it -> 'misconceptions') - 1
       or jsonb_typeof(it -> 'difficulty') <> 'number' or (it ->> 'difficulty')::real not between -3 and 3 then
      raise exception 'yield_invalid_item' using errcode = '22023';
    end if;
  end loop;
  insert into public.yield_batches (ruleset, engine, created_by) values (p ->> 'ruleset', (p ->> 'engine')::smallint, (select auth.uid()))
  returning id into v_batch;
  insert into public.yield_items (batch_id, ruleset, engine, seed, digest, ask, answer, misconceptions, difficulty)
  select v_batch, p ->> 'ruleset', (p ->> 'engine')::smallint, (e ->> 'seed')::bigint, e ->> 'digest', e ->> 'ask', (e ->> 'answer')::smallint,
         array(select coalesce(x, '') from jsonb_array_elements_text(e -> 'misconceptions') x), (e ->> 'difficulty')::real
    from jsonb_array_elements(p -> 'items') e
  on conflict (ruleset, engine, seed) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    delete from public.yield_batches where id = v_batch;
    return jsonb_build_object('batch_id', null, 'inserted', 0, 'skipped', jsonb_array_length(p -> 'items'));
  end if;
  update public.yield_batches set n_items = v_n where id = v_batch;
  perform public.admin_log('yield.batch_import', v_batch, jsonb_build_object('ruleset', p ->> 'ruleset', 'items', v_n));
  return jsonb_build_object('batch_id', v_batch, 'inserted', v_n, 'skipped', jsonb_array_length(p -> 'items') - v_n);
end $$;

create or replace function public.admin_yield_batches()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return coalesce((select jsonb_agg(jsonb_build_object('id', b.id, 'ruleset', b.ruleset, 'engine', b.engine, 'n_items', b.n_items,
                                                       'status', b.status, 'created_at', b.created_at, 'reviewed_at', b.reviewed_at,
                                                       'plays', (select count(*) from public.yield_plays p join public.yield_items i on i.id = p.item_id
                                                                  where i.batch_id = b.id and p.answered_at is not null))
                                    order by b.created_at desc)
                     from public.yield_batches b), '[]'::jsonb);
end $$;

-- Câu ngẫu nhiên trong lô để người duyệt xem (trang quản trị dựng lại câu từ hạt giống, so mã băm)
create or replace function public.admin_yield_batch_sample(p_batch uuid, p_n int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'seed', i.seed, 'digest', i.digest, 'answer', i.answer, 'ask', i.ask))
                     from (select * from public.yield_items x where x.batch_id = p_batch order by random() limit least(greatest(p_n, 1), 50)) i),
                  '[]'::jsonb);
end $$;

-- Duyệt lô: phải xem đủ số câu ngẫu nhiên (thuộc lô) và mọi câu đã xem đều đạt
create or replace function public.admin_yield_batch_review(p_batch uuid, p_status text, p_review jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare b public.yield_batches;
begin
  perform public.contest_require(array['contest_review']);
  if p_status not in ('approved', 'rejected', 'disabled') then raise exception 'yield_invalid' using errcode = '22023'; end if;
  select * into b from public.yield_batches x where x.id = p_batch;
  if b.id is null then raise exception 'yield_not_found' using errcode = 'P0002'; end if;
  if p_status = 'approved' then
    if jsonb_typeof(p_review) <> 'array'
       or (select count(distinct e ->> 'id') from jsonb_array_elements(p_review) e) < least(public.app_setting_int('yield_review_sample', 10), b.n_items)
       or exists (select 1 from jsonb_array_elements(p_review) e where coalesce((e ->> 'ok')::boolean, false) is not true)
       or exists (select 1 from jsonb_array_elements(p_review) e
                   where not exists (select 1 from public.yield_items i where i.batch_id = b.id and i.id::text = e ->> 'id')) then
      raise exception 'yield_review_incomplete' using errcode = '22023';
    end if;
  end if;
  update public.yield_batches set status = p_status, review = p_review, reviewed_by = (select auth.uid()), reviewed_at = now()
   where id = p_batch;
  perform public.admin_log('yield.batch_review', p_batch, jsonb_build_object('status', p_status));
end $$;

-- ---------------------------------------------------------------------
-- Xếp hạng (CHỈ Edge Function yield-play gọi – service_role)
-- ---------------------------------------------------------------------
create or replace function public.yield_hash(p text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to('yield|' || coalesce(p, ''), 'UTF8')), 'hex')
$$;

create or replace function public.yield_session_auth(p_session uuid, p_ticket text)
returns public.yield_sessions language plpgsql security definer set search_path = '' stable as $$
declare s public.yield_sessions;
begin
  select * into s from public.yield_sessions where id = p_session and ticket_hash = public.yield_hash(p_ticket);
  if s.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return s;
end $$;

-- Mở lượt: giới hạn theo thiết bị (+ IP ngưỡng rộng); chọn câu thích ứng từ lô đã duyệt của đúng bảng quy tắc + phiên
-- bản cách sinh: câu có mã hiểu sai đến hạn ôn trước, rồi độ khó gần θ − 0,85; bỏ câu thiết bị / tài khoản đã gặp 30 ngày.
create or replace function public.yield_session_start(p_user uuid, p_device uuid, p_ip text, p_count int, p_ruleset text, p_engine int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ticket text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_id uuid;
  v_theta double precision := coalesce((select l.theta from public.scen_learners l where l.user_id = p_user), 0);
  v_n int;
begin
  if p_device is null or p_count not in (5, 10) then raise exception 'yield_invalid' using errcode = '22023'; end if;
  if (select count(*) from public.yield_sessions s where s.device_id = p_device and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('yield_sessions_per_device_hour', 30)
     or (p_ip is not null and (select count(*) from public.yield_sessions s where s.created_ip = p_ip and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('yield_sessions_per_ip_hour', 1500)) then
    raise exception 'yield_rate_limited' using errcode = '22023';
  end if;
  insert into public.yield_sessions (user_id, device_id, ticket_hash, total, created_ip)
  values (p_user, p_device, public.yield_hash(v_ticket), p_count, p_ip) returning id into v_id;
  insert into public.yield_plays (session_id, idx, item_id)
  select v_id, (row_number() over (order by c.rank) - 1)::smallint, c.id
    from (
      select i.id,
             (case when p_user is not null and exists (select 1 from public.scen_reviews r
                     where r.user_id = p_user and r.due <= public.legal_today()
                       and r.code = any (array(select replace(m, '-', '_') from unnest(i.misconceptions) m))) then 0 else 1 end)
             -- SECURITY: chọn ngẫu nhiên an toàn trong vùng độ khó (byte của UUID ngẫu nhiên)
             + abs(coalesce(i.b, i.difficulty) - (v_theta - 0.85)) / 3 + get_byte(uuid_send(gen_random_uuid()), 0) / 400.0 as rank
        from public.yield_items i
        join public.yield_batches b on b.id = i.batch_id and b.status = 'approved'
       where i.ruleset = p_ruleset and i.engine = p_engine
         and not exists (select 1 from public.yield_plays p join public.yield_sessions s on s.id = p.session_id
                          where p.item_id = i.id and (s.device_id = p_device or (p_user is not null and s.user_id = p_user))
                            and s.created_at > now() - interval '30 days')
       order by 2
       limit p_count) c;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    delete from public.yield_sessions where id = v_id;
    raise exception 'yield_no_questions' using errcode = '22023';
  end if;
  update public.yield_sessions set total = v_n where id = v_id;
  return jsonb_build_object('session_id', v_id, 'ticket', v_ticket, 'total', v_n);
end $$;

-- Lấy câu thứ idx (phải làm lần lượt); giao lần đầu thì bắt đầu tính giờ. Trả hạt giống + đáp án CHO EDGE FUNCTION.
create or replace function public.yield_session_item(p_session uuid, p_ticket text, p_idx int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  s public.yield_sessions := public.yield_session_auth(p_session, p_ticket);
  p public.yield_plays;
  i public.yield_items;
begin
  select * into p from public.yield_plays x where x.session_id = s.id and x.idx = p_idx;
  if p.id is null then raise exception 'yield_not_found' using errcode = 'P0002'; end if;
  if exists (select 1 from public.yield_plays x where x.session_id = s.id and x.idx < p_idx
              and x.answered_at is null and (x.deadline_at is null or now() <= x.deadline_at)) then
    raise exception 'yield_out_of_order' using errcode = '22023';
  end if;
  if p.delivered_at is null then
    update public.yield_plays set delivered_at = now(),
           deadline_at = now() + make_interval(secs => public.app_setting_int('yield_answer_sec', 60))
     where id = p.id returning * into p;
  end if;
  select * into i from public.yield_items x where x.id = p.item_id;
  return jsonb_build_object('idx', p.idx, 'total', s.total, 'ruleset', i.ruleset, 'engine', i.engine, 'seed', i.seed,
    'digest', i.digest, 'answer', i.answer, 'deadline_at', p.deadline_at, 'answered', p.answered_at is not null,
    'choice', p.choice, 'is_correct', p.is_correct, 'points', p.points, 'server_now', now());
end $$;

-- Chấm: p_answer + p_digest = đáp án + mã băm câu Edge Function DỰNG LẠI từ hạt giống – phải trùng kho.
create or replace function public.yield_session_answer(p_session uuid, p_ticket text, p_idx int, p_choice int, p_answer int, p_digest text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  s public.yield_sessions := public.yield_session_auth(p_session, p_ticket);
  p public.yield_plays;
  i public.yield_items;
  l public.scen_learners;
  v_ok boolean;
  v_el int;
  v_pts int;
  v_b double precision;
  v_prob double precision;
  v_theta double precision;
  v_code text;
  v_box int;
  k int;
begin
  select * into p from public.yield_plays x where x.session_id = s.id and x.idx = p_idx for update;
  if p.id is null or p.delivered_at is null then raise exception 'yield_not_found' using errcode = 'P0002'; end if;
  if p.answered_at is not null then raise exception 'yield_already_answered' using errcode = '22023'; end if;
  select * into i from public.yield_items x where x.id = p.item_id;
  -- SECURITY: câu dựng lại từ hạt giống phải trùng kho (engine / bảng quy tắc lệch, kho bị sửa → không chấm)
  if p_answer is distinct from i.answer::int or p_digest is distinct from i.digest then
    raise exception 'yield_integrity' using errcode = '22023';
  end if;
  if p_choice is null or p_choice not between 0 and cardinality(i.misconceptions) - 1 then raise exception 'yield_invalid' using errcode = '22023'; end if;
  v_el := greatest(0, (extract(epoch from (now() - p.delivered_at)) * 1000)::int);
  v_ok := p_choice = i.answer and now() <= p.deadline_at + public.contest_grace();
  v_pts := public.contest_speed_points(v_ok, public.app_setting_int('yield_points_max', 1000), public.app_setting_int('yield_points_min', 500),
                                       public.app_setting_int('yield_answer_sec', 60), v_el);
  v_b := coalesce(i.b, i.difficulty);
  if s.user_id is not null then
    insert into public.scen_learners (user_id) values (s.user_id) on conflict (user_id) do nothing;
    select * into l from public.scen_learners x where x.user_id = s.user_id for update;
    v_prob := public.scen_p(l.theta, v_b);
    v_theta := l.theta + public.scen_k(l.n) * ((case when v_ok then 1 else 0 end) - v_prob);
    update public.scen_learners set theta = v_theta, n = n + 1, updated_at = now() where user_id = s.user_id;
    -- Leitner theo mã hiểu sai (mã E đổi "-" thành "_" cho khớp dạng mã của scen_reviews)
    if not v_ok then
      v_code := nullif(replace(coalesce(i.misconceptions[p_choice + 1], ''), '-', '_'), '');
      if v_code is not null and v_code ~ '^[A-Z0-9_]{2,40}$' then
        insert into public.scen_reviews (user_id, code, box, due) values (s.user_id, v_code, 1, public.legal_today() + 1)
        on conflict (user_id, code) do update set box = 1, due = public.legal_today() + 1;
      end if;
    else
      for k in 1 .. cardinality(i.misconceptions) loop
        v_code := nullif(replace(coalesce(i.misconceptions[k], ''), '-', '_'), '');
        if v_code is null then continue; end if;
        select r.box into v_box from public.scen_reviews r where r.user_id = s.user_id and r.code = v_code;
        if v_box is not null then
          update public.scen_reviews set box = least(4, v_box + 1), due = public.legal_today() + public.scen_leitner_days(least(4, v_box + 1))
           where user_id = s.user_id and code = v_code;
        end if;
      end loop;
    end if;
  else
    v_prob := public.scen_p(0, v_b);
  end if;
  update public.yield_items set n_attempts = n_attempts + 1, n_correct = n_correct + (case when v_ok then 1 else 0 end),
         b = v_b - public.scen_k(n_attempts) * ((case when v_ok then 1 else 0 end) - v_prob)
   where id = i.id;
  update public.yield_plays set answered_at = now(), choice = p_choice, is_correct = v_ok, points = v_pts, elapsed_ms = v_el where id = p.id;
  perform public.quick_record_score(s.user_id, 'yield', s.id, i.id, 'priority', v_ok, v_pts);
  if not exists (select 1 from public.yield_plays x where x.session_id = s.id and x.answered_at is null and x.id <> p.id) then
    update public.yield_sessions set finished_at = now() where id = s.id;
  end if;
  return jsonb_build_object('is_correct', v_ok, 'answer', i.answer, 'points', v_pts, 'elapsed_ms', v_el,
    'theta', v_theta, 'saved', public.quick_saved_points(s.user_id, s.id));
end $$;

-- ---------------------------------------------------------------------
-- Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.admin_yield_batch_import(jsonb), public.admin_yield_batches(), public.admin_yield_batch_sample(uuid, int),
  public.admin_yield_batch_review(uuid, text, jsonb), public.yield_hash(text), public.yield_session_auth(uuid, text),
  public.yield_session_start(uuid, uuid, text, int, text, int), public.yield_session_item(uuid, text, int),
  public.yield_session_answer(uuid, text, int, int, int, text)
  from public, anon, authenticated;

grant execute on function public.admin_yield_batch_import(jsonb)                       to authenticated;
grant execute on function public.admin_yield_batches()                                 to authenticated;
grant execute on function public.admin_yield_batch_sample(uuid, int)                   to authenticated;
grant execute on function public.admin_yield_batch_review(uuid, text, jsonb)           to authenticated;
-- SECURITY: phiên xếp hạng chỉ Edge Function (service_role) gọi được
grant execute on function public.yield_session_start(uuid, uuid, text, int, text, int) to service_role;
grant execute on function public.yield_session_item(uuid, text, int)                   to service_role;
grant execute on function public.yield_session_answer(uuid, text, int, int, int, text) to service_role;
grant execute on function public.yield_session_auth(uuid, text)                        to service_role;

commit;

notify pgrst, 'reload schema';
