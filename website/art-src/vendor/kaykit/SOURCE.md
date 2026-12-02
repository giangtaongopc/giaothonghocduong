# KayKit Character Animations 1.1 (Rig_Medium) – nguồn & giấy phép

- Tác giả: Kay Lousberg (www.kaylousberg.com). Giấy phép: **CC0 1.0** (xem `LICENSE-kaykit.txt`, nguyên văn từ nguồn).
- Gói gốc: https://kaylousberg.itch.io/kaykit-character-animations (bản Free 1.1).
- Bản dùng ở đây tải từ bản sao GLB của repo `NoLimitNexus/game-models`, thư mục `library/animations/`,
  commit `d188ebf93ceb3c4b95ba9bc6b1856cd1fd34915d` (ngày tải 2026-12-03). README của repo ghi rõ các clip này là của KayKit (CC0),
  kèm `licenses/kaykit-character-animations.txt`. Repo đó không có LICENSE cho phần mã của họ – ta **không** dùng mã của repo,
  chỉ dùng các tệp clip KayKit; tệp `Rig_Medium_Ours.glb` (do chủ repo tự làm) **không** được lấy.

| Tệp | sha256 |
|---|---|
| Rig_Medium_General.glb | aa111549e09ce0cc2a0f0092911ed83d5e4bf91807c2106339b44bde45d163d5 |
| Rig_Medium_MovementAdvanced.glb | 9f068c75f18c3810b8a3f5679b2f7ae189a78a08edd6de341c69c1e377407edf |
| Rig_Medium_Simulation.glb | 3fadbea6b1de627c1052ce005857f928b00c70d4ca1fcd7ece352e5d049ce0ba |
| Rig_Medium_Tools.glb | c66ad83f46ab8e1550b7c58d7fafc59005d1683daba79fcb5d103f4c1339721c |

Cách dùng: `website/art-src/characters/retarget_library.py` (gọi từ `build_students.py`, nguồn `kaykit`) chuyển clip sang bộ xương 26 xương của
CHAR-STUDENT-MALE/FEMALE-001 theo hướng xương (có hiệu chỉnh tư thế nghỉ chữ T → chữ A), giữ nguyên ngoại hình nhân vật.
Không dùng lưới/nhân vật mẫu của KayKit.
