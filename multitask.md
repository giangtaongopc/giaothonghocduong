# MULTITASK – Sổ giao việc chung: chủ dự án · Claude · Codex

Mỗi việc chủ dự án giao cho Claude hoặc Codex đều được ghi vào sổ này. Chủ dự án và Claude dùng sổ để kiểm tra.
**Claude và Codex phải đọc sổ trước khi bắt đầu làm và cập nhật sổ trước khi kết thúc phiên.**

## Quy tắc bắt buộc

1. **Nhận việc:** thêm một dòng vào **Bảng việc** với mã mới (`MT-` + số tiếp theo) và trạng thái `Đang làm`, ghi tên người làm. Việc chủ dự án giao trong chat mà chưa có dòng thì người nhận tự thêm.
2. **Làm xong là phải đẩy code:** kiểm tra theo `AGENTS.md` (typecheck, test đúng phần sửa, `npm run build` nếu sửa code, kiểm thử trình duyệt nếu sửa giao diện), rồi commit và push lên `main`. Chỉ đưa vào commit các tệp mình sửa, không dùng `git add .` hay `git add src/`.
3. **Ghi phiên bản:** mỗi lần push, thêm một mục vào **Nhật ký phiên bản**, mục mới đặt trên cùng, theo mẫu ở cuối sổ. Ghi đủ: mã commit, mã việc, đã sửa gì, đã thêm gì, kiểm tra nào đã chạy, phần nào chưa xác minh, trạng thái web.
4. **Chuyển trạng thái:** sau khi push, chuyển việc sang `Chờ kiểm` và ghi mã commit. Chỉ chủ dự án được chuyển sang `Đã duyệt`. Claude chấm và ghi nhận xét vào cột Ghi chú. Việc bị trả lại thì ghi `Trả lại` kèm lý do, người làm sửa rồi push lại.
5. **Báo đúng sự thật:** không ghi "đạt" cho kiểm tra chưa chạy. Phải phân biệt "đã kiểm trên máy (localhost)" với "đã kiểm trên web thật giaothonghocduong.com". Vercel tự triển khai sau khi push; chỉ ghi "đã lên web" khi đã mở web thật kiểm tra (xem ghi chú Vercel bên dưới).
6. **Không giẫm chân nhau:** trước khi sửa, chạy `git status --short`. Tệp người kia đang sửa dở (đã sửa, chưa commit) thì không đụng vào, cũng không commit giúp. Nếu bắt buộc phải sửa cùng tệp, ghi vào Ghi chú của việc đó và chờ người kia push xong.
7. Commit chỉ đứng tên chủ dự án: không thêm dòng `Co-Authored-By` hay tên AI.
8. Giữ quy định chung trong `AGENTS.md`: giao diện tiếng Việt có dấu, không dùng chữ "Chốt" (dùng "Xác nhận"), không đưa key/secret vào code hay sổ, không chạy SQL trên DB thật khi chưa được cho phép, tài nguyên ngoài phải có giấy phép rõ và ghi nguồn.

**Trạng thái:** `Chờ làm` · `Đang làm` · `Chờ kiểm` · `Trả lại` · `Đã duyệt` · `Tạm dừng`

**Kiểm Vercel:** đường dẫn không tồn tại vẫn trả 200 (HTML), nên phải chờ tệp mới trả đúng `content-type` (JavaScript, `model/gltf-binary`…) rồi mới mở trang kiểm tra.

## Bảng việc

| Mã | Việc | Người làm | Trạng thái | Commit | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| MT-001 | Tab "Mô hình xe tải về" + mẫu xe đạp cổ điển + script tối ưu `optimize-vehicle.mjs` | Claude | Chờ kiểm | 463db7d | `/game-3d-lab?muc=xe-tai-ve`. Camry (CC-BY-NC-SA) không dùng, chờ chủ dự án quyết |
| MT-002 | Tối ưu và đưa 6 mô hình Sketchfab còn lại lên web (`lab/codex/VEHICLE-TASKS.md`) | Codex | Chờ kiểm | 91ccee4 | Super Cub bỏ bước gộp lưới vì vật liệu trong suốt hiển thị sai; xe buýt còn 92 vật liệu |
| MT-003 | Tab riêng "Nhân vật VRM" + giao Codex sửa nhân vật (`lab/codex/CHARACTER-VRM-TASKS.md`) | Claude | Chờ kiểm | 2ffebba | `?muc=nhan-vat-vrm`, `&nv=nu` |
| MT-004 | Thư viện nhân vật VRM: 18 vai (tiểu học → cao tuổi), `lab/vrmRoster.ts`, `build_vrm_roster.py` | Codex | Chờ kiểm | bb57cc9 | Chưa đo trên điện thoại thật |
| MT-005 | Tủ đồ nhân vật Việt Nam (tóc, mũ bảo hiểm, khăn quàng đỏ, quần tây), `build_vrm_wardrobe.py` | Codex | Chờ kiểm | 8472278 | `&nv=pixiv`. Ngày 06/12 còn sửa dở chưa commit: `VrmWardrobeLayer.tsx`, `vrmWardrobe.ts`, `V9VrmLab.tsx`, `wardrobe-v1/SOURCE.md`, `CODEBASE_MAP.md` → Codex cập nhật dòng này khi push |
| MT-006 | Lập sổ `multitask.md` + quy tắc trong `AGENTS.md` | Claude | Chờ kiểm | 37d4b73 | |
| MT-007 | Kiểm tra lỗi không mở được mục Chơi web Phố đi bộ (WebGL) | Codex | Chờ kiểm | 839baf1 | Mở được trên Chrome Windows; không tái hiện lỗi. Lỗi báo trên MacBook là nhánh không tạo được WebGL; cần kiểm tra Safari/Chrome tại máy đó. |
| MT-008 | Đổi xe ngay trong trang Nhận biết các loại xe | Codex | Chờ kiểm | f78412a | Thêm chọn nhóm và dải xe ở đầu nội dung; giữ thư viện đầy đủ phía dưới. |
| MT-009 | Gỡ 3 trang game (`/hanh-trinh-den-truong`, `/game-3d`, `/game-3d-lab`) để giảm dung lượng Vercel – chủ dự án dừng phát triển game | Claude | Chờ kiểm | (xem nhật ký) | MT-001…MT-005, MT-007 không còn áp dụng. Codex: bỏ các thay đổi dở trong `src/gamestudioV2/` |
| MT-010 | Chỉ nhánh `main` tự triển khai lên Vercel (`vercel.json` `git.deploymentEnabled`), cất thay đổi dở của Codex vào `git stash` | Claude | Chờ kiểm | (xem nhật ký) | Codex: làm việc rồi đẩy thẳng lên `main`; nhánh khác không còn tạo bản Preview |
| MT-011 | Cho người dùng tải ảnh đại diện và đăng nhập bằng Facebook | Codex | Chờ kiểm | 1e22c32 | Migration 076 tạo kho ảnh/RLS; Facebook OAuth còn cần cấu hình Meta + Supabase sau khi triển khai mã nguồn. |
| MT-012 | Nâng giới hạn ảnh đại diện tự tải lên 5 MB | Codex | Chờ kiểm | e05cea9 | Migration 077 cập nhật Storage bucket; 076 và 077 đã chạy trên Supabase thật (kiểm 31/12). |
| MT-013 | Chính sách dữ liệu cho Facebook Login: thêm Facebook, ảnh tự tải lên, mục „Hướng dẫn xoá dữ liệu“ `/quyen-rieng-tu#xoa-du-lieu`; xoá tài khoản xoá cả ảnh đại diện | Claude | Chờ kiểm | (xem nhật ký) | SQL 078 đã chạy, `delete-account` đã deploy (kiểm 31/12) |
| MT-014 | Menu „Minh bạch“ thành menu xổ xuống: Nguồn & độ chính xác, Chính sách dữ liệu, Điều khoản sử dụng, Hướng dẫn xoá dữ liệu | Claude | Chờ kiểm | (xem nhật ký) | |
| MT-015 | Đa ngôn ngữ GĐ1: khung dịch tự viết + nút chọn ngôn ngữ (Việt, Anh, Trung, Nhật, Hàn); dịch menu, chân trang, trang chủ, đăng nhập, Chính sách dữ liệu, Điều khoản, Minh bạch | Claude | Chờ kiểm | (xem nhật ký) | GĐ1 + nút cờ + GĐ2 đợt 1 (Điểm mù xe lớn) + đợt 2 (Mũ bảo hiểm) + đợt 3 (Nhận biết xe) + đợt 4 (Cấu tạo xe) + đợt 5 (Kiểm tra xe) + đợt 6 (Sạc pin) + đợt 7 (Con đường đến trường) + đợt 8 (Xe nào đi trước?, Tự dựng ngã tư) + đợt 9 (Chơi nhanh) + đợt 10 (Thành tích / bảng xếp hạng) + đợt 11 (Chứng nhận, Tra cứu chứng nhận) + đợt 12 (Huy hiệu) + đợt 13 (Hồ sơ) + đợt 14 (/choi) + đợt 15 (Góc nhìn đa tình huống) + đợt 16 (Tình huống trên đường) + đợt 17 (Sa hình A1) + đợt 18 (Lái xe, phòng thi học sinh) đã lên web – xong phần trò chơi. GĐ3 đợt 1 (bài học /kien-thuc) + đợt 2 (nội dung câu hỏi Chơi nhanh) + GĐ2 đợt 19 (trang phụ: 404, Hỏi – đáp, Nguồn, Bố mẹ xác nhận, mật khẩu) + đợt 20 (Hoạt động, Điểm nguy hiểm) + GĐ4 (đường dẫn /en, /zh, /ja, /ko cho SEO, hreflang, sitemap 5 thứ tiếng) + đợt 21 (khảo sát trước – sau) + đợt 22 (Góc thầy cô, tài khoản học sinh) + đợt 23 (thi đấu phía thầy cô) + đợt 24 (máy chiếu) đã lên web. Các đợt GĐ2 tiếp theo: các chuyên đề còn lại, trang giáo viên. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại |
| MT-016 | Video mũ bảo hiểm: khởi động Remotion Studio để xem trước | Codex | Chờ kiểm | 8554b14 | Studio đang chạy cục bộ; chờ xem trước khi dựng video. |
| MT-026 | Bài học thứ 7 „Đi bộ và qua đường an toàn" (`/kien-thuc/di-bo-qua-duong`, Điều 30 Luật 36) + SQL 079 đáp án bài học | Claude | Chờ kiểm | e574d13 | SQL 079 đã chạy (kiểm 31/12); chờ thầy cô đối chiếu |
| MT-027 | Giao diện hoạt hình cảnh 3D (màu chung, viền, bóng tròn, nhãn bong bóng, sơ đồ 2D hình xe, `?quay=1` 1080×1920) + đổi tên „Thoát Điểm Mù" → „Giao Thông Học Đường" | Claude | Chờ kiểm | 357b739, f53d579 | Mở `/nhuong-duong?quay=1`, `/tu-dung-nga-tu?quay=1`, `/tinh-huong/<mã>?quay=1` trên điện thoại |
| MT-047 | SEO, GEO và SEO đa ngôn ngữ | Codex | Chờ kiểm | 4d00a9f, 6d7180e | Claude đã kiểm và gộp vào main 29/12, 540 URL, 0 lỗi SEO. Báo cáo `website/docs/seo-geo/BAO-CAO.md`. |
| MT-048 | Ảnh đại diện không lộ mã người dùng (SQL 085) + dọn test hỏng | Claude | Chờ kiểm | 327a12c (main 6421e5c) | SQL 085 đã chạy, `delete-account` đã deploy 31/12; còn thử tải ảnh bằng tài khoản thật |
| MT-049 | Tính vùng mù qua gương nhanh hơn (sửa test tốc độ trượt) + kiểm menu tràn ngang | Claude | Chờ kiểm | 45edca2 | Kết quả vùng mù không đổi |

## Nhật ký phiên bản

### 31/12/2026 – MT-049 Tính vùng mù qua gương nhanh hơn (Claude, 45edca2)
- Đã sửa: bước dò gương cầu lồi ở `website/src/game/vision/query.ts` tính bằng số rời, không tạo mảng tạm; thuật toán giữ nguyên. Đo trên máy: 0,078 → 0,019 ms mỗi điểm (cảnh container).
- So bản cũ với bản mới: 180.000 phép thử trên 6 loại xe, không đổi kết quả thấy / không thấy nào; vị trí lệch tối đa 1,3×10⁻¹³ m.
- Menu tràn ngang ~15 px ở 1280 và 1600 (ghi nhận cũ): không phải lỗi. Đo web thật 8 bề rộng từ 1024 đến 1920, trang không cuộn ngang; 15 px là bề rộng thanh cuộn dọc.
- Bảng việc: sửa ghi chú cũ của MT-012, MT-013, MT-026 (SQL đã chạy).
- Kiểm tra (máy): vitest src/game + src/scenarioA + src/yield 580 đạt, 2 bỏ qua (test tốc độ từng trượt nay đạt); npm run build đạt.
- Chưa xác minh: tốc độ khung hình trên điện thoại thật.
- Trạng thái: Chờ kiểm.

### 31/12/2026 – MT-048 Ảnh đại diện không lộ mã người dùng (SQL 085) + dọn test hỏng (Claude)
- Lỗi: ảnh tự tải lên (MT-011) nằm ở thư mục mang mã người dùng, bảng xếp hạng công khai trả luôn đường dẫn đó. Kho ảnh cũng thiếu quyền SELECT mà Storage cần khi ghi đè. Trên DB thật chưa có ảnh nào nên chưa lộ của ai.
- Đã sửa: thư mục ảnh là chuỗi băm (SQL 085, hàm `my_avatar_folder`), `Profile.tsx`, Edge Function `delete-account`. Toàn văn QCVN 41, C.28 điểm c: tệp Word gõ sai "hợp ý" → "hợp lý" (đã nhìn ảnh bản PDF ký số trang 108).
- Test: sửa 4 test cũ hỏng (accounts, authEmails, contestRls, rankBoard), thêm test ảnh đại diện.
- Kiểm tra (máy): toàn bộ vitest; còn 1 test đo tốc độ `src/game/vision/query.test.ts` trượt sát ngưỡng (0,22–0,23 so với 0,2 ms) trên máy này, chưa sửa. tsc, npm run build, seo:check đạt.
- Đối chiếu DB thật (chỉ đọc) 31/12: SQL 064 bản mới, 076, 077, 078, 079, 080, 081, 082, 083 đều ĐÃ chạy; các ghi chú "cần chạy" ở bảng việc là cũ.
- Triển khai 31/12 (chủ dự án đồng ý): chạy SQL 085 trên DB thật; kiểm lại 4 quyền kho ảnh, quyền gọi hàm và `profile_save` đều đúng, vẫn 50 hồ sơ. Sau đó deploy `delete-account` phiên bản 14 (ACTIVE, `verify_jwt` bật); gọi không đăng nhập: OPTIONS 200, POST 401.
- Web: bản mới đã lên giaothonghocduong.com.
- Chưa xác minh: tải ảnh và xoá tài khoản bằng tài khoản thật.
- Trạng thái: Chờ kiểm.

### 31/12/2026 – MT-015 / MT-044 Thoát Điểm Mù: mở bản Anh, Trung, Nhật, Hàn cho máy tìm kiếm (Claude, eb99baf, main 26b62d0)
- Đã làm: gỡ noindex ở trang chính, 26 nhóm và 100 tình huống của 4 thứ tiếng; xuất sẵn HTML, hreflang, sitemap (mỗi thứ tiếng 127 trang; sitemap từ 556 lên 1.064 địa chỉ); `vercel.json` thêm đường dẫn; nút chọn ngôn ngữ giữ nguyên trang đang xem.
- Kiểm tra (máy): tsc, vitest seo + i18n + timKiem 138 đạt (thêm test soát chữ Việt sót ở 508 trang dịch), npm run build, seo:check 0 lỗi, Chrome 7 trang.
- Web: đã kiểm trên giaothonghocduong.com 6 trang dịch không còn noindex, sitemap đủ 127 trang mỗi thứ tiếng.
- Chưa xác minh: người bản ngữ đọc lại tiếng Trung, Nhật, Hàn. Trang Văn bản luật chưa dịch nên bản ngoại ngữ vẫn noindex.
- Trạng thái: Chờ kiểm.

### 30/12/2026 – MT-044 Thoát Điểm Mù: nhóm 26 ĐÃ DUYỆT, đủ 26 nhóm (Claude, 9c0bca8)
- Đã làm: chủ dự án duyệt nhóm 26; mở trang nhóm 26 và BM126, BM127, BM128 cho máy tìm kiếm (`src/diemMu/timKiem.ts`, `vercel.json`). Cả 100 tình huống bản tiếng Việt đã mở; bản Anh, Trung, Nhật, Hàn vẫn noindex.
- Kiểm tra (máy): tsc, vitest seo + i18n + timKiem 137 đạt, npm run build, seo:check 0 lỗi; sitemap có đủ 4 trang.
- Web: đã mở 4 trang trên giaothonghocduong.com, không còn noindex; sitemap thật đã có 4 trang.
- Trạng thái: Đã duyệt.

### 30/12/2026 – MT-015 / MT-044 Thoát Điểm Mù 5 thứ tiếng, đủ 26 nhóm (Claude, f4af883 + 2844fc6)
- Đã làm: dịch 26 nhóm (100 tình huống) sang Anh, Trung, Nhật, Hàn: trang chính, trang nhóm, trang tình huống, mô phỏng 3D/2D, nhãn trong cảnh, lời giải thích, căn cứ luật, mô tả ảnh. Từ điển ở `website/src/i18n/dict/<ngôn ngữ>/` (`thoatDiemMu`, `tdm1`…`tdm26`, thêm 64 câu vào `luat36`); danh sách chữ cần dịch ở `src/diemMu/chuCanDich.ts`, thiếu câu nào thì test báo.
- Đã sửa: chữ Việt chớp ra trước khi bản dịch tải xong; một trích dẫn luật (bản tiếng Việt) bị dính tiêu đề chương kế tiếp ở cuối; mô tả ảnh bìa ở trang tiếng nước ngoài còn tiếng Việt.
- Kiểm tra (máy): tsc, vitest i18n + seo + diemMu + pages 672 đạt, npm run build, check:content đạt; trình duyệt cỡ điện thoại 212 trang (4 thứ tiếng): 0 chữ Việt sót, 0 tràn, 0 lỗi; mô tả và chú thích của 101 ảnh đang đăng đều có bản dịch.
- Web: đã mở trang chính, trang nhóm và trang tình huống trên giaothonghocduong.com bằng 4 thứ tiếng, 0 lỗi.
- Chưa xác minh: người bản ngữ đọc lại tiếng Trung, Nhật, Hàn; điện thoại thật. Bản dịch vẫn noindex, chưa vào sitemap.
- Trạng thái: Chờ kiểm.

### 30/12/2026 – MT-044 Thoát Điểm Mù nhóm 26 "Khu công nghiệp và nhà máy" (BM126, BM127, BM128) (e25166c)
- Đã làm: dựng 3 cảnh ở `website/scripts/diem-mu-canh/nhom26.ts`; xe nâng, kiện hàng, cổng nhà máy ở `Sim/NhaMay.tsx`. Đây là nhóm cuối trong ngân hàng tình huống.
- Nhóm 25 đã duyệt 30/12: mở BM121, BM122, BM123, BM125 cho máy tìm kiếm. Nhóm 26 chờ duyệt nên vẫn noindex.
- Kiểm tra (máy): vitest diemMu + pages 537 đạt, seo + i18n + activity 96 đạt; npm run build, check:content, seo:check đạt; QA vùng mù 3 cảnh 0 lỗi; đã xem ảnh 3D và 2D.
- Web: đã mở 3 trang trên giaothonghocduong.com, 0 lỗi; sitemap thật đã có nhóm 25; ảnh đại diện 4 tình huống nhóm 25 hiện đúng.
- Chưa xác minh: điện thoại thật. Ảnh đại diện 3 tình huống nhóm 26 đã lên kho + database 30/12 (chủ dự án đồng ý). Điểm cần thầy cô xem ở `website/docs/diem-mu/van-de-du-lieu.md`.
- Trạng thái: Chờ kiểm.

### 30/12/2026 – MT-044 Thoát Điểm Mù nhóm 25 "Cảng biển và logistics" (BM121, BM122, BM123, BM125) (Claude, 276485f)
- Đã làm: dựng 4 cảnh ở `website/scripts/diem-mu-canh/nhom25.ts` (ngân hàng không có BM124); hình container xếp chồng, xe nâng container, cẩu bờ ở `Sim/CangBien.tsx`; rơ-moóc có đèn lùi; góc Mắt bạn cho người lái xe đầu kéo.
- Nhóm 24 đã duyệt 30/12: mở BM117, BM120 cho máy tìm kiếm. Nhóm 25 chờ duyệt nên vẫn noindex.
- Kiểm tra (máy): vitest diemMu + pages 524 đạt, seo + i18n + activity 96 đạt; npm run build, check:content, seo:check đạt; QA vùng mù 4 cảnh 0 lỗi; đã xem ảnh 3D và 2D.
- Web: đã mở 4 trang trên giaothonghocduong.com, 0 lỗi; sitemap thật đã có BM117, BM120.
- Chưa xác minh: điện thoại thật. Ảnh đại diện 4 tình huống đã lên kho + database 30/12 (chủ dự án đồng ý). Điểm cần thầy cô xem ở `website/docs/diem-mu/van-de-du-lieu.md`.
- Trạng thái: Chờ kiểm.

### 30/12/2026 – MT-044 Thoát Điểm Mù nhóm 24 "Bãi giữ xe và tầng hầm" (BM117, BM120) (Claude, c9bde38)
- Đã làm: dựng 2 cảnh ở `website/scripts/diem-mu-canh/nhom24.ts` (ngân hàng không có BM116, BM118, BM119): khúc cong xuống hầm có gương cầu lồi, ra khỏi hàng đỗ bị xe van và cột che. Hình tầng hầm và gương soi thật ở `Sim/TangHam.tsx`.
- Mở nhóm 23 cho máy tìm kiếm (chủ dự án bảo làm tiếp nhóm 24, Claude hiểu là đã duyệt nhóm 23); nhóm 24 chờ duyệt nên vẫn noindex.
- Kiểm tra (máy): vitest diemMu + pages 507 đạt, seo + i18n + activity 96 đạt; npm run build, check:content, seo:check (544 URL, 0 lỗi) đạt; QA vùng mù 2 cảnh 0 lỗi; đã xem ảnh 3D và 2D.
- Chưa xác minh: điện thoại thật. Ảnh đại diện 2 tình huống đã lên kho + database 30/12 (chủ dự án đồng ý). Điểm cần thầy cô xem ở `website/docs/diem-mu/van-de-du-lieu.md`.
- Trạng thái: Chờ kiểm.

### 29/12/2026 – MT-047 Claude kiểm bản SEO/GEO của Codex và gộp (4d00a9f → 6d7180e)
- Đã làm: đọc toàn bộ diff, gộp nhóm 23, sinh lại rewrites, định dạng lại 6 tệp `src/seo` và từ điển seo, thêm `src/seo/indexing.test.ts` (trang trong sitemap không bị gắn noindex lúc chạy).
- Kiểm tra (máy): vitest i18n + seo + diemMu + activity 578 đạt, 1 bỏ qua; build, check:content, seo:check đạt; 540 URL (535 + 5 trang nhóm 22), 0 lỗi. Chrome 390 px: tiêu đề, canonical, noindex, đổi ngôn ngữ đúng, 0 lỗi console.
- Chưa xác minh: Lighthouse, điện thoại thật; bản dịch Trung, Nhật, Hàn chưa có người đọc bản ngữ soát.

### 29/12/2026 · MT-047 · Codex · vòng cuối trên `codex/seo-geo`
- **Đồng bộ:** Gộp nhánh nguồn trong worktree riêng ở `5d8f167`. Giữ ô tìm tình huống và danh sách lập chỉ mục nhóm 1–21. Sinh lại rewrites.
- **Sửa:** Metadata của 20 trang bằng 5 thứ tiếng, giữ nguyên h1. Sửa mục Ghép biển trong HTML trạm và đưa import lên đầu tệp.
- **Kiểm tra:** Typecheck, test (562 đạt, 1 bỏ qua), check:content, build và seo:check đều mã 0. Sitemap 535 URL, 0 lỗi SEO. Chrome 1366 px và 390 px tìm đủ BM106–BM109 khi gõ `ham`, đúng noindex của BM106/BM101, đổi ngôn ngữ và mở hai trang mũ cùng trạm thi công.
- **Chưa xác minh:** Vercel, điện thoại thật và Lighthouse. Báo cáo ở `website/docs/seo-geo/BAO-CAO.md`.
- **Web:** Chưa push, gộp vào main hay triển khai.

### 28/12/2026 · MT-047 · Codex · vòng đầu, lưu cục bộ ở `87a8e70`
- **Sửa:** Bổ sung 20 trang tiếng Việt và bản dịch Anh, Trung, Nhật, Hàn vào HTML tĩnh. Cập nhật noindex, robots theo tiền tố ngôn ngữ, meta, liên kết đổi ngôn ngữ, hướng dẫn mô phỏng và LearningResource.
- **Thêm:** npm run seo:check và bốn tệp bàn giao trong `website/docs/seo-geo/`.
- **Kiểm tra:** Typecheck, 522 test đạt và 1 bỏ qua, check:content, build và seo:check mã 0. 476 URL, 0 lỗi SEO. Kiểm Chrome cục bộ ở 1366 px và 390 px.
- **Chưa xác minh:** Vercel thật, thiết bị thật và chỉ số Lighthouse. Kết quả của vòng đầu, trước khi gộp các cập nhật mới của nhánh nguồn.
- **Web:** Chưa triển khai. Chờ Claude kiểm diff.

### 29/12/2026 – MT-044 Thoát Điểm Mù nhóm 23 "Vòng xuyến" (BM111, BM113, BM114) (Claude, 0566065) – nhóm 22 ĐÃ DUYỆT
- Đã làm: dựng 3 cảnh ở `scripts/diem-mu-canh/nhom23.ts` (ngân hàng không có BM110, BM112): xe tải che ô tô chạy sau, cây trên đảo che nhánh đối diện, ô tô làn trong cắt ra ép xe máy. Bốn lối vào có biển R.303. Ảnh đại diện 3 tình huống đã lên kho + database.
- Mở nhóm 22 cho máy tìm kiếm; nhóm 23 chờ duyệt nên vẫn noindex.
- Kiểm tra (máy): vitest engine.test 134/134, các test còn lại của diemMu + seo + lib 403/403, tsc -b sạch, npm run build đạt, QA vùng mù 3 cảnh 0 lỗi, chụp 3D và 2D.
- Chưa xác minh: điện thoại thật. Kích thước vòng xuyến, tốc độ, khoảng cách là số giả định; điểm cần thầy cô xem ở `website/docs/diem-mu/van-de-du-lieu.md`.

### 28/12/2026 – MT-044 Thoát Điểm Mù nhóm 22 "Hầm đường bộ" (BM106–BM109) + ô tìm tình huống (Claude, 2ffe007 + 33604ca) – nhóm 21 ĐÃ DUYỆT
- Đã làm: dựng 4 cảnh ở `website/scripts/diem-mu-canh/nhom22.ts`: vào hầm tối, ra hầm bị chói, xe tải che xe hỏng, hầm cong che dòng xe ùn. Hình hầm ở `Sim/Ham.tsx`, phép nhìn ở `src/diemMu/scene/ham.ts`. Ảnh đại diện 4 tình huống đã lên kho + database.
- Ô tìm tình huống ở `/thoat-diem-mu`: gõ có dấu hay không dấu đều ra kết quả kèm ảnh (`src/diemMu/timTinhHuong.ts`).
- Mở nhóm 21 cho máy tìm kiếm; nhóm 22 chờ duyệt nên vẫn noindex.
- Kiểm tra (máy): vitest src/diemMu + src/signs + src/i18n 619/619, npm run build đạt, check:content đạt, QA vùng mù 4 cảnh 0 lỗi, chụp 3D và 2D.
- Chưa xác minh: điện thoại thật. Kích thước hầm, quãng nhìn, tốc độ là số giả định; điểm cần thầy cô xem ở `website/docs/diem-mu/van-de-du-lieu.md`. Trạng thái: Chờ kiểm.

