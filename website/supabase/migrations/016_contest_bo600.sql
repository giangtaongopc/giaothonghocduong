-- =====================================================================
-- 016 – CHẾ ĐỘ THI ĐẤU · Bộ 600 câu hỏi sát hạch (Cục CSGT – Bộ Công an, 2025) vào kho đề.
-- Chạy SAU 015. Chạy lại nhiều lần được.
--
-- Quyết định của quản trị (15/10/2026): bộ 600 câu (PDF, Excel, hình) là tài liệu chính thức của Cục CSGT →
--   * hình trong bộ dùng được (nguồn 'bo600' – không cần văn bản cho phép như video mô phỏng 'official');
--   * câu biển báo (Phần 1) lấy từ bộ 600 câu dùng hình của chính câu đó, không cần biển QCVN trong kho
--     (căn cứ: "Câu số … – Bộ 600 câu hỏi sát hạch");
--   * câu Phần 4 lấy từ bộ 600 câu được phép chỉ có chữ (bộ không có hình cho các câu này);
--   * nhập xong duyệt luôn, không qua bước duyệt lại (trang Nhập file – vẫn qua kiểm tra căn cứ của máy chủ).
-- Nội dung do dự án tự soạn giữ nguyên quy tắc cũ (câu biển báo cần biển QCVN; Phần 2, 4 cần hình / video).
--
-- SECURITY: tóm tắt câu cho giáo viên không kèm số câu trong bộ 600 (tra số câu ra đáp án – như mã biển ở 015).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Nguồn hình 'bo600'
-- ---------------------------------------------------------------------
alter table public.contest_media drop constraint if exists contest_media_source_check;
alter table public.contest_media add constraint contest_media_source_check
  check (source in ('engine', 'drawn', 'qcvn', 'self_recorded', 'official', 'bo600'));

-- Câu có căn cứ "Câu số … bộ 600 câu" (số 1–600)
create or replace function public.contest_is_bo600(p_basis jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce((p_basis #>> '{question_no_600}') ~ '^[0-9]{1,3}$', false)
     and (p_basis #>> '{question_no_600}')::int between 1 and 600;
$$;

-- ---------------------------------------------------------------------
-- 2. Kiểm tra câu: mở cho câu bộ 600 (biển đầy đủ dùng hình của câu; Phần 4 không bắt buộc hình)
-- ---------------------------------------------------------------------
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
  if q.kind in ('safety_image', 'sign_full') and q.media_id is not null and v_media.kind is distinct from 'image' then
    v_probs := v_probs || 'media_kind'::text;
  end if;

  if q.kind in ('sign_full', 'sign_puzzle') then
    if q.sign_id is null then
      -- Bộ 600 câu: câu biển đầy đủ dùng hình trong bộ thay cho biển QCVN
      if not (q.kind = 'sign_full' and v_600 and q.media_id is not null) then v_probs := v_probs || 'sign_missing'::text; end if;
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
-- 3. Nội dung câu khi vào trận / xem trước: câu biển đầy đủ không có biển → hình của câu (bộ 600)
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

-- ---------------------------------------------------------------------
-- 4. Tóm tắt câu cho giáo viên: không kèm mã biển, khoản của biển, số câu bộ 600 (tra ra đáp án)
-- ---------------------------------------------------------------------
create or replace function public.contest_question_summary(q public.contest_questions)
returns jsonb language sql security definer set search_path = '' stable as $$
  select jsonb_build_object(
    'id', q.id, 'part', q.part, 'kind', q.kind, 'prompt', q.prompt, 'difficulty', q.difficulty,
    'tags', to_jsonb(public.contest_question_tags(q)), 'status', q.status,
    'read_sec', q.read_sec, 'answer_sec', q.answer_sec, 'max_points', q.max_points, 'min_points', q.min_points,
    'piece_sec', case when q.kind = 'sign_puzzle' then coalesce(q.piece_sec, 10) end,
    'media_kind', case when q.kind = 'sign_puzzle' or (q.kind = 'sign_full' and q.sign_id is not null) then 'sign'
                       else (select m.kind from public.contest_media m where m.id = q.media_id) end,
    'video_sec', (select ceil(m.duration_ms / 1000.0)::int from public.contest_media m
                   where m.id = q.media_id and m.kind = 'video'),
    -- SECURITY: bỏ mã biển + khoản (câu biển báo) và số câu bộ 600 – các mã này tra ngược ra đáp án
    'basis_label', public.contest_basis_label(
                     case when q.kind in ('sign_full', 'sign_puzzle')
                          then public.contest_question_basis(q) - 'sign_code' - 'clause' - 'question_no_600'
                          else public.contest_question_basis(q) - 'question_no_600' end));
$$;

-- ---------------------------------------------------------------------
-- 5. Nhãn cho bộ 600 câu (nguồn, tầng tuổi, chủ đề – theo cột của file Excel đã lọc)
-- ---------------------------------------------------------------------
insert into public.contest_tags (slug, label, is_area, sort_order) values
  ('bo-600', 'Bộ 600 câu (Cục CSGT)', false, 100),
  ('tang-1', 'Tầng 1 – dưới 16 tuổi', false, 101),
  ('tang-2', 'Tầng 2 – 16 đến dưới 18 tuổi', false, 102),
  ('tang-3', 'Tầng 3 – sắp đủ 18 tuổi (A1)', false, 103),
  ('bien-bao', 'Biển báo', false, 110),
  ('sa-hinh', 'Sa hình', false, 111),
  ('nhuong-duong', 'Nhường đường, giao nhau', false, 112),
  ('vuot-xe', 'Vượt xe, chuyển làn, chuyển hướng', false, 113),
  ('toc-do', 'Tốc độ & khoảng cách', false, 114),
  ('dung-do-xe', 'Dừng, đỗ xe', false, 115),
  ('xe-uu-tien', 'Xe ưu tiên', false, 116),
  ('pccc', 'Phòng cháy, cứu hộ', false, 117),
  ('van-hoa-gt', 'Văn hóa giao thông', false, 118),
  ('mu-bao-hiem', 'Mũ bảo hiểm', false, 119),
  ('ruou-bia', 'Rượu bia, chất kích thích', false, 120),
  ('xe-lon', 'Tình huống với xe lớn (điểm mù)', false, 121)
on conflict (slug) do nothing;

-- Hàm nội bộ (gọi trong hàm security definer / trigger) – không mở cho client
revoke all on function public.contest_is_bo600(jsonb) from public, anon, authenticated;
grant execute on function public.contest_is_bo600(jsonb) to service_role;

commit;

notify pgrst, 'reload schema';
