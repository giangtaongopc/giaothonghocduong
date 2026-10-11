# Nhiệm vụ: Xây dựng "CHẾ ĐỘ THI ĐẤU" cho website Thoát Điểm Mù (giaothonghocduong)
# 4 phần thi · 4 đội × 4 học sinh · online & tại chỗ · dashboard ra đề · bảo mật phòng thi

Nếu có skill edu-game-web: đọc SKILL.md và toàn bộ references/ trước khi bắt đầu.

==================================================================================
## 0. CÁCH LÀM VIỆC (BẮT BUỘC)
==================================================================================
- Làm TỪNG GIAI ĐOẠN theo mục 16. Hết mỗi giai đoạn: DỪNG, báo cáo theo mục 17,
  chờ tôi xác nhận rồi mới làm tiếp. Không gộp giai đoạn.
- Đọc code hiện có trước. TÁI SỬ DỤNG: profiles/roles, Supabase Auth (ẩn danh + CAPTCHA),
  design-tokens.css (tông vàng–trắng), security headers, scripts/security_scan.py,
  check_content_basis, engine 3D (để dựng video tình huống), bảng xếp hạng/chứng nhận.
- Không làm hỏng các trang đang chạy. Mỗi giai đoạn làm trên nhánh git riêng.
- Gặp yêu cầu mâu thuẫn với code hiện có, với giới hạn gói Free, hoặc thiếu căn cứ pháp lý:
  DỪNG lại hỏi tôi. Không tự đoán.
- Đánh dấu // SECURITY: ở mọi chỗ có quyết định bảo mật.

==================================================================================
## 1. BỐI CẢNH
==================================================================================
- Website giáo dục an toàn giao thông cho học sinh THCS–THPT, dự thi cuộc thi sáng kiến ATGT.
- Stack: React + Vite + TypeScript strict, Tailwind, Zustand, Supabase (Postgres + RLS,
  Auth, Realtime, Edge Functions, pg_cron), Vercel; media (video/hình do admin tải) lưu
  Cloudflare R2. Thiết kế mobile-first, chạy mượt trên điện thoại tầm trung.
- Hạ tầng hiện tại: Supabase FREE + Vercel Hobby. Quy mô thi: 4 đội × 4 học sinh
  + giáo viên + admin ≈ 18 người cùng lúc. Kiểm tra lại giới hạn gói Free hiện hành
  trên trang chính thức trước khi thiết kế; giả định hiện tại: ~200 kết nối realtime
  đồng thời, ~2 triệu tin realtime/tháng, 500 MB database, ~1 GB storage, ~5 GB egress,
  project tạm dừng sau 7 ngày không hoạt động.

==================================================================================
## 2. TỔNG QUAN CHẾ ĐỘ THI ĐẤU
==================================================================================
- 1 trận = 4 đội, mỗi đội 4 học sinh, 4 PHẦN THI:
  P1 Biển báo · P2 Tình huống (video/hình ngã ba, ngã tư) ·
  P3 Thứ tự & chức năng xe ưu tiên theo luật · P4 Quy tắc an toàn (hình ảnh).
- Điểm đội = tổng điểm 4 phần. Đội cao điểm nhất thắng.
- Giao diện trả lời kiểu Kahoot: 4 khối màu lớn (đỏ ▲, xanh dương ◆, vàng ●, xanh lá ■).
  Có cả hình dạng để học sinh mù màu vẫn phân biệt được. Chữ đáp án hiển thị trong khối.
- Hai loại phòng (mục 3). Cả hai chạy được online (ở nhà) và tại chỗ (trong trường).
- Chỉ hiển thị BIỆT DANH + tên đội. Không bao giờ hiện họ tên thật lên màn hình chung.

==================================================================================
## 3. HAI LOẠI PHÒNG THI
==================================================================================
3.1 PHÒNG "ĐỦ THIẾT BỊ" (mỗi học sinh 1 máy, 16 máy)
- Mỗi thành viên trong đội được giao 1 phần khác nhau (giáo viên xếp hoặc đội tự chọn
  trong phòng chờ; ràng buộc: mỗi đội đủ 4 phần, không trùng).
