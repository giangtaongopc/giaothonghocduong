# Nhiệm vụ: NÂNG CẤP "MÔ PHỎNG SÁT HẠCH THỰC HÀNH LÁI XE TRONG HÌNH – HẠNG A1 (SA HÌNH)"
# Trang hiện có: /sa-hinh-a1 – làm lại điều khiển, camera, quy trình thi, intro, hiệu năng 3D

Nếu có skill edu-game-web: đọc SKILL.md và references/ trước khi bắt đầu.

==================================================================================
## 0. CÁCH LÀM VIỆC (BẮT BUỘC)
==================================================================================
- Làm TỪNG GIAI ĐOẠN theo mục 12. Hết mỗi giai đoạn: DỪNG, báo cáo theo mục 13, chờ tôi duyệt.
  Mỗi giai đoạn một nhánh git riêng.
- Đọc code hiện có của /sa-hinh-a1 trước. GIỮ NGUYÊN và tái sử dụng những gì đã đúng:
  chấm điểm theo Thông tư 108/2026/TT-BCA (Phụ lục I, mục B.III), hai loại điểm (điểm sát hạch +
  điểm kỹ năng), lớp điều khiển chung (cảm ứng / bàn phím F-J / tay cầm game), phát hiện lái một tay,
  phát lại thao tác ở server, xếp hạng. Chỉ thay những phần nêu trong nhiệm vụ này.
- KHÔNG dùng engine vật lý (Rapier, cannon, ecctrl) cho xe hai bánh: khó giữ thăng bằng, không tất định,
  không chạy lại được ở server. Dùng mô hình chuyển động tự viết (mục 2).
- Thiếu thông tin hoặc mâu thuẫn với Thông tư: DỪNG hỏi tôi.
- Còn mở: cụm "tiến qua nửa hình số 3" trong mục 1.1 Phụ lục I – chưa rõ nghĩa, KHÔNG tự diễn giải.

Tên hiển thị trên website: "Mô phỏng sát hạch thực hành lái xe trong hình – hạng A1 (sa hình)".
Luôn có dòng: "Đây là mô phỏng để hiểu bài thi và luật. Kỹ năng thật phải được đào tạo trên xe thật,
có người hướng dẫn, đúng độ tuổi được phép." và "Hình sân mô phỏng gần đúng".

Tham khảo (đọc cách làm; nếu chép code thì kiểm tra giấy phép và ghi CREDITS.md):
- github.com/petegordon/tandemonium – điều khiển nghiêng trên điện thoại (thông số riêng Android/iOS,
  làm mượt, vùng chết, giảm chấn), công thức rẽ theo độ nghiêng × tốc độ, file cấu hình thông số duy nhất.
- github.com/littlemyx/downhillmtb (DESCENT) – kiến trúc: bước mô phỏng cố định, máy trạng thái lượt chơi,
  điểm kiểm tra, bóng ma phát lại. KHÔNG học phần đồ hoạ (quá nặng).

==================================================================================
## 1. VẤN ĐỀ HIỆN TẠI CẦN GIẢI QUYẾT
==================================================================================
1) Điều khiển khó canh vạch, không tạo cảm giác đang thi.
2) Tải 3D nặng.
3) Hình số 8 vẽ chưa mượt; xe và người lái chưa hoàn chỉnh.
4) Chưa lên xe, chưa có hiệu lệnh đã nổ máy – sai quy trình thi.
5) Thiếu màn mở đầu cho người chơi biết sẽ đi qua đâu, chạy thế nào.

==================================================================================
## 2. MÔ HÌNH CHUYỂN ĐỘNG XE (TỰ VIẾT, TẤT ĐỊNH)
==================================================================================
- Hàm thuần TypeScript, bước cố định 1/60 s (fixed timestep + accumulator), không phụ thuộc React/DOM,
  chạy được ở trình duyệt và Edge Function (Deno) để server chạy lại. Không Math.random (nếu cần, PRNG có seed).
- Trạng thái: vị trí, hướng, tốc độ, góc lái, độ nghiêng (lean), vận tốc nghiêng, mức ga, trạng thái thăng bằng.
- Rẽ theo kiểu xe hai bánh: lệnh lái → độ nghiêng mục tiêu; hướng xe đổi theo
  độ nghiêng × tốc độ × hệ số rẽ; có giảm chấn chống lắc.
