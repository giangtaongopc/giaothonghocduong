-- =====================================================================
-- 057 – PHÂN HỆ "HOẠT ĐỘNG" GĐ3: hàm đọc CÔNG KHAI cho trang /hoat-dong (lưới thẻ album / bài viết / video / bài học sinh
-- gửi, bộ lọc, tải dần theo con trỏ), trang album, trang bài viết, banner trang chủ + đầu trang Hoạt động, sitemap,
-- câu hỏi nhanh trong bài (kiểm đáp án ở máy chủ). Thêm loại bài "Video" (format) + thời lượng video.
--
-- SECURITY:
--   * Chỉ trả nội dung ĐÃ ĐĂNG; ảnh chỉ trả khi activity_media_public (sẵn sàng + đang nằm trong nội dung đã đăng + ảnh có
--     người phải có giấy đồng ý còn hiệu lực). Không trả email, họ tên thật, năm sinh: tác giả / người gửi chỉ là biệt danh
--     (profiles.display_name). Tên trường chỉ hiện khi nội dung bật "hiện tên trường".
--   * Không trả khoá bản gốc (original_key) – chỉ 3 cỡ webp công khai (sm / md / lg).
--   * Câu hỏi nhanh: không bao giờ trả đáp án cùng câu hỏi; activity_quiz_check chỉ nhận câu đang được nhúng trong một bài
--     ĐÃ ĐĂNG (không dò được đáp án các câu khác trong kho đề thi đấu). Chưa cộng điểm (GĐ4).
-- Chạy SAU 056. Chạy lại nhiều lần được.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Loại bài: Bài viết | Video (thẻ Video có ảnh bìa + nút phát + thời lượng)
-- ---------------------------------------------------------------------
alter table public.activity_posts add column if not exists format text not null default 'article';
alter table public.activity_posts drop constraint if exists activity_posts_format_check;
alter table public.activity_posts add constraint activity_posts_format_check check (format in ('article', 'video'));
-- mã video YouTube chính (máy chủ lấy từ khối video đầu tiên, không nhận từ máy người dùng)
alter table public.activity_posts add column if not exists video_id text;
alter table public.activity_posts drop constraint if exists activity_posts_video_id_check;
alter table public.activity_posts add constraint activity_posts_video_id_check check (video_id is null or video_id ~ '^[A-Za-z0-9_-]{11}$');
alter table public.activity_posts add column if not exists video_seconds int;
alter table public.activity_posts drop constraint if exists activity_posts_video_seconds_check;
alter table public.activity_posts add constraint activity_posts_video_seconds_check check (video_seconds is null or video_seconds between 1 and 36000);
alter table public.activity_posts drop constraint if exists activity_posts_video_needs_id;
alter table public.activity_posts add constraint activity_posts_video_needs_id check (format <> 'video' or video_id is not null);

-- chỉ mục cho lưới công khai (lọc trạng thái + thời gian đăng)
create index if not exists activity_posts_pub_idx on public.activity_posts (published_at desc, id desc) where status = 'published';
create index if not exists activity_albums_pub_idx on public.activity_albums (published_at desc, id desc) where status = 'published';
create index if not exists activity_submissions_pub_idx on public.activity_submissions (published_at desc, id desc) where status = 'published';
create index if not exists activity_banners_pub_idx on public.activity_banners (placement, priority desc) where status = 'published';

-- Mã video YouTube của khối video đầu tiên trong nội dung
create or replace function public.activity_doc_first_video(p_blocks jsonb)
returns text language sql immutable set search_path = '' as $$
  select n -> 'attrs' ->> 'embedId'
  from jsonb_path_query(coalesce(p_blocks, '[]'::jsonb), 'strict $.** ? (@.type == "activityVideo")') n
  where (n -> 'attrs' ->> 'embedId') ~ '^[A-Za-z0-9_-]{11}$'
  limit 1;
$$;

update public.activity_posts set video_id = public.activity_doc_first_video(blocks) where video_id is null;

