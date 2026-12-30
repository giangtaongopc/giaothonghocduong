# Giao Codex: SEO, GEO và SEO đa ngôn ngữ cho giaothonghocduong.com

- **Mã việc:** MT-047 · **Người làm:** Codex · **Ngày giao:** 28/12/2026 · **Người chấm:** Claude, chủ dự án duyệt cuối.
- **Mục tiêu:** Google, Bing và công cụ tìm kiếm AI đọc đúng mọi trang công khai ở cả 5 thứ tiếng; người tìm thấy tiêu đề là hiểu trang nói gì.
- **Điểm quan trọng nhất:** nền SEO đã có và đang chạy. Việc của bạn là **vá các lỗ hổng ở mục 4**, không dựng lại hệ thống.
- Số liệu trong file này đo ngày 28/12/2026. Code hiện tại là căn cứ cuối cùng: đo lại trước khi sửa, thấy khác thì ghi vào báo cáo.

## 1. Cách làm việc

1. Đọc theo thứ tự: `AGENTS.md`, phần quy tắc của `multitask.md`, file này, rồi dòng "SEO, chia sẻ, trang tĩnh" và "Đa ngôn ngữ" trong `website/docs/CODEBASE_MAP.md`. Repo không có `README.md`, `CLAUDE.md` hay `tiendo.md` ở gốc; tiến độ ghi ở `multitask.md`.
2. **Làm trong thư mục riêng**, vì thư mục `D:\giaothonghocduong` đang có nhiều thay đổi dở của người khác. Chủ dự án hoặc bạn chạy một lần:

   ```powershell
   git -C D:\giaothonghocduong worktree add -b codex/seo-geo D:\giaothonghocduong-seo origin/feat/thoat-diem-mu
   Set-Location D:\giaothonghocduong-seo\website
   npm ci
   ```

   Sau đó chỉ sửa trong `D:\giaothonghocduong-seo`. Không sửa gì ở `D:\giaothonghocduong`.
