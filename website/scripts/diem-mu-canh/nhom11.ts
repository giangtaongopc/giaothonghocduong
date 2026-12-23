// Bản vá nhóm 11 "Khu vực trường học và chợ" (23/12/2026): dựng lại BM052, BM053, BM055 theo lời kể ngân hàng bằng hình học (cách làm
// nhóm 5–10): xe đi theo đường trục sau, phản xạ 0,75 s rồi mới phanh, va chạm tìm bằng chồng lấn thân. Nơi chốn nhìn ra ngay: cổng trường
// có bảng tên, phụ huynh đứng chờ, sạp chợ, xe đẩy hàng. Thứ che tầm nhìn là đám đông / ô tô đỗ / xe đẩy → mảng tím "chỗ Bạn không thấy".
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – Điều 12 khoản 3 điểm e: quan sát, giảm tốc độ hoặc dừng lại ở khu vực có trường học, chợ, nơi tập trung đông người;
//  – Điều 18 khoản 3 điểm a: có tín hiệu báo khi ra, vào vị trí dừng xe, đỗ xe (BM052);
//  – Điều 22 khoản 1: từ đường nhánh ra đường chính phải nhường đường (BM055).
// Tốc độ, gia tốc, kích thước xe đẩy, vị trí xe đỗ là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, r2, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, dayNha, he, kmh, timLuc, type Nha, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, evSai, evSapXep, huongToi, khoi, kipDung, matXeMay, NAM, nhinThay, PHAN_XA, tichPhan, vet, xe, XM, type Xe } from "./nhom5.ts";
import { catMoc, duongPho, LAN_XM, MEP, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { khungTheoBan } from "./nhom9.ts";

/** Xe đạp dài 1,75 m, rộng 0,6 m (vocab). */
const XD: XeCung = { sau: -0.35, truoc: 1.4, nua: 0.3 };
const TAT = ["goc_trai_sau", "goc_phai_sau"]; // cảnh nói về vật che bên ngoài, không vẽ góc khuất thường của gương
/** Người lái ngồi giữa xe hai bánh (ô 0,4 m) – thấy người thì mới coi là nhận ra xe. */
const nguoiLai = (x: Xe, t: number): P[] => {
  const [a, b] = matXeMay(x, t);
  return [
    [a - 0.2, b - 0.2],
    [a + 0.2, b - 0.2],
    [a + 0.2, b + 0.2],
    [a - 0.2, b + 0.2],
  ];
};
type VatThem = Record<string, unknown>;
const vat = (kind: string, x: number, y: number, l: number, w: number, h: number, them: VatThem = {}): VatThem => ({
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
const hop = (v: VatThem): P[] => khoi(v as unknown as Nha);
const them = (sc: SceneJson, ds: VatThem[]) => (sc.objects as unknown as VatThem[]).push(...ds);

/** Trường học phía nam đường phố: tường rào sát trong vỉa hè, cổng có bảng tên rộng `rong` tại `xc`, dãy phòng học phía sau. */
function truong(sc: SceneJson, xc: number, rong: number) {
  const YT = -MEP - 3.15;
  const T = -34;
  const D = 34;
  sc.objects = (sc.objects as unknown as Nha[]).filter((o) => !(o.y < 0 && o.x + o.l / 2 > T && o.x - o.l / 2 < D)) as unknown as SceneJson["objects"];
  const g = rong / 2;
  them(sc, [
    vat("wall", (T + xc - g - 0.5) / 2, YT, r2(xc - g - 0.5 - T), 0.3, 2, { label: "Tường rào trường học" }),
    vat("wall", (D + xc + g + 0.5) / 2, YT, r2(D - xc - g - 0.5), 0.3, 2, { label: "Tường rào trường học" }),
    vat("pole", xc - g - 0.25, YT, 0.5, 0.5, 4, { kieu: "cong_truong", rong, label: "TRƯỜNG HỌC" }),
    vat("pole", xc + g + 0.25, YT, 0.5, 0.5, 4),
    vat("building", 0, -30, 60, 9, 10, { kieu: "truong" }),
  ]);
  // sân trường: nền riêng (không phải mặt đường) để mảng tím không trải kín sân sau tường rào
  (sc.ground as Vung[]).push({ kind: "dirt", z: 0, poly: chuNhat(T, -36, D, -MEP - 3) });
  sc.signs = [
    { code: "W.225", x: -40, y: -MEP - 0.4, facing: 0, label: "Trẻ em" },
    { code: "W.225", x: 40, y: MEP + 0.4, facing: Math.PI, label: "Trẻ em" },
  ];
  return YT;
}

// ───────────────────────── BM052 ─────────────────────────
/**
 * BM052 – giờ tan học, phụ huynh đứng chờ sát lề trước trường. Bạn (xe máy, vừa đón con) ở đầu nhóm; ngay sau xe bạn là mấy phụ huynh và một ô
 * tô dừng đón con. Xe máy khác từ phía sau xi nhan trái lách qua ô tô, đi ngang chỗ bạn ở làn trong.
 * Đừng làm: xi nhan rồi ra luôn, không nhìn sau → đám đông và ô tô che, hai bên chỉ thấy nhau khi còn vài mét.
 * Nên làm: nhường hai mẹ con đang bước ngang trước đầu xe, xi nhan, nhích ra chậm tới chỗ nhìn được phía sau thì dừng, quay đầu nhìn, chờ xe
 * kia qua rồi mới nhập dòng.
 */
export function vaBM052(sc: SceneJson) {
  duongPho(sc, null, undefined, -110, 110);
  truong(sc, 14, 6);
  (sc.markings as Vach[]).push({
    style: "zebra",
    color: "white",
    w: 3,
    pts: [
      [14, -MEP + 0.4],
      [14, MEP - 0.4],
    ],
  } as Vach);
  sc.signs.push(
    { code: "I.423a", x: 11.9, y: -MEP - 0.4, facing: 0, label: "Vị trí người đi bộ sang ngang" },
    { code: "I.423a", x: 16.1, y: MEP + 0.4, facing: Math.PI, label: "Vị trí người đi bộ sang ngang" },
  );
  const XOTO = -13;
  const dam = [vat("crowd", -8.2, -4.85, 3.2, 1.9, 1.7, { label: "Phụ huynh đứng chờ" })]; // sau đuôi xe bạn, dưới lòng đường
  them(sc, [
    ...dam,
    vat("crowd", -11, -7.9, 9, 1.4, 1.7),
    vat("crowd", 5.5, -8, 5, 1.2, 1.7),
    vat("moto_row", -25, -5.0, 9, 1.8, 1.2, { label: "Xe máy chờ đón con" }),
  ]);
  const oto = vat("x", XOTO, -5.0, 4.8, 1.9, 1.75); // ô tô gầm cao: cao hơn mắt người đi xe máy (xe con 1,45 m thì nhìn qua nóc được)
  const che = [...dam.map(hop), hop(oto)];

  const XP = -4.6; // trục sau xe bạn lúc chờ
  const YP = -5.3;
  const YRA = -3.1; // ra tới mép làn trong để tránh xe đỗ phía trước, rồi về làn xe máy
  const dg = duongTrucSau(XP, YP, 0, [...doiLan(YRA - YP, 5), { thang: 5 }, ...doiLan(LAN_XM - YRA, 25), { thang: 200 }]);
  const VH = 8.3; // 30 km/h
  const YL = -2.6;
  const lach = 2 * 30 * Math.sin(Math.acos(1 - (YL - LAN_XM) / 60));
  const X_LACH = -34; // bắt đầu sang trái để qua hàng xe đỗ
  const daiLach = 2 * 30 * Math.acos(1 - (YL - LAN_XM) / 60);
  // xe máy kia: làn xe máy → xi nhan trái qua chỗ xe đỗ → xi nhan phải về làn sau khi qua hẳn cụm xe
  const X_VE = 12;
  const dgH = (x: number) =>
    duongTrucSau(x, LAN_XM, 0, [
      { thang: X_LACH - x },
      ...doiLan(YL - LAN_XM, 30),
      { thang: X_VE - X_LACH - lach },
      ...doiLan(LAN_XM - YL, 30),
      { thang: 300 },
    ]);
  const xnH = (x: number): [number, number, 1 | -1][] => {
    const q1 = X_LACH - x;
    const q2 = q1 + daiLach + (X_VE - X_LACH - lach);
    return [
      [r2(Math.max(0, (q1 - 15) / VH)), r2((q1 + daiLach) / VH), 1],
      [r2((q2 - 12) / VH), r2((q2 + daiLach) / VH), -1],
    ];
  };

  // Đừng làm
  const T1 = 4;
  const TXN = 3;
  const cdS = (tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < T1 ? 0 : huongToi(v, 4.5, 1.8, 3, dt)), 0, 40, tDung);
  const P0 = xe(dg, cdS(), XM);
  const cdH = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : VH), VH, 40, tDung);
  let tot: { x: number; tVa: number; tThay: number; v: number } | null = null;
  for (let x = -75; x <= X_LACH - 5; x += 0.25) {
    const H0 = xe(dgH(x), cdH(Infinity), XM);
    // người đi sau nhận ra khi thấy được người lái (giữa xe, không chỉ mũi xe) VÀ xe đã rời chỗ 0,3 m
    const tThay = timLuc(T1, 15, (t) => cdS().q(t) > 0.3 && nhinThay(matXeMay(H0, t), nguoiLai(P0, t), che), 0.05);
    if (tThay < 0) continue;
    const H = xe(dgH(x), cdH(tThay + PHAN_XA), XM);
    const tVa = timLuc(T1, 15, (t) => chongLan(P0.than(t), H.than(t)), 0.02);
    if (tVa < 0) continue;
    const v = cdH(tThay + PHAN_XA).v(tVa) - cdS().v(tVa) * Math.cos(P0.truc(tVa).h);
    if (diemXe(H, tVa, XM.truoc)[0] > diemXe(P0, tVa, XM.truoc)[0] - 0.2) continue; // xe kia tới từ phía sau
    if (!tot || v > tot.v) tot = { x, tVa, tThay, v };
  }
  if (!tot || tot.v < 1.5) throw new Error("BM052: không tìm được va chạm " + JSON.stringify(tot));
  const { x: xH, tThay } = tot;
  const tVa = r2(tot.tVa + 0.04);
  const Hs = xe(dgH(xH), cdH(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Hs, tVa, XM.truoc);
  const vVa = kmh(tot.v);
  const VB = 1.2;
  // hai mẹ con đi từ cổng trường dọc vỉa hè, xuống lòng đường ngang trước đầu xe bạn để tới xe mình đỗ phía trước
  const DUONG: P[] = [
    [14, -9.6],
    [12, -7.2],
    [-1, -6.8],
    [-1, -5.0],
    [0.2, -4.75],
    [4.6, -4.75],
  ];
  const mocMe = (t0: number): Moc => {
    let t = t0;
    return DUONG.map(([x, y], i) => {
      if (i) t += Math.hypot(x - DUONG[i - 1][0], y - DUONG[i - 1][1]) / VB;
      return [r2(t), x, y];
    });
  };
  const doi = (m: Moc, dx: number, dy: number): Moc => m.map(([t, x, y]) => [t, r2(x + dx), r2(y + dy)]);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const meS = mocMe(0);
  sai.tracks = {
    p: vet(xe(dg, cdS(tVa), XM), sai.duration),
    h: vet(Hs, sai.duration),
    me: vetNguoi(meS, sai.duration, BAC),
    con: vetNguoi(doi(meS, 0.5, -0.1), sai.duration, BAC),
  };
  sai.xiNhan = {
    p: [[TXN, tVa, 1]],
    h: xnH(xH)
      .filter(([a]) => a < tVa)
      .map(([a, b, h]) => [a, Math.min(b, tVa), h]),
  };
  const khuat = timLuc(0, tVa, (t) => t > 1 && !nhinThay(matXeMay(P0, t), Hs.than(t), che) && Hs.truc(t).x > -40, 0.05);
  sai.events = evSai(
    [
      { t: TXN, type: "xi_nhan", by: "p", huong: 1 },
      { t: T1, type: "go", by: "p" },
      { t: r2(tThay), type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: nhường hai mẹ con, xi nhan, nhích ra 1,9 m rồi dừng nhìn, xe kia qua mới đi
  const meD = mocMe(-10);
  const tMeQua = timLuc(0, 40, (t) => viTri(meD, t)[0] > 2.2 && viTri(meD, t)[1] > -5.2);
  const tNhich = r2(tMeQua + 0.4);
  const Q_NHICH = 2.1;
  const T_QUA = tNhich + 4.6; // xe kia ngang qua bạn
  const xHd = r2(-3 - VH * T_QUA - (daiLach - lach));
  const Hd = xe(
    dgH(xHd),
    tichPhan(() => VH, VH, 60),
    XM,
  );
  const tDi = r2(timLuc(tNhich, 60, (t) => diemXe(Hd, t, XM.sau)[0] > 8) + 0.3);
  const cdD = tichPhan(
    (t, q, v, dt) =>
      t < tNhich ? 0 : t < tDi ? (q >= Q_NHICH - 0.01 ? 0 : Math.min(huongToi(v, 0.9, 0.8, 2, dt), kipDung(q, Q_NHICH, 1.2))) : huongToi(v, 5, 1.2, 2, dt),
    0,
    60,
  );
  const Pd = xe(dg, cdD, XM);
  const tDung = r2(timLuc(tNhich + 1, 60, (t) => cdD.v(t) < 0.01));
  const tSeen = r2(timLuc(tDung + 0.2, tDi, (t) => nhinThay(matXeMay(Pd, t), Hd.than(t), che), 0.05));
  if (!(tSeen > 0) || Hd.truc(tSeen).x > Pd.truc(tSeen).x - 6) throw new Error("BM052: nhích ra vẫn không thấy xe sau " + tSeen);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 5);
  const conD = doi(meD, 0.5, -0.1);
  for (let t = 0; t <= dung.duration; t += 0.05) {
    const A = Pd.than(t);
    if ([Hd.than(t), thanNguoi(meD, t), thanNguoi(conD, t), ...che].some((o) => chongLan(A, o))) throw new Error("BM052: Nên làm chạm lúc " + r2(t));
    if ([thanNguoi(meD, t), thanNguoi(conD, t), ...che].some((o) => chongLan(Hd.than(t), o))) throw new Error("BM052: xe kia chạm lúc " + r2(t));
  }
  dung.tracks = { p: vet(Pd, dung.duration), h: vet(Hd, dung.duration), me: vetNguoi(meD, dung.duration, BAC), con: vetNguoi(conD, dung.duration, BAC) };
  dung.xiNhan = { p: [[r2(tNhich - 1.5), r2(tDi + 2), 1]], h: xnH(xHd) };
  dung.events = evSapXep([
    { t: 0.5, type: "wait", by: "p" },
    { t: r2(tNhich - 1.5), type: "xi_nhan", by: "p", huong: 1 },
    { t: tNhich, type: "nhich", by: "p" },
    { t: tDung, type: "nhin", by: "p", huong: 1, den: r2(Math.min(tDung + 1.6, tDi - 0.2)) },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.1 };
  sc.zonesOff = { wrong: TAT, right: TAT };
  sc.actors = [
    { id: "oto", type: "o_to_suv", role: "obstacle", label: "Ô tô dừng đón con", static: [XOTO, -5.0, 0], color: "#868e96" },
    { id: "xe2", type: "xe_may", role: "traffic", label: "Xe của hai mẹ con", static: [5.4, -5.35, 0], color: "#2f9e44" },
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy rời điểm đón)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy từ phía sau", color: "#e8590c" },
    { id: "me", type: "nguoi_di_bo", role: "traffic", label: "Phụ huynh" },
    { id: "con", type: "hoc_sinh", role: "traffic", label: "Học sinh" },
  ];
  sai.story =
    "Giờ tan học, phụ huynh đứng chờ tràn xuống lòng đường. Bạn bật xi nhan rồi ra luôn mà không nhìn phía sau. Đám đông và ô tô dừng sau lưng che mất xe máy đang tới, người đi xe đó cũng không thấy bạn. Hai bên thấy nhau thì đã quá gần.";
  dung.story =
    "Bạn chờ hai mẹ con đi ngang trước đầu xe, bật xi nhan rồi nhích ra thật chậm tới chỗ nhìn được phía sau đám đông thì dừng. Quay đầu nhìn, thấy xe máy đang tới, bạn chờ xe đó qua hẳn mới nhập vào dòng xe.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Đám đông phụ huynh và ô tô dừng đón con che xe máy từ phía sau tới." };
  sc.bounds = [-40, -14, 30, 12];
  sc.camera = { huong: -0.6, diem: [[12, -9]] };
  khungTheoBan(sc);
  return { xH, tThay, tVa, vVa, khuat, tNhich, tDung, tSeen, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM053 ─────────────────────────
/**
 * BM053 – đường qua chợ: lòng đường bê tông 6,6 m hai chiều không kẻ vạch, hai bên là sạp hàng, cổng chào "CHỢ". Xe đẩy hàng dừng bán bên phải
 * đường. Em nhỏ đứng khuất trước xe đẩy, chạy sang với mẹ ở sạp bên kia.
 * Đừng làm: chạy 30 km/h qua sát xe đẩy → em ló ra thì không kịp phanh.
 * Nên làm (Điều 12 khoản 3 điểm e): giảm còn ≈ 8 km/h, đi cách xa xe đẩy, nhìn hai bên xe hàng; em chạy ra thì dừng ngay, em sang hẳn mới đi.
 */
export function vaBM053(sc: SceneJson) {
  const M = 3.3;
  const ground: Vung[] = [{ kind: "concrete", z: 0, poly: chuNhat(-90, -M, 90, M) }, he(chuNhat(-90, -6, 90, -M)), he(chuNhat(-90, M, 90, 6))];
  const nha = [...dayNha(-90, 90, 6, 1), ...dayNha(-90, 90, -6, -1)];
  Object.assign(sc, { ground, markings: [], objects: nha, signs: [], labels: [], terrain: null });
  const MAU = ["#f08c00", "#e64980", "#1c7ed6", "#37b24d", "#fab005", "#0ca678"];
  const XC = 0; // xe đẩy hàng
  const YC = -2.25;
  const xeDay = vat("stall", XC, YC, 1.8, 1, 1.7, { kieu: "xe_day", mau: "#e03131", label: "Xe đẩy hàng" });
  const sap: VatThem[] = [];
  let k = 0;
  for (let x = -58; x <= 58; x += 4.2, k++) {
    sap.push(vat("stall", x, -4.6, 3.2, 1.9, 1.7, { mau: MAU[k % 6] }));
    if (Math.abs(x + 1 - 3) > 2) sap.push(vat("stall", x + 1, 4.6, 3.2, 1.9, 1.7, { mau: MAU[(k + 3) % 6] }));
  }
  them(sc, [
    ...sap,
    xeDay,
    vat("crowd", -13, -3.35, 2.4, 0.6, 1.7),
    vat("crowd", -20, 3.35, 3, 0.6, 1.7),
    vat("crowd", 11, 3.35, 2.4, 0.6, 1.7),
    vat("crowd", 14.5, -3.35, 2.4, 0.6, 1.7),
    vat("pole", -27, M + 0.3, 0.4, 0.4, 5, { kieu: "cong", label: "CHỢ" }),
    vat("pole", -27, -M - 0.3, 0.4, 0.4, 5),
  ]);
  const che = [xeDay, ...sap].map(hop);
  const XE = 1.55; // chỗ em đứng: ngay trước đầu xe đẩy
  const YE = -2.6;
  const YM = 3.9; // sạp bên kia, chỗ mẹ đứng
  const VE = 2.3; // em chạy
  const mocEm = (t0: number): Moc => [
    [t0, XE, YE],
    [r2(t0 + (YM - 0.6 - YE) / VE), XE + 0.4, YM - 0.6],
  ];
  const X0 = -44;

  // Đừng làm
  const YS = -0.95;
  const VS = 8.3;
  const dgS = duongTrucSau(X0, YS, 0, [{ thang: 300 }]);
  const cdS = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : VS), VS, 40, tDung);
  let tot: { t0: number; tVa: number; tThay: number; v: number } | null = null;
  for (let t0 = 3; t0 <= 6; t0 += 0.02) {
    const mk = mocEm(t0);
    const S0 = xe(dgS, cdS(Infinity), XM);
    const tThay = timLuc(0, 10, (t) => nhinThay(matXeMay(S0, t), thanNguoi(mk, t, 0.2), che), 0.02);
    if (tThay < t0) continue;
    const S = xe(dgS, cdS(tThay + PHAN_XA), XM);
    const tVa = timLuc(t0, 10, (t) => chongLan(S.than(t), thanNguoi(mk, t, 0.2)));
    if (tVa < 0) continue;
    const muiTruoc = Math.abs(diemXe(S, tVa, XM.truoc)[0] - XE) < 0.5; // chạm bằng đầu xe
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (!muiTruoc) continue;
    if (!tot || tThay < tot.tThay - 1e-6 || v < tot.v) tot = { t0, tVa, tThay, v };
  }
  if (!tot) throw new Error("BM053: không tìm được va chạm");
  const { t0, tThay } = tot;
  const tVa = r2(tot.tVa + 0.03);
  const mk = mocEm(t0);
  const cham = viTri(mk, tVa);
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tot.tVa));
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(xe(dgS, cdS(tThay + PHAN_XA, tVa), XM), sai.duration), h: vetNguoi(catMoc(mk, tVa), sai.duration, BAC) };
  sai.xiNhan = {};
  sai.events = evSai(
    [
      { t: r2(t0), type: "go", by: "h" },
      { t: r2(tThay), type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: giảm tốc từ cổng chợ, đi giữa đường cách xe đẩy ≈ 1 m
  const YD = -0.4;
  const X0D = -26;
  const VC = 2.2; // 8 km/h
  const qCham = 10; // tới đây đã chậm hẳn
  const dgD = duongTrucSau(X0D, YS, 0, [{ thang: 3 }, ...doiLan(YD - YS, 20), { thang: 300 }]);
  const vNen = (q: number) => (q > qCham ? VC : Math.min(6, Math.sqrt(VC * VC + 2 * 1.4 * (qCham - q))));
  const nen = tichPhan((_t, q, v, dt) => huongToi(v, vNen(q), 1, 2.5, dt), 6, 60);
  const N0 = xe(dgD, nen, XM);
  // em chạy ra khi mũi xe còn cách ngang xe đẩy 1,2 m
  const tEm = r2(timLuc(0, 60, (t) => diemXe(N0, t, XM.truoc)[0] > XC - 2.4));
  const mkD = mocEm(tEm);
  const tThayD = r2(timLuc(tEm, 60, (t) => nhinThay(matXeMay(N0, t), thanNguoi(mkD, t, 0.2), che), 0.02));
  const tDi = r2(mkD[1][0] + 1);
  const cdD = tichPhan(
    (t, q, v, dt) => (t < tThayD + PHAN_XA ? huongToi(v, vNen(q), 1, 2.5, dt) : t < tDi ? Math.max(0, v - 4 * dt) : huongToi(v, 2.5, 0.8, 2, dt)),
    6,
    60,
  );
  const Pd = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 5);
  for (let t = 0; t <= dung.duration; t += 0.05)
    if ([thanNguoi(mkD, t, 0.2), hop(xeDay)].some((o) => chongLan(Pd.than(t), o))) throw new Error("BM053: Nên làm chạm lúc " + r2(t));
  dung.tracks = { p: vet(Pd, dung.duration), h: vetNguoi(mkD, dung.duration, BAC) };
  dung.xiNhan = {};
  dung.events = evSapXep([
    { t: 0.5, type: "brake", by: "p" },
    { t: r2(timLuc(0, 40, (t) => nen.q(t) > qCham)), type: "nhin_hai_ben", by: "p", den: r2(timLuc(0, 40, (t) => nen.q(t) > qCham) + 2) },
    { t: tEm, type: "go", by: "h" },
    { t: tThayD, type: "seen", by: "p", target: "h" },
    { t: r2(timLuc(tThayD + PHAN_XA, 60, (t) => cdD.v(t) < 0.01)), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.05 };
  sc.zonesOff = { wrong: TAT, right: TAT };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy qua chợ)" },
    { id: "h", type: "tre_em", role: "hazard", label: "Em nhỏ" },
    { id: "me", type: "nguoi_di_bo", role: "traffic", label: "Mẹ của em", static: [XE + 0.6, YM, NAM] },
    { id: "ban", type: "nguoi_di_bo", role: "obstacle", label: "Người bán hàng", static: [XC - 0.6, YC - 0.85, BAC] },
  ];
  sai.story =
    "Bạn chạy ≈ 30 km/h qua chợ, đi sát xe đẩy hàng. Em nhỏ đứng khuất ngay trước xe đẩy bỗng chạy sang với mẹ. Xe đẩy cao hơn em nên bạn không hề thấy em, tới lúc em ló ra thì phanh không kịp.";
  dung.story =
    "Vào chợ, bạn giảm còn ≈ 8 km/h, đi cách xa xe đẩy hàng và nhìn cả hai bên. Em nhỏ chạy ra từ sau xe đẩy, bạn dừng lại kịp, chờ em sang hẳn với mẹ rồi mới đi tiếp.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Em nhỏ chạy ra từ sau xe đẩy hàng, xe đẩy cao hơn em nên che kín." };
  sc.bounds = [-30, -7, 16, 7];
  sc.camera = { huong: 0.25, canCanh: { wrong: 2.2, right: 2 } };
  khungTheoBan(sc);
  return { t0, tThay, tVa, vVa, tEm, tThayD, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM055 ─────────────────────────
/**
 * BM055 – cổng bãi giữ xe của trường mở ra đường phố. Hai ô tô đỗ sát lề bên trái cổng. Bạn đạp xe từ bãi ra, rẽ phải vào làn xe máy. Xe máy trên
 * đường chính xi nhan trái đi qua hàng ô tô đỗ rồi thẳng.
 * Đừng làm: đạp thẳng ra không dừng, vòng rộng → ô tô đỗ che hai bên, thấy nhau quá muộn.
 * Nên làm (Điều 22 khoản 1; Điều 12 khoản 3): dừng ở mép vỉa hè, nhích đầu xe tới ngang mép ngoài ô tô đỗ, nhìn hai phía, nhường xe máy qua rồi mới ra.
 */
export function vaBM055(sc: SceneJson) {
  duongPho(sc, null, undefined, -110, 110);
  const YT = truong(sc, 0, 5);
  // lối ra xe đạp: từ bãi giữ xe trong sân, qua cổng, cắt ngang vỉa hè
  sc.ground = (sc.ground as Vung[]).flatMap((g) =>
    g.kind === "dirt"
      ? [
          { ...g, poly: chuNhat(-34, -36, -2.5, -MEP - 3) },
          { ...g, poly: chuNhat(2.5, -36, 34, -MEP - 3) },
          { ...g, kind: "concrete", poly: chuNhat(-2.5, -36, 2.5, -MEP - 3) },
        ]
      : [g],
  );
  sc.ground = (sc.ground as Vung[]).flatMap((g) =>
    g.kind === "sidewalk" && g.poly.every((p) => p[1] < 0)
      ? [he(chuNhat(-110, -MEP - 3, -2.5, -MEP)), he(chuNhat(2.5, -MEP - 3, 110, -MEP)), { kind: "concrete", z: 0, poly: chuNhat(-2.5, -MEP - 3, 2.5, -MEP) }]
      : [g],
  );
  sc.markings = (sc.markings as Vach[]).flatMap((m) =>
    m.pts.every((p) => p[1] < -MEP + 0.4)
      ? [
          { ...m, pts: [m.pts[0], [-3, m.pts[0][1]] as P] },
          { ...m, pts: [[3, m.pts[0][1]] as P, m.pts[m.pts.length - 1]] },
        ]
      : [m],
  );
  them(sc, [
    vat("moto_row", -9, YT - 3, 11, 1.8, 1.2, { kieu: "xe_dap", label: "Bãi giữ xe" }),
    vat("moto_row", 9, YT - 3, 11, 1.8, 1.2, { kieu: "xe_dap" }),
    vat("crowd", 7.5, -8, 3, 1.2, 1.7),
  ]);
  // xe van + ô tô gầm cao: cao hơn mắt người đạp xe 1,5 m (xe con 1,45 m thì nhìn qua nóc được)
  const oto = [vat("x", -8, -5.0, 5.3, 1.95, 2.2), vat("x", -14.1, -5.0, 4.8, 1.9, 1.75)];
  const tuong = (sc.objects as unknown as VatThem[]).filter((o) => o.kind === "wall").map(hop);
  const che = [...oto.map(hop), ...tuong];

  const XB = 0.4;
  const Y0 = -22;
  const RS = 4; // rẽ rộng
  const RD = 2.2; // rẽ gọn sát lề
  const duongRa = (R: number, yLan: number) => duongTrucSau(XB, Y0, BAC, [{ thang: yLan - R - Y0 }, { cung: R, goc: BAC, phai: true }, { thang: 200 }]);
  const dgS = duongRa(RS, -3.2);
  const VS = 4;
  const S0 = xe(
    dgS,
    tichPhan((_t, _q, v, dt) => huongToi(v, VS, 1, 1, dt), 2.5, 40),
    XD,
  );
  const VH = 8.3;
  const YL = -2.75;
  const lach = 2 * 30 * Math.sin(Math.acos(1 - (YL - LAN_XM) / 60));
  const daiLach = 2 * 30 * Math.acos(1 - (YL - LAN_XM) / 60);
  const X_LACH = -34;
  const dgH = (x: number) =>
    duongTrucSau(x, LAN_XM, 0, [{ thang: X_LACH - x }, ...doiLan(YL - LAN_XM, 30), { thang: 45 }, ...doiLan(LAN_XM - YL, 30), { thang: 300 }]);
  const xnH = (x: number): [number, number, 1 | -1][] => {
    const q1 = X_LACH - x;
    const q2 = q1 + daiLach + 45;
    return [
      [r2(Math.max(0, (q1 - 16) / VH)), r2((q1 + daiLach) / VH), 1],
      [r2((q2 - 14) / VH), r2((q2 + daiLach) / VH), -1],
    ];
  };
  const cdS = (tDung = Infinity) => tichPhan((_t, _q, v, dt) => huongToi(v, VS, 1, 1, dt), 2.5, 40, tDung);
  const cdH = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : VH), VH, 40, tDung);
  let tot: { x: number; tVa: number; tThay: number; v: number } | null = null;
  for (let x = -85; x <= X_LACH; x += 0.25) {
    const H0 = xe(dgH(x), cdH(Infinity), XM);
    // xe máy phanh khi thấy xe đạp đã ló ra khỏi mép vỉa hè
    const tThay = timLuc(0.5, 12, (t) => diemXe(S0, t, XD.truoc)[1] > -MEP - 0.4 && nhinThay(matXeMay(H0, t), S0.than(t), che), 0.05);
    if (tThay < 0) continue;
    const H = xe(dgH(x), cdH(tThay + PHAN_XA), XM);
    const tVa = timLuc(0.5, 12, (t) => chongLan(S0.than(t), H.than(t)), 0.02);
    if (tVa < 0 || S0.truc(tVa).x > 3) continue;
    const v = cdH(tThay + PHAN_XA).v(tVa);
    if (diemXe(H, tVa, XM.truoc)[0] > S0.truc(tVa).x + 0.8) continue; // đầu xe máy chạm xe đạp
    if (!tot || Math.abs(v - 5) < Math.abs(tot.v - 5)) tot = { x, tVa, tThay, v };
  }
  if (!tot) throw new Error("BM055: không tìm được va chạm");
  const { x: xH, tThay } = tot;
  const tVa = r2(tot.tVa + 0.04);
  const vVa = kmh(tot.v);
  const Hs = xe(dgH(xH), cdH(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Hs, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(xe(dgS, cdS(tVa), XD), sai.duration), h: vet(Hs, sai.duration) };
  sai.xiNhan = {
    h: xnH(xH)
      .filter(([a]) => a < tVa)
      .map(([a, b, h]) => [a, Math.min(b, tVa), h]),
  };
  const tPThay = timLuc(0, tVa, (t) => nhinThay(matXeMay(S0, t), Hs.than(t), che), 0.05);
  sai.events = evSai(
    [
      { t: r2(tThay), type: "seen", by: "h", target: "p" },
      ...(tPThay > 0 ? [{ t: r2(tPThay), type: "seen", by: "p", target: "h" }] : []),
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: dừng 1 ở mép vỉa hè, nhích tới ngang mép ngoài ô tô đỗ (y ≈ −4,2), nhường xe máy rồi rẽ gọn vào làn xe máy
  const YLAN = -4.4;
  const dgD = duongRa(RD, YLAN);
  const q1 = -MEP - 0.1 - XD.truoc - Y0;
  const q2 = -4.25 - XD.truoc - Y0;
  const T_NHIN1 = 1.5;
  const c1 = tichPhan((_t, q, v, dt) => (q >= q1 - 0.01 ? 0 : Math.min(huongToi(v, 2.8, 1, 2, dt), kipDung(q, q1, 1.2))), 2.5, 40);
  const tD1 = r2(timLuc(0, 40, (t) => c1.v(t) < 0.01));
  const tNhich = r2(tD1 + T_NHIN1);
  const T_QUA = tNhich + 5; // xe máy ngang qua đầu xe đạp
  const xHd = r2(XB - VH * T_QUA - (daiLach - lach));
  const Hd = xe(
    dgH(xHd),
    tichPhan(() => VH, VH, 60),
    XM,
  );
  const tDi = r2(timLuc(tNhich, 60, (t) => diemXe(Hd, t, XM.sau)[0] > 9) + 0.3);
  const cdD = tichPhan(
    (t, q, v, dt) => {
      if (t < tNhich) return q >= q1 - 0.01 ? 0 : Math.min(huongToi(v, 2.8, 1, 2, dt), kipDung(q, q1, 1.2));
      if (t < tDi) return q >= q2 - 0.01 ? 0 : Math.min(huongToi(v, 0.8, 0.6, 2, dt), kipDung(q, q2, 1));
      return huongToi(v, 3.2, 0.8, 1, dt);
    },
    2.5,
    60,
  );
  const Pd = xe(dgD, cdD, XD);
  const tD2 = r2(timLuc(tNhich + 1, 60, (t) => cdD.v(t) < 0.01));
  const tSeen = r2(timLuc(tNhich, tDi, (t) => nhinThay(matXeMay(Pd, t), Hd.than(t), che), 0.05));
  if (!(tSeen > 0) || Hd.truc(tSeen).x > -10) throw new Error("BM055: nhích ra vẫn thấy muộn " + tSeen);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 5.5);
  for (let t = 0; t <= dung.duration; t += 0.05) {
    if ([Hd.than(t), ...che].some((o) => chongLan(Pd.than(t), o))) throw new Error("BM055: Nên làm chạm lúc " + r2(t));
    if (oto.map(hop).some((o) => chongLan(Hd.than(t), o))) throw new Error("BM055: xe máy chạm ô tô đỗ lúc " + r2(t));
  }
  dung.tracks = { p: vet(Pd, dung.duration), h: vet(Hd, dung.duration) };
  dung.xiNhan = { h: xnH(xHd) };
  dung.events = evSapXep([
    { t: tD1, type: "wait", by: "p" },
    { t: tNhich, type: "nhich", by: "p" },
    { t: tD2, type: "nhin_hai_ben", by: "p", den: r2(Math.min(tD2 + 2.4, tDi - 0.2)) },
    { t: r2(Math.max(tSeen, tD2 + 0.4)), type: "seen", by: "p", target: "h" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.1 };
  sc.zonesOff = { wrong: TAT, right: TAT };
  sc.actors = [
    ...oto.map((o, i) => ({
      id: "oto" + i,
      type: ["xe_van", "o_to_suv"][i],
      role: "obstacle",
      label: "Ô tô đỗ sát lề",
      static: [o.x as number, o.y as number, 0],
      color: ["#868e96", "#e9ecef"][i],
    })),
    { id: "p", type: "xe_dap", role: "player", label: "Bạn (học sinh đạp xe)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy trên đường chính", color: "#e8590c" },
  ];
  sai.story =
    "Tan học, bạn đạp xe từ bãi giữ xe ra đường mà không dừng lại. Hàng ô tô đỗ sát lề che kín phía bên trái: bạn không thấy xe máy đang tới, người đi xe máy cũng không thấy bạn. Bạn vừa ló ra thì hai xe đã sát nhau.";
  dung.story =
    "Tới mép vỉa hè bạn dừng lại. Hàng ô tô đỗ còn che bên trái nên bạn nhích đầu xe từ từ tới chỗ nhìn rõ cả hai phía, thấy xe máy đang tới thì nhường. Xe máy qua hẳn, bạn mới ra đường và rẽ sát lề bên phải.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Ô tô đỗ sát lề che hai phía, xe đạp ra khỏi cổng bãi xe đúng lúc xe máy tới." };
  sc.bounds = [-36, -19, 26, 10];
  sc.camera = { huong: -0.75, canCanh: { wrong: 1.5, right: 3 } };
  khungTheoBan(sc);
  return { xH, tThay, tVa, vVa, tD1, tNhich, tD2, tSeen, tDi, dur: [sai.duration, dung.duration] };
}
