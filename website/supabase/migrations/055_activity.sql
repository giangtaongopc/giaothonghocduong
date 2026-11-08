-- =====================================================================
-- 055 – PHÂN HỆ "HOẠT ĐỘNG" GĐ1 (đặc tả người dùng 08/11/2026; khảo sát GĐ0: docs/hoat-dong-gd0-khao-sat.md;
-- sơ đồ bảng: docs/hoat-dong-schema.md)
--   Thư viện ảnh / video, album, bài viết theo khối (có lịch sử sửa), banner, nhãn, biểu cảm, bình luận, bài gửi
--   "Điểm nguy hiểm quanh trường em", bình chọn tháng, giấy đồng ý chụp & đăng ảnh, yêu cầu gỡ, báo cáo vi phạm.
--   Nhật ký kiểm duyệt dùng lại bảng admin_actions (hành động "activity.*").
--
-- SECURITY:
--   * Mọi bảng bật RLS, KHÔNG có policy và KHÔNG cấp quyền cho anon / authenticated: client không đọc / ghi bảng trực
--     tiếp. Đọc nội dung công khai qua hàm security definer (chỉ trả cột an toàn, chỉ nội dung đã đăng); ghi qua hàm có
--     kiểm quyền hoặc Edge Function activity-media (service role).
--   * Không cột nào ở đây chứa email / họ tên thật / năm sinh của học sinh. Riêng yêu cầu gỡ có tên + email người
--     yêu cầu (người ngoài) – chỉ quản trị có quyền "activity" xem.
--   * Ảnh (Supabase Storage, mục 7b): bản công khai (đã xoá EXIF/GPS, đã làm mờ mặt nếu có) và bản gốc riêng tư (chỉ
--     quản trị xem qua link ký).
--   * Giấy đồng ý chụp & đăng ảnh theo Luật BVDLCN 91/2025/QH15: Đ9 (đồng ý theo từng mục đích, kiểm chứng được),
--     Đ10 (rút lại), Đ16 (công khai cần đồng ý), Đ24 k2 (trẻ em từ đủ 07 tuổi: đồng ý của trẻ VÀ người đại diện theo
--     pháp luật); NĐ 356/2025/NĐ-CP Đ6 (phải kiểm chứng được ai đồng ý, lúc nào, nội dung gì; lưu trữ sự đồng ý).
--     Rút lại đồng ý → album / ảnh gắn với giấy đó tự ẩn (trigger).
-- Chạy SAU 054. Chạy lại nhiều lần được.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- 1. Quyền con "activity" + cờ tài khoản thử nghiệm
-- ---------------------------------------------------------------------
alter table public.admin_permissions drop constraint if exists admin_permissions_perms_check;
alter table public.admin_permissions add constraint admin_permissions_perms_check
  check (perms <@ array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
                        'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal', 'activity']);

create or replace function public.admin_perm_list()
returns text[] language sql immutable set search_path = '' as $$
  select array['overview', 'schools_view', 'schools_edit', 'teachers', 'students', 'scores', 'export',
               'contest_bank', 'contest_review', 'audit_log', 'users', 'stats', 'skins', 'legal', 'activity'];
$$;

-- Tài khoản thử nghiệm (học sinh ảo để thử) – không tính vào con số công khai
alter table public.profiles add column if not exists is_test boolean not null default false;

-- ---------------------------------------------------------------------
-- 2. Bảng
-- ---------------------------------------------------------------------
-- Giấy đồng ý chụp & đăng ảnh hoạt động (theo trường + sự kiện). Hợp lệ khi: có đồng ý của phụ huynh (người đại diện
-- theo pháp luật) VÀ của học sinh (Đ24 k2 Luật 91/2025), chưa rút lại, chưa hết hạn.
create table if not exists public.activity_consents (
  id              uuid primary key default gen_random_uuid(),
  school_id       uuid not null references public.schools(id) on delete restrict,
  contest_room_id uuid references public.contest_rooms(id) on delete set null,
  event_name      text not null check (public.contest_plain_ok(event_name, 3, 160)),
  -- mục đích ghi trên giấy (Đ9 Luật 91: đồng ý cho từng mục đích)
  purpose         text not null check (public.contest_prose_ok(purpose, 10, 1000)),
  method          text not null check (method in ('paper_signed', 'online')),
  guardian_consent boolean not null default false,
  child_consent    boolean not null default false,
  proof_media_id  uuid,                                   -- ảnh / bản quét giấy đồng ý (riêng tư) – khoá ngoại thêm ở dưới
  granted_on      date not null,
  valid_until     date,
  revoked_at      timestamptz,
  revoked_reason  text check (revoked_reason is null or public.contest_plain_ok(revoked_reason, 3, 300)),
  note            text check (note is null or public.contest_prose_ok(note, 1, 1000)),
  created_by      uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (valid_until is null or valid_until >= granted_on)
);

