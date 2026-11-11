# Vùng mù hình học – Xe bồn chở xăng dầu (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-bon-xang-dau` · thông số 2026-11-12.1 · thuật toán 2026-11-11.guong-30 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 136 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 198,3 | 13,0 | 30,6 | 45,6 | 109,1 | 205,2 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 35,2 | 13,0 | 0,8 | 3,2 | 18,3 | 40,5 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 26,2 | 6,6 | 0,7 | 0,6 | 18,3 | 29,6 |
| Học sinh đi bộ | (d) + camera điểm mù | 24,8 | 5,8 | 0,7 | 0,0 | 18,3 | 27,8 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 187,1 | 5,7 | 29,9 | 42,4 | 109,2 | 195,4 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 25,9 | 5,7 | 0,4 | 1,5 | 18,2 | 32,6 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 23,2 | 3,8 | 0,4 | 0,7 | 18,2 | 26,2 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 22,1 | 3,5 | 0,4 | 0,0 | 18,2 | 24,2 |
| Người đi xe máy | (a) Chỉ gương chính | 188,8 | 6,6 | 29,9 | 43,1 | 109,1 | 196,0 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 27,2 | 6,6 | 0,4 | 1,9 | 18,2 | 32,8 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 23,3 | 4,0 | 0,4 | 0,7 | 18,2 | 26,0 |
| Người đi xe máy | (d) + camera điểm mù | 22,3 | 3,7 | 0,4 | 0,0 | 18,2 | 24,2 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 198,3 | 198,1 | 0,10% ✓ |
| Học sinh đi bộ | (b) | 35,2 | 35,1 | 0,34% ✓ |
| Học sinh đi bộ | (c) | 26,2 | 26,0 | 0,77% ✓ |
| Học sinh đi bộ | (d) | 24,8 | 24,6 | 0,81% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 187,1 | 187,0 | 0,09% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 25,9 | 25,8 | 0,31% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 23,2 | 23,1 | 0,35% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 22,1 | 22,0 | 0,36% ✓ |
| Người đi xe máy | (a) | 188,8 | 188,6 | 0,08% ✓ |
| Người đi xe máy | (b) | 27,2 | 27,1 | 0,44% ✓ |
| Người đi xe máy | (c) | 23,3 | 23,2 | 0,52% ✓ |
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
