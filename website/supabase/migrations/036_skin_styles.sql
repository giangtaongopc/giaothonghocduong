-- =====================================================================
-- 036 – GIAO DIỆN XE · KIỂU XE CÙNG KHUNG – GĐ4b (người dùng 26/10). Chạy SAU 035. Chạy lại được.
--   Dòng xe chạy nền có thêm "styles": danh sách kiểu xe được bật (ô tô: sedan / taxi / suv / ban-tai; xe máy: tay-ga /
--   xe-so / xe-dap-dien – danh mục trong src/game/skins/specs.ts). Cùng kích thước khung → không đổi mô phỏng giao thông.
--   Chỉ thay hàm kiểm tra dữ liệu (thêm khoá styles: 1–8 mã kiểu dạng chữ thường + gạch nối); trình duyệt lọc lại theo
--   danh mục (kiểu lạ bị bỏ qua).
-- =====================================================================

begin;

-- Kiểm tra giao diện gửi lên (033, 035) + khoá styles
create or replace function public.vehicle_skin_check(p jsonb)
returns void language plpgsql set search_path = '' stable as $$
declare
  k text;
  v jsonb;
begin
  if p is null then return; end if;
  if jsonb_typeof(p) <> 'object' or pg_column_size(p) > 6000
     or exists (select 1 from jsonb_object_keys(p) x where x not in ('colors', 'texts', 'palette', 'decals', 'styles')) then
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
  if p ? 'styles' then
    if jsonb_typeof(p -> 'styles') <> 'array' or jsonb_array_length(p -> 'styles') not between 1 and 8
       or exists (select 1 from jsonb_array_elements(p -> 'styles') c
                   where jsonb_typeof(c) <> 'string' or (c #>> '{}') !~ '^[a-z-]{2,20}$') then
      raise exception 'skin_invalid:styles' using errcode = '22023';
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

revoke all on function public.vehicle_skin_check(jsonb) from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
