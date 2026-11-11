# Vùng mù hình học – bảng thông số xe và người bị khuất

> Tự sinh từ `src/game/vision/specs.ts` (phiên bản **2026-11-11.1**) bằng `npm run vision:specs-doc` – sửa số ở file .ts rồi chạy lại, **không sửa tay file này**.
> Đặc tả: `Doc/promptvungmumoi.md`, giai đoạn 1 (chưa tính vùng mù). Đơn vị: mét, độ. Toạ độ cục bộ: u sang phải, v về phía trước (âm = sau cản trước), z lên trên; gốc tại tâm cản trước trên mặt đường; tài xế ngồi bên trái.

## Tóm tắt

| | Tổng số thông số | Có nguồn văn bản / catalogue | **Còn là giả định** |
|---|---|---|---|
| 6 loại xe | 442 | 0 | **442** |
| 3 loại người | 18 | 0 | **18** |

Kiểm tra tự động (`checkVehicle`): container ✓ · xe-tai ✓ · xe-tron-be-tong ✓ · xe-bon-xang-dau ✓ · xe-buyt ✓ · xe-giuong-nam ✓ – không vượt trần TT 12/2025 (dài ≤ 20 m, rộng ≤ 2,5 m, cao ≤ 4,2 m; xe chở công te nơ ≤ 4,35 m), mắt trong cabin và cao hơn táp-lô, nhô trước + chiều dài cơ sở + nhô sau = chiều dài.

## Danh mục nguồn

| Mã | Loại | Tên | Chi tiết |
|---|---|---|---|
| `tt12-d10k1` | Văn bản | Thông tư 12/2025/TT-BXD (Bộ Xây dựng), Điều 10 khoản 1 – ngưỡng hàng siêu trường | Trang 7 (ảnh gốc đã đối chiếu – Doc/Văn Bản luật/GHI-CHU): xe / tổ hợp xe có kích thước bao ngoài dài > 20,0 m, rộng > 2,5 m, cao > 4,2 m (xe chở công te nơ > 4,35 m) là chở hàng siêu trường. Dùng làm TRẦN KIỂM TRA, không phải kích thước của từng xe. |
| `mo-hinh-2026-10` | **GIẢ ĐỊNH** | Kế thừa mô hình minh hoạ hiện có của dự án (src/game/logic/heavy.ts, bigVehicles.ts – 10/2026) | Ước lượng theo dáng xe phổ biến ở Việt Nam, CHƯA có catalogue nhà sản xuất. Cần thay bằng thông số kỹ thuật của mẫu xe cụ thể. |
| `gd-cabin` | **GIẢ ĐỊNH** | Hình học cabin rút gọn (khối hộp + ô kính + cột A/B) | Dựng tay theo ảnh xe phổ biến để có mô hình low-poly; vị trí cột, mép kính, bệ cửa cần bản vẽ / catalogue hoặc đo trên xe thật. |
| `gd-mat` | **GIẢ ĐỊNH** | Vùng mắt tài xế (tâm + bán kính) và biên độ quay đầu | Tâm lấy theo ghế lái bên trái của mô hình cabin; bán kính ±0,10 m ngang, ±0,05 m dọc, ±0,10 m trước–sau để bao người cao / thấp và tư thế ngồi; quay đầu ±60° khi nhìn trực tiếp, mắt thấy thêm ±60° quanh hướng nhìn (tầm nhìn ngoại vi). Cần nguồn nhân trắc học người lái Việt Nam. |
| `gd-guong` | **GIẢ ĐỊNH** | Gương chiếu hậu: vị trí, cỡ mặt gương, hướng chỉnh, bán kính cong | Phân loại theo chức năng (gương chính, góc rộng, sát thân, trước đầu xe) tham khảo cách chia của quy định quốc tế UN ECE R46 – CHƯA có văn bản trong kho căn cứ, chưa có quy chuẩn Việt Nam về gương ô tô; mọi kích thước, bán kính, góc chỉnh là giả định. |
| `gd-camera` | **GIẢ ĐỊNH** | Camera điểm mù (cấu hình d) | Một camera phía phải thân xe, góc nhìn rộng – cấu hình minh hoạ cho công nghệ hỗ trợ, không theo sản phẩm cụ thể. |
| `gd-dong-hoc` | **GIẢ ĐỊNH** | Thông số động học (góc lái tối đa, góc gập tối đa, vị trí chốt kéo) | Giá trị điển hình cho mô phỏng rẽ; mô hình hiện có đặt chốt kéo trùng trục sau đầu kéo. Cần catalogue (bán kính quay vòng nhỏ nhất) để hiệu chỉnh. |
| `gd-nguoi` | **GIẢ ĐỊNH** | Chiều cao người bị khuất (trẻ đi bộ, đi xe đạp, đi xe máy) | Ước lượng cho học sinh tiểu học – THCS; cần số liệu nhân trắc học trẻ em Việt Nam và chiều cao yên xe phổ biến (catalogue) để thay. Người đi xe đạp / xe đạp điện: đỉnh mũ tạm 1,70 m (người dùng chọn 11/11/2026, trùng hình 3D trong màn chơi – drive/rider.ts RIDER_SCALE). |