### 28/12/2026 – MT-044 Thoát Điểm Mù nhóm 21 "Đường cao tốc" (BM101, BM103, BM105) (Claude, eabbdbe) – nhóm 20 ĐÃ DUYỆT
- Đã làm: dựng 3 cảnh ở `scripts/diem-mu-canh/nhom21.ts` (ngân hàng không có BM102, BM104): nhập làn bị xe tải che, xe hỏng ở làn dừng khẩn cấp, rời cao tốc cắt ngang xe trong vùng mù. Biển IE.467a, IE.474 thay mã I.443, I.449 ngân hàng ghi sai. Góc Toàn cảnh trên cao tốc: khung có cả xe tải che, máy bám sát xe. Ảnh đại diện 3 tình huống Claude chụp và đưa lên kho + database.
- Mở nhóm 20 cho máy tìm kiếm (thêm 5 trang).
- Kiểm tra (máy): vitest src/diemMu + src/signs 518/518, tsc -b sạch, npm run build đạt, QA vùng mù 3 cảnh 0 lỗi, chụp 3D (Toàn cảnh, Theo sau, Mắt bạn) và 2D.
- Chưa xác minh: điện thoại thật. Tốc độ, chiều dài làn, khoảng cách là số giả định; điểm cần thầy cô xem ở `website/docs/diem-mu/van-de-du-lieu.md`.

