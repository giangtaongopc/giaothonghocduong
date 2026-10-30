-- =====================================================================
-- 038 – THUẬT TOÁN A: MẪU TÌNH HUỐNG CÓ DUYỆT + KHO CÂU SINH SẴN + CHẾ ĐỘ XẾP HẠNG CHẤM Ở EDGE FUNCTION
--       (GĐ2 đặc tả Doc/prompt-kho-can-cu-thuat-toan-A-E.md). Chạy SAU 037. Chạy lại nhiều lần được.
--
--   * scen_templates: bản ghi DUYỆT theo (mã mẫu, phiên bản). Nội dung mẫu là dữ liệu trong mã nguồn
--     (supabase/functions/_shared/algo/templates) – ở đây lưu mã băm nội dung, mã căn cứ, chữ học sinh thấy, báo cáo kiểm
--     định 1.000 hạt giống. Chỉ DUYỆT được khi: kiểm định khớp đúng nội dung (mã băm) và đạt ngưỡng (mặc định 99%), mọi
--     mã căn cứ đã đối chiếu + văn bản còn hiệu lực (legal_codes_problems – 037). Mẫu đã duyệt bị khoá: sửa phải tăng phiên bản.
--   * scen_batches / scen_items: kho câu sinh sẵn {mẫu, phiên bản, engine, hạt giống, mã băm biến thể, đáp án, chuỗi giải
--     thích (kết quả mô phỏng phản chứng), độ khó b}. Nhập theo lô; người duyệt xem mẫu ngẫu nhiên trong lô rồi mới bật.
--   * Xếp hạng: scen_sessions / scen_plays. Edge Function scenario-play bốc câu từ kho đã duyệt, DỰNG LẠI cảnh từ hạt
--     giống (Deno), chỉ gửi CẢNH; đáp án giữ ở máy chủ; chấm khi trả lời (đáp án dựng lại phải trùng đáp án trong kho).
--     Điểm vào bảng xếp hạng cộng dồn qua quick_score_events (nguồn 'scenario').
--   * Học thích ứng: năng lực θ của học sinh + độ khó b của câu (Rasch / Elo), ôn tập Leitner theo MÃ HIỂU SAI
--     (khớp supabase/functions/_shared/algo/learning.ts – test scenarioBank.test.ts).
--
-- SECURITY:
--   * RLS bật mọi bảng; anon / authenticated KHÔNG có quyền bảng → học sinh không đọc được kho câu, đáp án, hạt giống.
--     Từ 30/10/2026 Supabase không tự cấp quyền cho bảng mới → GRANT tường minh (chỉ service_role).
--   * Hàm phiên xếp hạng chỉ cấp cho service_role (Edge Function); hạt giống do máy chủ chọn từ kho, không nhận từ client.
--   * Đáp án chỉ trả về SAU khi câu đã được trả lời / hết giờ.
-- =====================================================================

begin;

insert into public.app_settings (key, value) values
  ('scen_min_success_pct', '99'),          -- ngưỡng duyệt mẫu: tỉ lệ biến thể đạt khi kiểm định (%)
  ('scen_min_validation_seeds', '1000'),   -- số hạt giống tối thiểu của lần kiểm định dùng để duyệt
  ('scen_review_sample', '10'),            -- số câu ngẫu nhiên phải xem khi duyệt một lô
  ('scen_answer_sec', '45'),               -- thời gian trả lời một câu (giây)
  ('scen_points_max', '1000'),
  ('scen_points_min', '500'),
  ('scen_sessions_per_device_hour', '30'),
  ('scen_sessions_per_ip_hour', '1500')    -- ngưỡng RỘNG (cả trường chung 1 IP)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- 1. Bảng
-- ---------------------------------------------------------------------
create table if not exists public.scen_templates (
  id            text not null check (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(id) <= 60),
  version       smallint not null check (version between 1 and 999),
  content_hash  text not null check (content_hash ~ '^[0-9a-f]{32}$'),
  engine        smallint not null check (engine between 1 and 999),
  title         text not null check (char_length(title) between 3 and 200),
  basis_type    text not null check (basis_type in ('law', 'official_advice', 'safety_skill')),
  provisions    text[] not null default '{}',
  -- chữ học sinh thấy (câu hỏi, lựa chọn, giải thích, bài học) – kiểm chữ "luật / quy định / phạt" với căn cứ kỹ năng
  texts         text[] not null default '{}',
  misconceptions text[] not null default '{}',
  validation    jsonb,
  validated_at  timestamptz,
  validated_by  uuid references public.profiles(id) on delete set null,
  status        text not null default 'draft' check (status in ('draft', 'approved', 'retired')),
  approved_at   timestamptz,
  approved_by   uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  primary key (id, version)
);

