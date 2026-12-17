// Bản vá nhóm 3 "Phía trước đầu xe" (17/12/2026). Quỹ đạo ngân hàng sai hình học (xe máy dừng bên trong thân xe tải,
// học sinh đi xuyên thân xe buýt, va chạm khi xe tải chưa dừng hẳn, phương án "Nên làm" chỉ đứng yên) nên dựng lại
// ĐÚNG lời kể (story) của chính ngân hàng, va chạm tính từ hình học. Kích thước xe lấy từ vocab.json của ngân hàng.
// Tốc độ, gia tốc, thời gian phản xạ là SỐ GIẢ ĐỊNH để dựng hình (ghi ở docs/diem-mu/van-de-du-lieu.md).
import { quangDuong, quyDao, r2, tron4, vetThang, type SceneJson } from "./chung.ts";

const BAC = Math.PI / 2;
const NAM = -Math.PI / 2;
const kmh = (v: number) => Math.round(v * 3.6);
const vi = (t: number) => String(r2(t)).replace(".", ",");
const timLuc = (tu: number, den: number, dk: (t: number) => boolean) => {
  for (let t = tu; t <= den; t += 0.01) if (dk(t)) return Math.round(t * 100) / 100;
  throw new Error("không tìm được thời điểm");
};

/**
 * BM011 – xe máy chen sát đầu xe tải chờ đèn đỏ. Đường hai làn mỗi chiều (làn phải y ∈ [−6,5; −3,2], làn trái
 * [−3,2; 0]), vạch dừng x = −9,5. Xe tải (dài 7,5 m) đã dừng chờ đèn, đầu xe cách vạch 2,5 m.
 * Đừng làm: xe máy đi làn trái vượt lên, len vào khoảng trống trước đầu xe tải (cách cản 0,6 m – trong vùng mù trước
 * đầu xe 2,2 m của vocab); đèn xanh, xe máy chậm nổ máy, xe tải lăn bánh (1 m/s²) → va chạm chậm.
 * Nên làm: xe máy dừng ở làn trái ngang cửa cabin (phía người lái – nhìn thấy qua kính cửa/gương), chờ xe tải đi trước.
 */
export function vaBM011(sc: SceneJson) {
  const YT = -4.9;
  const XF = -12; // cản trước xe tải
  const XT = XF - 3.75;
  const G = 9.5; // đèn xanh
  const A = 1.0;
  const xeTai = (tDung?: number) => quangDuong(0, [[G, A]], 6, tDung);
  sc.labels = [{ x: -14, y: -9.5, text: `Đèn đỏ đến giây ${vi(G)}` }];

  // Đừng làm
  const XM = -10.45; // tâm xe máy dừng (dài 1,9 m → đuôi −11,4; đầu −9,5 = vạch dừng)
  const tVa = timLuc(G, G + 5, (t) => XF + xeTai()(t).s >= XM - 0.95);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks.h = vetThang(XT, YT, 0, xeTai(tVa + 0.25), sai.duration);
  sai.tracks.p = quyDao(
    [
      [0, -45, -2.0],
      [5, -15, -2.0],
      [6, -11.4, -2.1],
      [7.5, -10.55, -4.9],
      [7.75, XM, YT],
    ],
    sai.duration,
    0,
  );
  const vVa = kmh(xeTai()(tVa).v);
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 7.75, type: "wait", by: "p" },
    { t: G, type: "go", by: "h" },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(XM - 0.95), y: YT, kmh: vVa },
  ];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm
  const dung = sc.variants.right;
  dung.duration = 16;
  dung.tracks.h = vetThang(XT, YT, 0, xeTai(), dung.duration);
  dung.tracks.p = quyDao(
    [
      [0, -45, -1.6],
      [4.6, -17.4, -1.6],
      [6, -13.6, -1.6],
      [11, -13.6, -1.6],
      [12, -12.6, -1.6],
      [13, -10.1, -1.6],
      [14, -6.1, -1.6],
      [15, -1.1, -1.6],
      [16, 3.9, -1.6],
    ],
    dung.duration,
    0,
  );
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 6, type: "wait", by: "p" },
    { t: 6, type: "seen", by: "h", target: "p" },
    { t: G, type: "go", by: "h" },
    { t: 11, type: "go", by: "p" },
  ];
  sc.conflict = { x: XM, y: YT, note: "Xe máy đứng sát cản trước xe tải, thấp hơn mép dưới kính lái – tài xế không nhìn thấy." };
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