## Kích thước, cabin, mắt tài xế, động học

| Thông số | Xe container (đầu kéo + sơ mi rơ moóc) | Xe tải thùng | Xe trộn bê tông | Xe bồn chở xăng dầu | Xe buýt, xe đưa đón học sinh | Xe khách giường nằm |
|---|---|---|---|---|---|---|
| Dài × rộng × cao | 16 <sub>mo-hinh-2026-10</sub> × 2,5 <sub>mo-hinh-2026-10</sub> × 3,95 <sub>mo-hinh-2026-10</sub> | 8,6 <sub>mo-hinh-2026-10</sub> × 2,4 <sub>mo-hinh-2026-10</sub> × 3,45 <sub>mo-hinh-2026-10</sub> | 9,6 <sub>mo-hinh-2026-10</sub> × 2,5 <sub>mo-hinh-2026-10</sub> × 3,9 <sub>mo-hinh-2026-10</sub> | 9,5 <sub>mo-hinh-2026-10</sub> × 2,5 <sub>mo-hinh-2026-10</sub> × 3,35 <sub>mo-hinh-2026-10</sub> | 7,5 <sub>mo-hinh-2026-10</sub> × 2,3 <sub>mo-hinh-2026-10</sub> × 3,1 <sub>mo-hinh-2026-10</sub> | 12,2 <sub>mo-hinh-2026-10</sub> × 2,5 <sub>mo-hinh-2026-10</sub> × 3,9 <sub>mo-hinh-2026-10</sub> |
| Thân sau cabin: rộng, nóc, gầm | 2,5 <sub>mo-hinh-2026-10</sub>, 3,95 <sub>mo-hinh-2026-10</sub>, 0,35 <sub>mo-hinh-2026-10</sub> | 2,4 <sub>mo-hinh-2026-10</sub>, 3,45 <sub>mo-hinh-2026-10</sub>, 0,35 <sub>mo-hinh-2026-10</sub> | 2,4 <sub>mo-hinh-2026-10</sub>, 3,9 <sub>mo-hinh-2026-10</sub>, 0,4 <sub>mo-hinh-2026-10</sub> | 2,45 <sub>mo-hinh-2026-10</sub>, 3,35 <sub>mo-hinh-2026-10</sub>, 0,45 <sub>mo-hinh-2026-10</sub> | 2,3 <sub>mo-hinh-2026-10</sub>, 3,1 <sub>mo-hinh-2026-10</sub>, 0,3 <sub>mo-hinh-2026-10</sub> | 2,5 <sub>mo-hinh-2026-10</sub>, 3,9 <sub>mo-hinh-2026-10</sub>, 0,35 <sub>mo-hinh-2026-10</sub> |
| Cabin: mép trước – mép sau (lùi) | 0,12 <sub>mo-hinh-2026-10</sub> – 2,35 <sub>mo-hinh-2026-10</sub> | 0,1 <sub>mo-hinh-2026-10</sub> – 2,1 <sub>mo-hinh-2026-10</sub> | 0,12 <sub>mo-hinh-2026-10</sub> – 2,2 <sub>mo-hinh-2026-10</sub> | 0,12 <sub>mo-hinh-2026-10</sub> – 2,1 <sub>mo-hinh-2026-10</sub> | 0,1 <sub>mo-hinh-2026-10</sub> – 2 <sub>mo-hinh-2026-10</sub> | 0,1 <sub>mo-hinh-2026-10</sub> – 2,2 <sub>mo-hinh-2026-10</sub> |
| Cabin: nửa rộng, sàn, nóc | 1,18 <sub>mo-hinh-2026-10</sub>, 1,45 <sub>mo-hinh-2026-10</sub>, 3,45 <sub>mo-hinh-2026-10</sub> | 1,12 <sub>mo-hinh-2026-10</sub>, 1,35 <sub>mo-hinh-2026-10</sub>, 3,15 <sub>mo-hinh-2026-10</sub> | 1,2 <sub>mo-hinh-2026-10</sub>, 1,55 <sub>mo-hinh-2026-10</sub>, 3,5 <sub>mo-hinh-2026-10</sub> | 1,18 <sub>mo-hinh-2026-10</sub>, 1,4 <sub>mo-hinh-2026-10</sub>, 3,15 <sub>mo-hinh-2026-10</sub> | 1,12 <sub>mo-hinh-2026-10</sub>, 0,9 <sub>mo-hinh-2026-10</sub>, 2,8 <sub>mo-hinh-2026-10</sub> | 1,22 <sub>mo-hinh-2026-10</sub>, 1,1 <sub>mo-hinh-2026-10</sub>, 3 <sub>mo-hinh-2026-10</sub> |
| Mép táp-lô / nắp capo (cao, lùi) | 2,1 <sub>mo-hinh-2026-10</sub>, 0,12 <sub>mo-hinh-2026-10</sub> | 2,05 <sub>mo-hinh-2026-10</sub>, 0,1 <sub>mo-hinh-2026-10</sub> | 2,25 <sub>mo-hinh-2026-10</sub>, 0,12 <sub>mo-hinh-2026-10</sub> | 2 <sub>mo-hinh-2026-10</sub>, 0,12 <sub>mo-hinh-2026-10</sub> | 1,05 <sub>mo-hinh-2026-10</sub>, 0,1 <sub>mo-hinh-2026-10</sub> | 1,35 <sub>mo-hinh-2026-10</sub>, 0,1 <sub>mo-hinh-2026-10</sub> |
| Mép trên kính chắn gió | 3,2 <sub>mo-hinh-2026-10</sub> | 2,95 <sub>mo-hinh-2026-10</sub> | 3,25 <sub>mo-hinh-2026-10</sub> | 2,95 <sub>mo-hinh-2026-10</sub> | 2,55 <sub>mo-hinh-2026-10</sub> | 2,8 <sub>mo-hinh-2026-10</sub> |
| Cột A (rộng, sâu) | 0,13 <sub>gd-cabin</sub>, 0,12 <sub>gd-cabin</sub> | 0,13 <sub>gd-cabin</sub>, 0,12 <sub>gd-cabin</sub> | 0,13 <sub>gd-cabin</sub>, 0,12 <sub>gd-cabin</sub> | 0,13 <sub>gd-cabin</sub>, 0,12 <sub>gd-cabin</sub> | 0,13 <sub>gd-cabin</sub>, 0,12 <sub>gd-cabin</sub> | 0,13 <sub>gd-cabin</sub>, 0,12 <sub>gd-cabin</sub> |
| Cột B (lùi, rộng) | 1,9 <sub>gd-cabin</sub>, 0,15 <sub>gd-cabin</sub> | 1,9 <sub>gd-cabin</sub>, 0,15 <sub>gd-cabin</sub> | 1,9 <sub>gd-cabin</sub>, 0,15 <sub>gd-cabin</sub> | 1,9 <sub>gd-cabin</sub>, 0,15 <sub>gd-cabin</sub> | 1,9 <sub>gd-cabin</sub>, 0,15 <sub>gd-cabin</sub> | 1,9 <sub>gd-cabin</sub>, 0,15 <sub>gd-cabin</sub> |
| Kính cửa: bệ trái / phải, mép trên, mép sau | 1,85 <sub>gd-cabin</sub> / 1,9 <sub>gd-cabin</sub>, 3,15 <sub>gd-cabin</sub>, 1,75 <sub>gd-cabin</sub> | 1,8 <sub>gd-cabin</sub> / 1,85 <sub>gd-cabin</sub>, 2,9 <sub>gd-cabin</sub>, 1,75 <sub>gd-cabin</sub> | 2 <sub>gd-cabin</sub> / 2,05 <sub>gd-cabin</sub>, 3,2 <sub>gd-cabin</sub>, 1,75 <sub>gd-cabin</sub> | 1,85 <sub>gd-cabin</sub> / 1,9 <sub>gd-cabin</sub>, 2,9 <sub>gd-cabin</sub>, 1,75 <sub>gd-cabin</sub> | 1,35 <sub>gd-cabin</sub> / 1,2 <sub>gd-cabin</sub>, 2,5 <sub>gd-cabin</sub>, 1,75 <sub>gd-cabin</sub> | 1,6 <sub>gd-cabin</sub> / 1,4 <sub>gd-cabin</sub>, 2,75 <sub>gd-cabin</sub>, 1,75 <sub>gd-cabin</sub> |
| Tâm vùng mắt (u, v, z) | -0,55 <sub>mo-hinh-2026-10</sub>, -1,5 <sub>mo-hinh-2026-10</sub>, 2,4 <sub>mo-hinh-2026-10</sub> | -0,5 <sub>mo-hinh-2026-10</sub>, -1,5 <sub>mo-hinh-2026-10</sub>, 2,3 <sub>mo-hinh-2026-10</sub> | -0,55 <sub>mo-hinh-2026-10</sub>, -1,45 <sub>mo-hinh-2026-10</sub>, 2,55 <sub>mo-hinh-2026-10</sub> | -0,55 <sub>mo-hinh-2026-10</sub>, -1,4 <sub>mo-hinh-2026-10</sub>, 2,35 <sub>mo-hinh-2026-10</sub> | -0,6 <sub>mo-hinh-2026-10</sub>, -0,95 <sub>mo-hinh-2026-10</sub>, 1,9 <sub>mo-hinh-2026-10</sub> | -0,65 <sub>mo-hinh-2026-10</sub>, -1 <sub>mo-hinh-2026-10</sub>, 2,15 <sub>mo-hinh-2026-10</sub> |
| Bán kính vùng mắt (ngang, dọc, trước–sau) | 0,1 <sub>gd-mat</sub>, 0,05 <sub>gd-mat</sub>, 0,1 <sub>gd-mat</sub> | 0,1 <sub>gd-mat</sub>, 0,05 <sub>gd-mat</sub>, 0,1 <sub>gd-mat</sub> | 0,1 <sub>gd-mat</sub>, 0,05 <sub>gd-mat</sub>, 0,1 <sub>gd-mat</sub> | 0,1 <sub>gd-mat</sub>, 0,05 <sub>gd-mat</sub>, 0,1 <sub>gd-mat</sub> | 0,1 <sub>gd-mat</sub>, 0,05 <sub>gd-mat</sub>, 0,1 <sub>gd-mat</sub> | 0,1 <sub>gd-mat</sub>, 0,05 <sub>gd-mat</sub>, 0,1 <sub>gd-mat</sub> |
| Quay đầu tối đa / nửa góc nhìn (°) | 60 <sub>gd-mat</sub> / 60 <sub>gd-mat</sub> | 60 <sub>gd-mat</sub> / 60 <sub>gd-mat</sub> | 60 <sub>gd-mat</sub> / 60 <sub>gd-mat</sub> | 60 <sub>gd-mat</sub> / 60 <sub>gd-mat</sub> | 60 <sub>gd-mat</sub> / 60 <sub>gd-mat</sub> | 60 <sub>gd-mat</sub> / 60 <sub>gd-mat</sub> |
| Nhô trước, chiều dài cơ sở, nhô sau | 1,4 <sub>mo-hinh-2026-10</sub>, 3,6 <sub>mo-hinh-2026-10</sub>, 1 <sub>mo-hinh-2026-10</sub> | 1,3 <sub>mo-hinh-2026-10</sub>, 4,7 <sub>mo-hinh-2026-10</sub>, 2,6 <sub>mo-hinh-2026-10</sub> | 1,5 <sub>mo-hinh-2026-10</sub>, 5,8 <sub>mo-hinh-2026-10</sub>, 2,3 <sub>mo-hinh-2026-10</sub> | 1,45 <sub>mo-hinh-2026-10</sub>, 5,5 <sub>mo-hinh-2026-10</sub>, 2,55 <sub>mo-hinh-2026-10</sub> | 1,45 <sub>mo-hinh-2026-10</sub>, 4,15 <sub>mo-hinh-2026-10</sub>, 1,9 <sub>mo-hinh-2026-10</sub> | 2,6 <sub>mo-hinh-2026-10</sub>, 6,2 <sub>mo-hinh-2026-10</sub>, 3,4 <sub>mo-hinh-2026-10</sub> |
| Góc lái tối đa (°) | 40 <sub>gd-dong-hoc</sub> | 40 <sub>gd-dong-hoc</sub> | 38 <sub>gd-dong-hoc</sub> | 38 <sub>gd-dong-hoc</sub> | 42 <sub>gd-dong-hoc</sub> | 40 <sub>gd-dong-hoc</sub> |
| Rơ moóc: chốt kéo lùi, dài, chốt → trục, gập tối đa | 5 <sub>gd-dong-hoc</sub>, 12,2 <sub>mo-hinh-2026-10</sub>, 9,4 <sub>mo-hinh-2026-10</sub>, 85 <sub>gd-dong-hoc</sub>° | – | – | – | – | – |
| Lưới tính: ± ngang, trước, sau, ô | ±8, 8, 10, 0,1 | ±8, 8, 10, 0,1 | ±8, 8, 10, 0,1 | ±8, 8, 10, 0,1 | ±8, 8, 10, 0,1 | ±8, 8, 10, 0,1 |

