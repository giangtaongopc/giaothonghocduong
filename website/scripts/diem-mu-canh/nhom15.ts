// Bản vá nhóm 15 "Đường ven sông, kênh rạch" (26/12/2026): dựng lại BM071, BM072, BM074 theo lời kể ngân hàng (ngân hàng không có BM073).
// Bờ kênh có kè, mặt nước thấp hơn đường 1 m (`terrain.nuoc`). Lúc "nhìn thấy" tính bằng đúng phép tính mảng tím của web (vatChe – nhom13.ts, 40 m).
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM071: Điều 12 khoản 3 điểm d (đường hẹp, đường vòng: giảm tốc), Điều 17 khoản 1 (tránh xe ngược chiều: giảm tốc, đi về bên phải);
//  – BM072: Điều 17 khoản 2 điểm c (xe có chướng ngại vật phía trước phải nhường), Điều 12 khoản 3 điểm b, Điều 18 khoản 7 (xe hỏng phải có báo hiệu);
//    ngân hàng chỉ ghi "xe tải nhỏ đang đỗ"; đường hẹp thế này không được đỗ nên dựng thành xe chết máy, có đèn khẩn cấp + biển tam giác;
//  – BM074: Điều 12 khoản 1 (khoảng cách an toàn), khoản 3 điểm b (chướng ngại vật trên đường).
// Bề rộng đường, bán kính cua, tốc độ, gia tốc, kích thước chỗ sụt là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, nhua, timLuc, type P, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, NAM, OTO, PHAN_XA, TAY, tichPhan, vet, xe, XM, type Xe } from "./nhom5.ts";
import { duongMau, lanCanDoc, tron } from "./nhom8.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, phanh, TAI_NHO, tam, vatChe } from "./nhom13.ts";

type Obj = Record<string, unknown> & { kind: string };
type Che = { day: P[]; dinh: number };
const NUOC = -1; // mặt nước thấp hơn đường 1 m
const XA = 300; // nửa chiều dài nền dựng sẵn
const DIA_HINH = {
  y0: -XA,
  y1: XA,
  profile: [
    [0, 0],
    [1, 0],
  ],
  nuoc: NUOC,
};
const nen = (kind: string, x0: number, y0: number, x1: number, y1: number, z = 0): Vung => ({ kind, z, poly: chuNhat(x0, y0, x1, y1) });
/** Kè bê tông dọc bờ kênh: đỉnh thấp hơn mặt đường một chút, chân dưới nước. */
const ke = (pts: P[], doan = 12): Obj[] =>
  lanCanDoc(pts, doan).map((o) => ({ ...o, kind: "pillar", l: r2((o.l as number) + 0.15), w: 0.4, h: 1.05, z0: NUOC }));
const cay = (x: number, y: number): Obj => ({ kind: "tree", shape: "box", x: r2(x), y: r2(y), l: 3.6, w: 3.6, h: 5.5, rot: 0 });
const bui = (x: number, y: number, rot: number): Obj => ({
  kind: "bush",
  kieu: "bui_ram",
  shape: "box",
  x: r2(x),
  y: r2(y),
  l: 3.4,
  w: 2.2,
  h: 2.5,
  rot: r2(rot),
});
const khoiChe = (o: Obj): Che => {
  const s = o as unknown as { x: number; y: number; rot: number; l: number; w: number; h: number };
  return { day: thanXe(s.x, s.y, s.rot, -s.l / 2, s.l / 2, s.w / 2), dinh: s.h };
};
const phang = () => 0;
/** Bạn (mắt giữa xe) có bị vật che tầm nhìn tới `d` không, hoặc xa quá 40 m. */
const khuat = (m: P, d: P, che: Che[]) => Math.hypot(d[0] - m[0], d[1] - m[1]) > 40 || che.some((c) => vatChe(phang, m, d, c.day, c.dinh));
const deu = (dg: ReturnType<typeof duongTrucSau>, v: number, k: XeCung) =>
  xe(
    dg,
    tichPhan(() => v, v, 90),
    k,
  );

