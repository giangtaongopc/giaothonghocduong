# ▶ ĐANG LÀM (GẤP, trong tuần – từ 22/10): XE TẢI MẶC ĐỊNH THAY CONTAINER + NHIỀU LOẠI XE
Bạn chốt 22/10: container không vào khu trường học / thành phố → mặc định XE TẢI ở mọi màn; chọn được: xe tải, xe bồn, xe trộn bê tông, xe buýt, xe khách du lịch / giường nằm, container (để cuối). Học từ https://soter.wpsila.com/: tên tình huống bắt tai (Rẽ phải tử thần, Tạt đầu xe, Bám đuôi, Chen đầu xe, Lùi xe), ▶ Chạy mô phỏng ở ngã tư, gương lồi đầu xe, khung Mô tả / Bài học.
- [x] B1. Đổi container → xe tải toàn web – LÊN WEB 22/10 (5260310 màn Ngồi ghế tài xế + Đặt đúng vị trí; f12eb47 Đến trường + chế độ Lái xe + demo). Trang Điểm mù 6 loại xe giữ container (là 1 trong 6 xe). Bạn thử: /choi (3 màn) và /choi/lai-xe
- [ ] B2. Chọn loại xe (6 loại) ở các màn; mỗi xe cabin / gương / thân xe riêng, tầm nhìn tính lại + test
- [ ] B3. Tên tình huống mới + thêm "Chen đầu xe", gương lồi đầu xe, ▶ Chạy mô phỏng ở ngã tư + khung thông tin kiểu soter

# ⏸ TẠM DỪNG 22/10 – SA HÌNH A1 THI NHIỀU NGƯỜI (làm tiếp khi bạn nhắn)
Đã chốt (22/10): mỗi người SÂN RIÊNG + thấy xe người khác MỜ; xuất phát LẦN LƯỢT theo số báo danh; tối đa 40 / phòng; 2 loại phòng: **phòng thi thử** (ai cũng tạo, vào bằng QR / mã / link, không bắt đăng nhập) và **phòng thi đấu** (gắn chế độ Thi đấu, có mã như phần câu hỏi).
- [x] SQL 029 (lưu kết quả Sa hình theo tài khoản, lịch sử học sinh, /admin → Sa hình A1) – bạn ĐÃ CHẠY 22/10 (Claude kiểm: có bảng).
- [x] Màn hình giám khảo 1 máy (/sa-hinh-a1/giam-khao, 1e6619d) – bạn khen.
- [x] **GĐ1a phòng thi thử LÊN WEB (cf8fa54)**: /sa-hinh-a1/phong (tạo / vào), màn giám khảo /sa-hinh-a1/phong/:id/giam-khao (QR, Bắt đầu, bảng SBD, loa mời xuất phát + đọc kết quả), máy thí sinh /sa-hinh-a1/p/:id.
- [ ] **VIỆC CỦA BẠN: chạy SQL `website/supabase/migrations/030_sa_hinh_rooms.sql`** (Claude chạy thử đạt) → thử 2–3 máy (1 máy giám khảo) → báo lỗi / duyệt.
- [ ] GĐ1b: bóng mờ xe khác + bản đồ nhiều xe trực tiếp trên màn chiếu (thí sinh đang chạy gửi vị trí ~2 lần/giây tới giám khảo, giám khảo phát gộp ~1 lần/giây – vừa giới hạn Realtime gói miễn phí 100 tin/giây).
- [ ] GĐ2: trang công khai cho người xem (bản đồ từ trên + thông báo xe nào đậu / rớt, chỉ SBD + số xe, không tên).
- [ ] GĐ3: ghép Sa hình thành một phần thi trong chế độ Thi đấu.
- [ ] GĐ4: máy chủ chấm lại chuỗi lệnh (chống gian lận) – cần trước khi trao giải.
- Ghi chú: tạo phòng Sa hình chưa có Turnstile (chỉ giới hạn theo máy + IP).

# VIỆC CẦN LÀM TIẾP (cập nhật tối 18/10/2026)

## ▶ BẮT ĐẦU TỪ ĐÂY
0. **SA HÌNH A1 – NÂNG CẤP GĐ1 "CẢM GIÁC LÁI" LÊN WEB 19/10** (đặc tả `Doc/nangcapmophongxahinh.md`) – chờ bạn thử với 5–10 học sinh + duyệt. VIỆC CỦA BẠN: chạy SQL `website/supabase/migrations/028_sa_hinh_assist.sql` (027 bạn đã chạy – Claude thấy bảng trên DB; 028 Claude chạy thử đạt). Vào: menu Chơi → "Sa hình A1", hoặc https://giaothonghocduong.com/sa-hinh-a1 · chỉnh thông số: thêm `&dev=1` vào link trang chạy.
1. **GĐ-E ĐÃ DUYỆT 18/10 – hết đợt 1 Chơi nhanh (GĐ-A, C, D, E xong; GĐ-B còn bước thư).** SQL 026 bạn đã chạy – Claude kiểm tra đúng. Khi rảnh: /admin → "Quản trị viên" bật quyền **Quản trị người dùng** / **Thống kê Chơi nhanh** cho admin cần dùng; thử khoá rồi mở khoá một tài khoản thử, xem tab Nhật ký quản trị.
2. **Xong GĐ-B (thư)**: làm nốt các ô còn trống ở mục GĐ-B bên dưới (dán 5 mẫu thư, secret `RESEND_API_KEY`, `www` trên Vercel) → thử "Quên mật khẩu" bằng Gmail → gửi Claude ảnh "Hiển thị bản gốc" (SPF / DKIM / DMARC).
3. SQL: từ 023 trở đi **Claude tự chạy** (chạy thử rồi chạy thật) và báo "đã chạy". Bạn chỉ chạy tay khi Claude ghi "việc của bạn: chạy SQL". Lỡ chạy lại thì chạy **theo thứ tự số tăng dần** (024 rồi 025). Ngày 18/10 bạn đã chạy lại 024 → 025: Claude kiểm tra, database ở đúng trạng thái cuối (cộng dồn).
4. **Đóng các file `.sql` trong VS Code khi không sửa** – 2 lần bị sửa nhầm (022 thêm chữ "banba", 023 bị xoá trắng; Claude đã khôi phục từ git).


### Bạn / thầy cô cần làm
- [x] **Chế độ thi đấu GĐ2 – nơi lưu hình / video: ĐÃ CHỌN A (R2) 13/10.** R2 đã kích hoạt, bucket riêng tư `thoat-diem-mu-media` (tắt truy cập công khai), token chỉ "Đọc và ghi đối tượng" cho đúng bucket này, 4 secret R2 đã có trên Supabase (Claude kiểm tra tên + tên bucket khớp). Dự án khác (vd. công nghệ nhà nông): tạo bucket + token RIÊNG, không dùng quyền "quản trị".
- [ ] **Chế độ thi đấu GĐ2 – thử trên web**: vào /admin → "Kho đề thi đấu" → quét mã QR bằng Google/Microsoft Authenticator (lần đầu) → thử thêm nhãn, tải hình (R2 chạy 13/10), thêm biển / câu hỏi, Nhập file (tải mẫu Excel), Duyệt, Xem trước điện thoại, Kiểm tra căn cứ, "Nhật ký hệ thống". Admin khác: bật quyền "Kho đề thi đấu" / "Duyệt nội dung thi đấu" / "Xem nhật ký hệ thống" ở mục "Quản trị viên".
- [x] **Nạp bộ 600 câu** (16/10): 465 câu đã duyệt (P1 177 · P2 114 · P4 174), 293 câu có hình = 257 hình riêng (hình trùng được dùng chung), 0 câu lỗi căn cứ. Lưu ý: `Doc/Bộ đề/600-cau-loc-cho-hoc-sinh.xlsx` (bản gốc 600 câu) đã bị ghi đè bằng tệp mẫu lúc 00:41 16/10 – cần chép lại bản gốc nếu còn; `nhap-kho-bo-600.xlsx` đã khôi phục + đặt chỉ đọc.
- [x] **GĐ4 đã duyệt** (16/10). - [ ] **Thử GĐ5** (cùng cách thử GĐ4, rồi thi thật): tạo phòng từ bộ đề sẵn sàng → 2 học sinh vào + Sẵn sàng → Bắt đầu → học sinh làm câu (thử tắt mạng / tải lại trang giữa câu, đổi máy); phòng ít thiết bị: Giao câu đầu → Câu tiếp → Tạm dừng / Tiếp tục → hết phần → chọn người + Sẵn sàng → Mở phần sau; cuối cùng Kết thúc trận. Ổn → nhắn "duyệt GĐ5".
  1. Thi đấu → **Tạo phòng thi** → chọn bộ đề vừa lưu (tài khoản Admin: chọn thêm trường **THPT Long Mỹ**; tài khoản giáo viên ntgiang180220 đã có trường) → "Đủ thiết bị", 2 đội → Tạo → In phiếu mã chỗ + QR (mã chỉ hiện 1 lần; mất thì "Cấp lại mã các chỗ còn trống").
  2. (Tuỳ chọn) Góc thầy cô → Tài khoản học sinh → lớp 12TN11 → cột **Họ tên** (hoặc "Dán họ tên") để phòng chờ hiện họ tên thật.
  3. 2 cửa sổ ẩn danh (Ctrl+Shift+N) đăng nhập 2 tài khoản 12TN11 → menu **Thi đấu** (/thi) → nhập mã phòng + mã chỗ → giáo viên **Cho vào** → học sinh **Sẵn sàng**.
  4. Thử bảo mật: nhập sai mã chỗ 5 lần (bị chặn → giáo viên "Gỡ chặn"); cùng tài khoản mở cửa sổ thứ 3 ("đang dùng trên thiết bị khác" → giáo viên "Mã vào lại" → nhập ở "Dùng mã vào lại" → giáo viên "Xác nhận máy mới"); "Mời ra"; Máy chiếu → tạo đường dẫn, mở tab khác.
  5. **Bỏ qua người vắng** (ghi lý do) → **Bắt đầu** → 2 cửa sổ học sinh đếm ngược 5 giây ("Bắt đầu!" – câu hỏi chạy ở GĐ5).
  6. Thấy lỗi → chụp màn hình gửi Claude; ổn → nhắn "duyệt GĐ4" để làm GĐ5 (giao câu, trả lời, chấm điểm theo giây, tạm dừng).
- [ ] **Lấy lại tệp gốc** `Doc/Bộ đề/600-cau-loc-cho-hoc-sinh.xlsx` (bị ghi đè bằng tệp mẫu lúc 00:41 16/10; thử chuột phải → Properties → Previous Versions, hoặc chép lại từ nơi đã tạo). Không ảnh hưởng kho đề (đã nạp xong). Đừng bấm "Tệp mẫu: Excel / CSV" rồi lưu đè lên tệp thật – `nhap-kho-bo-600.xlsx` đã đặt chỉ đọc.
- [x] **Duyệt 2 câu mẫu Phần 3** (13/10): `MAU-P3-01` (sắp xếp) + `MAU-P3-02` (ghép màu đèn) ĐÃ DUYỆT. Lưu ý: `MAU-P3-02` ghi ngày đối chiếu **10/12/2026** (ngày tương lai – có lẽ gõ nhầm ngày/tháng của 12/10); nên sửa lại thành ngày thật rồi duyệt lại. Người đối chiếu đang ghi "admin" – nên ghi tên thầy cô thật.
- [ ] **Chế độ thi đấu GĐ3 – thử trên web**: Góc thầy cô (/giao-vien) → "Bộ đề thi đấu" → Tạo bộ đề mới → thêm câu Phần 3 (sau khi đã duyệt 2 câu mẫu), bấm "Xem trước", "Thời gian & điểm", "Gợi ý bộ đề theo khu vực", Lưu → thấy báo "Phần 1, 2, 4 chưa có câu" (đúng, vì kho chưa có câu duyệt cho các phần đó).
- [ ] **Gửi trích đoạn** để nhập kho thật: QCVN 41:2024/BGTVT (mã, nhóm, tên, ý nghĩa + hình biển – tối thiểu 20 biển), bộ 600 câu (số câu + nội dung cho Phần 2, 4), khuyến cáo Cục CSGT (đường dẫn văn bản chính thức).
- [x] (đã chạy – database ngày 12/10 có đủ 3 trạm đang mở) **Mở Trạm 1 trên máy chủ (để lưu điểm)**: Supabase → SQL Editor → chạy `website/supabase/migrations/010_open_ghe_tai_xe.sql` (1 dòng `update public.levels set is_active = true where id = 'ghe-tai-xe';`). Chưa chạy thì Trạm 1 vẫn chơi được nhưng học sinh đã đăng nhập sẽ thấy "Không bắt đầu được lượt chơi" và điểm không lưu. Lưu ý: chạy xong thì chứng nhận tuần yêu cầu đạt ≥ 80% ở CẢ Trạm 1 lẫn Trạm 2.
- [ ] Thử Trạm 1 "Ngồi ghế tài xế" trên điện thoại thật: vuốt nhìn quanh, chụm 2 ngón phóng to, bấm "Gương trái / Gương phải", chạm vào xe máy trong gương.
- [x] (đã chạy) **Mở Trạm 3 trên máy chủ (để lưu điểm)**: Supabase → SQL Editor → chạy `website/supabase/migrations/011_open_den_truong.sql` (1 dòng `update public.levels set is_active = true where id = 'den-truong';`). Chạy xong thì chứng nhận tuần yêu cầu đạt ≥ 80% ở CẢ 3 trạm.
- [ ] Thử Trạm 3 "Đến trường an toàn" trên điện thoại thật: nút GA / PHANH / Sang trái / Sang phải / Xi nhan, xem có giật không (máy chậm tự chuyển bản 2D).
- [x] **Admin đợt C**: đã cấp 40 tài khoản lớp 12TN11 – THPT Long Mỹ (`CT-LM-12TN11-01 → 40`), in phiếu, đăng nhập học sinh được (09/10/2026).
- [ ] Test tiếp các chức năng khác của đợt C (đổi mật khẩu lần đầu, cấp lại mật khẩu, khoá tài khoản, tải Excel…).
- [ ] (Nên) Supabase → Authentication → cài đặt Email → *Minimum password length* = **8** (mặc định 6, web yêu cầu 8).
- [ ] Quyết định: có cho web tự viết hoa tên lớp khi cấp không (lớp 12TN11 đã sửa tay bằng SQL).
- [ ] Duyệt 34 mã tỉnh (5 mã trùng cần đổi chữ: LU, QG, HC, DI, TY) và đặt mã cho các trường đã tạo.
- [ ] (Nên) Bật CAPTCHA Turnstile cho trang đăng nhập.
- [ ] **Chế độ lái xe**: đo FPS trên điện thoại thật tầm trung.
- [ ] Thầy cô điền `checked_date` / người đối chiếu trong `feedback.json`.
- [ ] Duyệt các lựa chọn Claude tự quyết ở GĐ5–6; quyết định có đưa 2 vai lái xe vào màn chơi / bảng xếp hạng / chứng nhận không.
- [ ] **Điểm mù 6 xe**: tra điều, khoản cụ thể của Nghị định 151/2024/NĐ-CP (xe chở học sinh sơn vàng đậm).
- [ ] Thay nguồn khuyến cáo CSGT (đang lấy qua báo) bằng văn bản chính thức nếu có.
- [ ] Đọc lại lời 6 xe trong `website/src/content/vehicleBlindSpots.ts`; xem số đo ước lượng trong `website/src/game/logic/bigVehicles.ts`.
- [ ] Duyệt lựa chọn của Claude: tên xe, kích thước vùng mù, không vẽ logo hãng, mặc định phần "Thử tính" (xe trộn bê tông, cao 1,5 m).
- [ ] Xem lại khoảng cách xe lớn chờ đèn (sửa 10/10, mục ngay dưới): màn "Đặt đúng vị trí" và bước "Vùng mù phía trước" của 6 xe. Muốn xe lùi xa hơn / gần hơn thì chỉ đổi `BIG_WAIT_GAP`.
- [ ] Thử góc nhìn 360° của màn "Đặt đúng vị trí" trên điện thoại thật: vuốt để xoay, chụm 2 ngón để lại gần / ra xa, nút "Toàn cảnh" / "Vị trí".

