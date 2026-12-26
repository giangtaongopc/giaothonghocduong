// Bản vá nhóm 12 "Điều kiện môi trường" (26/12/2026): dựng lại BM056–BM060 theo lời kể ngân hàng. Thứ che tầm nhìn không phải vật thể mà là
// mưa, nắng thấp, đèn pha, sương mù, bóng tối: mỗi cảnh ghi `moiTruong` (quãng nhìn theo thời gian – src/diemMu/scene/moiTruong.ts); lúc
// "nhìn thấy" ở đây tính bằng CHÍNH hàm đó nên lời kể, mảng tím và va chạm luôn khớp. Phản xạ 0,75 s rồi mới phanh, va chạm = chồng lấn thân.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – Điều 12 khoản 1 khoảng cách an toàn; khoản 2 tốc độ phù hợp thời tiết; khoản 3 điểm a (người đi bộ qua đường), c (tầm nhìn bị hạn chế),
//    m (trời mưa, sương, mặt đường trơn trượt);
//  – Điều 14 khoản 6 điểm e: không được vượt khi điều kiện thời tiết không bảo đảm an toàn (BM059);
//  – Điều 20 khoản 1 bật đèn chiếu sáng từ 18 giờ đến 06 giờ hoặc khi sương mù, trời mưa; khoản 2 điểm a, c: tắt chiếu xa, bật chiếu gần khi gặp
//    người đi bộ qua đường, khi gặp xe đi ngược chiều.
// Quãng nhìn, tốc độ, gia tốc (đường ướt 4,5 m/s²), khoảng cách là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { thayDiemMoi } from "../../src/diemMu/scene/moiTruong.ts";
import type { MoiTruong } from "../../src/diemMu/scene/types.ts";
import { chongLan, doiLan, duongTrucSau, r2, tron4, type SceneJson } from "./chung.ts";
import { dayNha, kmh, timLuc, type Nha, type P, type Su, type Vach, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, evSai, evSapXep, huongToi, kipDung, matXeMay, NAM, OTO, PHAN_XA, SUV, tichPhan, vet, xe, XM, type Xe } from "./nhom5.ts";
import { catMoc, duongPho, LAN_OTO, MEP, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { khungTheoBan, vaBM041Nen } from "./nhom9.ts";

const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 };
const LAN = -1.75; // giữa làn của Bạn trên đường hai làn
const matLai = (x: Xe, t: number) => diemXe(x, t, 2, 0.45); // ghế lái ô tô con, khớp matCua (tamNhin.ts)
type Mat = (x: Xe, t: number) => P;
const datMoi = (sc: SceneJson, env: { time: string; weather: string }, mt: MoiTruong) => Object.assign(sc, { env, moiTruong: mt, terrain: null });
/** Lúc t Bạn thấy được một phần thân `than` theo quãng nhìn. */
const thay = (mt: MoiTruong, v: "wrong" | "right", ban: Xe, mat: Mat, t: number, than: P[]) => {
  const [x, y] = mat(ban, t);
  const tam: P = [than.reduce((s, p) => s + p[0], 0) / than.length, than.reduce((s, p) => s + p[1], 0) / than.length];
  return [tam, ...than].some((q) => thayDiemMoi(mt, v, t, { x, y }, ban.truc(t).h, q));
};
const khongCham = (id: string, het: number, ban: Xe, ds: ((t: number) => P[])[]) => {
  for (let t = 0; t <= het; t += 0.05) if (ds.some((f) => chongLan(ban.than(t), f(t)))) throw new Error(`${id}: Nên làm chạm lúc ${r2(t)}`);
};
const vachDiBo = (sc: SceneJson, xz: number, mep: number) => {
  (sc as unknown as { markings: Vach[] }).markings.push({
    style: "zebra",
    color: "white",
    w: 3,
    pts: [
      [xz, -mep + 0.4],
      [xz, mep - 0.4],
    ],
  } as Vach);
  sc.signs.push(
    { code: "I.423a", x: xz - 2.1, y: -mep - 0.9, facing: 0, label: "Vị trí người đi bộ sang ngang" },
    { code: "I.423a", x: xz + 2.1, y: mep + 0.9, facing: Math.PI, label: "Vị trí người đi bộ sang ngang" },
  );
};
/** Đường hai làn qua khu dân cư: thay hàng cây bằng nhà ở đoạn [a, b]. */
const nhaVen = (sc: SceneJson, a: number, b: number) => {
  const cay = (sc.objects as unknown as Nha[]).filter((o) => o.x < a - 4 || o.x > b + 4);
  sc.objects = [...cay, ...dayNha(a, b, 7, 1), ...dayNha(a, b, -7, -1)] as unknown as SceneJson["objects"];
};
const ketSai = (sc: SceneJson, tVa: number, ev: Su[], cham: P, vVa: number, a: string, b: string) => {
  const sai = sc.variants.wrong;
  sai.events = evSai([...ev, { t: tVa, type: "collision", a, b, x: r2(cham[0]), y: r2(cham[1]), kmh: vVa }], tVa);
  sai.outcome = { collision: true, impactKmh: vVa, with_: b };
};
const ketDung = (sc: SceneJson, ev: Su[]) => {
  sc.variants.right.events = evSapXep(ev);
  sc.variants.right.outcome = { collision: false, impactKmh: 0, with_: null };
  (sc as unknown as { observer: unknown }).observer = { actor: "p", targetH: 1.1 };
  // cảnh nói về thời tiết / ánh sáng: không vẽ góc khuất thường của gương
  const TAT = ["goc_trai_sau", "goc_phai_sau", "sau_thap", "truoc_thap"];
  (sc as unknown as { zonesOff: unknown }).zonesOff = { wrong: TAT, right: TAT };
};