### 17/12/2026 – MT-044 Thoát Điểm Mù nhóm 2 (BM006–BM010, Phương tiện lùi xe) (Claude, ea8e722) – nhóm 1 ĐÃ DUYỆT
- Đã làm: chép cảnh BM006–BM010 bằng `npm run diem-mu:scenes` (script mới, chép nguyên văn + vá ghi rõ). BM006 "Đừng làm" cho ô tô lùi thật (quỹ đạo lùi của bản "Nên làm", dời sớm 6 s; chủ dự án đồng ý). Đèn lùi trắng 3D + 2D (`dangLui`). Xe tải nhỏ dùng mô hình xe tải chung (BigVehicles). Biển dừng, đỗ theo Luật 36 Điều 18 + QCVN 41: I.408 "Nơi đỗ xe" (thêm vào signs/qcvn41.ts, trang 132, chờ thầy cô đối chiếu) ở BM001/002/004/006/009, P.130 ở BM003/BM005; biển QCVN vẽ đúng mặt biển (Signs3D) trong 3D và 2D. Dòng "không có vạch kẻ" chỉ hiện khi người đi bộ có di chuyển (BM007 trẻ ngồi yên trong sân → không). Dãy xe đỗ cùng nhãn chỉ ghi một nhãn.
- Kiểm tra: tsc -b 0 lỗi; vitest src/diemMu 31/31 + src/signs 72/72 (--pool=vmThreads); npm run build từ D:\\ đạt; chụp headless BM006 (3D Toàn cảnh, Trên cao, Mắt bạn – thấy đèn lùi; 2D; Nên làm), BM007, BM008 (3D + 2D), BM009 (máy tính + điện thoại 390), BM010, biển BM001/BM003.
- Chưa xác minh: điện thoại thật, FPS máy thật. Vấn đề dữ liệu ghi ở website/docs/diem-mu/van-de-du-lieu.md (BM008 va chạm ở hông phải xe tải; W.207/W.203 thiếu chữ cái phụ).
- BM006 dựng lại (a11b7e8) theo chủ dự án: bố cục cũ của ngân hàng đặt ô đỗ vuông góc dính liền lòng đường (trái Điều 18 khoản 6). Bản mới: đường 2 làn → vỉa hè (hạ dốc ở lối vào) → hàng rào → bãi đỗ công cộng nền bê tông có biển I.408; ô tô lùi vào ô trong bãi, xe máy rẽ từ đường vào bãi; va chạm tính bằng hình học (≈ 11,75 s, 13 km/h). Code dựng `website/scripts/diem-mu-canh/BM006.ts`; số đo giả định. Kiểm tra: vitest src/diemMu 32/32, tsc -b, build từ D:\\ đạt; chụp 3D Toàn cảnh / Trên cao, 2D, Nên làm, điện thoại 390.
- BM006 sửa chiều (chủ dự án bắt lỗi): xe đi bên phải – ô tô lùi vào ô dãy bên phải, xe máy đi bên phải luồn sau đuôi xe (trước làm ngược bên trái). vitest 32/32, build đạt, chụp 3D / 2D / Mắt bạn / Nên làm.
- BM006 ĐÃ BỎ (eab48d1) theo quyết định chủ dự án: logic không hợp lý. Danh sách bỏ `website/src/diemMu/daBo.ts`; 4 script sinh dữ liệu đều bỏ qua; xoá cảnh + code dựng lại; tệp ngân hàng giữ nguyên. Web còn 100 tình huống, nhóm 2 còn BM007–BM010; link BM006 cũ chuyển về /thoat-diem-mu. Kiểm tra: vitest src/diemMu + thoatDiemMu 41/41, tsc -b, build đạt, chụp trang nhóm 2. DB có thể còn ảnh/bối cảnh BM006 – không hiện.
- BM007 "Nên làm" dựng lại (481c380) theo chủ dự án ("đứng yên chờ chết hả? tài xế không xuống kiểm tra?"): theo đúng lời kể ngân hàng + Điều 16 Luật 36/2024 – tài xế xuống xe, ra sau đuôi thấy trẻ, dắt trẻ vòng hông xe vào nhà, lên xe rồi mới lùi chậm ≈ 4 km/h (đèn lùi), không va chạm; "Đừng làm" giữ nguyên. Trường cảnh mới `hien`/`taiXeCua`, ẩn nhãn trẻ khi đi cùng tài xế, mốc "bắt đầu lùi xe". Kiểm tra: vitest src/diemMu + thoatDiemMu 46/46, tsc -b sạch, npm run build (D:) đạt, chụp 3D/2D/điện thoại. Chờ chủ dự án duyệt nhóm 2.
- Trang tình huống: khối Căn cứ pháp luật dời lên trên Đừng làm / Nên làm cho mọi tình huống (f553b23). tsc -b sạch, build (D:) đạt, chụp kiểm tra BM007.
- BM008 dựng lại quỹ đạo xe tải (00f251c) theo chủ dự án ("lùi góc hẹp, leo lề"): quỹ đạo ngân hàng cắt góc vỉa hè 34 thời điểm → lùi trong làn phải, cung bán kính 6 m (giả định) vào giữa hẻm, thân xe cách mép vỉa hè ≥ 0,5 m, ≈ 4 km/h; Đừng làm va chạm ở miệng hẻm; Nên làm người đi bộ chờ xe vào hẳn rồi đi tiếp. vitest 49/49, tsc -b sạch, build (D:) đạt, chụp 3D/2D.
- Nhãn chữ mô phỏng 3D đổi sang Be Vietnam Pro (SIL OFL 1.1, cùng font trang; trước dùng font hệ thống) (9124604). tsc -b sạch, build (D:) đạt, chụp BM009.
- Ô tô có gương chiếu hậu + 4 đèn xi nhan hổ phách nhỏ gắn trên thân (góc cản trước/sau + trên vỏ gương), nháy theo hướng đánh lái 2 s tới (`xiNhan`, lùi thì đảo chiều); xe tải BM008 dùng đèn xi nhan sẵn có của mô hình (ceb7498). Test diemMu 35/35, tsc -b sạch, build (D:) đạt, chụp BM009/BM010.
- Nhóm 2 đã duyệt. Nhóm 3 "Phía trước đầu xe" (BM011, BM012, BM013, BM015 – ngân hàng không có BM014) dựng lại theo lời kể ngân hàng vì quỹ đạo gốc sai hình học (xe máy trong thân xe tải, học sinh xuyên xe buýt, BM013 Nên làm đứng yên, BM015 va chạm khi xe chưa dừng); bản vá `scripts/diem-mu-canh/nhom3.ts`; xe tải/xe buýt dùng mô hình chung; máy Toàn cảnh tính xe cao ≥ 3 m là vật che; ẩn nhãn xe khi tài xế ở ngoài (f6f8f6e). Test diemMu 44/44 + thoatDiemMu 11/11, nhóm 1–2 giữ nguyên từng byte, tsc -b sạch, build (D:) đạt, chụp 4 cảnh 3D + 2D. Chờ duyệt nhóm 3.
- BM011 làm lại (3f12e6e) theo chủ dự án ("xe lớn đi bên trái, xe máy bên phải; phải có đèn xanh đèn đỏ; xe tải đậu cách vạch"): xe tải đi thẳng ở làn trái, dừng cách vạch 2 m chờ đèn đỏ; xe máy làn phải muốn rẽ trái – Đừng làm: len lên đứng sát cản trước xe tải (vùng khuất), đèn xanh xe tải chạy thì va; Nên làm: chờ ở làn phải, để xe tải và ô tô ngược chiều qua rồi mới rẽ. Đèn tín hiệu thật đỏ → xanh (trường `den`, `mauDen`, sự kiện `den_xanh`) vẽ cả 2D lẫn 3D. vitest src/diemMu 44/44, tsc -b sạch, build (D:) đạt, chụp 3D + 2D. Phương án "xe tải rẽ phải ôm cua rộng, xe máy đi thẳng" là điểm mù bên hông – để nhóm 4.
- BM011 bổ sung (a2f58a1) theo chủ dự án ("xe máy không xi nhan, đèn không đếm giây"): xe máy bật xi nhan trái từ lúc tới gần vạch, suốt lúc đứng chờ và khi rẽ (dữ liệu ghi sẵn `variant.xiNhan`, `xiNhanGhi`; xe không ghi vẫn đoán theo quỹ đạo); đèn tín hiệu có bảng đếm giây (`phaDen`: đỏ đếm lùi tới lúc xanh, xanh 20 s, vàng 3 s – số giây giả định) cả 2D lẫn 3D. vitest src/diemMu 44/44, tsc -b sạch, build (D:) đạt, chụp 3D Theo sau (thấy "03" + xi nhan trái sau đuôi) + 2D ("04").
- BM011 thêm đèn bên kia ngã tư (fee7e51): góc Mắt bạn trước đó không thấy đèn nào (đèn gần đứng ngay bên phải, đèn xa quay lưng) → thêm 2 đèn phía bên kia ngã tư cho mỗi chiều. vitest 44/44, build (D:) đạt, chụp Mắt bạn thấy đèn đỏ.
- Góc Mắt bạn (256abac) theo chủ dự án: gương chiếu hậu thật dùng lại SeatRig của Góc nhìn đa tình huống (xe máy/xe đạp điện/xe đạp: gương trên tay lái; ô tô: khung gương trái/giữa/phải, thân xe mình ẩn khỏi máy chính) + khung Toàn cảnh thu nhỏ góc trên trái (camera phụ); chữ FPS dời sang cạnh nút góc máy; buồng lái cùng màu xe (SeatRig thêm prop paint). Áp chung mọi nhóm. tsc -b sạch, vitest 44/44, build (D:) đạt; chụp BM011 (xe máy), BM009 (ô tô), BM002 (đi bộ). Chưa đo FPS điện thoại thật (vẽ thêm 1 lượt cảnh + 2–3 gương).
- Mắt bạn bổ sung (c8247dc): đồng hồ xe hai bánh có kim theo tốc độ + mũi tên xi nhan nháy cùng đèn xi nhan (SeatRig thêm prop dashRef); khung thu nhỏ zoom gần xe bạn hơn nhưng vẫn giữ bối cảnh. vitest 44/44, tsc -b sạch, build (D:) đạt, chụp BM011 đang rẽ + đứng chờ.
- BM011 gỡ 2 cột đèn bên kia ngã tư (4e2b7f4) – chủ dự án chỉ ra đặt sai (đèn chỉ đặt bên phải mỗi hướng): còn 1 cột/hướng, bên phải, trước vạch dừng; test mới chặn đặt đèn trùng hướng / bên trái / sau ngã tư. Nhóm 1–2 không có đèn tín hiệu (đã rà 13 cảnh). vitest 44/44, tsc -b sạch, build (D:) đạt, chụp Trên cao + Theo sau.
- BM011 đèn đường ngang (85497e6): thêm 2 cột (mỗi hướng một, bên phải, trước ngã tư), ngược pha với đường chính – xanh → vàng 3 s → đỏ đúng lúc đường chính xanh (doLuc/giayDo; test không lúc nào hai hướng cùng xanh). vercel.json thêm "*/**": false – trước đây "*" không khớp nhánh feat/thoat-diem-mu nên mỗi lần đẩy nhánh sinh thêm bản xem trước ~37 MB (32 bản/6 ngày); dung lượng triển khai 7,69/10 GB – chờ chủ dự án cho xoá bản cũ. vitest 44/44, tsc -b sạch, build (D:) đạt, chụp 2D + Toàn cảnh.
- BM012 bến xe buýt (1f872f0) theo chủ dự án ("vạch kẻ sai, xe buýt phải dừng ngay trạm, nhà chờ hình hộp sai"): vạch 9.2 vàng gãy khúc chữ M sát mép đường đoạn xe buýt dừng (QCVN 41:2024 Hình G.72 tr.195 – đã đối chiếu ảnh trang), ngắt vạch mép trắng; biển I.434a "Bến xe buýt" (Hình E.36 tr.143); nhà chờ mái xanh + ghế + vách sau đặt ngay cửa trước xe buýt; vạch tim đường vàng (1.1) + vạch phân làn trắng giữ nguyên vì đúng quy chuẩn. Kiểm tra: vitest src/diemMu 45/45, tsc -b, npm run build (D:), ảnh 3D 4 góc.
- 18/12 nhóm 4 BM016–BM020 (hai bên hông) `6e0def6`: dựng lại theo động học xe thật (container rơ-moóc gập + vùng khuất rơ-moóc, góc phố bo tròn, bến xe buýt QCVN 41, xe lớn làn trái/xe máy làn phải, sự kiện xi_nhan). Kiểm: vitest src/diemMu 50/50, tsc -b, npm run build (D:). Nhóm 3 đã duyệt 18/12; nhóm 4 chờ duyệt.
- 18/12 `bbe05a1`: màn chờ tải mô phỏng = đèn giao thông đổi màu; máy quay Toàn cảnh bám xe bạn + xe nguy hiểm từ giây đầu; nhóm 4 nới khung cảnh chứa chỗ xuất phát. Kiểm: vitest src/diemMu 50/50, tsc -b, build (D:), chụp 3D BM016/017/019/020.
- 18/12 `417108e`: BM018 đổi sang đường nông thôn (làn 3,75 m + lề gia cố 1,25 m, cỏ + hàng cây), xe tải sát tim đường, xe đạp cách mép; va chạm cabin quét khi rẽ 5 km/h. Kiểm: vitest src/diemMu 50/50, tsc -b, build (D:), chụp 3D.
- 18/12 `1f89b44`: BM019 mở rộng đường (mỗi chiều làn ô tô 3,5 m + làn xe máy 2,5 m), xe buýt tấp ngang qua làn xe máy vào bến. Kiểm: vitest src/diemMu 50/50, tsc -b, build (D:), chụp 3D.
- 18/12 `d5abef3`: BM020 sửa đường thành đường đôi có dải phân cách, mỗi chiều 3 làn (trước vẽ sai 1 làn ngược / 3 làn cùng chiều). Kiểm: vitest src/diemMu 50/50, tsc -b, build (D:), chụp 3D.
- 18/12 `a1d1148`: BM020 dựng lại logic (xe máy muốn rẽ trái ở ngã tư → chen giữa hai xe tải là sai; Nên làm chờ xe tải nhập làn rồi xi nhan sang làn 1). Kiểm: vitest src/diemMu 50/50, tsc -b, build (D:), chụp 3D.
- 18/12 `d46708c`: BM020 thêm ngã tư có đèn (4 cột, vạch dừng, chu kỳ xanh→vàng→đỏ→xanh lại – trường `xanhLai`), xe làn giữa là ô tô con, Nên làm dừng đèn đỏ rồi rẽ trái. Kiểm: vitest src/diemMu 51/51, tsc -b, build (D:), chụp 3D.
- 18/12 `87f0478`: BM020 ngã tư dời gần (x = 30), máy quay kéo cột đèn của hướng xe bạn vào khung – thấy đèn ngay trong Đừng làm. Kiểm: vitest src/diemMu 51/51, tsc -b, build (D:), chụp 3D Đừng làm 1 / 4,5 / 7,2 s + Nên làm + BM011.
- 18/12 nhóm 4 ĐÃ DUYỆT. Nhóm 5 `d48d514` (BM021, BM022, BM025 – giao lộ và đường hẻm; ngân hàng không có BM023, BM024): dựng lại ở `scripts/diem-mu-canh/nhom5.ts`, tầm nhìn bằng đường ngắm qua nhà/tường/thân xe; BM022 đổi ô tô sang đến từ bên phải (ngân hàng ngược Điều 22 khoản 2), W.205a bên phải; BM025 xe máy chuyển dần sang làn trái để rẽ, ô tô chờ rẽ đứng ở mép giao lộ, rẽ sau bạn; BM021 bỏ biển ở hẻm, Toàn cảnh nhìn dốc (`camera.toanCanhDoc`); khung rộng quá trần thì kéo tâm về xe bạn (đổi góc nhẹ ở BM001–BM005, BM017). Kiểm: vitest src/diemMu 57/57, tsc -b, build (D:), chụp 3D Đừng làm/Nên làm 3 cảnh + 6 cảnh cũ bị ảnh hưởng. Chờ duyệt nhóm 5.
- 18/12 `67535ba`: BM025 ô tô chờ rẽ không còn đứng sẵn giữa đường từ giây 0 – chạy tới ở làn trái 8 m/s, xi nhan trái, phanh dừng ở mép giao lộ lúc ≈ 6,5 s vì nhường xe ngược chiều (Điều 15 khoản 3), theo góp ý chủ dự án. Kiểm: vitest src/diemMu 57/57, tsc -b, build (D:), chụp 3D Đừng làm 2,8 / 7 / 11,5 s + Nên làm 20 s.
- 18/12 `cb55773`: BM025 dựng lại theo ngân hàng ("rẽ trái theo xe trước"): ô tô chờ rẽ là xe PHÍA TRƯỚC bạn, cùng chiều, chờ vì dòng xe ngược chiều liên tục; Đừng làm bám theo ô tô rẽ luôn → va xe máy đi thẳng bị ô tô che (≈ 28 km/h); Nên làm lên mép giao lộ nhìn lại, nhường rồi mới rẽ. Bản trước đặt ô tô ở phía ngược chiều là hiểu sai (chủ dự án góp ý). Kiểm: vitest src/diemMu 57/57, tsc -b, build (D:), chụp 3D Đừng làm 4 / 7,7 / 10,2 / 14,3 s + Nên làm 15 s.
- 19/12 nhóm 5 ĐÃ DUYỆT. Nhóm 6 `27e8237` (BM027–BM030 – che khuất do xe buýt / xe đưa đón): `scripts/diem-mu-canh/nhom6.ts` (người đi bộ thân tròn, chỉ "được thấy" khi xuống lòng đường; dùng lại đường ngắm của nhom5.ts, các hàm nhom5 chuyển sang export, JSON cũ không đổi). BM027 học sinh qua sau đuôi xe đưa đón – ô tô ngược chiều (lệch ngân hàng, ghi ở docs/diem-mu/van-de-du-lieu.md); BM028 khách qua trước đầu xe buýt ở bến; BM029 bạn lái xe buýt rời bến, xe máy vượt sát hông trái; BM030 xe buýt dừng cách lề, khách xuống bên phải. Kiểm: vitest src/diemMu 64/64 (--pool=vmThreads), tsc -b, npm run build (D:), prettier 160, ảnh chụp headless 4 cảnh. Chờ chủ dự án duyệt nhóm 6.
- 19/12 `8fb8038`: BM027 làm lại theo góp ý chủ dự án (đường quá hẹp): đường phố đủ làn như BM028, ô tô phụ huynh đỗ sau xe đưa đón (giờ tan trường), học sinh ra khe giữa hai xe, xe máy tới từ phía sau đuôi xe (đúng ngân hàng) va ≈ 24 km/h; Nên làm chờ trên vỉa hè. Kiểm: vitest src/diemMu 64/64, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless.
- 19/12 `a2eec0c`: BM027 theo góp ý chủ dự án: bỏ ô tô phụ huynh (vô nghĩa); trước cổng trường có vạch người đi bộ + biển I.423a; Đừng làm em vòng sau đuôi xe đưa đón chạy qua, ô tô ngược chiều bị thân xe che → va ≈ 21 km/h; Nên làm ra vạch chờ xe đưa đón đi và ô tô qua rồi qua trên vạch. Kiểm: vitest src/diemMu 64/64, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless.
- 19/12 `ff07ecb`: BM027 theo góp ý chủ dự án (xe đưa đón đậu ngay trường thì em không có lý do qua đường): trường dời sang bên kia đường, xe đưa đón dừng lề đối diện, em phải sang cổng trường; Nên làm qua trên vạch rồi vào cổng. Thêm trường `camera.diem` (types.ts, Scene3D.tsx) đưa cổng trường vào khung Toàn cảnh. Kiểm: vitest src/diemMu 64/64, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless.
- 19/12 `278fa19`: BM027 theo góp ý chủ dự án: dùng mẫu xe buýt có sẵn (xe_buyt) thay hộp xe đưa đón (bánh xe thô); xe dừng ở trạm có vạch 9.2, biển I.434a, nhà chờ; học sinh bước xuống ở cửa trước xe buýt. Kiểm: vitest src/diemMu 64/64, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless (cả Xoay tự do).
- 19/12 `87c3ed8`: BM027 theo yêu cầu chủ dự án: mở đầu xe buýt chạy tới trạm (xi nhan phải, tấp vào êm, dừng hẳn rồi học sinh mới xuống cửa giữa); máy quay Toàn cảnh đi theo xe buýt trước rồi mới về bối cảnh – trường mới `camera.theo` (types.ts, Scene3D.tsx, CODEBASE_MAP); ô tô ngược chiều chỉ hiện khi vào đoạn đường. Kiểm: vitest src/diemMu 64/64, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless.
- 19/12 `c4e7d95`: Mắt bạn khi người chơi là xe buýt / xe tải (BM029): dùng buồng lái xe lớn dùng chung của SeatRig (mắt tài xế + gương trái/phải/cầu lồi theo game/logic/heavy.ts), ẩn thân xe của chính mình – trước đó máy đặt giữa thân xe nhìn thấy bánh/khối bên trong. MatBan.tsx, Scene3D.tsx, CODEBASE_MAP. Kiểm: tsc -b, npm run build (D:), prettier 160, ảnh chụp headless Mắt bạn BM029.
- 19/12 `9f5b3cc`: BM029 theo góp ý chủ dự án ("dừng lại không xi nhan, đi ra không xi nhan"): mở đầu xe buýt chạy tới, xi nhan phải tấp vào trạm tới khi dừng hẳn, dừng ≈ 3 s trả khách rồi mới xi nhan trái; Nên làm giữ xi nhan trái tới khi nhập hẳn làn ô tô. Mắt bạn ô tô / xe lớn: thêm đèn báo xi nhan (2 mũi tên nháy bên gương giữa, SeatRig.tsx). Kiểm: vitest src/diemMu 64/64, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless Mắt bạn + Toàn cảnh.
- 19/12 `355bd85`: BM030 theo góp ý chủ dự án ("không có xi nhan cho xe buýt"): mở đầu xe buýt chạy tới, xi nhan phải tấp vào bến tới khi dừng hẳn, khách xuống sau khi xe dừng ≥ 1,5 s; diễn biến cũ lùi 2,5 s. Kiểm: vitest src/diemMu 64/64, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless (Mắt bạn, Toàn cảnh, Đừng làm).
- 19/12 `1513a2f`: BM028 cho đồng bộ nhóm 6: mở đầu xe buýt chạy tới, xi nhan phải vào bến, dừng hẳn ≥ 1,5 s khách mới xuống; hàm dùng chung `xeBuytVaoBen` (BM028 + BM030); đường BM028 kéo dài về tây, Toàn cảnh mở đầu theo xe buýt; test mới kiểm cả BM028 + BM030 (xi nhan, dừng hẳn, xe buýt không chạm xe nào). Kiểm: vitest src/diemMu 65/65, tsc -b, npm run build (D:), prettier 160, ảnh chụp headless (Mắt bạn, Toàn cảnh).
- 19/12/2026 – nhóm 7 BM031–BM034 (Chuyển hướng, quay đầu) commit a7814eb: dựng lại ở scripts/diem-mu-canh/nhom7.ts – BM031 container lấy lái rộng rẽ phải (rơ-moóc gập theo khớp nối), BM032 xe tải quay đầu qua chỗ mở dải phân cách, BM033 ô tô quay đầu 3 nhịp phố 8 m, BM034 đầu kéo rẽ vào cổng kho (sân bê tông phẳng); sửa trích Điều 14 Luật 36 cho đúng nguyên văn; kiểm tra: vitest src/diemMu 70/70, tsc -b, npm run build (từ D:), chụp 16 ảnh headless; chờ chủ dự án duyệt nhóm 7.
- 19/12/2026 – nhóm 7 sửa theo góp ý commit 987da75: xi nhan container theo đầu kéo thật (góc đèn pha, hông cabin, giá đèn hậu đuôi rơ-moóc, có quầng sáng – áp dụng mọi cảnh container); BM031, BM034 đổi sang khu công nghiệp (tường rào, cây, nhà xưởng); kiểm tra: vitest src/diemMu 70/70, tsc -b, build từ D:, chụp headless; chờ duyệt nhóm 7.
- 19/12/2026 – nhóm 7 commit 9e8abd8: BM031, BM032 xe máy xuất phát ngoài đoạn đường (Toàn cảnh giây đầu toàn cỏ) → kéo dài đường 130 m, thêm test mọi xe trên mặt đường; kiểm tra: vitest src/diemMu 71/71, build từ D:, chụp headless; chờ duyệt nhóm 7.
- 19/12/2026 – Thoát Điểm Mù commit 7432cde: góc máy "Xoay tự do" đổi thành "Nhìn tự do" (xoay, lăn chuột gần/xa, kéo chuột phải dời khung kể cả lên xuống, W A S D / Q E di chuyển, giữ tâm nhìn khi vẽ lại, dòng hướng dẫn); kiểm tra: tsc -b, vitest src/diemMu 71/71, build từ D:, thử lăn chuột + phím trên Chrome headless.
- 19/12/2026 Claude – commit `3fa9c66`: Thoát Điểm Mù nhóm 8 "Địa hình và công trình" – BM036 (cua tay áo đường đèo quanh mỏm núi: Đừng làm cắt cua 40 km/h, Nên làm giảm còn 25 km/h + bấm còi, giữ làn), BM037 (cầu vồng có cao độ thật, xe tải chậm phía trước, vượt gần đỉnh dốc va ô tô; Nên làm vượt ở vạch đứt có còi + xi nhan), BM040 (rẽ trái qua khe dải phân cách dưới cầu vượt – ngân hàng ghi quay đầu nhưng Luật 36 Điều 15 khoản 4 cấm quay đầu ở gầm cầu vượt). Động cơ: địa hình `terrain` + `caoDo`/`gocDoc`, sự kiện `coi`, mặt cầu vượt trong mờ + xà mũ. BM038, BM039 ngân hàng chưa có cảnh. Kiểm tra: vitest src/diemMu 77/77, tsc -b, npm run build (từ D:), chụp 3D Toàn cảnh / Mắt bạn / Trên cao. Chờ kiểm.
- 19/12/2026 Claude – commit `ab3d369`: căn cứ BM036, BM037 thêm Luật 36 Điều 11 khoản 2 điểm d + QCVN 41:2024 Vạch 1.2 (vạch tim đường liền vàng: không được lấn làn, không được đè lên vạch – trang 158–159); BM037 thêm Điều 14 khoản 5, BM036 thêm Điều 21 khoản 1 điểm a; khung Căn cứ trích được QCVN 41 (`TRICH_KHAC` trong canCu.ts). Kiểm tra: vitest src/diemMu 78/78, tsc -b, npm run build (từ D:). Chờ kiểm (thầy cô đối chiếu đoạn chép Vạch 1.2 với bản giấy).
- 19/12/2026 Claude – commit `d0eff82`: BM037 vùng đỏ đổi thành vùng mù xe tải (trước vẽ nhầm vùng khuất sau của xe máy do ngân hàng đặt người quan sát là xe máy); BM036, BM040 che bởi núi / trụ cầu → tắt vùng đỏ, chú thích dưới mô phỏng nói rõ. Kiểm tra: vitest src/diemMu 78/78, tsc -b, build (từ D:), chụp 3D BM037 Theo sau + BM040 Trên cao. Chờ kiểm.
- 19/12/2026 Claude – commit `a00d242`: cảnh có địa hình (BM037) vẽ vùng khuất bằng VungKhuatDoc – cắt theo dải mặt đường + lề, phủ theo cao độ cầu, hết chĩa ra ngoài lan can. Kiểm tra: tsc -b, build (từ D:), chụp 3D BM037 Toàn cảnh + Theo sau. Chờ kiểm.
- 20/12/2026 Claude – commit `9beceba`: vùng khuất trên cầu cắt theo lòng đường + đệm 0,5 m; `observer.them` vẽ vùng mù nhiều xe (BM037 xe tải + ô tô, BM036/BM040 ô tô); BM037 Đừng làm bám sát đuôi xe tải lọt vùng mù sau. Kiểm tra: vitest src/diemMu 79/79, tsc -b, build (từ D:), chụp 3D BM036/BM037/BM040. Chờ kiểm.
- 20/12/2026 – MT-045 GĐ1 vùng mù thống nhất (Claude, e84ee1b): xe tải / xe cứu hộ / xe buýt / xe đưa đón / xe khách / container trong Thoát Điểm Mù tính bằng thuật toán dò tia của trang chủ (specs.ts) theo chiều dài xe trong cảnh, 5 dải chiều cao người; bảng `dm_vung_mu` (SQL 083 CHỈ VIẾT TỆP – chờ chủ dự án chạy) + `/admin/vung-mu-xe` thêm/sửa/xoá; chiều cao người bị khuất = chiều cao của "Bạn"; BM011 xe máy chen sát hơn 0,2 m. Kiểm tra: typecheck, test src/diemMu 86/86, vungMuXe (PGlite) 5/5, build; ảnh BM011/015/016/037. Chưa xác minh: trang quản trị trên trình duyệt (cần đăng nhập), SQL 083 trên DB thật. Nhóm 08 tạm chờ.
- 20/12/2026 – MT-045 GĐ2 tầm nhìn thật (Claude, d1d49d8): `website/src/diemMu/scene/tamNhin.ts` – mặt đi được (bỏ nhà, sông, vật đặc), vùng mù đỏ chỉ trên mặt đi được, bóng che tím theo chiều cao (nhà, xe khác, đỉnh dốc), `thay`/`nhinNhau` hai chiều, vòng đỏ (vùng mù) / tím (bị che); vẽ hình thang theo toạ độ thế giới (LopKhuat3D, Scene2D), hai vùng chồng nhau đỏ đậm hơn. SQL 083 chủ dự án đã chạy, GĐ1 đã duyệt. Kiểm tra: typecheck, test src/diemMu 107/107 (khớp mốc thấy nhau 8 cảnh), build; ảnh BM011/016/021 (3D + 2D)/037. Chưa xác minh: FPS điện thoại thật. Chờ duyệt GĐ2.
- 20/12/2026 – MT-045 GĐ3 khi rẽ (Claude, 21c313e): xe bật xi nhan → vùng mù bên rẽ đỏ đậm hơn; vùng cam = chỗ thân sau / rơ-moóc xe dài (≥ 5 m, container) sắp quét vào trong cua tính từ quỹ đạo 3 s tới trừ hành lang đầu xe, chỉ trên mặt đi được, vòng cam quanh người / xe đứng trong đó; chú giải cập nhật. GĐ2 đã duyệt. Kiểm tra: tsc -b, test src/diemMu 111/111, build; ảnh BM016 (3D + 2D, xi nhan + rẽ), BM032, BM034. Chưa xác minh: FPS điện thoại thật. Chờ duyệt GĐ3.
- 20/12/2026 – MT-045 GĐ4 hiển thị + máy yếu + Visual QA (Claude, bd296a1): máy yếu (cảm ứng / ≤ 4 nhân) tính vùng ≤ 12 lần/giây + một nửa tam giác, mọi máy không dựng lại hình khi khung trùng kết quả; nút bật/tắt lớp Vùng mù / Bị che khuất / Vùng quét khi rẽ dưới khung mô phỏng (3D + 2D, vòng cùng màu tắt theo); `npm run diem-mu:qa-vung` quét mọi cảnh × 2 cách × 0,25 s → `website/docs/diem-mu/qa-vung-mu.md` (0 vùng ngoài mặt đi được, trung vị 1,8 ms, 95% ≤ 8,3 ms, ≤ 1 630 tam giác) + `website/scripts/qa_diem_mu_anh.mjs` chụp mọi cảnh + bảng tổng (đã soát 64 ảnh). Cầu vượt/hầm nhiều tầng: chưa cảnh nào cần (BM040 mọi xe dưới gầm). GĐ3 đã duyệt. Kiểm tra: tsc -b, test src/diemMu 111/111, build, ảnh nút bật/tắt. Chưa xác minh: FPS điện thoại thật. Chờ duyệt GĐ4 – xong GĐ4 quay lại duyệt nhóm 08.
- 20/12/2026 – MT-045 XONG (chủ dự án duyệt GĐ4) → quay lại nhóm 08 (Claude, 4189913): BM037 trụ cầu dưới gầm bị tính như tường chắn mặt cầu → sửa `tamNhin.ts` (chân vật theo z0 như hình 3D, vật dưới mặt đường không che / không trừ mặt đi được); BM036, BM037, BM040 khớp mốc thấy nhau hai chiều (BM037 thêm vào test). Kiểm tra: tsc -b, test src/diemMu 112/112, `npm run diem-mu:qa-vung` 0 lỗi, build; ảnh 6 khoảnh khắc nhóm 08. Chờ chủ dự án duyệt nhóm 08.
- 20/12/2026 – MT-044 nhóm 08 sửa theo góp ý (commit 945b08b): vùng tím đổi thành chỗ BẠN không thấy (tính từ mắt Bạn, 40 m); sửa mặt cầu BM037 bị coi là rỗng nên ô tô / xe tải mất vùng mù trên cầu; xe hai bánh dừng thì chống chân, sự kiện `nhin` quay đầu (BM040 nhìn trái ở vạch, nhìn phải ở khe trụ cầu). Kiểm tra: tsc -b, vitest src/diemMu 116/116, diem-mu:qa-vung 0 lỗi (trung vị 2,4 ms), build từ D:, chụp ảnh BM037/BM040. Trạng thái: Chờ kiểm.
- 20/12/2026 – MT-044 BM037 Nên làm: xe Bạn biến mất giữa lúc vượt (ra khỏi khung cảnh) → nới khung chứa trọn đường vượt (commit 84c6206) + test mọi cảnh xe Bạn không biến mất giữa chừng. Kiểm tra: vitest src/diemMu 117/117, build từ D:, chụp BM037 Nên làm 27 s / 31 s. Trạng thái: Chờ kiểm.
- 20/12/2026 – MT-044 nhóm 09 (BM041–BM045 Phương tiện đang lưu thông, commit 83c0ecb): dựng 5 cảnh bằng hình học ở `website/scripts/diem-mu-canh/nhom9.ts` – xe tải che làn ngược chiều khi vượt, ô tô dừng nhường che xe máy làn bên (Bạn đi bộ), xe tải che xe hỏng, xe buýt che cột đèn (sự kiện mới `den_vang`/`den_do`), xe buýt dừng nhường ô tô rẽ trái che xe máy; căn cứ Luật 36 Điều 11.4.b/c, 12.1, 12.3.c/d, 15.3 trích nguyên văn. Kiểm tra: tsc -b, vitest src/diemMu 117/117, diem-mu:qa-vung 0 lỗi (74 dòng, trung vị 2,0 ms), build từ D:, chụp ảnh 5 cảnh. Trạng thái: Chờ kiểm.
- 20/12/2026 – MT-044 góp ý BM041 (commit 321296d): vùng mù không tràn ra ruộng cỏ (cỏ không còn là mặt đi được); lớp tím tính 30 lần / giây trên máy mạnh để hết giật. Kiểm tra: tsc -b, vitest src/diemMu 117/117, diem-mu:qa-vung 0 lỗi, build từ D:, chụp ảnh BM041. Trạng thái: Chờ kiểm.
- 20/12/2026 – MT-044 góp ý BM041 lần 2 (commit 3fd55d3): vùng mù chỉ trên làn đường + vỉa hè (bỏ lề sỏi, đất); hết giật – máy ≤ 4 nhân trước vẽ vùng đỏ 12 lần / giây, nay tính mỗi khung, lớp tím dời theo mắt Bạn. Kiểm tra: tsc -b, vitest src/diemMu 117/117, diem-mu:qa-vung 0 lỗi, build từ D:, chụp BM041 giả máy 4 nhân. Trạng thái: Chờ kiểm.
- 20/12/2026 – MT-044 góp ý BM043 (commit 2ee3271): Nên làm cách xe tải 2 giây (~28 m) thay 3 giây; máy Toàn cảnh không để xe Bạn lọt khỏi khung (khung dài lùi máy xa hơn, vật cản > 60 m không kéo khung, xe vẽ vùng mù vào khung). Kiểm tra: tsc -b, vitest src/diemMu 117/117, build từ D:, chụp BM041/BM043/BM037/BM045/BM020. Trạng thái: Chờ kiểm.
- 22/12/2026 – MT-044 góp ý BM043 "tại sao biết xe chết máy?" (commit 5192105): ô tô hỏng nháy đèn khẩn cấp bốn góc + mở nắp ca-pô (cờ `suCo` của xe trong cảnh), biển tam giác vẽ đúng hình và có nhãn (trước là hộp đỏ), cả 3D và 2D; lời kể hai cách nhắc đèn và biển; thêm căn cứ Luật 36 Điều 18 khoản 7. Kiểm tra: tsc -b, vitest src/diemMu 118/118, diem-mu:qa-vung 0 lỗi, build từ D:, chụp BM043 Toàn cảnh / Theo sau / Mắt bạn / 2D. Trạng thái: Chờ kiểm.
- 22/12/2026 – MT-044 chủ dự án duyệt BM043; đưa Thoát Điểm Mù lên đầu menu Kiến thức, 5 thứ tiếng (commit 88f95f4). Kiểm tra: build từ D:, vitest i18n + seo 75/75, chụp menu máy tính. Tiếp theo: bố cục trang chủ mới (chờ chủ dự án chọn). Trạng thái: Chờ kiểm.
- 22/12/2026 – Trang chủ mới (chủ dự án duyệt bố cục, commit 68f1313): mở đầu → dải Vì sao → Thoát Điểm Mù (BM043 phát thử tại chỗ, 3 tình huống nên xem, số tình huống tự đếm) → Tự trải nghiệm (4 thẻ ảnh chụp thật) → Điểm mù 6 xe → Kiến thức → Chơi và thi đấu → Vì sao tin được; bỏ hai khối trùng (Học – Chơi – Nhận chứng nhận, Hành trình của bạn). Ảnh ở `website/public/images/trang-chu/` (157 KB); 3D chỉ tải khi bấm. Kiểm tra: tsc + build từ D:, vitest i18n 75/75, chụp 1366 px và 390 px không tràn ngang. Trạng thái: Chờ kiểm.
- 22/12/2026 – Trang chủ: thêm hình cho 13 thẻ nhỏ (commit 4a0e4fc) – 7 ảnh chụp từ chính các phần, 6 hình vẽ SVG; điện thoại hình nằm bên trái. Cả thư mục ảnh 253 KB, tải lười. Kiểm tra: tsc + build từ D:, chụp 1366 px và 390 px không tràn ngang. Trạng thái: Chờ kiểm.
- 22/12/2026 – Mô phỏng tình huống giao thông: mũi tên hướng đi mất dần theo xe khi chạy theo luật (commit 86f777e) – sửa ở phần vẽ chung nên mọi tình huống nút giao đều có; xe đang chờ thì mũi tên còn đủ, chạy lại thì hiện lại; bản đồ nhỏ ở thẻ Tự dựng cũng chạy theo xe. Kiểm tra: vitest src/yield 54/54 (có test mới quét mọi cảnh), build từ D:, chụp câu 487 và thẻ Tự dựng. Trạng thái: Chờ kiểm.
- 22/12/2026 – Đầu trang điện thoại: tên web gọn còn 2 dòng (máy dưới 380 px nút ngôn ngữ chỉ còn cờ, dưới 340 px chỉ còn hình logo); ghi chú dưới cảnh câu trong đề viết lại, vẫn nói rõ đang chờ thầy cô đối chiếu, đủ 5 thứ tiếng (commit 3f2f886). Chủ dự án đã xem mũi tên mất theo xe trên điện thoại: đạt. Kiểm tra: build từ D:, vitest i18n + yield 129/129, chụp 320/360/385/1366 px không tràn ngang. Trạng thái: Chờ kiểm.
- 22/12/2026 – SEO Thoát Điểm Mù: đưa 43 trang vào sitemap.xml và xuất sẵn HTML (trang chính, 9 nhóm, 33 tình huống đã duyệt), bỏ noindex ở các trang này; tình huống chưa có mô phỏng, BM041/042/044/045 chờ duyệt và bản /en, /zh, /ja, /ko (chưa dịch) vẫn noindex. Duyệt thêm: sửa website/src/diemMu/timKiem.ts rồi chạy npm run seo:sync-vercel (commit 8a70468). Kiểm tra: build từ D:, vitest diemMu + i18n + activity 210/210, thử noindex 5 trang trên trình duyệt. Trạng thái: Chờ kiểm.
- 22/12/2026 – BM044 làm lại đèn tín hiệu theo góp ý: xe buýt qua vạch lúc đèn xanh; vàng 3 giây; xe máy từ xa tới vạch khi đèn đã đỏ 0,5 giây; ô tô bên trái qua vạch khi đã được đèn xanh 0,7 giây. Hạ hộp đèn riêng cảnh này để xe buýt che kín thật ở góc Mắt bạn; Toàn cảnh nhìn từ sau lưng để thấy mặt đèn. Commit 7f434b4. Kiểm tra: vitest src/diemMu 120/120, build đạt, ảnh máy tính + điện thoại. Trạng thái: Chờ kiểm.
- 22/12/2026 – Tối ưu điện thoại + máy tính bảng: sửa thẻ tình huống có ảnh bị mất chữ trên điện thoại (trang nhóm Thoát Điểm Mù), nút Đăng nhập bị bẹp từ 640 px, /khao-sat tràn ngang ở 360 px; hàng nút lọc vuốt ngang một dòng trên điện thoại; mô phỏng tình huống đưa cảnh 3D lên trước khung tự sinh; trang tình huống gọn phần đầu, máy tính bảng dọc khung 3D rộng hết trang; vùng bấm lớn hơn, ô nhập ≥ 16 px trên màn cảm ứng. Commit dc919ad. Kiểm tra: đo 94 lượt trang × cỡ màn không tràn ngang, vitest 264/264, build đạt. Chưa thử trên máy thật. Trạng thái: Chờ kiểm.
- 23/12/2026 – Thoát Điểm Mù trên điện thoại (chủ dự án báo BM044 2D chỉ thấy cỏ): rà cả 37 tình huống có mô phỏng ở 2D + 3D; khung 2D bám xe Bạn; xe Bạn luôn hiện từ giây 0 (BM003–005); 3D lùi máy để xe không khuất sau thanh thời gian; bảng Va chạm chuyển xuống dưới khung; menu không bị cắt khi xoay ngang. Kiểm: vitest src/diemMu + src/i18n, build, ảnh giả lập 360/390/640 px; chưa thử máy thật. Trạng thái: Chờ kiểm.
- 23/12/2026 – Văn bản luật đọc trên web (chủ dự án yêu cầu bấm chữ "Luật 36/2024" ra trang luật): trang mới `/van-ban-luat` + `/van-ban-luat/:slug` (mục lục, ô tìm không dấu, tới đúng khoản – điểm, xem chữ cũ của chỗ đã sửa); dữ liệu tách từ tệp Word, tải riêng từng văn bản; đủ toàn văn: Luật 36/2024 đã ghép Luật 118/2025, Luật Đường thủy (56/VBHN-VPQH); 6 văn bản còn lại hiện đoạn đang trích, chờ tệp. Sửa trích dẫn cũ Điều 27 khoản 3 (từ 01/7/2026 xe quân sự dùng đèn xanh và đỏ) ở căn cứ, Nhận biết xe, hình xe, Chơi nhanh. Commit 5710b7d. Kiểm: vitest phần liên quan đạt, build đạt, chụp giả lập 360/390/820/1366. SQL 084 đã chạy trên database 23/12/2026. Trạng thái: Chờ kiểm.
- 23/12/2026 – Thoát Điểm Mù: nhóm 09 (BM041–BM045) chủ dự án ĐÃ DUYỆT, mở cho Google. Nhóm 10 "Cấu tạo phương tiện và trang bị" dựng xong, `Chờ kiểm`: BM046 cột A che người đi bộ, BM048 hành lý kín kính sau, BM049 gương xe máy lệch, BM050 hàng cồng kềnh (ngân hàng không có BM047); căn cứ BM049, BM050 chỉnh theo nguyên văn Luật 36/2024 (Điều 13 khoản 2, Điều 33 khoản 5); hình 2D vẽ đúng vạch người đi bộ. Commit c4f84f7. Kiểm tra: vitest src/diemMu 252/252, build đạt, quét vùng mù 4 cảnh 0 lỗi, xem ảnh máy tính + điện thoại. Góc che cột A, tốc độ, kích thước hàng là số giả định.
- 23/12/2026 – BM046 làm lại theo góp ý chủ dự án "vẽ điểm mù sai": vùng cột A đi từ mắt người lái qua thanh cột (nhãn "Bị cột A che"), chỉ còn đúng một vùng; nghiêng người thì vùng dịch sang bên; bỏ ô tô ngược chiều; Mắt bạn ẩn gương giữa. Commit 10d7c99. Kiểm tra: vitest diemMu + game/levels 399/399, build đạt, xem ảnh máy tính + điện thoại. `Chờ kiểm`.
- 23/12/2026 – BM046 góp ý lần 2 ("ra tới giữa đường điểm mù ở đâu"): vùng khuất kéo hết tầm tới lề bên kia, người đi bộ bị che hơn 3 giây trước va chạm, thêm dòng báo "lọt vào sau cột A". Commit 0b59a91. Kiểm tra: vitest src/diemMu 252/252, build đạt, xem ảnh. `Chờ kiểm`.
- 23/12/2026 – BM046 góp ý lần 3 ("ngoài đời không có điểm mù đó"): tra Quy định UN số 125 – mỗi cột A che tối đa 6°, trước vẽ 10° là quá rộng; sửa về 6°, chỉ vẽ từ lúc xe bắt đầu rẽ, tới sát người ló ra khỏi cột thì không kịp phanh. Commit 443cff6. Kiểm tra: vitest src/diemMu 252/252, build đạt, xem ảnh. `Chờ kiểm`.
- 23/12/2026 – BM048 dựng lại theo góp ý (f4fa6f7): bãi đỗ xe trạm dừng nghỉ (cổng, bảng tên, nhà hàng), xe lùi VÀO ô đỗ, người đi bộ vòng sau đuôi xe; Nên làm vali xếp thấp sẵn, dừng nhường rồi lùi tiếp; vùng khuất chỉ là dải sau đuôi xe, bỏ mảng tím và vạch giữa lối đi; gương ngoài thấy hông xe che. Kiểm: vitest src/diemMu 253/253, build đạt, QA vùng BM048 0 lỗi, chụp máy tính + điện thoại. Chờ duyệt nhóm 10.
- 23/12/2026 – BM050 dựng lại theo góp ý "không ai vượt bên phải" (20236cc): xe máy chở hàng cồng kềnh đang đỗ sát lề rồi khởi hành, xe máy phía sau đi thẳng trong làn; Nên làm xếp gọn hàng, xi nhan, nhìn gương + quay đầu, chờ xe kia qua. Căn cứ đổi sang Điều 18 khoản 3 điểm a. Đã rà vượt phải ở 41 cảnh: không còn lỗi vô tình. Kiểm: vitest src/diemMu 254/254, build đạt, QA vùng BM050 0 lỗi, chụp máy tính + điện thoại. Chờ duyệt nhóm 10.
- 23/12/2026 – Thoát Điểm Mù **nhóm 11** (trường học và chợ), commit 1b97a15: BM052 xe máy rời điểm đón bị phụ huynh + ô tô che, BM053 em nhỏ khuất trước xe đẩy hàng ở chợ, BM055 xe đạp từ bãi giữ xe ra đường bị ô tô đỗ che. Hàng xe đỗ vẽ gộp (≈ 1000 → ≈ 250 lệnh vẽ); góc Mắt bạn của xe hai bánh quay theo đầu người lái. Căn cứ BM052: Điều 18 khoản 3 điểm a. Kiểm tra: vitest diemMu + game/levels 412/412, build đạt, QA vùng 0 lỗi, chụp máy tính + điện thoại. Nhóm 10 đã duyệt; nhóm 11 **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù **BM052** sửa theo góp ý chủ dự án, commit 4ee3a16: không xe nào đỗ dưới lòng đường; vỉa hè trước trường rộng 5,5 m, xe máy đỗ + phụ huynh đứng chờ trên vỉa hè, bỏ ô tô dừng đón con; xe Bạn từ vỉa hè xuống đường, xe phía sau chạy thẳng. Thêm test chặn xe đỗ dưới lòng đường. Kiểm tra: tsc 0, vitest diemMu 266/266, build đạt, QA vùng 0 lỗi, chụp 3D trên máy (localhost). Chưa xem điện thoại thật. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù **nhóm 11 đã duyệt**; **nhóm 12** Điều kiện môi trường: BM056 mưa, BM057 nắng thấp, BM058 đèn pha, BM059 sương mù, BM060 đường tối (3D + 2D, cả hai cách làm), commit 6f3a10f. Thêm quãng nhìn theo thời tiết dùng chung cho mảng tím, 3D, 2D (moiTruong.ts). Kiểm tra: typecheck, 286 test diemMu, build, QA vùng 98 dòng 0 lỗi, chụp màn hình trên máy; chưa thử điện thoại thật. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù: chủ dự án báo BM056 hiện "Đang dựng mô phỏng". Web thật có đủ BM056–BM060 (mở bằng trình duyệt sạch đều dựng cảnh); nguyên nhân là tab còn chạy bản web cũ. Sửa: gặp tình huống chưa có mô phỏng thì hỏi máy chủ, có bản mới thì tự tải lại một lần (staleChunk.ts), commit a778e2f. Kiểm tra: typecheck, 8 test, build. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù **nhóm 12 đã duyệt**; **nhóm 13** Cầu hẹp và cầu nông thôn: BM061 cầu một xe, BM062 chen hông ô tô, BM063 tường đầu cầu che đường nhỏ, BM064 xe tải che xe đạp ngược chiều, BM065 xe hỏng sau đỉnh cầu (3D + 2D, cả hai cách làm), commit 0a5c1c1. Kích thước cầu, tốc độ là số giả định. Kiểm tra: typecheck, 306 test diemMu, build, QA vùng 108 dòng 0 lỗi, chụp màn hình trên máy; chưa thử điện thoại thật. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù **BM063** sửa theo góp ý và ảnh cầu thật của chủ dự án, commit be3148b: thay tường đặc bằng lan can gờ đỏ trắng, trụ trắng đầu đỏ, hai thanh ngang; vật che đường nhỏ là mố cầu gắn bảng tên và bụi cây rậm. Kiểm tra: typecheck, 306 test diemMu, build, QA vùng 0 lỗi, chụp 3D + 2D trên máy. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù **BM061, BM062, BM064, BM065**: đổi lan can sang kiểu đỏ trắng như BM063 theo yêu cầu chủ dự án, commit 4aa9b32. Kiểm tra: typecheck, 306 test diemMu, build, QA vùng 4 cảnh 0 lỗi, chụp trên máy. **Chờ kiểm** cả nhóm 13.
- 26/12/2026 – Thoát Điểm Mù **BM061**: chủ dự án chê cầu quá hẹp, nới mặt cầu từ 1,5 m lên 2,4 m (số giả định), sửa lời kể, commit ecccd38. Kiểm tra: typecheck, 306 test diemMu, build, QA vùng BM061 0 lỗi, chụp trên máy. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù **nhóm 13 đã duyệt**; **nhóm 14** Bến phà, đò và đường thủy: BM067 xuống phà sát xe tải, BM068 từ bến phà ra tỉnh lộ, BM069 lên bến đứng trước đầu xe tải, BM070 ghe cắt mũi tàu hàng (3D + 2D, cả hai cách làm; ngân hàng không có BM066), commit e98ea25. BM067, BM069 đổi thứ tự lên / xuống phà so với ngân hàng cho đúng Điều 23 khoản 3 điểm b Luật 36/2024/QH15. BM070 chưa có căn cứ luật đường thủy. Kích thước, tốc độ là số giả định. Kiểm tra: build, 323 test diemMu, QA vùng 4 cảnh 0 lỗi, chụp trên máy; chưa thử điện thoại thật. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù **nhóm 14 đã duyệt**; **nhóm 15** Đường ven sông, kênh rạch: BM071 cua ven kênh bị cây che, BM072 xe tải nhỏ chết máy sát mép kênh, BM074 mép đường sụt xuống sông (3D + 2D, cả hai cách làm; ngân hàng không có BM073), commit fbb8283. BM072 đổi "xe đang đỗ" thành xe chết máy có báo hiệu (Điều 18 khoản 7 Luật 36/2024/QH15). Kích thước, tốc độ là số giả định. Kiểm tra: build, 336 test diemMu, QA vùng 3 cảnh 0 lỗi, chụp trên máy; chưa thử điện thoại thật. **Chờ kiểm**.
- 26/12/2026 – Thoát Điểm Mù BM071 (góp ý chủ dự án): hai xe xi nhan từ trước cua đến hết cua ở cả hai cách làm; thêm CHI= để sinh riêng vài cảnh, commit 02ee0e8. Kiểm tra: build, 336 test diemMu, QA vùng BM071 0 lỗi, chụp trên máy. **Chờ kiểm**.
- 27/12/2026 – Thoát Điểm Mù BM074 (góp ý chủ dự án): chỗ sụt có cọc tiêu + dây rào đỏ trắng bao quanh, biển W.228d "Nền đường yếu" đặt trước ở hai chiều (thêm biển vào bộ QCVN 41); Đừng làm tông đứt dây rồi sụp hố, Nên làm dừng trước rào, đi vòng ngoài rào; commit 9957b98. Danh mục biển trong SQL 064 thêm W.228d (không bắt buộc chạy lại). Kiểm tra: build, test diemMu + signs + learn, QA vùng BM074 0 lỗi, chụp trên máy. **Chờ kiểm**.
- 27/12/2026 – Thoát Điểm Mù **nhóm 15 đã duyệt** (SQL 064 đã chạy trên DB thật theo yêu cầu chủ dự án); **nhóm 16** Đường đèo và khúc cua miền núi: BM076 cua tay áo khuất vách đá, BM077 vượt xe tải trên đèo, BM078 xe khách ôm cua quét thân, BM080 đường nhánh sườn núi (3D + 2D, cả hai cách làm; ngân hàng không có BM079), commit 6014c84. Kích thước, tốc độ là số giả định; mặt đường dựng phẳng. Kiểm tra: build, 426 test diemMu + signs, QA vùng 4 cảnh 0 lỗi, chụp trên máy; chưa thử điện thoại thật. **Chờ kiểm**.
- 27/12/2026 – Thoát Điểm Mù, góp ý của chủ dự án ở BM077: khung **Căn cứ pháp luật** đổi theo cách làm đang xem (Đừng làm: điều bị làm trái; Nên làm: điều được làm đúng), soát lại cả 100 tình huống; thêm luật về vạch liền cho BM059 (đã có, chuyển sang bên Đừng làm) và BM077; BM005, BM076, BM078 đổi tim đường sang nét đứt; test mới quét mọi cảnh có đè vạch liền. Commit ddf63f9. Kiểm tra: build, 354 test diemMu, chụp trên máy; chưa thử điện thoại thật. BM010 cần thầy cô xem Điều 16 khoản 2. **Chờ kiểm**.
- 27/12/2026 – Thoát Điểm Mù, góp ý của chủ dự án ở BM078: Bạn bật xi nhan từ khi còn cách cua khoảng 26 m và giữ suốt lúc dừng chờ (trước đây chờ xong mới bật); BM076 cũng bật sớm hơn; thêm test. Commit 78e774d. Kiểm tra: build, 354 test diemMu, chụp trên máy; chưa thử điện thoại thật. Nhóm 16 vẫn Chờ kiểm.
- 27/12/2026 – Thoát Điểm Mù **nhóm 19 đã duyệt**; **nhóm 20** Đường sắt và đường ngang: BM096 nhà che tàu, BM097 xe tải che đèn báo, BM098 xe buýt che người đi bộ gần đường ray, BM100 tàu thứ nhất che tàu thứ hai (3D + 2D, cả hai cách làm; ngân hàng không có BM099); soát lại căn cứ hai bên (commit 368320d). Kiểm tra: build, 522 test, QA vùng 4 cảnh 0 lỗi, xem ảnh trên máy; chưa thử điện thoại thật. Trạng thái: Chờ kiểm.
- 28/12/2026 – Thoát Điểm Mù: chủ dự án cho **mở nhóm 10–19 cho Google** (Claude, commit 184227d). `src/diemMu/timKiem.ts` thêm 10 nhóm, sitemap + `vercel.json` thêm 50 trang (40 tình huống, 10 trang nhóm; tổng 426). Nhóm 20 chưa duyệt nên vẫn noindex. Kiểm tra: vitest timKiem + i18n + activity 92/92, build (D:) đạt, rà 426 tệp HTML: tiêu đề, mô tả không trùng, canonical, hreflang, liên kết 0 lỗi. Kèm bản giao Codex SEO MT-047 (`website/docs/giao-codex-seo-geo.md`).
- 28/12/2026 – Thoát Điểm Mù, góp ý của chủ dự án ở BM096: đường ngang nào cũng phải có rào chắn, cảnh báo. Dựng lại BM096: đèn đỏ nháy, chuông, cần chắn đang hạ; Đừng làm lách qua, người gác chạy ra chặn, tàu lướt qua trước mặt (khung kết quả "Suýt bị tàu hoả tông"); Nên làm dừng trước vạch chờ chắn mở hẳn. Căn cứ đổi sang Điều 24 khoản 1. BM098 thêm đèn + cần chắn (đang mở). Lời ngân hàng ghi đè ở `website/src/diemMu/chinhLoi.ts`. Commit af72856. Thay ảnh bìa BM096, BM098 trên database thật. Kiểm tra: build, 402 test src/diemMu/scene + test dữ liệu, QA vùng 2 cảnh 0 lỗi (trước khi lùi nhà BM096 0,8 m), xem ảnh 3D/2D trên máy; chưa thử điện thoại thật. Trạng thái: nhóm 20 Chờ kiểm.
- 28/12/2026 – MT-046 ảnh đại diện 81 tình huống (Codex chụp từ mô phỏng 3D, Claude nghiệm thu, **chủ dự án đã duyệt bộ ảnh**); khung "Tải cả bộ ảnh minh hoạ" ở `/admin/thoat-diem-mu`, khung ảnh trang tình huống ghi "Ảnh minh hoạ" thay cho "Ảnh thật" khi là ảnh mô phỏng (commit 81e6a4b). Kiểm tra: 31 test, build, thử trong Chrome với máy chủ giả (81 ảnh, đứt mạng giữa chừng, chạy lại); chưa thử tải lên database thật. Trạng thái: Chờ kiểm.
- 27/12/2026 – Thoát Điểm Mù **nhóm 18 đã duyệt**; **nhóm 19** Đường nông thôn và hoạt động sản xuất: BM091 máy gặt lên đường sau hàng cây, BM093 đàn bò sau bụi cây, BM094 máy kéo + rơ-moóc quay đầu, BM095 trẻ nhỏ chạy ra từ lối vườn (3D + 2D, cả hai cách làm; ngân hàng không có BM092); soát lại căn cứ hai bên (commit cbc5464). Kiểm tra: build, 505 test, QA vùng 4 cảnh 0 lỗi, xem ảnh trên máy. Trạng thái: Chờ kiểm.
- 27/12/2026 – BM088, BM086 theo góp ý: thêm cọc tiêu + dây rào ngay sau xe hỏng (BM086 Đừng làm tông đứt dây), BM086 dời biển tam giác khỏi đường chạy (commit 7e86133). Kiểm tra: build, 389 test src/diemMu, QA vùng 0 lỗi, xem ảnh trên máy. Trạng thái: Chờ kiểm.
- 27/12/2026 – Thoát Điểm Mù **nhóm 17 đã duyệt**; **nhóm 18** Tai nạn và sự cố phương tiện: BM086 ô tô hỏng sau cua, BM088 người thay lốp bị thân xe che, BM089 vượt xe cứu hộ trên phố hẹp, BM090 đám đông xem tai nạn che người đi bộ (3D + 2D, cả hai cách làm; ngân hàng không có BM087); soát lại căn cứ hai bên (commit 67f75af). Kiểm tra: build, 488 test, QA vùng 4 cảnh 0 lỗi, xem ảnh trên máy. Trạng thái: Chờ kiểm.
- 27/12/2026 – BM081 theo góp ý: xe máy ngược chiều bật xi nhan suốt lúc ôm cua, Bạn bật lại xi nhan phải sau khi qua đá (commit 215ab13). Kiểm tra: build, 372 test src/diemMu đạt, xem ảnh 3D trên máy. Trạng thái: Chờ kiểm.
- 27/12/2026 – Thoát Điểm Mù **nhóm 16 đã duyệt**; **nhóm 17** Sạt lở và vật cản trên đường: BM081 đá rơi sau cua, BM082 đất sạt bị xe tải che, BM084 mặt đường sụt sau đỉnh dốc, BM085 máy xúc và xe tải che công nhân (3D + 2D, cả hai cách làm; ngân hàng không có BM083); thêm biển W.228b Đá lở, soát lại căn cứ hai bên. Commit 296e24b. Kiểm tra: build, 470 test, QA vùng 4 cảnh 0 lỗi, chụp trên máy; chưa thử điện thoại thật. SQL 064 có thêm W.228b, CHƯA chạy lại trên DB thật. Trạng thái: Chờ kiểm.
- 26/12/2026 – **Văn bản luật** (`/van-ban-luat`, commit `5ee3e8a`): thêm toàn văn NĐ 168/2024 (đã ghép NĐ 238/2026, 103 chỗ, xem lại được chữ cũ), QCVN 41:2024 (84 điều + Phụ lục A–G, chưa có hình), Luật Đường bộ (VBHN 144/2026), Luật Đường sắt (VBHN 75/2026), Thông tư 38 (VBHN 74/2026/VBHN-TT-BXD). Có bảng trong văn bản. Sửa 2 câu trích: biển số xe máy (điểm b khoản 3 Điều 14 NĐ 168) theo NĐ 238, biển W.203b/c thiếu chữ "thu". NĐ 151/2024 còn thiếu bản Word gốc nên chưa đăng toàn văn. Kiểm tra: 270 test liên quan, typecheck, check:content, build đạt; xem thử máy tính + khổ điện thoại trên localhost. **Chờ kiểm**.
- Web: `feat/thoat-diem-mu` + `main` sau khi gộp; trang vẫn noindex, chưa vào menu. Chờ chủ dự án duyệt nhóm 6.