<sub>Chữ nhỏ sau mỗi số là mã nguồn (bảng Danh mục nguồn).</sub>

## Gương và camera

Cấu hình so sánh (đặc tả 3.5): **(a)** Chỉ gương chính; **(b)** + gương cầu lồi / góc rộng; **(c)** + gương sát thân & gương trước đầu xe; **(d)** + camera điểm mù.

### Xe container (đầu kéo + sơ mi rơ moóc)

| Gương | Nhóm | Hình | Bán kính cong | Tâm (u, v, z) | Rộng × cao | Hướng chỉnh (aim) |
|---|---|---|---|---|---|---|
| left-main | main | phẳng | – | -1,73 <sub>gd-guong</sub>, 0,08 <sub>gd-guong</sub>, 2,35 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (-0.1, -1, -0.05) |
| right-main | main | phẳng | – | 1,53 <sub>gd-guong</sub>, 0,43 <sub>gd-guong</sub>, 2,3 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (0.09, -1, -0.05) |
| left-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | -1,73 <sub>gd-guong</sub>, 0,08 <sub>gd-guong</sub>, 1,98 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.35, -1, -0.25) |
| right-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | 1,58 <sub>gd-guong</sub>, 0,43 <sub>gd-guong</sub>, 2,75 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,22 <sub>gd-guong</sub> | (0.4, -1, -0.38) |
| right-close | close | cầu lồi | 0,3 <sub>gd-guong</sub> | 1,48 <sub>gd-guong</sub>, 0,33 <sub>gd-guong</sub>, 3,2 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (0.25, -0.2, -1) |
| front | front | cầu lồi | 0,3 <sub>gd-guong</sub> | 0,98 <sub>gd-guong</sub>, 0,13 <sub>gd-guong</sub>, 3,35 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.3, 1, -1) |
| right-cam (camera) | camera | – | – | 1,23 <sub>gd-camera</sub>, -0,42 <sub>gd-camera</sub>, 2,6 <sub>gd-camera</sub> | góc nhìn 120 <sub>gd-camera</sub>° × 90 <sub>gd-camera</sub>° | (1, -0.6, -0.9) |

