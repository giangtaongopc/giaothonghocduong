# Việc giao Codex – đưa mô hình xe tải về lên /game-3d-lab (tab "Mô hình xe tải về")

Chủ dự án tải mô hình từ Sketchfab về `D:\giaothonghocduong\model-vihicle\` (thư mục KHÔNG vào git). Mỗi mô hình có 2 bản:
tệp tên thường = texture 4K (máy mạnh), tệp có "(1)" = texture 1K (máy yếu). Claude đã làm mẫu **xe-dap-co-dien** – làm y như vậy.

## Quy trình cho MỖI mô hình có `status: "codex-lam"` trong `../vehicleModels.ts`
1. Kiểm lại giấy phép trong tệp: `asset.extras.license` phải đúng như sổ (CC-BY-4.0). Khác → dừng, ghi vào HANDOFF.md.
2. Chạy tại `website/`:
   ```
   node scripts/gs2/optimize-vehicle.mjs <id> "D:/giaothonghocduong/model-vihicle/<dir>/<high>" "D:/giaothonghocduong/model-vihicle/<dir>/<low>" --tris <trisBudget>
   ```
   (lấy `id`, `raw.dir`, `raw.high`, `raw.low`, `trisBudget` trong sổ). Kết quả ở `public/gs2/vehicles/<id>/`.
3. Mục tiêu: máy yếu ≤ 3 MB, máy mạnh ≤ 8 MB. Vượt → giảm `--tris`, hoặc thêm bước gộp vật liệu (xe buýt có 99 vật liệu).
4. Mở `http://localhost:5173/game-3d-lab?muc=xe-tai-ve` (dev server phải chạy từ ổ `D:` viết HOA), xem cả 2 bậc: hình không vỡ sau
   khi giảm lưới, bánh xe / kính / đèn còn đúng. Chụp ảnh Playwright 2 bậc vào `GameStudio-V2/evidence/lab/xe-tai-ve/<id>-low.png|high.png`.
5. Đổi `status` của mô hình đó thành `"len-web"` và ghi kích thước thật vào `note`.
6. Chạy `npm run typecheck`, `npx vitest run src/gamestudioV2 --pool=vmThreads`, `npm run build`; ghi kết quả thật vào `HANDOFF.md`.

## Không làm
- KHÔNG xử lý `camry` (giấy phép CC-BY-NC-SA + 1,2 triệu tam giác) – chủ dự án quyết.
- KHÔNG đưa tệp gốc / zip / thư mục `source/` (Blender, HDR 25 MB) vào repo; chỉ 2 tệp đã tối ưu.
- KHÔNG xoá ghi công tác giả (bắt buộc với CC-BY); không đổi tên hãng thành quảng cáo trên giao diện học sinh.
- Không sửa game chính `/game-3d`. Commit / push: chỉ khi chủ dự án cho phép trong phiên của Codex; nếu không, để Claude rà rồi đẩy.

Thứ tự gợi ý (nhẹ → nặng): nha-cho-xe-buyt → xe-so-dream → xe-tay-ga → xe-tai-nho-elf → xe-cub → xe-buyt.
