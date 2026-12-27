// Bản vá nhóm 19 "Đường nông thôn và hoạt động sản xuất" (27/12/2026): dựng lại BM091, BM093, BM094, BM095 theo lời kể ngân hàng (ngân hàng không có BM092).
// Máy gặt, máy kéo + rơ-moóc, trâu bò, người chăn, đống rơm vẽ ở Sim/NongThon.tsx. Lúc "nhìn thấy" tính bằng đúng phép tính mảng tím của web.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM091: Điều 22 khoản 1 (xe từ đường nhánh nhường xe trên đường chính); Điều 12 khoản 3 điểm c, d; Điều 15 khoản 2, 3 (chuyển hướng);
//  – BM093: Điều 12 khoản 3 điểm g (có vật nuôi trên đường); Điều 21 khoản 2 (không dùng còi liên tục); Điều 32 khoản 1 (cho vật nuôi đi ngang qua đường);
//  – BM094: Điều 14 khoản 3, khoản 6 điểm a (vượt); Điều 15 khoản 2, 3, 4 (chuyển hướng, nơi không được quay đầu); Điều 12 khoản 3 điểm d;
//  – BM095: Điều 30 khoản 1 điểm b, khoản 2 điểm a (qua đường; trẻ em dưới 07 tuổi phải có người lớn dẫn dắt).
// Bề rộng đường, bán kính quay, tốc độ, gia tốc, chiều cao hàng cây là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, huongRoMooc, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, nhua, timLuc, type P, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, PHAN_XA, TAY, tichPhan, vet, xe, XM } from "./nhom5.ts";
import { catMoc, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, phanh, tam } from "./nhom13.ts";
import { lucThay, type Che, type Obj } from "./nhom16.ts";

const XA = 120;
const hop = (kind: string, x: number, y: number, l: number, w: number, h: number, them: Partial<Obj> = {}): Obj => ({
  kind,
  shape: "box",
  x: r2(x),
  y: r2(y),
  l,
  w,
  h,
  rot: 0,
  ...them,
});
const cay = (x: number, y: number, h = 5.5): Obj => ({ kind: "tree", shape: "cyl", x: r2(x), y: r2(y), l: 3, w: 3, h, rot: 0 });
const nen = (kind: string, x0: number, y0: number, x1: number, y1: number): Vung => ({ kind, z: 0, poly: chuNhat(x0, y0, x1, y1) });
/** Hàng cây rậm dọc đường: từng khóm nối liền nhau từ xa tới xb (khóm ngắn để bóng che 40 m tính đúng). */
const hangCay = (xa: number, xb: number, y: number, w: number, h: number): Obj[] => {
  const n = Math.max(1, Math.round((xb - xa) / 4.6));
  const buoc = (xb - xa) / n;
  return Array.from({ length: n }, (_, i) => hop("hedge", xa + buoc * (i + 0.5), y, r2(buoc + 0.02), w, r2(h + (i % 3) * 0.12), { kieu: "hang_cay" }));
};
const cheCua = (ds: Obj[]): Che[] =>
  ds
    .filter((o) => o.kind === "hedge")
    .map((o) => {
      const { x, y, l, w, h } = o as unknown as Record<string, number>;
      return { day: thanXe(x, y, 0, -l / 2, l / 2, w / 2), dinh: h };
    });
const dongRom = (x: number, y: number, h = 2.2): Obj => ({ ...hop("rom", x, y, 3.2, 3.2, h), kieu: "dong_rom" });
const phang = { terrain: null, den: undefined, labels: [], signs: [], env: { time: "day", weather: "clear" } };
/** Vạch hai chiều của đường nhựa liên xã. */
const vachNhua = (M: number): Vach[] =>
  [
    ...doanX(0, [[-XA, XA]], "dashed", "yellow"),
    ...doanX(M - 0.2, [[-XA, XA]], "solid", "white", 0.12),
    ...doanX(-M + 0.2, [[-XA, XA]], "solid", "white", 0.12),
  ] as Vach[];
/** Chạy tới gần thì giảm còn `vCham`, dừng ở quãng `qD`, từ `tDi` đi tiếp với tốc độ `vQua`. */
const dungRoiDi = (V: number, vCham: number, qD: number, tDi: number, vQua: number) =>
  tichPhan((t, q, v, dt) => (t < 0.8 ? V : t < tDi ? Math.min(huongToi(v, vCham, 1, 1.6, dt), kipDung(q, qD, 1.6)) : huongToi(v, vQua, 0.9, 2, dt)), V, 120);

