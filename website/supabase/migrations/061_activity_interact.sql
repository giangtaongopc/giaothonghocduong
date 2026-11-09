-- =====================================================================
-- 061 – PHÂN HỆ "HOẠT ĐỘNG" GĐ4: TƯƠNG TÁC dưới bài viết (quyết định của người dùng 09/11/2026)
--   * Biểu cảm: Thích · Vỗ tay · Mũ bảo hiểm · Ngạc nhiên – mỗi người 1 biểu cảm / bài, đổi được; chỉ hiện tổng số.
--   * Bình luận: dưới 16 tuổi CHỈ chọn câu có sẵn (hiện ngay); từ 16 tuổi + thầy cô / quản trị viết tự do khi bài để chế độ
--     "viết tự do – duyệt trước" → lọc từ ngữ, chặn link / số điện thoại, vào hàng chờ duyệt. Trả lời tối đa 1 tầng.
--   * Báo cáo bình luận (3 báo cáo → tự ẩn chờ quản trị xem).
--   * Bình chọn "Bài viết hay nhất tháng": 1 phiếu / tài khoản / tháng (đổi được trong tháng), KHÔNG hiện số phiếu khi đang
--     bình chọn; kết quả chỉ xem được khi tháng đã qua.
--   * Câu hỏi nhanh trong bài: tài khoản được lưu điểm → câu đúng LẦN ĐẦU TRONG NGÀY được cộng điểm xếp hạng (vào
--     quick_score_events nguồn 'activity' → bảng xếp hạng, huy hiệu, trần điểm ngày dùng chung như mọi chế độ khác).
-- SECURITY:
--   * Ai được tương tác: tài khoản "được lưu điểm" (can_save_scores: email xác minh, hồ sơ đủ, học sinh ≤ 16 tuổi phải có
--     phụ huynh đồng ý) hoặc thầy cô / quản trị. Chưa đủ điều kiện → chỉ xem.
--   * Giới hạn tần suất theo tài khoản (không theo IP – trường dùng chung IP).
--   * Hàm công khai chỉ trả biệt danh + ảnh đại diện có sẵn; không email / họ tên / năm sinh.
-- Chạy SAU 060. Chạy lại nhiều lần được.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Bảng / ràng buộc
-- ---------------------------------------------------------------------
alter table public.activity_votes drop constraint if exists activity_votes_category_check;
alter table public.activity_votes add constraint activity_votes_category_check check (category in ('best_photo', 'best_submission', 'best_post'));
alter table public.activity_votes drop constraint if exists activity_votes_content_type_check;
alter table public.activity_votes add constraint activity_votes_content_type_check check (content_type in ('media', 'submission', 'post'));

alter table public.quick_score_events drop constraint if exists quick_score_events_source_check;
alter table public.quick_score_events add constraint quick_score_events_source_check
  check (source in ('solo', 'room', 'scenario', 'yield', 'activity'));

create index if not exists activity_reactions_content_idx on public.activity_reactions (content_type, content_id, kind);
create index if not exists activity_comments_content_idx on public.activity_comments (content_type, content_id, created_at);
create index if not exists activity_comments_user_idx on public.activity_comments (user_id, created_at desc);
create index if not exists activity_reports_user_idx on public.activity_reports (reporter_id, created_at desc);

