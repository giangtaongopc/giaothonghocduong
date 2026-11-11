# Vùng mù hình học – Xe bồn chở xăng dầu (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-bon-xang-dau` · thông số 2026-11-11.2 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 119 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 179,8 | 10,3 | 26,7 | 43,7 | 99,0 | 190,7 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 30,4 | 10,3 | 0,4 | 1,0 | 18,7 | 37,9 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 24,2 | 5,2 | 0,4 | 0,0 | 18,7 | 28,4 |
| Học sinh đi bộ | (d) + camera điểm mù | 23,7 | 4,6 | 0,4 | 0,0 | 18,7 | 27,4 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 170,8 | 4,3 | 26,3 | 41,1 | 99,1 | 181,2 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 23,4 | 4,3 | 0,2 | 0,2 | 18,6 | 30,2 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 22,0 | 3,2 | 0,2 | 0,0 | 18,6 | 24,6 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 21,6 | 2,9 | 0,2 | 0,0 | 18,6 | 24,5 |
| Người đi xe máy | (a) Chỉ gương chính | 172,6 | 5,7 | 26,6 | 41,2 | 99,1 | 181,8 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 25,0 | 5,7 | 0,4 | 0,4 | 18,6 | 30,4 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 22,6 | 3,7 | 0,3 | 0,0 | 18,6 | 24,7 |
| Người đi xe máy | (d) + camera điểm mù | 22,3 | 3,4 | 0,3 | 0,0 | 18,6 | 24,5 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 179,8 | 179,6 | 0,11% ✓ |
| Học sinh đi bộ | (b) | 30,4 | 30,2 | 0,53% ✓ |
| Học sinh đi bộ | (c) | 24,2 | 24,1 | 0,66% ✓ |
| Học sinh đi bộ | (d) | 23,7 | 23,5 | 0,68% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 170,8 | 170,7 | 0,07% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 23,4 | 23,3 | 0,34% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 22,0 | 21,9 | 0,37% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 21,6 | 21,6 | 0,37% ✓ |
| Người đi xe máy | (a) | 172,6 | 172,4 | 0,12% ✓ |
| Người đi xe máy | (b) | 25,0 | 25,0 | 0,32% ✓ |
| Người đi xe máy | (c) | 22,6 | 22,6 | 0,35% ✓ |
| Người đi xe máy | (d) | 22,3 | 22,2 | 0,36% ✓ |

Kết luận: **ĐẠT** ở mọi tổ hợp.

## Hình

- Học sinh đi bộ (a): `docs/vung-mu/xe-bon-xang-dau-di-bo-a.svg`
- Học sinh đi bộ (b): `docs/vung-mu/xe-bon-xang-dau-di-bo-b.svg`
- Học sinh đi bộ (c): `docs/vung-mu/xe-bon-xang-dau-di-bo-c.svg`
- Học sinh đi bộ (d): `docs/vung-mu/xe-bon-xang-dau-di-bo-d.svg`
- Học sinh đi xe đạp / xe đạp điện (a): `docs/vung-mu/xe-bon-xang-dau-xe-dap-a.svg`
- Học sinh đi xe đạp / xe đạp điện (b): `docs/vung-mu/xe-bon-xang-dau-xe-dap-b.svg`
- Học sinh đi xe đạp / xe đạp điện (c): `docs/vung-mu/xe-bon-xang-dau-xe-dap-c.svg`
- Học sinh đi xe đạp / xe đạp điện (d): `docs/vung-mu/xe-bon-xang-dau-xe-dap-d.svg`
- Người đi xe máy (a): `docs/vung-mu/xe-bon-xang-dau-xe-may-a.svg`
- Người đi xe máy (b): `docs/vung-mu/xe-bon-xang-dau-xe-may-b.svg`
- Người đi xe máy (c): `docs/vung-mu/xe-bon-xang-dau-xe-may-c.svg`
- Người đi xe máy (d): `docs/vung-mu/xe-bon-xang-dau-xe-may-d.svg`