-- Lưu bài: như 056 + loại bài (format) và thời lượng video
create or replace function public.activity_post_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_mgr    boolean := public.activity_is_manager();
  v_school uuid := public.activity_teacher_school();
  v_id     uuid := nullif(p ->> 'id', '')::uuid;
  v_blocks jsonb := coalesce(p -> 'blocks', '[]'::jsonb);
  v_err    text;
  v_media  uuid[];
  cur      public.activity_posts;
  v_slug   text := nullif(p ->> 'slug', '');
  v_tag    text;
  m        uuid;
  v_format text := coalesce(nullif(p ->> 'format', ''), 'article');
  v_secs   int := nullif(p ->> 'video_seconds', '')::int;
  v_video  text;
begin
  perform public.activity_require_author();
  v_err := public.activity_doc_check(v_blocks);
  if v_err is not null then raise exception '%', v_err using errcode = '22023'; end if;
  -- bài dạng Video: phải có ít nhất một khối video YouTube (khối đầu tiên là video chính của thẻ)
  if v_format not in ('article', 'video') then raise exception 'bad_format' using errcode = '22023'; end if;
  v_video := public.activity_doc_first_video(v_blocks);
  if v_format = 'video' and v_video is null then raise exception 'video_missing' using errcode = '22023'; end if;
  if v_format = 'article' then v_secs := null; end if;
  foreach m in array array[nullif(p ->> 'cover_id', '')::uuid, nullif(p ->> 'thumb_id', '')::uuid, nullif(p ->> 'share_image_id', '')::uuid] loop
    if m is not null and not public.activity_media_usable(m) then raise exception 'doc_invalid:image' using errcode = '22023'; end if;
  end loop;
  if nullif(p ->> 'category_id', '') is not null and not exists (select 1 from public.activity_categories c where c.id = (p ->> 'category_id')::uuid) then
    raise exception 'category_not_found' using errcode = '23503';
  end if;

  if v_id is not null then
    select * into cur from public.activity_posts x where x.id = v_id for update;
    if cur.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
    if not public.activity_scope_ok(cur.school_id) then raise exception 'not_allowed' using errcode = '42501'; end if;
    if not v_mgr and cur.status in ('published', 'scheduled', 'archived') then raise exception 'not_allowed' using errcode = '42501'; end if;
    -- hai người cùng sửa: bản đang mở đã cũ
    if (p ->> 'version') is not null and (p ->> 'version')::int <> cur.version then raise exception 'post_conflict' using errcode = '40001'; end if;
    update public.activity_posts set
      title = btrim(p ->> 'title'), slug = coalesce(v_slug, slug), summary = nullif(btrim(p ->> 'summary'), ''),
      blocks = v_blocks, category_id = nullif(p ->> 'category_id', '')::uuid,
      cover_id = nullif(p ->> 'cover_id', '')::uuid, thumb_id = nullif(p ->> 'thumb_id', '')::uuid, share_image_id = nullif(p ->> 'share_image_id', '')::uuid,
      comment_mode = coalesce(p ->> 'comment_mode', comment_mode),
      school_id = case when v_mgr then nullif(p ->> 'school_id', '')::uuid else school_id end,
      show_school = coalesce((p ->> 'show_school')::boolean, show_school),
      seo_title = nullif(btrim(p ->> 'seo_title'), ''), seo_description = nullif(btrim(p ->> 'seo_description'), ''),
      reading_min = public.activity_doc_minutes(v_blocks),
      format = v_format, video_id = v_video, video_seconds = v_secs, version = version + 1, updated_by = (select auth.uid()),
      status = case when not v_mgr then 'draft' else status end, reject_reason = case when not v_mgr then null else reject_reason end
    where id = v_id returning * into cur;
  else
    insert into public.activity_posts (slug, title, summary, blocks, category_id, cover_id, thumb_id, share_image_id, comment_mode, author_id,
                                       school_id, show_school, seo_title, seo_description, reading_min, format, video_id, video_seconds, created_by, updated_by)
    values (coalesce(v_slug, 'bai-' || left(replace(gen_random_uuid()::text, '-', ''), 10)), btrim(p ->> 'title'), nullif(btrim(p ->> 'summary'), ''), v_blocks, nullif(p ->> 'category_id', '')::uuid,
            nullif(p ->> 'cover_id', '')::uuid, nullif(p ->> 'thumb_id', '')::uuid, nullif(p ->> 'share_image_id', '')::uuid,
            coalesce(p ->> 'comment_mode', 'preset'), (select auth.uid()),
            case when v_mgr then nullif(p ->> 'school_id', '')::uuid else v_school end, coalesce((p ->> 'show_school')::boolean, false),
            nullif(btrim(p ->> 'seo_title'), ''), nullif(btrim(p ->> 'seo_description'), ''), public.activity_doc_minutes(v_blocks),
            v_format, v_video, v_secs, (select auth.uid()), (select auth.uid()))
    returning * into cur;
  end if;

  -- lịch sử sửa: mỗi lần lưu một bản
  insert into public.activity_post_revisions (post_id, version, title, summary, cover_id, blocks, edited_by, note)
  values (cur.id, cur.version, cur.title, cur.summary, cur.cover_id, cur.blocks, (select auth.uid()), nullif(btrim(p ->> 'note'), ''));
  -- ảnh dùng trong bài
  v_media := public.activity_doc_media(v_blocks);
  delete from public.activity_post_media where post_id = cur.id;
  insert into public.activity_post_media (post_id, media_id) select cur.id, x from unnest(v_media) x on conflict do nothing;
  -- nhãn
  delete from public.activity_content_tags where content_type = 'post' and content_id = cur.id;
  for v_tag in select jsonb_array_elements_text(coalesce(p -> 'tags', '[]'::jsonb)) loop
    insert into public.activity_content_tags (content_type, content_id, tag) values ('post', cur.id, v_tag) on conflict do nothing;
  end loop;
  -- đang đăng mà sửa: ảnh mới cũng phải đủ điều kiện đăng
  if cur.status in ('published', 'scheduled') then
    v_err := public.activity_media_publishable(v_media || array_remove(array[cur.cover_id, cur.thumb_id, cur.share_image_id], null));
    if v_err is not null then raise exception '%', v_err using errcode = '23514'; end if;
  end if;
  perform public.activity_log(case when v_id is null then 'post.create' else 'post.update' end, cur.id,
                              jsonb_build_object('version', cur.version, 'title', cur.title), nullif(btrim(p ->> 'note'), ''));
  return jsonb_build_object('id', cur.id, 'slug', cur.slug, 'version', cur.version, 'status', cur.status);
