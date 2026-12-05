# Nhân vật VRM của dự án

- `CHAR-STUDENT-MALE-VRM-001.vrm` – nam sinh: tóc + mặt + lò xo tóc của HairSample_Male, thân mặc đồng phục của Base_Male.
- `CHAR-STUDENT-FEMALE-VRM-001.vrm` – nữ sinh: tóc + mặt của HairSample_Female (bỏ phụ kiện tai mèo), thân đồng phục của Base_Female (+ 12 xương váy).
- Nguồn: mẫu CC0 của VRoid Project – xem website/art-src/vendor/vroid-cc0/SOURCE.md. Chỉnh sửa của dự án: gi-lê → sơ mi trắng,
  cà vạt / nơ xanh than, quần xanh than đậm, mắt nâu, tóc đen, texture theo vai trò (mặt + áo 1024, còn lại 512 / 256).
- Metadata xuất: licenseName CC0, cho mọi người, thương mại, cấm nội dung bạo lực / tình dục; tác giả "Dự án Giao thông học đường (dựa trên mẫu CC0 của VRoid Project)".

## Bộ mẫu theo nhóm tuổi trong lab

`CHAR-{PRIMARY,MIDDLE,ADULT,SENIOR}-{MALE,FEMALE}-VRM-001.vrm` lấy hai VRM THPT ở trên làm nguồn.
Script `website/art-src/characters/build_vrm_roster.py` chỉnh tỷ lệ theo các mốc cơ thể đồng thời trên lưới, biểu cảm và khung xương.
Mẫu người lớn và cao tuổi bỏ cà vạt/nơ đồng phục. Mẫu cao tuổi có tóc bạc, tóc nữ gọn hơn và gấu váy dài hơn.
Texture các bản mới tối đa 512 px và metadata nguồn CC0 được giữ.
Vai trong lab dùng chung VRM theo nhóm tuổi và màu trang phục theo vai trong `lab/vrmRoster.ts`.
