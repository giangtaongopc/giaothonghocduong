# Nhiệm vụ: CHƠI NHANH (5 chế độ) + TÀI KHOẢN + XẾP HẠNG + QUẢN TRỊ
# Website Thoát Điểm Mù (giaothonghocduong) – làm theo 2 đợt

Nếu có skill edu-game-web: đọc SKILL.md và references/ (đặc biệt security.md) trước khi bắt đầu.

==================================================================================
## 0. CÁCH LÀM VIỆC (BẮT BUỘC)
==================================================================================
- Làm TỪNG GIAI ĐOẠN theo mục 14. Hết mỗi giai đoạn: DỪNG, báo cáo theo mục 15,
  chờ tôi xác nhận mới làm tiếp. Mỗi giai đoạn một nhánh git riêng.
- Đọc code hiện có trước và TÁI SỬ DỤNG: kho câu hỏi đã duyệt (dashboard admin), cách tính điểm
  theo thời gian ĐÃ LÀM (giữ nguyên, không tự đổi công thức), lõi câu hỏi realtime, cơ chế vào lại
  khi rớt mạng, đồng bộ giờ server, ân hạn 1,5 giây, RLS, nhật ký, security headers,
  scripts/security_scan.py, check_content_basis, design-tokens (tông vàng–trắng).
- KHÔNG làm hỏng CHẾ ĐỘ GIẢI ĐẤU đang làm (đội 4×4, mã chỗ, phòng chờ duyệt, khoá phòng,
  máy chiếu). Hai chế độ dùng chung kho câu hỏi và lõi realtime nhưng tách luồng vào phòng.
- Gặp mâu thuẫn với code hiện có, giới hạn gói Free, hoặc thiếu thông tin: DỪNG hỏi tôi.
- Đánh dấu // SECURITY: ở mọi chỗ có quyết định bảo mật.
- Hạ tầng: Supabase Free + Vercel Hobby (kiểm tra lại giới hạn hiện hành trước khi thiết kế).
- Đối tượng chính là học sinh (nhiều em dưới 16 tuổi): ưu tiên an toàn và quyền riêng tư.

==================================================================================
## 1. TỔNG QUAN
==================================================================================
Hai chế độ thi:
- CHƠI NHANH (làm mới trong nhiệm vụ này): ai cũng tạo phòng được, vào bằng mã phòng + biệt danh,
  giống quiz.com. Có 5 chế độ chơi riêng biệt.
- GIẢI ĐẤU (đã có, giữ nguyên): kiểu giải eSports, ban tổ chức mang đi các trường.

Không đăng nhập: chơi được nhưng KHÔNG lưu điểm.
Đăng nhập: lưu điểm, vào bảng xếp hạng, nhận huy hiệu.

==================================================================================
## 2. CHƠI NHANH – 5 CHẾ ĐỘ RIÊNG BIỆT
==================================================================================
Mỗi phòng chọn ĐÚNG MỘT chế độ:
1. BIỂN BÁO – câu biển đầy đủ và biển 4 mảnh (mở mảnh theo thời gian như đã làm).
2. CÂU HỎI – trắc nghiệm kiến thức, quy tắc an toàn.
3. TÌNH HUỐNG – video/hình sa hình, ngã ba, ngã tư.
4. SẮP XẾP XE – thứ tự & chức năng xe ưu tiên theo luật (đúng hoàn toàn mới có điểm).
5. TỔNG HỢP – trộn câu của cả 4 chế độ trên trong cùng một phòng.

Câu hỏi CHỈ lấy từ KHO ĐÃ DUYỆT (có căn cứ pháp lý). Người tạo phòng chỉ chọn: chế độ, số câu,
độ khó, nhãn chủ đề (tuỳ chọn). KHÔNG cho người tạo phòng nhập câu hỏi riêng.
Cách tính điểm theo thời gian: dùng lại cơ chế đã làm. Không tự đổi.

