# Phân hệ "Hoạt động" – GĐ0: khảo sát database hiện có

Ngày khảo sát: 08/11/2026. Đã đọc 54 migration trong `website/supabase/migrations` (001 → 054), các Edge Function có liên quan và các tệp gọi API trong `src/lib`. Chưa sửa gì.

## Nguyên tắc bảo mật đang dùng (phân hệ mới làm theo)

- **Mọi bảng đều bật RLS.** Hầu hết bảng **không có policy nào**, nên client không đọc hay ghi trực tiếp được. Mọi thao tác đi qua **hàm `security definer`** (kiểm quyền bên trong) hoặc **Edge Function** (giữ khoá service role và khoá R2).
- Một số bảng tra cứu công khai có policy chỉ đọc (`schools_read`, `provinces_read`, `wards_read`, `avatars_read`). Riêng `profiles` chỉ cho chủ tài khoản đọc và sửa hồ sơ của mình (`profiles_read_own`, `profiles_update_own`), giới hạn ở 3 cột.
- **Hàm kiểm quyền có sẵn:**
  - `is_super_admin()` – quản trị cao nhất.
  - `has_admin_perm(p)` / `has_any_admin_perm(p[])` – admin có quyền con `p` (super_admin có mọi quyền).
  - `can_manage_students(school)` – admin có quyền `students`, hoặc giáo viên đúng trường đó, chưa bị khoá.
  - `contest_require(perms[])` – kiểm quyền và báo lỗi chuẩn.
  - `account_status(user)` / `can_save_scores(user)` / `needs_parent_consent(năm sinh, mã HS)` – tuổi, phụ huynh xác nhận, hồ sơ đủ.
- **Nhật ký quản trị đã có:** bảng `admin_actions` (ai, hành động, đối tượng, chi tiết, lý do, thời điểm).
- **Cloudflare R2 đã dùng** qua Edge Function `contest-media`: bucket **riêng tư**, tên tệp ngẫu nhiên, xem bằng link ký có hạn. Khoá R2 nằm trong secrets.
- **Supabase Storage** có 2 bucket công khai: `school-logos` (≤ 300 KB) và `vehicle-decals` (≤ 800 KB). Việc ghi đều có kiểm quyền.

## 1. Bảng liên quan

| Nhóm | Bảng | Cột chính | Khoá chính / khoá ngoại | RLS |
|---|---|---|---|---|
| Người dùng | `auth.users` (Supabase) | id, **email**, email_confirmed_at, is_anonymous | PK id | Supabase quản lý |
| Hồ sơ | `profiles` | display_name (biệt danh 2–24 ký tự), **certificate_name** (họ tên in chứng nhận), school_id, class_name, role (`student`/`teacher`/`admin`/`super_admin`), **login_code** (mã HS), school_year, must_change_password, archived_at, **birth_year**, province_id, avatar_id, locked_at, locked_reason, rank_hidden_at | PK id → auth.users; school_id → schools; province_id → provinces; avatar_id → avatars | Chủ tài khoản đọc / sửa 3 cột; còn lại qua hàm definer |
| Vai trò con | `admin_permissions` | user_id, perms[] (overview, schools_view, schools_edit, teachers, students, scores, export, contest_bank, contest_review, audit_log, users, stats, skins, legal) | PK user_id → profiles | Không policy (qua hàm) |
| Trường | `schools` | name, **join_code** (không lộ), ward_id, address, phone, phone_public, logo_path | PK id; ward_id → wards | `schools_read` (cột an toàn) |
| Địa bàn | `provinces` / `wards` | 34 tỉnh, thành (NQ 202/2025) / phường, xã | wards.province_id → provinces | Đọc công khai |
| Lớp | *(không có bảng riêng)* | Lớp là cột `profiles.class_name`; thống kê lớp qua `get_school_class_stats` | – | – |
| Mã học sinh | `profiles.login_code` + `student_names` | student_names.**full_name** (họ tên thật cho phòng thi) | student_names.user_id → profiles | Không policy |
| Phụ huynh xác nhận | `parent_consents` | user_id, **parent_email**, token_hash, status (pending/granted/declined/revoked/replaced), thời hạn | user_id → profiles | Không policy |
| Đổi năm sinh | `birth_year_requests` | user_id, năm cũ / mới, lý do, trạng thái | user_id → profiles | Không policy |
| Giải đấu / phòng thi | `contest_rooms`, `contest_teams`, `contest_team_members`, `contest_seats`, `contest_results`, `contest_events`… | contest_rooms: owner_id, school_id, set_id, title, mode, status, thời điểm bắt đầu / kết thúc | owner_id → profiles; school_id → schools; set_id → contest_sets | Không policy (qua hàm / Edge Function) |
| Kho câu hỏi | `contest_questions`, `contest_sets`, `contest_media`, `contest_signs`, `contest_tags`, `contest_revisions` | contest_questions: part, kind, prompt, options, answer, explanation, **basis** (jsonb căn cứ), status (draft/pending/**approved**/retired), media_id | media_id → contest_media; sign_id → contest_signs | Không policy |
| Kho căn cứ pháp lý | `legal_documents`, `legal_provisions` | văn bản, điều / khoản / điểm, trích nguyên văn, review_status | provisions.doc_code → documents | Không policy |
| Chơi nhanh | `quick_sessions`, `quick_rooms`, `quick_players`, `quick_answers`, `quick_score_events`… | quick_sessions: mode, user_id, device_id, **created_ip** | user_id → profiles | Không policy |
| Xếp hạng | `rank_reports`, `rank_anomalies` | rank_reports: reporter_id, reported_id, lý do, trạng thái | → profiles | Không policy |
| Huy hiệu | `badge_tiers`, `badge_families`, `badge_topic_overrides`, `lesson_done`, `badge_demo` | hạng theo điểm; huy hiệu chủ đề tính bằng hàm `badge_topic_state` | lesson_done / badge_demo.user_id → profiles | Không policy |
| Thống kê | *(không có bảng riêng)* | Tính trực tiếp bằng hàm `admin_stats_*` (chỉ admin) | – | – |
| Cấu hình | `app_settings` | key, value jsonb | – | Không policy |
| Nhật ký | `admin_actions` | actor_id, action (`a.b.c`), target_id, detail, reason | – | Không policy |

