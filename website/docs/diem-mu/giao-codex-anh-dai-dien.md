# Giao Codex: ảnh đại diện cho 81 tình huống Thoát Điểm Mù (chạy qua đêm)

- **Mã việc:** MT-046 · **Người làm:** Codex · **Ngày giao:** 28/12/2026 · **Người chấm:** Claude, chủ dự án duyệt cuối.
- **Kết quả cần có:** mỗi tình huống đã dựng cảnh một ảnh bìa 1280×800, nhìn thẻ nhỏ cũng hiểu "cái gì che ai, nguy hiểm ở đâu".
- **Cách chạy:** script `website/scripts/chay-dem-codex.ps1` gọi Codex từng vòng. Mỗi vòng là phiên mới, không nhớ vòng trước, nên **mọi tiến độ phải ghi ra tệp**.

## 1. Luật chạy đêm

1. Không có ai trả lời ban đêm. Tự quyết, ghi quyết định vào `TIEN-DO.md`, không dừng để hỏi.
2. Làm hết GĐ0 → GĐ8. Không kết thúc lượt chỉ để báo cáo tiến độ.
3. **Chỉ được dừng khi** chạy từ `website/` lệnh `node scripts/kiem_anh_dai_dien.mjs` thoát mã 0. Đạt hết thì dừng ngay, không bày thêm việc.
4. Không `sleep` để kéo dài thời gian, không chép một ảnh thành nhiều ảnh, không chấm điểm khi chưa mở ảnh ra xem. Việc dài vì khối lượng thật: khoảng 2.000 ảnh ứng viên, 81 lần chọn, 510 ảnh chụp giao diện, 2 lượt chấm lại.
5. Một cảnh hỏng thì thử lại 3 lần, ghi vào `LOI-CANH.md`, làm cảnh khác trước rồi quay lại. Không để một cảnh chặn cả đêm.
6. Đầu mỗi vòng: đọc `TIEN-DO.md` và `nhat-ky/nghiem-thu.txt`, làm tiếp phần thiếu. Script chụp phải bỏ qua ảnh đã có.
7. Cập nhật `TIEN-DO.md` sau mỗi 5 tình huống: giai đoạn, đã xong mã nào, mã nào lỗi, bước kế tiếp.

## 2. Phạm vi

**Được ghi:** chỉ trong `anh-dai-dien-diem-mu/` ở gốc repo (script của bạn đặt ở `anh-dai-dien-diem-mu/cong-cu/`).

**Không được:**
- sửa `website/src`, dữ liệu cảnh, `package.json`, `scripts/kiem_anh_dai_dien.mjs`, `scripts/chay-dem-codex.ps1` hay file này;
- commit, push, chạy build, cài gói, gọi database, đăng nhập trang quản trị, đọc hay in `.env.local`;
- tạo ảnh bằng AI hoặc tải ảnh trên mạng. Ảnh phải chụp từ **mô phỏng 3D của chính web**, để đúng cảnh, đúng luật và không vướng bản quyền;
- tắt Chrome bằng `taskkill /IM chrome.exe` (sẽ đóng cả Chrome của chủ dự án). Script ngoài tự quản lý web và Chrome.

Hai quy định này thay cho phần "commit và push" trong `AGENTS.md` và `multitask.md` đối với riêng việc này. Claude sẽ kiểm rồi cập nhật sổ.

**Không làm** 19 tình huống chưa dựng cảnh (BM101 trở đi) và BM006 (đã bỏ). Danh sách đúng = các tệp `website/src/data/diem-mu/scenes/BM*.json`.

## 3. Môi trường đã dựng sẵn

- Web: `http://localhost:5199` (bản build). Trang tình huống: `/thoat-diem-mu/BM001`.
- Chrome headless: cổng `9344`, điều khiển qua CDP bằng `fetch` + `WebSocket` có sẵn của Node 22. Mẫu chạy được: `website/scripts/qa_diem_mu_anh.mjs` (mở tab, bấm nút, tua thời gian, chụp). Chép ý từ đó, đừng cài Playwright.
- `ffmpeg` có sẵn. **Trong sandbox, `spawnSync`/`execFileSync` với `stdio: "pipe"` bị lỗi EPERM**, phải dùng `stdio: "ignore"` hoặc `"inherit"`, hoặc gọi ffmpeg thẳng từ shell. Vì vậy phần ghép bảng tổng của script mẫu sẽ hỏng nếu để nguyên.
- Máy 4 nhân, vẽ 3D bằng phần mềm (khoảng 5 FPS): mở **tối đa 2 tab** cùng lúc, xong tab nào đóng tab đó. Chờ ảnh ổn định bằng cách so hai lần chụp liên tiếp, không chờ cứng quá lâu.
- Mất kết nối cổng 5199 hoặc 9344 quá 2 phút: ghi `TIEN-DO.md` rồi kết thúc lượt, script ngoài sẽ dựng lại và gọi vòng mới.

### Điều khiển trang