3. **Không commit, push, merge hay deploy.** Quy định này thay cho phần "commit và push" trong `AGENTS.md` và `multitask.md` đối với riêng việc này. Claude đọc diff, kiểm rồi mới đưa lên web.
4. Bắt đầu: thêm dòng MT-047 `Đang làm` vào `multitask.md` trong thư mục riêng. Xong: chuyển `Chờ kiểm`, thêm mục nhật ký, phần commit ghi "chưa commit".
5. Làm thẳng các việc ở mục 4, không dừng lại chỉ để phân tích hay hỏi. Chỉ dừng khi thiếu quyền, thiếu thông tin bắt buộc, hoặc việc nằm ở mục 6.
6. Lệnh npm chạy bằng PowerShell, đường dẫn bắt đầu bằng `D:\` **chữ hoa** (chạy từ `d:\` bản build bị nhân đôi React). Vitest chạy trong Git Bash trên máy này bị lỗi.

## 2. Đã có sẵn, không làm lại

| Phần | Hiện trạng | Nằm ở |
| --- | --- | --- |
| Công nghệ | Vite + React (SPA), HTML xuất sẵn lúc build, Vercel. Không phải Next.js | `website/scripts/prerender.mjs` |
| Trang xuất sẵn | 426 trang: 170 tiếng Việt, 64 trang cho mỗi thứ tiếng Anh, Trung, Nhật, Hàn | `website/src/seo/pages.ts` |
| Đường dẫn ngôn ngữ | Tiếng Việt không tiền tố; `/en`, `/zh`, `/ja`, `/ko` giữ nguyên slug tiếng Việt | `website/src/i18n/index.ts` |
| Hreflang, x-default, canonical, `<html lang>`, og:locale | Đủ trên cả 426 trang; hai chiều; canonical riêng từng thứ tiếng; 0 lỗi | `prerender.mjs`, `src/app/Layout.tsx` |
| Tiêu đề, mô tả | Không trùng nhau trên 426 trang; mỗi trang đúng một `h1` | `src/seo/meta.ts` |
| Sitemap | `/sitemap.xml` sinh lúc build; `/sitemap-hoat-dong.xml` sinh từ database | `prerender.mjs`, `api/hoat-dong.js` |
| Trang Hoạt động | Hàm Vercel dựng HTML; có JSON-LD Article, VideoObject, ImageGallery | `website/api/`, `src/activity/` |
| `llms.txt` | Sinh lúc build | `llmsTxt()` trong `src/seo/pages.ts` |
| JSON-LD | Organization, WebSite (mọi trang), BreadcrumbList (155 trang tiếng Việt), FAQPage (`/hoi-dap`) | `index.html`, `src/seo/pages.ts` |
| Chuyển hướng | `www` và `*.vercel.app` về tên miền chính; `/tu-dung-nga-tu` về trang mới | `website/vercel.json` |
| Biến thể `?bt=`, `?de=`, `?quay=1`… | Canonical đã bỏ phần sau dấu `?`, sitemap không chứa tham số | `Layout.tsx` |
| Trang nguồn, minh bạch | `/nguon`, `/minh-bach`, `/van-ban-luat` (8 văn bản) | |
| Bot | Gửi thử User-Agent của Googlebot, bingbot, GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot vào `/en`: đều 200. Đây là giả tên bot từ một máy, chưa chứng minh bot thật không bị chặn | `website/public/robots.txt` |

## 3. Bẫy của repo, đọc trước khi sửa

- Thêm trang công khai: thêm vào `src/seo/pages.ts`, rồi `npm run seo:sync-vercel`. `vercel.json` lệch danh sách thì build dừng. **Không sửa tay** phần `rewrites`.
- Đường dẫn không có HTML xuất sẵn đều trả `app.html`, mã 200, tiêu đề chung của website. Vì vậy mã 200 **không** chứng minh trang tồn tại.
- Không gắn canonical, robots hay nội dung riêng của một trang vào `index.html`: mọi trang dùng chung khung này.
- Sửa chữ chung trong `index.html` thì phải sửa `SITE_VI` và `SITE_TEXT` trong `prerender.mjs`.
- Khoá dịch là **nguyên câu tiếng Việt**. Đổi một tiêu đề hay mô tả tiếng Việt thì phải sửa khoá ở cả 4 tệp `src/i18n/dict/{en,zh,ja,ko}/seo.ts` (hoặc khu vực tương ứng); `dict.test.ts` báo câu thiếu.
- CSP chỉ cho `script-src 'self'`: không chèn `<script>` chạy mã viết thẳng trong HTML. JSON-LD thì được.
- Chữ xuất sẵn (`.seo-static`) bị ẩn khi có JavaScript, rồi React thay bằng giao diện thật. Nội dung đó phải **khớp với thứ người dùng thấy trên trang**; không nhét thêm chữ chỉ dành cho bot.
- `npm run build` tự sinh lại `src/content/lawUsage.json`. Đó không phải thay đổi của bạn, ghi rõ khi bàn giao.
- Tên thương hiệu là **Giao Thông Học Đường**. "Thoát Điểm Mù" là tên một phân hệ (`alternateName`), không ghép thành tên website. Có một website khác tên miền `giaothonghocduong.com.vn` dễ bị nhầm, nên trang chủ phải giữ tên thương hiệu và tên miền rõ ràng.
- Đây là dự án của học sinh, không phải cơ quan nhà nước hay trường học: không dùng `EducationalOrganization` hay `GovernmentOrganization`.

## 4. Việc phải làm

### Đợt 1: lỗ hổng lập chỉ mục (P1, làm trước)

**V1. Trang công khai chưa có HTML xuất sẵn.** Các trang sau không có trong sitemap, HTML trả về chỉ có tiêu đề chung "Giao Thông Học Đường – Đi học an toàn", và cũng không đặt tiêu đề riêng khi React chạy:

- `/chuyen-de/mu-bao-hiem`, `/chuyen-de/nhan-biet-xe`, `/chuyen-de/cau-tao-xe`, `/chuyen-de/kiem-tra-xe`, `/chuyen-de/sac-pin-an-toan`
- `/duong-den-truong` và từng trạm `/duong-den-truong/:id` (danh sách trong `src/route/stations.ts`)
- `/diem-nguy-hiem`: đã có tiêu đề trong `STATIC_META`, thiếu HTML xuất sẵn. Chỉ xuất phần giới thiệu, không đưa bài học sinh gửi vào.

`/chuyen-de/mu-bao-hiem` và `/duong-den-truong/thi-cong` đã có người bấm từ Google dù đang thiếu tiêu đề, nên làm hai nhóm này trước. Cần có: tiêu đề, mô tả, `h1`, nội dung lấy từ dữ liệu sẵn có trong code, breadcrumb, liên kết từ trang liên quan, đủ 5 thứ tiếng khi từ điển đã có bản dịch, và trình duyệt đặt đúng tiêu đề đó.

**V2. Trang không nên lập chỉ mục.** Hiện chỉ phân hệ Thoát Điểm Mù và Văn bản luật có `noindex` khi cần. Thêm `noindex` từ phía React cho:

- trang 404 (`src/pages/NotFound.tsx`);
- trang tài khoản, phòng thi, tiện ích: `/dang-nhap`, `/dangnhap`, `/doi-mat-khau`, `/dat-lai-mat-khau`, `/ho-so`, `/chung-nhan`, `/verify/:code`, `/vao/:ma`, `/thi…`, `/khao-sat…`, `/may-chieu`, `/phu-huynh`, `/xem-mau-xe`, `/tinh-huong/in`, `/sa-hinh-a1/giam-khao`, `/sa-hinh-a1/phong`, `/sa-hinh-a1/vao/:ma`, `/sa-hinh-a1/kiem-tra-ban-phim`, `/choi/lai-xe/demo`. Đọc `src/app/router.tsx` để rà đủ;
- bản `/en`, `/zh`, `/ja`, `/ko` của trang có nội dung chỉ bằng tiếng Việt, ví dụ `/en/hoat-dong/…`.

Tách phần gắn `noindex` thành một hook dùng chung, thay vì chép lại từ `src/pages/DiemMu/shared.tsx`. Khi rời trang phải gỡ thẻ. `robots.txt` đang chặn `/admin`, `/giao-vien`, `/ho-so`… nhưng chưa chặn bản có tiền tố ngôn ngữ (`/en/ho-so`): bổ sung. Trang đã bị `robots.txt` chặn thì bot không đọc được `noindex`; chọn một cách cho mỗi trang và ghi lý do.

**V3. Kiểm tham số địa chỉ.** Viết test khoá lại hành vi đang đúng: `/tinh-huong/<mã>?bt=<số>` và `/mo-phong-tinh-huong-giao-thong?de=<số>` có canonical không tham số, không vào sitemap, mở lại vẫn ra đúng cảnh. Không đụng bộ sinh tình huống. Con số "gần 700 biến thể" là do chủ dự án cung cấp, chưa đối chiếu.

### Đợt 2: tăng lượt bấm và nội dung đọc được (P1–P2)

**V4. Tiêu đề và mô tả.** 148/170 tiêu đề tiếng Việt dài hơn 65 ký tự, 42/170 mô tả dài hơn 160 ký tự. Con số này chỉ là dấu hiệu, Google không quy định độ dài cứng; điều cần là ý chính nằm ở đầu và không bị cắt mất.

- Ưu tiên `/en` (56 lượt hiển thị, 0 lượt bấm) và `/kien-thuc/bien-bao-quanh-truong` (37 lượt hiển thị, 0 lượt bấm). Tiêu đề `/en` đang là "Giao Thông Học Đường – Travel to school safely": người đọc tiếng Anh không biết đây là web về luật và điểm mù giao thông Việt Nam. Xem cả `/zh`, `/ja`, `/ko`.
- Số liệu còn quá ít để kết luận. Xin chủ dự án xuất cụm từ tìm kiếm và vị trí trung bình (mục 7); chưa có thì vẫn sửa theo ý định tìm kiếm, ghi rõ là phỏng đoán.
- Bản dịch phải nói rõ là giao thông **Việt Nam**.

**V5. Trang ứng dụng quá mỏng.** `appPages()` chỉ xuất `h1`, một câu mô tả và câu "hãy bật JavaScript". Bổ sung nội dung thật (cách dùng, có những bài nào, căn cứ luật, liên kết) cho `/sa-hinh-a1`, `/mo-phong-tinh-huong-giao-thong`, `/nhuong-duong`, `/choi`, đủ 5 thứ tiếng, lấy từ dữ liệu và chữ sẵn có trên trang.

**V6. `lastmod` không thật.** Sitemap đang ghi ngày build cho mọi trang. Chỉ ghi ngày khi biết chính xác nội dung đổi lúc nào; không biết thì bỏ `lastmod`.

**V7. Nút chọn ngôn ngữ** (`src/components/LanguageSwitcher.tsx`) dùng `<button>`, nên trang sau khi chạy JavaScript không có liên kết sang bản dịch. Đổi thành `<a href>` tới đúng trang tương ứng, giữ nguyên hình thức, thao tác bàn phím và việc nhớ lựa chọn. Trang chỉ có tiếng Việt vẫn phải xử lý hợp lý.

**V8. Dữ liệu có cấu trúc.** Thêm loại phù hợp với nội dung đang hiển thị, ví dụ `LearningResource` cho bài học, chuyên đề và tình huống. Đọc tài liệu chính thức của schema.org và Google trước khi thêm. Không thêm `AggregateRating`, `Review`, `Course`, `SearchAction` hay video không có thật.

### Đợt 3: công cụ kiểm tự động

**V9.** Viết `website/scripts/kiem_seo.mjs` và lệnh `npm run seo:check`, đọc `dist/` sau khi build, không thêm thư viện, chạy dưới 1 phút, thoát mã 1 khi có lỗi. Kiểm:

- mỗi địa chỉ trong sitemap có tệp HTML và có rewrite;
- tiêu đề, mô tả không trống, không trùng; đúng một `h1`; canonical trỏ về chính nó; `lang` đúng;
- hreflang hai chiều, có x-default, không trỏ tới trang không tồn tại;
- liên kết nội bộ không gãy, không có trang mồ côi, không lẫn ngôn ngữ (trừ liên kết chuyển ngôn ngữ);
- JSON-LD đọc được, đúng loại cho phép;
- không trang nào trong sitemap bị `noindex` hoặc bị `robots.txt` chặn;
- **mọi đường dẫn công khai trong `router.tsx`** phải hoặc có HTML xuất sẵn, hoặc nằm trong danh sách loại trừ có ghi lý do. Đây là phần ngăn lỗi V1 lặp lại.

Độ dài tiêu đề và mô tả chỉ cảnh báo, không làm trượt.

### Đợt 4: nghiên cứu và đề xuất, chỉ viết tài liệu

**V10. Từ khoá.** Lập bảng: từ khoá, thứ tiếng, ý định tìm kiếm, trang đích hiện có, trang còn thiếu, nguồn. Nhóm: thương hiệu; điểm mù xe tải, container, ô tô; thứ tự xe qua giao lộ và giải sa hình; thực hành A1; an toàn giao thông học đường; tiếng Anh ("Vietnam traffic rules", "truck blind spot simulator"…) và nhóm tương đương tiếng Trung, Nhật, Hàn. Mỗi dòng ghi "đã có dữ liệu" hoặc "đề xuất". Người dùng còn tìm "B2", nhưng theo Luật 36/2024 hệ hạng bằng lái đã đổi: nội dung phải đối chiếu tên hạng hiện hành trong `/van-ban-luat`.

**V11. Câu hỏi cho công cụ trả lời (AEO).** `/hoi-dap` đã có 14 câu trong `src/content/faq.ts`, gồm điểm mù xe tải, vị trí dừng cạnh container và xe nào đi trước. Chỉ soạn **bản nháp** cho phần còn thiếu, ví dụ: người đủ 16 tuổi được lái xe gì, người nước ngoài cần biết gì, học sa hình sao cho hiểu. Mỗi câu có: trả lời thẳng, giải thích, phạm vi áp dụng, điều – khoản trích từ dữ liệu văn bản luật trong repo, ngày kiểm tra, liên kết mô phỏng. Ghi "chờ chủ dự án và thầy cô duyệt", chưa đưa lên trang.

**V12. Đối thủ và kế hoạch nội dung.** Xem trang công khai của `https://www.laixemay.com/` và 3–5 website cùng lĩnh vực: cấu trúc, ý định tìm kiếm, phần họ có mà mình thiếu và ngược lại. Không chép nội dung. Từ đó lập kế hoạch 30, 60, 90 ngày và bản đồ liên kết nội bộ giữa trang chủ đề, trang bài và trang mô phỏng.