create table if not exists public.scen_batches (
  id               uuid primary key default gen_random_uuid(),
  template_id      text not null,
  template_version smallint not null,
  content_hash     text not null check (content_hash ~ '^[0-9a-f]{32}$'),
  engine           smallint not null,
  n_items          int not null default 0,
  status           text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'disabled')),
  review           jsonb,
  created_by       uuid references public.profiles(id) on delete set null,
  created_at       timestamptz not null default now(),
  reviewed_by      uuid references public.profiles(id) on delete set null,
  reviewed_at      timestamptz,
  foreign key (template_id, template_version) references public.scen_templates (id, version) on delete cascade
);

create table if not exists public.scen_items (
  id               uuid primary key default gen_random_uuid(),
  batch_id         uuid not null references public.scen_batches(id) on delete cascade,
  template_id      text not null,
  template_version smallint not null,
  engine           smallint not null,
  seed             bigint not null check (seed between 0 and 4294967295),
  variant_hash     text not null check (variant_hash ~ '^[0-9a-f]{32}$'),
  answer           smallint not null check (answer between 0 and 5),
  option_ids       text[] not null,
  misconceptions   text[] not null,
  difficulty       real not null check (difficulty between -3 and 3),
  -- độ khó hiệu chỉnh bằng dữ liệu thật (Elo); null = chưa có lượt nào → dùng độ khó tiên nghiệm
  b                real,
  n_attempts       int not null default 0,
  n_correct        int not null default 0,
  terrain          text not null default '',
  explain          jsonb not null default '[]'::jsonb,
  created_at       timestamptz not null default now(),
  unique (template_id, template_version, engine, seed),
  check (answer < cardinality(option_ids) and cardinality(option_ids) = cardinality(misconceptions))
);
create index if not exists scen_items_batch_idx on public.scen_items (batch_id);

create table if not exists public.scen_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles(id) on delete cascade,
  device_id   uuid not null,
  ticket_hash text not null check (ticket_hash ~ '^[0-9a-f]{64}$'),
  total       smallint not null check (total between 1 and 20),
  created_ip  text,
  created_at  timestamptz not null default now(),
  finished_at timestamptz
);
create index if not exists scen_sessions_device_idx on public.scen_sessions (device_id, created_at desc);
create index if not exists scen_sessions_ip_idx on public.scen_sessions (created_ip, created_at desc);

create table if not exists public.scen_plays (
  id           uuid primary key default gen_random_uuid(),
  session_id   uuid not null references public.scen_sessions(id) on delete cascade,
  idx          smallint not null check (idx >= 0),
  item_id      uuid not null references public.scen_items(id) on delete cascade,
  delivered_at timestamptz,
  deadline_at  timestamptz,
  answered_at  timestamptz,
  choice       smallint,
  is_correct   boolean,
  points       int,
  elapsed_ms   int,
  theta_before real,
  theta_after  real,
  unique (session_id, idx)
);
create index if not exists scen_plays_item_idx on public.scen_plays (item_id);