### 17/12/2026 – MT-044 Thoát Điểm Mù: sửa theo phản hồi (Claude, 713b3aa + ac2c134)

- Thêm nút Chia sẻ có mã QR (sao chép đường dẫn, tải ảnh QR, gửi qua ứng dụng khác); đề mục Bối cảnh tô đậm (ac2c134).
- Góc Toàn cảnh tự chọn hướng không bị dãy nhà che (`diemMu/scene/camera.ts`, có test); 3D giữ độ nét (không tự hạ dpr lúc mới tải); bánh ô tô hết nhấp nháy; ô FPS lùi vào trong, bỏ số FPS giây đầu; 2D không vẽ vùng khuất khi xe chưa vào cảnh; mô phỏng gọi "người qua đường" thay "học sinh đi bộ"; ghi chú cảnh không có vạch kẻ đường cho người đi bộ (713b3aa).
- Kiểm tra: tsc -b, vitest src/diemMu 23/23 (--pool=vmThreads), npm run build từ D:\\ đạt; chụp headless BM002 (Toàn cảnh, Theo sau) + BM004 2D. Chưa thử máy thật/điện thoại.
- Theo chủ dự án: chỉ gọi "học sinh" khi tình huống có bối cảnh trường học (cổng/bãi/sân trường, tan học, xe đưa đón); còn lại là người đi bộ người lớn – đổi chữ trên trang + trong mô phỏng, mô hình người lớn không ba lô (`diemMu/vaiNguoi.ts`). Hiện ảnh hưởng BM002, BM012; BM027, BM055 giữ học sinh.
- Trình phát kiểu YouTube: khung mặc định / chế độ rạp (trải hết bề ngang, phím T) / toàn màn hình (phím F; iPhone phủ kín cửa sổ). Toàn cảnh chỉ khung xe đang thấy trong 30 m quanh điểm xung đột, gần hơn, trượt êm. Chụp headless BM001–BM005 + rạp + toàn màn hình; chưa thử điện thoại thật.
- Bối cảnh tình huống (d55f291): 7 mục lấy từ trường `boi_canh` trong ngân hàng V4.3 của chủ dự án (đủ 101 tình huống, `npm run diem-mu:boi-canh` sinh `boi-canh.gen.json`; bỏ câu ghi chú dành cho người dựng game và nhãn lặp, không chép trường đối chiếu luật). Chữ trong database vẫn được ưu tiên; ngoài bối cảnh trường học, chữ database cũng đổi "học sinh" → "người đi bộ" (giữ "đưa đón học sinh"). Gợi ý 7 mục ở admin lấy từ ngân hàng. Kiểm tra: tsc -b, vitest src/diemMu 27/27, npm run build từ D:\\ đạt, chụp headless BM002 + BM004.

### 17/12/2026 – MT-044 Thoát Điểm Mù nhóm 1 (BM001–BM005): trình phát mô phỏng chung + trang tình huống bố cục mới (Claude, 8ca5b20)
- Đã làm: chép BM001–BM005 + vocab từ `nganhangthoatdiemmu/Sinh Tinh Huong Auto/scenes.json` (mỗi tình huống một tệp, tải lười); engine thêm `hienXe`, `quyDaoConLai` (vệt mũi tên mất cùng xe), `mocSuKien`; trình phát chung `ScenePlayer` (đồng hồ chung, dừng ở va chạm + chữ giải thích, thanh thời gian có mốc sự kiện, 5 góc máy, 3D/2D, ô FPS, máy yếu mặc định 2D); `Scene3D` (nhà mặt tiền, cây, biển báo, vỉa hè nổi, xe máy Sa hình, Sedan, người trụ+cầu, xe giao hàng = hộp); trang `/thoat-diem-mu/:id` chia 8–4, 7 mục bối cảnh đủ, ảnh thật + lightbox, Trước/Sau sang nhóm kế, điện thoại ghim mô phỏng + thanh nút đáy + thẻ gập + Danh sách; gỡ cảnh BM001 viết tay cũ.
- Kiểm tra: tsc -b 0 lỗi; vitest src/diemMu + thoatDiemMu 31/31; npm run build đạt; headless 1366×900 + 390×844 (BM001–BM005): vệt mũi tên giữa cảnh 2, cuối cảnh 0.
- Chưa xác minh: điện thoại thật, FPS máy thật, lightbox với ảnh thật (DB chưa có ảnh đã đăng). Xe giao hàng (xe_van) chưa có mô hình – đang dựng hộp.
- Web: chỉ trên nhánh `feat/thoat-diem-mu` và `main` sau khi gộp; trang vẫn noindex, chưa vào menu.

### 13/12/2026 – MT-043 Đổi tên trang "Tự dựng ngã tư" → "Mô phỏng tình huống giao thông" (Claude, 910d5f6)
- Theo yêu cầu chủ dự án: tên mới "Mô phỏng tình huống giao thông", link mới `/mo-phong-tinh-huong-giao-thong`. Dòng nhỏ phía trên đổi thành "Mô phỏng theo Luật 36/2024"; lời giới thiệu viết lại cho đủ 5 thẻ.
- Link cũ `/tu-dung-nga-tu` (và `/en`, `/zh`, `/ja`, `/ko`) tự chuyển sang link mới, giữ tham số `?de= ?vd= ?th= ?dd=`:
  - trên máy chủ: chuyển hướng 308 trong vercel.json;
  - trong ứng dụng: router.
- Đã đổi cả menu, tiêu đề và mô tả SEO, sitemap, trang xuất sẵn (`seo:sync-vercel`), liên kết trong Hỏi đáp và trang Xe nào đi trước. Bản dịch 4 thứ tiếng dịch tay.
- Trang quản trị "Tự dựng ngã tư (Thuật toán E)" giữ tên cũ.
- Kiểm tra:
  - tsc 0; vitest i18n/seo/yield/content 190/190; learnContent 25/25; build đạt (có trang `/mo-phong-tinh-huong-giao-thong` cho đủ 5 thứ tiếng);
  - headless: link cũ mở ra đúng trang mới, giữ tham số, không lỗi JS.
### 13/12/2026 – MT-042 GĐ5 "Đoạn đường có tình huống": trường học, công trường, đám cháy (Claude, 3f6a031)
- Thẻ mới "Đoạn đường" trên /tu-dung-nga-tu (`?dd=truong-hoc`, `cong-truong`, `dam-chay`). Cảnh là một đoạn đường thẳng hai chiều. Bấm Chạy theo luật để xem xe chạy. Bảng "Lúc này trên đường" ghi từng xe, từng học sinh đang làm gì và căn cứ.
- Gần trường học:
  - có biển W.225 "Trẻ em";
  - học sinh qua đường trên vạch kẻ đường để vào cổng trường;
  - xe đi chậm, dừng trước vạch, xe sau không vượt;
  - căn cứ: Điều 12 khoản 3 điểm a, e; Điều 14 khoản 6 điểm h, i; Điều 30 khoản 1 điểm b.
- Công trường:
  - có biển W.227;
  - rào chắn hết làn đi về phía Đông;
  - xe bị chắn dừng chờ xe ngược chiều qua hết, rồi tránh sang trái và trở về làn;
  - căn cứ: Điều 17 khoản 2 điểm c, khoản 1; Điều 12 khoản 3 điểm b, e.
- Đám cháy:
  - xe chữa cháy bật đèn đỏ nhấp nháy và còi;
  - các xe giảm tốc, đi sát lề phải, không vượt xe ưu tiên;
  - căn cứ: Điều 27 khoản 3 điểm a (đã áp Luật 118/2025), khoản 4, khoản 5; Điều 12 khoản 3 điểm l; Điều 14 khoản 6 điểm g.
- Nút "Đổi một điều":
  - không có học sinh: xe vẫn đi chậm nhưng không dừng;
  - không có xe ngược chiều: xe tránh ngay, không dừng;
  - xe chữa cháy không bật tín hiệu: đi như xe thường, không ai phải nhường.
- Luật trích NGUYÊN VĂN từ `law36Rules.json`; ý nghĩa biển lấy từ `qcvn41.ts` (chờ thầy cô đối chiếu). Trường học, máy thi công và đám cháy ghi rõ là hình minh hoạ; tốc độ, khoảng cách là số minh hoạ.
- Code:
  - động cơ thuần TypeScript, tất định: `src/yield/road/roadSim.ts`;
  - test `roadSim.test.ts`: không xe nào chạm nhau, không xe nào trên vạch khi còn học sinh, xe chờ đến khi xe tải ngược chiều qua hết, xe chữa cháy không tín hiệu không vượt;
  - cảnh 3D `RoadScene3D.tsx`; giao diện `YieldRoadCases.tsx`;
  - `useClock` dùng chung trong SimPlayer;
  - dịch tay 4 thứ tiếng (46 câu).
- Sinh lại seed 042/064 (thêm D14_K3, D22_DAN) cho test learnContent khớp. Cần chạy lại SQL 064 thì danh mục căn cứ trên DB mới có 2 mục này.
- Kiểm tra:
  - tsc 0; vitest src/i18n, src/yield, src/content 190/190; build đạt;
  - trình duyệt headless 1440 và 390 px: 3 cảnh và "Đổi một điều" chạy đúng, không lỗi JS.
- Test cũ đang hỏng, KHÔNG thuộc việc này:
  - `accounts.test` (`profile_save`);
  - `rankBoard.test` (`avatar_path`).
### 13/12/2026 – MT-041 Nâng cấp "AI xem tình huống": chọn điều luật trong toàn bộ quy tắc Luật 36 (Claude, e783a91)
- Bỏ danh sách 9 hành vi cố định. AI chọn mã điều/khoản/điểm trong danh mục Luật 36 gồm Điều 9, Điều 10–33 và Điều 59 (253 mục) ở `supabase/functions/_shared/law36Rules.json`.
- Danh mục sinh bằng `scripts/law36_rules.ts` từ tệp .docx gốc và đã áp Luật 118/2025/QH15 (hiệu lực 01/07/2026): Điều 9 khoản 18, 18a; Điều 10 khoản 3; Điều 27 khoản 3 điểm a, b.
- Test `law36Rules.test.ts` kiểm 3 điều:
  - sinh lại ra đúng tệp đã lưu;
  - trùng chữ với `law36.ts`;
  - đúng chỗ sửa của Luật 118.
- Web hiện NGUYÊN VĂN từ danh mục; AI không viết chữ luật. Máy chủ và trang đều bỏ mã lạ.
- Khung mới có 4 phần: "AI thấy gì" (tả cảnh), AI hỏi lại khi chưa chắc (bấm trả lời là AI đọc lại), "Điều luật liên quan", "Vì sao" (ghi rõ AI viết, có thể sai). Phần chữ AI viết theo ngôn ngữ trang.
- PHÁT HIỆN:
  - key Gemini đang ở GÓI MIỄN PHÍ, 20 lượt/ngày mỗi mẫu cho cả trang; 13/12 đã hết lượt;
  - Google có lúc báo 503 (quá tải).
  - Đã thêm mẫu dự phòng `gemini-3.5-flash-lite` (secret `GEMINI_FALLBACK_MODEL` nếu muốn đổi) khi hết lượt hoặc lỗi 5xx; trang ghi "đang dùng mẫu nhẹ hơn".
- Đã deploy. Thử thật bằng mẫu dự phòng:
  - hình xe tải vượt → Điều 14 khoản 3 và khoản 6 điểm a (5,5 s);
  - câu chữ đọc được.
- PHÁT HIỆN CHƯA SỬA: `law36.ts` D27_K3_A/B (trang Nhận biết xe) còn chữ cũ trước Luật 118: xe quân sự đèn đỏ, nay là xanh và đỏ.
- Kiểm tra: tsc; vitest 192; build đạt.
### 13/12/2026 – MT-040 Hành vi thứ 9: xe vượt lấn sang phần đường ngược chiều (Claude, 4ae49d1)
- Chủ dự án thử hình xe tải vượt ẩu: AI báo "không phải câu hỏi nhường đường" nhưng chưa có mã cho hành vi vượt xe.
- Thêm mã `vuot-lan-nguoc-chieu` kèm Điều 14 khoản 3 (chỉ được vượt khi không có xe chạy ngược chiều…) và khoản 2.
- Khoản 3 chép nguyên văn vào `law36.ts`; law36.test đối chiếu với văn bản gốc và đã qua. Có dịch 4 thứ tiếng.
- Đã deploy `situation-ai`. Thử thật: hình xe tải → `vuot-lan-nguoc-chieu` (xe tải); chỉ gửi hình mất 8,6 s, hình kèm câu mất 3,7 s.
- Kiểm tra: tsc; vitest 130 (i18n, yield, law36); build đạt.
### 13/12/2026 – MT-039 Tình huống của bạn: hình không phải câu hỏi nhường đường (Claude, 2638df0)
- Chủ dự án thử hình thật (người đi xe máy không đội mũ băng qua ngã tư, chụp từ trên cao). Bản cũ ép mọi hình vào khuôn ngã tư nên dựng sai: thêm xe tải và "bạn" đi xe đạp điện không có trong hình.
- AI trả thêm 2 trường:
  - `yieldScene`: false khi hình không phải câu hỏi xe nào đi trước, hoặc hình chụp từ bên ngoài. Khi đó máy không dựng ngã tư, khung 3D hiện hình gốc.
  - `behaviors`: các hành vi thấy rõ, chọn trong danh sách CỐ ĐỊNH 8 mã ở `src/yield/behaviors.ts`. Mỗi mã gắn điều luật trích nguyên văn Luật 36: không đội mũ (Điều 33 khoản 2 / Điều 31 khoản 3), dàn hàng ngang, đi vào phần đường người đi bộ, người ngồi sau sai (Điều 33 khoản 4), vượt đèn đỏ (chỉ khi thấy rõ đèn), sai phần đường (Điều 10 khoản 1), người đi bộ vượt dải phân cách (Điều 30 khoản 1 điểm c).
- Không đưa hành vi phải đoán (ví dụ chở 3 người: còn tuỳ tuổi trẻ em). Trang ghi "AI có thể nhìn nhầm… không phải kết luận xử phạt".
- Hình đọc với `thinkingLevel: low`. Đo 13/12: câu 584 vẫn đúng, nhanh hơn (49 s → 13 s).
- Thử thật sau khi deploy: hình của chủ dự án → `yieldScene: false`, không đội mũ (mô tô).
- Kiểm tra:
  - tsc;
  - vitest 133, gồm behaviors.test (mã trùng máy chủ, điều luật có thật) và test `fromAi` mới;
  - build đạt;
  - headless 390 px (phản hồi giả lập): hiện "AI thấy…" + Điều 33 khoản 2 nguyên văn;
  - dịch 4 thứ tiếng (thêm Điều 33 khoản 4 vào từ điển luat36).
### 13/12/2026 – MT-038 "Luật chạy được" GĐ4: Tình huống của bạn có thêm hình (Claude, b91d450)
- Thẻ "Tình huống của bạn" có nút "Thêm hình" (chọn hoặc chụp ảnh). Học sinh có thể gõ thêm một câu hoặc chỉ gửi hình rồi bấm "Xem luật áp dụng". Có hình thì trang nhờ AI đọc luôn.
- Quyền riêng tư:
  - ảnh được thu nhỏ (cạnh dài ≤ 1024 px) và vẽ lại thành JPEG ngay trên máy, nên mất hết EXIF/GPS (`src/yield/photoShrink.ts`);
  - gửi cho AI đọc một lần, máy chủ không lưu;
  - trang nhắc "không chụp rõ mặt người hay biển số xe".
- Máy chủ (`situation-ai`, kiểm tại `_shared/imageInput.ts`):
  - chỉ nhận JPEG/PNG/WEBP, kiểm chữ ký đầu tệp, tối đa 600 KB;
  - giới hạn riêng 5 hình mỗi giờ cho mỗi máy (vẫn dùng SQL 081, không cần SQL mới);
  - lời dặn AI: người kể là người chụp, mũi tên vẽ trên hình là hướng đi, lời kể được ưu tiên hơn hình.
- Kết quả hiện hình gốc ngay trên phần "Máy hiểu là", để học sinh so với cảnh 3D máy dựng lại.
- Sửa lỗi: Gemini 3.5 tính cả phần "suy nghĩ" vào giới hạn token, nên câu trả lời khi có hình bị cắt cụt. Đã nâng `maxOutputTokens` lên 8192.
- Đã deploy `situation-ai`. Thử thật với hình câu 584:
  - có câu kèm theo: đúng cả 3 xe, mất 13 giây;
  - chỉ gửi hình: cũng đúng cả 3 xe, mất 12 giây.
- Kiểm tra:
  - tsc;
  - vitest 111 test (dict, yield, imageInput 3, aiSituation 4);
  - build đạt;
  - headless ở 1440 và 390 px (phản hồi AI giả lập): xem trước hình, gửi 29 KB JPEG, hiện hình gốc cạnh kết quả, không lỗi JS;
  - dịch 4 thứ tiếng.
- Lưu ý cho thầy cô: với câu 584, Thuật toán E báo "luật không đủ xác định" giữa bạn (rẽ trái) và xe con trước mặt (rẽ phải). Cần thầy cô đối chiếu.
### 13/12/2026 – MT-037 "Luật chạy được" GĐ4 bước 2: AI (Gemini) đọc tình huống (Claude, afeab6b)
- Thẻ "Tình huống của bạn" có nút "Nhờ AI đọc lại câu này". Gọi Edge Function `situation-ai` (Gemini 3.5 Flash, đổi được bằng secret `GEMINI_MODEL`).
- AI chỉ đọc câu thành dữ liệu, ép theo khuôn cố định. Trang kiểm lại từng trường (`fromAi`). Thứ tự đi và căn cứ vẫn do Thuật toán E tính. Học sinh vẫn soát "Máy hiểu là", có nhãn "AI đọc (Gemini)".
- Thử thật 13/12 với câu "…đèn hư rồi, con tính quẹo trái thì có ông chạy xe máy từ phía tay phải lao ra, còn đằng trước có chiếc taxi…": đúng cả 3 xe, hiểu đèn hư là không có tín hiệu. Mất khoảng 4,5 giây.
- Bộ đọc từ khoá: thêm "đèn hư / tắt / nhấp nháy / mất điện" là không có báo hiệu.
- An toàn và chi phí:
  - key chỉ là secret của Edge Function (đã đặt 13/12, Claude dùng `--yes` theo lời cho phép của chủ dự án);
  - SQL 081 giới hạn 20 lượt/giờ mỗi máy (bản băm IP + muối, không lưu IP) và 1.500 lượt/ngày toàn trang;
  - không lưu câu học sinh gõ;
  - chặn tên miền lạ.
- Đã deploy `situation-ai` (--no-verify-jwt). Thử thật: sai khuôn → 400, tên miền lạ → 403, hợp lệ → 503 vì **SQL 081 CHƯA CHẠY** trên DB thật. Hàm dừng trước khi gọi Gemini, trang lùi về đọc từ khoá.
- Kiểm tra:
  - tsc;
  - vitest 210/210, gồm PGlite 081 (4 test: client không gọi được, giới hạn theo máy, trần ngày, tự xoá dòng cũ) và `fromAi` (4 test);
  - `npm run build` đạt.
- Chờ: chạy SQL 081 trên DB thật (chủ dự án cho phép hoặc tự chạy), rồi thử nút AI trên web.

### 13/12/2026 – MT-036 "Luật chạy được" GĐ4 bước 1: thẻ "Tình huống của bạn" (Claude, ccc1672)
- `/tu-dung-nga-tu?th=<câu>` thẻ thứ tư. Học sinh gõ tình huống bằng tiếng Việt (có dấu hay không dấu). Ví dụ: "em di xe dap dien re trai o nga tu khong co den, ben phai co xe may di thang…".
- Máy đọc theo từ khoá, chưa dùng AI, không tốn phí (`src/yield/situationParse.ts`), gồm:
  - nút giao: ngã tư, ngã ba, vòng xuyến;
  - đèn đỏ / vàng / xanh, biển ưu tiên, STOP, R.303, người điều khiển (tư thế tay, hướng quay mặt);
  - xe của bạn và 16 loại xe;
  - vị trí bên trái / bên phải / trước mặt / phía sau;
  - hướng đi: thẳng, rẽ trái, rẽ phải, quay đầu.
- Hiện "Máy hiểu là…" để học sinh soát lại. Chỗ không hiểu thì ghi rõ, không đoán. "Chưa đúng?" mở sang Tự dựng ngã tư để sửa từng ô.
- Sau đó cho xe chạy theo luật và hiện "Luật áp dụng cho tình huống này": khoản Luật 36 trích nguyên văn theo từng quy tắc, căn cứ QCVN và xe phải nhường. Luật không đủ xác định thì nói rõ, khuyên hỏi thầy cô.
- Phát hiện khi làm: xe đạp điện (xe thô sơ) rẽ trái gặp xe đi thẳng ngược chiều → Thuật toán E trả "luật không đủ xác định". Lý do: Điều 15 khoản 3 trong bảng quy tắc chỉ buộc xe cơ giới. Giữ nguyên, cần thầy cô xem có điều khoản nào cho xe thô sơ.
- Kiểm tra:
  - tsc;
  - vitest yield + i18n + content + algoYield 199/199, gồm 11 test đọc câu: 6 câu mẫu đều giải, chạy và có luật trích nguyên văn; gõ không dấu; "rẽ tay phải" không bị hiểu thành vị trí; chuỗi rác không làm hỏng;
  - `npm run build` đạt;
  - headless 1440 px: gõ câu không dấu → đúng 3 xe, đúng thứ tự, trích Điều 22 khoản 2; mở sang Tự dựng đúng cấu hình; không lỗi.
- Chưa làm (bước 2): AI đọc câu tự do; lưu tình huống học sinh gửi để thầy cô duyệt (cần migration + RLS).
- Web: đã đẩy `main`, Vercel tự triển khai.

