# Phân hệ "Hoạt động" – sơ đồ database (migration 055 GĐ1 + 056 GĐ2)

Migration: `website/supabase/migrations/055_activity.sql`. Khảo sát trước đó: [hoat-dong-gd0-khao-sat.md](hoat-dong-gd0-khao-sat.md).

## Sơ đồ bảng (ERD)

Các bảng có sẵn (`profiles`, `schools`, `provinces`, `wards`, `contest_rooms`, `admin_actions`) chỉ ghi khoá để sơ đồ gọn.

```mermaid
erDiagram
  profiles ||--o{ activity_media : "uploaded_by"
  schools  ||--o{ activity_media : "school_id"
  activity_consents ||--o{ activity_media : "consent_id"
  activity_media ||--o{ activity_media : "poster_id (ảnh bìa video)"
  activity_media |o--o{ activity_consents : "proof_media_id (giấy đồng ý – riêng tư)"
  schools ||--o{ activity_consents : "school_id"
  contest_rooms |o--o{ activity_consents : "contest_room_id"

  schools  |o--o{ activity_albums : "school_id"
  contest_rooms |o--o{ activity_albums : "contest_room_id"
  activity_consents |o--o{ activity_albums : "consent_id"
  activity_media |o--o{ activity_albums : "cover_id"
  activity_albums ||--o{ activity_album_items : ""
  activity_media  ||--o{ activity_album_items : ""

  profiles |o--o{ activity_posts : "author_id"
  schools  |o--o{ activity_posts : "school_id"
  activity_media |o--o{ activity_posts : "cover_id / share_image_id"
  activity_posts ||--o{ activity_post_revisions : "lịch sử sửa"
  activity_posts ||--o{ activity_post_media : ""
  activity_media ||--o{ activity_post_media : ""

  activity_media |o--o{ activity_banners : "image_desktop_id / image_mobile_id"

  activity_tags ||--o{ activity_content_tags : "tag"

  profiles  ||--o{ activity_submissions : "user_id"
  provinces ||--o{ activity_submissions : "province_id"
  wards     |o--o{ activity_submissions : "ward_id"
  schools   |o--o{ activity_submissions : "school_id"
  activity_submissions ||--o{ activity_submission_media : ""
  activity_media       ||--o{ activity_submission_media : ""

  profiles ||--o{ activity_reactions : "user_id"
  profiles ||--o{ activity_comments : "user_id"
  activity_comment_presets |o--o{ activity_comments : "preset_id"
  activity_comments |o--o{ activity_comments : "parent_id (1 tầng)"
  profiles ||--o{ activity_votes : "user_id"
  profiles ||--o{ activity_reports : "reporter_id"
  profiles |o--o{ activity_takedowns : "handled_by"
```

`content_type` + `content_id` (biểu cảm, bình luận, phiếu bầu, báo cáo, yêu cầu gỡ, nhãn) trỏ tới album, bài viết, ảnh hoặc bài gửi tuỳ loại. Postgres không ràng buộc khoá ngoại cho kiểu trỏ "nhiều loại" này, nên các hàm ghi (GĐ4–GĐ5) sẽ tự kiểm.

## Mô tả từng bảng