### Góp ý cải tiến màn "Đặt đúng vị trí" (10/10/2026 – ĐÃ LÀM ĐỦ 5 mục, chờ bạn thử trên máy thật)
- [x] **1. Cho cảnh 3D chạy nhẹ hơn** (ĐÃ LÀM 10/10: Canvas `frameloop="demand"` – đứng yên chỉ vẽ 5 lần/giây cho đèn xi nhan, vẽ đủ khi xoay camera / xe chạy / 1,5 s sau mỗi lần chọn; bỏ đo FPS ở màn này vì khung thưa lúc đứng yên bị đo nhầm là máy chậm. Trên máy có card đồ hoạ: đứng yên giảm ~12 lần số lần vẽ so với 60 hình/giây. Cần bạn thử lại trên máy mình) – cả 4 ảnh bạn gửi đều hiện "Máy hơi chậm? Chuyển sang 2D" (máy thật bị giật; máy phòng tin, điện thoại học sinh chắc cũng vậy). Cách làm: chỉ vẽ lại khi có chuyển động (đang xoay camera, xe đang chạy), đứng yên thì không tốn sức máy; giảm bớt bóng đổ. Việc nhỏ – vừa.
- [x] **2. Nút "Nhìn từ ghế tài xế"** (ĐÃ LÀM: nút "Ghế tài xế" / "Ghế lái" cạnh "Toàn cảnh | Vị trí N". Camera ở đúng mắt tài xế, bám theo xe kể cả lúc xe chạy, rẽ; lòng cabin + 3 gương vẽ thật – dùng lại cabin, gương của chế độ lái xe (tách ra `drive/cabinModel.ts`). Nhãn trên cùng tính bằng cùng hình học: "Tài xế KHÔNG thấy bạn" / "thấy trong gương phải – nếu nhìn gương đúng lúc" / "chỉ thấy rất nhỏ trong gương cầu lồi" / "thấy qua kính chắn gió". Kết quả: ô trước mũi xe, sát đuôi → không thấy; ngang cabin → chỉ gương cầu lồi; phía sau lệch phải → gương phải (đã chụp thấy bạn trong gương). Lưu ý: ô "ngang chỗ nối" và "bên trái thùng xe" (lùi) gương lớn thấy được bạn → đã sửa lời giải thích: nguy hiểm vì thùng xe quét / chao đuôi, không nói "khuất gương" nữa.)
- [x] **3. Vẽ tia nhìn của tài xế** (ĐÃ LÀM: xem gần một ô phía trước mũi xe → đường vàng nét đứt từ mắt tài xế lướt mép kính chắn gió xuống mặt đường + tam giác đỏ "tài xế không thấy" ngay trước mũi xe; `sightLine.ts`, test khớp phần "Thử tính" và khớp kết quả ghế tài xế.)
- [x] **4. Nút góc nhìn nhanh** (ĐÃ LÀM: hàng nút "Trước · Hông phải · Sau · Trên cao" ở góc trên bên trái cảnh 3D – xoay theo hướng xe, đường ngắn nhất; phím ← → xoay, ↑ ↓ ngẩng / cúi, + − lại gần / ra xa.)
- [x] **5. Nút "Xem lại chậm"** (ĐÃ LÀM: lúc xem kết quả có 2 nút – "Xem lại chậm" phát lại xe chạy ở 35% tốc độ từ góc đang xem (cả khi đang ngồi ghế tài xế); "Quay một vòng" camera tự quay 360° quanh chỗ đang xem trong ~9 giây, kéo tay là dừng.)
- Mục 2–5: commit sau `d6ccd31`; `npm test` → 331/331 · `npm run build` → qua; đã chụp kiểm tra máy tính + điện thoại.

### Claude làm được tiếp (khi bạn bảo)
- [ ] Đối chiếu pháp lý 6 bài Kiến thức (`lessons.ts` đang `checked: null`).
- [x] Màn 1 "Ngồi ghế tài xế" (ĐÃ LÀM 10/10 – xem mục ngay dưới).
- [x] Màn 3 "Đến trường an toàn" (ĐÃ LÀM 10/10 – xem mục ngay dưới).
- [ ] Chế độ thi đấu: GĐ8 đang làm (17/10) – chờ bạn cho phép chạy thử tải trên database thật (tạo 81 tài khoản thử, xoá ngay sau).
- [ ] (Tuỳ chọn) Mô phỏng méo hình gương cầu lồi.

---

# Sa hình A1 – NÂNG CẤP GĐ1 "Cảm giác lái" ĐÃ LÊN WEB 19/10/2026 (chờ thử + duyệt) – đặc tả `Doc/nangcapmophongxahinh.md`
- SỬA THEO GÓP Ý 19/10 (tối): hết giật (vẽ nội suy giữa các bước mô phỏng, camera gắn chặt vào xe); NỔ MÁY / TẮT MÁY (phím N · nút NỔ MÁY · tay cầm Start) – chưa nổ máy không có tiếng động cơ, không chạy; nổ máy xong mới đếm ngược; về đích dừng xe + tắt máy mới ra phiếu; GÓC NHÌN THỨ NHẤT như ảnh POV (thấy tay lái, 2 tay, gương, đồng hồ) + MÀN THU NHỎ góc nhìn thứ ba (nút ẩn/hiện); XE MÁY 3D vẽ lại kiểu xe số (đỏ/đen, yếm, đèn pha, 2 gương, biển số "SÁT HẠCH A1", chắn bùn, ống xả, bánh căm quay, xi nhan + đèn phanh sáng thật), người lái đội mũ bảo hiểm CÀI QUAI, tay nắm tay lái xoay theo.
- Bạn chốt 19/10: giữ điều khiển mũi tên / nút bấm (KHÔNG F/J); ga theo nấc ↑ tăng ↓ giảm, ở nấc 0 giữ ↓ = phanh; chấm điểm theo Thông tư để GĐ2.
- Mô hình chuyển động v2: lái → độ nghiêng (lò xo + giảm chấn, không lắc), rẽ theo nghiêng × tốc độ, chậm cua gắt được / nhanh nhẹ lại; lái mượt, thả ra tự trả về; ga theo nấc (5 nấc, tối đa 18 km/h); thăng bằng.
- 3 mức hỗ trợ: Làm quen (tự giữ thăng bằng, ga tự động, đường dự đoán, vệt lý tưởng xanh, báo gần vạch) · Luyện tập (hỗ trợ 1 nửa, ga theo nấc, đường dự đoán, báo gần vạch) · Thi thật (không hỗ trợ).
- 4 bài tập, qua bài trước mở bài sau: đi thẳng giữa hai vạch → một vòng tròn → hình số 8 chậm → cả bài.
- Camera: Góc người lái (mặc định, cao + chúc xuống, tự nhìn trước vào khúc cua) · Sau lưng · Toàn sân 2D (nút 📷). Báo gần vạch: chấm đỏ sáng ở mép vạch + 2 thanh cm trái/phải + bíp nhanh dần + rung nhẹ (Android).
- Số liệu thử nghiệm thêm (SQL 028): mức hỗ trợ, bài tập, lệch đường lý tưởng TB (cm), về đích; admin nhóm theo thiết bị × mức hỗ trợ × engine (v1/v2) để so trước/sau; Excel.
- Bảng chỉnh thông số trực tiếp: mở trang chạy với `&dev=1` (leva, gói riêng 192 kB – không vào bản chính thức). Mọi thông số ở `website/src/game/sahinh/config.ts` (PHYSICS, ASSIST, AIDS, TILT Android/iOS riêng).
- Gói trang /sa-hinh-a1/thu: 55 kB → 68 kB (gzip 25 kB) + thư viện 3D dùng chung.
- CÒN MỞ: "nửa hình số 3"; xe tay ga hay xe số; Quy chuẩn kích thước sân; điểm bật/tắt xi nhan theo Thông tư (GĐ2).

# Sa hình A1 – GĐ1 bản thử – LÀM LẠI 19/10/2026 theo góp ý (chờ bạn thử + duyệt) – đặc tả `Doc/promptchedoxahinha1`
- Góp ý 19/10: bản đầu (giữ F/J làm 2 tay nắm, ngón cái trượt, nhìn từ trên xuống, sân tự chế) quá khó và không thực tế. Bạn chốt: (1) 3D camera sau lưng xe + nút đổi sang nhìn toàn sân; (2) bàn phím mũi tên / WASD + Q E xi nhan + phím cách còi; (3) điện thoại nút bấm như game đua xe (◀ ▶, GA, PHANH, xi nhan, còi), tuỳ chọn lái bằng nghiêng.
- Sân theo sơ đồ bạn gửi: Xuất phát (góc trên phải) → 1 Hình số 8 → 2 Đường thẳng → 3 Đường có vạch cản (lượn qua 4 vạch xen kẽ) → 4 Đường gồ ghề → Kết thúc; mũi tên vàng chỉ đường; bản đồ nhỏ ở góc. Người lái tự động (test) chạy hết sân 56 giây.
- Đứng yên bấm ← → = ngoái đầu quan sát (camera quay ra sau). Bỏ luật "giữ F/J" → không còn lỗi lái một tay với bàn phím / nút bấm.
- Trang: /sa-hinh-a1 · /sa-hinh-a1/thu?tb=dien-thoai | ban-phim | tay-cam · /sa-hinh-a1/kiem-tra-ban-phim (8 tổ hợp phím mới). Số liệu buổi thử ẩn danh (SQL 027) + Excel ở /admin → Thống kê → "Buổi thử Sa hình A1".
- Ngưỡng (`website/src/game/sahinh/config.ts`): tốc độ tối đa 22 km/h; chòng chành dưới ~6,5 km/h; 1,5 s xuất phát chưa tính; kích thước sân GẦN ĐÚNG (`EXAM_COURSE`).
- CẦN BẠN QUYẾT (trước GĐ2 – chấm điểm theo Thông tư): (1) "nửa hình số 3" mục 1.1 nghĩa là gì – lộ trình trong hình số 8 hiện là TẠM (vào cửa trên phải, chạy 2 vòng chữ 8, ra cửa dưới trái); (2) tay ga hay xe số; (3) Quy chuẩn kích thước sân.
- RỦI RO: chưa đo FPS 3D trên máy phòng tin học / điện thoại thật (máy chậm có nút gợi ý chuyển 2D).

# Chơi nhanh – GĐ-E "Quản trị người dùng + thống kê" ĐÃ LÊN WEB + ĐÃ DUYỆT 18/10/2026 (SQL 026 bạn đã chạy, Claude kiểm tra đúng)
- Trang /admin/nguoi-dung (quyền "users" + 2 lớp): tìm theo biệt danh / email / mã HS; xem trạng thái, điểm theo ngày, bị báo cáo; **khoá / mở**, **đổi biệt danh vi phạm**, **gỡ khỏi bảng xếp hạng** – bắt buộc ghi lý do; tab Báo cáo, Điểm bất thường, Sửa năm sinh, Ngưỡng (15 mục có khoảng an toàn), Nhật ký quản trị (chỉ thêm, không sửa / xoá được kể cả quản trị cao nhất).
- Tài khoản bị khoá: tự đăng xuất + hiện lý do; không lưu điểm, không lên bảng xếp hạng.
- Trang /admin/thong-ke (quyền "stats" + 2 lớp): người chơi / lượt / tỉnh / trường theo ngày-tuần-tháng; tỉ lệ đúng theo chế độ / phần / nhãn; **tiến bộ theo tuần** (tuần 1, 2, 3… kể từ khi bắt đầu chơi); câu sai nhiều nhất; **Tải Excel 6 trang tính**. Chỉ số liệu tổng hợp, không tên / email.
- Duyệt sửa năm sinh giờ cần 2 lớp (trước chỉ cần quyền "students").
- Nghiệm thu "tiến bộ theo tuần xuất được ra Excel": ĐẠT (test `adminStatsQuick.test.ts`). Test 675/675, quét bảo mật HIGH=0 MEDIUM=0.

# Chơi nhanh – GĐ-D "Điểm & xếp hạng" ĐÃ LÊN WEB + ĐÃ DUYỆT 18/10/2026 – main `ca326d3`
- Chốt 18/10: nguồn 34 tỉnh = file Excel, ghi "CẦN ĐỐI CHIẾU VĂN BẢN CHÍNH THỨC"; gộp điểm màn 3D; trần 3.000 điểm/ngày.
- SQL `024_ranking.sql` (chạy thử rồi chạy thật). Trang /xep-hang: Hôm nay / Tuần này / Tháng này × Toàn quốc / Theo tỉnh, ảnh đại diện, nút Báo cáo; bảng theo trường (màn 3D tuần) giữ bên dưới.
- ĐỔI LUẬT 18/10 (bạn chọn): điểm CỘNG DỒN kiểu Duolingo – mọi câu đúng đều cộng đủ (chơi lại vẫn được điểm), giữ trần 3.000/ngày; màn 3D vẫn tính điểm cao nhất mỗi màn/ngày. SQL `025_ranking_cumulative.sql` đã chạy thật (điểm cũ tự tính lại từ lịch sử). Chuỗi ngày (streak), mục tiêu ngày: để giai đoạn sau khi có nhiều người dùng.
- Nghiệm thu: người chưa có khu vực không có ở bảng tỉnh – ĐẠT (test). Tiêu chí gốc "chơi lại 10 lần không tăng điểm" được thay bằng luật cộng dồn + trần ngày. Test 659/659.
- Bạn chạy lại 024 → 025 trong SQL Editor (18/10) – Claude kiểm tra: đúng luật cộng dồn, client không đọc thẳng dữ liệu điểm, 2 lịch tự động (rank-refresh, quick-cleanup) không trùng.
- Ngưỡng: trần 3.000 điểm/ngày · báo cáo ≤ 10/ngày · bất thường > 300 câu/ngày · làm mới 5 phút · đổi khu vực ≤ 2 lần/30 ngày.
- VIỆC CỦA BẠN: bổ sung nguồn chính thức của danh mục 34 tỉnh (số hiệu văn bản) trước khi nộp hồ sơ.
- TIẾP THEO (sau khi duyệt): GĐ-E – tìm người dùng, khoá/mở, đổi biệt danh vi phạm, xử lý báo cáo, duyệt sửa năm sinh, sửa ngưỡng (app_settings), nhật ký thao tác quản trị, thống kê tiến bộ theo tuần + xuất Excel.

# Chơi nhanh – GĐ-C "Chơi nhanh" ĐÃ LÊN WEB + ĐÃ DUYỆT 18/10/2026
- Bạn đổi hướng 18/10: Chơi nhanh là cách chơi MẶC ĐỊNH, Giải đấu giữ cho sự kiện trường. Chốt: làm cả chơi một mình + phòng mã 6 số; mục menu mới "Chơi nhanh"; tự chọn 5/10/20 câu; "Sắp xếp xe" ẩn tới khi kho ≥ 10 câu (hiện 2).
- SQL `023_quick_play.sql` (chạy thử rồi chạy thật 18/10), Edge Function `quick-room` (tạo phòng, Turnstile ẩn khi có khoá) + `quick-media` (hình/video), deploy --no-verify-jwt.
- Trang: /choi-nhanh (chọn chế độ, số câu, độ khó · Chơi một mình · Tạo phòng · nhập mã), /choi-nhanh/mot-minh/:id, /choi-nhanh/vao?ma=…, /choi-nhanh/phong/:id (màn hình chính + QR), /choi-nhanh/p/:id (điện thoại).
- Test: 647/647; nghiệm thu: script tạo phòng hàng loạt bị chặn (≤ 3 phòng mở / máy, ngưỡng IP rộng) + 16 máy cùng 1 IP vào bình thường – ĐẠT (test SQL). Thử thật trên web: tạo phòng + vào phòng bằng khoá công khai – chạy.
- Việc của bạn: thử trên 2–3 máy (1 máy tạo phòng, 2 điện thoại vào); khi có khoá Turnstile thì thêm secret TURNSTILE_SECRET_KEY cho Edge Function + VITE_TURNSTILE_SITE_KEY.

