-- =====================================================================
-- 037 – KHO CĂN CỨ PHÁP LÝ (GĐ1 – đặc tả "Kho căn cứ pháp lý + sinh tình huống (Thuật toán A) + máy suy luận nhường
--       đường (Thuật toán E)", người dùng 29/10/2026). Chạy SAU 036. Chạy lại nhiều lần được.
--
--   * legal_documents: danh mục văn bản – mã, tên, số hiệu, cơ quan ban hành, ngày ban hành / hiệu lực / áp dụng riêng /
--     hết hiệu lực, tình trạng (còn hiệu lực / đã sửa đổi / hết hiệu lực), văn bản thay thế, văn bản ban hành kèm (QCVN:
--     số Thông tư ban hành), link nguồn chính thức, ghi chú theo dõi.
--   * legal_provisions: căn cứ mã CC-… có PHIÊN BẢN. Văn bản mới thay thế → thêm phiên bản mới (ngày hiệu lực riêng),
--     KHÔNG ghi đè bản cũ. Căn cứ "Đã đối chiếu" bị KHOÁ nguyên văn: muốn đổi phải thêm phiên bản (hoặc chuyển "Cần xem
--     lại" trước).
--   * Nhập từ Excel 2 trang tính ("Danh muc van ban", "Kho can cu") qua admin_legal_import: kiểm tra MỌI dòng; còn một
--     lỗi là không ghi gì (không nhập nửa vời); có chế độ chạy thử. Quy tắc + mã lỗi khớp src/lib/legal.ts
--     (test so khớp: supabase/tests/legalBasis.test.ts).
--   * Ràng buộc duyệt: câu hỏi / biển báo có basis.provisions = ["CC-…"] chỉ duyệt được khi mọi mã có trong kho,
--     ĐÃ ĐỐI CHIẾU và văn bản còn hiệu lực tại ngày áp dụng (contest_basis_problems → legal_codes_problems).
--     Mẫu tình huống (Thuật toán A) và quy tắc E (GĐ2–3) dùng chung legal_codes_problems.
--   * Quyền mới "legal" (Kho căn cứ) + đăng nhập 2 lớp: nhập / xoá. Xem kho: "legal", "contest_bank" hoặc "contest_review".
--
-- SECURITY:
--   * RLS bật; anon / authenticated KHÔNG có quyền trực tiếp trên bảng → học sinh, giáo viên không đọc / sửa được kho.
--     Từ 30/10/2026 Supabase không tự cấp quyền cho bảng mới → GRANT tường minh (chỉ service_role).
--   * legal_public_provisions (công khai): CHỈ căn cứ ĐÃ ĐỐI CHIẾU và còn hiệu lực – để hiện nguyên văn trong lời giải thích.
--   * legal_codes_problems chỉ trả MÃ LỖI (không trả nội dung kho).
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Quyền mới "legal"
-- ---------------------------------------------------------------------
alter table public.admin_permissions drop constraint if exists admin_permissions_perms_check;
alter table public.admin_permissions add constraint admin_permissions_perms_check
  check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
                        'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal']);

create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
               'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal'];
$$;

