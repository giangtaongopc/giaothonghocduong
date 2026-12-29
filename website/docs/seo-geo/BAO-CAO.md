# MT-047 · Báo cáo SEO, GEO và SEO đa ngôn ngữ

Worktree `D:\giaothonghocduong-seo`, nhánh `codex/seo-geo` từ `origin/feat/thoat-diem-mu`. Base `41a342b`. Trạng thái bàn giao cục bộ, chưa commit, push, merge hoặc deploy. Tại mốc bàn giao 29/12/2026, nhánh gốc có thêm 9 commit, gồm mở nhóm 10–21 cho máy tìm kiếm. Các số nghiệm thu dưới đây thuộc worktree MT-047 tại base `41a342b`. Khi tích hợp, Claude cần giữ thay đổi từ cả hai phía ở `multitask.md`, `docs/CODEBASE_MAP.md` và `src/pages/DiemMu/shared.tsx`, rồi sinh lại `vercel.json` và chạy nghiệm thu trên bản tích hợp.

## Hiện trạng và kết quả

| Chỉ số | Trước, theo bản giao việc | Sau, đo trên bản build |
|---|---:|---:|
| Trang HTML xuất sẵn trong sitemap chính | 376 | 476 |
| Trang tiếng Việt | 120 | 140 |
| Trang mỗi thứ tiếng Anh, Trung giản thể, Nhật, Hàn | 64 | 84 |
| Lỗi canonical, hreflang hoặc tiêu đề trùng | 0 | 0 |
| Tiêu đề tiếng Việt dài hơn 65 ký tự | 100/120 | 60/140 |
| Mô tả tiếng Việt dài hơn 160 ký tự | 40/120 | 8/140 |
| `LearningResource` | 0 theo danh mục loại trong bản giao việc | 382 |
| `lastmod` theo ngày build trong sitemap chính | Mọi URL | 0 |

Độ dài là cảnh báo biên tập. Chưa có số liệu để đánh giá thay đổi CTR hay khả năng trích dẫn. Tiêu đề mới cho `/en` và bài biển báo dựa trên ý định đọc dự kiến. Mốc Search Console ở bản giao việc chỉ có lượt hiển thị và lượt bấm theo URL, còn thiếu bảng cụm từ, vị trí trung bình, báo cáo lập chỉ mục và sitemap.

## Thay đổi và mức ưu tiên