-- ---------------------------------------------------------------------
-- 2. Điều kiện
-- ---------------------------------------------------------------------
create or replace function public.activity_is_staff(p_user uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (select 1 from public.profiles p where p.id = p_user and p.role in ('teacher', 'admin', 'super_admin') and p.locked_at is null);
$$;

-- Được thả biểu cảm / bình luận / bình chọn / báo cáo
create or replace function public.activity_can_interact(p_user uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select p_user is not null and (public.activity_is_staff(p_user) or public.can_save_scores(p_user));
$$;

-- Được viết bình luận tự do: thầy cô / quản trị, hoặc học sinh TRÊN ngưỡng tuổi phụ huynh (mặc định 16) – tính theo năm
-- sinh, chọn phía an toàn như needs_parent_consent (chưa khai năm sinh → không được)
create or replace function public.activity_can_free_comment(p_user uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select public.activity_is_staff(p_user)
      or exists (select 1 from public.profiles p where p.id = p_user and p.birth_year is not null
                   and public.vn_year() - p.birth_year > public.app_setting_int('parent_consent_age', 16));
$$;

-- Lọc chữ bình luận tự do: từ tục (cùng danh sách tên hiển thị – 002), link, email, số điện thoại (bảo vệ học sinh)
create or replace function public.activity_text_problem(p text)
returns text language sql immutable set search_path = '' as $$
  select case
    when lower(p) ~ '(địt|đụ|lồn|cặc|buồi|đéo|vcl|vkl|dcm|đcm|dmm|đmm|clgt|cmm|dkm|đkm|fuck|shit|bitch)'
      or lower(p) ~ '(^|[^[:alnum:]])(đm|dm|vl|cl|đĩ|cc)([^[:alnum:]]|$)' then 'bad_words'
    when lower(p) ~ '(https?://|www\.|[a-z0-9-]+\.(com|vn|net|org|io|me|ly)(/|[[:space:]]|$))' then 'no_links'
    when p ~ '[^[:space:]@]+@[^[:space:]@]+\.[a-z]{2,}' then 'no_contact'
    when regexp_replace(p, '[^0-9]', '', 'g') ~ '[0-9]{9,}' then 'no_contact'
  end;
$$;

-- Bài đã đăng cho phép tương tác?
create or replace function public.activity_post_open(p_id uuid)
returns text language sql security definer set search_path = '' stable as $$
  select p.comment_mode from public.activity_posts p where p.id = p_id and p.status = 'published';
$$;

-- ---------------------------------------------------------------------
-- 3. Biểu cảm
-- ---------------------------------------------------------------------
create or replace function public.activity_reactions_get(p_post uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'counts', coalesce((select jsonb_object_agg(k.kind, k.n) from (
                select r.kind, count(*) n from public.activity_reactions r
                where r.content_type = 'post' and r.content_id = p_post group by r.kind) k), '{}'::jsonb),
    'mine', (select r.kind from public.activity_reactions r
             where r.content_type = 'post' and r.content_id = p_post and r.user_id = (select auth.uid())))
  where public.activity_post_open(p_post) is not null;
$$;

-- p_kind null = bỏ biểu cảm
create or replace function public.activity_react(p_post uuid, p_kind text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid());
begin
  if not public.activity_can_interact(v_uid) then raise exception 'not_eligible' using errcode = '42501'; end if;
  if public.activity_post_open(p_post) is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if p_kind is not null and p_kind not in ('like', 'clap', 'helmet', 'wow') then raise exception 'bad_kind' using errcode = '22023'; end if;
  -- SECURITY: chống bấm liên tục bằng công cụ – tối đa 120 lần / giờ
  if (select count(*) from public.activity_reactions r where r.user_id = v_uid and r.created_at > now() - interval '1 hour') >= 120 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  if p_kind is null then
    delete from public.activity_reactions where user_id = v_uid and content_type = 'post' and content_id = p_post;
  else
    insert into public.activity_reactions (user_id, content_type, content_id, kind) values (v_uid, 'post', p_post, p_kind)
    on conflict (user_id, content_type, content_id) do update set kind = excluded.kind, created_at = now();
  end if;
  return public.activity_reactions_get(p_post);
end $$;

-- ---------------------------------------------------------------------
-- 4. Bình luận
-- ---------------------------------------------------------------------
create or replace function public.activity_comment_presets_list()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'body', c.body) order by c.sort, c.id), '[]'::jsonb)
  from public.activity_comment_presets c where c.active;
$$;

