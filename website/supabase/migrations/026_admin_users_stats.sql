-- =====================================================================
-- 026 – QUẢN TRỊ NGƯỜI DÙNG + THỐNG KÊ (GĐ-E, đặc tả Doc/propmptnhiemvuchoinhanh.md mục 10, 11). Chạy SAU 025.
-- Chạy lại nhiều lần được.
--   * Quyền mới: "users" (quản lý người dùng) và "stats" (thống kê). Mọi hàm quản trị: có quyền + ĐĂNG NHẬP 2 LỚP (aal2).
--   * Tìm người dùng (biệt danh, email, mã HS), xem trạng thái (xác minh, nhóm tuổi, phụ huynh đồng ý), khoá / mở tài
--     khoản, đổi biệt danh vi phạm, gỡ khỏi bảng xếp hạng, xem lịch sử điểm bất thường, xử lý báo cáo, duyệt sửa năm sinh,
--     sửa ngưỡng (app_settings – chỉ các khoá cho phép, có khoảng giá trị).
--   * MỌI thao tác quản trị ghi nhật ký admin_actions (ai, lúc nào, làm gì, lý do) – chỉ thêm, không sửa / xoá.
--   * Thống kê Chơi nhanh: nhật ký câu trả lời quick_answer_log (bền, không bị dọn như phòng / lượt chơi) → số người chơi,
--     lượt, tỉnh, trường theo ngày / tuần / tháng; tỉ lệ đúng theo chế độ / phần / nhãn; TIẾN BỘ THEO TUẦN (cùng nhóm
--     người dùng: tuần đầu so với các tuần sau); câu sai nhiều nhất. Chỉ số liệu tổng hợp – không dữ liệu cá nhân.
--
-- SECURITY:
--   * Khoá tài khoản: không lưu điểm, không có ở bảng xếp hạng, website tự đăng xuất; Chơi nhanh vẫn chơi được như khách.
--   * Không khoá / đổi tên được quản trị cao nhất; quản trị không tự khoá mình.
--   * Thống kê không trả mã người dùng / biệt danh / email – chỉ số đếm và tỉ lệ.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Quyền mới
-- ---------------------------------------------------------------------
alter table public.admin_permissions drop constraint if exists admin_permissions_perms_check;
alter table public.admin_permissions add constraint admin_permissions_perms_check
  check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
                        'contest_bank', 'contest_review', 'audit_log', 'users', 'stats']);

create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
               'contest_bank', 'contest_review', 'audit_log', 'users', 'stats'];
$$;

-- ---------------------------------------------------------------------
-- 2. Cột / bảng mới
-- ---------------------------------------------------------------------
alter table public.profiles
  add column if not exists locked_at      timestamptz,
  add column if not exists locked_reason  text check (locked_reason is null or char_length(locked_reason) <= 300),
  add column if not exists rank_hidden_at timestamptz;