// ───────────────────────── BM071 ─────────────────────────
/**
 * BM071 – đường bê tông 4,6 m ôm kênh, cua trái gấp, bụi cây rậm và nhà che phía trong cua. Đừng làm: Bạn cắt cua lấn sang phần đường ngược chiều.
 * Nên làm (Điều 12 khoản 3 điểm d, Điều 17 khoản 1): giảm tốc trước cua, bấm còi, đi sát phần đường bên phải.
 */
/** Mốc không xảy ra (timLuc trả −1) thì coi như vô cùng. */
const kip = (t: number) => (t < 0 ? Infinity : t);

export function vaBM071(sc: SceneJson) {
  const R = 13;
  const H = 2.3;
  const RB = R + 1.2; // Bạn: phần đường ngoài, phía kênh
  const RH = R - 1.2; // xe ngược chiều: phần đường trong
  /** Đường chữ L bo tròn: từ tây sang đông (y = −r) rồi cua trái lên bắc (x = r). */
  const vanh = (r: number, n = 32): P[] => [[-XA, -r], ...cungTron(0, 0, r, NAM, 0, n), [r, XA]];
  const dai = (a: number, b: number, kind: string, z = 0): Vung => ({ kind, z, poly: [...vanh(b), ...vanh(a).reverse()] });
  const K = R + H + 1.3; // mép bờ kênh
  const bo2 = K + 11;
  // bụi cây rậm men theo mép trong cua
  const rb = R - H - 1.5;
  const buiTrong: Obj[] = [
    ...[-17, -13.4, -9.8, -6.2, -2.9].map((x, i) => bui(x, -rb + (i % 2) * 0.25, 0)),
    ...[-70, -45, -20].map((g) => (g * Math.PI) / 180).map((a) => bui(rb * Math.cos(a), rb * Math.sin(a), a + BAC)),
    ...[2.9, 6.2, 9.8, 13.4].map((y, i) => bui(rb - (i % 2) * 0.25, y, BAC)),
  ];
  const nha: Obj = { kind: "building", shape: "box", x: -1.5, y: 1.5, l: 9, w: 7, h: 3.6, rot: 0 };
  Object.assign(sc, {
    ground: [
      { kind: "water", z: NUOC, poly: [...vanh(bo2), ...vanh(K).reverse()] },
      { kind: "grass", z: 0, poly: [...vanh(R - H), [-XA, XA]] },
      { kind: "grass", z: 0, poly: [...vanh(bo2), [XA, XA], [XA, -XA], [-XA, -XA]] },
      dai(R + H, K, "grass"),
      dai(R - H, R + H, "concrete"),
    ],
    markings: [] as Vach[],
    objects: [
      ...buiTrong,
      nha,
      ...ke(vanh(K, 16)),
      ...ke(vanh(bo2, 16)),
      ...[-62, -50, -38, -27].flatMap((s) => [cay(s, -(R - H - 4)), cay(R - H - 4, -s)]),
      ...[-60, -42, -24, -6].flatMap((s) => [cay(s, -bo2 - 5), cay(bo2 + 5, -s)]),
    ],
    signs: [
      { code: "W.201a", x: -32, y: -(R + H + 0.7), facing: 0, label: "Chỗ ngoặt nguy hiểm vòng bên trái" },
      { code: "W.201b", x: R - H - 0.7, y: 32, facing: NAM, label: "Chỗ ngoặt nguy hiểm vòng bên phải" },
    ],
    labels: [{ x: -26, y: -(K + 5.5), text: "Kênh" }],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: DIA_HINH,
    bounds: [-34, -24, 24, 26],
    camera: { toanCanhDoc: true },
  });
  const che = [...buiTrong, nha].map(khoiChe);

  const X0 = -40;
  const dgDung = duongTrucSau(X0, -RB, 0, [{ thang: -X0 }, { cung: RB, goc: BAC, phai: false }, { thang: 300 }]);
  // cắt cua: từ phần đường bên phải lấn dần sang trái 2,3 m quanh đỉnh cua
  const pts: P[] = [];
  const lech = (u: number) => 2.3 * tron(-9, 5, u) * (1 - tron(17, 28, u)); // u: quãng dọc tim đường tính từ đầu cua
  for (let x = X0; x < 0; x += 0.2) pts.push([x, -(RB - lech(x))]);
  for (let a = 0; a <= BAC; a += 0.01) pts.push([(RB - lech(a * R)) * Math.sin(a), -(RB - lech(a * R)) * Math.cos(a)]);
  for (let y = 0; y < 300; y += 0.2) pts.push([RB - lech(BAC * R + y), y]);
  const dgCat = duongMau(pts);
  const VB = 7.5; // 27 km/h
  const VH = 6.4; // 23 km/h
  const dgH = (y: number) => duongTrucSau(RH, y, NAM, [{ thang: y }, { cung: RH, goc: BAC, phai: true }, { thang: 300 }]);
  const AP = 4; // đang nghiêng cua nên phanh yếu
  const cd = (v: number, tP = Infinity, tD = Infinity) => phanh(() => v, v, tP, AP, tD);
  const S0 = xe(dgCat, cd(VB), XM);
  let tot: { y: number; tThay: number; tVa: number; v: number } | null = null;
  for (let y = 12; y < 90; y += 0.25) {
    const O = xe(dgH(y), cd(VH), XM);
    const tThay = timLuc(0, 25, (t) => !khuat(tam(S0, t, XM), tam(O, t, XM), che), 0.02);
    if (tThay <= 1) continue;
    const tVa = timLuc(tThay, 25, (t) => chongLan(xe(dgCat, cd(VB, tThay + PHAN_XA), XM).than(t), xe(dgH(y), cd(VH, tThay + PHAN_XA), XM).than(t)), 0.05);
    if (tVa < 0 || tVa - tThay > 2.2 || tVa - tThay < 0.85) continue;
    const v = cd(VB, tThay + PHAN_XA).v(tVa);
    const p = S0.truc(tVa);
    if (p.x < 4 || p.y > 2) continue; // chạm trong khúc cua
    if (!tot || v > tot.v) tot = { y, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM071: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const Ss = xe(dgCat, cd(VB, tThay + PHAN_XA, tVa), XM);
  const Os = xe(dgH(tot.y), cd(VH, tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Os, sai.duration) };
  // cua gấp 90°: cả hai xe xi nhan từ trước cua, tắt khi đã ra khỏi cua
  const xnBan = (X: Xe, den: number): [number, number, 1 | -1][] => [
    [r2(timLuc(0, 60, (t) => X.truc(t).x > -28)), r2(Math.min(den, kip(timLuc(0, 80, (t) => X.truc(t).y > 2)))), 1],
  ];
  const xnKia = (X: Xe, den: number): [number, number, 1 | -1][] => [
    [r2(timLuc(0, 60, (t) => X.truc(t).y < 28)), r2(Math.min(den, kip(timLuc(0, 80, (t) => X.truc(t).x < -2)))), -1],
  ];
  sai.xiNhan = { p: xnBan(Ss, tVa), h: xnKia(Os, tVa) };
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

  // Nên làm: 15 km/h từ trước cua, giữ sát phải; hai xe gặp nhau trong cua mà mỗi xe một bên
  const cdD = tichPhan((t, _q, v, dt) => (t < 0.8 ? VB : huongToi(v, 4.2, 1, 1.6, dt)), VB, 90);
  const D = xe(dgDung, cdD, XM);
  const tCoi = r2(timLuc(0, 40, (t) => D.truc(t).x > -14));
  let yD = NaN;
  for (let y = 12; y < 120; y += 0.5) {
    const O = xe(dgH(y), cd(VH), XM);
    const t = timLuc(0, 60, (u) => Math.hypot(D.truc(u).x - O.truc(u).x, D.truc(u).y - O.truc(u).y) < 3.2, 0.05);
    if (t > 0 && D.truc(t).x > 8) {
      yD = y;
      break;
    }
  }
  if (Number.isNaN(yD)) throw new Error("BM071: Nên làm không gặp nhau trong cua");
  const Od = xe(dgH(yD), cd(VH), XM);
  const tSeen = r2(timLuc(0, 60, (t) => !khuat(tam(D, t, XM), tam(Od, t, XM), che), 0.02));
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(0, 80, (t) => D.truc(t).y > 14));
  khongCham("BM071", dung.duration, D, [Od.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = { p: xnBan(D, dung.duration), h: xnKia(Od, dung.duration) };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy ngược chiều", color: "#e8590c" },
  ];
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: dung.xiNhan.p[0][0], type: "xi_nhan", by: "p", huong: 1 },
    { t: tCoi, type: "coi", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Đường bê tông ven kênh cua trái gấp, bụi cây rậm và ngôi nhà che kín phía trong cua. Bạn không giảm tốc mà cắt cua, lấn sang phần đường bên kia. Xe máy ngược chiều hiện ra khi hai xe đã ở giữa cua, đường hẹp nên không kịp tránh.";
  dung.story =
    "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 15 km/h và bật xi nhan trái trước khi vào cua, bấm còi và đi về phần đường bên phải của mình. Xe máy ngược chiều hiện ra sau bụi cây, mỗi xe một bên nên qua nhau an toàn.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Bụi cây và nhà che phía trong cua; cắt cua là lấn vào phần đường của xe ngược chiều đúng chỗ không nhìn thấy.",
  };
  return { ...tot, vVa, yD, tCoi, tSeen, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── đường thẳng ven sông ─────────────────────────
/** Bờ sông thẳng ở phía `ben` (+1 bắc, −1 nam) của con đường theo trục x, nửa bề rộng `m`. */
function venSong(sc: SceneJson, m: number, ben: 1 | -1, matDuong: Vung, le: Vung[], keDoan: P[][]) {
  const y = (a: number, b: number): [number, number] => (ben > 0 ? [a, b] : [-b, -a]);
  const bo = m + 1.2;
  const hop = (kind: string, a: number, b: number, z = 0) => nen(kind, -XA, y(a, b)[0], XA, y(a, b)[1], z);
  const [d0, d1] = ben > 0 ? [-XA, -m] : [m, XA];
  Object.assign(sc, {
    ground: [hop("water", bo, bo + 26, NUOC), nen("grass", -XA, d0, XA, d1), hop("grass", bo + 26, XA), matDuong, ...le],
    objects: [
      ...keDoan.flatMap((d) => ke(d, 40)),
      ...ke(
        [
          [-XA, ben * (bo + 26)],
          [XA, ben * (bo + 26)],
        ],
        40,
      ),
      ...[-64, -51, -38, -25, -12, 14, 27, 40, 53, 66].map((x) => cay(x, -ben * (m + 5.5))),
      ...[-60, -36, -12, 12, 36, 60].map((x) => cay(x, ben * (bo + 31))),
    ],
    markings: [] as Vach[],
    signs: [],
    labels: [{ x: -22, y: ben * (bo + 5), text: "Sông" }],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: DIA_HINH,
  });
  return bo;
}

// ───────────────────────── BM072 ─────────────────────────
/**
 * BM072 – đường bê tông 5,6 m ven kênh, xe tải nhỏ chết máy đứng sát mép phải, bên trái là mép nước. Đừng làm: không giảm tốc, lách ra ngay → gặp ô tô ngược chiều.
 * Nên làm (Điều 17 khoản 2 điểm c): dừng sau xe tải, nhường ô tô qua hết rồi xi nhan, vòng qua chậm.
 */
export function vaBM072(sc: SceneJson) {
  const M = 2.8;
  venSong(
    sc,
    M,
    1,
    nen("concrete", -XA, -M, XA, M),
    [nen("gravel", -XA, M, XA, M + 1.2)],
    [
      [
        [-XA, M + 1.2],
        [XA, M + 1.2],
      ],
    ],
  );
  const YT = -1.55; // xe tải nhỏ: thân y ∈ [−2,55; −0,55]
  const than = thanXe(0, YT, 0, -2.8, 2.8, TAI_NHO.nua);
  const che: Che[] = [{ day: than, dinh: 2.6 }];
  (sc.objects as Obj[]).push({ kind: "triangle", shape: "box", x: -14, y: -2.4, l: 0.64, w: 0.1, h: 0.6, rot: BAC, label: "Biển cảnh báo" });
  const YB = -2;
  const YL = 0.5;
  const YO = 1.6;
  const X0 = -52;
  const R = 12;
  const dai = 2 * R * Math.sin(Math.acos(1 - (YL - YB) / (2 * R)));
  const V = 11; // 40 km/h
  const VO = 10.5; // 38 km/h
  const dgS = duongTrucSau(X0, YB, 0, [{ thang: -2.8 - 1.2 - XM.truoc - dai - X0 }, ...doiLan(YL - YB, R), { thang: 200 }]);
  const cdS = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  const dgO = (x: number) => duongTrucSau(x, YO, TAY, [{ thang: 400 }]);
  const cdO = (tP = Infinity, tD = Infinity) => phanh(() => VO, VO, tP, 6, tD);
  const S0 = xe(dgS, cdS(), XM);
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = 10; x < 110; x += 0.25) {
    const O = xe(dgO(x), cdO(), OTO);
    // từ đầu cảnh tới lúc lách ra, ô tô phải khuất liền
    const tThay = timLuc(0, 20, (t) => !khuat(tam(S0, t, XM), tam(O, t, OTO), che), 0.02);
    if (tThay < 2) continue;
    const S1 = xe(dgS, cdS(tThay + PHAN_XA), XM);
    const O1 = xe(dgO(x), cdO(tThay + PHAN_XA), OTO);
    const tVa = timLuc(tThay, 20, (t) => chongLan(S1.than(t), O1.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.5 || tVa - tThay > 1.9) continue;
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (timLuc(0, tVa, (t) => chongLan(S1.than(t), than), 0.05) >= 0 || diemXe(S1, tVa, 0)[0] < -5) continue;
    if (!tot || v > tot.v) tot = { x, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM072: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  const Os = xe(dgO(tot.x), cdO(tThay + PHAN_XA, tVa), OTO);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Os, sai.duration) };
  sai.xiNhan = { p: [], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm
  const qD = -2.8 - 6.5 - XM.truoc - X0;
  const dgD = duongTrucSau(X0, YB, 0, [{ thang: qD + 0.3 }, ...doiLan(0.2 - YB, 5), { thang: 9 }, ...doiLan(YB - 0.2, 10), { thang: 200 }]);
  const cdD = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t < 1 ? V : t < tDi ? Math.min(huongToi(v, 6, 1, 1.6, dt), kipDung(q, qD, 1.8)) : huongToi(v, 3.4, 1, 2, dt)), V, 90);
  const cdCho = cdD(Infinity);
  const N0 = xe(dgD, cdCho, XM);
  const tDung = dungHan(cdCho, 3);
  let xD = NaN;
  let tSeen = 0;
  for (let x = 20; x < 200; x += 0.5) {
    const O = xe(dgO(x), cdO(), OTO);
    const t = timLuc(0, 40, (u) => !khuat(tam(N0, u, XM), tam(O, u, OTO), che), 0.02);
    if (t > tDung + 0.6) {
      xD = x;
      tSeen = r2(t);
      break;
    }
  }
  if (Number.isNaN(xD)) throw new Error("BM072: Nên làm không thấy ô tô");
  const Od = xe(dgO(xD), cdO(), OTO);
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Od, t, OTO.sau)[0] < X0 + qD - 1) + 1.4);
  const D = xe(dgD, cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 80, (t) => D.truc(t).x > 15));
  khongCham("BM072", dung.duration, D, [Od.than, () => than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Od, dung.duration) };
  const tVe = r2(timLuc(tDi, 80, (t) => D.truc(t).x > 1.5));
  dung.xiNhan = {
    p: [
      [r2(tDi - 1.2), r2(tDi + 2.8), 1],
      [tVe, r2(tVe + 3), -1],
    ],
    h: [],
  };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô ngược chiều", color: "#c92a2a" },
    { id: "o", type: "xe_tai_nho", role: "obstacle", label: "Xe tải nhỏ chết máy", color: "#1c7ed6", static: [0, YT, 0], suCo: true },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 1, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tDi - 1.2), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDi - 1), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    "Xe tải nhỏ chết máy đứng sát mép phải đường ven kênh, có đèn khẩn cấp và biển cảnh báo. Bạn không giảm tốc mà lách ra ngay. Thùng xe che ô tô đang tới từ phía trước, bên trái lại là mép nước nên không còn chỗ tránh.";
  dung.story =
    "Thấy biển cảnh báo, bạn giảm tốc rồi dừng lại phía sau xe tải. Chướng ngại vật nằm bên phần đường của bạn nên bạn nhường ô tô ngược chiều đi qua. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng qua thật chậm, không đi sát mép bờ.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thùng xe tải che xe ngược chiều; bên trái là mép kênh nên lách ra rồi là không còn chỗ tránh." };
  Object.assign(sc, { bounds: [-34, -9, 24, 11] });
  return { ...tot, vVa, tDung, xD, tSeen, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM074 ─────────────────────────
/** Mép chỗ sụt: từ bờ sông vòng vào lòng đường rồi trở ra bờ sông. */
export const MEP_SUT: P[] = [
  [-4.1, -4.45],
  [-3.55, -3.25],
  [-3.25, -2.05],
  [-2.75, -1.35],
  [-1.4, -1.1],
  [0.1, -1.25],
  [1.6, -1.05],
  [2.8, -1.4],
  [3.3, -2.2],
  [3.6, -3.25],
  [4.2, -4.45],
];
/**
 * BM074 – đường nhựa hai làn ven sông (sông bên phải), một đoạn mép đường bị sụt; xe van đi trước che chỗ sụt. Đừng làm: bám sát xe van → van tránh sang mới thấy.
 * Nên làm (Điều 12 khoản 1, khoản 3 điểm b): giữ khoảng cách, thấy sớm, dừng trước chỗ sụt, nhường xe ngược chiều rồi đi thật chậm ở phía xa mép sông.
 */
export function vaBM074(sc: SceneJson) {
  const M = 3.25;
  const trong = MEP_SUT.slice(1, -1);
  const [a, b] = [MEP_SUT[0], MEP_SUT[MEP_SUT.length - 1]];
  venSong(
    sc,
    M,
    -1,
    nhua([[-XA, -M], ...trong, [XA, -M], [XA, M], [-XA, M]]),
    [
      { kind: "gravel", z: 0, poly: [[-XA, -M - 1.2], a, trong[0], [-XA, -M]] },
      { kind: "gravel", z: 0, poly: [b, [XA, -M - 1.2], [XA, -M], trong[trong.length - 1]] },
    ],
    [
      [[-XA, -M - 1.2], a],
      [b, [XA, -M - 1.2]],
    ],
  );
  (sc.objects as Obj[]).push({ kind: "sinkhole", kieu: "sut_lun", shape: "poly", x: 0, y: -2.6, l: 1, w: 1, h: 0.05, rot: 0, poly: MEP_SUT });
  (sc as unknown as { markings: Vach[] }).markings.push(...doanX(0, [[-XA, XA]], "dashed", "yellow"));
  // rào tạm quanh chỗ sụt: cọc tiêu + dây đỏ trắng từ lề này vòng ra lòng đường rồi về lề kia; biển W.228d đặt trước 50 m ở cả hai chiều (số giả định)
  const RX = 5.2;
  const RY = -0.85;
  const RAO: P[] = [
    [-RX, -4.15],
    [-RX, -2.5],
    [-RX, RY],
    [-RX / 2, RY],
    [0, RY],
    [RX / 2, RY],
    [RX, RY],
    [RX, -2.5],
    [RX, -4.15],
  ];
  const thanRao = thanXe(0, (RY - 4.15) / 2, 0, -RX - 0.2, RX + 0.2, (RY + 4.15) / 2 + 0.2);
  const rao: Obj = { kind: "rao_day", kieu: "rao_day", shape: "poly", x: 0, y: -2.5, l: 1, w: 1, h: 0.9, rot: 0, poly: RAO };
  (sc.objects as Obj[]).push(rao);
  (sc as unknown as { signs: unknown[] }).signs = [
    { code: "W.228d", x: -55, y: -(M + 0.75), facing: 0, label: "Nền đường yếu" },
    { code: "W.228d", x: 55, y: M + 0.75, facing: Math.PI, label: "Nền đường yếu" },
  ];
  const HO = { x: 0, y: -2.2, L: 6.4, W: 2 }; // khớp ho_sut trong vocab
  const thanHo = thanXe(HO.x, HO.y, 0, -HO.L / 2, HO.L / 2, HO.W / 2);
  const V = 12; // 43 km/h
  const VAN: XeCung = { sau: -1.2, truoc: 4.1, nua: 0.975 };
  const YV = -1.65;
  const LECH = 2.35;
  const RV = 32;
  const lenL = 2 * RV * Math.sin(Math.acos(1 - LECH / (2 * RV)));
  const xLech = -RX - 1 - VAN.truoc - lenL; // mũi xe van sang hẳn khi còn cách rào 1 m
  const XV0 = -62;
  const giu = RX + 1.5 - VAN.sau - (xLech + lenL);
  const T = deu(duongTrucSau(XV0, YV, 0, [{ thang: xLech - XV0 }, ...doiLan(LECH, RV), { thang: giu }, ...doiLan(-LECH, RV), { thang: 400 }]), V, VAN);
  for (let t = 0; t < 25; t += 0.05) if (chongLan(T.than(t), thanRao)) throw new Error("BM074: xe van quẹt rào");
  const tLech = (xLech - XV0) / V;
  const tVeV = (xLech - XV0 + lenL + giu) / V;
  const xiV: [number, number, 1 | -1][] = [
    [r2(tLech - 0.4), r2(tLech + lenL / V), 1],
    [r2(tVeV - 0.5), r2(tVeV + lenL / V), -1],
  ];
  const cheV = (t: number): Che[] => [{ day: T.than(t), dinh: 2.2 }];
  const giuaHo: P = [HO.x, HO.y];
  const YB = -1.75;
  const x0Theo = (g: number) => XV0 + VAN.sau - g - XM.truoc;
  const dgS = (x: number) => duongTrucSau(x, YB, 0, [{ thang: 300 }]);
  const cdS = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  let tot: { g: number; tThay: number; tVa: number; v: number } | null = null;
  for (let g = 4; g < 12; g += 0.1) {
    const S0 = xe(dgS(x0Theo(g)), cdS(), XM);
    // lúc thấy = từ đó về sau không còn bị xe van che
    const tThay = timLuc(0, 20, (t) => !khuat(tam(S0, t, XM), giuaHo, cheV(t)) && !khuat(tam(S0, t + 0.3, XM), giuaHo, cheV(t + 0.3)), 0.02);
    if (tThay < 1) continue;
    const S = xe(dgS(x0Theo(g)), cdS(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 20, (t) => chongLan(S.than(t), thanHo), 0.02);
    if (tVa < 0 || timLuc(0, tVa, (t) => chongLan(S.than(t), T.than(t)), 0.05) >= 0) continue;
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (v < 4) continue;
    if (!tot || Math.abs(g - 6) < Math.abs(tot.g - 6)) tot = { g: r2(g), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM074: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.08);
  const vVa = kmh(tot.v);
  const Ss = xe(dgS(x0Theo(tot.g)), cdS(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  // xe Bạn tông đứt dây ở cạnh rào phía trước rồi mới tới mép sụt
  rao.nga = { cach: "wrong", t: r2(timLuc(0, tVa, (t) => diemXe(Ss, t, XM.truoc)[0] > -RX, 0.02)), coc: 1 };
  // xe ngược chiều: chỉ tới chỗ sụt sau khi xe van đã về làn
  const VC = 7;
  const C = (x: number) => deu(duongTrucSau(x, 1.6, TAY, [{ thang: 500 }]), VC, XM);

  // Nên làm: cách xe van 2,4 giây, thấy chỗ sụt từ xa, dừng trước rào 9 m
  const X0D = x0Theo(24);
  const qD = -RX - 9 - XM.truoc - X0D;
  const YQ = 1.45; // phần đường xa mép sông
  const dgD = duongTrucSau(X0D, YB, 0, [{ thang: qD + 0.3 }, ...doiLan(YQ - YB, 7), { thang: 2 * RX + 2 }, ...doiLan(YB - YQ, 9), { thang: 300 }]);
  const D0 = xe(dgD, cdS(), XM);
  const tSeen = r2(timLuc(0, 20, (t) => !khuat(tam(D0, t, XM), giuaHo, cheV(t)) && !khuat(tam(D0, t + 0.3, XM), giuaHo, cheV(t + 0.3)), 0.02));
  const cdD = (tDi: number) =>
    tichPhan(
      (t, q, v, dt) => (t < tSeen + PHAN_XA ? V : t < tDi ? Math.min(huongToi(v, 5, 1, 2.6, dt), kipDung(q, qD, 2.2)) : huongToi(v, 2.8, 0.9, 2, dt)),
      V,
      90,
    );
  const tDung = dungHan(cdD(Infinity), tSeen + 1);
  const xC = X0D + qD + VC * (tDung + 3.4);
  const Cx = C(xC);
  for (let t = 0; t < 25; t += 0.05) if (chongLan(T.than(t), Cx.than(t))) throw new Error("BM074: xe van chạm xe ngược chiều");
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Cx, t, XM.sau)[0] < X0D + qD - 1) + 1.6);
  const D = xe(dgD, cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x > 18));
  khongCham("BM074", dung.duration, D, [T.than, Cx.than, () => thanRao]);
  dung.tracks = { p: vet(D, dung.duration), t: vet(T, dung.duration), c: vet(Cx, dung.duration) };
  const tVe = r2(timLuc(tDi, 90, (t) => D.truc(t).x > RX - 1));
  dung.xiNhan = {
    p: [
      [r2(tDi - 1.4), r2(tDi + 3.4), 1],
      [tVe, r2(tVe + 3.5), -1],
    ],
    t: xiV,
    c: [],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  if (diemXe(Cx, sai.duration, XM.truoc)[0] < 5) throw new Error("BM074: xe ngược chiều tới quá sớm ở Đừng làm");
  sai.tracks = { p: vet(Ss, sai.duration), t: vet(T, sai.duration), c: vet(Cx, sai.duration) };
  sai.xiNhan = { p: [], t: xiV, c: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tLech - 0.4), type: "xi_nhan", by: "t", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "ho_sut", role: "hazard", label: "Chỗ sụt lún", static: [HO.x, HO.y, 0] },
    { id: "t", type: "xe_van", role: "traffic", label: "Xe van phía trước", color: "#f1f3f5" },
    { id: "c", type: "xe_may", role: "traffic", label: "Xe máy ngược chiều", color: "#e8590c" },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.5, type: "giu_khoang_cach", by: "p" },
    { t: r2(tLech - 0.4), type: "xi_nhan", by: "t", huong: 1 },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tSeen + PHAN_XA), type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDi - 1.4), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDi - 1), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    'Bạn đi qua biển "Nền đường yếu" mà không giảm tốc, vẫn bám sát xe van nên không thấy mặt đường phía trước. Xe van tránh sang trái, lúc đó bạn mới thấy cọc tiêu và dây rào quanh đoạn mép đường đã sụt xuống sông. Khoảng cách quá ngắn, bạn phanh không kịp, tông đứt dây rào và lao xuống chỗ sụt.';
  dung.story =
    'Thấy biển "Nền đường yếu", bạn chú ý quan sát và giữ khoảng cách hơn 2 giây sau xe van nên thấy cọc tiêu, dây rào quanh chỗ sụt từ xa, giảm tốc và dừng hẳn trước đó. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, phía xa mép sông, nơi mặt đường còn chắc. Nếu đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.';
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe van che đoạn mép đường bị sụt: bám sát thì chỉ thấy khi xe van đã tránh sang." };
  Object.assign(sc, { bounds: [-34, -11, 24, 9] });
  return { ...tot, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}
