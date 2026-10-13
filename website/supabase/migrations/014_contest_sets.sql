-- =====================================================================
-- 014 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 3: bộ đề của giáo viên (đặc tả: Doc/promptcauhoi.md, mục 5.3 + 9.3).
-- Chạy SAU 013. Chạy lại nhiều lần được.
--
-- Gồm: giáo viên xem KHO ĐÃ DUYỆT (không thấy câu nháp / chờ duyệt), xem trước một câu đúng như học sinh, tạo / sửa /
-- xoá / nhân bản bộ đề của mình (chống ghi đè bằng số phiên bản), random câu theo nhãn / độ khó, "gợi ý bộ đề theo
-- khu vực", kiểm tra bộ đề hợp lệ (đủ 4 phần, mỗi phần có câu, không trùng câu, câu còn được duyệt).
--
-- SECURITY:
--   * Mọi hàm contest_teacher_* / contest_set_* gọi contest_staff_require(): tài khoản giáo viên / quản trị
--     (profiles.role) chưa bị lưu trữ. Học sinh, khách → 'not staff'.
--   * Giáo viên chỉ đọc câu ĐÃ DUYỆT; danh sách câu KHÔNG kèm đáp án (chỉ xem trước từng câu mới thấy đáp án).
--   * Bộ đề của ai người đó đọc / sửa (owner_id = auth.uid()); bộ đề người khác → 'not found' (không lộ là có tồn tại).
--   * Câu trong bộ đề THỪA HƯỞNG căn cứ từ kho; giáo viên chỉ chỉnh thời gian, điểm, cách mở mảnh (bảng
--     contest_set_items không có cột nội dung / căn cứ nào khác).
--   * Bảng vẫn không cấp quyền trực tiếp cho anon / authenticated (012) – chỉ đi qua các hàm dưới đây.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Bộ đề có số phiên bản (hai tab cùng sửa một bộ đề → tab lưu sau được báo, không âm thầm ghi đè)
-- ---------------------------------------------------------------------
alter table public.contest_sets add column if not exists version int not null default 1;

-- ---------------------------------------------------------------------
-- 2. Quyền
-- ---------------------------------------------------------------------
-- SECURITY: giáo viên / quản trị (012: contest_is_staff). Không cần quyền kho đề: giáo viên chỉ đọc kho ĐÃ DUYỆT.
create or replace function public.contest_staff_require()
returns void language plpgsql security definer set search_path = '' stable as $$
begin
  if not public.contest_is_staff() then
    raise exception 'not staff' using errcode = '42501';
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 3. Tóm tắt một câu cho giáo viên chọn (KHÔNG có đáp án, lựa chọn, giải thích)
-- ---------------------------------------------------------------------
-- Nhãn hiệu lực = nhãn của câu + nhãn của biển (câu biển báo thừa hưởng nhãn khu vực của biển)
create or replace function public.contest_question_tags(q public.contest_questions)
returns text[] language sql security definer set search_path = '' stable as $$
  select array(select distinct t from unnest(q.tags || coalesce((select s.tags from public.contest_signs s where s.id = q.sign_id), '{}')) t
               order by t);
$$;