==================================================================================
## 3. PHÒNG CHƠI NHANH
==================================================================================
3.1 Tạo phòng
- AI CŨNG TẠO ĐƯỢC, không cần đăng nhập.
- Chống phá (người thật không cảm thấy):
  + Cloudflare Turnstile chế độ ẩn khi tạo phòng.
  + Mỗi thiết bị tối đa vài phòng mở cùng lúc (cấu hình được).
  + Phòng không ai vào trong 30 phút tự xoá; phòng đã chơi xong tự dọn sau vài giờ (pg_cron).
  + Giới hạn theo IP chỉ ở ngưỡng RỘNG (cả trường dùng chung 1 IP qua NAT); giới hạn chính
    theo thiết bị và theo tài khoản.
- Người tạo phòng có "vé chủ phòng" lưu trên thiết bị (token ngẫu nhiên, chỉ lưu băm ở server)
  để điều khiển phòng, kể cả khi không đăng nhập.

3.2 Vào phòng
- Quét QR hoặc nhập mã phòng 6 số → nhập biệt danh → vào phòng chờ.
- Biệt danh: 2–24 ký tự, lọc từ ngữ không phù hợp, không trùng trong phòng.
- Người chưa đăng nhập: hiện rõ thông báo "Bạn chưa đăng nhập – điểm sẽ không được lưu"
  kèm nút Đăng nhập (đăng nhập xong quay lại đúng phòng).
- Phòng chờ hiện tên người vào theo thời gian thực; chủ phòng bấm vào tên để mời ra.
- Chủ phòng có nút Khoá phòng; bắt đầu thì tự khoá.
- Rớt mạng/tải lại trang: dùng lại cơ chế vào lại đã có (vé phiên trên thiết bị, trạng thái
  lấy từ database, giờ server), không cần chủ phòng duyệt.

3.3 Trong trận
- Mọi người cùng làm cùng câu, cùng lúc; câu hiện trên màn hình chính và trên điện thoại;
  điện thoại có 4 khối màu (kèm hình dạng cho người mù màu).
- Đáp án đúng chỉ gửi xuống khi câu đóng; điểm tính ở server.
- Kết thúc: bảng xếp hạng phòng + bục 1–2–3. Người đã đăng nhập thấy "Đã lưu X điểm".

==================================================================================
## 4. TÀI KHOẢN & ĐĂNG NHẬP
==================================================================================
4.1 Ba cách đăng nhập
- Google (OAuth qua Supabase Auth).
- Email + mật khẩu: bắt buộc xác minh email trước khi lưu điểm; quên mật khẩu → gửi link
  đặt lại về email; mật khẩu tối thiểu 8 ký tự.
- Mã học sinh do trường cấp (giữ cơ chế hiện có).

4.2 Bảo mật đăng nhập
- KHÔNG tự viết mã hoá mật khẩu. Mật khẩu đi qua HTTPS; Supabase Auth băm khi lưu.
  Không log, không lưu mật khẩu ở bất kỳ đâu khác.
- Turnstile ở đăng ký, đăng nhập, quên mật khẩu.
- Giới hạn số lần đăng nhập sai / gửi email theo tài khoản và theo email (ngưỡng IP rộng).
- Thông báo lỗi chung chung ("Email hoặc mật khẩu không đúng"), không tiết lộ email có tồn tại.
- Phiên đăng nhập dùng cơ chế mặc định của Supabase; không tự lưu token vào localStorage.

4.3 Hồ sơ bắt buộc sau lần đăng nhập đầu (dù đăng nhập bằng cách nào)
- Biệt danh, năm sinh, khu vực (tỉnh/thành – mục 6.3). Chưa điền thì chơi được nhưng chưa lưu điểm.
- Ảnh đại diện: CHỌN TỪ BỘ CÓ SẴN của hệ thống. KHÔNG cho upload ảnh.