create table if not exists public.admin_actions (
  id         bigint generated always as identity primary key,
  actor_id   uuid,             -- không khoá ngoại: nhật ký giữ lại kể cả khi tài khoản quản trị bị xoá
  action     text not null check (action ~ '^[a-z_]+(\.[a-z_]+)*$' and char_length(action) <= 60),
  target_id  uuid,
  detail     jsonb not null default '{}'::jsonb,
  reason     text check (reason is null or char_length(reason) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists admin_actions_time_idx on public.admin_actions (created_at desc);
create index if not exists admin_actions_target_idx on public.admin_actions (target_id, created_at desc);

create or replace function public.admin_actions_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'admin_actions_append_only' using errcode = '42501';
end $$;
drop trigger if exists admin_actions_append_only on public.admin_actions;
create trigger admin_actions_append_only before update or delete on public.admin_actions
  for each row execute function public.admin_actions_guard();

-- Nhật ký câu trả lời Chơi nhanh cho THỐNG KÊ (bền). user_id chỉ để tính "tiến bộ của cùng nhóm người dùng";
-- xoá tài khoản → user_id = null (dòng chỉ còn là số liệu ẩn danh).
create table if not exists public.quick_answer_log (
  id          bigint generated always as identity primary key,
  answered_at timestamptz not null default now(),
  source      text not null check (source in ('solo', 'room')),
  ref_id      uuid not null,
  mode        text not null,
  question_id uuid not null,
  part        smallint,
  is_correct  boolean not null,
  elapsed_ms  int,
  user_id     uuid references public.profiles(id) on delete set null,
  province_id smallint,
  school_id   uuid
);
create index if not exists quick_answer_log_time_idx on public.quick_answer_log (answered_at);
create index if not exists quick_answer_log_user_idx on public.quick_answer_log (user_id, answered_at) where user_id is not null;

alter table public.admin_actions    enable row level security;
alter table public.quick_answer_log enable row level security;
revoke all on public.admin_actions, public.quick_answer_log from anon, authenticated;
grant select, insert on public.admin_actions, public.quick_answer_log to service_role;

-- Ghi nhật ký câu trả lời (trigger): một mình = khi quick_items có câu trả lời; phòng = khi thêm quick_answers
create or replace function public.quick_log_profile(p_user uuid)
returns table (province_id smallint, school_id uuid) language sql security definer set search_path = '' stable as $$
  select case when p.login_code is not null then public.school_province(p.school_id) else p.province_id end, p.school_id
    from public.profiles p where p.id = p_user
$$;

create or replace function public.quick_log_solo()
returns trigger language plpgsql security definer set search_path = '' as $$
declare s public.quick_sessions; pr record;
begin
  if new.session_id is null or new.response is null or old.response is not null then return new; end if;
  select * into s from public.quick_sessions where id = new.session_id;
  select * into pr from public.quick_log_profile(s.user_id);
  insert into public.quick_answer_log (answered_at, source, ref_id, mode, question_id, part, is_correct, elapsed_ms, user_id, province_id, school_id)
  values (coalesce(new.received_at, now()), 'solo', s.id, s.mode, new.question_id, new.part, coalesce(new.is_correct, false),
          new.elapsed_ms, s.user_id, pr.province_id, pr.school_id);
  return new;
exception when others then
  raise warning 'quick_log_solo failed: %', sqlerrm;   -- thống kê không được làm hỏng lượt chơi
  return new;
end $$;
drop trigger if exists quick_items_log on public.quick_items;
create trigger quick_items_log after update of response on public.quick_items
  for each row execute function public.quick_log_solo();

create or replace function public.quick_log_room()
returns trigger language plpgsql security definer set search_path = '' as $$
declare r public.quick_rooms; i public.quick_items; pl public.quick_players; pr record;
begin
  select * into r from public.quick_rooms where id = new.room_id;
  select it.* into i from public.quick_rounds rd join public.quick_items it on it.id = rd.item_id where rd.id = new.round_id;
  select * into pl from public.quick_players where id = new.player_id;
  select * into pr from public.quick_log_profile(pl.user_id);
  insert into public.quick_answer_log (answered_at, source, ref_id, mode, question_id, part, is_correct, elapsed_ms, user_id, province_id, school_id)
  values (new.received_at, 'room', r.id, r.mode, i.question_id, i.part, new.is_correct, new.elapsed_ms, pl.user_id, pr.province_id, pr.school_id);
  return new;
exception when others then
  raise warning 'quick_log_room failed: %', sqlerrm;
  return new;
end $$;
drop trigger if exists quick_answers_log on public.quick_answers;
create trigger quick_answers_log after insert on public.quick_answers
  for each row execute function public.quick_log_room();

-- Lịch sử trước 026: lấy từ quick_score_events (chỉ tài khoản được lưu điểm) – chỉ chạy khi nhật ký còn trống
insert into public.quick_answer_log (answered_at, source, ref_id, mode, question_id, part, is_correct, user_id, province_id, school_id)
select e.answered_at, e.source, e.ref_id, e.mode, e.question_id, q.part, e.is_correct, e.user_id, pr.province_id, pr.school_id
  from public.quick_score_events e
  left join public.contest_questions q on q.id = e.question_id
  left join lateral public.quick_log_profile(e.user_id) pr on true
 where not exists (select 1 from public.quick_answer_log);

-- ---------------------------------------------------------------------
-- 3. Hàm đã có – cập nhật (khoá tài khoản, gỡ khỏi bảng xếp hạng)
-- ---------------------------------------------------------------------
create or replace function public.account_status(p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  u        auth.users;
  p        public.profiles;
  c        public.parent_consents;
  v_school boolean;
  v_miss   text[] := '{}';
  v_need   boolean;
  v_email  boolean;
  v_prov   smallint;
begin
  select * into u from auth.users where id = p_user;
  if u.id is null then return jsonb_build_object('signed_in', false, 'can_save', false); end if;
  select * into p from public.profiles where id = p_user;
  v_school := p.login_code is not null;
  -- Email đã xác minh (Google: đã xác minh sẵn; mã học sinh: tài khoản trường tạo, coi như đã xác minh)
  v_email := coalesce(not u.is_anonymous and (u.email_confirmed_at is not null or v_school), false);
  if p.id is null then
    v_miss := array['display_name', 'birth_year', 'province', 'avatar'];
  else
    if p.birth_year is null then v_miss := array_append(v_miss, 'birth_year'); end if;
    if p.avatar_id is null then v_miss := array_append(v_miss, 'avatar'); end if;
    v_prov := case when v_school then public.school_province(p.school_id) else p.province_id end;
    if not v_school and v_prov is null then v_miss := array_append(v_miss, 'province'); end if;
  end if;
  v_need := public.needs_parent_consent(p.birth_year, p.login_code);
  select * into c from public.parent_consents x where x.user_id = p_user and x.status <> 'replaced'
   order by x.requested_at desc limit 1;
  return jsonb_build_object(
    'signed_in', true,
    'anonymous', u.is_anonymous,
    'email_verified', v_email,
    'school_account', v_school,
    'has_profile', p.id is not null,
    'missing', to_jsonb(v_miss),
    'province_id', v_prov,
    'province_locked', v_school,
    'birth_year', p.birth_year,
    'needs_parent', v_need,
    'parent', case when c.id is null then null else jsonb_build_object(
                'status', case when c.status = 'pending' and c.expires_at < now() then 'expired' else c.status end,
                'email', public.mask_email(c.parent_email), 'requested_at', c.requested_at, 'decided_at', c.decided_at) end,
    'archived', p.archived_at is not null,
    'locked', p.locked_at is not null,
    'can_save', coalesce(v_email and p.id is not null and p.archived_at is null and p.locked_at is null and cardinality(v_miss) = 0
                         and (not v_need or c.status = 'granted'), false));
end $$;

create or replace function public.quick_uid()
returns uuid language sql security definer set search_path = '' stable as $$
  select u.id from auth.users u join public.profiles p on p.id = u.id
   where u.id = (select auth.uid()) and not coalesce(u.is_anonymous, false) and p.locked_at is null
$$;

create or replace function public.rank_board(p_period text, p_province smallint default null, p_limit int default 50)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_me uuid := (select auth.uid());
begin
  if p_period not in ('day', 'week', 'month') then raise exception 'rank_invalid' using errcode = '22023'; end if;
  return (
    with t as (
      select d.user_id, sum(d.points)::int as points
        from public.rank_daily d
       where d.day >= public.rank_period_start(p_period) and d.day <= public.vn_date(now())
       group by d.user_id having sum(d.points) > 0),
    e as (
      select t.user_id, t.points, p.display_name, p.avatar_id, public.rank_user_province(p.id) as province_id
        from t join public.profiles p on p.id = t.user_id
       where p.archived_at is null and p.locked_at is null and p.rank_hidden_at is null and public.can_save_scores(p.id)),
    f as (select e.* from e where p_province is null or e.province_id = p_province),
    r as (select f.*, rank() over (order by f.points desc)::int as rk from f)
    select jsonb_build_object(
      'period', p_period, 'from', public.rank_period_start(p_period), 'to', public.vn_date(now()),
      'province', (select pv.name from public.provinces pv where pv.id = p_province),
      'refreshed_at', (select s.value #>> '{}' from public.app_settings s where s.key = 'rank_refreshed_at'),
      'total', (select count(*) from r),
      'rows', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'rank', x.rk, 'nickname', x.display_name, 'avatar_id', x.avatar_id,
                 'province', (select pv.name from public.provinces pv where pv.id = x.province_id),
                 'points', x.points, 'report_key', public.rank_report_key(x.user_id), 'me', x.user_id = v_me)
               order by x.rk, x.display_name)
          from (select * from r order by r.rk, r.display_name limit least(greatest(coalesce(p_limit, 50), 1), 100)) x), '[]'::jsonb),
      'me', (select jsonb_build_object('rank', r.rk, 'points', r.points) from r where r.user_id = v_me)));