// ───────────────────────── BM091 ─────────────────────────
/** Máy gặt 6 × 3 m: hai bánh trước (xích) giữ hướng, bánh sau lái → gốc đường đi ở cầu trước. */
const GAT: XeCung = { sau: -4.3, truoc: 1.7, nua: 1.5 };
/**
 * BM091 – đường bê tông 6 m giữa đồng, hàng cây rậm cao hơn 3,8 m ven đường; lối ruộng từ phía nam lên. Đừng làm: máy gặt lên đường không dừng, không nhìn
 * hai phía; Bạn đi 40 km/h. Nên làm: máy gặt dừng trong lối ra, có người cảnh giới đứng mép đường; Bạn giảm tốc đi qua rồi máy mới rẽ trái lên đường.
 */
export function vaBM091(sc: SceneJson) {
  const M = 3;
  const LE = 0.8;
  const NL = 2.7; // nửa bề rộng lối ruộng
  const hang = [...hangCay(-50, -3.3, -4.65, 1.7, 3.8), ...hangCay(3.3, 40, -4.65, 1.7, 3.8)];
  const che = cheCua(hang);
  Object.assign(sc, phang, {
    ground: [
      nen("rice", -XA, M + LE, XA, 70),
      nen("rice", -XA, -70, XA, -M - LE),
      nen("gravel", -XA, M, XA, M + LE),
      nen("gravel", -XA, -M - LE, XA, -M),
      nen("dirt", -NL, -34, NL, -M),
      nen("concrete", -XA, -M, XA, M),
    ],
    markings: [],
    objects: [...hang, cay(-7, -8.4), cay(7.5, -8.4), cay(-24, 7), cay(16, 7.2), cay(38, 7), dongRom(-14, 9), dongRom(26, -10, 2.4), dongRom(-9.5, 10.5, 1.8)],
    bounds: [-34, -17, 22, 9],
    camera: { toanCanhDoc: true },
  });
  const X0 = -62;
  const YB = -1.35;
  const V = 11; // 40 km/h
  const YR = 1.3; // làn về tây
  const RG = 4.8;
  const YC = YR - RG; // bắt đầu đánh lái trái
  const dgG = (y0: number) => duongTrucSau(0, y0, BAC, [{ thang: YC - y0 }, { cung: RG, goc: BAC }, { thang: 200 }]);
  const mui = (G: ReturnType<typeof xe>, t: number) => diemXe(G, t, GAT.truoc);
  const VG = 2.2; // 8 km/h
  const dgB = duongTrucSau(X0, YB, 0, [{ thang: 400 }]);
  const cdB = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  const cdG = (tD = Infinity) => tichPhan(() => VG, VG, 60, tD);
  let tot: { y0: number; tThay: number; tVa: number; v: number } | null = null;
  for (let y0 = -16; y0 < -7; y0 += 0.05) {
    const G = xe(dgG(y0), cdG(), GAT);
    const S0 = xe(dgB, cdB(), XM);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      (t) => mui(G, t),
      () => che,
      15,
    );
    if (tThay < 1) continue;
    const S = xe(dgB, cdB(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 15, (t) => chongLan(S.than(t), G.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2.2) continue;
    if (diemXe(S, tVa, XM.truoc)[0] > -1.2) continue; // xe máy đâm vào hông / góc giàn cắt đang chắn ngang đường
    const v = cdB(tThay + PHAN_XA).v(tVa);
    if (v < 3) continue;
    if (!tot || v > tot.v) tot = { y0: r2(y0), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM091: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const Ss = xe(dgB, cdB(tThay + PHAN_XA, tVa), XM);
  const Gs = xe(dgG(tot.y0), cdG(tVa), GAT);
  const cham = diemXe(Ss, tVa, XM.truoc);

  // Nên làm: máy gặt đứng trong lối ra, mũi giàn cắt còn cách mép đường hơn 1 m
  const YG = -4.25 - GAT.truoc;
  const y0D = YG - 3.2;
  const VQ = 5; // 18 km/h
  const D = xe(
    dgB,
    tichPhan((t, q, v, dt) => (t < 0.8 ? V : huongToi(v, q > 4 - X0 ? 5.6 : VQ, 1, 1.7, dt)), V, 90),
    XM,
  );
  const tDi = r2(timLuc(0, 60, (t) => diemXe(D, t, XM.sau)[0] > 6) + 0.6);
  const cdGD = tichPhan((t, q, v, dt) => (t < tDi ? Math.min(huongToi(v, 1.6, 1, 1, dt), kipDung(q, 3.2, 0.8)) : huongToi(v, 2, 0.8, 1, dt)), 1.6, 90);
  const Gd = xe(dgG(y0D), cdGD, GAT);
  const tDungG = dungHan(cdGD, 1);
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, XM),
      (t) => mui(Gd, t),
      () => che,
    ),
  );
  if (tSeen < tDungG) throw new Error("BM091: máy gặt phải dừng trước khi Bạn thấy");
  const W: P = [-3.75, -3.35]; // người cảnh giới trên lề, ngoài đường quay của máy
  const thanW = thanXe(W[0], W[1], 0, -0.4, 0.4, 0.4);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => Gd.truc(t).x < -8));
  if (timLuc(0, dung.duration, (t) => chongLan(Gd.than(t), thanW), 0.05) >= 0) throw new Error("BM091: máy gặt quẹt người cảnh giới");
  khongCham("BM091", dung.duration, D, [Gd.than, () => thanW]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Gd, dung.duration) };
  dung.xiNhan = { p: [], h: [[r2(tDi - 2), r2(timLuc(tDi, 90, (t) => Gd.truc(t).h > 3) + 0.5), 1]] };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Gs, sai.duration) };
  sai.xiNhan = { p: [], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "may_gat", role: "hazard", label: "Máy gặt", color: "#E03131", khuatMui: true },
    {
      id: "w",
      type: "cong_nhan",
      role: "obstacle",
      label: "Người cảnh giới",
      color: "#F76707",
      static: [W[0], W[1], -0.6],
      hien: { right: [0, 999] },
      raHieu: { right: r2(tDi - 0.4) },
    },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tDungG, type: "wait", by: "h" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tDi - 2), type: "xi_nhan", by: "h", huong: 1 },
    { t: tDi, type: "go", by: "h" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn chạy khoảng 40 km/h trên đường bê tông giữa đồng. Hàng cây rậm ven đường che kín lối ruộng bên phải. Máy gặt từ ruộng lên đường mà không dừng, không nhìn hai phía. Khi giàn cắt ló ra khỏi hàng cây thì bạn đã ở quá gần, phanh không kịp.";
  dung.story =
    "Người lái máy gặt dừng trong lối ra, chưa lấn ra mặt đường, và nhờ một người đứng ở mép đường quan sát hai phía. Bạn thấy người cảnh giới nên giảm còn khoảng 18 km/h rồi đi qua. Khi đường trống cả hai hướng, người cảnh giới mới vẫy cho máy gặt xi nhan trái, rẽ chậm lên đường.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Hàng cây che cả máy gặt lẫn xe trên đường; người lái máy ngồi sau giàn cắt nên phải lấn ra mới nhìn thấy đường.",
  };
  return { ...tot, vVa, tDungG, tSeen, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM093 ─────────────────────────
const NUA_BO = [1.15, 0.4];
const thanBo = (m: Moc, t: number, them = 0): P[] => {
  const [x, y] = viTri(m, t);
  return thanXe(x, y, BAC, -NUA_BO[0] - them, NUA_BO[0] + them, NUA_BO[1] + them);
};
/**
 * BM093 – đường nhựa qua bãi chăn thả, bụi cây rậm ven đường phía nam; người chăn lùa ba con bò sang bãi bên kia. Đừng làm: thấy bò, Bạn bấm còi liên tục và
 * tăng tốc định qua trước, bò giật mình chạy lên. Nên làm: giảm tốc từ biển W.230, dừng cách đàn bò, chờ cả đàn và người chăn qua hết.
 */
export function vaBM093(sc: SceneJson) {
  const M = 3.55;
  const LE = 0.9;
  const bui = hangCay(-46, -1.2, -5.7, 1.9, 2.2);
  const che = cheCua(bui);
  Object.assign(sc, phang, {
    ground: [
      nen("grass", -XA, M + LE, XA, 70),
      nen("grass", -XA, -70, XA, -M - LE),
      nen("gravel", -XA, M, XA, M + LE),
      nen("gravel", -XA, -M - LE, XA, -M),
      nhua(chuNhat(-XA, -M, XA, M)),
    ],
    markings: vachNhua(M),
    objects: [...bui, cay(-13, -9.5, 5), cay(-30, -9, 5.6), cay(12, -8.5, 5.4), cay(-18, 9, 5), cay(17, 9.5, 5.8), cay(-36, 9, 5.4), dongRom(20, -12, 2)],
    signs: [{ code: "W.230", x: -42, y: -(M + 0.55), facing: 0, label: "Gia súc" }],
    bounds: [-34, -17, 22, 14],
    camera: { toanCanhDoc: true },
  });
  const X0 = -62;
  const YB = -1.5;
  const V = 11; // 40 km/h
  const dgB = duongTrucSau(X0, YB, 0, [{ thang: 400 }]);
  const VB = 1; // bò đi thong thả
  const Y0 = -8.5;
  // ba con bò nối nhau, người chăn đi sau cùng: [lệch x, chậm hơn con đầu, xuất phát y]
  const DAN: [number, number, number][] = [
    [0.9, 0, Y0],
    [2.3, 0, Y0 - 1.9],
    [0.4, 0, Y0 - 4.2],
  ];
  const NG: [number, number, number] = [1.9, 0, Y0 - 6.4];
  const buoc = ([x, tre, y]: [number, number, number], tB: number, yCuoi: number, v = VB): Moc => [
    [0, x, y],
    [tB + tre, x, y],
    [tB + tre + (yCuoi - y) / v, x, yCuoi],
  ];
  /** Bò giật mình: tới tG thì chạy vọt lên 2,6 m/s. */
  const giat = (m: Moc, tG: number): Moc => {
    const [x, y] = viTri(m, tG);
    return [...m.filter((q) => q[0] < tG), [tG, x, y], [tG + 4, x, y + 2.6 * 4]];
  };
  const cdS = (tC: number, tD = Infinity) => tichPhan((t, _q, v, dt) => (t < tC ? V : huongToi(v, 14, 2, 2, dt)), V, 60, tD);
  const S0 = xe(dgB, cdS(Infinity), XM);
  let tot: { tB: number; tThay: number; tVa: number; v: number } | null = null;
  for (let tB = 0.2; tB < 8; tB += 0.05) {
    const m = buoc(DAN[0], tB, 12);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      (t) => viTri(m, t),
      () => che,
      15,
    );
    if (tThay < 1) continue;
    const g = giat(m, tThay + PHAN_XA + 0.3);
    const S = xe(dgB, cdS(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 15, (t) => chongLan(S.than(t), thanBo(g, t)), 0.02);
    if (tVa < 0 || tVa - tThay < 1.3 || tVa - tThay > 2.8) continue;
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (!tot || tVa - tThay > tot.tVa - tot.tThay) tot = { tB: r2(tB), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM093: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const Ss = xe(dgB, cdS(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const moSai = (d: [number, number, number]) => vetNguoi(catMoc(buoc(d, tot!.tB, 12), tVa), sai.duration, BAC);
  sai.tracks = {
    p: vet(Ss, sai.duration),
    h: vetNguoi(catMoc(giat(buoc(DAN[0], tot.tB, 12), tThay + PHAN_XA + 0.3), tVa), sai.duration, BAC),
    h2: moSai(DAN[1]),
    h3: moSai(DAN[2]),
    w: moSai(NG),
  };
  sai.xiNhan = { p: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "coi", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: dừng cách con bò gần nhất 8 m, chờ người chăn qua hết đường
  const qD = 0 - 8 - XM.truoc - X0;
  const cho = xe(dgB, dungRoiDi(V, 5, qD, Infinity, 3), XM);
  const tDung = dungHan(dungRoiDi(V, 5, qD, Infinity, 3), 3);
  const tGan = timLuc(0, 60, (t) => diemXe(cho, t, 0)[0] > X0 + qD - 11);
  let mD = 0;
  let tSeen = -1;
  for (let tB = 0.2; tB < 30; tB += 0.05) {
    const m = buoc(DAN[0], tB, 12);
    const t = lucThay(
      (u) => tam(cho, u, XM),
      (u) => viTri(m, u),
      () => che,
      60,
    );
    if (t >= tGan) {
      mD = r2(tB);
      tSeen = r2(t);
      break;
    }
  }
  if (tSeen < 0) throw new Error("BM093: Nên làm không thấy bò");
  const [m1, m2, m3] = [buoc(DAN[0], mD, 12.5), buoc(DAN[1], mD, 10.5), buoc(DAN[2], mD, 9)];
  const mN = buoc(NG, mD, 6.4);
  const tDi = r2(timLuc(tDung, 90, (t) => viTri(mN, t)[1] > M + 0.6) + 0.8);
  const D = xe(dgB, dungRoiDi(V, 5, qD, tDi, 4), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 120, (t) => D.truc(t).x > 13));
  khongCham("BM093", dung.duration, D, [(t) => thanBo(m1, t, 1), (t) => thanBo(m2, t, 1), (t) => thanBo(m3, t, 1), (t) => thanNguoi(mN, t, 1)]);
  dung.tracks = {
    p: vet(D, dung.duration),
    h: vetNguoi(m1, dung.duration, BAC),
    h2: vetNguoi(m2, dung.duration, BAC),
    h3: vetNguoi(m3, dung.duration, BAC),
    w: vetNguoi(mN, dung.duration, BAC),
  };
  dung.xiNhan = { p: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "trau_bo", role: "hazard", label: "Bò dẫn đầu đàn", color: "#B5713C" },
    { id: "h2", type: "trau_bo", role: "traffic", label: "Bò trong đàn", color: "#C98A52" },
    { id: "h3", type: "trau_bo", role: "traffic", label: "Bò trong đàn", color: "#A5673A" },
    { id: "w", type: "nguoi_di_bo", role: "obstacle", label: "Người chăn bò", color: "#4C7FB0", chanBo: true },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn đi qua biển báo gia súc mà vẫn chạy khoảng 40 km/h. Bụi cây ven đường che đàn bò, tới gần bạn mới thấy con bò đầu đàn bước ra. Thay vì giảm tốc, bạn bấm còi liên tục và tăng tốc để qua trước. Con bò giật mình chạy vọt lên, bạn không tránh kịp.";
  dung.story =
    "Thấy biển báo gia súc, bạn giảm tốc và để ý hai bên đường. Khi con bò đầu đàn ló ra khỏi bụi cây, bạn dừng lại cách đàn bò khoảng 8 mét, không bấm còi thúc. Bạn chờ cả đàn và người chăn qua hết, rồi đi chậm qua vì có thể còn con đi sau.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Bụi cây che đàn bò; vật nuôi không biết nhường đường và dễ hoảng khi nghe còi. Thấy một con thì phía sau thường còn nhiều con khác.",
  };
  return { ...tot, vVa, tDung, tSeen, mD, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM094 ─────────────────────────
/** Máy kéo 3,4 × 1,8 m, gốc ở trục sau; rơ-moóc nối ở điểm cách trục sau 0,9 m, trục rơ-moóc cách chỗ nối 2,4 m. */
const KEO: XeCung = { sau: -0.7, truoc: 2.7, nua: 0.9 };
const NOI = -0.9;
/**
 * BM094 – ngã ba nông thôn có khoảng sân bê tông phía bắc; máy kéo kéo rơ-moóc xi nhan trái, vòng rộng qua khoảng sân để quay đầu. Đừng làm: Bạn lách lên sát bánh
 * bên trái máy kéo, nằm trong vùng người lái không thấy. Nên làm: dừng phía sau, ngoài vòng quay, chờ máy kéo quay xong và đi khỏi.
 */
export function vaBM094(sc: SceneJson) {
  const M = 3;
  const LE = 0.8;
  Object.assign(sc, phang, {
    ground: [
      nen("rice", -XA, M + LE, XA, 70),
      nen("rice", -XA, -70, XA, -M - LE),
      nen("gravel", -XA, M, XA, M + LE),
      nen("gravel", -XA, -M - LE, XA, -M),
      nen("concrete", -2.5, 9, 2.5, 70),
      {
        kind: "concrete",
        z: 0,
        poly: [
          [-15, M],
          [11, M],
          [8.5, 10.4],
          [-9, 10.4],
        ],
      },
      nen("concrete", -XA, -M, XA, M),
    ],
    markings: [],
    objects: [
      dongRom(13, 9.5, 2.4),
      dongRom(16.6, 8.6, 1.9),
      cay(-14, 9.5, 5.2),
      cay(-28, 7, 5.4),
      cay(24, 7, 5),
      cay(-20, -7, 5.4),
      cay(4, -7.2, 5),
      cay(27, -7, 5.6),
      hop("building", -9.5, 17, 9, 7, 4.2),
    ],
    bounds: [-30, -9, 18, 15],
    camera: { toanCanhDoc: true },
  });
  const YK = -1.5;
  const R = 4.2;
  const GOC = (225 * Math.PI) / 180;
  const XK0 = -19; // trục sau máy kéo lúc đầu; bắt đầu quay ở x = 0
  const YT = 1.45; // làn về tây
  const c = Math.SQRT1_2;
  const yCuoi = YK + R + R * c; // sau khi quay 225°
  const thangCheo = (yCuoi - YT - R * (1 - c)) / c;
  const dgK = duongTrucSau(XK0, YK, 0, [
    { thang: -XK0 },
    { cung: R, goc: GOC },
    { thang: thangCheo },
    { cung: R, goc: Math.PI / 4, phai: true },
    { thang: 300 },
  ]);
  const qXong = -XK0 + R * GOC + thangCheo + (R * Math.PI) / 4;
  const cdK = (tD = Infinity) =>
    tichPhan((_t, q, v, dt) => (q < -XK0 - 6 ? 3 : q < qXong ? huongToi(v, 1.9, 0.6, 0.8, dt) : huongToi(v, 3.6, 0.6, 0.8, dt)), 3, 90, tD);
  const mk = (tD = Infinity) => {
    const K = xe(dgK, cdK(tD), KEO);
    const chot = (t: number) => {
      const a = K.truc(t);
      return { x: a.x + NOI * Math.cos(a.h), y: a.y + NOI * Math.sin(a.h), h: a.h };
    };
    const h2 = huongRoMooc(chot, 2.4, 90, 0);
    const mooc = (t: number) => {
      const a = chot(t);
      return thanXe(a.x, a.y, h2(t), -4.2, -0.8, 0.95);
    };
    return { ...K, h2, mooc };
  };
  const K0 = mk();
  const tQuay = r2(timLuc(0, 60, (t) => K0.truc(t).x >= 0));
  const tThayQuay = r2(timLuc(tQuay, 60, (t) => K0.truc(t).h > 0.1));
  const tXN = r2(tQuay - 6);

  // Đừng làm: lách sang trái, chạy sát bánh máy kéo
  const YB = -2.1;
  const YL = 0.35; // hông xe máy cách bánh máy kéo 0,6 m
  const V = 7; // 25 km/h
  const lenL = 2 * 12 * Math.sin(Math.acos(1 - (YL - YB) / 24));
  // lách sang trái rồi đi chậm lại, chen dần lên cạnh bánh máy kéo
  const cdS = (qL: number, tD = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tThayQuay + PHAN_XA ? Math.max(0, v - 5 * dt) : huongToi(v, q > qL ? 3.8 : V, 1, 2, dt)), V, 60, tD);
  let tot: { x0: number; xL: number; tVa: number; v: number } | null = null;
  for (let x0 = -70; x0 < -34; x0 += 0.25) {
    const xL = -16 - lenL;
    if (xL - x0 < 2) break;
    const S = xe(duongTrucSau(x0, YB, 0, [{ thang: xL - x0 }, ...doiLan(YL - YB, 12), { thang: 200 }]), cdS(xL - x0), XM);
    const tVa = timLuc(1, 40, (t) => chongLan(S.than(t), K0.than(t)), 0.02);
    if (tVa < tQuay + 0.4 || K0.truc(tVa).h > 0.6) continue;
    if (timLuc(0, tVa, (t) => chongLan(S.than(t), K0.mooc(t)), 0.05) >= 0) continue;
    const a = K0.truc(tVa);
    const m = diemXe(S, tVa, 0.6);
    const doc = (m[0] - a.x) * Math.cos(a.h) + (m[1] - a.y) * Math.sin(a.h);
    if (doc > 2.2) continue; // đang ở cạnh bánh máy kéo, không phải trước mũi
    const v = cdS(xL - x0).v(tVa);
    if (v < 2.8) continue;
    if (!tot || v > tot.v) tot = { x0, xL, tVa, v };
  }
  if (!tot) throw new Error("BM094: không va chạm");
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const dgS = duongTrucSau(tot.x0, YB, 0, [{ thang: tot.xL - tot.x0 }, ...doiLan(YL - YB, 12), { thang: 200 }]);
  const Ss = xe(dgS, cdS(tot.xL - tot.x0, tVa), XM);
  const Ks = mk(tVa);
  const cham = diemXe(Ss, tVa, XM.truoc, -XM.nua);
  const tL = r2(timLuc(0, 40, (t) => Ss.truc(t).x >= tot!.xL) - 1);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: Ks.vet(sai.duration, Ks.h2) };
  sai.xiNhan = { p: [[tL, r2(tL + 3), 1]], h: [[tXN, tVa, 1]] };
  ketSai(
    sc,
    tVa,
    [
      { t: tXN, type: "xi_nhan", by: "h", huong: 1 },
      { t: tL, type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tThayQuay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: dừng cách đuôi rơ-moóc hơn 7 m lúc máy kéo bắt đầu quay
  const xDung = NOI - 4.2 - 7.5;
  const X0 = -52;
  const qD = xDung - XM.truoc - X0;
  const dgD = duongTrucSau(X0, YB, 0, [{ thang: 400 }]);
  const tDung = dungHan(dungRoiDi(V, 4.5, qD, Infinity, 5), 3);
  const tXong = r2(timLuc(tQuay, 90, (t) => Math.max(...K0.mooc(t).map((q) => q[0])) < X0 + qD - 1));
  const tDi = r2(Math.max(tDung, tXong) + 1);
  const D = xe(dgD, dungRoiDi(V, 4.5, qD, tDi, 6), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 120, (t) => D.truc(t).x > 8));
  khongCham("BM094", dung.duration, D, [K0.than, K0.mooc]);
  const trenDuong = (q: P) => Math.abs(q[1]) < M + 0.1 || (q[1] < 10.4 && q[0] > -9 - ((10.4 - q[1]) * 6) / 7.4 && q[0] < 11 - ((q[1] - 3) * 2.5) / 7.4);
  for (let t = 0; t < dung.duration; t += 0.05)
    if (![...K0.than(t), ...K0.mooc(t)].every(trenDuong)) throw new Error(`BM094: máy kéo ra khỏi mặt bê tông lúc ${r2(t)}`);
  dung.tracks = { p: vet(D, dung.duration), h: K0.vet(dung.duration, K0.h2) };
  dung.xiNhan = { p: [], h: [[tXN, r2(timLuc(tQuay, 90, (t) => K0.truc(t).h >= GOC - 0.05)), 1]] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "may_keo", role: "hazard", label: "Máy kéo", color: "#2F9E44" },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tXN, type: "xi_nhan", by: "h", huong: 1 },
    { t: tDung, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  Object.assign(sc, { observer: { actor: "h", targetH: 1.6 }, zonesOff: undefined });
  sai.story =
    "Máy kéo kéo rơ-moóc đi chậm phía trước, xi nhan trái để quay đầu ở ngã ba. Bạn không chờ mà lách lên bên trái, chạy sát bánh máy kéo. Chỗ đó người lái không nhìn thấy bạn. Máy kéo vừa đánh lái, đầu máy quét sang trái và ép trúng xe của bạn.";
  dung.story =
    "Thấy máy kéo xi nhan trái và đi chậm lại, bạn giảm tốc rồi dừng cách đuôi rơ-moóc hơn 7 mét, ngoài vòng quay của máy. Máy kéo vòng rộng qua khoảng sân ở ngã ba, rơ-moóc quét vào phía trong vòng quay. Bạn chờ cả máy kéo và rơ-moóc đi qua hẳn rồi mới đi tiếp.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Người lái máy kéo không nhìn thấy chỗ sát hai bên hông và phía sau rơ-moóc; khi quay, rơ-moóc còn quét vào phía trong vòng quay.",
  };
  return { ...tot, vVa, tQuay, tDung, tXong, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM095 ─────────────────────────
/**
 * BM095 – lối nhỏ rộng 1,6 m giữa hai hàng rào cây, đi thẳng ra đường nhựa. Bạn là trẻ nhỏ. Đừng làm: chạy một mạch từ vườn ra đường. Nên làm: người lớn dắt, dừng ở lề
 * đường phía ngoài hàng rào, nhìn hai phía, chờ xe máy qua rồi giơ tay xin đường, đi bộ qua.
 */
export function vaBM095(sc: SceneJson) {
  const M = 3.35;
  const LE = 1;
  const rao = [...hangCay(-46, -0.95, -5, 1.3, 1.9), ...hangCay(0.95, 34, -5, 1.3, 1.9)];
  const che = cheCua(rao);
  const vuon = [-15, -10.5, -6, 6, 10.5, 15].flatMap((x, i) => [cay(x, -9 - (i % 2), 4.4), cay(x + 1.5, -14.5 - (i % 2), 4.6)]);
  Object.assign(sc, phang, {
    ground: [
      nen("grass", -XA, M + LE, XA, 70),
      nen("grass", -XA, -70, XA, -M - LE),
      nen("gravel", -XA, M, XA, M + LE),
      nen("gravel", -XA, -M - LE, XA, -M),
      nen("dirt", -0.8, -30, 0.8, -M - LE),
      nen("dirt", -0.8, M + LE, 0.8, 30),
      nhua(chuNhat(-XA, -M, XA, M)),
    ],
    markings: vachNhua(M),
    objects: [...rao, ...vuon, hop("building", -6.5, -23, 8, 7, 4.2), hop("building", 9, 13, 9, 7, 4.2), cay(-12, 8, 5), cay(-26, 8.5, 5.4), cay(24, 8, 5)],
    bounds: [-32, -17, 18, 9],
    camera: { toanCanhDoc: true },
  });
  const VO = 11; // 40 km/h
  const YO = -1.3;
  const dgO = (x: number) => duongTrucSau(x, YO, 0, [{ thang: 400 }]);
  const cdO = (tP = Infinity, tD = Infinity) => phanh(() => VO, VO, tP, 5, tD);
  const VT = 2.1; // trẻ nhỏ chạy
  const Y0 = -13;
  const T0 = 0.8;
  const chay: Moc = [
    [0, 0, Y0],
    [T0, 0, Y0],
    [T0 + (4 - Y0) / VT, 0, 4],
  ];
  const thay = (O: ReturnType<typeof xe>, m: Moc) =>
    lucThay(
      (t) => viTri(m, t),
      (t) => tam(O, t, XM),
      () => che,
      30,
    );
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = -90; x < -20; x += 0.1) {
    const tThay = thay(xe(dgO(x), cdO(), XM), chay);
    if (tThay < 1) continue;
    const O = xe(dgO(x), cdO(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 20, (t) => chongLan(O.than(t), thanNguoi(chay, t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2) continue;
    if (viTri(chay, tVa)[1] > YO + 0.1) continue;
    const v = cdO(tThay + PHAN_XA).v(tVa);
    if (v < 3) continue;
    if (!tot || v < tot.v) tot = { x: r2(x), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM095: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const Os = xe(dgO(tot.x), cdO(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Os, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vetNguoi(catMoc(chay, tVa), sai.duration, BAC), h: vet(Os, sai.duration) };
  ketSai(
    sc,
    tVa,
    [
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm: người lớn dắt, dừng trên lề phía ngoài hàng rào
  const YD = -3.85;
  const Y1 = -9;
  const VD = 1;
  const tDung = r2(0.5 + (YD - Y1) / VD);
  const dung = sc.variants.right;
  const VX = 9; // xe máy 32 km/h
  const toi: Moc = [
    [0, 0, Y1],
    [0.5, 0, Y1],
    [tDung, 0, YD],
  ];
  let xO = NaN;
  let tSeen = 0;
  for (let x = -45; x > -112; x -= 0.5) {
    const O = xe(
      dgO(x),
      tichPhan(() => VX, VX, 60),
      XM,
    );
    const t = thay(O, toi);
    if (t > tDung + 0.9) {
      xO = x;
      tSeen = r2(t);
      break;
    }
  }
  if (Number.isNaN(xO)) throw new Error("BM095: Nên làm không thấy xe máy");
  // xe máy đứng khuất cách xa 58 m tới lúc này rồi mới chạy vào cảnh
  const xHien = Math.max(xO, -58);
  const tO = r2((xHien - xO) / VX);
  const Od = xe(
    dgO(xHien),
    tichPhan((t) => (t < tO ? 0 : VX), 0, 60),
    XM,
  );
  const tQua = timLuc(tDung, 60, (t) => diemXe(Od, t, XM.sau)[0] > 5);
  const tDi = r2(tQua + 1.6);
  const YH = M + 2.6;
  const mP: Moc = [...toi, [tDi, 0, YD], [tDi + (YH - YD) / VD, 0, YH]];
  const BEN = 0.56; // người lớn đi phía xe tới, sát bên trẻ
  const mN: Moc = mP.map(([t, x, y]) => [t, x - BEN, y]);
  dung.duration = tron4(tDi + (YH - YD) / VD + 0.8);
  for (let t = 0; t < dung.duration; t += 0.05)
    if (chongLan(Od.than(t), thanNguoi(mP, t, 0.6)) || chongLan(Od.than(t), thanNguoi(mN, t, 0.6))) throw new Error("BM095: Nên làm chạm xe máy");
  dung.tracks = { p: vetNguoi(mP, dung.duration, BAC), h: vet(Od, dung.duration), n: vetNguoi(mN, dung.duration, BAC) };
  sc.actors = [
    { id: "p", type: "tre_em", role: "player", label: "Bạn (trẻ nhỏ)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy", color: "#e8590c", hien: { wrong: [0, 999], right: [tO, 999] } },
    {
      id: "n",
      type: "nguoi_di_bo",
      role: "obstacle",
      label: "Người lớn dắt",
      color: "#4C7FB0",
      mauAo: true,
      hien: { right: [0, 999] },
      gioTay: { right: [r2(tDi - 0.8), r2(tDi + (M + 0.4 - YD) / VD)] },
    },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDung + 0.3), type: "nhin_hai_ben", by: "p", den: r2(tDung + 2.3) },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn chạy một mạch từ lối nhỏ trong vườn ra đường mà không dừng lại nhìn. Hai hàng rào cây cao hơn đầu bạn nên bạn không thấy xe máy, người lái xe cũng không thấy bạn. Bạn vừa ra khỏi hàng rào thì xe máy đã tới rất gần, phanh không kịp.";
  dung.story =
    "Người lớn dắt tay bạn đi ra. Cả hai dừng ở lề đường phía ngoài hàng rào, nơi nhìn rõ hai phía. Một xe máy đang tới nên hai người đứng chờ xe qua. Đường trống, người lớn giơ tay báo hiệu rồi dắt bạn đi bộ thẳng qua, không chạy. Trẻ em dưới 7 tuổi qua đường phải có người lớn dẫn dắt.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Hàng rào cây cao hơn đầu trẻ nhỏ, che cả hai phía; từ lối nhỏ bước thêm hai bước là đã ra giữa làn xe chạy.",
  };
  return { ...tot, vVa, tDung, tSeen, tDi, dur: [sai.duration, dung.duration] };
}
