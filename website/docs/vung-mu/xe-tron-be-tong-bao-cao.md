# Vùng mù hình học – Xe trộn bê tông (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-tron-be-tong` · thông số 2026-11-11.2 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 107 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 198,3 | 21,3 | 28,5 | 45,5 | 103,0 | 211,7 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 40,2 | 21,3 | 0,4 | 1,0 | 17,5 | 50,2 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 35,0 | 17,1 | 0,4 | 0,0 | 17,5 | 42,2 |
| Học sinh đi bộ | (d) + camera điểm mù | 32,6 | 14,8 | 0,4 | 0,0 | 17,5 | 39,2 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 183,4 | 9,4 | 28,2 | 42,6 | 103,2 | 198,9 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 27,2 | 9,4 | 0,2 | 0,2 | 17,4 | 38,6 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 25,7 | 8,1 | 0,2 | 0,0 | 17,4 | 34,1 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 24,6 | 7,0 | 0,2 | 0,0 | 17,4 | 32,0 |
| Người đi xe máy | (a) Chỉ gương chính | 186,2 | 11,8 | 28,0 | 43,3 | 103,0 | 200,6 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 29,7 | 11,8 | 0,2 | 0,3 | 17,4 | 40,5 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 27,5 | 9,9 | 0,2 | 0,0 | 17,4 | 35,4 |
| Người đi xe máy | (d) + camera điểm mù | 26,2 | 8,6 | 0,2 | 0,0 | 17,4 | 33,5 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 198,3 | 198,2 | 0,04% ✓ |
| Học sinh đi bộ | (b) | 40,2 | 40,1 | 0,30% ✓ |
| Học sinh đi bộ | (c) | 35,0 | 34,8 | 0,46% ✓ |
| Học sinh đi bộ | (d) | 32,6 | 32,5 | 0,49% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 183,4 | 183,2 | 0,13% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 27,2 | 27,2 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 25,7 | 25,7 | 0,00% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 24,6 | 24,6 | 0,00% ✓ |
| Người đi xe máy | (a) | 186,2 | 186,2 | 0,00% ✓ |
| Người đi xe máy | (b) | 29,7 | 29,7 | 0,00% ✓ |
| Người đi xe máy | (c) | 27,5 | 27,5 | 0,15% ✓ |
| Người đi xe máy | (d) | 26,2 | 26,2 | 0,15% ✓ |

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