end $$;

-- ---------------------------------------------------------------------
-- 4. Nhật ký quản trị
-- ---------------------------------------------------------------------
create or replace function public.admin_log(p_action text, p_target uuid, p_detail jsonb default '{}'::jsonb, p_reason text default null)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  insert into public.admin_actions (actor_id, action, target_id, detail, reason)
  values ((select auth.uid()), p_action, p_target, coalesce(p_detail, '{}'::jsonb), left(nullif(trim(p_reason), ''), 300));
end $$;

create or replace function public.admin_reason_ok(p text)
returns boolean language sql security definer set search_path = '' stable as $$
  select coalesce(char_length(trim(p)) between 3 and 300 and public.text_is_clean(p), false)
$$;

create or replace function public.admin_actions_list(p_limit int default 100, p_before bigint default null)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['users']);
  return coalesce((select jsonb_agg(x order by (x ->> 'id')::bigint desc) from (
    select jsonb_build_object('id', a.id, 'created_at', a.created_at, 'action', a.action, 'detail', a.detail, 'reason', a.reason,
             'actor', (select p.display_name from public.profiles p where p.id = a.actor_id),
             'target', (select p.display_name from public.profiles p where p.id = a.target_id), 'target_id', a.target_id) as x
      from public.admin_actions a
     where p_before is null or a.id < p_before
     order by a.id desc limit least(greatest(coalesce(p_limit, 100), 1), 500)) y), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- 5. Người dùng
-- ---------------------------------------------------------------------
create or replace function public.admin_user_row(p_user uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'id', p.id, 'display_name', p.display_name, 'email', case when p.login_code is null then u.email end,
    'login_code', p.login_code, 'role', p.role, 'created_at', p.created_at, 'avatar_id', p.avatar_id,
    'province', (select pv.name from public.provinces pv where pv.id = public.rank_user_province(p.id)),
    'school', public.school_label(p.school_id),
    'email_verified', st ->> 'email_verified', 'needs_parent', st -> 'needs_parent',
    'parent_status', st -> 'parent' ->> 'status', 'can_save', st -> 'can_save',
    'missing', st -> 'missing', 'locked', p.locked_at is not null, 'locked_reason', p.locked_reason,
    'rank_hidden', p.rank_hidden_at is not null, 'archived', p.archived_at is not null,
    'last_answer_at', (select max(l.answered_at) from public.quick_answer_log l where l.user_id = p.id))
    from public.profiles p
    join auth.users u on u.id = p.id
    cross join lateral (select public.account_status(p.id) as st) a
   where p.id = p_user
$$;

create or replace function public.admin_users_search(p_q text, p_limit int default 50)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_q text := '%' || replace(replace(lower(trim(coalesce(p_q, ''))), '%', ''), '_', '\_') || '%';
begin
  perform public.contest_require(array['users']);
  return coalesce((select jsonb_agg(public.admin_user_row(x.id) order by x.created_at desc) from (
    select p.id, p.created_at from public.profiles p join auth.users u on u.id = p.id
     where trim(coalesce(p_q, '')) = '' or lower(p.display_name) like v_q or lower(coalesce(u.email, '')) like v_q
        or lower(coalesce(p.login_code, '')) like v_q
     order by p.created_at desc limit least(greatest(coalesce(p_limit, 50), 1), 200)) x), '[]'::jsonb);
end $$;

-- Chi tiết: trạng thái + điểm 30 ngày gần nhất (theo ngày) + bất thường + báo cáo + yêu cầu sửa năm sinh + nhật ký
create or replace function public.admin_user_detail(p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['users']);
  if not exists (select 1 from public.profiles where id = p_user) then raise exception 'user_not_found' using errcode = '22023'; end if;
  return jsonb_build_object(
    'user', public.admin_user_row(p_user),
    'days', coalesce((select jsonb_agg(jsonb_build_object('day', d.day, 'points', d.points, 'raw_points', d.raw_points) order by d.day desc)
                        from public.rank_daily d where d.user_id = p_user and d.day >= public.vn_date(now()) - 30), '[]'::jsonb),
    'answers_by_day', coalesce((select jsonb_agg(jsonb_build_object('day', x.day, 'answers', x.n, 'correct', x.c) order by x.day desc) from (
                        select public.vn_date(l.answered_at) as day, count(*) n, count(*) filter (where l.is_correct) c
                          from public.quick_answer_log l where l.user_id = p_user and l.answered_at > now() - interval '30 days'
                         group by 1) x), '[]'::jsonb),
    'anomalies', coalesce((select jsonb_agg(jsonb_build_object('day', a.day, 'kind', a.kind, 'detail', a.detail) order by a.day desc)
                             from public.rank_anomalies a where a.user_id = p_user), '[]'::jsonb),
    'reports', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'reason', r.reason, 'note', r.note, 'status', r.status, 'created_at', r.created_at) order by r.created_at desc)
                           from public.rank_reports r where r.reported_id = p_user), '[]'::jsonb),
    'birth_year_requests', coalesce((select jsonb_agg(to_jsonb(b) - 'user_id' - 'decided_by' order by b.created_at desc)
                                       from public.birth_year_requests b where b.user_id = p_user), '[]'::jsonb),
    'actions', coalesce((select jsonb_agg(jsonb_build_object('created_at', a.created_at, 'action', a.action, 'reason', a.reason, 'detail', a.detail,
                                            'actor', (select p.display_name from public.profiles p where p.id = a.actor_id)) order by a.id desc)
                           from public.admin_actions a where a.target_id = p_user), '[]'::jsonb));
