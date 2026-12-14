-- =====================================================================
-- 082 – THOÁT ĐIỂM MÙ: quản lý ẢNH, NGUỒN THAM KHẢO và BỐI CẢNH của 101 tình huống (chủ dự án 14/12/2026:
-- "phải thêm vào database để quản lý … không phải 1 ảnh đâu").
--   Chạy SAU 081 (độc lập). Chạy lại được.
--   Nội dung tình huống (tên, mô tả, đáp án, các bước) KHÔNG ở đây: lấy từ ngân hàng JSON trong code
--   (website/src/data/diem-mu/ngan-hang-v4_2.json, chủ dự án soạn, đang chờ thẩm định).
--   Quản trị (trang /admin/thoat-diem-mu) quản lý:
--     * dm_images   – NHIỀU ảnh cho mỗi tình huống: chú thích, loại ảnh, tác giả, nguồn, giấy phép, thứ tự, ảnh bìa,
--                     trạng thái nháp / đã đăng / ẩn. Tệp nằm trong kho thoat-diem-mu (WebP đã nén, bỏ EXIF trên trình
--                     duyệt), KHÔNG nằm trong bản triển khai Vercel.
--     * dm_sources  – nguồn tham khảo (đường dẫn) – thêm được trước khi có ảnh.
--     * dm_contexts – 7 mục bối cảnh để dựng cảnh minh hoạ (nguyên nhân, loại xe, loại đường, xe có mặt, mật độ,
--                     biển báo, đặc biệt).
--   Quyền mới "diem_mu" + đăng nhập 2 lớp. Mọi thao tác ghi nhật ký (admin_log).
--
-- SECURITY:
--   * Người xem (anon / authenticated) đọc qua RLS: chỉ ảnh + nguồn ĐÃ ĐĂNG, và bối cảnh. KHÔNG có hàm security definer
--     nào cấp cho anon (yêu cầu của chủ dự án).
--   * Người có quyền "diem_mu" + 2 lớp đọc được mọi dòng (policy riêng); GHI chỉ qua hàm admin_dm_* (security definer,
--     chỉ cấp cho authenticated, tự kiểm quyền) – client không có quyền insert / update / delete trên bảng.
--   * Ảnh "đã đăng" BẮT BUỘC có tác giả + giấy phép; ảnh không phải tự chụp / tự vẽ BẮT BUỘC có đường dẫn nguồn
--     (ràng buộc CHECK – không phụ thuộc giao diện).
--   * Kho thoat-diem-mu CÔNG KHAI để đọc (chỉ đường dẫn đã đăng mới được trang web dùng); chỉ người có quyền + 2 lớp được
--     tải lên / xoá; tên tệp bắt buộc anh/BMxxx/<uuid>.webp; kho tự giới hạn ≤ 200 KB, chỉ WebP / JPEG.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Quyền mới "diem_mu"
-- ---------------------------------------------------------------------
alter table public.admin_permissions drop constraint if exists admin_permissions_perms_check;
alter table public.admin_permissions add constraint admin_permissions_perms_check
  check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
                        'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal', 'activity', 'sound',
                        'diem_mu']);

create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
               'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal', 'activity', 'sound',
               'diem_mu'];
$$;

-- Người đang đăng nhập được quản lý Thoát Điểm Mù không (quyền "diem_mu" / quản trị cao nhất + đã đăng nhập 2 lớp)
create or replace function public.dm_can_edit()
returns boolean language sql security definer set search_path = '' stable as $$
  select public.has_any_admin_perm(array['diem_mu']) and public.session_is_aal2();
$$;

-- Giấy phép ảnh được chấp nhận
create or replace function public.dm_licenses()
returns text[] language sql immutable set search_path = '' as $$
  select array['Tự chụp / tự vẽ', 'Được tác giả cho phép', 'CC0 1.0', 'CC BY 4.0', 'CC BY-SA 4.0', 'Phạm vi công cộng'];
$$;