- Cách làm: nút `Đừng làm`, `Nên làm`. Góc máy: `Toàn cảnh`, `Trên cao`, `Theo sau`, `Mắt bạn`, `Nhìn tự do`. Nút `2D`/`3D`: trang có thể mở sẵn 2D, phải chắc chắn đang ở 3D.
- Thời gian: `input[type="range"]`, đặt giá trị bằng setter gốc rồi bắn sự kiện `input` và `change` như script mẫu.
- Mốc sự kiện lấy từ `variants.wrong.events` và `variants.right.events` trong tệp cảnh.
- Khung ảnh: cửa sổ 1280×800, chèn CSS cho khung chứa canvas phủ kín cửa sổ, đợi canvas vẽ lại đúng cỡ rồi mới chụp.
- **Giấu mọi thứ của giao diện đè lên canvas:** chữ FPS, nút góc máy, nút Xem to giữa khung, dòng sự kiện, bảng kết quả, dòng "nhìn được ≈ … m". Giữ nhãn nằm trong cảnh 3D ("Bạn (xe máy)", "Tàu hoả").

## 4. Thư mục kết quả

```
anh-dai-dien-diem-mu/
  TIEN-DO.md               tiến độ, quyết định
  LOI-CANH.md              lỗi thấy trong cảnh (chỉ ghi, không sửa)
  cong-cu/                 script của bạn
  ung-vien/BM001/*.jpg     ≥ 24 ảnh ứng viên mỗi cảnh
  bang/BM001.jpg           bảng ghép ảnh ứng viên để xem một lần
  xong/BM001.webp          ảnh cuối, đúng 1280×800, 15–150 KB
  anh-dai-dien.json        bảng kê 81 ảnh
  giao-dien/390x844/*.jpg  ảnh chụp thử trên web
  ket-qua-giao-dien.json   {"loi": [], "daSua": [...]}
  cham-luot-1.json, cham-luot-2.json
  xem-tat-ca.html          mở là thấy hết 81 ảnh, chia theo nhóm
  BAO-CAO.md
```

## 5. Các giai đoạn

### GĐ0 – Chụp thử 3 cảnh
Viết script chụp, thử BM001 (ngày thường), BM056 (thời tiết), BM096 (tàu hoả). Mở ảnh ra xem: đúng 3D, không dính nút, không trắng, không méo. Chưa đạt thì sửa script, chưa chạy hàng loạt.

### GĐ1 – Hiểu từng cảnh
Đọc `title`, `description`, `mechanism`, `story`, `events` của 81 cảnh. Ghi vào `cong-cu/kich-ban.json` cho mỗi cảnh: ai là Bạn, cái gì che, ai bị che, giây nào nguy hiểm rõ nhất, góc máy dự kiến.

### GĐ2 – Chụp ứng viên (≥ 24 ảnh mỗi cảnh, ≥ 1.944 ảnh)
- **Đừng làm, 20 ảnh:** 4 góc (Toàn cảnh, Trên cao, Theo sau, Mắt bạn) × 5 thời điểm: 3 s, 2 s, 1 s, 0,5 s trước mốc nguy hiểm và đúng lúc người bị che vừa ló ra.
- **Nên làm, 4 ảnh:** 2 góc × 2 thời điểm (lúc dừng quan sát, lúc nhường xong).
- Cảnh không có va chạm thì lấy mốc phanh gấp hoặc mốc nguy hiểm trong `events`. Thời điểm rơi trước giây 0 thì dời vào trong khoảng, không chụp trùng.
- Tên tệp: `<a|b>-<góc>-<giây>.jpg`, ví dụ `a-toan-canh-6.5.jpg`. Mở trang một lần rồi chụp nhiều ảnh, không tải lại trang cho từng ảnh.
- Lọc máy: ảnh trống, ảnh một màu, ảnh trùng thì chụp lại.

### GĐ3 – Chọn 3 ảnh vào chung kết, chụp lại cho đẹp
Ghép bảng cho từng cảnh, **mở bảng ra xem**, chọn 3 ảnh. Với 3 ảnh đó, chụp thêm quanh thời điểm đã chọn (±0,3 s) và thử `Nhìn tự do` để kéo gần, bớt khoảng cỏ trống. Chụp ở `deviceScaleFactor: 2` rồi thu về 1280×800 cho nét.

### GĐ4 – Chọn ảnh cuối
Xem từng ảnh ở **hai cỡ: 1280×800 và 112×70** (cỡ thẻ nhỏ trên điện thoại). Chấm 10 điểm:

| Tiêu chí | Điểm |
|---|---|
| Thấy rõ vật che **và** người/xe bị che | 3 |
| Thu về 112×70 vẫn nhận ra chuyện gì | 2 |
| Bố cục: chủ thể chiếm phần lớn khung, không bị cắt, không trống mênh mông | 2 |
| Đúng nội dung tình huống, xe đi đúng chiều đúng làn | 2 |
| Nhãn đọc được, không đè nhau | 1 |

