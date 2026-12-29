# MT-047 · Báo cáo SEO, GEO và SEO đa ngôn ngữ

Worktree `D:\giaothonghocduong-seo`, nhánh `codex/seo-geo`. Vòng cuối ngày 29/12/2026 đã lưu vòng đầu ở commit `87a8e70`, gộp `origin/feat/thoat-diem-mu` ở commit `5d8f167` từ mốc nhánh nguồn `b880958`, rồi sửa và nghiệm thu cục bộ. Chưa push, gộp vào `main` hay triển khai.

## Hiện trạng và kết quả

| Chỉ số | Trước, theo bản giao việc | Sau, đo trên bản build |
|---|---:|---:|
| Trang HTML xuất sẵn trong sitemap chính | 435 trên nhánh nguồn đã đồng bộ | 535 |
| Trang tiếng Việt | 179 trên nhánh nguồn đã đồng bộ | 199 |
| Trang mỗi thứ tiếng Anh, Trung giản thể, Nhật, Hàn | 64 | 84 |
| Lỗi canonical, hreflang hoặc tiêu đề trùng | 0 | 0 |
| Tiêu đề tiếng Việt dài hơn 65 ký tự | 100/120 theo mốc đầu | 136/199 |
| Mô tả tiếng Việt dài hơn 160 ký tự | 40/120 theo mốc đầu | 9/199 |
| `LearningResource` | 0 theo danh mục loại trong bản giao việc | 429 |
| `lastmod` theo ngày build trong sitemap chính | Mọi URL | 0 |

So với 376 URL lúc nhận việc, nhánh nguồn thêm 59 URL tiếng Việt cho Thoát Điểm Mù. Nhóm 10–19 thêm 50, nhóm 20 thêm 5 và nhóm 21 thêm 4. MT-047 thêm 20 đường dẫn cho mỗi ngôn ngữ, tổng 100. Nhóm 22 chờ duyệt và không nằm trong sitemap. Độ dài là cảnh báo biên tập. Chưa có số liệu để đánh giá thay đổi CTR hay khả năng trích dẫn. Tiêu đề mới cho `/en` và bài biển báo dựa trên ý định đọc dự kiến. Mốc Search Console ở bản giao việc chỉ có lượt hiển thị và lượt bấm theo URL, còn thiếu bảng cụm từ, vị trí trung bình, báo cáo lập chỉ mục và sitemap.

## Tiêu đề trước và sau của 20 trang

Mốc trước là bản MT-047 ở vòng đầu. Bảng bỏ hậu tố chung `| Giao Thông Học Đường` để dễ so sánh.