**V13. Bot AI.** Lập bảng bot tìm kiếm, bot tìm kiếm AI, bot huấn luyện, bot do người dùng gọi, theo tài liệu chính thức từng hãng (kèm đường dẫn, ngày xem). `robots.txt` hiện cho phép tất cả vào phần công khai; muốn đổi thì đề xuất, không tự đổi. `llms.txt` chỉ là thử nghiệm, không hứa hẹn tác dụng.

## 5. Được sửa những gì

**Được sửa:** `src/seo/`, `scripts/prerender.mjs`, `scripts/kiem_seo.mjs`, `public/robots.txt`, `index.html` (phần `<head>`), `src/i18n/dict/` cho câu mới, `package.json` (chỉ thêm lệnh `seo:check`), test liên quan, `vercel.json` qua `seo:sync-vercel`, `docs/CODEBASE_MAP.md`; và ở component trang, chỉ phần tiêu đề, `noindex`, thẻ liên kết, `alt`.

**Không được:**

- đổi lối chơi, bộ sinh theo hạt giống, thuật toán nhường đường, vật lý, giao diện diện rộng, database, đăng nhập, API, Edge Function;
- xoá hay đổi địa chỉ trang đang chạy;
- thêm công cụ đo lường. Chính sách dữ liệu của website đang cam kết **"không theo dõi bằng công cụ của bên thứ ba"** (`src/content/privacy.ts`), người dùng là học sinh, và CSP cũng chặn. Google Analytics, Tag Manager hay Clarity chỉ là đề xuất trong báo cáo; mặc định đo bằng Search Console và Bing Webmaster Tools;
- tự viết hay suy diễn điều luật; chỉ trích từ dữ liệu đã có trong repo;
- bịa lượng tìm kiếm, độ khó, thứ hạng, đánh giá chuyên gia, giải thưởng, đối tác; dùng "số 1", "đầu tiên tại Việt Nam"; hứa thứ hạng Google hay việc được AI trích dẫn;
- viết "có người dùng ở 11 quốc gia": dữ liệu chỉ cho thấy trang **được hiển thị** ở đó;
- tạo hàng loạt trang mỏng; cài thư viện hay dùng dịch vụ trả phí;
- đọc hay in `.env.local`; đưa hồ sơ dự thi, dữ liệu học sinh vào tài liệu; tắt Chrome bằng `taskkill /IM chrome.exe`.

