# Việc cho Codex – Nhân vật VRM nam sinh + nữ sinh (05/12/2026)

Xem trên web: `https://giaothonghocduong.com/game-3d-lab?muc=nhan-vat-vrm` (nam sinh) · `…?muc=nhan-vat-vrm&nv=nu` (nữ sinh).
Dev: `http://localhost:5173/game-3d-lab?muc=nhan-vat-vrm` – dev server chạy từ ổ `D:\` viết HOA.

Chủ dự án sẽ ghi yêu cầu sửa cụ thể. Mục "Đã biết" bên dưới là những điểm Claude ghi lại, chỉ để tham khảo; **chỉ làm việc chủ dự án yêu cầu**.

## Tệp liên quan

| Phần | Tệp |
| --- | --- |
| Nhân vật (đã lên web) | `website/public/gs2/assets/vrm/CHAR-STUDENT-MALE-VRM-001.vrm` (6,8 MB), `…FEMALE-VRM-001.vrm` (7,1 MB), `SOURCE.md` |
| Script dựng lại (Blender) | `website/art-src/characters/build_vrm_students.py` – đọc đầu tệp để biết cách chạy |
| Nguồn mẫu CC0 | `website/art-src/vendor/vroid-cc0/SOURCE.md` (VRoid Project, OpenGameArt "VRoid Studio CC0 models") |
| Nạp + điều khiển | `website/src/gamestudioV2/v9/vrm/` (`VrmCharacter.tsx`, `vrmAdapter.ts` chép tư thế từ bộ xương V9 ẩn, `vrmCustomize.ts`, `vrmLicense.ts`) |
| Trang xem | `website/src/gamestudioV2/lab/V9VrmLab.tsx`; buồng lái: `lab/V9Cockpit.tsx` |

Công cụ: Blender 4.5.17 portable `D:\tools\blender-4.5.17-windows-x64\blender.exe` + VRM Add-on for Blender 4.10.5 (MIT, đã cài vào Blender đó dưới tên `bl_ext.user_default.vrm`).

## Đã biết

- Hai tệp nặng (6,8 / 7,1 MB) so với điện thoại.
- Ghim tay vào tay lái: nam sinh lệch khoảng 0,2 cm.
- Game chính `/game-3d` vẫn dùng nhân vật cũ. Chỉ thay khi chủ dự án duyệt VRM.

## Quy tắc

1. Sửa nhân vật **bằng script** (`build_vrm_students.py` hoặc script mới trong `art-src/`) để dựng lại được. Không sửa tay tệp `.vrm` rồi nộp.
2. Giữ metadata giấy phép trong tệp VRM (CC0, tác giả VRoid Project) và `SOURCE.md`. `vrmLicense.ts` phải còn đọc được giấy phép.
3. Không dùng mẫu, tóc hay texture có quyền chưa rõ (ảnh mạng, mẫu Booth hoặc VRoid Hub không ghi giấy phép). Không dựng hình người thật hay lãnh tụ.
4. Đồng phục học sinh Việt Nam: sơ mi trắng, quần hoặc váy xanh than, tóc gọn. Trang phục kín đáo, hợp lứa tuổi học sinh.
5. Không sửa `/game-3d` hay `vercel.json` (CSP). Không cài thêm dependency khi chưa được cho phép.
6. Kiểm tra trước khi nộp (từ `website/`): `npm run typecheck`, `npx vitest run src/gamestudioV2 --pool=vmThreads`, `npm run build`. Chụp ảnh nam/nữ ở các tư thế Đứng, Đi bộ, Lái xe vào `GameStudio-V2/evidence/lab/nhan-vat-vrm/`, không có lỗi console.
7. Ghi kết quả vào `HANDOFF.md`. Commit/push chỉ khi chủ dự án cho phép trong phiên Codex; nếu không, để Claude chấm rồi đẩy.
