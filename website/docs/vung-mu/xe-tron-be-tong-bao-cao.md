# Vùng mù hình học – Xe trộn bê tông (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-tron-be-tong` · thông số 2026-11-10.1 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 125 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 243,9 | 21,3 | 37,8 | 54,8 | 130,0 | 259,4 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 40,9 | 21,3 | 0,3 | 1,6 | 17,6 | 51,4 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 31,3 | 12,8 | 0,3 | 0,6 | 17,6 | 38,4 |
| Học sinh đi bộ | (d) + camera điểm mù | 30,2 | 12,3 | 0,3 | 0,0 | 17,6 | 37,2 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 229,7 | 13,2 | 35,5 | 51,0 | 130,0 | 245,6 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 32,1 | 13,2 | 0,2 | 1,1 | 17,6 | 42,3 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 26,3 | 7,7 | 0,2 | 0,8 | 17,6 | 33,6 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 25,2 | 7,4 | 0,2 | 0,0 | 17,6 | 32,0 |
| Người đi xe máy | (a) Chỉ gương chính | 227,4 | 11,8 | 34,8 | 50,8 | 130,0 | 244,0 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 30,6 | 11,8 | 0,1 | 1,0 | 17,6 | 41,8 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 25,1 | 6,7 | 0,1 | 0,6 | 17,6 | 33,4 |
| Người đi xe máy | (d) + camera điểm mù | 24,1 | 6,3 | 0,1 | 0,0 | 17,6 | 31,5 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 243,9 | 243,7 | 0,08% ✓ |
| Học sinh đi bộ | (b) | 40,9 | 40,8 | 0,10% ✓ |
| Học sinh đi bộ | (c) | 31,3 | 31,2 | 0,26% ✓ |
| Học sinh đi bộ | (d) | 30,2 | 30,1 | 0,27% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 229,7 | 229,5 | 0,10% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 32,1 | 31,9 | 0,50% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 26,3 | 26,1 | 0,77% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 25,2 | 25,1 | 0,32% ✓ |
| Người đi xe máy | (a) | 227,4 | 227,2 | 0,09% ✓ |
| Người đi xe máy | (b) | 30,6 | 30,5 | 0,26% ✓ |
| Người đi xe máy | (c) | 25,1 | 25,0 | 0,32% ✓ |
| Người đi xe máy | (d) | 24,1 | 24,0 | 0,17% ✓ |

Kết luận: **ĐẠT** ở mọi tổ hợp.

## Hình

- Học sinh đi bộ (a): `docs/vung-mu/xe-tron-be-tong-di-bo-a.svg`
- Học sinh đi bộ (b): `docs/vung-mu/xe-tron-be-tong-di-bo-b.svg`
- Học sinh đi bộ (c): `docs/vung-mu/xe-tron-be-tong-di-bo-c.svg`
- Học sinh đi bộ (d): `docs/vung-mu/xe-tron-be-tong-di-bo-d.svg`
- Học sinh đi xe đạp / xe đạp điện (a): `docs/vung-mu/xe-tron-be-tong-xe-dap-a.svg`
- Học sinh đi xe đạp / xe đạp điện (b): `docs/vung-mu/xe-tron-be-tong-xe-dap-b.svg`
- Học sinh đi xe đạp / xe đạp điện (c): `docs/vung-mu/xe-tron-be-tong-xe-dap-c.svg`
- Học sinh đi xe đạp / xe đạp điện (d): `docs/vung-mu/xe-tron-be-tong-xe-dap-d.svg`
- Người đi xe máy (a): `docs/vung-mu/xe-tron-be-tong-xe-may-a.svg`
- Người đi xe máy (b): `docs/vung-mu/xe-tron-be-tong-xe-may-b.svg`
- Người đi xe máy (c): `docs/vung-mu/xe-tron-be-tong-xe-may-c.svg`
- Người đi xe máy (d): `docs/vung-mu/xe-tron-be-tong-xe-may-d.svg`