-- ---------------------------------------------------------------------
-- 2. Kho ảnh thoat-diem-mu
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('thoat-diem-mu', 'thoat-diem-mu', true, 204800, array['image/webp', 'image/jpeg'])
on conflict (id) do update
  set public = true, file_size_limit = 204800, allowed_mime_types = array['image/webp', 'image/jpeg'];

drop policy if exists thoat_diem_mu_insert on storage.objects;
create policy thoat_diem_mu_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'thoat-diem-mu'
              and name ~ '^anh/BM[0-9]{3}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$'
              and public.dm_can_edit());
drop policy if exists thoat_diem_mu_delete on storage.objects;
create policy thoat_diem_mu_delete on storage.objects for delete to authenticated
  using (bucket_id = 'thoat-diem-mu' and public.dm_can_edit());

-- ---------------------------------------------------------------------
-- 3. Bảng
-- ---------------------------------------------------------------------
create table if not exists public.dm_images (
  id            uuid primary key,                                   -- = uuid trong tên tệp
  situation_id  text not null check (situation_id ~ '^BM[0-9]{3}$'),
  path          text not null unique,
  bytes         int not null check (bytes between 1 and 204800),
  width         int check (width is null or width between 1 and 4096),
  height        int check (height is null or height between 1 and 4096),
  kind          text not null default 'hien_truong' check (kind in ('hien_truong', 'goc_nhin', 'so_do', 'minh_hoa', 'khac')),
  alt           text not null check (char_length(trim(alt)) between 3 and 200),
  caption       text check (caption is null or char_length(caption) <= 300),
  author        text check (author is null or char_length(author) between 1 and 120),
  source_title  text check (source_title is null or char_length(source_title) <= 200),
  source_url    text check (source_url is null or (source_url ~ '^https://[^\s]+$' and char_length(source_url) <= 500)),
  license       text check (license is null or license = any (public.dm_licenses())),
  sort_order    int not null default 0 check (sort_order between 0 and 999),
  is_cover      boolean not null default false,
  status        text not null default 'nhap' check (status in ('nhap', 'da_dang', 'an')),
  uploaded_by   uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint dm_images_path_check
    check (path = 'anh/' || situation_id || '/' || id::text || '.webp' or path = 'anh/' || situation_id || '/' || id::text || '.jpg'),
  -- Đã đăng: phải khai tác giả + giấy phép; ảnh không tự chụp / tự vẽ phải có đường dẫn nguồn
  constraint dm_images_publish_check
    check (status <> 'da_dang' or (author is not null and license is not null
                                   and (license = 'Tự chụp / tự vẽ' or source_url is not null)))
);
create index if not exists dm_images_situation_idx on public.dm_images (situation_id, sort_order);
-- Mỗi tình huống tối đa một ảnh bìa
create unique index if not exists dm_images_one_cover on public.dm_images (situation_id) where is_cover;