- 4 phần chạy SONG SONG. Mỗi người tự làm theo tốc độ riêng (câu hỏi không đồng bộ giữa các máy).
- Đối thủ trực tiếp của một người = 3 người ở 3 đội kia làm CÙNG phần.
- Làm xong phần của mình: màn hình "Bạn đã hoàn thành phần thi – chờ kết quả", khoá thao tác.
  Học sinh đó đi sang hỗ trợ trực tiếp đồng đội (hệ thống không cần tính năng gì thêm).
- Trận kết thúc khi cả 16 người xong hoặc giáo viên bấm kết thúc.

3.2 PHÒNG "ÍT THIẾT BỊ" (mỗi đội 1 máy, 4 máy)
- Cả 4 đội đi CÙNG LÚC, hết phần này tới phần kia: P1 → P2 → P3 → P4.
- Câu hỏi ĐỒNG BỘ giữa 4 máy (cùng câu, cùng mốc thời gian theo giờ server).
- Mỗi phần, thành viên phụ trách phần đó ngồi vào máy; 3 bạn còn lại đứng quanh hỗ trợ.
- Trước MỖI PHẦN: màn hình đổi người + cổng sẵn sàng lại (mục 3.3).

3.3 CỔNG SẴN SÀNG (cả hai loại phòng)
- Chỉ bắt đầu khi TẤT CẢ người/máy trong phòng đã bấm "Sẵn sàng" và đã tải xong media (mục 8.3).
- Phòng ít thiết bị: sẵn sàng lại trước mỗi phần.
- Giáo viên thấy danh sách ai chưa sẵn sàng; có nút "Bắt đầu" chỉ bật khi đủ điều kiện
  (và nút "Bỏ qua người vắng" có ghi nhật ký).
- Đếm ngược 3–2–1 theo mốc start_at do server đặt; mọi máy bắt đầu theo giờ server
  (client đo lệch giờ với server vài lần, lấy RTT nhỏ nhất).

==================================================================================
## 4. LUỒNG MỘT CÂU HỎI & CÁCH TÍNH ĐIỂM
==================================================================================
4.1 Luồng một câu
- Pha ĐỌC ĐỀ: hiện đề (và hình/video nếu có), CHƯA hiện đáp án. Thời gian đọc đề cấu hình
  theo từng câu (với câu video: đáp án hiện sau khi video phát xong).
- Pha TRẢ LỜI: hiện 4 khối màu, đồng hồ bắt đầu từ mốc revealed_at (giờ server).
- Mỗi người chỉ trả lời MỘT LẦN mỗi câu. Đã bấm là khoá.
- Hết giờ hoặc đã trả lời: hiện đúng/sai, giải thích ngắn, dòng "Căn cứ: …".

4.2 Thời gian & điểm cấu hình theo từng câu (KHÔNG hardcode)
- Dashboard nhập: thời gian đọc đề, thời gian trả lời (nhập phút hoặc giây, lưu bằng giây),
  điểm tối đa, độ khó. Mặc định: trả lời 60 giây.
- Câu khó có thể đặt tới 3 phút; câu dễ ngắn hơn.

4.3 Tính điểm theo từng giây (đa số câu)
- elapsed = server_received_at − revealed_at (giây, tính ở SERVER).
- ÂN HẠN 1,5 GIÂY: chấp nhận câu trả lời nếu server_received_at ≤ deadline_at + 1,5s.
  Trong khoảng ân hạn, elapsed được chặn bằng thời gian trả lời tối đa.
- Điểm = đúng ? điểm_tối_đa × (thời_gian_còn_lại / thời_gian_trả_lời) : 0.
  Có tham số "điểm sàn khi đúng" cấu hình được, mặc định 0.
- Sai hoặc không trả lời: 0 điểm, không trừ điểm.

4.4 Tính điểm kiểu Olympia 40–30–20–10 (câu sắp xếp ở P3)
- Chỉ người trả lời ĐÚNG HOÀN TOÀN mới được xếp hạng (sai 1 vị trí là 0 điểm).
- Xếp hạng theo elapsed (tính từ revealed_at CỦA CHÍNH NGƯỜI ĐÓ), nên vẫn công bằng
  dù phòng đủ thiết bị không đồng bộ câu hỏi. Nhanh nhất 40, rồi 30, 20, 10.
- Hai người bằng elapsed (đến mili giây): cùng mức điểm cao hơn.
- Điểm Olympia được quy chiếu theo điểm tối đa của câu (cấu hình được).