end $$;

create or replace function public.admin_user_target(p_user uuid)
returns public.profiles language plpgsql security definer set search_path = '' stable as $$
declare p public.profiles;
begin
  select * into p from public.profiles where id = p_user;
  if p.id is null then raise exception 'user_not_found' using errcode = '22023'; end if;
  -- SECURITY: không thao tác lên quản trị cao nhất; không tự thao tác lên chính mình
  if p.role = 'super_admin' or p.id = (select auth.uid()) then raise exception 'user_protected' using errcode = '42501'; end if;
  return p;
end $$;

create or replace function public.admin_user_lock(p_user uuid, p_locked boolean, p_reason text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare p public.profiles;
begin
  perform public.contest_require(array['users']);
  p := public.admin_user_target(p_user);
  if not public.admin_reason_ok(p_reason) then raise exception 'reason_invalid' using errcode = '22023'; end if;
  update public.profiles set locked_at = case when p_locked then coalesce(locked_at, now()) end,
                             locked_reason = case when p_locked then left(trim(p_reason), 300) end
   where id = p.id;
  perform public.admin_log(case when p_locked then 'user.lock' else 'user.unlock' end, p.id, '{}'::jsonb, p_reason);
  return public.admin_user_row(p.id);
end $$;

create or replace function public.admin_user_rename(p_user uuid, p_name text, p_reason text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare p public.profiles;
begin
  perform public.contest_require(array['users']);
  p := public.admin_user_target(p_user);
  if not public.admin_reason_ok(p_reason) then raise exception 'reason_invalid' using errcode = '22023'; end if;
  if not public.contest_nickname_ok(btrim(coalesce(p_name, ''))) then raise exception 'nickname_invalid' using errcode = '22023'; end if;
  update public.profiles set display_name = btrim(p_name) where id = p.id;
  perform public.admin_log('user.rename', p.id, jsonb_build_object('from', p.display_name, 'to', btrim(p_name)), p_reason);
  return public.admin_user_row(p.id);
end $$;

create or replace function public.admin_user_rank_hide(p_user uuid, p_hidden boolean, p_reason text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare p public.profiles;
begin
  perform public.contest_require(array['users']);
  p := public.admin_user_target(p_user);
  if not public.admin_reason_ok(p_reason) then raise exception 'reason_invalid' using errcode = '22023'; end if;
  update public.profiles set rank_hidden_at = case when p_hidden then coalesce(rank_hidden_at, now()) end where id = p.id;
  perform public.admin_log(case when p_hidden then 'rank.hide' else 'rank.show' end, p.id, '{}'::jsonb, p_reason);
  return public.admin_user_row(p.id);
end $$;

-- ---------------------------------------------------------------------
-- 6. Báo cáo + bất thường
-- ---------------------------------------------------------------------
create or replace function public.admin_reports(p_status text default 'open')
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['users']);
  return coalesce((select jsonb_agg(jsonb_build_object(
           'id', r.id, 'reason', r.reason, 'note', r.note, 'status', r.status, 'created_at', r.created_at, 'handled_at', r.handled_at,
           'reported_id', r.reported_id, 'reported', (select p.display_name from public.profiles p where p.id = r.reported_id),
           'reporter', (select p.display_name from public.profiles p where p.id = r.reporter_id),
           'open_reports', (select count(*) from public.rank_reports x where x.reported_id = r.reported_id and x.status = 'open'))
         order by r.created_at desc)
    from (select * from public.rank_reports x where x.status = coalesce(p_status, 'open') order by x.created_at desc limit 300) r), '[]'::jsonb);
end $$;

create or replace function public.admin_report_decide(p_report uuid, p_status text, p_note text default null)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.rank_reports;
begin
  perform public.contest_require(array['users']);
  if p_status not in ('dismissed', 'actioned') then raise exception 'report_invalid' using errcode = '22023'; end if;
  update public.rank_reports set status = p_status, handled_by = (select auth.uid()), handled_at = now()
   where id = p_report and status = 'open' returning * into r;
  if r.id is null then raise exception 'report_not_found' using errcode = '22023'; end if;
  perform public.admin_log('report.' || p_status, r.reported_id, jsonb_build_object('report', r.id, 'reason', r.reason), p_note);
end $$;

create or replace function public.admin_anomalies(p_days int default 30)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['users']);
  return coalesce((select jsonb_agg(jsonb_build_object('day', a.day, 'kind', a.kind, 'detail', a.detail, 'user_id', a.user_id,
                                    'display_name', (select p.display_name from public.profiles p where p.id = a.user_id))
                                    order by a.day desc, a.id desc)
                     from public.rank_anomalies a where a.day >= public.vn_date(now()) - greatest(coalesce(p_days, 30), 1)), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- 7. Duyệt sửa năm sinh (quyền "users" hoặc "students" + 2 lớp + nhật ký)
-- ---------------------------------------------------------------------
create or replace function public.admin_birth_year_requests(p_status text default 'pending')
returns table (id uuid, display_name text, current_year smallint, requested_year smallint, reason text, status text, created_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['users', 'students']);
  return query select r.id, p.display_name, r.current_year, r.requested_year, r.reason, r.status, r.created_at
    from public.birth_year_requests r join public.profiles p on p.id = r.user_id
   where r.status = p_status order by r.created_at limit 200;
end $$;

create or replace function public.admin_decide_birth_year(p_request uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare r public.birth_year_requests;
begin
  perform public.contest_require(array['users', 'students']);
  update public.birth_year_requests
     set status = case when p_approve then 'approved' else 'rejected' end, decided_at = now(),
         decided_by = (select auth.uid()), decision_note = left(nullif(trim(p_note), ''), 300)
   where id = p_request and status = 'pending' returning * into r;
  if r.id is null then raise exception 'request_not_found' using errcode = '22023'; end if;
  if p_approve then update public.profiles set birth_year = r.requested_year where id = r.user_id; end if;
  perform public.admin_log(case when p_approve then 'birth_year.approve' else 'birth_year.reject' end, r.user_id,
    jsonb_build_object('from', r.current_year, 'to', r.requested_year), p_note);
end $$;

-- ---------------------------------------------------------------------
-- 8. Ngưỡng cấu hình được (chỉ các khoá trong danh sách, có khoảng giá trị). Không sửa ở đây: tuổi cần phụ huynh,
--    phiên bản chính sách, nguồn danh mục tỉnh (liên quan pháp lý / bằng chứng – sửa bằng migration có duyệt).
-- ---------------------------------------------------------------------
create or replace function public.admin_setting_meta()
returns table (key text, label text, min_value int, max_value int, unit text) language sql immutable set search_path = '' as $$
  values
    ('rank_daily_cap', 'Trần điểm xếp hạng mỗi ngày', 100, 100000, 'điểm'),
    ('rank_reports_per_day', 'Số báo cáo tối đa / người / ngày', 1, 100, 'báo cáo'),
    ('rank_burst_events_per_day', 'Ghi nhận bất thường khi số câu / ngày vượt', 50, 10000, 'câu'),
    ('province_changes_per_month', 'Số lần đổi khu vực / 30 ngày', 0, 20, 'lần'),
    ('consent_requests_per_day', 'Thư xin phụ huynh / tài khoản / ngày', 1, 20, 'thư'),
    ('consent_requests_per_parent_day', 'Thư tới cùng một email phụ huynh / ngày', 1, 50, 'thư'),
    ('consent_link_days', 'Hạn đường dẫn trong thư phụ huynh', 1, 30, 'ngày'),
    ('quick_rooms_per_device', 'Phòng Chơi nhanh đang mở / thiết bị', 1, 20, 'phòng'),
    ('quick_rooms_per_account', 'Phòng Chơi nhanh đang mở / tài khoản', 1, 50, 'phòng'),
    ('quick_rooms_per_ip_hour', 'Phòng tạo / IP / giờ (ngưỡng rộng)', 5, 1000, 'phòng'),
    ('quick_joins_per_ip_tenmin', 'Lượt vào phòng / IP / 10 phút (ngưỡng rộng)', 50, 5000, 'lượt'),
    ('quick_room_max_players', 'Số người tối đa / phòng', 2, 200, 'người'),
    ('quick_solo_per_device_hour', 'Lượt chơi một mình / thiết bị / giờ', 5, 1000, 'lượt'),
    ('quick_solo_per_ip_hour', 'Lượt chơi một mình / IP / giờ (ngưỡng rộng)', 50, 20000, 'lượt'),
    ('quick_mode_min_questions', 'Số câu tối thiểu để mở một chế độ', 1, 100, 'câu')
$$;

create or replace function public.admin_settings()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['users']);
  return (select jsonb_agg(jsonb_build_object('key', m.key, 'label', m.label, 'min', m.min_value, 'max', m.max_value, 'unit', m.unit,
                                             'value', public.app_setting_int(m.key, null),
                                             'updated_at', (select s.updated_at from public.app_settings s where s.key = m.key)) order by m.key)
            from public.admin_setting_meta() m);
end $$;

create or replace function public.admin_setting_set(p_key text, p_value int, p_reason text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare m record; v_old int;
begin
  perform public.contest_require(array['users']);
  select * into m from public.admin_setting_meta() x where x.key = p_key;
  if m.key is null then raise exception 'setting_not_allowed' using errcode = '22023'; end if;
  if p_value is null or p_value < m.min_value or p_value > m.max_value then raise exception 'setting_out_of_range' using errcode = '22023'; end if;
  if not public.admin_reason_ok(p_reason) then raise exception 'reason_invalid' using errcode = '22023'; end if;
  v_old := public.app_setting_int(p_key, null);
  insert into public.app_settings (key, value, updated_at, updated_by) values (p_key, to_jsonb(p_value), now(), (select auth.uid()))
  on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = excluded.updated_by;
  perform public.admin_log('setting.set', null, jsonb_build_object('key', p_key, 'from', v_old, 'to', p_value), p_reason);
end $$;

-- ---------------------------------------------------------------------
-- 9. Thống kê (chỉ số liệu tổng hợp)
-- ---------------------------------------------------------------------
create or replace function public.stats_period(p_day date, p_grain text)
returns date language sql immutable set search_path = '' as $$
  select case p_grain when 'week' then date_trunc('week', p_day)::date when 'month' then date_trunc('month', p_day)::date else p_day end
$$;

-- Theo ngày / tuần / tháng: người chơi (tài khoản + lượt khách), lượt, câu trả lời, tỉ lệ đúng, số tỉnh, số trường
create or replace function public.admin_stats_overview(p_from date, p_to date, p_grain text default 'day')
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['stats']);
  if p_grain not in ('day', 'week', 'month') or p_from is null or p_to is null or p_to < p_from or p_to - p_from > 800 then
    raise exception 'stats_invalid' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'rows', coalesce((select jsonb_agg(x order by x ->> 'period') from (
      select jsonb_build_object(
               'period', public.stats_period(public.vn_date(l.answered_at), p_grain),
               'players', count(distinct coalesce(l.user_id::text, 'k:' || l.ref_id::text)),
               'accounts', count(distinct l.user_id),
               'plays', count(distinct l.ref_id),
               'answers', count(*),
               'correct', count(*) filter (where l.is_correct),
               'provinces', count(distinct l.province_id),
               'schools', count(distinct l.school_id)) as x
        from public.quick_answer_log l
       where public.vn_date(l.answered_at) between p_from and p_to
       group by public.stats_period(public.vn_date(l.answered_at), p_grain)) y), '[]'::jsonb),
    'totals', (select jsonb_build_object(
                 'players', count(distinct coalesce(l.user_id::text, 'k:' || l.ref_id::text)), 'accounts', count(distinct l.user_id),
                 'plays', count(distinct l.ref_id), 'answers', count(*), 'correct', count(*) filter (where l.is_correct),
                 'provinces', count(distinct l.province_id), 'schools', count(distinct l.school_id))
                 from public.quick_answer_log l where public.vn_date(l.answered_at) between p_from and p_to));
end $$;

-- Tỉ lệ đúng theo chế độ / phần / nhãn chủ đề
create or replace function public.admin_stats_correct(p_from date, p_to date, p_dim text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['stats']);
  if p_dim not in ('mode', 'part', 'tag') then raise exception 'stats_invalid' using errcode = '22023'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('key', z.k, 'label', z.label, 'answers', z.n, 'correct', z.c) order by z.n desc) from (
    select k, coalesce(max(lbl), k) as label, count(*) n, count(*) filter (where ok) c from (
      select case p_dim when 'mode' then l.mode when 'part' then l.part::text else t.tag end as k,
             case when p_dim = 'tag' then (select tg.label from public.contest_tags tg where tg.slug = t.tag) end as lbl,
             l.is_correct as ok
        from public.quick_answer_log l
        left join public.contest_questions q on q.id = l.question_id
        left join lateral unnest(case when p_dim = 'tag' then coalesce(q.tags, '{}') else array[null::text] end) t(tag) on true
       where public.vn_date(l.answered_at) between p_from and p_to) s
     where k is not null group by k) z), '[]'::jsonb);
