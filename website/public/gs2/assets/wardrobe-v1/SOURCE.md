# Tủ đồ Việt Nam · mẫu thử V9

Nguồn lưới và texture đã xử lý từ dữ liệu CC0 trong [sổ ghi công của vrm-avatar-maker](https://github.com/ffunch/vrm-avatar-maker/blob/1435345c66da752e0e7a3b6cbae2c09bb1766c98/ASSETS.md). Script Blender đọc dữ liệu tại đúng snapshot này, đặt lại mốc trục và giảm cạnh texture tối đa còn 512 px. Nhân vật đích và tệp VRM gốc mang giấy phép riêng.

| Tệp | Món nguồn | Tác giả và quyền |
| --- | --- | --- |
| side-part.glb | short02 | MakeHuman team, CC0 |
| bob.glb | toigo_blunt_bob | MargaretToigo, CC0 ([Hair 01](https://static.makehumancommunity.org/assets/assetpacks/hair01.html)) |
| ponytail.glb | ponytail01 | MakeHuman team, CC0 |
| helmet.glb | culturalibre_motorcycle_helmet | culturalibre, CC0 ([Hats 02](https://static.makehumancommunity.org/assets/assetpacks/hats02.html)) |
| trousers.glb | toigo_wool_pants | MargaretToigo, CC0 ([Pants 01](https://static.makehumancommunity.org/assets/assetpacks/pants01.html)) |
| scarf.glb | Vải gấp nếp, dựng bằng script Blender | Dự án Giao thông học đường |

Script `website/art-src/characters/build_vrm_wardrobe.py`, chạy từ repo:

```powershell
& 'D:/tools/blender-4.5.17-windows-x64/blender.exe' -b -t 3 --python-exit-code 1 --python 'website/art-src/characters/build_vrm_wardrobe.py' -- 'website/public/gs2/assets/wardrobe-v1'
```

Công thức fitting và mô tả dữ liệu tham khảo [avatar-core.js](https://github.com/ffunch/vrm-avatar-maker/blob/1435345c66da752e0e7a3b6cbae2c09bb1766c98/web/lib/avatar-core.js) theo [MIT](https://github.com/ffunch/vrm-avatar-maker/blob/1435345c66da752e0e7a3b6cbae2c09bb1766c98/LICENSE). Không dùng ảnh người thật trong asset.
