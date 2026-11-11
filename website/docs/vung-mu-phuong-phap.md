# Phương pháp tính vùng mù hình học – Thoát Điểm Mù

> Sinh tự động bằng `npm run vision:method` (scripts/vision_method.ts) – không sửa tay. Phiên bản thông số **2026-11-11.2**, thuật toán **2026-11-10.gd2**.
> Hình minh hoạ: `docs/vung-mu/hinh/<xe>.png` (6 xe). Bảng thông số đầy đủ: `docs/vung-mu-thong-so.md`.

Vùng mù tính theo mô hình hình học (vị trí mắt tài xế, cabin, gương), mang tính minh họa; thực tế khác nhau theo từng mẫu xe.

---

## PHẦN A – DỄ HIỂU

### 1. Mô hình làm gì?

Tài xế chỉ thấy được một chỗ trên đường khi có **một đường nhìn không bị che** từ mắt tới chỗ đó: hoặc nhìn thẳng qua kính (kính chắn gió, kính cửa hai bên), hoặc nhìn vào gương rồi ánh nhìn **phản xạ** ra ngoài. Mô hình dựng lại cabin, thân xe, gương của từng loại xe bằng các khối hình học đơn giản, rồi **thử từng đường nhìn** (dò tia) tới mọi ô vuông 25 cm × 25 cm quanh xe:

- Nhìn thẳng: từ mắt tới ô, đường nhìn phải đi ra **qua ô kính** (không qua vách cabin, táp-lô, cột kính) và **không bị thân xe che**.
- Qua gương: đường nhìn từ mắt tới mặt gương, phản xạ theo đúng định luật phản xạ (góc tới bằng góc phản xạ – gương lồi thì pháp tuyến đổi theo từng điểm), rồi đi tới ô mà không bị thân xe che.
- Một ô là **vùng mù** khi người đứng ở đó **không lộ đủ** cho tài xế thấy bằng bất kỳ cách nào.

### 2. Người bị khuất cao bao nhiêu?

Mỗi người được biểu diễn bằng vài điểm đặc trưng theo chiều cao (giả định – chờ số liệu nhân trắc học):

| Người | Điểm đặc trưng |
|---|---|
| Học sinh đi bộ | Đỉnh đầu 1,3 m; Vai 1,1 m; Hông 0,7 m; Đầu gối 0,4 m |
| Học sinh đi xe đạp / xe đạp điện | Đỉnh mũ bảo hiểm 1,7 m; Vai 1,4 m; Yên xe 0,9 m; Bánh xe 0,4 m |
| Người đi xe máy | Đỉnh mũ bảo hiểm 1,6 m; Vai 1,3 m; Yên xe 0,8 m; Bánh xe 0,3 m |

**Tiêu chí "tài xế thấy"** (mặc định): thấy được **đỉnh đầu / đỉnh mũ**, hoặc thấy **≥ 30%** số điểm đặc trưng. Một người chỉ lộ chút ít không được tính là "thấy".

### 3. Gương: căn cứ quy chuẩn

- **QCVN 09:2024/BGTVT Phụ lục C mục C.1:** xe phải lắp ít nhất **02 gương chính loại II hoặc III**, mỗi bên một gương; gương loại I, IV (góc rộng), V (quan sát gần), VI (phía trước) là **tuỳ chọn** của nhà sản xuất. → **Vùng mù chuẩn** của trang web (sơ đồ đỏ, chấm điểm màn chơi) dùng **cấu hình (a) – chỉ 2 gương chính**, đúng mức bắt buộc.
- **QCVN 33:2024/BGTVT Phụ lục A:** mỗi loại gương phải cho người lái thấy một phần mặt đường quy định (gương chính: dải 1 m sát thân xe từ 4 m sau điểm mắt, dải 5 m từ 30 m). Mô hình **xoay gương** cho tới khi thấy trọn phần đường bắt buộc và chọn **gương ít cong nhất còn đạt** (mục 2.1.3.2: gương lồi r ≥ 1.200 mm với loại II) – nghĩa là vùng mù tính ra là **lớn nhất có thể** với một chiếc xe vẫn đúng quy chuẩn (nghiêng về phía an toàn cho học sinh).
- Phần "Thí nghiệm" trên trang cho bật thêm: (b) gương góc rộng, (c) gương quan sát gần + gương phía trước, (d) camera – để thấy vùng mù thu hẹp tới đâu.

