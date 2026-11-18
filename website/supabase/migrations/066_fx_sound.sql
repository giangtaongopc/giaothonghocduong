-- =====================================================================
-- 066 – ÂM THANH & HIỆU ỨNG (người dùng 19/11: "các thứ này đều có table trong database để sau này quản lý thay đổi").
--   Chạy SAU 065 (độc lập). Chạy lại được.
--   Quản trị (trang /admin/am-thanh-hieu-ung) đổi:
--     * fx_sounds   – tiếng của từng sự kiện (đúng / sai / đếm ngược / va chạm / suýt va chạm / còi / chuông …)
--     * fx_music    – nhạc nền từng nơi (trang chủ, sảnh thi đấu, kết quả thi, Chơi nhanh, Sa hình, máy chiếu)
--     * fx_settings – cài đặt cảnh báo & hiệu ứng (một dòng): tự bật tiếng khi bắt đầu chơi, âm lượng, số giây đếm
--                     ngược, thời gian + chữ cảnh báo va chạm / suýt va chạm, rung, pháo giấy
--     * fx_assets   – tệp âm thanh / nhạc tải lên kho site-audio (BẮT BUỘC khai tác giả + giấy phép + nguồn → tự hiện
--                     ở trang /nguon)
--   Danh mục MÃ (sự kiện, nơi phát nhạc, tiếng tổng hợp, tệp đi kèm) nằm trong code src/fx/catalog.ts – test
--   supabase/tests/fxSound.test.ts kiểm danh sách ở đây khớp code. Không có dòng = dùng mặc định trong code.
--   Máy chủ chỉ đổi CÁCH TRÌNH BÀY – không đổi kết quả đúng / sai, khoảng cách an toàn, điểm số.
--   Quyền mới "sound" (Âm thanh & hiệu ứng) + đăng nhập 2 lớp. Mọi thao tác ghi nhật ký (admin_log).
--
-- SECURITY:
--   * Ai cũng đọc được bản ĐANG DÙNG qua fx_public() (chỉ là tiếng / chữ hiển thị + đường dẫn tệp đang dùng + ghi nguồn).
--     Không đọc thẳng bảng (RLS bật, không policy, revoke anon/authenticated).
--   * Kho site-audio CÔNG KHAI để đọc; chỉ người có quyền "sound" + 2 lớp được tải lên / xoá (policy storage.objects),
--     tên tệp bắt buộc dạng audio/<uuid>.<đuôi>; kho tự giới hạn ≤ 4 MB và loại tệp âm thanh (không SVG / HTML).
--     Tệp chỉ dùng được sau khi đăng ký qua admin_fx_register_asset (kiểm tệp có thật trong kho + khai nguồn).
--   * Máy chủ kiểm dữ liệu: nguồn tiếng phải thuộc danh mục (hoặc tệp đã đăng ký), âm lượng 0–1, cài đặt chỉ các khoá
--     cho phép, đúng kiểu, trong giới hạn. Trình duyệt còn lọc lại theo danh mục (catalog.ts merge*).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Quyền mới "sound"
-- ---------------------------------------------------------------------
alter table public.admin_permissions drop constraint if exists admin_permissions_perms_check;
alter table public.admin_permissions add constraint admin_permissions_perms_check
  check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
                        'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal', 'activity', 'sound']);

create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
               'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal', 'activity', 'sound'];
$$;

-- Người đang đăng nhập được sửa âm thanh không (quyền "sound" / quản trị cao nhất + đã đăng nhập 2 lớp)
create or replace function public.fx_can_edit()
returns boolean language sql security definer set search_path = '' stable as $$
  select public.has_any_admin_perm(array['sound']) and public.session_is_aal2();
$$;

-- ---------------------------------------------------------------------
-- 2. Danh mục mã (khớp src/fx/catalog.ts)
-- ---------------------------------------------------------------------
create or replace function public.fx_sound_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['ui.correct', 'ui.wrong', 'ui.tick', 'ui.go', 'ui.complete', 'ui.badge', 'ui.rankup',
               'alert.crash', 'alert.near', 'alert.brake', 'road.horn', 'road.bike_bell', 'road.school_bell'];
$$;

create or replace function public.fx_music_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['home', 'contest.lobby', 'contest.result', 'quick.lobby', 'sahinh.lobby', 'projector'];
$$;

create or replace function public.fx_synth_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['correct', 'wrong', 'tick', 'go', 'complete', 'badge', 'rankup', 'crash', 'near', 'brake', 'horn', 'bell', 'tap'];
$$;

