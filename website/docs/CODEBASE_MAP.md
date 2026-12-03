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
| Đăng nhập, hồ sơ, phụ huynh | `website/src/pages/Login.tsx`, `website/src/pages/Profile.tsx`, `website/src/pages/Account/`, `website/src/pages/ParentConsent.tsx` | `website/src/lib/auth.tsx`, `website/src/lib/accountApi.ts`, `website/src/lib/roles.ts`, `website/src/lib/mfa.ts`; Edge `parent-consent`, `delete-account`, `manage-students`; SQL 008, 022, 026 |
| Kiến thức và nội dung học tập | `website/src/pages/Knowledge/`, `website/src/pages/Admin/LearnContent.tsx` | `website/src/content/`, `website/src/learn/`, `website/src/lib/learnApi.ts`; SQL 042, 064 |
| Chuyên đề điểm mù | `website/src/pages/Topic/BlindSpot.tsx`, `website/src/pages/Topic/BlindSpotEasy.tsx`, `website/src/pages/Topic/BlindSpotLab.tsx` | `website/src/pages/Topic/StoryScene.tsx`, `website/src/game/vision/`, `website/src/game/logic/bigVehicles.ts`, `website/src/content/vehicleBlindSpots.ts` |
| Ba màn chơi điểm mù | `website/src/pages/Play/`, `website/src/game/levels/index.ts` | `website/src/game/levels/ghe-tai-xe/`, `website/src/game/levels/dung-vi-tri/`, `website/src/game/levels/den-truong/`; Edge `submit-score`; SQL 001, 010, 011, 022 |
| Góc nhìn đa tình huống (`/goc-nhin-da-tinh-huong`, menu Kiến thức) | `website/src/pages/Play/GocNhinDaTinhHuong.tsx` (khung `LevelShell` với `home`) | `website/src/game/levels/goc-nhin-da-tinh-huong/`: `Game.tsx` = danh sách chọn tình huống tự do (khởi động = nguyên `ghe-tai-xe/Game`, điểm = trung bình lần cao nhất mỗi mục); `sim.ts` (đèn chu kỳ 2 hướng `lightOn`/`crossAt`, người đi đường theo đèn, chạy song song `alongside`, xe lớn rẽ / chuyển làn / đi thẳng / lùi, xe đang chạy chậm `cruise`, va chạm – tái lập được; mỗi tình huống một loại xe `heavy` → `setHeavy`), `scenarios.ts` (8 tình huống: rẽ phải, lùi, xe buýt, container, xe bồn chuyển làn, cổng trường – hướng Tây, khởi hành – xe trộn bê tông, ban đêm; chỗ khuất theo phép tính tầm nhìn), `DynScene.tsx` (cảnh 3D, ban đêm `NightLights`, cọc tiêu, xe nền, góc nhìn "ngồi vào xe khác"), `traffic.ts` (chế độ Nhiều xe: dòng xe nền 8 làn, hạt giống cố định, tự bỏ làn cắt đường xe lớn – `withTraffic`), `SeatRig.tsx` (ngồi vào xe bất kỳ: buồng lái xe hai bánh của chế độ Lái xe hoặc mắt người lái ô tô / xe lớn + khung ảnh gương thật), `Weather.tsx` (trời mưa: hạt mưa quanh camera, trời u ám – nút "Trời mưa" ở danh sách), `Baked.tsx` (nướng mô hình xe nền thành 1 hình học – 1 lệnh vẽ/xe), đồ hoạ nhẹ tự bật khi < 30 FPS 2 giây (gương 256 px, vẽ thay phiên); trang SEO xuất sẵn ở `src/seo/pages.ts` (`gocNhinPage`), `sight.ts`, `pick.ts` (chạm trúng ảnh trong gương), `ActorModels.tsx` (xe hai bánh có gương), `score.ts`; kiểm tra `npm run check:goc-nhin`; SQL 069 (màn không tính vào chứng nhận tuần – cột `levels.in_weekly_certificate`) |
| My journey to school – Hành trình đến trường (`/hanh-trinh-den-truong`, bản thử, menu Chơi) | `website/src/pages/Play/HanhTrinhDenTruong.tsx` → `website/src/journey/ui/JourneyGame.tsx` (chọn 6 cách đi, màn chuẩn bị: người đưa / loại xe / mũ bảo hiểm / dây đai / kiểm tra xe công nghệ, nút lên – xuống xe, hộp chọn cách xuống xe, HUD, sổ lỗi, tổng kết), `JourneyScene.tsx` (cảnh 3D), `Joystick.tsx`, `MiniMap.tsx`; màn tải `LoadingScreen.tsx` (tiến trình thật theo dữ liệu tải – `fetchJsonProgress` trong `session.ts`, mẹo an toàn lấy từ `mistakes.ts`, nút “Bắt đầu hành trình” gọi `fxActivityStart` mở khoá âm thanh), hộp `JourneyCredits.tsx` (Bản quyền & Nguồn tài nguyên), bóng mờ giả `blobShadow.ts` (dưới gầm xe `ToyTraffic`, chân người `ToyCrowd`, học sinh / xe chở); móc kiểm thử `window.__journeyRun/__journeyGl/__journeyScene` chỉ khi dev hoặc build với `VITE_JOURNEY_DEBUG=1`; màn mở đầu “nhìn từ vệ tinh” `IntroSatellite.tsx` (Canvas 2D: kết nối vệ tinh → toàn cảnh 10 km → giới thiệu → dò tìm & khoá nhà ngẫu nhiên `JourneyWorld.pickStartHome` / `route.ts pickHomeSpot` → lao xuống; dữ liệu `public/journey/tdn/overview.json` sinh bằng `scripts/journey/overview.py` + `graph.json`), sau đó chọn cách đi theo khoảng cách nhà (`JourneyWorld.tripOptions`, `TripChoice.home`), vào cảnh 3D camera sà xuống + nhân vật đáp xuống (`JourneyScene` LAND_TIME); sổ lỗi theo tài khoản: lượt về tới trường tự lưu khi đã đăng nhập + được lưu điểm (`Summary`), thẻ “Sổ lỗi của em” ở màn chọn cách đi (`MyHistory`) – `website/src/lib/journeyApi.ts`, SQL 070 (`journey_runs`, `journey_run_save` tính lại điểm an toàn trên máy chủ, `journey_my_runs`, `admin_journey_runs`), quản trị `website/src/pages/Admin/JourneyResults.tsx` (`/admin/hanh-trinh`, quyền `scores` + 2 lớp), test `supabase/tests/journeyLog.test.ts` | `website/src/journey/`: `roadnet.ts` (đường OSM → mạng làn của `game/traffic`: gom nút giao, cắt vòng tròn, làn suy theo loại đường, làn nối Bezier, đèn 2 pha theo trục), `walknet.ts` (vỉa hè / vạch qua đường OSM, chỉ mục "đang ở lòng đường / vạch"), `peds.ts` (người đi bộ tự đi, qua đường theo đèn hoặc khi vắng xe), `player.ts` (đi bộ / xe đạp / xe đạp điện 25 km/h / xe máy 50cc `moto` – `MOTO50`, chỉ học sinh đủ 16 tuổi: màn chuẩn bị hỏi tuổi, trích Điều 59 khoản 1 điểm a / ngồi xe `ride`; quãng phanh theo loại xe `twoWheelSpec` / `brakeDistance`; độ nghiêng vào cua `lean`; va chạm tòa nhà; va chạm xe bật lùi trong `world.ts collideVehicles`; hình: `ui/ToyRiders.tsx PlayerBike` nghiêng cả xe + khớp lái `makeSteerable` quay bánh trước, tay lái, chân đạp theo giò đạp `chars/pedal.ts` (giò đạp ảo theo tỉ lệ chân đồ chơi + IK hai khớp, test `chars/pedal.test.ts`); SQL 071 thêm cách đi `moto` + lỗi `xe-may-tren-via-he`), vùng mù xe lớn GĐ3: `world.ts` `JourneyRun.blind` (xe lớn em đang ở trong vùng mù, `danger` khi xe rẽ / bật xi nhan), `failed` (thua: va chạm xe đang chạy, hoặc ở vùng mù xe đang rẽ quá `BLIND_FAIL_S`), `blindTotal`; `JourneyScene` vẽ thường trực vùng mù (vàng, đỏ nhấp nháy khi em ở trong) cho 4 xe lớn gần nhất từ `HEAVY[id].blindParts`, rung camera, ngồi ghế lái xe lớn `cab` dùng lại `game/levels/goc-nhin-da-tinh-huong/SeatRig.tsx` (gương thật của xe, cắt gần 0,7 m che đầu tài xế đồ chơi); `JourneyGame` thanh cảnh báo + đếm ngược, tiếng `ui.tick` / `alert.near` / `alert.crash`, rung, nút / phím V “Ngồi vào cabin tài xế”, màn thua + điểm kỹ năng (chỉ hiện, không lưu); lượt thua lưu `arrived = false`, SQL 072 sửa `journey_my_runs` (đúng giờ / an toàn cao nhất chỉ tính lượt tới trường, thêm `failed`), bảng thông số phương tiện GĐ4 `vehicles.ts` (`MODE_SPECS` đi bộ / xe đạp / xe đạp điện / xe máy 50cc: tốc độ, phanh tra từ `player.ts`, chiều cao người + loại người tra vùng mù theo `game/vision/specs.ts PERSONS`, tầm mắt camera = đỉnh đầu − 0,12 m, `bodyPoints` đầu / đuôi xe hai bánh; `world.playerHidden` tra bảng vùng mù tính sẵn `visionTable` đúng loại người – nạp `loadVisionTable` lúc khởi động, container và lúc chưa có bảng dùng đa giác chung; `JourneyScene` vẽ vùng mù theo loại người bằng `zonesForFile`), hộp `ui/VehicleSpecs.tsx` (Bảng thông số phương tiện ở màn chọn cách đi), vỏ `.glb` tuỳ chọn `shells.ts` (đọc / kiểm tra `public/journey/models/models.json`: tên tệp, tác giả, nguồn, giấy phép CC0 / CC BY / CC BY-SA / MIT) + `ui/GlbShell.tsx` (`useGLTF` + bộ giải mã Draco tự đặt `public/draco/gltf/`, tự co giãn theo khung xe, lỗi → xe đồ chơi), hướng dẫn `website/docs/journey-glb.md`, xuất phát từ nhà `home.ts` (`pickHomeDoor`: căn nhà ở 25–350 m² gần điểm nhà, ưu tiên bên phải chiều đi và không chật; học sinh đứng mép vỉa hè trước cửa, quay dọc phố; `Trip.home` + biển “Nhà em” `ui/GuideView.tsx HomeMarker`), chỉ đường `nav.ts` (`nextManeuver` / `maneuverText` “Rẽ phải sau 80 m”, `guidePath` vạch sát lề phải – xe cách mép 1,2 m, đi bộ trên vỉa hè, hẻm thì giữa lối) + `ui/GuideView.tsx GuideRibbon` (vạch xanh mũi tên trôi) + `NavCard` trong `JourneyGame`; khởi động không đứng hình: bộ mô hình xe đồ chơi dựng trong Web Worker từ lúc màn tải (`chars/toyWorker.ts` → `chars/toyLibrary.ts` `preloadToyTraffic` / `toyTrafficNow`, container / rơ-moóc dựng ở luồng chính; trang xem thử dùng `buildToyTraffic` của toyLibrary), người đi bộ nướng trước lúc rảnh (`chars/bake.ts prebakeLooks`, khối cầu bao đặt sẵn), ảnh chữ biển hiệu / băng rôn / trạm xe buýt dùng lại (`kit/textures.ts`), `StreetKitView` dựng dần bằng bộ sinh (≤ 22 ms / khung, `onBuilt`), `JourneyScene` ẩn cảnh rồi vẽ nháp từng nhóm khối vào ảnh ẩn 1 × 1 (`ui/warmup.ts`: `compileAsync` trước – KHR_parallel_shader_compile – rồi vẽ để tải lên GPU) mới hiện cảnh và cho mô phỏng chạy, trang hiện màn chờ tới `onReady`; mặt đất vẽ theo thứ tự lớp (`renderOrder` âm, các lớp phẳng không ghi chiều sâu: nền → khu dân cư → cỏ / công viên / sân trường → nước → nhựa đường → vạch) – điện thoại không còn lớp cỏ đè mặt đường; điện thoại bật sẵn đồ họa nhẹ; hiệu ứng chậm khi mắc lỗi 0,6× trong 0,6 s; vùng mù: 10 giây đầu chỉ cảnh báo (`BLIND_GRACE_S`), thua sau 2,5 s; `mistakes.ts` (lỗi + mã luật đã đối chiếu, vùng mù xe lớn từ `heavy.ts`), `world.ts` (một lượt: hạt giống, nhà ngẫu nhiên, xe chở học sinh `Carrier` – xe máy tính trong `TrafficSim`, chọn làn nối / lượn sang làn cùng chiều `siblingLanes` theo tuyến, dừng cho học sinh lên – xuống `carrierStopGap`, xe buýt tới trạm đón khi học sinh đứng chờ, `board` / `alight`, gỡ kẹt nút giao; xe phanh khi thấy người qua `TrafficSim.obstacleGap`, đạo diễn tình huống xe lớn rẽ phải gần học sinh), `layout.ts` (tam giác mặt đường, vạch, vỉa hè; mặt đường nối tiếp ra ngoài bán kính mạng làn), `tiles.ts` (bản đồ 10 km chia ô 400 m `public/journey/tdn/` – giải mã, ghép các ô thành cửa sổ và dời gốc về tâm cửa sổ), `session.ts` (`JourneyWorld`: cửa sổ 420 m quanh học sinh, đi xa tâm 170 m thì dựng cửa sổ mới phía trước và chuyển người chơi + giờ + sổ lỗi sang; nhà xa tâm thì cửa sổ đầu dựng quanh nhà), `route.ts` (mạng đường gọn cả vùng `public/journey/tdn/graph.json` sinh bằng `scripts/journey/osm_graph.py`: A* nhà → trường – xe đạp / xe máy / ô tô theo chiều đường một chiều, xe buýt chỉ đường từ tertiary trở lên, `routeBetween`, `curbHeading` hướng chạy qua trạm, chọn nhà theo hạt giống: đi bộ 0,4–2 km, xe đạp 1–10 km; tiến độ dọc tuyến, nút có đèn), hành trình `Trip` nhiều chặng `Leg` trong `world.ts`, lập bằng `JourneyWorld.planTrip` (người thân / xe công nghệ: dừng sát lề phải gần cổng, cách nút giao ≥ 25 m rồi đi bộ; xe buýt: đi bộ ra trạm OSM gần nhà → xe buýt theo đường ngắn nhất giữa hai trạm (tuyến minh họa) → trạm gần trường → đi bộ; giờ xuất phát theo độ dài và tốc độ từng chặng; xe lệch tuyến / đi ngược / mất xe thì `recover` tua về lại tuyến, cộng thời gian đi đường vòng; tua nhanh `JourneyWorld.fastForward`: dừng trước ngã tư có đèn kế tiếp, tối đa 1,5 km, 350 m cuối phải tự đi; `placePlayer` đặt học sinh lên vỉa hè / mép làn), `busstops.ts` (trạm xe buýt OSM: tên, mái che, ghế; gắn vào làn xe buýt bên phải để xe buýt dừng đón `BUS_DWELL` giây trong `world.ts`), `ui/BusStopsView.tsx` (mái che / trụ biển trạm – biển minh họa), `ui/Crowd.tsx` (người đi bộ kiểu cũ, không còn dùng trong cảnh); nhân vật kiểu đồ chơi `chars/toy.ts` (dựng bằng khối three.js: đầu tròn, mặt mắt bóng + má hồng, tóc / mũ bảo hiểm / nón lá, áo có cổ, phù hiệu, khăn quàng, cặp, thùng hàng; `applyPose` đi bộ / ngồi xe; mức chi tiết high / low / tiny), `chars/bake.ts` (nướng thành một lưới màu theo đỉnh có khung xương 11 xương → 1 lệnh vẽ / người, lưới dùng chung theo vai), `chars/looks.ts` (25 vai người đi bộ + học sinh), `chars/toyVehicles.ts` (xe kiểu đồ chơi: xe tay ga, xe số, xe đạp, xe đạp điện, ô tô sedan / suv, xe buýt, xe tải – phần sơn / kính đánh dấu để vẽ hàng loạt; mức chi tiết `withLod`), `chars/toyTraffic.ts` (ghép người lái / người ngồi sau `seatToy`, gộp mỗi tổ hợp xe + người thành 3 lưới sơn / cố định / kính `flattenVehicle`; container giữ mô hình chuẩn `drive/vehicleModels.ts`), `ui/ToyTraffic.tsx` (dòng xe kiểu đồ chơi thay `TrafficView` trong cảnh: instancing theo tổ hợp, đèn xi nhan / phanh, bỏ xe xa 150 m), `ui/ToyRiders.tsx` (xe đạp / xe đạp điện của học sinh – bánh và giò đạp quay; xe chở của người thân / xe công nghệ đúng người lái đã chọn, học sinh ẩn khi góc nhìn 1), `ui/ToyCrowd.tsx` (người đi bộ kiểu đồ chơi trong cảnh), trang xem thử chỉ khi phát triển `/_toysheet.html` → `chars/devToy.ts`; "Bộ đồ họa phố Việt" (GĐ1.5): `kit/frontage.ts` (dãy nhà ống mặt phố từ đường viền OSM; số tầng giả định theo diện tích nền `guessFloors` khi dữ liệu không ghi; sân thượng bê tông + tum cầu thang / bồn nước `rooftops` (minh họa); mái dốc `pitched` chỉ khi có `roof:shape`; công trình có thật vẽ theo thẻ OSM: chiều cao, `building:colour`, `building:material` kính / đá, khối 3D `building:part` – vd. tháp kính Vincom 115 m; nhãn tên công trình; cột đèn chiếu sáng – lưới điện ngầm, cột điện + dây chỉ khi `power: "overhead"`; băng rôn – hạt giống), `kit/textures.ts` (ảnh vật liệu vẽ bằng canvas), `ui/StreetKitView.tsx` (chi tiết chia ô 140 m, ẩn ô ở xa; chế độ nhẹ tự bật khi FPS thấp), `ui/SchoolGate.tsx` (cổng + tường rào trường), `ui/PodiumView.tsx` (mặt tiền trung tâm thương mại, lối vào theo điểm cửa OSM, dốc hầm), `kit/overrides.ts` (thông tin người dùng bổ sung mà OSM không có – ghi nguồn, vd. dốc hầm Vincom), `ui/Person.tsx` (nhân vật có mặt mũi, nón lá / mũ bảo hiểm); dữ liệu chơi `public/journey/tdn/` (index.json + ô `i_j.json`, sinh bằng `scripts/journey/osm_tiles.py`, rồi ghép nhà Overture Maps vào chỗ OSM chưa vẽ bằng `scripts/journey/overture_merge.py` – bản ghi `src: "ov"`, id âm; tải nhà Overture quanh trường bằng `scripts/journey/overture_buildings.py` (DuckDB, chỉ đọc khung 10 km) → `D:\Dosm-data\overture-tdn-10km.parquet`; mặt nước + loại đất từ lớp base Overture (dữ liệu OSM đã ghép vùng nhiều mảnh, cắt theo ô, có lỗ `h`) bằng `scripts/journey/overture_base.py` – bản ghi `a` có `src: "ovb"`; `overture_merge.py` bỏ nhà dò từ ảnh nằm trên mặt nước; sau cùng `scripts/journey/road_clearance.py` cắt phần nhà nằm trong lòng đường + vỉa hè game vẽ (bỏ cả nhà nếu bị đè ≥ 50 %, vd. ga trên cao); thứ tự chạy lại: `osm_tiles.py` → `overture_base.py` → `overture_merge.py` → `road_clearance.py` → `overview.py`; đo thời gian dựng cửa sổ `scripts/journey/diag_window.ts` (vite-node); mặt nước chặn bước chân (`buildWaterIndex` trong `world.ts`, trừ trên đường / cầu); `layout.ts` tam giác hoá vùng bằng earcut (`earcut.d.ts`), tô nền mặt nước / cây cỏ / khu dân cư / công trình công cộng và rải cây minh họa trong công viên), `public/journey/tdn-core.json` (bản 420 m cũ, còn dùng cho test; © OpenStreetMap contributors, ODbL) sinh bằng `scripts/journey/osm_extract.py` (pyosmium, chạy trên máy người làm); chẩn đoán `scripts/journey/diag_net.ts`; test `src/journey/*.test.ts` (`carrier.test.ts`: chạy trọn hành trình người thân chở, xe buýt); thiết kế `Doc/my-journey-to-school/thiet-ke.md` (chỉ ở máy) |
| GameStudio V2 (`/game-3d`, độc lập với Hành trình V1) | `website/src/gamestudioV2/GameStudioV2.tsx` (luồng sảnh → chuẩn bị → đi tới điểm quan sát → qua đường → hoàn thành; camera TPS, ánh sáng, `?fps=1` đo khung hình); `character/StudentCharacter.tsx` (nhân vật GLB có xương + AnimationMixer); `environment/NguyenHueScene.tsx` + `environment/textures.ts` (phố Nguyễn Huệ dựng từ `public/gs2/maps/nguyen-hue.json`: đường, vạch, nhà ép khối, cây/đèn/ghế instanced, tháp UBND minh họa, bùng binh Cây Liễu, đèn của nhiệm vụ, dòng xe + đám đông dùng lại đồ chơi `journey/chars`); `hud/TouchJoystick.tsx`; `vehicle/BikeModel.tsx` (xe đạp/xe đạp điện GLB: bánh, đùi đĩa, bàn đạp, tay lái, chân chống, đèn) + `?xem=xe` phòng xem xe; `city/CityBuildings.tsx` (nhà phố GLB vẽ hàng loạt, tô màu tường) + `city/CityShowroom.tsx` (`?xem=nha`); `city/CityLayer.tsx` (vẽ thành phố theo ô gần/xa) + `city/CityPreview.tsx` (`?xem=thanhpho`, Nguyễn Huệ → Trần Đại Nghĩa); `CityStatic` trong NguyenHueScene dùng chung cho cảnh nhiệm vụ | Thuần TypeScript: `assets/registry.ts` (sổ asset GLB), `character/locomotion.ts` (chọn clip theo vận tốc), `world/slice.ts` (bố cục nhiệm vụ theo toạ độ OSM; hệ toạ độ +X = trái khi nhìn về UBND – không lật gương; `alignWestCarriageway` căn làn phía Tây; `RIDE` tuyến xe gắn máy), `world/mapData.ts`, `world/streetTraffic.ts` (dòng xe theo làn, đèn xe suy từ pha người đi bộ, có đỏ chung), `world/crowdSim.ts`, `vehicle/bikeKinematics.ts` (bánh lăn không trượt, đùi đĩa theo tỉ số truyền), `city/buildingLibrary.ts` (mô tả 24 mẫu nhà, bảng màu tường, `pickBuilding`), `city/worldGen.ts` (bộ sinh thế giới: hình chữ nhật bao, mặt tiền theo đường, dãy nhà phố, khối sau, khối cao, cây vỉa hè, cột đèn `streetLampSpots`), `city/landmarks.ts` (GĐ4: địa danh theo mặt bằng thật, bố cục khuôn viên trường TĐN), `city/landmarkModels.ts` (mô hình hoạt hình các toà biểu tượng + trường), `city/LandmarkShowroom.tsx` (`?xem=diadanh`), `character/riderGestures.ts` (ART-02: báo rẽ bằng tay, phanh, lên/xuống xe), `world/cameraAvoid.ts` (camera tránh cột/xe), `world/motoRide.ts` (đoạn chạy xe gắn máy trên làn xe phía Tây: xi nhan, nhìn gương, chuyển làn, đèn thứ hai, tấp lề, lỗi kèm trích Luật 2024), `city/farCity.ts` + `city/farCityGeometry.ts` + `city/FarCityLayer.tsx` (GĐ3: vùng xa R 10 km tải theo ô `public/journey/tdn`, LOD, giải phóng), `environment/textures.ts` (texture canvas: mặt tiền hoạt hình `cartoonFacadeTexture`, tầng trệt `shopfrontTexture`, nền/đường), `lobbyModel.ts`, `walkSim.ts` (+ vùng giới hạn), `movementProfile.ts`, `prepareMission.ts`, `objectives.ts`, `signalSim.ts`, `crossingDecision.ts`; `trafficSim.ts`/`safety.ts`/`pedSim.ts` là bản slice cũ (còn test, không còn dùng trong cảnh). Nguồn asset: `website/art-src/characters/build_students.py` (nhân vật + clip đi xe bake IK; `retarget_library.py` thêm 18 clip CC0 (KayKit `art-src/vendor/kaykit/`, Quaternius UAL `art-src/vendor/quaternius/`), test `assets/glb.test.ts`) và `website/art-src/city/build_buildings.py` (nhà phố Quaternius CC0 → `public/gs2/assets/city/`) và `website/art-src/vehicles/build_vehicles.py` + `bike_spec.py` (kích thước dùng chung, test `vehicle/bike.spec.test.ts` đối chiếu) (Blender 4.5 → `public/gs2/assets/*.glb`); bản đồ: `scripts/gamestudioV2/extract_nguyen_hue.mjs` (từ `public/journey/tdn`, ODbL). Chuẩn mỹ thuật: `GameStudio-V2/V8.8-art-direction/`. |
| Lái xe và giao thông tự chạy | `website/src/pages/Drive/` (vai xe hai bánh: `DriveMotorbike.tsx`, chọn xe qua `?xe=`) | `website/src/game/drive/` vẽ và điều khiển (4 loại xe hai bánh: `riders.ts`; buồng lái theo kiểu xe: `MotorbikeRig.tsx`, dùng chung với Sa hình); `website/src/game/traffic/` engine; `website/src/game/logic/` hình học, chuyển động |
| Kiểm tra xe trước khi đi (trò 3D) | `website/src/pages/Topic/VehicleCheck.tsx` (`/chuyen-de/kiem-tra-xe`) | `website/src/checkup/checkup.ts` (mục kiểm, lượt theo hạt giống, chấm điểm); mô hình `website/src/explode/`; căn cứ `website/src/content/vehicleParts.ts` (Nghị định 151, 168, QCVN 68), khung trích `website/src/components/PartBasisQuote.tsx` |
| Sạc pin xe điện an toàn (trò SVG) | `website/src/pages/Topic/ChargingSafety.tsx` (`/chuyen-de/sac-pin-an-toan`) | `website/src/charging/charging.ts` (8 điểm, lượt theo hạt giống, chấm điểm; trích nguyên văn khuyến cáo Bộ Công an 25/07/2023 – `Doc/Văn Bản luật/_text/VB12_BCA_sac-xe-dien.txt`) |
| Sa hình A1, giám khảo, phòng thi | `website/src/pages/SaHinh/` | `website/src/game/sahinh/`, `website/src/lib/saHinhApi.ts`, `website/src/lib/saRoomApi.ts`, `website/src/content/sahinhFaults.json`; SQL 027–030 |
| Thư viện tình huống, clip 3D | `website/src/pages/Situations/` | `website/src/situations/catalog.ts`, `website/src/situations/data/`, `website/src/situations/sim.ts`, `website/src/situations/QuickClip.tsx`, `website/src/lib/situationApi.ts`; SQL 031, 032, 039, 044 |
| Tình huống biến đổi theo seed | `website/src/pages/Scenario/`, `website/src/scenarioA/` | `website/src/lib/scenarioApi.ts`, `website/supabase/functions/_shared/algo/`, Edge `scenario-play`; SQL 038 |
| Nhường đường, tự dựng ngã tư | `website/src/pages/Yield/`, `website/src/yield/` | `website/src/lib/yieldApi.ts`, `website/supabase/functions/_shared/algo/yield/`, Edge `yield-play`; SQL 040, 041 |
| Chơi nhanh một mình / phòng | `website/src/pages/Quick/`, `website/src/quick/` | `website/src/lib/quickApi.ts`, `website/src/contest/ui/QuestionView.tsx`; Edge `quick-room`, `quick-media`; SQL 023, 043–047 |
| Thi đấu, bộ đề, điều hành, máy chiếu | `website/src/pages/Contest/`, `website/src/pages/Teacher/contest/` | `website/src/contest/`, `website/src/lib/contestApi.ts`, `website/src/lib/contestRoomsApi.ts`, `website/src/lib/contestSetsApi.ts`; SQL 012–021 |
| Kho đề, nhập câu, media thi | `website/src/pages/Admin/contest/` | `website/src/contest/importer.ts`, `website/src/contest/tiles.ts`, `website/src/lib/contestBasis.ts`; Edge `contest-media`; SQL 012, 013, 016, 019 |
| Khảo sát trước–sau | `website/src/pages/Eval/EvalTake.tsx`, `website/src/pages/Teacher/eval/EvalTeacher.tsx` | `website/src/eval/questions.ts`, `website/src/eval/stats.ts`, `website/src/lib/evalApi.ts`; SQL 065; `website/supabase/tests/evalPrepost.test.ts` |
| Con đường đến trường | `website/src/pages/Route/`, `website/src/route/` | `website/src/route/stations.ts`, `website/src/route/scene.ts`, `website/src/learn/store.ts` |
| Mũ bảo hiểm, cấu tạo và nhận biết xe | `website/src/pages/Topic/Helmet.tsx`, `website/src/pages/Topic/Vehicles.tsx`, `website/src/pages/Topic/VehicleTypes.tsx` | `website/src/helmet/`, `website/src/explode/`, `website/src/vehicles3d/`, `website/src/content/roadVehicles.ts`, `website/src/learn/` |
| Bảng xếp hạng, huy hiệu, chứng nhận | `website/src/pages/Leaderboard.tsx`, `website/src/pages/Badges.tsx`, `website/src/pages/Certificates.tsx`, `website/src/pages/Verify.tsx` | `website/src/lib/rankApi.ts`, `website/src/lib/badgeApi.ts`, `website/src/badges/`, `website/src/lib/api.ts`; SQL 024, 025, 048–054, 063 |
| Bài viết, album, video, điểm nguy hiểm | `website/src/pages/Activity/`, `website/src/pages/Admin/activity/` | `website/src/activity/`, Edge `activity-media`; SQL 055–062; `website/api/hoat-dong.js`, `website/api/_activity-ssr.js` |
| Skin, decal, kiểu xe xuất bản | `website/src/pages/Admin/VehicleSkins.tsx` | `website/src/game/skins/`, `website/src/lib/skinsApi.ts`, `website/src/game/components/SkinDecal.tsx`; Edge `skin-media`; SQL 033–036 |
| Âm thanh, nhạc nền, đèn tín hiệu, đếm ngược, cảnh báo va chạm, lời đọc | `website/src/pages/Admin/FxSound.tsx` (`/admin/am-thanh-hieu-ung`, quyền `sound`) | `website/src/fx/` (catalog.ts danh mục mã + mặc định, synth.ts tiếng WebAudio + giọng lặp máy xe/phố nền/còi ưu tiên, spatial.ts tiếng có hướng trái/phải + xa/gần, street.ts useStreetAudio – tiếng đường phố ở tình huống 60 giây + lái xe (4 xe gần nhất), sound.ts phát tiếng / nhạc, store.ts bản quản trị + bật/tắt tiếng: mới vào im lặng, `fxActivityStart()` khi bắt đầu chơi/học; voice.ts lời đọc tiếng Việt bằng giọng có sẵn trên máy – speechText đổi đơn vị/viết tắt, cắt câu, withChoices), `website/src/components/fx/` (TrafficLight, SoundToggle, Countdown, DangerAlert, useDangerFx – gắn cảnh báo đỏ/cam + rung khung vào một cảnh; đang dùng ở tình huống 60 giây, Tình huống biến đổi, thử va chạm mũ, chế độ lái `CrashOverlay`; answerFx – tiếng + pháo giấy khi đúng / rung khi sai (giữ dấu ✓/✗); RoadProgress – thanh tiến độ con đường; ServerCountdown – đèn đếm ngược theo giờ máy chủ (Chơi nhanh); Music – nhạc nền chỉ ở trang chủ + màn chủ phòng/máy chiếu; ReadAloud – nút “Đọc to” ở tình huống 60 giây, Tình huống biến đổi, `components/Quiz.tsx`, bài `/kien-thuc/:slug`, Chơi nhanh tự luyện qua prop `readAloud` của contest QuestionView – phòng thi/phòng nhiều máy không bật), `website/src/lib/fxApi.ts`, `public/audio/` (CC0); SQL 066 (bảng fx_sounds, fx_music, fx_settings, fx_assets + kho site-audio) + 067 (thêm mã tiếng đường phố) + 068 (cài đặt lời đọc voice/voiceRate); test `src/fx/fx.test.ts`, `supabase/tests/fxSound.test.ts` |
| Quyền, trường, giáo viên, học sinh, thống kê | `website/src/pages/Admin/`, `website/src/pages/Teacher/` | `website/src/lib/roles.ts`, `website/src/lib/adminUsersApi.ts`, `website/src/lib/adminStatsQuick.ts`, `website/src/lib/api.ts`; kiểm tra RPC SQL tương ứng |
| SEO, chia sẻ, trang tĩnh | `website/src/seo/meta.ts`, `website/src/seo/pages.ts` | `website/scripts/prerender.mjs`, `website/vercel.json`, `website/api/`, `website/index.html` |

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