- **P0.** Chưa phát hiện lỗi chặn lập chỉ mục diện rộng trên bản build cục bộ.
- **P1 · V1.** Bổ sung 20 đường dẫn tiếng Việt và 80 bản dịch tương ứng. Phạm vi gồm năm chuyên đề, danh sách đường đến trường, 13 trạm và phần giới thiệu trang Điểm nguy hiểm. Nội dung lấy từ dữ liệu trạm, xe, bộ phận xe, mục kiểm, sạc pin và mũ bảo hiểm. Trang Điểm nguy hiểm chỉ xuất phần giới thiệu, không chứa bài gửi. Meta và breadcrumb dùng dữ liệu đã dịch. Thay đổi chính ở `src/seo/{pages,contentMeta,meta,useContentMeta}.ts`, các component chuyên đề và trạm, cùng rewrites sinh bằng `seo:sync-vercel`.
- **P1 · V2–V3.** Thêm `noindex` khi React chạy cho 404, các luồng công khai theo tài khoản hoặc phiên, và bản ngoại ngữ của Hoạt động, Thoát Điểm Mù và Văn bản luật khi nội dung chính chỉ có tiếng Việt. Hook dùng chung gỡ thẻ khi rời trang. Hồ sơ, khu quản trị, khu thầy cô, các phòng theo mã nội bộ và biểu mẫu gửi bài giữ chính sách crawl block bằng `robots.txt`, nay có cả bốn tiền tố ngôn ngữ. Các trang công khai có `noindex` vẫn cho phép bot tải để đọc thẻ. Crawl block là tín hiệu điều hướng cho bot, còn bảo vệ dữ liệu thuộc quyền truy cập của ứng dụng. Giữ canonical theo đường dẫn và khoá hành vi URL có `bt` và `de` bằng test. Xem `src/seo/{indexing,useNoIndex,meta,variants.test}.ts`, `src/app/Layout.tsx` và `public/robots.txt`.
- **P1–P2 · V4–V8.** Đưa chủ đề và bối cảnh Việt Nam lên đầu tiêu đề các trang chủ ngoại ngữ. Rút metadata bài học và tình huống, ưu tiên bài biển báo quanh trường. Thêm hướng dẫn đọc được cho A1, mô phỏng giao thông, nhường đường và góc nhìn tài xế. Chỉ bỏ `lastmod` suy từ ngày build trong sitemap chính. Menu ngôn ngữ dùng liên kết, giữ thao tác bàn phím và ghi nhớ lựa chọn. Khi trang hiện tại chỉ có nội dung tiếng Việt, chọn ngoại ngữ sẽ đi về trang chủ của ngôn ngữ được chọn. Bài học, chuyên đề và mô phỏng giáo dục có `LearningResource` dựa trên nội dung trang. Xem `src/seo/{pages,meta}.ts`, `src/components/LanguageSwitcher.tsx`, `src/i18n/dict/*/seo.ts` và `scripts/prerender.mjs`. [Schema.org LearningResource](https://schema.org/LearningResource), [Google về dữ liệu có cấu trúc](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [Google về sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
- **P1 · V9.** Thêm `scripts/kiem_seo.mjs` và `npm run seo:check`, kiểm 120 mẫu đường dẫn từ router và đủ 13 mã trạm trong dữ liệu. Checker kiểm HTML, sitemap, rewrite, canonical, ngôn ngữ, liên kết, đồ thị trang mồ côi, JSON-LD, noindex và robots. Danh sách loại trừ ghi lý do theo luồng. Các trang Hoạt động dựng theo dữ liệu được kiểm mẫu rewrite. URL bài cụ thể và dữ liệu ở API cần kiểm khi phát hành.
- **P3 · V10–V13 và mục 6.** Đã soạn [bản đồ từ khóa](TU-KHOA.md), [câu hỏi nháp và kế hoạch nội dung](KE-HOACH-NOI-DUNG.md), [bảng bot và các quyết định chờ duyệt](CHO-DUYET.md). Chưa đưa nội dung nháp lên trang.

## Nghiệm thu trong worktree

| Lệnh hoặc lượt kiểm | Kết quả |
|---|---|
| `npm run typecheck` | Mã 0. |
| `npm test -- src/i18n src/seo src/diemMu src/activity` | Mã 0. 18 tệp test, 522 test đạt và 1 test bỏ qua. Đã sửa bộ đọc nội dung của test từ điển để chấp nhận CRLF ở hai tệp được quét trên Windows và dùng bảng dịch gộp như lúc dựng HTML SEO. |
| `npm run check:content` | Mã 0. Có 55 nhắc nhở về các mục chưa đối chiếu trong dữ liệu hiện có. |
| `npm run build` | Mã 0. Có các cảnh báo sẵn có của bước đối chiếu căn cứ và các cảnh báo Vite khi dựng gói SSR. |
| `npm run seo:check` | Mã 0, 476 URL, 120 mẫu route, 382 `LearningResource`, 0 lỗi. Chạy dưới 1 phút. |
| Thử bỏ một trang trong `pages.ts` | Bỏ tạm chuyên đề Mũ bảo hiểm, dựng lại còn 471 HTML. Checker thoát mã 1 và báo `/chuyen-de/mu-bao-hiem — route chưa có HTML hoặc lý do loại trừ`. Khôi phục nguồn và đầu ra, checker trở lại mã 0. |
| Chrome với Vite Preview | 1366×900 và 390×844. Đã mở trang chủ đủ năm thứ tiếng, dùng bàn phím chuyển ngôn ngữ, kiểm nhớ lựa chọn và Escape, mở chuyên đề Mũ bảo hiểm, kiểm `noindex` và gỡ thẻ khi rời 404, kiểm bản tiếng Anh của Hoạt động. Xem ảnh chụp chuyên đề ở cả hai cỡ. Không ghi nhận lỗi console trong các lượt thử. |
| Tham số trong Chrome | Cả hai cỡ đều mở và tải lại đúng `/tinh-huong/vx-nhuong-ben-trai?bt=1094392930` và `/mo-phong-tinh-huong-giao-thong?de=487`. `/sa-hinh-a1/thu?tb=ban-phim` mở đúng màn bàn phím. Canonical dùng URL không tham số. |

Bước build tự sinh `src/content/lawUsage.json`. Bản sinh đã được đưa về trạng thái gốc khi bàn giao để giữ diff trong phạm vi SEO.

## Chưa xác minh

- Rewrite và mã HTTP khi chạy trên Vercel. Vite Preview không áp dụng `vercel.json`. Trang không tìm thấy đã kiểm React và `noindex`, còn HTTP 404 thực thuộc phần chờ duyệt.
- LCP và CLS chưa đo vì phiên này không có lệnh Lighthouse cài sẵn. INP cần số liệu người dùng thật. Chưa thử điện thoại vật lý.
- Chưa xác minh việc Google lập chỉ mục các URL mới, lưu lượng bot thật hoặc số liệu sau phát hành. Cần chủ dự án cung cấp các tệp Search Console còn thiếu.
- Bản tiếng Trung, Nhật và Hàn cần người đọc bản ngữ soát trước khi dùng làm tài liệu phát hành.

## Hoàn tác

Không có migration và chỉ có thay đổi cục bộ. Để hoàn tác riêng MT-047, dùng bản diff của worktree này và khôi phục các tệp đã sửa về HEAD của nhánh `codex/seo-geo`, kể cả `vercel.json` và `multitask.md`. Bỏ các tệp SEO mới trong diff và bộ tài liệu `docs/seo-geo/` nếu cần hoàn tác toàn bộ. Dựng lại để tạo đúng sitemap và quy tắc rewrite cho phiên bản đã chọn. Claude rà diff trước khi đưa lên web.
