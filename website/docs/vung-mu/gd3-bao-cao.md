# Vùng mù hình học – GĐ3: 6 loại xe, vùng quét khi rẽ, độ nhạy, so sánh định tính

> Sinh tự động bởi `npm run vision:gd3` · thông số 2026-11-10.1 · thuật toán 2026-11-10.gd2. **Mô hình hình học gần đúng, minh hoạ giáo dục; mọi thông số còn là giả định.** Vùng mù chi tiết từng xe: `docs/vung-mu/<xe>-bao-cao.md` (`npm run vision:compute -- <xe>`).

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

Gốc: (a) tổng 264,9 m² (trước 8,6, trái 64,7, phải 84,9, sau 106,7), dài trước 1,50 m · (b) tổng 30,1 m², hai bên 1,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -0,7% | -25,4% | +0,1% | +0,1% | -33,3% | +12,5% |
| Mắt thấp −10 cm | +1,2% | +34,1% | +0,5% | -0,1% | +33,3% | +12,5% |
| Ghế lệch sang phải +10 cm | +0,8% | +2,2% | -1,3% | +4,8% | +0,0% | -12,5% |
| Ghế lệch sang trái −10 cm | -1,3% | -5,1% | +1,0% | -1,9% | +0,0% | +12,5% |
| Ghế dịch lên trước +10 cm | -2,5% | -13,8% | -2,7% | -1,2% | -16,7% | -56,3% |
| Ghế dịch ra sau −10 cm | +3,4% | +0,0% | +2,9% | +8,5% | +0,0% | +206,3% |
| Gương xoay +5° | +7,6% | +0,0% | -0,8% | +12,1% | +0,0% | -93,8% |
| Gương xoay −5° | +5,9% | +0,0% | +8,9% | -1,8% | +0,0% | +218,8% |

### Xe tải thùng

Gốc: (a) tổng 206,7 m² (trước 9,4, trái 26,6, phải 39,7, sau 130,9), dài trước 1,65 m · (b) tổng 30,9 m², hai bên 3,5 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,0% | -22,5% | +0,2% | +0,0% | -30,3% | +5,4% |
| Mắt thấp −10 cm | +2,0% | +45,7% | +0,6% | -0,2% | +45,5% | -10,7% |
| Ghế lệch sang phải +10 cm | +2,1% | +4,6% | -0,6% | +10,3% | +0,0% | +314,3% |
| Ghế lệch sang trái −10 cm | -1,6% | -5,3% | +2,2% | -3,1% | +0,0% | -67,9% |
| Ghế dịch lên trước +10 cm | -3,4% | -9,9% | -5,8% | -0,7% | -15,2% | -91,1% |
| Ghế dịch ra sau −10 cm | +5,2% | +3,3% | +6,8% | +20,0% | +0,0% | +403,6% |
| Gương xoay +5° | +3,1% | +0,0% | +0,0% | +5,2% | +0,0% | -83,9% |
| Gương xoay −5° | +3,1% | +0,0% | +6,8% | -2,8% | +0,0% | +128,6% |

### Xe trộn bê tông

Gốc: (a) tổng 220,6 m² (trước 11,6, trái 33,4, phải 48,6, sau 126,9), dài trước 1,90 m · (b) tổng 29,7 m², hai bên 0,8 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | -1,2% | -23,1% | -0,1% | +0,0% | -26,3% | -8,3% |
| Mắt thấp −10 cm | +3,2% | +60,8% | +0,8% | -0,4% | +52,6% | +0,0% |
| Ghế lệch sang phải +10 cm | +0,6% | +3,8% | -1,2% | +4,3% | +0,0% | -25,0% |
| Ghế lệch sang trái −10 cm | -0,2% | -2,2% | +1,9% | -0,6% | +0,0% | +16,7% |
| Ghế dịch lên trước +10 cm | -1,4% | -0,5% | -4,1% | -0,9% | +0,0% | -58,3% |
| Ghế dịch ra sau −10 cm | +3,4% | +10,2% | +3,9% | +11,4% | +13,2% | +91,7% |
| Gương xoay +5° | +3,3% | +0,0% | -0,9% | +5,6% | +0,0% | -83,3% |
| Gương xoay −5° | +2,8% | +0,0% | +4,5% | -1,3% | +0,0% | +241,7% |

### Xe bồn chở xăng dầu

Gốc: (a) tổng 208,7 m² (trước 5,4, trái 31,6, phải 44,9, sau 126,9), dài trước 0,75 m · (b) tổng 24,0 m², hai bên 0,4 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | +0,0% | -1,2% | +0,0% | +0,0% | +0,0% | +0,0% |
| Mắt thấp −10 cm | +1,4% | +40,7% | +1,0% | +1,4% | +66,7% | +0,0% |
| Ghế lệch sang phải +10 cm | -0,1% | +8,1% | -1,7% | +0,0% | +0,0% | -42,9% |
| Ghế lệch sang trái −10 cm | -1,1% | -7,0% | +2,2% | -1,2% | +0,0% | +14,3% |
| Ghế dịch lên trước +10 cm | -2,6% | -5,8% | -4,5% | -1,6% | +0,0% | -100,0% |
| Ghế dịch ra sau −10 cm | +2,0% | +19,8% | +4,5% | +1,2% | +33,3% | +157,1% |
| Gương xoay +5° | +3,7% | +0,0% | -1,0% | +5,9% | +0,0% | -100,0% |
| Gương xoay −5° | +3,1% | +0,0% | +5,3% | -1,8% | +0,0% | +400,0% |