### Xe tải thùng

| Gương | Nhóm | Hình | Bán kính cong | Tâm (u, v, z) | Rộng × cao | Hướng chỉnh (aim) |
|---|---|---|---|---|---|---|
| left-main | main | phẳng | – | -1,67 <sub>gd-guong</sub>, 0,1 <sub>gd-guong</sub>, 2,25 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (-0.1, -1, -0.05) |
| right-main | main | phẳng | – | 1,47 <sub>gd-guong</sub>, 0,45 <sub>gd-guong</sub>, 2,2 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (0.09, -1, -0.05) |
| left-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | -1,67 <sub>gd-guong</sub>, 0,1 <sub>gd-guong</sub>, 1,88 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.35, -1, -0.25) |
| right-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | 1,52 <sub>gd-guong</sub>, 0,45 <sub>gd-guong</sub>, 2,65 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,22 <sub>gd-guong</sub> | (0.4, -1, -0.38) |
| right-close | close | cầu lồi | 0,3 <sub>gd-guong</sub> | 1,42 <sub>gd-guong</sub>, 0,35 <sub>gd-guong</sub>, 2,9 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (0.25, -0.2, -1) |
| front | front | cầu lồi | 0,3 <sub>gd-guong</sub> | 0,92 <sub>gd-guong</sub>, 0,15 <sub>gd-guong</sub>, 3,05 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.3, 1, -1) |
| right-cam (camera) | camera | – | – | 1,17 <sub>gd-camera</sub>, -0,4 <sub>gd-camera</sub>, 2,6 <sub>gd-camera</sub> | góc nhìn 120 <sub>gd-camera</sub>° × 90 <sub>gd-camera</sub>° | (1, -0.6, -0.9) |