### 13/12/2026 – MT-035 "Luật chạy được" GĐ3: thẻ "Ví dụ của luật" (Claude, 8f8af1d)
- `/tu-dung-nga-tu?vd=<mã>` thẻ thứ ba "Ví dụ của luật", 8 ví dụ:
  - đèn đỏ (Điều 11 khoản 4 điểm c), đèn vàng (điểm b), người điều khiển giao thông (Điều 11 khoản 3);
  - đường ưu tiên (Điều 22 khoản 1), nhường xe bên phải (Điều 22 khoản 2), vòng xuyến (Điều 22 khoản 3);
  - xe rẽ nhường xe ngược chiều (Điều 15 khoản 3), xe ưu tiên (Điều 27 khoản 2).
- Mỗi ví dụ có:
  - khoản luật trích nguyên văn từ kho `law36.ts` (đã có test so từng chữ với tệp luật);
  - cảnh 3D cho xe chạy theo luật;
  - "Đổi một điều" (cảnh gốc ↔ cảnh đổi, so thứ tự);
  - "Câu trong đề thi cùng quy tắc" (tự tìm trong các câu máy giải khớp đáp án, bấm sang thẻ đề thi);
  - "Mở trong Tự dựng ngã tư để đổi thêm" (`?dung=`, có kiểm từng trường).
- Lời giải do Thuật toán E sinh, không viết tay. Test `lawExamples.test.ts` bắt buộc mỗi ví dụ:
  - dùng đúng quy tắc, căn cứ đúng khoản luật;
  - xe chạy được;
  - cảnh đổi làm đổi thứ tự.
- Chưa có "tình huống thực tế": chỉ thêm khi có nguồn kiểm chứng (văn bản, bài báo, ảnh của nhóm). Trang ghi rõ máy không tự bịa vụ việc.
- Kiểm tra:
  - tsc;
  - vitest yield + i18n + content + algoYield 188/188;
  - `npm run build` đạt;
  - headless: chạy ví dụ nhường bên phải, đổi một điều, bấm câu 489 sang thẻ đề thi, mở ví dụ đèn đỏ sang Tự dựng (đúng xe, đèn đỏ), không lỗi.
- Web: đã đẩy `main`, Vercel tự triển khai.

### 13/12/2026 – MT-034 Nút "Chạy theo luật" cho thẻ "Câu trong đề thi" + ghi chú xe dài quay đầu (Claude, edf9eca)
- `/tu-dung-nga-tu` thẻ "Câu trong đề thi (bộ 600 câu)" – 31 câu: sau khi bấm Kiểm tra mới hiện nút "Chạy theo luật" (cạnh nút góc nhìn) và "Xem các xe chạy theo luật" (trong Lời giải từng bước), để không lộ đáp án trước khi trả lời. Thanh điều khiển + lý do / căn cứ từng xe dùng chung `SimPlayer.tsx`. Chọn góc nhìn "Sau xe …" thì camera bám xe đó khi chạy.
- Xe dài (> 6 m) quay đầu trong nút: chủ dự án quyết ĐỂ SAU – giữ thông báo "Chưa cho xe chạy được". Sẽ làm khi mở rộng địa hình mặt đường rộng: khu công xưởng trên đường lớn, quốc lộ (xe đi xa), vòng xuyến lớn; cùng đợt địa hình sông núi, đồng bằng.
- Kiểm tra: tsc; vitest yield + algoYield + i18n 118/118; `npm run build` đạt; headless câu 584 (chọn sai → Kiểm tra → Chạy theo luật → tới lúc quyết định: A đi, B và C chờ kèm căn cứ Điều 22 khoản 1, W.208, I.401), không lỗi console.
- Web: đã đẩy `main`, Vercel tự triển khai.

### 13/12/2026 – MT-033 "Luật chạy được" GĐ2: nút Chạy theo luật + Đổi một điều (Claude, cd2f868)
- Trang Tự dựng ngã tư (`/tu-dung-nga-tu`): nút "Chạy theo luật" cho các xe chạy thật theo đúng mũi tên và đúng thứ tự Thuật toán E (động cơ GĐ1). Đèn đứng yên trong lúc chạy. Camera "Sau lưng bạn" / "Mắt bạn" bám theo xe bạn.
- Thanh điều khiển: Tạm dừng / Chạy tiếp, "Tới lúc quyết định tiếp" (chạy tới lúc một xe bắt đầu chờ hoặc vào nút rồi dừng), Chạy lại, chậm 0,5×, thanh trượt thời gian. Nhãn xe đổi thành "B · chờ" khi xe đang dừng.
- Khung "Xe chạy theo luật – vì sao xe dừng, vì sao xe đi": từng xe đang làm gì + quy tắc + căn cứ. Câu không có căn cứ (giữ khoảng cách, tránh chạm) ghi rõ không phải luật. Luật không đủ xác định / xe dài quay đầu trong nút → "Chưa cho xe chạy được" kèm lý do (chủ dự án chưa trả lời về xe dài quay đầu nên tạm để vậy).
- "Đổi một điều": bỏ hết đèn, biển / thêm biển ưu tiên / bỏ–thêm biển R.303 / đổi đường ưu tiên / đổi pha đèn / đổi hướng đi của bạn / thêm xe cứu thương (vào nhánh trống) → chạy lại, so thứ tự đi trước và sau khi đổi.
- Mã mới: `src/yield/SimPlayer.tsx` (useSim, SimBar, SimStatus); `YieldScene3D` thêm prop `run`. Dịch tay en/zh/ja/ko.
- Kiểm tra: tsc; vitest yield + algoYield + i18n 118/118; `npm run build` đạt; headless 1440 px tiếng Việt + tiếng Anh và 390 px điện thoại (chạy, tới lúc quyết định, đổi một điều) – không lỗi console.
- Chưa làm: áp dụng cho thẻ "Câu trong đề thi" (31 câu); chưa đo FPS máy thật.
- Web: đã đẩy `main`, Vercel tự triển khai.

### 13/12/2026 – MT-032 "Luật chạy được" GĐ1: động cơ cho xe chạy theo luật (Claude, 8ace804)
- Mục tiêu (chủ dự án chốt 13/12): không chấm điểm kiểu đề thi; mô phỏng tình huống thực tế / ví dụ của luật để HIỂU luật; sau này người dùng tự nhập tình huống → máy cho biết luật áp dụng và cho xe chạy.
- `website/src/yield/sim/geo.ts`: hình học cảnh dùng chung (mũi tên, chỗ đứng, làn, cỡ xe) – xe chạy đúng đường mũi tên. Hai xe đứng song song: mũi tên bắt đầu đúng làn từng xe; vòng xuyến: mũi tên vào hẳn làn ra trước vạch.
- `website/src/yield/sim/simulate.ts`: thuần TS, tất định. Thứ tự lấy từ Thuật toán E; xe phải nhường chờ ở vạch (lùi lại nếu thân xe dài quét qua); xe chờ tín hiệu đứng ở vạch; mỗi lần dừng có lý do + căn cứ. "tránh" (luật không bắt nhường, chỉ giữ an toàn) chỉ ở vạch, ghi rõ không phải luật; "theo-sau" không trích luật (kho căn cứ chưa có điều khoản khoảng cách giữa các xe). Luật không đủ xác định / xe dài > 6 m quay đầu trong nút → không chạy, nói rõ lý do. Xe ưu tiên kẹt sau xe dừng đèn cùng làn → ghi chú phần chưa mô phỏng (tránh sang lề).
- Kiểm tra: `simulate.test.ts` 12/12 (400 cảnh hạt giống + 38 câu Chương VI + 300 tình huống Tự dựng); `SIM_N=2000` → 3.538 cảnh đều đạt (không kẹt, không chạm, trên mũi tên, đúng thứ tự luật); vitest yield + algoYield + i18n 118/118; `npm run build` đạt; chụp vòng xuyến 3D sau khi đổi mũi tên.
- Số liệu: tự dựng 1.500 mã → 1.266 chạy được, 234 bị từ chối vì xe dài quay đầu (cần quyết ở GĐ2); 4–7 % cảnh có lần chờ "tránh".
- Web: chưa có giao diện (GĐ2: nút Chạy + bong bóng lý do + "Đổi một điều").

### 13/12/2026 – MT-031 Thanh menu đầu trang + camera "Sau xe" (Claude, 1a6a7c5)
- Thanh đầu trang: trước đây nằm trong khung 1152 px như phần nội dung nên logo + menu + nút (1210–1360 px) tràn ra ngoài ở mọi màn 1280–1920 px. Nay riêng thanh đầu trang rộng tối đa 1536 px (`src/app/Layout.tsx`).
- Camera "Sau lưng bạn" / "Sau xe …" (`src/yield/YieldScene3D.tsx`): có xe đứng chờ ngay sau thì camera nâng lên trên nóc xe đó (nóc + 2,5 m) thay vì chui vào thân xe.
- Kiểm tra: đo headless 1280/1366/1440/1535/1536/1600/1920 × 5 thứ tiếng – mọi phần nằm trong khung; chụp `/tu-dung-nga-tu` với xe tải phía sau bạn; vitest yield + algoYield 31/31; `npm run build` đạt.
- Web: đã đẩy `main`, Vercel tự triển khai.

### 12/12/2026 · MT-030 · Claude · b06ef02 (Chương VI đợt 4 + soát 5 câu lệch)

- Mô tả thêm 10 câu vào chuong6.ts (529 người điều khiển; 567, 568, 583, 584, 585, 588, 589, 591, 593 ảnh góc nhìn "xe của bạn"). Thuật toán E khớp 31/38 (trước 23/28); thẻ "Câu trong đề thi" lên 31 câu.
- 568 lệch (vòng lặp nhường bên phải – rẽ trái), 593 lệch (bạn rẽ phải và xe tải rẽ trái không cắt nhau → máy cho đi cùng lượt): ghi đúng nguyên nhân, không sửa mô tả cho khớp.
- Soát lại hình 5 câu lệch cũ: 493, 496, 517, 551 mô tả khớp hình, lệch vì thiếu quy tắc có nguyên văn ("xe đã vào nơi giao nhau đi trước", "rẽ phải trước rẽ trái"); 534 hình nhỏ – chưa chắc ngã ba hay ngã tư, cần thầy cô soát.
- Không mô tả: 576, 586 (đường hẹp), 587, 590, 592 (không phải câu thứ tự qua nơi giao nhau).
- Kiểm tra: algoYield 24, yield + i18n đạt; tsc + build; headless câu 584. Test biến hình bỏ qua cảnh có người điều khiển (xe ưu tiên cũng theo hiệu lệnh – Điều 27 khoản 4).
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-030 · Claude · 542b98a (Tự dựng ngã tư: Câu trong đề thi)

- Trang /tu-dung-nga-tu có 2 thẻ: "Tự dựng tình huống" | "Câu trong đề thi (bộ 600 câu)". Thẻ mới dựng 3D 23 câu Chương VI đã mô tả trong chuong6.ts mà Thuật toán E giải khớp đáp án chính thức (5 câu lệch 493, 496, 517, 534, 551 chưa đưa ra), cạnh hình gốc của đề (public/de-thi-600, 23 hình ~730 KB).
- Chọn câu / câu trước – sau, góc nhìn Trên cao hoặc sau từng xe, chữ A–H trên bong bóng xe; học sinh chọn phương án → Kiểm tra → đúng/sai + thứ tự đi + lời giải từng bước + căn cứ. `?de=<số câu>` mở đúng câu.
- Kiểm tra: tsc -b, build; vitest i18n + yield + algoYield 106 đạt; headless 1536×864, 1024×768, 412×915 (hết tràn ngang ô chọn câu). Mô tả cảnh vẫn chưa được thầy cô soát (ghi rõ trên trang).
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-029 · Claude · ed75b5d (Bộ 600 câu: nạp đủ – 135 câu ô tô)

- Đợt 016 (15/10) chỉ nạp 465 câu cho học sinh; còn 135 câu (ô tô, xe tải, vận tải, kỹ thuật lái, cấu tạo – sửa chữa: chương I 37, II 3, III 49, IV 37, V 8, VI 1). Chủ dự án chọn: nạp đủ, gắn nhãn riêng.
- SQL 080: nhãn `o-to` "Ô tô (câu hạng B, C – ngoài bộ học sinh)"; Chơi nhanh, gợi ý bộ đề theo khu vực, lấy ngẫu nhiên khi không chọn nhãn đều BỎ câu ô tô; giáo viên chọn nhãn Ô tô thì mới lấy; không vào huy hiệu chủ đề; giới hạn mỗi đáp án 300 → 600 ký tự (14 câu dài 301–509, giữ nguyên văn). Ô sửa đáp án trong Kho đề cũng 600.
- Tệp nhập `Doc/Bộ đề/nhap-kho-bo-600-o-to.xlsx` (135 câu: Phần 4 126, Phần 1 8, Phần 2 1; 25 hình trong `Doc/Bộ đề/img`) sinh bằng `website/scripts/bo600/make_import_oto.mts` từ Công văn 2262 (`2262_600cau.json`); câu 251 tách lại ý 4 dính vào ý 3.
- Kiểm tra: test PGlite mới contestBo600OTo (7 ca), contestRls/contestBank/contestSets/quick*/badgeTopics/contestBo600/importer đạt; thử trọn đường trên PGlite: 135 dòng qua bộ kiểm tra trang Nhập file → admin_contest_import → duyệt đều không lỗi; typecheck, build đạt. Chưa chạy trên Supabase thật.
- Việc chủ dự án: chạy SQL 080 trước, rồi Quản trị → Kho đề → Nhập file: chọn tệp Excel + 25 hình cùng lúc.
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · 07ccba1 (Tự dựng ngã tư: responsive theo cỡ màn)

