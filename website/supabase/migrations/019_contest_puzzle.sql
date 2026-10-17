-- =====================================================================
-- 019 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 6: BIỂN 4 MẢNH từ bộ 600 câu (đặc tả mục 5.2).
-- Chạy SAU 018. Chạy lại nhiều lần được.
--
-- Kho chưa có biển QCVN 41:2024 (chưa có trích đoạn) → câu "biển 4 mảnh" lấy từ câu biển báo MỘT biển của bộ 600 câu:
-- quản trị cắt hình biển thành 4 mảnh ngay trên máy (trang "Biển 4 mảnh"), tải 4 mảnh lên kho (nguồn bo600), rồi tạo câu
-- sign_puzzle: cùng đề, lựa chọn, đáp án, giải thích, căn cứ với câu gốc; 4 mảnh + mảnh chứa ký hiệu đặc trưng gắn vào câu.
-- Câu có biển QCVN (sau này) vẫn dùng mảnh của biển.
--
-- SECURITY: chỉ người có quyền kho đề (+ 2 lớp) tạo; câu mới đi qua đúng kiểm tra căn cứ / duyệt như mọi câu. Mảnh chỉ gửi
-- cho học sinh khi đã mở (contest_round_view 012); hình nguyên chỉ khi câu đã đóng.
-- =====================================================================

begin;

alter table public.contest_questions add column if not exists tiles_media_ids uuid[];
alter table public.contest_questions drop constraint if exists contest_questions_tiles_check;
alter table public.contest_questions add constraint contest_questions_tiles_check
  check (tiles_media_ids is null or cardinality(tiles_media_ids) = 4);
alter table public.contest_questions add column if not exists key_tile smallint;
alter table public.contest_questions drop constraint if exists contest_questions_key_tile_check;
alter table public.contest_questions add constraint contest_questions_key_tile_check check (key_tile is null or key_tile between 1 and 4);

-- Kiểm tra câu + nội dung vào trận: như 016, thêm mảnh gắn vào câu (câu 4 mảnh của bộ 600)
create or replace function public.contest_question_problems(q public.contest_questions)
returns text[] language plpgsql stable set search_path = '' as $$
declare
  v_probs text[];
  v_media public.contest_media;
  v_sign  public.contest_signs;
  v_texts text[];
  v_basis jsonb := public.contest_question_basis(q);
  v_600   boolean := public.contest_is_bo600(coalesce(q.basis, '{}'::jsonb));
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
  if q.media_id is null and (q.kind = 'situation' or (q.kind = 'safety_image' and not v_600)) then
    v_probs := v_probs || 'media_missing'::text;
  end if;
  if q.kind in ('safety_image', 'sign_full', 'sign_puzzle') and q.media_id is not null and v_media.kind is distinct from 'image' then
    v_probs := v_probs || 'media_kind'::text;
  end if;

  if q.kind in ('sign_full', 'sign_puzzle') then
    if q.sign_id is null then
      -- Bộ 600 câu: câu biển đầy đủ dùng hình trong bộ thay cho biển QCVN; câu 4 mảnh dùng 4 mảnh cắt từ hình đó
      if not (v_600 and q.media_id is not null) then v_probs := v_probs || 'sign_missing'::text; end if;
      if q.kind = 'sign_puzzle' then
        if q.tiles_media_ids is null then
          v_probs := v_probs || 'tiles_missing'::text;
        elsif exists (select 1 from unnest(q.tiles_media_ids) t
                       where not exists (select 1 from public.contest_media m where m.id = t and m.status = 'approved')) then
          v_probs := v_probs || 'tiles_not_approved'::text;
        end if;
      end if;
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
  v_media := case when q.kind = 'sign_full' then public.contest_media_json(coalesce(v_sign.image_media_id, q.media_id))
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
                  from unnest(coalesce(v_sign.tiles_media_ids, q.tiles_media_ids)) with ordinality as t(id, n)),
      'full_image', public.contest_media_json(coalesce(v_sign.image_media_id, q.media_id)),
      'key_tile', coalesce(v_sign.key_tile, q.key_tile));
  end if;
  return jsonb_build_object(
    'question_id', q.id, 'question_version', q.version, 'part', q.part, 'kind', q.kind,
    'scoring', case when q.kind in ('priority_order', 'priority_match') then 'rank' else 'speed' end,
    'content', v_content, 'answer', q.answer, 'explanation', q.explanation,
    'basis', public.contest_question_basis(q),
    'read_sec', least(v_read, 120), 'answer_sec', q.answer_sec, 'max_points', q.max_points,
    'min_points', q.min_points, 'piece_sec', case when q.kind = 'sign_puzzle' then coalesce(q.piece_sec, 10) end);
end $$;


