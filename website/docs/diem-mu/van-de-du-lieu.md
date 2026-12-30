# Thoát Điểm Mù – vấn đề dữ liệu cần chủ dự án xem

Ghi lại chỗ dữ liệu ngân hàng tình huống có vấn đề. Code **không** sửa nội dung tệp ngân hàng; chủ dự án quyết định rồi gửi bản mới.

## 14/12/2026

1. ~~Chưa có V4.2~~ – đã nạp 14/12 (101 tình huống, 26 nhóm, 0 lỗi).
2. **Cột ảnh trong Excel V4.0 (sheet `04 Anh Video`) là link tìm kiếm Google Images, không phải tệp ảnh.** V4.2 có trường
   `anh` (url null) – web bỏ qua trường này; ảnh quản lý trong database (migration 082, `/admin/thoat-diem-mu`), nhiều ảnh mỗi tình huống.
3. Kiểm tra V4.1 (101 tình huống): id, core_id không trùng; mọi mã thao tác có trong từ điển; không mã nào vừa đúng vừa sai;
   mọi tình huống có ít nhất một mã sai. Không phát hiện lỗi cấu trúc. Mã BM nhảy số (1…128) do đã gộp trùng – không phải lỗi.
4. Vai chơi lệch: XE_MAY 63, O_TO 16, DI_BO 10, QUAN_SAT 9, XE_DAP 2, XE_LON 1 (chủ dự án chốt 14/12: chưa bổ sung XE_LON).

## 17/12/2026 – mô phỏng nhóm 2 (BM006–BM010, Phương tiện lùi xe)

Dữ liệu cảnh chép từ `nganhangthoatdiemmu/Sinh Tinh Huong Auto/scenes.json` bằng `npm run diem-mu:scenes`
(`website/scripts/gen_diem_mu_scenes.ts`). Các bản vá ghi trong script, tệp ngân hàng giữ nguyên:

1. **BM006 – ĐÃ BỎ khỏi web** (chủ dự án quyết định 17/12/2026): tình huống "xe máy chen sau ô tô đang lùi" không hợp lý – ngân hàng đặt ô đỗ vuông góc dính liền lòng đường và cho ô tô chạy tiến; dựng lại 2 lần (bãi đỗ sau vỉa hè, đi bên phải) chủ dự án vẫn thấy sai logic. Tệp ngân hàng giữ nguyên; web bỏ qua qua `website/src/diemMu/daBo.ts`. Nhóm 2 còn BM007–BM010. Database có thể còn ảnh / bối cảnh của BM006 – không hiện ra đâu, chủ dự án tự xoá nếu muốn.
2. **Biển dừng, đỗ xe** (chủ dự án yêu cầu 17/12): I.408 "Nơi đỗ xe" ở BM001, BM002, BM004, BM009; P.130
   "Cấm dừng xe và đỗ xe" ở BM003 (Luật 36/2024 Điều 18 khoản 4 điểm h) và BM005 (điểm b). BM007, BM008, BM010 (sân
   nhà, hẻm, cổng nhà) không đặt biển đường bộ. I.408 thêm vào `signs/qcvn41.ts` từ chữ OCR trang 132 – chờ thầy cô đối chiếu ảnh trang.
3. **BM008 – dựng lại quỹ đạo xe tải** (chủ dự án 17/12: "lùi góc hẹp, leo lề – bị phạt"): quỹ đạo ngân hàng quay gắt
   (bán kính ≈ 4,7 m), đuôi/hông thùng cắt qua góc vỉa hè ở 34 thời điểm; người đi bộ ở "Nên làm" đứng mãi không đi.
   Web dựng lại: xe tải lùi trong làn phải, vòng cung bán kính 6 m vào giữa hẻm, thân xe luôn cách mép vỉa hè ≥ 0,5 m,
   lùi ≈ 4 km/h; Đừng làm va chạm ở miệng hẻm (tính từ hình học); Nên làm người đi bộ chờ xe vào hẳn hẻm rồi đi tiếp.
   Bán kính 6 m là số giả định gần bán kính quay nhỏ nhất của xe tải nhỏ, chưa đối chiếu catalogue. Ngân hàng nên cập nhật
   `scenes.json` BM008 cho khớp.
