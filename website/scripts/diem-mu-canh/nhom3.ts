// Bản vá nhóm 3 "Phía trước đầu xe" (17/12/2026). Quỹ đạo ngân hàng sai hình học (xe máy dừng bên trong thân xe tải,
// học sinh đi xuyên thân xe buýt, va chạm khi xe tải chưa dừng hẳn, phương án "Nên làm" chỉ đứng yên) nên dựng lại
// ĐÚNG lời kể (story) của chính ngân hàng, va chạm tính từ hình học. Kích thước xe lấy từ vocab.json của ngân hàng.
// Tốc độ, gia tốc, thời gian phản xạ là SỐ GIẢ ĐỊNH để dựng hình (ghi ở docs/diem-mu/van-de-du-lieu.md).
import { quangDuong, quyDao, r2, taiLuc, tron4, vetThang, type SceneJson, type Track } from "./chung.ts";

const BAC = Math.PI / 2;
const NAM = -Math.PI / 2;
const kmh = (v: number) => Math.round(v * 3.6);
const timLuc = (tu: number, den: number, dk: (t: number) => boolean) => {
  for (let t = tu; t <= den; t += 0.01) if (dk(t)) return Math.round(t * 100) / 100;
  throw new Error("không tìm được thời điểm");
};

/**
 * BM011 – xe máy chen sát đầu xe tải ở đèn đỏ (dựng lại lần 2 theo chủ dự án 17/12/2026). Đường hai làn mỗi chiều:
 * xe lớn đi làn TRÁI (y ∈ [−3,2; 0]), xe máy đi làn PHẢI (y ∈ [−6,5; −3,2]); vạch dừng x = −9,5; đèn tín hiệu đỏ tới
 * giây 9,5 rồi xanh (vẽ thật, không chỉ ghi chữ). Xe tải đi thẳng, đã dừng chờ đèn, đầu xe cách vạch dừng 2 m.
 * Đừng làm: xe máy muốn rẽ trái, đi làn phải lên rồi len sang đứng ngay trước cản xe tải (đuôi xe máy cách 0,35 m – trong vùng
 * mù trước đầu xe tính bằng dò tia cho người lái cao 1,6 m ≈ 1,55 m, vùng mù thống nhất MT-045). Đèn xanh: xe máy nhích lên, ngoặt trái rồi dừng nhường ô tô đi thẳng ngược chiều – vẫn
 * nằm trước đầu xe tải; xe tải không thấy, lăn bánh đi thẳng (1 m/s²) → va chạm.
 * Nên làm: xe máy dừng ở làn phải sau vạch, chếch phía trước bên phải đầu xe (tài xế nhìn thấy qua kính – ngoài vùng
 * khuất), chờ xe tải đi thẳng qua hết giao lộ và ô tô ngược chiều đi qua rồi mới rẽ trái vào đường ngang.
 */
