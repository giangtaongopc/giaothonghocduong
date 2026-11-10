# Vùng mù hình học – Xe container (đầu kéo + sơ mi rơ moóc) (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- container` · thông số 2026-11-10.1 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 126 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 286,2 | 15,9 | 69,0 | 92,0 | 109,3 | 301,7 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 38,8 | 15,9 | 0,2 | 1,7 | 21,0 | 49,4 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 31,2 | 8,9 | 0,2 | 1,1 | 21,0 | 37,9 |
| Học sinh đi bộ | (d) + camera điểm mù | 29,7 | 8,5 | 0,2 | 0,0 | 21,0 | 36,1 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 274,4 | 9,3 | 67,2 | 88,5 | 109,4 | 289,2 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 31,8 | 9,3 | 0,1 | 1,4 | 21,0 | 41,5 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 27,6 | 5,3 | 0,1 | 1,2 | 21,0 | 33,7 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 26,2 | 5,1 | 0,1 | 0,0 | 21,0 | 31,3 |
| Người đi xe máy | (a) Chỉ gương chính | 272,4 | 8,2 | 66,9 | 88,0 | 109,4 | 286,4 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 30,6 | 8,2 | 0,1 | 1,3 | 21,0 | 39,8 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 27,1 | 4,8 | 0,1 | 1,2 | 21,0 | 32,6 |
| Người đi xe máy | (d) + camera điểm mù | 25,7 | 4,6 | 0,1 | 0,0 | 21,0 | 30,1 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 286,2 | 286,1 | 0,04% ✓ |
| Học sinh đi bộ | (b) | 38,8 | 38,8 | 0,21% ✓ |
| Học sinh đi bộ | (c) | 31,2 | 31,1 | 0,26% ✓ |
| Học sinh đi bộ | (d) | 29,7 | 29,6 | 0,13% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 274,4 | 274,2 | 0,06% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 31,8 | 31,7 | 0,25% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 27,6 | 27,6 | 0,29% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 26,2 | 26,2 | 0,00% ✓ |
| Người đi xe máy | (a) | 272,4 | 272,3 | 0,04% ✓ |
| Người đi xe máy | (b) | 30,6 | 30,5 | 0,39% ✓ |
| Người đi xe máy | (c) | 27,1 | 27,0 | 0,30% ✓ |
| Người đi xe máy | (d) | 25,7 | 25,7 | 0,00% ✓ |

Kết luận: **ĐẠT** ở mọi tổ hợp.

## Hình

- Học sinh đi bộ (a): `docs/vung-mu/container-di-bo-a.svg`
- Học sinh đi bộ (b): `docs/vung-mu/container-di-bo-b.svg`
- Học sinh đi bộ (c): `docs/vung-mu/container-di-bo-c.svg`
- Học sinh đi bộ (d): `docs/vung-mu/container-di-bo-d.svg`
- Học sinh đi xe đạp / xe đạp điện (a): `docs/vung-mu/container-xe-dap-a.svg`
- Học sinh đi xe đạp / xe đạp điện (b): `docs/vung-mu/container-xe-dap-b.svg`
- Học sinh đi xe đạp / xe đạp điện (c): `docs/vung-mu/container-xe-dap-c.svg`
- Học sinh đi xe đạp / xe đạp điện (d): `docs/vung-mu/container-xe-dap-d.svg`
- Người đi xe máy (a): `docs/vung-mu/container-xe-may-a.svg`
- Người đi xe máy (b): `docs/vung-mu/container-xe-may-b.svg`
- Người đi xe máy (c): `docs/vung-mu/container-xe-may-c.svg`
- Người đi xe máy (d): `docs/vung-mu/container-xe-may-d.svg`
