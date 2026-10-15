-- =====================================================================
-- 015 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 3 (bổ sung theo nghiệm thu): giáo viên KHÔNG đọc được đáp án qua API; bộ đề có
-- trạng thái "sẵn sàng"; lưu bộ đề từ chối mọi trường lạ (không có đường sửa nội dung / căn cứ từ màn hình bộ đề).
-- Chạy SAU 014. Chạy lại nhiều lần được.
--
-- SECURITY:
--   * contest_teacher_preview trả nội dung câu như học sinh thấy NHƯNG bỏ đáp án, lời giải thích, căn cứ
--     ('answer_hidden': true). Giáo viên chỉ thấy đáp án trong trận, sau khi câu đóng (giai đoạn 5).
--   * Tóm tắt câu (danh sách / bộ đề / random / gợi ý) không còn tên biển và mã biển (với câu biển báo, tên biển
--     chính là đáp án); tìm kiếm chỉ theo đề, không theo tên biển (tránh dò đáp án bằng ô tìm).
--   * Bộ đề "sẵn sàng" (dùng tạo phòng thi ở giai đoạn 4) chỉ lưu được khi đủ 4 phần, mỗi phần có câu, mọi câu còn
--     được duyệt; trùng câu bị chặn ở mọi trạng thái (ràng buộc unique của contest_set_items).
-- =====================================================================

begin;

alter table public.contest_sets add column if not exists status text not null default 'draft';
alter table public.contest_sets drop constraint if exists contest_sets_status_check;
alter table public.contest_sets add constraint contest_sets_status_check check (status in ('draft', 'ready'));

-- ---------------------------------------------------------------------
-- 1. Tóm tắt câu cho giáo viên – không lộ đáp án
-- ---------------------------------------------------------------------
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
    -- SECURITY: câu biển báo – bỏ mã biển khỏi nhãn căn cứ (mã biển → tra ra tên biển = đáp án)
    'basis_label', public.contest_basis_label(
                     case when q.kind in ('sign_full', 'sign_puzzle')
                          then public.contest_question_basis(q) - 'sign_code' - 'clause'
                          else public.contest_question_basis(q) end));
$$;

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
               -- position() thay cho LIKE: chữ người dùng gõ không thành ký tự đại diện.
               -- SECURITY: chỉ tìm trong đề – không tìm theo tên biển / đáp án (ô tìm không thành cách dò đáp án)
               and (v_search is null or position(v_search in lower(q.prompt)) > 0)
             order by q.part, q.difficulty, q.created_at
             limit least(greatest(coalesce(p_limit, 200), 1), 500))), '[]'::jsonb);
end $$;

-- Xem trước một câu ĐÃ DUYỆT như học sinh thấy (kèm phần chỉnh chưa lưu) – KHÔNG có đáp án / giải thích / căn cứ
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
  -- SECURITY: bỏ đáp án, giải thích, căn cứ (trích đoạn của câu biển báo nêu ý nghĩa biển = đáp án)
  return public.contest_apply_overrides(public.contest_question_payload(q, q.id::text), p_over)
         || jsonb_build_object('answer', '{}'::jsonb, 'explanation', null, 'basis', '{}'::jsonb, 'answer_hidden', true);
end $$;

-- ---------------------------------------------------------------------
-- 2. Bộ đề có trạng thái: 'draft' (nháp – lưu được khi chưa đủ) / 'ready' (sẵn sàng tạo phòng thi)
-- ---------------------------------------------------------------------
create or replace function public.contest_set_list()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_staff_require();
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', s.id, 'title', s.title, 'area_tags', to_jsonb(s.area_tags), 'version', s.version, 'status', s.status,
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
    'id', s.id, 'title', s.title, 'area_tags', to_jsonb(s.area_tags), 'version', s.version, 'status', s.status,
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