- Lái MƯỢT: lệnh lái tăng/giảm dần (không bật/tắt); thả ra thì tay lái TỰ TRẢ VỀ từ từ;
  ĐỘ NHẠY GIẢM THEO TỐC ĐỘ (chậm cua gắt được, nhanh thì nhẹ lại).
- GA THEO NẤC (giống giữ ga đều khi thi): bấm tăng/giảm một nấc → xe giữ tốc độ nấc đó, không cần đè phím.
  Phanh vẫn tức thời. Giới hạn tốc độ tối đa trong sân ở mức chậm hợp sa hình (cấu hình được).
- THĂNG BẰNG: đi càng chậm càng chòng chành; đánh lái gắt khi chậm dễ mất thăng bằng → "chạm chân"
  (nhẹ) hoặc "đổ xe" (nặng), theo mức hỗ trợ ở mục 4.
- Toàn bộ thông số (hệ số rẽ, giảm chấn, độ nhạy, vùng chết, làm mượt, tốc độ tối đa, nấc ga,
  ngưỡng thăng bằng) nằm trong MỘT file cấu hình; thông số nghiêng điện thoại tách riêng Android/iOS.
- Ở chế độ thử nghiệm: bảng chỉnh thông số trực tiếp bằng leva (chỉ bật khi ?dev=1, không đưa vào bản chính thức).

==================================================================================
## 3. CAMERA & HỖ TRỢ CANH VẠCH
==================================================================================
- Camera mặc định "nhìn như người lái": cao hơn, gần hơn, chúc xuống mặt đường phía trước;
  tự NHÌN TRƯỚC vào khúc cua sắp tới (theo lộ trình). Bám theo mượt bằng maath (easing.damp).
- Phím/nút đổi góc nhìn: sau lưng · từ trên cao (2D) · góc người lái.
- BÁO GẦN VẠCH: bánh xe tới gần vạch → mép vạch sáng dần + tiếng "bíp" nhanh dần (như cảm biến lùi);
  hai thanh khoảng cách trái/phải ở góc màn hình (còn bao nhiêu cm); Android rung nhẹ.
- ĐƯỜNG DỰ ĐOÁN: vệt mờ trước bánh xe cho biết với góc lái hiện tại xe sẽ đi tới đâu (mô phỏng trước ~1,5 s).
- VỆT ĐƯỜNG LÝ TƯỞNG: vệt màu chỉ đường đi chuẩn (chỉ ở mức Làm quen).

==================================================================================
## 4. BA MỨC HỖ TRỢ + BÀI TẬP LÀM QUEN
==================================================================================
| Mức        | Thăng bằng       | Ga       | Đường dự đoán | Vệt lý tưởng | Báo gần vạch |
| Làm quen   | tự giữ hoàn toàn | tự động  | có            | có           | có           |
| Luyện tập  | hỗ trợ một phần  | theo nấc | có            | không        | có           |
| Thi thật   | không hỗ trợ     | theo nấc | không         | không        | không        |
- Xếp hạng và giải đấu CHỈ tính mức Thi thật. Lưu mức hỗ trợ vào mỗi lượt.
- BÀI TẬP LÀM QUEN (~30 giây mỗi bài, qua bài trước mở bài sau): đi thẳng giữa hai vạch →
  chạy một vòng tròn → hình số 8 chậm → cả bài.

==================================================================================
## 5. SÂN THI DỰNG BẰNG TOÁN (MỘT NGUỒN DỮ LIỆU DUY NHẤT)
==================================================================================
- Định nghĩa sân trong file cấu hình (đơn vị mét): hình số 8 dựng từ hai đường tròn tiếp xúc,
  đường thẳng, vạch cản, đường gồ ghề, cửa vào/ra, vạch xuất phát, các điểm bật/tắt xi nhan.
- Lộ trình chuẩn là MỘT đường cong (CatmullRomCurve3/EllipseCurve, chia vài trăm điểm). Dùng CHUNG cho:
  vạch sơn, vùng kiểm tra chạm vạch, cổng kiểm tra trình tự, vệt lý tưởng, đường bay camera intro,
  bản đồ nhỏ, bóng ma. Sửa cấu hình là mọi thứ đổi theo.