-- Bình luận của một bài: đang hiện + của chính mình đang chờ duyệt. Trả lời 1 tầng.
create or replace function public.activity_comments_list(p_post uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  with me as (select (select auth.uid()) uid),
  c as (
    select x.*, coalesce(pr.body, x.body) text_body, p.display_name nick, p.avatar_id avatar
    from public.activity_comments x
    join public.profiles p on p.id = x.user_id
    left join public.activity_comment_presets pr on pr.id = x.preset_id
    cross join me
    where x.content_type = 'post' and x.content_id = p_post
      and (x.status = 'visible' or (x.status = 'pending' and x.user_id = me.uid))
  )
  select jsonb_build_object(
    'mode', public.activity_post_open(p_post),
    'can_free', public.activity_can_free_comment((select uid from me)),
    'can_interact', public.activity_can_interact((select uid from me)),
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'nick', t.nick, 'avatar', t.avatar, 'body', t.text_body, 'preset', t.mode = 'preset', 'pending', t.status = 'pending',
        'mine', t.user_id = (select uid from me), 'at', t.created_at,
        'replies', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'nick', r.nick, 'avatar', r.avatar, 'body', r.text_body,
                                                                 'preset', r.mode = 'preset', 'pending', r.status = 'pending',
                                                                 'mine', r.user_id = (select uid from me), 'at', r.created_at) order by r.created_at)
                             from c r where r.parent_id = t.id), '[]'::jsonb)) order by t.created_at desc)
      from c t where t.parent_id is null), '[]'::jsonb))
  where public.activity_post_open(p_post) is not null;
$$;