| Bảng | Dùng để | Điểm chính |
|---|---|---|
| `activity_media` | Thư viện ảnh (kho Supabase Storage) / video nhúng YouTube | Khoá bản công khai `keys {sm, md, lg}` (webp 480 / 1024 / 1920 px); `original_key` bản gốc **riêng tư**; `blurhash`; `alt` **bắt buộc** khi sẵn sàng (10–300 ký tự); `has_people` + `consent_id`; `faces_blurred`; `exif_stripped` (chỉ Edge Function bật được); ảnh minh hoạ (`source = 'sample'`) **phải có** `credit_author` + `credit_source` + `credit_license` |
| `activity_consents` | Giấy đồng ý chụp & đăng ảnh (trường + sự kiện) | Mục đích, hình thức (giấy ký / trực tuyến), **đồng ý của phụ huynh + của học sinh** (Đ24 k2 Luật 91/2025), ngày cấp, hạn, rút lại. Rút lại thì album / ảnh gắn với giấy tự ẩn |
| `activity_albums` / `activity_album_items` | Album ảnh | slug, tiêu đề, ngày sự kiện, trường (`show_school` = có hiện tên trường không), trận thi, ảnh bìa, giấy đồng ý; trạng thái nháp → chờ duyệt → đã đăng → lưu trữ; ảnh có thứ tự + chú thích |
| `activity_posts` | Bài viết theo khối | `blocks` (jsonb, ≤ 200 KB), chế độ bình luận (câu có sẵn / tự do có duyệt / tắt), trạng thái (+ **hẹn giờ đăng** `publish_at`), SEO (tiêu đề ≤ 70, mô tả ≤ 170, ảnh chia sẻ), `version` |
| `activity_post_revisions` | **Lịch sử sửa bài** | Mỗi lần lưu một bản (tiêu đề, tóm tắt, ảnh bìa, khối, người sửa, ghi chú) → xem lại / khôi phục |
| `activity_post_media` | Ảnh nào nằm trong bài nào | Có yêu cầu gỡ ảnh thì biết phải sửa bài nào |
| `activity_banners` | Banner trang chủ / đầu trang Hoạt động | Ảnh máy tính + ảnh điện thoại, nút (đường dẫn nội bộ hoặc https tới tên miền cho phép trong `app_settings.activity_banner_domains`), lịch bắt đầu / kết thúc, độ ưu tiên |
| `activity_tags` / `activity_content_tags` | Nhãn chủ đề | 6 nhãn ban đầu: điểm mù, cổng trường, thi đấu, mũ bảo hiểm, biển báo, buổi trải nghiệm |
| `activity_submissions` / `activity_submission_media` | Bài gửi "Điểm nguy hiểm quanh trường em" | Chỉ **tỉnh + xã/phường**, **không có cột toạ độ**; trường chỉ hiện khi em cho phép; chờ duyệt / đã đăng / từ chối (lý do) / đã gỡ; tối đa 10 ảnh |
| `activity_reactions` | Biểu cảm | 4 loại (thích, vỗ tay, mũ bảo hiểm, ngạc nhiên); **mỗi người 1 biểu cảm / nội dung** (khoá chính) |
| `activity_comment_presets` / `activity_comments` | Bình luận | Câu có sẵn (6 câu ban đầu) hoặc tự do (vào hàng chờ duyệt); **trả lời tối đa 1 tầng** (trigger); chờ duyệt / hiện / ẩn |
| `activity_votes` | Bình chọn tháng | "Ảnh đẹp nhất", "Bài gửi hay nhất"; **1 phiếu / hạng mục / tháng / tài khoản** |
| `activity_takedowns` | Yêu cầu gỡ ảnh (form công khai) | Tên + email người yêu cầu (**chỉ quản trị xem**), quan hệ (bản thân / phụ huynh / nhà trường / khác), lý do, trạng thái, mã băm IP (chống spam, không lưu IP thật) |
| `activity_reports` | Báo cáo vi phạm | Bình luận / bài gửi…; lý do (thô tục, lộ thông tin cá nhân, có mặt người / biển số, spam, khác); mỗi người báo cáo một nội dung một lần |
| *(dùng lại)* `admin_actions` | Nhật ký kiểm duyệt | Hành động `activity.*`, ví dụ `activity.consent.revoke` |
| *(sửa)* `profiles.is_test` | Tài khoản thử nghiệm | Không tính vào con số công khai |
| *(sửa)* `admin_permissions` | Quyền con mới `activity` | Quản lý Hoạt động; như mọi quyền quản trị khác, phải đăng nhập 2 lớp |

## Phân quyền (đã có ở GĐ1)

- **18 bảng mới:** bật RLS, **không policy, không cấp quyền cho khách hay người đăng nhập**. Chỉ service role (Edge Function) đọc ghi trực tiếp.
- **Hàm đọc công khai:**
  - `activity_media_info(ids)`: chỉ trả cột an toàn (không có khoá bản gốc, người tải lên, trường, giấy đồng ý).
  - Khách chỉ thấy ảnh **đã sẵn sàng + nằm trong nội dung đã đăng**. Ảnh có người phải có giấy đồng ý **còn hiệu lực, đủ hai bên**.
  - Người tải lên, giáo viên đúng trường và quản trị (đăng nhập 2 lớp) thấy thêm ảnh đang soạn để xem trước.
- **Chỉ quản trị đăng nhập 2 lớp:** `activity_admin_consents()` (giấy đồng ý) và `activity_admin_takedowns()` (yêu cầu gỡ).
- **Tải ảnh, ba bước:**
  1. `activity_media_begin` (giáo viên / quản trị; ảnh minh hoạ chỉ quản trị; giới hạn 300 ảnh / giờ).
  2. Edge Function làm sạch rồi gọi `activity_media_set_key` (**chỉ service role**).
  3. `activity_media_finish`.
- **Con số công khai:** `activity_public_numbers()` trả số học sinh, số trường, số lượt chơi. Không tính quản trị, giáo viên, tài khoản thử nghiệm, tài khoản demo huy hiệu.

## Lưu trữ & xử lý ảnh

- **Trên máy người tải** (`src/activity/imagePipeline.ts`):
  - Xoay đúng chiều theo EXIF.
  - Mã hoá lại bằng canvas thành webp, nên **mất hết EXIF / GPS / tên máy**.
  - Tạo 3 cỡ công khai + bản gốc ≤ 2560 px + blurhash. Mỗi bản ≤ 2 MB (tự hạ chất lượng nếu nặng).