# Chơi nhanh – GĐ-B "Email + tên miền" GẦN XONG 18/10/2026 (DNS 9/9, www, RESEND_API_KEY xong – CÒN NỢ: thử 3 thư, mục 7b)
- Tiến độ 18/10: hộp thư nhận dùng **gói Email Pro #1 của P.A Việt Nam** (không dùng Cloudflare Email Routing): `lienhe@` nhận thư được (đã thử, điểm spam −0,446). DNS ở Cloudflare đã đủ: A `mail` → 112.213.92.34, MX → mail.giaothonghocduong.com, SPF của P.A (đã xoá SPF thừa), DKIM P.A `dkim._domainkey`, DMARC `p=reject … rua=mailto:lienhe@` (đã bỏ dấu chấm thừa), 3 bản ghi Resend (`resend._domainkey`, CNAME `send`, CNAME `rsend` – DNS only). `npm run check:email-dns`: 8/9 ĐẠT (thiếu `www`).
- Đổi ý 18/10: tên người gửi = **"Giao Thông Học Đường"** (SMTP Supabase + secret MAIL_FROM đã đổi); nội dung thư vẫn ghi "Thoát Điểm Mù" – muốn đồng bộ thì nhắn Claude sửa 5 mẫu.
- Supabase SMTP đã đổi từ Gmail cá nhân sang `smtp.resend.com` – nên **thu hồi App password Gmail** (myaccount.google.com → Bảo mật → Mật khẩu ứng dụng).
- Bạn duyệt GĐ-A (17/10). Chốt: thư đứng tên "Thoát Điểm Mù"; hộp thư nhận lienhe@giaothonghocduong.com (Cloudflare Email Routing → Gmail); vercel.app + www tự chuyển về giaothonghocduong.com.
- Code: 5 mẫu thư Supabase Auth tiếng Việt (`website/supabase/templates/`, sinh từ authEmails.ts – `npm run email:templates`), thư phụ huynh có reply-to lienhe@, chuyển hướng tên miền (vercel.json), script `npm run check:email-dns`. Đã đặt secret MAIL_FROM, MAIL_REPLY_TO.
- Đã chạy thật: `giaothonghocduong.vercel.app` → 308 về `giaothonghocduong.com` (giữ trang đang mở). `www` chờ bước 7.

## VIỆC CỦA BẠN – làm theo `Doc/huong-dan-email-ten-mien.md` (8 bước, khoảng 30–45 phút)
DNS của tên miền đang nằm ở **Cloudflare**, nên mọi bản ghi đều thêm ở Cloudflare.
- [x] 1. ~~Cloudflare Email Routing~~ → dùng hộp thư P.A (`lienhe@` đã nhận thư).
- [x] 2. **Resend**: đã thêm tên miền (Tokyo) + 3 bản ghi DNS. Kiểm tra trang Resend đã báo **Verified** chưa; tạo **API key** (Sending access) nếu chưa.
- [x] 3. **DMARC**: dùng bản của P.A (đã sửa).
- [x] 4. **Supabase SMTP**: `smtp.resend.com`, cổng `465`, username `resend`, người gửi `no-reply@giaothonghocduong.com` – "Giao Thông Học Đường" (kiểm tra đã bấm Save).
- [ ] 5. **Dán LẠI 5 mẫu thư** (18/10 tối: đổi tên trong thư thành "Giao Thông Học Đường" cho khớp người gửi; bản đang có trên Supabase là bộ CŨ 05/10 – ô Confirm sign up đang là thư "đăng nhập" thay vì "xác minh email") vào Supabase → Authentication → Emails → Templates (tệp trong `website/supabase/templates/`).
- [x] 6. **Secret `RESEND_API_KEY`** – ĐÃ CÓ (Claude kiểm 18/10 tối, 11:44 UTC).
- [x] 7. **Vercel**: `www` ĐÃ XONG 18/10 (Valid Configuration, 308 về giaothonghocduong.com; `check:email-dns` 9/9 ĐẠT).
- [ ] 7b. **CHƯA LÀM (bạn hoãn 18/10 để làm chức năng gấp)**: gửi thử 3 thư (đăng ký → xác minh email, quên mật khẩu, phụ huynh đồng ý) vào Gmail → xem Hộp thư chính hay Spam, người gửi "Giao Thông Học Đường", ⋮ → "Hiển thị bản gốc" chụp SPF/DKIM/DMARC gửi Claude. Đây là bước nghiệm thu cuối của GĐ-B. Chưa rõ bạn đã dán lại 5 mẫu thư mới chưa – kiểm tra Preview có dòng "Bạn nhận thư này vì…".
- [ ] Thu hồi App password Gmail cũ (myaccount.google.com → Bảo mật → Mật khẩu ứng dụng). (Claude kiểm 18/10 tối: DNS `www` đã trỏ về Vercel, nhưng Vercel CHƯA có chứng chỉ cho `www` → vào Vercel → Settings → Domains thêm `www` / chờ nút "Valid Configuration".)
- [ ] 8. Nhắn Claude kiểm tra.

**Khoá Resend tự dán vào Supabase, đừng gửi qua chat.**

**Lưu ý giới hạn gói miễn phí:** Resend miễn phí gửi được **100 thư/ngày**. Hôm nào cả trường đăng ký bằng email có thể vượt mức này → nên cho học sinh dùng **mã học sinh** hoặc **Google** (không tốn thư nào).

**Khi bạn làm xong**, nhắn Claude. Claude sẽ:
- Chạy lại `npm run check:email-dns` cho tới khi mọi dòng báo **ĐẠT**.
- Hướng dẫn gửi thử 3 loại thư (xác minh, quên mật khẩu, phụ huynh) vào Gmail và mở **"Hiển thị bản gốc"** xem có đủ **SPF / DKIM / DMARC: PASS** không.

Đó là tiêu chí nghiệm thu GĐ-B (thư vào hộp thư chính, không vào Spam). Có kết quả rồi mới báo cáo GĐ-B hoàn chỉnh → sau đó GĐ-C (Chơi nhanh).

