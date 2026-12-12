# Bản đồ mã nguồn cho AI

Đối chiếu với mã nguồn ngày 17/11/2026. Đường dẫn trong bảng tính từ **gốc repository**; đường dẫn trong sơ đồ `src/` tính từ `website/`. Tìm lại bằng `rg` khi mã nguồn thay đổi. Hướng dẫn làm việc chung: [AGENTS.md](../../AGENTS.md).

## Đọc nhanh

Dự án giáo dục an toàn giao thông cho học sinh: bài học, mô phỏng điểm mù/xe/giao lộ, Chơi nhanh, Thi đấu, sa hình, hoạt động trường học và khảo sát trước–sau.

Stack: React + TypeScript + Vite, React Router, Tailwind CSS, Zustand, Three.js/React Three Fiber/drei; Supabase Auth/Postgres/RPC/Edge Functions/Realtime; Vercel cho web và một số API SSR.

```text
repository/
├── AGENTS.md                   Điểm bắt đầu cho AI
├── website/                    Ứng dụng, npm và backend Supabase
│   ├── src/main.tsx             Mount React, AuthProvider, RouterProvider
│   ├── src/app/                 Router, layout, xử lý lỗi route/chunk
│   ├── src/pages/               Trang theo vai trò và tính năng
│   ├── src/components/          Thành phần giao diện dùng chung
│   ├── src/lib/                 API client, auth, quyền, tiện ích
│   ├── src/game/                Engine mô phỏng và cảnh game
│   ├── src/content/             Nội dung giáo dục, tham chiếu luật, dữ liệu xe
│   ├── src/contest/             Kiểu dữ liệu, UI và logic hỗ trợ Thi đấu
│   ├── src/quick/               UI, hook và dữ liệu Chơi nhanh
│   ├── src/eval/                Câu hỏi, thống kê khảo sát trước–sau
│   ├── src/activity/            Bài viết, album, media, tương tác, biên tập
│   ├── src/learn/               Nội dung học tập từ code + catalog database
│   ├── src/seo/                 Metadata và danh mục trang prerender
│   ├── public/                 Asset tĩnh: models, audio, fallback, mẫu hoạt động
│   ├── supabase/migrations/     Schema, RPC, RLS và seed theo thứ tự số
│   ├── supabase/functions/      Edge Functions Deno + thuật toán dùng chung
│   ├── supabase/tests/          Kiểm thử SQL/quyền qua PGlite
│   ├── api/                     Hàm Vercel SSR cho Hoạt động
│   ├── scripts/                 Sinh dữ liệu, kiểm nội dung, prerender, kiểm tải
│   └── docs/                    Bản đồ này và tài liệu phương pháp vùng mù
├── Doc/                        Tư liệu nguồn, prompt, tài liệu và tài sản dự án
├── tasknew.md                  Ghi chép công việc theo thời điểm
├── taskcanlam.md               Ghi chép công việc cũ
└── .github/workflows/          Hiện có workflow Supabase keep-alive
```

## Luồng phụ thuộc

```mermaid
flowchart TD
  Entry[main.tsx] --> Router[app/router.tsx và Layout]
  Router --> Pages[pages: học sinh / giáo viên / quản trị]
  Pages --> UI[UI tính năng và component dùng chung]
  Pages --> API[lib và API theo tính năng]
  UI --> Engine[Logic thuần / nội dung / mô hình 3D]
  API --> RPC[Supabase RPC: migration SQL]
  API --> Edge[Supabase Edge Functions]
  Edge --> Shared[_shared/algo: thuật toán dùng chung]
  Edge --> DB[Postgres và dịch vụ media]
  RPC --> DB
  Engine --> Shared
  Learn[learn/store.ts] --> Catalog[learn_catalog RPC hoặc dữ liệu code dự phòng]
  SSR[api/hoat-dong.js] --> Activity[SSR nội dung Hoạt động]
```

Đây là sơ đồ định hướng; không phải mọi trang đều đi qua mọi lớp. API của Hoạt động nằm trong `src/activity/`, không tập trung hết ở `src/lib/`.

## Sửa tính năng nào, bắt đầu ở đâu?