### Xe trộn bê tông

| Gương | Nhóm | Hình | Bán kính cong | Tâm (u, v, z) | Rộng × cao | Hướng chỉnh (aim) |
|---|---|---|---|---|---|---|
| left-main | main | phẳng | – | -1,75 <sub>gd-guong</sub>, 0,08 <sub>gd-guong</sub>, 2,5 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (-0.1, -1, -0.05) |
| right-main | main | phẳng | – | 1,55 <sub>gd-guong</sub>, 0,43 <sub>gd-guong</sub>, 2,45 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (0.09, -1, -0.05) |
| left-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | -1,75 <sub>gd-guong</sub>, 0,08 <sub>gd-guong</sub>, 2,13 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.35, -1, -0.25) |
| right-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | 1,6 <sub>gd-guong</sub>, 0,43 <sub>gd-guong</sub>, 2,9 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,22 <sub>gd-guong</sub> | (0.4, -1, -0.38) |
| right-close | close | cầu lồi | 0,3 <sub>gd-guong</sub> | 1,5 <sub>gd-guong</sub>, 0,33 <sub>gd-guong</sub>, 3,25 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (0.25, -0.2, -1) |
| front | front | cầu lồi | 0,3 <sub>gd-guong</sub> | 1 <sub>gd-guong</sub>, 0,13 <sub>gd-guong</sub>, 3,4 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.3, 1, -1) |
| right-cam (camera) | camera | – | – | 1,25 <sub>gd-camera</sub>, -0,42 <sub>gd-camera</sub>, 2,6 <sub>gd-camera</sub> | góc nhìn 120 <sub>gd-camera</sub>° × 90 <sub>gd-camera</sub>° | (1, -0.6, -0.9) |