-- Thư viện media (ảnh tải lên kho Supabase Storage / video nhúng). keys = đường dẫn bản công khai {sm, md, lg} (webp)
-- original_key = bản gốc riêng tư (đã mã hoá lại, không còn EXIF).
create table if not exists public.activity_media (
  id              uuid primary key default gen_random_uuid(),
  kind            text not null check (kind in ('image', 'video', 'embed')),
  source          text not null check (source in ('staff', 'student', 'sample')),
  status          text not null default 'processing' check (status in ('processing', 'ready', 'hidden', 'removed')),
  uploaded_by     uuid references public.profiles(id) on delete set null,
  school_id       uuid references public.schools(id) on delete set null,
  mime            text check (mime is null or mime in ('image/webp', 'image/jpeg', 'image/png', 'video/mp4', 'video/webm')),
  bytes           int check (bytes is null or bytes between 1 and 104857600),
  width           int check (width is null or width between 1 and 8192),
  height          int check (height is null or height between 1 and 8192),
  duration_ms     int check (duration_ms is null or duration_ms between 1 and 3600000),
  blurhash        text check (blurhash is null or blurhash ~ '^[0-9A-Za-z#$%*+,.:;=?@\[\]^_{|}~-]{6,100}$'),
  -- mô tả ảnh cho người khiếm thị / khi ảnh không tải được – BẮT BUỘC khi ảnh sẵn sàng đăng
  alt             text check (alt is null or public.contest_plain_ok(alt, 10, 300)),
  caption         text check (caption is null or public.contest_plain_ok(caption, 1, 300)),
  keys            jsonb not null default '{}'::jsonb check (jsonb_typeof(keys) = 'object'),
  original_key    text check (original_key is null or original_key ~ '^activity/orig/[0-9]{4}/[0-9a-f-]{36}\.(webp|jpg|png|mp4|webm)$'),
  -- video nhúng: chỉ YouTube (kiểm thêm ở hàm lưu); lưu mã video, không lưu mã nhúng tuỳ ý
  embed_provider  text check (embed_provider is null or embed_provider = 'youtube'),
  embed_id        text check (embed_id is null or embed_id ~ '^[A-Za-z0-9_-]{11}$'),
  poster_id       uuid references public.activity_media(id) on delete set null,
  sha256          text check (sha256 is null or sha256 ~ '^[0-9a-f]{64}$'),
  -- quyền riêng tư
  has_people      boolean not null default false,          -- ảnh có học sinh / người → phải gắn giấy đồng ý khi đăng
  faces_blurred   boolean not null default false,
  exif_stripped   boolean not null default false,          -- máy chủ đã làm sạch (Edge Function activity-media)
  consent_id      uuid references public.activity_consents(id) on delete set null,
  -- nguồn ảnh (bắt buộc với ảnh minh hoạ lấy từ mạng: tên tác giả, trang gốc, giấy phép)
  credit_author   text check (credit_author is null or public.contest_plain_ok(credit_author, 2, 120)),
  credit_source   text check (credit_source is null or (credit_source ~ '^https://[^[:space:]<>"]+$' and char_length(credit_source) <= 500)),
  credit_license  text check (credit_license is null or public.contest_plain_ok(credit_license, 2, 80)),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint activity_media_kind_mime check (
    mime is null or (kind = 'image' and mime like 'image/%') or (kind = 'video' and mime like 'video/%')),
  constraint activity_media_embed check ((kind = 'embed') = (embed_id is not null and embed_provider is not null)),
  -- ảnh sẵn sàng: đủ 3 cỡ công khai, có blurhash, kích thước, mô tả, đã làm sạch
  constraint activity_media_ready_image check (
    kind <> 'image' or status not in ('ready', 'hidden')
    or (keys ? 'sm' and keys ? 'md' and keys ? 'lg' and blurhash is not null and width is not null and height is not null
        and alt is not null and exif_stripped)),
  -- ảnh minh hoạ từ mạng phải ghi đủ nguồn
  constraint activity_media_sample_credit check (
    source <> 'sample' or (credit_author is not null and credit_source is not null and credit_license is not null))
);
alter table public.activity_consents drop constraint if exists activity_consents_proof_fk;
alter table public.activity_consents add constraint activity_consents_proof_fk
  foreign key (proof_media_id) references public.activity_media(id) on delete set null;

create table if not exists public.activity_albums (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 90),
  title           text not null check (public.contest_plain_ok(title, 3, 160)),
  summary         text check (summary is null or public.contest_prose_ok(summary, 1, 1000)),
  event_date      date,
  school_id       uuid references public.schools(id) on delete set null,
  contest_room_id uuid references public.contest_rooms(id) on delete set null,
  show_school     boolean not null default false,          -- hiện tên trường công khai?
  cover_id        uuid references public.activity_media(id) on delete set null,
  consent_id      uuid references public.activity_consents(id) on delete set null,
  status          text not null default 'draft' check (status in ('draft', 'pending', 'published', 'archived')),
  reject_reason   text check (reject_reason is null or public.contest_plain_ok(reject_reason, 3, 300)),
  published_at    timestamptz,
  created_by      uuid references public.profiles(id) on delete set null,
  updated_by      uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table if not exists public.activity_album_items (
  album_id   uuid not null references public.activity_albums(id) on delete cascade,
  media_id   uuid not null references public.activity_media(id) on delete restrict,
  ord        smallint not null default 0 check (ord between 0 and 999),
  caption    text check (caption is null or public.contest_plain_ok(caption, 1, 300)),
  primary key (album_id, media_id)
);

