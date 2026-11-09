-- =====================================================================
-- 062 – PHÂN HỆ "HOẠT ĐỘNG" GĐ5 (quyết định của người dùng 10/11/2026):
--   * Bài học sinh gửi "Điểm nguy hiểm quanh trường em" – trang riêng /diem-nguy-hiem (lọc theo tỉnh). Học sinh gửi 1–4 ảnh +
--     mô tả + khu vực chung (tỉnh, xã/phường – KHÔNG toạ độ), có thể cho hiện tên trường. Vào hàng chờ duyệt; thầy cô / quản
--     trị đăng hoặc từ chối kèm lý do (hàm duyệt có sẵn ở 056). Học sinh xem trạng thái bài của mình.
--   * Học sinh được tải ảnh (nguồn 'student') cho bài gửi: ảnh đã làm mờ khuôn mặt trên máy (MediaPipe, không gửi ảnh ra
--     ngoài) – bản công khai mờ, bản gốc riêng tư chỉ quản trị xem.
--   * Yêu cầu gỡ ảnh: biểu mẫu công khai (Edge Function activity-media kiểm Cloudflare Turnstile rồi gọi hàm này bằng
--     service role); tên + email người gửi CHỈ quản trị xem; xử lý ở Hàng chờ duyệt (056).
--   * Huy hiệu "Phóng viên nhí": họ huy hiệu mới (nguồn 'reporter') – bậc 1/2/3 khi có 1/3/10 bài gửi được đăng.
-- SECURITY:
--   * Chỉ HỌC SINH được lưu điểm (can_save_scores: email xác minh, hồ sơ đủ, ≤ 16 tuổi phải có phụ huynh đồng ý) mới gửi
--     bài / tải ảnh bài gửi. Giới hạn: 20 ảnh / ngày, 3 bài / ngày, tối đa 5 bài đang chờ duyệt.
--   * Ảnh bài gửi chỉ công khai khi bài đã đăng (activity_media_public 060 đã tính bài gửi đã đăng).
--   * Chỉ trả biệt danh, tỉnh, xã, tên trường (khi em cho phép); không toạ độ, không email / họ tên / năm sinh.
-- Chạy SAU 061. Chạy lại nhiều lần được.
-- =====================================================================

begin;

alter table public.activity_takedowns drop constraint if exists activity_takedowns_content_type_check;
alter table public.activity_takedowns add constraint activity_takedowns_content_type_check
  check (content_type in ('album', 'post', 'media', 'submission', 'banner', 'page'));
create index if not exists activity_submissions_user_idx on public.activity_submissions (user_id, created_at desc);
create index if not exists activity_takedowns_ip_idx on public.activity_takedowns (ip_hash, created_at desc);

