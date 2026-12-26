// Bản vá nhóm 16 "Đường đèo và khúc cua miền núi" (27/12/2026): dựng lại BM076, BM077, BM078, BM080 theo lời kể ngân hàng (ngân hàng không có BM079).
// Vách núi là khối lồi (web vẽ thành vách đá – kieu "vach_nui"), phía ngoài có hộ lan, sườn dốc xuống vực (kieu "ta_luy", nền thấp hơn đường 8 m).
// Mặt đường dựng PHẲNG: tình huống nói về vách núi và thân xe che tầm nhìn, không nói về dốc. Lúc "nhìn thấy" tính bằng đúng phép tính mảng tím của web.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM076, BM078: Điều 12 khoản 3 điểm d (đường vòng, đường đèo, dốc: giảm tốc hoặc dừng), Điều 17 khoản 1 (tránh xe ngược chiều: giảm tốc, đi về bên phải);
//  – BM077: Điều 14 khoản 3 và khoản 6 điểm c (không vượt trên đường cong có tầm nhìn bị hạn chế);
//  – BM080: Điều 22 khoản 1 (đường nhánh nhường đường chính), Điều 12 khoản 3 điểm d.
// Bán kính cua, bề rộng đường, tốc độ, gia tốc, kích thước xe là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, kmh, nhua, timLuc, vach, type P, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, NAM, OTO, PHAN_XA, TAY, tichPhan, vet, xe, XM, type Xe } from "./nhom5.ts";
import { duongMau, lanCanDoc, tron } from "./nhom8.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, phanh, tam, vatChe } from "./nhom13.ts";

export type Obj = Record<string, unknown> & { kind: string };
export type Che = { day: P[]; dinh: number };
type XN = [number, number, 1 | -1][];
export const VUC = -8; // đáy vực thấp hơn mặt đường 8 m (số giả định)
export const XA = 200;
export const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 }; // xe tải 7,5 × 2,4 m
const KHACH: XeCung = { sau: -3.3, truoc: 8.7, nua: 1.25 }; // xe khách 12 × 2,5 m, hai trục cách nhau 6 m
const TRUC = 6;
export const DIA_HINH = {
  y0: -XA,
  y1: XA,
  profile: [
    [0, 0],
    [1, 0],
  ],
  nuoc: VUC,
};
const phang = () => 0;
const khuat = (m: P, d: P, che: Che[]) => Math.hypot(d[0] - m[0], d[1] - m[1]) > 40 || che.some((c) => vatChe(phang, m, d, c.day, c.dinh));
/** Từ lúc này trở đi nhìn thấy liên tục (không phải thoáng thấy rồi lại khuất). */
export const lucThay = (P0: (t: number) => P, Q0: (t: number) => P, che: (t: number) => Che[], den = 40) =>
  timLuc(0, den, (t) => [0, 0.15, 0.3, 0.45].every((u) => !khuat(P0(t + u), Q0(t + u), che(t + u))), 0.02);
/** Hình vách đá liền một khối. Phần che tầm nhìn là các khối ngắn `khoiNui` (web chỉ đổ bóng 40 m sau vật nên khối dài cả trăm mét sẽ bị "nhìn xuyên"). */
export const vachNui = (poly: P[], h: number): Obj => ({ kind: "vach_nui", kieu: "vach_nui", shape: "poly", x: 0, y: 0, l: 1, w: 1, h, rot: 0, poly });
export const khoiNui = (poly: P[], h: number): Obj => ({
  kind: "cliff",
  kieu: "khoi_che",
  shape: "poly",
  x: 0,
  y: 0,
  l: 1,
  w: 1,
  h,
  rot: 0,
  poly: poly.map(([x, y]): P => [r2(x), r2(y)]),
});
/** Sườn dốc từ mép đường (`tren`) xuống đáy vực (`duoi`, cùng số điểm). */
export const taLuy = (tren: P[], duoi: P[]): Obj => ({
  kind: "slope",
  kieu: "ta_luy",
  shape: "poly",
  x: 0,
  y: 0,
  l: 1,
  w: 1,
  h: -VUC,
  rot: 0,
  mau: "#7F9A5B",
  poly: [...tren, ...[...duoi].reverse()],
});
export const nuiXa = (x: number, y: number, l: number, h: number): Obj => ({ kind: "nui_xa", kieu: "nui_xa", shape: "cyl", x, y, l, w: l, h, rot: 0, z0: VUC });
const khongSau = (t: number) => (t < 0 ? Infinity : t);

