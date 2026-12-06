# Khu Codex – Phòng thử /game-3d-lab

Trang: `https://giaothonghocduong.com/game-3d-lab` (dev: `http://localhost:5173/game-3d-lab`). Mở tab **Bản mẫu Codex** để xem bản mẫu, tab **Nghiệm thu** để xem tiêu chí chấm.

> **Bắt buộc:** mọi việc ghi vào `multitask.md` ở gốc repo – nhận việc ghi `Đang làm`, xong việc push code rồi ghi nhật ký phiên bản (commit, đã sửa/thêm gì, kiểm tra đã chạy).

## Việc mới (05/12/2026)

- Đưa mô hình xe tải về từ Sketchfab lên tab "Mô hình xe tải về": đọc `VEHICLE-TASKS.md`.
- Sửa nhân vật VRM nam sinh + nữ sinh (tab "Nhân vật VRM", `?muc=nhan-vat-vrm`): đọc `CHARACTER-VRM-TASKS.md`.

## Việc của Codex (5 ô)

| Ô (`slot`) | Việc |
| --- | --- |
| `fps` | Bản mẫu FPS: camera góc nhìn thứ nhất trên xe gắn máy, thấy hai tay + tay lái + gương + giá điện thoại; chuyển được FPS ↔ TPS |
| `hand-ik` | Hand IK: cổ tay bám neo tay nắm / cần phanh / điện thoại; khuỷu tự nhiên |
| `finger` | Finger Animation: bàn tay 5 ngón × 3 đốt có xương, tư thế nắm / bóp phanh / bấm còi / gạt xi nhan / chạm màn hình |
| `phone` | Điện thoại 3D có màn hình tương tác thật (không ảnh dán tĩnh); lấy từ túi, đưa lên mắt, gắn giá, cất |
| `ride-hailing` | Nhận / từ chối cuốc xe; CHỈ khi xe đã dừng ở chỗ an toàn |

Tiêu chí đầy đủ: `../acceptance.ts` (cũng hiện ở tab Nghiệm thu). Đặc tả gốc: 15 hành động, không xuyên tay lái, điện thoại không xuyên ngón, khuỷu không biến dạng, hỗ trợ FPS + TPS.

## Quy tắc

1. **Chỉ sửa trong** `website/src/gamestudioV2/lab/codex/**`. Asset mới: `website/public/gs2/lab/**`, script Blender tái lập: `website/art-src/lab/**`. Không sửa game chính (`/game-3d`, các tệp ngoài `lab/codex/`), không sửa `../acceptance.ts`, `../claudeReview.ts`, `../GameLab.tsx` – cần đổi thì ghi đề nghị vào `HANDOFF.md`.
2. **Dùng lại** những gì có sẵn – xem các tab Nhân vật / Xe của phòng thử và:
   - `../../assets/registry.ts` – GLB nhân vật, xe, clip, socket, `BIKE_SPEC` (neo tay nắm `gripL`, cổ lái `headBottom/headTop`).
   - `../../character/StudentCharacter.tsx`, `../../character/armIk.ts` (IK hai đoạn vai → khuỷu → cổ tay).
   - `../../vehicle/BikeModel.tsx` (node `steer`, xi nhan, đèn phanh, chân chống), `../LabScenes.tsx` (cách dựng cảnh xem).
   - `SafeCanvas` ở `@/game/components/SafeCanvas` (bắt buộc dùng cho mỗi bản mẫu – có màn dự phòng khi máy không có WebGL).
3. **Đã biết:** neo `BIKE_SPEC.gripL` đo trên XE ĐẠP – trên xe gắn máy lệch khỏi tay nắm (xem tab Xe), phải đo lại cho từng xe và cho neo xoay theo node `steer`. Nhân vật có 26 xương, **không có xương ngón tay**; xe gắn máy **chưa có** node cần phanh, tay ga, công tắc, giá điện thoại. Phải làm mới (Blender 4.5.17 portable `D:\tools\blender-4.5.17-windows-x64\blender.exe`, script trong `art-src/lab/`) hoặc dùng mã nguồn mở.
4. **Mã nguồn mở được gợi ý:** `qmisslin/threejs-vr-avatar` (MIT – hands/ik/anchors/view), three.js `CCDIKSolver` (có sẵn trong `three/examples/jsm/animation/`), `@react-three/drei` (đã cài – `Html`, `RenderTexture` cho màn hình điện thoại), `TuriaArt/3d-gen-TU`, `PabloMesquida/three-procedural-locomotion`, `pmndrs/math`. **Kiểm giấy phép từng repo VÀ từng model đi kèm** (FBX trong threejs-vr-avatar chưa rõ quyền) trước khi chép; ghi vào `credits`. Không cài dependency mới khi chưa được chủ dự án cho phép.
5. Phong cách **Smooth Stylized 3D Cartoon** của GameStudio V2 (đọc `GameStudio-V2/V8.8-art-direction/ART-DIRECTION.md`). Ảnh tham chiếu chưa rõ quyền: chỉ học phong cách, không đưa vào repo / public.
6. Logic thuần (máy trạng thái điện thoại, nhận cuốc, tư thế ngón) viết TypeScript tách khỏi React, có test `*.test.ts` (Vitest). Không dùng `Math.random()` cho logic cần tái lập.
7. Chữ trên giao diện bằng **tiếng Việt có dấu**, UTF-8. Không dùng từ "Chốt" – dùng "Xác nhận".
8. Không commit / push / deploy, không chạy SQL. Chủ dự án quyết.

## Đăng ký bản mẫu

```ts
// index.ts
import { lazy } from "react";
export const CODEX_PROTOTYPES: readonly LabPrototype[] = [
  {
    slot: "fps",
    title: "Lái xe góc nhìn thứ nhất",
    version: "0.1.0",
    status: "NOP_THU", // Codex chỉ dùng DANG_LAM / NOP_THU; CAN_SUA / DAT do chủ dự án quyết (test chặn DAT)
    Component: lazy(() => import("./fps/FpsPrototype")),
    controls: "W/S ga – phanh, A/D lái, Space phanh, Q/E xi nhan, H còi, P lấy điện thoại, C đổi FPS/TPS",
    evidence: ["GameStudio-V2/evidence/lab/fps-0.1.0/chuoi-day-du.webm"],
    credits: ["CCDIKSolver – three.js, MIT"],
  },
];
```

Một bản mẫu có thể phủ nhiều ô (vd. FPS + Hand IK + ngón tay trong cùng cảnh) – khi đó đăng ký nhiều mục cùng `Component`.

## Bằng chứng khi nộp

- Playwright: ảnh màn ngang điện thoại 844×390 và máy tính 1440×900, **video** quay trọn chuỗi lái → dừng → lấy điện thoại → nhận cuốc → gắn giá / cất → đi tiếp; thêm video từng hành động trong 15 hành động.
- Lưu ở `GameStudio-V2/evidence/lab/<ô>-<phiên bản>/`, ghi đường dẫn vào `evidence`.
- Chạy `npm run typecheck`, `npx vitest run src/gamestudioV2 --pool=vmThreads` (máy này pool mặc định lỗi "reading 'config'"), `npm run build` tại `website/`. Ghi kết quả thật (chưa chạy thì ghi NOT_RUN) vào `HANDOFF.md` trong thư mục này, kèm việc còn thiếu.