end $$;

-- TIẾN BỘ THEO TUẦN (đặc tả 11): nhóm tài khoản theo tuần bắt đầu chơi; so tỉ lệ đúng tuần đầu (tuần 0) với các tuần sau
-- của CÙNG nhóm. Kèm tỉ lệ đúng theo tuần lịch của toàn bộ người chơi.
create or replace function public.admin_stats_progress(p_weeks int default 8)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_weeks int := least(greatest(coalesce(p_weeks, 8), 1), 52);
begin
  perform public.contest_require(array['stats']);
  return jsonb_build_object(
    'cohort', coalesce((select jsonb_agg(jsonb_build_object('week_index', w.k, 'users', w.users, 'answers', w.n, 'correct', w.c) order by w.k) from (
      select ((public.stats_period(public.vn_date(l.answered_at), 'week') - f.first_week) / 7) as k,
             count(distinct l.user_id) users, count(*) n, count(*) filter (where l.is_correct) c
        from public.quick_answer_log l
        join (select l2.user_id, min(public.stats_period(public.vn_date(l2.answered_at), 'week')) as first_week
                from public.quick_answer_log l2 where l2.user_id is not null group by l2.user_id) f on f.user_id = l.user_id
       group by 1) w
     where w.k < v_weeks), '[]'::jsonb),
    'weekly', coalesce((select jsonb_agg(jsonb_build_object('week', w.wk, 'players', w.p, 'answers', w.n, 'correct', w.c) order by w.wk) from (
      select public.stats_period(public.vn_date(l.answered_at), 'week') wk,
             count(distinct coalesce(l.user_id::text, 'k:' || l.ref_id::text)) p, count(*) n, count(*) filter (where l.is_correct) c
        from public.quick_answer_log l
       where l.answered_at >= now() - make_interval(days => v_weeks * 7)
       group by 1) w), '[]'::jsonb));
