# Vùng mù hình học – Xe buýt, xe đưa đón học sinh (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-buyt` · thông số 2026-11-12.1 · thuật toán 2026-11-11.guong-30 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 111 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 149,2 | 2,6 | 19,7 | 20,5 | 106,4 | 150,4 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 18,2 | 2,6 | 0,0 | 0,1 | 15,5 | 18,2 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 18,0 | 2,4 | 0,0 | 0,0 | 15,5 | 18,0 |
| Học sinh đi bộ | (d) + camera điểm mù | 17,1 | 1,6 | 0,0 | 0,0 | 15,5 | 17,1 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 149,5 | 2,6 | 19,8 | 20,6 | 106,6 | 151,0 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 18,2 | 2,6 | 0,0 | 0,1 | 15,5 | 18,2 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 18,0 | 2,4 | 0,0 | 0,0 | 15,5 | 18,0 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 17,1 | 1,6 | 0,0 | 0,0 | 15,5 | 17,1 |
| Người đi xe máy | (a) Chỉ gương chính | 149,5 | 2,6 | 19,7 | 20,6 | 106,6 | 150,9 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 18,2 | 2,6 | 0,0 | 0,1 | 15,5 | 18,2 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 18,0 | 2,4 | 0,0 | 0,0 | 15,5 | 18,0 |
| Người đi xe máy | (d) + camera điểm mù | 17,1 | 1,6 | 0,0 | 0,0 | 15,5 | 17,1 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 149,2 | 149,0 | 0,19% ✓ |
| Học sinh đi bộ | (b) | 18,2 | 18,2 | 0,44% ✓ |
| Học sinh đi bộ | (c) | 18,0 | 17,9 | 0,45% ✓ |
| Học sinh đi bộ | (d) | 17,1 | 17,0 | 0,47% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 149,5 | 149,2 | 0,16% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 18,2 | 18,1 | 0,44% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 18,0 | 17,9 | 0,45% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 17,1 | 17,0 | 0,47% ✓ |
| Người đi xe máy | (a) | 149,5 | 149,1 | 0,24% ✓ |
| Người đi xe máy | (b) | 18,2 | 18,1 | 0,44% ✓ |
| Người đi xe máy | (c) | 18,0 | 17,9 | 0,45% ✓ |
| Người đi xe máy | (d) | 17,1 | 17,0 | 0,47% ✓ |

Kết luận: **ĐẠT** ở mọi tổ hợp.

## Hình

- Học sinh đi bộ (a): `docs/vung-mu/xe-buyt-di-bo-a.svg`
- Học sinh đi bộ (b): `docs/vung-mu/xe-buyt-di-bo-b.svg`
- Học sinh đi bộ (c): `docs/vung-mu/xe-buyt-di-bo-c.svg`
- Học sinh đi bộ (d): `docs/vung-mu/xe-buyt-di-bo-d.svg`
- Học sinh đi xe đạp / xe đạp điện (a): `docs/vung-mu/xe-buyt-xe-dap-a.svg`
- Học sinh đi xe đạp / xe đạp điện (b): `docs/vung-mu/xe-buyt-xe-dap-b.svg`
- Học sinh đi xe đạp / xe đạp điện (c): `docs/vung-mu/xe-buyt-xe-dap-c.svg`
- Học sinh đi xe đạp / xe đạp điện (d): `docs/vung-mu/xe-buyt-xe-dap-d.svg`
- Người đi xe máy (a): `docs/vung-mu/xe-buyt-xe-may-a.svg`
- Người đi xe máy (b): `docs/vung-mu/xe-buyt-xe-may-b.svg`
- Người đi xe máy (c): `docs/vung-mu/xe-buyt-xe-may-c.svg`
- Người đi xe máy (d): `docs/vung-mu/xe-buyt-xe-may-d.svg`