export function vaBM011(sc: SceneJson) {
  const YP = -4.85; // tâm làn phải (xe máy)
  const YT = -1.6; // tâm làn trái (xe tải)
  const XF = -11.5; // cản trước xe tải
  const XT = XF - 3.75;
  const G = 9.5; // đèn chuyển xanh
  const xeTai = (tDung?: number) => quangDuong(0, [[G, 1.0]], 8, tDung);
  sc.labels = [];
  for (const a of sc.actors) {
    if (a.id === "h") a.label = "Xe tải (đi thẳng)";
    if (a.id === "p") a.label = "Bạn (xe máy rẽ trái)";
  }
  sc.objects = (sc.objects ?? []).filter((o) => o.kind !== "traffic_light"); // thay cột đèn tĩnh bằng đèn đổi màu
  // mỗi hướng đi đúng MỘT cột đèn, đặt bên PHẢI hướng đi, trước vạch dừng (không đặt đèn bên kia ngã tư)
  sc.den = [
    { x: -10.5, y: -7.6, huong: Math.PI, xanh: { wrong: G, right: G } },
    { x: 10.5, y: 7.6, huong: 0, xanh: { wrong: G, right: G } },
    // đường ngang (lòng đường x ∈ [−3,5; 3,5], vỉa hè rộng 2,5 m): ngược pha – xanh, vàng 3 s, đỏ đúng lúc đường chính xanh
    { x: -4.75, y: 10.5, huong: Math.PI / 2, xanh: {}, doLuc: { wrong: G, right: G } },
    { x: 4.75, y: -10.5, huong: -Math.PI / 2, xanh: {}, doLuc: { wrong: G, right: G } },
  ];
  // ô tô đi thẳng ngược chiều (làn trái của chiều ngược lại), 9 m/s, qua giữa giao lộ lúc G + 2,6 s
  const T_GIUA = G + 2.6;
  const nguoc = (het: number) => vetThang(9 * T_GIUA, 1.65, Math.PI, quangDuong(9, [], 9), het);
  sc.actors.push({ id: "n", type: "o_to_con", role: "traffic", label: "Ô tô đi thẳng ngược chiều" });
  const NUA_TAI = 1.2;
  const goc = (q: { x: number; y: number; h: number }) =>
    [-1, 1].flatMap((a) =>
      [-1, 1].map((b) => [q.x + a * 0.95 * Math.cos(q.h) - b * 0.35 * Math.sin(q.h), q.y + a * 0.95 * Math.sin(q.h) + b * 0.35 * Math.cos(q.h)]),
    );

  // Đừng làm
  const moSai: [number, number, number][] = [
    [0, -45, YP],
    [5, -15, YP],
    [6.2, -11.2, -4.6],
    [7.5, -10.25, -1.9],
    [7.75, -10.35, YT],
    [8.0, -10.2, YT],
    [G + 0.4, -10.2, YT],
    [G + 2.2, -8.6, -0.95],
  ];
  const trSai = quyDao(moSai, 40, 0);
  const tVa = timLuc(G, G + 8, (t) => {
    const mui = XF + xeTai()(t).s;
    return goc(taiLuc(trSai, t)).some(([x, y]) => x <= mui && Math.abs(y - YT) <= NUA_TAI);
  });
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const dungLai = taiLuc(trSai, tVa);
  sai.tracks.p = trSai
    .filter((q) => q[0] <= sai.duration + 1e-9)
    .map((q): Track[number] => (q[0] > tVa ? [q[0], r2(dungLai.x), r2(dungLai.y), r2(dungLai.h), 0] : q));
  sai.tracks.h = vetThang(XT, YT, 0, xeTai(tVa + 0.25), sai.duration);
  sai.tracks.n = nguoc(sai.duration);
  const vVa = kmh(xeTai()(tVa).v);
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 8, type: "wait", by: "p" },
    { t: G, type: "den_xanh" },
    { t: G, type: "go", by: "h" },
    { t: G + 0.4, type: "go", by: "p" },
    ...(G + 2.2 < tVa ? [{ t: G + 2.2, type: "wait", by: "p" }] : []),
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(dungLai.x), y: r2(dungLai.y), kmh: vVa },
  ];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };
  // xi nhan trái từ lúc định sang làn trong / rẽ trái, bật suốt lúc đứng chờ (dữ liệu ngân hàng không ghi xi nhan)
  sai.xiNhan = { p: [[4, sai.duration, 1]] };

  // Nên làm
  const XM = -10.6;
  const tTaiQua = timLuc(G, 60, (t) => XT - 3.75 + xeTai()(t).s > 2); // đuôi xe tải qua khỏi chỗ xe máy cắt ngang
  const tNguocQua = T_GIUA + (2.25 + 6) / 9; // đuôi ô tô ngược chiều qua khỏi x = −6
  const TD = tron4(Math.max(tTaiQua, tNguocQua) + 0.75);
  const R = 6;
  const xs = 1.75 - R; // bắt đầu cung rẽ trái, tâm (xs; YP + R), ra làn đi về phía bắc x = 1,75
  const moDung: [number, number, number][] = [
    [0, -45, YP],
    [5, -15, YP],
    [6.3, XM, YP],
    [TD, XM, YP],
    [TD + 2.1, xs, YP],
  ];
  const tCung = (R * Math.PI) / 2 / 4;
  for (let k = 1; k <= 6; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 12;
    moDung.push([r2(TD + 2.1 + (tCung * k) / 6), r2(xs + R * Math.cos(a)), r2(YP + R + R * Math.sin(a))]);
  }
  const tRa = TD + 2.1 + tCung;
  moDung.push([r2(tRa + 3.4), 1.75, 18]);
  const dung = sc.variants.right;
  dung.duration = tron4(tRa + 3.4);
  dung.tracks.p = quyDao(moDung, dung.duration, 0);
  dung.tracks.h = vetThang(XT, YT, 0, xeTai(), dung.duration);
  dung.tracks.n = nguoc(dung.duration);
  dung.xiNhan = { p: [[4, r2(tRa), 1]] }; // xi nhan trái khi tới gần vạch, đứng chờ và suốt lúc rẽ
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 6.3, type: "wait", by: "p" },
    { t: 6.3, type: "seen", by: "h", target: "p" },
    { t: G, type: "den_xanh" },
    { t: G, type: "go", by: "h" },
    { t: TD, type: "go", by: "p" },
  ];
  sc.conflict = {
    x: r2(dungLai.x),
    y: r2(dungLai.y),
    note: "Xe máy chen lên đứng trước cản xe tải để rẽ trái – thấp hơn mép dưới kính lái, tài xế không nhìn thấy.",
  };
}