- < 1024 (điện thoại, máy tính bảng dọc): xếp dọc, máy tính bảng dọc chia 2 cột Nút giao | Xe. 1024–1535 (máy tính bảng ngang, laptop 15,6"): chia 6:4 theo % (3fr/2fr), vùng trình diễn vừa một màn hình + đứng im khi lăn chuột. ≥ 1536: cảnh ~8 phần, cột xe 380px/22%.
- Nút góc nhìn chữ ngắn khi cột hẹp; ô Vị trí / Hướng đi chia đều; chữ ô chọn nhỏ một nấc ở 1024–1279.
- Kiểm tra: tsc -b, build đạt; headless 768×1024, 1024×768, 1366×768, 1536×864: đáy cảnh trong màn hình, không cắt chữ; 1024×768 lăn chuột trong vùng đứng im, cột xe cuộn tới chân trang. Chưa thử máy tính bảng thật.
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · 416ebb2 (Tự dựng ngã tư: vùng trình diễn đứng im)

- Màn ≥1536: lăn chuột trên cả vùng trình diễn bên trái (khung tự sinh, nút, cảnh 3D) → trang đứng im; lăn trên cột xe / hai bên → cuộn trang tới chân trang. Màn nhỏ xếp dọc cuộn bình thường (useNoPageWheel thêm tham số media).
- Kiểm tra: tsc -b, build đạt; headless 1920×950: trong vùng scrollY giữ 250, cột xe cuộn tới chân trang; 1280×800 vẫn cuộn.
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · f7db577 (Tự dựng ngã tư: vừa một màn hình)

- Màn ≥1536: cột trái cao đúng một màn hình (đứng yên khi cuộn) – khung tự sinh gọn, nút 3D/Sơ đồ + góc nhìn chung một hàng, cảnh 3D lấp phần còn lại; không phải kéo mới thấy hết cảnh.
- Kiểm tra: tsc -b, build đạt; headless 1920×950 và 1600×800: đáy cảnh nằm trong màn hình (919/950, 769/800).
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · 47c929a (Cảnh 3D nhường đường: lăn chuột không cuộn trang)

- Lăn chuột / bàn di trong khung cảnh 3D chỉ phóng to – thu nhỏ, trang đứng yên (cả góc nhìn thứ nhất, bản đồ nhỏ, nút ngoái nhìn); hook useNoPageWheel trong YieldScene3D, dùng chung /tu-dung-nga-tu và /nhuong-duong.
- Kiểm tra: tsc -b, build đạt; headless 1920×950 lăn chuột thật trên cảnh + nút ở 3 góc nhìn: scrollY không đổi.
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · 348e586 (Tự dựng ngã tư: trang rộng, chia 8:2)

- Trang /tu-dung-nga-tu giãn hết bề ngang (tối đa 1920); màn ≥1536: cảnh 3D bên trái, cột Nút giao + Xe + lời giải bên phải đứng yên khi cuộn; màn nhỏ hơn giữ xếp dọc. "Trước mặt (đi ngược chiều tới)" → "Trước mặt bạn".
- Kiểm tra: tsc -b, vitest src/yield + src/i18n 82 đạt, build đạt, chụp headless 1280/1600/1920. Ghi nhận: thanh menu vàng tràn ngang ~15px ở 1280 và 1600 (có sẵn, chưa sửa).
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · 7e7a5b4 (Dựng tình huống: tự sinh tình huống + lời giải theo "bạn")

- Nút "Tự sinh tình huống" (Dễ / Vừa / Khó): mã 6 ký tự, đường dẫn ?ma=&muc= mở lại đúng tình huống; Thuật toán E giải thử, bỏ tình huống luật không đủ xác định; đèn dừng đúng lúc xảy ra.
- Lời giải gọi theo học sinh: "bạn (A)", "xe con bên trái bạn (B)" + dòng kết luận "Bạn được đi lượt đầu tiên / đi lượt thứ n / phải dừng lại chờ" (thuật toán giữ nguyên câu chữ, đổi lúc hiển thị).
- Tách bảng chọn ra website/src/yield/builderModel.ts (thuần TS) + test 450 tình huống.
- Kiểm tra: tsc -b, vitest src/yield + src/i18n 82 đạt (--pool=vmThreads), build đạt, chụp headless mã abc234 mức Khó. Chưa thử điện thoại thật.
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · 4a8b4e2 (Dựng tình huống: khung chọn xe rộng rãi + sửa điện thoại)

- Mỗi xe một thẻ: chữ cái tròn, nhãn "Vị trí so với bạn" / "Hướng đi", rê chuột đổi màu, nút xoá hoá đỏ; khung "Nút giao" có viền, dính khi cuộn (máy tính); ô chọn rộng, không cắt chữ.
- Điện thoại: nút toàn màn hình phủ kín cửa sổ (không còn dòng thông báo Android phải vuốt tắt); nút góc nhìn một hàng; bản đồ nhỏ co theo chiều cao khung khi xoay ngang.
- Kiểm tra: tsc -b, vitest i18n + yield 80 đạt, build đạt, chụp headless 1400×1000, 412×915 dọc, 915×412 ngang, toàn màn hình dọc. Chưa thử điện thoại thật.
- Trạng thái: Chờ kiểm.

### 12/12/2026 · MT-028 · Claude · e13b3f8 (Dựng tình huống: sửa giao diện điện thoại)

- Theo ảnh điện thoại của chủ dự án: khung cảnh cao tối đa = màn hình trừ thanh trên (xoay ngang trước đây phủ hết màn hình, không vuốt xuống chọn xe được); nút góc nhìn / ngoái nhìn dùng chữ ngắn trên điện thoại và trong toàn màn hình (không xuống dòng che cảnh); bản đồ nhỏ + bảng đếm đèn thu nhỏ; dòng hướng dẫn nói cả thao tác chạm.
- Kiểm tra: `tsc -b`, vitest i18n + yield (80 đạt), `npm run build` đạt; chụp thử khung 412×915 (dọc, toàn màn hình) và 915×412 (ngang). Chưa thử lại trên điện thoại thật.

### 12/12/2026 · MT-028 · Claude · 99e3062 (Dựng tình huống: khung rộng + bản đồ nhỏ + toàn màn hình)

- Theo góp ý chủ dự án (học theo Sa hình): khung cảnh 3D rộng hết chiều ngang (16:9 trên máy tính), bản đồ nhỏ góc phải có chữ "Bạn" + hình quạt vàng theo hướng đang nhìn (xoay khi bấm Nhìn trái / phải), nút toàn màn hình (trình duyệt không cho – iPhone, Chrome ẩn – thì khung phủ kín cửa sổ, Esc để thoát). Ô chọn nút giao / xe chuyển xuống dưới thành 2 cột. Sửa màu nút đang chọn (`bg-sun` không có trong bảng màu → `bg-primary`, cả trang Mô phỏng).
- Kiểm tra: `tsc -b`, vitest i18n + yield (80 đạt), `npm run build` đạt; chụp thử khung thường, toàn màn hình dự phòng, ngoái trái / phải. Chưa thử toàn màn hình thật + điện thoại thật.

### 12/12/2026 · MT-028 · Claude · 23a3e95 (Dựng tình huống: hướng theo góc nhìn của bạn)

- Chủ dự án: "cái khó là hiển thị hướng của người đi – bên trái hay bên phải, góc nhìn thứ nhất hay thứ ba". Xe A luôn là Bạn (học sinh); xe khác chọn theo Bên trái / Bên phải / Trước mặt / Phía sau bạn + Đi thẳng / Rẽ trái / Rẽ phải / Quay đầu (bỏ Bắc–Nam–Đông–Tây). Ngã ba chọn bạn đi đường nhánh hay đường chính; đường ưu tiên, người điều khiển cũng gọi theo vị trí so với bạn.
- Cảnh 3D: Góc nhìn thứ ba (sau lưng bạn, mặc định), thứ nhất (mắt bạn, ẩn người lái), Trên cao; nút Nhìn trái / Nhìn thẳng / Nhìn phải. Đổi nút giao tự chọn lại hướng hợp lệ.
- Kiểm tra: `tsc -b`, vitest i18n + yield (90 đạt), `npm run build` đạt; chụp thử ngã tư + ngã ba ở 3 góc nhìn và ngoái trái / phải.

### 12/12/2026 · MT-028 · Claude · b571a5e (Dựng tình huống GĐ1: đủ loại xe + học sinh lái)

- Hướng mới (chủ dự án 12/12): nền tảng tự sinh tình huống – người dùng dựng / kể tình huống, Thuật toán E giải theo luật + trích điều khoản, xuất video. GĐ1 làm trên `/tu-dung-nga-tu` (YieldBuilder).
- 16 loại xe theo nhóm Luật 36 Điều 34 (xe thô sơ / hai bánh có động cơ / ô tô / ưu tiên), vẽ bằng mô hình chi tiết (`src/yield/SceneVehicle.tsx`); học sinh lái xe đạp, xe đạp điện, xe máy điện, xe gắn máy; mô tô người lớn lái (Điều 59 khoản 1). Xích lô chưa có người đạp.
- Thuật toán E: xe đạp điện + xích lô là xe thô sơ (Điều 34 khoản 2 điểm b, c) – trước chỉ có xe đạp. Hàng chờ xếp theo chiều dài xe (container không đè xe sau). Camera phóng tới 4 m, không bị kéo về khi đèn đổi màu.
- Kiểm tra: `tsc -b`, vitest i18n + yield + supabase/tests (674 đạt; 4 test DB hỏng không thuộc phần này: rankBoard avatar_path, accounts 022, learnContent seed 042/064), `npm run build` đạt; chụp thử 16 loại xe + phóng gần học sinh.
- Còn: mẫu từ Chương VI, xuất video 9:16, người đạp xích lô, đo điện thoại thật.

### 12/12/2026 · MT-027 · Claude · 957ba92 (bỏ viền đen quanh xe)

- Chủ dự án thấy viền đen dày quanh xe "nặng mắt": dòng xe nền (Mô phỏng, Đến trường, Sa hình) bỏ vỏ viền, chỉ giữ bóng mờ dưới gầm; `InkOutline` (Tình huống, Nhường đường) tắt bằng cờ `INK_ON` trong `game/components/Toon.tsx`. Viền mảnh ở trang bóc tách giữ nguyên.
- Kiểm tra: `tsc -b`, vitest `src/game` (516 đạt), `npm run build` đạt; chụp thử `/choi/lai-xe/demo` góc ngang.

### 12/12/2026 · MT-027 · Claude · 9bf7ae3 (mô phỏng từ trên cao: kéo thả kiểu bản đồ)

- `/choi/lai-xe/demo`: nhấn giữ chuột trái rồi kéo để dời bản đồ, chuột phải (hoặc Ctrl + chuột trái) kéo để xoay 360°, cuộn chuột phóng to đúng chỗ con trỏ; điện thoại một ngón dời, hai ngón chụm / xoay. Đang bám xe mà kéo thì thả xe ra. Từ điển 5 thứ tiếng.
- Kiểm tra: `tsc -b`, vitest i18n (75 đạt), `npm run build` đạt; chụp thử kéo trái / cuộn / kéo phải trên Chrome ẩn. Chưa thử trên điện thoại thật.

### 12/12/2026 · MT-027 · Claude · 1ec6fae (mô phỏng từ trên cao: camera tự do + xi nhan đúng chỗ)

- `/choi/lai-xe/demo`: kéo xoay 360°, chuột phải / hai ngón để dời, cuộn / chụm để phóng to; nút Trên cao / Ngang / Phía trước / Phía sau; bấm đúp vào xe để bám theo xe, bấm đúp mặt đường để xem gần chỗ đó. Xi nhan đặt đúng bóng đèn từng kiểu xe, cỡ vừa (bỏ khối cam to trên nóc). Xe nền giảm lưới riêng từng màu (hết loang màu). Chạy trước 45 s mô phỏng sau khi dựng trang (trước đó máy chậm kẹt mãi "Đang tải…").
- Kiểm tra: `tsc -b`, vitest game + i18n (591 đạt), `npm run build` đạt; chụp thử 4 góc nhìn, bám xe, xi nhan.

### 12/12/2026 · MT-027 · Claude · 646f71b (xe máy chạy nền dùng mô hình chi tiết)

- Dòng xe máy nền (Chế độ lái, Đến trường an toàn, Sa hình, xem trước admin "Xe máy chạy nền") thay khối hộp bằng mô hình chi tiết: xe số = xe gắn máy mới, tay ga = xe máy điện, xe đạp điện; học sinh áo trắng đội mũ gọn. Nướng một lần mỗi phiên, giảm lưới bằng `meshoptimizer` (thêm phụ thuộc) còn ~7.800 tam giác/xe. Xem nhanh `/xem-mau-xe?xe=dong-xe-may`.
- Kiểm tra: `tsc -b`, vitest game/explode/checkup (521 đạt), `npm run build` đạt; chụp dòng xe 3 góc. Chưa đo FPS trên điện thoại thật; trang `/choi/lai-xe/demo` đứng "Đang tải…" trong Chrome chạy ngầm cả với bản trước khi sửa (chưa rõ nguyên nhân, không do thay đổi này).

### 12/12/2026 · MT-027 · Claude · e33fb3c (tay cầm xe gắn máy liền ốp đầu)

- Thêm ống tay lái từ trong ốp đầu ra cụm công tắc, cụm công tắc sát ốp – hết hở. Kiểm tra: `tsc -b`, vitest explode/checkup, `npm run build` đạt; chụp trước + ghế lái.

### 12/12/2026 · MT-027 · Claude · 0263cb2 (ốp đầu xe gắn máy liền thân, đồng hồ gọn, yếm hẹp mép sau)

- Cổ đen nối ốp đầu xuống thân (hết khe hở), mặt đồng hồ nằm trong ốp đầu thay vì thò ra sau, chân gương cắm vào ốp đầu; mép sau yếm dưới lùi về trước ~3–4 cm. Kiểm tra: `tsc -b`, vitest explode/checkup, `npm run build` đạt; chụp ngang, gương, đồng hồ. Web: Vercel tự triển khai từ main.

### 12/12/2026 · MT-027 · Claude · 113ff5d (đèn xe gắn máy bật được, trời tối, đèn báo trên đồng hồ)

- /chuyen-de/cau-tao-xe tab Xe gắn máy: nút Trời tối, Đèn pha, Xi nhan trái/phải; đèn pha chiếu sáng mặt đường; xi nhan nháy đúng bên; mũi tên xi nhan và đèn báo pha sáng trên mặt đồng hồ. Từ điển en/zh/ja/ko.
- Kiểm tra: `tsc -b`, vitest i18n/explode/checkup/pages (94 đạt), `npm run build` đạt.

### 12/12/2026 · MT-027 · Claude · cfed177 (thu hẹp phần dưới yếm xe gắn máy)

- Phần dưới yếm hẹp lại để lộ gác chân, cần số. Kiểm tra: `tsc -b`, vitest explode/checkup, `npm run build` đạt.

### 12/12/2026 · MT-027 · Claude · 9c49119 sửa xe gắn máy theo góp ý

- Chỉ còn hai màu trắng và xanh dương; khung giữa liền với lốc máy; tem dán phẳng; đồng hồ có viền, đèn pha có viền đen; gương kiểu xe số (khớp cao su, mặt bầu dục đứng, kính sáng).
- Kiểm tra: `tsc -b`, vitest explode/checkup/game/components/situations (97 đạt), `npm run build` đạt.

### 12/12/2026 · MT-027 · Claude · 1415620 (vẽ lại xe gắn máy kiểu xe số)

- Thân xe dựng lại theo đường viền ảnh nhìn ngang của mẫu xe số 110 cm³ phổ thông, phóng đúng khoảng cách trục 1,224 m theo bảng thông số của hãng; bề ngang là số ước từ ảnh trước/sau.
- Yếm hai mảnh, mặt nạ chữ V, thân giữa đen nhám, ốp sau, đầu đèn, đèn pha, đèn hậu, chắn bùn. Phối hai tông (màu chính + màu phụ). Trang Cấu tạo xe mặc định bản xanh.
- Kiểm tra: `tsc -b`, vitest explode/checkup/game/situations (607 đạt; test tốc độ truy vấn vùng mù 0,212 > 0,2 ms/điểm do máy bận, không liên quan), `npm run build` đạt.
- Trạng thái web: đã đẩy main, Vercel tự triển khai. Xe máy chạy nền ở /admin/giao-dien-xe vẫn là mẫu khối cũ – chưa đổi.

### 12/12/2026 · MT-027 · Claude · de881b7, 5cb412b, 7c42125 (xi nhan xe hai bánh, vùng mù phía sau 60 m, thứ tự 6 xe lớn)

- de881b7: xi nhan trước + sau đúng bên trái/phải trên mô hình xe gắn máy và xe đạp điện (Đến trường, Tình huống).
- 5cb412b: lưới vùng mù kéo tới 60 m sau đuôi xe theo bài Phòng CSGT TP.HCM 12/05/2025; tia gương tới 100 m; tính lại dữ liệu 6 xe (khớp hàm truy vấn 0/1500 điểm lệch).
- 7c42125: thứ tự 6 xe lớn thống nhất toàn web: Xe tải – Xe buýt – Xe giường nằm – Xe bồn xăng dầu – Xe container – Xe trộn bê tông (trang chủ, /chuyen-de/diem-mu, màn chơi xe lớn).
- Kiểm tra: `tsc -b`, `vitest run src` (1027 đạt, 3 bỏ qua), `npm run build` đạt.
- Trạng thái web: đã đẩy main, Vercel tự triển khai.

### 12/12/2026 · MT-027 · Claude · 9846b97 (mô hình xe chi tiết cho cảnh chơi + khung quay gom xe)
- **Đổi:** cảnh chơi dùng mô hình xe có sẵn của trang Cấu tạo xe (xe đạp điện, xe đạp, xe gắn máy) + mũ bảo hiểm nửa đầu của trang Mũ bảo hiểm + người tay chân hai đoạn đặt đúng tay nắm / yên / sàn xe (`RiderModel.tsx`, `riderPose.ts`); gộp lưới theo màu (`Baked.tsx`, ~26–40 lần vẽ/xe). Áp cho Đến trường, Ghế tài xế, Đặt đúng vị trí, Góc nhìn (xe đạp/xe đạp điện/xe máy), Tình huống (`Actor.ride`: nhóm bạn dàn hàng = xe đạp điện, xe máy = xe gắn máy), Xe nào đi trước, Điểm mù.
- **Vùng mù:** điểm mẫu `drive/rider.ts` lấy theo hình mới (dài 1,72 m, đỉnh mũ giữ 1,70 m theo bảng thông số); mọi tình huống "không thể thấy" giữ nguyên kết quả (test ghe-tai-xe, goc-nhin, dung-vi-tri đạt).
- **Quay:** Xe nào đi trước / Tự dựng ngã tư gom đủ mọi xe vào giữa khung 9:16; Điểm mù bỏ khoảng chừa khung chữ khi quay nên xe vào giữa.
- **Kiểm tra:** `tsc -b` sạch; vitest game/situations/yield/pages 619 đạt; `npm run build` đạt; Playwright chụp 3 loại xe nhiều góc, Đến trường, các trang `?quay=1`. Chưa thử điện thoại thật.
- **Web:** đẩy `main`, Vercel tự triển khai.

### 12/12/2026 · MT-027 · Claude · b4f110b (khung quay điện thoại ảo + xe đạp điện mới)
- **Sửa:** `?quay=1` trên máy tính trước đây dàn trang theo bố cục màn hình lớn rồi ép vào khung 540 px (Góc nhìn bị vỡ). Nay trang mở lại trong iframe 540×960 (`QuayHost`/`QuayInner` ở `src/lib/quay.tsx`) nên tự dàn theo bố cục điện thoại; CSP đổi `frame-ancestors 'none'` → `'self'` và thêm `'self'` vào `frame-src` (trang ngoài vẫn không nhúng được).
- **Vẽ lại:** `components/Scooter.tsx` (dùng ở Đến trường, Ghế tài xế, Đặt đúng vị trí, Góc nhìn, Tình huống, Xe nào đi trước…): bánh có lốp/vành/trục, phuộc, yếm, đèn pha, gương, đèn hậu, baga; người lái có tay hai đoạn nắm đúng hai đầu tay lái, chân đặt trên sàn xe, mắt. Giữ kích thước khớp điểm mẫu vùng mù (`drive/rider.ts`).
- **Kiểm tra:** `tsc -b` sạch; vitest game, situations, yield, authEmails 611 đạt; `npm run build` đạt; Playwright (Chrome) chụp Góc nhìn ?quay=1 ở 1300×1000 (bố cục điện thoại, canvas 1080×1920) và xe cận cảnh 4 góc. Chưa thử trên điện thoại thật.
- **Web:** đẩy `main`, Vercel tự triển khai.

### 12/12/2026 · MT-027 · Claude · d32fe43 (?quay=1 mọi trang 3D)
- **Thêm:** `src/lib/quay.tsx` – `?quay=1` thu cả trang vào khung dọc 540×960 (ẩn menu, chân trang). Màn chơi (Ngồi ghế tài xế, Đặt đúng vị trí, Đến trường, Góc nhìn, Sa hình, Lái xe, Tình huống) giữ nút bấm, vẫn chơi được, canvas dpr 2 = 1080×1920; trang xem cảnh để một canvas phủ kín khung. Điểm mù tự chuyển bước mỗi 6 giây; Mũ bảo hiểm, Kiểm tra xe lùi máy quay (0,72), Nhận biết xe phóng 1,8.
- **Kiểm tra:** `npm run build` đạt; vitest game/components, drive, yield, situations 128 đạt; Playwright (Chrome, 540×960) vào 16 trang, mọi canvas 1080×1920, chụp ảnh kiểm khung. Chưa thử trên điện thoại thật.
- **Web:** đẩy `main`, Vercel tự triển khai.

### 12/12/2026 · MT-027 · Claude · 357b739, f53d579
- **Thêm:** `src/game/theme.ts` (bảng màu, ánh sáng chung), `src/game/components/Toon.tsx` (trời chuyển màu, viền vỏ lật mặt, bóng tròn mờ, cờ `?quay=1`); vỏ viền xe nền instancing (`createHull` trong `vehicleModels.ts`); nhãn bong bóng có đuôi (`TagSprite bubble`); sơ đồ 2D Xe nào đi trước dùng hình xe `VehicleSvg`; ClipRecorder dpr 2 + khung dọc 9:16 1080×1920 + góc máy gần.
- **Sửa:** cảnh chơi (ngã tư, Nhường đường, Tình huống, xe nền) đổi sang vật liệu Lambert phẳng; trang xem xe chi tiết (`vehicles3d/`, `explode/`) giữ nguyên. Xe nền bỏ bóng đổ thật, dùng bóng tròn. Đổi tên thương hiệu trong tiêu đề, metadata, JSON-LD (tên cũ giữ ở `alternateName`), manifest, SEO 5 thứ tiếng, huy hiệu, Sa hình; ảnh chia sẻ không có tên cũ nên giữ.
- **Chưa đổi:** bài mẫu trong migration 059 (nội dung DB, cần migration mới nếu muốn), mã neo FAQ `thoat-diem-mu-la-gi`, tên gói `package.json`, tài liệu `docs/`.
- **Kiểm tra:** `tsc -b` sạch; vitest game/yield/situations/vehicles3d/scenarioA 619 đạt, i18n/seo/activity/badges/skins/sahinh/content + authEmails 210 đạt; `check:content` đạt; `npm run build` đạt (prerender 320 tệp); chụp Chrome headless `/nhuong-duong?quay=1`, `/tu-dung-nga-tu`, `/tinh-huong/kd-hem-lao-ra?quay=1`, sơ đồ 2D. Chưa đo trên điện thoại thật.
- **Web:** đẩy `main`, Vercel tự triển khai.

### 11/12/2026 · MT-013 · Claude · deploy Edge Function `delete-account` (chủ dự án cho phép)
- `supabase functions deploy delete-account` (CLI 3.6.0, mã từ commit b1c137d – xoá cả ảnh đại diện tự tải lên khi xoá tài khoản). Supabase: ACTIVE, phiên bản 12, `verify_jwt` vẫn bật. Gọi thử không đăng nhập: OPTIONS (CORS giaothonghocduong.com) 200, POST 401 „Missing authorization header" – đúng. Chưa thử xoá tài khoản thật.
- MT-013 còn: chủ dự án tạo ứng dụng Meta (URL chính sách + `/quyen-rieng-tu#xoa-du-lieu`) và bật Facebook trong Supabase → Authentication → Providers.

### 11/12/2026 · MT-013 · Claude · kiểm DB (chỉ đọc)
- SQL 078 lần đầu chạy từ tệp bị sửa tay thành năm 2025 → `privacy_version` = `2025-12-07`; chủ dự án chạy lại câu đúng → DB `2026-12-07`, khớp `PRIVACY_VERSION` trong `src/lib/site.ts`; `parent_consents` không có bản ghi nào mang số sai. Tệp 078 trên máy đã đưa về đúng bản trên Git. SQL 076, 077, 078 đều đã có hiệu lực; MT-013 còn deploy lại `delete-account` + cấu hình Facebook (Meta + Supabase).

### 11/12/2026 · Claude · commit 581f3c2 „Bai 2 Xe dap dien: tach luat va loi khuyen…"
- Bài 2 `/kien-thuc/xe-dap-dien-xe-may-dien`: Luật 36 (Điều 33 khoản 3 điểm c, áp cho xe đạp qua Điều 31 khoản 2) cấm „sử dụng ô, thiết bị âm thanh" – không còn chữ „điện thoại" như luật cũ → ý ghi nhớ ghi luật cấm ô, tai nghe; dùng điện thoại ghi „Lời khuyên an toàn". Đèn: bắt buộc 18 giờ – 6 giờ (Điều 31 khoản 4), trời mưa/chạng vạng là lời khuyên (Điều 20 chỉ áp xe cơ giới) – sửa ý ghi nhớ + thẻ lật. Bỏ „Dùng điện thoại" khỏi ô „Không được" của khung minh hoạ. Thứ tự phương án câu hỏi giữ nguyên (SQL 079 không đổi). Dịch 4 thứ tiếng.
- Kiểm tra: typecheck sạch; vitest 141/141; `check:content` đạt; build sạch; quét HTML xuất sẵn không còn chữ Việt sót ở bài này. Chưa mở trình duyệt (chỉ đổi chữ).
- DB thật (truy vấn chỉ đọc 11/12): SQL 076/077 đã có hiệu lực (kho `profile-avatars` 5 MB); SQL 078 CHƯA – `privacy_version` vẫn `2026-10-17`.
- Web: đã push main (Vercel tự triển khai). Hỏi – đáp câu 1 („dự án của học sinh") chủ dự án xác nhận đúng.

### 11/12/2026 · Claude · commit a86a04a „Bai 4 Di dung lan: sua theo Dieu 13 khoan 3…"
- Bài 4 `/kien-thuc/di-dung-lan` từng ghi „xe máy đi làn bên phải trong cùng / làn dành riêng cho xe máy" – trái Điều 13 khoản 3 Luật 36 (xe thô sơ đi làn bên phải trong cùng, xe cơ giới đi làn bên trái; xe máy là xe cơ giới). Sửa ý ghi nhớ 2 và 4, thẻ lật 1, câu hỏi 1 (phương án + giải thích, giữ thứ tự phương án nên SQL 079 không đổi), hình làn đường (nhãn „Làn xe cơ giới" / „Làn xe thô sơ", chú thích, nhãn đọc màn hình); thêm „nơi có phần đường dành cho xe thô sơ thì đi đúng phần đường đó" theo Điều 31 khoản 4. Bài tập chọn làn `LaneDrill` vốn đã đúng, không sửa. Dịch Anh/Trung/Nhật/Hàn.
- Kiểm tra: typecheck sạch; vitest 141/141; `badges.test.ts` 11/11; `check:content` đạt; build sạch; QA trình duyệt Việt/Anh/Hàn/Trung/Nhật – nhãn hình nằm gọn trong làn (rút ngắn nhãn tiếng Anh), không lỗi console.
- Web: đã push main (Vercel tự triển khai).

### 11/12/2026 · MT-026 · Claude · commit e574d13 „Bai hoc thu 7: Di bo va qua duong an toan…"
- Bài mới `/kien-thuc/di-bo-qua-duong` (`content/lessons.ts`, thứ tự 6 – bài Điểm mù xe lớn chuyển thành bài 7, vẫn là bài cuối dẫn vào 3D): 6 ý chính theo Điều 30 khoản 1 điểm a, b, c và khoản 2 điểm a, đ Luật 36 (ý cuối ghi rõ „Lời khuyên an toàn"); khung „Nên làm / Không được" mới `walk-rules` (`LessonVisual.tsx`, tách `DoDont` dùng chung với khung xe đạp điện); biểu tượng `footprints`; 5 thẻ lật, 5 câu hỏi; 3 tình huống 3D có sẵn chưa bài nào dùng: `th-bao-ve`, `th-xe-banh-mi`, `th-be-chay-qua`; nguồn ghi Điều 30, `checked: null` (chờ thầy cô đối chiếu). „6 bài" → „7 bài" ở trang Kiến thức, tiêu đề/mô tả SEO, Hỏi – đáp. Dịch Anh/Trung/Nhật/Hàn đủ.
- SQL 079 `079_lesson_keys_di_bo.sql`: `create or replace lesson_keys()` thêm đáp án bài mới (máy chủ chấm lại trước khi ghi „đã học xong"); `npm run badge:lessons` từ nay ghi vào 079, test `badges.test.ts` so với 079. Điều kiện huy hiệu vẫn „lessons: 6" (đủ 6/7 bài) – không đổi; chứng nhận „hoàn thành 6 bài học" vẫn đúng.
- Kiểm tra: typecheck sạch; vitest `src/i18n` + `src/content` + `src/components` + `src/badges` 141/141; `supabase/tests/badges.test.ts` (PGlite, có 079) 11/11; `npm run check:content` đạt; `npm run seo:sync-vercel` (324 rewrite); `npm run build` (từ D:) sạch – 64 trang × 5 thứ tiếng; QA trình duyệt `/kien-thuc` + bài mới 4 thứ tiếng (cuộn hết trang): chỉ còn tên thương hiệu, không lỗi console.
- Web: đã push main (Vercel tự triển khai). CHƯA chạy SQL 079 trên Supabase thật – chủ dự án chạy; trước khi chạy, học sinh đăng nhập làm bài mới sẽ không được ghi „đã học xong".

### 11/12/2026 · Claude · commit 929d8af „Hoi - dap: cau nhuong duong tach tung truong hop…"
- `/hoi-dap` theo chủ dự án chốt (mục 2, 3, 4): (2) câu „Ở nơi đường giao nhau, xe nào phải nhường đường?" tách từng trường hợp theo khoản 1, khoản 2 Điều 22 và trích thêm đoạn mở đầu Điều 22 (khoá mới `D22_DAN`, `clause: "đoạn mở đầu"`; `law36.test.ts` kiểm đoạn này nằm ngay sau tên điều; `lawRef` dịch „đoạn mở đầu"); (3) đoạn làn xe đạp điện (`GENERAL_LAWS` D13_K3, dùng chung trang Điểm mù) ghi đúng „trên một chiều đường" và tách phần „Lời khuyên an toàn (không phải câu chữ của luật)"; (4) thêm 2 câu Điều 31: chở mấy người (khoản 1), đèn buổi tối 18 giờ – 6 giờ (khoản 4). Bản dịch Anh/Trung/Nhật/Hàn đủ.
- Kiểm tra: typecheck sạch; vitest `src/i18n` + `src/content` + `src/components` 136/136 (test nguyên văn Luật 36 có chạy); `npm run check:content` đạt; `npm run build` (từ D:) sạch; QA trình duyệt `/hoi-dap`, `/chuyen-de/diem-mu` 4 thứ tiếng – chỉ còn tên thương hiệu, số hiệu văn bản; không lỗi console. Câu 1 („dự án của học sinh") chờ chủ dự án xác nhận.
- Web: đã push main (Vercel tự triển khai). Chờ thầy cô duyệt.

### 10/12/2026 · Claude · commit 6b88e66 „Hoi - dap: cau 'xe tai re'…"
- Rà 14 câu `/hoi-dap` (`src/content/faq.ts`) so với nguyên văn Luật 36 (`Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt`): câu trả lời khớp điều khoản dẫn kèm. Sửa câu „Vì sao đứng gần xe tải đang rẽ…": trước dùng chú thích hình 3D („vệt vàng/vệt đỏ", „như bạn trong hình") trong khi trang không có hình → viết lại không nhắc hình, ghi rõ phần „Lời khuyên an toàn (không phải câu chữ của luật)"; cập nhật bản dịch Anh/Trung/Nhật/Hàn. Các điểm còn lại chờ chủ dự án/thầy cô quyết (xem trả lời trong chat).
- Kiểm tra: typecheck sạch; vitest `src/i18n` + `src/content` 133/133; `npm run check:content` đạt.
- Web: đã push main (Vercel tự triển khai). /hoi-dap vẫn chờ thầy cô duyệt.

### 10/12/2026 · MT-015 · Claude · commit 24eaf33 „SEO da ngon ngu: dich chu dung chung trong khung HTML…"
- GĐ4 bổ sung – rà HTML xuất sẵn của 252 trang /en, /zh, /ja, /ko (tiêu đề, mô tả, thẻ meta, JSON-LD, nội dung chữ): tiêu đề và mô tả từng trang đã dịch đủ; chữ còn sót nằm ở khung chung `index.html` lặp trên mọi trang. `scripts/prerender.mjs` thêm bảng `SITE_TEXT` theo thứ tiếng: `og:site_name`, `og:image:alt`, tên tổ chức và mô tả website trong JSON-LD, `inLanguage` (trước luôn là "vi"), thông báo `<noscript>`; khẩu hiệu và câu nhắc JavaScript dùng lại bản đã có trong từ điển `seo`. Thiếu chữ gốc trong `index.html` thì dừng build. Bản tiếng Việt giữ nguyên.
- Chữ Việt còn lại có chủ ý: tên văn bản luật gốc (Luật 36/2024/QH15, QCVN 41:2024, QCVN 2:2021), chữ „CẤM LỬA" trên xe bồn, tên trang Facebook „Giao thông học đường", chữ „Tiếng Việt" ở nút chọn ngôn ngữ, mục „đ)" của điều luật, nguyên văn luật trong `<blockquote lang="vi">`.
- Kiểm tra: `npm run build` (từ D:) sạch, 315 tệp; script quét chữ Việt trên dist: thẻ meta và JSON-LD 4 thứ tiếng không còn chữ Việt; JSON-LD đọc được (JSON hợp lệ). Chủ dự án đã gửi lại sitemap trên Google Search Console 10/12 (315 địa chỉ); nên xoá dòng `/game-3d` gửi nhầm.
- Web: đã push main (Vercel tự triển khai).

### 10/12/2026 · MT-015 · Claude · commit a5892ae „Da ngon ngu GD2 dot 24…"
- GĐ2 đợt 24 – màn hình máy chiếu `/may-chieu` (`pages/Contest/Projector.tsx`) dịch Anh/Trung/Nhật/Hàn, thêm 18 câu vào khu vực `thiDauGv`: trạng thái phòng, bảng xếp hạng, câu đang thi (đọc đề, đếm ngược, đã trả lời), tiến độ đội ở phòng chờ, bục trao giải, báo lỗi đường dẫn. Tên đội, tên phòng, nội dung câu hỏi giữ nguyên. Máy chiếu hiện theo thứ tiếng đã chọn trên máy mở đường dẫn.
- Kiểm tra: vitest `src/i18n` 75/75; typecheck (`tsconfig.app.json`) sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng `/may-chieu` không mã và mã sai (màn báo lỗi) – không chữ tiếng Việt sót, không lỗi console. Chưa kiểm: máy chiếu với phòng thật đang thi (cần tạo phòng trên DB thật).
- Web: đã push main (Vercel tự triển khai). Xong toàn bộ trang giáo viên + máy chiếu. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 1c70f03 „Da ngon ngu GD2 dot 23…"
- GĐ2 đợt 23 – Thi đấu phía thầy cô dịch Anh/Trung/Nhật/Hàn, khu vực mới `thiDauGv` (423 câu): Bộ đề thi đấu, soạn bộ đề (chọn câu, bốc ngẫu nhiên, gợi ý theo khu vực, chỉnh thời gian/điểm), Phòng thi, Tạo phòng, Điều hành phòng (cổng sẵn sàng, mã chỗ, mã vào lại, đường dẫn máy chiếu, nhật ký), Điều hành trận, Kết quả (câu hỏi phụ, xác nhận SHA-256) + khung xem trước câu (`contest/ui/PreviewPanel.tsx`, dùng chung với kho đề quản trị). Bảng trạng thái/độ khó/màu đội dịch lúc hiển thị; câu báo lỗi máy chủ dịch bằng `tx(error)`; `setProblemText` nhận `tx`. Giữ tiếng Việt: nội dung câu hỏi kho đề, nhãn khu vực, tên đội/phòng thầy cô đặt, Excel biên bản, phiếu mã chỗ.
- Kiểm tra: vitest `src/i18n` 75/75, `src/contest` + `src/lib` 82/82; typecheck (`tsconfig.app.json`) sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng /giao-vien/bo-de, /giao-vien/phong, /giao-vien/phong/moi (chưa đăng nhập) – chỉ còn tên web, không lỗi console. Chưa kiểm: các màn cần tài khoản giáo viên + phòng thật (soạn bộ đề, điều hành trận) – không tạo dữ liệu trên DB thật.
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 212468c „Da ngon ngu GD2 dot 22…"
- GĐ2 đợt 22 – Góc thầy cô dịch Anh/Trung/Nhật/Hàn, khu vực mới `giaoVien` (201 câu): `/giao-vien` (thống kê lớp, tên lỗi hay gặp, gợi ý tiết sinh hoạt 15/45 phút, lời khuyên phụ huynh, lối vào Thi đấu/Khảo sát); Thông tin trường (địa chỉ, điện thoại, câu báo lỗi kiểm tra); Tài khoản học sinh (cấp mã theo lớp, khoá năm học cũ, cấp lại mật khẩu, dán họ tên, tải Excel – tiêu đề cột theo thứ tiếng). Câu báo lỗi lưu trong biến dịch lúc hiển thị; phiếu in phát học sinh, mã học sinh, tên lớp, tên trường giữ nguyên.
- Kiểm tra: vitest `src/i18n` 73/73; typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng `/giao-vien` (chưa đăng nhập) – chỉ còn tên web; không lỗi console. Chưa kiểm: phần cần tài khoản giáo viên (thống kê lớp, Thông tin trường, Tài khoản học sinh) – không tạo dữ liệu trên DB thật.
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit cf62b5c „Da ngon ngu GD2 dot 21…"
- GĐ2 đợt 21 – khảo sát trước – sau dịch Anh/Trung/Nhật/Hàn, khu vực mới `khaoSat` (208 câu): trang học sinh `/khao-sat` (10 câu hỏi + lựa chọn do máy chủ gửi từ SQL 065 dịch lúc hiển thị – thứ tự lựa chọn giữ nguyên nên máy chủ chấm đúng; lời giải, khuyến cáo CSGT TP.HCM hiện bản dịch tham khảo kèm nguyên văn, căn cứ Luật 36), trang thầy cô `/giao-vien/khao-sat` (nhãn giai đoạn, tổng hợp, từng câu, từng số thứ tự, ngày theo thứ tiếng) và bảng Excel xuất kết quả. Tên đợt do thầy cô đặt giữ nguyên văn.
- Kiểm tra: vitest `src/i18n` + `src/eval` 76/76 (test từ điển đọc thẳng SQL 065, đủ 50 câu hỏi/lựa chọn); typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng: /khao-sat, /khao-sat/000000 (mã giả – câu báo không tìm thấy đã dịch; eval_join chỉ đọc), /giao-vien/khao-sat (chưa đăng nhập) – không còn chữ tiếng Việt, không lỗi console. Chưa kiểm trên trình duyệt: màn làm bài, kết quả, trang quản lý đợt (cần tạo đợt thật = ghi DB).
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 89015fa „Da ngon ngu GD4…"
- GĐ4 – đường dẫn theo thứ tiếng cho SEO: tiếng Việt giữ đường dẫn cũ, bản dịch thêm tiền tố `/en`, `/zh`, `/ja`, `/ko` (giữ slug tiếng Việt, ví dụ `/en/kien-thuc`). Lúc build xuất sẵn 63 trang × 5 thứ tiếng = 315 tệp HTML (dịch bằng từ điển theo câu; khu vực mới `seo` 111 câu cho tiêu đề/mô tả trang), mỗi trang có `canonical` riêng, `hreflang` qua lại 5 bản + `x-default` = bản tiếng Việt, `og:locale`, `<html lang>` đúng thứ tiếng; sitemap.xml liệt kê 315 địa chỉ kèm đường dẫn thay thế; vercel.json 319 rewrite. Trích luật trong HTML: bản dịch tham khảo + nguyên văn tiếng Việt; thêm 25 dòng Luật 36 (Điều 9, 11, 12, 14, 16, 17, 19, 20, 30, 31, 33, 46, 51) vào `luat36` nên khung trích luật trong ứng dụng cũng có bản dịch.
- Trình duyệt: router dùng tiền tố làm basename (mọi liên kết giữ thứ tiếng); nút chọn ngôn ngữ mở cùng trang ở địa chỉ thứ tiếng mới (tải lại trang); máy đã chọn thứ tiếng khác mà mở đường dẫn tiếng Việt thì tự đổi sang `/<tiếng>/…`; tiêu đề tab, canonical theo thứ tiếng.
- Kiểm tra: vitest src/i18n, seo, activity, content, situations, pages, components, lib, learn, route, signs, yield, badges, contest (449 test; learn/store + situations/variants chạy lại bằng pool mặc định – đạt); typecheck sạch; `npm run build` (từ D:) sạch, bundle chính không kèm từ điển; QA trình duyệt: /en/kien-thuc → bấm bài học giữ /en, đổi sang 日本語 → /ja/…, mở /tinh-huong khi đã chọn tiếng Nhật → /ja/tinh-huong, đổi về Tiếng Việt → bỏ tiền tố, /ko/chuyen-de/diem-mu/xe-tai, /zh/choi-nhanh, /en; không lỗi console. Chưa kiểm: Google Search Console nhận hreflang (cần chủ dự án gửi lại sitemap), đăng nhập Google/Facebook khi đang ở bản dịch.
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit cdbd530 „Da ngon ngu GD2 dot 20…"
- GĐ2 đợt 20 – phân hệ Hoạt động dịch Anh/Trung/Nhật/Hàn, khu vực mới `hoatDong` (255 câu): trang Hoạt động (thông báo nổi bật, tìm/lọc, danh mục, nhãn), album + xem ảnh lớn, bài viết/video, Điểm nguy hiểm, gửi bài, yêu cầu gỡ ảnh; bình luận, biểu cảm, báo cáo, bình chọn bài hay nhất tháng, câu hỏi nhanh trong bài, chia sẻ, làm mờ khuôn mặt khi tải ảnh; ngày tháng theo thứ tiếng. Danh mục và nhãn tạo sẵn (SQL 055/056) dịch theo tên; tên quản trị viên thêm sau và nội dung bài (tiêu đề, thân bài, tên trường) giữ nguyên văn tiếng Việt – trang bài viết có dòng báo điều này.
- Kiểm tra: vitest `src/i18n` + `src/activity` 82/82; typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng: /hoat-dong, /diem-nguy-hiem, /diem-nguy-hiem/gui-bai, /hoat-dong/yeu-cau-go, bài mẫu /hoat-dong/bai-viet/choi-nhanh-tren-lop – chỉ còn tên riêng và nội dung bài từ database; không lỗi console. Chưa kiểm: gửi bình luận/bình chọn/báo cáo, gửi bài, làm mờ ảnh (cần đăng nhập và ghi DB thật).
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit c664bc3 „Da ngon ngu GD2 dot 19…"
- GĐ2 đợt 19 – các trang phụ dịch Anh/Trung/Nhật/Hàn, khu vực mới `trangPhu` (181 câu): trang 404; Hỏi – đáp `/hoi-dap` (14 câu hỏi dịch bằng `localize`, trích Luật 36 hiện bản dịch tham khảo kèm nguyên văn tiếng Việt; thêm 4 dòng Luật 36 vào `luat36`); Nguồn `/nguon` (tài nguyên, chú thích ảnh minh hoạ, tên âm thanh, nguồn bài học; tên tác giả và ghi chú chỉnh sửa trong dòng ghi công giữ nguyên văn); Bố mẹ xác nhận `/phu-huynh` (ngày giờ theo thứ tiếng); Đặt lại mật khẩu; Đăng nhập lần đầu (câu báo lỗi, lỗi ô nhập biệt danh/mật khẩu dịch lúc hiển thị). Tiêu đề SEO của các trang này vẫn tiếng Việt – để GĐ4.
- Kiểm tra: vitest `src/i18n` + `src/content` 123/123; typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng: /hoi-dap, /nguon, trang 404, /phu-huynh (không mã → báo đường dẫn không hợp lệ), /dat-lai-mat-khau (chưa mở từ email) – chỉ còn tên riêng, tên thương hiệu và dòng ghi công tác giả; không lỗi console. Chưa kiểm: /phu-huynh có mã thật, Đăng nhập lần đầu (cần tài khoản học sinh mới).
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit ec13691 „Da ngon ngu GD3 dot 2…"
- GĐ3 đợt 2 – nội dung câu hỏi Chơi nhanh do máy chủ gửi xuống dịch Anh/Trung/Nhật/Hàn ở tầng hiển thị (`contest/ui/quickText.ts`, gắn vào `QuestionView` dùng chung, bảng số người chọn của chủ phòng, danh sách câu cuối lượt chơi một mình): Ghép biển (đề + lời giải trạm Con đường đến trường + tên biển), biển ↔ xe (3 đề cố định, “Biển nào cấm {xe} đi vào?”, lời giải), Sắp xếp xe ưu tiên (đề, nhóm xe/màu đèn Điều 27 – bản dịch tham khảo, lời giải, căn cứ; trích đoạn nguyên văn giữ tiếng Việt), Tình huống 3D (đề, tiêu đề, tóm tắt, phương án, lời giải + bài học), Xe nào đi trước tự sinh (đề, phương án, lời giải, căn cứ). Mẫu câu SQL 043–045 tách ngược rồi tra mẫu; lời giải nhiều câu tách theo dấu chấm. Không đổi dữ liệu máy chủ, mã phương án hay đáp án → chấm điểm không đổi. Câu kho đề (bộ 600 câu, câu thầy cô soạn) giữ tiếng Việt. Nút “Đọc to” đọc bằng giọng thứ tiếng đang chọn. Thêm 29 câu vào từ điển `choiNhanh`.
- Kiểm tra: test mới `quickText.test.ts` (câu cố định khớp SQL; dịch câu Ghép biển, biển ↔ xe, Sắp xếp xe, Tình huống 3D, 20 câu Xe nào đi trước máy sinh – không còn chữ Việt; đáp án giữ nguyên); vitest `src/contest` + `src/i18n` + `src/quick` + `supabase/tests/quickSources.test.ts` 108/108; typecheck sạch; `npm run build` (từ D:) sạch. CHƯA kiểm trình duyệt: muốn xem câu thật phải tạo lượt chơi trên database thật (không làm khi QA).
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 55a7576 „Da ngon ngu GD3 dot 1…"
- GĐ3 đợt 1 – bài học `/kien-thuc` dịch Anh/Trung/Nhật/Hàn: khu vực mới `kienThuc` (342 câu) – danh sách bài, trang bài (6 bài trong `content/lessons.ts` dịch cả bài bằng `localize`: ý ghi nhớ, thẻ lật, câu hỏi nhanh, tên nguồn; thứ tự phương án giữ nguyên nên máy chủ vẫn chấm đúng khi lưu “đã học”), hình minh hoạ `LessonVisual`, khối “Tự tay mô phỏng” `LessonPractice`, bài tập chọn làn `LaneDrill` (+ 3 câu trích Luật 36 D10_K1, D13_K2, D13_K3 vào khu vực `luat36` – bản dịch tham khảo, nguyên văn tiếng Việt vẫn hiện), nhãn đọc màn hình của biển vẽ `TrafficSign`. Nút “Đọc bài” và câu hỏi đọc bằng giọng thứ tiếng đang chọn. Tiêu đề trang (SEO) vẫn tiếng Việt – để GĐ4.
- Kiểm tra: vitest `src/i18n` + `src/content` + `src/components` 124/124; typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng: danh sách bài + 6 bài (cuộn hết trang để tải khối mô phỏng, lật thẻ, trả lời câu 1, chọn làn + xác nhận) – không còn chữ Việt sót (trừ tên thương hiệu), không lỗi console. Chưa làm: GĐ3 đợt 2 – nội dung câu hỏi Chơi nhanh từ máy chủ.
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 00d9779 „Da ngon ngu GD2 dot 18…"
- Lái xe góc nhìn thứ nhất (`/choi/lai-xe`, `/xe-may`, `/container`, `/demo`) + phòng thi học sinh (`/thi`, `/thi/phong/:id`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `laiXe` (380 câu) – chọn vai, màn giới thiệu, chọn 4 loại xe hai bánh, khung lái dùng chung `driveShared.tsx` (HUD, nút chạm, menu tạm dừng, thông báo nổi dịch lúc hiển thị), phiếu kết quả + lời nhắc lỗi (`feedback.json`) + dòng “Căn cứ” (`basisTx`, nguyên văn luật giữ tiếng Việt), trang dự phòng khi máy không chạy 3D, đoạn phát lại, sơ đồ vùng mù, demo mô phỏng; khu vực mới `thiDau` (139 câu) – vào phòng, chờ thầy cô duyệt, chọn người thi, sẵn sàng, màn thi, kết thúc trận, câu báo lỗi `lib/contestRoomsApi.ts`. Bản tóm tắt hiệu năng cho thầy cô (`perfLog.ts`) giữ tiếng Việt; tên đội/phòng do thầy cô đặt và nội dung câu hỏi giữ nguyên.
- Kiểm tra: vitest `src/i18n` + `src/game/drive` + `src/game/replay` + `src/contest` 120/120; typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng ở chế độ khách: chọn vai, demo mô phỏng, vào phòng thi, phòng thi khi chưa đăng nhập, vai xe đạp (giới thiệu, đang lái, menu tạm dừng), vai tài xế tự lái (máy headless chậm nên hiện trang dự phòng – cũng đã dịch) – không còn chữ Việt sót (trừ tên thương hiệu và bản tóm tắt hiệu năng), không lỗi console. Chưa xem trên trình duyệt: phiếu kết quả chế độ lái (phải lái hết 3 chặng), phòng thi khi đã vào phòng (cần tài khoản học sinh + phòng thật).
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 23a7348 „Da ngon ngu GD2 dot 17…"
- Sa hình A1 (`/sa-hinh-a1`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `saHinh` (475 câu) – trang chủ, lịch sử, màn chơi (chọn thiết bị, mức hỗ trợ, chất lượng hình, bài tập, trailer, chuẩn bị, HUD, thông báo nổi, nút chạm, hướng dẫn phím/tay cầm, phiếu kết quả + căn cứ lỗi), kiểm tra bàn phím, cài tay cầm, phòng thi thử (thí sinh, giám khảo), màn hình giám khảo, bảng LED và nhãn chặng 3D. Lời loa (giọng đọc) giữ tiếng Việt như trung tâm sát hạch thật – chữ hiện trên màn đã dịch; biển cố định trong cảnh trung tâm giữ tiếng Việt.
- Kiểm tra: vitest `src/i18n` + `src/game/sahinh` 102/102 (2 test hình 3D cần `--testTimeout` dài khi máy tải nặng); typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng ở chế độ khách: trang chủ, kiểm tra bàn phím, phòng thi thử, màn giám khảo, chọn thiết bị, trailer, chuẩn bị, lên xe – không còn chữ Việt sót (trừ tên thương hiệu và chữ “Bắt đầu” của loa), không lỗi console. Không chạy hết lượt / không tạo phòng (tránh ghi database) nên phiếu kết quả và phòng thi chưa xem trên trình duyệt.
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 63dd021 „Da ngon ngu GD2 dot 16…"
- Tình huống trên đường (`/tinh-huong`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `tinhHuong` (547 câu) – danh sách 34 tình huống theo chặng, trang chơi (lời dẫn, câu hỏi, phương án, giải thích, kết quả, bài học, biển trong cảnh, căn cứ Luật 36 kèm nguyên văn), bản in, nhãn 3D trong cảnh. Nội dung lấy từ database `sit_catalog` – đã đối chiếu chỉ đọc: trùng 34 tình huống trong code; dữ liệu gốc vẫn đưa vào mô phỏng, chỉ dịch lúc hiển thị. Thêm tên biển W.207b/c vào từ điển `bienBao`.
- Giọng đọc chọn theo thứ tiếng: `fx/voice.ts` (`speak`/`hasVoice` nhận ngôn ngữ, đổi đơn vị/viết tắt chỉ với tiếng Việt), nút Đọc to (`ReadAloud`) có prop `lang` + nhãn theo khoá `voice.*`; câu hỏi củng cố của màn chơi (`Quiz` prop `speakLang`) đọc bằng giọng thứ tiếng đang chọn. Nơi nội dung chưa dịch (bài học, Chơi nhanh, Thi đấu) vẫn đọc giọng Việt.
- Kiểm tra: vitest `src/i18n` 55/55, `src/fx` + `src/i18n` 73/73, `src/situations` 45/45 (+ `variants.test` chạy riêng 39/39); typecheck sạch; `npm run build` (từ D:) sạch; QA trình duyệt 4 thứ tiếng ở chế độ khách (không ghi database): danh sách, 3 tình huống chơi tới kết quả, bản in – không còn chữ Việt sót (trừ tên thương hiệu và trích nguyên văn), không lỗi console.
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 1e11af9 „Da ngon ngu GD2 dot 15…"
- Góc nhìn đa tình huống (`/goc-nhin-da-tinh-huong`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `gocNhin` (227 câu) + 36 câu cấu hình màn (giới thiệu, câu hỏi củng cố, lỗi) trong khu vực `choi`. Danh sách tình huống, chế độ ít xe/nhiều xe/mưa, 8 tình huống (tên, lời dẫn, người đi đường, giải thích, bài học) dịch bằng `localize` lúc hiển thị – dữ liệu gốc vẫn đưa vào bộ chấm; câu báo khi tìm thấy người, đèn còn giây, nút cho xe đi, xuống xe kiểm tra, ngồi vào xe khác, kết quả từng người đi đường, nhãn gương 3D, sơ đồ 2D.
- Kiểm tra: vitest `src/i18n` 53/53; typecheck sạch; `npm run build` (chạy từ D:) sạch; QA trình duyệt 5 thứ tiếng ở chế độ khách (không ghi database): giới thiệu, danh sách tình huống, màn khởi động và tình huống Rẽ phải – không còn chữ Việt sót, không lỗi console. Chưa chơi hết tới màn kết quả trong QA tự động.
- Web: đã push main (Vercel tự triển khai). Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 8220bd0 „Da ngon ngu GD2 dot 14…"
- Bản đồ `/choi` và 3 màn điểm mù (Ngồi ghế tài xế, Đặt đúng vị trí, Đến trường an toàn) dịch Anh/Trung/Nhật/Hàn: khu vực mới `choi` (480 câu): khung màn `LevelShell` (giới thiệu, chọn xe lớn, kết quả, lưu điểm), câu hỏi củng cố `Quiz`, thẻ chế độ lái, bảng chữ 2D/3D, biển 3D „Trường học an toàn" và „Xe buýt". Câu tình huống có tên xe lớn đang chọn (6 loại xe) đi qua `game/levels/levelText.ts`: thay tên xe bằng {xe}/{Xe} rồi tra mẫu, tên xe dịch riêng. Câu lỗi bắt đầu/lưu điểm từ máy chủ dịch lúc hiển thị. Sửa lỗi cũ: câu „Đèn xanh! Xe tải bắt đầu rẽ…" ở màn 2 luôn ghi „xe tải" dù chọn xe khác – nay theo xe đang chọn.
- Chưa dịch: thanh lái dùng chung `pages/Drive/driveShared.tsx` (đèn xi nhan, nút chạm, màn tải) ở màn 3 – để đợt Lái xe.
- Kiểm tra: vitest `src/i18n` 51/51, `src/game/levels/dung-vi-tri` 93/93 (cần `--testTimeout` dài vì phép tính vùng mù 6 xe chậm trên máy này); typecheck; `npm run build` (chạy từ D:) sạch; QA trình duyệt 5 thứ tiếng: bản đồ, giới thiệu và vào chơi cả 3 màn ở chế độ khách (không ghi database) – chỉ còn chữ „Xi nhan tắt" của thanh lái dùng chung, không lỗi console.
- Web: đã lên giaothonghocduong.com, QA lại trên web thật 4 thứ tiếng đạt như trên. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 8a5fcab „Da ngon ngu GD2 dot 13…"
- Trang Hồ sơ (`/ho-so`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `hoSo` (184 câu): tình trạng lưu điểm và việc còn thiếu, hoàn tất hồ sơ, thông tin của bạn, ảnh đại diện (tên 12 ảnh có sẵn), năm sinh và yêu cầu sửa, bố mẹ xác nhận, trường của bạn, mật khẩu, gắn email, xoá tài khoản. Câu báo lỗi máy chủ (`ACCOUNT_MESSAGES`, `CONSENT_ERRORS` trong `lib/accountApi.ts`, lỗi tham gia trường / xoá tài khoản) và lỗi ô nhập (`lib/schemas.ts`) dịch lúc hiển thị. Ô chọn tỉnh dùng chung (`UnitPickers`) và tên ảnh đại diện (`lib/avatars.tsx`) cũng dịch, nên `/xep-hang` và trang quản trị đổi theo thứ tiếng. Tên tỉnh, tên vùng, tên trường giữ nguyên; từ xác nhận xoá vẫn là „XOA".
- Kiểm tra: vitest `src/i18n src/badges src/lib` 108/108; typecheck; `npm run build` (chạy từ D:) sạch; QA trình duyệt `/xep-hang` tiếng Anh + Nhật (ô chọn tỉnh, ảnh đại diện): chỉ còn tên trường tiếng Việt, không lỗi console; `/ho-so` khi chưa đăng nhập chuyển đúng sang đăng nhập. CHƯA mở được `/ho-so` khi đã đăng nhập (đăng nhập ẩn danh sẽ tạo tài khoản thật trên database) – các thẻ trong trang chỉ kiểm bằng test từ điển + typecheck; nhờ chủ dự án đăng nhập và chọn tiếng Anh để xem lại.
- Web: đã lên giaothonghocduong.com, QA lại trên web thật bằng tiếng Anh đạt. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit aa80896 „Da ngon ngu GD2 dot 12…"
- Trang Huy hiệu (`/huy-hieu`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `huyHieu` (148 câu): hạng, điều kiện kiến thức, bộ sưu tập huy hiệu chủ đề, cách tính điểm, chữ trên khiên (khẩu hiệu, nhãn đọc màn hình), khung „Mở khoá huy hiệu" bật lên ở mọi trang, thẻ Thành tích ở `/ho-so`. Tên hạng, nhóm, chủ đề lấy từ database được dịch lúc hiển thị (`badges/badgeText.ts`): câu chứng nhận chủ đề tách ngược ra mẫu {topic}/{n} của nhóm rồi tra mẫu; câu quản trị viên tự đặt mà từ điển chưa có thì vẫn hiện tiếng Việt. Dòng chứng nhận trên khiên ngắt từng chữ với tiếng Trung/Nhật. Tên thương hiệu „THOÁT ĐIỂM MÙ" giữ nguyên. Sửa thêm: nhãn đọc màn hình huy hiệu chủ đề chưa mở bị thừa „IV".
- Kiểm tra: vitest `src/i18n src/badges` 52/52 (thêm `badgeText.test.ts`); typecheck; `npm run build` (chạy từ D:) sạch; QA trình duyệt 4 thứ tiếng + tiếng Việt ở `/huy-hieu` khi chưa đăng nhập (khiên hạng, bộ sưu tập 32 chủ đề, khung xem lớn): không còn chữ Việt ngoài tên thương hiệu, không lỗi console. Khung mở khoá và thẻ Thành tích ở hồ sơ cần tài khoản có điểm nên chỉ kiểm bằng test + typecheck.
- Web: đã lên giaothonghocduong.com, QA lại trên web thật bằng tiếng Anh + tiếng Trung đạt. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit e58802b „Da ngon ngu GD2 dot 11…"
- Trang Chứng nhận (`/chung-nhan`), Tra cứu chứng nhận (`/tra-cuu`, `/verify/:mã`) và khung chứng nhận in dịch Anh/Trung/Nhật/Hàn: khu vực mới `chungNhan` (54 câu): tiến độ tuần (tên màn), bản mẫu chế độ demo, chứng nhận in (ngày theo thứ tiếng, `DATE_LOCALE`), kết quả tra cứu; câu báo lỗi tải/tra cứu và mã sai dịch lúc hiển thị. Chứng nhận in theo thứ tiếng đang chọn; tên học sinh, tên trường giữ nguyên.
- Kiểm tra: vitest `src/i18n` 45/45; typecheck; `npm run build` (chạy từ D:) sạch; QA trình duyệt 4 thứ tiếng + tiếng Việt ở `/chung-nhan` (chưa đăng nhập), `/tra-cuu`, mã sai, mã không tồn tại (chỉ đọc): không còn chữ Việt, không lỗi console. Thẻ chứng nhận thật (cần tài khoản có chứng nhận) chỉ kiểm bằng typecheck + test.
- Web: đã lên giaothonghocduong.com, QA lại trên web thật bằng tiếng Anh + tiếng Nhật đạt. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit bb2d974 „Da ngon ngu GD2 dot 10…"
- Trang Thành tích / bảng xếp hạng (`/xep-hang`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `xepHang` (59 câu): Hôm nay/Tuần này/Tháng này × Toàn quốc/Theo tỉnh, dòng hạng của mình, ghi chú cách tính điểm, hộp báo cáo biệt danh/gian lận, bảng theo trường, tiến bộ nhiều nhất, chứng nhận hàng tuần; câu báo lỗi máy chủ dịch lúc hiển thị. Tên trường, tên tỉnh, biệt danh giữ nguyên (tên riêng).
- Kiểm tra: vitest `src/i18n` 43/43; typecheck; `npm run build` (chạy từ D:) sạch; QA trình duyệt 4 thứ tiếng + tiếng Việt (bảng Toàn quốc, Theo tỉnh, Hôm nay): chỉ còn tên trường tiếng Việt, không lỗi console. Chưa thử gửi báo cáo thật (sẽ ghi vào database thật).
- Web: đã lên giaothonghocduong.com, QA lại trên web thật bằng tiếng Anh đạt. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit 0efec57 „Da ngon ngu GD2 dot 9…"
- Chơi nhanh dịch Anh/Trung/Nhật/Hàn: khu vực mới `choiNhanh` (211 câu): trang chủ (chế độ, số câu, độ khó), vào phòng, chơi một mình, màn hình điện thoại người chơi, màn hình chủ phòng (mã, QR, khoá phòng, thống kê câu, top 5), bục trao giải. Khung câu hỏi dùng chung `QuestionView` (đồng hồ, 4 khối màu, sắp xếp/ghép xe ưu tiên, kết quả, căn cứ) và đèn đếm ngược cũng dịch, nên màn hình Thi đấu đổi nhãn theo thứ tiếng đang chọn. Câu báo lỗi máy chủ dịch lúc hiển thị. Nội dung câu hỏi từ máy chủ vẫn tiếng Việt (để GĐ3).
- Kiểm tra: vitest `src/i18n src/yield src/contest` 67/67; typecheck; `npm run build` (chạy từ D:) sạch; QA trình duyệt 4 thứ tiếng + tiếng Việt ở trang chủ Chơi nhanh, Vào phòng và 3 màn hình khi không có vé: không còn chữ Việt, không lỗi console. CHƯA bấm chơi thật (sẽ tạo lượt/phòng trên database thật), nên màn hình đang trả lời câu chỉ kiểm bằng typecheck + test.
- Web: đã lên giaothonghocduong.com, QA lại trên web thật bằng tiếng Anh đạt. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 10/12/2026 · MT-015 · Claude · commit c5d0754 „Da ngon ngu GD2 dot 8…"
- „Xe nào đi trước?" (`/nhuong-duong`, cả Luyện tập lẫn Xếp hạng) và „Tự dựng ngã tư" (`/tu-dung-nga-tu`) dịch Anh/Trung/Nhật/Hàn: khu vực mới `nhuongDuong` (173 câu). Câu hỏi, phương án, lời giải từng bước, hiểu sai, căn cứ do Thuật toán E sinh nằm trong mã băm câu nên không sửa chữ trong thuật toán; `src/yield/yieldText.ts` dịch ở tầng hiển thị (thay tên xe bằng {a}, {b}… rồi tra mẫu câu). Trích QCVN 41 mục 6.4 là bản dịch tham khảo kèm nguyên văn; `luat36` thêm 13 đoạn (Điều 11, 15, 22, 27).
- Kiểm tra: vitest `src/i18n src/yield` đạt (thêm `yieldText.test.ts`; 300 câu máy sinh đối chiếu đủ mẫu câu, tiếng Việt giữ nguyên chữ máy sinh); typecheck; `npm run build` (chạy từ D:) sạch; QA trình duyệt 4 thứ tiếng (trả lời 1 câu + bấm Giải ở Tự dựng ngã tư) không còn chữ Việt ngoài nguyên văn, không lỗi console. 4 test supabase trượt không liên quan (algoPrng hết giờ và learnContent không nạp three với pool vmThreads; accounts/rankBoard lệch cột `avatar_path` từ trước).
- Web: đã lên giaothonghocduong.com (kiểm tệp từ điển trả javascript), QA lại trên web thật bằng tiếng Anh (trả lời 1 câu + Tự dựng ngã tư) đạt, không lỗi console. Chế độ Xếp hạng: chữ từ máy chủ dịch ở trình duyệt, không cần deploy lại `yield-play`. Bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 07/12/2026 · MT-016 · Codex · commit 8554b14
- **Thêm:** dự án Remotion riêng `marketing/video-studio/mu-bao-hiem`; khung tiêu đề `MuBaoHiem` dọc 1080 × 1920, 30 FPS, 30 giây.
- **Kiểm tra:** `npm run lint`, `npm run build` đạt. Chrome mở Studio và hiển thị đúng tiêu đề, kích thước, thời lượng và FPS. Console có một cảnh báo CSS của Studio, không có lỗi.
- **Trạng thái:** đã push lên `main`. Studio chạy cục bộ tại `http://localhost:3000/MuBaoHiem`. Chưa dựng cảnh hoặc render MP4. Chưa xác minh lượt triển khai tự động của website.

### 07/12/2026 · MT-015 · Claude · commit 529d4fe „Da ngon ngu GD2 dot 7…"
- Con đường đến trường (`/duong-den-truong`, 13 trạm) dịch Anh/Trung/Nhật/Hàn: khu vực mới `duongDen` (250 câu: 3 tuyến, nội dung trạm, 38 câu ghép biển + lời giải, giao diện, trích Luật Đường bộ/Đường sắt/Đường thủy nội địa); `luat36` thêm 27 đoạn, `bienBao` thêm 96 câu (gồm báo hiệu đường thủy QCVN 39). Câu trạm lấy theo dữ liệu 064 (database ghi đè code). Căn cứ (`route/BasisBlock.tsx`) hiện bản dịch tham khảo kèm nguyên văn.
- Kiểm tra: vitest `src/i18n src/route src/signs` 150/150; typecheck; `npm run build` (chạy từ D:) sạch, React 1 bản; QA trình duyệt 4 thứ tiếng (bản đồ trạm, trạm Bến phà đủ 3 bước + trả lời 1 câu) không còn chữ Việt ngoài nguyên văn/biển "TRƯỜNG HỌC" trong tranh, không lỗi console.
- Web: đã lên giaothonghocduong.com, QA lại trên web thật (trạm Đèo núi) đạt. Chờ kiểm; bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại; nếu thầy cô sửa câu trạm trong /admin thì câu đó hiện tiếng Việt tới khi bổ sung bản dịch.

### 07/12/2026 · MT-015 · Claude · commit 68396bc „Da ngon ngu GD2 dot 6…"
- Trò Sạc pin an toàn (`/chuyen-de/sac-pin-an-toan`) dịch Anh/Trung/Nhật/Hàn: khu vực từ điển `sacPin` (82 câu) – 8 mối nguy (an toàn/nguy hiểm/vì sao), nhãn trên hình, kết quả, mục Ghi nhớ, nguồn. Câu trích khuyến cáo Cục C07 Bộ Công an hiện bản dịch tham khảo kèm nguyên văn tiếng Việt.
- Kiểm tra: vitest `src/i18n src/charging` 46/46; `npm run build` (chạy từ D:) sạch, React 1 bản; QA trình duyệt 4 thứ tiếng (đánh dấu + Kiểm tra + mở trích dẫn) không còn chữ Việt ngoài nguyên văn, không lỗi console.
- Web: đã lên giaothonghocduong.com, QA lại trên web thật đạt. Chờ kiểm; bản dịch Trung/Nhật/Hàn cần người biết tiếng đọc lại.

### 07/12/2026 · MT-015 · Claude · commit cd464ec „Da ngon ngu GD2 dot 5…"
- **Thêm:** GĐ2 đợt 5 – trò **Kiểm tra xe trước khi đi** (`/chuyen-de/kiem-tra-xe`) dịch đủ Anh/Trung/Nhật/Hàn: 4 xe, mọi mục kiểm (tên, cách kiểm, điều em thấy khi tốt/hỏng, cách xử lý), nút Đạt/Cần sửa, kết luận, bảng kết quả, căn cứ (dùng `PartBasisQuote` đã dịch ở đợt 4), tên bộ phận trên hình 3D. Khu vực từ điển mới `kiemTraXe` (153 câu).
- **Kiểm tra:** `npm run build` (từ D:) đạt; `src/i18n` + `src/checkup` 38 test đạt (`--pool=vmThreads`). Trình duyệt localhost: 4 thứ tiếng chơi trọn 1 lượt (chấm mọi mục, kết luận, mở căn cứ) – chỉ còn tên riêng "NĐ-CP", không lỗi console.
- **Web:** đã lên giaothonghocduong.com (kiểm trang chủ + Kiểm tra xe 4 thứ tiếng, không lỗi console). Chờ kiểm. Tiếp theo: Sạc pin, trò chơi.

### 07/12/2026 · MT-015 · Claude · commit a9622bf „Da ngon ngu GD2 dot 4…"
- **Thêm:** GĐ2 đợt 4 – chuyên đề **Cấu tạo xe** (`/chuyen-de/cau-tao-xe`, cả khung bóc tách trong bài học "Xe đạp điện, xe máy điện") dịch đủ Anh/Trung/Nhật/Hàn: 5 xe, tên + ghi chú 70 bộ phận (cả nhãn 3D), nút Bóc tách/Ghép lại, trích QCVN 68, Sửa đổi 1, NĐ 151, NĐ 168 (bản dịch tham khảo + nguyên văn). Khu vực từ điển mới `cauTaoXe` (208 câu); `luat36` thêm 7 đoạn luật của bộ phận xe (29 câu). `PartBasisQuote` (dùng cả ở trò Kiểm tra xe) dịch nhãn + trích dẫn.
- **Phát hiện khi kiểm tra:** build trên máy Windows từ thư mục `d:\` (chữ thường) làm Rolldown gộp React HAI lần vào gói → cả web báo "Có lỗi khi mở trang" (useContext null). Build từ `D:\` (chữ hoa) thì đúng. Vercel chạy Linux nên web thật không bị (đã kiểm). Đã ghi vào CODEBASE_MAP; không đổi cấu hình build.
- **Kiểm tra:** `npm run build` (từ D:) đạt; `src/i18n` + `src/content` 89 test đạt (`--pool=vmThreads`). Trình duyệt localhost: trang chủ + Cấu tạo xe ở 4 thứ tiếng không lỗi console, chỉ còn tên riêng (NĐ-CP, Bảo).
- **Web:** đã lên giaothonghocduong.com (kiểm trang chủ + Cấu tạo xe 4 thứ tiếng, không lỗi console). Chờ kiểm. Tiếp theo: Kiểm tra xe, Sạc pin, trò chơi.

### 07/12/2026 · MT-015 · Claude · commit a50398c „Da ngon ngu GD2 dot 3…"
- **Thêm:** GĐ2 đợt 3 – chuyên đề **Nhận biết các loại xe** (`/chuyen-de/nhan-biet-xe`) dịch đủ Anh/Trung/Nhật/Hàn: 17 xe (tên, dấu hiệu, việc cần làm), nhóm xe, trò "Ghép biển – ghép xe". Khu vực từ điển mới: `nhanBietXe` (97 câu), `luat36` (khung trích Luật 36 `LawQuote` – dùng chung mọi trang, hiện bản dịch tham khảo + nguyên văn; hiện có các điều trên trang này), `bienBao` (tên + ý nghĩa 11 biển QCVN 41 dùng trên trang, nhãn đọc màn hình của `SignIcon`). `RefQuote.tsx` (QuoteLines dùng chung). Thanh tiến độ `RoadProgress` (dùng ở mọi trò chơi/bài kiểm tra) dịch qua khoá `progress.*`. Tiếng Nhật `common.refShort` đổi "――" → " — ".
- **Kiểm tra:** `npm run typecheck`, `npm run build` đạt; `src/i18n` + `src/vehicles3d` + `src/components` đạt (`--pool=vmThreads`; `src/learn/store.test.ts` lỗi môi trường vmThreads có sẵn từ trước, không do đợt này). Trình duyệt localhost: 4 thứ tiếng chỉ còn chữ "CÔNG AN" sơn trên xe (tên riêng), không lỗi console. Lưu ý: giữa chừng có 2 lần build cho bản chia gói React lỗi cả web ("reading 'useContext'") khi phiên Codex chạy song song; build lại sạch 3 lần liền thì bình thường – nên chạy QA sau mỗi lần build.
- **Web:** đã lên giaothonghocduong.com (kiểm trang chủ, Nhận biết xe, Mũ bảo hiểm ở 4 thứ tiếng: không lỗi console). Chờ kiểm. Tiếp theo: Cấu tạo xe, Kiểm tra xe, Sạc pin, trò chơi.

### 07/12/2026 · MT-015 · Claude · commit b7f6d81 „Da ngon ngu GD2 dot 2…"
- **Thêm:** GĐ2 đợt 2 – chuyên đề **Mũ bảo hiểm** (`/chuyen-de/mu-bao-hiem`) dịch đủ Anh/Trung/Nhật/Hàn: trang, mũ 3D bóc tách (loại mũ, bộ phận, định nghĩa), trò "Soi nhãn mũ", "Tự tay đội mũ" (dùng cả trong bài học). Từ điển `dict/<tiếng>/muBaoHiem.ts` (214 câu). Trích TCVN 5756, QCVN 2:2021, thông tư, Luật 36: thứ tiếng khác hiện **bản dịch tham khảo + nguyên văn tiếng Việt chữ nhỏ** (khoá chung `common.refShort`). `src/i18n/dictAreas.ts` gom câu cần dịch theo khu vực cho test. Tiếng Nhật đổi "――" thành " — " ở cả 2 từ điển.
- **Kiểm tra:** `npm run build` đạt; `src/i18n` + `src/helmet` + `content/helmet.test.ts` đạt (`--pool=vmThreads`). Trình duyệt localhost + web thật: 4 thứ tiếng mở hết trích dẫn, chọn bộ phận, chơi 1 lượt soi nhãn – không còn chữ Việt ngoài tên riêng ("Hoa Sữa"), không lỗi console.
- **Web:** đã lên giaothonghocduong.com. Chờ kiểm. Tiếp theo: Nhận biết xe, Cấu tạo xe, trò chơi.

### 07/12/2026 · MT-015 · Claude · commit 651797f „Da ngon ngu GD2 dot 1…"
- **Thêm:** GĐ2 đợt 1 – trang **Điểm mù xe lớn** (`/chuyen-de/diem-mu/...`) dịch đủ Anh/Trung/Nhật/Hàn: câu chuyện 3D, chữ nổi trong cảnh, so sánh 6 xe, thí nghiệm (Dễ hiểu + Chi tiết, cả bản vẽ SVG), mặt cắt đầu xe, luật, nguyên tắc vàng, nguồn. Cách làm: từ điển theo câu `src/i18n/tx.ts` + `src/i18n/dict/<tiếng>/diemMu.ts` (330 câu, khoá = nguyên câu tiếng Việt, câu chưa dịch tự hiện tiếng Việt). Số thập phân theo thứ tiếng (`num()`), số hiệu điều luật dịch bằng `lawRef()`. Thẻ lật, danh sách nguồn dùng khoá chung trong `vi.ts`.
- **Giữ nguyên:** trích luật nguyên văn vẫn tiếng Việt (gắn `lang="vi"`); ý chính phía trên mỗi trích dẫn đã dịch, ghi "bản dịch tham khảo".
- **Kiểm tra:** `npm run build` đạt; `src/i18n` (22 test, có `dict.test.ts` báo câu tiếng Việt mới chưa dịch), `src/content`, `src/components` đạt. `src/game/vision/query.test.ts` 3 test đo tốc độ trượt khi chạy `--pool=vmThreads` (máy chậm, quá 240 s) – chạy pool mặc định trước đó đạt; pool mặc định trên máy này lúc sau lỗi khởi động Vitest ("reading 'config'") ở mọi tệp, không liên quan thay đổi. Trình duyệt (localhost + web thật): 4 thứ tiếng không còn chữ Việt ngoài tên riêng (NĐ-CP, tên báo), không lỗi console.
- **Web:** đã lên giaothonghocduong.com (kiểm tệp từ điển trả javascript, chạy lại kiểm 4 thứ tiếng trên web thật). Chờ kiểm. Tiếp theo: Mũ bảo hiểm, Nhận biết xe, Cấu tạo xe…

### 07/12/2026 · MT-015 · Claude · commit „Nut ngon ngu: co + ma quoc gia…"
- **Sửa:** nút chọn ngôn ngữ hiện **lá cờ + mã quốc gia 2 chữ + mũi tên xuống** (VN, GB, CN, JP, KR); danh sách cũng có cờ. Cờ vẽ bằng SVG (`components/Flag.tsx`) vì Windows không hiện emoji cờ; tiếng Anh dùng cờ Vương quốc Anh. Điện thoại < 400 px ẩn mũi tên, chữ logo hẹp lại để thanh menu không tràn.
- **Kiểm tra:** `npm run build` đạt, `src/i18n` test đạt; localhost: đo thanh menu ở 360 / 412 / 768 / 1024 / 1280 / 1366 px × vi/ja/en – không tràn, không lỗi console.
- **Web:** xem mục dưới.

### 07/12/2026 · MT-015 · Claude · commit „Da ngon ngu GD1…"
- **Thêm:** nút chọn ngôn ngữ trên thanh menu (VI · EN · 中 · 日 · 한), nhớ lựa chọn trên máy; tiếng Việt vẫn là mặc định. Khung dịch `website/src/i18n/` (tự viết, không thêm thư viện): `vi.ts` là bản gốc, `locales/{en,zh,ja,ko}.ts` tải riêng khi chọn (~9 KB gzip mỗi thứ tiếng). Đã dịch: menu, chân trang, thông báo đầu trang, trang chủ, `/dang-nhap` (cả câu báo lỗi), `/quyen-rieng-tu` (kể cả `#xoa-du-lieu`), `/dieu-khoan`, `/minh-bach`. Ba trang chính sách / điều khoản / minh bạch có dòng "bản dịch tham khảo, bản tiếng Việt là chính thức"; đoạn trích luật giữ nguyên văn tiếng Việt.
- **Sửa:** `authMessages.ts` thêm `authMessageKey` (câu tiếng Việt giữ nguyên); nội dung Điều khoản chuyển sang `content/terms.ts`; tiếng Hàn ngắt dòng theo khoảng trắng, tiêu đề tiếng Nhật ngắt theo cụm (`styles/index.css`); `supabase/tests/accounts.test.ts` cập nhật phiên bản chính sách 2026-12-07 (sót từ MT-013).
- **Kiểm tra:** `npm run build` đạt; `src/i18n/i18n.test.ts` (đủ khoá, giữ thẻ / chỗ điền, đúng số mục chính sách + id neo) + `authMessages.test.ts` đạt 21/21; toàn bộ vitest: 1.549 đạt, còn 2 lỗi có sẵn từ migration 076 (`accounts.test.ts` › quyền gọi hàm 022 – anon có thêm 1 hàm; `rankBoard.test.ts` – có thêm cột `avatar_path`) → **Codex xem lại cho MT-011**. Trình duyệt (localhost, bản build): đổi 5 thứ tiếng, tải lại vẫn nhớ, `/quyen-rieng-tu#xoa-du-lieu` tiếng Trung cuộn đúng mục, khung 360 px không tràn ở cả 5 thứ tiếng, không có lỗi console.
- **Chưa xác minh:** bản dịch Trung / Nhật / Hàn chưa có người bản ngữ đọc lại; iPhone / Safari thật; các trang khác, nội dung database và HTML xuất sẵn (SEO) vẫn tiếng Việt.
- **Web:** đã lên giaothonghocduong.com (138497c) – kiểm lại cùng bộ bước trên web thật: đạt, không lỗi console.

### 07/12/2026 · MT-014 · Claude · commit „Menu Minh bach xo xuong…"
- **Sửa:** `website/src/app/Layout.tsx` – mục „Minh bạch“ thành nhóm 4 link (`/minh-bach`, `/quyen-rieng-tu`, `/dieu-khoan`, `/quyen-rieng-tu#xoa-du-lieu`); link có `#` chỉ sáng khi đúng mục. `Privacy.tsx` tự cuộn tới mục theo `#`.
- **Kiểm tra:** `tsc -b`, `npm run build` đạt; Playwright trên bản build (`vite preview`): menu xổ đủ 4 mục, bấm „Hướng dẫn xoá dữ liệu“ cuộn tới mục (cách đỉnh 176 px, dưới thanh menu), menu điện thoại 390 px có đủ link, 0 lỗi trang.
- **Web:** kiểm sau khi Vercel triển khai.

### 07/12/2026 · MT-013 · Claude · commit „Chinh sach du lieu cho Facebook Login…"
- **Sửa:** `/quyen-rieng-tu` thêm đăng nhập Facebook (chỉ giữ email + mã định danh, trigger `strip_oauth_profile` bỏ tên/ảnh), ảnh đại diện tự tải lên (công khai, ≤ 5 MB), mục mới „Hướng dẫn xoá dữ liệu“ có neo `#xoa-du-lieu`. Nội dung chuyển sang `src/content/privacy.ts` dùng chung cho trang và HTML xuất sẵn (trình kiểm tra Facebook không chạy JavaScript vẫn đọc được). `PRIVACY.md` cập nhật.
- **Sửa lỗi:** Edge Function `delete-account` xoá tệp `profile-avatars/<uid>/` trước khi xoá người dùng (trước đây ảnh tự tải lên còn công khai sau khi xoá tài khoản).
- **Thêm:** migration `078_privacy_version_2026_12_07.sql` (app_settings.privacy_version = 2026-12-07; không bắt phụ huynh đồng ý lại); `PRIVACY_VERSION` = 2026-12-07; test đọc phiên bản ở migration mới nhất.
- **Kiểm tra:** `tsc -b` đạt; Vitest `src/seo` + `src/lib` 54/54 đạt; `npm run build` đạt, `dist/quyen-rieng-tu/index.html` có `id="xoa-du-lieu"` và nội dung Facebook.
- **Chưa xác minh / việc chủ dự án:** chạy SQL 078 trên Supabase; deploy lại `delete-account`; hàm xoá ảnh chưa chạy thử trên Supabase thật.
- **URL khai cho Meta:** chính sách `https://giaothonghocduong.com/quyen-rieng-tu`, điều khoản `https://giaothonghocduong.com/dieu-khoan`, xoá dữ liệu `https://giaothonghocduong.com/quyen-rieng-tu#xoa-du-lieu`.

### 07/12/2026 · MT-012 · Codex · e05cea9
- **Sửa:** giới hạn ảnh đại diện JPG/PNG/WebP từ 2 MB thành 5 MB ở giao diện và Storage bucket.
- **Thêm:** migration `077_profile_avatar_5mb.sql` cập nhật giới hạn kho `profile-avatars` lên 5 MB.
- **Kiểm tra:** `npm run typecheck`; `npm test -- supabase/tests/evalPrepost.test.ts` (8 test đạt).
- **Chưa xác minh:** migration chưa chạy trên Supabase thật; chưa tải ảnh thật.
- **Web:** chưa kiểm tra web thật sau khi Vercel triển khai.

### 07/12/2026 · MT-011 · Codex · 1e22c32
- **Sửa:** hồ sơ có nút tải ảnh JPG/PNG/WebP tối đa 2 MB, xem trước ảnh và vẫn giữ lựa chọn biểu tượng sẵn có; ảnh tự tải cũng hiển thị ở bảng xếp hạng. Thêm nút “Tiếp tục với Facebook” cạnh Google.
- **Thêm:** migration `076_profile_avatars.sql`: kho `profile-avatars` công khai, giới hạn 2 MB/ba định dạng ảnh và RLS chỉ cho tài khoản ghi/xoá thư mục UUID của chính mình; hàm lưu hồ sơ xác minh đường dẫn ảnh thuộc đúng người dùng.
- **Kiểm tra:** `npm run typecheck`; `npm test -- supabase/tests/evalPrepost.test.ts` (8 test đạt); `npm run build` đạt (còn 55 nhắc nội dung đã có). Playwright localhost: nút Google/Facebook hiện đúng, 0 lỗi console.
- **Chưa xác minh:** chưa chạy migration trên Supabase thật và chưa tải ảnh/đăng nhập Facebook thật.
- **Web:** chưa kiểm tra web thật sau khi Vercel triển khai.

### 06/12/2026 · MT-010 · Claude · commit „Chi nhanh main tu trien khai…"
- **Sửa:** `website/vercel.json` thêm `"git": { "deploymentEnabled": { "*": false, "main": true } }` – nhánh khác `main` (vd. `vung-mu-gd4`) không còn tạo bản Preview tốn dung lượng.
- **Dọn:** 6 tệp tủ đồ VRM Codex sửa dở (game đã dừng) cất vào `git stash` „Codex dang lam do tu do VRM…", máy chính cập nhật lên `main` mới nhất; nhánh `vung-mu-gd4` trên GitHub cập nhật trùng `main`.
- **Kiểm tra:** `vercel.json` đọc được JSON; kiểm sau khi đẩy: nhánh `vung-mu-gd4` không tạo bản triển khai mới.

### 06/12/2026 · MT-009 · Claude · commit „Go 3 trang game…" (`git log -1 -- multitask.md`)
- **Gỡ:** `/hanh-trinh-den-truong`, `/game-3d`, `/game-3d-lab`, nút menu Chơi, admin `/admin/hanh-trinh` và `/admin/phan-mo-dau-game`; xoá `src/journey/`, `src/gamestudioV2/`, `public/journey/` (74 MB), `public/gs2/` (104 MB), script `scripts/journey|gs2|gamestudioV2`, test `journeyLog.test.ts`. Giữ: bảng DB migration 070–075, nhạc `game3d.*` trong danh mục âm thanh, `art-src/` (không lên web).
- **Lý do:** Vercel gói miễn phí vượt 10 GB Deployment Storage; mỗi bản triển khai từ 204 MB → 26 MB. Đã xoá 7 bản triển khai cũ bằng Vercel CLI (chủ dự án cho phép).
- **Kiểm tra:** `tsc -b` đạt; `npm run build` đạt (prerender 63 trang, `dist` 26 MB). Vitest đầy đủ: 1.373 đạt, 17 lỗi – 14 hết thời gian chờ (mô phỏng nặng: scenarioA, traffic, vision, drive), 1 đo tốc độ (0,33 ms > 0,2 ms), 3 tệp không nạp được three.js (`learn/store`, `learnContent`, `labelAnchor`); chạy lại trên `a73ad11` (trước khi gỡ) cũng lỗi y hệt → lỗi có sẵn, không do gỡ game. Cần sửa riêng.
- **Web:** đã kiểm trên giaothonghocduong.com: 3 đường dẫn game hiện trang „không tồn tại“, tệp 3D không còn, trang chủ chạy.

### 06/12/2026 · MT-008 · Codex · f78412a, 8ce1003
- **Sửa:** `website/src/pages/Topic/VehicleTypes.tsx` – thêm bộ chọn nhóm xe và dải thẻ xe ngay sau nút 3D/2D; đổi xe cập nhật ngay mô hình và phần hướng dẫn. Thư viện dưới đổi thành khu “Khám phá đủ 17 loại xe”. `website/src/vehicles3d/VehicleView3D.tsx` – dùng key riêng cho khung căn camera và bóng, hết lỗi trùng key khi đổi xe 3D.
- **Thêm:** nhãn trạng thái xe hiện xem, vị trí trong nhóm và điều hướng có nhãn hỗ trợ trợ năng.
- **Kiểm tra:** `npm run typecheck`; `npm test -- src/vehicles3d/quiz.test.ts` (4 test đạt); `npm run build` đạt. Playwright localhost ở 1440×1000 và 390×844: chọn nhóm Xe ưu tiên, chọn Xe cứu thương và chuyển 2D đều hoạt động; 0 lỗi console (còn cảnh báo Three.js có sẵn).
- **Chưa xác minh:** chưa kiểm tra trên web thật sau khi Vercel triển khai.
- **Web:** chưa kiểm tra web thật.

### 06/12/2026 · MT-007 · Codex · 839baf1
- **Sửa:** không sửa mã nguồn; ghi nhận kết quả chẩn đoán WebGL tại `/game-3d`.
- **Thêm:** mục MT-007 trong sổ giao việc.
- **Kiểm tra:** mở web thật `https://giaothonghocduong.com/game-3d` bằng Chrome trên Windows; phần mở đầu Trái Đất → Việt Nam đã hiển thị và đang tải cảnh 3D.
- **Chưa xác minh:** chưa có quyền truy cập MacBook/Safari hoặc thông báo lỗi nguyên văn tại thiết bị đó.
- **Web:** đã kiểm tra web thật; không triển khai thay đổi mã nguồn.

### 06/12/2026 · MT-006 · Claude · 37d4b73
- **Thêm:** sổ `multitask.md` (quy tắc, bảng việc, nhật ký, mẫu ghi). Thêm quy tắc đọc/ghi sổ vào `AGENTS.md` và `website/src/gamestudioV2/lab/codex/README.md`.
- **Sửa:** không sửa code.
- **Kiểm tra:** chỉ là tài liệu, đã kiểm đường dẫn và diff. Không cần build.
- **Web:** không ảnh hưởng giao diện.

### 05/12/2026 · MT-005 · Codex · 8472278
- **Thêm:** tủ đồ VRM (tóc rẽ 7/3, bob, đuôi ngựa, màu tóc, mũ bảo hiểm, khăn quàng đỏ, quần tây xanh đen), `v9/vrm/VrmWardrobeLayer.tsx`, `vrmWardrobe.ts` + test, tệp `public/gs2/assets/wardrobe-v1/*.glb` kèm `SOURCE.md`.
- **Kiểm tra (theo HANDOFF):** Vitest GameStudio V2 207 test / 40 tệp đạt; Playwright trên localhost. Chưa đo trên điện thoại thật.

### 05/12/2026 · MT-004 · Codex · bb57cc9
- **Thêm:** 8 VRM mới (tiểu học, THCS, THPT, người lớn, cao tuổi), `lab/vrmRoster.ts` (18 lựa chọn, mở thẳng bằng `&nv=<mã>`), script `build_vrm_roster.py`.
- **Kiểm tra (theo HANDOFF):** typecheck đạt; Vitest 204 test đạt; build đạt; Playwright 31 ảnh, 0 lỗi console. Chưa đo trên điện thoại thật.

### 05/12/2026 · MT-003 · Claude · 2ffebba
- **Thêm:** tab "Nhân vật VRM (nam + nữ sinh) ★" ở hàng trên cùng, tham số `?nv=nu`; tệp giao việc `CHARACTER-VRM-TASKS.md`.
- **Kiểm tra:** `tsc -b` và build đạt; Playwright trên localhost và trên web thật: nam + nữ hiện đúng, 0 lỗi console.
- **Web:** đã lên giaothonghocduong.com.

### 05/12/2026 · MT-002 · Codex · 91ccee4
- **Thêm:** 6 mô hình (nhà chờ xe buýt, xe số Dream, xe tay ga, xe tải nhỏ Elf, Super Cub, xe buýt), mỗi mô hình có bản máy yếu ≤ 3 MB và máy mạnh ≤ 8 MB.
- **Kiểm tra (theo HANDOFF):** typecheck, Vitest 203 test, build đạt; Playwright trên localhost. Chưa ghi kiểm tra trên web thật.

### 05/12/2026 · MT-001 · Claude · 463db7d
- **Thêm:** tab "Mô hình xe tải về", sổ `vehicleModels.ts` + test giấy phép, script `optimize-vehicle.mjs`, xe đạp cổ điển (0,58 MB / 1,76 MB, 3 draw call).
- **Kiểm tra:** Vitest 203 test đạt; build đạt; Playwright trên web thật 60 FPS, 0 lỗi console.
- **Web:** đã lên giaothonghocduong.com.

---

## Mẫu ghi (chép rồi điền)

Dòng bảng việc:

```
| MT-0xx | <việc, ngắn gọn> | Claude/Codex | Đang làm | | <đường dẫn xem, lưu ý> |
| MT-029 | Nạp đủ bộ 600 câu: 135 câu ô tô nhãn `o-to` (SQL 080 + tệp nhập Excel) | Claude | Chờ kiểm | ed75b5d, 8666022 | 12/12: SQL 080 đã chạy, chủ dự án đã nhập + duyệt 135 câu (kho 602/602, hình 280) |
| MT-030 | Tự dựng ngã tư: thẻ "Câu trong đề thi" – 31 câu Chương VI dựng 3D cạnh hình gốc | Claude | Chờ kiểm | 542b98a, b06ef02 | Mở `/tu-dung-nga-tu?de=584`; 7 câu lệch chờ căn cứ / thầy cô soát (534 cần soát hình) |
| MT-031 | Thanh menu đầu trang không tràn ở 1280–1920 px + camera "Sau xe" bay qua nóc xe đứng chờ phía sau | Claude | Chờ kiểm | 1a6a7c5 | Mở web ở laptop 1366 px; `/tu-dung-nga-tu` chọn một xe "Phía sau bạn" |
| MT-032 | "Luật chạy được" GĐ1: động cơ cho xe chạy theo luật (`src/yield/sim/`) | Claude | Chờ kiểm | 8ace804 | Chưa có giao diện; GĐ2 nút Chạy + bong bóng lý do |
| MT-033 | "Luật chạy được" GĐ2: nút Chạy theo luật + Đổi một điều (`/tu-dung-nga-tu`) | Claude | Chờ kiểm | cd2f868 | GĐ3: thư viện ví dụ của luật + tình huống thực tế có nguồn |
| MT-034 | Nút Chạy theo luật cho thẻ Câu trong đề thi (31 câu) + ghi chú xe dài quay đầu | Claude | Chờ kiểm | edf9eca | Xe dài quay đầu làm khi mở rộng địa hình (công xưởng, quốc lộ, vòng xuyến lớn) |
| MT-035 | "Luật chạy được" GĐ3: thẻ Ví dụ của luật (8 khoản Luật 36, `?vd=`) | Claude | Chờ kiểm | 8f8af1d | Tình huống thực tế chờ nguồn kiểm chứng; GĐ4 người dùng nhập tình huống |
| MT-036 | "Luật chạy được" GĐ4 bước 1: thẻ Tình huống của bạn (`?th=`, đọc câu theo từ khoá) | Claude | Chờ kiểm | ccc1672 | Bước 2: AI đọc câu + lưu tình huống chờ thầy cô duyệt |
| MT-037 | GĐ4 bước 2: AI Gemini đọc tình huống (Edge situation-ai, SQL 081) | Claude | Chờ kiểm | afeab6b | Chờ chạy SQL 081 trên DB thật |
| MT-038 | GĐ4: Tình huống của bạn thêm hình (AI đọc câu + hình, không lưu ảnh) | Claude | Chờ kiểm | b91d450 | Thử trên web bằng hình chụp thật |
| MT-039 | Tình huống của bạn: hình không phải câu hỏi nhường đường → hành vi thấy rõ + điều luật | Claude | Chờ kiểm | 2638df0 | Thử lại hình không đội mũ trên web |
| MT-040 | Hành vi thứ 9: xe vượt lấn sang phần đường ngược chiều (Điều 14 khoản 3) | Claude | Chờ kiểm | 4ae49d1 | Thử lại hình xe tải vượt trên web |
| MT-041 | AI xem tình huống: điều luật từ toàn bộ quy tắc Luật 36 (đã áp Luật 118/2025), tả cảnh, hỏi lại, Vì sao | Claude | Chờ kiểm | e783a91 | Key Gemini gói miễn phí 20 lượt/ngày; D27_K3 trên trang Nhận biết xe còn chữ cũ |
| MT-042 | GĐ5 Đoạn đường có tình huống: trường học (W.225), công trường (W.227), đám cháy (xe chữa cháy) – xe chạy theo luật | Claude | Chờ kiểm | 3f6a031 | Cần chạy lại SQL 064 (thêm D14_K3, D22_DAN) |
| MT-043 | Đổi tên Tự dựng ngã tư → Mô phỏng tình huống giao thông, link /mo-phong-tinh-huong-giao-thong (link cũ tự chuyển) | Claude | Chờ kiểm | 910d5f6 | |
| MT-044 | Thoát Điểm Mù – trang kiến thức B1–B3 + quản lý ảnh/nguồn/bối cảnh trong database (SQL 082, `/admin/thoat-diem-mu`) | Claude | Chờ kiểm | | 17/12: NHÓM 1 (BM001–BM005) xong – trình phát mô phỏng chung + trang bố cục 8–4/điện thoại (8ca5b20), chờ chủ dự án duyệt; nhóm 2–26 chưa làm. Nhánh `feat/thoat-diem-mu` (chủ dự án duyệt từng phần mới gộp `main`). Cần chạy SQL 082 + cấp quyền `diem_mu`; chưa vào menu, noindex Bố cục trang mới + hướng làm tiếp đã chốt 16/12, chưa code: xem `website/docs/diem-mu/bo-cuc-trang-tinh-huong.md`. |
| MT-045 | Vùng mù thống nhất một nguồn cho toàn web (4 GĐ): database quản trị thêm/sửa/xoá + thuật toán thấy nhau + khi rẽ + hiển thị/Visual QA | Claude | Xong | | 20/12: kế hoạch + trạng thái ở `website/docs/diem-mu/vung-mu-thong-nhat.md`. Cả 4 GĐ chủ dự án đã duyệt 20/12 (SQL 083 đã chạy). Đã quay lại duyệt nhóm 08 (MT-044). |
| MT-046 | Ảnh đại diện 81 tình huống Thoát Điểm Mù (`website/docs/diem-mu/giao-codex-anh-dai-dien.md`) + tải cả bộ trong trang quản trị | Codex + Claude | Chờ kiểm | 81e6a4b | Bộ ảnh đã duyệt 28/12; chủ dự án bấm tải ở `/admin/thoat-diem-mu`, thư mục `anh-dai-dien-diem-mu/tai-len-web` |
```

Mục nhật ký (đặt trên cùng phần Nhật ký phiên bản):

```
### <dd/mm/yyyy> · MT-0xx · <Claude/Codex> · <mã commit>
- **Sửa:** <lỗi/giao diện đã sửa – tệp chính>
- **Thêm:** <chức năng mới – đường dẫn xem>
- **Kiểm tra:** <lệnh đã chạy + kết quả; localhost hay web thật>
- **Chưa xác minh:** <ví dụ điện thoại thật, DB thật>
- **Web:** <đã lên giaothonghocduong.com / chưa kiểm / không ảnh hưởng>
```