exception when unique_violation then raise exception 'slug_taken' using errcode = '23505';
end $$;

-- ---------------------------------------------------------------------
-- 2. Tiện ích đọc công khai
-- ---------------------------------------------------------------------
-- Một ảnh công khai (chỉ cột an toàn) hoặc null nếu ảnh chưa được phép hiện
create or replace function public.activity_pub_media(p_id uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case when public.activity_media_public(m.id) then jsonb_build_object(
    'id', m.id, 'keys', jsonb_strip_nulls(jsonb_build_object('sm', m.keys ->> 'sm', 'md', m.keys ->> 'md', 'lg', m.keys ->> 'lg')),
    'width', m.width, 'height', m.height, 'blurhash', m.blurhash, 'alt', m.alt, 'caption', m.caption, 'source', m.source,
    'credit_author', m.credit_author, 'credit_source', m.credit_source, 'credit_license', m.credit_license) end
  from public.activity_media m where m.id = p_id and m.kind = 'image';
$$;

-- Ảnh công khai của album theo thứ tự (n ảnh đầu; n = null → tất cả)
create or replace function public.activity_pub_album_items(p_album uuid, p_n int default null)
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(x.j order by x.ord, x.media_id), '[]'::jsonb) from (
    select i.ord, i.media_id, public.activity_pub_media(i.media_id) || jsonb_strip_nulls(jsonb_build_object('item_caption', i.caption)) j
    from public.activity_album_items i
    where i.album_id = p_album and public.activity_media_public(i.media_id)
    order by i.ord, i.media_id
    limit coalesce(p_n, 1000)
  ) x where x.j is not null;
$$;

create or replace function public.activity_pub_album_count(p_album uuid)
returns int language sql security definer set search_path = '' stable as $$
  select count(*)::int from public.activity_album_items i where i.album_id = p_album and public.activity_media_public(i.media_id);
$$;

