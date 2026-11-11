# Vùng mù hình học – Xe container (đầu kéo + sơ mi rơ moóc) (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- container` · thông số 2026-11-12.1 · thuật toán 2026-11-11.guong-30 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 121 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 249,9 | 20,4 | 62,0 | 81,4 | 86,2 | 259,2 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 45,0 | 20,4 | 0,5 | 3,5 | 20,7 | 52,6 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 38,0 | 16,0 | 0,5 | 0,9 | 20,7 | 43,4 |
| Học sinh đi bộ | (d) + camera điểm mù | 34,0 | 12,8 | 0,5 | 0,0 | 20,7 | 37,7 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 234,3 | 8,5 | 61,5 | 78,0 | 86,3 | 244,8 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 31,4 | 8,5 | 0,2 | 2,1 | 20,6 | 40,0 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 29,3 | 7,3 | 0,2 | 1,1 | 20,6 | 35,4 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 27,2 | 6,4 | 0,2 | 0,0 | 20,6 | 31,0 |
| Người đi xe máy | (a) Chỉ gương chính | 237,4 | 10,9 | 61,4 | 78,8 | 86,2 | 247,0 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 34,2 | 10,9 | 0,2 | 2,4 | 20,7 | 41,8 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 31,0 | 9,1 | 0,2 | 1,0 | 20,7 | 36,5 |
| Người đi xe máy | (d) + camera điểm mù | 28,4 | 7,5 | 0,2 | 0,0 | 20,7 | 32,1 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 249,9 | 249,6 | 0,10% ✓ |
| Học sinh đi bộ | (b) | 45,0 | 44,9 | 0,18% ✓ |
| Học sinh đi bộ | (c) | 38,0 | 37,9 | 0,32% ✓ |
| Học sinh đi bộ | (d) | 34,0 | 33,8 | 0,35% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 234,3 | 233,8 | 0,21% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 31,4 | 31,4 | 0,26% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 29,3 | 29,2 | 0,27% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 27,2 | 27,2 | 0,15% ✓ |
| Người đi xe máy | (a) | 237,4 | 237,1 | 0,13% ✓ |
| Người đi xe máy | (b) | 34,2 | 34,1 | 0,47% ✓ |
| Người đi xe máy | (c) | 31,0 | 30,9 | 0,52% ✓ |
| Người đi xe máy | (d) | 28,4 | 28,3 | 0,42% ✓ |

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
