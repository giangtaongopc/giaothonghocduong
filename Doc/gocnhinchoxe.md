# Nhiệm vụ: Xây dựng CHẾ ĐỘ LÁI XE GÓC NHÌN THỨ NHẤT cho website giaothonghocduong

Nếu có skill edu-game-web, đọc SKILL.md, references/architecture.md, references/game-design.md
và references/security.md trước khi bắt đầu. Tuân thủ mọi quy tắc trong đó.

## 0. Cách làm việc (đọc kỹ trước)
- Làm TỪNG GIAI ĐOẠN theo mục 12. Hết mỗi giai đoạn thì DỪNG, báo cáo theo mục 13,
  chờ tôi xác nhận rồi mới làm tiếp. Không gộp nhiều giai đoạn vào một lần.
- Đọc code hiện có trước khi viết code mới. TÁI SỬ DỤNG, không viết lại:
  + Xe container hiện được dựng bằng code (không dùng file .glb), file gốc khoảng
    src/**/truck.tsx (tên chunk build là "truck"), đang được BlindSpot và Sprites dùng chung.
  + Hệ thống màn chơi (levels), start_session, Edge Function submit-score, store Zustand,
    design-tokens.css (tông vàng–trắng).
- Gặp chỗ yêu cầu mâu thuẫn với code hiện có, hoặc có thể làm hỏng trang /chuyen-de/diem-mu
  đang chạy: DỪNG lại hỏi tôi, không tự đoán.
- Không thêm thư viện vật lý (rapier, cannon…). Mọi chuyển động dùng mô hình động học ở mục 6–7.

## 1. Bối cảnh
- Website giáo dục an toàn giao thông cho học sinh, trọng tâm là điểm mù xe lớn.
  Đang chạy tại giaothonghocduong.vercel.app.
- Stack: React + Vite + TypeScript strict, React Three Fiber + drei, Zustand, Tailwind,
  Supabase, Vercel. Đối tượng dùng chủ yếu trên ĐIỆN THOẠI TẦM TRUNG.
- Mục tiêu: chạy được ngay trên trình duyệt, không cần thiết bị VR. Nhưng tách lớp
  điều khiển (input) khỏi lớp mô phỏng để sau này gắn WebXR mà không viết lại.

## 2. Ý tưởng sản phẩm: "Một con đường – hai vai"
Cùng một đoạn đường phố Việt Nam có ngã tư, học sinh chọn:
- VAI XE MÁY: học cách tránh vùng mù của xe lớn.
- VAI TÀI XẾ CONTAINER: tận mắt thấy tài xế không nhìn thấy xe máy ở đâu.
Chơi xong một vai, màn kết quả gợi ý "Đổi vai thử xem!". Đây là điểm sáng tạo chính,
mọi quyết định thiết kế phải phục vụ việc so sánh được hai góc nhìn.

Cả hai vai đều là GÓC NHÌN THỨ NHẤT: camera ở vị trí mắt người lái, phần đầu xe là
MÔ HÌNH 3D gắn chặt vào camera (không dùng ảnh 2D phủ lên màn hình), vì gương phải nằm
đúng vị trí trong không gian thì hình trong gương mới khớp.

## 3. Vai xe máy
Hiển thị:
- Tay lái, đồng hồ tốc độ, đèn báo xi nhan, 2 gương tròn trái/phải.
- Viền tối nhẹ quanh mép màn hình như nhìn qua kính mũ bảo hiểm (tắt được).
Điều khiển:
- Điện thoại: nút GA bên phải, PHANH bên trái, 2 nút CHUYỂN LÀN trái/phải, nút XI NHAN
  trái/phải. Nút to tối thiểu 56px, không che gương.
- Máy tính: W/↑ ga, S/↓ phanh, A/← và D/→ chuyển làn, Q/E xi nhan.
- Chuyển làn THEO TỪNG BƯỚC: bấm một lần thì xe tự lượn mượt sang làn (hoặc làn con) kế bên
  trong khoảng 0,8–1,2 giây. Không lái tự do. Đang lượn thì bỏ qua lệnh chuyển làn mới.
- Tốc độ tối đa xe máy trong game đặt hợp lý cho khu đô thị (cấu hình được, không hardcode).
Bài học gắn với vai này:
- Nhìn gương và bật xi nhan TRƯỚC khi chuyển làn.
- Không chạy song song bên hông xe container.
- Giữ khoảng cách khi xe lớn bật xi nhan rẽ.

