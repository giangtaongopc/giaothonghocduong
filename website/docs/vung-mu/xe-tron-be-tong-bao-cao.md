# Vùng mù hình học – Xe trộn bê tông (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- xe-tron-be-tong` · thông số 2026-11-12.1 · thuật toán 2026-11-11.guong-30 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 144 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 210,2 | 23,6 | 30,9 | 48,0 | 107,6 | 219,3 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 45,2 | 23,6 | 0,6 | 3,7 | 17,3 | 53,2 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 37,8 | 19,0 | 0,6 | 0,9 | 17,3 | 43,7 |
| Học sinh đi bộ | (d) + camera điểm mù | 34,0 | 16,1 | 0,6 | 0,0 | 17,3 | 39,0 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 194,6 | 11,8 | 30,0 | 44,8 | 107,9 | 206,7 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 31,7 | 11,8 | 0,2 | 2,3 | 17,4 | 42,0 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 28,8 | 10,1 | 0,2 | 1,2 | 17,4 | 36,4 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 26,4 | 8,8 | 0,2 | 0,0 | 17,4 | 32,2 |
| Người đi xe máy | (a) Chỉ gương chính | 197,9 | 14,6 | 30,3 | 45,3 | 107,7 | 208,0 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 34,7 | 14,6 | 0,4 | 2,3 | 17,4 | 43,5 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 31,0 | 12,3 | 0,4 | 1,0 | 17,4 | 37,5 |
| Người đi xe máy | (d) + camera điểm mù | 28,5 | 10,8 | 0,4 | 0,0 | 17,4 | 33,7 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 210,2 | 210,0 | 0,06% ✓ |
| Học sinh đi bộ | (b) | 45,2 | 45,1 | 0,18% ✓ |
| Học sinh đi bộ | (c) | 37,8 | 37,7 | 0,21% ✓ |
| Học sinh đi bộ | (d) | 34,0 | 34,0 | 0,12% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 194,6 | 194,4 | 0,10% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 31,7 | 31,6 | 0,25% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 28,8 | 28,8 | 0,28% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 26,4 | 26,3 | 0,30% ✓ |
| Người đi xe máy | (a) | 197,9 | 197,8 | 0,06% ✓ |
| Người đi xe máy | (b) | 34,7 | 34,6 | 0,23% ✓ |
| Người đi xe máy | (c) | 31,0 | 30,8 | 0,52% ✓ |
| Người đi xe máy | (d) | 28,5 | 28,4 | 0,56% ✓ |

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