| Tác vụ | Điểm vào giao diện | Logic / dữ liệu / backend cần đọc |
|---|---|---|
| Menu, route, bố cục, lỗi tải trang | `website/src/app/router.tsx`, `website/src/app/Layout.tsx`, `website/src/app/RouteError.tsx` | `website/src/main.tsx`, `website/src/app/staleChunk.ts`, `website/src/styles/index.css` |
| Trang chủ, giao diện dùng chung | `website/src/pages/Home.tsx`, `website/src/components/` | `website/src/lib/site.ts`, `website/src/styles/index.css` |
| Đa ngôn ngữ (Việt, Anh, Trung, Nhật, Hàn) – GĐ1: menu, chân trang, trang chủ, đăng nhập, Chính sách dữ liệu, Điều khoản, Minh bạch | `website/src/components/LanguageSwitcher.tsx` (nút trên thanh menu) | `website/src/i18n/`: `index.ts` (useT/useLang/tNow, nhớ lựa chọn `localStorage` "tdm-lang", gói khác tiếng Việt tải riêng), `vi.ts` (BẢN GỐC mọi khoá – thêm câu ở đây trước), `locales/{en,zh,ja,ko}.ts`, `Rich.tsx` (thẻ `<b>`/`<l>`/`<a>`/`<i>` trong câu); nội dung dài tiếng Việt: `content/privacy.ts`, `content/terms.ts`; test `src/i18n/i18n.test.ts`. GĐ2 – từ điển theo câu cho nội dung dài: `tx.ts` (`useTx(khu vực)` tra NGUYÊN CÂU tiếng Việt trong `dict/<ngôn ngữ>/<khu vực>.ts`, câu chưa dịch tự hiện tiếng Việt; `localize()` dịch cả object nội dung; `lawRef()` số hiệu điều luật), `num()` trong `index.ts` định dạng số theo thứ tiếng; khu vực đã có: `diemMu` (trang Điểm mù xe lớn + sơ đồ, thí nghiệm, bản vẽ `game/vision/figure.ts`), `muBaoHiem` (trang Mũ bảo hiểm + `helmet/` LabelCheck, HelmetFit, CrMark – trích quy chuẩn hiện bản dịch tham khảo kèm nguyên văn), `nhanBietXe` (trang Nhận biết xe + trò Ghép biển – ghép xe), `cauTaoXe` (trang Cấu tạo xe `pages/Topic/Vehicles.tsx` + căn cứ bộ phận `components/PartBasisQuote.tsx`; tên/ghi chú bộ phận lấy từ dữ liệu 064 vì database ghi đè code), `kiemTraXe` (trò Kiểm tra xe `pages/Topic/VehicleCheck.tsx` + mục kiểm `checkup/checkup.ts`; tên bộ phận 3D dùng lại `cauTaoXe`), `sacPin` (trò Sạc pin an toàn `pages/Topic/ChargingSafety.tsx` + `charging/charging.ts`; câu trích khuyến cáo Bộ Công an hiện bản dịch tham khảo kèm nguyên văn), `duongDen` (Con đường đến trường `pages/Route/` + căn cứ `route/BasisBlock.tsx` + trích luật khác `content/otherLaws.ts`; câu trạm/câu hỏi lấy từ dữ liệu 064 vì database ghi đè code; biển đường thủy QCVN 39 dịch trong `bienBao`), `xepHang` (trang Thành tích `pages/Leaderboard.tsx` + bảng xếp hạng `quick/RankBoard.tsx`, hộp báo cáo; câu báo lỗi `RANK_MESSAGES` trong `lib/rankApi.ts`; tên trường, tên tỉnh, biệt danh giữ nguyên), `chungNhan` (trang Chứng nhận `pages/Certificates.tsx`, Tra cứu chứng nhận `pages/Verify.tsx` và khung in `components/CertificateView.tsx` – chứng nhận in theo thứ tiếng đang chọn; ngày theo `DATE_LOCALE` trong `index.ts`; tên màn lấy từ `game/levels`, câu báo lỗi `ApiError` trong `lib/api.ts`), `huyHieu` (trang Huy hiệu `pages/Badges.tsx`, khiên `badges/BadgeShield.tsx` – dòng chứng nhận ngắt từng chữ với tiếng Trung/Nhật, khung mở khoá `BadgeUnlock.tsx`, thẻ Thành tích ở hồ sơ `ProfileBadges.tsx`, bộ sưu tập `TopicCollection`/`TopicDetail`; tên hạng, nhóm, chủ đề lấy từ database dịch lúc hiển thị bằng `badges/badgeText.ts` – câu chứng nhận chủ đề tách ngược ra mẫu {topic}/{n} của nhóm rồi tra mẫu; câu quản trị viên tự đặt mà từ điển chưa có thì giữ tiếng Việt), `hoSo` (trang Hồ sơ `pages/Profile.tsx` + tên ảnh đại diện `lib/avatars.tsx` + ô chọn tỉnh `components/UnitPickers.tsx`; câu báo lỗi lưu trong biến dịch lúc hiển thị bằng `tx(…)`: `ACCOUNT_MESSAGES`/`CONSENT_ERRORS` trong `lib/accountApi.ts`, việc còn thiếu `saveBlockers`, lỗi ô nhập `lib/schemas.ts`; tên tỉnh, tên vùng, tên trường giữ nguyên), `choi` (bản đồ `/choi` `pages/Play/PlayMap.tsx`, khung màn `game/LevelShell.tsx` + câu hỏi củng cố `components/Quiz.tsx`, thẻ chế độ lái `pages/Drive/DriveModes.tsx`, 3 màn `game/levels/{ghe-tai-xe,dung-vi-tri,den-truong}/` (Game, Board2D, Scene, Ride2D), biển 3D trong `game/components/World.tsx`/`StreetProps.tsx`; cấu hình màn dịch bằng `localize`; câu tình huống có tên XE LỚN ĐANG CHỌN (6 loại xe) đi qua `game/levels/levelText.ts` – thay tên xe bằng {xe}/{Xe} rồi tra mẫu, tên xe dịch riêng; khung lái dùng chung `pages/Drive/driveShared.tsx` dịch ở khu vực `laiXe`), `gocNhin` (Góc nhìn đa tình huống `game/levels/goc-nhin-da-tinh-huong/`: Game (danh sách tình huống), DynGame, SeatRig (nhãn gương 3D), TopDown2D; dữ liệu 8 tình huống `scenarios.ts` dịch bằng `localize` trong DynGame – dữ liệu gốc vẫn đưa vào bộ chấm; cấu hình màn LEVEL nằm trong khu vực `choi` vì `LevelShell` dịch nó; tên kênh nhìn `CHANNEL_TEXT` lấy từ màn ghế tài xế), `tinhHuong` (Tình huống trên đường `/tinh-huong`: `pages/Situations/` SituationsHome, SituationPage, SituationsPrint + nhãn 3D trong `situations/SituationScene.tsx`, `OverpassWorld.tsx`, `SchoolStreetWorld.tsx`; nội dung 34 tình huống lấy từ database `sit_catalog` – trùng với `situations/` trong code nên từ điển lấy câu từ code; dữ liệu gốc vẫn đưa vào mô phỏng, chỉ dịch lúc hiển thị; tên biển trong cảnh dùng `bienBao`), `saHinh` (Sa hình A1 `pages/SaHinh/` – trang chủ, lịch sử, màn chơi SaHinhLab, chuẩn bị PrepSteps, kiểm tra bàn phím, phòng thi thử, màn hình giám khảo – + `game/sahinh/` PadSetup, bảng LED `CenterScene.tsx`, nhãn chặng 3D `Scene3D.tsx`; tên/giải thích lỗi trong `content/sahinhFaults.json`, bài tập, mức hỗ trợ, chất lượng hình, chữ trailer, phím/tay cầm dịch lúc hiển thị; chữ đặt trong vòng lặp màn chơi dùng `T(…)` đọc bản dịch mới nhất qua ref – `dictAreas.ts` quét riêng `T("…")`; trạng thái phòng `phaseLabel`/`failTitle` nhận `tx`; câu báo lỗi phòng `SA_ROOM_MESSAGES`/`SA_JOIN_ERRORS` trong `lib/saRoomApi.ts` dịch lúc hiển thị; LỜI LOA (giọng đọc `game/sahinh/voice.ts`) giữ tiếng Việt như trung tâm sát hạch thật – chữ hiện trên màn đã dịch; biển cố định trong cảnh trung tâm (cổng, “Không phận sự”, biển số xe) giữ tiếng Việt), `laiXe` (Lái xe góc nhìn thứ nhất `/choi/lai-xe…`: `pages/Drive/` DriveRoles, DriveMotorbike, DriveContainer, DriveResult, DriveFallback, TrafficDemo + khung lái dùng chung `driveShared.tsx` (HUD, nút chạm, menu tạm dừng; thông báo nổi lưu câu tiếng Việt, dịch lúc hiển thị; dòng “Căn cứ” dịch bằng `basisTx()` – nguyên văn luật giữ tiếng Việt) + `game/replay/ReplayCanvas.tsx`, `game/drive/DriverViewDiagram.tsx`, `TrafficCanvas2D.tsx`; lời nhắc lỗi `content/feedback.json`, 4 loại xe `game/drive/riders.ts`, tên tình huống `game/scenario/missions.ts` dịch lúc hiển thị; bản tóm tắt hiệu năng cho thầy cô (`perfLog.ts`) giữ tiếng Việt), `thiDau` (phòng thi học sinh `/thi`, `/thi/phong/:id`: `pages/Contest/` Join, StudentRoom, Play; câu báo lỗi `JOIN_ERRORS`/`ANSWER_ERRORS` và thông báo máy chủ trong `lib/contestRoomsApi.ts` dịch lúc hiển thị; tên đội, tên phòng do thầy cô đặt và nội dung câu hỏi giữ nguyên; trang thầy cô và máy chiếu ở khu vực `thiDauGv`), `choiNhanh` (giao diện Chơi nhanh `pages/Quick/` + `quick/` + khung câu hỏi dùng chung `contest/ui/QuestionView.tsx` và `components/fx/ServerCountdown.tsx` – nên Thi đấu cũng đổi nhãn theo thứ tiếng; câu báo lỗi `QUICK_MESSAGES`/`ANSWER_ERRORS`/`JOIN_ERRORS` trong `lib/quickApi.ts` dịch lúc hiển thị bằng `tx(message)`; nội dung câu hỏi máy chủ gửi xuống dịch ở tầng hiển thị bằng `contest/ui/quickText.ts` (GĐ3 đợt 2: câu tự sinh Ghép biển, biển ↔ xe, Sắp xếp xe ưu tiên – Điều 27, Tình huống 3D, Xe nào đi trước; mẫu câu ghép chuỗi trong SQL 043–045 tách ngược rồi tra mẫu, lời giải nhiều câu tách theo dấu chấm; tra lần lượt các từ điển `duongDen`, `tinhHuong`, `nhuongDuong`, `nhanBietXe`, `bienBao`, `luat36`; mã phương án/đáp án giữ nguyên; câu kho đề – bộ 600 câu, câu thầy cô soạn – giữ tiếng Việt; trích đoạn căn cứ giữ nguyên văn), `nhuongDuong` (Xe nào đi trước? `pages/Yield/` + Tự dựng ngã tư + `yield/`; chữ do Thuật toán E sinh – câu hỏi, phương án, lời giải, căn cứ – nằm trong mã băm câu nên KHÔNG sửa trong thuật toán: `yield/yieldText.ts` thay tên xe bằng {a}, {b}… rồi tra mẫu câu, dịch ở tầng hiển thị; lời giải của 300 câu máy sinh được test đối chiếu với từ điển), `kienThuc` (GĐ3 – bài học `/kien-thuc`: `pages/Knowledge/` KnowledgeList, Lesson + `components/LessonVisual.tsx`, `LessonPractice.tsx`, bài tập chọn làn `LaneDrill.tsx`; 7 bài `content/lessons.ts` (bài 6 Đi bộ và qua đường – Điều 30, khung `walk-rules`) dịch cả bài bằng `localize` trong Lesson – thứ tự phương án giữ nguyên nên máy chủ vẫn chấm đúng `lessonSubmit`; tên nguồn dịch, mã biển/mã tình huống giữ; nút Đọc bài và câu hỏi đọc bằng giọng thứ tiếng đang chọn; tiêu đề trang SEO `lessonMeta` vẫn tiếng Việt – để GĐ4), `trangPhu` (trang phụ: 404 `pages/NotFound.tsx`, Hỏi – đáp `pages/Faq.tsx` – câu hỏi/trả lời `content/faq.ts` dịch bằng `localize`, trích Luật 36 hiện bản dịch tham khảo kèm nguyên văn qua `QuoteLines`; `khaoSat` (khảo sát trước – sau: học sinh `pages/Eval/EvalTake.tsx`, thầy cô `pages/Teacher/eval/EvalTeacher.tsx`, bảng Excel `eval/stats.ts` – `evalSheets(…, tx, dateLocale)`; câu hỏi + lựa chọn máy chủ gửi (SQL 065) dịch lúc hiển thị, `dictAreas` đọc thẳng SQL 065 nên sửa câu hỏi ở migration mới thì cập nhật cả đường dẫn tệp trong `evalSqlTexts`; tên đợt thầy cô đặt giữ nguyên văn), `giaoVien` (Góc thầy cô `pages/Teacher/Teacher.tsx` – thống kê lớp, gợi ý tiết sinh hoạt, lời khuyên phụ huynh –, Thông tin trường `MySchool.tsx`, Tài khoản học sinh `StudentAccounts.tsx`; tên lỗi `MISTAKE_TITLES` và câu báo lỗi kiểm tra tên lớp/mật khẩu/địa chỉ/điện thoại trong `lib/schemas.ts` dịch lúc hiển thị; phiếu in phát học sinh `lib/printSlips.ts` giữ tiếng Việt; mã học sinh, tên lớp, tên trường giữ nguyên; trang thi đấu phía thầy cô ở khu vực `thiDauGv`), `thiDauGv` (thi đấu phía thầy cô `pages/Teacher/contest/*` – bộ đề, soạn bộ đề `setParts.tsx`, phòng thi, tạo phòng, điều hành phòng, điều hành trận `PlayPanel`, kết quả `ResultsPanel` – + khung xem trước câu `contest/ui/PreviewPanel.tsx` (dùng chung với kho đề quản trị) + màn hình máy chiếu `pages/Contest/Projector.tsx`; bảng trạng thái/nhật ký/độ khó/màu đội giữ tiếng Việt trong hằng và dịch lúc hiển thị; câu báo lỗi `contestSetsApi`/`contestRoomsApi` dịch bằng `tx(error)`; `setProblemText(code, titleOf, tx)`; tên đội mặc định dịch lúc tạo form; nội dung câu hỏi kho đề, nhãn khu vực, tên đội/phòng thầy cô đặt giữ nguyên; bảng Excel biên bản `contest/standings.ts` và phiếu mã chỗ `contest/printSeatCodes.ts` giữ tiếng Việt), `seo` (tiêu đề, mô tả trang `seo/meta.ts` – `trMeta`, `lessonMeta(l, tx)`… – và câu chỉ có ở HTML xuất sẵn `seo/pages.ts`); Nguồn `pages/Credits.tsx` – tên tác giả, ghi chú chỉnh sửa trong dòng ghi công giữ nguyên văn; Bố mẹ xác nhận `pages/ParentConsent.tsx`; Đặt lại mật khẩu, Đăng nhập lần đầu `pages/Account/`; câu báo lỗi lưu trong biến dịch lúc hiển thị bằng `tx(error)`; tiêu đề SEO của /hoi-dap, /nguon vẫn tiếng Việt – để GĐ4), `hoatDong` (Hoạt động: trang chủ Hoạt động, album, bài viết/video, Điểm nguy hiểm, gửi bài, yêu cầu gỡ ảnh `pages/Activity/*`; khối giao diện `activity/ui/*`, `activity/DocView.tsx`, làm mờ mặt `activity/faces/BlurEditor.tsx`; ngày theo thứ tiếng qua `currentLang()` trong `activity/publicApi.ts`; nhãn trong bảng hằng (loại nội dung, biểu cảm, lý do báo cáo, trạng thái) giữ tiếng Việt và dịch lúc hiển thị; danh mục/nhãn tạo sẵn ở SQL 055/056 dịch theo tên, tên quản trị viên thêm sau và nội dung bài (tiêu đề, thân bài, tên trường) giữ nguyên văn – bài viết có dòng báo hiển thị nguyên văn tiếng Việt), `luat36` (khung trích Luật 36 `components/LawQuote.tsx` và `PartBasisQuote` dùng ở mọi trang), `bienBao` (tên/ý nghĩa biển QCVN 41 + nhãn đọc màn hình `signs/SignIcon.tsx`); `RefQuote.tsx` (`QuoteLines`: bản dịch tham khảo + nguyên văn tiếng Việt chữ nhỏ); thanh tiến độ `components/fx/RoadProgress.tsx` dùng khoá `progress.*`; `dictAreas.ts` liệt kê câu cần dịch của từng khu vực (chỉ dùng trong test); test `src/i18n/dict.test.ts` báo câu tiếng Việt mới chưa có bản dịch. Trích luật nguyên văn giữ tiếng Việt. Build trên Windows phải chạy từ ổ `D:` viết HOA (chạy từ `d:` thì Rolldown gộp React hai lần → cả web lỗi "reading 'useContext'"; Vercel chạy Linux không bị). Chưa dịch: nội dung database, các trang khác, HTML xuất sẵn (SEO) |
| Đăng nhập, hồ sơ, phụ huynh | `website/src/pages/Login.tsx`, `website/src/pages/Profile.tsx`, `website/src/pages/Account/`, `website/src/pages/ParentConsent.tsx` | `website/src/lib/auth.tsx`, `website/src/lib/accountApi.ts`, `website/src/lib/roles.ts`, `website/src/lib/mfa.ts`; Edge `parent-consent`, `delete-account`, `manage-students`; SQL 008, 022, 026, 076 (ảnh đại diện tự tải) |
| Kiến thức và nội dung học tập | `website/src/pages/Knowledge/`, `website/src/pages/Admin/LearnContent.tsx` | `website/src/content/`, `website/src/learn/`, `website/src/lib/learnApi.ts`; SQL 042, 064 |
| Chuyên đề điểm mù | `website/src/pages/Topic/BlindSpot.tsx`, `website/src/pages/Topic/BlindSpotEasy.tsx`, `website/src/pages/Topic/BlindSpotLab.tsx` | `website/src/pages/Topic/StoryScene.tsx`, `website/src/game/vision/`, `website/src/game/logic/bigVehicles.ts`, `website/src/content/vehicleBlindSpots.ts` |
| Ba màn chơi điểm mù | `website/src/pages/Play/`, `website/src/game/levels/index.ts` | `website/src/game/levels/ghe-tai-xe/`, `website/src/game/levels/dung-vi-tri/`, `website/src/game/levels/den-truong/`; Edge `submit-score`; SQL 001, 010, 011, 022 |
| Góc nhìn đa tình huống (`/goc-nhin-da-tinh-huong`, menu Kiến thức) | `website/src/pages/Play/GocNhinDaTinhHuong.tsx` (khung `LevelShell` với `home`) | `website/src/game/levels/goc-nhin-da-tinh-huong/`: `Game.tsx` = danh sách chọn tình huống tự do (khởi động = nguyên `ghe-tai-xe/Game`, điểm = trung bình lần cao nhất mỗi mục); `sim.ts` (đèn chu kỳ 2 hướng `lightOn`/`crossAt`, người đi đường theo đèn, chạy song song `alongside`, xe lớn rẽ / chuyển làn / đi thẳng / lùi, xe đang chạy chậm `cruise`, va chạm – tái lập được; mỗi tình huống một loại xe `heavy` → `setHeavy`), `scenarios.ts` (8 tình huống: rẽ phải, lùi, xe buýt, container, xe bồn chuyển làn, cổng trường – hướng Tây, khởi hành – xe trộn bê tông, ban đêm; chỗ khuất theo phép tính tầm nhìn), `DynScene.tsx` (cảnh 3D, ban đêm `NightLights`, cọc tiêu, xe nền, góc nhìn "ngồi vào xe khác"), `traffic.ts` (chế độ Nhiều xe: dòng xe nền 8 làn, hạt giống cố định, tự bỏ làn cắt đường xe lớn – `withTraffic`), `SeatRig.tsx` (ngồi vào xe bất kỳ: buồng lái xe hai bánh của chế độ Lái xe hoặc mắt người lái ô tô / xe lớn + khung ảnh gương thật), `Weather.tsx` (trời mưa: hạt mưa quanh camera, trời u ám – nút "Trời mưa" ở danh sách), `Baked.tsx` (nướng mô hình xe nền thành 1 hình học – 1 lệnh vẽ/xe), đồ hoạ nhẹ tự bật khi < 30 FPS 2 giây (gương 256 px, vẽ thay phiên); trang SEO xuất sẵn ở `src/seo/pages.ts` (`gocNhinPage`), `sight.ts`, `pick.ts` (chạm trúng ảnh trong gương), `ActorModels.tsx` (xe hai bánh có gương), `score.ts`; kiểm tra `npm run check:goc-nhin`; SQL 069 (màn không tính vào chứng nhận tuần – cột `levels.in_weekly_certificate`) |
| Game 3D đã gỡ 06/12/2026 (`/hanh-trinh-den-truong`, `/game-3d`, `/game-3d-lab`) | Chủ dự án dừng phát triển game để giảm dung lượng triển khai Vercel. Code cũ (`src/journey/`, `src/gamestudioV2/`, `public/journey/`, `public/gs2/`, admin `/admin/hanh-trinh`, `/admin/phan-mo-dau-game`) còn trong lịch sử git – commit cuối còn game: a73ad11. Bảng DB của migration 070–075 vẫn giữ. | |
| Lái xe và giao thông tự chạy | `website/src/pages/Drive/` (vai xe hai bánh: `DriveMotorbike.tsx`, chọn xe qua `?xe=`) | `website/src/game/drive/` vẽ và điều khiển (4 loại xe hai bánh: `riders.ts`; buồng lái theo kiểu xe: `MotorbikeRig.tsx`, dùng chung với Sa hình); `website/src/game/traffic/` engine; `website/src/game/logic/` hình học, chuyển động |
| Kiểm tra xe trước khi đi (trò 3D) | `website/src/pages/Topic/VehicleCheck.tsx` (`/chuyen-de/kiem-tra-xe`) | `website/src/checkup/checkup.ts` (mục kiểm, lượt theo hạt giống, chấm điểm); mô hình `website/src/explode/`; căn cứ `website/src/content/vehicleParts.ts` (Nghị định 151, 168, QCVN 68), khung trích `website/src/components/PartBasisQuote.tsx` |
| Sạc pin xe điện an toàn (trò SVG) | `website/src/pages/Topic/ChargingSafety.tsx` (`/chuyen-de/sac-pin-an-toan`) | `website/src/charging/charging.ts` (8 điểm, lượt theo hạt giống, chấm điểm; trích nguyên văn khuyến cáo Bộ Công an 25/07/2023 – `Doc/Văn Bản luật/_text/VB12_BCA_sac-xe-dien.txt`) |
| Sa hình A1, giám khảo, phòng thi | `website/src/pages/SaHinh/` | `website/src/game/sahinh/`, `website/src/lib/saHinhApi.ts`, `website/src/lib/saRoomApi.ts`, `website/src/content/sahinhFaults.json`; SQL 027–030 |
| Thư viện tình huống, clip 3D | `website/src/pages/Situations/` | `website/src/situations/catalog.ts`, `website/src/situations/data/`, `website/src/situations/sim.ts`, `website/src/situations/QuickClip.tsx`, `website/src/lib/situationApi.ts`; SQL 031, 032, 039, 044 |
| Tình huống biến đổi theo seed | `website/src/pages/Scenario/`, `website/src/scenarioA/` | `website/src/lib/scenarioApi.ts`, `website/supabase/functions/_shared/algo/`, Edge `scenario-play`; SQL 038 |
| Nhường đường, tự dựng ngã tư | `website/src/pages/Yield/`, `website/src/yield/` | `website/src/lib/yieldApi.ts`, `website/supabase/functions/_shared/algo/yield/`, Edge `yield-play`; SQL 040, 041; dịch chữ máy sinh: `website/src/yield/yieldText.ts` (từ điển `nhuongDuong`); xe trong cảnh 3D (16 loại, học sinh lái xe hai bánh): `website/src/yield/SceneVehicle.tsx`; bảng chọn → cảnh + TỰ SINH tình huống có mã (?ma=&muc=, thuần TS, test): `website/src/yield/builderModel.ts`; thẻ "Câu trong đề thi" (`?de=<số câu>`): `src/yield/YieldOfficial.tsx` dựng 3D các câu Chương VI đã mô tả trong `chuong6.ts` (chỉ câu Thuật toán E khớp đáp án chính thức), hình gốc ở `public/de-thi-600/cau-<số>.jpeg`; `YieldScene3D` nhận `tags` (chữ trên bong bóng từng xe) |
| Chơi nhanh một mình / phòng | `website/src/pages/Quick/`, `website/src/quick/` | `website/src/lib/quickApi.ts`, `website/src/contest/ui/QuestionView.tsx`, `website/src/contest/ui/quickText.ts` (dịch câu máy chủ gửi); Edge `quick-room`, `quick-media`; SQL 023, 043–047 |
| Thi đấu, bộ đề, điều hành, máy chiếu | `website/src/pages/Contest/`, `website/src/pages/Teacher/contest/` | `website/src/contest/`, `website/src/lib/contestApi.ts`, `website/src/lib/contestRoomsApi.ts`, `website/src/lib/contestSetsApi.ts`; SQL 012–021 |
| Kho đề, nhập câu, media thi | `website/src/pages/Admin/contest/` | `website/src/contest/importer.ts`, `website/src/contest/tiles.ts`, `website/src/lib/contestBasis.ts`; Edge `contest-media`; SQL 012, 013, 016, 019, 080 (đủ 600 câu: 135 câu ô tô nhãn `o-to` – học sinh không gặp, giáo viên chọn nhãn mới lấy; đáp án tối đa 600 ký tự); tệp nhập sinh bằng `scripts/bo600/make_import.py` (465 câu, 016) và `scripts/bo600/make_import_oto.mts` (135 câu ô tô) |
| Khảo sát trước–sau | `website/src/pages/Eval/EvalTake.tsx`, `website/src/pages/Teacher/eval/EvalTeacher.tsx` | `website/src/eval/questions.ts`, `website/src/eval/stats.ts`, `website/src/lib/evalApi.ts`; SQL 065; `website/supabase/tests/evalPrepost.test.ts` |
| Con đường đến trường | `website/src/pages/Route/`, `website/src/route/` | `website/src/route/stations.ts`, `website/src/route/scene.ts`, `website/src/learn/store.ts` |
| Mũ bảo hiểm, cấu tạo và nhận biết xe | `website/src/pages/Topic/Helmet.tsx`, `website/src/pages/Topic/Vehicles.tsx`, `website/src/pages/Topic/VehicleTypes.tsx` | `website/src/helmet/`, `website/src/explode/`, `website/src/vehicles3d/`, `website/src/content/roadVehicles.ts`, `website/src/learn/` |
| Bảng xếp hạng, huy hiệu, chứng nhận | `website/src/pages/Leaderboard.tsx`, `website/src/pages/Badges.tsx`, `website/src/pages/Certificates.tsx`, `website/src/pages/Verify.tsx` | `website/src/lib/rankApi.ts`, `website/src/lib/badgeApi.ts`, `website/src/badges/`, `website/src/lib/api.ts`; SQL 024, 025, 048–054, 063, 079 (đáp án câu hỏi cuối bài `lesson_keys()` bản mới – `npm run badge:lessons` ghi vào 079) |
| Bài viết, album, video, điểm nguy hiểm | `website/src/pages/Activity/`, `website/src/pages/Admin/activity/` | `website/src/activity/`, Edge `activity-media`; SQL 055–062; `website/api/hoat-dong.js`, `website/api/_activity-ssr.js` |
| Skin, decal, kiểu xe xuất bản | `website/src/pages/Admin/VehicleSkins.tsx` | `website/src/game/skins/`, `website/src/lib/skinsApi.ts`, `website/src/game/components/SkinDecal.tsx`; Edge `skin-media`; SQL 033–036 |
| Âm thanh, nhạc nền, đèn tín hiệu, đếm ngược, cảnh báo va chạm, lời đọc | `website/src/pages/Admin/FxSound.tsx` (`/admin/am-thanh-hieu-ung`, quyền `sound`) | `website/src/fx/` (catalog.ts danh mục mã + mặc định, synth.ts tiếng WebAudio + giọng lặp máy xe/phố nền/còi ưu tiên, spatial.ts tiếng có hướng trái/phải + xa/gần, street.ts useStreetAudio – tiếng đường phố ở tình huống 60 giây + lái xe (4 xe gần nhất), sound.ts phát tiếng / nhạc, store.ts bản quản trị + bật/tắt tiếng: mới vào im lặng, `fxActivityStart()` khi bắt đầu chơi/học; voice.ts lời đọc bằng giọng có sẵn trên máy, chọn giọng theo thứ tiếng (`speak(text, key, lang)`, `hasVoice(lang)`; mặc định tiếng Việt) – speechText đổi đơn vị/viết tắt (chỉ tiếng Việt), cắt câu, withChoices), `website/src/components/fx/` (TrafficLight, SoundToggle, Countdown, DangerAlert, useDangerFx – gắn cảnh báo đỏ/cam + rung khung vào một cảnh; đang dùng ở tình huống 60 giây, Tình huống biến đổi, thử va chạm mũ, chế độ lái `CrashOverlay`; answerFx – tiếng + pháo giấy khi đúng / rung khi sai (giữ dấu ✓/✗); RoadProgress – thanh tiến độ con đường; ServerCountdown – đèn đếm ngược theo giờ máy chủ (Chơi nhanh); Music – nhạc nền chỉ ở trang chủ + màn chủ phòng/máy chiếu; ReadAloud – nút “Đọc to” (prop `lang`: chỉ truyền thứ tiếng đang chọn khi nội dung đã dịch, như Tình huống trên đường và câu hỏi củng cố của màn chơi – `Quiz` prop `speakLang`; nhãn nút theo khoá `voice.*`) ở tình huống 60 giây, Tình huống biến đổi, `components/Quiz.tsx`, bài `/kien-thuc/:slug`, Chơi nhanh tự luyện qua prop `readAloud` của contest QuestionView – phòng thi/phòng nhiều máy không bật), `website/src/lib/fxApi.ts`, `public/audio/` (CC0) + `public/audio/music/` (nhạc nền Game 3D: CC BY 4.0 / Pixabay, ghi nguồn; `MUSIC_DEFAULTS` cho game3d.intro/lobby/play); SQL 066 (bảng fx_sounds, fx_music, fx_settings, fx_assets + kho site-audio) + 067 (thêm mã tiếng đường phố) + 068 (cài đặt lời đọc voice/voiceRate) + 074/075 (nơi phát nhạc Game 3D + tệp nhạc đi kèm); test `src/fx/fx.test.ts`, `supabase/tests/fxSound.test.ts` |
| Quyền, trường, giáo viên, học sinh, thống kê | `website/src/pages/Admin/`, `website/src/pages/Teacher/` | `website/src/lib/roles.ts`, `website/src/lib/adminUsersApi.ts`, `website/src/lib/adminStatsQuick.ts`, `website/src/lib/api.ts`; kiểm tra RPC SQL tương ứng |
| SEO, chia sẻ, trang tĩnh | `website/src/seo/meta.ts`, `website/src/seo/pages.ts` (`seoPages(lang)` dựng trang cho từng thứ tiếng; `src/seo/seoTx.ts` gộp mọi từ điển theo câu lúc build – chỉ SSR, không nhập từ mã trình duyệt) | `website/scripts/prerender.mjs` (5 thứ tiếng: tiếng Việt không tiền tố, `/en`, `/zh`, `/ja`, `/ko` + hreflang, `og:locale`, sitemap kèm đường dẫn thay thế), `website/vercel.json`, `website/api/`, `website/index.html`; đường dẫn theo thứ tiếng phía trình duyệt: `bootLang`/`routerBase`/`switchLang`/`langPath`/`appPathname` trong `src/i18n/index.ts` (router dùng tiền tố làm `basename`; đưa đường dẫn trang hiện tại vào `<Link to>` thì dùng `appPathname()`, không dùng `window.location.pathname`) |

Số SQL là mốc định hướng, không phải toàn bộ phụ thuộc. Tra lại tên hàm trong **mọi migration**, lấy định nghĩa cuối cùng theo thứ tự file.


## Bản đồ riêng cho 3D và vùng mù

| Cần thay đổi | Nơi đọc / sửa trước | Phần phải đối chiếu |
|---|---|---|
| Ngoại hình xe lớn | `website/src/game/components/BigVehicles.tsx`, `website/src/game/components/Truck.tsx` | `website/src/game/vision/VisionVehicle3D.tsx`, `website/src/game/vision/model3d.ts`, `website/src/game/skins/` tùy cảnh sử dụng |
| Xe đạp, xe điện, xe máy và SVG | `website/src/vehicles3d/models.tsx`, các model trong `website/src/vehicles3d/`, `website/src/vehicles3d/VehicleSvg.tsx` | `website/src/content/roadVehicles.ts`, `website/src/explode/` nếu đổi cấu tạo |
| Kích thước xe, gương, mắt tài xế | `website/src/game/vision/specs.ts` | `website/src/game/vision/scene.ts`, `website/src/game/vision/model3d.ts`, dữ liệu sinh trong `website/src/game/vision/data/` |
| Tia nhìn, gương, che khuất | `website/src/game/vision/query.ts`, `website/src/game/vision/trace.ts` | Test trong cùng thư mục; so kết quả truy vấn thời gian thực với bản đồ tính sẵn |
| Vùng quét khi rẽ, hình học xe | `website/src/game/vision/sweep.ts`, `website/src/game/logic/geometry.ts`, `website/src/game/logic/truck.ts`, `website/src/game/logic/bigVehicles.ts` | Cảnh game và điều kiện chấm an toàn phải khớp chuyển động |
| Canvas, camera, hiệu năng, fallback | `website/src/game/components/SafeCanvas.tsx`, `website/src/game/components/CameraRig.tsx`, `website/src/game/components/FrameLimiter.tsx` | `website/src/lib/webgl.ts`, bản `Board2D.tsx`/`Ride2D.tsx` của màn liên quan |
| Phong cách hoạt hình (màu, viền, bóng tròn, chế độ quay `?quay=1`) | `website/src/game/theme.ts` (bảng màu, ánh sáng), `website/src/game/components/Toon.tsx` (`ToonSky`, `ToonLights`, `InkOutline`, `BlobShadow`, `isQuay`), `website/src/lib/quay.tsx` (`QuayHost`/`QuayInner`: khi `?quay=1` trang mở lại trong iframe 540×960 – "điện thoại ảo", bố cục điện thoại; màn chơi giữ nút bấm, trang xem cảnh để SafeCanvas phủ kín – chỉ một canvas/trang; `quayZoom` chỉnh độ phóng trang xem mô hình) | `SafeCanvas.tsx` (khung quay 540×960 × dpr 2), vỏ viền xe nền `createHull` trong `game/drive/vehicleModels.ts`; trang xem xe `vehicles3d/`, `explode/` giữ vật liệu thật |
| Người đi xe hai bánh trong cảnh chơi | `website/src/game/components/Scooter.tsx` (`ride`: xe đạp điện / xe đạp / xe gắn máy) → `RiderModel.tsx` (mô hình xe chi tiết `vehicles3d/` + mũ `helmet/HelmetScene` + người tay chân IK), `Baked.tsx` (gộp lưới theo màu, dựng một lần), `game/drive/riderPose.ts` (tư thế ngồi, TS thuần) | Điểm mẫu tầm nhìn `game/drive/rider.ts` lấy cùng `riderPose` – sửa hình thì kiểm `ghe-tai-xe/logic.test.ts`; tình huống chọn xe qua `Actor.ride` |
| Xe máy chạy nền (dòng xe giao thông, Sa hình, xem trước admin "Xe máy chạy nền") | `website/src/game/drive/detailedBikes.tsx` (`DetailedBikeBaker`: dựng ẩn xe chi tiết `vehicles3d/` – tay ga = xe máy điện `eScooter`, xe số = xe gắn máy `moped`, xe đạp điện – + học sinh mũ gọn, nướng thành phần sơn/phần cố định màu theo đỉnh, bỏ chi tiết < 1,4 cm, giảm lưới bằng `meshoptimizer` còn ~7.800 tam giác/xe), `detailedBikeStore.ts` (kho đã nướng, không nhập React component) | `game/drive/vehicleModels.ts` (`createStyledModel`/`createHull` dùng bản chi tiết khi đã nướng, trước đó tạm khối hộp; `LAMPS.motorbike` vị trí xi nhan), nơi gắn baker: `TrafficView.tsx`, `game/sahinh/CenterScene.tsx`, `pages/Admin/skins/SkinPreview.tsx`; xem nhanh `/xem-mau-xe?xe=dong-xe-may` (`&goc=ngang|tren`) |

Toạ độ mô hình vùng mù: `u` sang phải, `v` về phía trước, `z` lên trên; gốc tại tâm cản trước ở mặt đường. Đây là hệ cục bộ của logic, **không tự áp nó làm hệ trục Three.js**; đọc phép chuyển đổi của renderer hiện tại.

Tài liệu phương pháp: [vung-mu-phuong-phap.md](vung-mu-phuong-phap.md), [vung-mu-thong-so.md](vung-mu-thong-so.md). Các script `vision:*` có thể sinh lại dữ liệu/tài liệu; đọc script và nơi ghi file trước khi chạy.

## Hợp đồng dữ liệu dễ ảnh hưởng nhiều màn

- **Câu hỏi dùng chung:** `website/src/contest/types.ts` → `website/src/contest/roundView.ts` → `website/src/contest/ui/QuestionView.tsx`. Component này được dùng trong Thi đấu, Chơi nhanh, xem trước; phân biệt trạng thái đọc đề, trả lời, đóng câu và chế độ spectator. Chấm ở server; đồng hồ UI chỉ hiển thị.
- **Thuật toán dùng chung:** `website/supabase/functions/_shared/algo/` được cả Edge Functions và một số module frontend import. Đổi sinh câu, seed hoặc phiên bản thuật toán cần kiểm tra cả hai phía; đọc `ENGINE_VERSION`, hash và golden tests ở nơi liên quan.
- **Nội dung học tập:** `website/src/learn/codeContent.ts` gom dữ liệu code; `website/src/learn/store.ts` dùng dữ liệu dự phòng rồi nhận catalog database khi tải được. Nội dung admin sửa trong database có thể khác bản code; cần kiểm tra đúng lớp khi xử lý lỗi nội dung.
- **Khảo sát:** SQL `065_eval_prepost.sql` giữ đáp án/chấm điểm, frontend có chữ và căn cứ trong `website/src/eval/questions.ts`; test đối chiếu câu và lựa chọn. Bài trước chỉ trả tổng điểm, bài sau có chi tiết. `website/src/eval/stats.ts` ghép bài bằng số thứ tự trong cùng đợt; không biến bài thiếu thành điểm 0.
- **Cấu hình:** `website/src/lib/supabaseConfig.ts` đọc biến môi trường và xác định demo; `website/src/lib/supabase.ts` tạo client. Dùng `website/.env.example` làm tài liệu cấu hình. Không suy ra chế độ demo hỗ trợ đầy đủ mọi luồng cần server.

## Dữ liệu sinh tự động và nguồn gốc

| Nguồn cần sửa / đọc | Script | Đầu ra / lưu ý |
|---|---|---|
| Nội dung code mà `website/src/learn/codeContent.ts` tổng hợp; `website/src/learn/seedSql.ts` dựng SQL | `website/scripts/gen_learn_seed.ts` (`npm run learn:seed`) | Vùng `SEED:BEGIN`/`SEED:END` trong SQL 042 và 064. Script ghi cả hai file; kiểm diff sau khi chạy |
| Văn bản nguồn Điều 27 theo đường dẫn trong script | `website/scripts/gen_dieu27.ts` | `website/src/content/dieu27.ts`; file có đánh dấu không sửa tay |
| `website/src/quick/priorityData.ts`, tham chiếu Điều 27 | `website/scripts/gen_quick_priority.ts` (`npm run quick:priority`) | Dữ liệu SQL 045, có test đối chiếu |
| `website/src/game/vision/specs.ts` và các đầu vào vision liên quan | Các script `website/scripts/vision_*.ts`; lệnh `vision:*` trong package | Bản đồ vùng mù, calibration, hình và tài liệu: xem từng script, không chạy tất cả chỉ để đổi giao diện |
| Khóa `LAW36` / `OTHER_LAWS` xuất hiện trong mã nguồn (tình huống, trạm, hỏi đáp…) | `website/scripts/gen_law_usage.mjs` (chạy đầu `npm run build`) | `website/src/content/lawUsage.json` – cột "nơi dùng" ở `/minh-bach` (`src/pages/Transparency.tsx`). Thêm khu vực mới có trích luật → thêm vào `AREAS` của script (script cảnh báo tệp chưa gán). Nguồn văn bản của các phần mới: `src/content/legalSources.ts` |
| Danh sách trang / nội dung SEO | `website/scripts/prerender.mjs` | HTML trong `website/dist/`; `--sync-vercel` cập nhật rewrite trong `website/vercel.json` |

Không sửa trực tiếp `node_modules/`, `dist/` hoặc chép tài sản từ `Doc/` vào bản build mà chưa kiểm tra nơi sử dụng. Không coi file nguồn có trong máy là chắc chắn đã được Git theo dõi.

## Lệnh kiểm tra theo phạm vi

Chạy tại `website/`. Script chính xác và dependency nằm trong [package.json](../package.json); cấu hình test/build ở [vite.config.ts](../vite.config.ts).

| Phạm vi | Lệnh |
|---|---|
| Chạy web cục bộ | `npm run dev` |
| TypeScript app và cấu hình build | `npm run typecheck` |
| Logic/UI hỗ trợ câu hỏi Thi đấu | `npm test -- src/contest` |
| RPC và quyền Thi đấu | `npm test -- supabase/tests/contest` |
| Khảo sát | `npm test -- src/eval supabase/tests/evalPrepost.test.ts` |
| Vùng mù / hình học | `npm test -- src/game/vision src/game/logic` |
| Engine giao thông | `npm test -- src/game/traffic` |
| Nội dung học tập / seed | `npm test -- src/learn supabase/tests/learnContent.test.ts` |
| Căn cứ nội dung | `npm run check:content` |
| Kiểm tra tình huống | `npm run scenario:validate` |
| Toàn bộ unit và database tests | `npm test` |
| Build production + kiểm nội dung + prerender | `npm run build` |
| Xem bản build | `npm run preview` |

`website/supabase/tests/harness.ts` chạy các migration `NNN_*.sql` theo tên file trên PGlite. `website/supabase/tests/supabase-stubs.sql` giả lập các phần Supabase đặc thù. Test này không dùng database thật và không thay thế thử Auth/Realtime/Storage/Edge Functions trên môi trường triển khai.

Vitest hiện dùng môi trường Node và nhận file `.test.ts`; không có nghĩa các tương tác React đã được kiểm thử trình duyệt. Với thay đổi UI, kiểm tra route, khung điện thoại, điều khiển bàn phím/cảm ứng và các trạng thái cần thiết. Với sửa tài liệu, chỉ cần kiểm liên kết/đường dẫn và diff.

Không tự chạy `website/scripts/load/contest-load.mjs` khi chỉ cần unit test: script kiểm tải có thể thao tác trên Supabase thật. Workflow keep-alive không phải pipeline CI kiểm thử/build.

## Tìm nhanh khi nhận tác vụ mới

```powershell
# Từ gốc repository: tìm route hoặc component được dùng ở đâu
rg -n 'QuestionView|EvalTake|BlindSpot' website/src

# Tìm API/RPC, định nghĩa SQL và test của một hàm
rg -n 'eval_submit' website/src website/supabase

# Tìm mọi lần ghi đè định nghĩa SQL của một hàm
rg -n 'create or replace function public\.contest_answer' website/supabase/migrations

# Tìm test theo tính năng
rg --files website/src website/supabase/tests -g '*eval*' -g '*vision*'

# Xem thay đổi trước khi kết thúc
 git diff --check
 git status --short
```

Khi thêm module/route hoặc thay nguồn dữ liệu, cập nhật hàng tương ứng trong bản đồ. Không ghi số test hay tuyên bố “đã triển khai” vào đây nếu không có kiểm chứng hiện tại.