-- "Luật … · Điều 27 · khoản 2" / "QCVN 41:2024/BGTVT · P.102" / "… · câu 12" – để giáo viên thấy câu dựa trên văn bản nào
create or replace function public.contest_basis_label(p_basis jsonb)
returns text language sql immutable set search_path = '' as $$
  select nullif(concat_ws(' · ', public.contest_jstr(p_basis, 'document'), public.contest_jstr(p_basis, 'article'),
                          public.contest_jstr(p_basis, 'clause'), public.contest_jstr(p_basis, 'sign_code'),
                          'câu ' || nullif(p_basis #>> '{question_no_600}', '')), '');
$$;

create or replace function public.contest_question_summary(q public.contest_questions)
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'id', q.id, 'part', q.part, 'kind', q.kind, 'prompt', q.prompt, 'difficulty', q.difficulty,
    'tags', to_jsonb(public.contest_question_tags(q)), 'status', q.status,
    'read_sec', q.read_sec, 'answer_sec', q.answer_sec, 'max_points', q.max_points, 'min_points', q.min_points,
    'piece_sec', case when q.kind = 'sign_puzzle' then coalesce(q.piece_sec, 10) end,
    'media_kind', case when q.kind in ('sign_full', 'sign_puzzle') then 'sign'
                       else (select m.kind from public.contest_media m where m.id = q.media_id) end,
    'video_sec', (select ceil(m.duration_ms / 1000.0)::int from public.contest_media m
                   where m.id = q.media_id and m.kind = 'video'),
    'sign_name', (select s.name from public.contest_signs s where s.id = q.sign_id),
    'basis_label', public.contest_basis_label(public.contest_question_basis(q)));
$$;

-- ---------------------------------------------------------------------
-- 4. Kho ĐÃ DUYỆT cho giáo viên
-- ---------------------------------------------------------------------
create or replace function public.contest_teacher_tags()
returns table (slug text, label text, is_area boolean, sort_order int, approved bigint)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_staff_require();
  return query
    select t.slug, t.label, t.is_area, t.sort_order,
           (select count(*) from public.contest_questions q
             where q.status = 'approved' and t.slug = any (public.contest_question_tags(q)))
      from public.contest_tags t
     order by t.sort_order, t.label;
end $$;

-- Số câu ĐÃ DUYỆT theo phần (giáo viên biết kho còn bao nhiêu câu để ra đề)
create or replace function public.contest_teacher_counts()
returns table (part smallint, difficulty smallint, n bigint)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  perform public.contest_staff_require();
  return query
    select q.part, q.difficulty, count(*) from public.contest_questions q where q.status = 'approved'
     group by q.part, q.difficulty order by 1, 2;
end $$;

-- p_part: 1–4, hoặc 0 = câu dùng được làm câu hỏi phụ (chọn 1 đáp án, mọi phần). p_tags: có ÍT NHẤT một nhãn trong danh sách.
create or replace function public.contest_teacher_bank(p_part smallint default null, p_tags text[] default null,
                                                       p_difficulty smallint default null, p_search text default null,
                                                       p_limit int default 200)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare v_search text := lower(nullif(btrim(coalesce(p_search, '')), ''));
begin
  perform public.contest_staff_require();
  return coalesce((
    select jsonb_agg(public.contest_question_summary(q) order by q.part, q.difficulty, q.created_at)
      from public.contest_questions q
     where q.id in (select q.id from public.contest_questions q
             where q.status = 'approved'
               and (p_part is null
                    or (p_part = 0 and q.kind in ('sign_full', 'situation', 'safety_image'))
                    or q.part = p_part)
               and (p_difficulty is null or q.difficulty = p_difficulty)
               and (coalesce(cardinality(p_tags), 0) = 0 or public.contest_question_tags(q) && p_tags)
               -- position() thay cho LIKE: chữ người dùng gõ không thành ký tự đại diện
               and (v_search is null or position(v_search in lower(q.prompt)) > 0
                    or position(v_search in lower(coalesce((select s.name from public.contest_signs s where s.id = q.sign_id), ''))) > 0)
             order by q.part, q.difficulty, q.created_at
             limit least(greatest(coalesce(p_limit, 200), 1), 500))), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- 5. Giáo viên chỉnh thời gian / điểm / cách mở mảnh (null = theo kho)
-- ---------------------------------------------------------------------
-- Áp phần chỉnh của bộ đề lên nội dung câu (contest_question_payload). Dùng khi xem trước và khi tạo phòng (GĐ4).
-- Video: thời gian đọc đề không ngắn hơn clip (học sinh phải xem hết clip mới hiện 4 khối đáp án).
create or replace function public.contest_apply_overrides(p_payload jsonb, p_over jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare
  v       jsonb := p_payload;
  v_video int := case when p_payload #>> '{content,media,kind}' = 'video'
                      then ceil(coalesce((p_payload #>> '{content,media,duration_ms}')::numeric, 0) / 1000)::int end;
begin
  if p_over is null or jsonb_typeof(p_over) <> 'object' then return v; end if;
  if jsonb_typeof(p_over -> 'read_sec') = 'number' then
    v := v || jsonb_build_object('read_sec', least(greatest((p_over ->> 'read_sec')::int, coalesce(v_video, 0)), 120));
  end if;
  if jsonb_typeof(p_over -> 'answer_sec') = 'number' then v := v || jsonb_build_object('answer_sec', (p_over ->> 'answer_sec')::int); end if;
  if jsonb_typeof(p_over -> 'max_points') = 'number' then v := v || jsonb_build_object('max_points', (p_over ->> 'max_points')::int); end if;
  if jsonb_typeof(p_over -> 'min_points') = 'number' then v := v || jsonb_build_object('min_points', (p_over ->> 'min_points')::int); end if;
  if p_payload ->> 'kind' = 'sign_puzzle' then
    if jsonb_typeof(p_over -> 'piece_sec') = 'number' then v := v || jsonb_build_object('piece_sec', (p_over ->> 'piece_sec')::int); end if;
    v := v || jsonb_build_object('piece_mode', coalesce(p_over ->> 'piece_mode', 'random'));
  end if;
  return v;
end $$;

-- Kiểm tra phần chỉnh (cùng giới hạn với bảng contest_set_items) – dùng cho xem trước chưa lưu
create or replace function public.contest_override_problems(q public.contest_questions, p_over jsonb)
returns text[] language plpgsql immutable set search_path = '' as $$
declare
  v_probs text[] := '{}';
  v_k     text;
begin
  if p_over is null or p_over = 'null'::jsonb then return v_probs; end if;
  if jsonb_typeof(p_over) <> 'object' then return array['override_invalid']; end if;
  foreach v_k in array array['read_sec', 'answer_sec', 'max_points', 'min_points', 'piece_sec'] loop
    if p_over ? v_k and jsonb_typeof(p_over -> v_k) not in ('number', 'null') then return array['override_invalid']; end if;
    if jsonb_typeof(p_over -> v_k) = 'number' and (p_over ->> v_k) !~ '^[0-9]{1,4}$' then return array['override_invalid']; end if;
  end loop;
  if (p_over ->> 'read_sec')::int not between 0 and 120 then v_probs := v_probs || 'read_sec'::text; end if;
  if (p_over ->> 'answer_sec')::int not between 5 and 180 then v_probs := v_probs || 'answer_sec'::text; end if;
  if (p_over ->> 'max_points')::int not between 10 and 1000 then v_probs := v_probs || 'max_points'::text; end if;
  if (p_over ->> 'piece_sec')::int not between 3 and 60 then v_probs := v_probs || 'piece_sec'::text; end if;
  if p_over ? 'piece_mode' and jsonb_typeof(p_over -> 'piece_mode') <> 'null'
     and coalesce(p_over ->> 'piece_mode', '') not in ('random', 'key_last') then
    v_probs := v_probs || 'piece_mode'::text;
  end if;
  if coalesce((p_over ->> 'min_points')::int, q.min_points) > coalesce((p_over ->> 'max_points')::int, q.max_points) then
    v_probs := v_probs || 'points'::text;
  end if;
  return v_probs;
end $$;

-- Xem trước một câu ĐÃ DUYỆT đúng như học sinh sẽ thấy (kèm phần chỉnh chưa lưu của giáo viên)
create or replace function public.contest_teacher_preview(p_question uuid, p_over jsonb default null)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  q       public.contest_questions;
  v_probs text[];
begin
  perform public.contest_staff_require();
  select * into q from public.contest_questions where id = p_question and status = 'approved';
  -- SECURITY: câu nháp / chờ duyệt / ngừng dùng như không tồn tại với giáo viên
  if not found then raise exception 'contest_question_not_found' using errcode = '22023'; end if;
  v_probs := public.contest_override_problems(q, p_over);
  if cardinality(v_probs) > 0 then
    raise exception 'contest_override_invalid' using errcode = '22023', detail = array_to_string(v_probs, ',');
  end if;
  return public.contest_apply_overrides(public.contest_question_payload(q, q.id::text), p_over);
end $$;

-- ---------------------------------------------------------------------
-- 6. Bộ đề
-- ---------------------------------------------------------------------
-- Bộ đề hợp lệ khi: đủ 4 phần, mỗi phần có câu, không trùng câu (ràng buộc bảng), mọi câu còn ĐÃ DUYỆT
-- (câu có thể bị ngừng dùng sau khi bộ đề được lưu). Mã lỗi: 'part_empty:N', 'not_approved:<id câu>'.
create or replace function public.contest_set_problems(p_set uuid)
returns text[] language sql security definer set search_path = '' stable as $$
  select array(
    select 'part_empty:' || p from generate_series(1, 4) p
     where not exists (select 1 from public.contest_set_items i where i.set_id = p_set and i.part = p)
    union all
    select 'not_approved:' || i.question_id from public.contest_set_items i
      join public.contest_questions q on q.id = i.question_id
     where i.set_id = p_set and q.status <> 'approved');
$$;

create or replace function public.contest_set_list()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_staff_require();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', s.id, 'title', s.title, 'area_tags', to_jsonb(s.area_tags), 'version', s.version,
             'created_at', s.created_at, 'updated_at', s.updated_at,
             'parts', (select jsonb_object_agg(p, (select count(*) from public.contest_set_items i where i.set_id = s.id and i.part = p))
                         from generate_series(0, 4) p),
             'problems', to_jsonb(public.contest_set_problems(s.id)))
           order by s.updated_at desc)
      from public.contest_sets s
     where s.owner_id = (select auth.uid())), '[]'::jsonb);
end $$;

create or replace function public.contest_set_get(p_id uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare s public.contest_sets;
begin
  perform public.contest_staff_require();
  -- SECURITY: chỉ bộ đề của chính mình
  select * into s from public.contest_sets where id = p_id and owner_id = (select auth.uid());
  if not found then raise exception 'contest_set_not_found' using errcode = '22023'; end if;
  return jsonb_build_object(
    'id', s.id, 'title', s.title, 'area_tags', to_jsonb(s.area_tags), 'version', s.version,
    'created_at', s.created_at, 'updated_at', s.updated_at,
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
               'part', i.part, 'position', i.position, 'question_id', i.question_id,
               'read_sec', i.read_sec, 'answer_sec', i.answer_sec, 'max_points', i.max_points,
               'min_points', i.min_points, 'piece_sec', i.piece_sec, 'piece_mode', i.piece_mode,
               -- câu đã bị ngừng dùng vẫn hiện (để giáo viên thấy và gỡ ra) – chỉ tóm tắt, không có đáp án
               'question', public.contest_question_summary(q))
             order by i.part, i.position)
        from public.contest_set_items i join public.contest_questions q on q.id = i.question_id
       where i.set_id = s.id), '[]'::jsonb),
    'problems', to_jsonb(public.contest_set_problems(s.id)));