### Xe bồn chở xăng dầu

| Gương | Nhóm | Hình | Bán kính cong | Tâm (u, v, z) | Rộng × cao | Hướng chỉnh (aim) |
|---|---|---|---|---|---|---|
| left-main | main | phẳng | – | -1,73 <sub>gd-guong</sub>, 0,08 <sub>gd-guong</sub>, 2,3 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (-0.1, -1, -0.05) |
| right-main | main | phẳng | – | 1,53 <sub>gd-guong</sub>, 0,43 <sub>gd-guong</sub>, 2,25 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (0.09, -1, -0.05) |
| left-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | -1,73 <sub>gd-guong</sub>, 0,08 <sub>gd-guong</sub>, 1,93 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.35, -1, -0.25) |
| right-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | 1,58 <sub>gd-guong</sub>, 0,43 <sub>gd-guong</sub>, 2,7 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,22 <sub>gd-guong</sub> | (0.4, -1, -0.38) |
| right-close | close | cầu lồi | 0,3 <sub>gd-guong</sub> | 1,48 <sub>gd-guong</sub>, 0,33 <sub>gd-guong</sub>, 2,9 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (0.25, -0.2, -1) |
| front | front | cầu lồi | 0,3 <sub>gd-guong</sub> | 0,98 <sub>gd-guong</sub>, 0,13 <sub>gd-guong</sub>, 3,05 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.3, 1, -1) |
| right-cam (camera) | camera | – | – | 1,23 <sub>gd-camera</sub>, -0,42 <sub>gd-camera</sub>, 2,6 <sub>gd-camera</sub> | góc nhìn 120 <sub>gd-camera</sub>° × 90 <sub>gd-camera</sub>° | (1, -0.6, -0.9) |

