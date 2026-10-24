-- =====================================================================
-- 033 – GIAO DIỆN XE (ngoại hình mô hình 3D) – GĐ2 (người dùng 24/10). Chạy SAU 032 (độc lập). Chạy lại được.
--   Quản trị đổi màu từng phần, biểu ngữ / chữ, bảng màu dòng xe nền của 16 giao diện xe (danh mục trong code:
--   src/game/skins/specs.ts – test skinsDb.test.ts kiểm danh sách mã ở đây khớp code). KHÔNG có kích thước xe.
--   * Mỗi giao diện: BẢN NHÁP (đang sửa, chỉ quản trị thấy khi xem trước) và BẢN ĐANG DÙNG (mọi người thấy).
--     Xuất bản = chép nháp sang đang dùng. Nháp rỗng = về mặc định (xuất bản thì web dùng lại màu gốc).
--   * Quyền mới "skins" (Giao diện xe) + đăng nhập 2 lớp (contest_require). Mọi thao tác ghi nhật ký (admin_log).
--
-- SECURITY:
--   * Ai cũng đọc được bản ĐANG DÙNG (skins_public) – chỉ là màu / chữ hiển thị. Không đọc thẳng bảng.
--   * Máy chủ kiểm tra dữ liệu: chỉ các khoá colors / texts / palette; màu dạng #RRGGBB; chữ ≤ 80 ký tự; bảng màu
--     ≤ 16 màu; cả gói ≤ 6 KB. Trình duyệt còn lọc lại theo danh mục (ô nào không có trong danh mục bị bỏ qua).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Quyền mới "skins"
-- ---------------------------------------------------------------------
alter table public.admin_permissions drop constraint if exists admin_permissions_perms_check;
alter table public.admin_permissions add constraint admin_permissions_perms_check
  check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
                        'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins']);

create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
               'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins'];
$$;

-- ---------------------------------------------------------------------
-- 2. Bảng giao diện xe
-- ---------------------------------------------------------------------
-- Danh sách mã giao diện (khớp src/game/skins/specs.ts)
create or replace function public.vehicle_skin_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['container', 'xe-tai-man-choi', 'xe-tai', 'xe-tron-be-tong', 'xe-bon-xang-dau', 'xe-buyt', 'xe-giuong-nam',
               'xe-em', 'xe-thi-a1', 'trung-tam-sa-hinh', 'dong-xe-may', 'dong-o-to', 'dong-xe-buyt', 'dong-xe-tai',
               'dong-xe-lon-dau', 'dong-xe-lon-thung'];
$$;

create table if not exists public.vehicle_skins (
  id                text primary key,
  draft             jsonb,
  published         jsonb,
  draft_updated_at  timestamptz,
  published_at      timestamptz,
  updated_by        uuid references public.profiles(id) on delete set null
);
alter table public.vehicle_skins drop constraint if exists vehicle_skins_id_check;
alter table public.vehicle_skins add constraint vehicle_skins_id_check check (id = any (public.vehicle_skin_ids()));
alter table public.vehicle_skins enable row level security;
revoke all on public.vehicle_skins from anon, authenticated;
grant select, insert, update, delete on public.vehicle_skins to service_role;

-- Kiểm tra một giao diện gửi lên (null = về mặc định). Sai dạng → lỗi 22023.
create or replace function public.vehicle_skin_check(p jsonb)
returns void language plpgsql set search_path = '' immutable as $$
declare
  k text;
  v jsonb;
begin
  if p is null then return; end if;
  if jsonb_typeof(p) <> 'object' or pg_column_size(p) > 6000
     or exists (select 1 from jsonb_object_keys(p) x where x not in ('colors', 'texts', 'palette')) then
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
end $$;

-- ---------------------------------------------------------------------
-- 3. Hàm
-- ---------------------------------------------------------------------
-- Công khai: giao diện đang dùng {mã: {colors, texts, palette}} (mã không có = mặc định)
create or replace function public.skins_public()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_object_agg(s.id, s.published), '{}'::jsonb) from public.vehicle_skins s where s.published is not null;
$$;

-- Quản trị: mọi giao diện đã chỉnh (nháp + đang dùng + ai sửa)
create or replace function public.admin_skins()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['skins']);
  return coalesce((select jsonb_agg(to_jsonb(s) || jsonb_build_object('updated_by_name',
             (select p.display_name from public.profiles p where p.id = s.updated_by)) order by s.id)
    from public.vehicle_skins s), '[]'::jsonb);
end $$;

-- Lưu nháp (null = nháp "về mặc định")
create or replace function public.admin_skin_save_draft(p_id text, p_value jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['skins']);
  if not (p_id = any (public.vehicle_skin_ids())) then raise exception 'skin_invalid:id' using errcode = '22023'; end if;
  perform public.vehicle_skin_check(p_value);
  insert into public.vehicle_skins as s (id, draft, draft_updated_at, updated_by)
  values (p_id, p_value, now(), (select auth.uid()))
  on conflict (id) do update set draft = excluded.draft, draft_updated_at = now(), updated_by = excluded.updated_by;
  perform public.admin_log('skin.save_draft', null, jsonb_build_object('id', p_id));
end $$;

-- Xuất bản: bản nháp thành bản đang dùng (nháp rỗng → về mặc định cho mọi người)
create or replace function public.admin_skin_publish(p_id text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.vehicle_skins;
begin
  perform public.contest_require(array['skins']);
  select * into v from public.vehicle_skins s where s.id = p_id;
  if v.id is null then raise exception 'skin_not_found' using errcode = 'P0002'; end if;
  update public.vehicle_skins set published = v.draft, published_at = now(), updated_by = (select auth.uid()) where id = p_id;
  perform public.admin_log('skin.publish', null, jsonb_build_object('id', p_id, 'default', v.draft is null));
end $$;

revoke all on function public.vehicle_skin_ids(), public.vehicle_skin_check(jsonb), public.skins_public(), public.admin_skins(),
  public.admin_skin_save_draft(text, jsonb), public.admin_skin_publish(text) from public, anon, authenticated;
grant execute on function public.skins_public() to anon, authenticated;
grant execute on function public.admin_skins() to authenticated;
grant execute on function public.admin_skin_save_draft(text, jsonb) to authenticated;
grant execute on function public.admin_skin_publish(text) to authenticated;

commit;

notify pgrst, 'reload schema';