end $$;

-- Lưu cả bộ đề một lần (tên, đặc điểm khu vực, danh sách câu theo thứ tự). Thứ tự trong mảng items = thứ tự trong phần.
-- p: {id?, version?, title, area_tags: [slug], items: [{part, question_id, read_sec?, answer_sec?, max_points?,
--     min_points?, piece_sec?, piece_mode?}]}. Phần chỉnh bằng đúng giá trị của kho → lưu null (vẫn theo kho).
create or replace function public.contest_set_save(p jsonb)
returns table (id uuid, version int)
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
declare
  v_uid   uuid := (select auth.uid());
  v_id    uuid;
  v_ver   int;
  v_title text;
  v_area  text[];
  v_items jsonb;
  v_bad   text;
  v_n     int;
begin
  perform public.contest_staff_require();
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'contest_set_invalid' using errcode = '22023'; end if;
  v_title := public.clean_text(p ->> 'title');
  v_area := coalesce(public.contest_jtext_array(p -> 'area_tags'), '{}');
  v_items := coalesce(p -> 'items', '[]'::jsonb);
  if jsonb_typeof(v_items) <> 'array' then raise exception 'contest_set_invalid' using errcode = '22023'; end if;

  -- Đặc điểm khu vực: chỉ nhãn được đánh dấu "khu vực"
  select x into v_bad from unnest(v_area) x
   where not exists (select 1 from public.contest_tags t where t.slug = x and t.is_area) limit 1;
  if v_bad is not null then raise exception 'contest_unknown_tag' using errcode = '22023', detail = v_bad; end if;

  -- Giới hạn cỡ bộ đề: mỗi phần ≤ 30 câu, câu hỏi phụ ≤ 5
  select count(*) into v_n from jsonb_array_elements(v_items);
  if v_n > 125 then raise exception 'contest_set_size' using errcode = '22023'; end if;
  if exists (select 1 from jsonb_array_elements(v_items) e
              where jsonb_typeof(e) <> 'object' or (e ->> 'part') !~ '^[0-4]$'
                 or (e ->> 'question_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$') then
    raise exception 'contest_set_invalid' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(v_items) e group by (e ->> 'part')
              having count(*) > case when (e ->> 'part') = '0' then 5 else 30 end) then
    raise exception 'contest_set_size' using errcode = '22023';
  end if;
  -- Câu phải ĐÃ DUYỆT (trigger contest_set_item_guard cũng chặn – kiểm tra trước để báo đúng câu nào)
  select e ->> 'question_id' into v_bad from jsonb_array_elements(v_items) e
   where not exists (select 1 from public.contest_questions q where q.id = (e ->> 'question_id')::uuid and q.status = 'approved')
   limit 1;
  if v_bad is not null then raise exception 'contest_question_not_approved' using errcode = '22023', detail = v_bad; end if;

  if p ? 'id' and jsonb_typeof(p -> 'id') = 'string' then
    v_id := (p ->> 'id')::uuid;
    -- SECURITY: chỉ sửa bộ đề của mình; khoá dòng để hai lần lưu cùng lúc không chen nhau
    select s.version into v_ver from public.contest_sets s where s.id = v_id and s.owner_id = v_uid for update;
    if not found then raise exception 'contest_set_not_found' using errcode = '22023'; end if;
    if (p ->> 'version') is distinct from v_ver::text then raise exception 'contest_conflict' using errcode = '40001'; end if;
    update public.contest_sets s set title = v_title, area_tags = v_area, version = s.version + 1 where s.id = v_id;
    delete from public.contest_set_items i where i.set_id = v_id;
  else
    insert into public.contest_sets (owner_id, title, area_tags) values (v_uid, v_title, v_area) returning contest_sets.id into v_id;
  end if;

  insert into public.contest_set_items (set_id, part, position, question_id, read_sec, answer_sec, max_points, min_points,
                                        piece_sec, piece_mode)
  select v_id, x.part, row_number() over (partition by x.part order by x.n), x.question_id,
         nullif(x.read_sec, q.read_sec), nullif(x.answer_sec, q.answer_sec), nullif(x.max_points, q.max_points),
         nullif(x.min_points, q.min_points),
         case when q.kind = 'sign_puzzle' then nullif(x.piece_sec, coalesce(q.piece_sec, 10)) end,
         case when q.kind = 'sign_puzzle' then nullif(x.piece_mode, 'random') end
    from jsonb_to_recordset((select jsonb_agg(e || jsonb_build_object('n', n)) from jsonb_array_elements(v_items) with ordinality t(e, n)))
         as x(n int, part smallint, question_id uuid, read_sec smallint, answer_sec smallint, max_points smallint,
              min_points smallint, piece_sec smallint, piece_mode text)
    join public.contest_questions q on q.id = x.question_id;

  perform public.contest_log(null, 'set.save',
                             jsonb_build_object('set', v_id, 'items', v_n, 'problems', to_jsonb(public.contest_set_problems(v_id))));
  return query select s.id, s.version from public.contest_sets s where s.id = v_id;