-- ---------------------------------------------------------------------
-- 1. Tải ảnh: thêm luồng học sinh (bài gửi)
-- ---------------------------------------------------------------------
create or replace function public.activity_is_student_reporter(p_user uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select p_user is not null
     and exists (select 1 from public.profiles p where p.id = p_user and p.role = 'student' and p.locked_at is null)
     and public.can_save_scores(p_user);
$$;

create or replace function public.activity_media_begin(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := (select auth.uid());
  v_manager boolean := public.activity_is_manager();
  v_school  uuid := public.activity_teacher_school();
  v_source  text := coalesce(p ->> 'source', 'staff');
  v_consent uuid := nullif(p ->> 'consent_id', '')::uuid;
  v_id      uuid;
begin
  if v_uid is null then raise exception 'not_allowed' using errcode = '42501'; end if;
  if v_source = 'student' then
    -- GĐ5: học sinh tải ảnh cho bài gửi – không gắn giấy đồng ý, không "ảnh có người" (ảnh đã làm mờ mặt trên máy)
    if not public.activity_is_student_reporter(v_uid) then raise exception 'not_eligible' using errcode = '42501'; end if;
    if (select count(*) from public.activity_media m where m.uploaded_by = v_uid and m.created_at > now() - interval '1 day') >= 20 then
      raise exception 'rate_limited' using errcode = '54000';
    end if;
    insert into public.activity_media (kind, source, uploaded_by, school_id, alt, caption, has_people, faces_blurred)
    values ('image', 'student', v_uid, (select pr.school_id from public.profiles pr where pr.id = v_uid),
            nullif(btrim(p ->> 'alt'), ''), null, false, coalesce((p ->> 'faces_blurred')::boolean, false))
    returning id into v_id;
    return v_id;
  end if;
  if not (v_manager or v_school is not null) then raise exception 'not_allowed' using errcode = '42501'; end if;
  -- ảnh minh hoạ lấy từ mạng: chỉ quản trị
  if v_source not in ('staff', 'sample') or (v_source = 'sample' and not v_manager) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  -- giáo viên chỉ gắn giấy đồng ý của trường mình
  if v_consent is not null and not v_manager
     and not exists (select 1 from public.activity_consents c where c.id = v_consent and c.school_id = v_school) then
    raise exception 'consent_not_found' using errcode = '23503';
  end if;
  -- chống tải dồn dập: tối đa 300 ảnh / giờ / tài khoản
  if (select count(*) from public.activity_media m where m.uploaded_by = v_uid and m.created_at > now() - interval '1 hour') >= 300 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  insert into public.activity_media (kind, source, uploaded_by, school_id, alt, caption, has_people, faces_blurred, consent_id,
                                     credit_author, credit_source, credit_license)
  values ('image', v_source, v_uid, case when v_manager then nullif(p ->> 'school_id', '')::uuid else v_school end,
          nullif(btrim(p ->> 'alt'), ''), nullif(btrim(p ->> 'caption'), ''), coalesce((p ->> 'has_people')::boolean, false),
          coalesce((p ->> 'faces_blurred')::boolean, false), v_consent,
          nullif(btrim(p ->> 'credit_author'), ''), nullif(btrim(p ->> 'credit_source'), ''), nullif(btrim(p ->> 'credit_license'), ''))
  returning id into v_id;
  return v_id;
end $$;

-- ---------------------------------------------------------------------
-- 2. Học sinh gửi bài
-- ---------------------------------------------------------------------
create or replace function public.activity_submission_create(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid   uuid := (select auth.uid());
  v_title text := btrim(coalesce(p ->> 'title', ''));
  v_desc  text := btrim(coalesce(p ->> 'description', ''));
  v_prov  smallint;
  v_ward  int;
  v_media uuid[];
  v_prob  text;
  v_id    uuid;
  i       int;
begin
  if not public.activity_is_student_reporter(v_uid) then raise exception 'not_eligible' using errcode = '42501'; end if;
  begin
    v_prov := (p ->> 'province_id')::smallint;
    v_ward := nullif(p ->> 'ward_id', '')::int;
    v_media := array(select (jsonb_array_elements_text(coalesce(p -> 'media_ids', '[]'::jsonb)))::uuid);
  exception when others then raise exception 'bad_submission' using errcode = '22023';
  end;
  if not public.contest_plain_ok(v_title, 3, 120) or not public.contest_prose_ok(v_desc, 10, 1500) then raise exception 'bad_submission' using errcode = '22023'; end if;
  v_prob := coalesce(public.activity_text_problem(v_title), public.activity_text_problem(v_desc));
  if v_prob is not null then raise exception '%', v_prob using errcode = '22023'; end if;
  if v_prov is null or not exists (select 1 from public.provinces x where x.id = v_prov) then raise exception 'bad_area' using errcode = '22023'; end if;
  if v_ward is not null and not exists (select 1 from public.wards w where w.id = v_ward and w.province_id = v_prov) then raise exception 'bad_area' using errcode = '22023'; end if;
  if cardinality(v_media) not between 1 and 4 or (select count(distinct x) from unnest(v_media) x) <> cardinality(v_media) then
    raise exception 'bad_media' using errcode = '22023';
  end if;
  -- ảnh: của chính em, nguồn học sinh, đã sẵn sàng, chưa thuộc bài gửi khác
  if (select count(*) from public.activity_media m where m.id = any (v_media) and m.uploaded_by = v_uid and m.source = 'student' and m.status = 'ready'
        and not exists (select 1 from public.activity_submission_media sm where sm.media_id = m.id)) <> cardinality(v_media) then
    raise exception 'bad_media' using errcode = '22023';
  end if;
  -- SECURITY: tối đa 3 bài / ngày, 5 bài đang chờ duyệt
  if (select count(*) from public.activity_submissions s where s.user_id = v_uid and s.created_at > now() - interval '1 day') >= 3
     or (select count(*) from public.activity_submissions s where s.user_id = v_uid and s.status = 'pending') >= 5 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  insert into public.activity_submissions (user_id, title, description, province_id, ward_id, school_id, show_school)
  values (v_uid, v_title, v_desc, v_prov, v_ward, (select pr.school_id from public.profiles pr where pr.id = v_uid),
          coalesce((p ->> 'show_school')::boolean, false))
  returning id into v_id;
  for i in 1 .. cardinality(v_media) loop
    insert into public.activity_submission_media (submission_id, media_id, ord) values (v_id, v_media[i], i - 1);
  end loop;
  return jsonb_build_object('id', v_id, 'status', 'pending');
end $$;

-- Bài của chính em (mọi trạng thái, kèm lý do từ chối)
create or replace function public.activity_my_submissions()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', s.id, 'title', s.title, 'description', s.description, 'status', s.status, 'reject_reason', s.reject_reason,
           'province', (select v.name from public.provinces v where v.id = s.province_id),
           'created_at', s.created_at, 'published_at', s.published_at,
           'media', (select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'keys', m.keys, 'width', m.width, 'height', m.height, 'blurhash', m.blurhash, 'alt', m.alt)
                                               order by sm.ord), '[]'::jsonb)
                     from public.activity_submission_media sm join public.activity_media m on m.id = sm.media_id where sm.submission_id = s.id))
         order by s.created_at desc), '[]'::jsonb)
  from public.activity_submissions s where s.user_id = (select auth.uid());