## Việc khác đang chờ bạn
- [ ] Giải đấu GĐ8: cho phép chạy thử tải trên database thật (tạo 81 tài khoản thử, xoá ngay sau) – xem mục "Chế độ thi đấu – GĐ8" bên dưới.
- [ ] Keep-alive: thêm 2 secret GitHub `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (xem `Doc/van-hanh-ngay-thi.md` mục 7).
- [ ] Supabase → Authentication → Sign In / Providers: **tắt** "Allow anonymous sign-ins" (web không dùng).
- [ ] Duyệt nội dung trang Chính sách dữ liệu + Điều khoản + mẫu thư phụ huynh (bản nháp).

# Chơi nhanh – GĐ-A "Tài khoản" ĐÃ LÊN WEB + ĐÃ DUYỆT 17/10/2026
- Đặc tả `Doc/propmptnhiemvuchoinhanh.md`. Bạn chốt 4 điểm (17/10): mã HS khu vực theo trường + không cần phụ huynh; luật lưu điểm áp cả màn chơi cũ; Resend; tuổi theo năm, phía an toàn.
- Nhánh `choi-nhanh/gda-tai-khoan`. SQL `022_accounts.sql` đã CHẠY THỬ trên database thật (huỷ ngay): 42 tài khoản, 0 đủ điều kiện → chạy thật xong bảng xếp hạng tuần trống tới khi các bạn điền hồ sơ.
- Việc của bạn: Google OAuth, Resend + tên miền (GĐ-B), cài đặt Supabase Auth (xác minh email, mật khẩu ≥ 8, CAPTCHA, Redirect URLs).

# Chế độ thi đấu – GĐ8 "Vận hành" ĐANG LÀM 17/10/2026
- Bạn duyệt GĐ7 (17/10). Nhánh `thi-dau/gd8-van-hanh`. SQL `021_contest_ops.sql`: chạy thử (rollback) rồi chạy thật 17/10.
- Tối ưu: không phát tin realtime cho từng câu trả lời nữa (chỉ khi câu chung đóng sớm); máy học sinh gộp tin + lệch ngẫu nhiên; chỉ mục mới. Test: bỏ 021 → 2 test đỏ.
- Keep-alive: `.github/workflows/supabase-keepalive.yml` – CẦN BẠN thêm 2 secret trên GitHub (xem `Doc/van-hanh-ngay-thi.md` mục 7) rồi bấm Run workflow.
- Tài liệu vận hành ngày thi: `Doc/van-hanh-ngay-thi.md` (trước / trong / sau trận, xử lý sự cố, ước tính gói Free, khi nào nâng cấp).
- Script tải `website/scripts/load/contest-load.mjs` đã viết xong – CHƯA chạy: cần bạn đồng ý tạo dữ liệu thử trên database thật.
- Test 605/605, security_scan HIGH=0, check_content_basis đạt.

# Chế độ thi đấu – GĐ7 "Kết quả" ĐÃ LÀM 17/10/2026 (đã lên web, chờ bạn thử + duyệt)
- Bạn bảo làm luôn GĐ7 sau GĐ6. Nhánh `thi-dau/gd7-ket-qua`, đã gộp main. SQL `020_contest_results.sql`: chạy thử (rollback) rồi chạy thật 17/10.
- Giáo viên (trang điều hành phòng → khung "Kết quả trận"): bảng xếp hạng (P1–P4, tổng, câu đúng, tổng thời gian câu đúng, câu phụ, đồng hạng) · "Câu hỏi phụ" khi còn đội bằng cả điểm lẫn thời gian (cần câu phụ ở bộ đề) → khung "Điều hành trận" → "Xong câu hỏi phụ – tính lại xếp hạng" · "Chốt kết quả" (KHÔNG sửa được nữa, hiện mã băm SHA-256 để ghi biên bản) · "Tải Excel" 5 trang tính (Tổng hợp đội, Từng người có mã HS + họ tên + lớp, Từng câu, Câu sai nhiều nhất, Thông tin).
- Máy chiếu `/may-chieu`: khung 16:9; điểm nhảy số, "+N", đội đổi chỗ trượt mượt; câu chung đang chạy (đề → lựa chọn → đáp án đúng khi đóng câu) + đồng hồ; phòng đủ thiết bị: tiến độ từng bạn; hết trận: bục 1–2–3–4. Bật "giảm chuyển động" → đổi tức thì.
- Học sinh: câu hỏi phụ hiện "Câu hỏi phụ – không cộng điểm"; đội không bằng hạng thấy thông báo chờ; hết trận thấy bảng xếp hạng đội (đội mình viền đậm), "Kết quả tạm / đã chốt".
- Đủ thiết bị: trận tự kết thúc khi mọi bạn xong phần mình.
- Test: 602/602 (thêm 6 test SQL: bằng điểm → xét thời gian; câu hỏi phụ chỉ đội bằng hạng, 0 điểm, ai nhanh thắng; chốt không sửa / xoá được + mã băm khớp, câu trả lời khoá, bản chốt không mã HS / họ tên; báo cáo chỉ chủ phòng; tự kết thúc; máy chiếu không lộ đáp án trước khi đóng câu; + 3 test Excel). security_scan HIGH=0.
- Lỗi tự tìm ra & đã sửa: ở phòng ít thiết bị, bấm "Câu tiếp" trong lúc câu hỏi phụ sẽ kéo phòng về cổng Phần 1 → máy chủ chặn (`contest_tiebreak_running`). Test cũ của bộ 600 thỉnh thoảng đỏ vì mã UUID ngẫu nhiên chứa "302" → đã sửa test.
- Giới hạn: máy chiếu không hiện hình / video của câu (mã xem không được cấp đường dẫn hình R2) – chỉ đề + lựa chọn.

# Chế độ thi đấu – GĐ6 "Bốn phần thi" ĐÃ LÀM 17/10/2026 (đã lên web, chờ bạn thử + duyệt)
- Bạn duyệt GĐ5 (17/10). Nhánh `thi-dau/gd6-bon-phan-thi`, đã gộp main. SQL `019_contest_puzzle.sql`: chạy thử rồi chạy thật (467 câu đã duyệt vẫn hợp lệ).
- P1 BIỂN 4 MẢNH: /admin → Kho đề → tab "Biển 4 mảnh": 48 câu biển báo một biển của bộ 600 làm được câu 4 mảnh. Chọn các hình gốc (Doc/Bộ đề/img, Ctrl+A) → "Xem 4 mảnh" (bấm chọn mảnh chứa ký hiệu đặc trưng) → "Tạo câu 4 mảnh" hoặc "Tạo tất cả câu còn thiếu". Câu mới mã `B600-xxx-4M`, duyệt luôn (bộ 600). Thầy cô chọn "mảnh đặc trưng mở sau cùng" ở phần Thời gian & điểm của bộ đề.
- P2 QUAY CLIP 3D: tab "Quay clip 3D" – chọn kịch bản (ngã tư có đèn / đường thẳng), góc máy (trên xuống / chếch 45° / tầm mắt người đứng ở góc ngã tư / toàn cảnh), độ dài 5–10 giây, seed, số xe → Quay → xem lại → Lưu vào kho (nháp, nguồn engine) → duyệt ở "Hình & video" → soạn câu tình huống Phần 2 với video đó. Cần Chrome / Edge trên máy tính.
- P3: ghép xe – chức năng đổi sang nút bấm lớn (điện thoại dễ bấm hơn); sắp xếp đã có kéo thả + ▲▼; chấm 40–30–20–10 từ GĐ5.
- Test: 593/593 (thêm: câu 4 mảnh – nguồn, chặn mảnh trùng / sai quyền, nội dung vào trận có 4 mảnh + mảnh đặc trưng; cắt 2×2 không mất điểm ảnh). security_scan HIGH=0.
- Giới hạn: kịch bản clip là giao thông tự chạy (chưa dựng lại từng sa hình của bộ 600 – cần soạn kịch bản xe theo từng câu, việc lớn, đề xuất làm sau); câu 4 mảnh chỉ từ bộ 600 vì chưa có trích đoạn QCVN 41:2024.

# Chế độ thi đấu – GĐ5 "Lõi câu hỏi thời gian thực" ĐÃ LÀM 16/10/2026 (đã lên web, chờ bạn thử + duyệt)
- Bạn duyệt GĐ4 (16/10). Nhánh `thi-dau/gd5-loi-cau-hoi`, đã gộp main. SQL `018_contest_play.sql`: chạy thử trong giao dịch rồi huỷ, sau đó chạy thật; Edge Function `contest-media` deploy lại (action `round_media`).
- Học sinh: màn hình thi kiểu Kahoot – đọc đề → 4 khối đáp án → đóng câu (đáp án, giải thích, điểm); đồng hồ theo giờ server (đứng yên khi tạm dừng); gửi trả lời tự gửi lại khi rớt mạng (không ghi trùng); đủ thiết bị: "Câu tiếp", hết câu → "Bạn đã hoàn thành phần thi – chờ kết quả"; ít thiết bị: chờ thầy cô giao câu, hết phần → "Ai thi phần này?" + Sẵn sàng.
- Giáo viên (trang điều hành phòng → "Điều hành trận"): tiến độ từng chỗ (câu mấy / bao nhiêu, điểm, mất kết nối); ít thiết bị: Giao câu đầu / Câu tiếp / Đóng câu / +15 giây / Cho làm lại câu / Tạm dừng – Tiếp tục / Mở phần sau; đủ thiết bị: +15 giây, Làm lại câu cho từng bạn; Kết thúc trận.
- Nghiệm thu (test SQL): VÀO LẠI (đúng câu, đúng thời gian còn lại, đúng số mảnh biển đã mở; máy khác bị chặn) · IDEMPOTENCY (gửi 5 lần → 1 dòng, điểm không đổi) · TẠM DỪNG (không nhận trả lời, deadline lùi đúng khoảng dừng, còn đúng 50 giây) · ân hạn 1,5 giây (trễ 1 giây nhận = điểm sàn, trễ 2 giây từ chối) · client không gửi được thời gian / điểm · 40–30–20–10 · làm lại câu / cộng giờ (bắt buộc lý do) · chấm SQL khớp TypeScript. Phá thử 2 cơ chế (lùi deadline khi tiếp tục, ân hạn) → test báo đỏ. Tổng 589/589; security_scan HIGH=0; check_content_basis đạt.
- Lỗi tự tìm ra khi viết test & đã sửa: câu trả lời rỗng {} lọt kiểm tra (NULL trong SQL) → ép mọi kiểm tra trả true/false; gửi vào lượt của bạn khác giờ bị chặn ngay (trước kiểm tra trùng).
- CHƯA làm (GĐ6–7): công cụ quay clip từ engine 3D, xem lại video, kéo thả mượt cho Phần 3, chốt kết quả không sửa được, máy chiếu bảng điểm động + bục 1–4, xuất Excel, câu hỏi phụ khi bằng điểm.

# Chế độ thi đấu – GĐ4 "Phòng thi & bảo mật vào phòng" ĐÃ LÀM 15–16/10/2026 (đã lên web, chờ bạn thử + duyệt)
- Bạn chốt 15/10: duyệt GĐ3; B1 = mã học sinh + CÓ họ tên thật (giáo viên ghi, chỉ giáo viên trường / quản trị thấy); B2 theo đề xuất; bộ 600 câu: không đưa thư mục lên git, nạp dữ liệu vào database, KHÔNG qua bước duyệt (tài liệu của Bộ).
- Bộ 600 câu: migration 016 (nguồn hình `bo600`, câu biển báo dùng hình của câu, Phần 4 được chỉ có chữ, 16 nhãn, Nhập file "duyệt luôn"), commit d054c7a. Claude đối chiếu 476/476 đáp án với gạch chân trong PDF (469 tự động + 7 xem tay). Tệp nhập `Doc/Bộ đề/nhap-kho-bo-600.xlsx` = 465 câu (P1 177, P2 114, P4 174; bỏ 124 câu "Bỏ" + 11 câu đáp án > 300 ký tự); câu 362 dùng hình ghép `img/c362_ghep.png`. ĐÃ NẠP 16/10 (465 câu duyệt, 257 hình).
- GĐ4: migration 017 (chạy thử rồi chạy thật 15/10), commit cdc3f80; Edge Function `contest-media` deploy lại (action `room_media`). Trang: /giao-vien/phong (danh sách), /giao-vien/phong/moi, /giao-vien/phong/:id (điều hành), /thi (học sinh vào phòng), /thi/phong/:id, /may-chieu. "Tài khoản học sinh" có cột Họ tên + "Dán họ tên". Trang Quyền riêng tư + PRIVACY.md đã ghi việc lưu họ tên thật.
- Test: 577/577 (contestRooms.test.ts 20 test: 4 test chống vào phòng của đặc tả + B9); thử phá 2 quy tắc → 5 test báo đỏ (test có tác dụng); tranh chấp chỗ đồng thời chạy trên DB thật: chỉ 1 người nhận được, người kia chờ khoá 8 giây rồi bị từ chối (supabase/tests/live/seat-race.md). security_scan HIGH=0, check_content_basis đạt.
- Ngưỡng: sai mã 5 lần/10 phút/tài khoản · 60/10 phút/phòng (chỉ chặn tài khoản đã sai ở phòng đó) · 300/10 phút/IP; mã chỗ hết hạn 12 giờ; mã vào lại 10 phút; mã máy chiếu mặc định 6 giờ (1–24); đếm ngược 5 giây.
- CHƯA làm (GĐ5): giao câu, trả lời, chấm điểm, tạm dừng, xin đường dẫn hình lúc thi cho học sinh.
- Sửa thêm sau khi bạn thử (16/10): menu có mục **"Thi đấu"** (giáo viên → /giao-vien/phong, học sinh → /thi) – 9ac400d; Nhập file báo rõ khi chọn nhầm tệp mẫu (không còn "bấm Kiểm tra không phản hồi") – 9d60cbd; tài khoản quản trị (không gắn trường) chọn trường khi tạo phòng – abf70f6; bộ đề báo "Đã lưu" / "chưa có thay đổi mới" khi nút Lưu mờ + xem trước của giáo viên không hiện ✗ khi không có đáp án – b92e8fc.
- Ý tưởng chưa làm: Nhập file tải 3–4 hình cùng lúc (293 hình hiện tải lần lượt, mất vài phút); phòng đủ thiết bị cho đội tự chọn phần (hiện chỉ giáo viên xếp).

# Chế độ thi đấu – GĐ3 NGHIỆM THU (15/10/2026) – chờ bạn duyệt + trả lời các điểm cần quyết định
- Bạn yêu cầu (15/10): chứng minh 7 mục A trước khi làm GĐ4; GĐ4 thêm B1–B10. Kết quả A: A1 + A6 KHÔNG ĐẠT lúc đầu → đã sửa (migration 015, commit 1afa349, đã chạy DB thật): giáo viên không còn nhận đáp án / giải thích / căn cứ / tên – mã biển qua API; bộ đề có trạng thái "Sẵn sàng" (chỉ khi đủ 4 phần, câu còn duyệt; trùng câu bị chặn mọi trạng thái); lưu bộ đề từ chối trường lạ. A2–A5, A7 đạt. Test: `npx vitest run supabase/tests/contestSets.test.ts -t "nghiệm thu"` (6 test A1–A6); toàn bộ 550/550. `scripts/security_scan.py` (bản của dự án) HIGH=0; check_content_basis đạt, 0 TODO.
- Thư mục `Doc/Bộ đề` (bạn để 15/10): bộ 600 câu (PDF Cục CSGT 2025 + Excel lọc + 318 hình). CHƯA nhập kho – cần bạn quyết: tầng nào đưa vào, hình trích từ PDF chính thức có được dùng không (đặc tả mục 6), câu biển báo chương V có được làm Phần 1 khi chưa có QCVN 41:2024, câu chỉ có chữ (chương I–II) xếp vào đâu, tên người đối chiếu. Thư mục này chưa commit (17 MB, tài liệu của Cục CSGT).
- GĐ4 cần bạn chốt: B1 (tài khoản học sinh KHÔNG lưu họ tên thật – đề xuất hiện mã học sinh + lớp + biệt danh), B2 (đề xuất gắn tài khoản vào thành viên đội + chọn "Ai thi phần này?" mỗi phần).

# Chế độ thi đấu – GĐ3 "Bộ đề & giáo viên" ĐÃ LÀM 13/10/2026 (đã lên web, chờ bạn duyệt)
- Nhánh `thi-dau/gd3-bo-de`, đã gộp main. SQL `014_contest_sets.sql`: Claude chạy thử trong giao dịch rồi huỷ, sau đó chạy thật (13/10). Edge Function `contest-media` deploy lại (giáo viên xem được hình / video ĐÃ DUYỆT khi xem trước).
- Trang mới `/giao-vien/bo-de` (lối vào: Góc thầy cô → "Thi đấu 4 đội"): danh sách bộ đề (số câu từng phần, hợp lệ hay chưa, sửa / nhân bản / xoá), số câu đã duyệt trong kho theo phần. `/giao-vien/bo-de/moi`: soạn bộ đề – thêm câu tay / bốc ngẫu nhiên theo nhãn + độ khó / "Gợi ý bộ đề theo khu vực", sắp thứ tự (nút lên / xuống), chỉnh thời gian – điểm – cách mở mảnh (để trống = theo kho), xem trước như học sinh, câu hỏi phụ khi bằng điểm, hỏi lại khi rời trang chưa lưu.
- Bảo mật: giáo viên chỉ thấy câu ĐÃ DUYỆT, danh sách không kèm đáp án; bộ đề người khác → "không tìm thấy"; hai tab sửa cùng bộ đề → tab lưu sau được báo, không ghi đè; mọi lần lưu / xoá / nhân bản ghi nhật ký hệ thống.
- Sửa thêm 13/10 (72545c8): trang sửa câu khoá ô "Dạng câu" khi câu đã lưu – trước đó lỡ tay đổi làm `MAU-P3-01` thành câu ghép (Claude đã khôi phục bằng SQL, giữ nguyên căn cứ bạn điền).
- 2 CÂU MẪU Phần 3 (theo ý bạn "tìm đại 1-2 câu"): `MAU-P3-01` sắp xếp 5 xe ưu tiên (khoản 2 Điều 27) và `MAU-P3-02` ghép xe – màu đèn (khoản 3 Điều 27), căn cứ trích nguyên văn từ file luật. Bạn đã đối chiếu + DUYỆT cả 2 câu (13/10) → Phần 3 đã có câu dùng cho bộ đề. Phần 1, 2, 4 chưa có câu mẫu vì cần QCVN 41:2024 / bộ 600 câu / hình tình huống.
- Kiểm tra: `npm test` → 544/544 (thêm 15 test bộ đề trên PGlite) · `npm run build` qua · security_scan: 0 HIGH ngoài file test.
- Chưa làm (GĐ4): tạo phòng thi từ bộ đề, mã phòng / QR chỗ ngồi, phòng chờ duyệt. Bộ đề chỉ dùng tạo phòng được khi "hợp lệ".

# Chế độ thi đấu – GĐ2 "Kho nội dung & dashboard admin" ĐÃ LÀM 12/10/2026 (đã lên web, chờ bạn duyệt + chọn nơi lưu hình / video)
- R2 ĐÃ CHẠY (13/10): bucket riêng tư `thoat-diem-mu-media` + 4 secret R2; đã tải thử 1 hình thật thành công (lần đầu lỗi do secret dính dấu cách → hàm tự bỏ dấu cách + báo rõ secret nào sai, commit ff4bd8f). Ô đếm đầu trang tự cập nhật (f0ce125).
- Claude làm tiếp khi bạn trả lời: A → kiểm tra 4 secret, thử tải hình thật; B → thêm chế độ lưu Supabase Storage (bucket riêng tư, link ký có hạn, tự chuyển sang R2 khi có đủ secret R2), test + deploy lại `contest-media`. Sau đó: GĐ3 "Bộ đề & giáo viên".
- Bạn trả lời 12/10: học sinh vào phòng bằng tài khoản mã học sinh hiện có; đã có Cloudflare R2; Điều 27 cho Claude tự trích nguyên văn từ file luật.
- SQL `012` và `013`: Claude chạy thử trong giao dịch rồi huỷ, sau đó chạy thật (12/10). Edge Function `contest-media` đã deploy. Nhánh `thi-dau/gd2-kho-noi-dung`, đã gộp main.
- Trang /admin/kho-de: Câu hỏi (6 dạng, form theo dạng, chèn xe Điều 27, căn cứ, kiểm tra nhanh, xem trước điện thoại / máy tính, lịch sử sửa), Biển báo, Hình & video (tải lên → máy chủ làm sạch EXIF/GPS/SVG/MP4 → R2 riêng tư), Nhãn, Nhập file (Excel/CSV, kiểm tra từng dòng + chạy thử trên máy chủ, ghi nguyên khối), Kiểm tra căn cứ (quét toàn kho). /admin/nhat-ky: nhật ký hệ thống + tải Excel. Kho đề + nhật ký đòi đăng nhập 2 lớp (TOTP).
- Điều 27: `scripts/gen_dieu27.ts` → `src/content/dieu27.ts` (7 khoản, 5 mức ưu tiên – mức b và d mỗi mức 2 nhóm xe, 3 màu đèn), test so khớp từng chữ với file luật; câu sắp xếp chấm theo MỨC (xe cùng mức đổi chỗ vẫn đúng); khi đưa vào trận các mục bị trộn và không bao giờ hiện sẵn đúng thứ tự.
- Nghiệm thu: import thử 20 biển + 10 câu tình huống (dữ liệu THỬ trong test) → 20/20 biển duyệt được; 2 câu thiếu căn cứ vào kho kèm cảnh báo nhưng KHÔNG duyệt được (kể cả ghi thẳng vào bảng); 1 dòng lỗi → không dòng nào được ghi.
- Kiểm tra: `npm test` → 529/529 · `npm run build` → qua · check_content_basis đạt · security_scan: 0 HIGH ngoài file test.
- Claude tự chọn (bạn duyệt): ảnh JPEG tự xoay + thu nhỏ ≤ 1600 px + bỏ EXIF ngay trên máy trước khi tải; video ≤ 4 MB (cảnh báo > 3 MB); SVG cấm ảnh nhúng / liên kết ngoài và bị xoá title/desc (tránh lộ tên biển); hình biển tải qua dashboard lưu R2 (đặc tả ghi "đóng gói trong website" – vẫn hỗ trợ nếu đặt tệp vào public/contest); import mặc định "chờ duyệt"; không mục nào vào kho ở trạng thái "đã duyệt" ngay; gỡ duyệt cũng cần quyền duyệt.

# Chế độ thi đấu – GĐ1 "Nền dữ liệu & bảo mật" ĐÃ LÀM 11/10/2026 (đã lên web 12/10)
- Đặc tả: `Doc/promptcauhoi.md` (8 giai đoạn, hết mỗi giai đoạn dừng chờ duyệt). Nhánh `thi-dau/gd1-nen-du-lieu`.
- SQL: `website/supabase/migrations/012_contest_foundation.sql` – 19 bảng mới (kho nhãn / media / biển báo / câu hỏi + lịch sử sửa; bộ đề; phòng, đội, chỗ ngồi, thành viên đội, câu của phòng, lượt câu hỏi, câu trả lời, tạm dừng; nhật ký điều hành; kết quả chốt; token máy chiếu; nhật ký thử mã), RLS bật hết, KHÔNG cấp quyền bảng nào cho học sinh / giáo viên (mọi truy cập qua hàm server).
- Căn cứ bắt buộc khi DUYỆT (trigger, mọi đường ghi): 'law' cần văn bản + điều/mã biển + trích đoạn; 'official_advice' cần cơ quan + đường dẫn hoặc số câu 600; 'safety_skill' không được có chữ luật / quy định / phạt; không "TODO", không mức phạt tiền; cần ngày + người đối chiếu. Biển báo chỉ nhận QCVN 41:2024 (chặn 41:2019), đúng mã biển. Video tự quay phải đánh dấu đã làm mờ mặt người + biển số; video chính thức phải có văn bản cho phép. Sửa mục đã duyệt → tự về "chờ duyệt".
- Học sinh xem câu chỉ qua `contest_my_state` / `contest_get_round`: đọc đề (chưa có 4 khối) → trả lời (có 4 khối, chưa có đáp án) → đóng (đáp án, giải thích, căn cứ). Biển 4 mảnh chỉ gửi mảnh đã mở theo giờ server. Phòng ít thiết bị: đáp án chỉ hiện khi cả phòng đóng câu; tạm dừng làm đồng hồ đứng.
- Realtime: kênh private `contest:<room_id>` – chỉ giáo viên chủ phòng + chỗ ngồi đã duyệt nghe; client chỉ gửi presence.
- Quyền admin mới: "Kho đề thi đấu", "Duyệt nội dung thi đấu", "Xem nhật ký hệ thống" (hàm quản trị thi đấu đòi đăng nhập 2 lớp TOTP).
- Kiểm tra: `npx vitest run supabase/tests` → 77/77 (thử làm hỏng cố ý 5 kiểu → test đều bắt được); `npm test` → 446/446; `npm run build` → qua.
- Chờ bạn quyết (trước GĐ4): học sinh vào phòng bằng tài khoản mã học sinh hiện có hay bật lại đăng nhập ẩn danh + CAPTCHA như đặc tả; Cloudflare R2 (cần tài khoản, có thể đòi thẻ); dùng file Luật 36/2024 trong `Doc/` để tự trích Điều 27.

# Trạm 3 "Đến trường an toàn" – ĐÃ LÀM 10/10/2026 (chờ chạy SQL 011 + thử máy thật)
- Cách chơi: lái xe đạp điện (tối đa 25 km/h – thông số trò chơi) trong làn xe máy qua 3 chặng phố có đèn tới cổng trường; mỗi chặng gặp một xe container (dùng lại 3 tình huống của vai xe máy trong chế độ lái: xe container phía trước rẽ phải, chạy song song bên trái, rẽ phải cùng lúc). Bản 3D nhìn từ phía sau xe đạp điện (camera bám theo); quanh xe container tô ô ĐỎ = tài xế không thấy bạn, ô CAM = chỉ thấy rất nhỏ trong gương cầu lồi (lưới tính từ đúng hình học cabin + gương, dùng chung với phần phát lại). Chặng cuối rẽ phải → cổng trường + vạch đích. Hết lượt: màn tổng kết có phát lại khoảnh khắc nguy hiểm nhất → kết quả + 3 câu hỏi củng cố.
- Điều khiển như vai xe máy: GA / PHANH / Sang trái / Sang phải (làn con) / Xi nhan; máy tính W/S/A/D/Q/E, Esc tạm dừng. Menu tạm dừng: chơi tiếp, chơi lại, thoát, đổi 3D ↔ 2D nhẹ, chất lượng đồ hoạ. Máy quá chậm / không có WebGL → bản 2D nhìn từ trên cao (vẫn chơi được, cùng chấm điểm).
- Chấm điểm (100 − trừ): ở chỗ tài xế không thấy 4 điểm/giây sau 1 giây đầu (tối đa 40); chạy song song sát hông xe container 2 điểm/giây sau 3 giây đầu (tối đa 30); va chạm 25 (50); đèn đỏ 20 (40); đèn vàng 10 (20); lượn làn không xi nhan 8 (24); lượn làn không an toàn 15 (30); hết 7 phút chưa tới trường 10. Đi chậm KHÔNG bị trừ.
- Công bằng: chỉ tính vùng mù / song song khi BẠN đang chạy hoặc tự chạy vào; xe lớn tự tới dừng cạnh lúc bạn đứng chờ đèn → không trừ, màn hình nhắc "đèn xanh để xe lớn đi trước" (có test).
- Tình huống không "chờ" người chơi: xe container không chạy chậm hơn 9 km/h để giữ cạnh bạn; bạn ở sau đuôi xe ≥ 2 m trong 1,5 giây là đã nhường → xe đi tiếp (tuỳ chọn mới `minPace`, `yieldRelease` của `scenario/run.ts`, chế độ lái cũ không đổi). Phố của màn: nhánh 170 m, tối đa 24 xe, không sinh dày ở làn xe máy (thử thấy làn xe máy quá đông làm tắc làn bên cạnh tới 3 phút).
- Kiểm tra bằng 3 "người chơi máy": lái cẩn thận (nhường xe container) → 100 điểm, tới trường ở mọi lượt thử; lái đúng luật nhưng cứ chạy theo dòng xe → 30–66 điểm (bài học có ý nghĩa); lái ẩu → bị trừ nặng. Lượt cẩn thận mất ~4–5,5 phút, lượt bình thường ~2–2,5 phút.
- Code: `website/src/game/levels/den-truong/` (config.ts, logic.ts + logic.test.ts, Game.tsx, Scene.tsx, Ride2D.tsx); dùng chung: `pages/Drive/driveShared.tsx` (thêm tuỳ chọn mission / run / vehicles / playable2D), `drive/blindGrid.ts` (tách từ ReplayCanvas). SQL: `supabase/migrations/011_open_den_truong.sql`.
- Claude tự chọn (bạn duyệt): tốc độ xe đạp điện 25 km/h, mức trừ điểm, bỏ phạt "đến muộn" (chỉ trừ khi hết 7 phút chưa tới trường – để không khuyến khích vội vàng), 3 chặng dùng lại tình huống của chế độ lái.
- Kiểm tra: `npm test` → 369/369 · `npm run build` → qua; đã chụp chơi trên khung máy tính + điện thoại (3D, 2D, màn tổng kết, kết quả).

# Trạm 1 "Ngồi ghế tài xế" – ĐÃ LÀM 10/10/2026 (chờ chạy SQL 010 + thử máy thật)
- Cách chơi (đúng 3 dòng hướng dẫn có sẵn trong config): bạn ngồi đúng chỗ mắt tài xế xe container (cabin + 3 gương vẽ thật, dùng chung với nút "Ghế tài xế" của Trạm 2 và chế độ lái xe). Nhìn qua kính chắn gió và cả 3 gương, chạm vào mọi xe máy thấy được (+10 điểm mỗi xe). Bấm "Nhìn kỹ rồi – xem từ trên cao" → camera bay lên cao: xe đã thấy (xanh), xe bỏ sót (vàng), xe tài xế KHÔNG THỂ thấy (đỏ, kèm lý do), ô đỏ = chỗ tài xế không thấy, ô cam = chỉ thấy rất nhỏ trong gương cầu lồi. Nút "Ghế tài xế" lúc xem kết quả: xe không thể thấy hiện "nhìn xuyên" màu đỏ ngay sau táp-lô.
- Điều khiển: kéo / vuốt để nhìn quanh (chỉ trong tầm tài xế nhìn thấy), chụm 2 ngón / lăn chuột / nút + − để phóng to, nút "Gương trái · Nhìn thẳng · Gương phải" (gương đã nhìn có dấu ✓), chạm vào gương để nhìn gần; máy tính có phím ← → ↑ ↓ + −.
- 3 tình huống, 16 xe máy (10 xe thấy được → tìm đủ = 100 điểm; 6 xe không thể thấy):
  1. Chờ đèn đỏ (sắp rẽ phải): mỗi cách nhìn đúng 1 xe – kính chắn gió, gương trái, gương phải, gương cầu lồi; không thể thấy: xe chen sát mũi xe, xe ngay sau đuôi.
  2. Đang rẽ phải: gương phải chỉ còn thấy thành thùng xe – 2 xe bên phải chỉ hiện trong gương cầu lồi; 1 xe qua kính; không thể thấy: xe sát góc trước bên phải, xe ngay sau đuôi thùng.
  3. Chuẩn bị lùi xe: 2 xe trong gương trái, 1 xe qua kính; không thể thấy: xe ngay sau đuôi, xe ngay sau cửa tài xế (cách thân xe một đoạn).
- Xe nào thấy / không thấy KHÔNG ghi tay: tính bằng cùng hình học cabin + gương với chế độ lái xe (`visibleChannels` mới trong `drive/driverView.ts`), điểm mẫu khớp đúng hình xe đạp điện (đỉnh mũ 1,87 m). Chạm trúng = chạm vào ảnh thật của xe qua kính hoặc trong gương (ảnh gương lật ngang như gương thật), cộng ~22–30 px cho dễ chạm bằng ngón tay. Test kiểm tra: thiết kế khớp phép tính, xe "không thể thấy" khuất hẳn kể cả nhích 15 cm, màn hình rộng hẹp nào cũng thấy đúng như phép tính, chạm vào ảnh từng xe trúng đúng xe – đúng gương.
- Lỗi ghi vào bảng điểm: MISSED_WINDSHIELD / MISSED_LEFT_MIRROR / MISSED_RIGHT_MIRROR / MISSED_CONVEX_MIRROR (bỏ sót xe thấy được), GUESSED_HIDDEN (bản 2D: chọn nhầm xe không thể thấy, trừ 10). 3 câu hỏi củng cố, lời nhắn kết quả riêng của Trạm 1.
- Bản 2D (máy không có WebGL / máy yếu, nút "2D"): nhìn sơ đồ từ trên cao, chọn những xe mình nghĩ tài xế thấy được; xem kết quả cũng có lưới ô đỏ / cam.
- Code: `website/src/game/levels/ghe-tai-xe/` (config.ts, logic.ts + logic.test.ts, Scene.tsx, Game.tsx, Board2D.tsx, store.ts); dùng chung: `drive/DriverSeat.tsx` (chuyển từ Trạm 2, thêm điều khiển hướng nhìn), `levels/layout.ts`, `components/Road2D.tsx`, `Scooter.tsx` (màu mũ, "nhìn xuyên"). SQL mở màn: `supabase/migrations/010_open_ghe_tai_xe.sql` (test `levels.test.ts` đọc mọi migration).
- Claude tự chọn (bạn duyệt): số xe, chỗ đặt xe; 10 điểm / xe; không trừ điểm khi chạm trượt ở bản 3D; điện thoại dọc nhìn thẳng không thấy cả 3 gương cùng lúc (bấm nút gương để xem) cho xe máy đủ to.
- Kiểm tra: `npm test` → 355/355 · `npm run build` → qua; đã chụp chơi hết 3 tình huống trên khung máy tính (1415×913) và điện thoại (390×844), cả bản 2D.

# Sửa Trạm 2: mũ bảo hiểm ló lên mép táp-lô khi xem từ ghế tài xế – 10/10/2026
- Lỗi (Claude tự phát hiện khi chụp kiểm tra, bạn đồng ý sửa): ô "Chen vào sát trước mũi xe", nút "Ghế tài xế" ghi "Tài xế KHÔNG thấy bạn" nhưng đỉnh mũ vàng vẫn ló một vệt trên mép táp-lô. Lý do: hình bạn học sinh cao 1,87 m (tính cả mũ), phép tính cũ lấy 1,72 m.
- Đã sửa: phép tính ghế tài xế + tia nhìn của Trạm 2 dùng chung điểm mẫu đúng hình xe đạp điện với Trạm 1 (`drive/rider.ts`, đỉnh mũ 1,87 m); các ô sát mũi xe (rẽ phải, đi thẳng, rẽ trái, lùi) dời vào 0,95 m trước cản trước (`SQUEEZE_V`, đuôi xe đạp điện cách cản trước ~5 cm) → mũ khuất hẳn; test mới: nhích sang hai bên 15 cm vẫn khuất. Kết quả các ô khác không đổi.
- Trang Điểm mù (chuyên đề) giữ nguyên (không có góc nhìn ghế tài xế, phần "Thử tính" vẫn tính theo 1,72 m).

# Màn "Đặt đúng vị trí": góc nhìn 360° quanh từng vị trí – 10/10/2026
- Góp ý: chọn ô số 2 (sát trước mũi xe) mà camera vẫn nhìn từ trên cao phía sau xe → cabin che mất xe đạp điện, khó hình dung. Muốn nhìn từ phía trước / ngang hông, xoay 360° ở từng vị trí, kéo xa ra – sát vô.
- Chọn một vị trí (bấm nút bên phải hoặc bấm số trên cảnh) → camera bay tới nhìn gần vị trí đó: ô trước mũi xe nhìn từ phía trước, ô bên hông nhìn ngang hông, ô phía sau nhìn từ phía sau (camera đứng phía ngoài xe đạp điện, nhìn vào xe container). Góc mặc định tự tránh tán cây, nhà, cột đèn che; khoảng cách tự tính theo phần màn hình còn trống (điện thoại lùi xa gấp đôi máy tính).
- Kéo (vuốt) để xoay 360°, chụm 2 ngón hoặc lăn chuột để lại gần / ra xa; thêm nút + / − / xoay trái / xoay phải; nút "Toàn cảnh" ↔ "Vị trí N". Lời nhắc cách xoay tự ẩn sau lần kéo đầu tiên. Kéo bắt đầu từ một số trên cảnh không bị tính là bấm chọn ô.
- Sang tình huống mới thì về toàn cảnh. Bản 2D giữ nguyên.
- Sửa theo góp ý (ảnh người dùng gửi 10/10): hạ camera sát đất phía sau cabin thì camera chui vào trong thùng xe (thấy khung gầm, thùng biến mất) → nay nâng camera lên trên nóc xe; kéo ra xa thì camera lọt ra sau toà nhà mà các số vẫn hiện xuyên tường → nay camera dừng ở trước toà nhà / tán cây (`keepCameraOut` trong camera.ts, có test).
- Code: `website/src/game/levels/dung-vi-tri/camera.ts` (góc nhìn, có test), `website/src/game/components/ViewControls.tsx` (camera-controls có sẵn trong drei – không cài thêm), cây và nhà tách ra `website/src/game/logic/scenery.ts` để kiểm tra vật che. Gói màn chơi tăng ~13 KB (gzip).
- `npm test` → 321/321 · `npm run build` → qua. Đã chụp kiểm tra máy tính + điện thoại, bấm số trên cảnh, kéo chuột, lăn chuột, hạ camera sát đất sau cabin, kéo ra thật xa.

---

# Xe lớn chờ đèn dừng cách xa để tài xế thấy xe máy – sửa 10/10/2026
- Góp ý: màn "Đặt đúng vị trí", tình huống 1 (container rẽ phải) – xe container vẫn đứng sát xe đạp điện ở vạch (chỉ hở 0,5 m), "xe gì không có khoảng cách mà thấy được xe máy".
- Quy tắc mới: xe đạp điện dừng ở vạch, xe lớn dừng phía sau **cách đuôi xe đạp điện 3,5 m** (`BIG_WAIT_GAP` trong `website/src/game/logic/world.ts`) – dài hơn vùng mù phía trước của mọi xe lớn trên web (dài nhất: xe trộn bê tông 3,2 m). Mũi xe lớn cách mép vạch dừng 5,4 m. Test kiểm tra: xe đạp điện ở vạch nằm ngoài vùng mù của cả 6 xe, tài xế thấy được mặt bạn (cùng phép tam giác đồng dạng của phần "Thử tính").
- Màn **"Đặt đúng vị trí"**: 3 tình huống chờ đèn dùng chung chỗ dừng mới (rẽ phải, đi thẳng, rẽ trái). Ô "Chen lên trước mũi xe" đổi tên **"Chen vào sát trước mũi xe"** – nằm ngay sát cản trước, trong vùng mù phía trước, xe chạy tới là chạm. Rẽ phải: 2 ô bên phải dời sát thân xe hơn (xe chờ xa góc cua nên chỉ chỗ sát thân mới bị thùng xe quét – test kiểm tra). Camera 3D và sơ đồ 2D lấy cả vạch dừng vào khung để thấy khoảng cách.
- Trang **Điểm mù**, bước "Vùng mù phía trước": bạn dừng ở vạch → vòng xanh **"Tài xế thấy bạn"** (cả 6 xe). Container, xe trộn bê tông, xe bồn có thêm một bạn chen vào sát mũi xe → vòng đỏ "Tài xế không thấy bạn!" / "Tài xế khó thấy bạn!". Xe tải nhỏ, xe buýt, giường nằm (cabin/kính thấp) tài xế thấy cả bạn sát mũi xe nên không vẽ thêm. Xe trộn bê tông lúc đèn xanh: bạn chen sát mũi xe, xe nhích lên 0,5 m suýt chạm. Camera bước "Khi xe rẽ" (container, giường nằm) dời theo xe.
- `npm test` → 279/279 · `npm run build` → qua. Đã chụp kiểm tra 3D, 2D, màn hình điện thoại.

---

# Tài khoản học sinh – sửa 09/10/2026
- Lỗi: lớp **12TN11** không cấp được – mã lớp cũ chỉ cho tối đa 5 ký tự, nút "Cấp" mờ mà không báo lý do.
- Sửa (commit `dc0a931`, đã lên web): mã lớp tối đa **8 chữ/số** (12TN11, 10CTOAN…); form hiện dòng giải thích khi tên lớp chưa hợp lệ. Web + Edge Function `manage-students` + SQL `009_longer_class_code.sql` cùng quy tắc, có test. `npm test` → 276/276.
- Đã chạy SQL 009; đã deploy lại `manage-students` (bản 3).
- Mật khẩu: gửi qua HTTPS, Supabase lưu bản băm bcrypt (`$2a$10$…`), không bảng nào lưu mật khẩu gốc. Máy phòng tin học dùng chung: dặn học sinh bấm "Không bao giờ" khi Chrome hỏi lưu mật khẩu.
- Đã chạy SQL viết hoa tên lớp cho 40 tài khoản 12TN11 (trước hiện "12Tn11").

---

# Điểm mù 6 loại xe lớn – Tiến độ

> Cập nhật 07/10/2026 – commit `e0fa770`, đã lên web (https://giaothonghocduong.vercel.app/chuyen-de/diem-mu).
> Trước đây trang chủ và trang "Điểm mù là gì?" chỉ có xe container; nay đủ 6 loại xe:
> **xe container · xe tải thùng · xe trộn bê tông · xe bồn chở xăng dầu · xe buýt / xe đưa đón học sinh · xe khách giường nằm**.

### Sửa 08/10/2026 – xe lớn dừng sau vạch, bước "phía trước" đều là xe đạp điện (theo 3 ảnh góp ý)
- Vạch dừng dành cho xe nhỏ dừng trước: ở mọi cảnh chờ đèn, **xe đạp điện dừng trước vạch dừng (không đè, không vượt)**, **xe lớn dừng phía sau**, cách đuôi xe đạp điện 0,5 m. Trước đây mũi xe lớn sát vạch nên xe máy phải đứng lên vạch người đi bộ. Vị trí dùng chung: `NB_WAIT` trong `website/src/game/logic/world.ts`.
- Trang Điểm mù, bước **"Vùng mù phía trước" của cả 6 xe** dùng hình bạn đi xe đạp điện dừng ở vạch (bỏ hình bạn cúi nhặt đồ). Nhãn tính bằng đúng phép tam giác đồng dạng của phần "Thử tính" (đỉnh mũ bảo hiểm 1,72 m):
  - Container, xe trộn bê tông: "Tài xế không thấy bạn!"
  - Xe bồn: "Tài xế khó thấy bạn!" (chỉ lộ đỉnh mũ)
  - Xe tải nhỏ, xe buýt, xe giường nằm (cabin / kính thấp): "Tài xế vẫn thấy bạn" (vòng xanh); lời giải thích nói rõ chỗ khuất chỉ là dải sát cản trước.
- Xe trộn bê tông, tình huống đèn xanh: bạn vẫn dừng ở vạch, xe phía sau nhích lên 0,4 m tới sát đuôi xe bạn (suýt chạm). Xe container rẽ phải: đi thẳng tới vạch rồi mới đánh lái (khúc cua cũ, không leo lề).
- Màn **"Đặt đúng vị trí"**: container chờ sau vạch; ô "Chen lên trước mũi xe" nằm giữa mũi xe và vạch. Rẽ phải: 2 ô bên phải dời sát thân xe hơn để vẫn nằm trên đường thùng xe quét. Rẽ trái: ô an toàn "Phía trước bên phải" lùi về sau vạch.
- Test mới: không xe đạp điện nào đè / vượt vạch dừng hay chồng lên thân xe lớn; nhãn bước "phía trước" khớp phép tính. `npm test` → 276/276 · `npm run build` → qua.
- Đã lên web: commit `e825579`, Vercel Ready + Production; đã kiểm tra trực tiếp trên giaothonghocduong.vercel.app (nhãn mới, 2 ô rẽ phải bị thùng xe quét đúng). Thấy bản cũ thì bấm Ctrl + F5.
- Còn chờ bạn chốt: giữ hay đổi nhãn "Tài xế vẫn thấy bạn" (xe tải nhỏ, xe buýt, giường nằm).

### Đã làm
- **Trang chủ**, mục "Bạn có biết?": 6 nút chọn xe → sơ đồ vùng mù nhìn từ trên xuống (cả 6 xe vẽ **cùng một tỉ lệ** để so sánh), 3 điều cần nhớ, nút "Xem … 3D".
- **Trang Điểm mù** (`/chuyen-de/diem-mu`): chọn xe ở đầu trang (đường dẫn riêng: `/chuyen-de/diem-mu/xe-tai`, `…/xe-tron-be-tong`, `…/xe-bon-xang-dau`, `…/xe-buyt`, `…/xe-giuong-nam`; xe container giữ đường dẫn cũ). Mỗi xe có câu chuyện 3D 7 bước: giới thiệu · 4 vùng mù · tình huống đặc trưng · tổng kết. Tình huống đặc trưng:
  - Xe container: rẽ phải, thùng xe cắt vào phía trong cua (như cũ; nay xe chỉ rẽ khi **đèn xanh**, trước đây đèn đỏ vẫn rẽ).
  - Xe tải thùng: lùi vào cổng trường – bạn đứng sau xe bị khuất, bạn đứng bên hông được thấy.
  - Xe trộn bê tông: đèn chuyển xanh, xe lăn bánh khi có bạn dừng sát mũi xe.
  - Xe bồn xăng dầu: biểu trưng hàng nguy hiểm, chữ CẤM LỬA, giữ khoảng cách.
  - Xe buýt: ở trạm – bạn băng qua đầu xe, ô tô phía sau bị xe buýt che không thấy bạn.
  - Xe giường nằm: rẽ phải, phần sau xe cắt vào trong cua; vùng mù bên phải kéo dài gần hết thân xe 12 m.
- Trang Điểm mù thêm: **bảng so sánh 6 xe**, phần **"Vì sao cabin càng cao, vùng mù phía trước càng dài?"** (kéo chiều cao của mình, tính bằng tam giác đồng dạng – Toán lớp 8), mục **"Luật nói gì?"** (nguyên văn luật cho từng xe), **12 nguyên tắc vàng** (thêm: xuống xe buýt đừng băng qua đầu xe; gặp xe chở hàng nguy hiểm thì tránh xa).
- **Bài học 6** "Điểm mù của xe lớn": ý chính cho cả 6 xe, sơ đồ chọn xe, 8 thẻ lật (thêm 4), 6 câu hỏi (thêm 4). Trang Giáo viên: giáo án 45 phút chia nhóm theo loại xe.
- Mô hình 3D 5 xe mới dựng bằng hình khối (không tải file, nhẹ như xe container). Máy không có WebGL: hiện sơ đồ 2D của đúng xe đang xem.

### Căn cứ pháp lý (trích NGUYÊN VĂN, tự động từ `Doc/36_2024_QH15_444251.docx`, có test so khớp từng chữ)
- Luật 36/2024/QH15 **không dùng chữ "điểm mù"**; web dẫn các quy định liên quan: Điều 12 khoản 3 điểm e, i, k (quan sát, giảm tốc ở khu vực trường học, điểm đón trả khách, khi gặp xe chở hàng nguy hiểm) · Điều 13 khoản 3 (xe thô sơ đi làn phải trong cùng) · Điều 34 khoản 2 điểm b (xe đạp điện là xe thô sơ) · Điều 14 khoản 2 (vượt bên trái) · Điều 15 khoản 2, 3 (chuyển hướng, nhường đường xe thô sơ) · Điều 16 khoản 1, 2 (lùi xe) · Điều 30 khoản 1 điểm b (người đi bộ qua đường) · Điều 46 khoản 1 điểm a (xe đưa đón học sinh) · Điều 51 khoản 3 (xe chở hàng nguy hiểm).
- Nguồn trích: `website/src/content/law36.ts` (tự sinh, không sửa tay). Test `law36.test.ts` kiểm tra từng đoạn có trong tệp luật gốc, đúng Điều – khoản; kiểm tra luôn các trích đoạn cũ trong `feedback.json` (đều khớp).
- Không nêu mức phạt.

### Việc của thầy cô / bạn (chờ đối chiếu – trên web đang hiện nhãn "chờ thầy cô đối chiếu")
- [ ] **Nghị định 151/2024/NĐ-CP**: xe kinh doanh vận tải chuyên chở học sinh sơn **màu vàng đậm** (hiệu lực 01/01/2025) – web chưa ghi điều, khoản; cần tra văn bản gốc để ghi đúng.
- [ ] **Khuyến cáo của Cục CSGT / CSGT TP.HCM** về điểm mù (nguồn: báo Tuổi Trẻ 04/09/2025, Ngôi Sao 14/06/2026) – nên thay bằng văn bản chính thức nếu có.
- [ ] Nghiên cứu **Đại học Loughborough (Anh, 2016)**: chiều cao cabin quyết định độ lớn vùng mù; xe công trình có vùng khuất phía trước trung bình gần gấp 3 xe tải giao hàng.
- [ ] Đọc lại lời giải thích của 6 xe trong `website/src/content/vehicleBlindSpots.ts` (ví dụ: biểu trưng xăng dầu "hình thoi màu đỏ có ngọn lửa", số **114** cứu hoả – cứu nạn).
- [ ] Kích thước xe, hình vùng mù, chiều cao mắt tài xế và mép kính (ở `website/src/game/logic/bigVehicles.ts`) là **ước lượng minh hoạ** – xem có cần chỉnh.

### Lựa chọn Claude tự quyết (chờ duyệt, đổi được)
- Tên 6 xe trên nút chọn: Container · Xe tải · Trộn bê tông · Bồn xăng dầu · Xe buýt · Giường nằm. Xe buýt vẽ theo kiểu **xe đưa đón học sinh màu vàng** (hình 6 bạn gửi), có biển "XE ĐƯA ĐÓN HỌC SINH".
- Vùng mù phía trước: xe trộn bê tông dài nhất (3,2 m) > container (2,4 m) > xe bồn (1,8 m) > xe giường nằm, xe tải nhỏ, xe buýt (dưới 1 m – đầu bằng, kính thấp). Vùng bên phải luôn lớn hơn bên trái.
- Màu, logo trên xe: chỉ dùng màu giống ảnh, **không vẽ logo hãng** (Isuzu, Hino, Petrolimex, Kim Long…) để tránh vấn đề thương hiệu.
- Phần "Thử tính" mở sẵn xe trộn bê tông (thấy rõ nhất), chiều cao mặc định 1,5 m.
- Trang chủ nặng thêm khoảng 6–7 KB (sau nén) vì chứa nội dung 6 xe.

### Kiểm tra (trong thư mục `website`)
- `npm test` → 273/273 đạt (thêm 17 test: hình học 6 xe, trích dẫn luật khớp nguyên văn, câu chuyện 3D – bạn gắn nhãn "tài xế không thấy" phải nằm trong vùng mù, bạn "an toàn" nằm ngoài).
- `npm run build` → qua · `npm run check:content` → đạt.
- Đã chụp màn hình kiểm tra trên máy tính và màn hình điện thoại (390 px, không tràn ngang), cả chế độ không có WebGL.

---

# Dashboard quản trị (/admin) – Tiến độ

> Cập nhật 05/10/2026. Đã đẩy lên GitHub (Vercel tự deploy).

| Đợt | Nội dung | Trạng thái |
|---|---|---|
| A | Tỉnh/xã phường, quản lý trường (logo, địa chỉ, SĐT ẩn/hiện), giáo viên, bố cục /admin riêng | ✅ Code xong – commit `e15454b` |
| B | Tổng quan (số liệu 7 ngày, biểu đồ 14 ngày), Điểm số (lọc, bảng, lỗi hay gặp, tải Excel) | ✅ Code xong – commit `ee15eaf` (SQL 005–007 đã chạy) |
| C | Đăng nhập mật khẩu / đường dẫn email, super admin + phân quyền admin, tài khoản học sinh theo mã | ✅ Code xong – commit `cfe0008`, SQL 008 + 3 hàm API đã lên (05/10/2026) – đang thử |

### Việc của bạn để chạy được trên web thật (đợt C)
- [x] Supabase → SQL Editor: chạy `website/supabase/migrations/008_roles_student_accounts.sql` (tài khoản admin hiện tại tự thành super admin).
- [x] Đưa 3 hàm API lên Supabase: `manage-students`, `submit-score`, `delete-account` + secret `ALLOWED_ORIGIN=https://giaothonghocduong.vercel.app` (05/10/2026, đã gọi thử: chặn đúng khi chưa đăng nhập, CORS đúng tên miền).
- [x] Authentication → Sign In / Providers: **tắt** Allow anonymous sign-ins.
- [x] Authentication → Emails → Templates → **Reset Password**: dán `website/supabase/templates/reset-password.html`.
- [ ] Duyệt bảng 34 mã tỉnh (ở dưới) và đặt mã trường cho các trường đã tạo.
- [ ] (Nên làm) Bật CAPTCHA Turnstile cho đăng nhập.