-- Bài viết: thân bài là mảng KHỐI (đoạn văn, tiêu đề phụ, ảnh, cụm ảnh, video, trích dẫn, câu hỏi nhanh, nút dẫn) –
-- kiểm cấu trúc ở hàm lưu (GĐ2), ở đây chặn kích thước.
create table if not exists public.activity_posts (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 90),
  title           text not null check (public.contest_plain_ok(title, 3, 160)),
  summary         text check (summary is null or public.contest_prose_ok(summary, 1, 500)),
  cover_id        uuid references public.activity_media(id) on delete set null,
  blocks          jsonb not null default '[]'::jsonb check (jsonb_typeof(blocks) = 'array' and pg_column_size(blocks) <= 200000),
  author_id       uuid references public.profiles(id) on delete set null,
  school_id       uuid references public.schools(id) on delete set null,
  show_school     boolean not null default false,
  comment_mode    text not null default 'preset' check (comment_mode in ('preset', 'moderated', 'off')),
  status          text not null default 'draft' check (status in ('draft', 'pending', 'scheduled', 'published', 'archived')),
  reject_reason   text check (reject_reason is null or public.contest_plain_ok(reject_reason, 3, 300)),
  publish_at      timestamptz,                             -- hẹn giờ đăng
  published_at    timestamptz,
  reading_min     smallint check (reading_min is null or reading_min between 1 and 120),
  seo_title       text check (seo_title is null or public.contest_plain_ok(seo_title, 3, 70)),
  seo_description text check (seo_description is null or public.contest_plain_ok(seo_description, 10, 170)),
  share_image_id  uuid references public.activity_media(id) on delete set null,
  version         int not null default 1,
  created_by      uuid references public.profiles(id) on delete set null,
  updated_by      uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (status <> 'scheduled' or publish_at is not null)
);

-- Lịch sử sửa bài (mỗi lần lưu một bản) – xem lại / khôi phục bản cũ
create table if not exists public.activity_post_revisions (
  id         bigint generated always as identity primary key,
  post_id    uuid not null references public.activity_posts(id) on delete cascade,
  version    int not null,
  title      text not null,
  summary    text,
  cover_id   uuid,
  blocks     jsonb not null,
  edited_by  uuid references public.profiles(id) on delete set null,
  edited_at  timestamptz not null default now(),
  note       text check (note is null or public.contest_plain_ok(note, 1, 200)),
  unique (post_id, version)
);

-- Ảnh nào đang dùng trong bài nào (khi có yêu cầu gỡ ảnh biết phải sửa bài nào)
create table if not exists public.activity_post_media (
  post_id  uuid not null references public.activity_posts(id) on delete cascade,
  media_id uuid not null references public.activity_media(id) on delete restrict,
  primary key (post_id, media_id)
);

create table if not exists public.activity_banners (
  id               uuid primary key default gen_random_uuid(),
  title            text not null check (public.contest_plain_ok(title, 3, 120)),
  subtitle         text check (subtitle is null or public.contest_plain_ok(subtitle, 1, 200)),
  image_desktop_id uuid references public.activity_media(id) on delete set null,
  image_mobile_id  uuid references public.activity_media(id) on delete set null,
  cta_label        text check (cta_label is null or public.contest_plain_ok(cta_label, 2, 40)),
  -- đường dẫn nội bộ "/..." hoặc https tới tên miền trong danh sách cho phép (app_settings.activity_banner_domains – kiểm ở hàm lưu)
  cta_href         text check (cta_href is null or ((cta_href ~ '^/[A-Za-z0-9/_.#?=&-]*$' or cta_href ~ '^https://[^[:space:]<>"]+$') and char_length(cta_href) <= 500)),
  placement        text not null check (placement in ('home', 'activity')),
  starts_at        timestamptz,
  ends_at          timestamptz,
  priority         smallint not null default 0 check (priority between -100 and 100),
  status           text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_by       uuid references public.profiles(id) on delete set null,
  updated_by       uuid references public.profiles(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at),
  check ((cta_label is null) = (cta_href is null))
);

create table if not exists public.activity_tags (
  slug       text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 40),
  label      text not null check (public.contest_plain_ok(label, 2, 60)),
  sort_order smallint not null default 0
);

create table if not exists public.activity_content_tags (
  content_type text not null check (content_type in ('album', 'post', 'submission')),
  content_id   uuid not null,
  tag          text not null references public.activity_tags(slug) on update cascade on delete cascade,
  primary key (content_type, content_id, tag)
);