create table if not exists public.scen_learners (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  theta      real not null default 0,
  n          int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.scen_reviews (
  user_id uuid not null references public.profiles(id) on delete cascade,
  code    text not null check (code ~ '^[A-Z0-9_]{2,40}$'),
  box     smallint not null check (box between 1 and 4),
  due     date not null,
  primary key (user_id, code)
);

alter table public.scen_templates enable row level security;
alter table public.scen_batches   enable row level security;
alter table public.scen_items     enable row level security;
alter table public.scen_sessions  enable row level security;
alter table public.scen_plays     enable row level security;
alter table public.scen_learners  enable row level security;
alter table public.scen_reviews   enable row level security;
-- SECURITY: không ai đọc / ghi thẳng qua API; mọi truy cập qua hàm security definer bên dưới
revoke all on public.scen_templates, public.scen_batches, public.scen_items, public.scen_sessions, public.scen_plays,
              public.scen_learners, public.scen_reviews from anon, authenticated;
grant select, insert, update, delete on public.scen_templates, public.scen_batches, public.scen_items, public.scen_sessions,
      public.scen_plays, public.scen_learners, public.scen_reviews to service_role;

-- Điểm xếp hạng: thêm nguồn 'scenario' (câu tình huống biến đổi)
alter table public.quick_score_events drop constraint if exists quick_score_events_source_check;
alter table public.quick_score_events add constraint quick_score_events_source_check check (source in ('solo', 'room', 'scenario'));

-- ---------------------------------------------------------------------
-- 2. Học thích ứng (khớp learning.ts)
-- ---------------------------------------------------------------------
create or replace function public.scen_k(p_n int)
returns double precision language sql immutable set search_path = '' as $$
  select 0.05 + 0.35 / (1 + greatest(p_n, 0) / 15.0);
$$;

create or replace function public.scen_p(p_theta double precision, p_b double precision)
returns double precision language sql immutable set search_path = '' as $$
  select 1 / (1 + exp(-(p_theta - p_b)));
$$;

-- Hộp Leitner kế tiếp: sai → 1; đúng → lên một hộp (tối đa 4). Số ngày ôn theo hộp: 1, 3, 7, 14.
create or replace function public.scen_leitner_days(p_box int)
returns int language sql immutable set search_path = '' as $$
  select (array[1, 3, 7, 14])[greatest(1, least(4, p_box))];
$$;

-- ---------------------------------------------------------------------
-- 3. Quản trị: đăng ký mẫu, kiểm định, duyệt
-- ---------------------------------------------------------------------
create or replace function public.admin_scen_overview()
returns jsonb language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return jsonb_build_object(
    'can_bank', public.has_admin_perm('contest_bank'),
    'can_review', public.has_admin_perm('contest_review'),
    'min_success_pct', public.app_setting_int('scen_min_success_pct', 99),
    'min_seeds', public.app_setting_int('scen_min_validation_seeds', 1000),
    'review_sample', public.app_setting_int('scen_review_sample', 10),
    'templates', coalesce((select jsonb_agg(jsonb_build_object(
        'id', t.id, 'version', t.version, 'content_hash', t.content_hash, 'engine', t.engine, 'title', t.title,
        'basis_type', t.basis_type, 'provisions', t.provisions, 'status', t.status, 'validation', t.validation,
        'validated_at', t.validated_at, 'approved_at', t.approved_at,
        'legal_problems', public.legal_codes_problems(to_jsonb(t.provisions), t.basis_type, t.texts)) order by t.id, t.version)
      from public.scen_templates t), '[]'::jsonb),
    'batches', coalesce((select jsonb_agg(jsonb_build_object(
        'id', b.id, 'template_id', b.template_id, 'template_version', b.template_version, 'engine', b.engine,
        'n_items', b.n_items, 'status', b.status, 'review', b.review, 'created_at', b.created_at, 'reviewed_at', b.reviewed_at,
        'plays', (select count(*) from public.scen_plays p join public.scen_items i on i.id = p.item_id where i.batch_id = b.id))
        order by b.created_at desc) from public.scen_batches b), '[]'::jsonb));
end $$;

-- Đăng ký / cập nhật bản ghi duyệt của một phiên bản mẫu (nội dung lấy từ mã nguồn trang quản trị)
create or replace function public.admin_scen_template_register(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_id text := p ->> 'id';
  v_ver int := (p ->> 'version')::int;
  v_hash text := p ->> 'content_hash';
  v_old public.scen_templates;
begin
  perform public.contest_require(array['contest_bank']);
  if v_id is null or v_ver is null or v_hash is null or v_hash !~ '^[0-9a-f]{32}$'
     or jsonb_typeof(p -> 'provisions') <> 'array' or jsonb_typeof(p -> 'texts') <> 'array' or jsonb_typeof(p -> 'misconceptions') <> 'array' then
    raise exception 'scen_invalid' using errcode = '22023';
  end if;
  select * into v_old from public.scen_templates t where t.id = v_id and t.version = v_ver;
  if v_old.id is not null and v_old.content_hash = v_hash then
    return jsonb_build_object('changed', false);
  end if;
  -- SECURITY: mẫu đã duyệt bị khoá nội dung – sửa mẫu phải tăng phiên bản
  if v_old.id is not null and v_old.status = 'approved' then
    raise exception 'scen_template_locked' using errcode = '22023';
  end if;
  insert into public.scen_templates (id, version, content_hash, engine, title, basis_type, provisions, texts, misconceptions)
  values (v_id, v_ver, v_hash, (p ->> 'engine')::smallint, p ->> 'title', p ->> 'basis_type',
          array(select jsonb_array_elements_text(p -> 'provisions')), array(select jsonb_array_elements_text(p -> 'texts')),
          array(select jsonb_array_elements_text(p -> 'misconceptions')))
  on conflict (id, version) do update set
    content_hash = excluded.content_hash, engine = excluded.engine, title = excluded.title, basis_type = excluded.basis_type,
    provisions = excluded.provisions, texts = excluded.texts, misconceptions = excluded.misconceptions,
    validation = null, validated_at = null, validated_by = null, status = 'draft', updated_at = now();
  perform public.admin_log('scen.template_register', null, jsonb_build_object('id', v_id, 'version', v_ver, 'hash', v_hash));
  return jsonb_build_object('changed', true);
end $$;

-- Lưu báo cáo kiểm định (A8) – phải đúng nội dung mẫu đang đăng ký (mã băm) và đúng engine
create or replace function public.admin_scen_template_validation(p_id text, p_version int, p_report jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v public.scen_templates;
begin
  perform public.contest_require(array['contest_bank']);
  select * into v from public.scen_templates t where t.id = p_id and t.version = p_version;
  if v.id is null then raise exception 'scen_not_found' using errcode = 'P0002'; end if;
  if jsonb_typeof(p_report) <> 'object' or p_report ->> 'contentHash' is distinct from v.content_hash
     or (p_report ->> 'engine')::int is distinct from v.engine or jsonb_typeof(p_report -> 'successRate') <> 'number'
     or jsonb_typeof(p_report -> 'seeds') <> 'number' or octet_length(p_report::text) > 200000 then
    raise exception 'scen_report_mismatch' using errcode = '22023';
  end if;
  update public.scen_templates set validation = p_report, validated_at = now(), validated_by = (select auth.uid()), updated_at = now()
   where id = p_id and version = p_version;
  perform public.admin_log('scen.template_validation', null,
    jsonb_build_object('id', p_id, 'version', p_version, 'success', p_report -> 'successRate', 'seeds', p_report -> 'seeds'));
end $$;

-- Lý do chưa duyệt được (rỗng = duyệt được)
create or replace function public.scen_template_problems(v public.scen_templates)
returns text[] language plpgsql stable set search_path = '' as $$
declare r text[] := '{}';
begin
  if v.validation is null or v.validation ->> 'contentHash' is distinct from v.content_hash then
    r := r || 'validation_missing'::text;
  else
    if (v.validation ->> 'seeds')::int < public.app_setting_int('scen_min_validation_seeds', 1000) then r := r || 'validation_too_small'::text; end if;
    if (v.validation ->> 'successRate')::numeric * 100 < public.app_setting_int('scen_min_success_pct', 99)
       or coalesce((v.validation ->> 'pass')::boolean, false) is not true then
      r := r || 'validation_failed'::text;
    end if;
  end if;
  if cardinality(v.provisions) = 0 then r := r || 'provisions_missing'::text; end if;
  return r || public.legal_codes_problems(to_jsonb(v.provisions), v.basis_type, v.texts);
end $$;

create or replace function public.admin_scen_template_status(p_id text, p_version int, p_status text)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare v public.scen_templates; v_probs text[];
begin
  perform public.contest_require(array['contest_review']);
  if p_status not in ('draft', 'approved', 'retired') then raise exception 'scen_invalid' using errcode = '22023'; end if;
  select * into v from public.scen_templates t where t.id = p_id and t.version = p_version;
  if v.id is null then raise exception 'scen_not_found' using errcode = 'P0002'; end if;
  if p_status = 'approved' then
    v_probs := public.scen_template_problems(v);
    if cardinality(v_probs) > 0 then
      raise exception 'scen_not_approvable: %', array_to_string(v_probs, ',') using errcode = '22023';
    end if;
  end if;
  update public.scen_templates set status = p_status, updated_at = now(),
         approved_at = case when p_status = 'approved' then now() end,
         approved_by = case when p_status = 'approved' then (select auth.uid()) end
   where id = p_id and version = p_version;
  perform public.admin_log('scen.template_status', null, jsonb_build_object('id', p_id, 'version', p_version, 'status', p_status));
end $$;

-- ---------------------------------------------------------------------
-- 4. Kho câu sinh sẵn: nhập lô, xem mẫu ngẫu nhiên, duyệt lô
-- ---------------------------------------------------------------------
create or replace function public.admin_scen_batch_import(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v public.scen_templates;
  v_batch uuid;
  v_n int;
  it jsonb;
begin
  perform public.contest_require(array['contest_bank']);
  if jsonb_typeof(p) <> 'object' or jsonb_typeof(p -> 'items') <> 'array' or jsonb_array_length(p -> 'items') not between 1 and 2000
     or octet_length(p::text) > 6000000 then
    raise exception 'scen_invalid' using errcode = '22023';
  end if;
  select * into v from public.scen_templates t where t.id = p ->> 'template' and t.version = (p ->> 'version')::int;
  if v.id is null then raise exception 'scen_not_found' using errcode = 'P0002'; end if;
  -- lô phải sinh từ ĐÚNG nội dung mẫu đã đăng ký và đúng engine
  if p ->> 'contentHash' is distinct from v.content_hash or (p ->> 'engine')::int is distinct from v.engine then
    raise exception 'scen_report_mismatch' using errcode = '22023';
  end if;
  for it in select e from jsonb_array_elements(p -> 'items') e loop
    if jsonb_typeof(it) <> 'object' or coalesce(it ->> 'seed', '') !~ '^[0-9]{1,10}$' or (it ->> 'seed')::bigint > 4294967295
       or coalesce(it ->> 'hash', '') !~ '^[0-9a-f]{32}$' or jsonb_typeof(it -> 'answer') <> 'number'
       or jsonb_typeof(it -> 'options') <> 'array' or jsonb_typeof(it -> 'misconceptions') <> 'array'
       or jsonb_array_length(it -> 'options') <> jsonb_array_length(it -> 'misconceptions')
       or (it ->> 'answer')::int not between 0 and jsonb_array_length(it -> 'options') - 1
       or jsonb_typeof(it -> 'difficulty') <> 'number' or (it ->> 'difficulty')::real not between -3 and 3
       or jsonb_typeof(coalesce(it -> 'explain', '[]'::jsonb)) <> 'array' then
      raise exception 'scen_invalid_item' using errcode = '22023';
    end if;
  end loop;
  insert into public.scen_batches (template_id, template_version, content_hash, engine, created_by)
  values (v.id, v.version, v.content_hash, v.engine, (select auth.uid())) returning id into v_batch;
  insert into public.scen_items (batch_id, template_id, template_version, engine, seed, variant_hash, answer, option_ids,
                                 misconceptions, difficulty, terrain, explain)
  select v_batch, v.id, v.version, v.engine, (e ->> 'seed')::bigint, e ->> 'hash', (e ->> 'answer')::smallint,
         array(select jsonb_array_elements_text(e -> 'options')), array(select jsonb_array_elements_text(e -> 'misconceptions')),
         (e ->> 'difficulty')::real, coalesce(e ->> 'terrain', ''), coalesce(e -> 'explain', '[]'::jsonb)
    from jsonb_array_elements(p -> 'items') e
  on conflict (template_id, template_version, engine, seed) do nothing;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    delete from public.scen_batches where id = v_batch;
    return jsonb_build_object('batch_id', null, 'inserted', 0, 'skipped', jsonb_array_length(p -> 'items'));
  end if;
  update public.scen_batches set n_items = v_n where id = v_batch;
  perform public.admin_log('scen.batch_import', v_batch, jsonb_build_object('template', v.id, 'version', v.version, 'items', v_n));
  return jsonb_build_object('batch_id', v_batch, 'inserted', v_n, 'skipped', jsonb_array_length(p -> 'items') - v_n);
end $$;

-- Câu ngẫu nhiên trong lô để người duyệt xem (trang quản trị dựng lại cảnh từ hạt giống)
create or replace function public.admin_scen_batch_sample(p_batch uuid, p_n int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
begin
  perform public.contest_require(array['contest_bank', 'contest_review']);
  return coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'seed', i.seed, 'hash', i.variant_hash, 'answer', i.answer,
                                                       'options', to_jsonb(i.option_ids), 'difficulty', i.difficulty, 'terrain', i.terrain))
                     from (select * from public.scen_items x where x.batch_id = p_batch order by random() limit least(greatest(p_n, 1), 50)) i),
                  '[]'::jsonb);
end $$;

-- Duyệt lô: phải xem đủ số câu ngẫu nhiên và mọi câu đã xem đều đạt; mẫu của lô phải đang được duyệt
create or replace function public.admin_scen_batch_review(p_batch uuid, p_status text, p_review jsonb)
returns void language plpgsql security definer set search_path = '' volatile as $$
declare b public.scen_batches; v_status text;
begin
  perform public.contest_require(array['contest_review']);
  if p_status not in ('approved', 'rejected', 'disabled') then raise exception 'scen_invalid' using errcode = '22023'; end if;
  select * into b from public.scen_batches x where x.id = p_batch;
  if b.id is null then raise exception 'scen_not_found' using errcode = 'P0002'; end if;
  if p_status = 'approved' then
    select t.status into v_status from public.scen_templates t where t.id = b.template_id and t.version = b.template_version;
    if v_status is distinct from 'approved' then raise exception 'scen_template_not_approved' using errcode = '22023'; end if;
    if jsonb_typeof(p_review) <> 'array'
       or jsonb_array_length(p_review) < least(public.app_setting_int('scen_review_sample', 10), b.n_items)
       or exists (select 1 from jsonb_array_elements(p_review) e where coalesce((e ->> 'ok')::boolean, false) is not true)
       or exists (select 1 from jsonb_array_elements(p_review) e
                   where not exists (select 1 from public.scen_items i where i.batch_id = b.id and i.id::text = e ->> 'id')) then
      raise exception 'scen_review_incomplete' using errcode = '22023';
    end if;
  end if;
  update public.scen_batches set status = p_status, review = p_review, reviewed_by = (select auth.uid()), reviewed_at = now()
   where id = p_batch;
  perform public.admin_log('scen.batch_review', p_batch, jsonb_build_object('status', p_status));
end $$;

-- Công khai: phiên bản mẫu đã duyệt (trang luyện tập chỉ sinh câu từ các mẫu này)
create or replace function public.scen_public_templates()
returns jsonb language sql security definer set search_path = '' stable as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'version', t.version, 'content_hash', t.content_hash, 'engine', t.engine)
                            order by t.id), '[]'::jsonb)
    from public.scen_templates t where t.status = 'approved';
