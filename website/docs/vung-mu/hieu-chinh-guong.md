# Hiệu chỉnh gương theo QCVN 33:2024/BGTVT

Sinh tự động bằng `npm run vision:calibrate` – không sửa tay.

**Căn cứ:** QCVN 09:2024/BGTVT Phụ lục C mục C.1 (xe phải lắp ít nhất 02 gương chính loại II hoặc III; loại I, IV, V, VI tuỳ chọn) và mục C.3 (phạm vi quan sát của gương lắp trên xe phải phù hợp Phụ lục A của QCVN 33:2024/BGTVT); QCVN 33:2024/BGTVT mục 2.1.3.1–2.1.3.2 (gương phẳng hoặc lồi; r ≥ 1200 mm loại II, ≥ 300 mm loại IV–V, ≥ 200 mm loại VI) và Phụ lục A.

**Cách làm:** với mỗi gương, thử các bán kính cong cho phép từ ít cong tới cong nhất (gương loại II: phẳng, 3 m, 2 m, 1,5 m, 1,2 m). Với mỗi bán kính, xoay hướng chỉnh giả định ±30° (ngang, dọc) bước 2° và kiểm từng điểm mặt đường bắt buộc có thấy qua gương từ tâm vùng mắt hay không (có tính thân xe che khuất). Chọn **gương ít cong nhất** có hướng thấy trọn vùng bắt buộc ("gương yếu nhất còn đạt quy chuẩn" – vùng mù lớn nhất có thể, nghiêng về phía an toàn cho học sinh); trong các hướng đạt, chọn hướng ở giữa vùng đạt.

**Giả định cách lấy mẫu:** "tới đường chân trời" lấy tới 60 m sau điểm mắt; dải 4,5 m của gương loại IV lấy từ 1,5 m tới 10 m sau điểm mắt (chỗ bắt đầu dải 15 m); "điểm mắt quan sát" = tâm vùng mắt. Vị trí lắp và cỡ mặt gương vẫn là giả định (lớn hơn cỡ tối thiểu Bảng 1 QCVN 33).

| Xe | Gương | Loại (QCVN 33) | Bán kính cong | Thấy vùng bắt buộc – hướng giả định | Sau hiệu chỉnh | Xoay ngang / dọc | Số điểm |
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

Gương KHÔNG ĐẠT giữ hướng giả định (specs.ts) – cần vị trí / cỡ gương thật (catalogue).
