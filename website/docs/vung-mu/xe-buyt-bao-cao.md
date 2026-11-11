# Vùng mù hình học – Xe buýt, xe đưa đón học sinh (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-buyt` · thông số 2026-11-11.2 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 134 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 138,8 | 2,6 | 18,6 | 19,1 | 98,5 | 139,9 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 18,6 | 2,6 | 0,0 | 0,0 | 16,0 | 18,7 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 18,4 | 2,4 | 0,0 | 0,0 | 16,0 | 18,5 |
| Học sinh đi bộ | (d) + camera điểm mù | 17,6 | 1,6 | 0,0 | 0,0 | 16,0 | 17,6 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 138,8 | 2,6 | 18,6 | 19,2 | 98,5 | 140,2 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 18,4 | 2,5 | 0,0 | 0,0 | 15,9 | 18,6 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 18,4 | 2,4 | 0,0 | 0,0 | 15,9 | 18,4 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 17,5 | 1,6 | 0,0 | 0,0 | 15,9 | 17,6 |
| Người đi xe máy | (a) Chỉ gương chính | 138,8 | 2,6 | 18,6 | 19,2 | 98,4 | 140,0 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 18,4 | 2,5 | 0,0 | 0,0 | 15,9 | 18,6 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 18,4 | 2,4 | 0,0 | 0,0 | 15,9 | 18,4 |
| Người đi xe máy | (d) + camera điểm mù | 17,5 | 1,6 | 0,0 | 0,0 | 15,9 | 17,5 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 138,8 | 138,4 | 0,26% ✓ |
| Học sinh đi bộ | (b) | 18,6 | 18,5 | 0,43% ✓ |
| Học sinh đi bộ | (c) | 18,4 | 18,4 | 0,44% ✓ |
| Học sinh đi bộ | (d) | 17,6 | 17,5 | 0,46% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 138,8 | 138,8 | 0,06% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 18,4 | 18,4 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 18,4 | 18,4 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 17,5 | 17,5 | 0,00% ✓ |
| Người đi xe máy | (a) | 138,8 | 138,7 | 0,06% ✓ |
| Người đi xe máy | (b) | 18,4 | 18,4 | 0,22% ✓ |
| Người đi xe máy | (c) | 18,4 | 18,3 | 0,22% ✓ |
| Người đi xe máy | (d) | 17,5 | 17,4 | 0,23% ✓ |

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
