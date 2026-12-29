# MT-047 · Việc chờ duyệt

## Bot và cách đọc tín hiệu

Tài liệu chính thức xem ngày 28/12/2026. Dự án có quy tắc chung cho phần công khai và danh sách đường dẫn riêng được chặn. Chưa đổi chính sách cho từng hãng hay loại bot.

| Hãng | Tìm kiếm web | Tìm kiếm hoặc câu trả lời AI | Huấn luyện | Theo yêu cầu người dùng | Tài liệu chính thức |
|---|---|---|---|---|---|
| Google | Googlebot | Googlebot cho các tính năng của Google Search | Google-Extended điều khiển một số cách dùng nội dung đã thu thập để huấn luyện Gemini, đồng thời điều khiển grounding cho một số sản phẩm ngoài Search | Các fetcher theo sản phẩm có mục riêng trong tài liệu | [Googlebot và danh sách crawler](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers), [Google-Extended](https://developers.google.com/crawling/docs/google-extended), [kiểm soát nội dung dùng trong AI của Google](https://developers.google.com/search/docs/fundamentals/gen-ai-controls) |
| Microsoft | Bingbot | Dùng chỉ mục Bing cho trải nghiệm tìm kiếm. Chưa xác minh token AI riêng trong tài liệu crawler đã xem | Chưa xác minh token riêng | Chưa xác minh token riêng | [Danh sách crawler Bing](https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0), [xác minh Bingbot](https://www.bing.com/webmasters/help/verify-bingbot-2195837f) |
| OpenAI | — | OAI-SearchBot dùng để tìm trang cho ChatGPT Search | GPTBot | ChatGPT-User thực hiện thao tác theo yêu cầu; quy tắc robots có thể không áp dụng cho yêu cầu do người dùng khởi tạo | [OpenAI Bots](https://developers.openai.com/api/docs/bots) |
| Anthropic | — | Claude-SearchBot hỗ trợ tìm kiếm | ClaudeBot | Claude-User lấy nội dung theo câu hỏi của người dùng. Trình duyệt do Anthropic vận hành có nhận diện Claude-Agent được mô tả riêng | [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) |
| Perplexity | — | PerplexityBot thu thập để hiện và liên kết nguồn | Tài liệu xác nhận PerplexityBot phục vụ tìm kiếm | Perplexity-User truy xuất theo yêu cầu người dùng và thường không áp dụng quy tắc robots như crawler | [Perplexity Crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers) |

Google-Extended là token robots, không phải User-Agent HTTP riêng. Các phản hồi 200 khi đổi tên User-Agent trong mốc bàn giao chỉ đo phản hồi từ máy kiểm tra. Muốn xác nhận bot thật, dùng Search Console/Bing Webmaster Tools và nhật ký máy chủ, kiểm theo hướng dẫn xác minh của hãng. [Tổng quan crawler và fetcher của Google](https://developers.google.com/crawling/docs/crawlers-fetchers/overview-google-crawlers).

[llms.txt](https://llmstxt.org/) là một đề xuất để công cụ đọc nội dung có điểm vào thuận tiện. Giữ bản đang sinh và đánh giá khả năng dùng liên kết theo ngữ cảnh. Chưa có dữ liệu đo tác động hay cơ sở hứa thứ hạng hoặc trích dẫn.

## Quyết định đang chờ

| Việc | Phương án | Rủi ro cần kiểm | Người quyết |
|---|---|---|---|
| HTTP 404 thật | Tạo fallback Vercel phân biệt route ứng dụng và đường dẫn không tồn tại. Duy trì danh sách từ router và kiểm redirect, đường dẫn động hợp lệ, đường dẫn ngôn ngữ, tài nguyên và API trước khi đổi | Catch-all đang phục vụ đường dẫn SPA, gồm đường dẫn theo mã. Danh sách thiếu làm hỏng liên kết trực tiếp hoặc route có dữ liệu động | Chủ dự án duyệt, Claude thử cấu hình và kiểm thực tế |
| Mở thêm Thoát Điểm Mù | Chủ dự án xác nhận từng nhóm đủ ảnh, luật và nội dung. Rà lại nhóm được duyệt, mở theo đợt trong `timKiem.ts`, sinh lại sitemap và dùng URL Inspection | Mốc ban đầu của MT-047 chỉ mở nhóm 1–9 với 37 cảnh trong 81 cảnh đã dựng. Đến 29/12, nhánh gốc đã có commit mở thêm nhóm 10–21. Khi tích hợp, sinh lại sitemap để giữ phần đã mở, rồi xác nhận riêng các nhóm còn lại | Chủ dự án quyết nhóm, Claude kiểm từng đợt |
| URL ổn định cho câu thi | Giữ liên kết `?de=` hiện có. Chỉ lập trang cho câu có nhu cầu và có giải thích, căn cứ, mô phỏng đọc được độc lập | Nhiều URL mỏng, câu hỏi thay phiên bản, trùng trang công cụ, nguồn câu thi cần đối chiếu | Chủ dự án quyết sau khi có dữ liệu, thầy cô kiểm nội dung |
| Chính sách bot và cấu hình Vercel | Giữ nguyên chính sách công khai hiện tại. Nếu muốn tách bot huấn luyện, đánh giá theo token và rà lại đường dẫn riêng trong từng nhóm User-Agent | Có thể giảm khả năng hiển thị ở một số sản phẩm hoặc vô tình bỏ quy tắc chặn đường dẫn riêng. Robots không phải cơ chế cấp quyền | Chủ dự án quyết chính sách, Claude thử và giữ CSP |
| Đo lường | Dùng Search Console và Bing Webmaster Tools. Chỉ lập đề xuất riêng nếu cần Analytics, Tag Manager hay Clarity | Trang phục vụ học sinh, có cam kết không theo dõi bằng công cụ bên thứ ba và CSP hiện có. Cần xem điều khoản, quyền riêng tư và quy trình đồng ý trước khi đổi | Chủ dự án quyết, Claude rà chính sách |
| Dịch tiếng Trung, Nhật, Hàn | Nhờ người đọc bản ngữ soát tiêu đề, thuật ngữ giao thông, nút thao tác và phần luật tham khảo | Một bản dịch đọc tự nhiên vẫn có thể sai thuật ngữ hoặc bối cảnh Việt Nam | Chủ dự án chọn người soát, Claude đối chiếu sau duyệt |
| Dữ liệu Search Console | Xuất Cụm từ và Trang có vị trí trung bình, báo cáo Lập chỉ mục trang và Sitemap | Số hiển thị thấp và dữ liệu gộp URL chưa giải thích được ý định hay nguyên nhân CTR | Chủ dự án cung cấp, Claude kiểm xu hướng |
