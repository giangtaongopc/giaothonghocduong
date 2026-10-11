-- =====================================================================
-- 012 – CHẾ ĐỘ THI ĐẤU · Giai đoạn 1: nền dữ liệu & bảo mật (đặc tả: Doc/promptcauhoi.md).
-- Chạy SAU 008 (không phụ thuộc 009–011). Chạy lại nhiều lần được.
--
-- Gồm: quyền quản trị mới (kho đề, duyệt nội dung, nhật ký hệ thống); kho nội dung (nhãn, media,
-- biển báo, câu hỏi, lịch sử sửa) – chỉ duyệt được khi đủ CĂN CỨ; bộ đề; phòng thi (đội, chỗ ngồi,
-- thành viên đội, câu của phòng, lượt câu hỏi, câu trả lời, tạm dừng); nhật ký điều hành; kết quả chốt
-- (không sửa được); token máy chiếu; nhật ký thử mã; kênh realtime private; dọn phòng hết hạn (pg_cron).
--
-- SECURITY – nguyên tắc chung:
--   * RLS bật trên MỌI bảng mới; anon/authenticated KHÔNG có quyền trực tiếp nào trên các bảng này →
--     đọc/ghi chỉ qua hàm security definer (search_path rỗng) tự kiểm tra quyền người gọi.
--   * Học sinh không đọc được kho đề, đáp án trước khi câu đóng, dữ liệu đội khác; không tự ghi điểm.
--   * Mốc thời gian lấy giờ server; điểm do server tính (giai đoạn 5).
--   * Hàm quản trị kho đề / nhật ký hệ thống đòi đăng nhập 2 lớp (TOTP – aal2).
--   * Realtime: kênh private "contest:<room_id>" – chỉ giáo viên chủ phòng + chỗ ngồi đã duyệt được nghe;
--     client chỉ được gửi presence, KHÔNG được broadcast; server phát bằng realtime.send.
--   * Hàm mới không dùng pgcrypto (trên Supabase nằm ở schema extensions): băm bằng sha256() có sẵn.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Quyền quản trị mới + kiểm tra đăng nhập 2 lớp
-- ---------------------------------------------------------------------
alter table public.admin_permissions drop constraint if exists admin_permissions_perms_check;
alter table public.admin_permissions add constraint admin_permissions_perms_check
  check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
                        'contest_bank', 'contest_review', 'audit_log']);

-- contest_bank: thêm/sửa/import kho đề · contest_review: duyệt/ngừng dùng · audit_log: xem nhật ký hệ thống
create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
               'contest_bank', 'contest_review', 'audit_log'];
$$;

-- Phiên đăng nhập đã qua bước xác thực 2 lớp (TOTP) chưa – đọc từ JWT do Supabase Auth ký
create or replace function public.session_is_aal2()
returns boolean language sql stable set search_path = '' as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2';
$$;

-- SECURITY: quyền quản trị thi đấu = có quyền trong admin_permissions (super admin có tất cả) VÀ đã đăng nhập 2 lớp
create or replace function public.contest_admin_ok(p_perm text)
returns boolean language sql security definer set search_path = '' stable as $$
  select public.has_admin_perm(p_perm) and public.session_is_aal2();
$$;

-- Giáo viên / quản trị (được tạo bộ đề, phòng thi của riêng mình)
create or replace function public.contest_is_staff()
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role in ('teacher', 'admin', 'super_admin') and p.archived_at is null
  );
$$;

-- ---------------------------------------------------------------------
-- 2. Kiểm tra chữ (dùng chung)
-- ---------------------------------------------------------------------
-- Lọc từ ngữ không phù hợp – MỘT danh sách cho cả biệt danh hồ sơ (002) lẫn biệt danh / tên đội khi thi.
-- Khớp src/lib/schemas.ts (containsBlockedWord).
create or replace function public.text_is_clean(p text)
returns boolean language sql immutable set search_path = '' as $$
  select not (
    lower(normalize(coalesce(p, ''), NFC)) ~ '(địt|đụ|lồn|cặc|buồi|đéo|vcl|vkl|dcm|đcm|dmm|đmm|clgt|cmm|dkm|đkm|fuck|shit|bitch)'
    or lower(normalize(coalesce(p, ''), NFC)) ~ '(^|[[:space:]_])(đm|dm|vl|cl|đĩ|cc)([[:space:]_]|$)'
  );
$$;

-- Trigger biệt danh hồ sơ (002) dùng chung danh sách trên – hành vi giữ nguyên, thêm chuẩn hoá NFC
create or replace function public.check_profile_text()
returns trigger language plpgsql set search_path = '' as $$
begin
  if not public.text_is_clean(new.display_name) then
    raise exception 'display_name not allowed' using errcode = '22023';
  end if;
  return new;
end $$;

-- Một dòng chữ ngắn (tên, nhãn, tiêu đề): không khoảng trắng thừa ở đầu/cuối, không ký tự HTML / điều khiển
create or replace function public.contest_plain_ok(p text, p_min int, p_max int)
returns boolean language sql immutable set search_path = '' as $$
  select p is not null and char_length(p) between p_min and p_max and p = btrim(p)
     and p !~ '[<>]' and p !~ '[[:cntrl:]]';
$$;

-- Đoạn văn (đề, giải thích, trích đoạn): cho xuống dòng / tab, chặn ký tự HTML và ký tự điều khiển khác
create or replace function public.contest_prose_ok(p text, p_min int, p_max int)
returns boolean language sql immutable set search_path = '' as $$
  select p is not null and char_length(p) between p_min and p_max
     and p !~ '[<>]' and p !~ '[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]';
$$;

-- Biệt danh / tên đội hiện trên màn hình chung: cùng quy tắc biệt danh hồ sơ (002) + lọc từ
create or replace function public.contest_nickname_ok(p text)
returns boolean language sql immutable set search_path = '' as $$
  select p is not null and char_length(p) between 2 and 24 and p = btrim(p)
     and p !~ '[<>"''&/\\[:cntrl:]]' and public.text_is_clean(p);
$$;

-- Chuỗi trong jsonb (null nếu không phải chuỗi hoặc rỗng) – khớp hàm str() phía TypeScript
create or replace function public.contest_jstr(p jsonb, p_key text)
returns text language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p -> p_key) = 'string'
              then nullif(regexp_replace(normalize(p ->> p_key, NFC), '^[[:space:]]+|[[:space:]]+$', '', 'g'), '')
         end;
$$;

-- ---------------------------------------------------------------------
-- 3. CĂN CỨ PHÁP LÝ – điều kiện để một mục được DUYỆT
--    Phải khớp từng mã lỗi với src/lib/contestBasis.ts (test so khớp chạy cả hai bên).
--    basis = { type: law | official_advice | safety_skill, document, article, clause, question_no_600,
--              sign_code, excerpt, url, issuer, checked_date (YYYY-MM-DD), reviewer }
-- ---------------------------------------------------------------------
-- Ngày dạng YYYY-MM-DD, có thật trên lịch (2026-02-30 → sai), năm 2000–2099
create or replace function public.contest_is_iso_date(p text)
returns boolean language plpgsql stable set search_path = '' as $$
begin
  return p ~ '^20[0-9]{2}-[0-9]{2}-[0-9]{2}$' and to_char(to_date(p, 'YYYY-MM-DD'), 'YYYY-MM-DD') = p;
exception when others then
  return false;
end $$;

create or replace function public.contest_basis_problems(p_basis jsonb, p_texts text[] default '{}')
returns text[] language plpgsql stable set search_path = '' as $$
declare
  -- Chữ cái tiếng Việt viết thường (thay cho \p{L} của JavaScript – không phụ thuộc locale máy chủ)
  c_letter constant text := 'a-zàáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
  v_probs text[] := '{}';
  v_texts text;   -- chữ học sinh thấy (đề, lựa chọn, giải thích), viết thường, NFC
  v_all   text;   -- v_texts + mọi chuỗi trong basis
  v_type  text;
  v_url   text;
  v_date  text;
  v_q600  jsonb;
  v_sign  jsonb;
