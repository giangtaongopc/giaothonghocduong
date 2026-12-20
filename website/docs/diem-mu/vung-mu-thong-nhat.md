# Vùng mù thống nhất – một nguồn cho toàn web (MT-045)

Mở 20/12/2026. Chủ dự án đặt **nhóm 08 Thoát Điểm Mù (BM036, BM037, BM040) ở trạng thái chờ**: làm xong 4 giai đoạn dưới đây
rồi mới quay lại duyệt nhóm 08 và làm các nhóm tiếp theo. Mỗi giai đoạn xong thì dừng chờ chủ dự án duyệt.

## Vấn đề

Web có hai nguồn vùng mù lệch nhau:

| | Trang chủ, chuyên đề điểm mù | Thoát Điểm Mù (mô phỏng) |
|---|---|---|
| Nguồn | `src/game/vision/specs.ts` (kích thước xe, mắt tài xế, gương QCVN 09:2024) → dò tia → `src/game/vision/data/*.json`, `zones.json` | `vocab.json` của ngân hàng tình huống: vài hình chữ nhật / tam giác vẽ tay |
| Có nguồn, có test | Có | Không |

`AGENTS.md` quy định hình học vùng mù lấy từ `specs.ts` → Thoát Điểm Mù phải dùng cùng nguồn.

## Quyết định của chủ dự án (20/12/2026)

1. **Dữ liệu vùng mù lưu trong database, quản trị viên thêm / sửa / xoá được** (trang `/admin`). Bản sinh từ `specs.ts` là dữ
   liệu khởi tạo; web đọc database, database trống / lỗi thì dùng bản đóng gói sẵn.
2. Xe chưa có số liệu đo (ô tô con, SUV, xe van, xe tải nhỏ, xe máy, đầu kéo + rơ-moóc gập…): **chủ dự án tìm catalogue**; trong
   lúc chờ dùng số giả định, đánh dấu rõ "giả định".
3. Lớp hiển thị cắt vùng mù phía sau còn **15 m** (có ghi chú "còn tiếp"); lớp dữ liệu giữ nguyên để tính đúng.
4. Làm 4 giai đoạn trước, rồi mới duyệt nhóm 08.

Đã thống nhất thêm: không thêm thư viện BVH; không dùng stencil (cắt hình bằng toán học); tách **lớp dữ liệu điểm mù thật**
(TypeScript thuần, tái lập được, không `Math.random`) với **lớp hiển thị giáo dục**.

## Bốn giai đoạn

| GĐ | Nội dung | Trạng thái |
|---|---|---|
| 1 | **Một nguồn vùng mù**: bảng database + trang quản trị thêm / sửa / xoá; dữ liệu khởi tạo sinh từ `specs.ts` cho 6 xe lớn + số giả định cho xe còn thiếu; Thoát Điểm Mù đọc vùng từ nguồn này thay `vocab.json`; container tách vùng đầu kéo / rơ-moóc theo chốt kéo; hiển thị phía sau tối đa 15 m | **Đã duyệt** 20/12; SQL 083 chủ dự án đã chạy (kiểm 17 dòng) |
| 2 | **Thuật toán thấy nhau**: A thấy B = B ngoài vùng mù của A **và** đường ngắm không bị nhà / núi / xe khác / đỉnh dốc che; tính hai chiều; vùng chồng nhau (không ai thấy ai) vẽ đậm; cắt theo **chỗ người / xe có thể có mặt** (mặt đường, lề, vỉa hè – bỏ mặt sông, sau lan can, trong nhà; KHÔNG cắt theo vạch làn), bám mặt đường / cầu; bóng che vẽ màu thứ hai | **Đã duyệt** 20/12 |
| 3 | **Khi rẽ**: vùng mù quay theo cabin / rơ-moóc; vùng bánh sau quét vào trong cua (chênh lệch bánh xe) tính từ quỹ đạo; xi nhan bật → tô nổi vùng bên rẽ + vùng quét | **Đã duyệt** 20/12 |
| 4 | **Hiển thị giáo dục + điện thoại yếu + Visual QA**: tính vùng 10–15 lần/giây trên máy yếu, giới hạn tam giác; chụp tự động mọi cảnh, đếm điểm ảnh đỏ ngoài mặt đường; cầu vượt / hầm nhiều tầng khi có cảnh cần | **Đã duyệt** 20/12 |

## Nhật ký