4.5 Xử lý bằng điểm
- Hai đội bằng tổng điểm: đội có TỔNG THỜI GIAN TRẢ LỜI ít hơn thắng
  (tổng elapsed của các câu trả lời ĐÚNG ở các phần có tính giờ).
- Vẫn bằng: câu hỏi phụ (giáo viên kích hoạt), ai đúng nhanh nhất thắng.

==================================================================================
## 5. PHẦN 1 – BIỂN BÁO
==================================================================================
5.1 Kho biển báo (admin import)
- Mỗi biển: mã biển, nhóm, tên, ý nghĩa theo QCVN 41:2024/BGTVT, hình (SVG/PNG),
  NHÃN CHỦ ĐỀ (nhiều nhãn): thường gặp, dành cho xe máy & xe đạp điện, khu vực trường học,
  gần đường sắt, đèo dốc & đồi núi, khu dân cư, đường đô thị, cao tốc… (danh sách nhãn quản lý được).
- Mã, tên, ý nghĩa CHỈ lấy từ trích đoạn QCVN 41:2024/BGTVT do tôi cung cấp.
  TUYỆT ĐỐI KHÔNG tự viết từ trí nhớ (dễ nhầm QCVN 41:2019 cũ). Thiếu trích đoạn → không đưa vào kho.

5.2 Dạng câu hỏi
- BIỂN ĐẦY ĐỦ: hiện cả biển, chọn ý nghĩa/tên đúng trong 4 khối màu.
- BIỂN 4 MẢNH: biển che bởi lưới 2×2.
  + 0s mở sẵn mảnh 1; mỗi 10 giây mở thêm 1 mảnh (10s, 20s, 30s); sau 30s thấy toàn bộ biển,
    còn lại thời gian để ai chưa đoán trả lời.
  + Thời gian mỗi mảnh cấu hình được (mặc định 10s).
  + Thứ tự mở: mặc định ngẫu nhiên; giáo viên có thể đặt "mảnh chứa ký hiệu đặc trưng mở sau cùng".
  + Mốc mở mảnh tính theo giờ server từ revealed_at (vào lại giữa chừng vẫn đúng số mảnh).
  + Điểm theo từng giây (đoán sớm tự được điểm cao). Một lần trả lời duy nhất.
- Đáp án nhiễu ưu tiên lấy từ biển CÙNG NHÓM để câu hỏi có chiều sâu.

5.3 Random & gợi ý bộ đề
- Ra đề ngẫu nhiên từ toàn bộ kho, có bộ lọc theo nhãn, nhóm, độ khó.
- Nút "GỢI Ý BỘ ĐỀ THEO KHU VỰC": giáo viên chọn đặc điểm trường (gần đường sắt, vùng đồi núi,
  đường đô thị đông xe…) → hệ thống đề xuất bộ câu ưu tiên biển mang các nhãn đó,
  giáo viên chỉnh rồi lưu.

==================================================================================
## 6. PHẦN 2 – TÌNH HUỐNG (VIDEO / HÌNH)
==================================================================================
- Nội dung: xe tới ngã ba, ngã tư, nhường đường, thứ tự đi, điểm mù… chọn đáp án đúng.
- Căn cứ: bộ 600 câu hỏi sát hạch của Cục CSGT (ghi số câu) và Luật Trật tự, an toàn
  giao thông đường bộ 2024 (điều về nhường đường tại nơi đường giao nhau…).
- Nguồn video/hình theo thứ tự ưu tiên:
  (1) Tự dựng lại sa hình trong bộ 600 câu bằng engine 3D/2D của dự án (quay lại thành clip
      5–10 giây). Câu hỏi và đáp án bám đúng số câu; hình ảnh do dự án tự dựng.
  (2) Video tự quay ngoài đường: bắt buộc làm mờ mặt người và biển số, quay ở vị trí an toàn.
  (3) Video mô phỏng chính thức: CHỈ khi có văn bản cho phép, lưu thông tin cho phép trong kho.
- Làm sẵn công cụ nội bộ "xuất clip từ engine 3D" (chọn kịch bản → ghi video webm/mp4 480p)
  để admin tạo video và import vào kho.
- Pha đọc đề: video phát 1 lần; có nút xem lại trong thời gian trả lời (thời gian vẫn chạy).