### Thử theo thứ tự này (đợt C)
- [ ] 1. F5 web, vào **Hồ sơ** → mục "Đặt / đổi mật khẩu" → đặt mật khẩu cho tài khoản của bạn. Khung xanh phải hiện "Bạn là quản trị cao nhất".
- [ ] 2. Vào **/admin → Trường học → Thêm trường**: tên, tỉnh, xã/phường, mã trường tự gợi ý.
- [ ] 3. Vào **Giáo viên** → cấp quyền giáo viên cho một email khác của bạn, gán vào trường vừa tạo.
- [ ] 4. Đăng nhập bằng email giáo viên đó → **/giao-vien → Tài khoản học sinh** → cấp thử lớp `7A2` từ số 1 đến 3.
- [ ] 5. Mở cửa sổ ẩn danh → **Đăng nhập → tab Học sinh** → nhập mã `xx-xx-7A2-01` và mật khẩu ban đầu → web phải bắt đổi mật khẩu và đặt biệt danh.
- Lưu ý: bước 4 là lần đầu hàm tạo tài khoản học sinh chạy thật. Nếu báo "chưa tạo được" thì chụp màn hình gửi Claude – rất có thể do email nội bộ dạng `.invalid` (sửa ở `STUDENT_EMAIL_DOMAIN` trong `website/src/lib/studentCode.ts` và `website/supabase/functions/manage-students/index.ts`, có test kiểm tra 2 chỗ khớp nhau).

