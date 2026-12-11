# Giao Thông Học Đường – Website game tuyên truyền điểm mù xe lớn

Website vừa học vừa chơi cho học sinh: bài học an toàn giao thông ngắn, chuyên đề 3D về điểm mù xe container,
màn chơi tình huống, bảng xếp hạng tuần và chứng nhận có mã QR.

Stack: React 19 + Vite + TypeScript · React Three Fiber + drei · Zustand · React Router · Tailwind CSS 4 · Supabase (Postgres, Auth, Edge Functions, pg_cron).

## Chạy thử trên máy

```bash
npm install
npm run dev          # mở http://localhost:5173
```

Chưa cấu hình Supabase thì website chạy **chế độ demo**: học và chơi đầy đủ, chỉ không lưu điểm / đăng nhập.

```bash
npm test             # unit test logic (hình học vùng mù, mô phỏng xe rẽ, chấm điểm, khớp cấu hình DB)
                     # + test quyền database: chạy mọi migration trên PGlite (supabase/tests)
npm run build        # kiểm tra kiểu + build production vào dist/
npm run preview      # xem bản build
```

## Đã có gì (đợt 1)

| Phần | Trang | Trạng thái |
|---|---|---|
| 1. Trang chủ | `/` | Hero + linh vật “Bảo”, vì sao quan trọng, sơ đồ 4 vùng mù, hành trình |
| 2. Kiến thức | `/kien-thuc`, `/kien-thuc/:slug` | 6 bài: biển báo, xe đạp điện, mũ bảo hiểm, đi đúng làn, giao lộ, điểm mù – thẻ lật + quiz |
| 3. Chuyên đề | `/chuyen-de/diem-mu` | Cuộn kể chuyện 3D: camera bay quanh xe, bật từng vùng mù, mô phỏng xe rẽ cho thấy thùng xe cắt góc; 10 nguyên tắc vàng |
| 3. Trò chơi | `/choi`, `/choi/:id` | Bản đồ “từ nhà đến trường”. **Màn 2 “Đặt đúng vị trí” hoàn chỉnh** (3D + bản 2D dự phòng). Màn 1, 3 đang xây dựng |
| 4. Thành tích | `/xep-hang`, `/chung-nhan`, `/tra-cuu`, `/verify/:code` | Xếp hạng tuần (lọc trường/lớp, tiến bộ nhiều nhất), chứng nhận in/PDF + QR, tra cứu công khai |
| 4. Hỗ trợ | `/giao-vien` | Thống kê lớp, lỗi hay gặp, mã trường, giáo án 15’/45’, góc phụ huynh |
| Tài khoản | `/dang-nhap`, `/ho-so` | Học sinh: biệt danh + lớp (ẩn danh, có CAPTCHA). Thầy cô: email. Gắn email, xoá tài khoản |

### Màn “Đặt đúng vị trí” hoạt động thế nào

4 tình huống: xe container **rẽ phải, đi thẳng, rẽ trái, lùi**. Học sinh chọn chỗ dừng xe đạp điện, bấm “Đèn xanh”,
xe chạy theo **mô phỏng động học đầu kéo + rơ-moóc** (`src/game/logic/truck.ts`) – thùng xe tự cắt vào phía trong cua
như thật. Vị trí an toàn/nguy hiểm được **tính bằng hình học** (vùng mù + đường quét của xe), không gán tay; unit test
đảm bảo đáp án thiết kế khớp với mô phỏng.

## Chế độ lái xe góc nhìn thứ nhất (đang làm theo giai đoạn)

“Một con đường – hai vai”: học sinh lái xe máy hoặc ngồi ghế tài xế container trên cùng một đoạn phố.
Đang ở **GĐ1 – giao thông tự chạy** (nền móng mô phỏng):

- Trang demo: `/choi/lai-xe/demo` – nhìn từ trên cao, thanh trượt mật độ xe, seed, tốc độ mô phỏng,
  nút “Kiểm tra 10 phút” chạy ngay trên trình duyệt (in ra dấu vân tay trạng thái: cùng seed → cùng chuỗi).
- `src/game/traffic/` – **TypeScript thuần** (không React/three/DOM, không `Math.random`), test bằng Vitest:
  - `network.ts` mạng làn: polyline theo độ dài cung, làn trái/phải, làn nối tiếp, làn con xe máy;
  - `idm.ts` bám xe trước (Intelligent Driver Model), cập nhật “ballistic”, `v ≥ 0`;
  - `laneChange.ts` chuyển làn MOBIL: xi nhan ≥ 1 s, xe sau ở làn đích không phải phanh gắt hơn `b_safe`;
  - `occupancy.ts` bảng chiếm chỗ theo làn (khung bao các góc OBB) để tìm xe trước/sau;
  - `sim.ts` bước cố định 1/60 s + bộ tích luỹ, sinh xe ở đầu làn theo khoảng cách, huỷ xe về pool;
  - `invariants.ts` kiểm tra độc lập: không chồng xe (OBB), khoảng cách đầu–đuôi > 0, không kẹt quá 60 s;
  - `maps/straightRoad.ts` dữ liệu đường thẳng 3 làn mỗi chiều (làn sát lề cho xe máy, 2 làn con).