-- Bài gửi của học sinh "Điểm nguy hiểm quanh trường em": chỉ khu vực chung (tỉnh + xã/phường), KHÔNG lưu toạ độ
create table if not exists public.activity_submissions (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  title         text not null check (public.contest_plain_ok(title, 3, 120)),
  description   text not null check (public.contest_prose_ok(description, 10, 1500)),
  province_id   smallint not null references public.provinces(id),
  ward_id       integer references public.wards(id),
  school_id     uuid references public.schools(id) on delete set null,
  show_school   boolean not null default false,              -- em cho phép hiện tên trường?
  status        text not null default 'pending' check (status in ('pending', 'published', 'rejected', 'removed')),
  reject_reason text check (reject_reason is null or public.contest_plain_ok(reject_reason, 3, 300)),
  reviewed_by   uuid references public.profiles(id) on delete set null,
  reviewed_at   timestamptz,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.activity_submission_media (
  submission_id uuid not null references public.activity_submissions(id) on delete cascade,
  media_id      uuid not null references public.activity_media(id) on delete restrict,
  ord           smallint not null default 0 check (ord between 0 and 9),
  primary key (submission_id, media_id)
);

-- Biểu cảm: mỗi người một biểu cảm cho mỗi nội dung (đổi được)
create table if not exists public.activity_reactions (
  user_id      uuid not null references public.profiles(id) on delete cascade,
  content_type text not null check (content_type in ('album', 'post', 'media', 'submission')),
  content_id   uuid not null,
  kind         text not null check (kind in ('like', 'clap', 'helmet', 'wow')),
  created_at   timestamptz not null default now(),
  primary key (user_id, content_type, content_id)
);

create table if not exists public.activity_comment_presets (
  id      text primary key check (id ~ '^[a-z0-9-]{2,40}$'),
  body    text not null check (public.contest_plain_ok(body, 2, 120)),
  active  boolean not null default true,
  sort    smallint not null default 0
);

create table if not exists public.activity_comments (
  id           uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('album', 'post', 'submission')),
  content_id   uuid not null,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  mode         text not null check (mode in ('preset', 'free')),
  preset_id    text references public.activity_comment_presets(id) on delete restrict,
  body         text check (body is null or public.contest_prose_ok(body, 2, 500)),
  parent_id    uuid references public.activity_comments(id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending', 'visible', 'hidden')),
  moderated_by uuid references public.profiles(id) on delete set null,
  moderated_at timestamptz,
  created_at   timestamptz not null default now(),
  check ((mode = 'preset') = (preset_id is not null and body is null)),
  check (mode <> 'free' or body is not null)
);

-- Bình chọn tháng: 1 phiếu / hạng mục / tháng / tài khoản
create table if not exists public.activity_votes (
  category     text not null check (category in ('best_photo', 'best_submission')),
  month        date not null check (extract(day from month) = 1),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  content_type text not null check (content_type in ('media', 'submission')),
  content_id   uuid not null,
  created_at   timestamptz not null default now(),
  primary key (category, month, user_id)
);

-- Yêu cầu gỡ ảnh (form công khai): tên + email liên hệ CHỈ quản trị xem
create table if not exists public.activity_takedowns (
  id              uuid primary key default gen_random_uuid(),
  content_type    text not null check (content_type in ('album', 'post', 'media', 'submission', 'banner')),
  content_id      uuid,
  content_url     text check (content_url is null or char_length(content_url) <= 500),
  requester_name  text not null check (public.contest_plain_ok(requester_name, 2, 80)),
  requester_email text not null check (char_length(requester_email) between 6 and 254 and requester_email ~ '^[^@\s<>"]+@[^@\s<>"]+\.[^@\s<>"]+$'),
  relation        text check (relation is null or relation in ('self', 'parent', 'school', 'other')),
  reason          text not null check (public.contest_prose_ok(reason, 10, 1500)),
  status          text not null default 'new' check (status in ('new', 'removed', 'rejected')),
  handled_by      uuid references public.profiles(id) on delete set null,
  handled_note    text check (handled_note is null or public.contest_plain_ok(handled_note, 3, 500)),
  ip_hash         text check (ip_hash is null or ip_hash ~ '^[0-9a-f]{64}$'),
  created_at      timestamptz not null default now(),
  handled_at      timestamptz
);

create table if not exists public.activity_reports (
  id           uuid primary key default gen_random_uuid(),
  reporter_id  uuid not null references public.profiles(id) on delete cascade,
  content_type text not null check (content_type in ('comment', 'submission', 'post', 'album', 'media')),
  content_id   uuid not null,
  reason       text not null check (reason in ('rude', 'personal_info', 'face_or_plate', 'spam', 'other')),
  note         text check (note is null or public.contest_plain_ok(note, 1, 300)),
  status       text not null default 'open' check (status in ('open', 'dismissed', 'actioned')),
  handled_by   uuid references public.profiles(id) on delete set null,
  handled_at   timestamptz,
  created_at   timestamptz not null default now(),
  unique (reporter_id, content_type, content_id)
);

-- ---------------------------------------------------------------------
-- 3. Chỉ mục (lọc theo trạng thái / thời gian / trường)
-- ---------------------------------------------------------------------
create index if not exists activity_media_status_idx      on public.activity_media (status, created_at desc);
create index if not exists activity_media_uploader_idx    on public.activity_media (uploaded_by, created_at desc);
create index if not exists activity_media_consent_idx     on public.activity_media (consent_id) where consent_id is not null;
create index if not exists activity_albums_feed_idx       on public.activity_albums (status, published_at desc);
create index if not exists activity_albums_school_idx     on public.activity_albums (school_id, status);
create index if not exists activity_albums_consent_idx    on public.activity_albums (consent_id) where consent_id is not null;
create index if not exists activity_album_items_media_idx on public.activity_album_items (media_id);
create index if not exists activity_posts_feed_idx        on public.activity_posts (status, published_at desc);
create index if not exists activity_posts_school_idx      on public.activity_posts (school_id, status);
create index if not exists activity_posts_scheduled_idx   on public.activity_posts (publish_at) where status = 'scheduled';
create index if not exists activity_post_media_media_idx  on public.activity_post_media (media_id);
create index if not exists activity_banners_live_idx      on public.activity_banners (placement, status, priority desc);
create index if not exists activity_content_tags_tag_idx  on public.activity_content_tags (tag, content_type);
create index if not exists activity_submissions_feed_idx  on public.activity_submissions (status, published_at desc);
create index if not exists activity_submissions_user_idx  on public.activity_submissions (user_id, created_at desc);
create index if not exists activity_submissions_school_idx on public.activity_submissions (school_id, status);
create index if not exists activity_reactions_content_idx on public.activity_reactions (content_type, content_id);
create index if not exists activity_comments_content_idx  on public.activity_comments (content_type, content_id, status, created_at);
create index if not exists activity_comments_queue_idx    on public.activity_comments (status, created_at) where status = 'pending';
create index if not exists activity_votes_content_idx     on public.activity_votes (category, month, content_id);
create index if not exists activity_takedowns_status_idx  on public.activity_takedowns (status, created_at);
create index if not exists activity_reports_status_idx    on public.activity_reports (status, created_at);

-- ---------------------------------------------------------------------
-- 4. RLS + quyền: bật RLS, không policy, không cấp cho client
-- ---------------------------------------------------------------------
alter table public.activity_consents         enable row level security;
alter table public.activity_media            enable row level security;
alter table public.activity_albums           enable row level security;
alter table public.activity_album_items      enable row level security;
alter table public.activity_posts            enable row level security;
alter table public.activity_post_revisions   enable row level security;
alter table public.activity_post_media       enable row level security;
alter table public.activity_banners          enable row level security;
alter table public.activity_tags             enable row level security;
alter table public.activity_content_tags     enable row level security;
alter table public.activity_submissions      enable row level security;
alter table public.activity_submission_media enable row level security;
alter table public.activity_reactions        enable row level security;
alter table public.activity_comment_presets  enable row level security;
alter table public.activity_comments         enable row level security;
alter table public.activity_votes            enable row level security;
alter table public.activity_takedowns        enable row level security;
alter table public.activity_reports          enable row level security;

revoke all on public.activity_consents, public.activity_media, public.activity_albums, public.activity_album_items, public.activity_posts, public.activity_post_revisions,
  public.activity_post_media, public.activity_banners, public.activity_tags, public.activity_content_tags, public.activity_submissions, public.activity_submission_media,
  public.activity_reactions, public.activity_comment_presets, public.activity_comments, public.activity_votes, public.activity_takedowns, public.activity_reports from anon, authenticated;
-- Edge Function activity-media dùng service role (từ 30/10/2026 bảng mới phải cấp quyền rõ ràng)
grant select, insert, update, delete on public.activity_consents, public.activity_media, public.activity_albums, public.activity_album_items, public.activity_posts, public.activity_post_revisions,
  public.activity_post_media, public.activity_banners, public.activity_tags, public.activity_content_tags, public.activity_submissions, public.activity_submission_media,
  public.activity_reactions, public.activity_comment_presets, public.activity_comments, public.activity_votes, public.activity_takedowns, public.activity_reports to service_role;
grant usage on sequence public.activity_post_revisions_id_seq to service_role;

-- ---------------------------------------------------------------------
-- 5. Hàm kiểm quyền
-- ---------------------------------------------------------------------
-- Quản trị phân hệ: admin có quyền "activity" (hoặc super_admin) VÀ đã đăng nhập 2 lớp – như mọi quyền quản trị khác
-- SECURITY: giấy đồng ý, yêu cầu gỡ có thông tin cá nhân → bắt buộc 2 lớp
create or replace function public.activity_is_manager()
returns boolean language sql security definer set search_path = '' stable as $$
  select public.has_admin_perm('activity') and public.session_is_aal2();
$$;

-- Trường của giáo viên đang đăng nhập (giáo viên chỉ làm việc với nội dung trường mình); null nếu không phải giáo viên
create or replace function public.activity_teacher_school()
returns uuid language sql security definer set search_path = '' stable as $$
  select p.school_id from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'teacher' and p.archived_at is null and p.locked_at is null and p.school_id is not null;
$$;

-- Được tải ảnh / soạn album, bài viết (quản trị, hoặc giáo viên có trường)
create or replace function public.activity_can_author()
returns boolean language sql security definer set search_path = '' stable as $$
  select public.activity_is_manager() or public.activity_teacher_school() is not null;
$$;

-- Giấy đồng ý còn hiệu lực: đủ đồng ý của phụ huynh + học sinh, chưa rút lại, chưa hết hạn
create or replace function public.activity_consent_valid(p_id uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.activity_consents c
    where c.id = p_id and c.guardian_consent and c.child_consent and c.revoked_at is null
      and (c.valid_until is null or c.valid_until >= (now() at time zone 'Asia/Ho_Chi_Minh')::date));
$$;

-- Media được xem công khai: đã sẵn sàng VÀ đang nằm trong nội dung đã đăng (album / bài viết / banner / bài gửi), hoặc
-- là ảnh minh hoạ (nguồn mạng, đã ghi nguồn). Ảnh có người phải có giấy đồng ý còn hiệu lực.
create or replace function public.activity_media_public(p_id uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.activity_media m
    where m.id = p_id and m.status = 'ready'
      and (not m.has_people or (m.consent_id is not null and public.activity_consent_valid(m.consent_id)))
      and (
        m.source = 'sample'
        or exists (select 1 from public.activity_album_items i join public.activity_albums a on a.id = i.album_id
                   where i.media_id = m.id and a.status = 'published')
        or exists (select 1 from public.activity_albums a where a.cover_id = m.id and a.status = 'published')
        or exists (select 1 from public.activity_post_media pm join public.activity_posts p on p.id = pm.post_id
                   where pm.media_id = m.id and p.status = 'published')
        or exists (select 1 from public.activity_posts p where (p.cover_id = m.id or p.share_image_id = m.id) and p.status = 'published')
        or exists (select 1 from public.activity_banners b
                   where (b.image_desktop_id = m.id or b.image_mobile_id = m.id) and b.status = 'published')
        or exists (select 1 from public.activity_submission_media sm join public.activity_submissions s on s.id = sm.submission_id
                   where sm.media_id = m.id and s.status = 'published')
      ));
$$;

-- ---------------------------------------------------------------------
-- 6. Hàm đọc
-- ---------------------------------------------------------------------
-- Thông tin công khai của media (chỉ cột an toàn). Người không có quyền chỉ thấy media công khai; người tải lên / quản
-- trị / giáo viên đúng trường thấy cả media của mình đang xử lý (để xem trước).
create or replace function public.activity_media_info(p_ids uuid[])
returns table (id uuid, kind text, status text, width int, height int, duration_ms int, blurhash text, alt text, caption text,
               keys jsonb, embed_provider text, embed_id text, poster_id uuid,
               credit_author text, credit_source text, credit_license text, source text)
language sql security definer set search_path = '' stable as $$
  select m.id, m.kind, m.status, m.width, m.height, m.duration_ms, m.blurhash, m.alt, m.caption,
         m.keys, m.embed_provider, m.embed_id, m.poster_id, m.credit_author, m.credit_source, m.credit_license, m.source
  from public.activity_media m
  where m.id = any (p_ids[1:200])
    and m.status <> 'removed'
    and (public.activity_media_public(m.id)
         or public.activity_is_manager()
         or (m.uploaded_by = (select auth.uid()) and (select auth.uid()) is not null)
         or (m.school_id is not null and m.school_id = public.activity_teacher_school()));
$$;

-- Danh sách giấy đồng ý (CHỈ quản trị) – minh chứng xem qua Edge Function (link ký có hạn)
create or replace function public.activity_admin_consents()
returns setof public.activity_consents
language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['activity']);
  return query select * from public.activity_consents order by created_at desc;