==================================================================================
## 7. PHẦN 3 – THỨ TỰ & CHỨC NĂNG XE ƯU TIÊN (THEO LUẬT)
==================================================================================
- Căn cứ: Luật Trật tự, an toàn giao thông đường bộ 2024, điều về xe ưu tiên (Điều 27 –
  tôi sẽ cung cấp nguyên văn). Thứ tự và nhiệm vụ CHỈ lấy từ nguyên văn đó.
- Dạng câu:
  + SẮP XẾP: kéo thả các loại xe (biểu tượng + tên) vào đúng thứ tự quyền ưu tiên.
  + GHÉP CHỨC NĂNG: nối từng loại xe với nhiệm vụ/điều kiện được ưu tiên.
- Chấm: đúng hoàn toàn mới có điểm; xếp hạng 40–30–20–10 theo mục 4.4.
- Thao tác kéo thả dùng tốt trên điện thoại (có nút lên/xuống thay thế cho người khó kéo thả).

==================================================================================
## 8. PHẦN 4 – QUY TẮC AN TOÀN (HÌNH ẢNH)
==================================================================================
- Hiện hình tình huống, chọn câu đúng trong 4 khối màu.
- Căn cứ: bộ 600 câu, Luật 2024, khuyến cáo Cục CSGT. Mỗi câu gắn nhãn
  law | official_advice | safety_skill (mục 12).

8.3 Media (dùng chung cho mọi phần)
- Hình biển báo: đóng gói trong website (Vercel phục vụ).
- Video và hình do admin tải: lưu Cloudflare R2; URL ký có thời hạn ngắn (mục 11.6).
- Video nén 480p, ≤ ~3 MB/clip. Tải trước toàn bộ media của phần thi khi bấm "Sẵn sàng";
  chỉ cho sẵn sàng khi tải xong; giữ trong cache trình duyệt để vào lại không tải lại.

==================================================================================
## 9. DASHBOARD
==================================================================================
9.1 Vai trò
- ADMIN: quản lý kho (biển báo, hình, video, câu hỏi gốc, nhãn), duyệt nội dung,
  cấp vai trò giáo viên, xem nhật ký hệ thống.
- GIÁO VIÊN: tạo bộ đề từ KHO ĐÃ DUYỆT, tạo/điều hành phòng thi, xem và xuất kết quả.
  Giáo viên KHÔNG upload media mới và KHÔNG sửa nội dung căn cứ pháp lý.
- HỌC SINH: chỉ vào phòng thi qua cơ chế ở mục 11.

9.2 Kho nội dung (admin)
- Thêm từng mục hoặc IMPORT HÀNG LOẠT bằng file Excel/CSV mẫu (tải mẫu từ dashboard),
  kèm upload hình/video. Kiểm tra dữ liệu từng dòng, báo lỗi rõ dòng nào sai, không import nửa vời.
- Mỗi câu hỏi gốc: phần thi, dạng câu, đề, đáp án, đáp án đúng, giải thích, hình/video,
  thời gian đọc đề, thời gian trả lời, điểm tối đa, độ khó, nhãn, CĂN CỨ (bắt buộc).
- TRẠNG THÁI: nháp → chờ duyệt → đã duyệt → ngừng dùng. Chỉ "đã duyệt" mới vào đề thi.
- XEM TRƯỚC đúng như học sinh sẽ thấy (cả giao diện điện thoại).
- Lịch sử sửa đổi từng mục (ai sửa, khi nào, sửa gì).

9.3 Bộ đề (giáo viên)
- Chọn tay, random theo nhãn/độ khó, hoặc "gợi ý theo khu vực" (mục 5.3).
- Câu trong bộ đề THỪA HƯỞNG căn cứ từ kho; giáo viên chỉ chỉnh thời gian, điểm, thứ tự mở mảnh.
- Kiểm tra bộ đề hợp lệ: đủ 4 phần, mỗi phần có câu, không trùng câu.

9.4 Điều hành phòng thi (giáo viên)
- Tạo phòng (chọn loại phòng, bộ đề, đội, chỗ ngồi), phát mã/QR (mục 11), phòng chờ duyệt,
  bắt đầu, TẠM DỪNG CẢ PHÒNG (phòng ít thiết bị), cho làm lại câu, cộng thêm thời gian,
  chuyển chỗ sang máy mới, mời ra khỏi phòng, kết thúc trận.