### Xe buýt, xe đưa đón học sinh

| Gương | Nhóm | Hình | Bán kính cong | Tâm (u, v, z) | Rộng × cao | Hướng chỉnh (aim) |
|---|---|---|---|---|---|---|
| left-main | main | phẳng | – | -1,67 <sub>gd-guong</sub>, 0,1 <sub>gd-guong</sub>, 1,85 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (-0.1, -1, -0.05) |
| right-main | main | phẳng | – | 1,47 <sub>gd-guong</sub>, 0,45 <sub>gd-guong</sub>, 1,8 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (0.09, -1, -0.05) |
| left-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | -1,67 <sub>gd-guong</sub>, 0,1 <sub>gd-guong</sub>, 1,48 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.35, -1, -0.25) |
| right-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | 1,52 <sub>gd-guong</sub>, 0,45 <sub>gd-guong</sub>, 2,25 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,22 <sub>gd-guong</sub> | (0.4, -1, -0.38) |
| right-close | close | cầu lồi | 0,3 <sub>gd-guong</sub> | 1,42 <sub>gd-guong</sub>, 0,35 <sub>gd-guong</sub>, 2,55 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (0.25, -0.2, -1) |
| front | front | cầu lồi | 0,3 <sub>gd-guong</sub> | 0,92 <sub>gd-guong</sub>, 0,15 <sub>gd-guong</sub>, 2,7 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.3, 1, -1) |
| right-cam (camera) | camera | – | – | 1,17 <sub>gd-camera</sub>, -0,4 <sub>gd-camera</sub>, 2,6 <sub>gd-camera</sub> | góc nhìn 120 <sub>gd-camera</sub>° × 90 <sub>gd-camera</sub>° | (1, -0.6, -0.9) |

### Xe khách giường nằm

| Gương | Nhóm | Hình | Bán kính cong | Tâm (u, v, z) | Rộng × cao | Hướng chỉnh (aim) |
|---|---|---|---|---|---|---|
| left-main | main | phẳng | – | -1,77 <sub>gd-guong</sub>, 0,1 <sub>gd-guong</sub>, 2,1 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (-0.1, -1, -0.05) |
| right-main | main | phẳng | – | 1,57 <sub>gd-guong</sub>, 0,45 <sub>gd-guong</sub>, 2,05 <sub>gd-guong</sub> | 0,24 <sub>gd-guong</sub> × 0,42 <sub>gd-guong</sub> | (0.09, -1, -0.05) |
| left-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | -1,77 <sub>gd-guong</sub>, 0,1 <sub>gd-guong</sub>, 1,73 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.35, -1, -0.25) |
| right-wide | wide | cầu lồi | 0,4 <sub>gd-guong</sub> | 1,62 <sub>gd-guong</sub>, 0,45 <sub>gd-guong</sub>, 2,5 <sub>gd-guong</sub> | 0,22 <sub>gd-guong</sub> × 0,22 <sub>gd-guong</sub> | (0.4, -1, -0.38) |
| right-close | close | cầu lồi | 0,3 <sub>gd-guong</sub> | 1,52 <sub>gd-guong</sub>, 0,35 <sub>gd-guong</sub>, 2,75 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (0.25, -0.2, -1) |
| front | front | cầu lồi | 0,3 <sub>gd-guong</sub> | 1,02 <sub>gd-guong</sub>, 0,15 <sub>gd-guong</sub>, 2,9 <sub>gd-guong</sub> | 0,25 <sub>gd-guong</sub> × 0,2 <sub>gd-guong</sub> | (-0.3, 1, -1) |
| right-cam (camera) | camera | – | – | 1,27 <sub>gd-camera</sub>, -0,4 <sub>gd-camera</sub>, 2,6 <sub>gd-camera</sub> | góc nhìn 120 <sub>gd-camera</sub>° × 90 <sub>gd-camera</sub>° | (1, -0.6, -0.9) |