/**
 * BM012 – học sinh xuống xe buýt rồi băng qua ngay trước đầu xe buýt. Xe buýt (dài 11 m) vào bến, dừng hẳn (đầu xe ở
 * x = 11,45) rồi học sinh mới xuống ở cửa trước. Ô tô đi làn trái cùng chiều (≈ 32 km/h) vượt xe buýt đang dừng.
 * Đừng làm: em vòng ra trước đầu xe buýt (cách cản ≈ 1 m) sang đường; ô tô chỉ thấy em khi em ló khỏi hông xe buýt,
 * phản xạ 0,75 s, phanh 7 m/s² nhưng không kịp. Nên làm: em đứng lùi vào hè, chờ xe buýt chạy đi và ô tô qua hẳn,
 * nhìn rõ hai phía rồi mới sang đường – đúng lời kể ngân hàng.
 */
export function vaBM012(sc: SceneJson) {
  const YB = -4.88;
  const NUA_BUYT = 5.5;
  const T1 = (5.95 - 12.25 + 20) / 7; // chạy đều 7 m/s tới T1 rồi giảm tốc 2 m/s² dừng ở x = 5,95
  const TS = T1 + 3.5;
  const XD = 12.4; // chỗ em băng qua, trước cản xe buýt (11,45) ≈ 1 m
  const T_XUONG = TS + 0.8;
  const V_DI = 1.4;
  const YC = -1.62; // ô tô làn trái
  const NUA_OTO = 2.25;
  const p = sc.actors.find((a) => a.id === "p");
  if (!p) throw new Error("BM012: không thấy học sinh (p)");
  p.hien = { wrong: [r2(T_XUONG), 1e9], right: [r2(T_XUONG), 1e9] };

  // Đừng làm
  const tRa = T_XUONG + 1.5; // tới trước đầu xe buýt
  const yLuc = (t: number) => -6.9 + V_DI * (t - tRa);
  const tLo = tRa + (-3.63 + 6.9) / V_DI; // ló khỏi hông trái xe buýt (y = −3,63)
  const tPhanh = tLo + 0.75;
  const tVa = r2(tPhanh + 0.45);
  if (yLuc(tVa) < -2.77 || yLuc(tVa) > -0.47) throw new Error("BM012: lúc va chạm em không ở trong làn ô tô");
  const oto = (tDung?: number) => quangDuong(9, [[tPhanh, -7]], 9, tDung);
  const x0 = XD - 0.25 - NUA_OTO - oto()(tVa).s;
  const xeBuyt = (di?: number) =>
    quangDuong(
      7,
      di === undefined
        ? [[T1, -2]]
        : [
            [T1, -2],
            [di, 1.2],
          ],
      7,
    );
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks.bus = vetThang(-20, YB, 0, xeBuyt(), sai.duration);
  sai.tracks.h = vetThang(x0, YC, 0, oto(tVa + 0.25), sai.duration);
  sai.tracks.p = quyDao(
    [
      [T_XUONG, 10.0, -6.9],
      [tRa, XD, -6.9],
      [tVa, XD, yLuc(tVa)],
    ],
    sai.duration,
    0,
  );
  const vVa = kmh(oto()(tVa).v);
  sai.events = [
    { t: r2(TS), type: "wait", by: "bus" },
    { t: r2(tLo), type: "seen", by: "h", target: "p" },
    { t: r2(tLo), type: "seen", by: "p", target: "h" },
    { t: r2(tPhanh), type: "brake", by: "h" },
    { t: tVa, type: "collision", a: "p", b: "h", x: XD, y: r2(yLuc(tVa)), kmh: vVa },
  ];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm
  const DI_BUYT = 9.5;
  const dung = sc.variants.right;
  const buyt = xeBuyt(DI_BUYT);
  const tBuytQua = timLuc(DI_BUYT, 40, (t) => -20 + buyt(t).s - NUA_BUYT > XD + 0.6);
  const otoDeu = quangDuong(9, [], 9); // không có ai trên đường → không phanh
  const tOtoQua = timLuc(0, 40, (t) => x0 + otoDeu(t).s - NUA_OTO > XD + 0.6);
  const tDi = tron4(Math.max(tBuytQua, tOtoQua) + 1);
  const tToi = tDi + (4.3 + 7.8) / V_DI;
  dung.duration = tron4(tToi + 0.75);
  dung.tracks.bus = vetThang(-20, YB, 0, buyt, dung.duration);
  dung.tracks.h = vetThang(x0, YC, 0, otoDeu, dung.duration);
  dung.tracks.p = quyDao(
    [
      [T_XUONG, 10.0, -6.9],
      [T_XUONG + 1.85, XD, -7.8],
      [tDi, XD, -7.8],
      [tToi, XD, 4.3],
    ],
    dung.duration,
    0,
  );
  // đứng chờ quay mặt ra đường
  for (const q of dung.tracks.p) if (q[0] > T_XUONG + 1.85 && q[0] < tDi) q[3] = r2(BAC);
  dung.events = [
    { t: r2(TS), type: "wait", by: "bus" },
    { t: r2(T_XUONG + 1.85), type: "wait", by: "p" },
    { t: DI_BUYT, type: "go", by: "bus" },
    { t: tDi, type: "go", by: "p" },
  ];
  sc.conflict = { x: XD, y: r2(yLuc(tVa)), note: "Học sinh bước ra từ trước đầu xe buýt vào làn ô tô đang vượt – thân xe buýt che cả hai phía." };
  dungTramBM012(sc);
}

