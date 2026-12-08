# Tài nguyên 3D của Thoát Điểm Mù

Các mô hình được lưu cục bộ cùng bản mẫu. [Trang ghi công dành cho người chơi](public/assets/credits.html)

## Tệp và hệ tọa độ

| Tệp | Kích thước tệp | Trục và lắp đặt |
| --- | ---: | --- |
| `bicycle.glb` | 611.624 byte | Đầu xe +Z. Bao nguồn X −0,615…1,133, Y −0,315…3,675, Z −3,447…2,854. Căn tâm X/Z và đặt đáy Y xuống mặt đường, rồi co đồng nhất chiều dài về khoảng 1,8 m. Điểm nắm xấp xỉ `[±0.215, 1.12, 0.13]` m và đỉnh yên `[0, 0.87, -0.29]` m sau khi căn. |
| `scooter.glb` | 1.212.648 byte | Đầu xe +Z. Kích thước gốc khoảng 0,815 × 1,314 × 1,986 m. Bao xấp xỉ đối xứng quanh X/Z và sát mặt đất theo Y. Điểm nắm xấp xỉ `[±0.31, 1.04, 0.20]` m và đỉnh yên `[0, 0.88, -0.25]` m. |
| `truck.glb` | 2.769.580 byte | Cabin +Z, thùng −Z. Bao X −6,143…4,047, Y −1,078…10,886, Z −22,040…11,629. Căn theo chiều dài/cỡ thân từ mô phỏng và nhớ rằng bề ngang bao gồm gương. |
| `car.glb` | 184.600 byte | Sedan, đầu +Z. Bao X ±0,75, Y 0…1,30, Z −1,30…1,25. Có 2.032 tam giác và cụm thân, bốn bánh riêng. |
| `student.vrm` | 6.764.348 byte | VRM 0.x, cao khoảng 1,807 m trong tư thế nghỉ. Dùng `VRMUtils.rotateVRM0` để mặt nhìn +Z. Có xương từng ngón, biểu cảm và spring bone. Chuyển động được tạo trong ứng dụng. |
| `vietnamese-rider.vrm` | 5.036.932 byte | Người đi xe trưởng thành, VRM 0.x, cao khoảng 1,84 m. Dùng `VRMUtils.rotateVRM0` để mặt nhìn +Z. Giữ 54 xương humanoid, biểu cảm và spring bone của mẫu gốc. |
| `helmet.glb` | 92.804 byte | X −0,108…0,103, Y −0,264…0,010, Z −0,113…0,140 m. Điểm gắn của bản nguồn gần đỉnh đầu. |
| `phone.glb` | 72.872 byte | Màn hình +Z, cạnh dài theo Y. Vùng hiển thị 0,070 × 0,143 m, tâm UI ở `[0, 0, 0.0063]`. Mép vỏ khoảng 0,083 × 0,156 m. |

Mẫu xe đạp, xe tay ga và xe tải dùng `EXT_meshopt_compression`, `EXT_texture_webp` và `KHR_mesh_quantization`. Loader cần cài `MeshoptDecoder` trước khi tải. Bao nói trên là bao accessor sau khi giải chuẩn hóa và áp transform, dùng được để căn lắp. Bánh, tay lái hay gương ở các tệp này là cụm lưới tĩnh. Mô phỏng và tư thế người lái cung cấp chuyển động riêng.

Xe tay ga là mẫu thị giác dùng cho vai trưởng thành. Hình học xe không xác định dung tích động cơ, độ tuổi hoặc điều kiện pháp lý. Mô hình xe tải cũng chỉ cung cấp hình ảnh. Thông số điểm mù, vị trí mắt, gương và vùng quét phải theo cấu hình có phiên bản của mô phỏng.

## Xuất xứ có thể tái kiểm tra