- Ưu tiên khoảnh khắc **ngay trước nguy hiểm**. Không chọn ảnh lúc đang va chạm, xe chồng lên người: web dành cho học sinh.
- Bật mảng "Vùng mù"/"Bạn không thấy" khi nó giúp hiểu bài; tắt khi mảng tím phủ gần hết hình.
- Trong cùng một nhóm, tránh để các ảnh giống hệt góc máy và bố cục.
- Dưới 8 điểm thì quay lại GĐ3 với góc hoặc thời điểm khác.

### GĐ5 – Xuất ảnh và bảng kê
WebP 1280×800, ≤ 150 KB; giảm chất lượng dần từ 85, không thu nhỏ khung. Mỗi dòng của `anh-dai-dien.json` (một mảng):

```json
{
  "id": "BM096",
  "tep": "xong/BM096.webp",
  "cach": "Đừng làm",
  "goc": "Toàn cảnh",
  "giay": 6.5,
  "kind": "minh_hoa",
  "license": "Tự chụp / tự vẽ",
  "alt": "Tả đúng những gì nhìn thấy trong ảnh, từ 40 ký tự, không chép tên tình huống",
  "caption": "Một câu ngắn hiện dưới ảnh, nói vì sao khó thấy",
  "lyDo": "Vì sao chọn ảnh này thay vì hai ảnh chung kết kia"
}
```

Chữ tiếng Việt có dấu, lời lẽ học đường, không dùng chữ "Chốt", không bịa điều luật hay số đo.

### GĐ6 – Chụp thử trên giao diện thật (510 ảnh)
Database chưa có ảnh mới, nên **giả lập phản hồi trong Chrome** bằng CDP `Fetch.enable`:
- `…/rest/v1/dm_images…` trả JSON theo đúng kiểu `DmImage` trong `website/src/lib/diemMuApi.ts`; `path` phải khớp `anh/BM001/<uuid>.webp`, `is_cover: true`, `status: "da_dang"`. Nhớ lọc theo `situation_id=eq.…` khi trang tình huống hỏi, và trả kèm header CORS, cả yêu cầu `OPTIONS`.
- `…/storage/v1/object/public/thoat-diem-mu/anh/…` trả tệp trong `xong/`.

Không gửi gì lên Supabase thật.

Chụp 102 trang (`danh-sach` = `/thoat-diem-mu`; `nhom-1` … `nhom-20` = `/thoat-diem-mu/nhom/<số>`; 81 trang tình huống, tên tệp là mã `BM…`) × 5 cỡ màn: 360x800, 390x844, 768x1024, 1366x768, 1920x1080. Cuộn tới ảnh đại diện rồi mới chụp.

Kiểm bằng máy ở mỗi trang: ảnh tải được (`naturalWidth > 0`), đúng ảnh của đúng mã, trang không tràn ngang, không có lỗi console mới. Ghép bảng xem bằng mắt: chủ thể có bị cắt không, thẻ có lệch không. Thử thêm khung xem ảnh lớn (mở, sang ảnh, Esc) trên 10 tình huống.

Ảnh của bạn gây lỗi thì sửa ảnh rồi chụp lại trang đó. Lỗi do code web thì ghi `LOI-CANH.md`, không sửa code. `loi` trong `ket-qua-giao-dien.json` chỉ gồm lỗi do ảnh và phải về rỗng.

### GĐ7 – Hai lượt chấm lại
Làm sau GĐ6, coi như chưa từng thấy ảnh. **Mở từng ảnh**, tả ảnh trước, sau đó mới đọc tên tình huống và so.
- Lượt 1 đi từ BM001 xuôi xuống, lượt 2 đi ngược từ BM100 lên.
- Mỗi lượt một tệp: `{"BM001": {"thay": "tả ảnh từ 40 ký tự", "khop": true, "tong": 9, "vanDe": ""}}`.
- Dưới 8 điểm hoặc tả không khớp tình huống: làm lại ảnh (GĐ3 → GĐ6 cho mã đó), rồi chấm lại **cả hai lượt** cho mã đó. Ghi điểm thật, không nâng điểm để qua.
- Một ảnh làm lại quá 4 lần vẫn dưới 8: giữ điểm thật, ghi lý do vào `BAO-CAO.md` và `LOI-CANH.md`. Nghiệm thu sẽ chưa đạt vì mã đó, và như vậy là đúng. Khi chỉ còn những mã như thế, được phép kết thúc.

### GĐ8 – Báo cáo
- `xem-tat-ca.html`: ảnh theo nhóm, có mã, tên, cách, góc, giây, điểm hai lượt; mở trực tiếp từ ổ đĩa được.
- `BAO-CAO.md`: đã làm gì, số ảnh thật ở từng giai đoạn, 10 ảnh kém nhất và lý do, lỗi cảnh cần Claude xem, phần nào chưa kiểm (điện thoại thật).
- Chạy nghiệm thu lần cuối, dán nguyên kết quả vào báo cáo. Không ghi "đạt" nếu chưa đạt.

## 6. Sau khi xong
Claude chấm lại, chủ dự án duyệt trên `xem-tat-ca.html`. Đưa ảnh lên database là bước riêng, Codex không làm. BM001 đang có ảnh hiện trường đã đăng: vẫn làm ảnh mới, nhưng không mặc định thay ảnh cũ.
