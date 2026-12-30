// THOÁT ĐIỂM MÙ – chép dữ liệu mô phỏng từ ngân hàng của chủ dự án sang web (mỗi tình huống một tệp, tải lười).
//   npm run diem-mu:scenes            (đọc ../nganhangthoatdiemmu/Sinh Tinh Huong Auto/scenes.json + vocab.json)
// Đầu ra: src/data/diem-mu/scenes/BMxxx.json + vocab.json (KHÔNG sửa tay – sửa ở đây rồi chạy lại).
// Chép NGUYÊN VĂN, chỉ thêm các bản vá ghi rõ dưới đây (đã được chủ dự án đồng ý):
//  1. Biển dừng, đỗ xe theo QCVN 41:2024 + Điều 18 Luật 36/2024 (17/12/2026):
//     – nơi xe đỗ hợp lệ (ven đường, bãi xe): I.408 "Nơi đỗ xe";
//     – xe đỗ ở chỗ luật cấm dừng, đỗ (khoản 4 Điều 18: điểm h nơi đường giao nhau / trong 5 m; điểm b đoạn đường cong
//       tầm nhìn bị che khuất): P.130 "Cấm dừng xe và đỗ xe" – để học sinh thấy chiếc xe đó đỗ sai.
//     – sân nhà, hẻm, cổng nhà (BM007, BM008, BM010): không đặt biển đường bộ (ngân hàng ghi không bắt buộc).
//     `facing` = hướng đi của dòng xe mà biển phục vụ (như các biển sẵn có trong ngân hàng).
//  2. Tình huống đã bỏ (src/diemMu/daBo.ts) không được chép, kể cả khi còn trong DA_LAM.
//  3. BM007 phương án "Nên làm" (17/12/2026, chủ dự án: "đứng yên chờ chết hả? tài xế không xuống kiểm tra?"): dữ liệu
//     gốc chỉ cho xe đứng yên 16 s, trẻ vẫn ngồi trong vùng khuất. Dựng lại ĐÚNG lời kể của chính ngân hàng
//     ("Tài xế đi một vòng quanh xe, thấy trẻ, đưa trẻ vào trong rồi mới lùi chậm") và Điều 16 Luật 36/2024 (lùi xe phải
//     quan sát, bảo đảm an toàn): tài xế xuống xe, đi ra sau đuôi, thấy trẻ, dắt trẻ vòng bên hông xe vào nhà, lên xe,
//     rồi mới lùi chậm (≈ 4 km/h). Phương án "Đừng làm" giữ nguyên.
//  4. BM008 xe tải lùi vào hẻm (17/12/2026, chủ dự án: "lùi góc hẹp dị, leo lề"): quỹ đạo ngân hàng quay gắt (bán kính
//     ≈ 4,7 m) nên đuôi/hông thùng cắt qua góc vỉa hè ở 34 thời điểm. Dựng lại theo mô hình xe thật: trục sau đi trong làn
//     phải (y = −1,0 – cả thân xe trong làn), lùi thẳng qua miệng hẻm rồi vòng cung bán kính 6 m (≈ bán kính quay nhỏ nhất
//     xe tải nhỏ) vào giữa hẻm; thân xe luôn cách mép vỉa hè ≥ 0,5 m. Lùi ≈ 4 km/h (1,1 m/s), tăng/giảm tốc 1 s.
//     Đừng làm: người đi bộ đi dọc vỉa hè băng qua miệng hẻm đúng lúc đuôi xe vào → va chạm (tính từ hình học, không
//     chép số ngân hàng). Nên làm: người đi bộ dừng cách xa, chờ xe vào hẳn trong hẻm (thân xe qua khỏi lối đi) rồi đi tiếp
//     – đúng lời kể ngân hàng (dữ liệu gốc cho người đứng mãi không đi).
//  5. Nhóm 3 "Phía trước đầu xe" BM011, BM012, BM013, BM015 (17/12/2026): quỹ đạo ngân hàng sai hình học (xe máy dừng
//     trong thân xe tải, học sinh đi xuyên xe buýt, xe tải chưa dừng đã va chạm, "Nên làm" BM013 chỉ đứng yên) → dựng lại
//     theo lời kể ngân hàng ở scripts/diem-mu-canh/nhom3.ts (hàm dùng chung: diem-mu-canh/chung.ts).
//  6. Nhóm 4 "Hai bên hông phương tiện" BM016–BM020 (18/12/2026): container chỉ có đầu kéo, xe lớn rẽ/tấp lề không tính
//     đường quét thân xe (va chạm trên vỉa hè), xe máy làn trái – xe tải làn phải → dựng lại theo động học xe thật ở
//     scripts/diem-mu-canh/nhom4.ts (đường đi trục sau, rơ-moóc gập theo khớp nối, góc phố bo tròn, bến xe buýt QCVN 41).
//  7. Nhóm 5 "Giao lộ và đường hẻm" BM021, BM022, BM025 (18/12/2026): tường rào ngắn để hở tầm nhìn, ô tô BM022 đến từ bên
//     trái mà xe máy nhường (ngược Điều 22 khoản 2 Luật 36), biển W.205 đặt bên trái chiều đi, ô tô chờ rẽ BM025 đứng chắn
//     đường rẽ → dựng lại ở scripts/diem-mu-canh/nhom5.ts (tầm nhìn tính bằng đường ngắm qua nhà/tường/thân xe).
//  8. Nhóm 6 "Che khuất do xe buýt/xe đưa đón" BM027–BM030 (18/12/2026): người đi bộ không có thời điểm xuất hiện, xe buýt
//     không có bến/vạch, BM030 không có lý do chen phải, BM029 không có chỗ hông trái → dựng lại ở scripts/diem-mu-canh/nhom6.ts.
//  9. Nhóm 7 "Chuyển hướng, quay đầu" BM031–BM034 (19/12/2026): quỹ đạo ngân hàng không theo động học xe thật (rơ-moóc không
//     gập, xe quay đầu tại chỗ) → dựng lại ở scripts/diem-mu-canh/nhom7.ts (rơ-moóc theo khớp nối, ô tô quay đầu 3 nhịp).
// 10. Nhóm 8 "Địa hình và công trình" BM036, BM037, BM040 (19/12/2026): dựng ở scripts/diem-mu-canh/nhom8.ts – khúc cua tay
//     áo quanh mỏm núi, cầu vồng có cao độ (trường `terrain`), nút giao dưới cầu vượt. BM040 đổi "quay đầu dưới gầm cầu"
//     (Luật 36 Điều 15 khoản 4 cấm) thành rẽ trái qua khe dải phân cách.
// 11. Nhóm 9 "Phương tiện đang lưu thông" BM041–BM045 (20/12/2026): dựng ở scripts/diem-mu-canh/nhom9.ts – vượt xe tải che làn
//     ngược chiều, xe dừng nhường che người đi bộ, bám đuôi xe tải, xe buýt che đèn, xe máy lộ ra sau xe buýt ở nút giao.
// 12. Nhóm 10 "Cấu tạo phương tiện và trang bị" BM046, BM048, BM049, BM050 (23/12/2026): dựng ở scripts/diem-mu-canh/nhom10.ts – cột A,
//     hành lý che kính sau, gương xe máy lệch, hàng cồng kềnh (trường `trangBi` của xe Bạn + vùng khuất riêng có hạn `den`).
// 13. Nhóm 11 "Khu vực trường học và chợ" BM052, BM053, BM055 (23/12/2026): dựng ở scripts/diem-mu-canh/nhom11.ts – đám đông phụ huynh,
//     xe đẩy hàng, ô tô đỗ che tầm nhìn.
// 14. Nhóm 12 "Điều kiện môi trường" BM056–BM060 (26/12/2026): dựng ở scripts/diem-mu-canh/nhom12.ts – quãng nhìn ngắn lại vì mưa, nắng, đèn pha, sương, tối.
// 17. Nhóm 15 "Đường ven sông, kênh rạch" BM071, BM072, BM074 (26/12/2026): dựng ở scripts/diem-mu-canh/nhom15.ts – cua ven kênh, xe hỏng sát
//     mép kênh, mép đường sụt xuống sông (loại "ho_sut" thêm vào vocab.json).
// 19. Nhóm 17 "Sạt lở và vật cản trên đường" BM081, BM082, BM084, BM085 (27/12/2026): dựng ở scripts/diem-mu-canh/nhom17.ts – đá rơi sau cua, đất
//     sạt bị xe tải che, mặt đường sụt sau đỉnh dốc, máy xúc và xe tải che công nhân (thêm loại "da_roi", "dat_lo" vào vocab.json).
// 20. Nhóm 18 "Tai nạn và sự cố phương tiện" BM086, BM088, BM089, BM090 (27/12/2026): dựng ở scripts/diem-mu-canh/nhom18.ts – ô tô hỏng sau cua,
//     người thay lốp bị thân xe che, xe cứu hộ kéo xe trên phố hẹp, đám đông xem tai nạn.
// 21. Nhóm 19 "Đường nông thôn và hoạt động sản xuất" BM091, BM093, BM094, BM095 (27/12/2026): dựng ở scripts/diem-mu-canh/nhom19.ts – máy gặt lên
//     đường sau hàng cây, đàn bò sau bụi cây, máy kéo + rơ-moóc quay đầu, trẻ nhỏ chạy ra từ lối vườn.
// 22. Nhóm 20 "Đường sắt và đường ngang" BM096, BM097, BM098, BM100 (27/12/2026): dựng ở scripts/diem-mu-canh/nhom20.ts – nhà che tàu, xe tải che đèn
//     báo, xe buýt che người đi bộ sát đường ray, tàu thứ nhất che tàu thứ hai (đầu máy + từng toa là đối tượng riêng, thêm "toa_tau").
// 23. Nhóm 21 "Đường cao tốc" BM101, BM103, BM105 (28/12/2026): dựng ở scripts/diem-mu-canh/nhom21.ts – nhập làn bị xe tải che, xe hỏng ở làn dừng
//     khẩn cấp, cắt nhiều làn để kịp lối ra; biển I.443, I.449 của ngân hàng sai mã, đổi sang IE.467a, IE.474.
// 24. Nhóm 22 "Hầm đường bộ" BM106–BM109 (28/12/2026): dựng ở scripts/diem-mu-canh/nhom22.ts – mắt chưa quen tối khi vào hầm, chói ở cửa ra, xe tải che
//     xe hỏng, vách hầm cong che dòng xe ùn; hình hầm ở Sim/Ham.tsx.
// 25. Nhóm 23 "Vòng xuyến" BM111, BM113, BM114 (29/12/2026): dựng ở scripts/diem-mu-canh/nhom23.ts – xe tải trong vòng che ô tô chạy sau, cây trên đảo
//     che nhánh đối diện, ô tô làn trong cắt ra lối thoát ép xe máy làn ngoài.
// 26. Nhóm 24 "Bãi giữ xe và tầng hầm" BM117, BM120 (30/12/2026): dựng ở scripts/diem-mu-canh/nhom24.ts – vách khúc cong che ô tô xuống dốc hầm, xe van
//     và cột che ô tô trên lối đi chung; hình tầng hầm ở Sim/TangHam.tsx.
// 27. Nhóm 25 "Cảng biển và logistics" BM121, BM122, BM123, BM125 (30/12/2026): dựng ở scripts/diem-mu-canh/nhom25.ts – container xếp chồng che ngã ba,
//     xe nâng container, rơ-moóc lùi, hàng xe container che người đi bộ; hình ở Sim/CangBien.tsx.
// 28. Nhóm 26 "Khu công nghiệp và nhà máy" BM126, BM127, BM128 (30/12/2026): dựng ở scripts/diem-mu-canh/nhom26.ts – tường rào che cổng nhà máy,
//     kiện hàng che mắt người lái xe nâng, xe buýt đỗ che cổng phụ lúc tan ca; hình ở Sim/NhaMay.tsx.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHINH_LOI } from "../src/diemMu/chinhLoi.ts";
import { DA_BO } from "../src/diemMu/daBo.ts";
import { quyDao, r2, type SceneJson, type Sign } from "./diem-mu-canh/chung.ts";
import { vaBM011, vaBM012, vaBM013, vaBM015 } from "./diem-mu-canh/nhom3.ts";
import { khungChuaXuatPhat, vaBM016, vaBM017, vaBM018, vaBM019, vaBM020 } from "./diem-mu-canh/nhom4.ts";
import { vaBM021, vaBM022, vaBM025 } from "./diem-mu-canh/nhom5.ts";
import { vaBM027, vaBM028, vaBM029, vaBM030 } from "./diem-mu-canh/nhom6.ts";
import { vaBM031, vaBM032, vaBM033, vaBM034 } from "./diem-mu-canh/nhom7.ts";
import { vaBM036, vaBM037, vaBM040 } from "./diem-mu-canh/nhom8.ts";
import { vaBM041, vaBM042, vaBM043, vaBM044, vaBM045 } from "./diem-mu-canh/nhom9.ts";
import { vaBM046, vaBM048, vaBM049, vaBM050 } from "./diem-mu-canh/nhom10.ts";
import { vaBM052, vaBM053, vaBM055 } from "./diem-mu-canh/nhom11.ts";
import { vaBM056, vaBM057, vaBM058, vaBM059, vaBM060 } from "./diem-mu-canh/nhom12.ts";
import { vaBM061, vaBM062, vaBM063, vaBM064, vaBM065 } from "./diem-mu-canh/nhom13.ts";
import { vaBM067, vaBM068, vaBM069, vaBM070 } from "./diem-mu-canh/nhom14.ts";
import { vaBM071, vaBM072, vaBM074 } from "./diem-mu-canh/nhom15.ts";
import { vaBM076, vaBM077, vaBM078, vaBM080 } from "./diem-mu-canh/nhom16.ts";
import { vaBM081, vaBM082, vaBM084, vaBM085 } from "./diem-mu-canh/nhom17.ts";
import { vaBM086, vaBM088, vaBM089, vaBM090 } from "./diem-mu-canh/nhom18.ts";
import { vaBM091, vaBM093, vaBM094, vaBM095 } from "./diem-mu-canh/nhom19.ts";
import { vaBM096, vaBM097, vaBM098, vaBM100 } from "./diem-mu-canh/nhom20.ts";
import { vaBM101, vaBM103, vaBM105 } from "./diem-mu-canh/nhom21.ts";
import { vaBM106, vaBM107, vaBM108, vaBM109 } from "./diem-mu-canh/nhom22.ts";
import { vaBM111, vaBM113, vaBM114 } from "./diem-mu-canh/nhom23.ts";
import { vaBM117, vaBM120 } from "./diem-mu-canh/nhom24.ts";
import { vaBM121, vaBM122, vaBM123, vaBM125 } from "./diem-mu-canh/nhom25.ts";
import { vaBM126, vaBM127, vaBM128 } from "./diem-mu-canh/nhom26.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const nguon = resolve(root, "../nganhangthoatdiemmu/Sinh Tinh Huong Auto");
const ra = resolve(root, "src/data/diem-mu/scenes");
/** Các tình huống đã làm xong trên web (thêm nhóm mới thì thêm mã vào đây). */
const DA_LAM = [
  "BM001",
  "BM002",
  "BM003",
  "BM004",
  "BM005",
  "BM007",
  "BM008",
  "BM009",
  "BM010",
  "BM011",
  "BM012",
  "BM013",
  "BM015",
  "BM016",
  "BM017",
  "BM018",
  "BM019",
  "BM020",
  "BM021",
  "BM022",
  "BM025",
  "BM027",
  "BM028",
  "BM029",
  "BM030",
  "BM031",
  "BM032",
  "BM033",
  "BM034",
  "BM036",
  "BM037",
  "BM040",
  "BM041",
  "BM042",
  "BM043",
  "BM044",
  "BM045",
  "BM046",
  "BM048",
  "BM049",
  "BM050",
  "BM052",
  "BM053",
  "BM055",
  "BM056",
  "BM057",
  "BM058",
  "BM059",
  "BM060",
  "BM061",
  "BM062",
  "BM063",
  "BM064",
  "BM065",
  "BM067",
  "BM068",
  "BM069",
  "BM070",
  "BM071",
  "BM072",
  "BM074",
  "BM076",
  "BM077",
  "BM078",
  "BM080",
  "BM081",
  "BM082",
  "BM084",
  "BM085",
  "BM086",
  "BM088",
  "BM089",
  "BM090",
  "BM091",
  "BM093",
  "BM094",
  "BM095",
  "BM096",
  "BM097",
  "BM098",
  "BM100",
  "BM101",
  "BM103",
  "BM105",
  "BM106",
  "BM107",
  "BM108",
  "BM109",
  "BM111",
  "BM113",
  "BM114",
  "BM117",
  "BM120",
  "BM121",
  "BM122",
  "BM123",
  "BM125",
  "BM126",
  "BM127",
  "BM128",
];

