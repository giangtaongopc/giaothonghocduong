-- =====================================================================
-- 056 – PHÂN HỆ "HOẠT ĐỘNG" GĐ2: hàm cho trang quản trị (người dùng yêu cầu 09/11/2026: soạn bài kiểu WordPress – danh mục
-- thêm / sửa / xoá, tiêu đề, nội dung có định dạng, ảnh đại diện + ảnh bìa, lưu nháp / xem trước / đăng / hẹn giờ, lịch sử
-- sửa bài) + album, banner, giấy đồng ý, hàng chờ duyệt, nhật ký.
--
-- Nội dung bài viết lưu dạng KHỐI (JSON của trình soạn thảo, không phải HTML): hàm activity_doc_check chỉ nhận đúng các loại
-- khối / định dạng trong danh sách (đoạn văn, tiêu đề 2–4, danh sách, trích dẫn, đường kẻ, ảnh từ thư viện, video YouTube,
-- album, câu hỏi nhanh đã duyệt có căn cứ, nút dẫn nội bộ; đậm / nghiêng / gạch chân / gạch ngang / liên kết). Liên kết ngoài
-- chỉ tới tên miền trong app_settings.activity_link_domains.
--
-- SECURITY:
--   * Mọi hàm ghi kiểm quyền ở máy chủ: quản trị = quyền "activity" + đăng nhập 2 lớp (activity_is_manager); giáo viên chỉ làm
--     việc với nội dung TRƯỜNG MÌNH, bài / album của giáo viên vào trạng thái chờ duyệt (không tự đăng được).
--   * Đăng bài / album: mọi ảnh phải sẵn sàng; ảnh có người phải có giấy đồng ý còn hiệu lực (Luật 91/2025 Đ16, Đ24 k2).
--   * Mọi thao tác ghi nhật ký admin_actions ("activity.*").
-- Chạy SAU 055. Chạy lại nhiều lần được.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Danh mục bài viết + ảnh đại diện (ảnh vuông / ngang nhỏ trên thẻ bài) + tên miền cho phép trong liên kết
-- ---------------------------------------------------------------------
create table if not exists public.activity_categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 2 and 60),
  name        text not null check (public.contest_plain_ok(name, 2, 60)),
  description text check (description is null or public.contest_plain_ok(description, 1, 300)),
  sort        smallint not null default 0 check (sort between -999 and 999),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.activity_categories enable row level security;
revoke all on public.activity_categories from anon, authenticated;
grant select, insert, update, delete on public.activity_categories to service_role;
drop trigger if exists activity_categories_touch on public.activity_categories;
create trigger activity_categories_touch before update on public.activity_categories for each row execute function public.activity_touch();

alter table public.activity_posts add column if not exists category_id uuid references public.activity_categories(id) on delete set null;
-- ảnh đại diện (thẻ bài trong danh sách); cover_id = ảnh bìa (dải ngang đầu bài)
alter table public.activity_posts add column if not exists thumb_id uuid references public.activity_media(id) on delete set null;
create index if not exists activity_posts_category_idx on public.activity_posts (category_id, status, published_at desc);

insert into public.activity_categories (slug, name, description, sort) values
  ('tin-hoat-dong', 'Tin hoạt động', 'Tin các buổi trải nghiệm, ngoại khoá, thi đấu', 1),
  ('cau-chuyen-hoc-sinh', 'Câu chuyện học sinh', 'Học sinh kể về đường đến trường', 2),
  ('goc-thay-co', 'Góc thầy cô', 'Thầy cô chia sẻ cách dạy an toàn giao thông', 3)
on conflict (slug) do nothing;

insert into public.app_settings (key, value) values
  ('activity_link_domains', '["giaothonghocduong.com","vbpl.vn","chinhphu.vn","baochinhphu.vn","csgt.vn","moet.gov.vn","bocongan.gov.vn"]'::jsonb)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- 2. Tiện ích
-- ---------------------------------------------------------------------
create or replace function public.activity_actor_name(p_id uuid)
returns text language sql security definer set search_path = '' stable as $$
  select p.display_name from public.profiles p where p.id = p_id;
$$;

create or replace function public.activity_log(p_action text, p_target uuid, p_detail jsonb default '{}'::jsonb, p_reason text default null)
returns void language sql security definer set search_path = '' as $$
  insert into public.admin_actions (actor_id, action, target_id, detail, reason)
  values ((select auth.uid()), 'activity.' || p_action, p_target, coalesce(p_detail, '{}'::jsonb), p_reason);
$$;

-- Quyền với nội dung của một trường: quản trị mọi trường; giáo viên chỉ trường mình
create or replace function public.activity_scope_ok(p_school uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select public.activity_is_manager() or (public.activity_teacher_school() is not null and public.activity_teacher_school() = p_school);
$$;

create or replace function public.activity_require_author()
returns void language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.activity_can_author() then raise exception 'not_allowed' using errcode = '42501'; end if;
end $$;

create or replace function public.activity_require_manager()
returns void language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['activity']);
end $$;

-- Người gọi dùng được ảnh này trong bài / album của mình không (quản trị: mọi ảnh; giáo viên: ảnh trường mình, ảnh mình tải, ảnh minh hoạ)
create or replace function public.activity_media_usable(p_id uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.activity_media m
    where m.id = p_id and m.status in ('processing', 'ready')
      and (public.activity_is_manager() or m.uploaded_by = (select auth.uid()) or m.source = 'sample'
           or (m.school_id is not null and m.school_id = public.activity_teacher_school())));
$$;

-- Liên kết hợp lệ: đường dẫn nội bộ, hoặc https tới tên miền (hoặc tên miền con) trong danh sách cho phép
create or replace function public.activity_href_ok(p_href text)
returns boolean language plpgsql security definer set search_path = '' stable as $$
declare v_host text;
begin
  if p_href is null or char_length(p_href) > 500 then return false; end if;
  if p_href ~ '^/[A-Za-z0-9/_.#?=&%-]*$' and p_href !~ '^//' then return true; end if;
  v_host := lower(substring(p_href from '^https://([A-Za-z0-9.-]+)(?:[/?#]|$)'));
  if v_host is null or p_href ~ '[[:space:]<>"]' then return false; end if;
  return exists (
    select 1 from public.app_settings s, jsonb_array_elements_text(s.value) d
    where s.key = 'activity_link_domains' and (v_host = lower(d) or v_host like '%.' || lower(d)));
end $$;

-- ---------------------------------------------------------------------
-- 3. Kiểm tra nội dung bài viết (JSON khối của trình soạn thảo)
--    Trả null nếu hợp lệ, hoặc mã lỗi "doc_invalid:<lý do>". Ghi danh sách ảnh dùng trong bài vào biến tạm qua activity_doc_media.
-- ---------------------------------------------------------------------
create or replace function public.activity_doc_node(n jsonb, depth int)
returns text language plpgsql security definer set search_path = '' stable as $$
declare
  t text := n ->> 'type';
  a jsonb := coalesce(n -> 'attrs', '{}'::jsonb);
  c jsonb;
  m jsonb;
  r text;