### 4. Kết quả: 6 loại xe (cấu hình a, người đi xe máy)

| Xe | Phía trước (m²) | Bên phải | Bên trái | Phía sau | Tổng | Tổng – xe đạp | Tổng – đi bộ | Tổng nếu có gương góc rộng (b) |
|---|---|---|---|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | 8,6 | 73,5 | 49,7 | 66,9 | **198,7** | 196,7 | 208,8 | 28,5 |
| Xe tải thùng | 9,4 | 33,7 | 21,5 | 90,8 | **155,3** | 153,2 | 164,4 | 27,1 |
| Xe trộn bê tông | 11,6 | 41,8 | 27,4 | 99,3 | **180,0** | 178,2 | 192,4 | 28,9 |
| Xe bồn chở xăng dầu | 5,4 | 39,9 | 25,4 | 95,1 | **165,8** | 164,9 | 174,1 | 23,6 |
| Xe buýt, xe đưa đón học sinh | 2,6 | 19,1 | 18,5 | 98,5 | **138,6** | 138,8 | 138,5 | 18,2 |
| Xe khách giường nằm | 2,5 | 47,3 | 39,3 | 84,3 | **173,3** | 173,4 | 173,1 | 21,6 |

"Phía sau" tính tới hết khung lưới phía sau đuôi xe (10 m), hai bên tính tới 8 m ngoài thân xe – vùng mù thật còn kéo dài hơn khung tính.

**Thêm gương làm vùng mù nhỏ lại (m², người đi xe máy):**

| Xe | (a) 2 gương chính | (b) + góc rộng | (c) + quan sát gần, phía trước | (d) + camera |
|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | 198,7 | 28,5 | 27,0 | 26,1 |
| Xe tải thùng | 155,3 | 27,1 | 23,0 | 22,8 |
| Xe trộn bê tông | 180,0 | 28,9 | 26,8 | 25,4 |
| Xe bồn chở xăng dầu | 165,8 | 23,6 | 21,6 | 21,3 |
| Xe buýt, xe đưa đón học sinh | 138,6 | 18,2 | 18,1 | 17,2 |
| Xe khách giường nằm | 173,3 | 21,6 | 21,3 | 20,5 |

### 5. Mô hình cho thấy gì?

- **Bên phải luôn mù rộng hơn bên trái** (tài xế ngồi bên trái, gương phải ở xa) – ở cả 6 xe.
- **Ngay sát mũi xe** cabin cao (container, xe tải, xe trộn, xe bồn) che khuất người thấp; xe đầu bằng kính thấp (xe buýt, xe giường nằm) gần như chỉ còn "bóng" của hai cột kính.
- **Ngay sau đuôi xe** thân xe che kín – không gương nào thấy.
- **Gương chính chỉ bắt buộc thấy dải sát thân xe:** cách thân xe hơn một mét, ngang thân xe, là chỗ cả gương lẫn mắt tài xế không với tới (cấu hình bắt buộc tối thiểu).
- **Thêm gương góc rộng xoá gần hết vùng mù hai bên** – nhưng hình trong gương lồi rất nhỏ, tài xế liếc nhanh vẫn dễ bỏ sót; vì vậy màn chơi vẫn coi "chỉ hiện trong gương cầu lồi" là chỗ nguy hiểm.

### 6. Giới hạn của mô hình

- Kích thước xe, vị trí ghế lái, chỗ lắp và cỡ gương là **giả định** (chưa có catalogue): **425/454** thông số còn là giả định. Hình dạng vùng mù đúng về nguyên lý; con số cụ thể khác theo từng mẫu xe.
- Cabin, thân xe là **khối hộp**; chưa có gạt mưa, khung cửa, hàng hoá, người ngồi ghế phụ, kính bẩn / mưa / đêm.
- Tài xế được coi là quay đầu tối đa ±60° và thấy thêm ±60° quanh hướng nhìn; không mô hình sự chú ý (có thấy nhưng không để ý).
- Mặt đường phẳng, xe đi thẳng (trừ phần "vùng quét khi rẽ" và rơ moóc gập khi tính từng điểm).
- Người được biểu diễn bằng 4 điểm theo chiều cao, không có bề rộng thân người.