end $$;

-- Danh sách yêu cầu gỡ (CHỈ quản trị) – có tên + email người yêu cầu
create or replace function public.activity_admin_takedowns(p_status text default null)
returns setof public.activity_takedowns
language plpgsql security definer set search_path = '' stable as $$
begin
  perform public.contest_require(array['activity']);
  return query select * from public.activity_takedowns t where p_status is null or t.status = p_status order by t.created_at desc limit 500;
end $$;

-- Con số công khai: số học sinh (có hoạt động), số trường, số lượt chơi – loại quản trị, giáo viên, tài khoản thử nghiệm
-- và tài khoản demo huy hiệu. Chỉ trả số tổng.
create or replace function public.activity_public_numbers()
returns jsonb language sql security definer set search_path = '' stable as $$
  with real_users as (
    select p.id, p.school_id from public.profiles p
    where p.role = 'student' and not p.is_test and p.locked_at is null
      and not exists (select 1 from public.badge_demo d where d.user_id = p.id)
  )
  select jsonb_build_object(
    'students', (select count(*) from real_users),
    'schools', (select count(distinct school_id) from real_users where school_id is not null),
    'plays', (select count(*) from public.attempts a join real_users u on u.id = a.user_id)
             + (select count(*) from public.quick_sessions q join real_users u on u.id = q.user_id where q.finished_at is not null)
  );