$$;

-- Xoá bài của chính em khi chưa đăng (đang chờ / bị từ chối)
create or replace function public.activity_submission_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.activity_submissions where id = p_id and user_id = (select auth.uid()) and status in ('pending', 'rejected');
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
end $$;

-- ---------------------------------------------------------------------
-- 3. Trang công khai /diem-nguy-hiem
-- ---------------------------------------------------------------------
create or replace function public.activity_public_submissions(p_filter jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_prov smallint;
  v_at   timestamptz;
  v_bid  uuid;
  v_lim  int := least(greatest(coalesce(nullif(p_filter ->> 'limit', '')::int, 12), 1), 24);
  v_rows jsonb := '[]'::jsonb;
  v_next jsonb;
  r      record;
  n      int := 0;
begin
  begin
    v_prov := nullif(p_filter ->> 'province', '')::smallint;
    v_at := nullif(p_filter ->> 'before_at', '')::timestamptz;
    v_bid := nullif(p_filter ->> 'before_id', '')::uuid;
  exception when others then raise exception 'bad_filter' using errcode = '22023';
  end;
  if (v_at is null) <> (v_bid is null) then raise exception 'bad_filter' using errcode = '22023'; end if;
  for r in
    select s.* from public.activity_submissions s
    where s.status = 'published' and s.published_at is not null
      and (v_prov is null or s.province_id = v_prov)
      and (v_at is null or (s.published_at, s.id) < (v_at, v_bid))
    order by s.published_at desc, s.id desc
    limit v_lim + 1
  loop
    n := n + 1;
    if n > v_lim then exit; end if;
    v_rows := v_rows || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
      'id', r.id, 'title', r.title, 'description', r.description, 'published_at', r.published_at,
      'nickname', (select p.display_name from public.profiles p where p.id = r.user_id),
      'avatar', (select p.avatar_id from public.profiles p where p.id = r.user_id),
      'province', (select v.name from public.provinces v where v.id = r.province_id),
      'ward', (select w.name from public.wards w where w.id = r.ward_id),
      'school', public.activity_pub_school(r.school_id, r.show_school),
      'media', (select coalesce(jsonb_agg(public.activity_pub_media(sm.media_id) order by sm.ord) filter (where public.activity_pub_media(sm.media_id) is not null), '[]'::jsonb)
                from public.activity_submission_media sm where sm.submission_id = r.id))));
    v_next := jsonb_build_object('before_at', r.published_at, 'before_id', r.id);
  end loop;
  return jsonb_build_object('items', v_rows, 'next', case when n > v_lim then v_next end,
    'provinces', (select coalesce(jsonb_agg(jsonb_build_object('id', v.id, 'name', v.name, 'count', x.n) order by v.id), '[]'::jsonb)
                  from (select s.province_id, count(*) n from public.activity_submissions s where s.status = 'published' group by s.province_id) x
                  join public.provinces v on v.id = x.province_id));