## 2. Quan hệ (dạng chữ)

```
auth.users ─1:1─ profiles
profiles ─n:1─ schools ─n:1─ wards ─n:1─ provinces
profiles ─n:1─ provinces          (tài khoản tự do chọn tỉnh)
profiles ─n:1─ avatars
profiles ─1:1─ admin_permissions
profiles ─1:1─ student_names      (họ tên thật – chỉ giáo viên / admin)
profiles ─1:n─ parent_consents    (email phụ huynh)
profiles ─1:n─ birth_year_requests
contest_rooms ─n:1─ profiles (owner) · ─n:1─ schools · ─n:1─ contest_sets
contest_sets ─1:n─ contest_set_items ─n:1─ contest_questions ─n:1─ contest_media
contest_questions.basis ··· legal_provisions (căn cứ ghi trong jsonb)
quick_sessions / rank_reports / lesson_done / badge_demo ─n:1─ profiles
admin_actions.actor_id ··· profiles (không ràng buộc khoá ngoại, giữ nhật ký khi xoá tài khoản)
```

## 3. Thông tin cá nhân – KHÔNG được lộ qua phân hệ Hoạt động

| Bảng.cột | Vì sao |
|---|---|
| `auth.users.email` | email đăng nhập |
| `profiles.certificate_name` | họ tên thật |
| `profiles.birth_year` | tuổi |
| `profiles.login_code` | mã đăng nhập học sinh |
| `profiles.class_name` | lớp, ghép với trường thì dễ nhận ra một em cụ thể |
| `student_names.full_name` | họ tên thật |
| `parent_consents.parent_email` | email phụ huynh |
| `birth_year_requests.*` | năm sinh, lý do |
| `quick_sessions.created_ip`, IP trong các log | địa chỉ IP |
| `schools.join_code` | mã vào trường |

API công khai của phân hệ chỉ trả **biệt danh (`display_name`) + ảnh đại diện có sẵn (`avatar_id`)**. Tên trường chỉ hiện khi nội dung đó được phép hiện trường.

## 4. Đề xuất nối bảng mới vào bảng cũ