create table if not exists public.dm_sources (
  id            uuid primary key default gen_random_uuid(),
  situation_id  text not null check (situation_id ~ '^BM[0-9]{3}$'),
  title         text not null check (char_length(trim(title)) between 3 and 200),
  url           text not null check (url ~ '^https://[^\s]+$' and char_length(url) <= 500),
  publisher     text check (publisher is null or char_length(publisher) <= 120),
  note          text check (note is null or char_length(note) <= 300),
  sort_order    int not null default 0 check (sort_order between 0 and 999),
  status        text not null default 'nhap' check (status in ('nhap', 'da_dang', 'an')),
  created_by    uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists dm_sources_situation_idx on public.dm_sources (situation_id, sort_order);

create table if not exists public.dm_contexts (
  situation_id        text primary key check (situation_id ~ '^BM[0-9]{3}$'),
  nguyen_nhan         text not null default '' check (char_length(nguyen_nhan) <= 1000),
  loai_xe_thuong_gap  text not null default '' check (char_length(loai_xe_thuong_gap) <= 1000),
  loai_duong          text not null default '' check (char_length(loai_duong) <= 1000),
  xe_co_mat           text not null default '' check (char_length(xe_co_mat) <= 1000),
  mat_do              text not null default '' check (char_length(mat_do) <= 1000),
  bien_bao            text not null default '' check (char_length(bien_bao) <= 1000),
  dac_biet            text not null default '' check (char_length(dac_biet) <= 1000),
  updated_by          uuid references public.profiles(id) on delete set null,
  updated_at          timestamptz not null default now()
);

alter table public.dm_images enable row level security;
alter table public.dm_sources enable row level security;
alter table public.dm_contexts enable row level security;
revoke all on public.dm_images, public.dm_sources, public.dm_contexts from anon, authenticated;
-- Chỉ ĐỌC qua RLS; ghi qua hàm admin_dm_*
grant select on public.dm_images, public.dm_sources, public.dm_contexts to anon, authenticated;
grant select, insert, update, delete on public.dm_images, public.dm_sources, public.dm_contexts to service_role;

drop policy if exists dm_images_public on public.dm_images;
create policy dm_images_public on public.dm_images for select to anon, authenticated using (status = 'da_dang');
drop policy if exists dm_images_admin on public.dm_images;
create policy dm_images_admin on public.dm_images for select to authenticated using (public.dm_can_edit());

drop policy if exists dm_sources_public on public.dm_sources;
create policy dm_sources_public on public.dm_sources for select to anon, authenticated using (status = 'da_dang');
drop policy if exists dm_sources_admin on public.dm_sources;
create policy dm_sources_admin on public.dm_sources for select to authenticated using (public.dm_can_edit());

drop policy if exists dm_contexts_read on public.dm_contexts;
create policy dm_contexts_read on public.dm_contexts for select to anon, authenticated using (true);

-- ---------------------------------------------------------------------
-- 4. Hàm quản trị (chỉ authenticated; tự kiểm quyền "diem_mu" + 2 lớp)
-- ---------------------------------------------------------------------

-- Đăng ký ảnh VỪA tải lên kho (tệp phải có thật trong kho). Ảnh mới luôn ở trạng thái nháp.
create or replace function public.admin_dm_image_add(p_path text, p_bytes int, p_width int, p_height int, p_alt text)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  v_id uuid;
  v_sit text;
  v_order int;
begin
  perform public.contest_require(array['diem_mu']);
  if p_path is null or p_path !~ '^anh/BM[0-9]{3}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(webp|jpg)$' then
    raise exception 'dm_invalid:path' using errcode = '22023';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'thoat-diem-mu' and o.name = p_path) then
    raise exception 'dm_image_missing' using errcode = 'P0002';
  end if;
  v_sit := split_part(p_path, '/', 2);
  v_id := substr(split_part(p_path, '/', 3), 1, 36)::uuid;
  select coalesce(max(sort_order) + 1, 0) into v_order from public.dm_images where situation_id = v_sit;
  insert into public.dm_images (id, situation_id, path, bytes, width, height, alt, sort_order, uploaded_by)
  values (v_id, v_sit, p_path, p_bytes, p_width, p_height, trim(p_alt), least(v_order, 999), (select auth.uid()));
  perform public.admin_log('dm.image_add', v_id, jsonb_build_object('situation', v_sit, 'path', p_path));
  return v_id;
exception
  when check_violation or not_null_violation or invalid_text_representation then
    raise exception 'dm_invalid:image' using errcode = '22023';
  when unique_violation then
    raise exception 'dm_invalid:duplicate' using errcode = '22023';
end $$;