/**
 * Bến xe buýt BM012 vẽ theo QCVN 41:2024 (chủ dự án góp ý 18/12/2026, đã đối chiếu ảnh trang gốc):
 * - Vạch 9.2 (Phụ lục G, Hình G.72, tr.195): vạch đơn liền màu vàng, nét 10 cm, gãy khúc hình chữ M, mỗi nét xiên trải
 *   2,0 m dọc đường, chiều cao chữ M 2,0 m. Kẻ sát mép đường đoạn xe buýt dừng (x ∈ [−2; 14] – xe buýt đứng ở [0,45; 11,45]);
 *   vạch mép đường trắng ngắt đoạn này.
 * - Biển I.434a "Bến xe buýt" (Phụ lục E, Hình E.36, tr.143) cắm ở mép hè đầu nhà chờ.
 * - Nhà chờ (mái che, ghế, vách sau) đặt ngay chỗ cửa trước xe buýt – nơi học sinh xuống (x = 10).
 */
function dungTramBM012(sc: SceneJson) {
  const Y_MEP = -6.3; // chân chữ M sát bó vỉa (mép đường y = −6,5)
  const X0 = -2;
  const X1 = 14;
  const vien = sc.markings.findIndex((m) => m.color === "white" && m.style === "solid" && m.pts.every((q) => q[1] === -6.25));
  if (vien < 0) throw new Error("BM012: không thấy vạch mép đường phía bến");
  const pts = sc.markings[vien].pts;
  sc.markings.splice(vien, 1, { ...sc.markings[vien], pts: pts.filter((q) => q[0] <= X0) }, { ...sc.markings[vien], pts: pts.filter((q) => q[0] >= X1) });
  const m: [number, number][] = [[X0, Y_MEP]];
  for (let x = X0, k = 0; x <= X1; x += 2, k++) m.push([x, k % 2 === 0 ? Y_MEP + 2 : Y_MEP]);
  m.push([X1, Y_MEP]);
  sc.markings.push({ style: "solid", color: "yellow", w: 0.1, pts: m });

  const objs = sc.objects as { kind: string; x: number; y: number; l: number; w: number; h: number; label?: string }[];
  const cho = objs.find((o) => o.kind === "booth");
  if (!cho) throw new Error("BM012: không thấy nhà chờ");
  Object.assign(cho, { kind: "bus_shelter", x: 8.6, y: -8.75, l: 4.4, w: 1.3, h: 2.6 });
  sc.signs = [{ code: "I.434a", x: 6.1, y: -6.85, facing: 0, label: "Bến xe buýt" }];
}

/**
 * BM013 "Nên làm" – trẻ ngồi sát mũi SUV trong sân (mũi xe ở y = 7,6, trẻ ở y = 6,2). Dữ liệu gốc cho xe đứng yên
 * 16 s, trẻ vẫn ngồi đó. Dựng lại theo lời kể: tài xế (từ cửa nhà) đi một vòng quanh xe bên phía cửa lái (+x – xe
 * hướng nam, người lái ngồi bên trái), thấy trẻ, dắt trẻ vào nhà, quay lại lên xe rồi mới cho xe chạy chậm ra cổng.
 * "Đừng làm" giữ nguyên.
 */