- 20/12/2026: mở việc, ghi kế hoạch. Nhóm 08 tạm chờ (đã lên web: 3fa9c66 … 9beceba).
- 20/12/2026 – GĐ1 xong (chờ duyệt):
  - `npm run diem-mu:vung-mu` (`scripts/gen_diem_mu_vung_mu.ts`) dò tia 6 loại xe lớn của cảnh bằng `src/game/vision/` theo đúng chiều dài
    trong cảnh, 5 dải chiều cao người (0,8 / 1,0 / 1,1 / 1,3 / 1,7 m) → `src/data/diem-mu/vung-mu.json` + dữ liệu khởi tạo trong
    `supabase/migrations/083_vung_mu_xe.sql`. Xe khác giữ vùng giả định của ngân hàng, ghi rõ "Giả định".
  - Bảng `dm_vung_mu` (migration 083 – CHỈ VIẾT TỆP, chưa chạy lên database thật): ai cũng đọc; ghi qua `admin_dm_vung_mu_save/delete`
    (quyền `diem_mu` + 2 lớp), máy chủ kiểm cấu trúc. Trang `/admin/vung-mu-xe`: sửa tên, nguồn, ghi chú, từng vùng + xem trước,
    Lưu / Xoá dòng (quay về dữ liệu đóng gói) / Nạp dữ liệu đóng gói. Chưa chạy SQL thì web tự dùng dữ liệu đóng gói.
  - Động cơ: `chonDai` chọn bộ vùng theo chiều cao người bị khuất của cảnh; script sinh cảnh đặt chiều cao = "Bạn" (xe máy 1,6 m…).
  - Chi tiết thay đổi trên các cảnh: `docs/diem-mu/van-de-du-lieu.md` mục 20/12/2026.
- 20/12/2026: chủ dự án đã chạy SQL 083 và duyệt GĐ1 (kiểm chỉ đọc trên database thật: 17 dòng `dm_vung_mu`).
- 20/12/2026 – GĐ2 xong (chờ duyệt): `src/diemMu/scene/tamNhin.ts` (TypeScript thuần, không thư viện):
  - Tính theo đường ngang cách nhau 0,2 m, mỗi đường một danh sách khoảng [x0, x1] → hợp / giao / trừ một chiều; vẽ hình thang nối hai
    đường liền nhau nên mép xiên trơn.
  - **Mặt đi được** (tĩnh, nhớ theo cảnh): nền nhựa, vỉa hè, cỏ, bê tông, bãi đỗ, đảo, sỏi, đất – trừ nhà, tường, vách, ụ đất, trụ,
    mặt nước; dải cầu: khoảng trên sông chỉ tính mặt cầu. Vùng mù đỏ = vùng của loại xe ∩ mặt đi được (không cắt theo vạch làn).
  - **Bóng che** (tím): nhà, tường, hàng rào cây, bụi, nhà chờ, ki-ốt… và thân xe khác (kể cả rơ-moóc), trong 25 m quanh mắt; có
    chiều cao: vật cao hơn mắt che hết phía sau, vật thấp hơn mắt chỉ che đoạn ngắn, vật thấp hơn đầu người không che. Đỉnh dốc:
    lấy mẫu đường ngắm theo cao độ. Cây (tán cao, thân nhỏ) và lan can thấp không tính.
  - **Thấy nhau hai chiều**: `thay(A, B)` = B ngoài vùng mù của A (bộ vùng theo chiều cao B; xe hai bánh tính tới đầu người lái) và
    thấy được tâm hoặc một góc thân B; `nhinNhau` trả cả hai chiều. Đối chiếu mốc "thấy nhau" của nhóm 5–8 tính bằng hình học riêng:
    khớp BM004, BM005, BM010, BM021, BM022, BM028, BM036, BM040 (test). Lệch: BM002 (trẻ đứng giữa hai ô tô cao hơn tầm mắt em –
    tính theo chiều cao thì em vẫn bị che sau mốc), BM037 (địa hình nhóm 08, xét khi quay lại nhóm 08).
  - Vẽ: `LopKhuat3D` trong `Sim/Scene3D.tsx` (toạ độ thế giới, mỗi người quan sát một lớp → hai vùng chồng nhau đỏ đậm hơn; phủ theo
    cao độ trên cầu / dốc; thay `VungKhuatXe` + `VungKhuatDoc`) và `Sim/Scene2D.tsx`. Vùng mù tính đúng từng khung (~1 ms), bóng che
    ~10 lần / giây (2–10 ms). Vùng mù "thấp" (chỉ che người thấp hơn) vẽ nhạt. Vòng quanh người / xe: đỏ = trong vùng mù, tím = bị che.
  - Chú giải trong ScenePlayer cập nhật. Test `src/diemMu/scene/tamNhin.test.ts`.