begin
  v_texts := lower(normalize(coalesce(array_to_string(p_texts, E'\n'), ''), NFC));
  v_all := v_texts;
  if p_basis is not null and jsonb_typeof(p_basis) = 'object' then
    v_all := v_all || E'\n' || lower(normalize(coalesce(
      (select string_agg(x #>> '{}', E'\n') from jsonb_path_query(p_basis, 'strict $.**') as x
        where jsonb_typeof(x) = 'string'), ''), NFC));
  end if;

  if v_all ~* 'todo' then v_probs := v_probs || 'todo'::text; end if;
  -- Không đưa mức phạt tiền vào câu hỏi
  if v_all ~ ('mức[[:space:]]*phạt'
              || '|[0-9][0-9.,[:space:]]*(đồng|vnđ|vnd|triệu|nghìn đồng|ngàn đồng)'
              || '|[0-9][0-9.,]*[[:space:]]*đ([^' || c_letter || ']|$)') then
    v_probs := v_probs || 'fine_amount'::text;
  end if;

  if p_basis is null or jsonb_typeof(p_basis) <> 'object' or p_basis = '{}'::jsonb then
    return v_probs || 'basis_missing'::text;
  end if;
  v_type := public.contest_jstr(p_basis, 'type');
  if v_type is null or v_type not in ('law', 'official_advice', 'safety_skill') then
    return v_probs || 'basis_type_invalid'::text;
  end if;

  v_url := public.contest_jstr(p_basis, 'url');
  if v_url is not null and v_url !~ '^https://[^[:space:]]+$' then v_probs := v_probs || 'url_not_https'::text; end if;

  -- Số câu trong bộ 600 câu: số nguyên 1–600 (nhận cả chuỗi chữ số, vd. từ file CSV)
  v_q600 := p_basis -> 'question_no_600';
  if v_q600 is not null and v_q600 <> 'null'::jsonb and v_q600 <> '""'::jsonb then
    if jsonb_typeof(v_q600) not in ('number', 'string') or (v_q600 #>> '{}') !~ '^[0-9]{1,3}$' then
      v_probs := v_probs || 'q600_invalid'::text;
    elsif (v_q600 #>> '{}')::int not between 1 and 600 then
      v_probs := v_probs || 'q600_invalid'::text;
    end if;
  end if;

  v_sign := p_basis -> 'sign_code';
  if v_sign is not null and v_sign <> 'null'::jsonb and v_sign <> '""'::jsonb then
    if jsonb_typeof(v_sign) <> 'string' or (v_sign #>> '{}') !~ '^[A-Z]{1,3}(\.[0-9A-Z]{1,4}[a-z]?){1,3}$' then
      v_probs := v_probs || 'sign_code_invalid'::text;
    end if;
  end if;

  if v_type = 'law' then
    if public.contest_jstr(p_basis, 'document') is null then v_probs := v_probs || 'law_document_missing'::text; end if;
    -- 'law' bắt buộc có số điều/khoản HOẶC mã biển
    if public.contest_jstr(p_basis, 'article') is null and public.contest_jstr(p_basis, 'sign_code') is null then
      v_probs := v_probs || 'law_article_missing'::text;
    end if;
    -- Chỉ dùng trích đoạn văn bản do người dùng cung cấp → bắt buộc có trích đoạn
    if public.contest_jstr(p_basis, 'excerpt') is null then v_probs := v_probs || 'law_excerpt_missing'::text; end if;
  elsif v_type = 'official_advice' then
    if public.contest_jstr(p_basis, 'issuer') is null then v_probs := v_probs || 'advice_issuer_missing'::text; end if;
    if v_url is null and (v_q600 is null or v_q600 in ('null'::jsonb, '""'::jsonb)) then
      v_probs := v_probs || 'advice_source_missing'::text;
    end if;
  else
    -- Kỹ năng an toàn không phải căn cứ pháp luật → không được nói "luật", "quy định", "phạt"
    if v_texts ~ 'luật|quy[[:space:]]*định|phạt' then v_probs := v_probs || 'safety_words'::text; end if;
  end if;

  -- Đã có người đối chiếu với văn bản gốc (ngày + người)
  v_date := public.contest_jstr(p_basis, 'checked_date');
  if v_date is null then
    v_probs := v_probs || 'checked_date_missing'::text;
  elsif not public.contest_is_iso_date(v_date) then
    v_probs := v_probs || 'checked_date_invalid'::text;
  end if;
  if public.contest_jstr(p_basis, 'reviewer') is null then v_probs := v_probs || 'reviewer_missing'::text; end if;
  return v_probs;
end $$;

-- ---------------------------------------------------------------------
-- 4. KHO NỘI DUNG (chỉ admin; học sinh, giáo viên không đọc trực tiếp được)
-- ---------------------------------------------------------------------
create table if not exists public.contest_tags (
  slug       text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  label      text not null check (public.contest_plain_ok(label, 2, 60)),
  is_area    boolean not null default false,   -- dùng được khi "gợi ý bộ đề theo khu vực"
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contest_media (
  id              uuid primary key default gen_random_uuid(),
  kind            text not null check (kind in ('image', 'video')),
  -- bundle: file tĩnh trong website (public/contest/…); r2: Cloudflare R2, phát qua URL ký có hạn
  storage         text not null check (storage in ('bundle', 'r2')),
  path            text not null unique
                  check (path !~ '\.\.' and ((storage = 'bundle' and path ~ '^contest/[A-Za-z0-9/_.-]{3,200}$')
                                          or (storage = 'r2' and path ~ '^media/[A-Za-z0-9/_.-]{3,200}$'))),
  mime            text not null check (mime in ('image/svg+xml', 'image/png', 'image/jpeg', 'image/webp',
                                                'video/mp4', 'video/webm')),
  bytes           int check (bytes is null or bytes between 1 and 8388608),
  width           int check (width is null or width between 1 and 4096),
  height          int check (height is null or height between 1 and 4096),
  duration_ms     int check (duration_ms is null or duration_ms between 1 and 60000),
  sha256          text check (sha256 is null or sha256 ~ '^[0-9a-f]{64}$'),
  -- engine: dựng bằng engine 3D/2D của dự án · drawn: dự án tự vẽ · qcvn: hình trong QCVN 41:2024
  -- self_recorded: tự quay ngoài đường · official: mô phỏng chính thức (cần văn bản cho phép)
  source          text not null check (source in ('engine', 'drawn', 'qcvn', 'self_recorded', 'official')),
  privacy_checked boolean not null default false,   -- tự quay: đã làm mờ mặt người + biển số, quay ở vị trí an toàn
  permission      jsonb check (permission is null or jsonb_typeof(permission) = 'object'),  -- {document, issuer, date, url}
  title           text check (title is null or public.contest_plain_ok(title, 2, 120)),
  status          text not null default 'draft' check (status in ('draft', 'pending', 'approved', 'retired')),
  version         int not null default 1,
  created_by      uuid, created_at timestamptz not null default now(),
  updated_by      uuid, updated_at timestamptz not null default now(),
  approved_by     uuid, approved_at timestamptz,
  constraint contest_media_kind_mime check ((kind = 'image') = (mime like 'image/%'))
);

create table if not exists public.contest_signs (
  id              uuid primary key default gen_random_uuid(),
  -- Mã, nhóm, tên, ý nghĩa CHỈ lấy từ trích đoạn QCVN 41:2024/BGTVT do người dùng cung cấp (không viết từ trí nhớ)
  code            text not null unique check (code ~ '^[A-Z]{1,3}(\.[0-9A-Z]{1,4}[a-z]?){1,3}$'),
  group_name      text not null check (public.contest_plain_ok(group_name, 2, 80)),
  name            text not null check (public.contest_plain_ok(name, 2, 200)),
  meaning         text not null check (public.contest_prose_ok(meaning, 2, 2000)),
  image_media_id  uuid references public.contest_media(id) on delete restrict,
  -- 4 mảnh cắt sẵn cho dạng "biển 4 mảnh" (vị trí 1 trên-trái, 2 trên-phải, 3 dưới-trái, 4 dưới-phải)
  tiles_media_ids uuid[] check (tiles_media_ids is null or cardinality(tiles_media_ids) = 4),
  key_tile        smallint check (key_tile between 1 and 4),   -- mảnh chứa ký hiệu đặc trưng
  tags            text[] not null default '{}',
  difficulty      smallint not null default 2 check (difficulty between 1 and 3),
  basis           jsonb not null default '{}'::jsonb check (jsonb_typeof(basis) = 'object'),
  status          text not null default 'draft' check (status in ('draft', 'pending', 'approved', 'retired')),
  version         int not null default 1,
  created_by      uuid, created_at timestamptz not null default now(),
  updated_by      uuid, updated_at timestamptz not null default now(),
  approved_by     uuid, approved_at timestamptz
);
create index if not exists contest_signs_group_idx on public.contest_signs (group_name) where status = 'approved';
create index if not exists contest_signs_tags_idx on public.contest_signs using gin (tags);

create table if not exists public.contest_questions (
  id           uuid primary key default gen_random_uuid(),
  part         smallint not null check (part between 1 and 4),
  kind         text not null check (kind in ('sign_full', 'sign_puzzle', 'situation', 'priority_order',
                                             'priority_match', 'safety_image')),
  prompt       text not null check (public.contest_prose_ok(prompt, 2, 600)),
  -- Lựa chọn: [{id, text}] (câu chọn: id a–d; xếp thứ tự: 3–6 mục; ghép: thêm side left/right)
  options      jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array'),
  -- SECURITY: đáp án đúng – {choice} | {levels: {id: mức 1–5}} | {pairs: {trái: phải}}; không bao giờ tới máy học sinh trước khi câu đóng
  answer       jsonb not null default '{}'::jsonb check (jsonb_typeof(answer) = 'object'),
  explanation  text check (explanation is null or public.contest_prose_ok(explanation, 2, 1500)),
  media_id     uuid references public.contest_media(id) on delete restrict,
  sign_id      uuid references public.contest_signs(id) on delete restrict,
  read_sec     smallint not null default 5 check (read_sec between 0 and 120),     -- đọc đề (video: thời lượng clip)
  answer_sec   smallint not null default 60 check (answer_sec between 5 and 180),  -- trả lời (câu khó tới 3 phút)
  max_points   smallint not null default 100 check (max_points between 10 and 1000),
  min_points   smallint not null default 0 check (min_points >= 0),               -- "điểm sàn khi đúng"
  piece_sec    smallint check (piece_sec between 3 and 60),                       -- biển 4 mảnh: mở thêm 1 mảnh mỗi … giây
  difficulty   smallint not null default 2 check (difficulty between 1 and 3),
  tags         text[] not null default '{}',
  basis        jsonb not null default '{}'::jsonb check (jsonb_typeof(basis) = 'object'),
  status       text not null default 'draft' check (status in ('draft', 'pending', 'approved', 'retired')),
  version      int not null default 1,
  created_by   uuid, created_at timestamptz not null default now(),
  updated_by   uuid, updated_at timestamptz not null default now(),
  approved_by  uuid, approved_at timestamptz,
  constraint contest_questions_points check (min_points <= max_points),
  constraint contest_questions_part_kind check (
    (part = 1 and kind in ('sign_full', 'sign_puzzle')) or (part = 2 and kind = 'situation')
    or (part = 3 and kind in ('priority_order', 'priority_match')) or (part = 4 and kind = 'safety_image'))
);
create index if not exists contest_questions_pick_idx on public.contest_questions (part, difficulty) where status = 'approved';
create index if not exists contest_questions_tags_idx on public.contest_questions using gin (tags);

-- Lịch sử sửa đổi từng mục (ai sửa, khi nào, sửa gì) – ghi tự động bằng trigger
create table if not exists public.contest_revisions (
  id         bigint generated always as identity primary key,
  entity     text not null check (entity in ('question', 'sign', 'media', 'tag')),
  entity_id  text not null,
  version    int,
  action     text not null check (action in ('insert', 'update', 'delete')),
  changed_by uuid,   -- người sửa (null = SQL Editor / service role)
  changed_at timestamptz not null default now(),
  changes    jsonb not null   -- insert/delete: toàn bộ bản ghi; update: {cột: [cũ, mới]}
);
create index if not exists contest_revisions_entity_idx on public.contest_revisions (entity, entity_id, id desc);

-- Dữ liệu nhãn ban đầu (quản lý được ở dashboard – giai đoạn 2)
insert into public.contest_tags (slug, label, is_area, sort_order) values
  ('thuong-gap', 'Thường gặp', false, 1),
  ('xe-may-xe-dap-dien', 'Dành cho xe máy & xe đạp điện', false, 2),
  ('truong-hoc', 'Khu vực trường học', true, 3),
  ('duong-sat', 'Gần đường sắt', true, 4),
  ('deo-doc-doi-nui', 'Đèo dốc & đồi núi', true, 5),
  ('khu-dan-cu', 'Khu dân cư', true, 6),
  ('do-thi', 'Đường đô thị', true, 7),
  ('cao-toc', 'Cao tốc', true, 8)
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------
-- 5. Điều kiện DUYỆT từng loại mục (trả về danh sách mã lỗi; rỗng = duyệt được)
-- ---------------------------------------------------------------------
-- Cấu trúc lựa chọn / đáp án theo dạng câu
create or replace function public.contest_question_shape_problems(p_kind text, p_options jsonb, p_answer jsonb)
returns text[] language plpgsql immutable set search_path = '' as $$
declare
  v_probs text[] := '{}';
  v_ids   text[];
  v_left  text[];
  v_right text[];
  v_keys  text[];
begin
  if p_options is null or jsonb_typeof(p_options) <> 'array' then return array['options_invalid']; end if;
  if p_answer is null or jsonb_typeof(p_answer) <> 'object' then return array['answer_invalid']; end if;
  if exists (select 1 from jsonb_array_elements(p_options) o
             where jsonb_typeof(o) is distinct from 'object'
                or jsonb_typeof(o -> 'id') is distinct from 'string'
                or jsonb_typeof(o -> 'text') is distinct from 'string'
                or (o ->> 'id') !~ '^[a-z0-9_]{1,20}$'
                or not public.contest_prose_ok(o ->> 'text', 1, 300)) then
    return array['option_invalid'];
  end if;
  v_ids := array(select o ->> 'id' from jsonb_array_elements(p_options) o);
  if cardinality(v_ids) <> (select count(distinct x) from unnest(v_ids) x) then
    v_probs := v_probs || 'option_id_duplicate'::text;
  end if;

  if p_kind in ('sign_full', 'sign_puzzle', 'situation', 'safety_image') then
    if cardinality(v_ids) not between 2 and 4 then v_probs := v_probs || 'option_count'::text; end if;
    if exists (select 1 from unnest(v_ids) x where x not in ('a', 'b', 'c', 'd')) then
      v_probs := v_probs || 'option_id_choice'::text;
    end if;
    if jsonb_typeof(p_answer -> 'choice') is distinct from 'string'
       or not coalesce((p_answer ->> 'choice') = any (v_ids), false) then
      v_probs := v_probs || 'answer_choice'::text;
    end if;
  elsif p_kind = 'priority_order' then
    -- Điều 27 Luật 36/2024: nhiều loại xe cùng một mức ưu tiên → đáp án là MỨC (1–5) của từng xe, không phải
    -- một thứ tự duy nhất; xếp đúng = mức không giảm dần từ trên xuống.
    if cardinality(v_ids) not between 3 and 6 then v_probs := v_probs || 'option_count'::text; end if;
    if jsonb_typeof(p_answer -> 'levels') is distinct from 'object' then
      v_probs := v_probs || 'answer_levels'::text;
    else
      v_keys := array(select k from jsonb_object_keys(p_answer -> 'levels') k order by k);
      if v_keys is distinct from array(select x from unnest(v_ids) x order by x)
         or exists (select 1 from jsonb_each(p_answer -> 'levels') e
                    where jsonb_typeof(e.value) <> 'number' or (e.value #>> '{}') !~ '^[1-5]$') then
        v_probs := v_probs || 'answer_levels'::text;
      elsif (select count(distinct e.value) from jsonb_each(p_answer -> 'levels') e) < 2 then
        v_probs := v_probs || 'answer_levels_flat'::text;
      end if;
    end if;
  elsif p_kind = 'priority_match' then
    if exists (select 1 from jsonb_array_elements(p_options) o
               where (o ->> 'side') is null or (o ->> 'side') not in ('left', 'right')) then
      return v_probs || 'option_side'::text;
    end if;
    v_left := array(select o ->> 'id' from jsonb_array_elements(p_options) o where o ->> 'side' = 'left' order by 1);
    v_right := array(select o ->> 'id' from jsonb_array_elements(p_options) o where o ->> 'side' = 'right');
    if cardinality(v_left) not between 2 and 5 or cardinality(v_right) not between 2 and 6 then
      v_probs := v_probs || 'option_count'::text;
    end if;
    if jsonb_typeof(p_answer -> 'pairs') is distinct from 'object' then
      v_probs := v_probs || 'answer_pairs'::text;
    else
      v_keys := array(select k from jsonb_object_keys(p_answer -> 'pairs') k order by k);
      if v_keys is distinct from v_left
         or exists (select 1 from jsonb_each(p_answer -> 'pairs') e
                    where jsonb_typeof(e.value) <> 'string' or not ((e.value #>> '{}') = any (v_right)))
         or (select count(distinct e.value) from jsonb_each(p_answer -> 'pairs') e)
            <> (select count(*) from jsonb_each(p_answer -> 'pairs')) then
        v_probs := v_probs || 'answer_pairs'::text;
      end if;
    end if;
  else
    v_probs := v_probs || 'kind_invalid'::text;
  end if;
  return v_probs;
end $$;

create or replace function public.contest_media_problems(m public.contest_media)
returns text[] language plpgsql stable set search_path = '' as $$
declare v_probs text[] := '{}';
begin
  if m.bytes is null then v_probs := v_probs || 'size_unknown'::text; end if;
  -- Video nén 480p, mục tiêu ≤ ~3 MB/clip (chặn cứng ở 4 MB)
  if m.kind = 'video' and m.bytes > 4194304 then v_probs := v_probs || 'video_too_large'::text; end if;
  if m.kind = 'video' and m.duration_ms is null then v_probs := v_probs || 'duration_unknown'::text; end if;
  -- SECURITY/quyền riêng tư: video tự quay phải làm mờ mặt người + biển số
  if m.source = 'self_recorded' and not m.privacy_checked then v_probs := v_probs || 'privacy_unchecked'::text; end if;
  -- Video mô phỏng chính thức: chỉ khi có văn bản cho phép (lưu trong kho)
  if m.source = 'official' and (public.contest_jstr(m.permission, 'document') is null
                                or public.contest_jstr(m.permission, 'issuer') is null
                                or public.contest_jstr(m.permission, 'date') is null) then
    v_probs := v_probs || 'permission_missing'::text;
  end if;
  return v_probs;
end $$;

create or replace function public.contest_sign_problems(s public.contest_signs)
returns text[] language plpgsql stable set search_path = '' as $$
declare
  v_probs text[];
  v_img public.contest_media;
begin
  v_probs := public.contest_basis_problems(s.basis, array[s.name, s.meaning]);
  if coalesce(s.basis ->> 'type', '') <> 'law' then v_probs := v_probs || 'sign_basis_type'::text; end if;
  -- Chỉ QCVN 41:2024/BGTVT (tránh nhầm QCVN 41:2019 cũ)
  if coalesce(public.contest_jstr(s.basis, 'document'), '') !~ '41:2024' then v_probs := v_probs || 'sign_basis_document'::text; end if;
  if public.contest_jstr(s.basis, 'sign_code') is distinct from s.code then v_probs := v_probs || 'sign_basis_mismatch'::text; end if;
  if s.image_media_id is null then
    v_probs := v_probs || 'image_missing'::text;
  else
    select * into v_img from public.contest_media where id = s.image_media_id;
    if v_img.status is distinct from 'approved' or v_img.kind is distinct from 'image' then
      v_probs := v_probs || 'image_not_approved'::text;
    end if;
  end if;
  if s.tiles_media_ids is not null
     and (select count(distinct m.id) from public.contest_media m
          where m.id = any (s.tiles_media_ids) and m.status = 'approved' and m.kind = 'image') <> 4 then
    v_probs := v_probs || 'tiles_not_approved'::text;
  end if;
  return v_probs;
end $$;

create or replace function public.contest_question_problems(q public.contest_questions)
returns text[] language plpgsql stable set search_path = '' as $$
declare
  v_probs text[];
  v_media public.contest_media;
  v_sign  public.contest_signs;
  v_texts text[];
begin
  v_texts := array_remove(array[q.prompt, q.explanation]
                          || array(select o ->> 'text' from jsonb_array_elements(
                                     case when jsonb_typeof(q.options) = 'array' then q.options else '[]'::jsonb end) o),
                          null);
  v_probs := public.contest_question_shape_problems(q.kind, q.options, q.answer)
          || public.contest_basis_problems(q.basis, v_texts);
  if q.explanation is null then v_probs := v_probs || 'explanation_missing'::text; end if;

  if q.media_id is not null then
    select * into v_media from public.contest_media where id = q.media_id;
    if v_media.status is distinct from 'approved' then v_probs := v_probs || 'media_not_approved'::text; end if;
  end if;
  -- P2 tình huống: video hoặc hình · P4 quy tắc an toàn: hình ảnh
  if q.kind in ('situation', 'safety_image') and q.media_id is null then v_probs := v_probs || 'media_missing'::text; end if;
  if q.kind = 'safety_image' and q.media_id is not null and v_media.kind is distinct from 'image' then
    v_probs := v_probs || 'media_kind'::text;
  end if;

  -- P1 biển báo: căn cứ là QCVN 41:2024 với đúng mã biển của câu
  if q.kind in ('sign_full', 'sign_puzzle') then
    if q.sign_id is null then
      v_probs := v_probs || 'sign_missing'::text;
    else
      select * into v_sign from public.contest_signs where id = q.sign_id;
      if v_sign.status is distinct from 'approved' then v_probs := v_probs || 'sign_not_approved'::text; end if;
      if coalesce(q.basis ->> 'type', '') <> 'law' or public.contest_jstr(q.basis, 'sign_code') is distinct from v_sign.code then
        v_probs := v_probs || 'sign_basis_mismatch'::text;
      end if;
      if q.kind = 'sign_puzzle' and v_sign.tiles_media_ids is null then v_probs := v_probs || 'tiles_missing'::text; end if;
    end if;
  end if;
  -- P3 xe ưu tiên: thứ tự và nhiệm vụ chỉ lấy từ nguyên văn điều luật
  if q.kind in ('priority_order', 'priority_match') and coalesce(q.basis ->> 'type', '') <> 'law' then
    v_probs := v_probs || 'law_required'::text;
  end if;
  return v_probs;
end $$;

-- ---------------------------------------------------------------------
-- 6. Trigger kho nội dung: phiên bản, sửa mục đã duyệt → chờ duyệt lại, CHẶN duyệt khi thiếu căn cứ,
--    nhãn phải có trong danh sách, ghi lịch sử sửa đổi
-- ---------------------------------------------------------------------
create or replace function public.contest_bank_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  c_meta constant text[] := array['status', 'version', 'created_at', 'created_by', 'updated_at', 'updated_by',
                                  'approved_at', 'approved_by'];
  v_new   jsonb := to_jsonb(new);
  v_probs text[];
begin
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
    new.created_by := old.created_by;
    new.version := old.version;
    if (to_jsonb(old) - c_meta) is distinct from (v_new - c_meta) then
      new.version := old.version + 1;
      -- Sửa nội dung một mục đã duyệt → về "chờ duyệt", phải duyệt lại
      if old.status = 'approved' and new.status = 'approved' then new.status := 'pending'; end if;
    end if;
  else
    new.version := 1;
    new.created_at := now();
    new.created_by := (select auth.uid());
  end if;
  new.updated_at := now();
  new.updated_by := (select auth.uid());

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
    new.approved_by := (select auth.uid());
  elsif new.status <> 'approved' then
    new.approved_at := null;
    new.approved_by := null;
  end if;
  return new;
end $$;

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
            (select auth.uid()), v_new);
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
              (select auth.uid()), v_changes);
    end if;
  end if;
  return new;
end $$;

-- Nhãn: không đổi mã (slug), không xoá nhãn đang dùng
create or replace function public.contest_tag_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.slug <> old.slug then raise exception 'contest_tag_slug_locked' using errcode = '22023'; end if;
    new.updated_at := now();
    return new;
  end if;
  if exists (select 1 from public.contest_questions q where old.slug = any (q.tags))
     or exists (select 1 from public.contest_signs s where old.slug = any (s.tags)) then
    raise exception 'contest_tag_in_use' using errcode = '22023';
  end if;
  return old;
end $$;

drop trigger if exists contest_media_guard on public.contest_media;
create trigger contest_media_guard before insert or update on public.contest_media
  for each row execute function public.contest_bank_guard();
drop trigger if exists contest_signs_guard on public.contest_signs;
create trigger contest_signs_guard before insert or update on public.contest_signs
  for each row execute function public.contest_bank_guard();
drop trigger if exists contest_questions_guard on public.contest_questions;
create trigger contest_questions_guard before insert or update on public.contest_questions
  for each row execute function public.contest_bank_guard();
drop trigger if exists contest_tags_guard on public.contest_tags;
create trigger contest_tags_guard before update or delete on public.contest_tags
  for each row execute function public.contest_tag_guard();

drop trigger if exists contest_media_history on public.contest_media;
create trigger contest_media_history after insert or update or delete on public.contest_media
  for each row execute function public.contest_bank_history();
drop trigger if exists contest_signs_history on public.contest_signs;
create trigger contest_signs_history after insert or update or delete on public.contest_signs
  for each row execute function public.contest_bank_history();
drop trigger if exists contest_questions_history on public.contest_questions;
create trigger contest_questions_history after insert or update or delete on public.contest_questions
  for each row execute function public.contest_bank_history();
drop trigger if exists contest_tags_history on public.contest_tags;
create trigger contest_tags_history after insert or update or delete on public.contest_tags
  for each row execute function public.contest_bank_history();

-- ---------------------------------------------------------------------
-- 7. BỘ ĐỀ (giáo viên – chỉ từ kho ĐÃ DUYỆT; câu thừa hưởng căn cứ từ kho)
-- ---------------------------------------------------------------------
create table if not exists public.contest_sets (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references public.profiles(id) on delete cascade,
  title      text not null check (public.contest_plain_ok(title, 2, 120)),
  area_tags  text[] not null default '{}',   -- đặc điểm khu vực đã chọn khi "gợi ý theo khu vực"
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists contest_sets_owner_idx on public.contest_sets (owner_id, updated_at desc);

create table if not exists public.contest_set_items (
  id          uuid primary key default gen_random_uuid(),
  set_id      uuid not null references public.contest_sets(id) on delete cascade,
  part        smallint not null check (part between 0 and 4),   -- 0 = câu hỏi phụ (phân định khi bằng điểm)
  position    smallint not null check (position between 1 and 50),
  question_id uuid not null references public.contest_questions(id) on delete restrict,
  -- Giáo viên chỉ chỉnh thời gian, điểm, thứ tự mở mảnh (null = theo kho)
  read_sec    smallint check (read_sec between 0 and 120),
  answer_sec  smallint check (answer_sec between 5 and 180),
  max_points  smallint check (max_points between 10 and 1000),
  min_points  smallint check (min_points >= 0),
  piece_sec   smallint check (piece_sec between 3 and 60),
  piece_mode  text check (piece_mode in ('random', 'key_last')),   -- key_last: mảnh ký hiệu đặc trưng mở sau cùng
  constraint contest_set_items_question_key unique (set_id, question_id),            -- không trùng câu
  constraint contest_set_items_position_key unique (set_id, part, position) deferrable initially deferred
);

create or replace function public.contest_set_item_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_q public.contest_questions;
begin
  select * into v_q from public.contest_questions where id = new.question_id;
  if v_q.status is distinct from 'approved' then
    raise exception 'contest_question_not_approved' using errcode = '22023';
  end if;
  if new.part = 0 then
    -- Câu hỏi phụ: chỉ câu chọn 1 đáp án (ai đúng nhanh nhất thắng)
    if v_q.kind not in ('sign_full', 'situation', 'safety_image') then
      raise exception 'contest_tiebreak_kind' using errcode = '22023';
    end if;
  elsif new.part <> v_q.part then
    raise exception 'contest_part_mismatch' using errcode = '22023';
  end if;
  if coalesce(new.min_points, v_q.min_points) > coalesce(new.max_points, v_q.max_points) then
    raise exception 'contest_points_invalid' using errcode = '22023';
  end if;
  return new;
end $$;

drop trigger if exists contest_set_items_guard on public.contest_set_items;
create trigger contest_set_items_guard before insert or update on public.contest_set_items
  for each row execute function public.contest_set_item_guard();

-- ---------------------------------------------------------------------
-- 8. PHÒNG THI
-- ---------------------------------------------------------------------
create table if not exists public.contest_rooms (
  id              uuid primary key default gen_random_uuid(),   -- SECURITY: id ngẫu nhiên khó đoán (không dùng số tăng dần)
  owner_id        uuid references public.profiles(id) on delete set null,
  school_id       uuid references public.schools(id) on delete set null,
  set_id          uuid references public.contest_sets(id) on delete set null,   -- bộ đề gốc (câu đã chép vào contest_room_items)
  title           text not null check (public.contest_plain_ok(title, 2, 120)),
  -- per_student: phòng "đủ thiết bị" (mỗi học sinh 1 máy, 4 phần song song)
  -- per_team:    phòng "ít thiết bị" (mỗi đội 1 máy, P1→P4 đồng bộ)
  mode            text not null check (mode in ('per_student', 'per_team')),
  status          text not null default 'setup' check (status in ('setup', 'lobby', 'running', 'paused', 'finished', 'cancelled')),
  code            text check (code is null or code ~ '^[A-HJ-NP-Z2-9]{6}$'),   -- mã phòng (chỉ chủ phòng đọc qua hàm)
  auto_approve    boolean not null default false,   -- "tự duyệt khi mã chỗ hợp lệ"
  rejoin_needs_teacher boolean not null default true,   -- vào lại bằng mã cần giáo viên xác nhận
  locked_at       timestamptz,          -- khoá phòng khi bắt đầu: không nhận người mới
  current_part    smallint check (current_part between 0 and 4),
  current_item_id uuid,                 -- per_team: câu đang chạy (khoá ngoại thêm ở dưới)
  started_at      timestamptz,
  finished_at     timestamptz,
  expires_at      timestamptz not null default now() + interval '3 days',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create unique index if not exists contest_rooms_code_live_key on public.contest_rooms (code)
  where code is not null and status in ('setup', 'lobby', 'running', 'paused');
create index if not exists contest_rooms_owner_idx on public.contest_rooms (owner_id, created_at desc);

create table if not exists public.contest_teams (
  id      uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.contest_rooms(id) on delete cascade,
  idx     smallint not null check (idx between 1 and 4),
  name    text not null check (public.contest_plain_ok(name, 2, 40) and public.text_is_clean(name)),
  color   text not null check (color in ('red', 'blue', 'yellow', 'green', 'orange', 'purple', 'teal', 'pink')),
  constraint contest_teams_idx_key unique (room_id, idx),
  constraint contest_teams_color_key unique (room_id, color)
);

-- Chỗ ngồi = một máy: per_student 4 chỗ/đội (mỗi chỗ một phần), per_team 1 chỗ/đội
create table if not exists public.contest_seats (
  id               uuid primary key default gen_random_uuid(),
  room_id          uuid not null references public.contest_rooms(id) on delete cascade,
  team_id          uuid not null references public.contest_teams(id) on delete cascade,
  slot             smallint not null check (slot between 1 and 4),
  part             smallint check (part between 1 and 4),   -- per_student: phần phụ trách (xếp trong phòng chờ)
  -- SECURITY: mã chỗ ngồi / mã vào lại chỉ lưu bản băm sha256; mã gốc chỉ hiện 1 lần cho giáo viên
  token_hash       text check (token_hash ~ '^[0-9a-f]{64}$'),
  token_expires_at timestamptz,
  user_id          uuid references auth.users(id) on delete set null,
  nickname         text check (nickname is null or public.contest_nickname_ok(nickname)),
  status           text not null default 'open' check (status in ('open', 'pending', 'approved', 'rejected', 'removed')),
  claimed_at       timestamptz,
  approved_at      timestamptz,
  approved_by      uuid,
  device_id        uuid,         -- SECURITY: một chỗ – một thiết bị đang hoạt động
  device_since     timestamptz,
  rejoin_hash      text check (rejoin_hash ~ '^[0-9a-f]{64}$'),
  rejoin_expires_at timestamptz,
  ready_part       smallint check (ready_part between 0 and 4),   -- đã "Sẵn sàng" cho phần mấy (per_student: 0 = cả trận)
  ready_at         timestamptz,
  finished_at      timestamptz,  -- per_student: đã xong phần của mình
  last_seen_at     timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint contest_seats_slot_key unique (team_id, slot)
);
create unique index if not exists contest_seats_user_key on public.contest_seats (room_id, user_id)
  where user_id is not null and status in ('pending', 'approved');
create unique index if not exists contest_seats_part_key on public.contest_seats (team_id, part) where part is not null;
create unique index if not exists contest_seats_token_key on public.contest_seats (token_hash) where token_hash is not null;
create index if not exists contest_seats_room_idx on public.contest_seats (room_id);

-- per_team: 4 thành viên của đội, mỗi bạn phụ trách một phần (ngồi vào máy khi tới phần đó)
create table if not exists public.contest_team_members (
  id       uuid primary key default gen_random_uuid(),
  room_id  uuid not null references public.contest_rooms(id) on delete cascade,
  team_id  uuid not null references public.contest_teams(id) on delete cascade,
  part     smallint not null check (part between 1 and 4),
  nickname text not null check (public.contest_nickname_ok(nickname)),
  constraint contest_team_members_part_key unique (team_id, part)
);

-- Câu của phòng: bản CHÉP của bộ đề lúc tạo phòng (sửa kho / bộ đề sau đó không ảnh hưởng trận đã tạo)
create table if not exists public.contest_room_items (
  id               uuid primary key default gen_random_uuid(),
  room_id          uuid not null references public.contest_rooms(id) on delete cascade,
  part             smallint not null check (part between 0 and 4),
  position         smallint not null check (position between 1 and 50),
  question_id      uuid references public.contest_questions(id) on delete set null,
  question_version int,
  kind             text not null check (kind in ('sign_full', 'sign_puzzle', 'situation', 'priority_order',
                                                 'priority_match', 'safety_image')),
  scoring          text not null check (scoring in ('speed', 'rank')),   -- rank = 40–30–20–10 (P3)
  -- Phần học sinh được thấy (giao dần theo pha): {prompt, media, options, tiles, full_image}
  content          jsonb not null check (jsonb_typeof(content) = 'object'),
  -- SECURITY: đáp án / giải thích / căn cứ – chỉ trả về khi câu đã đóng với chỗ ngồi đó
  answer           jsonb not null check (jsonb_typeof(answer) = 'object'),
  explanation      text,
  basis            jsonb not null default '{}'::jsonb,
  read_sec         smallint not null check (read_sec between 0 and 120),
  answer_sec       smallint not null check (answer_sec between 5 and 180),
  max_points       smallint not null check (max_points between 10 and 1000),
  min_points       smallint not null default 0 check (min_points >= 0),
  piece_sec        smallint check (piece_sec between 3 and 60),
  piece_mode       text check (piece_mode in ('random', 'key_last')),
  constraint contest_room_items_position_key unique (room_id, part, position)
);

alter table public.contest_rooms drop constraint if exists contest_rooms_current_item_fkey;
alter table public.contest_rooms add constraint contest_rooms_current_item_fkey
  foreign key (current_item_id) references public.contest_room_items(id) on delete set null;

-- Lượt câu hỏi: tạo NGAY khi câu được giao (trước khi trả lời). Lưu MỐC THỜI GIAN (giờ server), không lưu số giây còn lại.
-- per_team: seat_id null = lượt chung cả phòng; per_student: lượt riêng từng chỗ ngồi.
create table if not exists public.contest_rounds (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.contest_rooms(id) on delete cascade,
  item_id     uuid not null references public.contest_room_items(id) on delete cascade,
  seat_id     uuid references public.contest_seats(id) on delete cascade,
  attempt     smallint not null default 1 check (attempt between 1 and 9),   -- "cho làm lại câu" → lượt mới
  read_at     timestamptz not null,   -- bắt đầu đọc đề
  revealed_at timestamptz not null,   -- hiện 4 khối đáp án, bắt đầu tính giờ
  deadline_at timestamptz not null,
  closed_at   timestamptz,            -- server đóng sớm (mọi người đã trả lời / giáo viên đóng)
  voided_at   timestamptz,            -- bị huỷ khi giáo viên cho làm lại
  piece_order smallint[] check (piece_order is null
                                or (cardinality(piece_order) = 4 and piece_order @> array[1, 2, 3, 4]::smallint[])),
  created_at  timestamptz not null default now(),
  constraint contest_rounds_times check (read_at <= revealed_at and revealed_at < deadline_at)
);
create unique index if not exists contest_rounds_live_key on public.contest_rounds
  (item_id, coalesce(seat_id, '00000000-0000-0000-0000-000000000000'::uuid)) where voided_at is null;
create index if not exists contest_rounds_seat_idx on public.contest_rounds (seat_id, created_at desc);
create index if not exists contest_rounds_room_idx on public.contest_rounds (room_id, created_at desc);

-- Câu trả lời: mỗi chỗ ngồi mỗi câu MỘT dòng; điểm và thời gian do server ghi
create table if not exists public.contest_answers (
  id          uuid primary key default gen_random_uuid(),
  room_id     uuid not null references public.contest_rooms(id) on delete cascade,
  round_id    uuid not null references public.contest_rounds(id) on delete cascade,
  item_id     uuid not null references public.contest_room_items(id) on delete cascade,
  seat_id     uuid not null references public.contest_seats(id) on delete cascade,
  idem_key    uuid not null,   -- idempotency key do client tạo: gửi lại bao nhiêu lần cũng một dòng
  response    jsonb not null check (jsonb_typeof(response) = 'object' and pg_column_size(response) <= 2048),
  received_at timestamptz not null,   -- giờ server nhận
  elapsed_ms  int not null check (elapsed_ms >= 0),   -- tính ở server từ revealed_at (đã chặn trong ân hạn)
  is_correct  boolean not null,
  points      smallint check (points >= 0),   -- null: câu xếp hạng 40–30–20–10 chưa chốt
  rank        smallint check (rank between 1 and 4),
  created_at  timestamptz not null default now(),
  constraint contest_answers_idem_key unique (idem_key),
  constraint contest_answers_seat_item_key unique (seat_id, item_id)
);
create index if not exists contest_answers_item_idx on public.contest_answers (item_id);
create index if not exists contest_answers_room_idx on public.contest_answers (room_id);

-- Tạm dừng cả phòng (per_team): khi tiếp tục, deadline câu đang chạy lùi đúng bằng khoảng dừng (giai đoạn 5)
create table if not exists public.contest_pauses (
  id         bigint generated always as identity primary key,
  room_id    uuid not null references public.contest_rooms(id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at   timestamptz,
  started_by uuid,
  ended_by   uuid,
  reason     text check (reason is null or public.contest_prose_ok(reason, 1, 300)),
  constraint contest_pauses_times check (ended_at is null or ended_at >= started_at)
);
create unique index if not exists contest_pauses_open_key on public.contest_pauses (room_id) where ended_at is null;

-- Nhật ký điều hành: ai, lúc nào, làm gì, lý do. Chỉ thêm, không sửa; giữ 365 ngày.
-- Không có khoá ngoại tới phòng: nhật ký còn lại cả khi phòng đã được dọn.
create table if not exists public.contest_events (
  id         bigint generated always as identity primary key,
  room_id    uuid,
  actor_id   uuid,        -- null = hệ thống (pg_cron)
  actor_role text,
  action     text not null check (action ~ '^[a-z_]+(\.[a-z_]+)*$' and char_length(action) <= 60),
  target     jsonb not null default '{}'::jsonb check (jsonb_typeof(target) = 'object'),
  reason     text check (reason is null or char_length(reason) <= 300),
  created_at timestamptz not null default now()
);
create index if not exists contest_events_room_idx on public.contest_events (room_id, id desc);
create index if not exists contest_events_time_idx on public.contest_events (created_at desc);

-- Kết quả chốt cuối trận: bản KHÔNG SỬA ĐƯỢC (trigger chặn update/delete/truncate) + mã băm để đối chiếu
create table if not exists public.contest_results (
  room_id      uuid primary key references public.contest_rooms(id) on delete restrict,
  finalized_at timestamptz not null default now(),
  finalized_by uuid,
  data         jsonb not null check (jsonb_typeof(data) = 'object'),
  data_sha256  text not null check (data_sha256 ~ '^[0-9a-f]{64}$')
);

-- Token xem cho màn hình máy chiếu (chỉ xem bảng điểm; có hạn dùng; giáo viên huỷ được)
create table if not exists public.contest_viewer_tokens (
  id         uuid primary key default gen_random_uuid(),
  room_id    uuid not null references public.contest_rooms(id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  created_by uuid,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  constraint contest_viewer_tokens_hash_key unique (token_hash)
);

-- Nhật ký thử mã (giới hạn số lần nhập sai mã phòng / mã chỗ theo tài khoản và theo IP)
create table if not exists public.contest_attempt_log (
  id      bigint generated always as identity primary key,
  user_id uuid,
  ip      text check (ip is null or char_length(ip) <= 64),
  kind    text not null check (kind in ('room_code', 'seat_token', 'rejoin_code', 'viewer_token')),
  ok      boolean not null,
  at      timestamptz not null default now()
);
create index if not exists contest_attempt_log_user_idx on public.contest_attempt_log (user_id, kind, at desc);
create index if not exists contest_attempt_log_ip_idx on public.contest_attempt_log (ip, kind, at desc);

-- ---------------------------------------------------------------------
-- 9. Trigger toàn vẹn: updated_at, kết quả chốt bất biến, nhật ký chỉ thêm
-- ---------------------------------------------------------------------
create or replace function public.contest_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists contest_sets_touch on public.contest_sets;
create trigger contest_sets_touch before update on public.contest_sets
  for each row execute function public.contest_touch();
drop trigger if exists contest_rooms_touch on public.contest_rooms;
create trigger contest_rooms_touch before update on public.contest_rooms
  for each row execute function public.contest_touch();
drop trigger if exists contest_seats_touch on public.contest_seats;
create trigger contest_seats_touch before update on public.contest_seats
  for each row execute function public.contest_touch();

-- SECURITY: kết quả đã chốt không ai sửa / xoá được (kể cả hàm server)
create or replace function public.contest_results_immutable()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'contest_results_immutable' using errcode = '42501';
end $$;

drop trigger if exists contest_results_no_change on public.contest_results;
create trigger contest_results_no_change before update or delete on public.contest_results
  for each row execute function public.contest_results_immutable();
drop trigger if exists contest_results_no_truncate on public.contest_results;
create trigger contest_results_no_truncate before truncate on public.contest_results
  for each statement execute function public.contest_results_immutable();

-- SECURITY: sau khi chốt kết quả, câu trả lời và lượt câu hỏi của phòng không thay đổi được nữa
create or replace function public.contest_finalized_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_room uuid := case when tg_op = 'DELETE' then old.room_id else new.room_id end;
begin
  if exists (select 1 from public.contest_results r where r.room_id = v_room) then
    raise exception 'contest_room_finalized' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;

drop trigger if exists contest_answers_finalized on public.contest_answers;
create trigger contest_answers_finalized before insert or update or delete on public.contest_answers
  for each row execute function public.contest_finalized_guard();
drop trigger if exists contest_rounds_finalized on public.contest_rounds;
create trigger contest_rounds_finalized before insert or update or delete on public.contest_rounds
  for each row execute function public.contest_finalized_guard();

-- Nhật ký điều hành: không sửa; chỉ xoá được bản ghi quá 365 ngày (dọn định kỳ)
create or replace function public.contest_events_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' or old.created_at > now() - interval '365 days' then
    raise exception 'contest_events_append_only' using errcode = '42501';
  end if;
  return old;
end $$;

drop trigger if exists contest_events_append_only on public.contest_events;
create trigger contest_events_append_only before update or delete on public.contest_events
  for each row execute function public.contest_events_guard();

-- ---------------------------------------------------------------------
-- 10. RLS + quyền bảng: bật RLS, KHÔNG cấp gì cho anon/authenticated (mọi truy cập qua hàm)
-- ---------------------------------------------------------------------
alter table public.contest_tags          enable row level security;
alter table public.contest_media         enable row level security;
alter table public.contest_signs         enable row level security;
alter table public.contest_questions     enable row level security;
alter table public.contest_revisions     enable row level security;
alter table public.contest_sets          enable row level security;
alter table public.contest_set_items     enable row level security;
alter table public.contest_rooms         enable row level security;
alter table public.contest_teams         enable row level security;
alter table public.contest_seats         enable row level security;
alter table public.contest_team_members  enable row level security;
alter table public.contest_room_items    enable row level security;
alter table public.contest_rounds        enable row level security;
alter table public.contest_answers       enable row level security;
alter table public.contest_pauses        enable row level security;
alter table public.contest_events        enable row level security;
alter table public.contest_results       enable row level security;
alter table public.contest_viewer_tokens enable row level security;
alter table public.contest_attempt_log   enable row level security;

-- SECURITY: thu hồi quyền mặc định (Supabase tự cấp cho anon/authenticated khi tạo bảng mới)
revoke all on public.contest_tags, public.contest_media, public.contest_signs, public.contest_questions,
              public.contest_revisions, public.contest_sets, public.contest_set_items, public.contest_rooms,
              public.contest_teams, public.contest_seats, public.contest_team_members, public.contest_room_items,
              public.contest_rounds, public.contest_answers, public.contest_pauses, public.contest_events,
              public.contest_results, public.contest_viewer_tokens, public.contest_attempt_log
  from anon, authenticated;
-- service_role (chỉ trong Edge Function, ví dụ ghi media sau khi tải lên R2)
grant select, insert, update, delete on
              public.contest_tags, public.contest_media, public.contest_signs, public.contest_questions,
              public.contest_revisions, public.contest_sets, public.contest_set_items, public.contest_rooms,
              public.contest_teams, public.contest_seats, public.contest_team_members, public.contest_room_items,
              public.contest_rounds, public.contest_answers, public.contest_pauses, public.contest_events,
              public.contest_results, public.contest_viewer_tokens, public.contest_attempt_log
  to service_role;

-- ---------------------------------------------------------------------
-- 11. Hàm truy cập phòng, nhật ký, realtime
-- ---------------------------------------------------------------------
create or replace function public.contest_owns_room(p_room uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select public.contest_is_staff() and exists (
    select 1 from public.contest_rooms r where r.id = p_room and r.owner_id = (select auth.uid())
  );
$$;

-- Ân hạn 1,5 giây (theo giờ server nhận) – dùng chung cho đóng câu và nhận câu trả lời
create or replace function public.contest_grace()
returns interval language sql immutable set search_path = '' as $$
  select interval '1500 milliseconds';
$$;

-- "Giờ của phòng": per_team đang tạm dừng → đồng hồ đứng ở lúc bắt đầu dừng
create or replace function public.contest_room_now(p_room uuid)
returns timestamptz language sql security definer set search_path = '' stable as $$
  select coalesce(
    (select least(p.started_at, now()) from public.contest_pauses p
       join public.contest_rooms r on r.id = p.room_id
      where p.room_id = p_room and p.ended_at is null and r.mode = 'per_team'),
    now());
$$;

-- Câu đã ĐÓNG với chỗ ngồi này chưa (hết giờ + ân hạn, server đóng sớm, hoặc per_student: người đó đã trả lời)
create or replace function public.contest_round_closed(p_round uuid, p_seat uuid)
returns boolean language plpgsql security definer set search_path = '' stable as $$
declare r public.contest_rounds;
begin
  select * into r from public.contest_rounds where id = p_round;
  if not found or r.voided_at is not null then return false; end if;
  if r.closed_at is not null then return true; end if;
  if public.contest_room_now(r.room_id) > r.deadline_at + public.contest_grace() then return true; end if;
  return r.seat_id is not null and r.seat_id = p_seat
     and exists (select 1 from public.contest_answers a where a.seat_id = p_seat and a.item_id = r.item_id);
end $$;

-- Ghi nhật ký điều hành (chỉ gọi từ hàm server)
create or replace function public.contest_log(p_room uuid, p_action text, p_target jsonb default '{}'::jsonb,
                                              p_reason text default null)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  insert into public.contest_events (room_id, actor_id, actor_role, action, target, reason)
  values (p_room, (select auth.uid()),
          (select p.role from public.profiles p where p.id = (select auth.uid())),
          p_action, coalesce(p_target, '{}'::jsonb), left(public.clean_text(p_reason), 300));
end $$;

-- Server báo "phòng có thay đổi" qua kênh private. SECURITY: không gửi dữ liệu – client tự gọi contest_my_state.
create or replace function public.contest_notify(p_room uuid, p_what text default 'changed')
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform realtime.send(jsonb_build_object('what', p_what,
                                           'at', (extract(epoch from clock_timestamp()) * 1000)::bigint),
                        'changed', 'contest:' || p_room::text, true);
exception when others then
  raise warning 'contest_notify failed: %', sqlerrm;   -- không làm hỏng thao tác chính
end $$;

-- Ai được nghe kênh "contest:<room_id>": giáo viên chủ phòng + chỗ ngồi ĐÃ DUYỆT của phòng
create or replace function public.contest_can_listen(p_topic text)
returns boolean language plpgsql security definer set search_path = '' stable as $$
declare v_room uuid;
begin
  if p_topic is null or p_topic !~ '^contest:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return false;
  end if;
  v_room := substr(p_topic, 9)::uuid;
  return exists (
    select 1 from public.contest_rooms r
    where r.id = v_room and r.status in ('lobby', 'running', 'paused', 'finished')
      and (public.contest_owns_room(r.id)
           or exists (select 1 from public.contest_seats s
                      where s.room_id = r.id and s.user_id = (select auth.uid()) and s.status = 'approved'))
  );
end $$;

-- SECURITY: chính sách realtime – không bật lại RLS của realtime.messages (đã bật sẵn, lệnh đó lỗi 42501)
drop policy if exists contest_listen on realtime.messages;
create policy contest_listen on realtime.messages for select to authenticated
  using (realtime.messages.extension in ('broadcast', 'presence')
         and public.contest_can_listen((select realtime.topic())));
-- Client chỉ được gửi presence (đang online); KHÔNG có chính sách insert cho broadcast → client không phát tin
drop policy if exists contest_presence on realtime.messages;
create policy contest_presence on realtime.messages for insert to authenticated
  with check (realtime.messages.extension = 'presence'
              and public.contest_can_listen((select realtime.topic())));

-- ---------------------------------------------------------------------
-- 12. Học sinh xem câu hỏi – SECURITY: chỗ duy nhất trả nội dung câu cho máy học sinh
--     Đọc đề: đề + hình/video (chưa có lựa chọn) · Trả lời: thêm lựa chọn, mảnh biển đã mở
--     Đã đóng: thêm đáp án, giải thích, căn cứ, điểm. Không bao giờ trả dữ liệu chỗ ngồi khác.
-- ---------------------------------------------------------------------
create or replace function public.contest_round_view(p_round uuid, p_seat uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  r       public.contest_rounds;
  s       public.contest_seats;
  i       public.contest_room_items;
  a       public.contest_answers;
  v_mode  text;
  v_now   timestamptz;
  v_phase text;
  v_open  int;
  v_out   jsonb;
begin
  select * into r from public.contest_rounds where id = p_round;
  select * into s from public.contest_seats where id = p_seat;
  if r.id is null or s.id is null or r.room_id <> s.room_id or (r.seat_id is not null and r.seat_id <> s.id) then
    return null;
  end if;
  select * into i from public.contest_room_items where id = r.item_id;
  select * into a from public.contest_answers where seat_id = s.id and item_id = i.id;
  select rm.mode into v_mode from public.contest_rooms rm where rm.id = r.room_id;
  v_now := public.contest_room_now(r.room_id);

  v_phase := case
    when r.voided_at is not null then 'voided'
    when public.contest_round_closed(r.id, s.id) then 'closed'
    when v_now < r.revealed_at then 'reading'
    else 'answering' end;

  v_out := jsonb_build_object(
    'round_id', r.id, 'item_id', i.id, 'part', i.part, 'position', i.position, 'kind', i.kind,
    'scoring', i.scoring, 'attempt', r.attempt, 'phase', v_phase,
    'read_at', r.read_at, 'revealed_at', r.revealed_at, 'deadline_at', r.deadline_at,
    'answer_sec', i.answer_sec, 'max_points', i.max_points,
    'paused', v_mode = 'per_team' and v_now < now());
  if v_phase = 'voided' then return v_out; end if;

  v_out := v_out || jsonb_build_object('prompt', i.content -> 'prompt');
  if i.kind = 'sign_puzzle' then
    -- Biển 4 mảnh: mảnh 1 mở sẵn; mỗi piece_sec giây mở thêm 1 mảnh (tính từ revealed_at theo giờ server).
    -- SECURITY: chỉ gửi đường dẫn các mảnh ĐÃ mở; hình nguyên biển chỉ gửi khi câu đóng.
    v_open := case
      when v_phase = 'closed' then 4
      when v_phase = 'reading' then 1
      else least(4, 1 + floor(extract(epoch from (v_now - r.revealed_at)) / coalesce(i.piece_sec, 10))::int) end;
    v_out := v_out || jsonb_build_object(
      'piece_sec', coalesce(i.piece_sec, 10),
      'pieces_open', v_open,
      'tiles', (select coalesce(jsonb_agg(jsonb_build_object('pos', o.pos, 'media', i.content -> 'tiles' -> (o.pos - 1))
                                          order by o.n), '[]'::jsonb)
                  from unnest(coalesce(r.piece_order, array[1, 2, 3, 4]::smallint[])) with ordinality as o(pos, n)
                 where o.n <= v_open));
  else
    v_out := v_out || jsonb_build_object('media', i.content -> 'media');
  end if;
  if v_phase in ('answering', 'closed') then
    v_out := v_out || jsonb_build_object('options', i.content -> 'options');
  end if;

  if a.id is not null then
    v_out := v_out || jsonb_build_object('my_answer', jsonb_build_object(
      'response', a.response, 'received_at', a.received_at, 'elapsed_ms', a.elapsed_ms));
  end if;

  if v_phase = 'closed' then
    v_out := v_out || jsonb_build_object(
      'answer', i.answer,
      'explanation', i.explanation,
      'basis', jsonb_strip_nulls(jsonb_build_object(
        'type', i.basis -> 'type', 'document', i.basis -> 'document', 'article', i.basis -> 'article',
        'clause', i.basis -> 'clause', 'question_no_600', i.basis -> 'question_no_600',
        'sign_code', i.basis -> 'sign_code', 'excerpt', i.basis -> 'excerpt', 'url', i.basis -> 'url')),
      'full_image', case when i.kind = 'sign_puzzle' then i.content -> 'full_image' end,
      'result', case when a.id is null then jsonb_build_object('answered', false, 'points', 0)
                     else jsonb_build_object('answered', true, 'is_correct', a.is_correct, 'points', a.points,
                                             'rank', a.rank) end);
  end if;
  return v_out;
end $$;

-- "Trạng thái của tôi": một lần gọi đủ để vẽ lại đúng màn hình khi vào lại (giai đoạn 5 bổ sung luồng giao câu)
create or replace function public.contest_my_state(p_room uuid, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  v_uid   uuid := (select auth.uid());
  rm      public.contest_rooms;
  s       public.contest_seats;
  t       public.contest_teams;
  v_round uuid;
  v_out   jsonb;
begin
  if v_uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into rm from public.contest_rooms where id = p_room;
  select * into s from public.contest_seats
   where room_id = p_room and user_id = v_uid
   order by (status = 'approved') desc, claimed_at desc nulls last
   limit 1;
  -- SECURITY: phòng không tồn tại và "không phải thành viên" trả cùng một kết quả (không dò được phòng)
  if rm.id is null or s.id is null then
    return jsonb_build_object('server_now', now(), 'access', 'none');
  end if;
  if s.status in ('rejected', 'removed') then
    return jsonb_build_object('server_now', now(), 'access', 'removed');
  end if;
  select * into t from public.contest_teams where id = s.team_id;
  if s.status <> 'approved' then
    return jsonb_build_object('server_now', now(), 'access', 'pending',
      'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'status', rm.status),
      'team', jsonb_build_object('name', t.name, 'color', t.color),
      'me', jsonb_build_object('nickname', s.nickname));
  end if;
  -- SECURITY: một chỗ – một thiết bị
  if s.device_id is null or s.device_id is distinct from p_device then
    return jsonb_build_object('server_now', now(), 'access', 'other_device');
  end if;

  if rm.mode = 'per_student' then
    select r.id into v_round from public.contest_rounds r
     where r.seat_id = s.id and r.voided_at is null order by r.created_at desc limit 1;
  else
    select r.id into v_round from public.contest_rounds r
     where r.item_id = rm.current_item_id and r.seat_id is null and r.voided_at is null limit 1;
  end if;

  v_out := jsonb_build_object(
    'server_now', now(),
    'access', 'approved',
    'room', jsonb_build_object('id', rm.id, 'title', rm.title, 'mode', rm.mode, 'status', rm.status,
                               'current_part', rm.current_part, 'locked', rm.locked_at is not null,
                               'paused', exists (select 1 from public.contest_pauses p
                                                  where p.room_id = rm.id and p.ended_at is null)),
    'team', jsonb_build_object('id', t.id, 'idx', t.idx, 'name', t.name, 'color', t.color),
    'me', jsonb_build_object('seat_id', s.id, 'slot', s.slot, 'part', s.part, 'nickname', s.nickname,
                             'ready_part', s.ready_part, 'ready', s.ready_at is not null,
                             'finished', s.finished_at is not null),
    -- per_team: chỉ danh sách thành viên ĐỘI MÌNH
    'roster', (select coalesce(jsonb_agg(jsonb_build_object('part', m.part, 'nickname', m.nickname) order by m.part),
                               '[]'::jsonb)
                 from public.contest_team_members m where m.team_id = t.id),
    'round', public.contest_round_view(v_round, s.id),
    -- Câu đã trả lời: đúng/sai và điểm chỉ hiện khi câu đã đóng
    'answered', (select coalesce(jsonb_agg(jsonb_build_object(
                          'item_id', a.item_id, 'part', i.part, 'position', i.position,
                          'closed', public.contest_round_closed(a.round_id, s.id),
                          'is_correct', case when public.contest_round_closed(a.round_id, s.id) then a.is_correct end,
                          'points', case when public.contest_round_closed(a.round_id, s.id) then a.points end)
                        order by i.part, i.position), '[]'::jsonb)
                   from public.contest_answers a join public.contest_room_items i on i.id = a.item_id
                  where a.seat_id = s.id),
    'score', jsonb_build_object(
      'me', (select coalesce(sum(a.points), 0) from public.contest_answers a
              where a.seat_id = s.id and public.contest_round_closed(a.round_id, s.id)),
      -- Tổng điểm ĐỘI MÌNH (chỉ tổng, không chi tiết từng bạn)
      'team', (select coalesce(sum(a.points), 0) from public.contest_answers a
                 join public.contest_seats s2 on s2.id = a.seat_id
                where s2.team_id = t.id and public.contest_round_closed(a.round_id, a.seat_id))));
  return v_out;
end $$;

-- Xem lại một lượt của chính mình (vd. câu trước) – cùng quy tắc ẩn đáp án như trên
create or replace function public.contest_get_round(p_round uuid, p_device uuid)
returns jsonb language plpgsql security definer set search_path = '' stable as $$
declare
  s      public.contest_seats;
  v_view jsonb;
begin
  if (select auth.uid()) is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select st.* into s from public.contest_seats st
    join public.contest_rounds r on r.room_id = st.room_id
   where r.id = p_round and st.user_id = (select auth.uid()) and st.status = 'approved';
  if s.id is null or s.device_id is null or s.device_id is distinct from p_device then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  v_view := public.contest_round_view(p_round, s.id);
  if v_view is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return v_view;
end $$;

-- ---------------------------------------------------------------------
-- 13. Đọc nhật ký: giáo viên – phòng của mình; quản trị (quyền audit_log + 2 lớp) – toàn hệ thống
-- ---------------------------------------------------------------------
create or replace function public.contest_room_events(p_room uuid, p_limit int default 200)
returns table (id bigint, created_at timestamptz, actor text, actor_role text, action text, target jsonb, reason text)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  if not (public.contest_owns_room(p_room) or public.contest_admin_ok('audit_log')) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return query
    select e.id, e.created_at, coalesce(p.display_name, 'Hệ thống'), e.actor_role, e.action, e.target, e.reason
    from public.contest_events e
    left join public.profiles p on p.id = e.actor_id
    where e.room_id = p_room
    order by e.id desc
    limit least(greatest(coalesce(p_limit, 200), 1), 1000);
end $$;

create or replace function public.admin_contest_events(p_days int default 7, p_room uuid default null,
                                                       p_limit int default 500)
returns table (id bigint, created_at timestamptz, room_id uuid, room_title text, actor text, actor_role text,
               action text, target jsonb, reason text)
language plpgsql security definer set search_path = '' stable as $$
#variable_conflict use_column
begin
  if not public.contest_admin_ok('audit_log') then raise exception 'not admin' using errcode = '42501'; end if;
  return query
    select e.id, e.created_at, e.room_id, r.title, coalesce(p.display_name, 'Hệ thống'), e.actor_role, e.action,
           e.target, e.reason
    from public.contest_events e
    left join public.contest_rooms r on r.id = e.room_id
    left join public.profiles p on p.id = e.actor_id
    where e.created_at > now() - make_interval(days => least(greatest(coalesce(p_days, 7), 1), 366))
      and (p_room is null or e.room_id = p_room)
    order by e.id desc
    limit least(greatest(coalesce(p_limit, 500), 1), 5000);
end $$;

-- ---------------------------------------------------------------------
-- 14. Dọn dẹp định kỳ (pg_cron, mỗi giờ phút 07)
-- ---------------------------------------------------------------------
create or replace function public.contest_cleanup()
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  -- Phòng chưa bắt đầu đã hết hạn → xoá
  delete from public.contest_rooms r
   where r.status in ('setup', 'lobby') and r.expires_at < now()
     and not exists (select 1 from public.contest_results x where x.room_id = r.id);
  -- Trận bỏ dở quá hạn 6 giờ → huỷ (ghi nhật ký)
  with expired as (
    update public.contest_rooms set status = 'cancelled', finished_at = now()
     where status in ('running', 'paused') and expires_at < now() - interval '6 hours'
    returning id
  )
  insert into public.contest_events (room_id, action, target)
  select e.id, 'room.expired', '{}'::jsonb from expired e;
  -- Phòng đã huỷ quá 7 ngày (không có kết quả chốt) → xoá
  delete from public.contest_rooms r
   where r.status = 'cancelled' and coalesce(r.finished_at, r.updated_at) < now() - interval '7 days'
     and not exists (select 1 from public.contest_results x where x.room_id = r.id);
  -- Trận đã xong / huỷ: xoá mã bí mật và mã thiết bị (không còn cần)
  update public.contest_seats s
     set token_hash = null, rejoin_hash = null, device_id = null
    from public.contest_rooms r
   where r.id = s.room_id and r.status in ('finished', 'cancelled')
     and (s.token_hash is not null or s.rejoin_hash is not null or s.device_id is not null);
  delete from public.contest_viewer_tokens v
   where v.expires_at < now() - interval '1 day';
  -- Nhật ký thử mã: giữ 1 ngày · nhật ký điều hành: giữ 365 ngày
  delete from public.contest_attempt_log where at < now() - interval '1 day';
  delete from public.contest_events where created_at < now() - interval '365 days';
end $$;

select cron.schedule('contest-cleanup', '7 * * * *', $$select public.contest_cleanup()$$);

-- ---------------------------------------------------------------------
-- 15. Quyền gọi hàm: thu hồi hết, chỉ cấp đúng hàm client cần
-- ---------------------------------------------------------------------
revoke all on function
  public.session_is_aal2(), public.contest_admin_ok(text), public.contest_is_staff(),
  public.text_is_clean(text), public.contest_plain_ok(text, int, int), public.contest_prose_ok(text, int, int),
  public.contest_nickname_ok(text), public.contest_jstr(jsonb, text), public.contest_is_iso_date(text),
  public.contest_basis_problems(jsonb, text[]),
  public.contest_question_shape_problems(text, jsonb, jsonb), public.contest_media_problems(public.contest_media),
  public.contest_sign_problems(public.contest_signs), public.contest_question_problems(public.contest_questions),
  public.contest_bank_guard(), public.contest_bank_history(), public.contest_tag_guard(),
  public.contest_set_item_guard(), public.contest_touch(), public.contest_results_immutable(),
  public.contest_finalized_guard(), public.contest_events_guard(),
  public.contest_owns_room(uuid), public.contest_grace(), public.contest_room_now(uuid),
  public.contest_round_closed(uuid, uuid), public.contest_log(uuid, text, jsonb, text),
  public.contest_notify(uuid, text), public.contest_can_listen(text), public.contest_round_view(uuid, uuid),
  public.contest_my_state(uuid, uuid), public.contest_get_round(uuid, uuid),
  public.contest_room_events(uuid, int), public.admin_contest_events(int, uuid, int), public.contest_cleanup()
  from public, anon, authenticated;

-- Học sinh: trạng thái của tôi, xem lại lượt của mình
grant execute on function public.contest_my_state(uuid, uuid)            to authenticated;
grant execute on function public.contest_get_round(uuid, uuid)           to authenticated;
-- Giáo viên: nhật ký phòng mình · quản trị: nhật ký hệ thống (hàm tự kiểm tra quyền + 2 lớp)
grant execute on function public.contest_room_events(uuid, int)          to authenticated;
grant execute on function public.admin_contest_events(int, uuid, int)    to authenticated;
-- Xem trước lỗi căn cứ (hàm thuần, không đọc bảng)
grant execute on function public.contest_basis_problems(jsonb, text[])   to authenticated;
-- Chính sách realtime chạy với vai trò authenticated nên cần quyền gọi hàm này
grant execute on function public.contest_can_listen(text)                to authenticated;
-- Hàm kiểm tra chữ THUẦN (không đọc bảng): trigger biệt danh hồ sơ và ràng buộc CHECK chạy bằng quyền người
-- ghi (học sinh sửa hồ sơ, Edge Function service_role) nên người ghi cần quyền gọi
grant execute on function public.text_is_clean(text)                     to authenticated, service_role;
grant execute on function public.contest_plain_ok(text, int, int)        to authenticated, service_role;
grant execute on function public.contest_prose_ok(text, int, int)        to authenticated, service_role;
grant execute on function public.contest_nickname_ok(text)               to authenticated, service_role;

commit;

-- Cho API nhận bảng / hàm mới ngay
notify pgrst, 'reload schema';