### Đợt C – đã chốt (05/10/2026)
- Thầy cô / admin: đăng nhập bằng email + mật khẩu HOẶC đường dẫn email (tự chọn); có Quên mật khẩu, Tạo tài khoản. Google / mã 6 số / xác minh 2 bước để sau.
- Học sinh: mã `HN-ND-7A2-05` (mã tỉnh – mã trường – lớp – số thứ tự 01–99) + mật khẩu ban đầu chung cả lớp do giáo viên đặt; lần đầu đăng nhập bắt buộc đổi mật khẩu riêng + đặt biệt danh. Không đăng nhập vẫn chơi được, chỉ không lưu điểm.
- Cấp theo năm học (từ 01/8 là năm học mới). Mã đang có người dùng → tích xác nhận mới khoá tài khoản cũ & cấp lại; có nút "Khoá tài khoản năm học cũ".
- Chỉ giáo viên của trường cấp tài khoản cho trường mình; admin cấp được nếu super admin bật quyền "Cấp tài khoản học sinh".
- Vai trò: super admin (toàn quyền, quản lý admin) > admin (7 quyền bật/tắt: tổng quan, xem trường, sửa trường, giáo viên, học sinh, điểm số, Excel) > giáo viên > học sinh.
- Mã tỉnh (chờ duyệt): LS Lạng Sơn · CB Cao Bằng · TN Thái Nguyên · TQ Tuyên Quang · PT Phú Thọ · LC Lào Cai · **LU Lai Châu** · DB Điện Biên · SL Sơn La · HN Hà Nội · HP Hải Phòng · NB Ninh Bình · HY Hưng Yên · BN Bắc Ninh · QN Quảng Ninh · TH Thanh Hóa · NA Nghệ An · HT Hà Tĩnh · QT Quảng Trị · HU Huế · DN Đà Nẵng · **QG Quảng Ngãi** · GL Gia Lai · DL Đắk Lắk · KH Khánh Hòa · LD Lâm Đồng · **HC TP Hồ Chí Minh** · **DI Đồng Nai** · **TY Tây Ninh** · CT Cần Thơ · VL Vĩnh Long · DT Đồng Tháp · AG An Giang · CM Cà Mau. (In đậm = phải chọn chữ khác vì trùng; đổi được trước khi cấp tài khoản học sinh đầu tiên.)
- Mã trường: 2–4 chữ cái, tự gợi ý từ tên (THCS Nguyễn Du → ND; trùng trong tỉnh → NDU…), không đổi được khi trường đã có tài khoản học sinh.
- Bỏ "mã tham gia trường" khỏi giao diện (học sinh không tự tham gia trường nữa). Giáo viên/admin không tự chuyển trường bằng mã được nữa (sửa lỗ hổng cũ).