---

## PHẦN B – PHỤ LỤC KỸ THUẬT

### B1. Cảnh hình học (src/game/vision/scene.ts)

- Toạ độ `[u, v, z]`: u sang phải, v về phía trước (âm = sau cản trước), z lên; gốc tại tâm cản trước trên mặt đường.
- Cabin: hộp kín; **ô kính** = kính chắn gió (trên mép táp-lô, giữa hai cột A) + kính cửa trái / phải (giữa bệ cửa và mép trên, trước mép sau kính).
- Vật che: thân sau / bồn / khoang khách (hộp), rơ moóc (hộp xoay quanh chốt kéo khi gập), khung gầm đầu kéo, chính cabin (với tia đi từ gương).
- **Vùng mắt:** tâm + 6 điểm biên của elipxoit (ngang ±0,10 m, dọc ±0,05 m, trước–sau ±0,10 m). Một điểm thấy được nếu thấy từ ÍT NHẤT một điểm của vùng mắt.
- **Gương:** hướng chỉnh `aim` = tia phản xạ tại tâm gương; pháp tuyến n ∝ aim − d₀ (d₀: mắt → tâm gương); gương lồi: tâm cầu = tâm gương − n·r.

### B2. Thuật toán (src/game/vision/trace.ts)

```
với mỗi loại người, mỗi ô lưới 0,25 m quanh xe:
  NHÌN TRỰC TIẾP – dò ngược: với mỗi điểm đặc trưng (± 0.1 m), với mỗi điểm mắt:
      tia mắt → điểm: ra khỏi cabin qua ô kính? lệch hướng ≤ quay đầu + nửa góc nhìn? không bị vật che chắn?
  QUA GƯƠNG – dò thuận: lấy mẫu N×N điểm trên mặt gương (N = 256), với mỗi điểm mắt:
      tia mắt → điểm gương (ra qua ô kính) → phản xạ r = d − 2(d·n)n → đi tới độ cao từng điểm đặc trưng,
      đánh dấu mọi ô trong VẾT CHÙM TIA (bán kính theo khoảng cách giữa các tia), dừng khi gặp vật che
  CAMERA – dò thuận trong hình chóp góc nhìn
  PHÂN LOẠI ô theo cấu hình gương: trực tiếp / chỉ qua gương / chỉ qua camera / MÙ (tiêu chí mục A2)
```

- Hội tụ: so diện tích vùng mù với N và 2N tia / cạnh gương – phải đổi < 2% (đặc tả 3.4).
- **Truy vấn từng điểm (src/game/vision/query.ts)** cho thời gian thực (màn chơi, chế độ lái, thuật toán A): gương phẳng – phương pháp ảnh ảo; gương lồi – lặp tìm điểm phản xạ (pháp tuyến là phân giác); camera – thử hình chóp. Dùng CÙNG cảnh và cùng phép thử che khuất với bản đồ.
- **Hiệu chỉnh gương (src/game/vision/calibrate.ts):** điểm mặt đường bắt buộc theo QCVN 33 Phụ lục A; thử bán kính cho phép từ ít cong tới cong nhất, xoay hướng ±30° (bước 2°), chọn gương ít cong nhất có hướng thấy 100%, hướng ở giữa vùng đạt.

### B3. Hiệu chỉnh gương theo QCVN 33:2024 (docs/vung-mu/hieu-chinh-guong.md)