const DO_XE = (x: number, y: number, facing = 0): Sign => ({ code: "I.408", x, y, facing, label: "Nơi đỗ xe" });
const CAM_DUNG_DO = (x: number, y: number, facing = 0): Sign => ({ code: "P.130", x, y, facing, label: "Cấm dừng xe và đỗ xe" });
const BIEN_THEM: Record<string, Sign[]> = {
  BM001: [DO_XE(7, -7)], // ô tô đỗ sát lề phải
  BM002: [DO_XE(-3, -3.9)], // hai ô tô đỗ ven đường
  BM003: [CAM_DUNG_DO(-12, -6.1)], // ô tô dừng sát góc giao lộ – Điều 18 khoản 4 điểm h
  BM004: [DO_XE(-4, -7)], // xe giao hàng dừng ven phố
  BM005: [CAM_DUNG_DO(-6, -3.6)], // ô tô đỗ ở đoạn đường cong hẹp – Điều 18 khoản 4 điểm b
  BM009: [DO_XE(-14, -8.4)], // bãi đỗ xe
};

/** Bản vá 3: BM007 "Nên làm" – tài xế xuống xe kiểm tra, dắt trẻ vào nhà rồi mới lùi chậm. */
function vaBM007(sc: SceneJson) {
  const v = sc.variants.right;
  const BAC = Math.PI / 2;
  // xe SUV đầu hướng bắc (vào nhà), tâm (0; 10,9), dài 4,8 m → đuôi ở y = 8,5; cửa lái bên trái (phía tây, x < 0)
  // tài xế (người lớn ≈ 1,4 m/s): xuống xe 1,0 s → dọc hông trái ra sau đuôi → thấy trẻ → tới chỗ trẻ, nói chuyện
  // → dắt trẻ vòng hông trái xe tới cửa nhà (mặt nhà ở y = 14) → quay lại cửa lái, lên xe 16,6 s
  const taiXe: [number, number, number][] = [
    [1.0, -1.4, 11.6],
    [3.6, -1.4, 8.0],
    [5.0, -0.3, 6.5],
    [6.0, -0.3, 6.5],
    [9.0, -2.0, 7.6],
    [14.65, -2.0, 13.0],
    [15.3, -2.0, 13.0],
    [16.4, -1.4, 11.6],
  ];
  // trẻ (≈ 1,1 m/s khi được dắt): đứng dậy, đi cạnh tài xế (phía ngoài, xa xe) → vào nhà lúc 15,6 s
  const tre: [number, number, number][] = [
    [6.0, 0.4, 6.0],
    [9.0, -2.6, 7.4],
    [14.65, -2.6, 13.6],
    [15.6, -2.6, 14.6],
  ];
  // xe: đứng yên tới 17,0 s (đã có người kiểm tra, sau đuôi trống) → lùi chậm ra phía cổng: tăng tốc 1 s lên 1,2 m/s
  // (≈ 4,3 km/h), lùi đều, giảm tốc 1 s, dừng ở y = 4,5
  const xe: [number, number, number][] = [
    [0, 0, 11],
    [0.75, 0, 10.9],
    [17.0, 0, 10.9],
    [18.0, 0, 10.3],
    [22.33, 0, 5.1],
    [23.33, 0, 4.5],
  ];
  const het = 24;
  v.duration = het;
  v.tracks.p = quyDao(xe, het, BAC, BAC);
  v.tracks.c = quyDao(tre, het, -BAC);
  v.tracks.tx = quyDao(taiXe, het, -BAC);
  v.events = [
    { t: 0.2, type: "wait", by: "p" },
    { t: 3.6, type: "seen", by: "tx", target: "c" },
    { t: 17.0, type: "go", by: "p" },
  ];
  const c = sc.actors.find((a) => a.id === "c");
  if (!c) throw new Error("BM007: không thấy trẻ (c)");
  c.hien = { wrong: [0, 1e9], right: [0, 15.6] };
  sc.actors.push({ id: "tx", type: "nguoi_di_bo", role: "traffic", label: "Bạn (xuống xe kiểm tra)", taiXeCua: "p", hien: { right: [1.0, 16.6] } });
}
/** Bản vá 4: BM008 – xe tải lùi vào hẻm theo cung bán kính 6 m, không leo vỉa hè. */
const BM008_XE = { R: 6, YL: -1, XS: 10, YE: -16, V: 1.1, T0: 4.5, SAU: -1.6, TRUOC: 4.0, NUA_RONG: 1.0 } as const;
function vaBM008(sc: SceneJson) {
  const { R, YL, XS, YE, V, T0, SAU, TRUOC, NUA_RONG } = BM008_XE;
  // xe tải đầu hướng đông, đã chạy qua hẻm, dừng; lùi về tây rồi đuôi vòng xuống hẻm phía nam (hẻm x ∈ [−3; 3])
  const L1 = XS - R;
  const L2 = (R * Math.PI) / 2;
  const tong = L1 + L2 + (YL - R - YE);
  const trucSau = (q: number): [number, number, number] => {
    q = Math.max(0, Math.min(tong, q));
    if (q <= L1) return [XS - q, YL, 0];
    if (q <= L1 + L2) {
      const a = Math.PI / 2 + (q - L1) / R;
      return [R + R * Math.cos(a), YL - R + R * Math.sin(a), a - Math.PI / 2];
    }
    return [0, YL - R - (q - L1 - L2), Math.PI / 2];
  };
  const deu = (tong - V) / V; // thời gian lùi đều (tăng tốc 1 s + giảm tốc 1 s, mỗi đoạn V/2 m)
  const quang = (t: number, tDung = Infinity) => {
    const u = t - T0;
    if (u <= 0) return 0;
    if (t > tDung) return quang(tDung); // va chạm: dừng ngay
    if (u < 1) return (V * u * u) / 2;
    if (u < 1 + deu) return V / 2 + V * (u - 1);
    const w = Math.min(1, u - 1 - deu);
    return V / 2 + V * deu + V * (w - (w * w) / 2);
  };
  const giua = (SAU + TRUOC) / 2; // tâm thân xe tính từ trục sau
  const xeLuc = (t: number, tDung?: number) => {
    const [x, y, h] = trucSau(quang(t, tDung));
    return { x: x + giua * Math.cos(h), y: y + giua * Math.sin(h), h, ax: x, ay: y };
  };
  const trongThan = (t: number, px: number, py: number, r: number, tDung?: number) => {
    const { ax, ay, h } = xeLuc(t, tDung);
    const a = (px - ax) * Math.cos(h) + (py - ay) * Math.sin(h);
    const b = -(px - ax) * Math.sin(h) + (py - ay) * Math.cos(h);
    return a > SAU - r && a < TRUOC + r && Math.abs(b) < NUA_RONG + r;
  };
  const vetXe = (het: number, tDung?: number): Track => {
    const out: Track = [];
    for (let i = 0; i * 0.25 <= het + 1e-9; i++) {
      const t = i * 0.25;
      const c = xeLuc(t, tDung);
      const v = Math.abs(quang(t + 0.125, tDung) - quang(t - 0.125, tDung)) / 0.25;
      out.push([t, r2(c.x), r2(c.y), r2(c.h), r2(v)]);
    }
    return out;
  };
  const Y_HE = -4.6; // người đi bộ đi giữa vỉa hè nam, từ đông sang tây, 1,4 m/s
  const nguoi = (moc: [number, number, number][], het: number) => quyDao(moc, het, Math.PI);

  // Đừng làm: người cứ đi, băng qua miệng hẻm đúng lúc đuôi xe lùi vào
  let tVa = -1;
  for (let t = 0; t < 30; t += 0.05)
    if (trongThan(t, 22 - 1.4 * t, Y_HE, 0.25)) {
      tVa = Math.round(t * 20) / 20;
      break;
    }
  if (tVa < 0) throw new Error("BM008: không tìm được lúc va chạm");
  const xVa = 22 - 1.4 * tVa;
  const sai = sc.variants.wrong;
  sai.duration = Math.ceil((tVa + 2.5) * 4) / 4;
  sai.tracks.h = vetXe(sai.duration, tVa + 0.25);
  sai.tracks.p = nguoi(
    [
      [0, 22, Y_HE],
      [tVa, xVa, Y_HE],
    ],
    sai.duration,
  );
  const vSai = Math.round((sai.tracks.h.find((q) => q[0] >= tVa - 0.25)?.[4] ?? V) * 3.6);
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 0, type: "seen", by: "h", target: "p" },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(xVa), y: Y_HE, kmh: vSai },
  ];
  sai.outcome = { collision: true, impactKmh: vSai, with_: "h" };

  // Nên làm: dừng ở x = 8 (cách miệng hẻm 5 m) lúc 10 s, chờ cả thân xe qua khỏi lối đi vỉa hè rồi mới đi tiếp
  const dung = sc.variants.right;
  let tDi = -1;
  for (let t = 10; t < 40; t += 0.25) {
    const { ax, ay, h } = xeLuc(t);
    const dinh = Math.max(...[SAU, TRUOC].flatMap((a) => [-NUA_RONG, NUA_RONG].map((b) => ay + a * Math.sin(h) + b * Math.cos(h))));
    if (dinh < Y_HE - 1.5) {
      tDi = t + 0.5;
      break;
    }
  }
  if (tDi < 0) throw new Error("BM008: xe chưa vào hẳn hẻm");
  dung.duration = Math.ceil((tDi + 9) * 4) / 4;
  dung.tracks.h = vetXe(dung.duration);
  dung.tracks.p = nguoi(
    [
      [0, 22, Y_HE],
      [10, 8, Y_HE],
      [tDi, 8, Y_HE],
      [tDi + 8, 8 - 1.4 * 8, Y_HE],
    ],
    dung.duration,
  );
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 0, type: "seen", by: "h", target: "p" },
    { t: 10, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ];
  sc.conflict = {
    x: r2(xVa),
    y: Y_HE,
    note: "Người đi bộ băng ngang miệng hẻm đúng lúc đuôi thùng xe tải đang lùi vào.",
  };
}
const VA_CANH: Record<string, (sc: SceneJson) => void> = {
  // tim đường nét đứt: xe đỗ chắn cả làn, Nên làm phải sang trái để tránh – vạch liền thì thành ra đè vạch (27/12/2026)
  BM005: (sc) => {
    for (const m of sc.markings) if (m.color === "yellow") m.style = "dashed";
  },
  BM007: vaBM007,
  BM008: vaBM008,
  BM011: vaBM011,
  BM012: vaBM012,
  BM013: vaBM013,
  BM015: vaBM015,
  BM016: (sc) => (vaBM016(sc), khungChuaXuatPhat(sc)),
  BM017: (sc) => (vaBM017(sc), khungChuaXuatPhat(sc)),
  BM018: (sc) => (vaBM018(sc), khungChuaXuatPhat(sc)),
  BM019: (sc) => (vaBM019(sc), khungChuaXuatPhat(sc)),
  BM020: (sc) => (vaBM020(sc), khungChuaXuatPhat(sc)),
  BM021: (sc) => (vaBM021(sc), khungChuaXuatPhat(sc)),
  BM022: (sc) => (vaBM022(sc), khungChuaXuatPhat(sc)),
  BM025: (sc) => (vaBM025(sc), khungChuaXuatPhat(sc)),
  BM027: (sc) => (vaBM027(sc), khungChuaXuatPhat(sc)),
  BM028: (sc) => (vaBM028(sc), khungChuaXuatPhat(sc)),
  BM029: (sc) => (vaBM029(sc), khungChuaXuatPhat(sc)),
  BM030: (sc) => (vaBM030(sc), khungChuaXuatPhat(sc)),
  BM031: (sc) => (vaBM031(sc), khungChuaXuatPhat(sc)),
  BM032: (sc) => (vaBM032(sc), khungChuaXuatPhat(sc)),
  BM033: (sc) => (vaBM033(sc), khungChuaXuatPhat(sc)),
  BM034: (sc) => (vaBM034(sc), khungChuaXuatPhat(sc)),
  BM036: (sc) => (vaBM036(sc), khungChuaXuatPhat(sc)),
  BM037: (sc) => (vaBM037(sc), khungChuaXuatPhat(sc)),
  BM040: (sc) => (vaBM040(sc), khungChuaXuatPhat(sc)),
  BM041: (sc) => (vaBM041(sc), khungChuaXuatPhat(sc)),
  BM042: (sc) => (vaBM042(sc), khungChuaXuatPhat(sc)),
  BM043: (sc) => (vaBM043(sc), khungChuaXuatPhat(sc)),
  BM044: (sc) => (vaBM044(sc), khungChuaXuatPhat(sc)),
  BM045: (sc) => (vaBM045(sc), khungChuaXuatPhat(sc)),
  BM046: (sc) => (vaBM046(sc), khungChuaXuatPhat(sc)),
  BM048: (sc) => (vaBM048(sc), khungChuaXuatPhat(sc)),
  BM049: (sc) => (vaBM049(sc), khungChuaXuatPhat(sc)),
  BM050: (sc) => (vaBM050(sc), khungChuaXuatPhat(sc)),
  BM052: (sc) => (vaBM052(sc), khungChuaXuatPhat(sc)),
  BM053: (sc) => (vaBM053(sc), khungChuaXuatPhat(sc)),
  BM055: (sc) => (vaBM055(sc), khungChuaXuatPhat(sc)),
  BM056: (sc) => (vaBM056(sc), khungChuaXuatPhat(sc)),
  BM057: (sc) => (vaBM057(sc), khungChuaXuatPhat(sc)),
  BM058: (sc) => (vaBM058(sc), khungChuaXuatPhat(sc)),
  BM059: (sc) => (vaBM059(sc), khungChuaXuatPhat(sc)),
  BM060: (sc) => (vaBM060(sc), khungChuaXuatPhat(sc)),
  BM061: (sc) => (vaBM061(sc), khungChuaXuatPhat(sc)),
  BM062: (sc) => (vaBM062(sc), khungChuaXuatPhat(sc)),
  BM063: (sc) => (vaBM063(sc), khungChuaXuatPhat(sc)),
  BM064: (sc) => (vaBM064(sc), khungChuaXuatPhat(sc)),
  BM065: (sc) => (vaBM065(sc), khungChuaXuatPhat(sc)),
  BM067: (sc) => (vaBM067(sc), khungChuaXuatPhat(sc)),
  BM068: (sc) => (vaBM068(sc), khungChuaXuatPhat(sc)),
  BM069: (sc) => (vaBM069(sc), khungChuaXuatPhat(sc)),
  BM070: (sc) => (vaBM070(sc), khungChuaXuatPhat(sc)),
  BM071: (sc) => (vaBM071(sc), khungChuaXuatPhat(sc)),
  BM072: (sc) => (vaBM072(sc), khungChuaXuatPhat(sc)),
  BM074: (sc) => (vaBM074(sc), khungChuaXuatPhat(sc)),
  BM076: (sc) => (vaBM076(sc), khungChuaXuatPhat(sc)),
  BM077: (sc) => (vaBM077(sc), khungChuaXuatPhat(sc)),
  BM078: (sc) => (vaBM078(sc), khungChuaXuatPhat(sc)),
  BM080: (sc) => (vaBM080(sc), khungChuaXuatPhat(sc)),
  BM081: (sc) => (vaBM081(sc), khungChuaXuatPhat(sc)),
  BM082: (sc) => (vaBM082(sc), khungChuaXuatPhat(sc)),
  BM084: (sc) => (vaBM084(sc), khungChuaXuatPhat(sc)),
  BM085: (sc) => (vaBM085(sc), khungChuaXuatPhat(sc)),
  BM086: (sc) => (vaBM086(sc), khungChuaXuatPhat(sc)),
  BM088: (sc) => (vaBM088(sc), khungChuaXuatPhat(sc)),
  BM089: (sc) => (vaBM089(sc), khungChuaXuatPhat(sc)),
  BM090: (sc) => (vaBM090(sc), khungChuaXuatPhat(sc)),
  BM091: (sc) => (vaBM091(sc), khungChuaXuatPhat(sc)),
  BM093: (sc) => (vaBM093(sc), khungChuaXuatPhat(sc)),
  BM094: (sc) => (vaBM094(sc), khungChuaXuatPhat(sc)),
  BM095: (sc) => (vaBM095(sc), khungChuaXuatPhat(sc)),
  BM096: (sc) => (vaBM096(sc), khungChuaXuatPhat(sc)),
  BM097: (sc) => (vaBM097(sc), khungChuaXuatPhat(sc)),
  BM098: (sc) => (vaBM098(sc), khungChuaXuatPhat(sc)),
  BM100: (sc) => (vaBM100(sc), khungChuaXuatPhat(sc)),
  BM101: (sc) => (vaBM101(sc), khungChuaXuatPhat(sc)),
  BM103: (sc) => (vaBM103(sc), khungChuaXuatPhat(sc)),
  BM105: (sc) => (vaBM105(sc), khungChuaXuatPhat(sc)),
  BM106: (sc) => (vaBM106(sc), khungChuaXuatPhat(sc)),
  BM107: (sc) => (vaBM107(sc), khungChuaXuatPhat(sc)),
  BM108: (sc) => (vaBM108(sc), khungChuaXuatPhat(sc)),
  BM109: (sc) => (vaBM109(sc), khungChuaXuatPhat(sc)),
  BM111: (sc) => (vaBM111(sc), khungChuaXuatPhat(sc)),
  BM113: (sc) => (vaBM113(sc), khungChuaXuatPhat(sc)),
  BM114: (sc) => (vaBM114(sc), khungChuaXuatPhat(sc)),
  BM117: (sc) => (vaBM117(sc), khungChuaXuatPhat(sc)),
  BM120: (sc) => (vaBM120(sc), khungChuaXuatPhat(sc)),
  BM121: (sc) => (vaBM121(sc), khungChuaXuatPhat(sc)),
  BM122: (sc) => (vaBM122(sc), khungChuaXuatPhat(sc)),
  BM123: (sc) => (vaBM123(sc), khungChuaXuatPhat(sc)),
  BM125: (sc) => (vaBM125(sc), khungChuaXuatPhat(sc)),
  BM126: (sc) => (vaBM126(sc), khungChuaXuatPhat(sc)),
  BM127: (sc) => (vaBM127(sc), khungChuaXuatPhat(sc)),
  BM128: (sc) => (vaBM128(sc), khungChuaXuatPhat(sc)),
};