$$;

-- ---------------------------------------------------------------------
-- 5. Xếp hạng (CHỈ Edge Function scenario-play gọi – service_role)
-- ---------------------------------------------------------------------
create or replace function public.scen_hash(p text)
returns text language sql immutable set search_path = '' as $$
  select encode(sha256(convert_to('scen|' || coalesce(p, ''), 'UTF8')), 'hex')
$$;

create or replace function public.scen_session_auth(p_session uuid, p_ticket text)
returns public.scen_sessions language plpgsql security definer set search_path = '' stable as $$
declare s public.scen_sessions;
begin
  select * into s from public.scen_sessions where id = p_session and ticket_hash = public.scen_hash(p_ticket);
  if s.id is null then raise exception 'not allowed' using errcode = '42501'; end if;
  return s;
end $$;

-- Mở lượt: giới hạn theo thiết bị (+ IP ngưỡng rộng); chọn câu thích ứng từ kho đã duyệt:
-- câu chứa mã hiểu sai đến hạn ôn trước, rồi độ khó gần θ − 0,85; bỏ biến thể học sinh / thiết bị đã gặp gần đây.
create or replace function public.scen_session_start(p_user uuid, p_device uuid, p_ip text, p_count int, p_engine int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  v_ticket text := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  v_id uuid;
  v_theta double precision := coalesce((select l.theta from public.scen_learners l where l.user_id = p_user), 0);
  v_n int;
begin
  if p_device is null or p_count not in (5, 10) then raise exception 'scen_invalid' using errcode = '22023'; end if;
  if (select count(*) from public.scen_sessions s where s.device_id = p_device and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('scen_sessions_per_device_hour', 30)
     or (p_ip is not null and (select count(*) from public.scen_sessions s where s.created_ip = p_ip and s.created_at > now() - interval '1 hour')
       >= public.app_setting_int('scen_sessions_per_ip_hour', 1500)) then
    raise exception 'scen_rate_limited' using errcode = '22023';
  end if;
  insert into public.scen_sessions (user_id, device_id, ticket_hash, total, created_ip)
  values (p_user, p_device, public.scen_hash(v_ticket), p_count, p_ip) returning id into v_id;
  insert into public.scen_plays (session_id, idx, item_id)
  select v_id, (row_number() over (order by c.rank) - 1)::smallint, c.id
    from (
      select i.id,
             (case when p_user is not null and exists (select 1 from public.scen_reviews r
                     where r.user_id = p_user and r.due <= public.legal_today() and r.code = any (i.misconceptions)) then 0 else 1 end)
             -- SECURITY: chọn ngẫu nhiên an toàn trong vùng độ khó (byte của UUID ngẫu nhiên)
             + abs(coalesce(i.b, i.difficulty) - (v_theta - 0.85)) / 3 + get_byte(uuid_send(gen_random_uuid()), 0) / 400.0 as rank
        from public.scen_items i
        join public.scen_batches b on b.id = i.batch_id and b.status = 'approved'
        join public.scen_templates t on t.id = i.template_id and t.version = i.template_version and t.status = 'approved'
       where i.engine = p_engine
         and not exists (select 1 from public.scen_plays p join public.scen_sessions s on s.id = p.session_id
                          join public.scen_items j on j.id = p.item_id
                          where (s.device_id = p_device or (p_user is not null and s.user_id = p_user))
                            and s.created_at > now() - interval '30 days' and j.variant_hash = i.variant_hash)
       order by 2
       limit p_count) c;
  get diagnostics v_n = row_count;
  if v_n = 0 then
    delete from public.scen_sessions where id = v_id;
    raise exception 'scen_no_questions' using errcode = '22023';
  end if;
  update public.scen_sessions set total = v_n where id = v_id;
  return jsonb_build_object('session_id', v_id, 'ticket', v_ticket, 'total', v_n);
end $$;

-- Lấy câu thứ idx: giao lần đầu thì bắt đầu tính giờ. Phải làm lần lượt (câu trước đã trả lời hoặc hết giờ).
-- Trả về hạt giống + đáp án CHO EDGE FUNCTION (dựng lại cảnh) – không bao giờ đi thẳng tới client.
create or replace function public.scen_session_item(p_session uuid, p_ticket text, p_idx int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  s public.scen_sessions := public.scen_session_auth(p_session, p_ticket);
  p public.scen_plays;
  i public.scen_items;
begin
  select * into p from public.scen_plays x where x.session_id = s.id and x.idx = p_idx;
  if p.id is null then raise exception 'scen_not_found' using errcode = 'P0002'; end if;
  if exists (select 1 from public.scen_plays x where x.session_id = s.id and x.idx < p_idx
              and x.answered_at is null and (x.deadline_at is null or now() <= x.deadline_at)) then
    raise exception 'scen_out_of_order' using errcode = '22023';
  end if;
  if p.delivered_at is null then
    update public.scen_plays set delivered_at = now(),
           deadline_at = now() + make_interval(secs => public.app_setting_int('scen_answer_sec', 45))
     where id = p.id returning * into p;
  end if;
  select * into i from public.scen_items x where x.id = p.item_id;
  return jsonb_build_object('idx', p.idx, 'total', s.total, 'template', i.template_id, 'version', i.template_version,
    'engine', i.engine, 'seed', i.seed, 'hash', i.variant_hash, 'answer', i.answer, 'options', to_jsonb(i.option_ids),
    'misconceptions', to_jsonb(i.misconceptions), 'explain', i.explain, 'delivered_at', p.delivered_at,
    'deadline_at', p.deadline_at, 'answered', p.answered_at is not null, 'choice', p.choice, 'is_correct', p.is_correct,
    'points', p.points, 'server_now', now());
end $$;

-- Chấm: p_answer = đáp án Edge Function DỰNG LẠI từ hạt giống – phải trùng đáp án trong kho (toàn vẹn kho câu).
-- Giờ trả lời tính ở máy chủ; quá giờ (+ ân hạn) = sai. Cập nhật θ, b (Elo), Leitner, điểm xếp hạng.
create or replace function public.scen_session_answer(p_session uuid, p_ticket text, p_idx int, p_choice int, p_answer int)
returns jsonb language plpgsql security definer set search_path = '' volatile as $$
declare
  s public.scen_sessions := public.scen_session_auth(p_session, p_ticket);
  p public.scen_plays;
  i public.scen_items;
  l public.scen_learners;
  v_ok boolean;
  v_el int;
  v_pts int;
  v_b double precision;
  v_prob double precision;
  v_theta double precision;
  v_code text;
  v_box int;
  k int;
begin
  select * into p from public.scen_plays x where x.session_id = s.id and x.idx = p_idx for update;
  if p.id is null or p.delivered_at is null then raise exception 'scen_not_found' using errcode = 'P0002'; end if;
  if p.answered_at is not null then raise exception 'scen_already_answered' using errcode = '22023'; end if;
  select * into i from public.scen_items x where x.id = p.item_id;
  -- SECURITY: đáp án dựng lại từ hạt giống phải trùng kho (sai lệch engine / kho bị sửa → không chấm)
  if p_answer is distinct from i.answer::int then raise exception 'scen_integrity' using errcode = '22023'; end if;
  if p_choice is null or p_choice not between 0 and cardinality(i.option_ids) - 1 then raise exception 'scen_invalid' using errcode = '22023'; end if;
  v_el := greatest(0, (extract(epoch from (now() - p.delivered_at)) * 1000)::int);
  v_ok := p_choice = i.answer and now() <= p.deadline_at + public.contest_grace();
  v_pts := public.contest_speed_points(v_ok, public.app_setting_int('scen_points_max', 1000), public.app_setting_int('scen_points_min', 500),
                                       public.app_setting_int('scen_answer_sec', 45), v_el);
  v_b := coalesce(i.b, i.difficulty);
  if s.user_id is not null then
    insert into public.scen_learners (user_id) values (s.user_id) on conflict (user_id) do nothing;
    select * into l from public.scen_learners x where x.user_id = s.user_id for update;
    v_prob := public.scen_p(l.theta, v_b);
    v_theta := l.theta + public.scen_k(l.n) * ((case when v_ok then 1 else 0 end) - v_prob);
    update public.scen_learners set theta = v_theta, n = n + 1, updated_at = now() where user_id = s.user_id;
    -- Leitner: chọn lựa chọn sai mang mã hiểu sai → hộp 1; trả lời đúng → các mã của câu này lên một hộp
    if not v_ok then
      v_code := nullif(i.misconceptions[p_choice + 1], '');
      if v_code is not null then
        insert into public.scen_reviews (user_id, code, box, due) values (s.user_id, v_code, 1, public.legal_today() + 1)
        on conflict (user_id, code) do update set box = 1, due = public.legal_today() + 1;
      end if;
    else
      for k in 1 .. cardinality(i.misconceptions) loop
        v_code := nullif(i.misconceptions[k], '');
        if v_code is null then continue; end if;
        select r.box into v_box from public.scen_reviews r where r.user_id = s.user_id and r.code = v_code;
        if v_box is not null then
          update public.scen_reviews set box = least(4, v_box + 1), due = public.legal_today() + public.scen_leitner_days(least(4, v_box + 1))
           where user_id = s.user_id and code = v_code;
        end if;
      end loop;
    end if;
  else
    v_prob := public.scen_p(0, v_b);
  end if;
  update public.scen_items set n_attempts = n_attempts + 1, n_correct = n_correct + (case when v_ok then 1 else 0 end),
         b = v_b - public.scen_k(n_attempts) * ((case when v_ok then 1 else 0 end) - v_prob)
   where id = i.id;
  update public.scen_plays set answered_at = now(), choice = p_choice, is_correct = v_ok, points = v_pts, elapsed_ms = v_el,
         theta_before = l.theta, theta_after = v_theta
   where id = p.id;
  perform public.quick_record_score(s.user_id, 'scenario', s.id, i.id, 'scenario', v_ok, v_pts);
  if not exists (select 1 from public.scen_plays x where x.session_id = s.id and x.answered_at is null and x.id <> p.id) then
    update public.scen_sessions set finished_at = now() where id = s.id;
  end if;
  return jsonb_build_object('is_correct', v_ok, 'answer', i.answer, 'points', v_pts, 'elapsed_ms', v_el,
    'theta', v_theta, 'saved', public.quick_saved_points(s.user_id, s.id));
end $$;

-- ---------------------------------------------------------------------
-- 6. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function
  public.scen_k(int), public.scen_p(double precision, double precision), public.scen_leitner_days(int),
  public.admin_scen_overview(), public.admin_scen_template_register(jsonb), public.admin_scen_template_validation(text, int, jsonb),
  public.scen_template_problems(public.scen_templates), public.admin_scen_template_status(text, int, text),
  public.admin_scen_batch_import(jsonb), public.admin_scen_batch_sample(uuid, int), public.admin_scen_batch_review(uuid, text, jsonb),
  public.scen_public_templates(), public.scen_hash(text), public.scen_session_auth(uuid, text),
  public.scen_session_start(uuid, uuid, text, int, int), public.scen_session_item(uuid, text, int),
  public.scen_session_answer(uuid, text, int, int, int)
  from public, anon, authenticated;

grant execute on function public.admin_scen_overview()                              to authenticated;
grant execute on function public.admin_scen_template_register(jsonb)                to authenticated;
grant execute on function public.admin_scen_template_validation(text, int, jsonb)   to authenticated;
grant execute on function public.admin_scen_template_status(text, int, text)        to authenticated;
grant execute on function public.admin_scen_batch_import(jsonb)                     to authenticated;
grant execute on function public.admin_scen_batch_sample(uuid, int)                 to authenticated;
grant execute on function public.admin_scen_batch_review(uuid, text, jsonb)         to authenticated;
grant execute on function public.scen_public_templates()                            to anon, authenticated;
-- SECURITY: phiên xếp hạng chỉ Edge Function (service_role) gọi được
grant execute on function public.scen_session_start(uuid, uuid, text, int, int)     to service_role;
grant execute on function public.scen_session_item(uuid, text, int)                 to service_role;
grant execute on function public.scen_session_answer(uuid, text, int, int, int)     to service_role;
grant execute on function public.scen_session_auth(uuid, text)                      to service_role;

commit;