### Đã chốt (05/10/2026)
- 34 tỉnh/thành, chia 6 vùng theo danh sách bạn gửi; tiêu đề bỏ chữ "Vùng". Xã/phường lấy từ `Doc/vietnam-sap-nhap-phuong-xa-moi.xlsx` (3.321 đơn vị, bỏ cột mã).
- Chống trùng: tên trường + xã/phường + tỉnh. Tên trường hiện kèm tỉnh ở bảng xếp hạng, chứng nhận, tra cứu.
- Không làm cấp học. Giáo viên sửa logo, địa chỉ, SĐT của trường mình; SĐT mặc định ẩn với học sinh (admin + giáo viên của trường luôn thấy).
- Tên trường, tỉnh, xã/phường chỉ admin sửa (để chống trùng).

### Lưu ý dữ liệu
- 4 dòng trong file Excel có tên và cột "Loại đơn vị" không khớp – web dùng đúng TÊN như file: Xã Phong Điền, Phường Tân Lộc (Cần Thơ); Xã Vĩnh Hòa, Phường Việt Hòa (Hải Phòng). Cần đối chiếu lại nguồn chính thức.
- Lượt chơi tính theo trường HIỆN TẠI của học sinh (đổi trường thì lượt cũ đi theo).

---

# Chế độ lái xe góc nhìn thứ nhất – Tiến độ 6 giai đoạn

> Cập nhật 04/10/2026 (sau khi GĐ5–6 lên web). Đề bài đầy đủ: `Doc/gocnhinchoxe.md` (mục 12 – tiêu chí nghiệm thu).
> Cách làm: xong mỗi giai đoạn thì dừng, báo cáo, chờ duyệt rồi mới làm tiếp.
> Chế độ này CHƯA gắn vào bản đồ trạm ở trang "Chơi" (chỉ có ở khu "Thử nghiệm" cuối trang Chơi). Trạm 1 "Ngồi ghế tài xế" và Trạm 3 "Đến trường an toàn" là màn khác, vẫn "Sắp mở".

| GĐ | Nội dung | Trạng thái |
|---|---|---|
| 1 | Đường thẳng 3 làn + giao thông tự chạy | ✅ Xong – commit `5c57cd5`, đã lên Vercel |
| 2 | Ngã tư có đèn + ô giữ chỗ | ✅ Xong – commit `2445e9b`, đã lên Vercel |
| 3 | Vai xe máy: cockpit góc nhìn thứ nhất + 2 gương + chuyển làn | ✅ Xong – commit `abfea9c`, đã lên Vercel |
| 4 | Vai container: cabin, cột A, 3 gương, rơ-moóc, tự lái | ✅ Xong – commit `74c732f`, đã lên Vercel |
| 5 | Kịch bản điểm mù, chấm điểm, căn cứ pháp lý, phát lại | ✅ Xong – commit `ac23776` + căn cứ luật `35f4702`, đã lên Vercel |
| 6 | Tối ưu điện thoại, bậc chất lượng, chế độ dự phòng | 🟡 Code xong – commit `c3bfddc`, đã lên Vercel – còn đo FPS trên điện thoại thật |

## Trạng thái hiện tại (04/10/2026)
- Web: https://giaothonghocduong.vercel.app/choi/lai-xe – đang chạy bản đủ GĐ1–6 + căn cứ Luật 36/2024/QH15 (commit `35f4702`). Tài liệu trong `Doc/` và 2 file ghi chú đã đẩy lên GitHub ở commit `1823826`.
- Lối vào: khu "Thử nghiệm" cuối trang Chơi → `/choi/lai-xe` (chọn vai) → `/choi/lai-xe/xe-may`, `/choi/lai-xe/container` (thêm `?tu-lai=1` = chế độ tự lái). Chưa lên menu trên cùng, điểm chưa lưu lên bảng xếp hạng.
- Kiểm tra (trong thư mục `website`): `npm test` → 222/222 test đạt; `npm run build` → qua (có bước kiểm tra căn cứ pháp lý); `npm run check:content` → đạt; `security_scan.py` → HIGH = 0; `check_assets.py` → đạt.

### Còn phải làm (thầy cô / bạn)
- [ ] Đo FPS trên 1 điện thoại tầm trung – tiêu chí cuối của GĐ6 (cách làm ở mục "Việc của thầy cô cho GĐ6").
- [ ] Đọc lại `website/src/content/feedback.json`, điền `checked_date` (YYYY-MM-DD) + `reviewer` cho từng mục.
- [ ] Duyệt các lựa chọn Claude tự quyết ở GĐ5–6 (danh sách ngay dưới).
- [ ] Quyết định có đưa 2 vai lái xe vào bảng `levels` / bảng xếp hạng / chứng nhận không (mục 11 của đề bài – cần migration mới + chạy SQL). Nếu đưa vào thì chứng nhận sẽ yêu cầu đạt 80% ở cả 2 vai.

### Lựa chọn Claude tự quyết ở GĐ5–6 (chờ duyệt, đổi được)
- Vùng mù (`IN_BLIND_ZONE`): chỉ tính chỗ tài xế hoàn toàn không thấy theo `isVisibleToDriver`. Chỗ chỉ thấy qua gương cầu lồi → cảnh báo màu cam, không trừ điểm.
- Vào cua quá nhanh (`HARSH_STEERING`): đo lúc xe phải tự phanh hộ khi vào cua (đo gia tốc ngang không phân biệt được: tài xế cẩn thận 1,68 m/s², tài xế ẩu 1,95 m/s²).
- Lỗi đèn vàng (`YELLOW_LIGHT`, mã mới): chỉ bắt khi lúc đèn chuyển vàng còn đủ quãng để phanh êm.
- Kẻ vạch đứt giữa 2 làn xe máy để Điều 13 khoản 2 áp dụng đúng cho xe máy.
- `TURN_WITH_BIKE_RIGHT`, `HARSH_STEERING` nâng từ "kỹ năng an toàn" lên căn cứ luật (Điều 15).
- Mức điểm (thông số trò chơi, không phải mức phạt): vùng mù −4/giây sau 1 giây đầu (tối đa −40) · chuyển làn không xi nhan −8 (tối đa −24) · chuyển làn không an toàn −15 (−30) · va chạm −25 (−50) · đèn đỏ −20 (−40) · đèn vàng −10 (−20) · rẽ phải khi có xe máy bên phải −25 (−50) · vào cua nhanh −5 (−15) · bỏ sót xe máy (tự lái) −25 (−75) · phát hiện xe máy (tự lái) +5 (tối đa +15). 3 sao = 100 điểm và không lỗi.
- Lượt vai container đôi khi dài 3–4 phút do chờ đèn đỏ (khuyến nghị 60–180 giây) – có thể rút xuống 2 chặng nếu thấy dài.

### Việc tiếp theo có thể làm (chờ bạn chọn)
- [ ] Đối chiếu nội dung pháp lý 6 bài ở trang Kiến thức với Luật 36/2024/QH15 (nguồn trong `website/src/content/lessons.ts` còn `checked: null`).
- [ ] Đưa 2 hàm API (`submit-score`, `delete-account`) lên Supabase + đặt `ALLOWED_ORIGIN`; bật CAPTCHA (xem `taskcanlam.md`).
- [ ] Thử trang `/admin` trên database thật (đã chạy `004_admin.sql` ngày 04/10/2026).
- [ ] Màn 1 "Ngồi ghế tài xế", màn 3 "Đến trường an toàn".
- [ ] Tính năng thi nhóm theo `Doc/tinhnangnhom.md` → thay bằng Chế độ thi đấu (`Doc/promptcauhoi.md`), đang làm từ 11/10/2026.
- [ ] (Tuỳ chọn) Gương cầu lồi có hiệu ứng méo hình.

## GĐ1 – Đường thẳng 3 làn + giao thông tự chạy
- [x] Xong (02/10/2026, commit `5c57cd5`)
- Nghiệm thu: test bất biến 6.8 đạt; trang demo nhìn từ trên cao, 30 xe chạy 10 phút không chồng nhau; có thanh trượt mật độ xe và seed.
- Demo: https://giaothonghocduong.vercel.app/choi/lai-xe/demo (chỉ xem, chưa điều khiển được xe)
- Code: `website/src/game/traffic/` (logic + test), `website/src/game/drive/` (vẽ), `website/src/pages/Drive/TrafficDemo.tsx`

## GĐ2 – Ngã tư có đèn + ô giữ chỗ
- [x] Xong (03/10/2026, commit `2445e9b`, đã lên Vercel)
- Đã chốt: xe máy chỉ đi thẳng / rẽ phải; đèn 2 pha (Bắc–Nam rồi Đông–Tây), xe rẽ trái nhường xe đi thẳng ngược chiều.
- Nghiệm thu: test không chồng xe tại ngã tư và không kẹt cứng (deadlock) với nhiều seed → ĐẠT
  (6 seed × 30 xe × 10 phút + 3 ca mật độ cao 60–80 xe; 0 chồng xe, 0 vượt đèn đỏ, đứng yên khi đèn xanh lâu nhất < 40 s).
- Ngã tư: rộng 47 m giữa hai vạch dừng, bo góc 7 m, có vạch người đi bộ; lưới ô giữ chỗ 0,5 m.
- Demo: trang `/choi/lai-xe/demo` có nút chọn "Ngã tư có đèn / Đường thẳng", bật/tắt "Hiện ô giữ chỗ".
- Code mới: `traffic/junction.ts`, `traffic/signals.ts`, `traffic/maps/intersection.ts`, `drive/SignalsView.tsx`, `drive/ReservationView.tsx` + 3 file test.
- Ghi chú cho GĐ6: đèn xi nhan xe container ở trang `/chuyen-de/diem-mu` vẫn nhấp nháy khi bật "giảm chuyển động" (có từ trước, GĐ2 không đụng tới). → Đã sửa ở GĐ6 (commit `c3bfddc`): bật "giảm chuyển động" thì xi nhan sáng liên tục.
  
## GĐ3 – Vai xe máy
- [x] Xong 03/10/2026 – commit `abfea9c`, đã lên Vercel (kèm khu "Thử nghiệm" ở cuối trang Chơi + nút điều hướng ghi rõ từng loại demo)
- Đã chốt (03/10/2026): xe máy người chơi chỉ đi trong làn xe máy (2 làn con – từ 04/10 giữa 2 làn con có vạch đứt); ở ngã tư rẽ theo xi nhan (qua vạch lúc bật xi nhan phải thì rẽ phải, không thì đi thẳng); trang `/choi/lai-xe` và `/choi/lai-xe/xe-may` công khai nhưng chưa lên menu; câu tách `Truck.tsx` để GĐ4 quyết.
- Trang: `/choi/lai-xe` (chọn vai) → `/choi/lai-xe/xe-may` (lúc GĐ3: đi tự do, chưa chấm điểm; từ GĐ5: lượt 3 chặng có chấm điểm). Thêm `?fps=1` để hiện FPS (hoặc bật trong menu Tạm dừng).
- Nghiệm thu:
  - Gương đúng chiều (lật ngang) → ĐẠT (test `mirrorRig.test.ts` + ảnh chụp).
  - Xe phía sau tiến lại thì to dần → ĐẠT (test + ảnh chụp); xe sát hông tự biến khỏi gương (điểm mù tự nhiên).
  - ≥ 30 FPS điện thoại tầm trung bậc "vừa" → CHƯA ĐO trên điện thoại thật. Trên máy tính (GTX 1060, giả lập CPU chậm 4×): ~70 FPS, 68–71 draw call/khung hình (cả 2 gương).
- Việc của thầy cô: đo FPS trên điện thoại – đã gộp vào việc đo FPS của GĐ6 (có bảng "Hiệu năng" để sao chép).

## GĐ4 – Vai tài xế container
- [x] Xong 03/10/2026 – commit `74c732f`, đã push lên GitHub (Vercel tự deploy)
- Đã chốt (03/10/2026): lái kiểu "giữ làn tự động" (ga/phanh, trái/phải = chuyển làn từng bước, rẽ theo xi nhan; vô lăng tự xoay theo góc lái thật); có chế độ TỰ LÁI + nút "CÓ XE!"; KHÔNG tách `Truck.tsx` (cabin dựng mới, kích thước lấy từ `logic/truck.ts`); ưu tiên chạy được trên máy yếu.
- Cabin, cột A, 3 gương, động học rơ-moóc, chế độ tự lái.
- Nghiệm thu: test off-tracking (thùng cắt cua) đạt; xe máy sát đầu xe khuất khỏi tầm nhìn tài xế (`isVisibleToDriver` trả `false`) mà không cần vẽ tay vùng mù.
  - Off-tracking → ĐẠT: rẽ phải 90° bán kính 12 m, trục sau rơ-moóc cắt vào trong cua 3,07 m so với đầu xe (test `articulated.test.ts`; trong mô phỏng cũng đo được > 2 m).
  - Xe máy sát đầu xe khuất → ĐẠT (test `driverView.test.ts`): ngay trước đầu xe, đỉnh mũ bảo hiểm chỉ hiện từ 1,7 m trở ra, thân xe máy khuất tới 5 m, mặt đường khuất tới 9,5 m.
- Trang: `/choi/lai-xe/container` (tự điều khiển) và `/choi/lai-xe/container?tu-lai=1` (tự lái + nút "CÓ XE!" / phím Space).
- Máy yếu: bậc Thấp khoá 30 FPS, mỗi khung hình chỉ vẽ lại 1 trong 3 gương; tự hạ bậc khi FPS < 25 suốt 3 giây; điện thoại ít nhân/ít RAM tự chọn bậc Thấp lần đầu.
- Đo trên máy tính (GTX 1060, màn 844×390, giả lập CPU chậm 4×): Vừa ~70 FPS (81 draw call), Thấp ~32 FPS (~60 draw call), Cao ~50 FPS (~117 draw call). CHƯA đo trên điện thoại thật.

### Việc cần làm sau GĐ4 (ghi 03/10/2026)
- [ ] Đo FPS trên một điện thoại tầm trung, ở bậc Vừa và bậc Thấp – gộp vào việc đo FPS của GĐ6.
- [x] Cho GĐ5: gửi trích đoạn văn bản luật – đã có Luật 36/2024/QH15 (04/10/2026), căn cứ lấy nguyên văn từ văn bản này.