begin
  if depth > 12 then return 'depth'; end if;
  if jsonb_typeof(n) <> 'object' then return 'node'; end if;
  if t = 'text' then
    if jsonb_typeof(n -> 'text') <> 'string' or char_length(n ->> 'text') > 5000 or (n ->> 'text') ~ '[\x01-\x08\x0b\x0c\x0e-\x1f]' then return 'text'; end if;
    for m in select * from jsonb_array_elements(coalesce(n -> 'marks', '[]'::jsonb)) loop
      if m ->> 'type' not in ('bold', 'italic', 'underline', 'strike', 'link') then return 'mark:' || coalesce(m ->> 'type', '?'); end if;
      if m ->> 'type' = 'link' and not public.activity_href_ok(m -> 'attrs' ->> 'href') then return 'link'; end if;
    end loop;
    return null;
  end if;
  if t in ('paragraph', 'heading') then
    if coalesce(a ->> 'textAlign', 'left') not in ('left', 'center', 'right', 'justify') then return 'align'; end if;
    if t = 'heading' and coalesce((a ->> 'level')::int, 0) not between 2 and 4 then return 'heading'; end if;
  elsif t = 'activityImage' then
    if coalesce(a ->> 'mediaId', '') !~ '^[0-9a-f-]{36}$' or not public.activity_media_usable((a ->> 'mediaId')::uuid) then return 'image'; end if;
    if a ->> 'caption' is not null and not public.contest_plain_ok(a ->> 'caption', 1, 300) then return 'caption'; end if;
    if coalesce(a ->> 'size', 'wide') not in ('wide', 'full', 'small') then return 'image_size'; end if;
    return null;
  elsif t = 'activityVideo' then
    if coalesce(a ->> 'embedId', '') !~ '^[A-Za-z0-9_-]{11}$' then return 'video'; end if;
    if a ->> 'caption' is not null and not public.contest_plain_ok(a ->> 'caption', 1, 300) then return 'caption'; end if;
    return null;
  elsif t = 'activityAlbum' then
    if coalesce(a ->> 'albumId', '') !~ '^[0-9a-f-]{36}$' or not exists (select 1 from public.activity_albums x where x.id = (a ->> 'albumId')::uuid) then return 'album'; end if;
    return null;
  elsif t = 'activityQuiz' then
    -- câu hỏi nhanh: CHỈ câu đã duyệt và có căn cứ
    if coalesce(a ->> 'questionId', '') !~ '^[0-9a-f-]{36}$' or not exists (
         select 1 from public.contest_questions q where q.id = (a ->> 'questionId')::uuid and q.status = 'approved' and q.basis <> '{}'::jsonb) then
      return 'quiz';
    end if;
    return null;
  elsif t = 'activityCta' then
    if not public.contest_plain_ok(a ->> 'label', 2, 60) or coalesce(a ->> 'href', '') !~ '^/[A-Za-z0-9/_.#?=&%-]*$' or (a ->> 'href') ~ '^//' then return 'cta'; end if;
    return null;
  elsif t in ('horizontalRule', 'hardBreak') then
    return null;
  elsif t not in ('bulletList', 'orderedList', 'listItem', 'blockquote') then
    return 'node:' || coalesce(t, '?');
  end if;
  for c in select * from jsonb_array_elements(coalesce(n -> 'content', '[]'::jsonb)) loop
    r := public.activity_doc_node(c, depth + 1);
    if r is not null then return r; end if;
  end loop;
  return null;
end $$;

create or replace function public.activity_doc_check(p_blocks jsonb)
returns text language plpgsql security definer set search_path = '' stable as $$
declare b jsonb; r text;
begin
  if jsonb_typeof(p_blocks) <> 'array' then return 'doc_invalid:array'; end if;
  if jsonb_array_length(p_blocks) > 600 or pg_column_size(p_blocks) > 200000 then return 'doc_invalid:size'; end if;
  for b in select * from jsonb_array_elements(p_blocks) loop
    r := public.activity_doc_node(b, 0);
    if r is not null then return 'doc_invalid:' || r; end if;
  end loop;
  return null;
end $$;

-- Mã các ảnh dùng trong nội dung
create or replace function public.activity_doc_media(p_blocks jsonb)
returns uuid[] language sql immutable set search_path = '' as $$
  select coalesce(array_agg(distinct (v ->> 'mediaId')::uuid), '{}')
  from jsonb_path_query(p_blocks, 'strict $.**') v
  where jsonb_typeof(v) = 'object' and v ->> 'mediaId' ~ '^[0-9a-f-]{36}$';
$$;

-- Số phút đọc (≈ 200 chữ / phút)
create or replace function public.activity_doc_minutes(p_blocks jsonb)
returns smallint language sql immutable set search_path = '' as $$
  select greatest(1, least(120, ceil(coalesce(sum(array_length(regexp_split_to_array(btrim(v #>> '{}'), '\s+'), 1)), 0) / 200.0)))::smallint
  from jsonb_path_query(p_blocks, 'strict $.**.text') v
  where jsonb_typeof(v) = 'string' and btrim(v #>> '{}') <> '';
$$;

-- Ảnh dùng được để ĐĂNG: sẵn sàng; có người thì phải có giấy đồng ý còn hiệu lực
create or replace function public.activity_media_publishable(p_ids uuid[])
returns text language sql security definer set search_path = '' stable as $$
  select case
    when exists (select 1 from unnest(p_ids) i left join public.activity_media m on m.id = i where m.id is null or m.status <> 'ready') then 'media_not_ready'
    when exists (select 1 from public.activity_media m where m.id = any (p_ids) and m.has_people
                 and (m.consent_id is null or not public.activity_consent_valid(m.consent_id))) then 'consent_required'
    else null end;
$$;

-- ---------------------------------------------------------------------
-- 4. Dữ liệu cho trang soạn: quyền, danh mục, nhãn, giấy đồng ý dùng được, câu hỏi nhanh
-- ---------------------------------------------------------------------
create or replace function public.activity_admin_bootstrap()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_mgr boolean := public.activity_is_manager(); v_school uuid := public.activity_teacher_school();
begin
  perform public.activity_require_author();
  return jsonb_build_object(
    'is_manager', v_mgr,
    'school_id', v_school,
    'school_name', (select s.name from public.schools s where s.id = v_school),
    'categories', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'slug', c.slug, 'name', c.name, 'description', c.description, 'sort', c.sort,
                                    'posts', (select count(*) from public.activity_posts p where p.category_id = c.id)) order by c.sort, c.name)
                            from public.activity_categories c), '[]'::jsonb),
    'tags', coalesce((select jsonb_agg(jsonb_build_object('slug', t.slug, 'label', t.label) order by t.sort_order, t.label) from public.activity_tags t), '[]'::jsonb),
    -- giấy đồng ý để gắn vào ảnh / album (chỉ thông tin cần chọn, không minh chứng)
    'consents', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'event_name', c.event_name, 'school_id', c.school_id,
                                    'school_name', (select s.name from public.schools s where s.id = c.school_id),
                                    'valid', public.activity_consent_valid(c.id), 'granted_on', c.granted_on, 'valid_until', c.valid_until) order by c.granted_on desc)
                          from public.activity_consents c where v_mgr or c.school_id = v_school), '[]'::jsonb),
    'schools', case when v_mgr then coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name) order by s.name) from public.schools s), '[]'::jsonb) else '[]'::jsonb end
  );
end $$;

-- Câu hỏi nhanh để chèn vào bài: chỉ câu đã duyệt, có căn cứ
create or replace function public.activity_quiz_search(p_q text default null)
returns table (id uuid, part smallint, kind text, prompt text, options jsonb)
language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.activity_require_author();
  return query
    select q.id, q.part, q.kind, q.prompt, q.options from public.contest_questions q
    where q.status = 'approved' and q.basis <> '{}'::jsonb and q.kind in ('situation', 'safety_image')
      and (coalesce(p_q, '') = '' or q.prompt ilike '%' || p_q || '%')
    order by q.updated_at desc limit 30;
end $$;