- `src/game/drive/` – phần vẽ: xe instancing theo loại (container dùng đúng kích thước `logic/truck.ts`),
  đường dựng từ cấu hình, bản 2D dự phòng khi không có WebGL.

```bash
npx vitest run src/game/traffic   # ~50 test, gồm bất biến 10 phút × 30 xe × 6 seed và mật độ cao
```

Thông số tốc độ, khoảng cách trong mô phỏng là **thông số trò chơi**, không phải trích dẫn quy định pháp luật.

## Chế độ thi đấu (đang làm theo giai đoạn – đặc tả `Doc/promptcauhoi.md`)

4 đội × 4 học sinh, 4 phần thi (biển báo · tình huống · xe ưu tiên · quy tắc an toàn), phòng “đủ thiết bị” /
“ít thiết bị”. Đã xong:

**GĐ1 – nền dữ liệu & bảo mật** (`supabase/migrations/012_contest_foundation.sql`):
- Kho nội dung + **lịch sử sửa** tự động; nháp → chờ duyệt → đã duyệt → ngừng dùng. Trigger **chặn duyệt** khi thiếu
  căn cứ (`contest_basis_problems`, bản TypeScript `src/lib/contestBasis.ts` – test bắt hai bên ra cùng mã lỗi).
- Bộ đề, phòng thi, đội, chỗ ngồi (mã chỉ lưu bản băm), lượt câu hỏi (mốc giờ server), câu trả lời (idempotency key),
  tạm dừng, nhật ký điều hành (chỉ thêm), kết quả chốt (không sửa được), token máy chiếu; dọn phòng hết hạn bằng pg_cron.
- **Không cấp quyền bảng nào** cho anon/authenticated: học sinh chỉ xem câu qua `contest_my_state` / `contest_get_round`.
- Realtime: kênh private `contest:<room_id>`, client chỉ gửi presence.

**Sa hình A1 · GĐ1 – bản thử điều khiển** (`src/game/sahinh/*`, `src/pages/SaHinh/*`, `027_sa_hinh_trial.sql`):
- Lõi thuần TypeScript, tất định (bước 1/60 s, `fmath.ts` chỉ dùng phép tính IEEE cơ bản – không Math.sin/atan2 – để server
  chạy lại chuỗi lệnh ở GĐ3 cho cùng kết quả). Lệnh điều khiển chung (`commands.ts`, lượng tử hoá + ghi chuỗi lệnh nén) do
  `keyboard.ts` (`HoldAdapter`: phím mũi tên / WASD và nút cảm ứng), `touch.ts` (nghiêng – tuỳ chọn), `gamepad.ts` tạo ra.
  Sân 4 bài `course.ts` (`EXAM_COURSE` trong `config.ts`, gần đúng), vật lý `physics.ts`, lượt chạy `session.ts`; vẽ 3D
  `Scene3D.tsx` (camera sau lưng xe), 2D `render2d.ts` (toàn sân + bản đồ nhỏ).
- `sa_trial_log` (khách gọi được, kiểm khoảng giá trị, giới hạn theo IP đã băm) lưu số liệu ẩn danh; `admin_sa_trials` (quyền "stats" + 2 lớp).

**Chơi nhanh · GĐ-E – quản trị người dùng + thống kê** (`026_admin_users_stats.sql`; `src/pages/Admin/Users.tsx`,
`src/pages/Admin/QuickStats.tsx`, `src/lib/adminUsersApi.ts`, `src/lib/adminStatsQuick.ts`):
- Quyền mới `users`, `stats` – mọi hàm `contest_require` (quyền + 2 lớp aal2). Khoá / đổi biệt danh / gỡ bảng xếp hạng /
  xử lý báo cáo / duyệt năm sinh / sửa ngưỡng đều bắt buộc lý do và ghi `admin_actions` (chỉ thêm – trigger chặn sửa / xoá).
- `profiles.locked_at` → `account_status.locked`, không lưu điểm, không có trên `rank_board`; client tự đăng xuất.
- `quick_answer_log` (trigger từ câu trả lời một mình + phòng, kể cả khách) là nguồn thống kê; các hàm `admin_stats_*` chỉ
  trả số liệu tổng hợp. Tiến bộ theo tuần = tỉ lệ đúng theo tuần thứ N kể từ tuần đầu chơi của mỗi tài khoản; Excel 6 trang tính.