### Lưu ý còn lại của GĐ4
- Màn hình dọc quá hẹp để thấy cả 3 gương: camera xoay thêm sang phải để giữ gương phải và gương cầu lồi; gương trái bị khuất. Màn giới thiệu có gợi ý xoay ngang.
- Vị trí gương phải: gắn ra phía trước góc cabin (kiểu gương xe buýt) để không bị cột A phải che. Xe thật thường gắn sát cửa hơn.
- Gương cầu lồi chưa có hiệu ứng méo hình (đề bài để tùy chọn, làm sau cùng).
- Lái tay mà cố rẽ khi chưa được nhường đường: xe máy tính còn kịp phanh thì dừng, không kịp thì có thể va chạm – GĐ5 đã chấm điểm (`TURN_WITH_BIKE_RIGHT`, `COLLISION`).

## GĐ5 – Kịch bản, chấm điểm, căn cứ pháp lý
- [x] Xong 04/10/2026 – commit `ac23776` (code) + `35f4702` (căn cứ Luật 36/2024/QH15), đã lên Vercel. Trước khi có căn cứ, build cố ý báo lỗi (đúng đề bài); nay build đã qua.
- Một lượt = 3 chặng qua ngã tư, mỗi chặng 1 tình huống điểm mù (khai báo trong `src/game/scenario/missions.ts`):
  - Xe máy: container phía trước rẽ phải · container chạy song song bên trái · rẽ phải cùng lúc với container.
  - Container: xe máy vọt lên sát bên phải lúc sắp rẽ · xe máy chạy dọc hông rồi vượt · xe máy nép góc trước bên phải.
- Chấm điểm 0–100 (`logic/scoring.ts` → `scoreDriveRun`), màn kết quả có sao, tình huống, lỗi kèm giải thích, nút Chơi lại · Đổi vai · Bài học.
- Phát lại khoảnh khắc nguy hiểm nhất nhìn từ trên cao, tô đỏ chỗ tài xế container không thấy, cam chỗ chỉ thấy qua gương cầu lồi (tính từ `isVisibleToDriver`).
- Nghiệm thu:
  - ≥ 2 tình huống điểm mù mỗi lượt → ĐẠT (test `scenario/run.test.ts`: cả 3 tình huống đều diễn ra ở mọi seed thử, cả 2 vai; không chồng xe, xe tình huống không vượt đèn đỏ).
  - `check_content_basis` chạy trong build → ĐẠT (plugin trong `vite.config.ts`; hết "TODO: CẦN CĂN CỨ" từ commit `35f4702`, build qua – chỉ còn lời nhắc chưa có người/ngày đối chiếu).
  - Phát lại đúng khoảnh khắc nguy hiểm nhất → ĐẠT (test so đỉnh của đoạn phát lại với mức nguy hiểm của MỌI khung đã ghi trong lượt).
- Kiểm tra căn cứ: `cd website` rồi `npm run check:content`.

### Căn cứ pháp lý (cập nhật 04/10/2026)
- [x] Đã có văn bản: Luật Trật tự, an toàn giao thông đường bộ số 36/2024/QH15 (tệp `Doc/36_2024_QH15_444251.docx`, hiệu lực từ 01/01/2025). Trích NGUYÊN VĂN (lấy tự động từ tệp, có kiểm tra khớp từng chữ) vào `website/src/content/feedback.json`:
  - `LANE_CHANGE_NO_SIGNAL`, `LANE_CHANGE_UNSAFE` → Điều 13, khoản 2 (sử dụng làn đường).
  - `RED_LIGHT` → Điều 11, khoản 4, điểm c ("Tín hiệu đèn màu đỏ là cấm đi.").
  - `YELLOW_LIGHT` (MỚI) → Điều 11, khoản 4, điểm b (đèn vàng phải dừng trước vạch dừng). Trò chơi chỉ bắt lỗi khi lúc đèn chuyển vàng người chơi còn đủ quãng để phanh êm (cùng ngưỡng xe máy tính dùng để dừng). Trừ 10 điểm/lần, tối đa 20.
  - `TURN_WITH_BIKE_RIGHT` → Điều 15, khoản 3 (chỉ chuyển hướng khi không gây trở ngại hoặc nguy hiểm). Trước đây là kỹ năng an toàn.
  - `HARSH_STEERING` → Điều 15, khoản 2 (trước khi chuyển hướng phải quan sát, giảm tốc độ). Trước đây là kỹ năng an toàn.
  - Giữ là kỹ năng an toàn (luật không nói trực tiếp): `IN_BLIND_ZONE`, `COLLISION`, `MOTORBIKE_SPOTTED`, `MOTORBIKE_MISSED`.
- [x] Làn xe máy: kẻ thêm vạch đứt giữa 2 làn con → đúng là "đường có nhiều làn… phân biệt bằng vạch kẻ phân làn" nên Điều 13 khoản 2 áp dụng đúng khi xe máy đổi làn. Cách xe chạy không đổi.
- [x] Màn kết quả có dòng "Căn cứ: …" + nút "Xem nguyên văn"; trang dự phòng (GĐ6) có mục "Luật nói gì?" lấy cùng dữ liệu.
- [ ] Thầy cô đọc lại và điền `checked_date` (YYYY-MM-DD) + `reviewer` cho từng mục trong `feedback.json` (hiện để trống – build vẫn qua, chỉ hiện lời nhắc).
- [ ] Quyết định: có đưa 2 vai lái xe vào bảng `levels` / bảng xếp hạng / chứng nhận chưa (cần migration mới + chạy SQL).

## GĐ6 – Tối ưu điện thoại
- [x] Code xong 04/10/2026 – commit `c3bfddc`, đã lên Vercel cùng GĐ5 (sau khi điền căn cứ luật, commit `35f4702`).
- Đã làm:
  - Chế độ dự phòng: không có WebGL / máy quá chậm (đã ở bậc Thấp mà vẫn dưới 15 FPS suốt 5 giây) / trình duyệt tắt đồ hoạ 3D giữa chừng → sơ đồ tĩnh vùng tài xế không thấy (tính từ cùng hình học tầm nhìn) + bài học chữ + đường dẫn tới các trang 2D. Có nút "Vẫn chơi bản 3D" / "Thử lại".
  - Bảng "Hiệu năng (cho thầy cô ghi lại)" trong menu Tạm dừng và cuối màn kết quả: FPS trung bình / thấp nhất / % số giây ≥ 30 FPS, draw call, bậc đồ hoạ (kể cả lần tự hạ), GPU, cấu hình máy + nút Sao chép.
  - Giảm chuyển động: xi nhan sáng liên tục thay vì nhấp nháy (dòng xe, xe container ở trang chuyên đề – lỗi ghi từ GĐ2, bản 2D, phát lại).
  - Màn phát lại tính sẵn lưới vùng mù lúc máy rảnh; vùng đỏ/cam chỉ tô dải sát thân xe (đúng chỗ trò chơi chấm điểm).
  - Đã có từ GĐ3–4: 3 bậc chất lượng, tự hạ bậc khi FPS < 25 trong 3 giây, bậc Thấp khoá 30 FPS + gương thay phiên, tải lười, giải phóng bộ nhớ khi rời màn.
- Nghiệm thu:
  - `check_assets.py` → ĐẠT (không có model ngoài, 0 MB).
  - `security_scan.py` → ĐẠT: HIGH = 0 (cảnh báo cũ ở `api.ts` là khai báo kiểu dữ liệu đọc từ server; đã viết lại bằng kiểu có sẵn). Còn 1 LOW: policy `using (true)` cho bảng công khai (tên trường, màn chơi) – đúng ý đồ.
  - Ghi lại FPS trên ít nhất 1 điện thoại thật → CHƯA (việc của thầy cô, xem dưới).
- Đo trên máy tính (GTX 1060, màn 844×390 @2x, giả lập CPU chậm 4×, bản build): xe máy Vừa 54–73 FPS (68–71 draw call), Thấp 33 FPS (51–55), Cao 52–63 FPS (83–86); container tự lái Vừa 73–80 FPS (78–84), Thấp 32–33 FPS (57–61), Cao 28–48 FPS (115–119). Phần chấm điểm/kịch bản GĐ5 tốn thêm ~0,01 ms mỗi bước mô phỏng.

### Việc của thầy cô cho GĐ6
- [ ] Trên một điện thoại tầm trung: mở web, chơi hết một lượt mỗi vai (để bậc đồ hoạ mặc định), cuối màn kết quả mở "Hiệu năng (cho thầy cô ghi lại)" → Sao chép → dán vào đây. Muốn có cả draw call thì bật "Hiện số khung hình/giây" trong menu Tạm dừng trước khi chơi.
  Bản mới đã lên web nên làm trực tiếp trên https://giaothonghocduong.vercel.app/choi/lai-xe (hoặc chạy `npm run dev -- --host` trong thư mục `website` rồi mở bằng điện thoại cùng mạng Wi-Fi).
  Ghi kết quả vào đây:
  - Điện thoại: … · Vai xe máy: … FPS · Vai container: … FPS

---

# Câu hỏi chờ trả lời – Chế độ lái xe (trước GĐ2)

> Ghi lại ngày 02/10/2026, sau khi GĐ1 đã lên web (commit `5c57cd5`).
> Demo: https://giaothonghocduong.vercel.app/choi/lai-xe/demo
> Trả lời xong gửi lại cho Claude để bắt đầu GĐ2 (ngã tư có đèn + ô giữ chỗ).

## 1. "3 làn" có đúng là mỗi chiều 3 làn, làn sát lề dành cho xe máy không?
- [x] Đã trả lời
- Đang làm: đường 2 chiều, mỗi chiều 3 làn rộng 3,5 m.
  - Làn 1 và 2 (sát tim đường): ô tô, xe buýt, xe tải, container.
  - Làn 3 (sát lề): chỉ xe máy, chia 2 làn con để chạy song song.
  - Giữa các làn là vạch đứt (được chuyển làn).
- Muốn khác (vd. cả đường chỉ 3 làn, hoặc xe máy được đi cả làn giữa) thì sửa ở `website/src/game/traffic/maps/straightRoad.ts`.
- Trả lời: Đồng ý mỗi chiều 3 làn như trên. Ở ngã tư: xe máy chỉ đi thẳng / rẽ phải (03/10/2026).

## 2. Tốc độ trong game để 50 km/h cho ô tô, 40 km/h cho xe máy có được không?
- [x] Đã trả lời
- Đây là thông số trò chơi, không phải trích dẫn luật.
- Các xe khác chạy chậm hơn: xe buýt, xe tải khoảng 34–40 km/h; container khoảng 31–36 km/h.
- Trả lời: Giữ 50 / 40 km/h (03/10/2026).

## 3. Có đồng ý tách các khối của `Truck.tsx` thành dữ liệu dùng chung không?
- [x] Đã trả lời
- Mục đích: xe container trong giao thông và xe ở trang chuyên đề dùng chung một bản mô tả, sửa một chỗ là cả hai đổi theo.
- Hình hiển thị giữ nguyên. Sửa xong sẽ chụp trang `/chuyen-de/diem-mu` so từng byte với bản đang chạy, như ở GĐ1.
- Nếu không đồng ý: giữ như GĐ1 (không đụng `Truck.tsx`, xe trong giao thông tự dựng khối riêng, cùng kích thước).
- Trả lời: để GĐ4 quyết (03/10/2026 – GĐ3 không đụng Truck.tsx). GĐ4 chốt: KHÔNG tách – cabin dựng mới, kích thước lấy từ `logic/truck.ts`. (GĐ6 chỉ sửa `Truck.tsx` để xi nhan sáng liên tục khi bật "giảm chuyển động".)

## 4. Trang demo `/choi/lai-xe/demo` để công khai hay ẩn đi?
- [x] Đã trả lời
- Hiện tại: ai có đường dẫn đều mở được, nhưng không có trên menu.
- Nếu ẩn, có thể chọn: chỉ mở được khi chạy trên máy (`npm run dev`), hoặc chỉ cho tài khoản admin/giáo viên.
- Trả lời: Giữ công khai, không đưa lên menu (03/10/2026).


Góp ý cải tiến, xếp theo mức nên làm:

Cho cảnh 3D chạy nhẹ hơn (nên làm trước). Cả 4 ảnh bạn gửi đều có dòng "Máy hơi chậm? Chuyển sang 2D", tức là máy bạn đang chạy giật. Máy phòng tin học và điện thoại học sinh chắc cũng vậy. Cách sửa: chỉ vẽ lại khi có gì đó chuyển động (đang xoay camera, xe đang chạy), đứng yên thì không tốn sức máy; giảm bớt bóng đổ. Việc nhỏ đến vừa.
Nút "Nhìn từ ghế tài xế". Chọn vị trí xong, bạn xem bằng mắt tài xế qua kính chắn gió và gương. Ở ô 1, 2, 4 tài xế không thấy bạn; ở ô 3 bạn hiện trong gương phải. Đây đúng là bài học "Nếu bạn không thấy tài xế qua gương, tài xế cũng không thấy bạn". Chế độ lái xe đã có sẵn cabin và gương nên dùng lại được. Cái này cũng có thể thành nội dung cho màn 1 "Ngồi ghế tài xế" đang để "sắp có". Việc vừa, giá trị dạy học cao nhất.
Vẽ tia nhìn của tài xế khi xem gần ô trước mũi xe: một đường từ mắt tài xế qua mép nắp ca-pô xuống mặt đường. Học sinh sẽ thấy vì sao chỗ sát mũi xe bị khuất, khớp với phần "Thử tính" (tam giác đồng dạng, Toán lớp 8). Việc nhỏ.
Nút góc nhìn nhanh "Trước · Hông phải · Sau · Trên cao" bên cạnh kéo xoay tự do, cho bạn nhỏ chưa quen kéo. Thêm phím mũi tên và +/− trên máy tính để thầy cô trình chiếu trên lớp. Việc nhỏ.
Nút "Xem lại chậm" sau khi có kết quả: phát lại cảnh xe chạy chậm từ góc đang xem, hoặc camera tự quay chậm một vòng quanh bạn. Việc nhỏ đến vừa.

## Ghi chú hoàn thành giao diện — GitHub Copilot
- Hoàn thành lúc: 16/10/2026 04:56 (+07:00).
- Phạm vi: chỉ chỉnh sửa giao diện/responsive; không thay đổi nội dung nghiệp vụ hay cơ chế game.
- Thanh điều hướng mobile được thu gọn thành nút menu; nội dung chuyện điểm mù mobile dùng thẻ bước hiện tại, có cuộn nội bộ và nút Trước/Tiếp.
- Sửa lớp hiển thị để nút điều hướng mobile nhận thao tác chạm; tinh chỉnh thẻ bước 6/7 xe container để tiêu đề, mô tả và chú giải không bị cắt trên màn hình nhỏ.
- Mobile có nút tròn thu gọn/mở ngang thẻ mô tả để nhìn rõ cảnh 3D; mặc định vẫn mở. Tablet và desktop tiếp tục hiển thị mô tả trên cảnh như trước.
- Giữ giao diện sáng ổn định hơn trên trình duyệt di động; giữ font Be Vietnam Pro có giấy phép SIL Open Font License 1.1.
- Kiểm tra các kích thước mobile, tablet và desktop; build thành công, test câu chuyện điểm mù 8/8.
- Các commit liên quan đã đẩy lên GitHub: `2b12c35`, `e8fd89b`, `236b275`, `7924065`, `8781dbe`, `1eda266`, `8402f83`, `94b1e6f`.
- Cập nhật tiếp giao diện thẻ mô tả trên mobile/tablet: nút thu gọn thành một nút tròn trắng đơn, bỏ thẻ trắng bị co thành thanh gây chồng hình; thay chữ “i” thành mũi tên trái `<` để mở lại mô tả. Đã build và test 8/8; commit `6189bf3`, `5875cfe`, `1643963`, `b32d281`, `9fb49e9`, `e8098b3` đã đẩy GitHub (16/10/2026).
- Ghi chú bổ sung bởi GitHub Copilot lúc 16/10/2026 17:09 (+07:00); chỉ lưu lịch sử chỉnh sửa giao diện, không sửa nội dung ghi chú trước.