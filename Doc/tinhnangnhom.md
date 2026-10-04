# Nhiệm vụ: Xây dựng tính năng THI NHÓM cho website giaothonghocduong

Nếu có skill edu-game-web, hãy đọc SKILL.md và references/security.md, references/database.md
trước khi bắt đầu. Tuân thủ mọi quy tắc bảo mật trong đó.

## 1. Bối cảnh dự án
- Website giáo dục an toàn giao thông cho học sinh, có game 3D về điểm mù xe lớn.
  Đang chạy tại giaothonghocduong.vercel.app.
- Stack: React + Vite + TypeScript, React Three Fiber + drei, Zustand, Tailwind,
  Supabase (Postgres + RLS, Auth ẩn danh có CAPTCHA, Edge Functions, Realtime, pg_cron), Vercel.
- Đã có sẵn: bảng levels, game_sessions, attempts, profiles, schools; hàm start_session;
  Edge Function submit-score (tính thời gian chơi ở server, chặn nộp trùng).
  Đọc code hiện có trước, TÁI SỬ DỤNG, không viết lại những phần này.
- Giao diện tông vàng–trắng (design-tokens.css), thiết kế cho điện thoại trước.
- Hạ tầng: Supabase gói FREE, Vercel Hobby. Mọi thiết kế phải chạy tốt trong giới hạn gói free.

## 2. Mô tả tính năng
Thi tại chỗ: 1 trận gồm 4 đội, mỗi đội 4 thành viên thay phiên nhau trên CÙNG MỘT máy của đội.
Mỗi thành viên chọn 1 màn chơi KHÁC với các bạn cùng đội. Điểm cộng dồn theo đội.
Một máy chiếu hiển thị bảng điểm trực tiếp cho khán giả.

### Vai trò
- Chủ trận (giáo viên/MC): tài khoản có role teacher hoặc admin. Tạo trận, đặt tên đội,
  bắt đầu/kết thúc trận, mở màn hình bảng điểm trên máy chiếu, cho phép chơi lại một lượt bị lỗi.
- Máy đội: đăng nhập ẩn danh, nhập mã trận 6 số, nhận 1 đội còn trống.
  Mỗi đội chỉ được gắn với ĐÚNG 1 máy.
- Thành viên: không cần tài khoản riêng, chỉ nhập biệt danh lúc tới lượt.

### Luồng trận
1. Chủ trận tạo trận → nhập tên 4 đội (mặc định Đội Vàng/Đỏ/Xanh/Lục) → hệ thống sinh mã 6 số.
   Trận ở trạng thái "lobby".
2. 4 máy đội vào /thi-nhom, nhập mã, chọn đội còn trống. Máy chiếu thấy đội nào đã sẵn sàng.
3. Chủ trận bấm "Bắt đầu" → trạng thái "running". Trước đó máy đội không được bắt đầu lượt.
4. Trên máy đội, mỗi lượt: nhập biệt danh → chọn màn (màn đội đã chơi bị khóa, hiện mờ kèm
   tên người đã chơi) → chơi → màn kết quả → màn hình "Chuyền máy cho bạn tiếp theo" →
   lượt kế tiếp. Đủ 4 lượt thì hiện "Đội đã hoàn thành, chờ kết quả".
5. Trận kết thúc khi cả 4 đội xong 4 lượt, hoặc khi chủ trận bấm "Kết thúc".
   Máy chiếu hiện bảng xếp hạng cuối, tuyên bố đội thắng, có hiệu ứng chúc mừng.

### Luật tính điểm (server tính, client chỉ hiển thị)
- Điểm hành vi mỗi lượt: 0–100, lấy từ submit-score như hiện tại.
- Điểm thưởng tốc độ: tối đa 20, CHỈ cộng khi điểm hành vi >= 60 (không thưởng chạy ẩu).
  Thêm cột levels.par_time_sec. Công thức:
  bonus = duration <= par ? 20 : max(0, round(20 * (1 - (duration - par) / par)))