-- ---------------------------------------------------------------------
-- 5. Danh mục & nhãn (chỉ quản trị)
-- ---------------------------------------------------------------------
create or replace function public.activity_category_save(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p ->> 'id', '')::uuid;
begin
  perform public.activity_require_manager();
  if v_id is null then
    insert into public.activity_categories (slug, name, description, sort)
    values (p ->> 'slug', btrim(p ->> 'name'), nullif(btrim(p ->> 'description'), ''), coalesce((p ->> 'sort')::smallint, 0))
    returning id into v_id;
    perform public.activity_log('category.create', v_id, jsonb_build_object('name', p ->> 'name'));
  else
    update public.activity_categories set slug = p ->> 'slug', name = btrim(p ->> 'name'), description = nullif(btrim(p ->> 'description'), ''),
           sort = coalesce((p ->> 'sort')::smallint, sort) where id = v_id;
    if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
    perform public.activity_log('category.update', v_id, jsonb_build_object('name', p ->> 'name'));
  end if;
  return v_id;
exception when unique_violation then raise exception 'slug_taken' using errcode = '23505';
end $$;

-- Xoá danh mục: bài trong danh mục chuyển về "chưa phân loại"
create or replace function public.activity_category_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_name text;
begin
  perform public.activity_require_manager();
  delete from public.activity_categories where id = p_id returning name into v_name;
  if v_name is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  perform public.activity_log('category.delete', p_id, jsonb_build_object('name', v_name));
end $$;