## 6. Chỉ đề xuất, chờ chủ dự án hoặc Claude quyết

- **Trả mã 404 thật** cho địa chỉ không tồn tại. Cần thay luật "mọi đường dẫn khác → `app.html`" trong `vercel.json`, đụng tới mọi trang ứng dụng. Viết phương án và rủi ro.
- **Mở thêm nhóm Thoát Điểm Mù cho Google.** Nhóm 1–20 (81 tình huống) đã mở ngày 28/12/2026 theo chủ dự án. Nhóm 21 mở ngày 28/12, nhóm 22 mở ngày 29/12, nhóm 23, 24, 25 và 26 mở ngày 30/12 (đủ 26 nhóm, 100 tình huống). Bản Anh, Trung, Nhật, Hàn của Thoát Điểm Mù chưa mở: chờ chủ dự án duyệt, không tự mở.
- Trang ổn định riêng cho từng câu trong đề thi (hiện là `?de=`), nếu nghiên cứu từ khoá cho thấy có người tìm.
- Đổi chính sách bot, đổi cấu hình bảo mật Vercel, thêm công cụ đo lường.
- Người biết tiếng Trung, Nhật, Hàn đọc lại bản dịch: hiện chưa có ai đọc.

## 7. Số liệu Search Console làm mốc