4.4 Học sinh dưới 16 tuổi (hỏi tuổi khi đăng ký)
- Google không cung cấp tuổi → ứng dụng tự hỏi năm sinh.
- KHÔNG hiển thị ngưỡng 16 tuổi trên màn hình. Năm sinh đã khai không tự sửa được
  (muốn sửa phải gửi yêu cầu, admin duyệt).
- Dưới 16 tuổi: phải nhập EMAIL PHỤ HUYNH. Hệ thống gửi thư xác nhận; phụ huynh bấm
  "Đồng ý" thì tài khoản mới được lưu điểm và lên bảng xếp hạng. Trước đó vẫn chơi được.
- Lưu bằng chứng đồng ý: email phụ huynh, thời điểm, phiên bản chính sách. Phụ huynh có link rút lại đồng ý.
- Tài khoản mã học sinh do trường cấp: coi như đã có trách nhiệm của nhà trường (ghi rõ trong báo cáo
  cách xử lý; nếu cần quyết định thêm thì hỏi tôi).

4.5 Gộp tài khoản (ĐỂ SAU – chỉ chừa sẵn thiết kế)
- Thiết kế database có sẵn chỗ gắn tài khoản với trường, mã học sinh, email do trường cung cấp.
- Hướng làm sau này: phát hiện trùng → gửi email cho trường và thông báo giáo viên xác nhận →
  gộp để phục vụ đấu toàn trường. Không làm phần gộp trong nhiệm vụ này.

==================================================================================
## 5. ĐIỂM, CHỐNG CÀY ĐIỂM
==================================================================================
- Điểm xếp hạng = CỘNG DỒN.
- Chỉ người đã đăng nhập, hồ sơ đầy đủ, (dưới 16 tuổi thì đã có phụ huynh đồng ý) mới được tính.
- CHỐNG CÀY ĐIỂM:
  + Mỗi câu chỉ cộng điểm xếp hạng cho LẦN ĐẦU TRẢ LỜI ĐÚNG TRONG NGÀY (theo giờ Việt Nam).
    Chơi lại vẫn được, vẫn thấy điểm trong phòng, nhưng không cộng thêm vào xếp hạng.
  + TRẦN ĐIỂM XẾP HẠNG MỖI NGÀY (cấu hình được trong dashboard admin).
  + Giới hạn tần suất nộp bài; mọi điểm tính ở server; ghi nhận bất thường để admin xem.
- Lịch sử điểm lưu theo từng lượt (để tính lại được nếu đổi luật).

==================================================================================
## 6. BẢNG XẾP HẠNG
==================================================================================
6.1 Các bảng: NGÀY, TUẦN, THÁNG (toàn quốc) và TỈNH/THÀNH (theo ngày/tuần/tháng).
6.2 Tính theo giờ Việt Nam; làm mới định kỳ bằng materialized view + pg_cron cho nhẹ gói Free.
    Chỉ hiển thị: hạng, ảnh đại diện có sẵn, biệt danh, tỉnh, điểm. Không lộ email, năm sinh, user id.
6.3 Khu vực:
- Dùng DANH MỤC 34 TỈNH, THÀNH PHỐ hiện hành (sau sắp xếp năm 2025). Dữ liệu danh mục đặt trong file
  cấu hình, ghi nguồn; nếu chưa có nguồn chính thức thì DỪNG hỏi tôi.
- Có cập nhật khu vực → có mặt ở bảng tỉnh. Không cập nhật → KHÔNG có ở bảng tỉnh
  (vẫn có ở bảng toàn quốc).
- Giới hạn số lần đổi khu vực mỗi tháng (cấu hình được).
6.4 Nút "Báo cáo" cạnh tên trên bảng xếp hạng (tên không phù hợp, nghi gian lận).