| Xe | Gương |Loại (QCVN 33) | Bán kính cong | Thấy vùng bắt buộc – hướng giả định | Sau hiệu chỉnh | Xoay ngang / dọc | Số điểm |
|---|---|---|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | left-main | II (chính) | 2 m | 98% | 100% ✓ | 2° / -10° | 129 |
| Xe container (đầu kéo + sơ mi rơ moóc) | right-main | II (chính) | 3 m | 95% | 100% ✓ | -2° / -8° | 129 |
| Xe container (đầu kéo + sơ mi rơ moóc) | left-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | -4° / -4° | 112 |
| Xe container (đầu kéo + sơ mi rơ moóc) | right-wide | IV (góc rộng) | 0,4 m | 99% | 100% ✓ | 6° / 4° | 112 |
| Xe container (đầu kéo + sơ mi rơ moóc) | right-close | V (quan sát gần) | 0,6 m | 28% | 100% ✓ | -26° / 18° | 60 |
| Xe container (đầu kéo + sơ mi rơ moóc) | front | VI (phía trước) | 0,2 m | 2% | 55% ✗ KHÔNG ĐẠT | 30° / 14° | 42 |
| Xe tải thùng | left-main | II (chính) | 2 m | 100% | 100% ✓ | 2° / -8° | 129 |
| Xe tải thùng | right-main | II (chính) | 2 m | 98% | 100% ✓ | 0° / -8° | 129 |
| Xe tải thùng | left-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | -4° / -2° | 112 |
| Xe tải thùng | right-wide | IV (góc rộng) | 0,3 m | 95% | 100% ✓ | 16° / 10° | 112 |
| Xe tải thùng | right-close | V (quan sát gần) | 0,5 m | 20% | 95% ✗ KHÔNG ĐẠT | -14° / 20° | 60 |
| Xe tải thùng | front | VI (phía trước) | 0,2 m | 43% | 85% ✗ KHÔNG ĐẠT | 28° / -2° | 40 |
| Xe trộn bê tông | left-main | II (chính) | 2 m | 98% | 100% ✓ | 4° / -10° | 129 |
| Xe trộn bê tông | right-main | II (chính) | 3 m | 95% | 100% ✓ | -2° / -10° | 129 |
| Xe trộn bê tông | left-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | -4° / -4° | 112 |
| Xe trộn bê tông | right-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | 4° / 0° | 112 |
| Xe trộn bê tông | right-close | V (quan sát gần) | 0,6 m | 37% | 100% ✓ | -26° / 16° | 60 |
| Xe trộn bê tông | front | VI (phía trước) | 0,2 m | 0% | 43% ✗ KHÔNG ĐẠT | 30° / 16° | 42 |
| Xe bồn chở xăng dầu | left-main | II (chính) | 2 m | 98% | 100% ✓ | 2° / -10° | 129 |
| Xe bồn chở xăng dầu | right-main | II (chính) | 3 m | 95% | 100% ✓ | -2° / -8° | 129 |
| Xe bồn chở xăng dầu | left-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | -4° / -4° | 112 |
| Xe bồn chở xăng dầu | right-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | 4° / 0° | 112 |
| Xe bồn chở xăng dầu | right-close | V (quan sát gần) | 0,6 m | 28% | 97% ✗ KHÔNG ĐẠT | -26° / 18° | 60 |
| Xe bồn chở xăng dầu | front | VI (phía trước) | 0,2 m | 43% | 86% ✗ KHÔNG ĐẠT | 24° / -6° | 42 |
| Xe buýt, xe đưa đón học sinh | left-main | II (chính) | 2 m | 100% | 100% ✓ | 4° / -6° | 129 |
| Xe buýt, xe đưa đón học sinh | right-main | II (chính) | 3 m | 98% | 100% ✓ | 0° / -8° | 129 |
| Xe buýt, xe đưa đón học sinh | left-wide | IV (góc rộng) | 0,4 m | 99% | 100% ✓ | -4° / -2° | 112 |
| Xe buýt, xe đưa đón học sinh | right-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | 2° / 0° | 112 |
| Xe buýt, xe đưa đón học sinh | right-close | V (quan sát gần) | 0,4 m | 73% | 100% ✓ | -30° / 10° | 55 |
| Xe buýt, xe đưa đón học sinh | front | VI (phía trước) | 0,2 m | 63% | 98% ✗ KHÔNG ĐẠT | 30° / -24° | 40 |
| Xe khách giường nằm | left-main | II (chính) | 2 m | 100% | 100% ✓ | 4° / -8° | 129 |
| Xe khách giường nằm | right-main | II (chính) | 3 m | 98% | 100% ✓ | -2° / -8° | 129 |
| Xe khách giường nằm | left-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | -4° / -4° | 112 |
| Xe khách giường nằm | right-wide | IV (góc rộng) | 0,4 m | 100% | 100% ✓ | 4° / 0° | 112 |
| Xe khách giường nằm | right-close | V (quan sát gần) | 0,4 m | 80% | 100% ✓ | -24° / 12° | 60 |
| Xe khách giường nằm | front | VI (phía trước) | 0,3 m | 62% | 100% ✓ | 20° / -30° | 42 |