create or replace function public.activity_comment_add(p_post uuid, p_preset text default null, p_body text default null, p_parent uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid  uuid := (select auth.uid());
  v_mode text := public.activity_post_open(p_post);
  v_body text := nullif(btrim(regexp_replace(coalesce(p_body, ''), '[[:space:]]+', ' ', 'g')), '');
  v_prob text;
  v_id   uuid;
  v_st   text;
begin
  if not public.activity_can_interact(v_uid) then raise exception 'not_eligible' using errcode = '42501'; end if;
  if v_mode is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if v_mode = 'off' then raise exception 'comments_off' using errcode = '42501'; end if;
  if (p_preset is null) = (v_body is null) then raise exception 'bad_comment' using errcode = '22023'; end if;
  -- trả lời: chỉ vào bình luận gốc đang hiện của cùng bài (tối đa 1 tầng – trigger 055 cũng chặn)
  if p_parent is not null and not exists (select 1 from public.activity_comments c where c.id = p_parent and c.content_type = 'post'
                                            and c.content_id = p_post and c.parent_id is null and c.status = 'visible') then
    raise exception 'bad_parent' using errcode = '22023';
  end if;
  -- SECURITY: giới hạn tần suất – 10 bình luận / 10 phút, 30 / ngày
  if (select count(*) from public.activity_comments c where c.user_id = v_uid and c.created_at > now() - interval '10 minutes') >= 10
     or (select count(*) from public.activity_comments c where c.user_id = v_uid and c.created_at > now() - interval '1 day') >= 30 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  if p_preset is not null then
    if not exists (select 1 from public.activity_comment_presets c where c.id = p_preset and c.active) then raise exception 'bad_preset' using errcode = '22023'; end if;
    insert into public.activity_comments (content_type, content_id, user_id, mode, preset_id, parent_id, status)
    values ('post', p_post, v_uid, 'preset', p_preset, p_parent, 'visible') returning id, status into v_id, v_st;
  else
    if v_mode <> 'moderated' then raise exception 'free_not_allowed' using errcode = '42501'; end if;
    if not public.activity_can_free_comment(v_uid) then raise exception 'free_not_allowed' using errcode = '42501'; end if;
    if char_length(v_body) not between 2 and 500 or v_body ~ '[<>]' then raise exception 'bad_comment' using errcode = '22023'; end if;
    v_prob := public.activity_text_problem(v_body);
    if v_prob is not null then raise exception '%', v_prob using errcode = '22023'; end if;
    -- tự do: luôn vào hàng chờ duyệt (kể cả thầy cô)
    insert into public.activity_comments (content_type, content_id, user_id, mode, body, parent_id, status)
    values ('post', p_post, v_uid, 'free', v_body, p_parent, 'pending') returning id, status into v_id, v_st;
  end if;
  return jsonb_build_object('id', v_id, 'status', v_st);
end $$;

-- Xoá bình luận của chính mình
create or replace function public.activity_comment_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.activity_comments where id = p_id and user_id = (select auth.uid());
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
end $$;

-- ---------------------------------------------------------------------
-- 5. Báo cáo bình luận (3 báo cáo của 3 người → tự ẩn, chờ quản trị xem ở Hàng chờ duyệt)
-- ---------------------------------------------------------------------
create or replace function public.activity_report_comment(p_id uuid, p_reason text, p_note text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid());
begin
  if not public.activity_can_interact(v_uid) then raise exception 'not_eligible' using errcode = '42501'; end if;
  if p_reason not in ('rude', 'personal_info', 'face_or_plate', 'spam', 'other') then raise exception 'bad_reason' using errcode = '22023'; end if;
  if not exists (select 1 from public.activity_comments c where c.id = p_id and c.status = 'visible' and c.user_id <> v_uid) then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  if (select count(*) from public.activity_reports r where r.reporter_id = v_uid and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  insert into public.activity_reports (reporter_id, content_type, content_id, reason, note)
  values (v_uid, 'comment', p_id, p_reason, nullif(btrim(p_note), ''))
  on conflict (reporter_id, content_type, content_id) do nothing;
  if (select count(*) from public.activity_reports r where r.content_type = 'comment' and r.content_id = p_id and r.status = 'open') >= 3 then
    update public.activity_comments set status = 'hidden', moderated_at = now() where id = p_id and status = 'visible';
    insert into public.admin_actions (actor_id, action, target_id, detail) values (null, 'activity.comment.auto_hide', p_id, jsonb_build_object('reports', 3));
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 6. Bình chọn "Bài viết hay nhất tháng" (tháng theo giờ Việt Nam)
-- ---------------------------------------------------------------------
create or replace function public.activity_vn_month(p timestamptz default now())
returns date language sql stable set search_path = '' as $$
  select date_trunc('month', (p at time zone 'Asia/Ho_Chi_Minh'))::date;
$$;

-- Trạng thái bình chọn của một bài: bài có được bình chọn tháng này không, mình đã chọn bài nào (KHÔNG có số phiếu)
create or replace function public.activity_vote_state(p_post uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'month', public.activity_vn_month(),
    'eligible', exists (select 1 from public.activity_posts p where p.id = p_post and p.status = 'published'
                          and public.activity_vn_month(p.published_at) = public.activity_vn_month()),
    'can_vote', public.activity_can_interact((select auth.uid())),
    'mine', (select v.content_id from public.activity_votes v where v.category = 'best_post' and v.month = public.activity_vn_month()
             and v.user_id = (select auth.uid())));
$$;

create or replace function public.activity_vote(p_post uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_month date := public.activity_vn_month();
begin
  if not public.activity_can_interact(v_uid) then raise exception 'not_eligible' using errcode = '42501'; end if;
  -- chỉ bài đăng trong tháng đang bình chọn
  if not exists (select 1 from public.activity_posts p where p.id = p_post and p.status = 'published' and public.activity_vn_month(p.published_at) = v_month) then
    raise exception 'not_votable' using errcode = '22023';
  end if;
  insert into public.activity_votes (category, month, user_id, content_type, content_id)
  values ('best_post', v_month, v_uid, 'post', p_post)
  on conflict (category, month, user_id) do update set content_id = excluded.content_id, created_at = now();
  return public.activity_vote_state(p_post);
end $$;

-- Kết quả: CHỈ các tháng đã qua (không hiện số phiếu trong lúc đang bình chọn – giảm chạy đua). 3 bài nhiều phiếu nhất.
create or replace function public.activity_vote_results(p_month date default null)
returns jsonb language sql security definer set search_path = '' stable as $$
  with m as (select coalesce(date_trunc('month', p_month)::date, (public.activity_vn_month() - interval '1 month')::date) as mon)
  select case when (select mon from m) >= public.activity_vn_month() then null else jsonb_build_object(
    'month', (select mon from m),
    'top', coalesce((select jsonb_agg(jsonb_build_object('rank', x.rk, 'votes', x.n, 'card', public.activity_pub_card(i)) order by x.rk, x.n desc)
                     from (select v.content_id, count(*) n, rank() over (order by count(*) desc) rk
                           from public.activity_votes v where v.category = 'best_post' and v.month = (select mon from m)
                           group by v.content_id) x
                     join lateral (select * from public.activity_pub_items() it where it.id = x.content_id) i on true
                     where x.rk <= 3), '[]'::jsonb)) end;
$$;

-- ---------------------------------------------------------------------
-- 7. Câu hỏi nhanh: chấm + cộng điểm (lần đầu ĐÚNG trong ngày của mỗi câu trong mỗi bài)
-- ---------------------------------------------------------------------
create or replace function public.activity_quiz_answer(p_slug text, p_question uuid, p_choice text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid  uuid := (select auth.uid());
  v_res  jsonb := public.activity_quiz_check(p_slug, p_question, p_choice);   -- kiểm câu đang nhúng trong bài đã đăng + chấm
  v_post uuid;
  v_pts  int := 0;
  v_ref  uuid;
  v_saved boolean := false;
  v_n    int;
begin
  if (v_res ->> 'correct')::boolean and v_uid is not null and public.can_save_scores(v_uid) then
    select p.id into v_post from public.activity_posts p where p.slug = p_slug and p.status = 'published';
    -- mã lượt = bài + ngày (giờ VN) → mỗi câu chỉ được điểm 1 lần / bài / ngày (khoá duy nhất user + lượt + câu)
    v_ref := md5('activity:' || v_post::text || ':' || public.vn_date(now())::text)::uuid;
    select q.max_points into v_pts from public.contest_questions q where q.id = p_question;
    insert into public.quick_score_events (user_id, source, ref_id, question_id, mode, is_correct, points)
    values (v_uid, 'activity', v_ref, p_question, 'post_quiz', true, greatest(coalesce(v_pts, 0), 0))
    on conflict on constraint quick_score_events_once do nothing;
    get diagnostics v_n = row_count;
    v_saved := v_n > 0;
    if not v_saved then v_pts := 0; end if;
  else
    v_pts := 0;
  end if;
  return v_res || jsonb_build_object('points', v_pts, 'saved', v_saved, 'signed_in', v_uid is not null);
end $$;

-- ---------------------------------------------------------------------
-- 8. Quyền gọi hàm
-- ---------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'activity_is_staff(uuid)', 'activity_can_interact(uuid)', 'activity_can_free_comment(uuid)', 'activity_text_problem(text)',
    'activity_post_open(uuid)', 'activity_reactions_get(uuid)', 'activity_react(uuid, text)', 'activity_comment_presets_list()',
    'activity_comments_list(uuid)', 'activity_comment_add(uuid, text, text, uuid)', 'activity_comment_delete(uuid)',
    'activity_report_comment(uuid, text, text)', 'activity_vn_month(timestamptz)', 'activity_vote_state(uuid)', 'activity_vote(uuid)',
    'activity_vote_results(date)', 'activity_quiz_answer(text, uuid, text)']
  loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  -- xem: khách cũng được (chỉ số tổng, biệt danh)
  foreach f in array array['activity_reactions_get(uuid)', 'activity_comment_presets_list()', 'activity_comments_list(uuid)',
                           'activity_vote_state(uuid)', 'activity_vote_results(date)', 'activity_quiz_answer(text, uuid, text)']
  loop
    execute format('grant execute on function public.%s to anon, authenticated, service_role', f);
  end loop;
  -- ghi: chỉ người đăng nhập (điều kiện thật kiểm bên trong)
  foreach f in array array['activity_react(uuid, text)', 'activity_comment_add(uuid, text, text, uuid)', 'activity_comment_delete(uuid)',
                           'activity_report_comment(uuid, text, text)', 'activity_vote(uuid)']
  loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

commit;

notify pgrst, 'reload schema';