end $$;

-- Câu sai nhiều nhất (để biên soạn lại nội dung giảng dạy)
create or replace function public.admin_stats_hardest(p_from date, p_to date, p_limit int default 30, p_min_answers int default 3)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['stats']);
  return coalesce((select jsonb_agg(x order by (x ->> 'wrong_rate')::numeric desc, (x ->> 'answers')::int desc) from (
    select jsonb_build_object('question_id', z.question_id, 'ref', q.ref, 'part', q.part, 'prompt', q.prompt,
                              'answers', z.n, 'wrong', z.w, 'wrong_rate', round(z.w::numeric / z.n, 4)) as x
      from (select l.question_id, count(*) n, count(*) filter (where not l.is_correct) w
              from public.quick_answer_log l where public.vn_date(l.answered_at) between p_from and p_to
             group by l.question_id having count(*) >= greatest(coalesce(p_min_answers, 3), 1)) z
      join public.contest_questions q on q.id = z.question_id
     order by z.w::numeric / z.n desc, z.n desc limit least(greatest(coalesce(p_limit, 30), 1), 200)) y), '[]'::jsonb);
end $$;

-- Giao diện: quyền của người đang mở trang quản trị (ẩn / hiện – máy chủ vẫn kiểm tra lại)
create or replace function public.admin_my_access()
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object('aal2', public.session_is_aal2(), 'users', public.has_admin_perm('users'), 'stats', public.has_admin_perm('stats'))
$$;