### B4. Kiểm chứng (đặc tả mục 8)

**8.1–8.4 test tự động** (`src/game/vision/*.test.ts`, chạy mỗi lần build): phản xạ gương phẳng = ảnh ảo đối xứng; tấm chắn đơn giản che đúng; gương lồi thấy rộng hơn gương phẳng cùng cỡ; xe đối xứng + tài xế giữa → vùng mù đối xứng; thêm gương / camera không bao giờ làm vùng mù lớn hơn; người thấp hơn → vùng mù phía trước không nhỏ hơn.

**8.3 Hội tụ** (N = 256 so với 512 tia / cạnh gương, mọi loại người × cấu hình):

| Xe | Chênh lệch diện tích lớn nhất | Số phép so | Kết quả |
|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | 0,2% | 12 | ĐẠT |
| Xe tải thùng | 0,4% | 12 | ĐẠT |
| Xe trộn bê tông | 0,5% | 12 | ĐẠT |
| Xe bồn chở xăng dầu | 0,7% | 12 | ĐẠT |
| Xe buýt, xe đưa đón học sinh | 0,5% | 12 | ĐẠT |
| Xe khách giường nằm | 0,4% | 12 | ĐẠT |

**8.7 Đồng nhất 2D–3D** – bản đồ tính sẵn so với hàm truy vấn từng điểm (cấu hình b, người đi xe máy), 1.000 ô ngẫu nhiên, bỏ ô biên vùng mù:

| Xe | Ô đem so (không ở biên) | Ô biên bỏ qua | Ô lệch | Tỉ lệ lệch |
|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | 937 | 63 | 0 | 0,0% |
| Xe buýt, xe đưa đón học sinh | 938 | 62 | 0 | 0,0% |

**8.5 Độ nhạy** (đổi chiều cao mắt ±10 cm, góc gương ±5°, vị trí ghế ±10 cm – docs/vung-mu/gd3-bao-cao.md):

(trung bình |thay đổi| trên 6 xe và các chỉ số)

| Thay đổi | Trung bình | Lớn nhất |
|---|---|---|
| Gương xoay −5° | 31,0% | 500,0% |
| Mắt thấp −10 cm | 13,6% | 66,7% |
| Ghế dịch ra sau −10 cm | 11,6% | 100,0% |
| Ghế dịch lên trước +10 cm | 6,5% | 100,0% |
| Ghế lệch sang phải +10 cm | 6,2% | 100,0% |
| Gương xoay +5° | 5,2% | 23,1% |
| Ghế lệch sang trái −10 cm | 4,7% | 66,7% |
| Mắt cao +10 cm | 4,7% | 33,3% |

**8.6 So sánh định tính với hình minh hoạ chính thống:**

với hình minh hoạ chính thống (đặc tả 8.6) – cấu hình (a) chỉ gương chính, người đi xe máy

| Xe | Bên phải mù rộng hơn bên trái (phải / trái m²) | Sát mũi xe (0,3 m, cao 1 m) mù | Sát cửa phụ bên phải mù | Sát cửa tài xế bên trái | Sau đuôi mù | Dài vùng mù trước mũi xe |
|---|---|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | ✓ (73,6 / 49,9) | ✓ | ✗ thấy | thấy | ✓ | 1,50 m |
| Xe tải thùng | ✓ (33,7 / 21,4) | ✓ | ✗ thấy | thấy | ✓ | 1,65 m |
| Xe trộn bê tông | ✓ (41,8 / 27,4) | ✓ | ✗ thấy | thấy | ✓ | 1,90 m |
| Xe bồn chở xăng dầu | ✓ (39,9 / 25,4) | ✓ | ✗ thấy | thấy | ✓ | 0,75 m |
| Xe buýt, xe đưa đón học sinh | ✓ (19,1 / 18,6) | ✗ | ✗ thấy | thấy | ✓ | 0,25 m |
| Xe khách giường nằm | ✓ (47,3 / 39,4) | ✗ | ✗ thấy | thấy | ✓ | 0,00 m |