end $$;

create or replace function public.contest_set_delete(p_id uuid)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_staff_require();
  delete from public.contest_sets s where s.id = p_id and s.owner_id = (select auth.uid());
  if not found then raise exception 'contest_set_not_found' using errcode = '22023'; end if;
  perform public.contest_log(null, 'set.delete', jsonb_build_object('set', p_id));
end $$;

-- Nhân bản bộ đề của mình (câu đã bị ngừng dùng không chép sang)
create or replace function public.contest_set_copy(p_id uuid)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  s     public.contest_sets;
  v_new uuid;
begin
  perform public.contest_staff_require();
  select * into s from public.contest_sets where id = p_id and owner_id = (select auth.uid());
  if not found then raise exception 'contest_set_not_found' using errcode = '22023'; end if;
  insert into public.contest_sets (owner_id, title, area_tags)
  values (s.owner_id, left(s.title, 112) || ' (bản sao)', s.area_tags) returning id into v_new;
  insert into public.contest_set_items (set_id, part, position, question_id, read_sec, answer_sec, max_points, min_points,
                                        piece_sec, piece_mode)
  select v_new, i.part, row_number() over (partition by i.part order by i.position), i.question_id, i.read_sec,
         i.answer_sec, i.max_points, i.min_points, i.piece_sec, i.piece_mode
    from public.contest_set_items i join public.contest_questions q on q.id = i.question_id
   where i.set_id = p_id and q.status = 'approved';
  perform public.contest_log(null, 'set.copy', jsonb_build_object('set', v_new, 'from', p_id));
  return v_new;
