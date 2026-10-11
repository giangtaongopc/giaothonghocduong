-- =====================================================================
-- 013 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 2: kho nội dung cho dashboard quản trị (đặc tả: Doc/promptcauhoi.md, mục 9.2).
-- Chạy SAU 012. Chạy lại nhiều lần được.
--
-- Gồm: mã câu hỏi (ref) để import cập nhật thay vì nhân bản; chống trùng media theo sha256; câu biển báo THỪA HƯỞNG
-- căn cứ của biển; sửa thông tin quản lý (nhãn, độ khó, thời gian, điểm) không bắt duyệt lại; hàm cho dashboard:
-- danh sách / lưu (chống ghi đè bằng số phiên bản) / đổi trạng thái hàng loạt / lịch sử sửa / quét căn cứ / xem trước /
-- import nguyên khối (một dòng lỗi → không ghi dòng nào).
--
-- SECURITY:
--   * Mọi hàm admin_contest_* gọi contest_require(): cần quyền (contest_bank / contest_review) VÀ phiên đăng nhập
--     2 lớp (aal2). Thiếu 2 lớp → lỗi 'mfa_required' để giao diện hỏi mã xác thực.
--   * Chỉ người có quyền "duyệt nội dung" (contest_review) mới duyệt / ngừng dùng / gỡ duyệt.
--   * Media chỉ được TẠO bởi Edge Function contest-media (service role) sau khi đã làm sạch tệp – không có hàm SQL tạo media.
--   * Học sinh / giáo viên vẫn không đọc được kho (không có quyền bảng; hàm kiểm tra quyền).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Cột / chỉ mục bổ sung
-- ---------------------------------------------------------------------
-- Mã câu do người soạn đặt (TH-001…): import lại cùng mã → cập nhật câu cũ
alter table public.contest_questions add column if not exists ref text;
alter table public.contest_questions drop constraint if exists contest_questions_ref_valid;
alter table public.contest_questions add constraint contest_questions_ref_valid
  check (ref is null or ref ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,39}$');
create unique index if not exists contest_questions_ref_key on public.contest_questions (lower(ref)) where ref is not null;

-- Cùng một tệp (sau khi làm sạch) chỉ lưu một lần
create unique index if not exists contest_media_sha256_key on public.contest_media (sha256) where sha256 is not null;

-- ---------------------------------------------------------------------
-- 2. Trigger kho (thay bản 012):
--    - sửa BẤT KỲ cột nào → tăng phiên bản (dùng để chống ghi đè khi hai người cùng sửa);
--    - chỉ sửa NỘI DUNG / CĂN CỨ của mục đã duyệt mới phải duyệt lại (nhãn, độ khó, thời gian, điểm thì không);
--    - Edge Function (service role, không có JWT người dùng) truyền được người tải lên vào created_by.
-- ---------------------------------------------------------------------
create or replace function public.contest_bank_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  c_sys  constant text[] := array['status', 'version', 'created_at', 'created_by', 'updated_at', 'updated_by',
                                  'approved_at', 'approved_by'];
  c_meta constant text[] := array['ref', 'tags', 'difficulty', 'read_sec', 'answer_sec', 'max_points', 'min_points',
                                  'piece_sec', 'key_tile', 'title', 'sort_order'];
  v_uid   uuid := (select auth.uid());
  v_new   jsonb := to_jsonb(new);
  v_old   jsonb;
  v_probs text[];
begin
  if tg_op = 'UPDATE' then
    v_old := to_jsonb(old);
    new.created_at := old.created_at;
    new.created_by := old.created_by;
    new.version := old.version;
    if (v_old - c_sys) is distinct from (v_new - c_sys) then
      new.version := old.version + 1;
      if (v_old - c_sys - c_meta) is distinct from (v_new - c_sys - c_meta)
         and old.status = 'approved' and new.status = 'approved' then
        new.status := 'pending';   -- sửa nội dung một mục đã duyệt → phải duyệt lại
      end if;
    end if;
    new.updated_by := case when v_uid is not null then v_uid
                           when new.updated_by is distinct from old.updated_by then new.updated_by end;
  else
    new.version := 1;
    new.created_at := now();
    new.created_by := coalesce(v_uid, new.created_by);
    new.updated_by := coalesce(v_uid, new.created_by);
  end if;
  new.updated_at := now();

  if v_new ? 'tags' and exists (select 1 from jsonb_array_elements_text(v_new -> 'tags') t
                                where not exists (select 1 from public.contest_tags g where g.slug = t)) then
    raise exception 'contest_unknown_tag' using errcode = '22023';
  end if;

  if new.status = 'approved' and (tg_op = 'INSERT' or old.status is distinct from 'approved') then
    -- SECURITY/pháp lý: chỉ mục đủ căn cứ mới được duyệt (mọi đường ghi đều qua trigger này)
    v_probs := case tg_table_name
      when 'contest_questions' then public.contest_question_problems(jsonb_populate_record(null::public.contest_questions, to_jsonb(new)))
      when 'contest_signs'     then public.contest_sign_problems(jsonb_populate_record(null::public.contest_signs, to_jsonb(new)))
      when 'contest_media'     then public.contest_media_problems(jsonb_populate_record(null::public.contest_media, to_jsonb(new)))
    end;
    if cardinality(v_probs) > 0 then
      raise exception 'contest_not_approvable: %', array_to_string(v_probs, ',') using errcode = '22023';
    end if;
    new.approved_at := now();
    new.approved_by := coalesce(v_uid, new.approved_by);
  elsif new.status <> 'approved' then
    new.approved_at := null;
    new.approved_by := null;
  end if;
  return new;