## 4. Vai tài xế container
Hiển thị:
- Kính chắn gió, 2 CỘT A che bớt tầm nhìn góc trước, vô lăng xoay theo góc lái, táp-lô,
  2 gương lớn hai bên, 1 gương cầu lồi nhỏ phía phải.
- Mắt tài xế đặt cao (khoảng 2,3–2,5 m so với mặt đường, cấu hình được) để xe máy sát
  đầu xe tự khuất dưới nắp capo → tạo điểm mù phía trước một cách tự nhiên.
- Tái sử dụng hình dáng và KÍCH THƯỚC của xe container hiện có. Nếu cần tách cabin/rơ moóc
  thì tách nhưng giữ nguyên kích thước tổng để không lệch vùng mù ở trang chuyên đề.
Cảm giác xe nặng (động học, không vật lý):
- Tăng tốc chậm, quãng phanh dài, bán kính quay lớn.
- RƠ MOÓC KHỚP NỐI: khi rẽ, đuôi rơ moóc đi lệch vào PHÍA TRONG cua so với đầu xe
  (off-tracking). Đây là hiệu ứng quan trọng nhất của vai này. Xem công thức mục 7.
Điều khiển:
- Giống xe máy (ga, phanh, trái/phải để đánh lái, xi nhan), vô lăng xoay mượt có giới hạn.
- Chế độ "TỰ LÁI" (bật/tắt ở màn hình chọn): xe tự chạy theo lộ trình định sẵn, người chơi
  chỉ quan sát và bấm nút lớn "CÓ XE!" mỗi khi phát hiện xe máy nguy hiểm.
  Chế độ này dành cho học sinh nhỏ và người không quen chơi game.

## 5. Gương chiếu hậu thời gian thực
Nguyên lý:
- Mỗi gương = 1 camera phụ đặt tại vị trí mặt gương, hướng về phía sau theo pháp tuyến gương.
- Render vào render target (useFBO của drei), dán texture lên mặt gương, LẬT NGANG để
  giống ảnh gương thật (đảo trục u của texture hoặc lật ma trận chiếu; chọn cách đúng
  và giải thích ngắn).
- Góc nhìn (FOV) mỗi camera gương giới hạn như gương thật. Gương cầu lồi: FOV rộng hơn,
  vật nhỏ hơn, có thể thêm méo nhẹ bằng shader (tùy chọn, làm sau cùng).
- Điểm mù PHẢI xuất hiện tự nhiên từ hình học: vùng nằm ngoài FOV của mọi gương và
  ngoài kính chắn gió/cột A. KHÔNG vẽ tay vùng mù trong chế độ lái.
  Viết thêm hàm thuần isVisibleToDriver(point, vehicleState) tính bằng hình học
  (frustum của camera chính + các camera gương, có xét cột A và nắp capo) để dùng cho
  chấm điểm và cho lớp hiển thị vùng mù ở màn phát lại.
Hiệu năng (bắt buộc):
- Độ phân giải render target: 256–512px, theo bậc chất lượng.
- Camera gương dùng layer riêng: chỉ vẽ xe, mặt đường, vạch kẻ, đèn tín hiệu.
  Không vẽ cây, nhà xa, hạt, bóng đổ.
- Far plane camera gương ngắn (khoảng 60–80 m, cấu hình được).
- Bậc chất lượng thấp: cập nhật gương xen kẽ (mỗi khung hình chỉ cập nhật 1 gương).
- Không tạo render target mới trong vòng lặp; dọn dẹp (dispose) khi rời màn.

## 6. Giao thông nhiều xe không dính vào nhau
Nguyên tắc: KHÔNG dùng mô phỏng va chạm vật lý. Xe máy tính chạy trên làn định sẵn.
Viết toàn bộ phần này thành hàm thuần trong src/game/traffic/ (không phụ thuộc React/three),
để test bằng Vitest và chạy được ở cả client lẫn server sau này.

6.1 Mạng làn đường (lane graph)
- Mỗi làn là một đường cong (polyline hoặc spline đã tham số hóa theo độ dài cung).
- Làn có: id, độ dài, tốc độ giới hạn, loại xe được phép, làn kế bên trái/phải,
  các làn nối tiếp (tại nút giao).
- Làn bên phải chia 2 "làn con" cho xe máy chạy song song (đặc trưng đường phố Việt Nam).
- Dữ liệu đường đặt trong file cấu hình (JSON/TS), không hardcode trong component.