- Điểm lượt = điểm hành vi + bonus. Điểm đội = tổng 4 lượt.
- Thời gian đội = tổng duration_sec các lượt (do server đo, KHÔNG tính thời gian chuyền máy).
- Xếp hạng: tổng điểm giảm dần → nếu bằng, tổng thời gian tăng dần → nếu vẫn bằng,
  đội hoàn thành lượt cuối sớm hơn thắng.
- Đội chưa xong khi trận bị kết thúc sớm: chỉ tính các lượt đã nộp.

## 3. Database (viết migration mới, KHÔNG sửa migration cũ)
Bảng:
- matches(id, code text unique 6 chữ số, host_id → profiles, title, status
  'lobby'|'running'|'finished', created_at, started_at, finished_at,
  expires_at default now()+6h)
- match_teams(id, match_id, slot 1..4, name, color, device_user_id → auth.users nullable,
  unique(match_id, slot), unique(match_id, device_user_id))
- match_turns(id, match_id, team_id, turn_order 1..4, nickname, level_id, session_id unique,
  status 'playing'|'submitted'|'voided', base_score, speed_bonus, total_score, duration_sec,
  created_at, submitted_at,
  unique(team_id, turn_order),
  unique(team_id, level_id) WHERE status <> 'voided')   -- partial unique index
- Thêm cột levels.par_time_sec int not null default 60.

Hàm security definer (set search_path = '', tự kiểm tra auth.uid()):
- create_match(p_title, p_team_names text[]) → {match_id, code}: chỉ teacher/admin;
  sinh mã 6 số ngẫu nhiên không trùng với trận còn hạn; tối đa 5 trận đang mở mỗi người.
- join_match(p_code, p_slot) → team info: trận còn hạn, chưa finished, slot còn trống,
  máy này chưa giữ đội khác trong trận. Giới hạn 10 lần nhập sai mã / 10 phút / người.
- start_match(p_match_id), finish_match(p_match_id): chỉ host của trận.
- start_match_turn(p_team_id, p_level_id, p_nickname) → {turn_id, session_id}:
  chỉ device của đội; trận đang running; đội chưa đủ 4 lượt; không có lượt 'playing' dở;
  màn chưa được đội dùng; biệt danh 2–24 ký tự đã lọc. Tạo game_session (dùng lại logic
  start_session) + match_turn.
- void_match_turn(p_turn_id, p_reason): chỉ host; đặt 'voided' để đội chơi lại lượt đó
  (mở khóa màn). Ghi lý do. Mỗi đội tối đa 1 lần.
- get_match_scoreboard(p_code) → danh sách đội, từng lượt (biệt danh, tên màn, điểm,
  thời gian, trạng thái), tổng điểm, tổng thời gian, thứ hạng. Chỉ trả cột an toàn,
  không trả user id. Cho phép anon gọi khi biết mã (để máy chiếu không cần đăng nhập
  nếu muốn), nhưng chỉ với trận chưa hết hạn quá 24h.

RLS: bật trên cả 3 bảng, revoke mặc định. Client KHÔNG insert/update trực tiếp.
Host đọc được toàn bộ trận của mình; device đọc được đội của mình.

pg_cron: tự chuyển trận quá hạn sang finished; xóa trận cũ hơn 30 ngày (cascade).

## 4. Nộp điểm
Mở rộng Edge Function submit-score (giữ nguyên mọi kiểm tra cũ):
- Nếu session thuộc một match_turn: kiểm tra trận còn running, turn đang 'playing',
  người gọi là device của đội. Tính speed_bonus và total_score ở server, cập nhật
  match_turn → 'submitted'.
- Sau khi ghi, gửi broadcast sự kiện "scoreboard_changed" lên kênh realtime
  "match:{match_id}" bằng service role (chỉ gửi tín hiệu, không gửi dữ liệu điểm).
- Nếu là lượt cuối của đội cuối → tự đặt trận finished và broadcast "match_finished".

## 5. Realtime (tiết kiệm cho gói free)
- Kênh private "match:{match_id}". Policy trên realtime.messages: chỉ service role được gửi;
  host và device của trận được nghe.