end $$;

-- Lịch sử: người sửa lấy từ JWT, không có thì từ cột updated_by / created_by do Edge Function truyền
create or replace function public.contest_bank_history()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_entity  text := case tg_table_name when 'contest_questions' then 'question' when 'contest_signs' then 'sign'
                                       when 'contest_media' then 'media' else 'tag' end;
  v_old     jsonb;
  v_new     jsonb;
  v_changes jsonb := '{}'::jsonb;
  k         text;
begin
  if tg_op = 'DELETE' then
    v_old := to_jsonb(old);
    insert into public.contest_revisions (entity, entity_id, version, action, changed_by, changes)
    values (v_entity, coalesce(v_old ->> 'id', v_old ->> 'slug'), (v_old ->> 'version')::int, 'delete',
            (select auth.uid()), v_old);
    return old;
  end if;
  v_new := to_jsonb(new);
  if tg_op = 'INSERT' then
    insert into public.contest_revisions (entity, entity_id, version, action, changed_by, changes)
    values (v_entity, coalesce(v_new ->> 'id', v_new ->> 'slug'), (v_new ->> 'version')::int, 'insert',
            coalesce((select auth.uid()), (v_new ->> 'created_by')::uuid), v_new);
  else
    v_old := to_jsonb(old);
    for k in select jsonb_object_keys(v_new) loop
      if k not in ('updated_at', 'updated_by') and (v_old -> k) is distinct from (v_new -> k) then
        v_changes := v_changes || jsonb_build_object(k, jsonb_build_array(v_old -> k, v_new -> k));
      end if;
    end loop;
    if v_changes <> '{}'::jsonb then
      insert into public.contest_revisions (entity, entity_id, version, action, changed_by, changes)
      values (v_entity, coalesce(v_new ->> 'id', v_new ->> 'slug'), (v_new ->> 'version')::int, 'update',
              coalesce((select auth.uid()), (v_new ->> 'updated_by')::uuid), v_changes);
    end if;
  end if;
  return new;
end $$;

-- ---------------------------------------------------------------------
-- 3. Câu biển báo THỪA HƯỞNG căn cứ của biển (để trống căn cứ của câu → dùng căn cứ của biển)
-- ---------------------------------------------------------------------
create or replace function public.contest_question_basis(q public.contest_questions)
returns jsonb language sql security definer set search_path = '' stable as $$
  select case
    when q.kind in ('sign_full', 'sign_puzzle') and coalesce(q.basis, '{}'::jsonb) = '{}'::jsonb
      then coalesce((select s.basis from public.contest_signs s where s.id = q.sign_id), '{}'::jsonb)
    else coalesce(q.basis, '{}'::jsonb) end;
$$;

create or replace function public.contest_question_problems(q public.contest_questions)
returns text[] language plpgsql stable set search_path = '' as $$
declare
  v_probs text[];
  v_media public.contest_media;
  v_sign  public.contest_signs;
  v_texts text[];
  v_basis jsonb := public.contest_question_basis(q);
begin
  v_texts := array_remove(array[q.prompt, q.explanation]
                          || array(select o ->> 'text' from jsonb_array_elements(
                                     case when jsonb_typeof(q.options) = 'array' then q.options else '[]'::jsonb end) o),
                          null);
  v_probs := public.contest_question_shape_problems(q.kind, q.options, q.answer)
          || public.contest_basis_problems(v_basis, v_texts);
  if q.explanation is null then v_probs := v_probs || 'explanation_missing'::text; end if;

  if q.media_id is not null then
    select * into v_media from public.contest_media where id = q.media_id;
    if v_media.status is distinct from 'approved' then v_probs := v_probs || 'media_not_approved'::text; end if;
  end if;
  if q.kind in ('situation', 'safety_image') and q.media_id is null then v_probs := v_probs || 'media_missing'::text; end if;
  if q.kind = 'safety_image' and q.media_id is not null and v_media.kind is distinct from 'image' then
    v_probs := v_probs || 'media_kind'::text;
  end if;

  if q.kind in ('sign_full', 'sign_puzzle') then
    if q.sign_id is null then
      v_probs := v_probs || 'sign_missing'::text;
    else
      select * into v_sign from public.contest_signs where id = q.sign_id;
      if v_sign.status is distinct from 'approved' then v_probs := v_probs || 'sign_not_approved'::text; end if;
      if coalesce(v_basis ->> 'type', '') <> 'law' or public.contest_jstr(v_basis, 'sign_code') is distinct from v_sign.code then
        v_probs := v_probs || 'sign_basis_mismatch'::text;
      end if;
      if q.kind = 'sign_puzzle' and v_sign.tiles_media_ids is null then v_probs := v_probs || 'tiles_missing'::text; end if;
    end if;
  end if;
  if q.kind in ('priority_order', 'priority_match') and coalesce(v_basis ->> 'type', '') <> 'law' then
    v_probs := v_probs || 'law_required'::text;
  end if;
  return v_probs;
end $$;

-- ---------------------------------------------------------------------
-- 4. Kiểm tra quyền
-- ---------------------------------------------------------------------
-- SECURITY: cần ít nhất một quyền trong danh sách + đăng nhập 2 lớp. Edge Function gọi hàm này bằng JWT người dùng.
create or replace function public.contest_require(p_perms text[])
returns void language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.has_any_admin_perm(p_perms) then
    raise exception 'not admin' using errcode = '42501';
  end if;
  if not public.session_is_aal2() then
    raise exception 'mfa_required' using errcode = '42501';
  end if;
end $$;

