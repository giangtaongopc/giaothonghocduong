# Vùng mù hình học – Xe container (đầu kéo + sơ mi rơ moóc) (GĐ2)

> Sinh tự động bởi `npm run vision:compute -- container` · thông số 2026-11-11.2 · thuật toán 2026-11-10.gd2 · ô lưới 0,20 m · 256×256 điểm mẫu / gương · 7 điểm vùng mắt · thời gian 115 giây (gồm cả lần kiểm hội tụ 512×512).
> **Mô hình hình học gần đúng, mang tính minh hoạ giáo dục; mọi thông số còn là giả định (docs/vung-mu-thong-so.md).** Diện tích tính trong lưới ±8 m ngang, 8 m trước mũi xe, 10 m sau đuôi.

## Diện tích vùng mù (m²)

| Người | Cấu hình gương | Tổng | Trước mũi xe | Bên trái | Bên phải | Sau đuôi | Tổng – tiêu chí chặt |
|---|---|---|---|---|---|---|---|
| Học sinh đi bộ | (a) Chỉ gương chính | 217,0 | 15,9 | 51,9 | 77,6 | 71,6 | 230,4 |
| Học sinh đi bộ | (b) + gương cầu lồi / góc rộng | 38,0 | 15,9 | 0,2 | 1,0 | 20,9 | 48,0 |
| Học sinh đi bộ | (c) + gương sát thân & gương trước đầu xe | 33,4 | 12,4 | 0,2 | 0,0 | 20,9 | 40,0 |
| Học sinh đi bộ | (d) + camera điểm mù | 31,6 | 10,6 | 0,2 | 0,0 | 20,9 | 37,8 |
| Học sinh đi xe đạp / xe đạp điện | (a) Chỉ gương chính | 205,5 | 6,5 | 51,7 | 75,6 | 71,8 | 217,6 |
| Học sinh đi xe đạp / xe đạp điện | (b) + gương cầu lồi / góc rộng | 27,3 | 6,5 | 0,0 | 0,0 | 20,8 | 36,2 |
| Học sinh đi xe đạp / xe đạp điện | (c) + gương sát thân & gương trước đầu xe | 26,7 | 5,8 | 0,0 | 0,0 | 20,8 | 32,4 |
| Học sinh đi xe đạp / xe đạp điện | (d) + camera điểm mù | 26,0 | 5,2 | 0,0 | 0,0 | 20,8 | 31,0 |
| Người đi xe máy | (a) Chỉ gương chính | 207,4 | 8,2 | 51,8 | 75,7 | 71,7 | 219,4 |
| Người đi xe máy | (b) + gương cầu lồi / góc rộng | 29,3 | 8,2 | 0,2 | 0,1 | 20,8 | 38,0 |
| Người đi xe máy | (c) + gương sát thân & gương trước đầu xe | 28,0 | 7,0 | 0,2 | 0,0 | 20,8 | 33,6 |
| Người đi xe máy | (d) + camera điểm mù | 27,2 | 6,2 | 0,2 | 0,0 | 20,8 | 32,0 |

Tiêu chí mặc định: thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng. Tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm.

## Kiểm tra hội tụ (đặc tả 3.4: gấp đôi mật độ tia, diện tích đổi < 2%)

| Người | Cấu hình | N = 256 | N = 512 | Chênh lệch |
|---|---|---|---|---|
| Học sinh đi bộ | (a) | 217,0 | 216,7 | 0,13% ✓ |
| Học sinh đi bộ | (b) | 38,0 | 38,0 | 0,11% ✓ |
| Học sinh đi bộ | (c) | 33,4 | 33,4 | 0,12% ✓ |
| Học sinh đi bộ | (d) | 31,6 | 31,6 | 0,13% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (a) | 205,5 | 205,1 | 0,20% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (b) | 27,3 | 27,3 | 0,15% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (c) | 26,7 | 26,6 | 0,15% ✓ |
| Học sinh đi xe đạp / xe đạp điện | (d) | 26,0 | 26,0 | 0,15% ✓ |
| Người đi xe máy | (a) | 207,4 | 207,0 | 0,19% ✓ |
| Người đi xe máy | (b) | 29,3 | 29,3 | 0,00% ✓ |
| Người đi xe máy | (c) | 28,0 | 28,0 | 0,00% ✓ |
| Người đi xe máy | (d) | 27,2 | 27,2 | 0,00% ✓ |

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