create or replace function public.fx_builtin_ids()
returns text[] language sql immutable set search_path = '' as $$
  select array['horn-car', 'bell-bicycle', 'bell-school'];
$$;

create or replace function public.fx_licenses()
returns text[] language sql immutable set search_path = '' as $$
  select array['CC0 1.0', 'Phạm vi công cộng', 'CC BY 4.0', 'Tự sáng tác / tự thu', 'Có giấy phép sử dụng'];
$$;

-- ---------------------------------------------------------------------
-- 3. Kho tệp site-audio
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-audio', 'site-audio', true, 3145728, array['audio/mpeg', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/aac'])
on conflict (id) do update
  set public = true, file_size_limit = 3145728, allowed_mime_types = array['audio/mpeg', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/aac'];

drop policy if exists site_audio_insert on storage.objects;
create policy site_audio_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'site-audio' and name ~ '^audio/[0-9a-f-]{36}\.(mp3|ogg|webm|m4a|aac)$' and public.fx_can_edit());
drop policy if exists site_audio_delete on storage.objects;
create policy site_audio_delete on storage.objects for delete to authenticated
  using (bucket_id = 'site-audio' and public.fx_can_edit());

-- ---------------------------------------------------------------------
-- 4. Bảng
-- ---------------------------------------------------------------------
create table if not exists public.fx_assets (
  id            uuid primary key,
  path          text not null unique check (path ~ '^audio/[0-9a-f-]{36}\.(mp3|ogg|webm|m4a|aac)$'),
  mime          text not null check (mime in ('audio/mpeg', 'audio/ogg', 'audio/webm', 'audio/mp4', 'audio/aac')),
  bytes         int not null check (bytes between 1 and 3145728),
  duration_sec  numeric(7, 2) check (duration_sec is null or duration_sec between 0.05 and 900),
  title         text not null check (char_length(title) between 1 and 80),
  author        text not null check (char_length(author) between 1 and 120),
  license       text not null,
  source_url    text check (source_url is null or (source_url ~ '^https://[^\s]+$' and char_length(source_url) <= 300)),
  uploaded_by   uuid references public.profiles(id) on delete set null,
  uploaded_at   timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint fx_assets_license_check check (license = any (public.fx_licenses())),
  -- tệp lấy từ nơi khác phải có đường dẫn nguồn (chỉ "tự sáng tác / tự thu" được bỏ trống)
  constraint fx_assets_source_check check (license = 'Tự sáng tác / tự thu' or source_url is not null)
);

create table if not exists public.fx_sounds (
  id          text primary key,
  src         text not null,
  vol         real not null check (vol between 0 and 1),
  enabled     boolean not null default true,
  updated_by  uuid references public.profiles(id) on delete set null,
  updated_at  timestamptz not null default now()
);
alter table public.fx_sounds drop constraint if exists fx_sounds_id_check;
alter table public.fx_sounds add constraint fx_sounds_id_check check (id = any (public.fx_sound_ids()));

create table if not exists public.fx_music (
  id          text primary key,
  src         text not null,
  vol         real not null check (vol between 0 and 1),
  loop        boolean not null default true,
  enabled     boolean not null default true,
  updated_by  uuid references public.profiles(id) on delete set null,
  updated_at  timestamptz not null default now()
);
alter table public.fx_music drop constraint if exists fx_music_id_check;
alter table public.fx_music add constraint fx_music_id_check check (id = any (public.fx_music_ids()));

create table if not exists public.fx_settings (
  id          smallint primary key default 1 check (id = 1),
  value       jsonb not null,
  updated_by  uuid references public.profiles(id) on delete set null,
  updated_at  timestamptz not null default now()
);

alter table public.fx_assets enable row level security;
alter table public.fx_sounds enable row level security;
alter table public.fx_music enable row level security;
alter table public.fx_settings enable row level security;
revoke all on public.fx_assets, public.fx_sounds, public.fx_music, public.fx_settings from anon, authenticated;
grant select, insert, update, delete on public.fx_assets, public.fx_sounds, public.fx_music, public.fx_settings to service_role;