**Chơi nhanh · GĐ-D – điểm & xếp hạng** (`024_ranking.sql`; `src/quick/RankBoard.tsx`, `src/lib/rankApi.ts`):
- `rank_daily` (materialized view, pg_cron `rank-refresh` 5 phút) tính lại từ lịch sử: Chơi nhanh mỗi câu lần đầu đúng trong
  ngày (VN) + màn 3D điểm cao nhất mỗi màn trong ngày, trần `rank_daily_cap` (3.000). `rank_board(period, province)` chỉ trả
  hạng / ảnh / biệt danh / tỉnh / điểm + `report_key` băm; chỉ tài khoản `can_save_scores`.
- `rank_report` (đăng nhập, ≤ 10/ngày), `rank_anomalies` (chạm trần, quá nhiều câu/ngày) – quản trị xử lý ở GĐ-E.

**Chơi nhanh · GĐ-C – chơi nhanh** (`023_quick_play.sql`; `src/pages/Quick/*`, `src/quick/*`, `src/lib/quickApi.ts`;
Edge Function `quick-room`, `quick-media`):
- Cách chơi mặc định: 5 chế độ (biển báo · câu hỏi · tình huống · sắp xếp xe · tổng hợp) lấy câu kho đã duyệt; chế độ ít hơn
  `quick_mode_min_questions` câu → "Sắp ra mắt". 5/10/20 câu, độ khó tuỳ chọn. Điểm theo giây dùng lại lõi Giải đấu.
- Chơi một mình (`quick_solo_*`) và phòng mã 6 số kiểu quiz.com (`quick_room_*`): vé ngẫu nhiên trên máy (chỉ lưu băm),
  không cần đăng nhập; phòng chờ, mời ra, khoá phòng, câu chung, thống kê phương án, bục 1–2–3; vào lại cùng máy.
- Chống phá: tạo phòng qua Edge Function (Turnstile khi có `TURNSTILE_SECRET_KEY`), ≤ 3 phòng mở / máy, ≤ 5 / tài khoản,
  ngưỡng IP rộng (cấu hình ở `app_settings`); dọn phòng `quick-cleanup` 10 phút / lần.
- Điểm của tài khoản được lưu điểm ghi từng câu vào `quick_score_events` (GĐ-D tính điểm xếp hạng).

**Chơi nhanh · GĐ-A – tài khoản** (`022_accounts.sql`; `src/lib/accountApi.ts`, `src/lib/avatars.tsx`, `src/pages/Profile.tsx`,
`src/pages/ParentConsent.tsx` `/phu-huynh`, `src/pages/Terms.tsx` `/dieu-khoan`; Edge Function `parent-consent` (Resend)):
- 3 cách đăng nhập: Google (OAuth), email + mật khẩu (≥ 8, xác minh email), mã học sinh. Thông báo lỗi chung (`authMessages.ts`).
- Hồ sơ bắt buộc: biệt danh, năm sinh (khai một lần, sửa → `birth_year_requests` quản trị duyệt), khu vực (34 tỉnh, đổi ≤ 2
  lần / 30 ngày), ảnh đại diện có sẵn (`avatars`). Tài khoản mã HS: khu vực theo tỉnh của trường, không cần phụ huynh.
- Luật "được lưu điểm" `can_save_scores` (email xác minh + hồ sơ đủ + phụ huynh đồng ý nếu năm nay − năm sinh ≤ 16):
  `submit-score` không ghi lượt khi chưa đủ (phiên `unsaved`); xếp hạng tuần / tiến bộ / chứng nhận chỉ tính tài khoản đủ.
- Phụ huynh: `parent-consent` tạo mã (≈ 244 bit, chỉ lưu băm, chỉ đi vào thư) → `/phu-huynh#t=` Đồng ý / Không / Rút lại;
  bằng chứng: email, thời điểm, phiên bản chính sách. Đăng nhập Google: trigger xoá họ tên / ảnh Google.

**GĐ8 – vận hành** (`021_contest_ops.sql`; `scripts/load/contest-load.mjs`; `.github/workflows/supabase-keepalive.yml`;
tài liệu `Doc/van-hanh-ngay-thi.md`):
- Bớt tin realtime: `contest_answer` chỉ báo cả phòng khi câu chung đóng sớm (trước: mỗi câu trả lời một tin cho cả phòng);
  `useRoomLive` gộp tin dồn dập + lệch 50–450 ms, kênh nối lại → tải lại trạng thái. Chỉ mục `contest_answers(round_id)`.
- Keep-alive: GitHub Actions gọi `contest_server_time` 2 ngày/lần (secret `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`).
- Script tải: `setup [--dry]` / `run` / `cleanup` – 80 người chơi (4 phòng đủ thiết bị + 1 phòng ít thiết bị) trên Supabase
  thật bằng khoá công khai + phiên của từng tài khoản thử; báo cáo p50/p95/p99, lỗi, tin realtime, Edge Function, media.