// ───────────────────────── BM056 ─────────────────────────
/**
 * BM056 – mưa lớn, đường hai làn qua khu dân cư. Xe tải phía trước bắn bụi nước mù mịt, dừng nhường người đi bộ trên vạch.
 * Đừng làm: bám đuôi 8 m, 40 km/h, kính mũ ướt → trong bụi nước không thấy đèn phanh, thấy đuôi xe tải thì đã quá gần.
 * Nên làm: bật đèn chiếu gần, giảm tốc lùi ra khỏi bụi nước, giữ khoảng cách → thấy xe tải dừng từ xa, phanh êm.
 */
export function vaBM056(sc: SceneJson) {
  vaBM041Nen(sc);
  nhaVen(sc, -40, 44);
  vachDiBo(sc, 0, 3.5);
  const V = 11; // 40 km/h
  const XT = -95;
  const dgT = duongTrucSau(XT, LAN, 0, [{ thang: 800 }]);
  const qDung = -3.3 - TAI.truoc - XT;
  const tPhanhT = (qDung - (V * V) / (2 * 3.5)) / V;
  const VN = 1.1;
  const mk = ((t0: number): Moc => [
    [0, 0.3, 5.2],
    [t0, 0.3, 5.2],
    [r2(t0 + 10.4 / VN), 0.3, -5.2],
  ])(r2(tPhanhT - 1.2));
  const tNguoiQua = timLuc(0, 60, (t) => viTri(mk, t)[1] < -3.6);
  const tTaiDi = r2(tNguoiQua + 0.8);
  const T = xe(
    dgT,
    tichPhan((t, q, v, dt) => (t < tTaiDi ? Math.min(V, kipDung(q, qDung, 3.5)) : huongToi(v, 7, 1, 2, dt)), V, 80),
    TAI,
  );
  const gap = (g: number) => XT + TAI.sau - g - XM.truoc;
  const mt: MoiTruong = {
    loai: "mua",
    nhin: { wrong: [[0, 7]], right: [[0, 7]] },
    buiNuoc: "o",
    den: {
      wrong: { p: [[0, "tat"]] },
      right: {
        p: [
          [0, "tat"],
          [1, "gan"],
        ],
      },
    },
  };

  // Đừng làm
  const dgS = duongTrucSau(gap(8), LAN, 0, [{ thang: 800 }]);
  const cdS = (tP: number, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 4.5 * dt) : V), V, 80, tD);
  const S0 = xe(dgS, cdS(Infinity), XM);
  const tThay = r2(timLuc(0, 40, (t) => thay(mt, "wrong", S0, matXeMay, t, T.than(t)), 0.05));
  const S1 = xe(dgS, cdS(tThay + PHAN_XA), XM);
  const tVa = r2(timLuc(0, 40, (t) => chongLan(S1.than(t), T.than(t))) + 0.05);
  if (!(tVa > tThay)) throw new Error("BM056: không va chạm");
  const cdT = (t: number) => Math.hypot(T.truc(t + 0.02).x - T.truc(t - 0.02).x, 0) / 0.04;
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tVa) - cdT(tVa));
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  // xe tải bị đâm: đứng lại luôn tại chỗ dừng (không chạy tiếp)
  sai.tracks = { p: vet(Ss, sai.duration), o: vet(T, sai.duration), n: vetNguoi(mk, sai.duration, NAM) };
  sai.xiNhan = {};
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tPhanhT + 0.1), type: "brake", by: "o" },
      { t: tThay, type: "seen", by: "p", target: "o" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
    "p",
    "o",
  );

  // Nên làm: 1 s bật đèn, giảm còn 25 km/h; ra khỏi bụi nước thì nhìn được 25 m
  const VD = 7;
  mt.nhin.right = [
    [0, 7],
    [2, 7],
    [4.5, 25],
  ];
  const cdN = (tP: number, qD: number, tDi: number) =>
    tichPhan(
      (t, q, v, dt) =>
        t < 1.2 ? V : t < tP ? huongToi(v, VD, 1, 2.5, dt) : t < tDi ? Math.min(huongToi(v, VD, 1, 2.5, dt), kipDung(q, qD, 1.8)) : huongToi(v, VD, 1, 2, dt),
      V,
      80,
    );
  const N0 = xe(dgS, cdN(Infinity, 0, Infinity), XM);
  const tSeen = r2(timLuc(1.2, 60, (t) => thay(mt, "right", N0, matXeMay, t, T.than(t)), 0.05));
  const qD = T.truc(tTaiDi - 0.1).x + TAI.sau - 5 - XM.truoc - gap(8);
  const cdD = cdN(tSeen + PHAN_XA, qD, tTaiDi + 1.5);
  const D = xe(dgS, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tTaiDi + 5);
  khongCham("BM056", dung.duration, D, [(t) => T.than(t), (t) => thanNguoi(mk, t)]);
  dung.tracks = { p: vet(D, dung.duration), o: vet(T, dung.duration), n: vetNguoi(mk, dung.duration, NAM) };
  dung.xiNhan = {};
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy trong mưa)" },
    { id: "o", type: "xe_tai", role: "hazard", label: "Xe tải phía trước", color: "#2b8a3e" },
    { id: "n", type: "nguoi_di_bo", role: "traffic", label: "Người đi bộ qua đường" },
  ];
  ketDung(sc, [
    { t: 1, type: "bat_den", by: "p" },
    { t: 1.4, type: "giam_toc", by: "p" },
    { t: r2(tPhanhT + 0.1), type: "brake", by: "o" },
    { t: tSeen, type: "seen", by: "p", target: "o" },
    { t: r2(tTaiDi), type: "go", by: "o" },
  ]);
  sai.story =
    "Mưa lớn, kính mũ ướt nhòe mà bạn vẫn chạy ≈ 40 km/h, bám đuôi xe tải chỉ 8 m, không bật đèn. Bụi nước từ bánh xe tải trắng xóa nên bạn không thấy đèn phanh. Xe tải dừng nhường người đi bộ, bạn nhận ra thì đã quá gần, đường ướt phanh không kịp.";
  dung.story =
    "Bạn bật đèn chiếu gần, giảm còn ≈ 25 km/h và lùi ra xa khỏi đám bụi nước sau xe tải nên nhìn được xa hơn. Thấy xe tải dừng, bạn phanh êm, dừng cách một khoảng rồi mới đi tiếp. Mưa to tới mức không còn nhìn rõ thì tìm chỗ an toàn dừng lại.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Bụi nước sau xe tải và kính mũ ướt làm Bạn chỉ nhìn được vài mét." };
  datMoi(sc, { time: "day", weather: "rain" }, mt);
  Object.assign(sc, { bounds: [-110, -14, 30, 14] });
  khungTheoBan(sc);
  return { tThay, tVa, vVa, tSeen, tTaiDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM057 ─────────────────────────
/**
 * BM057 – sáng sớm, đường phố hướng đông, mặt trời thấp ngay trước mặt. Bạn lái ô tô; người đi bộ đang qua đường trên vạch.
 * Đừng làm: bị chói vẫn giữ 40 km/h → người đi bộ chìm trong vùng chói, hiện ra khi còn 16 m.
 * Nên làm: giảm tốc, hạ tấm chắn nắng → nhìn được xa hơn, dừng trước vạch nhường.
 */
export function vaBM057(sc: SceneJson) {
  duongPho(sc, null, undefined, -130, 130);
  vachDiBo(sc, 0, MEP);
  const X0 = -62;
  const dg = duongTrucSau(X0, LAN_OTO, 0, [{ thang: 400 }]);
  const VS = 11;
  const mt: MoiTruong = {
    loai: "nang",
    nhin: {
      wrong: [[0, 16]],
      right: [
        [0, 16],
        [1.5, 16],
        [2.5, 32],
      ],
    },
    choi: { huong: 0, nua: 0.24 },
    loa: {
      wrong: [[0, 0.95]],
      right: [
        [0, 0.95],
        [1.5, 0.95],
        [2.2, 0.45],
      ],
    },
  };
  const VN = 1.3;
  const moc = (t0: number): Moc => [
    [0, 0.2, -7.6],
    [t0, 0.2, -7.6],
    [r2(t0 + 15.2 / VN), 0.2, 7.6],
  ];
  const cdS = (tP: number, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 7 * dt) : VS), VS, 60, tD);
  const S0 = xe(dg, cdS(Infinity), OTO);
  let tot: { t0: number; tThay: number; tVa: number; lech: number } | null = null;
  for (let t0 = 1; t0 < 8; t0 += 0.05) {
    const mk = moc(r2(t0));
    const tThay = timLuc(0, 40, (t) => thay(mt, "wrong", S0, matLai, t, thanNguoi(mk, t)) && viTri(mk, t)[1] > -MEP, 0.02);
    if (tThay < 0) continue;
    const S = xe(dg, cdS(tThay + PHAN_XA), OTO);
    const tVa = timLuc(0, 40, (t) => chongLan(S.than(t), thanNguoi(mk, t)));
    if (tVa < 0 || Math.hypot(...([matLai(S0, tThay)[0] - 0.2] as [number])) < 14) continue;
    const lech = Math.abs(viTri(mk, tVa)[1] - LAN_OTO + 0.2);
    if (!tot || lech < tot.lech) tot = { t0: r2(t0), tThay, tVa, lech };
  }
  if (!tot) throw new Error("BM057: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const mk = moc(tot.t0);
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tot.tVa));
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(xe(dg, cdS(tThay + PHAN_XA, tVa), OTO), sai.duration), h: vetNguoi(catMoc(mk, tVa), sai.duration, BAC) };
  sai.xiNhan = {};
  const cham = viTri(mk, tVa);
  ketSai(
    sc,
    tVa,
    [
      { t: 0.3, type: "loa", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
    "p",
    "h",
  );

  // Nên làm
  const VD = 6; // ≈ 22 km/h
  const qD = -3.6 - OTO.truoc - X0;
  const tDiD = (m: Moc) => r2(timLuc(0, 60, (t) => viTri(m, t)[1] > MEP - 0.3) + 0.6);
  const cd = (tP: number, tDi: number) =>
    tichPhan(
      (t, q, v, dt) => (t < 0.8 ? VS : t < tP ? huongToi(v, VD, 1, 2.5, dt) : t < tDi ? Math.min(v, kipDung(q, qD, 2)) : huongToi(v, 7, 1.2, 2, dt)),
      VS,
      60,
    );
  // người đi bộ bước xuống khi xe còn cách vạch ≈ 28 m (thấy được từ xa)
  const N0 = xe(dg, cd(Infinity, Infinity), OTO);
  const mkD = moc(r2(timLuc(0, 60, (t) => N0.truc(t).x > -34)));
  const tSeen = r2(timLuc(2.5, 60, (t) => thay(mt, "right", N0, matLai, t, thanNguoi(mkD, t)) && viTri(mkD, t)[1] > -7.4, 0.02));
  const tDi = tDiD(mkD);
  const D = xe(dg, cd(tSeen + PHAN_XA, tDi), OTO);
  const cdD = cd(tSeen + PHAN_XA, tDi);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 5);
  khongCham("BM057", dung.duration, D, [(t) => thanNguoi(mkD, t)]);
  dung.tracks = { p: vet(D, dung.duration), h: vetNguoi(mkD, dung.duration, BAC) };
  dung.xiNhan = {};
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (tài xế ô tô)" },
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Người đi bộ qua đường" },
  ];
  ketDung(sc, [
    { t: 0.3, type: "loa", by: "p" },
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: 1.5, type: "che_nang", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(timLuc(tSeen, 60, (t) => cdD.v(t) < 0.02)), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  sai.story =
    "Sáng sớm, bạn lái ô tô về hướng đông, mặt trời thấp chiếu thẳng vào mắt. Bạn vẫn giữ ≈ 40 km/h. Người đi bộ đang qua đường trên vạch kẻ chìm trong vùng chói, còn họ thì tưởng bạn đã thấy mình. Tới khi bạn nhận ra, xe chỉ còn cách hơn chục mét.";
  dung.story =
    "Vừa bị chói, bạn giảm tốc ngay và hạ tấm chắn nắng. Đi chậm ≈ 22 km/h, bạn thấy người đi bộ từ xa, dừng trước vạch chờ họ sang hẳn rồi mới đi. Kính lái sạch cũng giúp đỡ chói hơn.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Người đi bộ nằm trong vùng chói của mặt trời thấp." };
  datMoi(sc, { time: "dusk", weather: "clear" }, mt);
  Object.assign(sc, { bounds: [-85, -12, 30, 12] });
  khungTheoBan(sc);
  return { tThay, tVa, vVa, t0: tot.t0, tSeen, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM058 ─────────────────────────
/**
 * BM058 – ban đêm, đường hai chiều không dải phân cách, không đèn đường. Ô tô ngược chiều để đèn pha; người đi bộ áo tối đi sát mép phải.
 * Đừng làm: Bạn cũng để đèn chiếu xa, nhìn thẳng luồng sáng, giữ 40 km/h, theo phản xạ dạt sang phải → chạm người đi bộ.
 * Nên làm (Điều 20 khoản 2 điểm c): chuyển chiếu gần, ô tô cũng chuyển theo; giảm tốc, nhìn theo vạch lề phải → thấy người đi bộ.
 */
export function vaBM058(sc: SceneJson) {
  vaBM041Nen(sc);
  const V = 11;
  const VC = 11;
  const VN = 1.1;
  const YP = -2.0;
  const YN = -3.3; // người đi bộ sát mép đường
  const X0 = -75;
  const T_GAP = 6.3; // hai xe ngang nhau
  const xGap = X0 + V * T_GAP;
  const tLoa = T_GAP - 3.2;
  const dgC = duongTrucSau(xGap + VC * T_GAP, 1.75, Math.PI, [{ thang: 800 }]);
  const C = xe(
    dgC,
    tichPhan(() => VC, VC, 80),
    SUV,
  );
  const mt: MoiTruong = {
    loai: "loa",
    non: { nua: 0.4, gan: 6 },
    nhin: {
      wrong: [
        [0, 38],
        [r2(tLoa - 1), 38],
        [r2(tLoa), 7],
        [r2(T_GAP + 2), 7],
        [r2(T_GAP + 3), 24],
      ],
      right: [[0, 38]],
    },
    loa: {
      wrong: [
        [0, 0],
        [r2(tLoa - 1), 0.05],
        [r2(tLoa + 0.6), 0.85],
        [r2(T_GAP), 1],
        [r2(T_GAP + 1.8), 0.3],
      ],
    },
    den: { wrong: { p: [[0, "xa"]], c: [[0, "xa"]] }, right: {} },
  };
  const X_LECH = X0 + V * (tLoa + 0.8);
  const dgS = duongTrucSau(X0, YP, 0, [{ thang: X_LECH - X0 }, ...doiLan(-0.85, 60), { thang: 400 }]);
  const cdS = (tP: number, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 6 * dt) : V), V, 80, tD);
  // va chạm khoảng 0,4 s sau khi hai xe qua nhau: mắt còn lóa
  const xVa = X0 + V * (T_GAP + 0.4) + XM.truoc;
  const mk = ((x0: number): Moc => [
    [0, x0, YN],
    [60, x0 + VN * 60, YN],
  ])(xVa - VN * (T_GAP + 0.4) + 0.3);
  const S0 = xe(dgS, cdS(Infinity), XM);
  const tThay = r2(timLuc(tLoa, 40, (t) => thay(mt, "wrong", S0, matXeMay, t, thanNguoi(mk, t)), 0.02));
  const S1 = xe(dgS, cdS(tThay + PHAN_XA), XM);
  const tVa = r2(timLuc(0, 40, (t) => chongLan(S1.than(t), thanNguoi(mk, t))) + 0.02);
  if (!(tVa > tThay)) throw new Error("BM058: không va chạm " + tThay + " " + tVa);
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tVa) - VN);
  const cham = viTri(mk, tVa);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = {
    p: vet(xe(dgS, cdS(tThay + PHAN_XA, tVa), XM), sai.duration),
    c: vet(C, sai.duration),
    h: vetNguoi(catMoc(mk, tVa), sai.duration, 0),
  };
  sai.xiNhan = { p: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tLoa), type: "loa", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
    "p",
    "h",
  );

  // Nên làm: thấy xe ngược chiều từ xa → chiếu gần, giảm còn 18 km/h; ô tô cũng hạ đèn; thấy người đi bộ thì đi chậm phía sau, xe qua mới vòng
  const T_GAN = 1;
  const T_C_GAN = 2.6;
  mt.den!.right = {
    p: [
      [0, "xa"],
      [T_GAN, "gan"],
    ],
    c: [
      [0, "xa"],
      [T_C_GAN, "gan"],
    ],
  };
  mt.nhin.right = [
    [0, 38],
    [T_GAN, 38],
    [T_GAN + 0.6, 14],
    [T_C_GAN, 12],
    [T_C_GAN + 1.4, 22],
  ];
  mt.loa!.right = [
    [0, 0],
    [T_GAN, 0.1],
    [T_C_GAN, 0.4],
    [T_C_GAN + 1.2, 0.05],
  ];
  const VD = 5;
  const cdChung = (tP: number, tVuot: number) =>
    tichPhan(
      (t, _q, v, dt) => (t < T_GAN + 0.2 ? V : t < tP ? huongToi(v, VD, 1, 3, dt) : t < tVuot ? huongToi(v, 1.6, 1, 2, dt) : huongToi(v, 4.5, 1, 2, dt)),
      V,
      80,
    );
  const thang = duongTrucSau(X0, YP, 0, [{ thang: 800 }]);
  const N0 = xe(thang, cdChung(Infinity, Infinity), XM);
  const tSeen = r2(timLuc(T_C_GAN, 80, (t) => thay(mt, "right", N0, matXeMay, t, thanNguoi(mk, t)), 0.02));
  // chỉ giảm nữa khi còn cách người đi bộ ≈ 9 m
  const tCham = r2(timLuc(tSeen, 80, (t) => viTri(mk, t)[0] - diemXe(N0, t, XM.truoc)[0] < 9));
  const Ncham = xe(thang, cdChung(tCham, Infinity), XM);
  const tOtoQua = timLuc(0, 80, (t) => diemXe(C, t, SUV.sau)[0] < Ncham.truc(t).x - 6);
  const tVuot = r2(Math.max(tOtoQua, tCham + 2) + 1.5);
  const cdD = cdChung(tCham, tVuot);
  const qV = cdD.q(tVuot);
  const D = xe(duongTrucSau(X0, YP, 0, [{ thang: qV }, ...doiLan(0.75, 15), { thang: 12 }, ...doiLan(-0.75, 20), { thang: 400 }]), cdD, XM);
  const tXong = timLuc(tVuot, 80, (t) => diemXe(D, t, XM.sau)[0] > viTri(mk, t)[0] + 4);
  const dung = sc.variants.right;
  dung.duration = tron4(tXong + 1.5);
  khongCham("BM058", dung.duration, D, [(t) => C.than(t), (t) => thanNguoi(mk, t, 0.4)]);
  dung.tracks = { p: vet(D, dung.duration), c: vet(C, dung.duration), h: vetNguoi(mk, dung.duration, 0) };
  dung.xiNhan = { p: [[r2(tVuot - 1.5), r2(tVuot + 1.5), 1]] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "c", type: "o_to_suv", role: "traffic", label: "Ô tô ngược chiều", color: "#f8f9fa" },
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Người đi bộ áo tối", color: "#30343b" },
  ];
  ketDung(sc, [
    { t: T_GAN, type: "den_gan", by: "p" },
    { t: r2(T_GAN + 0.4), type: "giam_toc", by: "p" },
    { t: T_C_GAN, type: "den_gan", by: "c" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tVuot - 1.5), type: "xi_nhan", by: "p", huong: 1 },
  ]);
  sai.story =
    "Đêm tối, bạn để đèn chiếu xa rọi vào ô tô ngược chiều, ô tô cũng để đèn pha rọi lại. Bạn nhìn thẳng vào luồng sáng nên lóa mắt, vẫn giữ ≈ 40 km/h và theo phản xạ dạt sang phải. Người đi bộ áo tối đi sát mép đường chỉ hiện ra khi đã ở ngay trước bánh xe.";
  dung.story =
    "Thấy ô tô ngược chiều từ xa, bạn chuyển sang đèn chiếu gần, tài xế ô tô cũng hạ đèn theo. Bạn giảm tốc, không nhìn vào luồng sáng mà nhìn theo vạch mép đường bên phải nên thấy người đi bộ. Bạn đi chậm phía sau, ô tô qua hẳn mới xi nhan trái đi vòng qua.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Người đi bộ áo tối ở mép đường, đúng lúc mắt Bạn còn lóa vì đèn pha." };
  datMoi(sc, { time: "night", weather: "clear" }, mt);
  Object.assign(sc, { bounds: [-85, -12, 60, 12] });
  khungTheoBan(sc);
  return { tLoa, tThay, tVa, vVa, tSeen, tCham, tVuot, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM059 ─────────────────────────
/**
 * BM059 – sáng sớm sương mù dày trên đường đèo hai làn, vạch tim liền: bên phải vách núi, bên trái hộ lan. Xe tải lên dốc rất chậm phía trước.
 * Đừng làm: gặp xe tải chậm, xi nhan rồi vượt luôn khi chỉ nhìn được ≈ 20 m → ô tô ngược chiều hiện ra ngay trước mặt.
 * Nên làm (Điều 14 khoản 6 điểm e; Điều 12 khoản 3 điểm m; Điều 20 khoản 1): bật đèn chiếu gần, giảm tốc, giữ khoảng cách, không vượt.
 */
export function vaBM059(sc: SceneJson) {
  vaBM041Nen(sc);
  const s = sc as unknown as { markings: Vach[]; objects: Record<string, unknown>[] };
  s.markings = s.markings
    .map((m) =>
      m.color === "yellow"
        ? {
            ...m,
            style: "solid",
            pts: [
              [-220, 0],
              [420, 0],
            ] as P[],
          }
        : m,
    )
    .filter((m, i, a) => m.color !== "yellow" || a.findIndex((k) => k.color === "yellow") === i);
  s.objects = s.objects.filter((o) => (o.y as number) > 0);
  const X_NUI = [-220, 420];
  const nui = (y0: number, y1: number, h: number, kind: string, label?: string) => ({
    kind,
    shape: "poly",
    x: 0,
    y: -20,
    l: 1,
    w: 1,
    h,
    rot: 0,
    poly: [
      [X_NUI[0], y0],
      [X_NUI[1], y0],
      [X_NUI[1], y1],
      [X_NUI[0], y1],
    ],
    ...(label ? { label } : {}),
  });
  s.objects.push(nui(-40, -5.4, 4, "cliff", "Vách núi"), nui(-40, -9, 7, "cliff"), nui(-40, -14, 11, "mound"));
  for (let x = X_NUI[0]; x < X_NUI[1]; x += 4) s.objects.push({ kind: "guardrail", shape: "box", x: x + 2, y: 5, l: 4, w: 0.12, h: 0.8, rot: 0 });

  const VT = 4.5; // xe tải lên đèo ≈ 16 km/h
  const V = 9; // Bạn ≈ 32 km/h
  const VO = 8.3; // ô tô 30 km/h
  const R = 20;
  const X0 = -80;
  const XT = -34;
  const mt: MoiTruong = {
    loai: "suong",
    nhin: { wrong: [[0, R]], right: [[0, R]] },
    den: {
      wrong: { p: [[0, "tat"]] },
      right: {
        p: [
          [0, "tat"],
          [1, "gan"],
        ],
      },
    },
  };
  const T = xe(
    duongTrucSau(XT, LAN, 0, [{ thang: 800 }]),
    tichPhan(() => VT, VT, 80),
    TAI,
  );
  const thangP = duongTrucSau(X0, LAN, 0, [{ thang: 800 }]);
  const chay = xe(
    thangP,
    tichPhan(() => V, V, 80),
    XM,
  );
  const tThayT = r2(timLuc(0, 40, (t) => thay(mt, "wrong", chay, matXeMay, t, T.than(t)), 0.02));

  // Đừng làm: thấy xe tải, xi nhan trái, 1 s sau lấn sang làn ngược chiều
  const tXn = r2(tThayT + 0.4);
  const tLan = r2(tXn + 0.9);
  const dgS = duongTrucSau(X0, LAN, 0, [{ thang: V * tLan }, ...doiLan(3.3, 14), { thang: 600 }]);
  const cdS = (tP: number, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 4.5 * dt) : V), V, 80, tD);
  const cdO = (tP: number, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 5 * dt) : VO), VO, 80, tD);
  const dgO = (x: number) => duongTrucSau(x, 1.75, Math.PI, [{ thang: 800 }]);
  const S0 = xe(dgS, cdS(Infinity), XM);
  let tot: { x: number; tThay: number; tVa: number; lech: number } | null = null;
  for (let x = 0; x < 140; x += 0.5) {
    const O0 = xe(dgO(x), cdO(Infinity), OTO);
    const tThay = timLuc(0, 30, (t) => thay(mt, "wrong", S0, matXeMay, t, O0.than(t)), 0.02);
    if (tThay < tLan + 1.2) continue;
    const S = xe(dgS, cdS(tThay + PHAN_XA), XM);
    const O = xe(dgO(x), cdO(tThay + PHAN_XA), OTO);
    const tVa = timLuc(tThay, 30, (t) => chongLan(S.than(t), O.than(t)));
    if (tVa < 0 || timLuc(0, tVa, (t) => chongLan(S.than(t), T.than(t))) >= 0) continue;
    // va chạm khi Bạn đang ngang giữa thân xe tải
    const lech = Math.abs(diemXe(S, tVa, XM.truoc)[0] - T.truc(tVa).x - 1);
    if (!tot || lech < tot.lech) tot = { x, tThay, tVa, lech };
  }
  if (!tot) throw new Error("BM059: không va chạm");
  const { x: xO } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const tP = tThay + PHAN_XA;
  const vVa = kmh(cdS(tP).v(tot.tVa) + cdO(tP).v(tot.tVa));
  const Ss = xe(dgS, cdS(tP, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), o: vet(T, sai.duration), h: vet(xe(dgO(xO), cdO(tP, tVa), OTO), sai.duration) };
  sai.xiNhan = { p: [[tXn, tVa, 1]] };
  ketSai(
    sc,
    tVa,
    [
      { t: tThayT, type: "seen", by: "p", target: "o" },
      { t: tXn, type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tP), type: "brake", by: "p" },
    ],
    cham,
    vVa,
    "p",
    "h",
  );

  // Nên làm: bật đèn, giảm còn 22 km/h; thấy xe tải thì giảm theo, giữ cách 12 m, ô tô ngược chiều qua an toàn
  const X0D = -64;
  const cdD = tichPhan(
    (t, q, v, dt) => {
      if (t < 1.3) return V;
      const g = T.truc(t).x + TAI.sau - (X0D + q + XM.truoc);
      const muc = Math.min(6, VT + Math.max(0, (g - 12) * 0.4));
      return huongToi(v, muc, 0.8, 2, dt);
    },
    V,
    80,
  );
  const D = xe(duongTrucSau(X0D, LAN, 0, [{ thang: 800 }]), cdD, XM);
  const tSeen = r2(timLuc(0, 60, (t) => thay(mt, "right", D, matXeMay, t, T.than(t)), 0.02));
  const Od = xe(dgO(xO + 40), cdO(Infinity), OTO);
  const tSeenO = r2(timLuc(0, 60, (t) => thay(mt, "right", D, matXeMay, t, Od.than(t)), 0.02));
  const tQua = timLuc(0, 60, (t) => diemXe(Od, t, OTO.sau)[0] < D.truc(t).x - 6 && diemXe(Od, t, OTO.truoc)[0] < D.truc(t).x);
  if (tQua < tSeen) throw new Error("BM059: ô tô qua trước khi Bạn gặp xe tải");
  const dung = sc.variants.right;
  dung.duration = tron4(tQua + 2.5);
  khongCham("BM059", dung.duration, D, [(t) => T.than(t), (t) => Od.than(t)]);
  dung.tracks = { p: vet(D, dung.duration), o: vet(T, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = { p: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "o", type: "xe_tai", role: "hazard", label: "Xe tải lên đèo chậm", color: "#1971c2" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô ngược chiều", color: "#e03131" },
  ];
  ketDung(sc, [
    { t: 1, type: "bat_den", by: "p" },
    { t: 1.4, type: "giam_toc", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "o" },
    { t: r2(tSeen + 1), type: "giu_khoang_cach", by: "p" },
    { t: tSeenO, type: "seen", by: "p", target: "h" },
  ]);
  sai.story =
    "Đường đèo sương mù dày, bạn chỉ nhìn được ≈ 20 m mà không bật đèn. Gặp xe tải lên dốc chậm, bạn xi nhan rồi đè vạch liền vượt luôn. Ô tô ngược chiều hiện ra từ trong sương khi hai xe đã quá gần, một bên là xe tải, một bên là hộ lan, không còn chỗ tránh.";
  dung.story =
    "Bạn bật đèn chiếu gần, giảm tốc để luôn dừng kịp trong quãng nhìn thấy. Gặp xe tải chậm, bạn giữ khoảng cách và không vượt. Ít giây sau ô tô ngược chiều hiện ra từ trong sương và đi qua an toàn. Sương quá dày thì tìm chỗ an toàn dừng lại chờ tan bớt.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Trong sương mù dày, xe ngược chiều chỉ hiện ra khi còn khoảng 20 m." };
  datMoi(sc, { time: "day", weather: "fog" }, mt);
  Object.assign(sc, { bounds: [-90, -14, 60, 14] });
  khungTheoBan(sc);
  return { tThayT, tLan, tThay, tVa, vVa, tSeen, tSeenO, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM060 ─────────────────────────
/**
 * BM060 – đường ngoại ô ban đêm không có đèn đường, ít nhà. Người đi bộ mặc đồ tối băng qua đường từ bên trái.
 * Đừng làm: chạy 50 km/h chỉ với đèn chiếu gần → người áo tối hiện ra khi còn ≈ 22 m, không kịp dừng.
 * Nên làm: đường vắng, tối thì bật chiếu xa, đi chậm 30 km/h, nhìn hai bên; thấy người qua đường thì chuyển chiếu gần (Điều 20 khoản 2
 * điểm a), dừng nhường.
 */
export function vaBM060(sc: SceneJson) {
  vaBM041Nen(sc);
  const V = 13.9;
  const X0 = -72;
  const XN = 0;
  const VN = 1.3;
  const thang = duongTrucSau(X0, LAN, 0, [{ thang: 800 }]);
  const mt: MoiTruong = {
    loai: "toi",
    non: { nua: 0.4, gan: 6 },
    nhin: { wrong: [[0, 22]], right: [[0, 38]] },
    den: { wrong: {}, right: {} },
  };
  const moc = (t0: number): Moc => [
    [0, XN, 4.4],
    [t0, XN, 4.4],
    [r2(t0 + 9.9 / VN), XN, -5.5],
  ];
  const cdS = (tP: number, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 7 * dt) : V), V, 60, tD);
  const S0 = xe(thang, cdS(Infinity), XM);
  let tot: { t0: number; tThay: number; tVa: number; lech: number } | null = null;
  for (let t0 = 0.5; t0 < 7; t0 += 0.05) {
    const mk = moc(r2(t0));
    const tThay = timLuc(0, 30, (t) => thay(mt, "wrong", S0, matXeMay, t, thanNguoi(mk, t)), 0.02);
    if (tThay < 0) continue;
    const S = xe(thang, cdS(tThay + PHAN_XA), XM);
    const tVa = timLuc(0, 30, (t) => chongLan(S.than(t), thanNguoi(mk, t)));
    if (tVa < 0) continue;
    const lech = Math.abs(viTri(mk, tVa)[1] - LAN);
    if (!tot || lech < tot.lech) tot = { t0: r2(t0), tThay, tVa, lech };
  }
  if (!tot) throw new Error("BM060: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const mk = moc(tot.t0);
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tot.tVa));
  const cham = viTri(mk, tVa);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(xe(thang, cdS(tThay + PHAN_XA, tVa), XM), sai.duration), h: vetNguoi(catMoc(mk, tVa), sai.duration, NAM) };
  sai.xiNhan = {};
  ketSai(
    sc,
    tVa,
    [
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
    "p",
    "h",
  );

  // Nên làm
  const VD = 8.3;
  const X0D = -66;
  const dgD = duongTrucSau(X0D, LAN, 0, [{ thang: 800 }]);
  const cd = (tP: number, tDi: number) =>
    tichPhan((t, q, v, dt) => (t < tP ? VD : t < tDi ? Math.min(v, kipDung(q, XN - 5 - XM.truoc - X0D, 1.6)) : huongToi(v, 7, 1.2, 2, dt)), VD, 80);
  const N0 = xe(dgD, cd(Infinity, Infinity), XM);
  const mkD = moc(r2(timLuc(0, 40, (t) => N0.truc(t).x > -42)));
  const tSeen = r2(timLuc(0.5, 60, (t) => thay(mt, "right", N0, matXeMay, t, thanNguoi(mkD, t)), 0.02));
  const tDi = r2(timLuc(0, 60, (t) => viTri(mkD, t)[1] < -4) + 0.6);
  const cdD = cd(tSeen + PHAN_XA, tDi);
  const D = xe(dgD, cdD, XM);
  const tGan = r2(timLuc(tSeen, 60, (t) => Math.abs(diemXe(D, t, 0.6)[0] - XN) < 20));
  mt.nhin.right = [
    [0, 38],
    [tGan, 38],
    [r2(tGan + 0.3), 22],
    [r2(tDi + 1.5), 22],
    [r2(tDi + 2), 38],
  ];
  mt.den!.right = {
    p: [
      [0, "xa"],
      [tGan, "gan"],
      [r2(tDi + 1.5), "xa"],
    ],
  };
  mt.den!.wrong = { p: [[0, "gan"]] };
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 5);
  khongCham("BM060", dung.duration, D, [(t) => thanNguoi(mkD, t)]);
  dung.tracks = { p: vet(D, dung.duration), h: vetNguoi(mkD, dung.duration, NAM) };
  dung.xiNhan = {};
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Người đi bộ áo tối", color: "#30343b" },
  ];
  ketDung(sc, [
    { t: 0.4, type: "nhin_hai_ben", by: "p", den: 2.6 },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tGan, type: "den_gan", by: "p" },
    { t: r2(timLuc(tSeen + 1, 60, (t) => cdD.v(t) < 0.02)), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  sai.story =
    "Đường ngoại ô không có đèn, bạn chạy ≈ 50 km/h và chỉ bật đèn chiếu gần. Người đi bộ mặc đồ tối lẫn vào bóng đêm, chỉ hiện ra khi lọt vào vùng đèn, lúc đó xe không còn đủ quãng để dừng.";
  dung.story =
    "Đường tối, vắng xe, bạn bật đèn chiếu xa, chạy chậm ≈ 30 km/h và để ý hai bên đường. Thấy người đi bộ từ xa, bạn giảm tốc, chuyển sang đèn chiếu gần cho người ta khỏi lóa rồi dừng lại nhường. Người đi bộ ban đêm nên mặc đồ sáng màu hoặc mang vật phản quang.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Đèn chiếu gần chỉ soi rõ khoảng 22 m, người áo tối lẫn vào nền đêm." };
  datMoi(sc, { time: "night", weather: "clear" }, mt);
  Object.assign(sc, { bounds: [-100, -12, 30, 12] });
  khungTheoBan(sc);
  return { tThay, tVa, vVa, tSeen, tGan, tDi, dur: [sai.duration, dung.duration] };
}