$$;

-- ---------------------------------------------------------------------
-- 6b. Tải ảnh lên (Edge Function activity-media gọi; bước làm sạch EXIF + lưu kho ảnh nằm ở Edge Function)
--   begin (JWT người dùng) → upload từng cỡ (Edge Function làm sạch rồi gọi set_key bằng service role) → finish (JWT)
-- ---------------------------------------------------------------------
create or replace function public.activity_media_begin(p jsonb)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_uid     uuid := (select auth.uid());
  v_manager boolean := public.activity_is_manager();
  v_school  uuid := public.activity_teacher_school();
  v_source  text := coalesce(p ->> 'source', 'staff');
  v_consent uuid := nullif(p ->> 'consent_id', '')::uuid;
  v_id      uuid;
begin
  if v_uid is null or not (v_manager or v_school is not null) then raise exception 'not_allowed' using errcode = '42501'; end if;
  -- ảnh minh hoạ lấy từ mạng: chỉ quản trị; bài gửi học sinh: luồng riêng (GĐ5)
  if v_source not in ('staff', 'sample') or (v_source = 'sample' and not v_manager) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  -- giáo viên chỉ gắn giấy đồng ý của trường mình
  if v_consent is not null and not v_manager
     and not exists (select 1 from public.activity_consents c where c.id = v_consent and c.school_id = v_school) then
    raise exception 'consent_not_found' using errcode = '23503';
  end if;
  -- chống tải dồn dập: tối đa 300 ảnh / giờ / tài khoản
  if (select count(*) from public.activity_media m where m.uploaded_by = v_uid and m.created_at > now() - interval '1 hour') >= 300 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  insert into public.activity_media (kind, source, uploaded_by, school_id, alt, caption, has_people, consent_id,
                                     credit_author, credit_source, credit_license)
  values ('image', v_source, v_uid, case when v_manager then nullif(p ->> 'school_id', '')::uuid else v_school end,
          nullif(btrim(p ->> 'alt'), ''), nullif(btrim(p ->> 'caption'), ''), coalesce((p ->> 'has_people')::boolean, false), v_consent,
          nullif(btrim(p ->> 'credit_author'), ''), nullif(btrim(p ->> 'credit_source'), ''), nullif(btrim(p ->> 'credit_license'), ''))
  returning id into v_id;
  return v_id;
