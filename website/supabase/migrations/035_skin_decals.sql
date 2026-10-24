-- =====================================================================
-- 035 – GIAO DIỆN XE · ẢNH DÁN (logo trường, nhà tài trợ, hình dán) – GĐ4a (người dùng 24/10). Chạy SAU 034. Chạy lại được.
--   * Ảnh tải lên qua Edge Function skin-media (quyền "skins" + 2 lớp): chỉ PNG / JPG / WebP, nhận diện loại tệp bằng nội
--     dung, xoá EXIF / GPS (mediaSanitize), ≤ 800 KB, ≤ 2048 px. Ảnh mới: CHỜ DUYỆT.
--   * Duyệt: quản trị cao nhất duyệt mọi ảnh; quản trị khác có quyền "skins" duyệt ảnh của NGƯỜI KHÁC (không tự duyệt ảnh
--     mình tải). Chỉ ảnh ĐÃ DUYỆT mới gắn được lên xe; ảnh bị từ chối / xoá thì web tự bỏ khỏi xe.
--   * Giao diện xe có thêm khoá "decals": {ô dán: mã ảnh | null}.
--
-- SECURITY:
--   * Kho ảnh vehicle-decals CÔNG KHAI để đọc (ảnh dán ai cũng thấy trên xe) nhưng KHÔNG có chính sách ghi cho client:
--     chỉ Edge Function (service role) ghi / xoá – ảnh luôn qua bước làm sạch.
--   * Bảng skin_assets chỉ service role ghi; quản trị xem / duyệt / xoá qua hàm (có nhật ký).
--   * skins_public trả đường dẫn của ảnh ĐÃ DUYỆT đang được dùng (khoá "_assets").
-- =====================================================================

begin;

