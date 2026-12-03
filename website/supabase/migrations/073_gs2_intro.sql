-- 073 · Phần mở đầu /game-3d (GameStudio V2, GDD V8.4 §7 Cinematic Intro): admin tải video MP4/WebM + ảnh bìa để thay phần mở
-- đầu tự vẽ mà không sửa mã nguồn.
--
--   * Kho gs2-intro CÔNG KHAI để đọc; chỉ người có quyền "sound" (Âm thanh & hiệu ứng – quản lý tệp đa phương tiện của web)
--     + đăng nhập 2 lớp được tải lên / xoá (policy storage.objects, giống kho site-audio của 066).
--   * Bảng gs2_intro_settings (một dòng): bật/tắt, đường dẫn video, ảnh bìa, giấy phép, ghi nguồn. RLS bật, không policy,
--     revoke anon/authenticated – chỉ đọc qua gs2_intro_public() (chỉ trả đường dẫn khi đang bật) và sửa qua admin_*.
--   * Chưa bật / chưa có video → web dùng phần mở đầu tự vẽ (không ảnh vệ tinh).
-- Chạy SAU 072. Không xoá dữ liệu cũ; chạy lại an toàn (if not exists / or replace / on conflict).

-- ---------------------------------------------------------------------
-- 1. Kho tệp
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gs2-intro', 'gs2-intro', true, 41943040, array['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 41943040, allowed_mime_types = array['video/mp4', 'video/webm', 'image/jpeg', 'image/png', 'image/webp'];

drop policy if exists gs2_intro_insert on storage.objects;
create policy gs2_intro_insert on storage.objects for insert to authenticated
  with check (
    bucket_id = 'gs2-intro'
    and (name ~ '^video/[0-9a-f-]{36}\.(mp4|webm)$' or name ~ '^poster/[0-9a-f-]{36}\.(jpg|png|webp)$')
    and public.fx_can_edit()
  );
drop policy if exists gs2_intro_delete on storage.objects;
create policy gs2_intro_delete on storage.objects for delete to authenticated
  using (bucket_id = 'gs2-intro' and public.fx_can_edit());

-- ---------------------------------------------------------------------
-- 2. Bảng cấu hình (một dòng)
-- ---------------------------------------------------------------------
create table if not exists public.gs2_intro_settings (
  id           smallint primary key default 1 check (id = 1),
  enabled      boolean not null default false,
  video_path   text check (video_path is null or video_path ~ '^video/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm)$'),
  poster_path  text check (poster_path is null or poster_path ~ '^poster/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'),
  video_bytes  int check (video_bytes is null or video_bytes between 1 and 41943040),
  license      text,
  credit       text check (credit is null or char_length(credit) <= 300),
  updated_by   uuid references public.profiles(id) on delete set null,
  updated_at   timestamptz not null default now(),
  check (not enabled or video_path is not null)
);
alter table public.gs2_intro_settings enable row level security;
revoke all on public.gs2_intro_settings from anon, authenticated;
grant select, insert, update, delete on public.gs2_intro_settings to service_role;

-- ---------------------------------------------------------------------
-- 3. Hàm công khai: chỉ trả đường dẫn + ghi nguồn khi đang bật
-- ---------------------------------------------------------------------
create or replace function public.gs2_intro_public()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(
    (select jsonb_build_object('enabled', true, 'video_path', s.video_path, 'poster_path', s.poster_path, 'credit', s.credit)
       from public.gs2_intro_settings s where s.id = 1 and s.enabled and s.video_path is not null),
    jsonb_build_object('enabled', false)
  );
$$;

-- ---------------------------------------------------------------------
-- 4. Hàm quản trị (quyền "sound" + 2 lớp)
-- ---------------------------------------------------------------------
create or replace function public.admin_gs2_intro()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['sound']);
  return coalesce(
    (select to_jsonb(s) || jsonb_build_object('updated_by_name', public.contest_profile_name(s.updated_by))
       from public.gs2_intro_settings s where s.id = 1),
    jsonb_build_object('enabled', false)
  );
end $$;

-- Lưu cấu hình: tệp phải có thật trong kho; giấy phép thuộc danh mục giấy phép tệp (fx_licenses, như âm thanh).
create or replace function public.admin_gs2_intro_save(p_enabled boolean, p_video_path text, p_poster_path text, p_video_bytes int,
                                                       p_license text, p_credit text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['sound']);
  if p_video_path is not null and not exists (select 1 from storage.objects o where o.bucket_id = 'gs2-intro' and o.name = p_video_path) then
    raise exception 'gs2_intro_missing:video' using errcode = 'P0002';
  end if;
  if p_poster_path is not null and not exists (select 1 from storage.objects o where o.bucket_id = 'gs2-intro' and o.name = p_poster_path) then
    raise exception 'gs2_intro_missing:poster' using errcode = 'P0002';
  end if;
  if p_video_path is not null and (p_license is null or not (p_license = any (public.fx_licenses()))) then
    raise exception 'gs2_intro_invalid:license' using errcode = '22023';
  end if;
  insert into public.gs2_intro_settings as s (id, enabled, video_path, poster_path, video_bytes, license, credit, updated_by, updated_at)
  values (1, coalesce(p_enabled, false), p_video_path, p_poster_path, p_video_bytes, p_license, nullif(trim(p_credit), ''), (select auth.uid()), now())
  on conflict (id) do update set
    enabled = excluded.enabled, video_path = excluded.video_path, poster_path = excluded.poster_path, video_bytes = excluded.video_bytes,
    license = excluded.license, credit = excluded.credit, updated_by = excluded.updated_by, updated_at = now();
  perform public.admin_log('game_intro.save', null,
    jsonb_build_object('enabled', coalesce(p_enabled, false), 'video', p_video_path, 'poster', p_poster_path, 'license', p_license));
exception
  when check_violation or not_null_violation then
    raise exception 'gs2_intro_invalid:value' using errcode = '22023';
end $$;

revoke all on function public.gs2_intro_public(), public.admin_gs2_intro(), public.admin_gs2_intro_save(boolean, text, text, int, text, text)
  from public, anon, authenticated;
grant execute on function public.gs2_intro_public() to anon, authenticated;
grant execute on function public.admin_gs2_intro() to authenticated;
grant execute on function public.admin_gs2_intro_save(boolean, text, text, int, text, text) to authenticated;
