-- Ảnh đại diện tự tải lên: thư mục trong kho công khai KHÔNG chứa mã người dùng nữa.
-- Trước đây đường dẫn là <mã người dùng>/avatar và rank_board trả đường dẫn đó cho cả khách → lộ mã người dùng của học sinh.
-- Nay thư mục = chuỗi băm có muối (contest_hash, như rank_report_key). Cũng thêm quyền SELECT mà Storage cần khi ghi đè (upsert).

create or replace function public.avatar_folder(p_user uuid)
returns text language sql security definer set search_path = '' stable as $$
  select left(public.contest_hash('avatar_folder', p_user::text), 32)
$$;
revoke all on function public.avatar_folder(uuid) from public, anon, authenticated;
grant execute on function public.avatar_folder(uuid) to service_role;

create or replace function public.my_avatar_folder()
returns text language sql security definer set search_path = '' stable as $$
  select case when (select auth.uid()) is null then null else public.avatar_folder((select auth.uid())) end
$$;
revoke all on function public.my_avatar_folder() from public, anon;
grant execute on function public.my_avatar_folder() to authenticated;

drop policy if exists profile_avatars_select_own on storage.objects;
create policy profile_avatars_select_own on storage.objects for select to authenticated
  using (bucket_id = 'profile-avatars' and name = (select public.my_avatar_folder()) || '/avatar');
drop policy if exists profile_avatars_insert_own on storage.objects;
create policy profile_avatars_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-avatars' and name = (select public.my_avatar_folder()) || '/avatar');
drop policy if exists profile_avatars_update_own on storage.objects;
create policy profile_avatars_update_own on storage.objects for update to authenticated
  using (bucket_id = 'profile-avatars' and name = (select public.my_avatar_folder()) || '/avatar')
  with check (bucket_id = 'profile-avatars' and name = (select public.my_avatar_folder()) || '/avatar');
drop policy if exists profile_avatars_delete_own on storage.objects;
create policy profile_avatars_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'profile-avatars' and name = (select public.my_avatar_folder()) || '/avatar');

-- Đường dẫn kiểu cũ (nếu có) thôi hiện ở bảng xếp hạng; chủ tài khoản tải lại ảnh hoặc chọn ảnh có sẵn.
update public.profiles set avatar_path = null where avatar_path = id::text || '/avatar';

-- Như 076, chỉ đổi đường dẫn được nhận.
create or replace function public.profile_save(p_display_name text, p_avatar text, p_province smallint,
  p_class_name text, p_certificate_name text, p_avatar_path text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare v_uid uuid := (select auth.uid()); p public.profiles; v_n int;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if exists (select 1 from auth.users u where u.id = v_uid and u.is_anonymous) then raise exception 'account_anonymous' using errcode = '42501'; end if;
  if (p_avatar is null) = (p_avatar_path is null) then raise exception 'avatar_invalid' using errcode = '22023'; end if;
  if p_avatar is not null and not exists (select 1 from public.avatars a where a.id = p_avatar and a.active) then raise exception 'avatar_invalid' using errcode = '22023'; end if;
  if p_avatar_path is not null and (p_avatar_path <> public.avatar_folder(v_uid) || '/avatar' or not exists (select 1 from storage.objects o where o.bucket_id = 'profile-avatars' and o.name = p_avatar_path)) then raise exception 'avatar_invalid' using errcode = '22023'; end if;
  if p_province is not null and not exists (select 1 from public.provinces x where x.id = p_province) then raise exception 'province_invalid' using errcode = '22023'; end if;
  select * into p from public.profiles where id = v_uid;
  if p.id is null then
    insert into public.profiles (id, display_name, class_name, certificate_name, avatar_id, avatar_path, province_id)
    values (v_uid, p_display_name, nullif(trim(p_class_name), ''), nullif(trim(p_certificate_name), ''), p_avatar, p_avatar_path, p_province);
    if p_province is not null then insert into public.profile_province_changes (user_id, province_id) values (v_uid, p_province); end if;
    return public.account_status(v_uid);
  end if;
  if p.archived_at is not null then raise exception 'account_archived' using errcode = '42501'; end if;
  if p.login_code is null and p_province is distinct from p.province_id then
    if p_province is null then raise exception 'province_required' using errcode = '22023'; end if;
    if p.province_id is not null then
      select count(*) into v_n from public.profile_province_changes x where x.user_id = v_uid and x.changed_at > now() - interval '30 days' and x.id > (select min(z.id) from public.profile_province_changes z where z.user_id = v_uid);
      if v_n >= public.app_setting_int('province_changes_per_month', 2) then raise exception 'province_change_limit' using errcode = '22023'; end if;
    end if;
    insert into public.profile_province_changes (user_id, province_id) values (v_uid, p_province);
  end if;
  update public.profiles set display_name = p_display_name, avatar_id = p_avatar, avatar_path = p_avatar_path,
    province_id = case when login_code is null then p_province else province_id end,
    class_name = case when login_code is null then nullif(trim(p_class_name), '') else class_name end,
    certificate_name = nullif(trim(p_certificate_name), '') where id = v_uid;
  return public.account_status(v_uid);
end $$;
revoke all on function public.profile_save(text, text, smallint, text, text, text) from public, anon;
grant execute on function public.profile_save(text, text, smallint, text, text, text) to authenticated;