- Bảng trạng thái từng chỗ ngồi: online/mất kết nối bao lâu (Presence), đang làm câu mấy,
  đã xong.
- Màn hình MÁY CHIẾU riêng (chỉ xem): bảng điểm 4 đội trực tiếp, tiến độ, kết quả cuối,
  bục 1–2–3–4.
- MỌI thao tác điều hành ghi vào NHẬT KÝ ĐIỀU HÀNH (ai, lúc nào, làm gì, lý do).

9.5 Kết quả
- Chốt kết quả cuối trận thành bản KHÔNG SỬA ĐƯỢC.
- Xuất Excel: điểm từng người, từng phần, từng câu, thời gian; câu nào cả phòng sai nhiều nhất.

==================================================================================
## 10. REALTIME & CHỐNG MẤT DỮ LIỆU KHI RỚT MẠNG
==================================================================================
10.1 Nguyên tắc
- REALTIME ĐỂ BÁO TIN, DATABASE ĐỂ GHI NHỚ. Mọi trạng thái quan trọng nằm trong database.
  Broadcast chỉ báo "có thay đổi", client tự gọi lại database để lấy trạng thái.
- LƯU MỐC THỜI GIAN, KHÔNG LƯU SỐ GIÂY CÒN LẠI: lưu read_started_at, revealed_at, deadline_at
  (giờ server). Thời gian còn lại = deadline_at − giờ server hiện tại.
  Đồng hồ trên màn hình chỉ là hiển thị.

10.2 Dữ liệu (mô tả, tự thiết kế bảng cụ thể)
- Phòng: trạng thái, loại phòng, phần đang chạy, câu đang chạy (phòng ít thiết bị),
  các khoảng tạm dừng.
- Chỗ ngồi: đội, phần phụ trách, thiết bị đang giữ chỗ (device_session_id), mã vào lại.
- Lượt câu hỏi: TẠO NGAY KHI CÂU ĐƯỢC GIAO (trước khi trả lời), gồm các mốc thời gian.
  Phòng ít thiết bị: mốc thời gian ở cấp phòng; phòng đủ thiết bị: ở cấp từng người.
- Câu trả lời: unique (chỗ ngồi, câu) – mỗi người mỗi câu MỘT dòng.
- Nhật ký điều hành, kết quả chốt.

10.3 Chống mất & trùng câu trả lời
- Mỗi cú bấm có idempotency key (UUID do client tạo). Gửi lại bao nhiêu lần cũng cùng key.
- Server: đã có câu trả lời → trả lại kết quả cũ, không báo lỗi, không tính điểm hai lần.
- Client tự gửi lại liên tục tới khi server xác nhận; màn hình "Đang gửi…" → "Đã ghi nhận ✓".

10.4 Mất kết nối & thời gian
- Phòng ĐỦ THIẾT BỊ: đồng hồ VẪN CHẠY khi mất kết nối (chống tắt mạng để kéo dài thời gian).
  Giáo viên xử lý bằng "Cho làm lại câu" hoặc "Cộng thêm thời gian" (ghi nhật ký).
- Phòng ÍT THIẾT BỊ: giáo viên "Tạm dừng cả phòng"; database ghi khoảng tạm dừng và
  deadline của câu đang chạy lùi đúng bằng khoảng đó cho cả 4 đội.
- Ân hạn 1,5 giây áp dụng theo giờ server nhận được.

10.5 Luồng vào lại
- Chạy khi: mở lại tab, tải lại trang, màn hình điện thoại sáng lại (visibilitychange),
  kết nối realtime nối lại.
- Bước 1: khôi phục danh tính (phiên đăng nhập trên trình duyệt; đổi máy thì dùng mã vào lại
  hoặc giáo viên "chuyển chỗ").
- Bước 2: gọi MỘT hàm "trạng thái của tôi" trả về: trạng thái phòng, phần, câu hiện tại
  (KHÔNG có đáp án đúng), các mốc thời gian, giờ server, số mảnh biển đã mở,
  các câu đã trả lời, điểm hiện có.