end $$;

-- ---------------------------------------------------------------------
-- 7. Random theo nhãn / độ khó · Gợi ý bộ đề theo khu vực
-- ---------------------------------------------------------------------
-- Lấy ngẫu nhiên p_count câu ĐÃ DUYỆT của một phần (0 = câu hỏi phụ), bỏ qua các câu đã có trong bộ đề (p_exclude)
create or replace function public.contest_set_random(p_part smallint, p_count int, p_tags text[] default null,
                                                     p_difficulty smallint default null, p_exclude uuid[] default '{}')
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_staff_require();
  if p_part is null or p_part not between 0 and 4 or p_count is null or p_count not between 1 and 30 then
    raise exception 'contest_set_invalid' using errcode = '22023';
  end if;
  return coalesce((
    select jsonb_agg(public.contest_question_summary(q) order by pick.n)
      from (select q.id, row_number() over (order by random()) as n from public.contest_questions q
             where q.status = 'approved'
               and ((p_part = 0 and q.kind in ('sign_full', 'situation', 'safety_image')) or q.part = p_part)
               and (p_difficulty is null or q.difficulty = p_difficulty)
               and (coalesce(cardinality(p_tags), 0) = 0 or public.contest_question_tags(q) && p_tags)
               and not (q.id = any (coalesce(p_exclude, '{}')))
             order by n
             limit p_count) pick
      join public.contest_questions q on q.id = pick.id), '[]'::jsonb);