-- ---------------------------------------------------------------------
-- 2. Bảng
-- ---------------------------------------------------------------------
create table if not exists public.legal_documents (
  code           text primary key check (code ~ '^[A-Z0-9][A-Z0-9.-]{1,39}$'),
  title          text not null check (char_length(title) between 3 and 500),
  number         text check (number is null or char_length(number) between 1 and 80),
  issuer         text check (issuer is null or char_length(issuer) between 1 and 200),
  issued_on      date,
  effective_from date,
  -- Ngày áp dụng riêng (nếu có): văn bản được áp dụng từ ngày này
  applies_from   date,
  -- Ngày ĐẦU TIÊN văn bản không còn hiệu lực (trống = chưa biết / chưa hết)
  effective_to   date,
  status         text not null check (status in ('in_force', 'amended', 'expired')),
  replaced_by    text references public.legal_documents(code) on update cascade on delete set null deferrable initially deferred,
  issued_with    text check (issued_with is null or char_length(issued_with) between 1 and 300),
  source_url     text check (source_url is null or (source_url ~ '^https://[^[:space:]<>"]+$' and char_length(source_url) <= 500)),
  watch_note     text check (watch_note is null or char_length(watch_note) between 1 and 1000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  updated_by     uuid references public.profiles(id) on delete set null,
  check (replaced_by is null or replaced_by <> code),
  check (effective_to is null or effective_from is null or effective_to > effective_from)
);

create table if not exists public.legal_provisions (
  code           text not null check (code ~ '^CC-[0-9A-Z][0-9A-Z-]{0,30}$'),
  version        smallint not null check (version between 1 and 99),
  doc_code       text not null references public.legal_documents(code) on update cascade deferrable initially deferred,
  article        text check (article is null or char_length(article) between 1 and 120),
  clause         text check (clause is null or char_length(clause) between 1 and 120),
  point          text check (point is null or char_length(point) between 1 and 120),
  -- NGUYÊN VĂN
  excerpt        text not null check (char_length(excerpt) between 1 and 20000),
  kind           text not null check (kind in ('law', 'official_advice', 'safety_skill')),
  used_for       text check (used_for is null or char_length(used_for) between 1 and 300),
  -- Phiên bản bắt đầu áp dụng (trống = theo văn bản) / ngày đầu tiên không còn áp dụng (vd. bị bãi bỏ)
  effective_from date,
  effective_to   date,
  checked_on     date,
  checked_by     text check (checked_by is null or char_length(checked_by) between 1 and 120),
  review_status  text not null default 'unverified' check (review_status in ('unverified', 'verified', 'needs_review')),
  -- Khoá cũ trong mã nguồn (vd. D12_K3_C của src/content/law36.ts) – để đếm nơi đang dùng
  legacy_key     text check (legacy_key is null or legacy_key ~ '^[A-Z0-9_]{2,40}$'),
  note           text check (note is null or char_length(note) between 1 and 1000),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  updated_by     uuid references public.profiles(id) on delete set null,
  primary key (code, version),
  check (review_status <> 'verified' or (checked_on is not null and checked_by is not null)),
  check (effective_to is null or effective_from is null or effective_to > effective_from)
);
create index if not exists legal_provisions_doc_idx on public.legal_provisions (doc_code);
create index if not exists legal_provisions_legacy_idx on public.legal_provisions (legacy_key) where legacy_key is not null;
-- Bản nháp đầu của 037 (lỡ áp dụng lên database thật 30/10/2026) giới hạn tên văn bản 300 ký tự → chạy lại thì khớp tệp
alter table public.legal_documents drop constraint if exists legal_documents_title_check;
alter table public.legal_documents add constraint legal_documents_title_check check (char_length(title) between 3 and 500);

alter table public.legal_documents enable row level security;
alter table public.legal_provisions enable row level security;
-- SECURITY: không ai đọc / ghi thẳng qua API; mọi truy cập qua hàm security definer bên dưới
revoke all on public.legal_documents, public.legal_provisions from anon, authenticated;
grant select, insert, update, delete on public.legal_documents, public.legal_provisions to service_role;

-- ---------------------------------------------------------------------
-- 3. Hàm dùng chung (khớp src/lib/legal.ts)
-- ---------------------------------------------------------------------
-- Ngày YYYY-MM-DD có thật trên lịch, năm 1900–2099
create or replace function public.legal_is_iso_date(p text)
returns boolean language plpgsql stable set search_path = '' as $$
begin
  return p ~ '^(19|20)[0-9]{2}-[0-9]{2}-[0-9]{2}$' and to_char(to_date(p, 'YYYY-MM-DD'), 'YYYY-MM-DD') = p;
exception when others then
  return false;
end $$;

-- Chữ một dòng: 1–max ký tự, không khoảng trắng thừa đầu/cuối, không < >, không ký tự điều khiển (null = được)
create or replace function public.legal_plain_ok(p text, p_max int)
returns boolean language sql immutable set search_path = '' as $$
  select p is null or (char_length(p) between 1 and p_max and p = btrim(p) and p !~ '[<>]' and p !~ '[\x01-\x1f\x7f]');
$$;

-- Đoạn văn: min–max ký tự, cho xuống dòng / tab, chặn ký tự điều khiển khác
create or replace function public.legal_prose_ok(p text, p_min int, p_max int)
returns boolean language sql immutable set search_path = '' as $$
  select p is not null and char_length(p) between p_min and p_max and p !~ '[\x01-\x08\x0b\x0c\x0e-\x1f\x7f]';
$$;

-- Giá trị chữ của một khoá trong dòng gửi lên (không phải chữ → null)
create or replace function public.legal_jtext(p jsonb, p_key text)
returns text language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(p -> p_key) = 'string' then p ->> p_key end;
$$;

create or replace function public.legal_err(p_sheet text, p_row int, p_field text, p_code text)
returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_build_array(jsonb_build_object('sheet', p_sheet, 'row', p_row, 'field', p_field, 'code', p_code));
$$;

-- Hôm nay theo giờ Việt Nam
create or replace function public.legal_today()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Ho_Chi_Minh')::date;
$$;

-- Văn bản còn hiệu lực tại ngày p_at: đã tới ngày áp dụng (ngày áp dụng riêng, không có thì ngày hiệu lực; trống = được),
-- chưa tới ngày hết hiệu lực; "Hết hiệu lực" mà không ghi ngày hết → coi là đã hết.
create or replace function public.legal_doc_in_force(d public.legal_documents, p_at date)
returns boolean language sql stable set search_path = '' as $$
  select not (d.status = 'expired' and d.effective_to is null)
     and (coalesce(d.applies_from, d.effective_from) is null or coalesce(d.applies_from, d.effective_from) <= p_at)
     and (d.effective_to is null or p_at < d.effective_to);
$$;

-- Phiên bản áp dụng tại ngày p_at: phiên bản cao nhất đã bắt đầu (ngày của nó, không có thì theo văn bản) và chưa hết
create or replace function public.legal_provision_at(p_code text, p_at date)
returns public.legal_provisions language sql stable set search_path = '' as $$
  select p.* from public.legal_provisions p
    left join public.legal_documents d on d.code = p.doc_code
   where p.code = p_code
     and (coalesce(p.effective_from, d.applies_from, d.effective_from) is null
          or coalesce(p.effective_from, d.applies_from, d.effective_from) <= p_at)
     and (p.effective_to is null or p_at < p.effective_to)
   order by p.version desc
   limit 1;
$$;

-- ---------------------------------------------------------------------
-- 4. Kiểm tra danh sách mã căn cứ của một mục (câu hỏi, biển, mẫu tình huống, quy tắc E)
--    p_basis_type: 'law' cần ≥ 1 căn cứ luật; 'official_advice' cần ≥ 1 khuyến cáo; 'safety_skill' chỉ trỏ căn cứ kỹ năng.
--    p_texts: chữ học sinh thấy. Mỗi mã lỗi tối đa một lần, theo thứ tự cố định (khớp legalCodesProblems).
-- ---------------------------------------------------------------------
create or replace function public.legal_codes_problems(p_codes jsonb, p_basis_type text, p_texts text[] default '{}', p_at date default null)
returns text[] language plpgsql stable security definer set search_path = '' as $$
declare
  v_at    date := coalesce(p_at, public.legal_today());
  v_found text[] := '{}';
  v_kinds text[] := '{}';
  v_code  text;
  v_p     public.legal_provisions;
  v_d     public.legal_documents;
  v_texts text := lower(normalize(coalesce(array_to_string(p_texts, E'\n'), ''), NFC));
begin
  if p_codes is null or p_codes = 'null'::jsonb then return '{}'; end if;
  if jsonb_typeof(p_codes) <> 'array' then return array['provisions_invalid']; end if;
  if jsonb_array_length(p_codes) = 0 then return '{}'; end if;
  if jsonb_array_length(p_codes) > 12
     or exists (select 1 from jsonb_array_elements(p_codes) e
                 where jsonb_typeof(e) <> 'string' or (e #>> '{}') !~ '^CC-[0-9A-Z][0-9A-Z-]{0,30}$')
     or (select count(distinct e #>> '{}') from jsonb_array_elements(p_codes) e) <> jsonb_array_length(p_codes) then
    return array['provisions_invalid'];
  end if;
  for v_code in select e #>> '{}' from jsonb_array_elements(p_codes) e loop
    if not exists (select 1 from public.legal_provisions p where p.code = v_code) then
      v_found := v_found || 'provision_unknown'::text;
      continue;
    end if;
    v_p := public.legal_provision_at(v_code, v_at);
    v_d := null;
    select * into v_d from public.legal_documents d where d.code = v_p.doc_code;
    if v_p.code is null or v_d.code is null or not public.legal_doc_in_force(v_d, v_at) then
      v_found := v_found || 'provision_not_in_force'::text;
      continue;
    end if;
    if v_p.review_status <> 'verified' then v_found := v_found || 'provision_unverified'::text; end if;
    v_kinds := v_kinds || v_p.kind;
  end loop;
  if cardinality(v_kinds) > 0 then
    if (p_basis_type = 'law' and not ('law' = any (v_kinds)))
       or (p_basis_type = 'official_advice' and not ('official_advice' = any (v_kinds)))
       or (p_basis_type = 'safety_skill' and exists (select 1 from unnest(v_kinds) k where k <> 'safety_skill')) then
      v_found := v_found || 'provision_kind_mismatch'::text;
    end if;
    if not exists (select 1 from unnest(v_kinds) k where k <> 'safety_skill') and v_texts ~ 'luật|quy[[:space:]]*định|phạt' then
      v_found := v_found || 'provision_safety_words'::text;
    end if;
  end if;
  return array(select t.x from unnest(array['provisions_invalid', 'provision_unknown', 'provision_not_in_force',
                                            'provision_unverified', 'provision_kind_mismatch', 'provision_safety_words'])
                 with ordinality as t(x, i)
                where t.x = any (v_found) order by t.i);
end $$;

-- ---------------------------------------------------------------------
-- 5. Điều kiện DUYỆT của kho đề (012) + mã căn cứ (khớp src/lib/contestBasis.ts – test contestBasis / legalBasis)
-- ---------------------------------------------------------------------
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
  -- (037) Mã căn cứ trong KHO CĂN CỨ PHÁP LÝ: có trong kho, ĐÃ ĐỐI CHIẾU, văn bản còn hiệu lực hôm nay, đúng loại căn cứ
  if p_basis ? 'provisions' then
    v_probs := v_probs || public.legal_codes_problems(p_basis -> 'provisions', v_type, p_texts);
  end if;
  return v_probs;
end $$;

-- ---------------------------------------------------------------------
-- 6. Nơi đang dùng từng căn cứ (câu hỏi, biển báo – basis.provisions; tình huống – khoá cũ law36.ts)
-- ---------------------------------------------------------------------
create or replace function public.legal_usage()
returns table (code text, questions int, signs int, situations int)
language sql stable security definer set search_path = '' as $$
  with q as (
    select c.code, count(*)::int as n
      from public.contest_questions x
      cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(x.basis -> 'provisions') = 'array' then x.basis -> 'provisions' else '[]'::jsonb end) as c(code)
     group by c.code
  ), s as (
    select c.code, count(*)::int as n
      from public.contest_signs x
      cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(x.basis -> 'provisions') = 'array' then x.basis -> 'provisions' else '[]'::jsonb end) as c(code)
     group by c.code
  ), t as (
    select lp.code, count(distinct i.id)::int as n
      from public.sit_items i
      cross join lateral jsonb_array_elements(case when jsonb_typeof(i.laws) = 'array' then i.laws else '[]'::jsonb end) as l(item)
      join public.legal_provisions lp on lp.legacy_key = l.item ->> 'key'
     group by lp.code
  )
  select k.code, coalesce(q.n, 0), coalesce(s.n, 0), coalesce(t.n, 0)
    from (select distinct lp.code from public.legal_provisions lp) k
    left join q on q.code = k.code
    left join s on s.code = k.code
    left join t on t.code = k.code;
$$;

-- ---------------------------------------------------------------------
-- 7. NHẬP EXCEL – kiểm tra mọi dòng, không lỗi mới ghi (khớp validateLegalRows của src/lib/legal.ts)
--    p_docs / p_provs: mảng dòng {row, <cột>: chữ đã chuẩn hoá | null}. p_dry_run = chỉ kiểm tra + đếm.
-- ---------------------------------------------------------------------
create or replace function public.admin_legal_import(p_docs jsonb, p_provs jsonb, p_dry_run boolean default true)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_err   jsonb := '[]'::jsonb;
  r       jsonb;
  v_row   int;
  v_file_docs text[];
  v_seen  text[] := '{}';
  v_seen_p text[] := '{}';
  -- văn bản
  v_code text; v_title text; v_number text; v_issuer text; v_issued text; v_from text; v_applies text; v_to text;
  v_status text; v_repl text; v_with text; v_url text; v_watch text;
  -- căn cứ
  v_ver text; v_v int; v_doc text; v_art text; v_cla text; v_poi text; v_exc text; v_kind text; v_used text;
  v_pfrom text; v_pto text; v_chk_on text; v_chk_by text; v_rev text; v_legacy text; v_note text;
  v_code_ok boolean; v_v_ok boolean; v_dup boolean;
  v_prev jsonb; v_prev_db public.legal_provisions; v_prev_from text;
  v_old  public.legal_provisions;
  v_old_doc public.legal_documents;
  v_docs_new int := 0; v_docs_changed int := 0; v_docs_same int := 0;
  v_provs_new int := 0; v_provs_changed int := 0; v_provs_same int := 0;
  v_counts jsonb;
begin
  perform public.contest_require(array['legal']);
  if p_docs is null or jsonb_typeof(p_docs) <> 'array' or p_provs is null or jsonb_typeof(p_provs) <> 'array' then
    raise exception 'legal_payload_invalid' using errcode = '22023';
  end if;
  if jsonb_array_length(p_docs) > 500 or jsonb_array_length(p_provs) > 5000 or octet_length(p_provs::text) > 8000000 then
    raise exception 'legal_payload_too_large' using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_docs) e where jsonb_typeof(e) <> 'object' or coalesce(e ->> 'row', '') !~ '^[0-9]{1,6}$')
     or exists (select 1 from jsonb_array_elements(p_provs) e where jsonb_typeof(e) <> 'object' or coalesce(e ->> 'row', '') !~ '^[0-9]{1,6}$') then
    raise exception 'legal_payload_invalid' using errcode = '22023';
  end if;

  select coalesce(array_agg(x), '{}') into v_file_docs
    from (select public.legal_jtext(e, 'code') as x from jsonb_array_elements(p_docs) e) t where x is not null;

  -- --- Danh mục văn bản ---
  for r in select e from jsonb_array_elements(p_docs) e loop
    v_row := (r ->> 'row')::int;
    v_code := public.legal_jtext(r, 'code');           v_title := public.legal_jtext(r, 'title');
    v_number := public.legal_jtext(r, 'number');       v_issuer := public.legal_jtext(r, 'issuer');
    v_issued := public.legal_jtext(r, 'issued_on');    v_from := public.legal_jtext(r, 'effective_from');
    v_applies := public.legal_jtext(r, 'applies_from'); v_to := public.legal_jtext(r, 'effective_to');
    v_status := public.legal_jtext(r, 'status');       v_repl := public.legal_jtext(r, 'replaced_by');
    v_with := public.legal_jtext(r, 'issued_with');    v_url := public.legal_jtext(r, 'source_url');
    v_watch := public.legal_jtext(r, 'watch_note');

    if v_code is null then v_err := v_err || public.legal_err('docs', v_row, 'code', 'required');
    elsif v_code !~ '^[A-Z0-9][A-Z0-9.-]{1,39}$' then v_err := v_err || public.legal_err('docs', v_row, 'code', 'code_invalid');
    elsif v_code = any (v_seen) then v_err := v_err || public.legal_err('docs', v_row, 'code', 'duplicate');
    end if;
    if v_code is not null then v_seen := v_seen || v_code; end if;
    if v_title is null then v_err := v_err || public.legal_err('docs', v_row, 'title', 'required');
    elsif not (public.legal_plain_ok(v_title, 500) and char_length(v_title) >= 3) then
      v_err := v_err || public.legal_err('docs', v_row, 'title', 'text_invalid');
    end if;
    if not public.legal_plain_ok(v_number, 80) then v_err := v_err || public.legal_err('docs', v_row, 'number', 'text_invalid'); end if;
    if not public.legal_plain_ok(v_issuer, 200) then v_err := v_err || public.legal_err('docs', v_row, 'issuer', 'text_invalid'); end if;
    if v_issued is not null and not public.legal_is_iso_date(v_issued) then v_err := v_err || public.legal_err('docs', v_row, 'issued_on', 'date_invalid'); end if;
    if v_from is not null and not public.legal_is_iso_date(v_from) then v_err := v_err || public.legal_err('docs', v_row, 'effective_from', 'date_invalid'); end if;
    if v_applies is not null and not public.legal_is_iso_date(v_applies) then v_err := v_err || public.legal_err('docs', v_row, 'applies_from', 'date_invalid'); end if;
    if v_to is not null and not public.legal_is_iso_date(v_to) then v_err := v_err || public.legal_err('docs', v_row, 'effective_to', 'date_invalid'); end if;
    if v_from is not null and v_to is not null and public.legal_is_iso_date(v_from) and public.legal_is_iso_date(v_to) and v_to <= v_from then
      v_err := v_err || public.legal_err('docs', v_row, 'effective_to', 'dates_order');
    end if;
    if v_status is null then v_err := v_err || public.legal_err('docs', v_row, 'status', 'required');
    elsif v_status not in ('in_force', 'amended', 'expired') then v_err := v_err || public.legal_err('docs', v_row, 'status', 'status_invalid');
    end if;
    if v_repl is not null then
      if v_repl = v_code then v_err := v_err || public.legal_err('docs', v_row, 'replaced_by', 'replaced_by_self');
      elsif not (v_repl = any (v_file_docs)) and not exists (select 1 from public.legal_documents d where d.code = v_repl) then
        v_err := v_err || public.legal_err('docs', v_row, 'replaced_by', 'replaced_by_unknown');
      end if;
    end if;
    if not public.legal_plain_ok(v_with, 300) then v_err := v_err || public.legal_err('docs', v_row, 'issued_with', 'text_invalid'); end if;
    if v_url is not null and not (v_url ~ '^https://[^[:space:]<>"]+$' and char_length(v_url) <= 500) then
      v_err := v_err || public.legal_err('docs', v_row, 'source_url', 'url_invalid');
    end if;
    if v_watch is not null and not public.legal_prose_ok(v_watch, 1, 1000) then
      v_err := v_err || public.legal_err('docs', v_row, 'watch_note', 'text_invalid');
    end if;
  end loop;

  -- --- Kho căn cứ ---
  for r in select e from jsonb_array_elements(p_provs) e loop
    v_row := (r ->> 'row')::int;
    v_code := public.legal_jtext(r, 'code');          v_ver := public.legal_jtext(r, 'version');
    v_doc := public.legal_jtext(r, 'doc_code');       v_art := public.legal_jtext(r, 'article');
    v_cla := public.legal_jtext(r, 'clause');         v_poi := public.legal_jtext(r, 'point');
    v_exc := public.legal_jtext(r, 'excerpt');        v_kind := public.legal_jtext(r, 'kind');
    v_used := public.legal_jtext(r, 'used_for');      v_pfrom := public.legal_jtext(r, 'effective_from');
    v_pto := public.legal_jtext(r, 'effective_to');   v_chk_on := public.legal_jtext(r, 'checked_on');
    v_chk_by := public.legal_jtext(r, 'checked_by');  v_rev := coalesce(public.legal_jtext(r, 'review_status'), 'unverified');
    v_legacy := public.legal_jtext(r, 'legacy_key');  v_note := public.legal_jtext(r, 'note');

    v_code_ok := v_code is not null and v_code ~ '^CC-[0-9A-Z][0-9A-Z-]{0,30}$';
    if v_code is null then v_err := v_err || public.legal_err('provs', v_row, 'code', 'required');
    elsif not v_code_ok then v_err := v_err || public.legal_err('provs', v_row, 'code', 'code_invalid');
    end if;
    v_v_ok := v_ver is not null and v_ver ~ '^[0-9]{1,2}$' and v_ver::int between 1 and 99;
    v_v := case when v_v_ok then v_ver::int end;
    if v_ver is null then v_err := v_err || public.legal_err('provs', v_row, 'version', 'required');
    elsif not v_v_ok then v_err := v_err || public.legal_err('provs', v_row, 'version', 'version_invalid');
    end if;
    v_dup := false;
    if v_code_ok and v_v_ok then
      if (v_code || '#' || v_v) = any (v_seen_p) then
        v_err := v_err || public.legal_err('provs', v_row, 'version', 'duplicate');
        v_dup := true;
      end if;
      v_seen_p := v_seen_p || (v_code || '#' || v_v);
    end if;
    if v_doc is null then v_err := v_err || public.legal_err('provs', v_row, 'doc_code', 'required');
    elsif not (v_doc = any (v_file_docs)) and not exists (select 1 from public.legal_documents d where d.code = v_doc) then
      v_err := v_err || public.legal_err('provs', v_row, 'doc_code', 'doc_unknown');
    end if;
    if not public.legal_plain_ok(v_art, 120) then v_err := v_err || public.legal_err('provs', v_row, 'article', 'text_invalid'); end if;
    if not public.legal_plain_ok(v_cla, 120) then v_err := v_err || public.legal_err('provs', v_row, 'clause', 'text_invalid'); end if;
    if not public.legal_plain_ok(v_poi, 120) then v_err := v_err || public.legal_err('provs', v_row, 'point', 'text_invalid'); end if;
    if v_exc is null then v_err := v_err || public.legal_err('provs', v_row, 'excerpt', 'required');
    elsif not public.legal_prose_ok(v_exc, 1, 20000) then v_err := v_err || public.legal_err('provs', v_row, 'excerpt', 'excerpt_invalid');
    end if;
    if v_kind is null then v_err := v_err || public.legal_err('provs', v_row, 'kind', 'required');
    elsif v_kind not in ('law', 'official_advice', 'safety_skill') then v_err := v_err || public.legal_err('provs', v_row, 'kind', 'kind_invalid');
    end if;
    if v_used is not null and not public.legal_prose_ok(v_used, 1, 300) then v_err := v_err || public.legal_err('provs', v_row, 'used_for', 'text_invalid'); end if;
    if v_pfrom is not null and not public.legal_is_iso_date(v_pfrom) then v_err := v_err || public.legal_err('provs', v_row, 'effective_from', 'date_invalid'); end if;
    if v_pto is not null and not public.legal_is_iso_date(v_pto) then v_err := v_err || public.legal_err('provs', v_row, 'effective_to', 'date_invalid'); end if;
    if v_chk_on is not null and not public.legal_is_iso_date(v_chk_on) then v_err := v_err || public.legal_err('provs', v_row, 'checked_on', 'date_invalid'); end if;
    if v_pfrom is not null and v_pto is not null and public.legal_is_iso_date(v_pfrom) and public.legal_is_iso_date(v_pto) and v_pto <= v_pfrom then
      v_err := v_err || public.legal_err('provs', v_row, 'effective_to', 'dates_order');
    end if;
    if not public.legal_plain_ok(v_chk_by, 120) then v_err := v_err || public.legal_err('provs', v_row, 'checked_by', 'text_invalid'); end if;
    if v_rev not in ('unverified', 'verified', 'needs_review') then
      v_err := v_err || public.legal_err('provs', v_row, 'review_status', 'review_invalid');
    elsif v_rev = 'verified' and (v_chk_on is null or not public.legal_is_iso_date(v_chk_on) or v_chk_by is null or not public.legal_plain_ok(v_chk_by, 120)) then
      v_err := v_err || public.legal_err('provs', v_row, 'review_status', 'verified_needs_checker');
    end if;
    if v_legacy is not null and v_legacy !~ '^[A-Z0-9_]{2,40}$' then v_err := v_err || public.legal_err('provs', v_row, 'legacy_key', 'legacy_key_invalid'); end if;
    if v_note is not null and not public.legal_prose_ok(v_note, 1, 1000) then v_err := v_err || public.legal_err('provs', v_row, 'note', 'text_invalid'); end if;

    if v_code_ok and v_v_ok and not v_dup then
      if v_v > 1 then
        -- phiên bản liền trước: dòng hợp lệ đầu tiên trong tệp, không có thì trong kho
        select x into v_prev from jsonb_array_elements(p_provs) with ordinality as e(x, i)
         where public.legal_jtext(x, 'code') = v_code and public.legal_jtext(x, 'version') ~ '^[0-9]{1,2}$'
           and public.legal_jtext(x, 'version')::int = v_v - 1
         order by i limit 1;
        v_prev_db := null;
        select * into v_prev_db from public.legal_provisions p where p.code = v_code and p.version = v_v - 1;
        if v_prev is null and v_prev_db.code is null then
          v_err := v_err || public.legal_err('provs', v_row, 'version', 'version_gap');
        else
          v_prev_from := case when v_prev is not null then
                                case when public.legal_is_iso_date(public.legal_jtext(v_prev, 'effective_from'))
                                     then public.legal_jtext(v_prev, 'effective_from') end
                              else to_char(v_prev_db.effective_from, 'YYYY-MM-DD') end;
          if v_prev_from is not null and v_pfrom is not null and public.legal_is_iso_date(v_pfrom) and v_pfrom <= v_prev_from then
            v_err := v_err || public.legal_err('provs', v_row, 'effective_from', 'version_date_order');
          end if;
        end if;
        v_prev := null;
      end if;
      v_old := null;
      select * into v_old from public.legal_provisions p where p.code = v_code and p.version = v_v;
      if v_old.code is not null and v_old.review_status = 'verified'
         and (v_old.doc_code is distinct from v_doc or v_old.article is distinct from v_art or v_old.clause is distinct from v_cla
              or v_old.point is distinct from v_poi or v_old.excerpt is distinct from v_exc or v_old.kind is distinct from v_kind) then
        v_err := v_err || public.legal_err('provs', v_row, 'excerpt', 'verified_locked');
      end if;
    end if;
  end loop;

  if jsonb_array_length(v_err) > 0 then
    return jsonb_build_object('ok', false, 'dry_run', true, 'errors', v_err, 'counts', null);
  end if;

  -- --- Không lỗi: đếm (và ghi nếu không phải chạy thử) ---
  for r in select e from jsonb_array_elements(p_docs) e loop
    v_old_doc := null;
    select * into v_old_doc from public.legal_documents d where d.code = public.legal_jtext(r, 'code');
    if v_old_doc.code is null then
      v_docs_new := v_docs_new + 1;
    elsif (v_old_doc.title, v_old_doc.number, v_old_doc.issuer, v_old_doc.issued_on, v_old_doc.effective_from, v_old_doc.applies_from,
           v_old_doc.effective_to, v_old_doc.status, v_old_doc.replaced_by, v_old_doc.issued_with, v_old_doc.source_url, v_old_doc.watch_note)
          is distinct from
          (public.legal_jtext(r, 'title'), public.legal_jtext(r, 'number'), public.legal_jtext(r, 'issuer'),
           public.legal_jtext(r, 'issued_on')::date, public.legal_jtext(r, 'effective_from')::date, public.legal_jtext(r, 'applies_from')::date,
           public.legal_jtext(r, 'effective_to')::date, public.legal_jtext(r, 'status'), public.legal_jtext(r, 'replaced_by'),
           public.legal_jtext(r, 'issued_with'), public.legal_jtext(r, 'source_url'), public.legal_jtext(r, 'watch_note')) then
      v_docs_changed := v_docs_changed + 1;
    else
      v_docs_same := v_docs_same + 1;
      continue;
    end if;
    if not p_dry_run then
      insert into public.legal_documents as d (code, title, number, issuer, issued_on, effective_from, applies_from, effective_to, status,
                                               replaced_by, issued_with, source_url, watch_note, updated_by)
      values (public.legal_jtext(r, 'code'), public.legal_jtext(r, 'title'), public.legal_jtext(r, 'number'), public.legal_jtext(r, 'issuer'),
              public.legal_jtext(r, 'issued_on')::date, public.legal_jtext(r, 'effective_from')::date, public.legal_jtext(r, 'applies_from')::date,
              public.legal_jtext(r, 'effective_to')::date, public.legal_jtext(r, 'status'), public.legal_jtext(r, 'replaced_by'),
              public.legal_jtext(r, 'issued_with'), public.legal_jtext(r, 'source_url'), public.legal_jtext(r, 'watch_note'), (select auth.uid()))
      on conflict (code) do update set
        title = excluded.title, number = excluded.number, issuer = excluded.issuer, issued_on = excluded.issued_on,
        effective_from = excluded.effective_from, applies_from = excluded.applies_from, effective_to = excluded.effective_to,
        status = excluded.status, replaced_by = excluded.replaced_by, issued_with = excluded.issued_with,
        source_url = excluded.source_url, watch_note = excluded.watch_note, updated_at = now(), updated_by = excluded.updated_by;
    end if;
  end loop;

  for r in select e from jsonb_array_elements(p_provs) e loop
    v_old := null;
    select * into v_old from public.legal_provisions p
     where p.code = public.legal_jtext(r, 'code') and p.version = public.legal_jtext(r, 'version')::int;
    if v_old.code is null then
      v_provs_new := v_provs_new + 1;
    elsif (v_old.doc_code, v_old.article, v_old.clause, v_old.point, v_old.excerpt, v_old.kind, v_old.used_for, v_old.effective_from,
           v_old.effective_to, v_old.checked_on, v_old.checked_by, v_old.review_status, v_old.legacy_key, v_old.note)
          is distinct from
          (public.legal_jtext(r, 'doc_code'), public.legal_jtext(r, 'article'), public.legal_jtext(r, 'clause'), public.legal_jtext(r, 'point'),
           public.legal_jtext(r, 'excerpt'), public.legal_jtext(r, 'kind'), public.legal_jtext(r, 'used_for'),
           public.legal_jtext(r, 'effective_from')::date, public.legal_jtext(r, 'effective_to')::date, public.legal_jtext(r, 'checked_on')::date,
           public.legal_jtext(r, 'checked_by'), coalesce(public.legal_jtext(r, 'review_status'), 'unverified'),
           public.legal_jtext(r, 'legacy_key'), public.legal_jtext(r, 'note')) then
      v_provs_changed := v_provs_changed + 1;
    else
      v_provs_same := v_provs_same + 1;
      continue;
    end if;
    if not p_dry_run then
      insert into public.legal_provisions as p (code, version, doc_code, article, clause, point, excerpt, kind, used_for, effective_from,
                                                effective_to, checked_on, checked_by, review_status, legacy_key, note, updated_by)
      values (public.legal_jtext(r, 'code'), public.legal_jtext(r, 'version')::smallint, public.legal_jtext(r, 'doc_code'),
              public.legal_jtext(r, 'article'), public.legal_jtext(r, 'clause'), public.legal_jtext(r, 'point'), public.legal_jtext(r, 'excerpt'),
              public.legal_jtext(r, 'kind'), public.legal_jtext(r, 'used_for'), public.legal_jtext(r, 'effective_from')::date,
              public.legal_jtext(r, 'effective_to')::date, public.legal_jtext(r, 'checked_on')::date, public.legal_jtext(r, 'checked_by'),
              coalesce(public.legal_jtext(r, 'review_status'), 'unverified'), public.legal_jtext(r, 'legacy_key'), public.legal_jtext(r, 'note'),
              (select auth.uid()))
      on conflict (code, version) do update set
        doc_code = excluded.doc_code, article = excluded.article, clause = excluded.clause, point = excluded.point,
        excerpt = excluded.excerpt, kind = excluded.kind, used_for = excluded.used_for, effective_from = excluded.effective_from,
        effective_to = excluded.effective_to, checked_on = excluded.checked_on, checked_by = excluded.checked_by,
        review_status = excluded.review_status, legacy_key = excluded.legacy_key, note = excluded.note,
        updated_at = now(), updated_by = excluded.updated_by;
    end if;
  end loop;

  v_counts := jsonb_build_object('docs_new', v_docs_new, 'docs_changed', v_docs_changed, 'docs_same', v_docs_same,
                                 'provs_new', v_provs_new, 'provs_changed', v_provs_changed, 'provs_same', v_provs_same);
  if not p_dry_run and v_docs_new + v_docs_changed + v_provs_new + v_provs_changed > 0 then
    perform public.admin_log('legal.import', null, v_counts);
  end if;
  return jsonb_build_object('ok', true, 'dry_run', p_dry_run, 'errors', '[]'::jsonb, 'counts', v_counts);
end $$;

-- ---------------------------------------------------------------------
-- 8. Xem kho (quản trị) · xoá dòng nhập nhầm · công khai căn cứ đã đối chiếu
-- ---------------------------------------------------------------------
create or replace function public.admin_legal_kho()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['legal', 'contest_bank', 'contest_review']);
  return jsonb_build_object(
    'today', public.legal_today(),
    'can_edit', public.has_admin_perm('legal'),
    'documents', coalesce((select jsonb_agg(to_jsonb(d) - 'created_at' - 'updated_by' order by d.code) from public.legal_documents d), '[]'::jsonb),
    'provisions', coalesce((select jsonb_agg(to_jsonb(p) - 'created_at' - 'updated_by' order by p.code, p.version)
                              from public.legal_provisions p), '[]'::jsonb),
    'usage', coalesce((select jsonb_object_agg(u.code, jsonb_build_object('questions', u.questions, 'signs', u.signs, 'situations', u.situations))
                         from public.legal_usage() u where u.questions + u.signs + u.situations > 0), '{}'::jsonb));