-- Giao diện ẩn/hiện nút theo quyền (server vẫn kiểm tra lại trong từng hàm)
create or replace function public.contest_my_admin()
returns table (aal2 boolean, can_bank boolean, can_review boolean, can_audit boolean)
language sql security definer set search_path = '' stable as $$
  select public.session_is_aal2(), public.has_admin_perm('contest_bank'), public.has_admin_perm('contest_review'),
         public.has_admin_perm('audit_log');
$$;

create or replace function public.contest_profile_name(p_id uuid)
returns text language sql security definer set search_path = '' stable as $$
  select p.display_name from public.profiles p where p.id = p_id;
$$;

-- jsonb → mảng (null nếu không phải mảng)
create or replace function public.contest_jtext_array(p jsonb)
returns text[] language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p) = 'array' then array(select jsonb_array_elements_text(p)) end;
$$;

-- ---------------------------------------------------------------------
-- 5. Nhãn
-- ---------------------------------------------------------------------
create or replace function public.admin_contest_tags()
returns table (slug text, label text, is_area boolean, sort_order int, questions bigint, signs bigint)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return query
    select t.slug, t.label, t.is_area, t.sort_order,
           (select count(*) from public.contest_questions q where t.slug = any (q.tags)),
           (select count(*) from public.contest_signs s where t.slug = any (s.tags))
    from public.contest_tags t
    order by t.sort_order, t.label;
end $$;

create or replace function public.admin_contest_save_tag(p_slug text, p_label text, p_is_area boolean, p_sort int)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank']);
  insert into public.contest_tags (slug, label, is_area, sort_order)
  values (lower(btrim(p_slug)), public.clean_text(p_label), coalesce(p_is_area, false), coalesce(p_sort, 0))
  on conflict (slug) do update
    set label = excluded.label, is_area = excluded.is_area, sort_order = excluded.sort_order;
end $$;