**GĐ7 – kết quả** (`020_contest_results.sql`; `src/pages/Teacher/contest/ResultsPanel.tsx`, `src/pages/Contest/Projector.tsx`,
`src/contest/standings.ts`):
- Xếp hạng tính ở server (`contest_standings`): tổng điểm P1–4 giảm dần → bằng điểm: tổng thời gian các câu ĐÚNG ít hơn →
  vẫn bằng: câu hỏi phụ (phần 0 của bộ đề; `contest_tiebreak_start` sau khi kết thúc trận, chỉ các đội đang bằng hạng trả
  lời, lượt chung ở cả hai loại phòng, 0 điểm, đội đúng nhanh nhất xếp trên). Đủ thiết bị: trận tự kết thúc khi mọi bạn
  xong phần mình (`contest_next`).
- Chốt kết quả (`contest_results_finalize`): bản `contest_results` không sửa / xoá được (trigger) + SHA-256 của dữ liệu;
  sau khi chốt câu trả lời / lượt của phòng bị khoá. Bản chốt không có mã HS / họ tên.
- Báo cáo (`contest_room_report`, chỉ chủ phòng) → Excel 5 trang tính (`buildXlsxBook`): tổng hợp đội, từng người (mã HS,
  họ tên, lớp), từng câu, câu sai nhiều nhất, thông tin + mã băm.
- Máy chiếu (`contest_viewer_state`): khung 16:9, bảng điểm nhảy số + đổi chỗ (FLIP), câu chung đang chạy (lựa chọn chỉ
  sau khi hiện đáp án, đáp án đúng chỉ khi đã đóng), tiến độ từng bạn ở phòng đủ thiết bị, bục 1–2–3–4; giảm chuyển động
  → đổi tức thì. Học sinh xem bảng xếp hạng sau trận (`contest_my_standings`).

**GĐ6 – bốn phần thi** (`019_contest_puzzle.sql`; trang `/admin/kho-de/bien-4-manh`, `/admin/kho-de/quay-clip`):
- P1 biển 4 mảnh: kho chưa có biển QCVN → câu 4 mảnh làm từ câu biển báo MỘT biển của bộ 600 (`admin_contest_puzzle_candidates`).
  Máy quản trị cắt hình gốc thành lưới 2×2 (`src/contest/tiles.ts`, đọc tệp gốc trên máy – canvas không đọc ảnh R2 khác
  tên miền), tải 4 mảnh lên kho, `admin_contest_make_puzzle` tạo câu `sign_puzzle` (mã `<câu gốc>-4M`, mảnh + mảnh đặc
  trưng gắn vào câu: cột `tiles_media_ids`, `key_tile`). Mở 1 mảnh / `piece_sec` giây, thứ tự ngẫu nhiên hoặc mảnh đặc
  trưng sau cùng (GĐ5).
- P2: công cụ quay clip từ engine 3D (mô phỏng giao thông ngã tư / đường thẳng, seed → cùng diễn biến, 4 góc máy,
  5–10 giây, WebM 854×480 qua `canvas.captureStream` + `MediaRecorder`) → lưu kho nguồn "engine". Đọc đề: video phát 1
  lần; trả lời: nút "Xem lại" (giờ vẫn chạy).
- P3: sắp xếp kéo thả + nút ▲▼; ghép xe – chức năng bằng nút bấm lớn (thay danh sách thả xuống); 40–30–20–10 (GĐ5).
- P4: hình ảnh quy tắc an toàn + câu chỉ chữ của bộ 600.

**GĐ5 – lõi câu hỏi thời gian thực** (`018_contest_play.sql`; màn hình thi `src/pages/Contest/Play.tsx`, bảng điều hành
`src/pages/Teacher/contest/PlayPanel.tsx`):
- Lượt câu tạo NGAY khi tới lượt (giờ server): đọc đề (chưa có lựa chọn) → trả lời (tính giờ từ `revealed_at`) → đóng
  (hết giờ + ân hạn 1,5 giây / mọi đội đã trả lời / giáo viên đóng). Đủ thiết bị: học sinh tự "Câu tiếp" (`contest_next`);
  ít thiết bị: giáo viên giao câu chung (`contest_team_next`), hết phần → cổng sẵn sàng phần sau (`contest_part_start`).
- `contest_answer(round, device, idem, response)`: chỉ nhận lựa chọn (thời gian / điểm tính ở server, sửa giờ máy vô tác
  dụng), khoá idempotency + unique (chỗ, câu) → gửi lại bao nhiêu lần cũng một dòng; không trả đúng / sai.
- Chấm: câu chọn theo giây (`contest_speed_points` = `speedPoints`); Phần 3 xếp hạng 40–30–20–10, chốt khi mọi người
  cùng câu đã xong (`contest_finalize_ranks`). Bản SQL của `isCorrect` / `speedPoints` có test so khớp.