==================================================================================
## 7. HUY HIỆU (ĐỢT 2)
==================================================================================
- Admin import huy hiệu bằng file (Excel/CSV/JSON + hình).
- Mỗi huy hiệu: mã, tên, mô tả, hình, LOẠI ĐIỀU KIỆN chọn từ danh sách có sẵn + tham số:
  + Đạt X điểm cộng dồn.
  + Lọt top N của bảng (ngày/tuần/tháng/tỉnh).
  + Chơi đủ Y lượt ở chế độ Z.
  + Học liên tục K ngày.
  (Muốn loại điều kiện mới thì thêm trong code, KHÔNG cho file chứa công thức hay lệnh tự do.)
- Hình huy hiệu: kiểm tra loại file, dung lượng; SVG phải làm sạch (bỏ script, link ngoài).
- Trao huy hiệu tự động bằng job ở server; người dùng xem huy hiệu trong hồ sơ.

==================================================================================
## 8. EMAIL & TÊN MIỀN
==================================================================================
- Không dùng dịch vụ email mặc định của Supabase cho thật (chỉ để thử, giới hạn rất thấp).
  Nối SMTP riêng (Resend hoặc Brevo – gói miễn phí) cho: xác minh email, quên mật khẩu,
  phụ huynh xác nhận, thông báo.
- Gửi từ tên miền riêng của dự án; hướng dẫn tôi cấu hình SPF, DKIM, DMARC để thư không vào spam.
- Mẫu email tiếng Việt, ngắn gọn, có tên dự án, lý do nhận thư, link hết hạn.
- Cấu hình tên miền riêng cho website trên Vercel; cập nhật Site URL, Redirect URLs của Supabase Auth,
  Google OAuth, CSP.

==================================================================================
## 9. QUYỀN RIÊNG TƯ
==================================================================================
- Cập nhật trang Chính sách dữ liệu (lời dễ hiểu cho học sinh & phụ huynh): thu gì (biệt danh, email,
  năm sinh, khu vực, email phụ huynh nếu dưới 16), để làm gì, giữ bao lâu, ai xem được, xoá thế nào.
- Trang Điều khoản sử dụng.
- Nút "XOÁ TÀI KHOẢN": xoá toàn bộ dữ liệu cá nhân (cascade), gỡ khỏi bảng xếp hạng.
- Không gắn công cụ quảng cáo hay theo dõi bên thứ ba.
- Thu tối thiểu: không hỏi họ tên thật, số điện thoại, địa chỉ cụ thể, ảnh.

==================================================================================
## 10. QUẢN TRỊ NGƯỜI DÙNG (ADMIN)
==================================================================================
- Tìm người dùng (biệt danh, email), xem trạng thái (đã xác minh, độ tuổi nhóm, đồng ý phụ huynh).
- Khoá/mở tài khoản, đổi biệt danh vi phạm, gỡ khỏi bảng xếp hạng, xem lịch sử điểm bất thường.
- Xử lý danh sách báo cáo (mục 6.4).
- Duyệt yêu cầu sửa năm sinh.
- Mọi thao tác admin ghi nhật ký (ai, lúc nào, làm gì, lý do).
- Admin bật xác thực hai lớp (TOTP).

==================================================================================
## 11. THỐNG KÊ (CHỨNG MINH HIỆU QUẢ)
==================================================================================
Trang thống kê cho admin:
- Số người chơi, số lượt, số tỉnh, số trường; theo ngày/tuần/tháng.
- Tỉ lệ trả lời đúng theo chế độ, chủ đề, nhãn (ví dụ "điểm mù", "nhường đường", "biển báo").
- TIẾN BỘ THEO THỜI GIAN: tỉ lệ đúng tuần đầu so với các tuần sau của cùng nhóm người dùng.
- Câu sai nhiều nhất (để biên soạn lại nội dung giảng dạy).
- Xuất Excel. Số liệu tổng hợp, không lộ dữ liệu cá nhân.

==================================================================================
## 12. ÔN CÂU SAI (ĐỢT 2)
==================================================================================
- Trong hồ sơ: "Ôn câu sai" gom các câu từng trả lời sai thành một lượt chơi riêng.
- Luật chống cày điểm ở mục 5 vẫn áp dụng.