create or replace function public.admin_contest_delete_tag(p_slug text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank']);
  delete from public.contest_tags where slug = p_slug;
end $$;

-- ---------------------------------------------------------------------
-- 6. Media (tạo bởi Edge Function contest-media; ở đây: xem, sửa thông tin, xoá bản chưa duyệt)
-- ---------------------------------------------------------------------
create or replace function public.contest_media_json(p_id uuid)
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_strip_nulls(jsonb_build_object('id', m.id, 'kind', m.kind, 'storage', m.storage, 'path', m.path,
                                              'mime', m.mime, 'width', m.width, 'height', m.height,
                                              'duration_ms', m.duration_ms))
  from public.contest_media m where m.id = p_id;
$$;

create or replace function public.admin_contest_media(p_id uuid default null, p_kind text default null,
                                                      p_status text default null, p_search text default null)
returns table (id uuid, kind text, storage text, path text, mime text, bytes int, width int, height int,
               duration_ms int, source text, privacy_checked boolean, permission jsonb, title text, status text,
               version int, created_at timestamptz, created_by_name text, updated_at timestamptz, used_by bigint,
               problems text[])
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return query
    select m.id, m.kind, m.storage, m.path, m.mime, m.bytes, m.width, m.height, m.duration_ms, m.source,
           m.privacy_checked, m.permission, m.title, m.status, m.version, m.created_at,
           public.contest_profile_name(m.created_by), m.updated_at,
           (select count(*) from public.contest_questions q where q.media_id = m.id)
           + (select count(*) from public.contest_signs s where s.image_media_id = m.id or m.id = any (s.tiles_media_ids)),
           public.contest_media_problems(m)
    from public.contest_media m
    where (p_id is null or m.id = p_id)
      and (p_kind is null or m.kind = p_kind)
      and (p_status is null or m.status = p_status)
      and (p_search is null or m.title ilike '%' || p_search || '%' or m.path ilike '%' || p_search || '%')
    order by m.created_at desc
    limit 1000;
end $$;

create or replace function public.admin_contest_update_media(p_id uuid, p_version int, p jsonb)
returns int language plpgsql security definer set search_path = '' volatile as $$
declare v_version int;
begin
  perform public.contest_require(array['contest_bank']);
  update public.contest_media m
     set title = public.clean_text(p ->> 'title'),
         source = coalesce(p ->> 'source', m.source),
         privacy_checked = coalesce((p ->> 'privacy_checked')::boolean, m.privacy_checked),
         permission = case when p ? 'permission' then nullif(p -> 'permission', 'null'::jsonb) else m.permission end,
         duration_ms = case when p ? 'duration_ms' then (p ->> 'duration_ms')::int else m.duration_ms end
   where m.id = p_id and m.version = p_version
  returning m.version into v_version;
  if not found then raise exception 'contest_conflict' using errcode = '40001'; end if;
  return v_version;
end $$;

-- Xoá media chưa duyệt, không còn được dùng. Trả về đường dẫn để Edge Function xoá tệp trên R2.
create or replace function public.admin_contest_delete_media(p_id uuid)
returns table (storage text, path text)
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
declare v_storage text; v_path text;
begin
  perform public.contest_require(array['contest_bank']);
  delete from public.contest_media m where m.id = p_id and m.status <> 'approved'
  returning m.storage, m.path into v_storage, v_path;
  if not found then raise exception 'contest_media_not_deletable' using errcode = '22023'; end if;
  perform public.contest_log(null, 'bank.media.delete', jsonb_build_object('media', p_id, 'path', v_path));
  return query select v_storage, v_path;
end $$;

-- ---------------------------------------------------------------------
-- 7. Biển báo
-- ---------------------------------------------------------------------
create or replace function public.admin_contest_signs(p_id uuid default null, p_status text default null,
                                                      p_search text default null)
returns table (id uuid, code text, group_name text, name text, meaning text, image_media_id uuid, image jsonb,
               tiles_media_ids uuid[], key_tile smallint, tags text[], difficulty smallint, basis jsonb, status text,
               version int, updated_at timestamptz, updated_by_name text, used_by bigint, problems text[])
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return query
    select s.id, s.code, s.group_name, s.name, s.meaning, s.image_media_id, public.contest_media_json(s.image_media_id),
           s.tiles_media_ids, s.key_tile, s.tags, s.difficulty, s.basis, s.status, s.version, s.updated_at,
           public.contest_profile_name(s.updated_by),
           (select count(*) from public.contest_questions q where q.sign_id = s.id),
           public.contest_sign_problems(s)
    from public.contest_signs s
    where (p_id is null or s.id = p_id)
      and (p_status is null or s.status = p_status)
      and (p_search is null or s.code ilike '%' || p_search || '%' or s.name ilike '%' || p_search || '%'
           or s.group_name ilike '%' || p_search || '%')
    order by s.code
    limit 2000;
end $$;

-- Thêm (không có id) hoặc sửa biển. Sửa: phải gửi đúng số phiên bản đang xem (chống ghi đè).
-- Trạng thái chỉ đặt khi tạo mới (nháp / chờ duyệt); sửa thì bỏ qua trường status – duyệt bằng admin_contest_set_status.
create or replace function public.contest_upsert_sign(p jsonb, p_check_version boolean)
returns table (id uuid, version int, created boolean)
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
declare
  v_id      uuid := nullif(p ->> 'id', '')::uuid;
  v_image   uuid := nullif(p ->> 'image_media_id', '')::uuid;
  v_version int;
  v_status  text := coalesce(nullif(p ->> 'status', ''), 'draft');
begin
  if v_image is null and nullif(p ->> 'image_path', '') is not null then
    select m.id into v_image from public.contest_media m where m.path = p ->> 'image_path';
    if v_image is null then raise exception 'contest_media_not_found' using errcode = '22023'; end if;
  end if;
  if v_id is null and not p_check_version then
    select s.id into v_id from public.contest_signs s where s.code = btrim(p ->> 'code');   -- import: cập nhật theo mã biển
  end if;

  if v_id is null then
    if v_status not in ('draft', 'pending') then raise exception 'contest_status_invalid' using errcode = '22023'; end if;
    insert into public.contest_signs (code, group_name, name, meaning, image_media_id, tiles_media_ids, key_tile,
                                      tags, difficulty, basis, status)
    values (btrim(p ->> 'code'), public.clean_text(p ->> 'group_name'), public.clean_text(p ->> 'name'),
            btrim(p ->> 'meaning'), v_image,
            (select array_agg(x::uuid) from jsonb_array_elements_text(p -> 'tiles_media_ids') x),
            nullif(p ->> 'key_tile', '')::smallint, coalesce(public.contest_jtext_array(p -> 'tags'), '{}'),
            coalesce(nullif(p ->> 'difficulty', '')::smallint, 2), coalesce(p -> 'basis', '{}'::jsonb), v_status)
    returning contest_signs.id, contest_signs.version into v_id, v_version;
    return query select v_id, v_version, true;
    return;
  end if;

  update public.contest_signs s
     set code = btrim(p ->> 'code'), group_name = public.clean_text(p ->> 'group_name'),
         name = public.clean_text(p ->> 'name'), meaning = btrim(p ->> 'meaning'), image_media_id = v_image,
         tiles_media_ids = case when p ? 'tiles_media_ids'
                                then (select array_agg(x::uuid) from jsonb_array_elements_text(p -> 'tiles_media_ids') x)
                                else s.tiles_media_ids end,
         key_tile = case when p ? 'key_tile' then nullif(p ->> 'key_tile', '')::smallint else s.key_tile end,
         tags = coalesce(public.contest_jtext_array(p -> 'tags'), s.tags),
         difficulty = coalesce(nullif(p ->> 'difficulty', '')::smallint, s.difficulty),
         basis = coalesce(p -> 'basis', s.basis)
   where s.id = v_id and (not p_check_version or s.version = (p ->> 'version')::int)
  returning s.version into v_version;
  if not found then raise exception 'contest_conflict' using errcode = '40001'; end if;
  return query select v_id, v_version, false;
end $$;

create or replace function public.admin_contest_save_sign(p jsonb)
returns table (id uuid, version int)
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank']);
  return query select u.id, u.version from public.contest_upsert_sign(p, true) u;
end $$;

-- ---------------------------------------------------------------------
-- 8. Câu hỏi
-- ---------------------------------------------------------------------
create or replace function public.admin_contest_questions(p_id uuid default null, p_part smallint default null,
                                                          p_status text default null, p_tag text default null,
                                                          p_search text default null)
returns table (id uuid, ref text, part smallint, kind text, prompt text, options jsonb, answer jsonb, explanation text,
               media_id uuid, media jsonb, sign_id uuid, sign_code text, read_sec smallint, answer_sec smallint,
               max_points smallint, min_points smallint, piece_sec smallint, difficulty smallint, tags text[],
               basis jsonb, inherited_basis boolean, status text, version int, updated_at timestamptz,
               updated_by_name text, used_in_sets bigint, problems text[])
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return query
    select q.id, q.ref, q.part, q.kind, q.prompt, q.options, q.answer, q.explanation, q.media_id,
           public.contest_media_json(q.media_id), q.sign_id, s.code, q.read_sec, q.answer_sec, q.max_points,
           q.min_points, q.piece_sec, q.difficulty, q.tags, public.contest_question_basis(q),
           q.kind in ('sign_full', 'sign_puzzle') and coalesce(q.basis, '{}'::jsonb) = '{}'::jsonb,
           q.status, q.version, q.updated_at, public.contest_profile_name(q.updated_by),
           (select count(*) from public.contest_set_items i where i.question_id = q.id),
           public.contest_question_problems(q)
    from public.contest_questions q
    left join public.contest_signs s on s.id = q.sign_id
    where (p_id is null or q.id = p_id)
      and (p_part is null or q.part = p_part)
      and (p_status is null or q.status = p_status)
      and (p_tag is null or p_tag = any (q.tags))
      and (p_search is null or q.prompt ilike '%' || p_search || '%' or q.ref ilike '%' || p_search || '%'
           or s.code ilike '%' || p_search || '%')
    order by q.part, q.ref nulls last, q.created_at
    limit 2000;
end $$;

create or replace function public.contest_upsert_question(p jsonb, p_check_version boolean)
returns table (id uuid, version int, created boolean)
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
declare
  v_id      uuid := nullif(p ->> 'id', '')::uuid;
  v_ref     text := nullif(btrim(p ->> 'ref'), '');
  v_media   uuid := nullif(p ->> 'media_id', '')::uuid;
  v_sign    uuid := nullif(p ->> 'sign_id', '')::uuid;
  v_version int;
  v_status  text := coalesce(nullif(p ->> 'status', ''), 'draft');
begin
  if v_media is null and nullif(p ->> 'media_path', '') is not null then
    select m.id into v_media from public.contest_media m where m.path = p ->> 'media_path';
    if v_media is null then raise exception 'contest_media_not_found' using errcode = '22023'; end if;
  end if;
  if v_sign is null and nullif(btrim(p ->> 'sign_code'), '') is not null then
    select s.id into v_sign from public.contest_signs s where s.code = btrim(p ->> 'sign_code');
    if v_sign is null then raise exception 'contest_sign_not_found' using errcode = '22023'; end if;
  end if;
  if v_id is null and not p_check_version and v_ref is not null then
    select q.id into v_id from public.contest_questions q where lower(q.ref) = lower(v_ref);   -- import: cập nhật theo mã câu
  end if;

  if v_id is null then
    if v_status not in ('draft', 'pending') then raise exception 'contest_status_invalid' using errcode = '22023'; end if;
    insert into public.contest_questions (ref, part, kind, prompt, options, answer, explanation, media_id, sign_id,
                                          read_sec, answer_sec, max_points, min_points, piece_sec, difficulty, tags,
                                          basis, status)
    values (v_ref, (p ->> 'part')::smallint, p ->> 'kind', btrim(p ->> 'prompt'), coalesce(p -> 'options', '[]'::jsonb),
            coalesce(p -> 'answer', '{}'::jsonb), nullif(btrim(p ->> 'explanation'), ''), v_media, v_sign,
            coalesce(nullif(p ->> 'read_sec', '')::smallint, 5), coalesce(nullif(p ->> 'answer_sec', '')::smallint, 60),
            coalesce(nullif(p ->> 'max_points', '')::smallint, 100), coalesce(nullif(p ->> 'min_points', '')::smallint, 0),
            nullif(p ->> 'piece_sec', '')::smallint, coalesce(nullif(p ->> 'difficulty', '')::smallint, 2),
            coalesce(public.contest_jtext_array(p -> 'tags'), '{}'), coalesce(p -> 'basis', '{}'::jsonb), v_status)
    returning contest_questions.id, contest_questions.version into v_id, v_version;
    return query select v_id, v_version, true;
    return;
  end if;

  update public.contest_questions q
     set ref = v_ref, part = (p ->> 'part')::smallint, kind = p ->> 'kind', prompt = btrim(p ->> 'prompt'),
         options = coalesce(p -> 'options', '[]'::jsonb), answer = coalesce(p -> 'answer', '{}'::jsonb),
         explanation = nullif(btrim(p ->> 'explanation'), ''), media_id = v_media, sign_id = v_sign,
         read_sec = coalesce(nullif(p ->> 'read_sec', '')::smallint, q.read_sec),
         answer_sec = coalesce(nullif(p ->> 'answer_sec', '')::smallint, q.answer_sec),
         max_points = coalesce(nullif(p ->> 'max_points', '')::smallint, q.max_points),
         min_points = coalesce(nullif(p ->> 'min_points', '')::smallint, q.min_points),
         piece_sec = case when p ? 'piece_sec' then nullif(p ->> 'piece_sec', '')::smallint else q.piece_sec end,
         difficulty = coalesce(nullif(p ->> 'difficulty', '')::smallint, q.difficulty),
         tags = coalesce(public.contest_jtext_array(p -> 'tags'), q.tags),
         basis = coalesce(p -> 'basis', q.basis)
   where q.id = v_id and (not p_check_version or q.version = (p ->> 'version')::int)
  returning q.version into v_version;
  if not found then raise exception 'contest_conflict' using errcode = '40001'; end if;
  return query select v_id, v_version, false;
end $$;

create or replace function public.admin_contest_save_question(p jsonb)
returns table (id uuid, version int)
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank']);
  return query select u.id, u.version from public.contest_upsert_question(p, true) u;
end $$;

-- ---------------------------------------------------------------------
-- 9. Đổi trạng thái hàng loạt: từng mục riêng (mục thiếu căn cứ không duyệt được, mục khác vẫn duyệt)
-- ---------------------------------------------------------------------
create or replace function public.admin_contest_set_status(p_entity text, p_ids uuid[], p_status text,
                                                           p_reason text default null)
returns table (id uuid, ok boolean, problems text[])
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
declare
  v_id     uuid;
  v_old    text;
  v_msg    text;
  v_ok     int := 0;
  v_review boolean;
begin
  if p_entity not in ('question', 'sign', 'media') or p_status not in ('draft', 'pending', 'approved', 'retired') then
    raise exception 'invalid argument' using errcode = '22023';
  end if;
  if cardinality(p_ids) > 500 then raise exception 'too many' using errcode = '22023'; end if;
  perform public.contest_require(case when p_status in ('approved', 'retired') then array['contest_review']
                                      else array['contest_bank', 'contest_review'] end);
  v_review := public.has_admin_perm('contest_review');

  foreach v_id in array coalesce(p_ids, '{}') loop
    v_old := case p_entity
      when 'question' then (select q.status from public.contest_questions q where q.id = v_id)
      when 'sign'     then (select s.status from public.contest_signs s where s.id = v_id)
      else                 (select m.status from public.contest_media m where m.id = v_id) end;
    if v_old is null then
      return query select v_id, false, array['not_found'];
      continue;
    end if;
    -- SECURITY: gỡ duyệt (mục đang "đã duyệt" về nháp / chờ duyệt) cũng cần quyền duyệt
    if v_old = 'approved' and not v_review then
      return query select v_id, false, array['review_required'];
      continue;
    end if;
    begin
      case p_entity
        when 'question' then update public.contest_questions q set status = p_status where q.id = v_id;
        when 'sign'     then update public.contest_signs s set status = p_status where s.id = v_id;
        else                 update public.contest_media m set status = p_status where m.id = v_id;
      end case;
      v_ok := v_ok + 1;
      return query select v_id, true, '{}'::text[];
    exception when others then
      v_msg := sqlerrm;
      return query select v_id, false,
        case when v_msg like 'contest_not_approvable: %'
             then string_to_array(substr(v_msg, length('contest_not_approvable: ') + 1), ',')
             else array[v_msg] end;
    end;
  end loop;
  perform public.contest_log(null, 'bank.status', jsonb_build_object('entity', p_entity, 'status', p_status,
                             'requested', cardinality(p_ids), 'changed', v_ok, 'ids', to_jsonb(p_ids[1:100])), p_reason);
end $$;

-- ---------------------------------------------------------------------
-- 10. Lịch sử sửa đổi, quét căn cứ, số liệu kho
-- ---------------------------------------------------------------------
create or replace function public.admin_contest_revisions(p_entity text, p_id text)
returns table (id bigint, version int, action text, changed_at timestamptz, changed_by_name text, changes jsonb)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return query
    select r.id, r.version, r.action, r.changed_at, coalesce(public.contest_profile_name(r.changed_by), 'Hệ thống'),
           r.changes
    from public.contest_revisions r
    where r.entity = p_entity and r.entity_id = p_id
    order by r.id desc
    limit 200;
end $$;

-- Quét toàn kho (mở rộng check_content_basis cho dữ liệu trong database): mọi mục chưa ngừng dùng còn lỗi căn cứ.
-- Mục đã duyệt mà nay có lỗi (vd. hình bị ngừng dùng sau khi duyệt) cũng hiện ra.
create or replace function public.admin_contest_scan()
returns table (entity text, id uuid, label text, status text, problems text[])
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return query
    select x.entity, x.id, x.label, x.status, x.problems from (
      select 'question'::text as entity, q.id, coalesce(q.ref || ' · ', '') || left(q.prompt, 80) as label, q.status,
             public.contest_question_problems(q) as problems, 1 as ord
      from public.contest_questions q where q.status <> 'retired'
      union all
      select 'sign', s.id, s.code || ' · ' || s.name, s.status, public.contest_sign_problems(s), 2
      from public.contest_signs s where s.status <> 'retired'
      union all
      select 'media', m.id, coalesce(m.title, m.path), m.status, public.contest_media_problems(m), 3
      from public.contest_media m where m.status <> 'retired'
    ) x
    where cardinality(x.problems) > 0
    order by (x.status = 'approved') desc, x.ord, x.label;
end $$;

create or replace function public.admin_contest_counts()
returns table (entity text, part smallint, status text, n bigint)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return query
    select 'question'::text, q.part, q.status, count(*) from public.contest_questions q group by q.part, q.status
    union all
    select 'sign', null::smallint, s.status, count(*) from public.contest_signs s group by s.status
    union all
    select 'media', null::smallint, m.status, count(*) from public.contest_media m group by m.status;
end $$;

-- ---------------------------------------------------------------------
-- 11. Nội dung một câu khi đưa vào trận (dùng khi tạo phòng – giai đoạn 3/4) và XEM TRƯỚC ở dashboard.
--     SECURITY: đây là dữ liệu đầy đủ (kể cả đáp án) – chỉ chép vào contest_room_items; học sinh chỉ thấy qua
--     contest_round_view theo từng pha.
-- ---------------------------------------------------------------------
create or replace function public.contest_question_payload(q public.contest_questions, p_seed text default '')
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_sign    public.contest_signs;
  v_media   jsonb;
  v_options jsonb := q.options;
  v_content jsonb;
  v_read    int := q.read_sec;
begin
  if q.sign_id is not null then select * into v_sign from public.contest_signs where id = q.sign_id; end if;
  v_media := case when q.kind = 'sign_full' then public.contest_media_json(v_sign.image_media_id)
                  when q.kind = 'sign_puzzle' then null
                  else public.contest_media_json(q.media_id) end;
  -- Video: chỉ hiện 4 khối đáp án khi video đã phát xong
  if v_media ->> 'kind' = 'video' then
    v_read := greatest(v_read, ceil(coalesce((v_media ->> 'duration_ms')::numeric, 0) / 1000)::int);
  end if;
  -- Xếp thứ tự: KHÔNG giữ thứ tự soạn (thường chính là đáp án) – trộn ổn định theo seed;
  -- trộn ra đúng ngay thứ tự đáp án (mức không giảm) thì đảo ngược (đáp án có ≥ 2 mức nên bản đảo chắc chắn sai)
  if q.kind = 'priority_order' and jsonb_typeof(q.options) = 'array' then
    v_options := (select jsonb_agg(o.value order by md5(p_seed || (o.value ->> 'id')), o.n)
                  from jsonb_array_elements(q.options) with ordinality o(value, n));
    if (select coalesce(bool_and(x.l >= x.pl), false)
          from (select lv.l, lag(lv.l) over (order by lv.n) as pl
                  from (select o.n, case when (q.answer -> 'levels' ->> (o.value ->> 'id')) ~ '^[1-5]$'
                                         then (q.answer -> 'levels' ->> (o.value ->> 'id'))::int end as l
                          from jsonb_array_elements(v_options) with ordinality o(value, n)) lv) x
         where x.pl is not null) then
      v_options := (select jsonb_agg(o.value order by o.n desc)
                    from jsonb_array_elements(v_options) with ordinality o(value, n));
    end if;
  elsif q.kind = 'priority_match' and jsonb_typeof(q.options) = 'array' then
    -- Ghép: cột trái giữ thứ tự soạn, cột phải trộn
    v_options := (select jsonb_agg(o.value order by (o.value ->> 'side') = 'right',
                                   case when o.value ->> 'side' = 'right' then md5(p_seed || (o.value ->> 'id')) end, o.n)
                  from jsonb_array_elements(q.options) with ordinality o(value, n));
  end if;
  v_content := jsonb_strip_nulls(jsonb_build_object('prompt', q.prompt, 'media', v_media, 'options', v_options));
  if q.kind = 'sign_puzzle' then
    v_content := v_content || jsonb_build_object(
      'tiles', (select coalesce(jsonb_agg(public.contest_media_json(t.id) order by t.n), '[]'::jsonb)
                  from unnest(v_sign.tiles_media_ids) with ordinality as t(id, n)),
      'full_image', public.contest_media_json(v_sign.image_media_id),
      'key_tile', v_sign.key_tile);
  end if;
  return jsonb_build_object(
    'question_id', q.id, 'question_version', q.version, 'part', q.part, 'kind', q.kind,
    'scoring', case when q.kind in ('priority_order', 'priority_match') then 'rank' else 'speed' end,
    'content', v_content, 'answer', q.answer, 'explanation', q.explanation,
    'basis', public.contest_question_basis(q),
    'read_sec', least(v_read, 120), 'answer_sec', q.answer_sec, 'max_points', q.max_points,
    'min_points', q.min_points, 'piece_sec', case when q.kind = 'sign_puzzle' then coalesce(q.piece_sec, 10) end);
end $$;

create or replace function public.admin_contest_preview(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare q public.contest_questions;
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  select * into q from public.contest_questions where id = p_id;
  if not found then raise exception 'not found' using errcode = '22023'; end if;
  return public.contest_question_payload(q, q.id::text)
         || jsonb_build_object('problems', to_jsonb(public.contest_question_problems(q)));
end $$;

-- ---------------------------------------------------------------------
-- 12. IMPORT HÀNG LOẠT – nguyên khối: một dòng lỗi → không ghi dòng nào.
--     p_rows: mảng đối tượng đã đổi sang tên cột (giao diện đọc Excel/CSV, ánh xạ cột tiếng Việt).
--     p_dry_run = true: chỉ kiểm tra (chạy thử thật trong database rồi huỷ) – dùng trước khi tải tệp media lên.
--     Lỗi cấu trúc (lựa chọn / đáp án sai dạng, mã trùng trong tệp, nhãn lạ…) là LỖI; thiếu căn cứ chỉ là CẢNH BÁO
--     (dòng vẫn vào kho ở trạng thái nháp / chờ duyệt, nhưng không duyệt được tới khi đủ căn cứ).
-- ---------------------------------------------------------------------
create or replace function public.admin_contest_import(p_entity text, p_rows jsonb, p_dry_run boolean default true)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_row      record;
  v_res      record;
  v_errors   jsonb := '[]'::jsonb;
  v_warnings jsonb := '[]'::jsonb;
  v_ids      jsonb := '[]'::jsonb;
  v_keys     text[] := '{}';
  v_key      text;
  v_created  int := 0;
  v_updated  int := 0;
  v_state    text;
  v_con      text;
  v_msg      text;
  v_shape    text[];
  v_probs    text[];
begin
  perform public.contest_require(array['contest_bank']);
  if p_entity not in ('sign', 'question') or jsonb_typeof(p_rows) is distinct from 'array' then
    raise exception 'invalid argument' using errcode = '22023';
  end if;
  if jsonb_array_length(p_rows) = 0 or jsonb_array_length(p_rows) > 500 then
    raise exception 'contest_import_size' using errcode = '22023';
  end if;

  begin
    for v_row in select r.value as v, r.ordinality::int as n from jsonb_array_elements(p_rows) with ordinality r loop
      begin
        if jsonb_typeof(v_row.v) is distinct from 'object' then raise exception 'contest_row_invalid'; end if;
        -- Mã trùng ngay trong tệp
        v_key := case when p_entity = 'sign' then btrim(v_row.v ->> 'code') else lower(nullif(btrim(v_row.v ->> 'ref'), '')) end;
        if v_key is not null then
          if v_key = any (v_keys) then raise exception 'contest_duplicate_in_file'; end if;
          v_keys := v_keys || v_key;
        end if;
        if p_entity = 'question' then
          v_shape := public.contest_question_shape_problems(v_row.v ->> 'kind', v_row.v -> 'options', v_row.v -> 'answer');
          if cardinality(v_shape) > 0 then
            raise exception 'contest_shape: %', array_to_string(v_shape, ',');
          end if;
          select * into v_res from public.contest_upsert_question(v_row.v - 'id' - 'version', false);
          v_probs := (select public.contest_question_problems(q) from public.contest_questions q where q.id = v_res.id);
        else
          select * into v_res from public.contest_upsert_sign(v_row.v - 'id' - 'version', false);
          v_probs := (select public.contest_sign_problems(s) from public.contest_signs s where s.id = v_res.id);
        end if;
        if v_res.created then v_created := v_created + 1; else v_updated := v_updated + 1; end if;
        v_ids := v_ids || to_jsonb(v_res.id);
        if cardinality(v_probs) > 0 then
          v_warnings := v_warnings || jsonb_build_object('row', v_row.n, 'problems', to_jsonb(v_probs));
        end if;
      exception when others then
        get stacked diagnostics v_state = returned_sqlstate, v_con = constraint_name, v_msg = message_text;
        v_errors := v_errors || jsonb_build_object('row', v_row.n, 'state', v_state,
                                                   'constraint', nullif(v_con, ''), 'message', left(v_msg, 300));
      end;
    end loop;
    if p_dry_run or jsonb_array_length(v_errors) > 0 then
      raise exception 'contest_import_rollback';
    end if;
  exception when raise_exception then
    if sqlerrm <> 'contest_import_rollback' then raise; end if;
    v_ids := '[]'::jsonb;
  end;

  if not p_dry_run and jsonb_array_length(v_errors) = 0 then
    perform public.contest_log(null, 'bank.import', jsonb_build_object('entity', p_entity, 'rows', jsonb_array_length(p_rows),
                                                                      'created', v_created, 'updated', v_updated));
  end if;
  return jsonb_build_object('ok', jsonb_array_length(v_errors) = 0, 'dry_run', p_dry_run,
                            'committed', not p_dry_run and jsonb_array_length(v_errors) = 0,
                            'created', v_created, 'updated', v_updated, 'errors', v_errors, 'warnings', v_warnings,
                            'ids', v_ids);
end $$;

-- ---------------------------------------------------------------------
-- 13. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.contest_question_basis(public.contest_questions), public.contest_require(text[]), public.contest_my_admin(),
  public.contest_profile_name(uuid), public.contest_jtext_array(jsonb), public.admin_contest_tags(),
  public.admin_contest_save_tag(text, text, boolean, int), public.admin_contest_delete_tag(text),
  public.contest_media_json(uuid), public.admin_contest_media(uuid, text, text, text),
  public.admin_contest_update_media(uuid, int, jsonb), public.admin_contest_delete_media(uuid),
  public.admin_contest_signs(uuid, text, text), public.contest_upsert_sign(jsonb, boolean),
  public.admin_contest_save_sign(jsonb), public.admin_contest_questions(uuid, smallint, text, text, text),
  public.contest_upsert_question(jsonb, boolean), public.admin_contest_save_question(jsonb),
  public.admin_contest_set_status(text, uuid[], text, text), public.admin_contest_revisions(text, text),
  public.admin_contest_scan(), public.admin_contest_counts(), public.contest_question_payload(public.contest_questions, text),
  public.admin_contest_preview(uuid), public.admin_contest_import(text, jsonb, boolean)
  from public, anon, authenticated;

grant execute on function public.contest_my_admin()                                       to authenticated;
-- Edge Function contest-media gọi bằng JWT người dùng để kiểm tra quyền + 2 lớp
grant execute on function public.contest_require(text[])                                  to authenticated;
grant execute on function public.admin_contest_tags()                                     to authenticated;
grant execute on function public.admin_contest_save_tag(text, text, boolean, int)         to authenticated;
grant execute on function public.admin_contest_delete_tag(text)                           to authenticated;
grant execute on function public.admin_contest_media(uuid, text, text, text)              to authenticated;
grant execute on function public.admin_contest_update_media(uuid, int, jsonb)             to authenticated;
grant execute on function public.admin_contest_delete_media(uuid)                         to authenticated;
grant execute on function public.admin_contest_signs(uuid, text, text)                    to authenticated;
grant execute on function public.admin_contest_save_sign(jsonb)                           to authenticated;
grant execute on function public.admin_contest_questions(uuid, smallint, text, text, text) to authenticated;
grant execute on function public.admin_contest_save_question(jsonb)                       to authenticated;
grant execute on function public.admin_contest_set_status(text, uuid[], text, text)       to authenticated;
grant execute on function public.admin_contest_revisions(text, text)                      to authenticated;
grant execute on function public.admin_contest_scan()                                     to authenticated;
grant execute on function public.admin_contest_counts()                                   to authenticated;
grant execute on function public.admin_contest_preview(uuid)                              to authenticated;
grant execute on function public.admin_contest_import(text, jsonb, boolean)               to authenticated;

commit;

notify pgrst, 'reload schema';