end $$;

-- "Gợi ý bộ đề theo khu vực" (mục 5.3): giáo viên chọn đặc điểm trường (nhãn khu vực) và số câu mỗi phần →
-- mỗi phần ưu tiên câu mang NHIỀU nhãn khu vực đã chọn nhất (câu biển báo tính cả nhãn của biển), rồi tới câu
-- mang nhãn "thường gặp", còn thiếu thì lấy ngẫu nhiên. Trả về kèm 'matched' (nhãn khu vực khớp) để giáo viên chỉnh.
create or replace function public.contest_set_suggest(p_area_tags text[], p_counts int[])
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare v_area text[];
begin
  perform public.contest_staff_require();
  if p_counts is null or cardinality(p_counts) <> 4 or exists (select 1 from unnest(p_counts) c where c is null or c not between 0 and 30) then
    raise exception 'contest_set_invalid' using errcode = '22023';
  end if;
  v_area := array(select t.slug from public.contest_tags t where t.is_area and t.slug = any (coalesce(p_area_tags, '{}')));
  return coalesce((
    select jsonb_agg(x.summary || jsonb_build_object('matched', to_jsonb(x.matched)) order by x.part, x.rk)
      from (select q.part, public.contest_question_summary(q) as summary,
                   array(select t from unnest(public.contest_question_tags(q)) t where t = any (v_area) order by t) as matched,
                   row_number() over (partition by q.part
                                      order by cardinality(array(select t from unnest(public.contest_question_tags(q)) t
                                                                  where t = any (v_area))) desc,
                                               ('thuong-gap' = any (public.contest_question_tags(q))) desc,
                                               random()) as rk
              from public.contest_questions q where q.status = 'approved') x
     where x.rk <= p_counts[x.part]), '[]'::jsonb);
