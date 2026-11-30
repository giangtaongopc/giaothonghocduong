# Thêm mô hình 3D `.glb` cho xe của học sinh – Hành trình đến trường

Trò chơi tách hai phần:

- **Ruột (vật lý):** tốc độ, phanh, va chạm, vùng mù đều tính theo bảng thông số `src/journey/vehicles.ts` (số lấy từ `src/journey/player.ts`). Đổi mô hình 3D không làm xe nhanh hay chậm hơn.
- **Vỏ (hình 3D):** mặc định là xe đồ chơi tự dựng bằng three.js. Có thể thay bằng tệp `.glb` cho **xe đạp**, **xe đạp điện**, **xe máy 50cc**. Học sinh đồ chơi vẫn ngồi trên xe. Riêng đi bộ không có vỏ.

Không có tệp nào thì trò chơi dùng xe đồ chơi. Tệp hỏng hoặc tải lỗi cũng tự quay về xe đồ chơi, không làm hỏng màn chơi.

## 1. Chuẩn bị tệp

1. **Bản quyền là bắt buộc.** Chỉ dùng mô hình tự làm, hoặc mô hình có giấy phép **CC0**, **CC BY**, **CC BY-SA**, **MIT**. Không dùng mô hình "chỉ dùng cá nhân", NC (phi thương mại), ND, mô hình xe có logo hoặc nhãn hiệu thật, hay mô hình tải từ game khác. Ghi lại tác giả và đường dẫn trang tải.
2. **Hướng mô hình:** đầu xe hướng trục **+Z** (chuẩn glTF), trục **Y** hướng lên, mặt đất ở đáy. Nếu đầu xe hướng khác thì không cần sửa tệp, chỉ cần khai `yaw` (độ) ở bước 3.
3. **Kích thước:** không quan trọng. Trò chơi tự co giãn theo chiều dài xe (hộp bao – BoundingBox): xe đạp ≈ 1,7 m, xe đạp điện, xe máy theo xe đồ chơi cùng loại, hoặc theo `length` bạn khai.
4. **Nén cho nhẹ** (Draco cho hình khối, WebP cho ảnh), chạy ở máy có Node.js:

   ```sh
   npx @gltf-transform/cli optimize xe-dap-goc.glb xe-dap.glb --compress draco --texture-compress webp --texture-size 1024
   ```

   Nên giữ mỗi tệp **dưới 1,5 MB** và **dưới khoảng 30.000 tam giác** để điện thoại chạy mượt.

## 2. Đặt tệp

Chép tệp vào `website/public/journey/models/`. Tên tệp chỉ gồm chữ thường không dấu, số, gạch ngang, đuôi `.glb`, ví dụ `xe-dap.glb`.

## 3. Khai báo trong `website/public/journey/models/models.json`

```json
{
  "version": 1,
  "shells": {
    "bike": {
      "file": "xe-dap.glb",
      "name": "Xe đạp mini",
      "author": "Tên tác giả",
      "license": "CC BY 4.0",
      "source": "https://… (trang tải mô hình)",
      "yaw": 0
    }
  }
}
```

- Khóa: `bike` (xe đạp), `ebike` (xe đạp điện), `moto` (xe máy 50cc).
- `name`, `author`, `source`, `license` **bắt buộc**. Thiếu mục nào, hoặc giấy phép không thuộc danh sách trên, thì mục đó bị bỏ qua (bản dev in lý do ở Console). Thông tin này hiện trong hộp **Bản quyền & Nguồn tài nguyên** của trò chơi.
- `yaw` (không bắt buộc): xoay mô hình quanh trục đứng (độ).
- `length` (không bắt buộc, 0,5–4 m): chiều dài muốn hiện.

## 4. Kiểm tra

1. `npm run dev`, mở `/hanh-trinh-den-truong`, chọn đúng cách đi, xem xe có đúng hướng, đứng sát mặt đường không.
2. Màn chọn cách đi → **Bảng thông số phương tiện**: dòng "Hình 3D" hiện tên mô hình.
3. Hộp **Bản quyền & Nguồn tài nguyên** có dòng ghi công của mô hình.
4. Đo FPS trên bản build như mọi lần thay đổi đồ họa.

## Ghi chú kỹ thuật

- Bộ giải mã Draco đặt ngay trên web tại `website/public/draco/gltf/` (chép từ `node_modules/three/examples/jsm/libs/draco/gltf/`, giấy phép Apache 2.0). Lý do: chính sách bảo mật (CSP) của trang không cho tải mã từ máy chủ khác như gstatic. Khi nâng cấp three.js, chép lại 3 tệp này.
- Mã nguồn: `src/journey/shells.ts` (đọc, kiểm tra `models.json`), `src/journey/ui/GlbShell.tsx` (tải bằng `useGLTF`, tự co giãn, dự phòng khi lỗi), `src/journey/ui/ToyRiders.tsx` (`PlayerBike` ẩn thân xe đồ chơi khi vỏ đã tải xong).
- Vỏ `.glb` chỉ nghiêng theo cua. Bánh xe, tay lái trong tệp không quay theo, vì mỗi mô hình đặt tên bộ phận khác nhau.