/**
 * CHIỀU CAO NGƯỜI BỊ KHUẤT (vùng mù thống nhất MT-045 GĐ1): ngân hàng đặt mặc định observer.targetH = 1,1 m cho mọi cảnh. Vùng mù
 * xe lớn nay tính bằng dò tia theo chiều cao người (src/diemMu/vungMu.ts) – người càng thấp vùng càng rộng – nên mục tiêu phải
 * đúng người đang gặp nguy: khi "Bạn" KHÔNG phải người quan sát và cảnh còn để mặc định 1,1 m, lấy chiều cao của "Bạn" theo
 * cùng số của trang chủ (specs.ts: xe máy 1,6 m, xe đạp 1,7 m, học sinh đi bộ 1,3 m; người lớn / trẻ nhỏ theo vocab).
 * Cảnh ngân hàng đã cố ý chọn thấp (0,8 m cúi nhặt đồ, 1,0 m) giữ nguyên.
 */
const CAO_MUC_TIEU: Record<string, number> = { xe_may: 1.6, xe_dap: 1.7, hoc_sinh: 1.3, nguoi_di_bo: 1.65, cong_nhan: 1.65, tre_em: 1.05 };
function chieuCaoMucTieu(sc: SceneJson) {
  const s = sc as unknown as { observer: { actor: string; targetH: number }; actors: { id: string; role: string; type: string }[] };
  if (s.observer.targetH !== 1.1) return;
  const ban = s.actors.find((a) => a.role === "player");
  if (!ban || ban.id === s.observer.actor) return;
  const h = CAO_MUC_TIEU[ban.type];
  if (h) s.observer.targetH = h;
}