Chủ dự án chụp ngày 28/12/2026, khoảng 3 tháng, tìm kiếm Web. Chỉ có lượt bấm và lượt hiển thị.

| Trang | Bấm | Hiển thị | | Quốc gia | Bấm | Hiển thị |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | 10 | 29 | | Việt Nam | 17 | 289 |
| `/sa-hinh-a1` | 2 | 4 | | Nhật Bản | 0 | 6 |
| `/nguon` | 1 | 4 | | Hoa Kỳ | 0 | 3 |
| `/minh-bach` | 1 | 4 | | Brazil | 0 | 2 |
| `/chuyen-de/mu-bao-hiem` | 1 | 3 | | Syria, Canada, Venezuela, Hàn Quốc, Ả-rập Xê-út, Anh | 0 | 1 mỗi nước |
| `/en/minh-bach` | 1 | 3 | | (còn 1 nước ở trang sau) | | |
| `/duong-den-truong/thi-cong` | 1 | 1 | | | | |
| `/choi-nhanh` | 1 | 1 | | | | |
| `/en` | 0 | 56 | | | | |
| `/kien-thuc/bien-bao-quanh-truong` | 0 | 37 | | | | |

Cần xin thêm chủ dự án: tệp xuất tab Cụm từ tìm kiếm và Trang (có vị trí trung bình), báo cáo Lập chỉ mục trang, báo cáo Sơ đồ trang web. Thiếu thì ghi là thiếu và làm tiếp phần khác.