-- ---------------------------------------------------------------------
-- 10. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.admin_actions_guard(), public.quick_log_profile(uuid), public.quick_log_solo(), public.quick_log_room(),
  public.admin_log(text, uuid, jsonb, text), public.admin_reason_ok(text), public.admin_actions_list(int, bigint),
  public.admin_user_row(uuid), public.admin_users_search(text, int), public.admin_user_detail(uuid), public.admin_user_target(uuid),
  public.admin_user_lock(uuid, boolean, text), public.admin_user_rename(uuid, text, text), public.admin_user_rank_hide(uuid, boolean, text),
  public.admin_reports(text), public.admin_report_decide(uuid, text, text), public.admin_anomalies(int),
  public.admin_setting_meta(), public.admin_settings(), public.admin_setting_set(text, int, text), public.stats_period(date, text),
  public.admin_stats_overview(date, date, text), public.admin_stats_correct(date, date, text), public.admin_stats_progress(int),
  public.admin_stats_hardest(date, date, int, int), public.admin_my_access()
from public, anon, authenticated;

grant execute on function
  public.admin_actions_list(int, bigint), public.admin_users_search(text, int), public.admin_user_detail(uuid),
  public.admin_user_lock(uuid, boolean, text), public.admin_user_rename(uuid, text, text), public.admin_user_rank_hide(uuid, boolean, text),
  public.admin_reports(text), public.admin_report_decide(uuid, text, text), public.admin_anomalies(int),
  public.admin_settings(), public.admin_setting_set(text, int, text),
  public.admin_stats_overview(date, date, text), public.admin_stats_correct(date, date, text), public.admin_stats_progress(int),
  public.admin_stats_hardest(date, date, int, int), public.admin_my_access()
to authenticated;

commit;

select public.rank_refresh();

notify pgrst, 'reload schema';