create or replace function public.activity_pub_school(p_school uuid, p_show boolean)
returns text language sql security definer set search_path = '' stable as $$
  select s.name from public.schools s where p_show and s.id = p_school;
$$;

create or replace function public.activity_pub_tags(p_type text, p_id uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label) order by t.sort_order, t.label), '[]'::jsonb)
  from public.activity_content_tags c join public.activity_tags t on t.slug = c.tag
  where c.content_type = p_type and c.content_id = p_id;
$$;

-- Nội dung đã đăng (chung cho lưới, bài liên quan, sitemap): một dòng mỗi album / bài viết / video / bài học sinh gửi
create or replace function public.activity_pub_items()
returns table (kind text, id uuid, slug text, title text, summary text, published_at timestamptz, updated_at timestamptz,
               school_id uuid, show_school boolean, image_id uuid, category_id uuid, reading_min smallint, video_seconds int,
               user_id uuid, province_id smallint)
language sql security definer set search_path = '' stable as $$
  select 'album', a.id, a.slug, a.title, a.summary, a.published_at, a.updated_at, a.school_id, a.show_school,
         coalesce(a.cover_id, (select i.media_id from public.activity_album_items i where i.album_id = a.id and public.activity_media_public(i.media_id)
                               order by i.ord, i.media_id limit 1)),
         null::uuid, null::smallint, null::int, null::uuid, null::smallint
  from public.activity_albums a where a.status = 'published' and a.published_at is not null
  union all
  select case when po.format = 'video' then 'video' else 'post' end, po.id, po.slug, po.title, po.summary, po.published_at, po.updated_at,
         po.school_id, po.show_school, coalesce(po.thumb_id, po.cover_id), po.category_id, po.reading_min, po.video_seconds, null, null
  from public.activity_posts po where po.status = 'published' and po.published_at is not null
  union all
  select 'submission', s.id, null, s.title, left(s.description, 300), s.published_at, s.updated_at, s.school_id, s.show_school,
         (select sm.media_id from public.activity_submission_media sm where sm.submission_id = s.id order by sm.ord limit 1),
         null, null, null, s.user_id, s.province_id
  from public.activity_submissions s where s.status = 'published' and s.published_at is not null;
$$;

-- Thẻ hiển thị trong lưới
create or replace function public.activity_pub_card(r record)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  return jsonb_strip_nulls(jsonb_build_object(
    'kind', r.kind, 'id', r.id, 'slug', r.slug, 'title', r.title, 'summary', r.summary, 'published_at', r.published_at,
    'school', public.activity_pub_school(r.school_id, r.show_school),
    'image', case when r.image_id is not null then public.activity_pub_media(r.image_id) end,
    'reading_min', r.reading_min, 'video_seconds', r.video_seconds,
    'category', (select c.name from public.activity_categories c where c.id = r.category_id),
    'count', case when r.kind = 'album' then public.activity_pub_album_count(r.id) end,
    'thumbs', case when r.kind = 'album' then public.activity_pub_album_items(r.id, 4) end,
    'nickname', case when r.kind = 'submission' then (select p.display_name from public.profiles p where p.id = r.user_id) end,
    'province', case when r.kind = 'submission' then (select v.name from public.provinces v where v.id = r.province_id) end));
end $$;

