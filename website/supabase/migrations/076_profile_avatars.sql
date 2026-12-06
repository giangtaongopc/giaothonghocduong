-- Ảnh đại diện người dùng: ảnh công khai vì có thể hiện cùng biệt danh ở bảng xếp hạng.
-- Client chỉ được ghi/xoá đúng thư mục UUID của chính mình; hồ sơ chỉ nhận đường dẫn đó.

alter table public.profiles add column if not exists avatar_path text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('profile-avatars', 'profile-avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists profile_avatars_insert_own on storage.objects;
create policy profile_avatars_insert_own on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists profile_avatars_update_own on storage.objects;
create policy profile_avatars_update_own on storage.objects for update to authenticated
  using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists profile_avatars_delete_own on storage.objects;
create policy profile_avatars_delete_own on storage.objects for delete to authenticated
  using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create or replace function public.account_status(p_user uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  u auth.users; p public.profiles; c public.parent_consents;
  v_school boolean; v_miss text[] := '{}'; v_need boolean; v_email boolean; v_prov smallint;
begin
  select * into u from auth.users where id = p_user;
  if u.id is null then return jsonb_build_object('signed_in', false, 'can_save', false); end if;
  select * into p from public.profiles where id = p_user;
  v_school := p.login_code is not null;
  v_email := coalesce(not u.is_anonymous and (u.email_confirmed_at is not null or v_school), false);
  if p.id is null then
    v_miss := array['display_name', 'birth_year', 'province', 'avatar'];
  else
    if p.birth_year is null then v_miss := array_append(v_miss, 'birth_year'); end if;
    if p.avatar_id is null and p.avatar_path is null then v_miss := array_append(v_miss, 'avatar'); end if;
    v_prov := case when v_school then public.school_province(p.school_id) else p.province_id end;
    if not v_school and v_prov is null then v_miss := array_append(v_miss, 'province'); end if;
  end if;
  v_need := public.needs_parent_consent(p.birth_year, p.login_code);
  select * into c from public.parent_consents x where x.user_id = p_user and x.status <> 'replaced' order by x.requested_at desc limit 1;
  return jsonb_build_object('signed_in', true, 'anonymous', u.is_anonymous, 'email_verified', v_email,
    'school_account', v_school, 'has_profile', p.id is not null, 'missing', to_jsonb(v_miss),
    'province_id', v_prov, 'province_locked', v_school, 'birth_year', p.birth_year,
    'needs_parent', v_need, 'parent', case when c.id is null then null else jsonb_build_object(
      'status', case when c.status = 'pending' and c.expires_at < now() then 'expired' else c.status end,
      'email', public.mask_email(c.parent_email), 'requested_at', c.requested_at, 'decided_at', c.decided_at) end,
    'archived', p.archived_at is not null, 'locked', p.locked_at is not null,
    'can_save', coalesce(v_email and p.id is not null and p.archived_at is null and p.locked_at is null and cardinality(v_miss) = 0 and (not v_need or c.status = 'granted'), false));
end $$;

-- Hàm sáu tham số mới giữ nguyên hàm cũ để các bản web cũ không bị gián đoạn lúc triển khai.
create or replace function public.profile_save(p_display_name text, p_avatar text, p_province smallint,
  p_class_name text, p_certificate_name text, p_avatar_path text)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare v_uid uuid := (select auth.uid()); p public.profiles; v_n int;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if exists (select 1 from auth.users u where u.id = v_uid and u.is_anonymous) then raise exception 'account_anonymous' using errcode = '42501'; end if;
  if (p_avatar is null) = (p_avatar_path is null) then raise exception 'avatar_invalid' using errcode = '22023'; end if;
  if p_avatar is not null and not exists (select 1 from public.avatars a where a.id = p_avatar and a.active) then raise exception 'avatar_invalid' using errcode = '22023'; end if;
  if p_avatar_path is not null and (p_avatar_path <> v_uid::text || '/avatar' or not exists (select 1 from storage.objects o where o.bucket_id = 'profile-avatars' and o.name = p_avatar_path)) then raise exception 'avatar_invalid' using errcode = '22023'; end if;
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

revoke all on function public.profile_save(text, text, smallint, text, text, text) from public;
grant execute on function public.profile_save(text, text, smallint, text, text, text) to authenticated;

-- Bảng xếp hạng chỉ nhận đường dẫn Storage công khai, không lộ email hay định danh khác.
create or replace function public.rank_board(p_period text, p_province smallint default null, p_limit int default 50)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_me uuid := (select auth.uid());
begin
  if p_period not in ('day', 'week', 'month') then raise exception 'rank_invalid' using errcode = '22023'; end if;
  return (
    with t as (
      select d.user_id, sum(d.points)::int as points from public.rank_daily d
       where d.day >= public.rank_period_start(p_period) and d.day <= public.vn_date(now())
       group by d.user_id having sum(d.points) > 0),
    e as (
      select t.user_id, t.points, p.display_name, p.avatar_id, p.avatar_path, public.rank_user_province(p.id) as province_id
        from t join public.profiles p on p.id = t.user_id
       where p.archived_at is null and p.locked_at is null and p.rank_hidden_at is null and public.can_save_scores(p.id)),
    f as (select e.* from e where p_province is null or e.province_id = p_province),
    r as (select f.*, rank() over (order by f.points desc)::int as rk from f)
    select jsonb_build_object(
      'period', p_period, 'from', public.rank_period_start(p_period), 'to', public.vn_date(now()),
      'province', (select pv.name from public.provinces pv where pv.id = p_province),
      'refreshed_at', (select s.value #>> '{}' from public.app_settings s where s.key = 'rank_refreshed_at'),
      'total', (select count(*) from r),
      'rows', coalesce((select jsonb_agg(jsonb_build_object(
        'rank', x.rk, 'nickname', x.display_name, 'avatar_id', x.avatar_id, 'avatar_path', x.avatar_path,
        'province', (select pv.name from public.provinces pv where pv.id = x.province_id), 'points', x.points,
        'report_key', public.rank_report_key(x.user_id), 'me', x.user_id = v_me) order by x.rk, x.display_name)
        from (select * from r order by r.rk, r.display_name limit least(greatest(coalesce(p_limit, 50), 1), 100)) x), '[]'::jsonb),
      'me', (select jsonb_build_object('rank', r.rk, 'points', r.points) from r where r.user_id = v_me)));
end $$;