4. Mã biển W.207, W.203 (BM003, BM005) thiếu chữ cái phụ (a/b/c…) theo QCVN 41:2024 → web vẽ hình đơn giản, chưa vẽ đúng mặt biển.
5. **BM007 "Nên làm" – dựng lại** (chủ dự án 17/12: "đứng yên chờ chết hả? tài xế không xuống kiểm tra?"): dữ liệu ngân hàng
   chỉ cho xe đứng yên 16 s, trẻ vẫn ngồi trong vùng khuất – trái với chính lời kể của ngân hàng ("Tài xế đi một vòng quanh
   xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm"). Web dựng lại theo lời kể: tài xế xuống xe (1,0 s), đi dọc hông trái
   ra sau đuôi, thấy trẻ (3,6 s), dắt trẻ vòng hông xe vào nhà (trẻ vào nhà 15,6 s), lên xe (16,6 s), lùi chậm ≈ 4 km/h
   từ 17,0 s, không va chạm. Ngân hàng nên cập nhật `scenes.json` BM007 phương án right cho khớp (thêm người tài xế).
   Trường mới của dữ liệu cảnh (bản vá web): `hien` (khoảng thời gian một người xuất hiện), `taiXeCua` (tài xế đã xuống xe).

## 17/12/2026 – mô phỏng nhóm 3 (BM011, BM012, BM013, BM015, Phía trước đầu xe)

Ngân hàng không có BM014 trong nhóm này (CORE-014 mang mã BM015). Quỹ đạo `scenes.json` của nhóm sai hình học nên web
dựng lại theo lời kể (story) của chính ngân hàng – `website/scripts/diem-mu-canh/nhom3.ts`, chạy `npm run diem-mu:scenes`.
Tốc độ, gia tốc (xe tải 1 m/s², ô tô phanh 7 m/s²), thời gian phản xạ 0,75 s là **số giả định** để dựng hình, chưa đối
chiếu tài liệu. Ngân hàng nên cập nhật `scenes.json` 4 tình huống này cho khớp.

1. **BM011** – ngân hàng cho xe máy đi từ phía sau và dừng ở x = −16,15, nằm **bên trong** thân xe tải (thân xe −17,65…−10,15):
   thực chất là đâm vào đuôi xe, không phải "chen sát đầu xe"; xe tải đi làn ngoài cùng bên phải; đèn tín hiệu chỉ là cột
   tĩnh + chữ "Đèn đỏ đến giây 5". Dựng lại lần 2 theo chủ dự án (17/12): **xe lớn đi làn trái, xe máy đi làn phải**; đèn
   tín hiệu đổi màu thật (đỏ → xanh lúc 9,5 s, trường `den` của dữ liệu cảnh, vẽ cả 3D và 2D); xe tải đi thẳng, dừng chờ đèn
   cách vạch dừng 2 m. Đừng làm: xe máy muốn rẽ trái, đi làn phải lên rồi len sang đứng ngay trước cản xe tải; đèn xanh,
   xe máy nhích lên ngoặt trái (sẽ phải nhường ô tô đi thẳng ngược chiều) – vẫn trước đầu xe tải; xe tải lăn bánh → va chạm
   6 km/h. Nên làm: xe máy dừng ở làn phải sau vạch, chếch trước bên phải đầu xe (ngoài vùng khuất), chờ xe tải đi thẳng
   qua giao lộ và ô tô ngược chiều đi qua rồi mới rẽ trái. Phương án "xe tải rẽ phải ôm cua, xe máy đi thẳng" chủ dự án
   cũng nêu – thuộc điểm mù hông (nhóm 4), chưa dựng ở đây.
2. **BM012** – ngân hàng cho học sinh đi xuyên thân xe buýt (x = 6,8 nằm giữa xe buýt) và xuất hiện trước khi xe buýt dừng.
   Web: xe buýt vào bến, dừng hẳn 5,5 s; học sinh xuống ở cửa trước 6,3 s; Đừng làm: vòng ra trước đầu xe buýt (cách cản
   ≈ 1 m) sang đường, ô tô làn trái (≈ 32 km/h) thấy em khi em ló khỏi hông xe buýt, phanh nhưng va chạm 21 km/h. Nên làm:
   em đứng lùi trên hè, chờ xe buýt chạy đi và ô tô qua hẳn, sang hẳn vỉa hè bên kia. Mô hình xe buýt dùng chung (dài
   7,5 m) được kéo dài theo số của ngân hàng (11 m).
3. **BM013 "Nên làm"** – ngân hàng cho xe đứng yên 16 s, trẻ vẫn ngồi sát mũi xe (giống lỗi BM007). Web: tài xế từ cửa nhà
   đi dọc hông xe phía cửa lái, thấy trẻ (6,0 s), dắt trẻ vào nhà (16,7 s), lên xe (17,6 s), xe chạy chậm ≈ 5 km/h ra
   cổng, dừng trước vỉa hè. Đừng làm giữ nguyên.
4. **BM015** – ngân hàng cho va chạm (1,95 s) khi xe tải còn đang chạy tới chỗ dừng, rồi ghi "xuất phát" (4,2 s) mà xe không
   chạy. Web: xe tải đứng yên sát lề; người cúi nhặt đồ ở cách cản 1,4 m (trong vùng mù trước đầu xe); tài xế xuất phát 3,0 s
   → va chạm 6 km/h. Nên làm: người đứng trên hè, chờ xe tải đi hẳn rồi mới nhặt đồ. Xe tải chỉ "dừng" sát lề nên không
   đặt biển đỗ xe.
5. Máy quay "Toàn cảnh": xe cao từ 3 m (xe tải, xe buýt) giờ tính là vật che như nhà – không đặt máy sau đuôi xe tải khi
   người cần thấy đang ở trước đầu xe. Nhóm 1–2 không có xe nào cao từ 3 m nên góc máy không đổi.

## 18/12/2026 – mô phỏng nhóm 4 (BM016–BM020, Hai bên hông phương tiện)

Quỹ đạo `scenes.json` của nhóm dựng lại theo lời kể của ngân hàng bằng động học xe thật – `website/scripts/diem-mu-canh/nhom4.ts`
(trục sau đi theo đoạn thẳng + cung tròn, thân xe tiếp tuyến; rơ-moóc gập theo công thức dθ₂/ds = sin(θ₁ − θ₂)/d). Test kiểm
xe lớn không leo vỉa hè, "Đừng làm" va chạm đúng lúc ghi, "Nên làm" không chạm, đúng làn (xe lớn làn trái, xe máy làn phải).
**Số giả định** (chưa đối chiếu tài liệu): vị trí trục xe trong thân (đầu kéo: trục sau = chốt kéo; rơ-moóc dài 12,2 m, chốt →
trục rơ-moóc 10,7 m), bán kính rẽ (container 10 m, xe tải 8 m, ô tô 7 m), tốc độ, gia tốc, phản xạ 0,75 s, phanh xe máy 6 m/s².
Góc phố bo tròn bán kính 5–8 m (giả định).

1. **BM016** – container rẽ phải ôm cua; web thêm rơ-moóc gập theo đầu kéo (vùng khuất hông phải rơ-moóc). Đừng làm: xe đạp
   đi làn phải song song, đầu kéo cắt vào làn → va chạm ≈ 23 km/h. Nên làm: xe đạp giảm tốc, dừng sau đuôi rơ-moóc, chờ xe
   rẽ hẳn.
2. **BM017** – ô tô (người chơi) ở làn trái sắp rẽ phải, xe máy ở góc sau phải. Đừng làm: chuyển làn ngay → va chạm. Nên làm:
   giảm tốc, chờ xe máy vượt lên rồi mới chuyển làn và rẽ.
3. **BM018** – đường nông thôn theo chủ dự án (18/12, ảnh mẫu): mỗi chiều một làn 3,75 m + lề gia cố 1,25 m, cỏ + hàng
   cây hai bên, không vỉa hè; xe tải chạy sát tim đường, xe đạp trong làn cách hông xe tải ≈ 0,3 m và cách mép nhựa ≈ 1,6 m.
   Xe tải dừng ở miệng ngã tư (đầu xe nhú vào giao lộ) rồi rẽ phải bán kính 8,5 m; Đừng làm: xe đạp dừng ngang cabin → cabin
   quét vào khi xe rẽ (≈ 5 km/h). Nên làm: dừng sau đuôi xe 3 m, chờ thân xe rời đường chính. Số đo làn/lề là giả định.
4. **BM019** – đường phố mở rộng theo chủ dự án (18/12): mỗi chiều làn trái 3,5 m cho ô tô / xe buýt + làn phải 2,5 m cho xe
   máy (số giả định); xe buýt đi làn trái, tấp ngang qua làn xe máy vào bến, dừng cách bó vỉa 35 cm (vạch 9.2, biển I.434a,
   nhà chờ như BM012). Đừng làm: xe máy chạy sát lề lách hông phải →
   va chạm. Nên làm: giữ khoảng cách 8 m sau đuôi xe buýt, chờ xe buýt bật xi nhan trái ra khỏi bến.
5. **BM020** – dựng lại 18/12 theo chủ dự án (bản trước sai logic: đường có làn xe máy riêng mà xe máy đi thẳng thì không có
   lý do chen giữa hai xe). Đường đôi có dải phân cách, mỗi chiều 3 làn (2 làn ô tô + làn xe máy); ngã tư có đèn tín hiệu
   (tâm x = 30 – gần chỗ va chạm, mỗi hướng một cột bên phải trước vạch dừng, có vạch dừng 4 hướng; máy quay Toàn cảnh
   kéo cột đèn của hướng xe bạn vào khung khi cách ≤ 70 m). Bạn (xe máy) muốn RẼ TRÁI ở ngã tư nên
   cần sang làn 1. Xe tải làn 1 đi thẳng qua vạch lúc đèn xanh; xe ở làn 2 là ô tô con 4 chỗ (chủ dự án yêu cầu) xi nhan
   trái nhập vào làn 1 để rẽ trái. Đèn hướng mình: xanh → vàng (9,5 s) → đỏ 9 s → xanh lại (trường mới `xanhLai`); đường
   ngang ngược pha. Đừng làm: tăng tốc chạy trên vạch giữa làn 1 – làn 2 để vượt lên, lọt vào khe giữa đuôi xe tải và hông
   trái ô tô (điểm mù gương trái), ô tô nhập làn → va chạm 40 km/h. Nên làm: giảm tốc ở làn xe máy, chờ ô tô nhập làn xong,
   xi nhan trái chuyển dần sang làn 1 phía sau; ô tô dừng đèn đỏ, xe máy dừng sau 2 m; đèn xanh ô tô rẽ trái, xe máy rẽ trái
   theo sau. Tên tình huống ngân hàng vẫn là "kẹp giữa hai xe lớn" – nay là xe tải + ô tô con, cần chủ dự án/ngân hàng đối
   chiếu lại tên. Chu kỳ đèn là số giả định.
6. Sự kiện mới `xi_nhan` (chữ "… bật xi nhan trái/phải") thay sự kiện "phát hiện" không có đối tượng của ngân hàng.

## 18/12/2026 – mô phỏng nhóm 5 (BM021, BM022, BM025, Giao lộ và đường hẻm)

Ngân hàng V4.3 nhóm 5 chỉ có 3 tình huống (không có BM023, BM024). Dựng lại ở `website/scripts/diem-mu-canh/nhom5.ts`: xe đi
theo đường trục sau; **tầm nhìn tính bằng đường ngắm** từ mắt người lái tới thân xe kia, bị nhà / tường rào / thân xe cao hơn
tầm mắt chắn thì chưa thấy; thấy → phản xạ 0,75 s → phanh; va chạm tìm bằng chồng lấn thân xe. Luật đối chiếu nguyên văn
`Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt` (Điều 15 khoản 2, 3; Điều 22 khoản 1, 2). Test: không xe nào leo vỉa hè
hay xuyên nhà/tường, va chạm đúng lúc ghi, hai bên chỉ thấy nhau < 1,5 s trước va chạm, Nên làm không chạm.
**Số giả định**: bề rộng làn/hẻm/vỉa hè, chiều cao nhà (6–9,5 m) và tường rào (2,8 m), tốc độ, gia tốc, phản xạ 0,75 s, phanh
(xe máy 5–6 m/s², ô tô 7 m/s²), vị trí mắt người lái trong xe, ngưỡng "thấy" 40 m ở BM025.

1. **BM021** – hẻm bê tông 4 m ra đường phố hai làn 3,75 m (vỉa hè 3 m), nhà ống 2–3 tầng xây sát mép vỉa hè và sát mép hẻm.
   Ngân hàng đặt biển W.207 ở miệng hẻm; chính ngân hàng ghi "không mặc định mọi hẻm đều có biển" nên web **không đặt biển**.
   Xe máy đi nửa phải hẻm (x = 0,6 m, ngoài mái hiên nhà hai bên), rẽ trái sang làn phía bắc. Đừng làm: 20 km/h ra luôn → thấy
   ô tô (40 km/h, đến từ bên trái) khi chỉ còn ≈ 1,3 s → va chạm ≈ 22 km/h. Nên làm (Điều 22 khoản 1 – hẻm là đường nhánh):
   giảm tốc, dừng hẳn khi đầu xe tới mặt tiền nhà (ô tô thứ nhất vụt qua ngay trước mặt), nhích 1,2 m/s tới sát mép đường, nhìn
   hai phía, thấy ô tô thứ hai (thêm vào – "xe trên trục chính có thể xuất hiện nhanh" theo ngân hàng) thì chờ nó qua rồi mới
   rẽ. Máy quay Toàn cảnh của cảnh này nhìn gần thẳng đứng (trường mới `camera.toanCanhDoc`): hẻm 4 m kẹp giữa nhà, nhìn xiên
   thì mái nhà che kín lòng hẻm. Truyện ngân hàng có "bấm còi" – web chưa có sự kiện còi nên không ghi.
2. **BM022** – ngã tư khu dân cư, hai đường cùng cấp (2 làn × 3 m, vỉa hè 1,5 m), tường rào 2,8 m chạy suốt dọc đường (ngân
   hàng chỉ dựng 25 m nên từ xa hai xe vẫn thấy nhau qua khoảng trống ngoài đầu tường). **Sửa logic luật**: ngân hàng cho ô
   tô đến từ BÊN TRÁI mà xe máy lại nhường – ngược Điều 22 khoản 2 ("nhường đường cho xe đi đến từ bên phải"); web cho ô tô
   đến từ bên phải. Biển W.205 ngân hàng cắm bên TRÁI chiều xe máy → web dùng W.205a đặt bên phải chiều đi của cả hai xe.
   Đừng làm: cả hai giữ ≈ 30 km/h → thấy nhau ≈ 1 s trước → va chạm ≈ 23 km/h. Nên làm: xe máy giảm tốc từ xa, dừng ở mép giao
   lộ (mắt đã qua góc rào), nhường ô tô qua hẳn rồi đi; ô tô cũng giảm còn ≈ 14 km/h khi tới gần (đầu Điều 22: tới gần nơi
   giao nhau phải quan sát, giảm tốc độ).
3. **BM025** – ngã tư không đèn: đường chính 2 làn mỗi chiều 3,5 m, đường ngang 1 làn mỗi chiều. Ngân hàng ghi sai lầm là
   "rẽ trái **theo xe trước** mà không kiểm tra làn xe đi thẳng bị che", giờ cao điểm dòng xe ngược chiều liên tục. Nên ô tô
   gầm cao chờ rẽ là xe **phía trước bạn, cùng chiều**, làn trái, đầu xe ở mép giao lộ; nó chờ vì dòng xe ngược chiều đi thẳng
   (ô tô làn trái, xe máy làn phải) chạy liên tục (Điều 15 khoản 3). Bạn đi làn phải, xi nhan, chuyển dần sang làn trái (Điều 15
   khoản 2), dừng sau ô tô 2 m – thân ô tô (cao 1,75 m > mắt người đi xe máy 1,4 m) che làn ngược chiều phía trước. Xe cuối của
   dòng qua, ô tô rẽ. Đừng làm: bám theo sau 0,6 s; giả định bạn chỉ nhìn sang làn đối diện khi mũi xe đã qua vạch giữa 0,5 m,
   xe đi thẳng cũng chỉ phản ứng khi bạn lấn sang phần đường của nó → va xe máy đi thẳng ≈ 28 km/h. Nên làm: không bám theo, lên
   mép giao lộ dừng nhìn lại, nhường hết xe đi thẳng rồi mới rẽ. Bản trước (đặt ô tô chờ rẽ ở phía ngược chiều) hiểu sai ngân
   hàng – chủ dự án góp ý 18/12.
4. Máy quay Toàn cảnh / Trên cao (`khungHinh`, áp cho mọi cảnh): khung rộng hơn trần 45 m (vật cản ở xa) thì tâm khung kéo về
   phía xe bạn – trước đây xe bạn có thể lọt ra sau lưng máy quay (gặp ở BM025; các cảnh đã duyệt BM001, BM002, BM003, BM004,
   BM005, BM017 đổi góc nhẹ ở đúng những lúc đó). BM004, BM005 (nhóm 1) xe bạn xuất phát ngoài khung cảnh nên ≈ 2 s đầu chưa
   hiện xe – lỗi có từ trước, chờ chủ dự án đồng ý áp `khungChuaXuatPhat` như nhóm 4.

## 19/12/2026 – mô phỏng nhóm 6 (BM027–BM030, Che khuất do xe buýt / xe đưa đón)

Dựng lại ở `website/scripts/diem-mu-canh/nhom6.ts` (dùng lại hàm tầm nhìn bằng đường ngắm của `nhom5.ts`; người đi bộ có
thân tròn bán kính 0,22–0,25 m, chỉ "được thấy" khi đã bước xuống lòng đường). Luật đối chiếu nguyên văn Luật 36/2024/QH15:
Điều 12 khoản 3 điểm e (khu vực có trường học), điểm h (tín hiệu xin đường của xe cùng chiều phía trước), điểm i (điểm dừng xe
có khách lên, xuống); Điều 13 khoản 2 (chuyển làn có tín hiệu, quan sát); Điều 14 khoản 2 (vượt bên trái); Điều 30 khoản 1
điểm b (người đi bộ qua đường nơi không có vạch: quan sát, chỉ qua khi an toàn). Biển I.434a (bến xe buýt), W.225 (trẻ em) lấy
từ thư viện QCVN 41 sẵn có.
**Số giả định**: đường phố 4 làn (mỗi chiều làn ô tô 3,5 m + làn xe máy 2,5 m, vỉa hè 3 m), kích thước xe buýt 11 × 2,5 m, xe
đưa đón 8 × 2,3 m, vị trí mắt tài xế, tốc độ đi bộ 1,1–1,4 m/s, tốc độ xe, phản xạ 0,75 s, phanh.

1. **BM027** (bạn là học sinh xuống xe buýt đưa đón) – xe dùng mẫu xe buýt có sẵn (`xe_buyt`, như BM028–BM030; loại `xe_dua_don` chưa có mô hình, chỉ vẽ hộp), dừng ở trạm (vạch 9.2 chữ M, biển I.434a, nhà chờ – như BM028); **mở đầu xe buýt chạy tới** ở làn ô tô, xi nhan phải, tấp vào trạm (cung bán kính 150 m – góc trước xe không quét lên vỉa hè), dừng hẳn 1,5 s em mới bước xuống cửa giữa; máy quay Toàn cảnh đi theo xe buýt tới lúc em xuống (trường mới `camera.theo`) rồi mới về bối cảnh; ô tô ngược chiều bắt đầu ngoài mép bản đồ, chỉ hiện khi vào đoạn đường; buổi sáng, đường phố trước trường (mặt cắt như BM028: mỗi chiều làn ô tô
   3,5 m + làn xe máy 2,5 m). **Trường ở bên kia đường** so với chỗ xe đưa đón dừng (xe chạy theo chiều đó nên dừng ở lề đối
   diện) – em phải sang đường để vào trường; cổng trường đối diện **vạch người đi bộ qua đường + biển I.423a** (ngân hàng: "I.423
   nếu có vị trí sang đường"); W.225 bên phải mỗi chiều trước đoạn trường. Xe đưa đón đỗ sát lề, đầu xe cách vạch 4 m. Đừng làm:
   sắp vào lớp, em không ra vạch mà đi dọc hông xe ra sau đuôi rồi chạy vội sang cổng → thân xe che hai chiều: em không thấy ô
   tô ngược chiều (≈ 40 km/h) tới từ phía đầu xe, ô tô không thấy em; thấy nhau ≈ 1,5 s trước → va ≈ 21 km/h. **Giả định**: em
   chạy 3 m/s – nếu đi bộ 1,4 m/s thì từ hông xe đưa đón tới làn ngược chiều còn > 4 m, ô tô kịp thấy và dừng. **Lệch ngân
   hàng**: ngân hàng ghi xe tới "từ hướng sau đuôi xe", nhưng xe cùng chiều tới từ phía sau thì em đứng giữa nó và xe đưa đón –
   không bị che; chỉ xe tới từ phía đầu xe mới bị thân xe che (cảnh tự sinh của ngân hàng cũng dùng xe ngược chiều). Nên làm: đi
   dọc vỉa hè tới vạch đứng chờ (xe đưa đón còn đỗ thì che tầm nhìn về phía sau), xe đi khỏi, ô tô qua, nhìn hai phía rồi qua
   trên vạch, vào cổng. Máy quay: trường mới `camera.diem` (điểm luôn đưa vào khung Toàn cảnh / Trên cao) đặt ở cổng trường.
   Chủ dự án góp ý 19/12 (3 lần): đường quá hẹp; ô tô phụ huynh làm vật che vô nghĩa (đã bỏ); trường và xe đưa đón cùng một bên
   thì em không có lý do qua đường (đã dời trường sang bên kia); xe đưa đón vẽ bằng hộp, không có trạm (đã dùng mẫu xe buýt + trạm).
2. **BM028** – xe buýt đỗ sát lề ở bến (vạch vàng, mái chờ, biển I.434a). Hành khách xuống cửa trước, đi dọc mép vỉa hè rồi băng
   qua ngay trước đầu xe buýt. Đừng làm: xe máy 40 km/h vượt sát hông trái xe buýt (cách 0,4 m) → va ≈ 33 km/h. Nên làm (Điều 12
   khoản 3 điểm i): giữ cách hông xe buýt 1 m, giảm dần còn ≈ 16 km/h khi tới đuôi xe, thấy khách thì phanh, chờ khách qua làn
   rồi đi tiếp (≈ 13 km/h, không phải dừng hẳn).
   Sửa 19/12 cho đồng bộ nhóm 6 (cùng góp ý "xe buýt không xi nhan" ở BM029, BM030): mở đầu xe buýt chạy tới, xi nhan phải tấp vào
   bến tới khi dừng hẳn, khách xuống sau khi xe dừng ≥ 1,5 s; diễn biến cũ lùi 8,25 s, xe máy của bạn bắt đầu xa ≈ 140 m nên đường
   kéo dài về tây (x = −170) và Toàn cảnh mở đầu đi theo xe buýt (`camera.theo`). Hàm dùng chung `xeBuytVaoBen` (nhom6.ts).
3. **BM029** (bạn là tài xế xe buýt rời bến) – Đừng làm: xi nhan 1 s rồi cho xe chạy; xe máy đang vượt sát hông trái (cách
   0,3 m, chuyển sang làn ô tô 12 m trước đuôi xe) nằm trong vùng khuất gương trái → va ≈ 11 km/h. Nên làm: xi nhan, chờ ít nhất
   3 s và chờ xe máy qua hẳn đầu xe; xe máy cũng giảm tốc khi thấy xi nhan (Điều 12 khoản 3 điểm h) và giữ cách 1 m.
   Sửa 19/12 theo góp ý ("khi dừng lại không xi nhan, đi ra không xi nhan"): cảnh mở đầu bằng xe buýt chạy tới ở làn ô tô, xi
   nhan phải từ lúc tấp vào tới khi dừng hẳn ở trạm, dừng ≈ 3 s trả khách rồi mới xi nhan trái; Nên làm giữ xi nhan trái tới khi
   xe đã nhập hẳn làn ô tô (cảnh chạy thêm 2 s sau khi tắt). Góc Mắt bạn của ô tô / xe lớn trước đây không có đèn báo xi nhan
   (thân xe của bạn bị ẩn nên không thấy đèn) – nay có hai mũi tên xanh hai bên gương giữa, nháy theo xi nhan của xe bạn.
4. **BM030** – xe buýt dừng cách lề 1,3 m (khoảng hở bên phải). Dòng ô tô cùng chiều lách sang trái để vượt xe buýt – đó là lý do
   người đi xe máy muốn len bên phải. Đừng làm: len vào khe phải → hành khách bước xuống cửa giữa ra vỉa hè → va ≈ 17 km/h. Nên
   làm: dừng sau đuôi xe buýt 6 m, chờ khách lên vỉa hè và dòng ô tô qua, xi nhan trái, vượt bên trái (Điều 14 khoản 2), xi nhan
   phải rồi trở về làn.
   Sửa 19/12 theo góp ý ("không có xi nhan cho xe buýt"): mở đầu xe buýt chạy tới ở làn ô tô, xi nhan phải tấp vào bến tới khi dừng
   hẳn; khách xuống sau khi xe dừng ≥ 1,5 s. Diễn biến cũ lùi về sau 2,5 s (ô tô đi sau cách đuôi xe buýt ≥ 15 m lúc mở đầu).

Test (`engine.test.ts`, "nhóm 6"): không xe nào leo vỉa hè hay xuyên nhà/tường, va chạm ≥ 10 km/h đúng lúc ghi, BM027, BM028,
BM030 thấy nhau < 1,5 s trước va chạm, Nên làm không chạm.

## 19/12/2026 – mô phỏng nhóm 7 (BM031–BM034, Chuyển hướng, quay đầu)

Dựng lại ở `website/scripts/diem-mu-canh/nhom7.ts`: quỹ đạo tính theo trục bánh sau (ô tô, xe tải) và khớp nối (rơ-moóc gập
theo đầu kéo – `huongRoMooc`), ô tô quay đầu nhiều nhịp tiến – lùi bằng `quayNhieuNhip`; nút giao dựng bằng `ngaTu`. Xe máy của
bạn ở cả 4 cảnh. Luật đối chiếu nguyên văn Luật 36/2024/QH15 (`Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt`): Điều 14
khoản 2 (vượt bên trái; chỉ được vượt phải khi xe trước có tín hiệu rẽ **trái** hoặc đang rẽ trái), khoản 3 (chỉ vượt khi xe
trước đã có tín hiệu rẽ phải và tránh về bên phải), khoản 6 điểm a, đ (không vượt khi không đủ điều kiện khoản 3; nơi đường
giao nhau); Điều 15 khoản 2, 3 (xe chuyển hướng phải xi nhan liên tục, nhường xe đi ngược chiều).
**Số giả định**: bề rộng làn, bán kính bo góc, bán kính quay, tốc độ xe, phản xạ 0,75 s, phanh xe máy 3–6 m/s².

1. **BM031** – đường phố mỗi chiều một làn hỗn hợp 5,5 m, đường nhánh phía nam (vào khu công nghiệp) mỗi chiều 7 m, góc bo 10 m.
   Container (đầu kéo 6,2 m + rơ-moóc 12,2 m) xi nhan phải, chậm lại, lấn sang trái tới sát tim đường (vượt tim 0,2 m) rồi rẽ
   phải bán kính 12 m – bên phải mở khoảng trống ≈ 3 m. Đừng làm: lách vào khoảng trống để vượt phải → rơ-moóc gập vào phía trong
   cua, va ≈ 11 km/h (với rơ-moóc, không phải đầu kéo). Nên làm: dừng sau đuôi rơ-moóc, chờ rẽ xong mới đi thẳng.
2. **BM032** – đường đôi, dải phân cách 2 m có chỗ mở 20 m cho quay đầu; mỗi chiều 2 làn ô tô 3,5 m + làn xe máy 2,5 m. Xe tải
   7,5 m ở làn trong cùng xi nhan trái, quay đầu bán kính 4,5 m qua chỗ mở, mũi xe lấn vào làn xe máy chiều về tây rồi mới vào
   làn ô tô. Đừng làm: tăng ga lách qua khe giữa mũi xe và bó vỉa → va ≈ 36 km/h. Nên làm: dừng cách ≈ 8 m ngoài phạm vi quay,
   chờ xe tải quay xong. **Giả định**: bán kính 4,5 m (theo trục bánh sau) là quay gắt nhất; xe tải thật có thể phải lùi một
   nhịp – khi đó còn chiếm đường lâu hơn.
3. **BM033** – phố hai chiều mỗi chiều một làn 4 m (bó vỉa cách nhau 8 m; 7 m thì ô tô 4,5 m phải quay 5 nhịp). Ô tô xi nhan
   trái, dừng, quay đầu 3 nhịp (tiến hết lái trái → lùi lái phải → tiến). Đừng làm: bám sát rồi lấn trái vượt đúng lúc ô tô đánh
   hết lái → va ≈ 22 km/h. Nên làm: dừng cách ≈ 6 m ngoài vùng tiến – lùi, chờ ô tô vào làn bên kia.
   **Cần thầy cô đối chiếu**: Điều 15 khoản 4 cấm quay đầu ở "đường hẹp" – ngân hàng ghi "đường phố hẹp", ô tô trong cảnh có
   thể đang vi phạm; cảnh giữ hành vi đó vì bài học là của người đi xe máy phía sau (không bám, không vượt).
4. **BM034** – ngân hàng ghi "góc đường hẹp hoặc cửa kho" – chọn **cửa kho**: đường phố mỗi chiều một làn 5,5 m, phía nam là cổng
   bãi kho, vỉa hè hạ thành sân bê tông phẳng rộng 24 m trước cổng, hai bên tường rào. Lý do: với góc phố có bó vỉa bình thường,
   mọi bán kính rẽ thử đều làm rơ-moóc leo lên góc vỉa hè; cổng kho có sân phẳng nên bánh rơ-moóc cắt góc mà không leo lề. Xe
   đầu kéo xi nhan phải, rẽ bán kính 11 m vào bãi. Đừng làm: vượt lên bên phải rơ-moóc rồi dừng ở góc cổng chờ đầu kéo qua →
   bánh rơ-moóc lẹm vào trong cua, va ≈ 11 km/h. Nên làm: dừng sau đuôi rơ-moóc, chờ cả đoàn xe vào hẳn bãi.

Sửa 19/12 theo góp ý chủ dự án:
- "Có xi nhan nhưng khó thấy" (ảnh tham khảo đầu kéo thật): xi nhan container trước đây chỉ là ô nhỏ trên đầu kéo, đuôi rơ-moóc
  không có đèn. Nay theo bố trí đầu kéo thật: đèn báo rẽ hổ phách ở góc ngoài cụm đèn pha, đèn báo rẽ bên hông cabin, giá đèn hậu
  đuôi rơ-moóc (mỗi bên đèn đỏ + đèn báo rẽ hổ phách lớn); đèn sáng có quầng để nhìn rõ từ xa. Kích thước, vị trí đèn minh hoạ.
  Áp dụng cho mọi cảnh có container (cả BM016 nhóm 4).
- "Khu nhiều nhà, container không chạy vào khu dân cư": BM031, BM034 bỏ dãy nhà phố, đổi thành khu công nghiệp – tường rào sát
  vỉa hè, cây xanh, nhà xưởng lùi vào 8 m (nhà kiểu `kieu: "xuong"`). BM032 (xe tải), BM033 (ô tô) giữ phố.
- "Có khúc bị cắt": BM032 (xe máy xuất phát ≈ 103 m phía đông) và BM031 (≈ −92 m) – xe của bạn bắt đầu ngoài đoạn đường đã
  dựng (dài ±90 m) nên giây đầu Toàn cảnh chỉ thấy cỏ. Đường hai cảnh kéo dài ±130 m; test mới: mọi xe nhóm 7 luôn ở trên mặt
  đường / sân bê tông. Rà cả 29 cảnh: xe người chơi các nhóm khác không bị (xe khác ngoài mép thì động cơ đã ẩn).

Test (`engine.test.ts`, "nhóm 7"): không xe nào (kể cả rơ-moóc) lên vỉa hè, cỏ, dải phân cách hay xuyên nhà, tường rào; va chạm
đúng lúc thân chạm nhau, không còn sự kiện sau va chạm; Nên làm không chạm, xe máy dừng chờ rồi đi; xe lớn xi nhan trước va chạm
≥ 5 s; rơ-moóc gập 0,5–1,6 rad và va chạm là với rơ-moóc; BM031 lấn trái > 1,2 m; BM032 qua chỗ mở dải phân cách sang chiều
ngược lại; BM033 có lùi và kết thúc chiều ngược lại.

## 19/12/2026 – mô phỏng nhóm 8 (BM036, BM037, BM040, Địa hình và công trình)

Dựng ở `website/scripts/diem-mu-canh/nhom8.ts`. Ngân hàng chỉ có 3 cảnh của nhóm (BM038, BM039 chưa có dữ liệu mô phỏng → vẫn
"Đang cập nhật"). Xe máy của bạn ở cả 3 cảnh. Tầm nhìn: đường ngắm mặt bằng qua sườn núi / trụ cầu / bồn cây (BM036, BM040), đường
ngắm theo cao độ qua đỉnh cầu (BM037, mắt người lái xe máy 1,45 m, ô tô 1,2 m, nóc ô tô 1,3 m); phản xạ 0,75 s rồi mới phanh.
Web thêm địa hình: trường `terrain` của cảnh (mặt cắt cao độ theo x trong dải y), xe, vạch, mũi tên, máy quay đi theo cao độ, xe
ngóc lên / chúi xuống theo dốc; mặt cầu vượt vẽ trong mờ để nhìn thấy nút giao bên dưới.
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 12 khoản 3 điểm c, d (giảm tốc độ khi tầm nhìn bị hạn chế, đường vòng, đường
đèo, dốc); Điều 14 khoản 5 (xin vượt bằng đèn hoặc còi, có tín hiệu báo hướng chuyển), khoản 6 điểm c, d (không vượt ở đường cong
có tầm nhìn bị hạn chế; "Trên đường hai chiều tại khu vực đỉnh dốc có tầm nhìn bị hạn chế"); Điều 15 khoản 4 (không quay đầu ở
"gầm cầu vượt", "đoạn đường cong tầm nhìn bị che khuất"); Điều 21 khoản 1 điểm a, b (còi báo tình huống có thể mất an toàn, báo
chuẩn bị vượt xe).
**Số giả định**: bán kính cua, độ cao và độ dốc cầu, bề rộng làn, tốc độ xe, gia tốc phanh 6–7 m/s².

1. **BM036** – đường đèo hai làn 3,5 m, vạch tim liền vàng, khúc cua tay áo 180° ôm mỏm núi (tim đường bán kính 27 m), vách núi
   sát mép trong, hộ lan mép ngoài; biển W.201a / W.201b. Bạn đi làn ngoài (mỏm núi bên trái), ô tô 30 km/h đi ngược lại ở làn
   sát vách. Đừng làm: vào cua 40 km/h, ôm cua cắt góc lấn sang làn ngược chiều → thấy nhau khi đã giữa cua, va ≈ 28 km/h. Nên
   làm: giảm còn ≈ 25 km/h trước cua, bấm còi (sự kiện mới `coi`), giữ phần đường bên phải → qua nhau an toàn.
2. **BM037** – đường hai làn 3,5 m qua cầu vồng nông thôn bắc qua sông: đỉnh cầu cao 4 m, đường dẫn mỗi bên 50 m (dốc lớn nhất
   ≈ 12,5 %), lề bộ hành có lan can, vạch tim liền ±60 m quanh đỉnh cầu, ngoài đó vạch đứt. **Đổi so với ngân hàng**: xe chậm phía
   trước là xe tải chở nặng leo dốc 25 km/h (ngân hàng: xe máy chạy chậm) – xe tải cao che kín phía trước, đúng lý do người đi sau
   sốt ruột muốn vượt. Ô tô 50 km/h lên từ bên kia. Đừng làm: xi nhan trái, lấn vạch liền vượt khi đang lên dốc → đỉnh cầu che
   nhau, thấy khi đã quá gần, va gần đỉnh cầu (xe máy ≈ 27 km/h, ô tô ≈ 31 km/h). Nên làm: theo sau xe tải qua hết cầu, tới đoạn
   vạch đứt nhìn rõ phía trước mới bấm còi + xi nhan trái, vượt, xi nhan phải trở về làn. **Cần thầy cô xem**: dốc 12,5 % là
   cầu vồng khá dốc (để tầm nhìn qua đỉnh ≈ 35 m); cầu thoải hơn thì tầm nhìn dài hơn, cảnh vẫn đúng ý nhưng va chạm phải ở tốc
   độ cao hơn.
3. **BM040** – nút giao dưới cầu vượt: đường dưới cầu mỗi chiều 2 làn 3,5 m, dải phân cách 3 m có hàng trụ cầu (2,2 × 1,6 m, cách
   16 m) và bồn cây cao 1,8 m giữa các trụ, khe dải phân cách 10 m; đường nhánh phía bắc có biển W.208 + vạch dừng; mặt cầu vượt
   cao 7,6 m. **Đổi so với ngân hàng**: ngân hàng cho xe máy "quay đầu dưới gầm cầu" – Luật 36 Điều 15 khoản 4 cấm quay đầu ở
   gầm cầu vượt, nên dựng thành **rẽ trái** từ đường nhánh qua khe dải phân cách (đúng tên tình huống "tại lối rẽ"). Đừng làm:
   dừng ở vạch, qua nửa đường bên này rồi rẽ luôn → ô tô 40 km/h ở làn trong chiều bên kia bị trụ + bồn cây che, va ≈ 26 km/h.
   Nên làm: dừng hẳn ở mép khe (đầu xe chưa ra làn), nhìn qua khe giữa các trụ, ô tô còn đang tới thì chờ ô tô qua hẳn rồi mới
   rẽ vào làn ngoài.

Test (`engine.test.ts`, "nhóm 8"): không xe nào lên lề, dải phân cách, xuống sông (trên mặt cầu thì không tính sông bên dưới),
không đâm vách núi, hộ lan, trụ, bồn cây, nhà; mọi xe luôn trên mặt đường; va chạm đúng lúc thân chạm, không sự kiện sau va chạm;
Nên làm không ai chạm; BM036 Đừng làm vào làn trong, Nên làm giữ làn ngoài ≤ 27 km/h + bấm còi; BM037 có cao độ (đỉnh > 3,5 m),
Đừng làm vượt trong đoạn vạch liền, Nên làm vượt ở vạch đứt có xi nhan trái rồi phải, va gần đỉnh cầu; BM040 có mặt cầu vượt,
xe máy rẽ trái (không quay đầu), Nên làm dừng ở mép khe trước khi ô tô qua.

Sửa 19/12 theo góp ý chủ dự án ("BM037 thiếu luật nét liền màu vàng không được vượt"): Luật 36 không tự ghi nghĩa từng loại vạch,
chỉ buộc chấp hành vạch kẻ đường (Điều 11 khoản 2 điểm d); nghĩa vạch tim đường liền màu vàng nằm ở QCVN 41:2024/BGTVT Phụ lục G,
Vạch 1.2 – "xe không được lấn làn; không được đè lên vạch" (trang 158–159). Khung Căn cứ pháp luật nay trích được QCVN 41 (mã
`QCVN41:G.1.2` trong `canCu.ts`, chép từ bản OCR chỉ sửa lỗi nhận dạng, trang đã đối chiếu ảnh theo GHI-CHU). BM037 thêm Điều 11
khoản 2 điểm d + Vạch 1.2 + Điều 14 khoản 5 (xin vượt bằng còi / đèn, có xi nhan); BM036 (Đừng làm cũng cắt qua vạch liền) thêm
Điều 11 khoản 2 điểm d + Vạch 1.2 + Điều 21 khoản 1 điểm a (bấm còi). BM040 không có vạch liền, giữ nguyên. **Cần thầy cô đối
chiếu** đoạn chép Vạch 1.2 với bản giấy QCVN 41:2024 (bản trong máy là bản quét).

Sửa 19/12 ("vẽ lộn điểm mù của xe tải lên xe máy"): ngân hàng đặt người quan sát (`observer`) của BM036, BM037, BM040 là xe máy
của bạn, nên vùng đỏ là vùng khuất sau của chính xe máy – không liên quan tình huống. BM037 đổi người quan sát thành **xe tải**
(vùng đỏ = vùng mù xe tải: bạn bám sát đuôi / lấn trái vượt nằm trong vùng tài xế xe tải không thấy). BM036, BM040 che khuất do
núi / trụ cầu, không phải vùng mù xe → tắt vùng đỏ (`zonesOff`), dòng chú thích dưới mô phỏng đổi thành "tầm nhìn bị che bởi địa
hình, công trình… nên không vẽ vùng đỏ". Các cảnh nhóm cũ có người quan sát là xe máy: BM001 (đúng ý – không quan sát sau), còn
BM003, BM004, BM005, BM021, BM022, BM025, BM028, BM030 chưa đổi, chờ chủ dự án quyết.
- Sửa tiếp 19/12 ("vùng mù dư ra" – vùng hông xe tải chĩa ra ngoài lan can, lơ lửng trên sông): trên đất bằng vùng khuất vẽ thành
  tấm phẳng gắn vào xe là đủ; trên cảnh có địa hình tấm đó nghiêng theo xe và nhô khỏi cầu. Cảnh có `terrain` nay vẽ vùng khuất
  bằng `VungKhuatDoc` (Scene3D): mỗi khung lấy vùng theo toạ độ thế giới, cắt theo dải mặt đường + lề của địa hình (y0…y1), chia
  dải 1 m và đặt từng đỉnh theo cao độ mặt cầu. Phần tính "ai nằm trong vùng khuất" (vòng đỏ) giữ nguyên.
- Sửa tiếp 20/12 ("vẫn bị" + "ô tô không có vùng mù"): vùng khuất trên cảnh địa hình nay cắt theo **lòng đường nhựa + đệm 0,5 m**
  (không tràn lên lề bộ hành tới lan can). Thêm `observer.them` (bản vá web): một cảnh vẽ được vùng khuất của nhiều xe – BM037 vẽ
  vùng mù xe tải **và** ô tô; BM036, BM040 vẽ vùng mù ô tô (thay vì tắt hết). Vòng đỏ khoanh người / xe nằm trong vùng khuất của
  bất kỳ xe nào trong danh sách; chú thích dưới mô phỏng ghi đủ tên các xe. BM037 Đừng làm: xe máy bám sát đuôi xe tải (còn 5 m –
  lọt vùng mù sau 9 m) trước khi lấn trái vượt; Nên làm giữ cách 12 m, ngoài vùng mù.

## 20/12/2026 – vùng mù thống nhất GĐ1 (MT-045; nhóm 8 tạm chờ)

- Vùng mù vẽ tay của ngân hàng (`vocab.json`) cho xe lớn KHÁC hẳn trang chủ (`src/game/vision/specs.ts`, dò tia, gương QCVN 09:2024). Nay xe tải, xe cứu hộ, xe buýt, xe đưa đón, xe khách, container tính bằng cùng thuật toán trang chủ theo chiều dài xe trong cảnh; cabin / mắt / gương giữ của xe gốc (`xe_tai`, `xe_cuu_ho` ← xe tải thùng; `xe_buyt`, `xe_dua_don` ← xe buýt 7,5 m; `xe_khach` ← xe giường nằm; `xe_container` ← container, chốt kéo 5,3 m sau mũi theo cảnh). Bề rộng giữ của xe gốc (lệch ≤ 0,2 m so với cảnh).
- Sát thân xe tải hai bên nay KHÔNG còn là vùng mù (gương chính thấy được); hai cánh mù bắt đầu cách thân ~2 m và loe ra; vùng hai bên tính tới ±9,25 m ngang (mép lưới), phía sau vẽ tới 15 m sau đuôi (chủ dự án chọn).
- Người càng thấp vùng càng rộng: mỗi xe 5 bộ vùng (0,8 / 1,0 / 1,1 / 1,3 / 1,7 m). Ngân hàng để mặc định `targetH` 1,1 m cho mọi cảnh → cảnh mà "Bạn" không phải người quan sát nay lấy chiều cao của "Bạn" (xe máy 1,6 m, xe đạp 1,7 m, học sinh đi bộ 1,3 m, người lớn 1,65 m); BM007, BM013 (1,0 m), BM015 (0,8 m – cúi nhặt đồ) giữ nguyên.
- BM011 Đừng làm: xe máy chen sát hơn 0,2 m (đuôi xe máy cách cản 0,35 m) để nằm trong vùng mù trước đầu xe tính được (~1,55 m cho người cao 1,6 m).
- Ô tô con, SUV, xe van, xe tải nhỏ, xe máy, xe đạp, máy công trình: vẫn vùng giả định của ngân hàng – chờ catalogue.
- Chưa làm (GĐ2): vùng vẫn tràn lên vỉa hè / nhà / sông ở cảnh phẳng; chưa tính che khuất bởi vật khác.
- Phát hiện kèm (chưa sửa): `zonesOff` của 2 cảnh ghi dạng `["p","goc_trai_sau"]` (cặp xe – vùng) nhưng engine so theo tên vùng → không có tác dụng.

## 20/12/2026 – vùng mù thống nhất GĐ2: tầm nhìn thật (MT-045)

- Vùng đỏ không còn tràn lên nhà, ra sông, ngoài lan can: chỉ vẽ trên mặt đi được (lòng đường, lề, vỉa hè, cỏ…); vẫn phủ cả vỉa hè vì người đi bộ có thể đứng đó.
- Thêm bóng che tím: chỗ người lái không nhìn tới vì nhà, xe khác, đỉnh dốc – nhiều cảnh nhóm 5–7 (hẻm ra đường lớn, xe buýt che) nay thấy rõ hai dải tím hai bên miệng hẻm.
- Vòng quanh người / xe đang khuất đổi màu theo lý do: đỏ (vùng mù), tím (bị che). Trước đây chỉ có vòng đỏ khi trong vùng mù.
- BM002: mốc "thấy nhau" của cảnh tính trên mặt phẳng; theo chiều cao (mắt em 1,4 m, SUV 1,75 m) em vẫn bị che sau mốc vài phần mười giây – chưa sửa cảnh, ghi lại để xét.
- Vùng mù thấp (vd. trước / sau ô tô chỉ che người dưới 1 m) vẽ nhạt hơn như trước.

## 20/12/2026 – vùng mù thống nhất GĐ3: khi rẽ (MT-045)

- Xe bật xi nhan: vùng mù bên rẽ đỏ đậm hơn (nhiều cảnh có xe tải / container xi nhan sẵn từ đầu – BM018, BM019, BM031… – nên đậm suốt cảnh: đúng dữ liệu).
- Vùng cam = chỗ thân sau / rơ-moóc xe dài sắp quét qua khi rẽ. BM016 Nên làm: rơ-moóc cắt qua góc vỉa hè trong cua – vùng cam phủ cả góc vỉa hè (người đứng chờ ở góc đường cũng nguy hiểm).
- Cảnh có vùng quét: BM008, BM016, BM018, BM027 (xe buýt), BM029, BM031, BM032, BM034.

## 20/12/2026 – vùng mù thống nhất GĐ4: máy yếu, nút bật / tắt, Visual QA (MT-045)

- Báo cáo tự sinh `docs/diem-mu/qa-vung-mu.md` (`npm run diem-mu:qa-vung`): 0 cảnh có vùng ngoài mặt đi được. Vùng đỏ ~59% trên mặt nhựa, phần còn lại trên vỉa hè / lề cỏ (đúng – người đi bộ có thể đứng đó). BM018 (xe tải, xe đạp) chỉ 29% đỏ trên đường vì cánh mù hông xe tải phủ ra lề cỏ rộng.
- Đã soát bằng mắt bảng ảnh 64 cảnh × cách (góc Trên cao, giữa cảnh): không thấy vùng tràn lên nhà / sông. BM040: bóng tím dưới gầm cầu rộng (hàng trụ + bồn cây che) – đúng ý cảnh.

## 20/12/2026 – nhóm 8 soát lại sau vùng mù thống nhất (MT-045 xong)

- BM037: hai trụ cầu dưới gầm từng bị tính như tường chắn trên mặt cầu → đã sửa (vật dưới mặt đường không che). Bóng tím BM037 nay chỉ còn chỗ đỉnh dốc che thật (~3 m² trung bình mỗi khung).
- BM036 (mỏm núi che khúc cua), BM037 (đỉnh dốc cầu), BM040 (hàng trụ cầu + bồn cây che): mốc "thấy nhau" của cảnh khớp thuật toán thấy nhau hai chiều.
- Còn ghi lại (không thuộc nhóm 8): BM002 mốc thấy nhau tính trên mặt phẳng, theo chiều cao (em 1,4 m, SUV 1,75 m) có lúc vẫn bị che.

## 20/12/2026 – nhóm 8: góp ý vùng tím, ô tô BM037, quan sát BM040

- Vùng tím nay là chỗ **Bạn** không nhìn thấy (tính từ mắt Bạn, 40 m) – trước tính từ mắt tài xế ô tô nên dễ hiểu nhầm.
- BM037: mặt cầu trên sông bị loại khỏi "mặt đi được" nên vùng mù của ô tô / xe tải biến mất khi lên cầu → đã sửa. Vùng mù ô tô con
  vẫn là **số giả định** (gương chiếu hậu hai góc sau + thấp trước / sau) – chờ catalogue thật của chủ dự án.
- BM040: thêm sự kiện "quay đầu nhìn" (`nhin`) + chống chân khi dừng. Mốc nhìn theo mốc dừng đã có của cảnh (không phải số đo).
- 20/12/2026 – BM037 Nên làm: xe Bạn chạy ra khỏi khung cảnh (x > 125 m) giữa lúc vượt nên bị ẩn 5 s cuối. Khung BM037 nay chứa trọn đường vượt (x tới 203 m); test mới: xe Bạn đã vào khung thì không được biến mất trước 1 s cuối (mọi cảnh).

## 20/12/2026 – mô phỏng nhóm 9 (BM041–BM045, Phương tiện đang lưu thông)

Dựng ở `website/scripts/diem-mu-canh/nhom9.ts` (dùng lại mặt cắt phố `duongPho` của nhóm 6 và `ngaTu` của nhóm 7 – nay xuất ra).
Cả 5 cảnh có dữ liệu mô phỏng trong ngân hàng. Tầm nhìn: đường ngắm mặt bằng qua thân xe lớn (cao hơn tầm mắt) và nhà; phản xạ
0,75 s rồi mới phanh; va chạm tìm bằng chồng lấn thân xe. Khung cảnh luôn chứa trọn đường đi của Bạn ở cả hai cách (`khungTheoBan`).
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 11 khoản 4 điểm b, c (đèn vàng phải dừng trước vạch – trừ khi đã quá vạch;
đèn đỏ cấm đi); Điều 12 khoản 1 (khoảng cách an toàn với xe trước cùng làn), khoản 3 điểm a, b, c, d (quan sát, giảm tốc độ: nơi
người đi bộ qua đường, có chướng ngại vật, tầm nhìn bị hạn chế, nơi đường giao nhau); Điều 14 khoản 3, 4, 5, 6 điểm a, đ, i (vượt
xe); Điều 15 khoản 3 (xe chuyển hướng nhường xe đi ngược chiều).
**Số giả định**: bề rộng làn, tốc độ, gia tốc, khoảng cách, thời gian phản xạ, độ cao hộp đèn (đường ngắm mặt bằng).

1. **BM041** – quốc lộ hai làn, vạch tim vàng đứt, đồng ruộng hai bên. Đừng làm: bám đuôi xe tải 5 m, xi nhan trái rồi lấn ngay
   sang làn ngược chiều → ô tô 50 km/h hiện ra khi đã ra giữa đường, va ≈ 44 km/h. Nên làm: lùi 20 m, đi lệch trái trong làn để
   nhìn dọc hông xe tải, chờ ô tô qua hẳn; bấm còi + xi nhan trái, quay đầu nhìn rồi vượt; xe tải giảm tốc, xi nhan phải cho vượt.
2. **BM042** – phố hai chiều có vạch người đi bộ + biển I.423a; **Bạn là người đi bộ**. Ô tô gầm cao dừng nhường ở làn ô tô; xe máy
   ở làn xe máy bên phải ô tô vẫn chạy 30 km/h. Đừng làm: đi thẳng qua đầu ô tô sang làn xe máy → va ≈ 15 km/h. Nên làm: dừng ở mép
   đầu ô tô nhìn sang làn kế bên, xe máy giảm tốc qua rồi mới đi.
3. **BM043** – quốc lộ như BM041, ô tô chết máy nửa trên lề (có biển tam giác phía sau). Xe tải 50 km/h đi trước chỉ đánh lái tránh
   khi còn cách 10 m. Đừng làm: bám sát ≈ 8 m → xe hỏng hiện ra quá gần, va ≈ 27 km/h. Nên làm: cách 2 giây (≈ 28 m; 20/12 rút từ 3 giây theo góp ý "xa quá" – TT 38/2024 Điều 11: 35 m ở 60 km/h, dưới 60 km/h tự giữ phù hợp), thấy sớm,
   giảm tốc, xi nhan, quay đầu nhìn rồi lách qua.
4. **BM044** – ngã tư có đèn (mỗi đường một làn mỗi chiều, cột đèn bên phải trước vạch). Làm lại 22/12 theo góp ý: xe buýt 25 km/h giảm
   còn 9 km/h ở ngã tư, qua vạch lúc đèn **còn xanh**; đèn vàng 3 giây rồi đỏ. Đừng làm: bạn chạy đều 27 km/h từ cách xe buýt ≈ 33 m,
   áp sát còn ≈ 8 m – thân xe buýt che cột đèn cho tới khi chỉ còn ≈ 11 m tới vạch (không dừng kịp: phản xạ 0,75 s + phanh 5 m/s²),
   qua vạch khi đèn **đã đỏ 0,5 s**, va ≈ 36 km/h với ô tô từ bên trái (35 km/h) qua vạch khi **đã được đèn xanh 0,7 s**. Tốc độ là số
   giả định. Nên làm: chạy sau thêm 10 m, đi lệch phải trong làn nên thấy đèn vàng sớm,
   dừng trước vạch, đèn xanh thì quay đầu nhìn hai phía rồi đi. Sự kiện mới `den_vang`, `den_do` ("Đèn tín hiệu chuyển vàng / đỏ").
   **Cần thầy cô xem**: chỉ xét đường ngắm mặt bằng – hộp đèn trong cảnh này đặt thấp (đỉnh ≈ 3,2 m) để xe buýt cao 3,2 m che kín; đèn thật treo cao hơn có thể lộ trên nóc xe buýt.
5. **BM045** – ngã tư không đèn, đường chính mỗi chiều làn ô tô 3,5 m + làn xe máy 2,5 m. Xe buýt ở làn ô tô dừng ở đầu ngã tư
   nhường ô tô ngược chiều đang xi nhan rẽ trái (**đổi so với ngân hàng**: ngân hàng chỉ ghi "xe buýt đi chậm"; ở đây xe buýt dừng
   nhường để có lý do ô tô rẽ cắt qua trước đầu xe buýt). Bạn ở làn xe máy bên phải xe buýt. Đừng làm: giữ 30 km/h vượt dọc hông
   xe buýt đang dừng → ló ra khỏi đầu xe buýt thì ô tô đã cắt ngang, va ≈ 49 km/h (tổng hai xe). Nên làm: xe lớn dừng ở ngã tư mà
   phía trước trống là dấu hiệu có xe cắt ngang – giảm tốc, dừng ngang đuôi xe buýt, ô tô rẽ xong, xe buýt đi, quay đầu nhìn hai
   bên rồi mới đi. Ô tô rẽ trái phải nhường xe ngược chiều (Điều 15 khoản 3) – vẫn ghi để học sinh hiểu lỗi của người khác không
   làm mình bớt nguy hiểm.

## 23/12/2026 – mô phỏng nhóm 10 (BM046, BM048, BM049, BM050 – Cấu tạo phương tiện và trang bị)

Dựng ở `website/scripts/diem-mu-canh/nhom10.ts` (dùng lại `duongPho` nhóm 6, `ngaTu` nhóm 7). Ngân hàng không có BM047. Trang bị che tầm
nhìn ghi ở `actor.trangBi` (cột A, hành lý, gương lệch, hàng cồng kềnh), vùng khuất do nó gây ra có mốc hết `den`.
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 13 khoản 2 (chuyển làn: báo trước, quan sát trước / sau / hai bên), Điều 15 khoản 2, 3
(chuyển hướng; nhường người đi bộ), Điều 16 khoản 1 (lùi xe), Điều 33 khoản 3 điểm đ và khoản 5 (hàng trên xe máy: mỗi bên ≤ 0,3 m so với
giá đèo, phía sau ≤ 0,5 m, cao ≤ 2 m tính từ mặt đường). Căn cứ BM049 bỏ Điều 15 khoản 2 (đó là rẽ / quay đầu), giữ Điều 13 khoản 2; BM050 thêm Điều 33 khoản 5, Điều 18 khoản 3 điểm a.
**Số giả định**: tốc độ, gia tốc, phản xạ 0,75 s, bề rộng góc che của cột A (trái ± 3°), độ lệch gương, kích thước vali / kiện hàng.

1. **BM046** – ô tô rẽ trái ở ngã tư, người đi bộ sang đường ở nhánh rẽ. Người và cột A bên trái dịch cùng nhịp nên bị che ≈ 2,5 s, tới sát mới ló ra
   (≈ 11 km/h). Nên làm: nghiêng người nhìn hai phía cột A, dừng trước vạch nhường người đi bộ.
2. **BM048** (dựng lại 23/12 theo góp ý "đường này là đường gì… người ta sẽ lùi xe vô chứ") – bãi đỗ xe trạm dừng nghỉ có cổng, bảng tên, nhà hàng. Bạn chở vali đi
   chơi xa, chạy quá ô trống rồi lùi vào ô; người đi bộ từ nhà hàng ra, vòng sau đuôi xe để tới xe mình. Đừng làm: vali kín kính sau → người bị che trọn ≈ 2,4 s, chạm ở
   ≈ 5 km/h. Nên làm: vali xếp thấp hơn mép kính từ trước chuyến đi, nhìn đủ gương + kính sau, lùi chậm, dừng nhường rồi lùi tiếp vào ô.
   Vùng khuất là dải ngay sau đuôi xe, thu hẹp dần: phía ngoài đường nối gương ngoài – góc đuôi xe thì gương ngoài thấy, phía trong chỉ thấy qua kính sau (suy từ hình học
   xe mẫu; dài 10 m, gương nhô ≈ 0,1 m, tốc độ, bán kính lùi 5 m là số giả định; chưa đọc được Quy định UN số 46 về gương). Tắt mảng tím (`khongTim`).
3. **BM049** – xe máy gương trái lệch chỉ thấy nhà ven đường, sang làn vượt xe đạp → ô tô phía sau chạm ≈ 12 km/h. Nên làm: chỉnh gương lúc
   xe còn đứng yên, chờ ô tô qua, quay đầu nhìn rồi mới sang làn.
4. **BM050** (dựng lại 23/12: bản cũ cho xe máy sau vượt bên phải sát lề, trái Điều 14 khoản 2) – xe máy chở kiện hàng rộng 1,4 m, cao 2,1 m (quá giới hạn Điều 33
   khoản 5) che hai gương và đèn sau, đang đỗ sát lề. Đừng làm: rời lề luôn → xe máy đi thẳng phía sau (30 km/h) phanh không kịp. Nên làm: xếp gọn, xi nhan, nhìn gương + quay đầu, chờ
   xe kia qua rồi mới ra. Căn cứ đổi Điều 15 khoản 2 (rẽ) → Điều 18 khoản 3 điểm a (tín hiệu khi ra khỏi vị trí dừng, đỗ).
- Hình 2D: vạch người đi bộ (BM027, BM042, BM046) trước vẽ thành khối trắng đặc – nay vẽ từng vạch.
- 23/12 BM046 sửa theo góp ý "vẽ điểm mù sai": hình học một nguồn `website/src/diemMu/scene/cotA.ts` – vùng khuất nằm giữa hai tia từ MẮT người lái qua hai mép cột (trước vẽ
  thành vệt 26 m trồi ra từ mũi xe); bỏ cột A phải, các vùng gương và ô tô ngược chiều (gây mảng tím, lẫn bài khác); nghiêng người thì vùng khuất
  DỊCH chỗ theo mắt chứ không biến mất, script + test kiểm người đi bộ lọt hẳn ra ngoài vùng đó. Mức nghiêng 0,18 m ra trước, 0,16 m sang phải là số giả định.
- 23/12 BM046 góp ý lần 2 "ra tới giữa đường điểm mù ở đâu": vùng khuất kéo tới 32 m (trước cắt cụt ở 15 m giữa đường); vạch người đi bộ cách tâm ngã tư 16 m, xe rẽ
  9 km/h, người đi 1,25 m/s (số giả định) để người nằm sau cột A lâu hơn; thêm sự kiện `khuat_cot` báo lúc người lọt vào sau cột.
- 23/12 BM046 góp ý lần 3 "ngoài đời không có điểm mù đó": tra nguồn – Quy định UN số 125 mục 5.1.2: mỗi cột A che không quá **6°** (đo theo hai điểm mắt); trước vẽ 10° là quá rộng.
  Nay vẽ 6° (mức tối đa cho phép, không phải số đo một xe cụ thể), chỉ vẽ từ lúc bắt đầu rẽ; vạch cách tâm ngã tư 18 m, xe 11 km/h, người 1,5 m/s (giả định). Cột 6° không che nổi cả người ở
  rất gần: người ló ra ≈ 0,7 s trước va chạm (coi là nhận ra khi lộ ≈ 20% bề ngang thân – giả định), ngắn hơn thời gian phản xạ 0,75 s nên không kịp phanh.
  Nguồn: https://eur-lex.europa.eu/eli/reg/2010/125(2)/oj/eng ; thử nghiệm che khuất khi rẽ: Matsui & Oikawa 2024, SAE 2024-22-0002 (chỉ đọc được tóm tắt).

## Nhóm 11 – khu vực trường học và chợ (23/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom11.ts`. Ngân hàng không có BM054. Mảng tím là chỗ Bạn không thấy do vật che bên ngoài.
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 12 khoản 3 điểm e (trường học, chợ, nơi đông người), Điều 18 khoản 3 điểm a (tín hiệu khi ra khỏi vị trí
dừng, đỗ), Điều 22 khoản 1 (từ đường nhánh ra đường chính). Căn cứ BM052 đổi Điều 22 khoản 1 → Điều 18 khoản 3 điểm a vì xe rời chỗ dừng ở lề, không phải ra từ đường nhánh.
**Số giả định**: tốc độ, gia tốc, phản xạ 0,75 s, kích thước xe đẩy và sạp, vị trí xe đỗ, chỗ đứng của đám đông. Trường, chợ là hình minh hoạ, không theo nơi thật nào.

1. **BM052** – xe máy vừa đón con rời chỗ đỗ trên vỉa hè, phụ huynh đứng chờ phía sau che xe máy đang tới (≈ 9 km/h lúc chạm). Sửa 26/12 theo góp ý chủ dự án: không xe nào đỗ dưới lòng đường (bỏ ô tô dừng đón con, hàng xe máy đưa lên hè); vỉa hè trước trường rộng 5,5 m, hạ thấp gần ngang mặt đường, có biển I.408 – các số này là giả định. Nên làm: xi nhan, nhích ra rồi dừng, quay đầu nhìn, chờ xe kia qua.
2. **BM053** – em nhỏ khuất trước xe đẩy hàng chạy sang với mẹ (≈ 30 km/h lúc chạm, không kịp phanh). Nên làm: giảm còn ≈ 8 km/h, đi cách xa xe đẩy, dừng chờ em sang hẳn.
3. **BM055** – xe đạp từ bãi giữ xe ra đường, xe van và ô tô gầm cao đỗ sát lề che bên trái (≈ 18 km/h lúc chạm). Nên làm: dừng ở mép vỉa hè, nhích tới chỗ nhìn rõ, nhìn hai bên, nhường rồi rẽ phải.
   Ô tô con cao 1,45 m thấp hơn mắt người đi xe nên không dùng làm vật che.

## Nhóm 12 – điều kiện môi trường (26/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom12.ts`. Thứ che tầm nhìn không phải vật thể mà là mưa, nắng thấp, đèn pha, sương, bóng tối: mỗi cảnh ghi trường `moiTruong`
(quãng nhìn theo thời gian, chế độ đèn, mức lóa). `src/diemMu/scene/moiTruong.ts` là nguồn chung cho mảng tím, vòng tím, hình 3D, hình 2D và mốc "nhìn thấy" trong lời kể.
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 12 khoản 1, 2, 3 (điểm a, c, m), Điều 14 khoản 6 điểm e, Điều 20 khoản 1 và khoản 2 (điểm a, c).
**Số giả định**: mọi quãng nhìn (7 m trong bụi nước, 16 m trong vùng chói, 7–14 m khi lóa, 20 m trong sương, 22 m đèn chiếu gần, 38–45 m đèn chiếu xa), góc vùng chói, tốc độ, gia tốc phanh
(4,5 m/s² đường ướt, 6–7 m/s² đường khô), phản xạ 0,75 s. Đây là số để dựng hình, không phải số đo.

1. **BM056** – mưa lớn, xe tải hất bụi nước rồi dừng nhường người đi bộ; Bạn bám sát 8 m, không bật đèn. Nên làm: bật đèn chiếu gần, giảm tốc, giãn khoảng cách.
2. **BM057** – nắng sớm thấp chiếu thẳng vào mắt, người đi bộ đang qua đường trên vạch. Nên làm: giảm tốc, hạ tấm chắn nắng, dừng nhường. Tấm chắn nắng và kính sạch là lời khuyên lái xe, không phải quy định trong luật.
3. **BM058** – hai xe cùng để đèn chiếu xa, Bạn lóa mắt rồi dạt phải vào người đi bộ. Nên làm: chuyển chiếu gần, giảm tốc, nhìn theo mép đường bên phải.
4. **BM059** – đèo sương mù, vạch tim liền, Bạn vượt xe tải chậm. Nên làm: bật đèn, giữ khoảng cách, không vượt. Đèo là hình minh hoạ, không theo đèo thật nào.
5. **BM060** – đường không đèn, người đi bộ áo tối băng qua. Nên làm: đi chậm, chiếu xa khi đường vắng, thấy người thì chuyển chiếu gần rồi dừng nhường.

Để người xem theo dõi được, góc Toàn cảnh, Trên cao và khung nhỏ vẽ sương / bóng tối nhẹ hơn; góc Mắt bạn và Theo sau vẽ theo quãng nhìn của Bạn.

## Nhóm 13 – cầu hẹp và cầu nông thôn (26/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom13.ts`. Cầu có cao độ thật (`terrain`), nền bê tông hoặc nhựa. Lúc "nhìn thấy" tính bằng đúng công thức của mảng tím (đỉnh dốc, vật che, bán kính 40 m), có test đối chiếu.
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 12 khoản 1, 2, 3 (điểm d, đ), Điều 14 khoản 2, 3, 6 (điểm b), Điều 15 khoản 2, 3, Điều 17 khoản 2 (điểm a, c), Điều 18 khoản 7, Điều 22 khoản 1;
QCVN 41:2024/BGTVT Phụ lục C mục C.12 (biển W.212 "Cầu hẹp") và Phụ lục G vạch 1.2.
**Số giả định**: chiều dài, bề rộng, độ cao và độ dốc cầu, tốc độ, gia tốc phanh (6 m/s² đường thẳng, 5 m/s² khi xuống dốc, 4 m/s² khi đang nghiêng cua), phản xạ 0,75 s, mọi khoảng cách. Cầu là hình minh hoạ, không theo cầu thật nào.

1. **BM061** – cầu một làn, mặt cầu 2,4 m (bản đầu 1,5 m bị chê quá hẹp), hai xe máy cùng tăng ga lên dốc, tới gần đỉnh mới thấy nhau (≈ 23 km/h lúc chạm). Nên làm: vào chỗ tránh, bấm còi, chờ xe đã lên cầu qua hết. Chỗ tránh xe ở hai đầu cầu là phần dựng thêm.
2. **BM062** – chen vào khe bên phải ô tô trên cầu 4 m, nằm trong điểm mù gương phải, bị ép vào lan can. Nên làm: chờ ở đầu cầu. Bỏ xe ngược chiều của ngân hàng vì cầu chỉ đủ một ô tô.
3. **BM063** – mố cầu và bụi cây rậm che đường nhỏ sát chân cầu (sửa theo ảnh cầu thật chủ dự án gửi 26/12: lan can gờ đỏ trắng, trụ trắng, hai thanh ngang thay tường đặc; lan can thưa nhìn xuyên được nên vật che là mố cầu 1,5 m và bụi cây 2,5–3,7 m, số giả định), Bạn cua rộng gặp xe đạp đi ra (≈ 11 km/h lúc chạm). Nên làm: giảm tốc từ trên cầu, xi nhan, nhìn qua mố cầu, nhường rồi rẽ sát phải.
4. **BM064** – xe tải nhỏ chở hàng cao che người đi xe đạp ngược chiều, Bạn vượt trên cầu hẹp (≈ 26 km/h lúc chạm). Nên làm: giữ khoảng cách ≈ 14 m, không vượt trên cầu.
5. **BM065** – xe máy hỏng đứng ngay sau đỉnh cầu, chưa có cảnh báo (≈ 28 km/h lúc chạm). Nên làm: qua đỉnh chậm, dừng, nhường xe ngược chiều, đi vòng không đè vạch liền.

## Nhóm 14 – bến phà, đò và đường thủy (26/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom14.ts` (ngân hàng không có BM066). Bến phà dùng chung cho BM067 và BM069: bãi chờ trên bờ, cầu dẫn dốc, phà có lối hành khách hai bên; mặt nước thấp hơn bờ (`terrain.nuoc`).
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 12 khoản 3 (điểm c), Điều 15 khoản 2, Điều 22 khoản 1, Điều 23 khoản 3 (điểm a, b).
**Số giả định**: kích thước bến, cầu dẫn, phà, ghe, tàu hàng (28 × 6 × 4,5 m, ngân hàng ghi 40 × 7 × 6 m nhưng quá dài so với khung nhìn), tốc độ, gia tốc hãm, phản xạ 0,75 s, mọi khoảng cách. Bến và sông là hình minh hoạ, không theo nơi thật nào.

**Khác ngân hàng, cần thầy cô xem**: ngân hàng để người đi bộ chờ xe lên bến trước. Điều 23 khoản 3 điểm b quy định khi xuống phà thì xe cơ giới xuống trước, người đi bộ xuống sau; khi lên bến thì người đi bộ lên trước, xe lên sau, theo hướng dẫn của người điều khiển giao thông. Vì vậy BM067 dựng lúc xuống phà, BM069 dựng lúc lên bến.

1. **BM067** – xuống phà cùng lúc với xe tải, sát hông phải; xe đánh lái vào hàng đỗ và ép trúng (≈ 9 km/h lúc chạm). Nên làm: chờ trên bờ, xe xuống và dừng hẳn, nhân viên ra hiệu rồi mới xuống.
2. **BM068** – từ bến phà ra tỉnh lộ, hàng xe chờ phà và quầy hàng che bên trái, gặp ô tô (≈ 36 km/h lúc chạm). Nên làm: dừng trước vạch, nhích lên quan sát, nhường ô tô rồi rẽ phải.
3. **BM069** – phà cập bến, đứng sát đầu xe tải chờ lên bờ (≈ 5 km/h lúc chạm). Nên làm: đứng ở lối hành khách, người đi bộ lên bờ trước, xe lên sau.
4. **BM070** – ghe cắt trước mũi tàu hàng, thân tàu che ghe máy đang vượt phía bên kia (≈ 21 km/h lúc chạm). Nên làm: chờ trong miệng kênh, tàu và ghe đi qua hết rồi mới qua phía sau tàu. Hành trình trên sông không thuộc Luật 36/2024/QH15; kho căn cứ chưa có luật giao thông đường thủy nội địa nên cảnh này **không trích điều luật nào**, cách xử lý là lời khuyên an toàn chưa đối chiếu luật.

## Nhóm 15 – đường ven sông, kênh rạch (26/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom15.ts` (ngân hàng không có BM073). Bờ có kè, mặt nước thấp hơn đường 1 m (`terrain.nuoc`).
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 12 khoản 1, khoản 3 (điểm b, d), Điều 17 khoản 1, khoản 2 (điểm c), Điều 18 khoản 7.
**Số giả định**: bề rộng đường (4,6 m; 5,6 m; 6,5 m), bán kính cua 13 m, kích thước chỗ sụt, tốc độ, gia tốc phanh (4–6 m/s²), phản xạ 0,75 s, mọi khoảng cách. Hình minh hoạ, không theo nơi thật nào.

1. **BM071** – cua trái ven kênh, bụi cây và nhà che phía trong cua; Bạn cắt cua gặp xe máy ngược chiều (≈ 25 km/h lúc chạm). Nên làm: giảm còn 15 km/h trước cua, bấm còi, giữ bên phải. Ngân hàng ghi hai xe cùng cắt cua; bản dựng chỉ để Bạn cắt cua, xe kia đi đúng phần đường của mình. Cả hai xe xi nhan từ trước cua đến khi ra khỏi cua, ở cả hai cách làm (góp ý của chủ dự án 26/12). Luật 36/2024/QH15 Điều 15 buộc báo hướng khi "chuyển hướng" (rẽ trái, rẽ phải, quay đầu), không nói riêng về đường cong; vì vậy lời kể không ghi đây là lỗi vi phạm và không thêm Điều 15 vào căn cứ – chờ thầy cô thẩm định.
2. **BM072** – xe tải nhỏ đứng sát mép phải che ô tô ngược chiều, bên trái là mép kênh (≈ 28 km/h lúc chạm). Nên làm: dừng sau xe tải, nhường ô tô, xi nhan rồi vòng qua chậm. Ngân hàng ghi "xe đang đỗ"; bản dựng cho xe **chết máy**, có đèn khẩn cấp và biển tam giác (Điều 18 khoản 7) để xe đứng dưới đường có lý do.
3. **BM074** – bám sát xe van (cách 4,5 m), xe van tránh sang mới thấy mép đường sụt xuống sông (≈ 15 km/h lúc sụp). Nên làm: giữ khoảng cách, dừng trước chỗ sụt, nhường xe ngược chiều, đi chậm phía xa mép sông; đường còn lún thì quay lại. Phần đi qua chỗ sụt là phần dựng thêm (ngân hàng dừng ở bước "dừng trước đoạn nghi sạt"). Chỗ sụt có rào tạm (cọc tiêu, dây đỏ trắng) và biển W.228d "Nền đường yếu" đặt trước ở cả hai chiều (góp ý của chủ dự án 27/12; hình và ý nghĩa biển lấy từ QCVN 41:2024 mục C.28; khoảng cách đặt biển 50 m là số giả định). Đừng làm: bỏ qua biển, tông đứt dây rồi sụp hố.

## Nhóm 16 – đường đèo và khúc cua miền núi (27/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom16.ts` (ngân hàng không có BM079). Mặt đường dựng **phẳng**: cảnh không thể hiện độ dốc, nên quy tắc nhường nhau trên dốc (Điều 17 khoản 2 điểm b) chưa đưa vào.
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 12 khoản 3 điểm d, Điều 14 khoản 3 và khoản 6 điểm c, Điều 17 khoản 1, Điều 22 khoản 1.
**Số giả định**: bán kính cua (14 m; 12 m; 50 m), bề rộng đường (7,2–7,6 m), chiều cao vách, độ sâu vực, kích thước xe, tốc độ, gia tốc phanh, phản xạ 0,75 s. Hình minh hoạ, không theo đèo thật nào.

1. **BM076** – cua tay áo, vách núi phía trong; Bạn cắt cua gặp xe tải ngược chiều (≈ 26 km/h lúc chạm). Nên làm: giảm còn 15 km/h trước cua, bấm còi, sát phải, đi thật chậm cho xe tải qua.
2. **BM077** – vượt xe tải ở đầu đường cong, qua vạch liền; thân xe tải và vách núi che ô tô (≈ 21 km/h lúc chạm). Nên làm: giữ khoảng cách sau xe tải suốt đoạn cong. Bản dựng dừng khi hết cua, chưa diễn cảnh vượt ở đoạn thẳng (lời kể có nhắc).
3. **BM078** – cua tay áo hẹp, bánh sau xe khách chạy lết vào trong nên thân xe chiếm phần đường phía vách; Bạn cố chui qua khe (≈ 25 km/h lúc chạm). Nên làm: dừng trước cua, chờ xe khách qua hẳn. Đường đi của xe khách tính theo khoảng cách hai trục 6 m.
4. **BM080** – đường nhánh trên sườn núi, vách đất che hai bên; Bạn không dừng, rẽ phải ra đường chính thì bị ô tô tông (ô tô ≈ 40 km/h lúc chạm). Nên làm: dừng ở miệng nhánh, nhìn hai phía, nhường ô tô.

## Nhóm 17 – sạt lở và vật cản trên đường (27/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom17.ts` (ngân hàng không có BM083); hình đá, đất sạt, máy xúc, công nhân ở `Sim/SatLo.tsx`.
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 2 khoản 10, Điều 11 khoản 2 điểm a và khoản 3 điểm b, Điều 12 khoản 1, khoản 2, khoản 3 (điểm b, c, d, e, m), Điều 17 khoản 2 điểm c.
Biển theo QCVN 41:2024: thêm **W.228b "Đá lở"** (vách bên phải, hình lật ngang của W.228a, đối chiếu hình trong bản Word), W.228d, W.227, W.203b/c. Khoảng cách đặt biển là số giả định.
**Số giả định**: bán kính cua 32 m, đỉnh dốc cao 4,3 m (dốc 13 %), bề rộng đường 7,4 m, kích thước đá, đống đất, chỗ sụt, tốc độ, gia tốc phanh (4–5 m/s²), phản xạ 0,75 s. Hình minh hoạ, không theo nơi thật nào.

1. **BM081** – đá rơi ở cuối cua phải, vách núi che; vào cua ≈ 41 km/h, đường ướt (≈ 19 km/h lúc chạm). Nên làm: 18 km/h, dừng cách đá 7 m, nhường xe ngược chiều, đi chậm qua phần đường còn trống, không đè vạch liền. Đá vừa rơi nên chưa có rào.
2. **BM082** – bám xe tải (cách ≈ 6 m, 43 km/h), xe tải tránh sang mới thấy đống đất (≈ 13 km/h lúc chạm). Nên làm: cách 32 m, dừng trước rào, nhường, rồi đi chậm qua.
3. **BM084** – mặt đường sụt sau đỉnh dốc; lên dốc 47 km/h (≈ 26 km/h lúc sụp). Nên làm: qua đỉnh ≈ 18 km/h, dừng trước rào, nhường, đi sát tim đường mà không đè vạch liền.
4. **BM085** – xe tải che công nhân ở khoảng trống trước đầu xe (≈ 10 km/h lúc chạm). Nên làm: dừng theo người cầm cờ, xe ngược chiều qua, được vẫy mới đi. **Khác ngân hàng**: dữ liệu mô phỏng gốc cho va chạm với xe máy ngược chiều; bản dựng đổi thành công nhân theo đúng tên tình huống.

**Cần thầy cô xem**: (a) phần "đi chậm qua" ở BM081, BM082, BM084 là phần dựng thêm, ngân hàng dừng ở bước dừng trước vật cản; (b) BM085 coi công nhân cầm cờ là "người được giao nhiệm vụ hướng dẫn giao thông" (Điều 2 khoản 10).

## Nhóm 18 – tai nạn và sự cố phương tiện (27/12/2026)

Dựng ở `website/scripts/diem-mu-canh/nhom18.ts` (ngân hàng không có BM087); xe cứu hộ ở `Sim/SuCo.tsx`, người ôm lốp và cảnh sát giao thông ở `Sim/SatLo.tsx` (`CongNhan`).
Luật đối chiếu nguyên văn Luật 36/2024/QH15: Điều 11 khoản 2 điểm a, Điều 12 khoản 2 và khoản 3 (điểm a, b, c, d, e), Điều 14 khoản 3 và khoản 6 điểm a, Điều 17 khoản 2 điểm c, Điều 18 khoản 7.
**Số giả định**: bán kính cua 28 m, bề rộng đường 6,8–8 m, tốc độ, gia tốc phanh 5 m/s², phản xạ 0,75 s, khoảng cách đặt biển tam giác (luật không ghi số mét). Hình minh hoạ, không theo nơi thật nào.

1. **BM086** – cua phải, tường rào và nhà che ô tô chết máy; vào cua ≈ 40 km/h (≈ 10 km/h lúc chạm). Nên làm: 18 km/h, tránh cách khoảng 1 m, không đè vạch liền, không phải dừng. **Khác ngân hàng**: dữ liệu gốc là cua trái quanh vách núi; đổi sang cua phải trong khu dân cư vì cua trái thì người đi bên phải nhìn được xa hơn, khó thành "khuất".
2. **BM088** – ô tô nổ lốp che người ôm lốp ở trước đầu xe (≈ 12 km/h lúc chạm). Nên làm: dừng, nhường ô tô ngược chiều, vòng rộng.
3. **BM089** – phố hẹp 6,8 m, xe cứu hộ đỗ kéo ô tô hỏng, che xe máy ngược chiều (≈ 31 km/h lúc chạm). Nên làm: dừng sau rào, nhường, thấy rõ cả cụm xe mới đi qua.
4. **BM090** – ô tô dừng xem và đám đông che người đi bộ (≈ 14 km/h lúc chạm). Nên làm: ≈ 10 km/h, dừng nhường. Thêm cảnh sát giao thông phân luồng theo thao tác "theo hướng dẫn" của ngân hàng.

**Cần thầy cô xem**: (a) BM089 xe cứu hộ đang đỗ: dẫn Điều 14 (vượt xe) hay Điều 17 khoản 2 điểm c (tránh chướng ngại vật) trước; (b) BM089 bản dựng cho đi qua sau khi đã nhường và nhìn rõ, còn ngân hàng nhấn mạnh "giữ sau đoàn xe cứu hộ"; (c) câu nhắc gọi 115 ở BM090 là phần viết thêm.

## Nhóm 19 – Đường nông thôn và hoạt động sản xuất (27/12/2026)

Dựng lại ở `scripts/diem-mu-canh/nhom19.ts`; ngân hàng không có BM092. Bề rộng đường, chiều cao hàng cây, bán kính quay, tốc độ, gia tốc, phản xạ 0,75 s là **số giả định**.

1. **BM091** – hàng cây cao hơn 3,8 m (ngân hàng ghi 2,4 m, thấp hơn máy gặt 3,4 m nên không che được) che máy gặt từ ruộng lên (≈ 30 km/h lúc chạm). Nên làm: máy gặt dừng trong lối ra, có người cảnh giới; Bạn giảm tốc đi qua rồi máy mới lên đường.
2. **BM093** – bụi cây che đàn bò; Đừng làm: bấm còi liên tục và tăng tốc, bò giật mình chạy vọt (≈ 47 km/h lúc chạm). Thêm biển W.230 và người chăn. Nên làm: dừng cách khoảng 8 m, chờ cả đàn qua hết.
3. **BM094** – máy kéo + rơ-moóc quay đầu trái qua khoảng sân bê tông ở ngã ba (dữ liệu gốc chỉ là rẽ phải vào nhánh nam, không khớp lời kể "quay đầu"); Bạn chen sát bánh trái (≈ 14 km/h lúc chạm). Nên làm: dừng ngoài vòng quay, chờ máy đi qua hẳn.
4. **BM095** – trẻ nhỏ chạy từ lối vườn giữa hai hàng rào cây (≈ 25 km/h lúc chạm). Nên làm có thêm **người lớn dắt** vì Điều 30 khoản 2 điểm a: trẻ dưới 07 tuổi qua đường phải có người lớn dẫn dắt.

**Cần thầy cô xem**: (a) BM091 lối từ ruộng lên đường có được coi là "đường nhánh" theo Điều 22 khoản 1 không; (b) BM094 Điều 15 khoản 4 cấm quay đầu ở "đường hẹp" – bản dựng cho máy kéo vòng qua khoảng sân rộng ở ngã ba, chưa trích khoản này; (c) BM093 bò giật mình vì còi là phần minh hoạ thêm.

## Nhóm 20 – Đường sắt và đường ngang (27/12/2026)

Ngân hàng không có BM099. Tàu dựng thành đầu máy 16 m + từng toa 19 m nối đuôi (loại `tau_hoa` đổi từ khối liền 60 m, thêm `toa_tau`). **Số giả định**: kích thước và tốc độ tàu (54 km/h; BM100 là 18 và 50 km/h), bề rộng đường 5 m và 7,2 m, vị trí nhà cách tim ray 9,4 m (BM096), vị trí vạch dừng, đèn báo, cần chắn, thời gian mở chắn 3 s, tốc độ và gia tốc phanh. Số km/h ở mốc va chạm với tàu là tốc độ của **tàu**.

1. **BM096** – *dựng lại 28/12/2026 theo góp ý của chủ dự án* (bản cũ là đường ngang không rào chắn, không báo hiệu – sai thực tế). Nay có người gác, đèn đỏ nháy, chuông, cần chắn; nhà hai bên vẫn che kín đường ray. **Đừng làm**: đèn đã nháy, cần đang hạ, Bạn tăng tốc lách qua; người gác chạy ra dang tay chặn, Bạn phanh gấp dừng giữa cần chắn và đường ray, tàu lướt qua ngay trước mặt. Cảnh này **không va chạm** nên khung kết quả ghi "Suýt bị tàu hoả tông" (trường `outcome.suyt`). **Nên làm**: dừng trước vạch khi đèn vừa nháy, tàu qua hết, chắn mở hẳn, nhìn hai phía rồi mới đi. Căn cứ đổi từ Điều 24 khoản 2 sang **khoản 1**. Lời ngân hàng (tên, mô tả, Đừng làm, Nên làm, bối cảnh) ghi đè ở `src/diemMu/chinhLoi.ts`, tệp ngân hàng giữ nguyên. Số giả định: cần hạ 4 s, đèn nháy trước khi hạ khoảng 3 s, tàu tới khoảng 6 s sau khi đèn nháy (ngoài thực tế báo trước lâu hơn nhiều, rút ngắn cho vừa cảnh), phanh gấp 5,5 m/s², tàu 54 km/h.
2. **BM097** – ngân hàng gộp Điều 24 khoản 1 và 2; bản dựng có đèn đỏ nháy và cần chắn đóng nên chỉ trích **khoản 1**. Thêm Điều 14 khoản 6 điểm đ (vượt ở nơi giao cắt đường sắt) và vạch tim liền vì Bạn vòng lên bên trái xe tải.
3. **BM098** – ngân hàng cho xe buýt đỗ sát đường ray (Điều 18 khoản 4 điểm m không cho dừng, đỗ ở đó). Bản dựng đổi thành xe buýt **dừng trước vạch để nhường người đi bộ** trên vạch kẻ đường, nên xe buýt làm đúng; từ 28/12/2026 đường ngang có đèn và cần chắn **đang mở** (không có tàu), Bạn vẫn dừng nhìn hai phía để an toàn; bỏ khoản 2 Điều 24 vì khoản đó dành cho đường ngang không có người gác, chắn, chuông, đèn.
4. **BM100** – hai đường ray; tàu thứ nhất chạy chậm che tàu thứ hai ngược chiều. Bản dựng chỉ trích khoản 1 (đèn đỏ, chắn đóng) và Điều 30 khoản 1 điểm b, bỏ khoản 2.

**Cần thầy cô xem**: (a) đồng phục người gác chắn (áo xanh, đai phản quang, cờ đỏ) chỉ là minh hoạ; (b) hình dạng đèn báo, cần chắn chỉ là minh hoạ; (c) BM097 lúc va chạm Bạn đi bên phần đường ngược chiều.

## Nhóm 21 – Đường cao tốc (28/12/2026)

Dựng lại ở `scripts/diem-mu-canh/nhom21.ts`; ngân hàng không có BM102, BM104. **Biển đổi mã**: ngân hàng ghi I.443, I.449 nhưng theo QCVN 41:2024/BGTVT đó là "Xe kéo rơ-moóc" và "Biển tên đường"; bản dựng dùng IE.467a (nhập làn) và IE.474 (lối ra), vẽ theo Hình 26a và hình biển IE.474. **Số giả định**: chiều dài làn tăng tốc 270 m và làn giảm tốc 170 m, bề rộng làn, tốc độ, gia tốc phanh, khoảng cách đặt biển tam giác, vị trí khe hở hộ lan. Hình minh hoạ, không theo tuyến thật nào.

1. **BM101** – xe tải che ô tô đang vượt nó rồi về làn phải. Đừng làm: Bạn không xi nhan, cắt vào trước đầu xe tải (≈ 28 km/h lúc chạm). Nên làm: xi nhan sớm, nhìn gương, ngoảnh nhìn, giảm tốc trên làn tăng tốc rồi nhập vào sau xe tải khoảng 41 m.
2. **BM103** – Bạn là tài xế xe hỏng. Đừng làm: xe lấn vạch, không bật đèn, đứng phía làn xe chạy; xe tải lách ra, ô tô bám sát sau xe tải mới thấy (≈ 63 km/h lúc chạm). Ô tô bám quá gần cũng là lỗi của xe đó. Nên làm: xe nằm trọn làn dừng khẩn cấp, đèn khẩn cấp, cọc và dây rào, biển tam giác, ra ngoài hộ lan rồi gọi báo.
3. **BM105** – Đừng làm: cắt sang phải khi ô tô ở làn phải còn trong vùng mù (xe chạy ≈ 80 km/h). Nên làm: xi nhan, nhìn, chuyển từng làn, vào làn giảm tốc rồi mới ra nhánh.

**Cần thầy cô xem**: (a) BM103 Điều 25 khoản 2 chỉ ghi khoảng cách đặt cảnh báo (150 m) cho trường hợp không đưa được xe vào làn dừng khẩn cấp; xe trong làn khẩn cấp thì bản dựng đặt gần, không nêu số mét; (b) người đứng đặt biển ngay trên cao tốc: thứ tự việc làm (đèn → cọc → biển → ra ngoài hộ lan) là phần sắp xếp minh hoạ; (c) hình hai biển IE vẽ lại theo quy chuẩn, cần đối chiếu bản in.

## Nhóm 22 – Hầm đường bộ (28/12/2026)

Dựng lại ở `scripts/diem-mu-canh/nhom22.ts`, hình hầm ở `Sim/Ham.tsx`, phép nhìn trong hầm ở `src/diemMu/scene/ham.ts`. Biển W.240 "Đường hầm" vẽ theo Hình C.42 QCVN 41:2024/BGTVT; P.127 số 50 và W.201b dùng lại hình có sẵn. **Số giả định**: kích thước hầm, bán kính cong 62 m (gắt hơn hầm thật để thấy rõ vách che), quãng nhìn rõ khi mắt chưa quen sáng – tối (14–18 m ở Đừng làm, 22–36 m ở Nên làm), tốc độ, gia tốc phanh, đèn đỏ cách cửa hầm 42 m, khoảng cách đặt biển tam giác. Hình minh hoạ, không theo hầm thật nào.

1. **BM106** – từ nắng vào hầm tối, xe tải chở nặng chạy chậm phía trước. Đừng làm: 60 km/h, không bật đèn (≈ 41 km/h lúc chạm). Nên làm: thấy biển thì giảm tốc, bật đèn chiếu gần, theo sau ≈ 26 m.
2. **BM107** – ra khỏi hầm bị chói, hàng xe chờ đèn đỏ kéo về gần cửa hầm. Đừng làm: 54 km/h (≈ 44 km/h lúc chạm). Nên làm: giảm tốc từ trong hầm, hạ tấm chắn nắng, dừng sau hàng xe.
3. **BM108** – bám xe tải ≈ 10 m, xe tải lách ra mới lộ ô tô hỏng. Đừng làm: ≈ 28 km/h lúc chạm. Nên làm: giãn khoảng cách, dừng trước biển cảnh báo, chờ làn trái trống, nhìn gương, xi nhan rồi vòng chậm.
4. **BM109** – hầm cong, vách che dòng xe đang dừng cả hai làn. Đừng làm: 65 km/h (≈ 25 km/h lúc chạm). Nên làm: ≈ 36 km/h, giữ làn, dừng nhẹ.

**Cần thầy cô xem**: (a) BM108 xe tải và Bạn vòng qua xe hỏng trong hầm có bị coi là "vượt" theo Điều 14 khoản 6 điểm k hay không; (b) luật chỉ ghi khoảng cách đặt cảnh báo xe hỏng "bảo đảm an toàn", bản dựng không nêu số mét; (c) hình biển W.240, P.127 vẽ lại, cần đối chiếu bản in.

## Nhóm 23 – Vòng xuyến (29/12/2026)

Dựng ở `scripts/diem-mu-canh/nhom23.ts`. Ngân hàng không có BM110, BM112.

- **Hình vòng xuyến là giả định:** đảo bán kính 14 m (BM113: 12 m), vành xe chạy 9 m chia hai làn, bốn nhánh vuông góc có dải phân cách, mỗi chiều một làn 3,5 m và một làn 3 m. Tốc độ 17–27 km/h, gia tốc, thời gian phản xạ 0,75 s, khoảng cách ô tô sau xe tải, chiều cao cây (2,6–3,2 m) cũng là số giả định.
- **Biển R.303** đặt ở cả bốn lối vào. Không vẽ vạch nhường đường 7.2 vì vạch này đi cùng biển W.208.
- **BM111:** ô tô khuất sau thân xe tải tới sau lúc Bạn bắt đầu vào vòng. Nên làm dừng ở mép vòng, đợi cả ô tô qua, nhìn trái rồi mới vào.
- **BM113:** ô tô chỉ khuất sau cây lúc Bạn còn ở xa; khi tới gần thì đã nhìn thấy được. Vì vậy cái sai được dựng là chỉ nhìn thoáng qua một lần rồi không nhìn trái lại, đúng lời ngân hàng "tưởng trống".
- **BM114:** Nên làm xi nhan phải ngay khi vào hẳn trong vòng để kịp nhường và đổi làn. Cần thầy cô xem: thời điểm bật xi nhan ra khỏi vòng xuyến (luật chỉ yêu cầu có tín hiệu trước khi chuyển làn, chuyển hướng).
- Căn cứ: BM111, BM113 Điều 22 khoản 3; BM114 Điều 13 khoản 2 và Điều 15 khoản 2 Luật 36/2024/QH15. Vẫn là đề xuất chờ thẩm định.

## Nhóm 24 – Bãi giữ xe và tầng hầm (30/12/2026)

Dựng ở `scripts/diem-mu-canh/nhom24.ts`, hình tầng hầm ở `src/pages/DiemMu/Sim/TangHam.tsx`. Ngân hàng không có BM116, BM118, BM119.

- **Kích thước tầng hầm là giả định:** lối đi rộng 7 m, dốc 15 % cao 2,85 m, cột cách nhau 8,4 m. Tốc độ, gia tốc, thời gian phản xạ, vị trí và độ cong của gương cầu lồi cũng là số giả định.
- **Tường, trần chỉ vẽ mặt trong** để góc Toàn cảnh nhìn vào được; góc Mắt bạn vẫn thấy hầm kín.
- **BM117:** Đừng làm tăng tốc trước khúc cong, lấn vạch vàng liền rồi va với ô tô xuống dốc. Nên làm thấy ô tô trong gương trước, thấy trực tiếp sau, dừng cho ô tô qua rồi mới lên dốc.
- **BM120:** xe van đỗ và cột che ô tô trên lối đi chung. Nên làm bật xi nhan, dừng ở mép hàng đỗ, nhìn hai bên rồi mới ra.
- **Cần thầy cô xem – phạm vi luật:** tầng hầm, bãi giữ xe riêng là đường nội bộ. Luật 36/2024/QH15 và QCVN 41:2024 áp dụng tới đâu ở đây chưa được xác định; căn cứ đang ghi là đề xuất, có ghi chú trên trang.
- **Cần thầy cô xem – BM117:** Điều 17 khoản 2 điểm b buộc xe xuống dốc nhường đường cho xe lên dốc, trong khi Nên làm là Bạn (sắp lên dốc) dừng cho ô tô qua. Cảnh dựng theo hướng phòng tránh vì hai bên chưa thấy nhau; cần xác nhận cách dạy này.

## Nhóm 25 – Cảng biển và logistics (30/12/2026)

Dựng ở `scripts/diem-mu-canh/nhom25.ts`, hình container, xe nâng, cẩu bờ ở `src/pages/DiemMu/Sim/CangBien.tsx`. Ngân hàng không có BM124.

- **Kích thước bãi là giả định:** ô xếp container 20 feet (6,1 m) hoặc 40 feet (12,2 m), rộng khoảng 2,5 m, mỗi tầng 2,6 m; bề rộng đường, lối đi bộ, vị trí người cảnh giới, tốc độ, gia tốc phanh, thời gian phản xạ cũng là số giả định. Cảng vẽ minh hoạ, không theo cảng thật nào.
- **BM121:** đường nhánh đặt bên phải Bạn nên Bạn phải nhường (Điều 22 khoản 2). Biển W.205b đặt trước ngã ba.
- **BM122:** vùng đỏ trước mũi xe nâng tính từ mắt người lái qua hai mép thùng 20 feet đang nâng (đáy thùng cách đất 0,9 m).
- **BM123:** cái va vào Bạn là rơ-moóc, không phải đầu kéo. Người cảnh giới chỉ có ở Nên làm.
- **BM125:** hàng xe container chỉ xếp ở làn sát lề, xe máy đi làn trong. Vạch qua đường ở phía sau đuôi hàng xe.
- **Cần thầy cô xem – BM122:** chưa có điều luật đường bộ phù hợp, trang đang ghi rõ là chưa xác định. Nên đối chiếu quy tắc an toàn của cảng.
- **Cần thầy cô xem – BM123:** Điều 16 khoản 1 là trách nhiệm của người lái khi lùi xe, không phải của người đi bộ. Điều 16 khoản 2 cấm lùi ở nơi tầm nhìn bị che khuất; chưa trích vì đây là bãi nội bộ có người cảnh giới.
- **Cần thầy cô xem – phạm vi luật:** BM121, BM123 diễn ra trên đường nội bộ của cảng; Luật 36/2024/QH15 áp dụng tới đâu chưa được xác định.

## Nhóm 26 – Khu công nghiệp và nhà máy (30/12/2026, nhóm cuối)

Dựng ở `scripts/diem-mu-canh/nhom26.ts`, hình xe nâng, kiện hàng, cổng nhà máy ở `src/pages/DiemMu/Sim/NhaMay.tsx`.

- **Số giả định:** tường rào cao 2,6 m, bề rộng cổng và đường, kích thước kiện hàng (cao 2,2 m, mắt người lái xe nâng 1,9 m), tốc độ, gia tốc phanh, thời gian phản xạ. Nhà máy vẽ minh hoạ.
- **BM126:** Bạn lái xe tải ra cổng, rẽ phải. Nên làm dừng hai lần: trước vỉa hè để nhường xe máy, rồi nhích đầu xe tới sát mép đường để nhìn hai phía.
- **BM127:** Đừng làm có hai lỗi: xe nâng chạy tiến khi hàng che kín phía trước, và Bạn bước vào lối xe. Nên làm: xe nâng chạy lùi, có người hướng dẫn; Bạn đứng chờ ngoài lối xe.
- **BM128:** xe buýt công nhân đỗ cách mép cổng hơn 5 m (Điều 18 khoản 4 điểm k) mà vẫn che đường chính. Bảo vệ cổng chỉ có ở Nên làm.
- **Cần thầy cô xem – BM126, BM128:** lối ra cổng nhà máy có được coi là "đường nhánh" để áp dụng Điều 22 khoản 1 hay không. Đang trích Điều 12 khoản 3 điểm c và Điều 15 khoản 2, 3 (rẽ phải là chuyển hướng), chưa trích Điều 22.
- **Cần thầy cô, chuyên gia xem – BM127:** quy tắc vận hành xe nâng nằm ngoài Luật 36/2024/QH15, trang ghi rõ như vậy.
- **Cần thầy cô xem – BM128:** hiệu lệnh của bảo vệ cổng không phải hiệu lệnh của người điều khiển giao thông; Bạn vẫn phải tự nhìn hai phía rồi mới ra.

## Căn cứ pháp luật tách theo Đừng làm / Nên làm (27/12/2026, góp ý của chủ dự án)

`can-cu.json` nay ghi hai danh sách cho mỗi tình huống: `sai` (điều bị làm trái) và `dung` (điều được làm đúng); khung Căn cứ pháp luật trên trang đổi theo cách làm đang xem. Đã soát lại cả 100 tình huống (nhóm 24–26 đã soát lại lúc dựng, 30/12). Tất cả vẫn là **đề xuất chờ thẩm định**.

- Có test quét mọi cảnh: Bạn đè hoặc qua vạch vàng liền ở Đừng làm thì phải trích Điều 11 khoản 2 điểm d + QCVN 41 vạch 1.2; Nên làm không được đè vạch liền.
- **BM005, BM076, BM078** đổi tim đường từ liền sang đứt. BM005: Nên làm phải sang trái để tránh xe đỗ. BM076, BM078: xe dài buộc phải lấn qua tim đường; QCVN 41:2024 mục G1.1 chỉ cho dùng vạch 1.2 khi làn đủ rộng cho xe lớn.
- Tình huống mà khoản luật là trách nhiệm của xe kia (BM008, BM011, BM015, BM042) có ghi chú riêng.
- **Cần thầy cô xem – BM010**: Điều 16 khoản 2 cấm lùi xe ở "nơi tầm nhìn bị che khuất", trong khi Nên làm là lùi thật chậm từ cổng nhà khuất ra đường. Chưa trích khoản này; cần xác định cách hiểu, hoặc đổi Nên làm thành quay đầu xe trong sân rồi tiến ra.