end $$;

-- Xoá một phiên bản nhập nhầm: chỉ phiên bản cao nhất, CHƯA "Đã đối chiếu", mã chưa được mục nào dùng
create or replace function public.admin_legal_delete_provision(p_code text, p_version int)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.legal_provisions;
begin
  perform public.contest_require(array['legal']);
  select * into v from public.legal_provisions p where p.code = p_code and p.version = p_version;
  if v.code is null then raise exception 'legal_not_found' using errcode = 'P0002'; end if;
  if v.review_status = 'verified' then raise exception 'legal_verified_locked' using errcode = '22023'; end if;
  if exists (select 1 from public.legal_provisions p where p.code = p_code and p.version > p_version) then
    raise exception 'legal_not_latest' using errcode = '22023';
  end if;
  if exists (select 1 from public.legal_usage() u where u.code = p_code and u.questions + u.signs + u.situations > 0) then
    raise exception 'legal_in_use' using errcode = '22023';
  end if;
  delete from public.legal_provisions p where p.code = p_code and p.version = p_version;
  perform public.admin_log('legal.delete_provision', null, jsonb_build_object('code', p_code, 'version', p_version));
end $$;

-- Xoá một văn bản nhập nhầm: chỉ khi không còn căn cứ nào thuộc văn bản đó
create or replace function public.admin_legal_delete_document(p_code text)
returns void language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['legal']);
  if not exists (select 1 from public.legal_documents d where d.code = p_code) then
    raise exception 'legal_not_found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.legal_provisions p where p.doc_code = p_code) then
    raise exception 'legal_in_use' using errcode = '22023';
  end if;
  delete from public.legal_documents d where d.code = p_code;
  perform public.admin_log('legal.delete_document', null, jsonb_build_object('code', p_code));
