# Vùng mù hình học – Xe bồn chở xăng dầu (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-bon-xang-dau` · thông số 2026-11-10.1 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 153 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 225,5 | 10,3 | 34,4 | 51,2 | 129,7 | 239,0 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 30,8 | 10,3 | 0,4 | 1,4 | 18,8 | 39,0 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 24,7 | 5,2 | 0,4 | 0,4 | 18,8 | 29,4 |
| Học sinh đi bộ | (d) + camera điểm mù | 23,8 | 4,6 | 0,4 | 0,0 | 18,8 | 27,6 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 215,3 | 5,8 | 32,5 | 47,3 | 129,7 | 228,2 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 25,8 | 5,8 | 0,4 | 0,9 | 18,8 | 33,3 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 23,4 | 3,9 | 0,3 | 0,5 | 18,8 | 26,7 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 22,6 | 3,6 | 0,3 | 0,0 | 18,8 | 25,3 |
| Người đi xe máy | (a) Chỉ gương chính | 214,5 | 5,7 | 32,5 | 46,7 | 129,7 | 225,6 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 25,6 | 5,7 | 0,4 | 0,8 | 18,8 | 31,8 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 23,2 | 3,7 | 0,3 | 0,5 | 18,8 | 26,0 |
| Người đi xe máy | (d) + camera điểm mù | 22,4 | 3,4 | 0,3 | 0,0 | 18,8 | 24,8 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 225,5 | 225,4 | 0,05% ✓ |
| Học sinh đi bộ | (b) | 30,8 | 30,6 | 0,65% ✓ |
| Học sinh đi bộ | (c) | 24,7 | 24,5 | 0,82% ✓ |
| Học sinh đi bộ | (d) | 23,8 | 23,6 | 0,68% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 215,3 | 215,2 | 0,06% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 25,8 | 25,6 | 0,94% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 23,4 | 23,2 | 1,03% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 22,6 | 22,4 | 0,89% ✓ |
| Người đi xe máy | (a) | 214,5 | 214,4 | 0,04% ✓ |
| Người đi xe máy | (b) | 25,6 | 25,4 | 0,94% ✓ |
| Người đi xe máy | (c) | 23,2 | 23,0 | 1,04% ✓ |
| Người đi xe máy | (d) | 22,4 | 22,2 | 0,90% ✓ |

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
