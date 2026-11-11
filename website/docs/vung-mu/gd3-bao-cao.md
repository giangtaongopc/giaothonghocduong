# Vùng mù hình học – GĐ3: 6 loại xe, vùng quét khi rẽ, độ nhạy, so sánh định tính

> Sinh tự động bởi `npm run vision:gd3` · thông số 2026-11-12.1 · thuật toán 2026-11-11.guong-30. **Mô hình hình học gần đúng, minh hoạ giáo dục; mọi thông số còn là giả định.** Vùng mù chi tiết từng xe: `docs/vung-mu/<xe>-bao-cao.md` (`npm run vision:compute -- <xe>`).

## 1. Vùng quét khi rẽ (đặc tả mục 5)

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

## 2. Phân tích độ nhạy (đặc tả 8.5) – người đi xe máy, ô 0,25 m, 128×128 mẫu / gương

Thay đổi so với thông số gốc (%). Cột (a) chỉ gương chính, (b) thêm gương cầu lồi. "Dài trước" = chiều dài vùng mù trước mũi xe.

### Xe container (đầu kéo + sơ mi rơ moóc)

Gốc: (a) tổng 228,9 m² (trước 10,7, trái 59,6, phải 76,6, sau 82,1), dài trước 1,75 m · (b) tổng 32,6 m², hai bên 2,3 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,0% | -15,2% | -0,7% | +0,1% | -14,3% | -8,1% |
| Mắt thấp −10 cm | +3,4% | +62,6% | +1,6% | -0,1% | +57,1% | +16,2% |
| Ghế lệch sang phải +10 cm | +1,1% | +1,2% | -0,8% | +5,0% | +0,0% | -10,8% |
| Ghế lệch sang trái −10 cm | -0,4% | -5,8% | +1,0% | -1,6% | +0,0% | +5,4% |
| Ghế dịch lên trước +10 cm | -2,0% | -1,2% | -2,5% | -1,7% | +0,0% | -24,3% |
| Ghế dịch ra sau −10 cm | +4,6% | +11,1% | +2,7% | +9,7% | +14,3% | +35,1% |
| Gương xoay +5° | -0,6% | +0,0% | -15,0% | +18,6% | +0,0% | -40,5% |
| Gương xoay −5° | -0,1% | +0,0% | +14,4% | -18,4% | +0,0% | +89,2% |

### Xe tải thùng

Gốc: (a) tổng 177,4 m² (trước 11,0, trái 23,1, phải 37,8, sau 105,5), dài trước 1,90 m · (b) tổng 29,9 m², hai bên 1,3 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,8% | -23,3% | -0,7% | +0,3% | -26,3% | -15,0% |
| Mắt thấp −10 cm | +5,1% | +76,1% | +1,2% | +1,1% | +65,8% | +5,0% |
| Ghế lệch sang phải +10 cm | +1,2% | +3,4% | -2,0% | +11,9% | +0,0% | -20,0% |
| Ghế lệch sang trái −10 cm | -0,8% | -6,3% | +1,3% | -2,2% | +0,0% | +10,0% |
| Ghế dịch lên trước +10 cm | -2,0% | +1,1% | -5,5% | -1,6% | +0,0% | -50,0% |
| Ghế dịch ra sau −10 cm | +5,3% | +12,5% | +5,5% | +23,5% | +13,2% | +65,0% |
| Gương xoay +5° | -0,4% | +0,0% | -8,6% | +12,7% | +0,0% | -55,0% |
| Gương xoay −5° | -0,5% | +0,0% | +8,1% | -13,2% | +0,0% | +130,0% |

### Xe trộn bê tông

Gốc: (a) tổng 193,2 m² (trước 15,2, trái 29,6, phải 44,3, sau 104,2), dài trước 2,40 m · (b) tổng 34,4 m², hai bên 2,3 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -2,1% | -23,0% | -0,8% | +0,0% | -20,8% | -5,6% |
| Mắt thấp −10 cm | +4,8% | +54,7% | +1,1% | +1,1% | +41,7% | +16,7% |
| Ghế lệch sang phải +10 cm | +0,6% | +2,1% | -2,4% | +5,9% | +0,0% | -11,1% |
| Ghế lệch sang trái −10 cm | -0,2% | -3,7% | +1,4% | -0,6% | +0,0% | +11,1% |
| Ghế dịch lên trước +10 cm | -2,5% | -9,9% | -4,5% | -1,1% | -10,4% | -25,0% |
| Ghế dịch ra sau −10 cm | +3,8% | +7,4% | +4,2% | +12,3% | +10,4% | +36,1% |
| Gương xoay +5° | -0,4% | +0,0% | -8,9% | +12,3% | +0,0% | -41,7% |
| Gương xoay −5° | -0,1% | +0,0% | +9,0% | -12,9% | +0,0% | +100,0% |

### Xe bồn chở xăng dầu

Gốc: (a) tổng 183,9 m² (trước 7,7, trái 29,0, phải 41,7, sau 105,5), dài trước 1,25 m · (b) tổng 27,1 m², hai bên 1,6 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,0% | -16,3% | -0,9% | +0,4% | -20,0% | -11,5% |
| Mắt thấp −10 cm | +1,1% | +18,7% | +1,3% | -0,4% | +20,0% | +11,5% |
| Ghế lệch sang phải +10 cm | -0,1% | +4,9% | -1,5% | +0,2% | +0,0% | -11,5% |
| Ghế lệch sang trái −10 cm | -0,2% | -7,3% | +1,3% | -0,4% | +0,0% | +3,8% |
| Ghế dịch lên trước +10 cm | -2,4% | -17,9% | -4,8% | -0,9% | -20,0% | -30,8% |
| Ghế dịch ra sau −10 cm | +1,9% | +0,0% | +4,6% | +2,2% | +0,0% | +42,3% |
| Gương xoay +5° | -0,4% | +0,0% | -9,4% | +12,5% | +0,0% | -42,3% |
| Gương xoay −5° | -0,3% | +0,0% | +9,3% | -12,5% | +0,0% | +126,9% |