6.2 Trạng thái mỗi xe
- { id, type: 'motorbike'|'car'|'bus'|'truck'|'container', laneId, s (quãng đường đã đi
  trên làn), v, a, length, width, intent (đi thẳng/rẽ trái/rẽ phải), signal, state }.
- Vị trí và hướng 3D suy ra từ (laneId, s) + độ lệch ngang khi đang chuyển làn.

6.3 Bám xe phía trước – Intelligent Driver Model (IDM)
- Mỗi bước, tìm xe đứng trước gần nhất trong cùng làn (kể cả trên làn nối tiếp phía trước).
- Gia tốc theo IDM: a = a_max * [1 - (v/v0)^4 - (s*/gap)^2],
  s* = s0 + v*T + v*Δv / (2*sqrt(a_max*b)).
- Tham số riêng theo loại xe (xe máy: s0 và T nhỏ hơn; container: a_max nhỏ, b nhỏ).
- Chặn v >= 0. Bước mô phỏng cố định (ví dụ 1/60 s), tách khỏi tốc độ khung hình
  (fixed timestep + accumulator).

6.4 Chuyển làn của xe máy tính
- Chỉ chuyển khi làn đích có khoảng trống an toàn cả phía trước và phía sau
  (kiểm tra bằng IDM: xe phía sau ở làn đích không phải phanh quá mức b_safe).
- Bật xi nhan ít nhất 1 giây trước khi chuyển. Lượn mượt, không nhảy làn.

6.5 Nút giao có "ô giữ chỗ" (reservation)
- Vùng giữa ngã tư chia thành lưới ô. Mỗi đường đi qua ngã tư (thẳng/rẽ) biết nó đi qua
  những ô nào.
- Xe muốn vào ngã tư phải đặt giữ TẤT CẢ ô trên đường đi của mình; ô nào đang có xe khác
  giữ thì phải dừng chờ trước vạch. Giải phóng ô khi xe đã đi qua.
- Kết hợp đèn tín hiệu theo chu kỳ cấu hình được. Xe máy tính tuân thủ đèn.
- Chống kẹt cứng (deadlock): có thời gian chờ tối đa, quá hạn thì nhường theo thứ tự ưu tiên.

6.6 Sinh và hủy xe
- Chỉ sinh xe ở đầu làn khi đoạn đầu làn đang trống đủ chiều dài xe + khoảng cách an toàn.
- Hết làn và không có làn nối tiếp → hủy, đưa về pool để tái sử dụng (object pooling).
- Giữ khoảng 15–30 xe trong bán kính quanh người chơi, tùy bậc chất lượng.
- Render bằng instancing theo loại xe.

6.7 Xe của người chơi
- Người chơi điều khiển được nên cần kiểm tra va chạm: dùng hình hộp có hướng (OBB) 2D
  trên mặt đường giữa xe người chơi và các xe gần (chỉ xét xe trong bán kính nhỏ).
- Xe máy tính coi xe người chơi là "xe phía trước" nếu xe người chơi nằm trong làn của chúng,
  nên tự phanh khi bị chắn.
- Va chạm → dừng lượt chơi ngắn, hiện hiệu ứng trừu tượng (màn đỏ nhẹ, rung, biểu tượng),
  KHÔNG có hình ảnh thương tích.

6.8 Bất biến bắt buộc (phải có test)
- Không có hai xe máy tính nào chồng lên nhau (khoảng cách đầu–đuôi trong cùng làn > 0,
  OBB không giao nhau tại ngã tư) trong suốt mô phỏng 10 phút với 30 xe, nhiều seed ngẫu nhiên.
- Không có xe nào đứng yên quá 60 giây khi đèn xanh (không deadlock).
- Kết quả mô phỏng giống hệt nhau với cùng seed (deterministic, dùng PRNG có seed).

## 7. Động học xe container có rơ moóc
- Đầu kéo: mô hình xe đạp động học (kinematic bicycle) với chiều dài cơ sở L_c,
  góc lái δ có giới hạn và tốc độ đánh lái có giới hạn.
  dθ_c/dt = v / L_c * tan(δ)
- Rơ moóc nối tại chốt kéo (khoảng trên trục sau đầu kéo), chiều dài tới trục rơ moóc L_t:
  dθ_t/dt = v / L_t * sin(θ_c - θ_t)