- Bước 3: vẽ lại đúng màn hình (đọc đề / trả lời còn X giây / đã trả lời chờ / đã xong).
- Bước 4: đăng ký lại kênh realtime.
- KHÔNG tin bộ đếm trong máy (trình duyệt làm chậm timer khi tắt màn hình).

10.6 Một máy – một chỗ
- Mỗi chỗ ngồi chỉ có MỘT thiết bị hoạt động. Máy mới vào bằng mã vào lại (kèm giáo viên
  xác nhận nếu bật tuỳ chọn) → máy cũ bị đẩy ra, hiện "Chỗ của bạn đang được dùng trên thiết bị khác".

==================================================================================
## 11. BẢO MẬT PHÒNG THI – CHỐNG NGƯỜI LẠ VÀO BẰNG LINK COPY
==================================================================================
Mục tiêu: có link hoặc có mã phòng KHÔNG ĐỦ để vào thi. Phải qua nhiều lớp.

11.1 Link không phải chìa khoá
- URL phòng dùng id ngẫu nhiên khó đoán (UUID), không dùng số tăng dần.
- Mở link chỉ tới màn hình "Tham gia phòng". Vào thi cần: đăng nhập (ẩn danh có CAPTCHA
  Cloudflare Turnstile) + mã phòng + MÃ CHỖ NGỒI hợp lệ + được giáo viên DUYỆT.

11.2 Mã chỗ ngồi (seat token)
- Giáo viên tạo đội và chỗ ngồi; hệ thống sinh MÃ/QR RIÊNG cho từng chỗ
  (phòng đủ thiết bị: 16 mã; phòng ít thiết bị: 4 mã cho 4 máy đội).
- Mã dùng MỘT LẦN: lần nhận chỗ đầu tiên gắn mã với tài khoản + thiết bị đó.
  Người khác dùng lại mã → bị từ chối.
- Mã có hạn dùng (mặc định hết hạn khi phòng kết thúc hoặc sau vài giờ).
- Giáo viên có thể huỷ và cấp lại mã cho một chỗ.
- Mã ở dạng chuỗi ngẫu nhiên đủ dài (không đoán được), chỉ lưu bản băm trong database.

11.3 Phòng chờ duyệt
- Mọi người nhận chỗ xong vào PHÒNG CHỜ; giáo viên thấy biệt danh + chỗ + đội, bấm
  "Cho vào" hoặc "Từ chối". Tuỳ chọn "Tự duyệt khi mã chỗ hợp lệ" cho lớp đông.
- Giới hạn số chỗ theo loại phòng; đủ chỗ thì không nhận thêm.

11.4 Khoá phòng khi bắt đầu
- Bắt đầu thi → phòng KHOÁ: không nhận người mới.
- Chỉ người đã có chỗ mới vào lại được (qua phiên cũ hoặc mã vào lại + giáo viên xác nhận).
- Giáo viên có thể: mời ra khỏi phòng, chặn thiết bị, đổi mã phòng.

11.5 Giới hạn thử & chống bot
- Giới hạn số lần nhập sai mã phòng / mã chỗ theo tài khoản và theo IP (ví dụ 5 lần/10 phút).
- CAPTCHA khi đăng nhập ẩn danh và khi nhập mã sai nhiều lần.
- Giới hạn tần suất gọi hàm trả lời, hàm trạng thái.

11.6 Bảo vệ đề thi & đáp án
- KHÔNG gửi cả bộ đề xuống máy trước. Câu hỏi chỉ được giao khi tới lượt (tạo "lượt câu hỏi").
- Đáp án đúng KHÔNG BAO GIỜ gửi xuống trước khi câu đóng (hết giờ hoặc người đó đã trả lời).
- Media trong R2 phát qua URL KÝ CÓ HẠN (ví dụ 15–30 phút), cấp lúc bấm sẵn sàng cho đúng
  người trong phòng; link copy ra ngoài sẽ hết hạn.
- Hiện biệt danh người thi mờ trên khung câu hỏi (watermark) để hạn chế chụp đề phát tán.
- Học sinh không đọc được bảng kho câu hỏi qua API (RLS chặn hoàn toàn).

11.7 Kênh realtime
- Kênh PRIVATE theo phòng; policy RLS trên realtime.messages: chỉ thành viên đã được duyệt
  của phòng được nghe; chỉ SERVER (Edge Function / service role) được phát sự kiện phòng.
  Client không phát gì trong chế độ thi đấu.