-- ---------------------------------------------------------------------
-- 5. Kiểm tra dữ liệu
-- ---------------------------------------------------------------------
-- Nguồn tiếng: none | synth:<mã> | file:<mã> | asset:<mã tệp đã đăng ký>. Sai → lỗi 22023.
create or replace function public.fx_source_check(p text)
returns void language plpgsql security definer set search_path = '' stable as $$
declare
  k text := split_part(coalesce(p, ''), ':', 1);
  v text := substr(coalesce(p, ''), char_length(split_part(coalesce(p, ''), ':', 1)) + 2);
begin
  if p = 'none' then return; end if;
  if k = 'synth' and v = any (public.fx_synth_ids()) then return; end if;
  if k = 'file' and v = any (public.fx_builtin_ids()) then return; end if;
  if k = 'asset' and v ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    -- chỉ ép kiểu sau khi đã đúng dạng
    if exists (select 1 from public.fx_assets a where a.id = v::uuid) then return; end if;
  end if;
  raise exception 'fx_invalid:src' using errcode = '22023';
end $$;

-- Cài đặt: chỉ các khoá cho phép, đúng kiểu, trong giới hạn (khớp mergeSettings trong catalog.ts)
create or replace function public.fx_settings_check(p jsonb)
returns void language plpgsql set search_path = '' immutable as $$
declare
  k text;
  v jsonb;