## Người bị khuất (cột đứng tại mỗi ô lưới)

| Loại | Khoảng cao | Điểm đặc trưng |
|---|---|---|
| Học sinh đi bộ | 0 <sub>gd-nguoi</sub> – 1,3 <sub>gd-nguoi</sub> | Đỉnh đầu 1,3 <sub>gd-nguoi</sub>; Vai 1,05 <sub>gd-nguoi</sub>; Hông 0,7 <sub>gd-nguoi</sub>; Đầu gối 0,35 <sub>gd-nguoi</sub> |
| Học sinh đi xe đạp / xe đạp điện | 0 <sub>gd-nguoi</sub> – 1,7 <sub>gd-nguoi</sub> | Đỉnh mũ bảo hiểm 1,7 <sub>gd-nguoi</sub>; Vai 1,35 <sub>gd-nguoi</sub>; Yên xe 0,85 <sub>gd-nguoi</sub>; Bánh xe 0,35 <sub>gd-nguoi</sub> |
| Người đi xe máy | 0 <sub>gd-nguoi</sub> – 1,6 <sub>gd-nguoi</sub> | Đỉnh mũ bảo hiểm 1,6 <sub>gd-nguoi</sub>; Vai 1,3 <sub>gd-nguoi</sub>; Yên xe 0,78 <sub>gd-nguoi</sub>; Bánh xe 0,3 <sub>gd-nguoi</sub> |

**Tiêu chí "tài xế nhìn thấy"** (cấu hình): mặc định thấy đỉnh đầu / mũ HOẶC ≥ 30% điểm đặc trưng; tiêu chí chặt: thấy đỉnh đầu VÀ ≥ 50% điểm – GĐ2 báo cả hai để chọn.

## Việc cần làm để thay giả định (theo mức ảnh hưởng dự kiến – GĐ3 đo độ nhạy để xác nhận)

1. **Mắt tài xế (cao, lùi, sang trái) + mép táp-lô / nắp capo** của từng xe – quyết định vùng mù phía trước. Nguồn: catalogue (chiều cao cabin, ghế), hoặc đo trên xe thật.
2. **Vị trí, cỡ, bán kính cong, góc chỉnh của gương** – quyết định vùng mù hai bên. Nguồn: văn bản về gương chiếu hậu ô tô của Việt Nam (nếu có) / UN ECE R46; catalogue phụ tùng gương.
3. **Kích thước bao, chiều dài cơ sở, nhô trước – sau** của mẫu xe phổ biến (đầu kéo, tải thùng, trộn, bồn, buýt, giường nằm) – catalogue nhà sản xuất.
4. **Chiều cao học sinh đi bộ / đi xe đạp / đi xe máy** – số liệu nhân trắc học trẻ em Việt Nam, chiều cao yên xe phổ biến.
5. **Góc lái, góc gập tối đa** (cho vùng quét khi rẽ – GĐ3) – catalogue (bán kính quay vòng nhỏ nhất).

**Mâu thuẫn cần chọn:** chế độ lái 3D dùng xe tải thùng 8,6 × 2,4 m (heavy.ts), trang chuyên đề 2D dùng xe tải nhẹ 6,2 × 2,0 m (bigVehicles.ts). Bảng này lấy xe 8,6 m; khi có catalogue sẽ thống nhất một mẫu cho cả hai nơi.