### Xe buýt, xe đưa đón học sinh

Gốc: (a) tổng 149,5 m² (trước 2,6, trái 19,6, phải 20,3, sau 107,0), dài trước 0,25 m · (b) tổng 17,9 m², hai bên 0,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | +0,0% | +0,0% | +0,3% | +0,6% | +0,0% | +0,0% |
| Mắt thấp −10 cm | +0,3% | +0,0% | +0,0% | +0,3% | +0,0% | +0,0% |
| Ghế lệch sang phải +10 cm | +0,0% | +21,4% | -4,9% | -0,6% | -100,0% | +0,0% |
| Ghế lệch sang trái −10 cm | +0,1% | -33,3% | +6,8% | +0,6% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -1,2% | +4,8% | -8,0% | +3,2% | -100,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +1,6% | -4,8% | +9,8% | -2,6% | +0,0% | +0,0% |
| Gương xoay +5° | -0,2% | +0,0% | -11,1% | +12,5% | +0,0% | +0,0% |
| Gương xoay −5° | -0,6% | +0,0% | +11,1% | -11,8% | +0,0% | +0,0% |

### Xe khách giường nằm

Gốc: (a) tổng 182,4 m² (trước 2,6, trái 42,1, phải 47,8, sau 90,0), dài trước 0,00 m · (b) tổng 21,4 m², hai bên 0,1 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -0,1% | +0,0% | +0,1% | +0,0% | +0,0% | +0,0% |
| Mắt thấp −10 cm | +0,2% | +0,0% | +0,0% | +0,0% | +0,0% | +0,0% |
| Ghế lệch sang phải +10 cm | +0,1% | +29,3% | -2,2% | +0,1% | +0,0% | +0,0% |
| Ghế lệch sang trái −10 cm | -0,6% | -24,4% | +1,7% | -0,6% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -1,3% | +17,1% | -3,9% | +0,4% | +0,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +1,5% | +4,9% | +3,8% | -0,7% | +0,0% | +0,0% |
| Gương xoay +5° | -0,6% | +0,0% | -13,9% | +14,7% | +0,0% | +0,0% |
| Gương xoay −5° | -0,7% | +0,0% | +12,8% | -15,6% | +0,0% | +0,0% |

### Thông số ảnh hưởng mạnh nhất (trung bình |thay đổi| trên 6 xe và các chỉ số)

| Thay đổi | Trung bình | Lớn nhất |
|---|---|---|
| Gương xoay −5° | 16,6% | 130,0% |
| Mắt thấp −10 cm | 13,0% | 76,1% |
| Ghế dịch lên trước +10 cm | 10,1% | 100,0% |
| Ghế dịch ra sau −10 cm | 9,9% | 65,0% |
| Gương xoay +5° | 9,2% | 55,0% |
| Ghế lệch sang phải +10 cm | 7,1% | 100,0% |
| Mắt cao +10 cm | 5,8% | 26,3% |
| Ghế lệch sang trái −10 cm | 3,7% | 33,3% |

## 3. So sánh định tính với hình minh hoạ chính thống (đặc tả 8.6) – cấu hình (a) chỉ gương chính, người đi xe máy

| Xe | Bên phải mù rộng hơn bên trái (phải / trái m²) | Sát mũi xe (0,3 m, cao 1 m) mù | Sát cửa phụ bên phải mù | Sát cửa tài xế bên trái | Sau đuôi mù | Dài vùng mù trước mũi xe |
|---|---|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | ✓ (76,6 / 59,6) | ✓ | ✓ | thấy | ✓ | 1,75 m |
| Xe tải thùng | ✓ (37,8 / 23,1) | ✓ | ✓ | thấy | ✓ | 1,90 m |
| Xe trộn bê tông | ✓ (44,3 / 29,6) | ✓ | ✓ | thấy | ✓ | 2,40 m |
| Xe bồn chở xăng dầu | ✓ (41,7 / 29,0) | ✓ | ✓ | thấy | ✓ | 1,25 m |
| Xe buýt, xe đưa đón học sinh | ✓ (20,3 / 19,6) | ✗ | ✗ thấy | thấy | ✓ | 0,25 m |
| Xe khách giường nằm | ✓ (47,8 / 42,1) | ✗ | ✗ thấy | thấy | ✓ | 0,00 m |

Ghi chú: hình minh hoạ chính thống (khuyến cáo của Cục CSGT – chờ người dùng gửi bản gốc để đối chiếu nguyên văn) vẽ 4 vùng: trước mũi xe, hai bên (bên phải lớn hơn), sau đuôi. Mô hình cho đúng các đặc điểm này ở cấu hình chỉ có gương chính; khi thêm gương cầu lồi (giả định bán kính 0,4 m) vùng mù hai bên gần như biến mất – điểm khác lớn nhất, phụ thuộc thông số gương chưa có nguồn.

Thời gian chạy: 81 giây.