- 20/12/2026: chủ dự án duyệt GĐ2.
- 20/12/2026 – GĐ3 xong (chờ duyệt), cùng `src/diemMu/scene/tamNhin.ts`:
  - Vùng mù quay theo cabin / rơ-moóc: đã có từ trước (`observerZones` đặt vùng rơ-moóc theo khung rơ-moóc gập ở khớp nối).
  - **Xi nhan bật** (`xiNhan` của engine – ghi sẵn hoặc đoán theo quỹ đạo): vùng mù nằm hẳn về bên rẽ (tâm vùng lệch ngang > 0,5 m
    so với trục xe / rơ-moóc) thành lớp `muNoi`, tô chồng lên cho đỏ đậm hơn.
  - **Vùng quét vào trong cua** (`vungQuet`, cam): xe dài ≥ 5 m hoặc có rơ-moóc, đang / sắp đổi hướng ≥ 0,2 rad trong 3 s tới. Vùng
    = thân xe + rơ-moóc sẽ đè lên trong 3 s tới, TRỪ hành lang đầu xe (đoạn mũi 1 m, từ lúc mũi đi qua chỗ đuôi đang đứng tới hết 3 s;
    xe lùi thì đầu dẫn là đuôi), trừ thân hiện tại, cắt theo mặt đi được → đúng phần bánh sau / rơ-moóc cắt vào trong cua (và đuôi văng
    ra ngoài). Đi thẳng: rỗng. Vòng cam ngoài quanh người / xe đang đứng trong vùng đó. Cập nhật ~10 lần / giây cùng bóng che.
  - Phụ thuộc quỹ đạo của cảnh: cảnh dựng theo trục sau (`duongTrucSau`, nhóm 3–7) cho vùng quét đúng; cảnh chép nguyên từ ngân hàng
    mà quỹ đạo theo tâm xe thì vùng quét chỉ gần đúng.
  - Test: BM011 xe tải đi thẳng không có vùng quét; BM016 container rẽ phải → vùng quét > 15 m², phần lớn bên phải; vùng quét chỉ
    trên mặt đi được; xi nhan → `muNoi` nằm trong vùng mù.
- 20/12/2026: chủ dự án duyệt GĐ3.
- 20/12/2026 – GĐ4 xong (chờ duyệt):
  - **Máy yếu** (màn cảm ứng hoặc ≤ 4 nhân): `tamNhinVe(..., nhe)` tính cả vùng mù theo t làm tròn 1/12 s (≤ 12 lần / giây), `hinhThang`
    nối dải cách một (một nửa số tam giác). Mọi máy: khung nào cùng kết quả với khung trước (đang dừng, hoặc giữa hai lần tính) thì
    không dựng lại hình.
  - **Hiển thị giáo dục**: dưới khung mô phỏng có nút màu bật / tắt từng lớp – "Vùng mù" (đỏ), "Bị che khuất" (tím), "Vùng quét khi
    rẽ" (cam, chỉ cảnh có xe dài); tắt lớp thì vòng cùng màu cũng tắt (`LopHien`, 3D + 2D).
  - **Visual QA tự động**: `npm run diem-mu:qa-vung` (`scripts/qa_diem_mu_vung.ts`, ~4 phút) quét mọi cảnh × 2 cách × mỗi 0,25 s →
    `docs/diem-mu/qa-vung-mu.md`: diện tích đỏ / tím / cam theo loại nền, phần nằm ngoài mặt đi được (phải 0 – thoát mã 1 nếu khác),
    tam giác lớn nhất, thời gian tính. Lần chạy 20/12: 0 lỗi; trung vị 1,8 ms, 95% ≤ 8,3 ms; tam giác ≤ 1 630 / khung.
    Chụp ảnh mọi cảnh: `node scripts/qa_diem_mu_anh.mjs <thư mục> [3d|2d] [phần thời gian]` (cần preview cổng 5199 + Chrome gỡ lỗi
    cổng 9344) → mỗi cảnh × cách một ảnh + bảng tổng `tong.jpg`.
  - **Cầu vượt / hầm nhiều tầng**: chỉ BM040 có cầu vượt, mọi người / xe ở mặt đất dưới gầm → chưa cần; khi có cảnh xe chạy TRÊN cầu
    vượt thì mặt đi được phải tách theo tầng (chưa làm).