// ───────────────────────── cua tay áo (BM076, BM078) ─────────────────────────
/** Đường chữ U: nhánh nam (y = −r) → vòng phía đông → nhánh bắc (y = r). Vách núi nằm trong lòng chữ U, vực ở phía ngoài. */
function cuaTayAo(sc: SceneJson, R: number, M: number, H: number) {
  const u = (r: number, n = 40): P[] => [[-XA, -r], ...cungTron(0, 0, r, NAM, BAC, n), [-XA, r]];
  const dai = (a: number, b: number, kind: string): Vung => ({ kind, z: 0, poly: [...u(b), ...u(a).reverse()] });
  const chan = R - M - 0.9; // chân vách
  const ngoai = R + M + 1.3;
  const giua = (r: number, x: number): P[] => [[x, -r], ...cungTron(0, 0, r, NAM, BAC, 40), [x, r]];
  // Cua tay áo hẹp, xe dài phải lấn qua tim đường → tim đường NÉT ĐỨT: QCVN 41:2024 mục G1.1 chỉ cho dùng vạch 1.2 (liền)
  // khi làn đủ rộng cho xe lớn chuyển động.
  const nui = vachNui(u(chan, 24), H);
  const khoi: P[][] = [[...cungTron(0, 0, chan, NAM, BAC, 16)]];
  for (let x = 0; x > -120; x -= 15) khoi.push(chuNhat(x - 15, -chan, x, chan));
  Object.assign(sc, {
    ground: [{ kind: "grass", z: 0, poly: u(chan) }, dai(chan, R - M, "gravel"), dai(R - M, R + M, "asphalt"), dai(R + M, ngoai, "gravel")],
    markings: [
      vach("dashed", "yellow", giua(R, -XA), 0.15),
      vach("solid", "white", giua(R - M + 0.2, -XA), 0.12),
      vach("solid", "white", giua(R + M - 0.2, -XA), 0.12),
    ],
    objects: [
      nui,
      ...khoi.map((k) => khoiNui(k, H)),
      taLuy(u(ngoai, 24), u(ngoai + 11, 24)),
      ...lanCanDoc([[-80, -(R + M + 0.75)], ...cungTron(0, 0, R + M + 0.75, NAM, BAC, 20), [-80, R + M + 0.75]], 4),
      nuiXa(120, 50, 95, 62),
      nuiXa(135, -45, 80, 48),
      nuiXa(40, 135, 90, 55),
      nuiXa(30, -140, 85, 50),
    ],
    signs: [
      { code: "W.201a", x: -40, y: -(R + M + 1.1), facing: 0, label: "Chỗ ngoặt nguy hiểm vòng bên trái" },
      { code: "W.201b", x: -40, y: R - M - 0.45, facing: 0, label: "Chỗ ngoặt nguy hiểm vòng bên phải" },
    ],
    labels: [],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: DIA_HINH,
    bounds: [-30, -(R + M + 5), R + M + 7, R + M + 5],
    camera: { toanCanhDoc: true },
  });
  const che: Che[] = khoi.map((day) => ({ day, dinh: H }));
  return { u, che, chan };
}
/** Xi nhan qua cua tay áo: bật khi xe còn cách đầu cua 27 m, tắt khi đã ra khỏi cua. */
const xnCua = (X: Xe, den: number, trai: boolean): XN => {
  const y = (t: number) => X.truc(t).y;
  const vao = timLuc(0, 60, (t) => X.truc(t).x > -27, 0.05);
  const ra = timLuc(Math.max(0, vao), 90, (t) => (trai ? y(t) > 5 : y(t) < -5) && X.truc(t).x < 1, 0.05);
  return [[r2(Math.max(0, vao)), r2(Math.min(den, khongSau(ra))), trai ? 1 : -1]];
};
const gocQuanh = (p: { x: number; y: number }) => Math.atan2(p.y, p.x);

// ───────────────────────── BM076 ─────────────────────────
/**
 * BM076 – cua tay áo trái bán kính 14 m (tim đường), vách núi sát mép trong. Xe tải ngược chiều ôm phía trong, phải lấn nhẹ qua tim đường.
 * Đừng làm: Bạn không giảm tốc, cắt cua sang phần đường ngược chiều. Nên làm: giảm tốc trước cua, bấm còi, đi sát phải, thấy xe tải thì chậm hẳn cho xe tải qua.
 */
