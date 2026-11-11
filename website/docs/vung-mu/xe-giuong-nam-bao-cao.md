# Vùng mù hình học – Xe khách giường nằm (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-giuong-nam` · thông số 2026-11-11.2 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 128 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 180,6 | 2,9 | 40,6 | 48,5 | 88,6 | 183,0 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 23,0 | 2,9 | 0,2 | 0,0 | 19,9 | 23,3 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 22,4 | 2,4 | 0,1 | 0,0 | 19,9 | 22,8 |
| Học sinh đi bộ | (d) + camera điểm mù | 21,6 | 1,6 | 0,1 | 0,0 | 19,9 | 21,9 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 180,8 | 2,8 | 40,5 | 48,6 | 88,8 | 182,8 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 22,8 | 2,8 | 0,0 | 0,0 | 19,9 | 23,0 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 22,4 | 2,5 | 0,0 | 0,0 | 19,9 | 22,8 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 21,6 | 1,7 | 0,0 | 0,0 | 19,9 | 21,9 |
| Người đi xe máy | (a) Chỉ gương chính | 180,5 | 2,8 | 40,4 | 48,6 | 88,6 | 182,8 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 22,8 | 2,8 | 0,0 | 0,0 | 19,9 | 23,0 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 22,4 | 2,5 | 0,0 | 0,0 | 19,9 | 22,8 |
| Người đi xe máy | (d) + camera điểm mù | 21,6 | 1,6 | 0,0 | 0,0 | 19,9 | 21,9 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 180,6 | 180,2 | 0,20% ✓ |
| Học sinh đi bộ | (b) | 23,0 | 23,0 | 0,00% ✓ |
| Học sinh đi bộ | (c) | 22,4 | 22,4 | 0,00% ✓ |
| Học sinh đi bộ | (d) | 21,6 | 21,6 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 180,8 | 180,5 | 0,13% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 22,8 | 22,7 | 0,35% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 22,4 | 22,4 | 0,36% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 21,6 | 21,5 | 0,37% ✓ |
| Người đi xe máy | (a) | 180,5 | 180,2 | 0,18% ✓ |
| Người đi xe máy | (b) | 22,8 | 22,8 | 0,18% ✓ |
| Người đi xe máy | (c) | 22,4 | 22,4 | 0,18% ✓ |
| Người đi xe máy | (d) | 21,6 | 21,5 | 0,19% ✓ |

Kết luận: **ĐẠT** ở mọi tổ hợp.

## Hình

- Học sinh đi bộ (a): `docs/vung-mu/xe-giuong-nam-di-bo-a.svg`
- Học sinh đi bộ (b): `docs/vung-mu/xe-giuong-nam-di-bo-b.svg`
- Học sinh đi bộ (c): `docs/vung-mu/xe-giuong-nam-di-bo-c.svg`
- Học sinh đi bộ (d): `docs/vung-mu/xe-giuong-nam-di-bo-d.svg`
- Học sinh đi xe đạp / xe đạp điện (a): `docs/vung-mu/xe-giuong-nam-xe-dap-a.svg`
- Học sinh đi xe đạp / xe đạp điện (b): `docs/vung-mu/xe-giuong-nam-xe-dap-b.svg`
- Học sinh đi xe đạp / xe đạp điện (c): `docs/vung-mu/xe-giuong-nam-xe-dap-c.svg`
- Học sinh đi xe đạp / xe đạp điện (d): `docs/vung-mu/xe-giuong-nam-xe-dap-d.svg`
- Người đi xe máy (a): `docs/vung-mu/xe-giuong-nam-xe-may-a.svg`
- Người đi xe máy (b): `docs/vung-mu/xe-giuong-nam-xe-may-b.svg`
- Người đi xe máy (c): `docs/vung-mu/xe-giuong-nam-xe-may-c.svg`
- Người đi xe máy (d): `docs/vung-mu/xe-giuong-nam-xe-may-d.svg`