| Trang | Tiếng Việt trước | Tiếng Việt sau | Tiếng Anh trước | Tiếng Anh sau |
|---|---|---|---|---|
| `/chuyen-de/mu-bao-hiem` | Mũ bảo hiểm | Mũ bảo hiểm đạt chuẩn: cấu tạo, nhãn và dấu CR | Helmets | Motorcycle Helmets in Vietnam: Parts, Labels and CR Mark |
| `/chuyen-de/nhan-biet-xe` | Nhận biết các loại xe | Nhận biết xe trên đường: xe đạp điện, xe máy và ô tô | Recognising vehicle types | Vehicle Types in Vietnam: E-Bikes, Motorcycles and Cars |
| `/chuyen-de/cau-tao-xe` | Cấu tạo xe đạp, xe đạp điện, xe máy | Cấu tạo xe đạp, xe điện và xe máy qua mô hình 3D | Inside bicycles, e-bikes and motorbikes | Bicycle, E-Bike and Motorbike Parts in 3D |
| `/chuyen-de/kiem-tra-xe` | Kiểm tra xe trước khi đi | Kiểm tra xe trước khi đi: phanh, đèn, còi và lốp | Check your vehicle before riding | Pre-Ride Checks: Brakes, Lights, Horn and Tyres |
| `/chuyen-de/sac-pin-an-toan` | Sạc pin xe điện an toàn | Sạc pin xe điện an toàn: nhận ra nguy cơ cháy | Charging e-vehicle batteries safely | Charging E-Bikes Safely: Spot Fire Hazards |
| `/duong-den-truong` | Con đường đến trường | Con đường đến trường: cách đi an toàn và ghép biển báo | The road to school | Routes to School in Vietnam: Safe Travel and Road Signs |
| `/diem-nguy-hiem` | Điểm nguy hiểm quanh trường – học sinh gửi | Điểm nguy hiểm trên đường đến trường qua ảnh học sinh | Dangerous spots around school – sent in by students | School-Route Hazards in Vietnam: Student Photo Reports |
| `/duong-den-truong/ngo-hem` | Ngõ, hẻm khu dân cư | Đi trong ngõ, hẻm an toàn: mép đường và lối ra khuất | Residential alleys and lanes | Narrow Alleys in Vietnam: Walking and Blind Exits |
| `/duong-den-truong/duong-lang` | Đường làng, đường thôn | Đi đường làng an toàn: gia súc, ổ gà và biển cảnh báo | Village roads | Vietnam’s Village Roads: Livestock, Potholes and Signs |
| `/duong-den-truong/cau-duong-ngam` | Cầu hẹp, đường ngầm | Qua cầu hẹp và đường ngầm: nhường xe, tránh nước tràn | Narrow bridges and fords | Narrow Bridges and Flooded Crossings in Vietnam |
| `/duong-den-truong/duong-sat` | Chỗ cắt đường sắt | Qua đường ngang đường sắt: đèn đỏ, rào chắn và vạch dừng | Railway crossings | Railway Crossings in Vietnam: Lights, Barriers and Stop Lines |
| `/duong-den-truong/duong-pho` | Đường phố lớn | Đi đường phố lớn: làn xe đạp và điểm mù xe tải, xe buýt | Big city streets | Busy Streets in Vietnam: Cycle Lanes and Vehicle Blind Spots |
| `/duong-den-truong/nga-tu` | Ngã tư | Qua ngã tư an toàn: đèn giao thông, vạch dừng và xe rẽ | Crossroads | Crossroads in Vietnam: Traffic Lights, Stop Lines and Turns |
| `/duong-den-truong/vong-xuyen` | Vòng xuyến | Qua vòng xuyến: nhận biết biển và nhường đường đúng bên | Roundabout | Roundabouts in Vietnam: Signs and Who Has Priority |
| `/duong-den-truong/thi-cong` | Đoạn đường thi công | Đi qua đoạn đường thi công an toàn: cách đi và biển báo | Roadworks | Roadworks in Vietnam: Warning Signs and Safe Routes |
| `/duong-den-truong/ben-xe-buyt` | Bến xe buýt | Đi xe buýt đến trường: chờ xe, lên xuống và qua đường | Bus stops | Bus Stops in Vietnam: Boarding, Getting Off and Crossing |
| `/duong-den-truong/qua-duong` | Qua đường | Đi bộ qua đường an toàn: vạch kẻ, đèn và cầu vượt | Crossing the road | Crossing Roads in Vietnam: Signals, Crosswalks and Footbridges |
| `/duong-den-truong/cong-truong-hoc` | Cổng trường | An toàn trước cổng trường: đi trên vỉa hè và qua đường | School gate | School Gates in Vietnam: Walking and Crossing Safely |
| `/duong-den-truong/deo-nui` | Đường đèo núi | Đi đường đèo an toàn: cua gấp, dốc và đá lở | Mountain passes | Mountain Roads in Vietnam: Sharp Bends, Slopes and Rockfalls |
| `/duong-den-truong/ben-pha` | Bến phà, bến đò | Qua bến phà, bến đò an toàn: lên xuống và mặc áo phao | Ferry and boat landings | Ferries in Vietnam: Boarding, Disembarking and Life Jackets |

## Thay đổi và mức ưu tiên