export function vaBM076(sc: SceneJson) {
  const R = 14;
  const M = 3.6;
  const { che } = cuaTayAo(sc, R, M, 7);
  const RB = R + 1.9;
  const RH = R - 2;
  const X0 = -48;
  // Bạn cắt cua: đi từ phần đường ngoài lấn vào sát mép trong quanh đỉnh cua
  const lech = (a: number) => 3.7 * tron(-0.15, 1.05, a) * (1 - tron(2, 3, a));
  const pts: P[] = [];
  for (let x = X0; x < 0; x += 0.2) pts.push([x, -(RB - lech(x / RB))]);
  for (let a = 0; a <= TAY; a += 0.01) pts.push([(RB - lech(a)) * Math.sin(a), -(RB - lech(a)) * Math.cos(a)]);
  for (let x = 0; x < 150; x += 0.2) pts.push([-x, RB]);
  const dgCat = duongMau(pts);
  const dgDung = duongTrucSau(X0, -(RB + 0.3), 0, [{ thang: -X0 }, { cung: RB + 0.3, goc: TAY, phai: false }, { thang: 300 }]);
  const dgH = (x: number) => duongTrucSau(x, RH, 0, [{ thang: -x }, { cung: RH, goc: TAY, phai: true }, { thang: 300 }]);
  const VB = 8; // 29 km/h
  const VH = 5; // 18 km/h
  const cd = (v: number, a: number, tP = Infinity, tD = Infinity) => phanh(() => v, v, tP, a, tD);
  const S0 = xe(dgCat, cd(VB, 4.5), XM);
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = -70; x < 0; x += 0.5) {
    const O = xe(dgH(x), cd(VH, 4), TAI);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      (t) => tam(O, t, TAI),
      () => che,
      20,
    );
    if (tThay <= 1) continue;
    const S = xe(dgCat, cd(VB, 4.5, tThay + PHAN_XA), XM);
    const O2 = xe(dgH(x), cd(VH, 4, tThay + PHAN_XA), TAI);
    const tVa = timLuc(tThay, 25, (t) => chongLan(S.than(t), O2.than(t)), 0.05);
    if (tVa < 0 || tVa - tThay > 2.4 || tVa - tThay < 0.9) continue;
    const g = gocQuanh(S.truc(tVa));
    if (g < -0.9 || g > 0.7) continue; // chạm quanh đỉnh cua
    const v = cd(VB, 4.5, tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v) tot = { x, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM076: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const Ss = xe(dgCat, cd(VB, 4.5, tThay + PHAN_XA, tVa), XM);
  const Os = xe(dgH(tot.x), cd(VH, 4, tThay + PHAN_XA, tVa), TAI);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Os, sai.duration) };
  sai.xiNhan = { p: xnCua(Ss, tVa, true), h: xnCua(Os, tVa, false) };
  const cham = diemXe(Ss, tVa, XM.truoc);
  ketSai(
    sc,
    tVa,
    [
      { t: sai.xiNhan.p[0][0], type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm: 15 km/h trước cua; thấy xe tải thì đi thật chậm sát phải cho tới khi đuôi xe tải qua hẳn
  const cdD = (tCham: number, tLai: number) =>
    tichPhan(
      (t, _q, v, dt) => (t < 1 ? VB : t < tCham ? huongToi(v, 4.2, 1, 1.8, dt) : t < tLai ? huongToi(v, 1.4, 1, 1.8, dt) : huongToi(v, 5, 0.9, 1.8, dt)),
      VB,
      90,
    );
  let nen: { D: Xe; O: Xe; tSeen: number; tQua: number } | null = null;
  for (let x = -110; x < -5 && !nen; x += 1) {
    const O = xe(dgH(x), cd(VH, 4), TAI);
    const thay = (D: Xe) =>
      lucThay(
        (t) => tam(D, t, XM),
        (t) => tam(O, t, TAI),
        () => che,
      );
    const tSeen = thay(xe(dgDung, cdD(Infinity, Infinity), XM));
    if (tSeen < 4) continue;
    const D1 = xe(dgDung, cdD(tSeen + PHAN_XA, Infinity), XM);
    const g = gocQuanh(D1.truc(tSeen));
    if (g < -1.25 || g > -0.7) continue;
    const tQua = timLuc(tSeen, 60, (t) => gocQuanh({ x: diemXe(O, t, TAI.sau)[0], y: diemXe(O, t, TAI.sau)[1] }) < gocQuanh(D1.truc(t)) - 0.1, 0.05);
    if (tQua < 0) continue;
    nen = { D: xe(dgDung, cdD(tSeen + PHAN_XA, tQua + 0.5), XM), O, tSeen: r2(tSeen), tQua: r2(tQua + 0.5) };
  }
  if (!nen) throw new Error("BM076: Nên làm không gặp nhau trong cua");
  const { D, O, tSeen, tQua } = nen;
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tQua, 90, (t) => D.truc(t).x < -6 && D.truc(t).y > 0, 0.05));
  khongCham("BM076", dung.duration, D, [O.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(O, dung.duration) };
  dung.xiNhan = { p: xnCua(D, dung.duration, true), h: xnCua(O, dung.duration, false) };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_tai", role: "hazard", label: "Xe tải ngược chiều", color: "#f59f00" },
  ];
  const tCoi = r2(timLuc(0, 40, (t) => D.truc(t).x > -10));
  ketDung(sc, [
    { t: 1, type: "giam_toc", by: "p" },
    { t: dung.xiNhan.p[0][0], type: "xi_nhan", by: "p", huong: 1 },
    { t: tCoi, type: "coi", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tSeen + PHAN_XA), type: "giam_toc", by: "p" },
    { t: tQua, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Đường đèo cua tay áo, vách núi sát mép trong che kín phía bên kia cua. Bạn không giảm tốc, cắt cua sang phần đường ngược chiều. Xe tải đang ôm cua hiện ra khi hai xe đã ở rất gần, bạn không kịp quay về phần đường của mình.";
  dung.story =
    "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h trước khi vào cua, bật xi nhan, bấm còi và đi sát phần đường bên phải. Xe tải hiện ra, thân dài phải lấn nhẹ qua vạch giữa để ôm cua: bạn đi thật chậm, nhường chỗ cho xe tải qua rồi mới đi tiếp.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Vách núi sát mép trong che hai xe khỏi nhau; cắt cua là lấn vào đúng chỗ xe tải đang ôm cua." };
  return { ...tot, vVa, tSeen, tQua, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM078 ─────────────────────────
/** Xe khách: tâm trục trước đi theo `truoc`, trục sau chạy lết theo sau (bánh sau không trượt ngang) → đường đi của trục sau. */
function duongXeDai(truoc: P[]): ReturnType<typeof duongMau> {
  let h = Math.atan2(truoc[1][1] - truoc[0][1], truoc[1][0] - truoc[0][0]);
  const sau: P[] = [];
  for (let i = 0; i < truoc.length; i++) {
    if (i) {
      const [dx, dy] = [truoc[i][0] - truoc[i - 1][0], truoc[i][1] - truoc[i - 1][1]];
      h += (-Math.sin(h) * dx + Math.cos(h) * dy) / TRUC;
    }
    sau.push([truoc[i][0] - TRUC * Math.cos(h), truoc[i][1] - TRUC * Math.sin(h)]);
  }
  return duongMau(sau);
}
/**
 * BM078 – cua tay áo hẹp bán kính 12 m. Xe khách 12 m đi phần đường ngoài, bánh sau chạy lết vào trong nên thân xe quét sang phần đường ngược chiều.
 * Đừng làm: Bạn cố chui qua khe giữa thân xe khách và vách núi. Nên làm: giảm tốc, thấy xe khách thì dừng trước cua, sát phải, chờ xe khách ra hết cua.
 */
export function vaBM078(sc: SceneJson) {
  const R = 12;
  const M = 3.8;
  const { che, chan } = cuaTayAo(sc, R, M, 7);
  const RB = R - 1.75;
  const X0 = -48;
  const dgB = duongTrucSau(X0, RB, 0, [{ thang: -X0 }, { cung: RB, goc: TAY, phai: true }, { thang: 300 }]);
  // trục trước xe khách: giữa làn ngoài ở đoạn thẳng, vào cua giữ đầu xe sát mép ngoài nhất có thể
  const dgKhach = (x0: number) => {
    const rt = (a: number) => R + 1.85 - 1.12 * tron(-1, 0.05, a) * (1 - tron(3, 4, a)); // a < 0, a > π: đoạn thẳng trước / sau cua
    const t: P[] = [];
    for (let x = x0; x < 0; x += 0.1) t.push([x, -rt(x / R)]);
    for (let a = 0; a <= TAY; a += 0.006) t.push([rt(a) * Math.sin(a), -rt(a) * Math.cos(a)]);
    for (let x = 0; x < 200; x += 0.1) t.push([-x, rt(TAY + x / R)]);
    return duongXeDai(t);
  };
  const VB = 7; // 25 km/h
  const VH = 4.5; // 16 km/h
  const cd = (v: number, a: number, tP = Infinity, tD = Infinity) => phanh(() => v, v, tP, a, tD);
  // thân xe khách phải nằm gọn trong mặt đường, không quẹt vách
  const thu = xe(dgKhach(-60), cd(VH, 3), KHACH);
  let [xaNhat, ganNhat] = [0, 99];
  for (let t = 0; t < 40; t += 0.05) {
    const ds = thu.than(t);
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 1; k += 0.05) {
        const [a, b] = [ds[i], ds[(i + 1) % 4]];
        const [x, y] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
        const r = x > 0 ? Math.hypot(x, y) : Math.abs(y);
        xaNhat = Math.max(xaNhat, r);
        ganNhat = Math.min(ganNhat, r);
      }
  }
  if (xaNhat > R + M - 0.05 || ganNhat < R - M + 0.1) throw new Error(`BM078: xe khách ra ngoài mặt đường (${r2(ganNhat)}…${r2(xaNhat)})`);
  const S0 = xe(dgB, cd(VB, 4.5), XM);
  const CHAN_CHU = 0.6; // s: thấy rồi vẫn tưởng lách lọt, sau thời gian phản xạ mới phanh trễ thêm chừng này
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = -70; x < 5; x += 0.5) {
    const O = xe(dgKhach(x), cd(VH, 3), KHACH);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      (t) => tam(O, t, KHACH),
      () => che,
      20,
    );
    if (tThay <= 1) continue;
    const tP = tThay + PHAN_XA + CHAN_CHU;
    const S = xe(dgB, cd(VB, 4.5, tP), XM);
    const O2 = xe(dgKhach(x), cd(VH, 3, tThay + PHAN_XA + CHAN_CHU), KHACH);
    const tVa = timLuc(tThay, 25, (t) => chongLan(S.than(t), O2.than(t)), 0.05);
    if (tVa < 0 || tVa - tThay > 2.6 || tVa - tThay < 0.9) continue;
    const g = gocQuanh(S.truc(tVa));
    if (g < -0.6 || g > 1.2) continue;
    const v = cd(VB, 4.5, tP).v(tVa);
    if (!tot || v > tot.v) tot = { x, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM078: không va chạm");
  const tThay = r2(tot.tThay);
  const tP = r2(tThay + PHAN_XA + CHAN_CHU);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const Ss = xe(dgB, cd(VB, 4.5, tP, tVa), XM);
  const Os = xe(dgKhach(tot.x), cd(VH, 3, tP, tVa), KHACH);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Os, sai.duration) };
  sai.xiNhan = { p: xnCua(Ss, tVa, false), h: xnCua(Os, tVa, true) };
  const cham = diemXe(Ss, tVa, XM.truoc);
  ketSai(
    sc,
    tVa,
    [
      { t: sai.xiNhan.p[0][0], type: "xi_nhan", by: "p", huong: -1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: tP, type: "brake", by: "p" },
      { t: tP, type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm: chậm dần, thấy xe khách thì dừng trước cua, sát phải; xe khách ra hết cua mới đi
  const YD = R - M + 0.75;
  const dgD = duongTrucSau(X0, RB, 0, [{ thang: 12 }, ...doiLan(-(RB - YD), 30), { thang: 200 }]);
  const cdD = (tDung: number, qD: number) =>
    tichPhan((t, q, v, dt) => (t < 1 ? VB : t < tDung ? huongToi(v, 3.6, 1, 1.6, dt) : Math.min(huongToi(v, 3.6, 1, 2.6, dt), kipDung(q, qD, 2.2))), VB, 90);
  let nen: { O: Xe; tSeen: number; qD: number } | null = null;
  for (let x = -90; x < 0 && !nen; x += 1) {
    const O = xe(dgKhach(x), cd(VH, 3), KHACH);
    const D0 = xe(dgD, cdD(Infinity, Infinity), XM);
    const tSeen = lucThay(
      (t) => tam(D0, t, XM),
      (t) => tam(O, t, KHACH),
      () => che,
    );
    if (tSeen < 4) continue;
    const xs = D0.truc(tSeen).x;
    if (xs < -22 || xs > -11 || O.truc(tSeen).x < 0) continue; // xe khách đã ôm tới đỉnh cua
    nen = { O, tSeen: r2(tSeen), qD: xs - X0 + 3.6 * PHAN_XA + 3.1 };
  }
  if (!nen) throw new Error("BM078: Nên làm không tìm được chỗ dừng");
  const { O, tSeen, qD } = nen;
  const cd1 = cdD(tSeen + PHAN_XA, qD);
  const tDung = dungHan(cd1, tSeen + 0.5);
  const xDung = xe(dgD, cd1, XM).truc(tDung).x;
  const tDi = r2(timLuc(tDung, 80, (t) => diemXe(O, t, KHACH.sau)[0] < xDung - 1.5 && O.truc(t).y > 0, 0.05) + 1);
  // đi tiếp: từ chỗ dừng trở lại giữa làn rồi qua cua
  const y0 = xe(dgD, cd1, XM).truc(tDung).y;
  const lechVe = RB - y0;
  const daiVe = 2 * 14 * Math.sin(Math.acos(1 - lechVe / 28));
  const dgDi = duongTrucSau(X0, RB, 0, [
    { thang: 12 },
    ...doiLan(-(RB - YD), 30),
    { thang: Math.max(0, -daiVe - 0.3 - (X0 + 12 + 2 * 30 * Math.sin(Math.acos(1 - (RB - YD) / 60)))) },
    ...doiLan(lechVe, 14),
    { thang: 0.3 },
    { cung: RB, goc: TAY, phai: true },
    { thang: 200 },
  ]);
  const cdDi = tichPhan(
    (t, q, v, dt) =>
      t < 1
        ? VB
        : t < tSeen + PHAN_XA
          ? huongToi(v, 3.6, 1, 1.6, dt)
          : t < tDi
            ? Math.min(huongToi(v, 3.6, 1, 2.6, dt), kipDung(q, qD, 2.2))
            : huongToi(v, 4.2, 0.9, 2, dt),
    VB,
    90,
  );
  const D = xe(dgDi, cdDi, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => gocQuanh(D.truc(t)) < -0.9 && D.truc(t).x > 0, 0.05));
  khongCham("BM078", dung.duration, D, [O.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(O, dung.duration) };
  dung.xiNhan = { p: xnCua(D, dung.duration, false), h: xnCua(O, dung.duration, true) };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_khach", role: "hazard", label: "Xe khách ngược chiều", color: "#1971c2" },
  ];
  ketDung(sc, [
    { t: 1, type: "giam_toc", by: "p" },
    { t: dung.xiNhan.p[0][0], type: "xi_nhan", by: "p", huong: -1 },
    { t: r2(timLuc(0, 40, (t) => D.truc(t).x > -24)), type: "coi", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn vào cua tay áo hẹp mà không giảm tốc. Vách núi che nên tới gần mới thấy xe khách dài đang ôm cua. Bạn tưởng còn đủ chỗ, cố chui qua khe giữa xe khách và vách núi; bánh sau xe khách chạy lết vào phía trong, thân xe quét sang đúng phần đường của bạn.";
  dung.story =
    "Bạn giảm tốc từ xa, bật xi nhan phải và bấm còi. Vừa thấy xe khách ôm cua, bạn dừng lại trước cua, sát bên phải, nhường hết khoảng trống cho xe khách. Khi đuôi xe khách đã ra khỏi cua và đi qua hẳn, bạn mới đi tiếp.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Vách núi che xe khách; bánh sau chạy lết vào trong nên thân xe chiếm gần hết phần đường phía vách núi.",
  };
  return { ...tot, vVa, tSeen, tDung, tDi, chan, xe: [r2(ganNhat), r2(xaNhat)], dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM077 ─────────────────────────
/**
 * BM077 – đường đèo cong trái bán kính 50 m, vách núi phía trong cua. Đừng làm: Bạn vượt xe tải ngay đầu cua, qua vạch liền → gặp ô tô ngược chiều.
 * Nên làm (Điều 14 khoản 3, khoản 6 điểm c): giữ khoảng cách sau xe tải suốt đoạn cong, không vượt.
 */
export function vaBM077(sc: SceneJson) {
  const R = 50;
  const M = 3.7;
  const GOC = Math.PI / 3;
  const d: P = [Math.cos(GOC), Math.sin(GOC)];
  /** Đường song song tim đường, lệch `s` m sang trái (phía vách núi): thẳng tới x = 0 rồi cong trái 60°, thẳng tiếp. */
  const song = (s: number, a = -XA, b = XA, n = 24): P[] => {
    const c = cungTron(0, R, R - s, NAM, NAM + GOC, n);
    const e = c[c.length - 1];
    return [[a, s], ...c, [r2(e[0] + b * d[0]), r2(e[1] + b * d[1])]];
  };
  const dai = (a: number, b: number, kind: string): Vung => ({ kind, z: 0, poly: [...song(a), ...song(b).reverse()] });
  const chan = M + 0.9;
  const H = 9;
  const nuiPoly = song(chan, -150, 150, 16);
  // khối che dọc chân vách: các hình thang nối nhau, sâu 12 m
  const chia = (t: number): P[] => {
    const c = cungTron(0, R, R - t, NAM, NAM + GOC, 6);
    const e = c[c.length - 1];
    return [...[-90, -75, -60, -45, -30, -15].map((x): P => [x, t]), ...c, ...[15, 30, 45, 60, 75, 90].map((k): P => [e[0] + k * d[0], e[1] + k * d[1]])];
  };
  const [mepNgoai, mepTrong] = [chia(chan), chia(chan + 12)];
  const khoi = mepNgoai.slice(1).map((q, i): P[] => [mepNgoai[i], q, mepTrong[i + 1], mepTrong[i]]);
  Object.assign(sc, {
    ground: [{ kind: "grass", z: 0, poly: song(chan) }, dai(M, chan, "gravel"), dai(-M, M, "asphalt"), dai(-M - 1.3, -M, "gravel")],
    markings: [
      vach("solid", "yellow", song(0, -60, 55), 0.15),
      vach(
        "dashed",
        "yellow",
        [
          [-XA, 0],
          [-60, 0],
        ],
        0.15,
      ),
      vach(
        "dashed",
        "yellow",
        song(0, 0, XA)
          .slice(-1)
          .concat([song(0, 0, 55).at(-1)!]),
        0.15,
      ),
      vach("solid", "white", song(M - 0.2), 0.12),
      vach("solid", "white", song(-M + 0.2), 0.12),
    ],
    objects: [
      vachNui(nuiPoly, H),
      ...khoi.map((k) => khoiNui(k, H)),
      taLuy(song(-M - 1.3), song(-M - 13)),
      ...lanCanDoc(song(-M - 0.75, -110, 110, 14), 4),
      nuiXa(90, -95, 90, 55),
      nuiXa(-10, -130, 95, 60),
      nuiXa(170, 10, 90, 58),
    ],
    signs: [{ code: "W.201a", x: -52, y: -(M + 1.05), facing: 0, label: "Chỗ ngoặt nguy hiểm vòng bên trái" }],
    labels: [],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: DIA_HINH,
    bounds: [-45, -12, 42, 30],
    camera: { toanCanhDoc: true },
  });
  const nuiChe: Che[] = khoi.map((day) => ({ day, dinh: H }));
  const Y = 1.85;
  const dgT = (x: number) => duongTrucSau(x, -Y, 0, [{ thang: -x }, { cung: R + Y, goc: GOC, phai: false }, { thang: 300 }]);
  const dc = (() => {
    const g = NAM + GOC;
    return [(R - Y) * Math.cos(g), R + (R - Y) * Math.sin(g)] as P;
  })();
  const dgH = (s: number) => duongTrucSau(dc[0] + s * d[0], dc[1] + s * d[1], GOC + TAY, [{ thang: s }, { cung: R - Y, goc: GOC, phai: true }, { thang: 300 }]);
  const VT = 6; // 22 km/h
  const VB = 11; // 40 km/h
  const VH = 10; // 36 km/h
  const RL = 36;
  const lenL = 2 * RL * Math.sin(Math.acos(1 - (2 * Y) / (2 * RL)));
  const cd = (v: number, a: number, tP = Infinity, tD = Infinity) => phanh(() => v, v, tP, a, tD);
  const XT = -48;
  const T = xe(dgT(XT), cd(VT, 1), TAI);
  const xB = -80;
  const cheS = (t: number): Che[] => [...nuiChe, { day: T.than(t), dinh: 3.2 }];
  let tot: { xl: number; s: number; tThay: number; tVa: number; v: number } | null = null;
  for (let xl = -46; xl <= -24; xl += 2) {
    const dgB = duongTrucSau(xB, -Y, 0, [
      { thang: xl - xB },
      ...doiLan(2 * Y, RL),
      { thang: -(xl + lenL) },
      { cung: R - Y, goc: GOC, phai: false },
      { thang: 300 },
    ]);
    const S0 = xe(dgB, cd(VB, 5), XM);
    if (timLuc(0, 12, (t) => chongLan(S0.than(t), T.than(t)), 0.05) >= 0) continue;
    for (let s = 0; s < 90; s += 1) {
      const O = xe(dgH(s), cd(VH, 6), OTO);
      const tThay = lucThay(
        (t) => tam(S0, t, XM),
        (t) => tam(O, t, OTO),
        cheS,
        15,
      );
      // lúc thấy nhau Bạn đã sang hẳn phần đường ngược chiều, còn chạy cạnh xe tải
      if (tThay < 1 || S0.truc(tThay).x < xl + lenL * 0.8) continue;
      const S = xe(dgB, cd(VB, 5, tThay + PHAN_XA), XM);
      const O2 = xe(dgH(s), cd(VH, 6, tThay + PHAN_XA), OTO);
      const tVa = timLuc(tThay, 15, (t) => chongLan(S.than(t), O2.than(t)), 0.05);
      if (tVa < 0 || tVa - tThay > 2.2) continue;
      const canh = tam(T, tVa, TAI)[0] - tam(S, tVa, XM)[0];
      if (Math.abs(canh) > 6) continue; // xe tải còn ngay bên phải: hết đường tránh
      const v = cd(VB, 5, tThay + PHAN_XA).v(tVa);
      if (!tot || v > tot.v) tot = { xl, s, tThay, tVa, v };
    }
  }
  if (!tot) throw new Error("BM077: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const dgB = duongTrucSau(xB, -Y, 0, [
    { thang: tot.xl - xB },
    ...doiLan(2 * Y, RL),
    { thang: -(tot.xl + lenL) },
    { cung: R - Y, goc: GOC, phai: false },
    { thang: 300 },
  ]);
  const Ss = xe(dgB, cd(VB, 5, tThay + PHAN_XA, tVa), XM);
  const Os = xe(dgH(tot.s), cd(VH, 6, tThay + PHAN_XA, tVa), OTO);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const tLach = (tot.xl - xB) / VB;
  sai.tracks = { p: vet(Ss, sai.duration), t: vet(T, sai.duration), h: vet(Os, sai.duration) };
  sai.xiNhan = { p: [[r2(Math.max(0, tLach - 1.2)), tVa, 1]], t: [], h: [] };
  const cham = diemXe(Ss, tVa, XM.truoc);
  ketSai(
    sc,
    tVa,
    [
      { t: r2(Math.max(0, tLach - 1.2)), type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm: chạy sau xe tải, giảm về bằng tốc độ xe tải khi còn cách đuôi xe khoảng 18 m
  const CACH = 18;
  const dgD = dgT(xB);
  const qSau = (t: number) => XT + VT * t + TAI.sau - CACH - XM.truoc - xB; // Bạn được đi tới đâu
  const cdD = tichPhan((t, q, v, dt) => Math.max(VT * 0.9, Math.min(huongToi(v, VB, 1, 2, dt), VT + Math.sqrt(2 * 1.2 * Math.max(0, qSau(t) - q)))), VB, 90);
  const D = xe(dgD, cdD, XM);
  const Od = xe(dgH(tot.s), cd(VH, 6), OTO);
  const cheD = (t: number): Che[] => [...nuiChe, { day: T.than(t), dinh: 3.2 }];
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, XM),
      (t) => tam(Od, t, OTO),
      cheD,
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(0, 90, (t) => D.truc(t).x > 34, 0.05));
  khongCham("BM077", dung.duration, D, [T.than, Od.than]);
  dung.tracks = { p: vet(D, dung.duration), t: vet(T, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = { p: [], t: [], h: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải phía trước", color: "#f59f00" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô ngược chiều", color: "#1c7ed6" },
  ];
  ketDung(sc, [
    { t: 0.5, type: "giam_toc", by: "p" },
    { t: r2(timLuc(0.5, 40, (t) => qSau(t) - cdD.q(t) < 4)), type: "giu_khoang_cach", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Xe tải lên đèo chậm, bạn sốt ruột vượt ngay đầu khúc cua, lấn qua vạch liền. Thân xe tải và vách núi cùng che ô tô ngược chiều. Khi ô tô hiện ra, bạn đang ở phần đường của ô tô, bên phải là xe tải nên không còn chỗ tránh.";
  dung.story =
    "Thấy biển chỗ ngoặt nguy hiểm và vạch liền, bạn không vượt mà giảm tốc, giữ khoảng cách sau xe tải suốt đoạn cong. Ô tô ngược chiều đi qua an toàn. Chỉ vượt khi đã qua cua, tới đoạn được phép vượt và nhìn rõ phía trước không có xe.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thân xe tải và vách núi phía trong cua cùng che ô tô ngược chiều." };
  return { ...tot, vVa, tSeen, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM080 ─────────────────────────
/**
 * BM080 – đường dân sinh 4 m từ sườn núi đổ ra đường đèo, hai bên là vách đất và tường chắn. Đừng làm: Bạn không dừng, rẽ phải ra đường chính → ô tô đang tới.
 * Nên làm (Điều 22 khoản 1; W.208): dừng ở miệng nhánh, chỗ nhìn được hai phía, nhường ô tô rồi mới xi nhan rẽ ra.
 */
export function vaBM080(sc: SceneJson) {
  const M = 3.7;
  const N = 2.1; // nửa bề rộng đường nhánh
  const LE = M + 1; // hết lề đường chính
  const CV = LE + 0.3; // chân vách phía đường chính
  const HV = 7;
  const nen = (kind: string, x0: number, y0: number, x1: number, y1: number): Vung => ({ kind, z: 0, poly: chuNhat(x0, y0, x1, y1) });
  const XV = N + 0.9;
  const vD: P[] = [
    [XV + 0.8, CV],
    [150, CV],
    [150, 60],
    [XV, 60],
    [XV, CV + 0.8],
  ];
  // khối che quanh góc miệng nhánh và dọc hai vách
  const khoiD: P[][] = [
    [
      [XV + 0.8, CV],
      [18, CV],
      [18, 20],
      [XV, 20],
      [XV, CV + 0.8],
    ],
    ...[18, 33, 48, 63, 78].map((x) => chuNhat(x, CV, x + 15, 20)),
    ...[20, 35].map((y) => chuNhat(XV, y, 18, y + 15)),
  ];
  const khoi = [...khoiD, ...khoiD.map((k) => k.map(([x, y]): P => [-x, y]).reverse())];
  const vT = vD.map(([x, y]): P => [-x, y]).reverse();
  Object.assign(sc, {
    ground: [
      nen("grass", -XA, LE, -N - 0.5, XA),
      nen("grass", N + 0.5, LE, XA, XA),
      nen("gravel", -N - 0.5, LE, -N, XA),
      nen("gravel", N, LE, N + 0.5, XA),
      nen("gravel", -XA, M, -N, LE),
      nen("gravel", N, M, XA, LE),
      nen("concrete", -N, M, N, XA),
      nhua(chuNhat(-XA, -M, XA, M)),
      nen("gravel", -XA, -M - 1.3, XA, -M),
    ],
    markings: [
      vach(
        "solid",
        "yellow",
        [
          [-30, 0],
          [30, 0],
        ],
        0.15,
      ),
      vach(
        "dashed",
        "yellow",
        [
          [-XA, 0],
          [-30, 0],
        ],
        0.15,
      ),
      vach(
        "dashed",
        "yellow",
        [
          [30, 0],
          [XA, 0],
        ],
        0.15,
      ),
      vach(
        "solid",
        "white",
        [
          [-XA, -M + 0.2],
          [XA, -M + 0.2],
        ],
        0.12,
      ),
      vach(
        "solid",
        "white",
        [
          [-XA, M - 0.2],
          [-N - 1, M - 0.2],
        ],
        0.12,
      ),
      vach(
        "solid",
        "white",
        [
          [N + 1, M - 0.2],
          [XA, M - 0.2],
        ],
        0.12,
      ),
    ],
    objects: [
      vachNui(vD, HV),
      vachNui(vT, HV),
      ...khoi.map((k) => khoiNui(k, HV)),
      taLuy(
        [
          [-XA, -M - 1.3],
          [-60, -M - 1.3],
          [-30, -M - 1.3],
          [0, -M - 1.3],
          [30, -M - 1.3],
          [60, -M - 1.3],
          [XA, -M - 1.3],
        ],
        [
          [-XA, -M - 13],
          [-60, -M - 12],
          [-30, -M - 14],
          [0, -M - 12],
          [30, -M - 14],
          [60, -M - 12],
          [XA, -M - 13],
        ],
      ),
      ...lanCanDoc(
        [
          [-90, -M - 0.75],
          [90, -M - 0.75],
        ],
        4,
      ),
      nuiXa(70, -120, 95, 58),
      nuiXa(-60, -130, 90, 52),
      nuiXa(0, -170, 110, 70),
    ],
    signs: [
      { code: "W.208", x: -N - 0.3, y: 13, facing: NAM, label: "Giao nhau với đường ưu tiên" },
      { code: "W.207b", x: 38, y: M + 0.6, facing: Math.PI, label: "Giao nhau với đường nhánh" },
    ],
    labels: [],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: DIA_HINH,
    bounds: [-22, -9, 30, 20],
    camera: { toanCanhDoc: true },
  });
  const che: Che[] = khoi.map((day) => ({ day, dinh: HV }));
  const XB = -0.9;
  const Y0 = 34;
  const YL = 1.95;
  const RC = 4.2;
  const dg = (rc: number) => duongTrucSau(XB, Y0, NAM, [{ thang: Y0 - YL - rc }, { cung: rc, goc: BAC, phai: true }, { thang: 300 }]);
  const VB = 6; // 22 km/h
  const VH = 11.5; // 41 km/h
  const cd = (v: number, a: number, tP = Infinity, tD = Infinity) => phanh(() => v, v, tP, a, tD);
  const dgH = (x: number) => duongTrucSau(x, 1.85, TAY, [{ thang: 500 }]);
  const S0 = xe(dg(RC), cd(VB, 4), XM);
  let tot: { x: number; tThay: number; tVa: number; v: number; vO: number } | null = null;
  for (let x = 30; x < 110; x += 0.5) {
    const O = xe(dgH(x), cd(VH, 6), OTO);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      (t) => tam(O, t, OTO),
      () => che,
      15,
    );
    if (tThay <= 1) continue;
    const S = xe(dg(RC), cd(VB, 4, tThay + PHAN_XA), XM);
    const O2 = xe(dgH(x), cd(VH, 6, tThay + PHAN_XA), OTO);
    const tVa = timLuc(tThay, 15, (t) => chongLan(S.than(t), O2.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay > 2 || tVa - tThay < 0.8) continue;
    const vO = cd(VH, 6, tThay + PHAN_XA).v(tVa);
    if (vO < 3) continue;
    if (!tot || vO > tot.vO) tot = { x, tThay, tVa, v: cd(VB, 4, tThay + PHAN_XA).v(tVa), vO };
  }
  if (!tot) throw new Error("BM080: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.vO); // tốc độ ô tô lúc chạm (xe tông vào Bạn)
  const Ss = xe(dg(RC), cd(VB, 4, tThay + PHAN_XA, tVa), XM);
  const Os = xe(dgH(tot.x), cd(VH, 6, tThay + PHAN_XA, tVa), OTO);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Os, sai.duration) };
  const tXN = r2(timLuc(0, 20, (t) => Ss.truc(t).y < 20));
  sai.xiNhan = { p: [[tXN, tVa, -1]], h: [] };
  const cham = diemXe(Os, tVa, OTO.truoc);
  ketSai(
    sc,
    tVa,
    [
      { t: tXN, type: "xi_nhan", by: "p", huong: -1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm: giảm tốc, dừng khi bánh trước sát mép đường chính, nhìn hai phía, nhường ô tô qua
  const YDUNG = M + 0.25 + XM.truoc;
  const qD = Y0 - YDUNG;
  const cdD = (tDi: number) =>
    tichPhan(
      (t, q, v, dt) => (t < 0.8 ? VB : t < tDi ? Math.min(huongToi(v, 3.6, 1, 1.5, dt), kipDung(q, qD, 1.4)) : huongToi(v, t < tDi + 3 ? 2.8 : 7, 1, 2, dt)),
      VB,
      90,
    );
  const tDung = dungHan(cdD(Infinity), 2);
  const Od = xe(dgH(VH * (tDung + 3.4)), cd(VH, 6), OTO);
  const D0 = xe(dg(2.4), cdD(Infinity), XM);
  const tSeen = r2(
    lucThay(
      (t) => tam(D0, t, XM),
      (t) => tam(Od, t, OTO),
      () => che,
    ),
  );
  const tQua = timLuc(tDung, 60, (t) => diemXe(Od, t, OTO.sau)[0] < -6);
  const tDi = r2(tQua + 1.6);
  const D = xe(dg(2.4), cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x < -14));
  khongCham("BM080", dung.duration, D, [Od.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = { p: [[r2(tDung - 2), r2(timLuc(tDi, 60, (t) => D.truc(t).x < -4)), -1]], h: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô trên đường đèo", color: "#1c7ed6" },
  ];
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: r2(tDung - 2), type: "xi_nhan", by: "p", huong: -1 },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDung + 0.2), type: "nhin", by: "p", huong: 1, den: r2(tDung + 1.2) },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tDi - 1.4), type: "nhin", by: "p", huong: -1, den: r2(tDi - 0.8) },
    { t: r2(tDi - 0.7), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn từ đường nhánh trên sườn núi chạy thẳng ra đường đèo, không dừng ở miệng nhánh. Vách đất hai bên che kín đường chính. Khi thấy ô tô thì xe bạn đã ra tới giữa làn, ô tô phanh không kịp.";
  dung.story =
    "Thấy biển giao nhau với đường ưu tiên, bạn giảm tốc và dừng ở miệng đường nhánh, chỗ vừa đủ nhìn ra hai phía. Có ô tô đang tới, bạn chờ xe qua hẳn, nhìn lại cả hai bên rồi mới rẽ ra đường chính.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Vách đất hai bên miệng nhánh che xe trên đường đèo; chưa dừng để nhìn thì ra tới giữa làn mới thấy." };
  return { ...tot, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}