| Bảng mới | Khoá ngoại tới bảng cũ |
|---|---|
| `media_assets` | `uploaded_by → profiles(id) on delete set null`; `consent_id → consent_records(id)` |
| `albums` | `school_id → schools(id) on delete set null`; `contest_room_id → contest_rooms(id) on delete set null` (album một trận thi); `cover_id → media_assets`; `consent_id → consent_records`; `created_by → profiles` |
| `posts` | `author_id → profiles(id) on delete set null` (hiện biệt danh tác giả); `school_id → schools` |
| Khối "Câu hỏi nhanh" trong bài viết | trỏ `contest_questions(id)`; hàm lưu bài chỉ nhận câu `status = 'approved'` và `basis` không rỗng |
| `banners` | `image_desktop_id`, `image_mobile_id → media_assets` |
| `reactions`, `comments`, `monthly_votes`, `content_reports` | `user_id → profiles(id) on delete cascade` (xoá tài khoản thì xoá tương tác) |
| `student_submissions` | `user_id → profiles(id) on delete cascade`; `province_id → provinces(id)`; `ward_id → wards(id)` (tuỳ chọn, chỉ là khu vực chung, **không lưu toạ độ**); `school_id → schools` (chỉ hiện khi em cho phép) |
| `consent_records` | `school_id → schools(id)`; `contest_room_id → contest_rooms(id)` (tuỳ chọn); `proof_media_id → media_assets` (chỉ admin xem); `created_by → profiles` |
| `takedown_requests` | không nối hồ sơ (người yêu cầu có thể không có tài khoản); `handled_by → profiles` |
| Quyền | thêm quyền con **`activity`** vào `admin_permissions` (quản lý banner, album, bài viết, duyệt); giáo viên dùng `profiles.role = 'teacher'` + `school_id` (giống `can_manage_students`) |
| Tuổi / phụ huynh | gửi bài và bình luận tự do kiểm bằng `account_status()` → `needs_parent` + phụ huynh `granted` (cơ chế hiện có) |
| Huy hiệu "Phóng viên nhí" | thêm một nguồn mới vào hàm `badge_topic_state` (049/053), đếm bài gửi đã được duyệt |
| Con số trên /hoat-dong | hàm công khai mới chỉ trả số tổng (số học sinh, số trường, số lượt chơi), loại tài khoản `admin` / `super_admin` / `teacher` và `badge_demo` |

## 5. Bảng trùng mục đích – dùng lại hay tách

| Có sẵn | Phân hệ cần | Đề xuất |
|---|---|---|
| `contest_media` (media kho thi, R2 riêng tư, duyệt chặt, có cả SVG) | `media_assets` | **Tách bảng.** Mục đích khác: ảnh hoạt động cần làm mờ mặt, xoá EXIF, gắn giấy đồng ý, có bản công khai nhiều kích thước, cấm SVG. **Dùng lại mã ký URL R2** của `contest-media` |
| `contest_tags` (nhãn kho câu hỏi) | `tags` | **Tách** thành `activity_tags`, để không lẫn với nhãn đề thi |
| `rank_reports` (báo cáo người chơi) | `content_reports` | **Tách**, vì đối tượng bị báo cáo khác (bình luận, bài gửi) |
| `parent_consents` (phụ huynh đồng ý cho con lưu điểm) | `consent_records` (trường / sự kiện đồng ý chụp và đăng ảnh) | **Tách.** Khác người ký, khác phạm vi |
| `admin_actions` (nhật ký quản trị) | `moderation_log` | **Dùng lại** `admin_actions` với hành động `activity.*` (vd. `activity.album.publish`). Trang Nhật ký trong /admin đã có sẵn |
| `app_settings` | cấu hình (tên miền cho phép trong banner, ngưỡng tần suất) | **Dùng lại** |

## 6. Bro cần quyết định trước khi viết migration (GĐ1)

1. **Nơi lưu ảnh** – *đã chốt 09/11/2026:* **Supabase Storage** (2 kho `activity-public` / `activity-private` tạo luôn trong migration), không dùng R2 để khỏi phải cấu hình Cloudflare.
2. **Tài khoản thử nghiệm.** Hiện chưa có cờ "tài khoản thử nghiệm". Con số công khai sẽ loại admin, super_admin, giáo viên và tài khoản demo huy hiệu. Bro có muốn thêm cờ `is_test` để loại thêm tài khoản học sinh thử nghiệm không?
3. **Tên trang gửi bài.** Web đã có trang **"Con đường đến trường"** (/duong-den-truong, trò ghép biển 13 trạm). Bài gửi của học sinh nên đặt tên khác để khỏi nhầm, ví dụ **"Điểm nguy hiểm quanh trường em"**.
4. **Ảnh mẫu từ mạng** (bro yêu cầu): mình sẽ lấy ảnh **giấy phép tự do** (Unsplash, Pexels, Wikimedia Commons CC0 / CC BY), **chỉ ảnh đường phố, biển báo, cổng trường, không có mặt trẻ em rõ**, ghi nguồn vào `CREDITS.md`. Ảnh mẫu đánh dấu "minh hoạ" và xoá được khi có ảnh thật.
5. **Sửa bài viết trong admin** (bro yêu cầu thêm): đặc tả đã có ở GĐ2 (soạn theo khối, lưu nháp, gửi duyệt, hẹn giờ đăng). Mình làm thêm **sửa bài đã đăng** (lưu bản cũ để xem lại) và **ghi nhật ký** mỗi lần sửa.