### Xe buýt, xe đưa đón học sinh

Gốc: (a) tổng 168,8 m² (trước 2,6, trái 20,3, phải 21,4, sau 124,5), dài trước 0,25 m · (b) tổng 18,4 m², hai bên 0,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | +0,0% | +0,0% | +0,0% | +0,0% | +0,0% | +0,0% |
| Mắt thấp −10 cm | -0,2% | +0,0% | +0,0% | -0,6% | +0,0% | +0,0% |
| Ghế lệch sang phải +10 cm | +0,5% | +22,0% | -4,7% | -0,3% | -100,0% | +0,0% |
| Ghế lệch sang trái −10 cm | -0,5% | -34,1% | +6,7% | +0,3% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -1,8% | +4,9% | -7,6% | +1,8% | -100,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +1,9% | -4,9% | +9,4% | -2,5% | +0,0% | +0,0% |
| Gương xoay +5° | +5,7% | +0,0% | +1,8% | +11,4% | +0,0% | +0,0% |
| Gương xoay −5° | +4,4% | +0,0% | +12,0% | +0,0% | +0,0% | +0,0% |

### Xe khách giường nằm

Gốc: (a) tổng 209,9 m² (trước 2,6, trái 44,8, phải 53,5, sau 109,1), dài trước 0,00 m · (b) tổng 21,8 m², hai bên 0,0 m².

| Thay đổi | (a) tổng | (a) trước | (a) phải | (a) trái | Dài trước | (b) hai bên |
|---|---|---|---|---|---|---|
| Mắt cao +10 cm | +0,0% | +0,0% | +0,0% | +0,1% | +0,0% | +0,0% |
| Mắt thấp −10 cm | -0,3% | +0,0% | -0,1% | -0,3% | +0,0% | +0,0% |
| Ghế lệch sang phải +10 cm | +0,8% | +29,3% | -1,8% | +2,2% | +0,0% | +0,0% |
| Ghế lệch sang trái −10 cm | -0,9% | -24,4% | +1,6% | -0,8% | +0,0% | +0,0% |
| Ghế dịch lên trước +10 cm | -1,9% | +17,1% | -3,7% | +0,1% | +0,0% | +0,0% |
| Ghế dịch ra sau −10 cm | +2,1% | +4,9% | +3,6% | +0,0% | +0,0% | +0,0% |
| Gương xoay +5° | +8,2% | +0,0% | -0,8% | +11,7% | +0,0% | +0,0% |
| Gương xoay −5° | +5,6% | +0,0% | +7,7% | -0,6% | +0,0% | +0,0% |

### Thông số ảnh hưởng mạnh nhất (trung bình |thay đổi| trên 6 xe và các chỉ số)

| Thay đổi | Trung bình | Lớn nhất |
|---|---|---|
| Gương xoay −5° | 29,6% | 400,0% |
| Ghế dịch ra sau −10 cm | 28,9% | 403,6% |
| Ghế lệch sang phải +10 cm | 16,7% | 314,3% |
| Ghế dịch lên trước +10 cm | 14,9% | 100,0% |
| Gương xoay +5° | 12,5% | 100,0% |
| Mắt thấp −10 cm | 11,6% | 66,7% |
| Ghế lệch sang trái −10 cm | 6,1% | 67,9% |
| Mắt cao +10 cm | 5,3% | 33,3% |

## 3. So sánh định tính với hình minh hoạ chính thống (đặc tả 8.6) – cấu hình (a) chỉ gương chính, người đi xe máy

| Xe | Bên phải mù rộng hơn bên trái (phải / trái m²) | Sát mũi xe (0,3 m, cao 1 m) mù | Sát cửa phụ bên phải mù | Sát cửa tài xế bên trái | Sau đuôi mù | Dài vùng mù trước mũi xe |
|---|---|---|---|---|---|---|
| Xe container (đầu kéo + sơ mi rơ moóc) | ✓ (84,9 / 64,7) | ✓ | ✓ | thấy | ✓ | 1,50 m |
| Xe tải thùng | ✓ (39,7 / 26,6) | ✓ | ✗ thấy | thấy | ✓ | 1,65 m |
| Xe trộn bê tông | ✓ (48,6 / 33,4) | ✓ | ✓ | thấy | ✓ | 1,90 m |
| Xe bồn chở xăng dầu | ✓ (44,9 / 31,6) | ✓ | ✓ | thấy | ✓ | 0,75 m |
| Xe buýt, xe đưa đón học sinh | ✓ (21,4 / 20,3) | ✗ | ✗ thấy | thấy | ✓ | 0,25 m |
| Xe khách giường nằm | ✓ (53,5 / 44,8) | ✗ | ✗ thấy | thấy | ✓ | 0,00 m |

Ghi chú: hình minh hoạ chính thống (khuyến cáo của Cục CSGT – chờ người dùng gửi bản gốc để đối chiếu nguyên văn) vẽ 4 vùng: trước mũi xe, hai bên (bên phải lớn hơn), sau đuôi. Mô hình cho đúng các đặc điểm này ở cấu hình chỉ có gương chính; khi thêm gương cầu lồi (giả định bán kính 0,4 m) vùng mù hai bên gần như biến mất – điểm khác lớn nhất, phụ thuộc thông số gương chưa có nguồn.

Thời gian chạy: 128 giây.