- Vạch sơn là dải liền (Line của drei hoặc mesh dải), đặt cao hơn mặt sân một chút + polygonOffset
  để không nhấp nháy; bật khử răng cưa.
- Không dùng file model cho sân; chỉ hình khối đơn giản, vật liệu nhẹ.

==================================================================================
## 6. QUY TRÌNH THI – MÁY TRẠNG THÁI
==================================================================================
Các bước nối tiếp, bước trước xong mới sang bước sau. Xe TẮT MÁY, không tiếng động cơ tới bước 4.
1) GỌI THÍ SINH: loa "Mời thí sinh [biệt danh], số báo danh [số], vào xe số [số]".
2) TRANG BỊ: đội mũ bảo hiểm, cài quai (kéo thả). Thiếu → không cho đi tiếp; cố xuất phát → đình chỉ (4.2).
3) LÊN XE & KIỂM TRA XE: camera chuyển lên xe; gạt chân chống; CHỈNH GƯƠNG (bỏ qua → −5, mục 3.1).
4) NỔ MÁY: bấm nổ máy, lúc này mới có tiếng động cơ.
5) QUAN SÁT: ngoái đầu trái và phải (camera quay ra sau, thấy vùng điểm mù); thiếu → đình chỉ (4.1).
6) BẬT XI NHAN TRÁI, CHỜ HIỆU LỆNH.
7) HIỆU LỆNH: loa "Bắt đầu" + tiếng chuông → tắt xi nhan trái → xuất phát, đồng hồ 3 phút chạy.
8) TRONG LÚC THI: lỗi trừ điểm → tiếng "tít" của máy chấm điểm, điểm góc màn hình giảm, xe chạy tiếp.
   LỖI ĐÌNH CHỈ → dừng bài ngay, loa "Kết thúc bài thi", hiện phiếu kết quả kèm lý do. (Phương án (b).)
9) KẾT THÚC: về đích → loa đọc kết quả (Đạt/Không đạt) → PHIẾU KẾT QUẢ MÔ PHỎNG: điểm sát hạch,
   điểm kỹ năng, từng lỗi + thời điểm + căn cứ Thông tư, phát lại từ trên tại mỗi lỗi.
- Có nút "Bỏ qua" cho bước 1 và intro từ lượt thứ hai (các bước 2–7 KHÔNG bỏ qua được ở mức Thi thật).
- Âm thanh, giọng loa: tự làm hoặc có giấy phép rõ ràng, ghi CREDITS.md.

==================================================================================
## 7. MÀN MỞ ĐẦU BAY TOÀN CẢNH (~18 GIÂY, BỎ QUA ĐƯỢC)
==================================================================================
- 0–3 s: camera bay cao nhìn toàn sân, tiêu đề "Bài sát hạch số 1 – Hạng A1".
- 3–15 s: camera hạ thấp, bay DỌC LỘ TRÌNH CHUẨN (mục 5), một vệt sáng vàng chạy trước;
  tới hình nào hiện tên hình đó (1 · Hình số 8 → 2 · Đường thẳng → 3 · Vạch cản → 4 · Gồ ghề);
  tới điểm bật/tắt xi nhan hiện biểu tượng xi nhan đúng vị trí.
- Lời dẫn (chữ + giọng đọc) bám nguyên văn trình tự trong Thông tư.
- 15–18 s: vòng về sau xe ở vạch xuất phát, "Thí sinh chuẩn bị" → vào bước 1 của mục 6.
- Làm bằng đường cong lộ trình + nội suy camera. Theatre.js (@theatre/r3f) CHỈ dùng nếu cần chỉnh cảnh
  bằng tay; không để Theatre làm nặng bản chính thức.
- Trong lúc intro và các bước trang bị: TẢI NGẦM model xe, âm thanh (mục 9).

==================================================================================
## 8. XE & NGƯỜI LÁI
==================================================================================
- Model xe máy low-poly có giấy phép miễn phí hoặc dựng trong Blender; nén Draco/Meshopt, ≤ 1 MB.
- Bánh xe quay theo tốc độ; ĐÈN XI NHAN NHẤP NHÁY THẬT; đèn phanh sáng khi phanh.
- Người lái ngồi trên xe, đội mũ (màu mũ khớp bước trang bị), tay trên tay lái.
- XE NGHIÊNG KHI VÀO CUA theo độ nghiêng của mô hình chuyển động.
- Chạm chân: chân người lái chạm đất hiện rõ; đổ xe: hoạt cảnh nhẹ, không bạo lực.