- Client khi nhận "scoreboard_changed" → gọi lại get_match_scoreboard (debounce 500ms).
- Dự phòng: nếu mất kết nối realtime, tự polling get_match_scoreboard mỗi 5 giây.
- KHÔNG stream vị trí hay hình gameplay trong giai đoạn này. Chỉ gửi sự kiện điểm.
- Màn hình máy chiếu tự kết nối lại khi rớt mạng, hiển thị "Đang kết nối lại…".

## 6. Giao diện (React, mobile-first, tông vàng–trắng)
- /thi-nhom: chọn "Tạo trận (giáo viên)" hoặc "Tham gia (đội)".
- /thi-nhom/tao: form tạo trận, sau đó chuyển sang trang điều khiển của host
  (mã trận chữ to + mã QR, trạng thái 4 đội, nút Bắt đầu / Kết thúc / Chơi lại lượt).
- /thi-nhom/doi/:code: luồng của máy đội như mục 2. Lưu tiến độ trên server,
  tải lại trang vẫn tiếp tục đúng lượt.
- /thi-nhom/bang-diem/:code: màn hình máy chiếu 16:9, toàn màn hình, chữ rất to,
  4 cột đội màu khác nhau, mỗi cột 4 ô lượt (trống / đang chơi + tên màn / điểm),
  tổng điểm nổi bật, thanh tiến độ. Điểm mới hiện có hiệu ứng nhảy số.
  Khi kết thúc: bục xếp hạng 1–2–3–4 và hiệu ứng chúc mừng.
  Tôn trọng prefers-reduced-motion.
- Chỉ hiển thị biệt danh, không bao giờ hiện họ tên thật lên màn hình chung.

## 7. Bảo mật & chống gian lận
- Mọi luật chơi kiểm tra ở SERVER (ràng buộc DB + hàm), giao diện chỉ là lớp hiển thị.
- Không thể: chơi trùng màn trong đội, nộp điểm cho đội khác, bắt đầu lượt khi trận
  chưa chạy hoặc đã kết thúc, có 2 lượt dở cùng lúc, một máy giữ 2 đội.
- Mã trận ngẫu nhiên, có hạn, giới hạn số lần nhập sai.
- Biệt danh lọc từ ngữ không phù hợp, ở client lẫn trong hàm SQL.
- Đánh dấu // SECURITY: ở mọi chỗ có quyết định bảo mật.

## 8. Mở rộng sau này (KHÔNG làm bây giờ, chỉ thiết kế để không phải đập đi)
- Thi online: mỗi thành viên dùng máy riêng trong một khung giờ.
  → Đừng gắn cứng giả định "1 máy = 1 đội" ở quá nhiều nơi; gom vào hàm kiểm tra quyền.
- Phát hình gameplay của đội đang được chọn lên máy chiếu.

## 9. Kiểm thử bắt buộc
- Test SQL (hoặc script) cho các ràng buộc: trùng màn, quá 4 lượt, sai đội,
  trận chưa bắt đầu, void rồi chơi lại.
- Test RLS với 2 tài khoản device khác nhau: không đọc hay ghi được dữ liệu đội kia.
- Thử gian lận qua curl: nộp điểm vượt max, nộp cho session của đội khác,
  gọi start_match_turn cho đội không phải của mình → phải bị từ chối.
- Script mô phỏng 1 trận đầy đủ 4 đội × 4 lượt và in bảng xếp hạng,
  kiểm tra đúng luật hòa điểm.
- Chạy python scripts/security_scan.py . trước khi kết thúc.

## 10. Thứ tự làm và cách báo cáo
1. Migration + hàm SQL + test SQL.
2. Mở rộng submit-score + broadcast.
3. Trang host + trang máy đội.
4. Màn hình bảng điểm máy chiếu.
5. Kiểm thử, quét bảo mật.

Sau mỗi bước: liệt kê file đã tạo/sửa, lệnh để tôi chạy thử, và những điểm cần tôi
quyết định. Nếu phát hiện yêu cầu nào mâu thuẫn với code hiện có hoặc giới hạn gói free,
dừng lại hỏi tôi thay vì tự đoán.