-- Sửa thông tin một ảnh. p_data: kind, alt, caption, author, source_title, source_url, license, sort_order, status
-- (khoá vắng mặt = giữ nguyên; chuỗi rỗng = xoá giá trị).
create or replace function public.admin_dm_image_update(p_id uuid, p_data jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  k text;
begin
  perform public.contest_require(array['diem_mu']);
  if p_data is null or jsonb_typeof(p_data) <> 'object' then raise exception 'dm_invalid:data' using errcode = '22023'; end if;
  for k in select jsonb_object_keys(p_data) loop
    if k <> all (array['kind', 'alt', 'caption', 'author', 'source_title', 'source_url', 'license', 'sort_order', 'status']) then
      raise exception 'dm_invalid:key' using errcode = '22023';
    end if;
  end loop;
  update public.dm_images set
    kind         = case when p_data ? 'kind' then p_data->>'kind' else kind end,
    alt          = case when p_data ? 'alt' then trim(p_data->>'alt') else alt end,
    caption      = case when p_data ? 'caption' then nullif(trim(p_data->>'caption'), '') else caption end,
    author       = case when p_data ? 'author' then nullif(trim(p_data->>'author'), '') else author end,
    source_title = case when p_data ? 'source_title' then nullif(trim(p_data->>'source_title'), '') else source_title end,
    source_url   = case when p_data ? 'source_url' then nullif(trim(p_data->>'source_url'), '') else source_url end,
    license      = case when p_data ? 'license' then nullif(p_data->>'license', '') else license end,
    sort_order   = case when p_data ? 'sort_order' then (p_data->>'sort_order')::int else sort_order end,
    status       = case when p_data ? 'status' then p_data->>'status' else status end,
    updated_at   = now()
  where id = p_id;
  if not found then raise exception 'dm_image_missing' using errcode = 'P0002'; end if;
  perform public.admin_log('dm.image_edit', p_id, p_data);
exception
  when check_violation or not_null_violation or invalid_text_representation then
    -- thường gặp nhất: chuyển "đã đăng" khi thiếu tác giả / giấy phép / nguồn
    raise exception 'dm_invalid:image' using errcode = '22023';
end $$;

-- Đặt ảnh bìa của tình huống (bỏ bìa các ảnh khác cùng tình huống)
create or replace function public.admin_dm_image_set_cover(p_id uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  v_sit text;
begin
  perform public.contest_require(array['diem_mu']);
  select situation_id into v_sit from public.dm_images where id = p_id;
  if v_sit is null then raise exception 'dm_image_missing' using errcode = 'P0002'; end if;
  update public.dm_images set is_cover = false, updated_at = now() where situation_id = v_sit and is_cover and id <> p_id;
  update public.dm_images set is_cover = true, updated_at = now() where id = p_id;
  perform public.admin_log('dm.image_cover', p_id, jsonb_build_object('situation', v_sit));
end $$;

-- Xoá ảnh khỏi danh sách; trả về đường dẫn để trang quản trị xoá tệp trong kho.
create or replace function public.admin_dm_image_delete(p_id uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  v_path text;
begin
  perform public.contest_require(array['diem_mu']);
  delete from public.dm_images where id = p_id returning path into v_path;
  if v_path is null then raise exception 'dm_image_missing' using errcode = 'P0002'; end if;
  perform public.admin_log('dm.image_delete', p_id, jsonb_build_object('path', v_path));
  return v_path;
end $$;

-- Thêm (p_id null) hoặc sửa một nguồn tham khảo
create or replace function public.admin_dm_source_save(p_id uuid, p_situation text, p_title text, p_url text, p_publisher text,
                                                      p_note text, p_sort int, p_status text)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  v_id uuid;
begin
  perform public.contest_require(array['diem_mu']);
  if p_id is null then
    insert into public.dm_sources (situation_id, title, url, publisher, note, sort_order, status, created_by)
    values (p_situation, trim(p_title), trim(p_url), nullif(trim(p_publisher), ''), nullif(trim(p_note), ''), coalesce(p_sort, 0),
            coalesce(p_status, 'nhap'), (select auth.uid()))
    returning id into v_id;
  else
    update public.dm_sources set title = trim(p_title), url = trim(p_url), publisher = nullif(trim(p_publisher), ''),
                                 note = nullif(trim(p_note), ''), sort_order = coalesce(p_sort, sort_order),
                                 status = coalesce(p_status, status), updated_at = now()
     where id = p_id returning id into v_id;
    if v_id is null then raise exception 'dm_source_missing' using errcode = 'P0002'; end if;
  end if;
  perform public.admin_log('dm.source_save', v_id, jsonb_build_object('situation', p_situation, 'url', p_url, 'status', p_status));
  return v_id;
exception
  when check_violation or not_null_violation then
    raise exception 'dm_invalid:source' using errcode = '22023';
end $$;

create or replace function public.admin_dm_source_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['diem_mu']);
  delete from public.dm_sources where id = p_id;
  if not found then raise exception 'dm_source_missing' using errcode = 'P0002'; end if;
  perform public.admin_log('dm.source_delete', p_id, '{}'::jsonb);
end $$;

-- Lưu 7 mục bối cảnh (p_data null = xoá). Chỉ nhận đúng 7 khoá, giá trị là chữ.
create or replace function public.admin_dm_context_save(p_situation text, p_data jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  k text;
  keys text[] := array['nguyen_nhan', 'loai_xe_thuong_gap', 'loai_duong', 'xe_co_mat', 'mat_do', 'bien_bao', 'dac_biet'];
begin
  perform public.contest_require(array['diem_mu']);
  if p_situation is null or p_situation !~ '^BM[0-9]{3}$' then raise exception 'dm_invalid:situation' using errcode = '22023'; end if;
  if p_data is null then
    delete from public.dm_contexts where situation_id = p_situation;
  else
    if jsonb_typeof(p_data) <> 'object' then raise exception 'dm_invalid:data' using errcode = '22023'; end if;
    for k in select jsonb_object_keys(p_data) loop
      if k <> all (keys) or jsonb_typeof(p_data->k) <> 'string' then raise exception 'dm_invalid:key' using errcode = '22023'; end if;
    end loop;
    insert into public.dm_contexts as c (situation_id, nguyen_nhan, loai_xe_thuong_gap, loai_duong, xe_co_mat, mat_do, bien_bao, dac_biet,
                                         updated_by, updated_at)
    values (p_situation, trim(coalesce(p_data->>'nguyen_nhan', '')), trim(coalesce(p_data->>'loai_xe_thuong_gap', '')),
            trim(coalesce(p_data->>'loai_duong', '')), trim(coalesce(p_data->>'xe_co_mat', '')), trim(coalesce(p_data->>'mat_do', '')),
            trim(coalesce(p_data->>'bien_bao', '')), trim(coalesce(p_data->>'dac_biet', '')), (select auth.uid()), now())
    on conflict (situation_id) do update set
      nguyen_nhan = excluded.nguyen_nhan, loai_xe_thuong_gap = excluded.loai_xe_thuong_gap, loai_duong = excluded.loai_duong,
      xe_co_mat = excluded.xe_co_mat, mat_do = excluded.mat_do, bien_bao = excluded.bien_bao, dac_biet = excluded.dac_biet,
      updated_by = excluded.updated_by, updated_at = now();
  end if;
  perform public.admin_log('dm.context_save', null, jsonb_build_object('situation', p_situation));
exception
  when check_violation then
    raise exception 'dm_invalid:context' using errcode = '22023';
end $$;

-- ---------------------------------------------------------------------
-- 5. Quyền thực thi
-- ---------------------------------------------------------------------
revoke all on function public.dm_can_edit(), public.dm_licenses(),
  public.admin_dm_image_add(text, int, int, int, text), public.admin_dm_image_update(uuid, jsonb),
  public.admin_dm_image_set_cover(uuid), public.admin_dm_image_delete(uuid),
  public.admin_dm_source_save(uuid, text, text, text, text, text, int, text), public.admin_dm_source_delete(uuid),
  public.admin_dm_context_save(text, jsonb)
  from public, anon;
-- policy RLS + kho gọi dm_can_edit() dưới vai trò authenticated
grant execute on function public.dm_can_edit() to authenticated;
grant execute on function public.dm_licenses() to authenticated;
grant execute on function public.admin_dm_image_add(text, int, int, int, text) to authenticated;
grant execute on function public.admin_dm_image_update(uuid, jsonb) to authenticated;
grant execute on function public.admin_dm_image_set_cover(uuid) to authenticated;
grant execute on function public.admin_dm_image_delete(uuid) to authenticated;
grant execute on function public.admin_dm_source_save(uuid, text, text, text, text, text, int, text) to authenticated;
grant execute on function public.admin_dm_source_delete(uuid) to authenticated;
grant execute on function public.admin_dm_context_save(text, jsonb) to authenticated;

commit;
