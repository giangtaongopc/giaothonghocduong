# Vùng mù hình học – Xe tải thùng (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-tai` · thông số 2026-11-11.2 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 97 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 164,9 | 17,9 | 21,8 | 34,8 | 90,4 | 178,7 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 36,7 | 17,9 | 0,2 | 0,5 | 18,1 | 46,9 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 27,8 | 9,5 | 0,2 | 0,0 | 18,1 | 33,6 |
| Học sinh đi bộ | (d) + camera điểm mù | 27,5 | 9,2 | 0,2 | 0,0 | 18,1 | 33,5 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 152,4 | 6,4 | 21,6 | 33,6 | 90,8 | 163,8 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 24,5 | 6,4 | 0,0 | 0,0 | 18,1 | 33,6 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 22,4 | 4,3 | 0,0 | 0,0 | 18,1 | 26,5 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 22,2 | 4,1 | 0,0 | 0,0 | 18,1 | 26,3 |
| Người đi xe máy | (a) Chỉ gương chính | 154,8 | 9,0 | 21,6 | 33,6 | 90,7 | 167,4 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 27,0 | 9,0 | 0,0 | 0,0 | 18,0 | 36,8 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 23,2 | 5,2 | 0,0 | 0,0 | 18,0 | 28,3 |
| Người đi xe máy | (d) + camera điểm mù | 23,0 | 4,9 | 0,0 | 0,0 | 18,0 | 28,1 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 164,9 | 164,7 | 0,15% ✓ |
| Học sinh đi bộ | (b) | 36,7 | 36,6 | 0,11% ✓ |
| Học sinh đi bộ | (c) | 27,8 | 27,7 | 0,29% ✓ |
| Học sinh đi bộ | (d) | 27,5 | 27,4 | 0,29% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 152,4 | 152,1 | 0,18% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 24,5 | 24,4 | 0,16% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 22,4 | 22,3 | 0,36% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 22,2 | 22,1 | 0,36% ✓ |
| Người đi xe máy | (a) | 154,8 | 154,4 | 0,26% ✓ |
| Người đi xe máy | (b) | 27,0 | 27,0 | 0,15% ✓ |
| Người đi xe máy | (c) | 23,2 | 23,2 | 0,17% ✓ |
| Người đi xe máy | (d) | 23,0 | 22,9 | 0,17% ✓ |

Kết luận: **ĐẠT** ở mọi tổ hợp.

## Hình

- Học sinh đi bộ (a): `docs/vung-mu/xe-tai-di-bo-a.svg`
- Học sinh đi bộ (b): `docs/vung-mu/xe-tai-di-bo-b.svg`
- Học sinh đi bộ (c): `docs/vung-mu/xe-tai-di-bo-c.svg`
- Học sinh đi bộ (d): `docs/vung-mu/xe-tai-di-bo-d.svg`
- Học sinh đi xe đạp / xe đạp điện (a): `docs/vung-mu/xe-tai-xe-dap-a.svg`
- Học sinh đi xe đạp / xe đạp điện (b): `docs/vung-mu/xe-tai-xe-dap-b.svg`
- Học sinh đi xe đạp / xe đạp điện (c): `docs/vung-mu/xe-tai-xe-dap-c.svg`
- Học sinh đi xe đạp / xe đạp điện (d): `docs/vung-mu/xe-tai-xe-dap-d.svg`
- Người đi xe máy (a): `docs/vung-mu/xe-tai-xe-may-a.svg`
- Người đi xe máy (b): `docs/vung-mu/xe-tai-xe-may-b.svg`
- Người đi xe máy (c): `docs/vung-mu/xe-tai-xe-may-c.svg`
- Người đi xe máy (d): `docs/vung-mu/xe-tai-xe-may-d.svg`
