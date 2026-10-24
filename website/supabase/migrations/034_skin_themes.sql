-- =====================================================================
-- 034 – GIAO DIỆN XE · BỘ GIAO DIỆN SỰ KIỆN (GĐ3, người dùng 24/10). Chạy SAU 033. Chạy lại được.
--   Bộ giao diện = tên ("Tháng ATGT", "Khai giảng"…), ghi chú, và giao diện của MỘT SỐ xe (chỉ xe muốn đổi). Quản trị
--   bật / tắt BẰNG TAY (không tự theo ngày – người dùng chốt). Chỉ MỘT bộ được bật tại một thời điểm.
--   Web dùng: xe có trong bộ đang bật → giao diện của bộ; xe khác → giao diện thường đang dùng (033); tắt bộ → về thường.
--   Quyền "skins" + đăng nhập 2 lớp. Mọi thao tác ghi nhật ký (admin_log).
--
-- SECURITY:
--   * Ai cũng đọc được kết quả đang dùng (skins_public, nay gộp cả bộ đang bật) – chỉ màu / chữ hiển thị.
--   * Mỗi giao diện trong bộ kiểm như 033 (vehicle_skin_check); mã xe phải có trong danh mục; tối đa 16 xe / bộ.
-- =====================================================================

begin;

create table if not exists public.skin_themes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name) between 2 and 60),
  note        text check (note is null or char_length(note) <= 300),
  skins       jsonb not null default '{}'::jsonb check (jsonb_typeof(skins) = 'object'),
  active      boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  updated_by  uuid references public.profiles(id) on delete set null
);
-- chỉ một bộ được bật
create unique index if not exists skin_themes_one_active on public.skin_themes (active) where active;
alter table public.skin_themes enable row level security;
revoke all on public.skin_themes from anon, authenticated;
grant select, insert, update, delete on public.skin_themes to service_role;

-- Công khai: giao diện đang dùng = giao diện thường (033) đè bởi bộ sự kiện đang bật
create or replace function public.skins_public()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce((select jsonb_object_agg(s.id, s.published) from public.vehicle_skins s where s.published is not null), '{}'::jsonb)
      || coalesce((select t.skins from public.skin_themes t where t.active), '{}'::jsonb);
$$;

-- Quản trị: mọi bộ (bộ đang bật lên đầu)
create or replace function public.admin_themes()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['skins']);
  return coalesce((select jsonb_agg(to_jsonb(t) || jsonb_build_object('updated_by_name',
             (select p.display_name from public.profiles p where p.id = t.updated_by)) order by t.active desc, t.updated_at desc)
    from public.skin_themes t), '[]'::jsonb);
end $$;

-- Tạo (p_id null) / sửa một bộ. Trả về mã bộ.
create or replace function public.admin_theme_save(p_id uuid, p_name text, p_note text, p_skins jsonb)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  k text;
  v jsonb;
  v_id uuid := p_id;
begin
  perform public.contest_require(array['skins']);
  if char_length(coalesce(trim(p_name), '')) not between 2 and 60 or char_length(coalesce(p_note, '')) > 300
     or jsonb_typeof(p_skins) <> 'object' or pg_column_size(p_skins) > 60000
     or (select count(*) from jsonb_object_keys(p_skins)) > 16 then
    raise exception 'theme_invalid' using errcode = '22023';
  end if;
  for k, v in select * from jsonb_each(p_skins) loop
    if not (k = any (public.vehicle_skin_ids())) or jsonb_typeof(v) <> 'object' then
      raise exception 'theme_invalid:skin' using errcode = '22023';
    end if;
    perform public.vehicle_skin_check(v);
  end loop;
  if v_id is null then
    insert into public.skin_themes (name, note, skins, updated_by)
    values (trim(p_name), nullif(trim(coalesce(p_note, '')), ''), p_skins, (select auth.uid())) returning id into v_id;
    perform public.admin_log('theme.create', v_id, jsonb_build_object('name', trim(p_name)));
  else
    update public.skin_themes set name = trim(p_name), note = nullif(trim(coalesce(p_note, '')), ''), skins = p_skins,
      updated_at = now(), updated_by = (select auth.uid()) where id = v_id;
    if not found then raise exception 'theme_not_found' using errcode = 'P0002'; end if;
    perform public.admin_log('theme.save', v_id, jsonb_build_object('name', trim(p_name)));
  end if;
  return v_id;
end $$;

-- Bật một bộ (tắt bộ đang bật khác); p_id null = tắt mọi bộ (về giao diện thường)
create or replace function public.admin_theme_activate(p_id uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['skins']);
  if p_id is not null and not exists (select 1 from public.skin_themes t where t.id = p_id) then
    raise exception 'theme_not_found' using errcode = 'P0002';
  end if;
  update public.skin_themes set active = false where active and id is distinct from p_id;
  if p_id is not null then
    update public.skin_themes set active = true, updated_by = (select auth.uid()) where id = p_id;
  end if;
  perform public.admin_log(case when p_id is null then 'theme.deactivate' else 'theme.activate' end, p_id, '{}'::jsonb);
end $$;

-- Xoá một bộ (đang bật thì phải tắt trước)
create or replace function public.admin_theme_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.skin_themes;
begin
  perform public.contest_require(array['skins']);
  select * into v from public.skin_themes t where t.id = p_id;
  if v.id is null then raise exception 'theme_not_found' using errcode = 'P0002'; end if;
  if v.active then raise exception 'theme_active' using errcode = '22023'; end if;
  delete from public.skin_themes where id = p_id;
  perform public.admin_log('theme.delete', p_id, jsonb_build_object('name', v.name));
end $$;

revoke all on function public.admin_themes(), public.admin_theme_save(uuid, text, text, jsonb), public.admin_theme_activate(uuid),
  public.admin_theme_delete(uuid) from public, anon, authenticated;
grant execute on function public.skins_public() to anon, authenticated;
grant execute on function public.admin_themes() to authenticated;
grant execute on function public.admin_theme_save(uuid, text, text, jsonb) to authenticated;
grant execute on function public.admin_theme_activate(uuid) to authenticated;
grant execute on function public.admin_theme_delete(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';