-- ---------------------------------------------------------------------
-- 3. Lưới /hoat-dong: lọc theo loại, trường, tháng, ô tìm; tải dần theo con trỏ (published_at, id)
--   p = {kind: all|album|post|video|submission, school, month: "YYYY-MM", q, before_at, before_id, limit ≤ 24}
-- ---------------------------------------------------------------------
create or replace function public.activity_public_feed(p_filter jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_kind  text := coalesce(nullif(p_filter ->> 'kind', ''), 'all');
  v_month text := nullif(p_filter ->> 'month', '');
  v_q     text := left(nullif(btrim(p_filter ->> 'q'), ''), 80);
  v_lim   int := least(greatest(coalesce(nullif(p_filter ->> 'limit', '')::int, 12), 1), 24);
  v_school uuid;
  v_at    timestamptz;
  v_bid   uuid;
  v_from  timestamptz;
  v_to    timestamptz;
  v_like  text;
  v_rows  jsonb := '[]'::jsonb;
  v_next  jsonb;
  r       record;
  n       int := 0;
begin
  if v_kind not in ('all', 'album', 'post', 'video', 'submission') then raise exception 'bad_filter' using errcode = '22023'; end if;
  begin
    v_school := nullif(p_filter ->> 'school', '')::uuid;
    v_at := nullif(p_filter ->> 'before_at', '')::timestamptz;
    v_bid := nullif(p_filter ->> 'before_id', '')::uuid;
  exception when others then raise exception 'bad_filter' using errcode = '22023';
  end;
  if (v_at is null) <> (v_bid is null) then raise exception 'bad_filter' using errcode = '22023'; end if;
  if v_month is not null then
    if v_month !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then raise exception 'bad_filter' using errcode = '22023'; end if;
    v_from := ((v_month || '-01')::date)::timestamp at time zone 'Asia/Ho_Chi_Minh';
    v_to := (((v_month || '-01')::date + interval '1 month')::date)::timestamp at time zone 'Asia/Ho_Chi_Minh';
  end if;
  -- ô tìm: ký tự đặc biệt của LIKE coi như chữ thường
  if v_q is not null then v_like := '%' || replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_') || '%'; end if;

  for r in
    select * from public.activity_pub_items() x
    where (v_kind = 'all' or x.kind = v_kind)
      and (v_school is null or (x.school_id = v_school and x.show_school))
      and (v_from is null or (x.published_at >= v_from and x.published_at < v_to))
      and (v_like is null or x.title ilike v_like or coalesce(x.summary, '') ilike v_like)
      and (v_at is null or (x.published_at, x.id) < (v_at, v_bid))
    order by x.published_at desc, x.id desc
    limit v_lim + 1
  loop
    n := n + 1;
    if n > v_lim then exit; end if;
    v_rows := v_rows || jsonb_build_array(public.activity_pub_card(r));
    v_next := jsonb_build_object('before_at', r.published_at, 'before_id', r.id);
  end loop;
  return jsonb_build_object('items', v_rows, 'next', case when n > v_lim then v_next end);
end $$;

-- Lựa chọn cho bộ lọc: trường (chỉ trường có nội dung bật hiện tên), các tháng có nội dung
create or replace function public.activity_public_filters()
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'schools', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name)
                         from public.schools s where exists (select 1 from public.activity_pub_items() x where x.school_id = s.id and x.show_school)), '[]'::jsonb),
    'months', coalesce((select jsonb_agg(m order by m desc) from (
                          select distinct to_char(x.published_at at time zone 'Asia/Ho_Chi_Minh', 'YYYY-MM') m from public.activity_pub_items() x) mm), '[]'::jsonb));
$$;