- Màn hình máy chiếu dùng TOKEN XEM riêng (chỉ xem bảng điểm), không xem được đáp án
  trước khi câu đóng, có hạn dùng, giáo viên huỷ được.

11.8 Tài khoản giáo viên & admin
- Đăng nhập email; vai trò teacher/admin chỉ admin cấp. Bật xác thực hai lớp (TOTP) cho
  admin, khuyến khích cho giáo viên.
- Dashboard kiểm tra quyền ở SERVER (RLS + hàm security definer), không chỉ ẩn nút trên giao diện.
- Giáo viên chỉ thấy và điều hành phòng/bộ đề của mình.

11.9 Upload media (admin)
- Upload qua URL ký do Edge Function cấp; giới hạn loại file (jpg/png/webp/svg đã làm sạch,
  mp4/webm) và dung lượng; XOÁ METADATA (EXIF/GPS) của ảnh; kiểm tra SVG không chứa script.

11.10 Các lớp chung
- RLS trên mọi bảng; client không ghi trực tiếp điểm, trạng thái phòng, lượt câu hỏi.
- Mọi điểm và thời gian tính ở server. Hàm security definer có set search_path = ''.
- Lọc biệt danh (độ dài, ký tự, từ ngữ không phù hợp).
- Security headers/CSP như hiện có (bổ sung domain R2, Turnstile).
- Phòng hết hạn tự dọn bằng pg_cron; không lưu dữ liệu cá nhân ngoài biệt danh, đội, lớp.

==================================================================================
## 12. CĂN CỨ PHÁP LÝ (KHÔNG ĐƯỢC BỎ QUA)
==================================================================================
- Mọi câu hỏi, đáp án, giải thích có trường basis:
  { type: 'law'|'official_advice'|'safety_skill', document, article, clause,
    question_no_600 (nếu từ bộ 600 câu), sign_code (nếu biển báo), excerpt, url,
    checked_date, reviewer }
- Nguồn chính: bộ 600 câu hỏi sát hạch của Cục CSGT; Luật Trật tự, an toàn giao thông
  đường bộ 2024; QCVN 41:2024/BGTVT; văn bản hướng dẫn liên quan; khuyến cáo Cục CSGT.
- type 'law' bắt buộc có số điều/khoản hoặc mã biển. 'safety_skill' không được chứa
  "luật", "quy định", "bị phạt". Không đưa mức phạt tiền vào câu hỏi.
- KHÔNG tự viết số điều, khoản, mã biển, số câu từ trí nhớ. Chỉ dùng trích đoạn tôi cung cấp.
  Thiếu căn cứ → "TODO: CẦN CĂN CỨ" và câu đó không được duyệt.
- Mở rộng check_content_basis: quét kho câu hỏi, biển báo, dữ liệu xe ưu tiên;
  dashboard KHÔNG cho chuyển sang "đã duyệt" nếu thiếu căn cứ.

==================================================================================
## 13. HẠ TẦNG GÓI FREE
==================================================================================
- In ra ước tính cho 1 trận (16 học sinh + giáo viên + máy chiếu): số kết nối realtime,
  số tin realtime, số lần gọi Edge Function, dung lượng media tải về. Mục tiêu nằm xa
  giới hạn gói Free.
- Media lớn không để trên Supabase Storage (tránh hết egress) → Cloudflare R2.
- Keep-alive tự động (ví dụ GitHub Actions gọi nhẹ API 2–3 ngày/lần) để project không bị tạm dừng.
- Ghi chú trong tài liệu: khi nào cần nâng cấp (vượt ~200 kết nối realtime ≈ 10–12 phòng chạy
  cùng lúc; cần sao lưu tự động; sử dụng thương mại trên Vercel).

==================================================================================
## 14. GIAO DIỆN
==================================================================================
- Mobile-first, tông vàng–trắng, chữ xanh than trên nền vàng; khối đáp án to, dễ bấm.
- Đồng hồ đếm ngược lớn, đổi màu 10 giây cuối; trạng thái gửi "Đang gửi… / Đã ghi nhận ✓".
- Màn hình máy chiếu 16:9 chữ to, bảng điểm 4 đội màu khác nhau, hiệu ứng nhảy điểm,
  bục 1–2–3–4 cuối trận; tôn trọng prefers-reduced-motion.