end $$;

-- Người gọi có được tải tệp vào media này không (đang xử lý + là người tạo hoặc quản trị)
create or replace function public.activity_media_can_upload(p_id uuid)
returns boolean language sql security definer set search_path = '' stable as $$
  select exists (
    select 1 from public.activity_media m
    where m.id = p_id and m.status = 'processing' and m.kind = 'image'
      and (m.uploaded_by = (select auth.uid()) or public.activity_is_manager()));
$$;

-- CHỈ service role (Edge Function, sau khi đã làm sạch tệp): ghi đường dẫn kho ảnh của một cỡ ảnh
create or replace function public.activity_media_set_key(p_id uuid, p_variant text, p_key text, p_bytes int, p_width int, p_height int, p_mime text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_variant not in ('sm', 'md', 'lg', 'orig') then raise exception 'bad_variant' using errcode = '22023'; end if;
  if p_variant = 'orig' then
    update public.activity_media set original_key = p_key where id = p_id and status = 'processing';
  else
    if p_key !~ '^activity/pub/[0-9]{4}/[0-9a-f-]{36}-(sm|md|lg)\.webp$' then raise exception 'bad_key' using errcode = '22023'; end if;
    update public.activity_media
       set keys = keys || jsonb_build_object(p_variant, p_key),
           width = case when p_variant = 'lg' then p_width else width end,
           height = case when p_variant = 'lg' then p_height else height end,
           bytes = case when p_variant = 'lg' then p_bytes else bytes end,
           mime = case when p_variant = 'lg' then p_mime else mime end
     where id = p_id and status = 'processing';
  end if;
  if not found then raise exception 'not_processing' using errcode = '22023'; end if;
end $$;

-- Hoàn tất: đủ 3 cỡ (khoá chỉ do Edge Function ghi sau khi làm sạch) + blurhash → sẵn sàng. Ràng buộc bảng tự kiểm
-- mô tả (alt), kích thước…
create or replace function public.activity_media_finish(p_id uuid, p_blurhash text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.activity_media_can_upload(p_id) then raise exception 'not_allowed' using errcode = '42501'; end if;
  update public.activity_media set blurhash = p_blurhash, exif_stripped = true, status = 'ready' where id = p_id;
end $$;

-- ---------------------------------------------------------------------
-- 7. Trigger
-- ---------------------------------------------------------------------
create or replace function public.activity_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['activity_consents', 'activity_media', 'activity_albums', 'activity_posts', 'activity_banners', 'activity_submissions']
  loop
    execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.activity_touch()', t || '_touch', t);
  end loop;
end $$;

-- Bình luận chỉ 1 tầng trả lời: bình luận cha không được là một trả lời, và phải cùng nội dung
create or replace function public.activity_comment_depth()
returns trigger language plpgsql set search_path = '' as $$
declare par public.activity_comments;
begin
  if new.parent_id is null then return new; end if;
  select * into par from public.activity_comments where id = new.parent_id;
  if par.id is null or par.parent_id is not null or par.content_type <> new.content_type or par.content_id <> new.content_id then
    raise exception 'comment_depth' using errcode = '23514';
  end if;
  return new;
end $$;
drop trigger if exists activity_comments_depth on public.activity_comments;
create trigger activity_comments_depth before insert or update of parent_id on public.activity_comments
  for each row execute function public.activity_comment_depth();

-- Rút lại đồng ý → ẩn ngay album và ảnh gắn với giấy đó (Luật 91/2025 Đ10) + ghi nhật ký
create or replace function public.activity_consent_revoked()
returns trigger language plpgsql security definer set search_path = '' as $$
declare n_album int; n_media int;
begin
  if new.revoked_at is not null and old.revoked_at is null then
    update public.activity_albums set status = 'archived' where consent_id = new.id and status in ('published', 'pending');
    get diagnostics n_album = row_count;
    update public.activity_media set status = 'hidden' where consent_id = new.id and status = 'ready';
    get diagnostics n_media = row_count;
    insert into public.admin_actions (actor_id, action, target_id, detail, reason)
    values ((select auth.uid()), 'activity.consent.revoke', new.id,
            jsonb_build_object('albums_hidden', n_album, 'media_hidden', n_media), new.revoked_reason);
  end if;
  return new;
end $$;
drop trigger if exists activity_consents_revoked on public.activity_consents;
create trigger activity_consents_revoked after update of revoked_at on public.activity_consents
  for each row execute function public.activity_consent_revoked();

-- ---------------------------------------------------------------------
-- 7b. Kho ảnh (Supabase Storage): activity-public (bản đã làm sạch, ai cũng xem qua địa chỉ công khai) và
--     activity-private (bản gốc, giấy đồng ý – chỉ service role; quản trị xem qua link ký có hạn do Edge Function cấp).
--     SECURITY: KHÔNG có policy nào trên storage.objects cho 2 kho này → client không tải lên / xoá / liệt kê được;
--     chỉ Edge Function activity-media (service role, sau khi làm sạch) ghi. Chỉ webp / jpeg / png ≤ 2 MB, không SVG.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('activity-public', 'activity-public', true, 2097152, array['image/webp']),
  ('activity-private', 'activity-private', false, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------
-- 8. Dữ liệu ban đầu: câu bình luận có sẵn, nhãn chủ đề, tên miền cho phép trong banner
-- ---------------------------------------------------------------------
insert into public.activity_comment_presets (id, body, sort) values
  ('hay-qua', 'Bài hay quá!', 1),
  ('cam-on', 'Cảm ơn thầy cô và các bạn!', 2),
  ('da-hoc', 'Mình đã học được điều mới.', 3),
  ('se-doi-mu', 'Mình sẽ luôn đội mũ bảo hiểm.', 4),
  ('tranh-diem-mu', 'Mình sẽ tránh xa điểm mù xe lớn.', 5),
  ('co-len', 'Cố lên các bạn!', 6)
on conflict (id) do nothing;

insert into public.activity_tags (slug, label, sort_order) values
  ('diem-mu', 'Điểm mù xe lớn', 1),
  ('cong-truong', 'Cổng trường', 2),
  ('thi-dau', 'Thi đấu', 3),
  ('mu-bao-hiem', 'Mũ bảo hiểm', 4),
  ('bien-bao', 'Biển báo', 5),
  ('trai-nghiem', 'Buổi trải nghiệm', 6)
on conflict (slug) do nothing;

insert into public.app_settings (key, value) values ('activity_banner_domains', '["giaothonghocduong.com"]'::jsonb)
on conflict (key) do nothing;

-- ---------------------------------------------------------------------
-- 9. Quyền gọi hàm
-- ---------------------------------------------------------------------
revoke all on function public.activity_is_manager() from public, anon, authenticated;
revoke all on function public.activity_teacher_school() from public, anon, authenticated;
revoke all on function public.activity_can_author() from public, anon, authenticated;
revoke all on function public.activity_consent_valid(uuid) from public, anon, authenticated;
revoke all on function public.activity_media_public(uuid) from public, anon, authenticated;
revoke all on function public.activity_media_info(uuid[]) from public, anon, authenticated;
revoke all on function public.activity_admin_consents() from public, anon, authenticated;
revoke all on function public.activity_admin_takedowns(text) from public, anon, authenticated;
revoke all on function public.activity_public_numbers() from public, anon, authenticated;
revoke all on function public.activity_consent_revoked() from public, anon, authenticated;
revoke all on function public.activity_media_begin(jsonb) from public, anon, authenticated;
revoke all on function public.activity_media_can_upload(uuid) from public, anon, authenticated;
revoke all on function public.activity_media_set_key(uuid, text, text, int, int, int, text) from public, anon, authenticated;
revoke all on function public.activity_media_finish(uuid, text) from public, anon, authenticated;
grant execute on function public.activity_media_begin(jsonb)      to authenticated;
grant execute on function public.activity_media_can_upload(uuid)  to authenticated;
grant execute on function public.activity_media_finish(uuid, text) to authenticated;
grant execute on function public.activity_media_set_key(uuid, text, text, int, int, int, text) to service_role;
grant execute on function public.activity_is_manager()           to authenticated, service_role;
grant execute on function public.activity_teacher_school()       to authenticated, service_role;
grant execute on function public.activity_can_author()           to authenticated, service_role;
grant execute on function public.activity_consent_valid(uuid)    to service_role;
grant execute on function public.activity_media_public(uuid)     to service_role;
grant execute on function public.activity_media_info(uuid[])     to anon, authenticated, service_role;
grant execute on function public.activity_admin_consents()       to authenticated;
grant execute on function public.activity_admin_takedowns(text)  to authenticated;
grant execute on function public.activity_public_numbers()       to anon, authenticated, service_role;

commit;

notify pgrst, 'reload schema';