end $$;

-- ---------------------------------------------------------------------
-- 8. Media cho giáo viên xem trước: Edge Function contest-media hỏi hàm này (bằng JWT giáo viên) trước khi cấp
--    đường dẫn ký. SECURITY: chỉ media ĐÃ DUYỆT hoặc thuộc biển / câu ĐÃ DUYỆT – không xem được tệp nháp.
-- ---------------------------------------------------------------------
create or replace function public.contest_staff_media_ids(p_ids uuid[])
returns uuid[] language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_staff_require();
  return array(
    select m.id from public.contest_media m
     where m.id = any (coalesce(p_ids, '{}'))
       and (m.status = 'approved'
            or exists (select 1 from public.contest_questions q where q.status = 'approved' and q.media_id = m.id)
            or exists (select 1 from public.contest_signs s where s.status = 'approved'
                        and (s.image_media_id = m.id or m.id = any (coalesce(s.tiles_media_ids, '{}'))))));
end $$;

-- ---------------------------------------------------------------------
-- 9. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.contest_staff_require(), public.contest_question_tags(public.contest_questions), public.contest_basis_label(jsonb),
  public.contest_question_summary(public.contest_questions), public.contest_teacher_tags(), public.contest_teacher_counts(),
  public.contest_teacher_bank(smallint, text[], smallint, text, int), public.contest_apply_overrides(jsonb, jsonb),
  public.contest_override_problems(public.contest_questions, jsonb), public.contest_teacher_preview(uuid, jsonb),
  public.contest_set_problems(uuid), public.contest_set_list(), public.contest_set_get(uuid), public.contest_set_save(jsonb),
  public.contest_set_delete(uuid), public.contest_set_copy(uuid),
  public.contest_set_random(smallint, int, text[], smallint, uuid[]), public.contest_set_suggest(text[], int[]),
  public.contest_staff_media_ids(uuid[])
  from public, anon, authenticated;

grant execute on function public.contest_teacher_tags()                                        to authenticated;
grant execute on function public.contest_teacher_counts()                                      to authenticated;
grant execute on function public.contest_teacher_bank(smallint, text[], smallint, text, int)   to authenticated;
grant execute on function public.contest_teacher_preview(uuid, jsonb)                          to authenticated;
grant execute on function public.contest_set_list()                                            to authenticated;
grant execute on function public.contest_set_get(uuid)                                         to authenticated;
grant execute on function public.contest_set_save(jsonb)                                       to authenticated;
grant execute on function public.contest_set_delete(uuid)                                      to authenticated;
grant execute on function public.contest_set_copy(uuid)                                        to authenticated;
grant execute on function public.contest_set_random(smallint, int, text[], smallint, uuid[])   to authenticated;
grant execute on function public.contest_set_suggest(text[], int[])                            to authenticated;
grant execute on function public.contest_staff_media_ids(uuid[])                               to authenticated;

commit;

notify pgrst, 'reload schema';