Ghi chú: hình minh hoạ chính thống (khuyến cáo của Cục CSGT – chờ người dùng gửi bản gốc để đối chiếu nguyên văn) vẽ 4 vùng: trước mũi xe, hai bên (bên phải lớn hơn), sau đuôi. Mô hình cho đúng các đặc điểm này ở cấu hình chỉ có gương chính; khi thêm gương cầu lồi (giả định bán kính 0,4 m) vùng mù hai bên gần như biến mất – điểm khác lớn nhất, phụ thuộc thông số gương chưa có nguồn.

Thời gian chạy: 121 giây.

Câu khuyến cáo của Cục Cảnh sát giao thông ("Không thấy gương chiếu hậu của xe lớn – Tuyệt đối không đi gần!") **chưa có văn bản gốc trong kho** – chưa đưa lên trang.

### B5. Vùng quét khi rẽ

(đặc tả mục 5)

Bán kính quay = bán kính nhỏ nhất của tâm cầu sau theo góc lái tối đa (chiều dài cơ sở / tan góc lái) – trường hợp quét nhiều nhất. Vùng quét = phần thân xe đi qua NGOÀI hành lang của đầu xe (rộng bằng thân xe, dọc theo đường đi tâm cản trước).

| Xe | Bán kính quay (m) | Rẽ phải 90° – phía trong cua: diện tích (m²) / cắt vào sâu (m) | Rẽ phải – phía ngoài cua: m² / văng ra (m) | Quay đầu – trong: m² / sâu (m) | Quay đầu – ngoài: m² / m |
|---|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | 4,3 | 73,5 / 4,90 | 8,1 / 0,41 | 128,1 / 4,18 | 12,7 / 1,20 |
| Xe tải thùng | 5,6 | 23,4 / 2,61 | 1,6 / 0,45 | 46,8 / 2,61 | 1,6 / 0,45 |
| Xe trộn bê tông | 7,4 | 36,8 / 2,99 | 2,0 / 0,20 | 73,0 / 2,99 | 2,0 / 0,20 |
| Xe bồn chở xăng dầu | 7,0 | 32,0 / 2,85 | 2,3 / 0,30 | 65,9 / 2,85 | 1,0 / 0,30 |
| Xe buýt, xe đưa đón học sinh | 4,6 | 20,6 / 2,64 | 1,7 / 0,30 | 40,5 / 2,64 | 1,7 / 0,30 |
| Xe khách giường nằm | 7,4 | 54,3 / 4,10 | 4,2 / 0,60 | 107,1 / 4,10 | 4,2 / 0,60 |

Hình: `docs/vung-mu/<xe>-quet-re-phai.svg`, `…-quet-quay-dau.svg` (cam chấm: phía trong cua; tím gạch: phía ngoài cua; nét đứt xanh: đường đi tâm cản trước).

### B6. Dùng chung một nguồn

| Nơi dùng | Cách dùng |
|---|---|
| Trang chuyên đề (sơ đồ 6 xe, câu chuyện 3D) | đa giác 4 vùng từ `data/zones.json` (cấu hình a, người đi xe đạp) |
| Thí nghiệm trên trang chuyên đề | bảng tra `data/<xe>.json` (3 người × 4 cấu hình) + mô hình 3D sinh từ cảnh (model3d.ts) |
| 3 màn chơi (6 xe) | vùng mù = đa giác hình học (heavy.ts); nhìn từ ghế lái = truy vấn từng điểm (query.ts); vị trí ô / xe máy tự dời theo hình học từng xe |
| Chế độ lái xe | cabin + gương sinh từ thông số (cabin.ts), tầm nhìn = truy vấn từng điểm |
| Thuật toán A (kiểm định tình huống) | tầm nhìn tài xế xe lớn = truy vấn từng điểm (motorbikeVisibility → query.ts); "chỉ thấy qua gương cầu lồi" được tính như khuất (đúng cấu hình chuẩn) |