-- Lưu cả bộ đề một lần. p: {id?, version?, title, area_tags: [slug], status: 'draft' | 'ready',
--   items: [{part, question_id, read_sec?, answer_sec?, max_points?, min_points?, piece_sec?, piece_mode?}]}.
-- SECURITY: trường lạ (vd. prompt, answer, basis, options…) → từ chối cả lần lưu: bộ đề không có đường nào sửa nội dung
-- hay căn cứ của câu – chỉ chọn câu và chỉnh thời gian / điểm / cách mở mảnh.
create or replace function public.contest_set_save(p jsonb)
returns table (id uuid, version int)
language plpgsql security definer set search_path = '' volatile as $$
#variable_conflict use_column
declare
  v_uid    uuid := (select auth.uid());
  v_id     uuid;
  v_ver    int;
  v_title  text;
  v_area   text[];
  v_items  jsonb;
  v_status text;
  v_bad    text;
  v_n      int;
  v_probs  text[];
begin
  perform public.contest_staff_require();
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'contest_set_invalid' using errcode = '22023'; end if;
  select k into v_bad from jsonb_object_keys(p) k
   where k not in ('id', 'version', 'title', 'area_tags', 'status', 'items') limit 1;
  if v_bad is not null then raise exception 'contest_set_invalid' using errcode = '22023', detail = 'field:' || v_bad; end if;
  v_title := public.clean_text(p ->> 'title');
  v_area := coalesce(public.contest_jtext_array(p -> 'area_tags'), '{}');
  v_status := coalesce(nullif(p ->> 'status', ''), 'draft');
  if v_status not in ('draft', 'ready') then raise exception 'contest_set_invalid' using errcode = '22023', detail = 'status'; end if;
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
                 or (e ->> 'question_id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
                 or exists (select 1 from jsonb_object_keys(e) k
                             where k not in ('part', 'question_id', 'read_sec', 'answer_sec', 'max_points', 'min_points',
                                             'piece_sec', 'piece_mode'))) then
    raise exception 'contest_set_invalid' using errcode = '22023', detail = 'items';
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
    update public.contest_sets s set title = v_title, area_tags = v_area, status = v_status, version = s.version + 1
     where s.id = v_id;
    delete from public.contest_set_items i where i.set_id = v_id;
  else
    insert into public.contest_sets (owner_id, title, area_tags, status) values (v_uid, v_title, v_area, v_status)
    returning contest_sets.id into v_id;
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

  -- "Sẵn sàng" chỉ khi bộ đề hợp lệ – không thì huỷ cả lần lưu (giáo viên lưu nháp trước)
  v_probs := public.contest_set_problems(v_id);
  if v_status = 'ready' and cardinality(v_probs) > 0 then
    raise exception 'contest_set_not_ready' using errcode = '22023', detail = array_to_string(v_probs, ',');
  end if;

  perform public.contest_log(null, 'set.save',
                             jsonb_build_object('set', v_id, 'items', v_n, 'status', v_status, 'problems', to_jsonb(v_probs)));
  return query select s.id, s.version from public.contest_sets s where s.id = v_id;
end $$;

-- Nhân bản: bản sao luôn là nháp
create or replace function public.contest_set_copy(p_id uuid)
returns uuid language plpgsql security definer set search_path = '' volatile as $$
declare
  s     public.contest_sets;
  v_new uuid;
begin
  perform public.contest_staff_require();
  select * into s from public.contest_sets where id = p_id and owner_id = (select auth.uid());
  if not found then raise exception 'contest_set_not_found' using errcode = '22023'; end if;
  insert into public.contest_sets (owner_id, title, area_tags, status)
  values (s.owner_id, left(s.title, 112) || ' (bản sao)', s.area_tags, 'draft') returning id into v_new;
  insert into public.contest_set_items (set_id, part, position, question_id, read_sec, answer_sec, max_points, min_points,
                                        piece_sec, piece_mode)
  select v_new, i.part, row_number() over (partition by i.part order by i.position), i.question_id, i.read_sec,
         i.answer_sec, i.max_points, i.min_points, i.piece_sec, i.piece_mode
    from public.contest_set_items i join public.contest_questions q on q.id = i.question_id
   where i.set_id = p_id and q.status = 'approved';
  perform public.contest_log(null, 'set.copy', jsonb_build_object('set', v_new, 'from', p_id));
  return v_new;
end $$;

-- Quyền gọi hàm giữ như 014 (create or replace không đổi quyền đã cấp); hàm nội bộ vẫn đóng
revoke all on function public.contest_question_summary(public.contest_questions) from public, anon, authenticated;

commit;

notify pgrst, 'reload schema';
