# Quaternius – Universal Animation Library (Standard) – nguồn & giấy phép

- Tác giả: Quaternius (quaternius.com, @quaternius). Giấy phép: **CC0 1.0** (xem `License-UAL1.txt`, sao nguyên văn từ gói).
- Gói gốc: https://quaternius.itch.io/universal-animation-library – bản **Standard** (miễn phí), chủ dự án tải ngày 03/12/2026 về
  `D:\giaothonghocduong\kill-game-3d\Universal Animation Library[Standard]\` (thư mục này KHÔNG đưa vào git).
- Tệp gốc: `Unreal-Godot/UAL1_Standard.glb` – sha256 `69591853d817488edaa8fd9bf8fc1d821eaeaf789f8627b3cd23b41c4ed67997` (7,6 MB, 43 clip).
- Tệp trong repo: `UAL1_Standard_selected.glb` – chỉ giữ bộ xương + 6 clip cần dùng (Driving_Loop, Sitting_Talking_Loop,
  Idle_Talking_Loop, Fixing_Kneeling, Crouch_Idle_Loop, Jog_Fwd_Loop), bỏ lưới Mannequin; tách bằng Blender 4.5.17.
  sha256 `04655cac7e661be13111f1cf445031857c9541f0115d1d4231ed6f8c6a09f010` (0,55 MB).

Dùng qua `website/art-src/characters/retarget_library.py` (nguồn `ual1`) để retarget sang CHAR-STUDENT-MALE/FEMALE-001.
Không dùng lưới/nhân vật mẫu của Quaternius.

## V9.0 – Human Skeleton V2 (04/12/2026)
- `UAL1_Standard_v9.glb` – bộ xương 65 xương (15 xương ngón/bàn tay) + 14 clip (A_TPose, Idle_Loop, Idle_Talking_Loop, Walk_Loop, Jog_Fwd_Loop, Sprint_Loop, Driving_Loop, Sitting_Enter, Sitting_Idle_Loop, Sitting_Exit, Interact, PickUp_Table, Crouch_Idle_Loop, Push_Loop), bỏ lưới Mannequin.
  Tách từ cùng tệp gốc (sha256 `69591853…`) bằng `website/art-src/characters/vendor_ual_v9.py`; sha256 `2f9310fae7226c3314f9b82fe5f08beeeca196e677ef7357a77cf8d9f73f8411` (0,9 MB).
- Dùng bởi `website/art-src/characters/build_v9_student.py` (CHAR-STUDENT-MALE-V9-001). Lưới nhân vật tự dựng, không dùng lưới của gói.
