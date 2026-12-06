# Hướng dẫn cho AI làm việc trong repository

Đọc file này trước khi sửa code. Bản đồ chi tiết: [website/docs/CODEBASE_MAP.md](website/docs/CODEBASE_MAP.md).

## Bắt đầu một tác vụ

- Ứng dụng nằm trong `website/`; chạy các lệnh npm tại thư mục này. Alias `@/` trỏ tới `website/src/`.
- Đọc mục tính năng liên quan trong bản đồ, rồi đọc code thật và test trước khi sửa. Bản đồ là chỉ dẫn, code hiện tại là căn cứ cuối cùng.
- **Sổ giao việc chung `multitask.md` (gốc repo) – bắt buộc:** đọc trước khi làm; nhận việc thì ghi dòng `Đang làm`; làm xong phải kiểm tra, commit, push rồi ghi mục nhật ký phiên bản (commit, đã sửa/thêm gì, kiểm tra đã chạy, trạng thái web) và chuyển sang `Chờ kiểm`.
- Kiểm tra `git status --short`; giữ nguyên các thay đổi và file chưa được theo dõi của người dùng. Không tự dọn file hoặc khôi phục hàng loạt.
- `tasknew.md`, `taskcanlam.md` và các prompt trong `Doc/` là ghi chép theo thời điểm; đối chiếu với yêu cầu hiện tại. Các dòng công việc cũ không tự tạo thêm phạm vi hoặc quyền triển khai.
- Game 3D (`/hanh-trinh-den-truong`, `/game-3d`, `/game-3d-lab`) đã gỡ ngày 06/12/2026 để giảm dung lượng Vercel; chủ dự án dừng phát triển game, chỉ làm nội dung. Không thêm lại game hay tệp 3D/âm thanh lớn vào `website/public/` khi chưa được chủ dự án yêu cầu.
- Viết giao diện, thông báo và giải thích cho người dùng bằng tiếng Việt. Giữ đúng dấu tiếng Việt và encoding UTF-8.

## Các ràng buộc kiến trúc cần giữ

- Giữ logic mô phỏng thuần TypeScript tách khỏi React/Three.js. Các engine dùng seed phải tái lập được; không thêm `Math.random()` vào `website/src/scenarioA/` hoặc `website/supabase/functions/_shared/algo/`.
- Dùng lại mô hình xe, `SafeCanvas` và cơ chế 2D dự phòng hiện có. Giữ lazy loading cho các cảnh 3D để không kéo Three.js vào trang không cần nó.
- Thông số hình học vùng mù lấy từ `website/src/game/vision/specs.ts`. Khi đổi kích thước, gương hoặc mắt tài xế, kiểm tra cả hình vẽ, phép truy vấn và dữ liệu sinh từ thông số đó. Phân biệt số giả định với số có nguồn.
- `website/src/contest/ui/QuestionView.tsx` dùng chung cho Thi đấu, Chơi nhanh và xem trước. `website/src/scenarioA/QuestionView.tsx` là component khác. Kiểm tra nơi sử dụng trước khi thay hợp đồng props.
- Điểm, thời gian hợp lệ, đáp án và phân quyền của chế độ trực tuyến phải được kiểm soát ở server. UI chỉ hiển thị dữ liệu được phép; không đưa đáp án chưa được công bố vào payload học sinh.
- Quyền frontend không thay thế RLS hoặc kiểm tra trong RPC/Edge Function. Với hàm `security definer`, giữ kiểm tra quyền, `search_path` an toàn và grant/revoke rõ ràng theo mẫu hiện có.
- Frontend chỉ dùng Supabase publishable/anon key. Không đưa service role key hoặc secret vào `VITE_*`, tài liệu, log hay commit. Đọc `.env.example` để biết tên cấu hình; không in nội dung `.env.local`.
- Nội dung luật, ý nghĩa biển và căn cứ an toàn phải theo nguồn đã đối chiếu. Không tự bịa trích dẫn, thông số hoặc đánh dấu đã kiểm chứng khi chưa kiểm chứng.

## Dữ liệu và migration

- Migration chính nằm ở `website/supabase/migrations/`, không phải thư mục `supabase/` ở gốc.
- Đọc các migration mới hơn trước khi kết luận một hàm SQL đang làm gì: nhiều hàm được `create or replace` qua nhiều đợt.
- Để thay schema/hành vi đã triển khai, mặc định thêm migration số tiếp theo sau số lớn nhất thực tế; không giả định sửa file cũ sẽ cập nhật database đang chạy.
- Ngoại lệ đã có trong repo: script sinh seed cập nhật vùng đánh dấu trong `042_learn_content.sql` và `064_learn_reseed.sql`. Xem phần dữ liệu sinh trong bản đồ; không sửa tay vùng sinh tự động.
- Test database dùng PGlite và Supabase stubs, không chứng minh migration đã chạy trên Supabase thật. Báo rõ kiểm tra cục bộ và triển khai thực tế.
- Thực hiện thao tác database thật, gửi email hoặc triển khai theo phạm vi người dùng đã cho phép trong phiên hiện tại; không suy ra từ ghi chép triển khai cũ.

## Kiểm tra và cập nhật

Từ `website/`:

```sh
npm run typecheck
npm test -- src/contest
npm test -- supabase/tests/evalPrepost.test.ts
npm run check:content
npm run build
```

Chọn test đúng phần thay đổi; hai lệnh test trên là ví dụ, không phải yêu cầu chạy cho mọi tác vụ. Cấu hình Vitest hiện chạy `src/**/*.test.ts` và `supabase/tests/**/*.test.ts` trong môi trường Node. Kiểm thử trình duyệt là bước riêng nếu sửa luồng UI. Sửa tài liệu thuần túy thì kiểm tra đường dẫn và diff, không cần build.

Chủ dự án cho phép thường trực commit và push phần việc đã hoàn thành, sau khi kiểm tra, lên nhánh Git đích của tác vụ. Chỉ đưa vào commit các thay đổi trong phạm vi được giao. Sau khi push, báo mã commit, nhánh và trạng thái web nếu có triển khai tự động.

Khi thêm, đổi tên hoặc di chuyển module, cập nhật `website/docs/CODEBASE_MAP.md`. Khi kết thúc, báo những gì đã đổi, kiểm tra nào đã chạy và phần nào chưa xác minh; không báo test/build/triển khai thành công nếu chưa thực hiện.