- **Máy chủ** (`supabase/functions/activity-media`):
  - Nhận biết loại tệp bằng nội dung, xoá EXIF / XMP lần nữa.
  - Bản công khai bắt buộc webp. Kiểm cạnh dài đúng từng cỡ, chặn SVG / video.
  - Lưu vào kho ảnh với tên tệp = mã media ngẫu nhiên.
- **Kho ảnh (Supabase Storage, tạo luôn trong migration 055):** `activity-public` (công khai, chỉ webp ≤ 2 MB, cache 1 năm) và `activity-private` (riêng tư: bản gốc, giấy đồng ý; quản trị xem qua link ký 10 phút). Hai kho **không có policy nào cho client**, chỉ Edge Function (service role) ghi. **Không cần cấu hình gì thêm** (không Cloudflare, không secret mới). Supabase mã hoá dữ liệu khi lưu và truyền qua HTTPS (NĐ 356/2025 Đ12 k4).
- **Ước tính dung lượng:** 1 ảnh ≈ 1 KB–1,5 MB tuỳ ảnh (đo thử ảnh 3000×2000: 4 bản ≈ 135 KB). Gói Supabase miễn phí có 1 GB lưu trữ, tức khoảng 1.000–7.000 ảnh. Khi nào gần đầy thì nâng gói hoặc chuyển ảnh công khai sang Cloudflare R2 (chỉ đổi chỗ lưu trong Edge Function, database giữ nguyên).

## GĐ2 (migration 056) – thêm

- **Bảng `activity_categories`** (danh mục bài viết: thêm, sửa, xoá; xoá thì bài về "chưa phân loại"). `activity_posts` có thêm `category_id` và `thumb_id` (ảnh đại diện trên thẻ bài; `cover_id` là ảnh bìa đầu bài và ảnh chia sẻ). 3 danh mục ban đầu: Tin hoạt động, Câu chuyện học sinh, Góc thầy cô.
- **Nội dung bài = JSON khối của trình soạn TipTap.**
  - `activity_doc_check` chỉ nhận: đoạn văn, tiêu đề cấp 2–4 (căn lề), danh sách, trích dẫn, đường kẻ, ảnh từ thư viện, video YouTube, cụm ảnh album, câu hỏi nhanh **đã duyệt có căn cứ**, nút dẫn nội bộ.
  - Định dạng chữ được nhận: đậm, nghiêng, gạch chân, gạch ngang, liên kết.
  - Liên kết ngoài chỉ tới tên miền trong `app_settings.activity_link_domains`.
- **Hàm soạn bài:**
  - `activity_post_save` lưu mỗi lần thành một bản trong `activity_post_revisions`, báo `post_conflict` khi hai người cùng sửa.
  - `activity_post_status` đổi trạng thái: gửi duyệt / đăng / hẹn giờ / gỡ / lưu trữ / trả lại kèm lý do.
  - `activity_post_revision` (xem bản cũ), `activity_post_restore` (khôi phục thành bản mới), `activity_post_delete`.
  - Hẹn giờ: pg_cron `activity-publish-due` chạy 5 phút / lần.
- **Album:** `activity_album_*` (thứ tự ảnh, chú thích, ảnh bìa, giấy đồng ý; có ảnh học sinh thì phải có giấy đồng ý còn hiệu lực mới đăng được).
- **Banner:** `activity_banner_*` (chỉ quản trị; đăng phải có ảnh; liên kết của nút được kiểm tra).
- **Giấy đồng ý:** `activity_consent_save` / `_revoke` (rút lại thì album và ảnh tự ẩn).
- **Hàng chờ:** `activity_queue` gồm bài / album chờ duyệt, bình luận, bài gửi, báo cáo, yêu cầu gỡ (yêu cầu gỡ chỉ quản trị thấy). Thao tác nhanh: `activity_comment_moderate`, `activity_submission_moderate`, `activity_report_handle`, `activity_takedown_handle`.
- **Thư viện ảnh:** `activity_media_list` / `_update` / `_delete` (ảnh đang dùng thì không xoá được; Edge Function xoá tệp trong kho).
- **Nhật ký:** `activity_log_list`.
- **Quyền:** quản trị = quyền "activity" + đăng nhập 2 lớp. Giáo viên chỉ làm với nội dung trường mình, bài / album vào trạng thái chờ duyệt, không tự đăng được.

## Còn ở các giai đoạn sau

- **GĐ2:** hàm soạn / duyệt album, bài viết (kiểm từng khối, chỉ nhận câu hỏi đã duyệt có căn cứ), banner, hàng chờ duyệt, trang quản trị (có sửa bài + lịch sử).
- **GĐ3:** trang công khai, SEO, ảnh minh hoạ có nguồn.
- **GĐ4:** biểu cảm, bình luận, bình chọn, huy hiệu "Phóng viên nhí".
- **GĐ5:** bài gửi của học sinh, yêu cầu gỡ, làm mờ khuôn mặt.
- **Video tải lên** (nén 720p / 480p): làm ở GĐ2. GĐ1 mới nhận video nhúng YouTube trong bảng.