-- Câu biển báo MỘT biển của bộ 600 (đề nói "biển này", lựa chọn không phải "Biển 1 / Biển 2…") – nguồn làm câu 4 mảnh
create or replace function public.admin_contest_puzzle_candidates()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank']);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', q.id, 'ref', q.ref, 'prompt', q.prompt, 'difficulty', q.difficulty,
             'options', q.options, 'media', public.contest_media_json(q.media_id),
             'media_title', (select m.title from public.contest_media m where m.id = q.media_id),
             'puzzle', (select jsonb_build_object('id', p.id, 'status', p.status, 'key_tile', p.key_tile)
                          from public.contest_questions p where lower(p.ref) = lower(q.ref || '-4M')))
           order by q.ref)
      from public.contest_questions q
     where q.kind = 'sign_full' and q.status = 'approved' and q.media_id is not null
       and public.contest_is_bo600(q.basis)
       and q.prompt !~* 'biển (nào|số)|các biển'
       and not exists (select 1 from jsonb_array_elements(q.options) o where o ->> 'text' ~* '^(biển|cả) ')), '[]'::jsonb);
end $$;

-- Tạo (hoặc thay mảnh) câu 4 mảnh từ câu biển đầy đủ của bộ 600. p_tiles: 4 media (thứ tự: trên trái, trên phải,
-- dưới trái, dưới phải); p_key_tile: mảnh chứa ký hiệu đặc trưng (1–4, dùng khi giáo viên chọn "mở sau cùng").
-- Người có quyền duyệt: câu đủ căn cứ được duyệt luôn (bộ 600 – quyết định của quản trị 15/10/2026); không thì chờ duyệt.
create or replace function public.admin_contest_make_puzzle(p_from uuid, p_tiles uuid[], p_key_tile smallint default null,
                                                            p_piece_sec smallint default 10)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  src     public.contest_questions;
  q       public.contest_questions;
  v_ref   text;
  v_probs text[];
begin
  perform public.contest_require(array['contest_bank']);
  select * into src from public.contest_questions where id = p_from;
  if src.id is null or src.kind <> 'sign_full' or src.media_id is null or not public.contest_is_bo600(src.basis) then
    raise exception 'contest_puzzle_source' using errcode = '22023';
  end if;
  if p_tiles is null or cardinality(p_tiles) <> 4 or (select count(distinct t) from unnest(p_tiles) t) <> 4
     or exists (select 1 from unnest(p_tiles) t where not exists (select 1 from public.contest_media m where m.id = t and m.kind = 'image')) then
    raise exception 'contest_puzzle_tiles' using errcode = '22023';
  end if;
  if p_key_tile is not null and p_key_tile not between 1 and 4 then raise exception 'contest_puzzle_tiles' using errcode = '22023'; end if;
  if p_piece_sec is not null and p_piece_sec not between 3 and 60 then raise exception 'contest_puzzle_tiles' using errcode = '22023'; end if;
  v_ref := left(coalesce(src.ref, 'Q-' || left(src.id::text, 8)), 36) || '-4M';

  select * into q from public.contest_questions where lower(ref) = lower(v_ref);
  if q.id is null then
    insert into public.contest_questions (ref, part, kind, prompt, options, answer, explanation, media_id, read_sec, answer_sec,
                                          max_points, min_points, piece_sec, difficulty, tags, basis, status,
                                          tiles_media_ids, key_tile)
    values (v_ref, 1, 'sign_puzzle', src.prompt, src.options, src.answer, src.explanation, src.media_id, 3,
            greatest(src.answer_sec, 45), src.max_points, src.min_points, coalesce(p_piece_sec, 10), least(src.difficulty + 1, 3),
            src.tags, src.basis, 'pending', p_tiles, p_key_tile)
    returning * into q;
  else
    update public.contest_questions
       set tiles_media_ids = p_tiles, key_tile = p_key_tile, piece_sec = coalesce(p_piece_sec, piece_sec)
     where id = q.id
    returning * into q;
  end if;

  -- Bộ 600: duyệt luôn (mảnh trước, rồi câu) nếu có quyền duyệt và đủ căn cứ
  if public.has_admin_perm('contest_review') then
    update public.contest_media m set status = 'approved'
     where m.id = any (p_tiles) and m.status in ('draft', 'pending') and cardinality(public.contest_media_problems(m)) = 0;
    select * into q from public.contest_questions where id = q.id;
    v_probs := public.contest_question_problems(q);
    if cardinality(v_probs) = 0 and q.status <> 'approved' then
      update public.contest_questions set status = 'approved' where id = q.id returning * into q;
    end if;
  end if;
  perform public.contest_log(null, 'bank.puzzle', jsonb_build_object('question', q.id, 'from', src.id, 'status', q.status));
  return jsonb_build_object('id', q.id, 'ref', q.ref, 'status', q.status, 'problems', to_jsonb(public.contest_question_problems(q)));
end $$;

revoke all on function public.admin_contest_puzzle_candidates(), public.admin_contest_make_puzzle(uuid, uuid[], smallint, smallint)
  from public, anon, authenticated;
grant execute on function public.admin_contest_puzzle_candidates()                            to authenticated;
grant execute on function public.admin_contest_make_puzzle(uuid, uuid[], smallint, smallint)  to authenticated;

commit;

notify pgrst, 'reload schema';