### B7. Nguồn thông số

| Mã | Loại | Nội dung | Đang dùng |
|---|---|---|---|
| `tt12-d10k1` | van-ban | Thông tư 12/2025/TT-BXD (Bộ Xây dựng), Điều 10 khoản 1 – ngưỡng hàng siêu trường | – |
| `qcvn09-2024-pl-c` | quy-chuan | QCVN 09:2024/BGTVT (ban hành theo Thông tư 48/2024/TT-BGTVT), Phụ lục C mục C.1 – số lượng, loại thiết bị quan sát gián tiếp | có |
| `qcvn09-2024-2111` | quy-chuan | QCVN 09:2024/BGTVT mục 2.1.1.1 – kích thước giới hạn cho phép của xe | – |
| `qcvn33-2024-2132` | quy-chuan | QCVN 33:2024/BGTVT (gương dùng cho xe ô tô, tham khảo UNECE R46 Rev.7) mục 2.1.3.1–2.1.3.2 – gương phẳng hoặc lồi, bán kính cong tối thiểu | có |
| `qcvn33-2024-pl-a` | quy-chuan | QCVN 33:2024/BGTVT Phụ lục A – phạm vi quan sát (QCVN 09:2024 Phụ lục C mục C.3 áp cho gương lắp trên xe) | – |
| `mo-hinh-2026-10` | giả định | Kế thừa mô hình minh hoạ hiện có của dự án (src/game/logic/heavy.ts, bigVehicles.ts – 10/2026) | có |
| `gd-cabin` | giả định | Hình học cabin rút gọn (khối hộp + ô kính + cột A/B) | có |
| `gd-mat` | giả định | Vùng mắt tài xế (tâm + bán kính) và biên độ quay đầu | có |
| `gd-guong` | giả định | Gương chiếu hậu: vị trí, cỡ mặt gương, hướng chỉnh, bán kính cong | có |
| `gd-camera` | giả định | Camera điểm mù (cấu hình d) | có |
| `gd-dong-hoc` | giả định | Thông số động học (góc lái tối đa, góc gập tối đa, vị trí chốt kéo) | có |
| `gd-nguoi` | giả định | Chiều cao người bị khuất (trẻ đi bộ, đi xe đạp, đi xe máy) | – |

### B8. Tái lập kết quả

```
npm run vision:calibrate   # hiệu chỉnh gương theo QCVN 33 → data/mirrorCalibration.ts
npm run vision:specs-doc   # bảng thông số → docs/vung-mu-thong-so.md
npm run vision:export      # bản đồ tính sẵn 6 xe → data/<xe>.json + zones.json (~45 phút)
npm run vision:compute -- <xe>   # báo cáo + hội tụ từng xe → docs/vung-mu/<xe>-bao-cao.md
npm run vision:gd3         # vùng quét, độ nhạy, so sánh → docs/vung-mu/gd3-bao-cao.md
npm run vision:figures     # 6 hình SVG → docs/vung-mu/hinh/ (PNG: chụp SVG bằng trình duyệt, tỉ lệ 2x)
npm run vision:method      # tài liệu này
```

### B9. Còn cần nguồn

- Catalogue 6 xe: kích thước, vị trí ghế lái (điểm H), chỗ lắp + cỡ gương, bán kính quay vòng – thay 425 thông số giả định.
- Bảng chiều cao học sinh 11–15 tuổi (THCS) – thay chiều cao người đi xe đạp tạm 1,70 m.
- Văn bản gốc khuyến cáo "4 vùng mù" của Cục Cảnh sát giao thông.
- Gương quan sát gần (loại V) và gương phía trước (loại VI) của một số xe chưa đạt phạm vi QCVN 33 với vị trí / cỡ giả định – cần vị trí, cỡ gương thật (chỉ ảnh hưởng cấu hình c, d).