- Ba xe nhập lại nguyên byte từ lịch sử Git `a73ad11`, dưới `website/public/gs2/vehicles/{xe-dap-co-dien,xe-tay-ga,xe-tai-nho-elf}`. Trường `asset.extras` của ba tệp nhẹ khớp với tên, tác giả, liên kết và CC BY 4.0 trong ba tệp Sketchfab do chủ dự án tải ở `model-vihicle/`. Mẫu Việt hóa hiển thị theo loại xe.
- Xe nền lấy từ `Models/GLB format/sedan.glb` của Car Kit 3.1 do Kenney phát hành. `License.txt` trong gói xác nhận CC0. Bản đóng gói tại đây nhúng `Textures/colormap.png` từ cùng thư mục vào GLB. SHA-256 của bản đóng gói là `41ddad991e9a8fa8772f388c1ddc9f7d1f6d7de1c3e2258f4b3239592451cba6`. [Kenney Car Kit](https://kenney.nl/assets/car-kit), [Gói đăng bởi Kenney tại OpenGameArt](https://opengameart.org/content/car-kit)
- Nam sinh nhập từ `a73ad11:website/public/gs2/assets/vrm/CHAR-STUDENT-MALE-VRM-001.vrm`. Sổ nguồn cùng thư mục và `website/art-src/vendor/vroid-cc0/SOURCE.md` mô tả phần sửa tóc, mắt, đồng phục và texture của dự án. Metadata trong tệp nêu CC0, cho phép mọi người, thương mại và ghi tác giả dự án dựa trên mẫu CC0 của VRoid Project. Metadata VRM nêu giới hạn biểu đạt bạo lực và tình dục. Trang nguồn gốc chứa các tệp mẫu tải về. [VRoid Studio CC0 Models](https://opengameart.org/content/vroid-studio-cc0-models)
- Người đi xe trưởng thành chuyển thể từ `a73ad11:website/public/gs2/assets/vrm/CHAR-ADULT-MALE-VRM-001.vrm`, mẫu mà dự án đã chuyển thể từ Base_Male và HairSample_Male của VRoid Project. Bản này chỉnh mái và sắc tóc, nước da và mắt, áo ghi-lê xanh có túi ngực, quần kaki và giày vải đế sáng. Dáng mũi và độ mở mắt được tinh chỉnh cùng các đích biến dạng của nét mặt. `python -B tools/build_vietnamese_rider.py` cần Pillow và NumPy để sinh lại tệp từ lịch sử Git. Có thể truyền `--base` khi đã có tệp VRM CC0 gốc. [VRoid Studio CC0 Models](https://opengameart.org/content/vroid-studio-cc0-models)
- Mũ nhập từ `a73ad11:website/public/gs2/assets/wardrobe-v1/helmet.glb`. Bản cũ căn lại mốc trục và giới hạn texture 512 px. Tác giả là culturalibre theo manifest nguồn của V2 và sổ tài nguyên của `vrm-avatar-maker`. [MakeHuman Hats 02](https://static.makehumancommunity.org/assets/assetpacks/hats02.html), [Sổ tài nguyên của vrm-avatar-maker](https://github.com/ffunch/vrm-avatar-maker/blob/1435345c66da752e0e7a3b6cbae2c09bb1766c98/ASSETS.md)
- Điện thoại nguyên bản được sinh từ `tools/build_phone.py` bằng Blender 4.5.17. Màn hình, nút bấm, camera và đèn nhìn thấy được trên lưới. Nội dung trên màn hình do game cung cấp tại thời điểm chạy. Lệnh sinh lại từ thư mục dự án.

  ```powershell
  & 'D:/tools/blender-4.5.17-windows-x64/blender.exe' -b -t 3 --python-exit-code 1 --python tools/build_phone.py
  ```

Đã kiểm tra nguồn xe qua tệp tải gốc và lịch sử bản nhẹ. Lượt truy cập trực tiếp bằng công cụ web đến các trang Sketchfab và OpenGameArt không thu được nội dung. Đã kiểm tra trục xe đạp qua bản render Blender của mẫu nguồn và đối chiếu hướng xe còn lại qua các cụm gương, phanh, thân và cabin.

Kiểm tra bản người đi xe 1.0.1 bằng Chrome và Three-VRM xác nhận tải, tạo tư thế, biểu cảm và hiển thị cả ba góc với đầy đủ xương mười ngón tay. Cấu trúc GLB và 31 ảnh nhúng đều vượt kiểm tra tệp, các bảng xương, da, biểu cảm và spring bone khớp bản nguồn. SHA-256 `0ed12de99bb9a1b75542174b92f22fc7e69e4318696989a89a1f86499e30bc07`. [Ảnh kiểm tra nhân vật](evidence/rider-wardrobe.png)