begin
  if p is null then return; end if;
  if jsonb_typeof(p) <> 'object' or pg_column_size(p) > 2000 then raise exception 'fx_invalid:settings' using errcode = '22023'; end if;
  for k, v in select * from jsonb_each(p) loop
    if k in ('autoSoundOnActivity', 'vibrate', 'shake', 'confetti') then
      if jsonb_typeof(v) <> 'boolean' then raise exception 'fx_invalid:%', k using errcode = '22023'; end if;
    elsif k in ('master', 'music') then
      if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not between 0 and 1 then raise exception 'fx_invalid:%', k using errcode = '22023'; end if;
    elsif k = 'countdown' then
      if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric not in (0, 1, 2, 3, 4, 5) then raise exception 'fx_invalid:countdown' using errcode = '22023'; end if;
    elsif k = 'alertMs' then
      if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric <> trunc((v #>> '{}')::numeric)
         or (v #>> '{}')::numeric not between 800 and 4000 then
        raise exception 'fx_invalid:alertMs' using errcode = '22023';
      end if;
    elsif k in ('crashText', 'nearText') then
      if jsonb_typeof(v) <> 'string' or char_length(trim(v #>> '{}')) not between 1 and 40 then raise exception 'fx_invalid:%', k using errcode = '22023'; end if;
    else
      raise exception 'fx_invalid:settings' using errcode = '22023';
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 6. Hàm công khai
-- ---------------------------------------------------------------------
-- {sounds: {mã: {src, vol, on}}, music: {mã: {src, vol, loop, on}}, settings: {...} | null,
--  assets: {mã tệp: đường dẫn trong kho}, credits: [{title, author, license, source_url}]} – chỉ tệp ĐANG được dùng
create or replace function public.fx_public()
returns jsonb language sql security definer set search_path = '' stable as $$
  with used as (
    select distinct substr(src, 7)::uuid as id from (
      select s.src from public.fx_sounds s where s.enabled and s.src like 'asset:%'
      union all
      select m.src from public.fx_music m where m.enabled and m.src like 'asset:%'
    ) x
  )
  select jsonb_build_object(
    'sounds', coalesce((select jsonb_object_agg(s.id, jsonb_build_object('src', s.src, 'vol', s.vol, 'on', s.enabled)) from public.fx_sounds s), '{}'::jsonb),
    'music', coalesce((select jsonb_object_agg(m.id, jsonb_build_object('src', m.src, 'vol', m.vol, 'loop', m.loop, 'on', m.enabled)) from public.fx_music m), '{}'::jsonb),
    'settings', (select f.value from public.fx_settings f where f.id = 1),
    'assets', coalesce((select jsonb_object_agg(a.id, a.path) from public.fx_assets a join used u on u.id = a.id), '{}'::jsonb),
    'credits', coalesce((select jsonb_agg(jsonb_build_object('title', a.title, 'author', a.author, 'license', a.license, 'source_url', a.source_url)
                                          order by a.title)
                           from public.fx_assets a join used u on u.id = a.id), '[]'::jsonb)
  );
$$;

-- ---------------------------------------------------------------------
-- 7. Hàm quản trị (quyền "sound" + 2 lớp)
-- ---------------------------------------------------------------------
create or replace function public.admin_fx()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['sound']);
  return jsonb_build_object(
    'sounds', coalesce((select jsonb_agg(to_jsonb(s) || jsonb_build_object('updated_by_name', public.contest_profile_name(s.updated_by)) order by s.id)
                          from public.fx_sounds s), '[]'::jsonb),
    'music', coalesce((select jsonb_agg(to_jsonb(m) || jsonb_build_object('updated_by_name', public.contest_profile_name(m.updated_by)) order by m.id)
                         from public.fx_music m), '[]'::jsonb),
    'settings', (select to_jsonb(f) || jsonb_build_object('updated_by_name', public.contest_profile_name(f.updated_by)) from public.fx_settings f where f.id = 1),
    'assets', coalesce((select jsonb_agg(to_jsonb(a) || jsonb_build_object(
                                 'uploaded_by_name', public.contest_profile_name(a.uploaded_by),
                                 'used_by', coalesce((select jsonb_agg(x.id) from (
                                     select s.id from public.fx_sounds s where s.src = 'asset:' || a.id
                                     union all select 'music:' || m.id from public.fx_music m where m.src = 'asset:' || a.id) x), '[]'::jsonb))
                               order by a.uploaded_at desc)
                          from public.fx_assets a), '[]'::jsonb)
  );
end $$;

-- Tiếng một sự kiện (p_src null = về mặc định trong code)
create or replace function public.admin_fx_save_sound(p_id text, p_src text, p_vol real default 0.7, p_on boolean default true)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['sound']);
  if not (p_id = any (public.fx_sound_ids())) then raise exception 'fx_invalid:id' using errcode = '22023'; end if;
  if p_src is null then
    delete from public.fx_sounds where id = p_id;
  else
    perform public.fx_source_check(p_src);
    if p_vol is null or p_vol not between 0 and 1 or p_on is null then raise exception 'fx_invalid:vol' using errcode = '22023'; end if;
    insert into public.fx_sounds as s (id, src, vol, enabled, updated_by, updated_at)
    values (p_id, p_src, p_vol, p_on, (select auth.uid()), now())
    on conflict (id) do update set src = excluded.src, vol = excluded.vol, enabled = excluded.enabled,
                                   updated_by = excluded.updated_by, updated_at = now();
  end if;
  perform public.admin_log('fx.sound', null, jsonb_build_object('id', p_id, 'src', p_src, 'vol', p_vol, 'on', p_on));
end $$;

-- Nhạc nền một nơi (p_src null = về mặc định: không có nhạc)
create or replace function public.admin_fx_save_music(p_id text, p_src text, p_vol real default 0.6, p_loop boolean default true, p_on boolean default true)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['sound']);
  if not (p_id = any (public.fx_music_ids())) then raise exception 'fx_invalid:id' using errcode = '22023'; end if;
  if p_src is null then
    delete from public.fx_music where id = p_id;
  else
    perform public.fx_source_check(p_src);
    if p_vol is null or p_vol not between 0 and 1 or p_loop is null or p_on is null then raise exception 'fx_invalid:vol' using errcode = '22023'; end if;
    insert into public.fx_music as m (id, src, vol, loop, enabled, updated_by, updated_at)
    values (p_id, p_src, p_vol, p_loop, p_on, (select auth.uid()), now())
    on conflict (id) do update set src = excluded.src, vol = excluded.vol, loop = excluded.loop, enabled = excluded.enabled,
                                   updated_by = excluded.updated_by, updated_at = now();
  end if;
  perform public.admin_log('fx.music', null, jsonb_build_object('id', p_id, 'src', p_src, 'vol', p_vol, 'loop', p_loop, 'on', p_on));
end $$;

-- Cài đặt cảnh báo & hiệu ứng (null = khôi phục mặc định)
create or replace function public.admin_fx_save_settings(p_value jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['sound']);
  if p_value is null then
    delete from public.fx_settings where id = 1;
  else
    perform public.fx_settings_check(p_value);
    insert into public.fx_settings as f (id, value, updated_by, updated_at) values (1, p_value, (select auth.uid()), now())
    on conflict (id) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now();
  end if;
  perform public.admin_log('fx.settings', null, jsonb_build_object('value', p_value));
end $$;

-- Đăng ký tệp VỪA tải lên kho (tệp phải có thật trong kho; mã tệp = uuid trong tên tệp)
create or replace function public.admin_fx_register_asset(p_path text, p_mime text, p_bytes int, p_duration numeric,
                                                          p_title text, p_author text, p_license text, p_source_url text)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  v_id uuid;
begin
  perform public.contest_require(array['sound']);
  if p_path is null or p_path !~ '^audio/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp3|ogg|webm|m4a|aac)$' then
    raise exception 'fx_invalid:path' using errcode = '22023';
  end if;
  if not exists (select 1 from storage.objects o where o.bucket_id = 'site-audio' and o.name = p_path) then
    raise exception 'fx_asset_missing' using errcode = 'P0002';
  end if;
  v_id := substr(p_path, 7, 36)::uuid;
  insert into public.fx_assets (id, path, mime, bytes, duration_sec, title, author, license, source_url, uploaded_by)
  values (v_id, p_path, p_mime, p_bytes, p_duration, trim(p_title), trim(p_author), p_license, nullif(trim(p_source_url), ''), (select auth.uid()));
  perform public.admin_log('fx.asset_add', null, jsonb_build_object('id', v_id, 'title', p_title, 'license', p_license));
  return v_id;
exception
  when check_violation or not_null_violation or invalid_text_representation then
    raise exception 'fx_invalid:asset' using errcode = '22023';
  when unique_violation then
    raise exception 'fx_invalid:duplicate' using errcode = '22023';
end $$;

-- Sửa tên / tác giả / giấy phép / nguồn của một tệp
create or replace function public.admin_fx_update_asset(p_id uuid, p_title text, p_author text, p_license text, p_source_url text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['sound']);
  update public.fx_assets set title = trim(p_title), author = trim(p_author), license = p_license,
                              source_url = nullif(trim(p_source_url), ''), updated_at = now()
   where id = p_id;
  if not found then raise exception 'fx_asset_missing' using errcode = 'P0002'; end if;
  perform public.admin_log('fx.asset_edit', null, jsonb_build_object('id', p_id, 'title', p_title, 'license', p_license));
exception
  when check_violation or not_null_violation then
    raise exception 'fx_invalid:asset' using errcode = '22023';
end $$;

-- Xoá một tệp khỏi danh sách (đang được dùng → từ chối). Trả về đường dẫn để trang quản trị xoá tệp trong kho.
create or replace function public.admin_fx_delete_asset(p_id uuid)
returns text language plpgsql security definer set search_path = '' volatile as $$
declare
  v_path text;
begin
  perform public.contest_require(array['sound']);
  if exists (select 1 from public.fx_sounds s where s.src = 'asset:' || p_id)
     or exists (select 1 from public.fx_music m where m.src = 'asset:' || p_id) then
    raise exception 'fx_asset_in_use' using errcode = '22023';
  end if;
  delete from public.fx_assets where id = p_id returning path into v_path;
  if v_path is null then raise exception 'fx_asset_missing' using errcode = 'P0002'; end if;
  perform public.admin_log('fx.asset_delete', null, jsonb_build_object('id', p_id, 'path', v_path));
  return v_path;
end $$;

-- ---------------------------------------------------------------------
-- 8. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function public.fx_can_edit(), public.fx_sound_ids(), public.fx_music_ids(), public.fx_synth_ids(), public.fx_builtin_ids(),
  public.fx_licenses(), public.fx_source_check(text), public.fx_settings_check(jsonb), public.fx_public(), public.admin_fx(),
  public.admin_fx_save_sound(text, text, real, boolean), public.admin_fx_save_music(text, text, real, boolean, boolean),
  public.admin_fx_save_settings(jsonb), public.admin_fx_register_asset(text, text, int, numeric, text, text, text, text),
  public.admin_fx_update_asset(uuid, text, text, text, text), public.admin_fx_delete_asset(uuid)
  from public, anon, authenticated;
grant execute on function public.fx_public() to anon, authenticated;
-- policy kho site-audio gọi fx_can_edit() dưới vai trò authenticated
grant execute on function public.fx_can_edit() to authenticated;
grant execute on function public.admin_fx() to authenticated;
grant execute on function public.admin_fx_save_sound(text, text, real, boolean) to authenticated;
grant execute on function public.admin_fx_save_music(text, text, real, boolean, boolean) to authenticated;
grant execute on function public.admin_fx_save_settings(jsonb) to authenticated;
grant execute on function public.admin_fx_register_asset(text, text, int, numeric, text, text, text, text) to authenticated;
grant execute on function public.admin_fx_update_asset(uuid, text, text, text, text) to authenticated;
grant execute on function public.admin_fx_delete_asset(uuid) to authenticated;

commit;

notify pgrst, 'reload schema';