const doc = (p: string) => JSON.parse(readFileSync(p, "utf8").replace(/^﻿/, ""));

const tep = resolve(nguon, "scenes.json");
if (!existsSync(tep)) {
  console.error(`Không thấy tệp: ${tep}`);
  process.exit(1);
}
const goc = doc(tep);
const ds: SceneJson[] = Array.isArray(goc) ? goc : (goc.scenes ?? Object.values(goc));
mkdirSync(ra, { recursive: true });
// CHI=BM071,BM072 npm run diem-mu:scenes: chỉ sinh lại vài cảnh đang sửa
const CHI = process.env.CHI?.split(",");
const dsSinh = CHI ? DA_LAM.filter((id) => CHI.includes(id)) : DA_LAM;
for (const id of dsSinh) {
  if (id in DA_BO) throw new Error(`${id} đã bỏ (src/diemMu/daBo.ts) – xoá khỏi DA_LAM`);
  const sc = ds.find((s) => s.id === id);
  if (!sc) throw new Error(`Ngân hàng không có cảnh ${id}`);
  const ban: SceneJson = structuredClone(sc);
  ban.signs = [...(ban.signs ?? []), ...(BIEN_THEM[id] ?? [])];
  VA_CANH[id]?.(ban);
  const loi = CHINH_LOI[id]?.tinhHuong;
  if (loi) {
    if (loi.ten) ban.title = loi.ten;
    if (loi.mo_ta) ban.description = loi.mo_ta;
    if (loi.hanh_dong_sai) ban.variants.wrong.text = loi.hanh_dong_sai.join(" ");
    if (loi.dap_an) ban.variants.right.text = loi.dap_an.join(" ");
  }
  chieuCaoMucTieu(ban);
  writeFileSync(resolve(ra, `${id}.json`), JSON.stringify(ban) + "\n");
}
// chép nguyên tệp, chỉ đổi tàu hàng 40 × 7 × 6 m thành cỡ tàu hàng sông 28 × 6 × 4,5 m (số giả định – BM070)
const tuVung = readFileSync(resolve(nguon, "vocab.json"), "utf8");
const tauMoi = tuVung.replace(/("tau_hang": \{\s*"name": "[^"]*",\s*"L": )40\.0(,\s*"W": )7\.0(,\s*"H": )6\.0/, "$128.0$26.0$34.5");
if (tauMoi === tuVung) throw new Error("vocab.json: không tìm thấy kích thước tau_hang để đổi");
// thêm "chỗ sụt lún" (BM074) làm đối tượng va chạm: không phải xe, không có vùng mù; hình vẽ ở vật "sut_lun" của cảnh
const HO_SUT = { name: "Chỗ sụt lún", L: 6.4, W: 2, H: 0.1, eye: 0.1, color: "#5c4433", zones: [], trailer: null, kind: "hole", speed: 0 };
// đá rơi (BM081), đất sạt (BM082): cũng chỉ là đối tượng va chạm, hình vẽ ở vật "da_roi" / "dong_dat" của cảnh
const VAT = { eye: 0.1, color: "#8a7f73", zones: [], trailer: null, kind: "vat", speed: 0 };
const THEM = {
  ho_sut: HO_SUT,
  da_roi: { name: "Đá rơi", L: 2.2, W: 1.9, H: 0.9, ...VAT },
  toa_tau: { name: "Toa tàu", L: 19, W: 2.9, H: 3.8, eye: 2.5, color: "#1c5fa8", zones: [], trailer: null, kind: "vehicle", speed: 14 },
  dat_lo: { name: "Đất đá sạt lở", L: 7, W: 2.4, H: 1.2, ...VAT },
};
// tàu hoả khối liền 60 × 3,2 m của ngân hàng → đầu máy 16 m + từng toa 19 m là đối tượng riêng (số giả định – nhóm 20)
const tauHoa = tauMoi.replace(/("tau_hoa": \{\s*"name": )"[^"]*"(,\s*"L": )60\.0(,\s*"W": )3\.2(,\s*"H": )4\.2/, '$1"Tàu hoả"$216.0$32.9$43.9');
if (tauHoa === tauMoi) throw new Error("vocab.json: không tìm thấy kích thước tau_hoa để đổi");
const themHo = tauHoa.replace(
  '  "ghe": {',
  Object.entries(THEM)
    .map(([k, v]) => `  "${k}": ${JSON.stringify(v)},\n`)
    .join("") + '  "ghe": {',
);
if (themHo === tauHoa) throw new Error("vocab.json: không tìm thấy chỗ chèn ho_sut");
writeFileSync(resolve(ra, "vocab.json"), themHo);
console.log(`Đã ghi ${dsSinh.length} cảnh + vocab.json → ${ra}`);