- Màn hình "Đổi người" (phòng ít thiết bị) và "Bạn đã hoàn thành – chờ kết quả".
- Hỗ trợ học sinh mù màu (hình dạng trong khối màu), độ tương phản WCAG AA.

==================================================================================
## 15. KIỂM THỬ BẮT BUỘC
==================================================================================
- Test SQL/RLS: học sinh không đọc được đáp án trước khi câu đóng, không đọc kho đề,
  không đọc dữ liệu đội khác, không tự ghi điểm.
- Test chống vào phòng: dùng link + mã phòng mà không có mã chỗ → bị chặn; dùng lại mã chỗ
  đã nhận → bị chặn; vào sau khi phòng khoá → bị chặn; dò mã sai nhiều lần → bị giới hạn.
- Test ân hạn 1,5s và chặn câu trả lời quá hạn; sửa giờ trên máy không ảnh hưởng điểm.
- Test idempotency: gửi cùng câu trả lời 5 lần → chỉ 1 dòng, điểm không đổi.
- Test vào lại: tắt mạng giữa câu, mở lại → đúng câu, đúng thời gian còn lại, đúng số mảnh biển;
  đổi máy bằng mã vào lại → máy cũ bị đẩy ra.
- Test tạm dừng phòng ít thiết bị: deadline lùi đúng khoảng tạm dừng.
- Test chấm 40–30–20–10 và xử lý bằng điểm.
- Script tải: giả lập ≥ 50 người chơi chạy một trận đủ 4 phần; báo cáo độ trễ, lỗi, số tin realtime.
- Chạy scripts/security_scan.py và check_content_basis không còn lỗi HIGH/TODO.

==================================================================================
## 16. GIAI ĐOẠN & TIÊU CHÍ NGHIỆM THU
==================================================================================
GĐ1 – Nền dữ liệu & bảo mật: bảng, RLS, vai trò, hàm server, nhật ký điều hành.
      Nghiệm thu: test RLS mục 15 đạt.
GĐ2 – Kho nội dung & dashboard admin: import Excel/CSV, upload R2, căn cứ bắt buộc,
      trạng thái duyệt, xem trước, lịch sử sửa.
      Nghiệm thu: import thử 20 biển + 10 câu tình huống; câu thiếu căn cứ không duyệt được.
GĐ3 – Bộ đề & giáo viên: tạo bộ đề, random theo nhãn, gợi ý theo khu vực.
GĐ4 – Phòng thi & bảo mật vào phòng: mã phòng, mã/QR chỗ ngồi, phòng chờ duyệt, khoá phòng,
      cổng sẵn sàng, đồng bộ giờ, máy chiếu chỉ xem.
      Nghiệm thu: toàn bộ test chống vào phòng ở mục 15 đạt.
GĐ5 – Lõi câu hỏi thời gian thực: luồng đọc đề → trả lời, chấm theo giây, ân hạn 1,5s,
      idempotency, vào lại, một máy một chỗ, tạm dừng phòng.
      Nghiệm thu: test vào lại, idempotency, tạm dừng đạt.
GĐ6 – Bốn phần thi: P1 (biển đầy đủ + 4 mảnh), P2 (video/hình), P3 (sắp xếp, ghép chức năng,
      40–30–20–10), P4 (hình ảnh). Công cụ xuất clip từ engine 3D.
GĐ7 – Hai loại phòng hoàn chỉnh, màn hình máy chiếu, kết quả chốt, xuất Excel, xử lý bằng điểm.
GĐ8 – Tối ưu, script tải 50 người, keep-alive, quét bảo mật, tài liệu vận hành ngày thi.

==================================================================================
## 17. BÁO CÁO SAU MỖI GIAI ĐOẠN
==================================================================================
- Danh sách file đã tạo/sửa và lý do; các migration và lệnh chạy.
- Cách thử (bao nhiêu tab/thiết bị, tài khoản nào, thao tác nào).
- Kết quả theo tiêu chí nghiệm thu; số liệu đo (độ trễ, số tin realtime, dung lượng media).
- Trích đoạn văn bản tôi cần cung cấp (QCVN 41:2024, Điều 27, các điều luật, số câu bộ 600).
- Rủi ro còn lại, đề xuất cho giai đoạn sau.