-- Kho ảnh công khai (đọc), giới hạn dung lượng + loại tệp ở cả tầng lưu trữ
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('vehicle-decals', 'vehicle-decals', true, 819200, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 819200, allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp'];

create table if not exists public.skin_assets (
  id           uuid primary key default gen_random_uuid(),
  path         text not null unique check (path ~ '^decals/[0-9a-f-]{36}\.(png|jpg|webp)$'),
  mime         text not null check (mime in ('image/png', 'image/jpeg', 'image/webp')),
  bytes        int not null check (bytes between 1 and 819200),
  width        int not null check (width between 1 and 2048),
  height       int not null check (height between 1 and 2048),
  sha256       text not null unique check (sha256 ~ '^[0-9a-f]{64}$'),
  title        text check (title is null or char_length(title) between 1 and 80),
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note         text check (note is null or char_length(note) <= 300),
  uploaded_by  uuid references public.profiles(id) on delete set null,
  uploaded_at  timestamptz not null default now(),
  reviewed_by  uuid references public.profiles(id) on delete set null,
  reviewed_at  timestamptz
);
alter table public.skin_assets enable row level security;
revoke all on public.skin_assets from anon, authenticated;
grant select, insert, update, delete on public.skin_assets to service_role;

-- Kiểm tra giao diện gửi lên (033) + khoá decals: mỗi ô dán là mã ảnh ĐÃ DUYỆT hoặc null
create or replace function public.vehicle_skin_check(p jsonb)
returns void language plpgsql set search_path = '' stable as $$
declare
  k text;
  v jsonb;
begin
  if p is null then return; end if;
  if jsonb_typeof(p) <> 'object' or pg_column_size(p) > 6000
     or exists (select 1 from jsonb_object_keys(p) x where x not in ('colors', 'texts', 'palette', 'decals')) then
    raise exception 'skin_invalid' using errcode = '22023';
  end if;
  if p ? 'colors' then
    if jsonb_typeof(p -> 'colors') <> 'object' then raise exception 'skin_invalid:colors' using errcode = '22023'; end if;
    for k, v in select * from jsonb_each(p -> 'colors') loop
      if k !~ '^[A-Za-z]{1,24}$' or jsonb_typeof(v) <> 'string' or (v #>> '{}') !~ '^#[0-9A-Fa-f]{6}$' then
        raise exception 'skin_invalid:colors' using errcode = '22023';
      end if;
    end loop;
  end if;
  if p ? 'texts' then
    if jsonb_typeof(p -> 'texts') <> 'object' then raise exception 'skin_invalid:texts' using errcode = '22023'; end if;
    for k, v in select * from jsonb_each(p -> 'texts') loop
      if k !~ '^[A-Za-z]{1,24}$' or jsonb_typeof(v) <> 'object'
         or char_length(coalesce(v ->> 'text', '')) not between 1 and 80
         or coalesce(v ->> 'bg', '') !~ '^#[0-9A-Fa-f]{6}$' or coalesce(v ->> 'fg', '') !~ '^#[0-9A-Fa-f]{6}$' then
        raise exception 'skin_invalid:texts' using errcode = '22023';
      end if;
    end loop;
  end if;
  if p ? 'palette' then
    if jsonb_typeof(p -> 'palette') <> 'array' or jsonb_array_length(p -> 'palette') not between 1 and 16
       or exists (select 1 from jsonb_array_elements(p -> 'palette') c
                   where jsonb_typeof(c) <> 'string' or (c #>> '{}') !~ '^#[0-9A-Fa-f]{6}$') then
      raise exception 'skin_invalid:palette' using errcode = '22023';
    end if;
  end if;
  if p ? 'decals' then
    if jsonb_typeof(p -> 'decals') <> 'object' then raise exception 'skin_invalid:decals' using errcode = '22023'; end if;
    for k, v in select * from jsonb_each(p -> 'decals') loop
      if k !~ '^[A-Za-z]{1,24}$' then raise exception 'skin_invalid:decals' using errcode = '22023'; end if;
      if jsonb_typeof(v) = 'null' then continue; end if;
      if jsonb_typeof(v) <> 'string' or (v #>> '{}') !~ '^[0-9a-f-]{36}$'
         or not exists (select 1 from public.skin_assets a where a.id = (v #>> '{}')::uuid and a.status = 'approved') then
        raise exception 'skin_invalid:decal_not_approved' using errcode = '22023';
      end if;
    end loop;
  end if;
end $$;

-- Công khai: giao diện đang dùng (thường || bộ đang bật) + đường dẫn các ảnh ĐÃ DUYỆT đang được dùng
create or replace function public.skins_public()
returns jsonb language sql security definer set search_path = '' stable as $$
  with merged as (
    select coalesce((select jsonb_object_agg(s.id, s.published) from public.vehicle_skins s where s.published is not null), '{}'::jsonb)
        || coalesce((select t.skins from public.skin_themes t where t.active), '{}'::jsonb) as m
  ), used as (
    select distinct (d.value #>> '{}') as id
      from merged, jsonb_each(merged.m) sk, jsonb_each(coalesce(sk.value -> 'decals', '{}'::jsonb)) d
     where jsonb_typeof(d.value) = 'string'
  )
  select (select m from merged) || jsonb_build_object('_assets', coalesce((
    select jsonb_object_agg(a.id, a.path) from public.skin_assets a join used u on u.id = a.id::text where a.status = 'approved'), '{}'::jsonb));
$$;

-- Quản trị: kho ảnh dán (mới nhất trước) + ai tải / duyệt + mình duyệt được không
create or replace function public.admin_skin_assets()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_me uuid := (select auth.uid());
  v_super boolean := public.is_super_admin();
begin
  perform public.contest_require(array['skins']);
  return coalesce((select jsonb_agg(to_jsonb(a) - 'sha256' || jsonb_build_object(
             'uploaded_by_name', (select p.display_name from public.profiles p where p.id = a.uploaded_by),
             'reviewed_by_name', (select p.display_name from public.profiles p where p.id = a.reviewed_by),
             'can_review', v_super or a.uploaded_by is distinct from v_me) order by a.uploaded_at desc)
    from public.skin_assets a), '[]'::jsonb);
end $$;

-- Duyệt / từ chối một ảnh (không tự duyệt ảnh mình tải, trừ quản trị cao nhất)
create or replace function public.admin_skin_asset_review(p_id uuid, p_approve boolean, p_note text default null)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.skin_assets;
begin
  perform public.contest_require(array['skins']);
  select * into v from public.skin_assets a where a.id = p_id;
  if v.id is null then raise exception 'asset_not_found' using errcode = 'P0002'; end if;
  if not public.is_super_admin() and v.uploaded_by = (select auth.uid()) then
    raise exception 'asset_self_review' using errcode = '42501';
  end if;
  update public.skin_assets set status = case when p_approve then 'approved' else 'rejected' end,
    note = left(nullif(trim(coalesce(p_note, '')), ''), 300), reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = p_id;
  perform public.admin_log(case when p_approve then 'skin_asset.approve' else 'skin_asset.reject' end, p_id, '{}'::jsonb, p_note);
end $$;

-- Xoá bản ghi ảnh (Edge Function gọi bằng JWT người dùng rồi xoá tệp). Trả về đường dẫn tệp cần xoá.
-- Ảnh đang được dùng (bản đang dùng / nháp / bộ sự kiện) thì không xoá.
create or replace function public.admin_skin_asset_delete(p_id uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.skin_assets;
  v_id text := p_id::text;
begin
  perform public.contest_require(array['skins']);
  select * into v from public.skin_assets a where a.id = p_id;
  if v.id is null then raise exception 'asset_not_found' using errcode = 'P0002'; end if;
  if exists (select 1 from public.vehicle_skins s where coalesce(s.draft::text, '') like '%' || v_id || '%' or coalesce(s.published::text, '') like '%' || v_id || '%')
     or exists (select 1 from public.skin_themes t where t.skins::text like '%' || v_id || '%') then
    raise exception 'asset_in_use' using errcode = '22023';
  end if;
  delete from public.skin_assets where id = p_id;
  perform public.admin_log('skin_asset.delete', p_id, jsonb_build_object('path', v.path));
  return v.path;
end $$;

revoke all on function public.vehicle_skin_check(jsonb), public.admin_skin_assets(), public.admin_skin_asset_review(uuid, boolean, text),
  public.admin_skin_asset_delete(uuid) from public, anon, authenticated;
grant execute on function public.skins_public() to anon, authenticated;
grant execute on function public.admin_skin_assets() to authenticated;
grant execute on function public.admin_skin_asset_review(uuid, boolean, text) to authenticated;
grant execute on function public.admin_skin_asset_delete(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';
