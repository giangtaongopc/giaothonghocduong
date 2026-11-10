# Vùng mù hình học – Xe tải thùng (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-tai` · thông số 2026-11-10.1 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 109 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 219,9 | 17,9 | 28,4 | 44,0 | 129,6 | 235,2 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 39,6 | 17,9 | 0,1 | 3,5 | 18,1 | 51,8 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 30,8 | 9,5 | 0,1 | 3,1 | 18,1 | 38,5 |
| Học sinh đi bộ | (d) + camera điểm mù | 27,4 | 9,2 | 0,1 | 0,0 | 18,1 | 33,4 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 207,0 | 10,0 | 26,4 | 41,0 | 129,6 | 222,8 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 31,7 | 10,0 | 0,0 | 3,6 | 18,1 | 44,3 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 27,4 | 5,7 | 0,0 | 3,6 | 18,1 | 35,1 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 23,6 | 5,5 | 0,0 | 0,0 | 18,1 | 29,2 |
| Người đi xe máy | (a) Chỉ gương chính | 205,4 | 9,0 | 26,3 | 40,6 | 129,6 | 220,0 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 30,4 | 9,0 | 0,0 | 3,3 | 18,1 | 42,6 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 26,6 | 5,2 | 0,0 | 3,3 | 18,1 | 34,2 |
| Người đi xe máy | (d) + camera điểm mù | 23,0 | 4,9 | 0,0 | 0,0 | 18,1 | 28,1 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 219,9 | 219,8 | 0,07% ✓ |
| Học sinh đi bộ | (b) | 39,6 | 39,5 | 0,30% ✓ |
| Học sinh đi bộ | (c) | 30,8 | 30,6 | 0,52% ✓ |
| Học sinh đi bộ | (d) | 27,4 | 27,4 | 0,29% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 207,0 | 206,9 | 0,04% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 31,7 | 31,5 | 0,63% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 27,4 | 27,2 | 0,88% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 23,6 | 23,4 | 0,51% ✓ |
| Người đi xe máy | (a) | 205,4 | 205,4 | 0,02% ✓ |
| Người đi xe máy | (b) | 30,4 | 30,2 | 0,53% ✓ |
| Người đi xe máy | (c) | 26,6 | 26,4 | 0,61% ✓ |
| Người đi xe máy | (d) | 23,0 | 22,9 | 0,35% ✓ |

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
