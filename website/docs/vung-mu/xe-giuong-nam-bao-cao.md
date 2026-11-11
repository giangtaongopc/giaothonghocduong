# Vùng mù hình học – Xe khách giường nằm (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-giuong-nam` · thông số 2026-11-12.1 · thuật toán 2026-11-11.guong-30 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 116 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 189,1 | 2,9 | 43,4 | 49,1 | 93,8 | 191,6 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 22,8 | 2,9 | 0,1 | 0,1 | 19,7 | 23,2 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 22,0 | 2,2 | 0,1 | 0,0 | 19,7 | 22,5 |
| Học sinh đi bộ | (d) + camera điểm mù | 21,2 | 1,4 | 0,1 | 0,0 | 19,7 | 21,7 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 189,2 | 2,9 | 43,2 | 49,2 | 93,9 | 191,6 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 22,6 | 2,9 | 0,0 | 0,0 | 19,6 | 22,8 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 22,0 | 2,3 | 0,0 | 0,0 | 19,6 | 22,6 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 21,2 | 1,5 | 0,0 | 0,0 | 19,6 | 21,7 |
| Người đi xe máy | (a) Chỉ gương chính | 189,0 | 2,9 | 43,2 | 49,0 | 93,9 | 191,4 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 22,6 | 2,9 | 0,0 | 0,0 | 19,7 | 22,8 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 21,9 | 2,2 | 0,0 | 0,0 | 19,7 | 22,5 |
| Người đi xe máy | (d) + camera điểm mù | 21,1 | 1,4 | 0,0 | 0,0 | 19,7 | 21,6 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 189,1 | 188,8 | 0,17% ✓ |
| Học sinh đi bộ | (b) | 22,8 | 22,8 | 0,18% ✓ |
| Học sinh đi bộ | (c) | 22,0 | 21,9 | 0,18% ✓ |
| Học sinh đi bộ | (d) | 21,2 | 21,2 | 0,19% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 189,2 | 188,8 | 0,21% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 22,6 | 22,6 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 22,0 | 22,0 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 21,2 | 21,2 | 0,00% ✓ |
| Người đi xe máy | (a) | 189,0 | 188,5 | 0,23% ✓ |
| Người đi xe máy | (b) | 22,6 | 22,5 | 0,36% ✓ |
| Người đi xe máy | (c) | 21,9 | 21,8 | 0,37% ✓ |
| Người đi xe máy | (d) | 21,1 | 21,0 | 0,38% ✓ |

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