## 8. Nghiệm thu

Chạy trong `D:\giaothonghocduong-seo\website`:

```powershell
npm run typecheck
npm test -- src/i18n src/seo src/diemMu src/activity
npm run check:content
npm run build
npm run seo:check
```

- [ ] Mọi trang ở V1 có tiêu đề riêng, nội dung và nằm trong sitemap; số trang không ít hơn 426.
- [ ] `seo:check` thoát mã 0; cố tình bỏ một trang khỏi `pages.ts` thì nó báo lỗi (ghi lại kết quả thử này).
- [ ] Hreflang, canonical, tiêu đề trùng: vẫn 0 lỗi như mốc ban đầu.
- [ ] Mở trình duyệt với bản build: 5 thứ tiếng, nút chọn ngôn ngữ, một trang ở V1, trang 404, `/tinh-huong/vx-nhuong-ben-trai?bt=1094392930`, `/mo-phong-tinh-huong-giao-thong?de=487`, `/sa-hinh-a1/thu?tb=ban-phim` (máy tính và điện thoại 390 px). Không có lỗi mới trong console, giao diện không đổi.
- [ ] Đo LCP, CLS trước và sau bằng Lighthouse nếu có sẵn; không có thì ghi "chưa đo". INP cần dữ liệu người dùng thật, không suy ra từ Lighthouse.

`vite preview` không đọc `vercel.json`, nên rewrite và mã trạng thái chỉ kiểm chắc được sau khi lên web. Ghi rõ phần đó là "chưa xác minh". Lệnh nào lỗi do có sẵn từ trước thì chứng minh bằng cách chạy trên bản chưa sửa.

## 9. Bàn giao

Để trong `website/docs/seo-geo/`:

| Tệp | Nội dung |
| --- | --- |
| `BAO-CAO.md` | Hiện trạng trước, lỗi theo P0–P3, đã sửa gì, tệp nào, số trước và sau, kết quả từng lệnh, phần chưa xác minh, cách hoàn tác |
| `TU-KHOA.md` | V10 |
| `KE-HOACH-NOI-DUNG.md` | V11, V12: bản nháp hỏi – đáp, đối thủ, kế hoạch 30/60/90 ngày, liên kết nội bộ |
| `CHO-DUYET.md` | V13 và mục 6: từng việc, lý do, rủi ro, ai quyết (chủ dự án hay Claude) |

P0: chặn lập chỉ mục diện rộng. P1: ảnh hưởng rõ tới việc được tìm thấy. P2: tối ưu thêm. P3: dài hạn. Chưa thấy lỗi P0 nào tính đến 28/12/2026.

Kết thúc phiên, trả lời chủ dự án bằng tiếng Việt, ngắn gọn: đã sửa gì, số trước và sau, việc nào cần chủ dự án quyết, việc nào cần Claude xem. Chia đợt nếu hết phiên giữa chừng: xong trọn đợt nào thì ghi `BAO-CAO.md` đợt đó rồi mới sang đợt sau.