- Vị trí rơ moóc suy từ chốt kéo và θ_t. Giới hạn góc gập tối đa giữa đầu kéo và rơ moóc.
- Ở chế độ tự lái: bám lộ trình bằng thuật toán pure pursuit trên đường cong định sẵn.
- Có test: khi rẽ phải 90°, điểm giữa trục sau rơ moóc phải đi vào phía trong cua
  nhiều hơn đầu xe một khoảng dương (off-tracking > 0).

## 8. Kịch bản xen vào giao thông tự do
- Giao thông nền chạy theo mục 6 để tạo cảm giác đông đúc.
- Hệ thống kịch bản (scenario) kích hoạt theo điều kiện vị trí/trạng thái, ví dụ:
  + Vai container: khi còn cách ngã tư ~50 m và người chơi bật xi nhan phải
    (hoặc lộ trình tự lái sắp rẽ phải) → điều một xe máy chạy song song bên hông phải.
  + Vai xe máy: một xe container xuất hiện ở làn bên trái, bật xi nhan phải chuẩn bị rẽ.
- Xe trong kịch bản VẪN tuân thủ luật làn, IDM và ô giữ chỗ, không được xuyên qua xe khác.
- Mỗi lượt chơi bảo đảm có ít nhất 2–3 tình huống điểm mù.
- Kịch bản khai báo bằng dữ liệu (JSON/TS), không viết cứng trong component,
  để sau này thêm tình huống mới không cần sửa engine.

## 9. Chấm điểm, phản hồi và căn cứ pháp lý
9.1 Mã lỗi và sự kiện (ghi kèm thời điểm t giây)
- Vai xe máy: IN_BLIND_ZONE (tính số giây nằm trong vùng tài xế xe lớn không thấy,
  dùng isVisibleToDriver), LANE_CHANGE_NO_SIGNAL, LANE_CHANGE_UNSAFE, COLLISION, RED_LIGHT.
- Vai container: MOTORBIKE_SPOTTED (điểm cộng), MOTORBIKE_MISSED, TURN_WITH_BIKE_RIGHT,
  HARSH_STEERING, COLLISION, RED_LIGHT.
- Điểm lượt 0–100 tính bằng hàm thuần trong src/game/logic/scoring.ts, có unit test.
  Server (submit-score) vẫn kiểm tra giới hạn như hiện tại.

9.2 CĂN CỨ PHÁP LÝ – BẮT BUỘC, KHÔNG ĐƯỢC BỊA
- Mọi câu giải thích lỗi hiển thị cho học sinh lấy từ file dữ liệu src/content/feedback.json.
  Mỗi mục có trường basis bắt buộc:
  { type: 'law'|'official_advice'|'safety_skill', document, article, clause,
    excerpt, url, checked_date, reviewer }
- type 'law' bắt buộc có document + article. type 'official_advice' bắt buộc có cơ quan
  ban hành + url. type 'safety_skill' KHÔNG được dùng chữ "luật", "quy định", "bị phạt".
- TUYỆT ĐỐI KHÔNG tự viết số điều, khoản, mức phạt từ trí nhớ. Chỉ dùng đoạn văn bản
  tôi cung cấp. Với lỗi chưa có căn cứ, để basis = null và text = "TODO: CẦN CĂN CỨ".
- Viết script scripts/check_content_basis.(ts|py) chạy trong bước build:
  có mục thiếu basis, mục 'law' thiếu điều, mục 'safety_skill' có chữ "luật/phạt",
  hoặc còn chữ "TODO" → build THẤT BẠI.
- Không đưa mức phạt tiền vào game.
- Gợi ý ánh xạ để tôi kiểm tra và điền căn cứ (KHÔNG tự điền nội dung luật):
  + LANE_CHANGE_NO_SIGNAL, LANE_CHANGE_UNSAFE → quy định về sử dụng làn đường
    (Luật Trật tự, an toàn giao thông đường bộ 2024, Điều 13 – tôi sẽ dán trích đoạn).
  + RED_LIGHT → quy định chấp hành báo hiệu đường bộ (tôi sẽ dán trích đoạn).
  + IN_BLIND_ZONE, TURN_WITH_BIKE_RIGHT → khuyến cáo của Cục CSGT hoặc safety_skill.
- Màn kết quả hiện dòng nhỏ "Căn cứ: …" dưới mỗi lỗi có type 'law' hoặc 'official_advice'.