create or replace function public.activity_tag_save(p_slug text, p_label text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.activity_require_manager();
  insert into public.activity_tags (slug, label) values (p_slug, btrim(p_label))
  on conflict (slug) do update set label = excluded.label;
  perform public.activity_log('tag.save', null, jsonb_build_object('slug', p_slug, 'label', p_label));
end $$;

create or replace function public.activity_tag_delete(p_slug text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.activity_require_manager();
  delete from public.activity_tags where slug = p_slug;
  perform public.activity_log('tag.delete', null, jsonb_build_object('slug', p_slug));
end $$;

-- ---------------------------------------------------------------------
-- 6. Thư viện ảnh
-- ---------------------------------------------------------------------
create or replace function public.activity_media_list(p_q text default null, p_before timestamptz default null, p_limit int default 60)
returns table (id uuid, kind text, status text, source text, keys jsonb, width int, height int, blurhash text, alt text, caption text,
               has_people boolean, consent_id uuid, credit_author text, credit_source text, credit_license text,
               uploader text, school_id uuid, used int, created_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
declare v_mgr boolean := public.activity_is_manager(); v_school uuid := public.activity_teacher_school(); v_uid uuid := (select auth.uid());
begin
  perform public.activity_require_author();
  return query
    select m.id, m.kind, m.status, m.source, m.keys, m.width, m.height, m.blurhash, m.alt, m.caption, m.has_people, m.consent_id,
           m.credit_author, m.credit_source, m.credit_license, public.activity_actor_name(m.uploaded_by), m.school_id,
           ((select count(*) from public.activity_album_items i where i.media_id = m.id)
            + (select count(*) from public.activity_post_media pm where pm.media_id = m.id)
            + (select count(*) from public.activity_albums a where a.cover_id = m.id)
            + (select count(*) from public.activity_posts p where m.id in (p.cover_id, p.thumb_id, p.share_image_id))
            + (select count(*) from public.activity_banners b where m.id in (b.image_desktop_id, b.image_mobile_id)))::int,
           m.created_at
    from public.activity_media m
    where m.status <> 'removed' and m.kind = 'image'
      and not exists (select 1 from public.activity_consents c where c.proof_media_id = m.id)   -- minh chứng giấy đồng ý không hiện ở thư viện
      and (v_mgr or m.uploaded_by = v_uid or (m.source = 'sample' and m.status = 'ready') or (v_school is not null and m.school_id = v_school))
      and (coalesce(p_q, '') = '' or m.alt ilike '%' || p_q || '%' or m.caption ilike '%' || p_q || '%')
      and (p_before is null or m.created_at < p_before)
    order by m.created_at desc
    limit least(greatest(coalesce(p_limit, 60), 1), 200);
end $$;

create or replace function public.activity_media_update(p_id uuid, p jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare m public.activity_media; v_consent uuid := nullif(p ->> 'consent_id', '')::uuid;
begin
  perform public.activity_require_author();
  select * into m from public.activity_media x where x.id = p_id and x.status <> 'removed';
  if m.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not (public.activity_is_manager() or m.uploaded_by = (select auth.uid()) or (m.school_id is not null and m.school_id = public.activity_teacher_school())) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if v_consent is not null and not public.activity_is_manager()
     and not exists (select 1 from public.activity_consents c where c.id = v_consent and c.school_id = public.activity_teacher_school()) then
    raise exception 'consent_not_found' using errcode = '23503';
  end if;
  update public.activity_media set
    alt = case when p ? 'alt' then nullif(btrim(p ->> 'alt'), '') else alt end,
    caption = case when p ? 'caption' then nullif(btrim(p ->> 'caption'), '') else caption end,
    has_people = case when p ? 'has_people' then coalesce((p ->> 'has_people')::boolean, false) else has_people end,
    consent_id = case when p ? 'consent_id' then v_consent else consent_id end,
    credit_author = case when p ? 'credit_author' and public.activity_is_manager() then nullif(btrim(p ->> 'credit_author'), '') else credit_author end,
    credit_source = case when p ? 'credit_source' and public.activity_is_manager() then nullif(btrim(p ->> 'credit_source'), '') else credit_source end,
    credit_license = case when p ? 'credit_license' and public.activity_is_manager() then nullif(btrim(p ->> 'credit_license'), '') else credit_license end
  where id = p_id;
  perform public.activity_log('media.update', p_id, p - 'alt' - 'caption');
end $$;

-- Xoá ảnh chưa dùng ở đâu – trả về các đường dẫn để Edge Function xoá tệp trong kho
create or replace function public.activity_media_delete(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare m public.activity_media; v_used int;
begin
  perform public.activity_require_author();
  select * into m from public.activity_media x where x.id = p_id;
  if m.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not (public.activity_is_manager() or m.uploaded_by = (select auth.uid())) then raise exception 'not_allowed' using errcode = '42501'; end if;
  select count(*) into v_used from (
    select 1 from public.activity_album_items where media_id = p_id
    union all select 1 from public.activity_post_media where media_id = p_id
    union all select 1 from public.activity_submission_media where media_id = p_id
    union all select 1 from public.activity_albums where cover_id = p_id
    union all select 1 from public.activity_posts where p_id in (cover_id, thumb_id, share_image_id)
    union all select 1 from public.activity_banners where p_id in (image_desktop_id, image_mobile_id)
    union all select 1 from public.activity_consents where proof_media_id = p_id) u;
  if v_used > 0 then raise exception 'media_in_use' using errcode = '23503'; end if;
  delete from public.activity_media where id = p_id;
  perform public.activity_log('media.delete', p_id, jsonb_build_object('alt', m.alt));
  return jsonb_build_object('public', coalesce((select jsonb_agg(v) from jsonb_each_text(m.keys) e(k, v)), '[]'::jsonb), 'private', m.original_key);
end $$;

-- ---------------------------------------------------------------------
-- 7. Bài viết
-- ---------------------------------------------------------------------
create or replace function public.activity_post_list(p_status text default null, p_q text default null, p_category uuid default null)
returns table (id uuid, slug text, title text, status text, category text, author text, school text, thumb jsonb,
               version int, updated_at timestamptz, published_at timestamptz, publish_at timestamptz, reject_reason text)
language plpgsql security definer set search_path = '' stable as $$
declare v_mgr boolean := public.activity_is_manager(); v_school uuid := public.activity_teacher_school();
begin
  perform public.activity_require_author();
  return query
    select p.id, p.slug, p.title, p.status, c.name, public.activity_actor_name(p.author_id), s.name,
           (select m.keys from public.activity_media m where m.id = coalesce(p.thumb_id, p.cover_id)),
           p.version, p.updated_at, p.published_at, p.publish_at, p.reject_reason
    from public.activity_posts p
    left join public.activity_categories c on c.id = p.category_id
    left join public.schools s on s.id = p.school_id
    where (v_mgr or p.school_id = v_school)
      and (p_status is null or p.status = p_status)
      and (p_category is null or p.category_id = p_category)
      and (coalesce(p_q, '') = '' or p.title ilike '%' || p_q || '%')
    order by p.updated_at desc limit 300;
end $$;

create or replace function public.activity_post_get(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare p public.activity_posts;
begin
  perform public.activity_require_author();
  select * into p from public.activity_posts x where x.id = p_id;
  if p.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not public.activity_scope_ok(p.school_id) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return to_jsonb(p) || jsonb_build_object(
    'author', public.activity_actor_name(p.author_id),
    'tags', coalesce((select jsonb_agg(t.tag order by t.tag) from public.activity_content_tags t where t.content_type = 'post' and t.content_id = p.id), '[]'::jsonb),
    'revisions', coalesce((select jsonb_agg(jsonb_build_object('version', r.version, 'edited_at', r.edited_at, 'by', public.activity_actor_name(r.edited_by), 'note', r.note) order by r.version desc)
                           from public.activity_post_revisions r where r.post_id = p.id), '[]'::jsonb));
end $$;

-- Lưu bài (tạo mới / sửa). Bài đang đăng mà quản trị sửa thì vẫn giữ trạng thái đăng (như WordPress "Cập nhật").
-- Giáo viên: chỉ bài trường mình, chỉ sửa khi chưa đăng; lưu xong là bản nháp.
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
begin
  perform public.activity_require_author();
  v_err := public.activity_doc_check(v_blocks);
  if v_err is not null then raise exception '%', v_err using errcode = '22023'; end if;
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
      reading_min = public.activity_doc_minutes(v_blocks), version = version + 1, updated_by = (select auth.uid()),
      status = case when not v_mgr then 'draft' else status end, reject_reason = case when not v_mgr then null else reject_reason end
    where id = v_id returning * into cur;
  else
    insert into public.activity_posts (slug, title, summary, blocks, category_id, cover_id, thumb_id, share_image_id, comment_mode, author_id,
                                       school_id, show_school, seo_title, seo_description, reading_min, created_by, updated_by)
    values (coalesce(v_slug, 'bai-' || left(replace(gen_random_uuid()::text, '-', ''), 10)), btrim(p ->> 'title'), nullif(btrim(p ->> 'summary'), ''), v_blocks, nullif(p ->> 'category_id', '')::uuid,
            nullif(p ->> 'cover_id', '')::uuid, nullif(p ->> 'thumb_id', '')::uuid, nullif(p ->> 'share_image_id', '')::uuid,
            coalesce(p ->> 'comment_mode', 'preset'), (select auth.uid()),
            case when v_mgr then nullif(p ->> 'school_id', '')::uuid else v_school end, coalesce((p ->> 'show_school')::boolean, false),
            nullif(btrim(p ->> 'seo_title'), ''), nullif(btrim(p ->> 'seo_description'), ''), public.activity_doc_minutes(v_blocks),
            (select auth.uid()), (select auth.uid()))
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

-- Đổi trạng thái: submit (gửi duyệt) · publish · schedule (hẹn giờ) · unpublish (về nháp) · archive · reject (trả lại + lý do)
create or replace function public.activity_post_status(p_id uuid, p_action text, p_reason text default null, p_at timestamptz default null)
returns text language plpgsql security definer set search_path = '' as $$
declare cur public.activity_posts; v_mgr boolean := public.activity_is_manager(); v_err text; v_new text;
begin
  perform public.activity_require_author();
  select * into cur from public.activity_posts x where x.id = p_id for update;
  if cur.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not public.activity_scope_ok(cur.school_id) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_action = 'submit' then
    if cur.status <> 'draft' then raise exception 'bad_status' using errcode = '22023'; end if;
    v_new := 'pending';
  elsif p_action in ('publish', 'schedule') then
    if not v_mgr then raise exception 'not_allowed' using errcode = '42501'; end if;
    v_err := public.activity_media_publishable(
      array(select media_id from public.activity_post_media where post_id = p_id) || array_remove(array[cur.cover_id, cur.thumb_id, cur.share_image_id], null));
    if v_err is not null then raise exception '%', v_err using errcode = '23514'; end if;
    if jsonb_array_length(cur.blocks) = 0 then raise exception 'post_empty' using errcode = '22023'; end if;
    if p_action = 'schedule' and (p_at is null or p_at <= now()) then raise exception 'bad_time' using errcode = '22023'; end if;
    v_new := case when p_action = 'publish' then 'published' else 'scheduled' end;
  elsif p_action = 'unpublish' then
    if not v_mgr then raise exception 'not_allowed' using errcode = '42501'; end if;
    v_new := 'draft';
  elsif p_action = 'archive' then
    if not v_mgr then raise exception 'not_allowed' using errcode = '42501'; end if;
    v_new := 'archived';
  elsif p_action = 'reject' then
    if not v_mgr or cur.status <> 'pending' then raise exception 'not_allowed' using errcode = '42501'; end if;
    if not public.contest_plain_ok(p_reason, 3, 300) then raise exception 'reason_required' using errcode = '22023'; end if;
    v_new := 'draft';
  else
    raise exception 'bad_action' using errcode = '22023';
  end if;
  update public.activity_posts set
    status = v_new,
    publish_at = case when v_new = 'scheduled' then p_at else null end,
    published_at = case when v_new = 'published' then coalesce(published_at, now()) else published_at end,
    reject_reason = case when p_action = 'reject' then p_reason when v_new in ('pending', 'published', 'scheduled') then null else reject_reason end,
    updated_by = (select auth.uid())
  where id = p_id;
  perform public.activity_log('post.' || p_action, p_id, jsonb_build_object('from', cur.status, 'to', v_new, 'at', p_at), p_reason);
  return v_new;
end $$;

-- Xem một bản cũ (để xem trước trước khi khôi phục)
create or replace function public.activity_post_revision(p_id uuid, p_version int)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare cur public.activity_posts; r public.activity_post_revisions;
begin
  perform public.activity_require_author();
  select * into cur from public.activity_posts x where x.id = p_id;
  if cur.id is null or not public.activity_scope_ok(cur.school_id) then raise exception 'not_allowed' using errcode = '42501'; end if;
  select * into r from public.activity_post_revisions x where x.post_id = p_id and x.version = p_version;
  if r.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  return to_jsonb(r) || jsonb_build_object('by', public.activity_actor_name(r.edited_by));
end $$;

-- Khôi phục bản cũ → thành một phiên bản mới (không xoá lịch sử)
create or replace function public.activity_post_restore(p_id uuid, p_version int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare cur public.activity_posts; r public.activity_post_revisions;
begin
  perform public.activity_require_author();
  select * into cur from public.activity_posts x where x.id = p_id;
  if cur.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  select * into r from public.activity_post_revisions x where x.post_id = p_id and x.version = p_version;
  if r.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  return public.activity_post_save(jsonb_build_object(
    'id', p_id, 'version', cur.version, 'title', r.title, 'summary', r.summary, 'blocks', r.blocks, 'cover_id', r.cover_id,
    'thumb_id', cur.thumb_id, 'share_image_id', cur.share_image_id, 'category_id', cur.category_id, 'comment_mode', cur.comment_mode,
    'school_id', cur.school_id, 'show_school', cur.show_school, 'seo_title', cur.seo_title, 'seo_description', cur.seo_description,
    'tags', coalesce((select jsonb_agg(t.tag) from public.activity_content_tags t where t.content_type = 'post' and t.content_id = p_id), '[]'::jsonb),
    'note', 'Khôi phục bản ' || p_version));
end $$;

-- Xoá bài: quản trị; tác giả chỉ xoá bài chưa từng đăng
create or replace function public.activity_post_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare cur public.activity_posts;
begin
  perform public.activity_require_author();
  select * into cur from public.activity_posts x where x.id = p_id;
  if cur.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not (public.activity_is_manager() or (cur.author_id = (select auth.uid()) and cur.published_at is null)) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  delete from public.activity_content_tags where content_type = 'post' and content_id = p_id;
  delete from public.activity_posts where id = p_id;
  perform public.activity_log('post.delete', p_id, jsonb_build_object('title', cur.title));
end $$;

-- Hẹn giờ đăng: pg_cron gọi 5 phút / lần. Bài không còn đủ điều kiện (ảnh bị ẩn, giấy đồng ý hết hạn) → về nháp + ghi nhật ký.
create or replace function public.activity_publish_due()
returns int language plpgsql security definer set search_path = '' as $$
declare r record; n int := 0; v_err text;
begin
  for r in select * from public.activity_posts where status = 'scheduled' and publish_at <= now() for update skip locked loop
    v_err := public.activity_media_publishable(
      array(select media_id from public.activity_post_media where post_id = r.id) || array_remove(array[r.cover_id, r.thumb_id, r.share_image_id], null));
    if v_err is null then
      update public.activity_posts set status = 'published', published_at = coalesce(published_at, now()) where id = r.id;
      n := n + 1;
    else
      update public.activity_posts set status = 'draft', reject_reason = 'Hẹn giờ không đăng được: ' || v_err where id = r.id;
    end if;
    insert into public.admin_actions (actor_id, action, target_id, detail) values (null, 'activity.post.auto_publish', r.id, jsonb_build_object('error', v_err));
  end loop;
  return n;
end $$;
select cron.schedule('activity-publish-due', '*/5 * * * *', 'select public.activity_publish_due()');

-- ---------------------------------------------------------------------
-- 8. Album
-- ---------------------------------------------------------------------
create or replace function public.activity_album_list(p_status text default null)
returns table (id uuid, slug text, title text, status text, school text, cover jsonb, items int, event_date date, updated_at timestamptz,
               published_at timestamptz, reject_reason text, consent_ok boolean)
language plpgsql security definer set search_path = '' stable as $$
declare v_mgr boolean := public.activity_is_manager(); v_school uuid := public.activity_teacher_school();
begin
  perform public.activity_require_author();
  return query
    select a.id, a.slug, a.title, a.status, s.name,
           (select m.keys from public.activity_media m where m.id = coalesce(a.cover_id, (select i.media_id from public.activity_album_items i where i.album_id = a.id order by i.ord limit 1))),
           (select count(*)::int from public.activity_album_items i where i.album_id = a.id), a.event_date, a.updated_at, a.published_at, a.reject_reason,
           a.consent_id is not null and public.activity_consent_valid(a.consent_id)
    from public.activity_albums a left join public.schools s on s.id = a.school_id
    where (v_mgr or a.school_id = v_school) and (p_status is null or a.status = p_status)
    order by a.updated_at desc limit 300;
end $$;

create or replace function public.activity_album_get(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare a public.activity_albums;
begin
  perform public.activity_require_author();
  select * into a from public.activity_albums x where x.id = p_id;
  if a.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not public.activity_scope_ok(a.school_id) then raise exception 'not_allowed' using errcode = '42501'; end if;
  return to_jsonb(a) || jsonb_build_object(
    'items', coalesce((select jsonb_agg(jsonb_build_object('media_id', i.media_id, 'caption', i.caption, 'keys', m.keys, 'alt', m.alt, 'width', m.width, 'height', m.height,
                                        'blurhash', m.blurhash, 'has_people', m.has_people, 'status', m.status) order by i.ord)
                       from public.activity_album_items i join public.activity_media m on m.id = i.media_id where i.album_id = a.id), '[]'::jsonb),
    'tags', coalesce((select jsonb_agg(t.tag order by t.tag) from public.activity_content_tags t where t.content_type = 'album' and t.content_id = a.id), '[]'::jsonb));
end $$;

create or replace function public.activity_album_save(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_mgr boolean := public.activity_is_manager(); v_school uuid := public.activity_teacher_school();
  v_id uuid := nullif(p ->> 'id', '')::uuid; cur public.activity_albums; it jsonb; i int := 0; v_tag text;
  v_consent uuid := nullif(p ->> 'consent_id', '')::uuid; v_target_school uuid;
begin
  perform public.activity_require_author();
  v_target_school := case when v_mgr then nullif(p ->> 'school_id', '')::uuid else v_school end;
  if v_consent is not null and not exists (select 1 from public.activity_consents c where c.id = v_consent and (v_mgr or c.school_id = v_school)) then
    raise exception 'consent_not_found' using errcode = '23503';
  end if;
  if jsonb_array_length(coalesce(p -> 'items', '[]'::jsonb)) > 300 then raise exception 'too_many_items' using errcode = '22023'; end if;
  for it in select * from jsonb_array_elements(coalesce(p -> 'items', '[]'::jsonb)) loop
    if not public.activity_media_usable((it ->> 'media_id')::uuid) then raise exception 'doc_invalid:image' using errcode = '22023'; end if;
  end loop;
  if nullif(p ->> 'cover_id', '') is not null and not public.activity_media_usable((p ->> 'cover_id')::uuid) then raise exception 'doc_invalid:image' using errcode = '22023'; end if;
  if nullif(p ->> 'contest_room_id', '') is not null and not exists (select 1 from public.contest_rooms r where r.id = (p ->> 'contest_room_id')::uuid) then
    raise exception 'room_not_found' using errcode = '23503';
  end if;

  if v_id is null then
    insert into public.activity_albums (slug, title, summary, event_date, school_id, contest_room_id, show_school, cover_id, consent_id, created_by, updated_by)
    values (coalesce(nullif(p ->> 'slug', ''), 'album-' || left(replace(gen_random_uuid()::text, '-', ''), 10)), btrim(p ->> 'title'), nullif(btrim(p ->> 'summary'), ''), nullif(p ->> 'event_date', '')::date, v_target_school,
            nullif(p ->> 'contest_room_id', '')::uuid, coalesce((p ->> 'show_school')::boolean, false), nullif(p ->> 'cover_id', '')::uuid, v_consent,
            (select auth.uid()), (select auth.uid()))
    returning * into cur;
  else
    select * into cur from public.activity_albums x where x.id = v_id for update;
    if cur.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
    if not public.activity_scope_ok(cur.school_id) or (not v_mgr and cur.status in ('published', 'archived')) then raise exception 'not_allowed' using errcode = '42501'; end if;
    update public.activity_albums set slug = coalesce(nullif(p ->> 'slug', ''), slug), title = btrim(p ->> 'title'), summary = nullif(btrim(p ->> 'summary'), ''),
           event_date = nullif(p ->> 'event_date', '')::date, school_id = case when v_mgr then v_target_school else school_id end,
           contest_room_id = nullif(p ->> 'contest_room_id', '')::uuid, show_school = coalesce((p ->> 'show_school')::boolean, show_school),
           cover_id = nullif(p ->> 'cover_id', '')::uuid, consent_id = v_consent, updated_by = (select auth.uid()),
           status = case when not v_mgr then 'draft' else status end
    where id = v_id returning * into cur;
  end if;
  delete from public.activity_album_items where album_id = cur.id;
  for it in select * from jsonb_array_elements(coalesce(p -> 'items', '[]'::jsonb)) loop
    insert into public.activity_album_items (album_id, media_id, ord, caption)
    values (cur.id, (it ->> 'media_id')::uuid, i, nullif(btrim(it ->> 'caption'), '')) on conflict do nothing;
    i := i + 1;
  end loop;
  delete from public.activity_content_tags where content_type = 'album' and content_id = cur.id;
  for v_tag in select jsonb_array_elements_text(coalesce(p -> 'tags', '[]'::jsonb)) loop
    insert into public.activity_content_tags (content_type, content_id, tag) values ('album', cur.id, v_tag) on conflict do nothing;
  end loop;
  perform public.activity_log(case when v_id is null then 'album.create' else 'album.update' end, cur.id, jsonb_build_object('title', cur.title, 'items', i));
  return jsonb_build_object('id', cur.id, 'slug', cur.slug, 'status', cur.status);
exception when unique_violation then raise exception 'slug_taken' using errcode = '23505';
end $$;

-- Đăng album: ảnh sẵn sàng; album có ảnh có người → album phải gắn giấy đồng ý còn hiệu lực VÀ từng ảnh có người phải có đồng ý
create or replace function public.activity_album_status(p_id uuid, p_action text, p_reason text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare cur public.activity_albums; v_mgr boolean := public.activity_is_manager(); v_err text; v_new text; v_ids uuid[];
begin
  perform public.activity_require_author();
  select * into cur from public.activity_albums x where x.id = p_id for update;
  if cur.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not public.activity_scope_ok(cur.school_id) then raise exception 'not_allowed' using errcode = '42501'; end if;
  v_ids := array(select media_id from public.activity_album_items where album_id = p_id) || array_remove(array[cur.cover_id], null);
  if p_action = 'submit' then
    if cur.status <> 'draft' then raise exception 'bad_status' using errcode = '22023'; end if;
    v_new := 'pending';
  elsif p_action = 'publish' then
    if not v_mgr then raise exception 'not_allowed' using errcode = '42501'; end if;
    if cardinality(v_ids) = 0 then raise exception 'album_empty' using errcode = '22023'; end if;
    v_err := public.activity_media_publishable(v_ids);
    if v_err is null and exists (select 1 from public.activity_media m where m.id = any (v_ids) and m.has_people)
       and (cur.consent_id is null or not public.activity_consent_valid(cur.consent_id)) then
      v_err := 'consent_required';
    end if;
    if v_err is not null then raise exception '%', v_err using errcode = '23514'; end if;
    v_new := 'published';
  elsif p_action in ('unpublish', 'archive') then
    if not v_mgr then raise exception 'not_allowed' using errcode = '42501'; end if;
    v_new := case when p_action = 'unpublish' then 'draft' else 'archived' end;
  elsif p_action = 'reject' then
    if not v_mgr or cur.status <> 'pending' then raise exception 'not_allowed' using errcode = '42501'; end if;
    if not public.contest_plain_ok(p_reason, 3, 300) then raise exception 'reason_required' using errcode = '22023'; end if;
    v_new := 'draft';
  else
    raise exception 'bad_action' using errcode = '22023';
  end if;
  update public.activity_albums set status = v_new,
         published_at = case when v_new = 'published' then coalesce(published_at, now()) else published_at end,
         reject_reason = case when p_action = 'reject' then p_reason when v_new in ('pending', 'published') then null else reject_reason end,
         updated_by = (select auth.uid())
  where id = p_id;
  perform public.activity_log('album.' || p_action, p_id, jsonb_build_object('from', cur.status, 'to', v_new), p_reason);
  return v_new;
end $$;

create or replace function public.activity_album_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare cur public.activity_albums;
begin
  perform public.activity_require_author();
  select * into cur from public.activity_albums x where x.id = p_id;
  if cur.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if not (public.activity_is_manager() or (cur.created_by = (select auth.uid()) and cur.published_at is null)) then raise exception 'not_allowed' using errcode = '42501'; end if;
  delete from public.activity_content_tags where content_type = 'album' and content_id = p_id;
  delete from public.activity_albums where id = p_id;
  perform public.activity_log('album.delete', p_id, jsonb_build_object('title', cur.title));
end $$;

-- ---------------------------------------------------------------------
-- 9. Banner (chỉ quản trị)
-- ---------------------------------------------------------------------
create or replace function public.activity_banner_list()
returns table (id uuid, title text, subtitle text, image_desktop_id uuid, image_mobile_id uuid, desktop jsonb, mobile jsonb, cta_label text, cta_href text,
               placement text, starts_at timestamptz, ends_at timestamptz, priority smallint, status text, updated_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.activity_require_manager();
  return query
    select b.id, b.title, b.subtitle, b.image_desktop_id, b.image_mobile_id,
           (select to_jsonb(m) - 'original_key' - 'uploaded_by' - 'sha256' from public.activity_media m where m.id = b.image_desktop_id),
           (select to_jsonb(m) - 'original_key' - 'uploaded_by' - 'sha256' from public.activity_media m where m.id = b.image_mobile_id),
           b.cta_label, b.cta_href, b.placement, b.starts_at, b.ends_at, b.priority, b.status, b.updated_at
    from public.activity_banners b order by b.status = 'published' desc, b.priority desc, b.updated_at desc;
end $$;

create or replace function public.activity_banner_save(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p ->> 'id', '')::uuid; v_err text; v_status text := coalesce(p ->> 'status', 'draft');
begin
  perform public.activity_require_manager();
  if nullif(p ->> 'cta_href', '') is not null and not public.activity_href_ok(p ->> 'cta_href') then raise exception 'link_not_allowed' using errcode = '22023'; end if;
  if v_status = 'published' then
    if nullif(p ->> 'image_desktop_id', '') is null then raise exception 'banner_image_required' using errcode = '22023'; end if;
    v_err := public.activity_media_publishable(array_remove(array[nullif(p ->> 'image_desktop_id', '')::uuid, nullif(p ->> 'image_mobile_id', '')::uuid], null));
    if v_err is not null then raise exception '%', v_err using errcode = '23514'; end if;
  end if;
  if v_id is null then
    insert into public.activity_banners (title, subtitle, image_desktop_id, image_mobile_id, cta_label, cta_href, placement, starts_at, ends_at, priority, status, created_by, updated_by)
    values (btrim(p ->> 'title'), nullif(btrim(p ->> 'subtitle'), ''), nullif(p ->> 'image_desktop_id', '')::uuid, nullif(p ->> 'image_mobile_id', '')::uuid,
            nullif(btrim(p ->> 'cta_label'), ''), nullif(btrim(p ->> 'cta_href'), ''), p ->> 'placement', nullif(p ->> 'starts_at', '')::timestamptz,
            nullif(p ->> 'ends_at', '')::timestamptz, coalesce((p ->> 'priority')::smallint, 0), v_status, (select auth.uid()), (select auth.uid()))
    returning id into v_id;
  else
    update public.activity_banners set title = btrim(p ->> 'title'), subtitle = nullif(btrim(p ->> 'subtitle'), ''),
           image_desktop_id = nullif(p ->> 'image_desktop_id', '')::uuid, image_mobile_id = nullif(p ->> 'image_mobile_id', '')::uuid,
           cta_label = nullif(btrim(p ->> 'cta_label'), ''), cta_href = nullif(btrim(p ->> 'cta_href'), ''), placement = p ->> 'placement',
           starts_at = nullif(p ->> 'starts_at', '')::timestamptz, ends_at = nullif(p ->> 'ends_at', '')::timestamptz,
           priority = coalesce((p ->> 'priority')::smallint, 0), status = v_status, updated_by = (select auth.uid())
    where id = v_id;
    if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  end if;
  perform public.activity_log('banner.save', v_id, jsonb_build_object('title', p ->> 'title', 'status', v_status, 'placement', p ->> 'placement'));
  return v_id;
end $$;

create or replace function public.activity_banner_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.activity_require_manager();
  delete from public.activity_banners where id = p_id;
  perform public.activity_log('banner.delete', p_id);
end $$;

-- ---------------------------------------------------------------------
-- 10. Giấy đồng ý (chỉ quản trị)
-- ---------------------------------------------------------------------
create or replace function public.activity_consent_save(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid := nullif(p ->> 'id', '')::uuid;
begin
  perform public.activity_require_manager();
  if v_id is null then
    insert into public.activity_consents (school_id, contest_room_id, event_name, purpose, method, guardian_consent, child_consent, proof_media_id,
                                          granted_on, valid_until, note, created_by)
    values ((p ->> 'school_id')::uuid, nullif(p ->> 'contest_room_id', '')::uuid, btrim(p ->> 'event_name'), btrim(p ->> 'purpose'), p ->> 'method',
            coalesce((p ->> 'guardian_consent')::boolean, false), coalesce((p ->> 'child_consent')::boolean, false), nullif(p ->> 'proof_media_id', '')::uuid,
            (p ->> 'granted_on')::date, nullif(p ->> 'valid_until', '')::date, nullif(btrim(p ->> 'note'), ''), (select auth.uid()))
    returning id into v_id;
  else
    update public.activity_consents set school_id = (p ->> 'school_id')::uuid, contest_room_id = nullif(p ->> 'contest_room_id', '')::uuid,
           event_name = btrim(p ->> 'event_name'), purpose = btrim(p ->> 'purpose'), method = p ->> 'method',
           guardian_consent = coalesce((p ->> 'guardian_consent')::boolean, false), child_consent = coalesce((p ->> 'child_consent')::boolean, false),
           proof_media_id = nullif(p ->> 'proof_media_id', '')::uuid, granted_on = (p ->> 'granted_on')::date, valid_until = nullif(p ->> 'valid_until', '')::date,
           note = nullif(btrim(p ->> 'note'), '')
    where id = v_id and revoked_at is null;
    if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  end if;
  perform public.activity_log('consent.save', v_id, jsonb_build_object('event', p ->> 'event_name', 'guardian', p ->> 'guardian_consent', 'child', p ->> 'child_consent'));
  return v_id;
end $$;

create or replace function public.activity_consent_revoke(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.activity_require_manager();
  if not public.contest_plain_ok(p_reason, 3, 300) then raise exception 'reason_required' using errcode = '22023'; end if;
  -- trigger activity_consent_revoked tự ẩn album / ảnh + ghi nhật ký
  update public.activity_consents set revoked_at = now(), revoked_reason = p_reason where id = p_id and revoked_at is null;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
end $$;

-- ---------------------------------------------------------------------
-- 11. Hàng chờ duyệt + thao tác nhanh
-- ---------------------------------------------------------------------
-- Trường của một nội dung (để giáo viên duyệt bình luận / bài gửi trường mình)
create or replace function public.activity_content_school(p_type text, p_id uuid)
returns uuid language sql security definer set search_path = '' stable as $$
  select case p_type
    when 'post' then (select school_id from public.activity_posts where id = p_id)
    when 'album' then (select school_id from public.activity_albums where id = p_id)
    when 'submission' then (select school_id from public.activity_submissions where id = p_id)
    when 'comment' then (select public.activity_content_school(c.content_type, c.content_id) from public.activity_comments c where c.id = p_id)
    when 'media' then (select school_id from public.activity_media where id = p_id)
  end;
$$;

create or replace function public.activity_queue()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_mgr boolean := public.activity_is_manager(); v_school uuid := public.activity_teacher_school();
begin
  perform public.activity_require_author();
  return jsonb_build_object(
    'posts', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'title', p.title, 'author', public.activity_actor_name(p.author_id),
                                        'school', (select s.name from public.schools s where s.id = p.school_id), 'at', p.updated_at) order by p.updated_at)
                       from public.activity_posts p where p.status = 'pending' and (v_mgr or p.school_id = v_school)), '[]'::jsonb),
    'albums', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'title', a.title, 'author', public.activity_actor_name(a.created_by),
                                         'school', (select s.name from public.schools s where s.id = a.school_id), 'at', a.updated_at) order by a.updated_at)
                        from public.activity_albums a where a.status = 'pending' and (v_mgr or a.school_id = v_school)), '[]'::jsonb),
    'comments', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'body', c.body, 'nick', public.activity_actor_name(c.user_id), 'content_type', c.content_type,
                                           'content_id', c.content_id, 'at', c.created_at) order by c.created_at)
                          from public.activity_comments c where c.status = 'pending'
                            and (v_mgr or public.activity_content_school(c.content_type, c.content_id) = v_school)), '[]'::jsonb),
    'submissions', coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'title', s.title, 'description', s.description, 'nick', public.activity_actor_name(s.user_id),
                                              'province', (select pr.name from public.provinces pr where pr.id = s.province_id), 'at', s.created_at,
                                              'media', (select coalesce(jsonb_agg(m.keys order by sm.ord), '[]'::jsonb) from public.activity_submission_media sm
                                                        join public.activity_media m on m.id = sm.media_id where sm.submission_id = s.id)) order by s.created_at)
                             from public.activity_submissions s where s.status = 'pending' and (v_mgr or s.school_id = v_school)), '[]'::jsonb),
    'reports', case when v_mgr then coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'content_type', r.content_type, 'content_id', r.content_id, 'reason', r.reason,
                                                    'note', r.note, 'reporter', public.activity_actor_name(r.reporter_id), 'at', r.created_at) order by r.created_at)
                                   from public.activity_reports r where r.status = 'open'), '[]'::jsonb) else '[]'::jsonb end,
    -- yêu cầu gỡ: có tên + email người yêu cầu → CHỈ quản trị
    'takedowns', case when v_mgr then coalesce((select jsonb_agg(to_jsonb(t) - 'ip_hash' order by t.created_at) from public.activity_takedowns t where t.status = 'new'), '[]'::jsonb)
                 else '[]'::jsonb end
  );