-- ---------------------------------------------------------------------
-- 4. Trang bài viết / video
-- ---------------------------------------------------------------------
create or replace function public.activity_public_post(p_slug text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  po      public.activity_posts;
  v_media jsonb := '{}'::jsonb;
  v_albums jsonb := '{}'::jsonb;
  v_quiz  jsonb := '{}'::jsonb;
  m       uuid;
  a       record;
  q       record;
begin
  select * into po from public.activity_posts x where x.slug = p_slug and x.status = 'published';
  if po.id is null then return null; end if;
  foreach m in array public.activity_doc_media(po.blocks) || array_remove(array[po.cover_id, po.thumb_id, po.share_image_id], null) loop
    if public.activity_pub_media(m) is not null then v_media := v_media || jsonb_build_object(m::text, public.activity_pub_media(m)); end if;
  end loop;
  -- album nhúng trong bài (chỉ album đã đăng): 6 ảnh đầu + số ảnh
  for a in
    select al.id, al.slug, al.title from public.activity_albums al
    where al.status = 'published' and al.id::text in (
      select n -> 'attrs' ->> 'albumId' from jsonb_path_query(po.blocks, 'strict $.** ? (@.type == "activityAlbum")') n)
  loop
    v_albums := v_albums || jsonb_build_object(a.id::text, jsonb_build_object('slug', a.slug, 'title', a.title,
      'count', public.activity_pub_album_count(a.id), 'items', public.activity_pub_album_items(a.id, 6)));
  end loop;
  -- câu hỏi nhanh: đề + lựa chọn (KHÔNG có đáp án)
  for q in
    select cq.id, cq.prompt, cq.options, cm.kind media_kind, cm.path media_path, cm.width media_w, cm.height media_h, cm.title media_title
    from public.contest_questions cq
    -- hình / video của câu: chỉ tệp tĩnh trong website (public/contest/…) đã duyệt; tệp R2 cần link ký → bỏ qua ở trang công khai
    left join public.contest_media cm on cm.id = cq.media_id and cm.storage = 'bundle' and cm.status = 'approved'
    where cq.status = 'approved' and cq.basis <> '{}'::jsonb and cq.kind in ('situation', 'safety_image') and cq.answer ? 'choice'
      and cq.id::text in (select n -> 'attrs' ->> 'questionId' from jsonb_path_query(po.blocks, 'strict $.** ? (@.type == "activityQuiz")') n)
  loop
    v_quiz := v_quiz || jsonb_build_object(q.id::text, jsonb_strip_nulls(jsonb_build_object('prompt', q.prompt,
      'media', case when q.media_path is not null then jsonb_build_object('kind', q.media_kind, 'src', '/' || q.media_path, 'width', q.media_w,
                                                                          'height', q.media_h, 'title', q.media_title) end,
      'options', (select coalesce(jsonb_agg(jsonb_build_object('id', o ->> 'id', 'text', o ->> 'text')), '[]'::jsonb) from jsonb_array_elements(q.options) o))));
  end loop;
  return jsonb_strip_nulls(jsonb_build_object(
    'id', po.id, 'slug', po.slug, 'format', po.format, 'title', po.title, 'summary', po.summary, 'blocks', po.blocks,
    'cover_id', po.cover_id, 'thumb_id', po.thumb_id, 'share_image_id', po.share_image_id,
    'video_id', po.video_id, 'video_seconds', po.video_seconds, 'reading_min', po.reading_min,
    'published_at', po.published_at, 'updated_at', po.updated_at, 'comment_mode', po.comment_mode,
    'seo_title', po.seo_title, 'seo_description', po.seo_description,
    'author', public.activity_actor_name(po.author_id),
    'school', public.activity_pub_school(po.school_id, po.show_school),
    'category', (select jsonb_build_object('slug', c.slug, 'name', c.name) from public.activity_categories c where c.id = po.category_id),
    'tags', public.activity_pub_tags('post', po.id),
    'media', v_media, 'albums', v_albums, 'quizzes', v_quiz,
    -- bài liên quan: cùng danh mục trước, rồi bài mới nhất
    'related', coalesce((select jsonb_agg(public.activity_pub_card(x) order by x.same desc, x.published_at desc) from (
        select i.*, (i.category_id is not distinct from po.category_id and po.category_id is not null) same
        from public.activity_pub_items() i where i.kind in ('post', 'video') and i.id <> po.id
        order by same desc, i.published_at desc limit 3) x), '[]'::jsonb)));
end $$;

-- ---------------------------------------------------------------------
-- 5. Trang album
-- ---------------------------------------------------------------------
create or replace function public.activity_public_album(p_slug text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare al public.activity_albums;
begin
  select * into al from public.activity_albums x where x.slug = p_slug and x.status = 'published';
  if al.id is null then return null; end if;
  return jsonb_strip_nulls(jsonb_build_object(
    'id', al.id, 'slug', al.slug, 'title', al.title, 'summary', al.summary, 'event_date', al.event_date,
    'published_at', al.published_at, 'updated_at', al.updated_at,
    'school', public.activity_pub_school(al.school_id, al.show_school),
    'cover', case when al.cover_id is not null then public.activity_pub_media(al.cover_id) end,
    'items', public.activity_pub_album_items(al.id, null),
    'tags', public.activity_pub_tags('album', al.id),
    'related', coalesce((select jsonb_agg(public.activity_pub_card(x) order by x.published_at desc) from (
        select i.* from public.activity_pub_items() i where i.kind = 'album' and i.id <> al.id order by i.published_at desc limit 3) x), '[]'::jsonb)));
end $$;

-- ---------------------------------------------------------------------
-- 6. Banner (đang trong lịch hiển thị), sitemap
-- ---------------------------------------------------------------------
create or replace function public.activity_public_banners(p_placement text)
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
           'id', b.id, 'title', b.title, 'subtitle', b.subtitle, 'cta_label', b.cta_label, 'cta_href', b.cta_href,
           'desktop', public.activity_pub_media(b.image_desktop_id), 'mobile', public.activity_pub_media(b.image_mobile_id)))
         order by b.priority desc, b.starts_at desc nulls last, b.created_at desc), '[]'::jsonb)
  from (select * from public.activity_banners x
        where x.placement = p_placement and x.status = 'published'
          and (x.starts_at is null or x.starts_at <= now()) and (x.ends_at is null or x.ends_at > now())
          and public.activity_pub_media(x.image_desktop_id) is not null
        order by x.priority desc limit 6) b;
