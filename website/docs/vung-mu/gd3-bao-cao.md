# Vùng mù hình học – GĐ3: 6 loại xe, vùng quét khi rẽ, độ nhạy, so sánh định tính

> Sinh tự động bởi `npm run vision:gd3` · thông số 2026-11-11.2 · thuật toán 2026-11-10.gd2. **Mô hình hình học gần đúng, minh hoạ giáo dục; mọi thông số còn là giả định.** Vùng mù chi tiết từng xe: `docs/vung-mu/<xe>-bao-cao.md` (`npm run vision:compute -- <xe>`).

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

Gốc: (a) tổng 199,6 m² (trước 8,6, trái 49,9, phải 73,6, sau 67,6), dài trước 1,50 m · (b) tổng 28,8 m², hai bên 0,1 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,2% | -25,4% | +0,1% | +0,0% | -33,3% | +0,0% |
| Mắt thấp −10 cm | +1,6% | +34,1% | +0,3% | +0,1% | +33,3% | +50,0% |
| Ghế lệch sang phải +10 cm | +1,8% | +2,2% | -0,8% | +5,9% | +0,0% | +0,0% |
| Ghế lệch sang trái −10 cm | -1,0% | -5,1% | +0,8% | -2,6% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -2,5% | -13,8% | -2,9% | -1,1% | -16,7% | +0,0% |
| Ghế dịch ra sau −10 cm | +4,9% | +0,0% | +3,7% | +10,5% | +0,0% | +100,0% |
| Gương xoay +5° | -0,4% | +0,0% | -16,5% | +23,1% | +0,0% | +0,0% |
| Gương xoay −5° | +3,2% | +0,0% | +16,0% | -24,1% | +0,0% | +400,0% |

### Xe tải thùng

Gốc: (a) tổng 155,4 m² (trước 9,4, trái 21,4, phải 33,7, sau 90,9), dài trước 1,65 m · (b) tổng 27,4 m², hai bên 0,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,2% | -22,7% | +0,0% | +0,6% | -30,3% | +0,0% |
| Mắt thấp −10 cm | +2,9% | +45,3% | +0,0% | +0,0% | +45,5% | +0,0% |
| Ghế lệch sang phải +10 cm | +7,4% | +4,7% | +3,7% | +13,4% | +0,0% | +0,0% |
| Ghế lệch sang trái −10 cm | -1,6% | -6,0% | +0,7% | -2,3% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -3,5% | -10,0% | -6,7% | -0,9% | -15,2% | +0,0% |
| Ghế dịch ra sau −10 cm | +10,9% | +3,3% | +11,5% | +25,1% | +0,0% | +0,0% |
| Gương xoay +5° | -1,1% | +0,0% | -11,3% | +14,9% | +0,0% | +0,0% |
| Gương xoay −5° | +0,5% | +0,0% | +10,9% | -15,2% | +0,0% | +0,0% |

### Xe trộn bê tông

Gốc: (a) tổng 180,3 m² (trước 11,6, trái 27,4, phải 41,8, sau 99,4), dài trước 1,90 m · (b) tổng 28,9 m², hai bên 0,2 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,4% | -23,1% | +0,1% | +0,5% | -26,3% | +0,0% |
| Mắt thấp −10 cm | +4,2% | +60,8% | +0,9% | -0,2% | +52,6% | +33,3% |
| Ghế lệch sang phải +10 cm | +1,1% | +3,8% | -1,2% | +5,2% | +0,0% | +0,0% |
| Ghế lệch sang trái −10 cm | +0,2% | -2,2% | +2,2% | -0,5% | +0,0% | +66,7% |
| Ghế dịch lên trước +10 cm | -1,5% | -0,5% | -4,8% | -0,5% | +0,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +4,1% | +10,2% | +4,8% | +13,0% | +13,2% | +100,0% |
| Gương xoay +5° | +0,4% | +0,0% | -10,8% | +14,1% | +0,0% | +0,0% |
| Gương xoay −5° | +0,2% | +0,0% | +10,8% | -14,6% | +0,0% | +500,0% |

### Xe bồn chở xăng dầu

Gốc: (a) tổng 166,1 m² (trước 5,4, trái 25,4, phải 39,9, sau 95,3), dài trước 0,75 m · (b) tổng 23,7 m², hai bên 0,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | +0,0% | -1,2% | +0,2% | +0,0% | +0,0% | +0,0% |
| Mắt thấp −10 cm | +1,7% | +40,7% | +0,3% | +0,5% | +66,7% | mới xuất hiện |
| Ghế lệch sang phải +10 cm | +0,3% | +8,1% | -1,3% | +0,0% | +0,0% | +0,0% |
| Ghế lệch sang trái −10 cm | -0,2% | -7,0% | +1,6% | -1,0% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -1,8% | -5,8% | -5,0% | -1,0% | +0,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +2,6% | +19,8% | +4,9% | +1,7% | +33,3% | mới xuất hiện |
| Gương xoay +5° | +0,5% | +0,0% | -10,8% | +15,2% | +0,0% | mới xuất hiện |
| Gương xoay −5° | -0,5% | +0,0% | +10,5% | -16,2% | +0,0% | mới xuất hiện |

### Xe buýt, xe đưa đón học sinh

Gốc: (a) tổng 139,1 m² (trước 2,6, trái 18,6, phải 19,1, sau 98,9), dài trước 0,25 m · (b) tổng 18,2 m², hai bên 0,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | +0,0% | +0,0% | +0,0% | +0,3% | +0,0% | +0,0% |
| Mắt thấp −10 cm | +0,1% | +0,0% | +0,3% | +0,0% | +0,0% | +0,0% |
| Ghế lệch sang phải +10 cm | -0,2% | +22,0% | -5,6% | -1,0% | -100,0% | +0,0% |
| Ghế lệch sang trái −10 cm | +0,0% | -34,1% | +6,9% | +1,0% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -1,5% | +4,9% | -8,5% | +2,7% | -100,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +1,7% | -4,9% | +10,5% | -2,4% | +0,0% | +0,0% |
| Gương xoay +5° | +3,3% | +0,0% | -13,1% | +13,1% | +0,0% | +0,0% |
| Gương xoay −5° | -0,4% | +0,0% | +13,1% | -13,8% | +0,0% | +0,0% |

### Xe khách giường nằm

Gốc: (a) tổng 173,7 m² (trước 2,5, trái 39,4, phải 47,3, sau 84,5), dài trước 0,00 m · (b) tổng 21,6 m², hai bên 0,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -0,1% | +0,0% | +0,0% | +0,0% | +0,0% | +0,0% |
| Mắt thấp −10 cm | +0,1% | +0,0% | +0,0% | +0,0% | +0,0% | +0,0% |
| Ghế lệch sang phải +10 cm | +0,1% | +30,0% | -2,2% | -0,3% | +0,0% | +0,0% |
| Ghế lệch sang trái −10 cm | -0,1% | -25,0% | +1,7% | +0,2% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -1,6% | +17,5% | -4,1% | +0,3% | +0,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +1,8% | +2,5% | +3,8% | -0,5% | +0,0% | +0,0% |
| Gương xoay +5° | -0,6% | +0,0% | -15,1% | +16,7% | +0,0% | +0,0% |
| Gương xoay −5° | -0,1% | +2,5% | +14,0% | -17,8% | +0,0% | +0,0% |

### Thông số ảnh hưởng mạnh nhất (trung bình |thay đổi| trên 6 xe và các chỉ số)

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

## 3. So sánh định tính với hình minh hoạ chính thống (đặc tả 8.6) – cấu hình (a) chỉ gương chính, người đi xe máy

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