end $$;

create or replace function public.activity_comment_moderate(p_id uuid, p_action text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.activity_require_author();
  if p_action not in ('show', 'hide') then raise exception 'bad_action' using errcode = '22023'; end if;
  if not public.activity_scope_ok(public.activity_content_school('comment', p_id)) then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.activity_comments set status = case when p_action = 'show' then 'visible' else 'hidden' end,
         moderated_by = (select auth.uid()), moderated_at = now() where id = p_id;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  perform public.activity_log('comment.' || p_action, p_id);
end $$;

create or replace function public.activity_submission_moderate(p_id uuid, p_action text, p_reason text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare v_ids uuid[];
begin
  perform public.activity_require_author();
  if not public.activity_scope_ok(public.activity_content_school('submission', p_id)) then raise exception 'not_allowed' using errcode = '42501'; end if;
  if p_action = 'publish' then
    v_ids := array(select media_id from public.activity_submission_media where submission_id = p_id);
    if public.activity_media_publishable(v_ids) is not null then raise exception 'media_not_ready' using errcode = '23514'; end if;
    update public.activity_submissions set status = 'published', published_at = coalesce(published_at, now()), reject_reason = null,
           reviewed_by = (select auth.uid()), reviewed_at = now() where id = p_id and status in ('pending', 'rejected');
  elsif p_action in ('reject', 'remove') then
    if not public.contest_plain_ok(p_reason, 3, 300) then raise exception 'reason_required' using errcode = '22023'; end if;
    update public.activity_submissions set status = case when p_action = 'reject' then 'rejected' else 'removed' end, reject_reason = p_reason,
           reviewed_by = (select auth.uid()), reviewed_at = now() where id = p_id;
  else
    raise exception 'bad_action' using errcode = '22023';
  end if;
  if not found then raise exception 'not_found' using errcode = 'P0002'; end if;
  perform public.activity_log('submission.' || p_action, p_id, '{}'::jsonb, p_reason);
end $$;

create or replace function public.activity_report_handle(p_id uuid, p_action text)
returns void language plpgsql security definer set search_path = '' as $$
declare r public.activity_reports;
begin
  perform public.activity_require_manager();
  if p_action not in ('dismiss', 'action') then raise exception 'bad_action' using errcode = '22023'; end if;
  update public.activity_reports set status = case when p_action = 'dismiss' then 'dismissed' else 'actioned' end, handled_by = (select auth.uid()), handled_at = now()
  where id = p_id and status = 'open' returning * into r;
  if r.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  -- xử lý = ẩn nội dung bị báo cáo
  if p_action = 'action' then
    if r.content_type = 'comment' then update public.activity_comments set status = 'hidden', moderated_by = (select auth.uid()), moderated_at = now() where id = r.content_id;
    elsif r.content_type = 'submission' then update public.activity_submissions set status = 'removed', reject_reason = 'Bị báo cáo vi phạm' where id = r.content_id;
    elsif r.content_type = 'post' then update public.activity_posts set status = 'archived' where id = r.content_id;
    elsif r.content_type = 'album' then update public.activity_albums set status = 'archived' where id = r.content_id;
    elsif r.content_type = 'media' then update public.activity_media set status = 'hidden' where id = r.content_id;
    end if;
  end if;
  perform public.activity_log('report.' || p_action, p_id, jsonb_build_object('content_type', r.content_type, 'content_id', r.content_id));
end $$;

-- Yêu cầu gỡ: "removed" → ẩn nội dung ngay; "rejected" → giữ nguyên, ghi lý do
create or replace function public.activity_takedown_handle(p_id uuid, p_action text, p_note text)
returns void language plpgsql security definer set search_path = '' as $$
declare t public.activity_takedowns;
begin
  perform public.activity_require_manager();
  if p_action not in ('remove', 'reject') then raise exception 'bad_action' using errcode = '22023'; end if;
  if not public.contest_plain_ok(p_note, 3, 500) then raise exception 'reason_required' using errcode = '22023'; end if;
  update public.activity_takedowns set status = case when p_action = 'remove' then 'removed' else 'rejected' end, handled_by = (select auth.uid()),
         handled_note = p_note, handled_at = now()
  where id = p_id and status = 'new' returning * into t;
  if t.id is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  if p_action = 'remove' and t.content_id is not null then
    if t.content_type = 'album' then update public.activity_albums set status = 'archived' where id = t.content_id;
    elsif t.content_type = 'post' then update public.activity_posts set status = 'archived' where id = t.content_id;
    elsif t.content_type = 'media' then update public.activity_media set status = 'hidden' where id = t.content_id;
    elsif t.content_type = 'submission' then update public.activity_submissions set status = 'removed', reject_reason = 'Gỡ theo yêu cầu' where id = t.content_id;
    elsif t.content_type = 'banner' then update public.activity_banners set status = 'archived' where id = t.content_id;
    end if;
  end if;
  perform public.activity_log('takedown.' || p_action, p_id, jsonb_build_object('content_type', t.content_type, 'content_id', t.content_id), p_note);
end $$;

-- ---------------------------------------------------------------------
-- 12. Nhật ký kiểm duyệt (chỉ quản trị)
-- ---------------------------------------------------------------------
create or replace function public.activity_log_list(p_limit int default 200)
returns table (id bigint, action text, actor text, target_id uuid, detail jsonb, reason text, created_at timestamptz)
language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.activity_require_manager();
  return query
    select a.id, a.action, coalesce(public.activity_actor_name(a.actor_id), 'Hệ thống'), a.target_id, a.detail, a.reason, a.created_at
    from public.admin_actions a where a.action like 'activity.%' order by a.id desc limit least(greatest(coalesce(p_limit, 200), 1), 1000);
end $$;

-- ---------------------------------------------------------------------
-- 13. Quyền gọi hàm
-- ---------------------------------------------------------------------
do $$
declare f text;
begin
  foreach f in array array[
    'activity_actor_name(uuid)', 'activity_log(text, uuid, jsonb, text)', 'activity_scope_ok(uuid)', 'activity_require_author()', 'activity_require_manager()',
    'activity_media_usable(uuid)', 'activity_href_ok(text)', 'activity_doc_node(jsonb, int)', 'activity_doc_check(jsonb)', 'activity_doc_media(jsonb)',
    'activity_doc_minutes(jsonb)', 'activity_media_publishable(uuid[])', 'activity_content_school(text, uuid)', 'activity_publish_due()',
    'activity_admin_bootstrap()', 'activity_quiz_search(text)', 'activity_category_save(jsonb)', 'activity_category_delete(uuid)',
    'activity_tag_save(text, text)', 'activity_tag_delete(text)', 'activity_media_list(text, timestamptz, int)', 'activity_media_update(uuid, jsonb)',
    'activity_media_delete(uuid)', 'activity_post_list(text, text, uuid)', 'activity_post_get(uuid)', 'activity_post_save(jsonb)',
    'activity_post_status(uuid, text, text, timestamptz)', 'activity_post_revision(uuid, int)', 'activity_post_restore(uuid, int)', 'activity_post_delete(uuid)',
    'activity_album_list(text)', 'activity_album_get(uuid)', 'activity_album_save(jsonb)', 'activity_album_status(uuid, text, text)', 'activity_album_delete(uuid)',
    'activity_banner_list()', 'activity_banner_save(jsonb)', 'activity_banner_delete(uuid)', 'activity_consent_save(jsonb)', 'activity_consent_revoke(uuid, text)',
    'activity_queue()', 'activity_comment_moderate(uuid, text)', 'activity_submission_moderate(uuid, text, text)', 'activity_report_handle(uuid, text)',
    'activity_takedown_handle(uuid, text, text)', 'activity_log_list(int)']
  loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
  end loop;
  -- hàm trang quản trị: người đăng nhập gọi được, quyền thật kiểm bên trong (quản trị 2 lớp / giáo viên đúng trường)
  foreach f in array array[
    'activity_admin_bootstrap()', 'activity_quiz_search(text)', 'activity_category_save(jsonb)', 'activity_category_delete(uuid)',
    'activity_tag_save(text, text)', 'activity_tag_delete(text)', 'activity_media_list(text, timestamptz, int)', 'activity_media_update(uuid, jsonb)',
    'activity_media_delete(uuid)', 'activity_post_list(text, text, uuid)', 'activity_post_get(uuid)', 'activity_post_save(jsonb)',
    'activity_post_status(uuid, text, text, timestamptz)', 'activity_post_revision(uuid, int)', 'activity_post_restore(uuid, int)', 'activity_post_delete(uuid)',
    'activity_album_list(text)', 'activity_album_get(uuid)', 'activity_album_save(jsonb)', 'activity_album_status(uuid, text, text)', 'activity_album_delete(uuid)',
    'activity_banner_list()', 'activity_banner_save(jsonb)', 'activity_banner_delete(uuid)', 'activity_consent_save(jsonb)', 'activity_consent_revoke(uuid, text)',
    'activity_queue()', 'activity_comment_moderate(uuid, text)', 'activity_submission_moderate(uuid, text, text)', 'activity_report_handle(uuid, text)',
    'activity_takedown_handle(uuid, text, text)', 'activity_log_list(int)']
  loop
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
grant execute on function public.activity_publish_due() to service_role;

commit;

notify pgrst, 'reload schema';