- 20/12/2026: chủ dự án duyệt GĐ4 → **MT-045 xong cả 4 GĐ**; quay lại duyệt nhóm 08.
- 20/12/2026 – soát lại nhóm 08 với hệ mới: BM037 trụ cầu (dưới gầm, `z0` 0, cao 2,74 m) bị đặt chân lên mặt dốc → thành tường
  chắn ngang mặt cầu, xe máy "không thấy" ô tô cả khi đã qua đỉnh. Sửa `tamNhin.ts`: chân vật ở cao độ tuyệt đối `z0` (như hình 3D vẽ);
  vật có đỉnh thấp hơn mặt đường tại chỗ nó (`duoiMatDuong`) không trừ khỏi mặt đi được, không che. Nay BM036, BM037, BM040 khớp
  mốc thấy nhau của cảnh cả hai chiều (BM037 vào test đối chiếu). QA chạy lại: 0 lỗi.
- 20/12/2026 – góp ý nhóm 08 của chủ dự án (3 ý):
  - **Vùng tím đổi nghĩa**: trước tính bóng che từ mắt NGƯỜI QUAN SÁT (tài xế ô tô / xe tải) trong 25 m – nhìn như chỗ "của Bạn" mà
    lại không phải. Nay tím = **chỗ BẠN không nhìn thấy** vì nhà, trụ, bồn cây, xe khác hoặc đỉnh dốc che, tính từ mắt "Bạn" (vai
    `player`) trong 40 m (`tamNhinBan`, `KetQuaTamNhin.ban`; vật thấp hơn 1,4 m – `CAO_CAN_THAY` – không che). Vòng tím = người /
    xe đang bị che với Bạn. Vùng đỏ vẫn theo từng người quan sát; tím không còn trừ phần đỏ (hai nghĩa khác nhau). Nút "Bạn không
    thấy (bị che)" + chú thích đổi theo.
  - **Mặt cầu BM037 bị coi là rỗng**: trong dải cầu, mặt sông dưới khoảng `gam` bị trừ luôn khỏi mặt cầu → trên cầu (x −22…22)
    không vẽ được vùng mù nào (ô tô "không có vùng mù" lúc va chạm). Sửa `matDiDuoc`: nước trong khoảng gam nằm dưới mặt cầu, không
    trừ. Test cầu trước đây không kiểm gì – nay kiểm mặt cầu đi được + ô tô có vùng mù lúc va chạm.
  - **Người đi xe hai bánh quan sát**: dừng (v < 0,15 m/s) thì chống chân trái xuống đường; sự kiện mới `nhin` (`huong` 1 trái /
    −1 phải, `den` lúc quay lại) quay đầu + mũ ~65° (`tuTheNguoiLai` trong engine; `Scooter` prop `tuThe`, đầu + chân trái nướng
    riêng – `DauNguoiLai`, `ChanTraiNguoiLai` trong RiderModel). BM040: dừng ở vạch nhìn trái; Nên làm dừng ở mép khe nhìn phải
    qua khe trụ cầu. Góc "Mắt bạn" chưa quay theo đầu.
- **20/12/2026 – nhóm 09 (BM041–BM045)** dựng theo vùng mù thống nhất, không đổi `tamNhin.ts`: QA vùng mù 74 dòng, 0 lỗi ngoài mặt đi được (`qa-vung-mu.md`).
- 20/12/2026 – góp ý BM041: vùng mù tràn ra ruộng → cỏ (`grass`) không còn là mặt đi được, vùng chỉ vẽ trên mặt đường, lề, vỉa hè; lớp tím (chỗ Bạn không thấy) trông giật vì tính 10 lần / giây → máy mạnh 30 lần / giây, máy yếu giữ 10.
- 20/12/2026 – góp ý BM041 lần 2: chỉ làn đường (nhựa, bê tông, bãi đỗ) + vỉa hè, đảo giao thông là mặt đi được (bỏ cả lề sỏi, đất); GIẬT do máy ≤ 4 nhân bị coi là máy yếu → cả vùng đỏ vẽ 12 lần / giây. Nay vùng đỏ luôn tính đúng từng khung; bóng che tím tính 30 (máy yếu 10) lần / giây và giữa hai lần dời theo mắt Bạn (`dichBan`).
- 20/12/2026 – máy Toàn cảnh: khung dài > 20 m thì máy lùi xa hơn (trước đứng gần trên đầu xe Bạn, xe lọt khỏi khung – BM041, BM043); vật cản chỉ vào khung khi cách Bạn ≤ 60 m; xe đang vẽ vùng mù (observer) ≤ 40 m vào khung.