end $$;

-- ---------------------------------------------------------------------
-- 4. Yêu cầu gỡ ảnh (CHỈ service role gọi – Edge Function đã kiểm Turnstile)
-- ---------------------------------------------------------------------
create or replace function public.activity_takedown_create(p jsonb, p_ip_hash text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_url  text := btrim(coalesce(p ->> 'content_url', ''));
  v_path text;
  v_type text := 'page';
  v_cid  uuid;
  v_id   uuid;
  m      text[];
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then raise exception 'bad_request' using errcode = '22023'; end if;
  -- SECURITY: chống gửi dồn dập – 5 yêu cầu / giờ / máy gửi
  if (select count(*) from public.activity_takedowns t where t.ip_hash = p_ip_hash and t.created_at > now() - interval '1 hour') >= 5 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  -- nhận ra nội dung từ đường dẫn của web (để quản trị gỡ đúng chỗ)
  v_path := regexp_replace(v_url, '^https?://(www\.)?giaothonghocduong\.com', '');
  m := regexp_match(v_path, '^/hoat-dong/(bai-viet|video)/([a-z0-9-]+)');
  if m is not null then
    select x.id into v_cid from public.activity_posts x where x.slug = m[2];
    if v_cid is not null then v_type := 'post'; end if;
  end if;
  m := regexp_match(v_path, '^/hoat-dong/album/([a-z0-9-]+)');
  if m is not null then
    select x.id into v_cid from public.activity_albums x where x.slug = m[1];
    if v_cid is not null then v_type := 'album'; end if;
  end if;
  m := regexp_match(v_path, '^/diem-nguy-hiem.*[#?&]bai=([0-9a-f-]{36})');
  if m is not null and exists (select 1 from public.activity_submissions s where s.id = m[1]::uuid) then
    v_type := 'submission'; v_cid := m[1]::uuid;
  end if;
  insert into public.activity_takedowns (content_type, content_id, content_url, requester_name, requester_email, relation, reason, ip_hash)
  values (v_type, v_cid, nullif(left(v_url, 500), ''), btrim(p ->> 'name'), lower(btrim(p ->> 'email')),
          nullif(p ->> 'relation', ''), btrim(p ->> 'reason'), p_ip_hash)
  returning id into v_id;
  insert into public.admin_actions (actor_id, action, target_id, detail) values (null, 'activity.takedown.new', v_id, jsonb_build_object('type', v_type));
  return v_id;
end $$;

-- ---------------------------------------------------------------------
-- 5. Huy hiệu "Phóng viên nhí" (họ huy hiệu nguồn 'reporter')
-- ---------------------------------------------------------------------
alter table public.badge_families drop constraint if exists badge_families_source_check;
alter table public.badge_families add constraint badge_families_source_check check (source in ('tag', 'level', 'stage', 'kind', 'drill', 'reporter'));
alter table public.badge_topic_overrides drop constraint if exists badge_topic_overrides_source_check;
alter table public.badge_topic_overrides add constraint badge_topic_overrides_source_check check (source in ('tag', 'level', 'stage', 'kind', 'drill', 'reporter'));

create or replace function public.badge_family_defaults()
returns jsonb language sql immutable set search_path = '' as $$
  select $d$[
    {"source":"tag","sort":1,"name":"Kiến thức theo chủ đề","icon":"book","thresholds":[10,30,60],
     "certs":["Trả lời đúng {n} câu về {topic}","Trả lời đúng {n} câu về {topic}","Thông thạo {topic} – đúng {n} câu"]},
    {"source":"stage","sort":2,"name":"Tình huống trên đường","icon":"road","thresholds":[1,50,100],
     "certs":["Xử lý an toàn tình huống ở {topic}","Xử lý an toàn {n} tình huống ở {topic}","Xử lý an toàn mọi tình huống ở {topic}"]},
    {"source":"kind","sort":3,"name":"Thử thách máy tự sinh","icon":"signpost","thresholds":[10,30,60],
     "certs":["Làm đúng {n} câu {topic}","Làm đúng {n} câu {topic}","Cao thủ {topic} – đúng {n} câu"]},
    {"source":"level","sort":4,"name":"Màn chơi 3D","icon":"gamepad","thresholds":[50,75,90],
     "certs":["Đạt {n} điểm màn {topic}","Đạt {n} điểm màn {topic}","Xuất sắc màn {topic} – {n} điểm"]},
    {"source":"drill","sort":5,"name":"Sa hình A1","icon":"bike","thresholds":[1,3,95],
     "certs":["Hoàn thành bài {topic}","Hoàn thành bài {topic} {n} lần","Thi thật bài {topic} đạt {n} điểm"]},
    {"source":"reporter","sort":6,"name":"Phóng viên nhí","icon":"eye","thresholds":[1,3,10],
     "certs":["Có bài {topic} đầu tiên được đăng","Có {n} bài {topic} được đăng","Phóng viên nhí xuất sắc – {n} bài {topic} được đăng"]}
  ]$d$::jsonb
$$;

insert into public.badge_families (source, sort, name, icon, thresholds, certs)
select d ->> 'source', (d ->> 'sort')::smallint, d ->> 'name', d ->> 'icon',
       array(select jsonb_array_elements_text(d -> 'thresholds')::int), array(select jsonb_array_elements_text(d -> 'certs'))
  from jsonb_array_elements(public.badge_family_defaults()) d
 where d ->> 'source' = 'reporter'
on conflict (source) do nothing;

-- Danh sách chủ đề: như 053 + chủ đề "Điểm nguy hiểm quanh trường" của họ Phóng viên nhí
create or replace function public.badge_topic_list(p_all boolean default false)
returns table (source text, ref text, name text, base_name text, total int, hidden boolean, sort int, topic_icon text, default_icon text)
language sql stable set search_path = '' as $$
  with raw as (
    select 'tag'::text as source, t.slug as ref, t.label as base_name, null::int as total, t.sort_order::int as sort
      from public.contest_tags t where not t.is_area and not (t.slug = any (public.badge_skip_tags()))
    union all
    select 'level', l.id, l.title, null, l.sort_order::int from public.levels l where l.is_active
    union all
    select 'stage', c.stage, coalesce(public.badge_code_names() -> 'stage' ->> c.stage, c.stage), count(distinct c.situation_id)::int,
           (select o.n::int from jsonb_each(public.badge_code_names() -> 'stage') with ordinality o(k, v, n) where o.k = c.stage)
      from public.sit_choices c group by c.stage
    union all
    select 'kind', k.key, k.value ->> 'name', null, k.n::int from jsonb_each(public.badge_code_names() -> 'kind') with ordinality k(key, value, n)
    union all
    select 'drill', d.key, d.value #>> '{}', null, d.n::int from jsonb_each(public.badge_code_names() -> 'drill') with ordinality d(key, value, n)
    union all
    select 'reporter', 'diem-nguy-hiem', 'điểm nguy hiểm quanh trường', null, 1
  )
  select r.source, r.ref, coalesce(o.name, r.base_name), r.base_name, r.total, coalesce(o.hidden, false), coalesce(r.sort, 999),
         coalesce(o.icon, public.badge_topic_icons() ->> (r.source || ':' || r.ref), f.icon), coalesce(public.badge_topic_icons() ->> (r.source || ':' || r.ref), f.icon)
    from raw r
    join public.badge_families f on f.source = r.source and (f.enabled or p_all)
    left join public.badge_topic_overrides o on o.source = r.source and o.ref = r.ref
   where p_all or not coalesce(o.hidden, false)
$$;

-- Số đo: như 049 + số bài gửi được đăng
create or replace function public.badge_topic_values(p_user uuid)
returns table (source text, ref text, v1 int, v2 int) language sql stable set search_path = '' as $$
  select 'tag'::text, t.tag, count(distinct e.question_id)::int, null::int
    from public.quick_score_events e
    join public.contest_questions q on q.id = e.question_id
    cross join lateral unnest(q.tags) t(tag)
   where e.user_id = p_user and e.is_correct
   group by t.tag
  union all
  select 'level', a.level_id, max(a.score)::int, null from public.attempts a where a.user_id = p_user group by a.level_id
  union all
  select 'stage', c.stage, count(distinct r.situation_id)::int, null
    from public.sit_results r join public.sit_choices c on c.situation_id = r.situation_id and c.choice_id = r.choice_id
   where r.user_id = p_user and r.outcome = 'safe'
   group by c.stage
  union all
  select 'kind', k.key, (
           (select count(distinct l.question_id) from public.quick_answer_log l
             where l.user_id = p_user and l.is_correct and l.kind in (select jsonb_array_elements_text(k.value -> 'kinds')))
         + case when k.key = 'xe-nao-di-truoc' then
             (select count(distinct e.question_id) from public.quick_score_events e where e.user_id = p_user and e.is_correct and e.source = 'yield')
           else 0 end)::int, null
    from jsonb_each(public.badge_code_names() -> 'kind') k
  union all
  select 'drill', r.drill, (count(*) filter (where r.passed and r.completed and r.assist_level in ('luyen', 'thi')))::int,
         coalesce(max(r.score) filter (where r.completed and r.assist_level = 'thi'), 0)::int
    from public.sa_results r where r.user_id = p_user group by r.drill
  union all
  -- 062: Phóng viên nhí – số bài gửi được đăng
  select 'reporter', 'diem-nguy-hiem', count(*)::int, null
    from public.activity_submissions s where s.user_id = p_user and s.status = 'published'
$$;

-- ---------------------------------------------------------------------
-- 6. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function public.activity_is_student_reporter(uuid) from public, anon, authenticated;
revoke all on function public.activity_media_begin(jsonb) from public, anon, authenticated;
revoke all on function public.activity_submission_create(jsonb) from public, anon, authenticated;
revoke all on function public.activity_my_submissions() from public, anon, authenticated;
revoke all on function public.activity_submission_delete(uuid) from public, anon, authenticated;
revoke all on function public.activity_public_submissions(jsonb) from public, anon, authenticated;
revoke all on function public.activity_takedown_create(jsonb, text) from public, anon, authenticated;
revoke all on function public.badge_family_defaults(), public.badge_topic_list(boolean), public.badge_topic_values(uuid) from public, anon, authenticated;
grant execute on function public.activity_media_begin(jsonb) to authenticated;
grant execute on function public.activity_submission_create(jsonb) to authenticated;
grant execute on function public.activity_my_submissions() to authenticated;
grant execute on function public.activity_submission_delete(uuid) to authenticated;
grant execute on function public.activity_public_submissions(jsonb) to anon, authenticated, service_role;
grant execute on function public.activity_takedown_create(jsonb, text) to service_role;

commit;

notify pgrst, 'reload schema';