==================================================================================
## 13. CĂN CỨ PHÁP LÝ & BẢO MẬT CHUNG
==================================================================================
- Mọi câu hỏi vẫn bắt buộc trường basis như cũ; check_content_basis chạy trong build.
- RLS trên mọi bảng mới; client không ghi trực tiếp điểm, xếp hạng, huy hiệu, trạng thái đồng ý.
- Hàm security definer có set search_path = ''.
- Cập nhật CSP cho Google OAuth, Turnstile, dịch vụ email (nếu có), tên miền mới.

==================================================================================
## 14. GIAI ĐOẠN
==================================================================================
ĐỢT 1 – TRƯỚC 15/12 (vào hồ sơ dự thi)
GĐ-A Tài khoản: Google + email/mật khẩu + mã học sinh, xác minh email, quên mật khẩu,
     hồ sơ bắt buộc, hỏi năm sinh, phụ huynh xác nhận, ảnh đại diện có sẵn, xoá tài khoản,
     trang Chính sách & Điều khoản.
     Nghiệm thu: đăng ký dưới 16 tuổi không lưu điểm tới khi phụ huynh bấm đồng ý; không dò được
     email tồn tại qua thông báo lỗi; xoá tài khoản xoá sạch dữ liệu.
GĐ-B Email & tên miền: SMTP riêng, mẫu thư, SPF/DKIM/DMARC, tên miền trên Vercel và Supabase.
     Nghiệm thu: thư xác minh, quên mật khẩu, phụ huynh đến hộp thư chính (Gmail) không vào spam.
GĐ-C Chơi nhanh: tạo phòng không cần đăng nhập, chống phá, mã/QR, biệt danh, phòng chờ, mời ra,
     khoá phòng, 5 chế độ, thông báo không lưu điểm, vào lại khi rớt mạng.
     Nghiệm thu: script tạo phòng hàng loạt bị chặn; 16 thiết bị cùng 1 IP vào được bình thường.
GĐ-D Điểm & xếp hạng: cộng dồn, lần đầu đúng trong ngày, trần điểm ngày, bảng tuần + tỉnh
     (ngày, tháng làm luôn nếu dùng chung cơ chế), khu vực 34 tỉnh, nút báo cáo.
     Nghiệm thu: chơi lại một phòng 10 lần không tăng điểm xếp hạng ngoài lần đầu đúng;
     người chưa có khu vực không có ở bảng tỉnh.
GĐ-E Quản trị người dùng + thống kê.
     Nghiệm thu: số liệu tiến bộ theo tuần xuất được ra Excel.
Chế độ Giải đấu: tiếp tục GĐ4–GĐ5 đang làm, song song hoặc sau GĐ-C tuỳ tôi chọn.

ĐỢT 2 – SAU KHI NỘP, TRƯỚC CHUNG KẾT THÁNG 1/2027
- Huy hiệu import (mục 7), ôn câu sai (mục 12), quản trị nâng cao, intro hiệu ứng
  (ghép trận, camera bay qua 4 trạm, màn VS, combo, MVP, biểu cảm), gộp tài khoản (mục 4.5).

==================================================================================
## 15. BÁO CÁO SAU MỖI GIAI ĐOẠN
==================================================================================
- File/migration đã tạo/sửa, lệnh chạy, cách tôi tự thử (bao nhiêu tài khoản/thiết bị).
- Kết quả theo tiêu chí nghiệm thu (đạt/không đạt).
- Các ngưỡng đã đặt (số phòng mỗi thiết bị, trần điểm ngày, giới hạn đăng nhập sai, số lần đổi khu vực…).
- Những thứ TÔI cần chuẩn bị/cấu hình (khoá Google OAuth, khoá Turnstile, tài khoản SMTP,
  bản ghi DNS, nội dung chính sách cần tôi duyệt).
- Rủi ro còn lại và đề xuất.