- Tạm dừng cả phòng (ít thiết bị, bắt buộc lý do): đồng hồ phòng đứng yên, không nhận trả lời; tiếp tục → mọi mốc chưa
  tới lùi đúng bằng khoảng dừng. Cho làm lại câu / cộng giờ (bắt buộc lý do), kết thúc trận.
- Hình của lượt: `contest-media` action `round_media` (chỉ mảnh biển đã mở, hình nguyên biển khi đã đóng).
- Test: `supabase/tests/contestPlay.test.ts` (vào lại, idempotency, tạm dừng, ân hạn, 40–30–20–10, làm lại, sang phần).

**GĐ4 – phòng thi & bảo mật vào phòng** (`017_contest_rooms.sql`; trang `/giao-vien/phong`, `/thi`, `/may-chieu`):
- Tạo phòng từ bộ đề "Sẵn sàng" của mình: câu hỏi CHÉP CỐ ĐỊNH vào phòng; 2–4 đội; đủ thiết bị (4 chỗ/đội, phần = chỗ,
  giáo viên đổi được) hoặc ít thiết bị (1 máy/đội, 1–4 thành viên gắn tài khoản cùng trường).
- Mã phòng 6 ký tự + mã chỗ 8 ký tự từ bảng 31 ký tự không gây nhầm (bỏ 0 O 1 I L), ngẫu nhiên an toàn
  (`contest_random_code`), dùng 1 lần, hết hạn 12 giờ; database chỉ lưu `sha256(pepper | loại | mã)` – pepper trong
  Supabase Vault (`contest_token_pepper`). Phiếu in kèm QR (`/thi#p=…&c=…`, phần # không gửi lên máy chủ web).
- Vào phòng = tài khoản mã học sinh CÙNG TRƯỜNG + mã chỗ → phòng chờ (giáo viên thấy mã HS, lớp, họ tên thật, biệt danh)
  hoặc tự duyệt. Nhận chỗ là một câu UPDATE có điều kiện (`contest_seat_take`) + unique (phòng, tài khoản).
- Giới hạn thử (sai mã): tài khoản 5 lần / 10 phút · phòng 60 lần / 10 phút (chỉ chặn tài khoản đã sai ở phòng đó) ·
  IP 300 lần / 10 phút; giáo viên gỡ chặn. Hàm vào phòng trả kết quả thay vì raise để lần sai được ghi lại.
- Vào lại: cùng máy (mã thiết bị trong trình duyệt) → vào ngay; máy khác → mã vào lại 6 ký tự (10 phút, 1 lần) + giáo
  viên xác nhận, máy cũ thấy "đang dùng trên thiết bị khác". Mời ra (bắt buộc lý do) → chặn khỏi phòng.
- Cổng sẵn sàng (tải trước hình / video của phần qua `contest-media` action `room_media`), bỏ qua người vắng (bắt buộc
  lý do; ít thiết bị = cả đội ở phần đó), bắt đầu → KHOÁ phòng, đếm ngược theo giờ server (`src/contest/clock.ts`).
- Máy chiếu `/may-chieu#t=<mã xem 24 ký tự>` (không cần đăng nhập, 1–24 giờ, huỷ được): tên phòng, đội, biệt danh, điểm.
- Họ tên thật học sinh (`student_names`): giáo viên của trường ghi ở "Tài khoản học sinh"; chỉ giáo viên trường / quản trị thấy.
- Test: `supabase/tests/contestRooms.test.ts` (20 test chống vào phòng + B9); tranh chấp chỗ đồng thời chạy trên DB thật
  (`supabase/tests/live/seat-race.md`).

**GĐ3 – bộ đề & giáo viên** (`014_contest_sets.sql`, trang `/giao-vien/bo-de`):
- Giáo viên / quản trị (không cần quyền kho đề) chỉ đọc câu **ĐÃ DUYỆT**; danh sách câu không kèm đáp án, chỉ xem trước
  từng câu mới thấy (`contest_teacher_preview`, áp luôn phần chỉnh chưa lưu).
- Bộ đề của ai người đó sửa (bộ đề người khác → "không tìm thấy"); lưu cả bộ đề một lần, chống ghi đè bằng số phiên bản.
  Câu thừa hưởng nội dung + căn cứ từ kho – giáo viên chỉ chỉnh thời gian, điểm, cách mở mảnh (để trống = theo kho).
- Chọn tay, **bốc ngẫu nhiên theo nhãn / độ khó**, **gợi ý theo khu vực** (ưu tiên câu mang nhiều nhãn khu vực đã chọn
  nhất – câu biển báo tính cả nhãn của biển – rồi "thường gặp", còn thiếu lấy ngẫu nhiên). Câu hỏi phụ (≤ 5) cho trường
  hợp bằng điểm.
- Kiểm tra hợp lệ: đủ 4 phần, mỗi phần có câu, không trùng câu, câu còn được duyệt (`contest_set_problems`).
- Giáo viên xem trước hình / video: Edge Function `contest-media` (action `sign`) chỉ cấp đường dẫn cho media đã duyệt
  hoặc thuộc biển / câu đã duyệt (`contest_staff_media_ids`).

**GĐ2 – kho nội dung & dashboard admin** (`013_contest_bank.sql`, Edge Function `contest-media`, trang `/admin/kho-de`):
- Câu hỏi (6 dạng), biển báo, hình & video, nhãn; lưu có chống ghi đè (số phiên bản); sửa nhãn / độ khó / thời gian /
  điểm không phải duyệt lại, sửa nội dung / căn cứ thì phải duyệt lại; câu biển báo **thừa hưởng căn cứ của biển**.
- **Nhập file Excel / CSV** theo mẫu tải từ dashboard: kiểm tra từng dòng (báo đúng số dòng Excel), chạy thử trên máy
  chủ, chỉ ghi khi mọi dòng hợp lệ (`admin_contest_import` – không nhập nửa vời); nhập lại cùng mã → cập nhật.
- **Xem trước như học sinh** (khung điện thoại / máy tính) – `src/contest/roundView.ts` là bản sao của
  `contest_round_view`, test so khớp từng trường ở mọi pha. Màn hình câu hỏi kiểu Kahoot: `src/contest/ui/QuestionView.tsx`.
- Media lưu **Cloudflare R2 riêng tư**, xem qua đường dẫn ký 15 phút; máy chủ xoá EXIF/GPS, chặn SVG có mã chạy, vô
  hiệu hoá metadata MP4 (`supabase/functions/_shared/mediaSanitize.ts`). Trùng tệp (sha256) → dùng lại bản cũ.
- Điều 27 (xe ưu tiên) **tự trích nguyên văn** từ `Doc/36_2024_QH15_444251.docx`:
  `node --experimental-strip-types scripts/gen_dieu27.ts` → `src/content/dieu27.ts` (test so khớp từng chữ;
  `check_content_basis` quét khi build); nút “Chèn các xe theo Điều 27” khi soạn câu Phần 3.
- Kho đề và `/admin/nhat-ky` (nhật ký hệ thống) đòi **đăng nhập 2 lớp (TOTP)** – lần đầu vào sẽ hiện mã QR.

```bash
npx vitest run supabase/tests   # quyền (RLS), kho đề, import, xem trước khớp SQL, làm sạch media – chạy trên PGlite
```

Cấu hình R2 cho Edge Function `contest-media` (Supabase → Edge Functions → Secrets): `R2_ACCOUNT_ID`, `R2_BUCKET`,
`R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` (API token của R2 chỉ cấp quyền “Object Read & Write” cho đúng bucket;
bucket **không** bật truy cập công khai / r2.dev). Deploy:
`npx supabase functions deploy contest-media --project-ref <ref> --use-api`.

## Cấu trúc thư mục

```
src/
  app/            Router, layout (thanh trên + thanh tab điện thoại)
  pages/          Các trang (Home, Knowledge/, Topic/, Play/, Leaderboard, Certificates, Verify, Teacher/…)
  components/     UI dùng chung: Mascot, FlipCard, Quiz, TrafficSign, CertificateView, Turnstile…
  content/        Bài học + 10 nguyên tắc vàng (có trường sources)
  game/
    logic/        Hàm thuần có test: geometry, blindZone, truck (động học), world, scoring
    components/   3D: Truck, Scooter, World (ngã tư), BlindZoneMeshes, CameraRig, SafeCanvas, Sprites
    levels/       Mỗi màn 1 thư mục: config.ts (khớp DB), logic.ts, Scene.tsx, Board2D.tsx, Game.tsx
    LevelShell.tsx  Giới thiệu → chơi → kết quả (sao, lỗi, câu hỏi củng cố, lưu điểm)
  lib/            supabase.ts (chỉ anon key), api.ts, auth.tsx, schemas.ts (zod), progress.ts
supabase/
  migrations/     001_init.sql (bảng + RLS + hàm + cron), 002_teacher_safety.sql
  functions/      submit-score (con đường DUY NHẤT ghi điểm), delete-account
```

## Kết nối Supabase (khi triển khai thật)

1. Tạo project trên supabase.com (nên tạo thêm 1 project riêng để thử nghiệm).
2. Trong thư mục `website/`:
   ```bash
   npx supabase init
   npx supabase link --project-ref <ref>
   npx supabase db push                       # chạy 001, 002
   npx supabase functions deploy submit-score
   npx supabase functions deploy delete-account
   npx supabase functions deploy manage-students   # cấp / khoá tài khoản học sinh
   npx supabase secrets set ALLOWED_ORIGIN=https://ten-mien-cua-ban
   ```
3. Dashboard → Authentication:
   - Bật **Email** (thầy cô: mật khẩu hoặc đường dẫn email; học sinh: mã + mật khẩu do giáo viên cấp).
   - **Tắt Anonymous sign-ins** (từ migration 008 học sinh không tự tạo tài khoản nữa).
   - Providers → Email: “Confirm email” bật; độ dài mật khẩu tối thiểu nên đặt 8.
   - Bật **CAPTCHA** (Cloudflare Turnstile), dán *secret key* vào đây.
   - `Site URL` / `Redirect URLs`: chỉ tên miền chính thức.
4. Tạo trường và mã tham gia (SQL editor):
   ```sql
   insert into public.schools (name, join_code) values ('THCS Ví Dụ', 'VIDU-7A2B');
   ```
5. Cấp quyền giáo viên (sau khi thầy cô đăng nhập và tạo hồ sơ):
   ```sql
   update public.profiles set role = 'teacher', school_id = '<id trường>' where id = '<user id>';
   ```
5b. Chạy thêm theo thứ tự `003_service_role_grants.sql` → `004_admin.sql` → `005_provinces_wards.sql` → `006_schools_admin.sql` → `007_admin_stats.sql`
    (dán từng file vào SQL Editor → Run; file nào cũng chạy lại được nhiều lần).
    - `005`: 34 tỉnh/thành theo 6 vùng + 3.321 xã/phường – **tự sinh** bằng `python scripts/gen_admin_units.py`
      từ `Doc/vietnam-sap-nhap-phuong-xa-moi.xlsx` (sửa file Excel rồi chạy lại script, không sửa tay file SQL).
    - `006`: trường có xã/phường, địa chỉ, SĐT (ẩn/hiện), logo; tạo luôn bucket Storage `school-logos` (PNG/JPG/WebP ≤ 300 KB).
    - `007`: thống kê cho trang quản trị (chỉ admin gọi được).
    - `008`: vai trò **super_admin** (admin hiện có tự thành super admin) + bảng `admin_permissions` (super admin bật/tắt
      từng mục cho admin); **mã tỉnh** (34 mã 2 chữ) + **mã trường** (2–4 chữ, không trùng trong tỉnh);
      **tài khoản học sinh** (`login_code`, `school_year`, `must_change_password`, `archived_at`); sửa lại mọi hàm admin
      để kiểm tra đúng quyền. Kiểm tra được bằng PGlite (Postgres chạy trong Node) trước khi chạy thật.
    - `009`: phần lớp trong mã học sinh dài tối đa 8 chữ/số. `010`, `011`: mở Trạm 1, Trạm 3.
    - `012`: **chế độ thi đấu – nền dữ liệu & bảo mật**; `013`: **kho nội dung cho dashboard** (mục “Chế độ thi đấu”
      ở trên). Chạy sau 008, không phụ thuộc 009–011. `npm test` chạy mọi migration trên PGlite và kiểm tra quyền trước.
6. Tạo `.env.local` từ `.env.example`, điền `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_TURNSTILE_SITE_KEY` (file này **không bao giờ** commit).

### Tạo admin đầu tiên
1. Mở web, vào **Đăng nhập → tab Thầy cô**, nhập email của bạn, bấm đường dẫn trong email, hoàn tất hồ sơ.
2. Supabase → SQL Editor, chạy (thay email của bạn – gõ trực tiếp trong SQL Editor, không gửi qua chat):
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'email-cua-ban@gmail.com');
   ```
   (Sau khi chạy migration 008, tài khoản admin này tự thành **super admin**.)
3. Vào **/admin** (bố cục riêng, menu trái – chỉ hiện mục được phép):
   - **Tổng quan**: lượt chơi, học sinh đã chơi, điểm TB 7 ngày (so với 7 ngày trước), biểu đồ 14 ngày, trường hoạt động nhiều nhất.
   - **Trường học**: tạo/sửa trường theo tỉnh + xã/phường (ô chọn có tìm kiếm không dấu), **mã trường** (tự gợi ý), địa chỉ, SĐT, logo.
     Không tạo được 2 trường cùng tên trong cùng xã/phường; mã trường không đổi được khi đã có tài khoản học sinh.
   - **Giáo viên**: cấp/thu quyền theo email, gán trường.
   - **Tài khoản học sinh**: chọn trường rồi cấp như giáo viên (cần quyền “Cấp tài khoản học sinh”).
   - **Điểm số**: lọc theo thời gian/tỉnh/trường/màn; bảng theo trường, lỗi hay gặp, lượt chơi; **tải Excel (.xlsx)**.
   - **Quản trị viên** (chỉ super admin): cấp quyền admin theo email, bật/tắt 10 mục: xem tổng quan, xem trường,
     tạo/sửa trường, quản lý giáo viên, cấp tài khoản học sinh, xem điểm số, tải Excel, kho đề thi đấu,
     duyệt nội dung thi đấu, xem nhật ký hệ thống (3 mục cuối cần migration 012 + đăng nhập 2 lớp).
   - Giáo viên sửa logo, địa chỉ, SĐT (chọn ẩn/hiện với học sinh) của trường mình ở **/giao-vien**.

### Đăng nhập & tài khoản học sinh
- **Thầy cô / quản trị**: email + mật khẩu (tự tạo tài khoản, quên mật khẩu → email đặt lại tại `/dat-lai-mat-khau`)
  hoặc nhận đường dẫn đăng nhập qua email. Tài khoản cũ dùng đường dẫn đặt mật khẩu ở trang Hồ sơ.
- **Học sinh**: giáo viên cấp ở **/giao-vien → Tài khoản học sinh**: nhập lớp (7A2), năm học, từ số – đến số, mật khẩu
  ban đầu chung cho cả lớp → in phiếu / tải Excel phát cho học sinh. Mã: `HN-ND-7A2-05` = mã tỉnh – mã trường – lớp – số thứ tự.
  Lần đầu đăng nhập học sinh bắt buộc đổi mật khẩu + đặt biệt danh (`/doi-mat-khau`).
- Cấp theo **năm học** (từ 01/8 sang năm học mới). Mã đang có người dùng → phải tích xác nhận mới khoá tài khoản cũ và cấp lại.
  Đầu năm học có nút “Khoá tài khoản năm học cũ”. Học sinh chuyển trường: trường cũ khoá, trường mới cấp mã mới.
- Kỹ thuật: tài khoản học sinh là tài khoản Supabase Auth với email **nội bộ** `hnnd7a205@hocsinh.invalid` (tên miền
  `.invalid` không bao giờ nhận thư); tạo / cấp lại mật khẩu / khoá qua Edge Function `manage-students` (service role).
  Mật khẩu ban đầu không lưu ở đâu cả.

### Gửi email đăng nhập (SMTP)
Email mặc định của Supabase chỉ gửi được cho thành viên team Supabase → phải cấu hình SMTP riêng:
- Gmail: bật xác minh 2 bước → tạo **App Password** (myaccount.google.com/apppasswords).
- Supabase → Authentication → Emails → **SMTP Settings**: host `smtp.gmail.com`, port `465`,
  username = địa chỉ Gmail, password = App Password, sender name `Giao Thông Học Đường`.
  (App Password chỉ nhập trong dashboard Supabase – không đặt vào repo hay `.env`.)
- Templates (Authentication → Emails → Templates), dán nội dung file tương ứng trong `supabase/templates/`:
  "Magic link" ← `magic-link.html`, "Confirm sign up" ← `confirm-signup.html`, "Reset Password" ← `reset-password.html`.
- Authentication → URL Configuration: Site URL `https://giaothonghocduong.vercel.app`,
  Redirect URLs `https://giaothonghocduong.vercel.app/**` và `http://localhost:5173/**`.

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY` **không bao giờ** được đặt trong biến `VITE_*`, trong repo hay ảnh chụp màn hình.

### Mở một màn chơi mới
Đổi `status: "open"` trong `src/game/levels/<id>/config.ts` **và** `is_active = true` trong bảng `levels`
(test `levels.test.ts` sẽ báo nếu hai bên lệch nhau). Chứng nhận yêu cầu đạt ≥ 80% ở mọi màn đang mở.

## Triển khai Vercel

- Import repo, framework Vite, thư mục gốc `website`.
- Đặt các biến môi trường `VITE_*` như trên trong Vercel → Settings → Environment Variables.
- Cloudflare Pages cũng được: chuyển các header trong `vercel.json` sang file `public/_headers`.

## Checklist trước khi deploy

- [ ] `python <skill>/scripts/security_scan.py .` không còn mục HIGH
- [ ] `python <skill>/scripts/check_assets.py public` đạt ngân sách
- [ ] Thử 2 tài khoản học sinh: không đọc/sửa được dữ liệu của nhau qua REST API
- [ ] Thử gửi điểm giả qua DevTools → bị từ chối
- [ ] CAPTCHA bật; CORS Edge Function chỉ cho tên miền chính thức; security headers có hiệu lực
- [ ] Nội dung bài học đã được thầy cô **đối chiếu văn bản gốc** (đổi `checked: null` → ngày kiểm tra trong `src/content/`)
- [ ] `CREDITS.md` đầy đủ; `npm audit` sạch mức high/critical; đã bật sao lưu DB

## Việc cần làm tiếp

1. Màn 1 “Ngồi ghế tài xế” (góc nhìn cabin, gương chiếu hậu bằng FBO).
2. Màn 3 “Đến trường an toàn” (lái xe đạp điện theo làn, xe lớn xuất hiện).
3. Thay mô hình khối bằng model Kenney/Blender (`.glb` nén Draco), thêm âm thanh CC0.
4. Thầy cô đối chiếu nội dung pháp lý; thống nhất tên dự án, linh vật.