export function vaBM013(sc: SceneJson) {
  const v = sc.variants.right;
  const taiXe: [number, number, number][] = [
    [0.5, 1.8, 13.8],
    [6.0, 1.8, 7.2],
    [7.5, 1.0, 5.6],
    [8.5, 1.0, 5.6],
    [10.0, 1.8, 7.0],
    [15.8, 1.8, 13.4],
    [16.5, 1.8, 13.4],
    [17.4, 1.6, 10.6],
  ];
  const tre: [number, number, number][] = [
    [8.5, 0.3, 6.2],
    [10.0, 2.5, 7.0],
    [15.8, 2.5, 13.4],
    [16.7, 2.5, 14.4],
  ];
  const TG = 18.5;
  const xe = quangDuong(
    0,
    [
      [TG, 1.4],
      [TG + 1, 0],
    ],
    1.4,
  );
  const tGiam = timLuc(TG, 40, (t) => 10 - xe(t).s <= 1.4 + 0.7); // giảm tốc 1 s trước khi tới chỗ dừng (đầu xe y = −1,0)
  const xeDung = quangDuong(
    0,
    [
      [TG, 1.4],
      [TG + 1, 0],
      [tGiam, -1.4],
    ],
    1.4,
  );
  const het = tron4(tGiam + 2);
  v.duration = het;
  v.tracks.p = vetThang(0, 10, NAM, xeDung, het);
  v.tracks.c = quyDao(tre, het, BAC);
  v.tracks.tx = quyDao(taiXe, het, NAM);
  v.events = [
    { t: 0.5, type: "wait", by: "p" },
    { t: 6.0, type: "seen", by: "tx", target: "c" },
    { t: TG, type: "go", by: "p" },
  ];
  const c = sc.actors.find((a) => a.id === "c");
  if (!c) throw new Error("BM013: không thấy trẻ (c)");
  c.hien = { wrong: [0, 1e9], right: [0, 16.7] };
  sc.actors.push({ id: "tx", type: "nguoi_di_bo", role: "traffic", label: "Bạn (đi một vòng quanh xe)", taiXeCua: "p", hien: { right: [0.5, 17.6] } });
}

/**
 * BM015 – người đi bộ cúi nhặt đồ ngay trước đầu xe tải đang đứng yên chuẩn bị chạy. Xe tải (dài 7,5 m) dừng sát lề
 * phải, cản trước ở x = 4,95; đồ rơi ở (6,2; −2,6). Người cúi ở x = 6,6 – cách cản 1,4 m, trong vùng mù trước đầu xe.
 * Đừng làm: tài xế nhìn gương thấy trống, xuất phát lúc 3 s (1 m/s²) → va chạm. Nên làm: người đứng trên hè chờ xe
 * tải đi hẳn rồi mới xuống nhặt đồ – đúng lời kể ngân hàng.
 */
export function vaBM015(sc: SceneJson) {
  const XT = 1.2;
  const YT = -1.9;
  const TG = 3.0;
  const xeTai = (tDung?: number) => quangDuong(0, [[TG, 1.0]], 5, tDung);
  const XN = 6.6;
  const YN = -2.75;
  const tVa = timLuc(TG, TG + 5, (t) => XT + 3.75 + xeTai()(t).s >= XN - 0.25);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks.h = vetThang(XT, YT, 0, xeTai(tVa + 0.25), sai.duration);
  sai.tracks.p = quyDao(
    [
      [0, XN, -4.8],
      [1.7, XN, YN],
    ],
    sai.duration,
    BAC,
  );
  const vVa = kmh(xeTai()(tVa).v);
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 0, type: "seen", by: "h", target: "p" },
    { t: 1.7, type: "wait", by: "p" },
    { t: TG, type: "go", by: "h" },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(XN - 0.25), y: YN, kmh: vVa },
  ];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  const dung = sc.variants.right;
  const tQua = timLuc(TG, 40, (t) => XT - 3.75 + xeTai()(t).s > XN + 0.8);
  const tDi = tron4(tQua + 1);
  dung.duration = tron4(tDi + 5);
  dung.tracks.h = vetThang(XT, YT, 0, xeTai(), dung.duration);
  dung.tracks.p = quyDao(
    [
      [0, XN, -4.8],
      [0.6, XN, -4.1],
      [tDi, XN, -4.1],
      [tDi + 1.15, XN, YN],
      [tDi + 2.65, XN, YN],
      [tDi + 4.2, XN, -4.6],
    ],
    dung.duration,
    BAC,
  );
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 0, type: "seen", by: "h", target: "p" },
    { t: 0.6, type: "wait", by: "p" },
    { t: TG, type: "go", by: "h" },
    { t: tDi, type: "go", by: "p" },
  ];
  sc.conflict = { x: XN, y: YN, note: "Người cúi nhặt đồ ngay trước cản xe tải, thấp hơn mép dưới kính lái." };
}