$$;

create or replace function public.activity_public_sitemap()
returns table (path text, lastmod timestamptz)
language sql security definer set search_path = '' stable as $$
  select case x.kind when 'album' then '/hoat-dong/album/' when 'video' then '/hoat-dong/video/' else '/hoat-dong/bai-viet/' end || x.slug,
         greatest(x.published_at, x.updated_at)
  from public.activity_pub_items() x where x.kind in ('album', 'post', 'video')
  order by 2 desc limit 5000;
$$;

-- ---------------------------------------------------------------------
-- 7. Câu hỏi nhanh trong bài: kiểm đáp án ở máy chủ (chưa cộng điểm – GĐ4 thêm điểm theo luật chống cày)
-- ---------------------------------------------------------------------
create or replace function public.activity_quiz_check(p_slug text, p_question uuid, p_choice text)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare q public.contest_questions;
begin
  if p_choice is null or p_choice !~ '^[a-z0-9_-]{1,8}$' then raise exception 'bad_choice' using errcode = '22023'; end if;
  -- SECURITY: chỉ câu đang nhúng trong bài ĐÃ ĐĂNG có đường dẫn này
  if not exists (
    select 1 from public.activity_posts po where po.slug = p_slug and po.status = 'published'
      and jsonb_path_exists(po.blocks, 'strict $.** ? (@.type == "activityQuiz" && @.attrs.questionId == $q)', jsonb_build_object('q', p_question::text))) then
    raise exception 'not_found' using errcode = 'P0002';
  end if;
  select * into q from public.contest_questions x
  where x.id = p_question and x.status = 'approved' and x.basis <> '{}'::jsonb and x.kind in ('situation', 'safety_image') and x.answer ? 'choice';
  if q.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  return jsonb_strip_nulls(jsonb_build_object('correct', (q.answer ->> 'choice') = p_choice, 'answer', q.answer ->> 'choice', 'explanation', q.explanation));
end $$;

-- ---------------------------------------------------------------------
-- 8. Quyền gọi hàm
-- ---------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'activity_doc_first_video(jsonb)', 'activity_post_save(jsonb)', 'activity_pub_media(uuid)', 'activity_pub_album_items(uuid, int)',
    'activity_pub_album_count(uuid)', 'activity_pub_school(uuid, boolean)', 'activity_pub_tags(text, uuid)', 'activity_pub_items()',
    'activity_pub_card(record)', 'activity_public_feed(jsonb)', 'activity_public_filters()', 'activity_public_post(text)',
    'activity_public_album(text)', 'activity_public_banners(text)', 'activity_public_sitemap()', 'activity_quiz_check(text, uuid, text)']
  loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  -- trang công khai: khách xem được (chỉ nội dung đã đăng, cột an toàn)
  foreach f in array array[
    'activity_public_feed(jsonb)', 'activity_public_filters()', 'activity_public_post(text)', 'activity_public_album(text)',
    'activity_public_banners(text)', 'activity_public_sitemap()', 'activity_quiz_check(text, uuid, text)']
  loop
    execute format('grant execute on function public.%s to anon, authenticated, service_role', f);
  end loop;
end $$;
grant execute on function public.activity_post_save(jsonb) to authenticated;

commit;

notify pgrst, 'reload schema';