9.3 Màn kết quả
- Điểm, số sao, danh sách lỗi kèm giải thích thân thiện (ngôi "bạn", không chê bai).
- PHÁT LẠI KHOẢNH KHẮC NGUY HIỂM NHẤT nhìn từ trên cao, có bật lớp hiển thị vùng tài xế
  không thấy (tính từ isVisibleToDriver). Ghi lại trạng thái mô phỏng 10 lần/giây vào
  ring buffer khoảng 20 giây gần nhất để phát lại bằng nội suy.
  Thiết kế module ghi/phát lại tách riêng để sau này dùng cho màn hình live.
- Nút: Chơi lại · Đổi vai · Bài học liên quan.

## 10. Hiệu năng & khả năng tiếp cận
- Mục tiêu: >= 30 FPS trên điện thoại tầm trung, draw calls <= 150.
- 3 bậc chất lượng (thấp/vừa/cao): số xe, độ phân giải gương, tần suất cập nhật gương,
  bóng đổ, dpr. Tự hạ bậc nếu FPS trung bình < 25 trong 3 giây.
- Không có WebGL → hiện chế độ dự phòng (ảnh/video tĩnh + nội dung chữ).
- Tôn trọng prefers-reduced-motion: giảm rung camera, tắt hiệu ứng nhấp nháy.
- Màn hình chọn vai có hướng dẫn điều khiển bằng hình, gợi ý xoay ngang điện thoại
  nhưng KHÔNG bắt buộc.
- Model và hình học tạo một lần, dùng chung; dispose khi rời màn. Lazy-load cả chế độ lái.

## 11. Tích hợp với hệ thống hiện có
- Thêm các màn vào bảng levels (migration mới, kèm min/max duration, max_score,
  par_time_sec nếu đã có). In ra SQL tôi chạy.
- Bắt đầu lượt gọi start_session; kết thúc gọi submit-score với score và mistakes
  (mã lỗi + t). Chơi thử khi chưa đăng nhập thì không gọi API.
- Route gợi ý: /choi/lai-xe (chọn vai) → /choi/lai-xe/xe-may, /choi/lai-xe/container.
- Không làm thay đổi hành vi trang /chuyen-de/diem-mu đang chạy.
  Kiểm tra lại trang đó sau mỗi giai đoạn có sửa file truck.

## 12. Giai đoạn và tiêu chí nghiệm thu
GĐ1 – Đường thẳng 3 làn + giao thông tự chạy (NỀN MÓNG, làm chắc nhất)
  Nghiệm thu: test bất biến 6.8 đạt; trang demo xem từ trên cao, 30 xe chạy 10 phút
  không chồng nhau; có thanh trượt mật độ xe và seed.
GĐ2 – Ngã tư có đèn + ô giữ chỗ
  Nghiệm thu: test không chồng xe tại ngã tư và không deadlock đạt với nhiều seed.
GĐ3 – Vai xe máy: cockpit góc nhìn thứ nhất + 2 gương thời gian thực + chuyển làn từng bước
  Nghiệm thu: gương hiển thị đúng chiều (lật ngang), xe sau tiến lại thấy to dần;
  >= 30 FPS trên điện thoại tầm trung ở bậc "vừa".
GĐ4 – Vai container: cabin, cột A, 3 gương, động học rơ moóc, chế độ tự lái
  Nghiệm thu: test off-tracking đạt; xe máy sát đầu xe khuất khỏi tầm nhìn tài xế
  (isVisibleToDriver trả false) mà không cần vẽ tay vùng mù.
GĐ5 – Kịch bản điểm mù, chấm điểm, căn cứ pháp lý, màn kết quả có phát lại
  Nghiệm thu: mỗi lượt có >= 2 tình huống điểm mù; check_content_basis chạy trong build;
  phát lại đúng khoảnh khắc nguy hiểm nhất.
GĐ6 – Tối ưu điện thoại, bậc chất lượng, chế độ dự phòng
  Nghiệm thu: chạy scripts/check_assets.py và scripts/security_scan.py không còn lỗi HIGH;
  ghi lại FPS đo được trên ít nhất 1 điện thoại thật.

## 13. Báo cáo sau mỗi giai đoạn
- Danh sách file đã tạo/sửa và lý do.
- Lệnh chạy thử, lệnh chạy test, đường dẫn trang demo.
- Kết quả test (đạt/không đạt) theo tiêu chí nghiệm thu.
- Những điểm cần tôi quyết định hoặc cần tôi cung cấp (ví dụ trích đoạn văn bản luật).
- Rủi ro còn lại và đề xuất cho giai đoạn sau.