==================================================================================
## 9. HIỆU NĂNG
==================================================================================
- Đo và báo kích thước bundle trang /sa-hinh-a1 trước và sau; lazy-load toàn bộ chế độ.
- Thanh tải thật (useProgress) – chỉ hiện nếu chưa tải xong khi intro kết thúc.
- PerformanceMonitor + AdaptiveDpr: tự hạ chất lượng khi FPS thấp (tắt bóng, giảm dpr).
- CHẾ ĐỘ NHẸ: tắt bóng đổ, giảm chi tiết; hoặc chuyển góc nhìn 2D từ trên xuống. Tự đề xuất khi máy yếu.
- Mục tiêu: ≥ 50 FPS trên máy phòng tin học cấu hình thấp (1366×768) và điện thoại tầm trung;
  vào được bước 1 trong ≤ 5 giây trên 4G.

==================================================================================
## 10. SỐ LIỆU THỬ NGHIỆM (ẨN DANH)
==================================================================================
- Mỗi lượt lưu: mức hỗ trợ, thiết bị, số lần chạm vạch, số lần chạm chân, số cảnh báo lái một tay,
  độ lệch trung bình khỏi đường lý tưởng, thời gian, FPS trung bình.
- Trang thống kê admin: so sánh trước/sau khi chỉnh thông số; xuất Excel.

==================================================================================
## 11. GIỮ NGUYÊN TỪ PHIÊN BẢN TRƯỚC
==================================================================================
- Điều khiển "điện thoại là ghi đông" (hai ngón cái giữ tay nắm, nghiêng để lái, hiệu chỉnh, xin quyền iOS),
  bàn phím F/J, tay cầm game, kiểm tra lái một tay, màn kiểm tra bàn phím.
- Chấm điểm sát hạch theo Thông tư, điểm kỹ năng, thứ tự xếp hạng, thử thách phụ (đi chậm, dừng chính xác),
  phát lại thao tác ở server, bóng ma, giới hạn lượt xếp hạng mỗi ngày.
- Nếu thay mô hình chuyển động làm lệch kết quả các lượt cũ: tăng phiên bản engine, lượt cũ chạy lại bằng engine cũ.

==================================================================================
## 12. GIAI ĐOẠN & NGHIỆM THU
==================================================================================
GĐ1 – CẢM GIÁC LÁI (ưu tiên số 1)
- Mô hình chuyển động mới (mục 2), camera + hỗ trợ canh vạch (mục 3), 3 mức hỗ trợ + bài tập (mục 4),
  sân dựng bằng toán (mục 5), số liệu thử nghiệm (mục 10).
- Nghiệm thu: tôi cho 5–10 học sinh thử (điện thoại + 1 máy phòng tin học). Ở mức Luyện tập, đa số
  hoàn thành hình số 8 không đổ xe sau ≤ 3 lượt; số lần chạm vạch trung bình giảm rõ so với bản hiện tại.
  CHỈ sang GĐ2 khi tôi duyệt.

GĐ2 – QUY TRÌNH THI + INTRO
- Máy trạng thái mục 6, màn mở đầu mục 7, phiếu kết quả.
- Nghiệm thu: không thể có tiếng động cơ trước bước nổ máy; thiếu ngoái đầu → đình chỉ; lỗi đình chỉ dừng bài ngay;
  test tự động cho từng bước chuyển trạng thái.

GĐ3 – XE, NGƯỜI LÁI, HIỆU NĂNG
- Mục 8 và mục 9.
- Nghiệm thu: đạt mục tiêu FPS và thời gian tải; báo kích thước bundle trước/sau.

==================================================================================
## 13. BÁO CÁO SAU MỖI GIAI ĐOẠN
==================================================================================
- File đã tạo/sửa, lệnh chạy, link thử (cả trên điện thoại).
- Kết quả theo tiêu chí nghiệm thu; số liệu đo (FPS, kích thước bundle, thời gian tải, số liệu thử nghiệm).
- Bảng thông số đang dùng (file cấu hình) để tôi chỉnh khi thử với học sinh.
- Những điểm cần tôi quyết định; rủi ro còn lại.