end $$;

-- Công khai: phiên bản đang áp dụng hôm nay của các mã – CHỈ căn cứ ĐÃ ĐỐI CHIẾU, văn bản còn hiệu lực (tối đa 50 mã)
create or replace function public.legal_public_provisions(p_codes text[])
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'code', p.code, 'version', p.version, 'doc_code', d.code, 'doc_title', d.title, 'doc_number', d.number,
           'article', p.article, 'clause', p.clause, 'point', p.point, 'excerpt', p.excerpt, 'kind', p.kind) order by p.code), '[]'::jsonb)
    from (select distinct c.code from unnest(p_codes[1:50]) as c(code)) c
    cross join lateral (select (public.legal_provision_at(c.code, public.legal_today())).*) p
    join public.legal_documents d on d.code = p.doc_code
   where p.code is not null and p.review_status = 'verified' and public.legal_doc_in_force(d, public.legal_today());
$$;

-- ---------------------------------------------------------------------
-- 9. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.legal_is_iso_date(text), public.legal_plain_ok(text, int), public.legal_prose_ok(text, int, int),
  public.legal_jtext(jsonb, text), public.legal_err(text, int, text, text), public.legal_today(),
  public.legal_doc_in_force(public.legal_documents, date), public.legal_provision_at(text, date),
  public.legal_codes_problems(jsonb, text, text[], date), public.legal_usage(),
  public.admin_legal_import(jsonb, jsonb, boolean), public.admin_legal_kho(),
  public.admin_legal_delete_provision(text, int), public.admin_legal_delete_document(text),
  public.legal_public_provisions(text[])
  from public, anon, authenticated;

-- contest_basis_problems (cấp cho authenticated ở 012) gọi hàm này → authenticated cần quyền gọi (chỉ trả mã lỗi)
grant execute on function public.legal_codes_problems(jsonb, text, text[], date) to authenticated, service_role;
grant execute on function public.admin_legal_import(jsonb, jsonb, boolean)   to authenticated;
grant execute on function public.admin_legal_kho()                           to authenticated;
grant execute on function public.admin_legal_delete_provision(text, int)     to authenticated;
grant execute on function public.admin_legal_delete_document(text)           to authenticated;
grant execute on function public.legal_public_provisions(text[])             to anon, authenticated;

commit;
