# Vùng mù hình học – Xe khách giường nằm (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-giuong-nam` · thông số 2026-11-10.1 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 140 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 218,3 | 2,9 | 47,1 | 55,7 | 112,6 | 223,2 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 23,2 | 2,9 | 0,1 | 0,0 | 20,1 | 23,4 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 22,0 | 1,8 | 0,1 | 0,0 | 20,1 | 22,8 |
| Học sinh đi bộ | (d) + camera điểm mù | 21,4 | 1,2 | 0,1 | 0,0 | 20,1 | 22,2 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 217,5 | 2,9 | 46,7 | 55,4 | 112,6 | 219,3 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 23,0 | 2,9 | 0,0 | 0,0 | 20,0 | 23,1 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 22,0 | 1,9 | 0,0 | 0,0 | 20,0 | 22,7 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 21,4 | 1,3 | 0,0 | 0,0 | 20,0 | 22,0 |
| Người đi xe máy | (a) Chỉ gương chính | 217,5 | 2,9 | 46,7 | 55,4 | 112,6 | 218,4 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 22,9 | 2,9 | 0,0 | 0,0 | 20,0 | 23,1 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 21,9 | 1,9 | 0,0 | 0,0 | 20,0 | 22,8 |
| Người đi xe máy | (d) + camera điểm mù | 21,3 | 1,3 | 0,0 | 0,0 | 20,0 | 22,0 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 218,3 | 218,2 | 0,05% ✓ |
| Học sinh đi bộ | (b) | 23,2 | 23,0 | 0,52% ✓ |
| Học sinh đi bộ | (c) | 22,0 | 21,9 | 0,55% ✓ |
| Học sinh đi bộ | (d) | 21,4 | 21,3 | 0,56% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 217,5 | 217,3 | 0,07% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 23,0 | 23,0 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 22,0 | 22,0 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 21,4 | 21,4 | 0,00% ✓ |
| Người đi xe máy | (a) | 217,5 | 217,3 | 0,09% ✓ |
| Người đi xe máy | (b) | 22,9 | 22,9 | 0,17% ✓ |
| Người đi xe máy | (c) | 21,9 | 21,9 | 0,18% ✓ |
| Người đi xe máy | (d) | 21,3 | 21,3 | 0,19% ✓ |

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
