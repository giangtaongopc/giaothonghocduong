# Vùng mù hình học – Xe tải thùng (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-tai` · thông số 2026-11-12.1 · thuật toán 2026-11-11.guong-30 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 139 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 190,0 | 21,4 | 23,8 | 40,2 | 104,6 | 198,4 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 41,8 | 21,4 | 0,3 | 2,3 | 17,8 | 48,8 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 29,8 | 11,2 | 0,3 | 0,5 | 17,8 | 34,7 |
| Học sinh đi bộ | (d) + camera điểm mù | 29,0 | 10,9 | 0,3 | 0,0 | 17,8 | 33,2 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 174,6 | 9,0 | 23,2 | 37,4 | 105,0 | 183,6 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 27,8 | 9,0 | 0,0 | 1,0 | 17,8 | 35,7 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 23,8 | 5,2 | 0,0 | 0,7 | 17,8 | 28,3 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 22,8 | 5,0 | 0,0 | 0,0 | 17,8 | 26,4 |
| Người đi xe máy | (a) Chỉ gương chính | 177,4 | 11,2 | 23,5 | 37,9 | 104,9 | 187,0 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 30,4 | 11,2 | 0,2 | 1,2 | 17,8 | 38,7 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 24,8 | 6,2 | 0,2 | 0,6 | 17,8 | 30,0 |
| Người đi xe máy | (d) + camera điểm mù | 24,0 | 6,0 | 0,2 | 0,0 | 17,8 | 28,4 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 190,0 | 189,9 | 0,04% ✓ |
| Học sinh đi bộ | (b) | 41,8 | 41,7 | 0,29% ✓ |
| Học sinh đi bộ | (c) | 29,8 | 29,6 | 0,54% ✓ |
| Học sinh đi bộ | (d) | 29,0 | 28,9 | 0,42% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 174,6 | 174,3 | 0,18% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 27,8 | 27,7 | 0,43% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 23,8 | 23,6 | 0,68% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 22,8 | 22,7 | 0,53% ✓ |
| Người đi xe máy | (a) | 177,4 | 177,2 | 0,11% ✓ |
| Người đi xe máy | (b) | 30,4 | 30,2 | 0,53% ✓ |
| Người đi xe máy | (c) | 24,8 | 24,7 | 0,65% ✓ |
| Người đi xe máy | (d) | 24,0 | 23,9 | 0,34% ✓ |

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