- **P0.** Chưa phát hiện lỗi chặn lập chỉ mục diện rộng trên bản build cục bộ.
- **P1 · V1.** Bổ sung 20 đường dẫn tiếng Việt và 80 bản dịch tương ứng. Phạm vi gồm năm chuyên đề, danh sách đường đến trường, 13 trạm và phần giới thiệu trang Điểm nguy hiểm. Nội dung lấy từ dữ liệu trạm, xe, bộ phận xe, mục kiểm, sạc pin và mũ bảo hiểm. Trang Điểm nguy hiểm chỉ xuất phần giới thiệu, không chứa bài gửi. Meta và breadcrumb dùng dữ liệu đã dịch. Thay đổi chính ở `src/seo/{pages,contentMeta,meta,useContentMeta}.ts`, các component chuyên đề và trạm, cùng rewrites sinh bằng `seo:sync-vercel`.
- **P1 · V2–V3.** Thêm `noindex` khi React chạy cho 404, các luồng công khai theo tài khoản hoặc phiên, và bản ngoại ngữ của Hoạt động, Thoát Điểm Mù và Văn bản luật khi nội dung chính chỉ có tiếng Việt. Hook dùng chung gỡ thẻ khi rời trang. Hồ sơ, khu quản trị, khu thầy cô, các phòng theo mã nội bộ và biểu mẫu gửi bài giữ chính sách crawl block bằng `robots.txt`, nay có cả bốn tiền tố ngôn ngữ. Các trang công khai có `noindex` vẫn cho phép bot tải để đọc thẻ. Crawl block là tín hiệu điều hướng cho bot, còn bảo vệ dữ liệu thuộc quyền truy cập của ứng dụng. Giữ canonical theo đường dẫn và khoá hành vi URL có `bt` và `de` bằng test. Xem `src/seo/{indexing,useNoIndex,meta,variants.test}.ts`, `src/app/Layout.tsx` và `public/robots.txt`.
- **P1–P2 · V4–V8.** Đưa chủ đề và bối cảnh Việt Nam lên đầu tiêu đề các trang chủ ngoại ngữ. Rút metadata bài học và tình huống, ưu tiên bài biển báo quanh trường. Thêm hướng dẫn đọc được cho A1, mô phỏng giao thông, nhường đường và góc nhìn tài xế. Chỉ bỏ `lastmod` suy từ ngày build trong sitemap chính. Menu ngôn ngữ dùng liên kết, giữ thao tác bàn phím và ghi nhớ lựa chọn. Khi trang hiện tại chỉ có nội dung tiếng Việt, chọn ngoại ngữ sẽ đi về trang chủ của ngôn ngữ được chọn. Bài học, chuyên đề và mô phỏng giáo dục có `LearningResource` dựa trên nội dung trang. Xem `src/seo/{pages,meta}.ts`, `src/components/LanguageSwitcher.tsx`, `src/i18n/dict/*/seo.ts` và `scripts/prerender.mjs`. [Schema.org LearningResource](https://schema.org/LearningResource), [Google về dữ liệu có cấu trúc](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), [Google về sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
- **P1 · V9.** Thêm `scripts/kiem_seo.mjs` và `npm run seo:check`, kiểm 120 mẫu đường dẫn từ router và đủ 13 mã trạm trong dữ liệu. Checker kiểm HTML, sitemap, rewrite, canonical, ngôn ngữ, liên kết, đồ thị trang mồ côi, JSON-LD, noindex và robots. Danh sách loại trừ ghi lý do theo luồng. Các trang Hoạt động dựng theo dữ liệu được kiểm mẫu rewrite. URL bài cụ thể và dữ liệu ở API cần kiểm khi phát hành.
- **P3 · V10–V13 và mục 6.** Đã soạn [bản đồ từ khóa](TU-KHOA.md), [câu hỏi nháp và kế hoạch nội dung](KE-HOACH-NOI-DUNG.md), [bảng bot và các quyết định chờ duyệt](CHO-DUYET.md). Chưa đưa nội dung nháp lên trang.

## Sửa ở vòng cuối

- Giữ thay đổi của cả hai bên trong sổ việc và sơ đồ code. Trong `src/pages/DiemMu/shared.tsx`, phần thẻ tìm kiếm giữ nguyên từ nhánh nguồn. Phần lập chỉ mục dùng `useNoIndex`. `src/diemMu/timKiem.ts` giống hệt nhánh nguồn.
- Viết metadata riêng cho 20 trang bằng cả năm thứ tiếng. Tiêu đề ngoại ngữ hoặc mô tả nêu bối cảnh Việt Nam. Chuyên đề mũ nói về cấu tạo, nhãn và dấu CR. Bài học mũ nói về cách đội và cài quai. Tiêu đề mới dài dưới 65 ký tự trước hậu tố tên website.
- Giữ nội dung và `h1` của trang. HTML tĩnh của trạm chỉ có mục Ghép biển khi có câu hỏi và không đánh số mục đó.
- Chuyển import lên đầu các tệp được nêu. Chạy Prettier với `--print-width 160` cho danh sách được giao. Sinh rewrites bằng `npm run seo:sync-vercel`.

## Nghiệm thu trong worktree

| Lệnh hoặc lượt kiểm | Kết quả |
|---|---|
| `npm run typecheck` | Mã 0. |
| `npm test -- src/i18n src/seo src/diemMu src/activity` | Mã 0. 19 tệp test, 562 test đạt và 1 test bỏ qua. Lượt song song với typecheck có một test quét tệp chạm timeout 5 giây. Chạy lại đúng lệnh sau build và Chrome đạt, không chỉnh timeout. |
| `npm run check:content` | Mã 0. Có 55 nhắc nhở về các mục chưa đối chiếu trong dữ liệu hiện có. |
| `npm run build` | Mã 0. Xuất 535 HTML, gồm 199 trang tiếng Việt và 84 trang mỗi thứ tiếng còn lại. Có cảnh báo của bước đối chiếu căn cứ, Vite SSR và Three.js. |
| `npm run seo:check` | Mã 0, 535 URL, 120 mẫu route, 429 `LearningResource`, 0 lỗi. Chạy dưới 1 phút. |
| Thử bỏ một trang trong `pages.ts` ở vòng đầu | Bỏ tạm chuyên đề Mũ bảo hiểm, dựng lại còn 471 HTML. Checker thoát mã 1 và báo `/chuyen-de/mu-bao-hiem — route chưa có HTML hoặc lý do loại trừ`. Khôi phục nguồn và đầu ra, checker trở lại mã 0. |
| Chrome ở vòng đầu với Vite Preview | 1366×900 và 390×844. Đã mở trang chủ đủ năm thứ tiếng, dùng bàn phím chuyển ngôn ngữ, kiểm nhớ lựa chọn và Escape, mở chuyên đề Mũ bảo hiểm, kiểm `noindex` và gỡ thẻ khi rời 404, kiểm bản tiếng Anh của Hoạt động. Xem ảnh chụp chuyên đề ở cả hai cỡ. Không ghi nhận lỗi console trong các lượt thử. |
| Đối chiếu 100 HTML ở vòng cuối | Tiêu đề và mô tả đúng nội dung đã soạn, tất cả `h1` khớp với bản vòng đầu. Các bản dịch nêu rõ bối cảnh Việt Nam. Mục Ghép biển của trạm không đánh số. |
| Chrome ở vòng cuối với Vite Preview chế độ demo | 1366×900 và 390×844. Gõ `ham` trả BM106–BM109, BM117 và BM120 ở cả hai cỡ. BM106 có `noindex`, BM101 không có. Kiểm hai trang mũ bảo hiểm, trạm thi công và 5 liên kết đổi ngôn ngữ cùng thao tác Enter, Escape và ghi nhớ lựa chọn. Không có lỗi console trong các lượt này. |
| Tham số trong Chrome ở vòng đầu | Cả hai cỡ đều mở và tải lại đúng `/tinh-huong/vx-nhuong-ben-trai?bt=1094392930` và `/mo-phong-tinh-huong-giao-thong?de=487`. `/sa-hinh-a1/thu?tb=ban-phim` mở đúng màn bàn phím. Canonical dùng URL không tham số. |

Bước build tự sinh `src/content/lawUsage.json`. Bản sinh đã được đưa về trạng thái gốc khi bàn giao để giữ diff trong phạm vi SEO.

## Chưa xác minh

- Rewrite và mã HTTP khi chạy trên Vercel. Vite Preview không áp dụng `vercel.json`. Trang không tìm thấy đã kiểm React và `noindex`, còn HTTP 404 thực thuộc phần chờ duyệt.
- LCP và CLS chưa đo vì phiên này không có lệnh Lighthouse cài sẵn. INP cần số liệu người dùng thật. Chưa thử điện thoại vật lý.
- Chưa xác minh việc Google lập chỉ mục các URL mới, lưu lượng bot thật hoặc số liệu sau phát hành. Cần chủ dự án cung cấp các tệp Search Console còn thiếu.
- Bản tiếng Trung, Nhật và Hàn cần người đọc bản ngữ soát trước khi dùng làm tài liệu phát hành.

## Hoàn tác

Không có migration và chỉ có thay đổi cục bộ. Để hoàn tác MT-047, dùng diff giữa `b880958` và bản bàn giao trên `codex/seo-geo`, rồi hoàn tác phần MT-047 đã chọn. Giữ nguyên cập nhật Thoát Điểm Mù từ nhánh nguồn. Sinh lại rewrites và chạy build cùng `seo:check` sau khi hoàn tác. Claude rà diff và xác minh trên môi trường triển khai khi được phép.
