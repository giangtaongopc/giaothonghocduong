// Bản vá nhóm 10 "Cấu tạo phương tiện và trang bị" (23/12/2026). Dựng lại BM046, BM048, BM049, BM050 theo lời kể ngân hàng bằng hình
// học (cách làm nhóm 5–9): xe đi theo đường trục sau, phản xạ 0,75 s rồi mới phanh, va chạm tìm bằng chồng lấn thân xe.
// Thứ che tầm nhìn nằm NGAY TRÊN XE CỦA BẠN (`trangBi` của actor): cột A, hành lý, gương lệch, hàng cồng kềnh. Khắc phục xong
// (xếp gọn, chỉnh gương) thì vùng khuất riêng của trang bị mất từ lúc đó (`den` của vùng).
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – Điều 12 khoản 3 điểm a, c: quan sát, giảm tốc độ hoặc dừng lại nơi có vạch người đi bộ; khi chuyển hướng hoặc tầm nhìn bị hạn chế;
//  – Điều 13 khoản 2: chuyển làn phải có tín hiệu báo trước, quan sát bảo đảm khoảng cách an toàn;
//  – Điều 15 khoản 3: khi chuyển hướng phải nhường đường cho người đi bộ, xe thô sơ, xe đi ngược chiều …;
//  – Điều 16 khoản 1: lùi xe phải quan sát hai bên và phía sau xe, có tín hiệu lùi và chỉ lùi khi bảo đảm an toàn;
//  – Điều 33 khoản 3 điểm đ, khoản 5: xe mô tô, xe gắn máy không chở vật cồng kềnh; hàng không vượt quá giá đèo hàng mỗi bên 0,3 m, phía
//    sau 0,5 m, cao không quá 2 m tính từ mặt đường.
// Vị trí / bề rộng cột A, kích thước hành lý, kiện hàng, góc gương lệch, tốc độ, gia tốc là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { MAT_LAI, muot, NGHIENG, tiaCotA, vungCotA } from "../../src/diemMu/scene/cotA.ts";
import { chongLan, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson, type Track } from "./chung.ts";
import { chuNhat, dayNha, doanX, he, kmh, nhua, timLuc, vach, type Nha, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, evSai, evSapXep, huongToi, khoi, kipDung, NAM, nhinThay, OTO, PHAN_XA, SUV, tichPhan, vet, xe, XM, type Xe } from "./nhom5.ts";
import { catMoc, duongPho, LAN_OTO, LAN_XM, MEP, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { ngaTu } from "./nhom7.ts";
import { khungTheoBan } from "./nhom9.ts";

const RAD = Math.PI / 180;
/** Xe đạp dài 1,75 m, rộng 0,6 m (vocab). */
const XD: XeCung = { sau: -0.35, truoc: 1.4, nua: 0.3 };
/** Xe máy chở kiện hàng rộng 1,4 m. */
const XM_HANG: XeCung = { ...XM, nua: 0.7 };
type VungKhuat = { name: string; label: string; hmax: number; poly: P[]; den?: Record<string, number>; tu?: Record<string, number> };
type ActorDu = SceneJson["actors"][number] & { extraZones?: VungKhuat[]; trangBi?: { loai: string; xong?: Record<string, number> } };
const chamNhau = (a: Xe, b: Xe, het: number) => timLuc(0, het, (t) => chongLan(a.than(t), b.than(t)), 0.05) >= 0;

// ───────────────────────── BM046 ─────────────────────────
/** Vùng khuất sau cột A khi nghiêng phần k, làm tròn cm. */
const nemCotA = (k: number): P[] => vungCotA(k).map(([x, y]) => [r2(x), r2(y)]);

/**
 * BM046 – ngã tư không đèn, mỗi chiều làn ô tô 3,5 m + làn xe máy 2,5 m; nhánh bắc có vạch người đi bộ + biển I.423a. Bạn lái ô tô
 * con rẽ trái vào nhánh bắc (≈ 11 km/h), đường không có xe khác – cảnh chỉ nói về cột A. Người đi bộ từ vỉa hè tây sang đông: tốc độ người
 * và xe khớp nhau (tan góc = tốc độ người / tốc độ xe) nên người đứng yên sau cột A trái cho tới lúc chạm – đúng lời kể ngân hàng.
 * Nên làm (Điều 15 khoản 3, Điều 12 khoản 3 điểm a): vừa rẽ vừa nghiêng người nhìn hai phía cột A, thấy người thì dừng trước vạch, người
 * qua hẳn mới đi.
 */
export function vaBM046(sc: SceneJson) {
  ngaTu(sc, { hm: MEP, hn: MEP, rc: 6, nam: true, bac: true, lanNgang: [3.5], lanChinh: [3.5], dai: 140 });
  const YZ = 18; // tâm vạch người đi bộ (rộng 3 m)
  // vạch dọc của nhánh bắc bắt đầu sau vạch người đi bộ
  sc.markings = (sc.markings as Vach[])
    .map((m) => (m.pts.every((p) => p[1] > 5 && Math.abs(p[0]) < 7) ? { ...m, pts: m.pts.map(([x, y]) => [x, Math.max(y, YZ + 2.2)] as P) } : m))
    .filter((m) => m.pts.length > 1 && Math.hypot(m.pts[0][0] - m.pts[m.pts.length - 1][0], m.pts[0][1] - m.pts[m.pts.length - 1][1]) > 0.2);
  sc.markings.push({
    style: "zebra",
    color: "white",
    w: 3,
    pts: [
      [-MEP + 0.4, YZ],
      [MEP - 0.4, YZ],
    ],
  } as Vach);
  sc.signs = [
    { code: "I.423a", x: MEP + 0.5, y: YZ - 2, facing: BAC, label: "Vị trí người đi bộ sang ngang" },
    { code: "I.423a", x: -MEP - 0.5, y: YZ + 2, facing: NAM, label: "Vị trí người đi bộ sang ngang" },
  ];
  const X0 = -30;
  const R = 7;
  const VR = 3; // rẽ 11 km/h
  const VN = 1.5;
  const XRA = 1.75;
  const xa = XRA - R;
  const qCung = xa - X0;
  const dg = duongTrucSau(X0, LAN_OTO, 0, [{ thang: qCung }, { cung: R, goc: BAC }, { thang: 80 }]);
  const cdS = (tDung = Infinity) => tichPhan((_t, q, v, dt) => huongToi(v, q > qCung - 12 ? VR : 8, 1.5, 2.5, dt), 8, 40, tDung);
  const C0 = xe(dg, cdS(), OTO);
  const tVach = timLuc(0, 40, (t) => diemXe(C0, t, OTO.truoc)[1] >= YZ - 0.25);
  const giua = (OTO.sau + OTO.truoc) / 2;
  const mat = (x: Xe, t: number) => diemXe(x, t, giua + MAT_LAI[0], MAT_LAI[1]);
  const gocNhin = (x: Xe, m: Moc, t: number) => {
    const [ex, ey] = mat(x, t);
    const [px, py] = viTri(m, t);
    return (Math.atan2(py - ey, px - ex) - x.truc(t).h) / RAD;
  };
  const gocThang = tiaCotA(0).goc;
  const sauCot = (g: number) => g >= gocThang[0] / RAD && g <= gocThang[1] / RAD;
  // người bước xuống lòng đường sao cho chạm góc trái đầu xe; chọn lúc bị cột A che lâu nhất
  const mocDi = (t0: number): Moc => [
    [t0, -MEP - 0.6, YZ],
    [t0 + (2 * MEP + 2.4) / VN, MEP + 1.8, YZ],
  ];
  let tot: { t0: number; tVa: number; che: number } | null = null;
  for (let d = -1; d <= 1; d += 0.02) {
    const t0 = tVach + d - (MEP + 0.6 + 0.7) / VN;
    const mk = mocDi(t0);
    const tVa = timLuc(t0, 40, (t) => chongLan(C0.than(t), thanNguoi(mk, t)));
    if (tVa < 0) continue;
    // đầu xe vừa tới người (không phải người đi vào hông xe)
    if (diemXe(C0, tVa, OTO.truoc)[1] > YZ + 0.3) continue;
    let che = 0;
    for (let t = tVa - 0.3; t > t0 && sauCot(gocNhin(C0, mk, t)); t -= 0.02) che += 0.02;
    if (!tot || che > tot.che) tot = { t0, tVa, che };
  }
  if (!tot || tot.che < 2.4) throw new Error("BM046: cột A không che đủ lâu " + JSON.stringify(tot));
  const { tVa } = tot;
  const t0 = r2(tot.t0);
  const mk = mocDi(t0);
  const tXn = r2(
    Math.max(
      0.3,
      timLuc(0, 40, (t) => C0.truc(t).x >= xa - 24),
    ),
  );
  // lúc cả thân người đã nằm sau cột A (đang rẽ)
  const tRe0 = timLuc(0, 40, (t) => C0.truc(t).h > 3 * RAD);
  const tKhuat = r2(timLuc(t0, 40, (t) => C0.truc(t).h > 45 * RAD && gocNhin(C0, mk, t) <= gocThang[1] / RAD));
  // cột chỉ che 6°: tới gần thì thân người (0,45 m) rộng hơn phần bị che, ló ra – nhưng còn quá gần, chưa kịp phản xạ
  const tLo = r2(
    timLuc(tKhuat + 0.5, 40, (t) => {
      const [ex, ey] = mat(C0, t);
      const [px, py] = viTri(mk, t);
      const nua = Math.atan2(0.225, Math.hypot(px - ex, py - ey)) / RAD;
      const g = gocNhin(C0, mk, t);
      return g + nua > gocThang[1] / RAD + nua * 0.6 || g - nua < gocThang[0] / RAD - nua * 0.6;
    }),
  );
  if (tVa - tLo > PHAN_XA || tLo - tKhuat < 1.5) throw new Error("BM046: khuất " + tKhuat + " → " + tLo + ", va " + tVa);
  const tBatRe = r2(tRe0);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Cs = xe(dg, cdS(tVa), OTO);
  const cham = viTri(mk, tVa);
  const vVa = kmh(cdS().v(tVa));
  sai.tracks = { p: vet(Cs, sai.duration), h: vetNguoi(catMoc(mk, tVa), sai.duration, 0) };
  sai.xiNhan = { p: [[tXn, tVa, 1]] };
  sai.events = evSai(
    [
      { t: tXn, type: "xi_nhan", by: "p", huong: 1 },
      { t: t0, type: "go", by: "h" },
      { t: tKhuat, type: "khuat_cot", by: "h" },
      { t: tLo, type: "seen", by: "p", target: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: vừa rẽ vừa nghiêng người nhìn quanh cột A, thấy người → dừng trước vạch 1,2 m; người qua khỏi bên phải đầu xe 1 m mới đi
  // người lọt vào sau cột A 0,7 s thì bạn nghiêng người nhìn quanh cột
  const tNhin = r2(tKhuat + 0.7);
  const qDung = qCung + R * BAC + (YZ - 1.5 - 1.2 - OTO.truoc - (LAN_OTO + R));
  const tQua = timLuc(t0, 60, (t) => viTri(mk, t)[0] > XRA + OTO.nua + 1.2);
  const tDi = r2(tQua + 0.5);
  const cdD = tichPhan(
    (t, q, v, dt) => {
      if (t < tDi) return q >= qDung - 0.02 ? 0 : Math.min(huongToi(v, q > qCung - 12 ? VR : 8, 1.5, 2.5, dt), kipDung(q, qDung, 1.8));
      return huongToi(v, 5.5, 1.5, 2, dt);
    },
    8,
    60,
  );
  const Cd = xe(dg, cdD, OTO);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 5);
  for (let t = 0; t <= dung.duration; t += 0.05) if (chongLan(Cd.than(t), thanNguoi(mk, t))) throw new Error("BM046: Nên làm chạm nhau");
  // nghiêng xong (0,5 s) thì người đi bộ phải lọt ra khỏi vùng khuất mới của cột A cho tới lúc xe đi tiếp
  const {
    mat: e,
    goc: [a, b],
  } = tiaCotA(1);
  for (let t = tNhin + NGHIENG.ra; t <= tDi; t += 0.05) {
    const [ex, ey] = diemXe(Cd, t, giua + e[0], e[1]);
    const [px, py] = viTri(mk, t);
    const g = Math.atan2(py - ey, px - ex) - Cd.truc(t).h;
    if (g > a - 2 * RAD && g < b + 2 * RAD) throw new Error("BM046: nghiêng người rồi vẫn không thấy người đi bộ lúc " + r2(t));
  }
  dung.tracks = { p: vet(Cd, dung.duration), h: vetNguoi(mk, dung.duration, 0) };
  dung.xiNhan = { p: [[tXn, r2(tDi + 1), 1]] };
  const tDungD = r2(timLuc(tNhin, 40, (t) => cdD.v(t) < 0.01));
  dung.events = evSapXep([
    { t: tXn, type: "xi_nhan", by: "p", huong: 1 },
    { t: t0, type: "go", by: "h" },
    { t: tKhuat, type: "khuat_cot", by: "h" },
    { t: tNhin, type: "nhin", by: "p", huong: 1, den: tDi },
    { t: r2(tNhin + NGHIENG.ra), type: "seen", by: "p", target: "h" },
    { t: tDungD, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.5 };
  // cảnh này chỉ nói về cột A: không vẽ vùng gương / trước mũi / sau đuôi xe
  const TAT = ["sau_thap", "truoc_thap", "goc_trai_sau", "goc_phai_sau"];
  sc.zonesOff = { wrong: TAT, right: TAT };
  // Nên làm: vùng khuất dịch theo mắt – nghiêng ra trong 0,5 s, ngồi lại trong 0,8 s sau khi đi tiếp (khớp tuTheMat)
  const N = 6;
  const KHONG = 999;
  const cot = { name: "cot_a_trai", label: "Bị cột A che", hmax: 9 };
  const vung: VungKhuat[] = [{ ...cot, poly: nemCotA(0), tu: { wrong: tBatRe, right: tBatRe }, den: { right: tNhin } }];
  for (let i = 0; i < N; i++)
    vung.push({
      ...cot,
      poly: nemCotA(muot((i + 0.5) / N)),
      tu: { wrong: KHONG, right: r2(tNhin + (NGHIENG.ra * i) / N) },
      den: { right: r2(tNhin + (NGHIENG.ra * (i + 1)) / N) },
    });
  vung.push({ ...cot, poly: nemCotA(1), tu: { wrong: KHONG, right: r2(tNhin + NGHIENG.ra) }, den: { right: tDi } });
  for (let i = 0; i < N; i++)
    vung.push({
      ...cot,
      poly: nemCotA(1 - muot((i + 0.5) / N)),
      tu: { wrong: KHONG, right: r2(tDi + (NGHIENG.ve * i) / N) },
      den: { right: r2(tDi + (NGHIENG.ve * (i + 1)) / N) },
    });
  vung.push({ ...cot, poly: nemCotA(0), tu: { wrong: KHONG, right: r2(tDi + NGHIENG.ve) } });
  sc.actors = [
    {
      id: "p",
      type: "o_to_con",
      role: "player",
      label: "Bạn (ô tô rẽ trái)",
      trangBi: { loai: "cot_a" },
      extraZones: vung,
    },
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Người đi bộ" },
  ] as ActorDu[];
  sai.story =
    "Bạn rẽ trái, mắt chỉ nhìn thẳng theo hướng đầu xe. Cột A – thanh đứng giữa kính trước và kính cửa – che đúng người đang đi trên vạch. Xe và người tiến cùng nhịp nên người nằm mãi sau cột A, bạn không hề thấy. Tới sát người mới ló ra khỏi cột thì đã không còn kịp phanh.";
  dung.story =
    "Vừa rẽ chậm, bạn vừa nghiêng người nhìn cả hai phía cột A nên thấy người đang sang đường. Bạn dừng trước vạch, chờ người đi qua hẳn đầu xe rồi mới đi tiếp.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Cột A trái che người đi bộ trên vạch suốt lúc ô tô rẽ." };
  sc.camera = null;
  khungTheoBan(sc);
  return { tVa, tKhuat, tLo, che: tot.che, t0, tNhin, tDungD, tDi, vVa, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM048 ─────────────────────────
/**
 * BM048 – bãi đỗ xe của trạm dừng nghỉ (góp ý chủ dự án 23/12): nhà hàng phía bắc, lối đi chung 7 m, một dãy ô đỗ vuông góc 2,6 × 5,2 m phía
 * nam, cổng vào từ quốc lộ ở phía tây. Bạn lái ô tô gầm cao chở vali đi chơi xa, vừa vào bãi: chạy quá ô trống, dừng rồi LÙI VÀO ô. Người đi
 * bộ từ nhà hàng ra, vòng sau đuôi xe bạn để tới xe mình ở ô bên cạnh.
 * Đừng làm: vali chất kín kính sau, chỉ liếc gương giữa rồi lùi. Nên làm (Điều 16 khoản 1): vali đã xếp thấp hơn mép kính từ trước chuyến
 * đi, nhìn đủ các gương và kính sau, lùi chậm, thấy người thì dừng nhường rồi mới lùi tiếp vào ô.
 * Vùng khuất: dải ngay sau đuôi xe. Hai gương ngoài (nhô ≈ 0,1 m khỏi thân xe) nhìn dọc hông xe nên chỉ thấy phía ngoài đường nối gương – góc
 * đuôi xe; phần giữa hai đường đó chỉ thấy được qua kính sau, vali che kính thì mất.
 */
export function vaBM048(sc: SceneJson) {
  const LOI = 3.5;
  const O = 8.7; // hết ô đỗ
  const RONG = 2.6;
  const TAY = -24; // mép tây của bãi
  const DONG = 24;
  const ground: Vung[] = [
    // cỏ bao quanh bãi (chừa quốc lộ + bãi, không chồng lên mặt đường)
    { kind: "grass", z: 0, poly: chuNhat(-70, -45, -38, 45) },
    { kind: "grass", z: 0, poly: chuNhat(-28, LOI, TAY, 45) },
    { kind: "grass", z: 0, poly: chuNhat(-28, -45, TAY, -LOI) },
    { kind: "grass", z: 0, poly: chuNhat(TAY, 16, DONG, 45) },
    { kind: "grass", z: 0, poly: chuNhat(TAY, -45, DONG, -O - 1.5) },
    { kind: "grass", z: 0, poly: chuNhat(DONG, -45, 60, 45) },
    { kind: "parking", z: 0, poly: chuNhat(TAY, -O, -6.5 * RONG, -LOI) },
    { kind: "parking", z: 0, poly: chuNhat(6.5 * RONG, -O, DONG, -LOI) },
    nhua(chuNhat(-38, -45, -28, 45)), // quốc lộ ngoài cổng
    nhua(chuNhat(-28, -LOI, DONG, LOI)),
    { kind: "parking", z: 0, poly: chuNhat(-6.5 * RONG, -O, 6.5 * RONG, -LOI) },
    he(chuNhat(TAY, -O - 1.5, DONG, -O)),
    he(chuNhat(TAY, LOI, DONG, 16)),
  ];
  const doc = (x: number, y0: number, y1: number, style: "solid" | "dashed", color: "white" | "yellow", w: number) =>
    vach(
      style,
      color,
      [
        [r2(x), y0],
        [r2(x), y1],
      ],
      w,
    );
  // trong bãi chỉ có vạch chia ô đỗ, lối đi không kẻ tim
  const markings: Vach[] = [doc(-33, -45, 45, "dashed", "yellow", 0.15)];
  for (let k = -6; k <= 7; k++) markings.push(doc((k - 0.5) * RONG, -O, -LOI - 0.1, "solid", "white", 0.12));
  const hopVat = (kind: string, x: number, y: number, l: number, w: number, h: number, them = {}) => ({ kind, shape: "box", x, y, l, w, h, rot: 0, ...them });
  const objects: Record<string, unknown>[] = [
    hopVat("building", 1, 12, 26, 8, 4.4, { kieu: "nha_hang", label: "TRẠM DỪNG NGHỈ" }),
    hopVat("pole", TAY, 4.4, 0.5, 0.5, 5.2, { kieu: "cong", label: "TRẠM DỪNG NGHỈ" }),
    hopVat("pole", TAY, -4.4, 0.5, 0.5, 5.2),
    hopVat("hedge", 0, -O - 1, 44, 0.8, 0.8),
  ];
  for (const x of [-20, 19, 23]) objects.push(hopVat("tree", x, 11, 4, 4, 5.5));
  Object.assign(sc, { ground, markings, objects, bounds: [-17, -11, 13, 13], terrain: null });
  sc.labels = [
    { x: 1, y: 11.6, text: "Nhà hàng – Trạm dừng nghỉ" },
    { x: -33, y: 14, text: "Quốc lộ" },
  ];
  sc.signs = [{ code: "I.408", x: -18.3, y: -O + 0.4, facing: Math.PI, label: "Nơi đỗ xe" }];
  const YD = 6.1;
  const MAU = ["#adb5bd", "#495057", "#e9ecef", "#868e96"];
  const dau: ActorDu[] = [-6, -5, -3, -2, -1, 1, 2, 4, 5].map((k, i) => ({
    id: `s${k}`,
    type: k % 3 ? "o_to_con" : "o_to_suv",
    role: "obstacle",
    label: k === -1 ? "Xe của người đi bộ" : "Ô tô đang đỗ",
    color: MAU[i % 4],
    static: [r2(k * RONG), -YD, k % 2 ? -1.571 : 1.571],
  }));
  const thanDo = dau.map((a) =>
    khoi({ kind: "x", shape: "box", x: a.static![0], y: a.static![1], l: a.type === "o_to_suv" ? 4.8 : 4.5, w: 1.9, h: 1.6, rot: a.static![2] }),
  );

  // Chạy tới: vào bãi bên phải lối đi (y = −1,75), quá ô trống thì lách ra giữa lối lấy đà, dừng khi trục sau ở (R, 0)
  const R = 5;
  const X0 = -11;
  const lach = doiLan(1.75, 10);
  const dxLach = 2 * 10 * Math.sin(Math.acos(1 - 1.75 / 20));
  const qLach = 2 * 10 * Math.acos(1 - 1.75 / 20);
  const thang1 = R - 1 - dxLach - X0;
  const dgToi = duongTrucSau(X0, -1.75, 0, [{ thang: thang1 }, ...lach, { thang: 10 }]);
  const qToi = thang1 + qLach + 1;
  const cdT = tichPhan((_t, q, v, dt) => (q >= qToi - 0.02 ? 0 : Math.min(huongToi(v, 3, 1, 2, dt), kipDung(q, qToi, 1.2))), 3, 40);
  const T_DUNG = timLuc(0, 30, (t) => cdT.v(t) < 0.01);
  const Toi = xe(dgToi, cdT, SUV);
  const goc = dgToi.tai(qToi);
  // Lùi: đánh hết lái sang phải, trục sau theo cung 5 m vào ô rồi thẳng tới khi nằm gọn trong ô
  const qCung = R * BAC;
  const qLui = qCung + (YD + (SUV.sau + SUV.truoc) / 2 - R);
  const dgLui = {
    tong: qLui,
    tai: (q: number) => {
      const g = Math.min(q, qCung) / R;
      return { x: goc.x - R * Math.sin(g), y: goc.y - R + R * Math.cos(g) - Math.max(0, q - qCung), h: g };
    },
  };
  const ghep = (L: Xe, tL: number) => ({ than: (t: number) => (t < tL ? Toi : L).than(t), xe: (t: number) => (t < tL ? Toi : L) });
  const vetGhep = (L: Xe, tL: number, het: number): Track => {
    const b = vet(L, het);
    return vet(Toi, het).map((q, i) => (q[0] < tL ? q : b[i]));
  };
  /** Vùng khuất do vali, hệ tâm xe: từ đuôi xe (±0,95 m) thu dần theo đường nhìn của hai gương ngoài. */
  const SAU = -2.4;
  const DAI = 10;
  const vungVali: P[] = [
    [SAU, -0.95],
    [SAU - DAI, -0.5],
    [SAU - DAI, 0.5],
    [SAU, 0.95],
  ];
  const giua = (SUV.sau + SUV.truoc) / 2;
  /** Cả người (nửa thân 0,25 m) nằm lọt trong vùng khuất: không lộ ra ở gương ngoài. */
  const trongVali = (x: Xe, t: number, [px, py]: P) => {
    const p = x.truc(t);
    const dx = px - p.x;
    const dy = py - p.y;
    const a = dx * Math.cos(p.h) + dy * Math.sin(p.h) - giua;
    const b = -dx * Math.sin(p.h) + dy * Math.cos(p.h);
    return a < SAU && a > SAU - DAI && Math.abs(b) + 0.25 < 0.95 - (0.45 * (SAU - a)) / DAI;
  };

  // Người đi bộ 1,1 m/s: từ cửa nhà hàng xuống lối đi, vòng sau đuôi xe bạn tới cốp xe mình ở ô bên cạnh
  const VN = 1.1;
  const DUONG: P[] = [
    [8, 6.6],
    [6.2, 3.8],
    [3, 1.7],
    [1.3, -0.9],
    [-2.6, -3.15],
  ];
  const huongCuoi = Math.atan2(DUONG[4][1] - DUONG[3][1], DUONG[4][0] - DUONG[3][0]);
  const mocNguoi = (t0: number): Moc => {
    let t = t0;
    return DUONG.map(([x, y], i) => {
      if (i) t += Math.hypot(x - DUONG[i - 1][0], y - DUONG[i - 1][1]) / VN;
      return [r2(t), x, y];
    });
  };
  const TL = r2(T_DUNG + 1); // sang số lùi
  const cdL = (tDung = Infinity) =>
    tichPhan((t, q, v, dt) => (t < TL || q >= qLui - 0.01 ? 0 : Math.min(huongToi(v, 1.4, 0.8, 2, dt), kipDung(q, qLui, 0.8))), 0, 40, tDung);
  const L0 = xe(dgLui, cdL(), SUV);
  // chọn lúc người ra: chạm mặt sau xe, ở trong vùng vali che lâu nhất trước đó
  let tot: { t0: number; tVa: number; tKhuat: number } | null = null;
  for (let t0 = -4; t0 <= TL + 4; t0 += 0.05) {
    const mk = mocNguoi(t0);
    const G = ghep(L0, TL);
    // thân người 0,5 m xoay theo hướng đi (khớp hình vẽ), chạm sâu thêm 0,05 s cho chắc tiếp xúc
    const cham0 = timLuc(TL, TL + 8, (t) => chongLan(L0.than(t), thanXe(...viTri(mk, t), huongCuoi, -0.25, 0.25, 0.25)));
    if (cham0 < 0) continue;
    const tVa = r2(cham0 + 0.05);
    const p = L0.truc(tVa);
    const [px, py] = viTri(mk, tVa);
    const b = -(px - p.x) * Math.sin(p.h) + (py - p.y) * Math.cos(p.h);
    const a = (px - p.x) * Math.cos(p.h) + (py - p.y) * Math.sin(p.h);
    if (a > SUV.sau || Math.abs(b) > 0.8) continue;
    let tKhuat = tVa;
    while (tKhuat > 0 && trongVali(G.xe(tKhuat - 0.05), tKhuat - 0.05, viTri(mk, tKhuat - 0.05))) tKhuat -= 0.05;
    if (!tot || tVa - tKhuat > tot.tVa - tot.tKhuat) tot = { t0, tVa, tKhuat: r2(tKhuat) };
  }
  if (!tot) throw new Error("BM048: không tìm được va chạm");
  const { t0, tVa, tKhuat } = tot;
  const mk = mocNguoi(t0);
  const T_XN = r2(Math.max(0.5, T_DUNG - 2.5));
  const dungYen: Record<string, Track> = Object.fromEntries(dau.map((a) => [a.id, [[0, a.static![0], a.static![1], a.static![2], 0]] as Track]));
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const vVa = kmh(cdL().v(tVa));
  const cham = viTri(mk, tVa);
  sai.tracks = { ...dungYen, p: vetGhep(xe(dgLui, cdL(tVa), SUV), TL, sai.duration), h: vetNguoi(catMoc(mk, tVa), sai.duration, NAM) };
  sai.xiNhan = { p: [[T_XN, tVa, -1]] };
  sai.events = evSai(
    [
      { t: T_XN, type: "xi_nhan", by: "p", huong: -1 },
      { t: TL, type: "go", by: "p" },
      { t: tKhuat, type: "khuat_vali", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: cùng lúc đó, nhìn đủ gương + kính sau rồi lùi chậm; thấy người thì dừng, người tới xe mình rồi mới lùi tiếp
  const tThay = r2(TL + 0.9);
  const tPhanh = r2(tThay + PHAN_XA);
  const tToi = mk[mk.length - 1][0];
  const tTiep = r2(tToi + 0.8);
  const cdD = tichPhan(
    (t, q, v, dt) => {
      if (t < TL) return 0;
      if (t < tPhanh) return huongToi(v, 0.6, 0.5, 2, dt);
      if (t < tTiep) return Math.max(0, v - 1.5 * dt);
      return q >= qLui - 0.01 ? 0 : Math.min(huongToi(v, 1, 0.6, 2, dt), kipDung(q, qLui, 0.8));
    },
    0,
    60,
  );
  const Ld = xe(dgLui, cdD, SUV);
  const Gd = ghep(Ld, TL);
  const tXong = timLuc(tTiep, 60, (t) => cdD.q(t) >= qLui - 0.03);
  const dung = sc.variants.right;
  dung.duration = tron4(tXong + 2);
  const cum = [thanDo, [khoi({ kind: "x", shape: "box", x: 1, y: 12, l: 26, w: 8, h: 4, rot: 0 })]].flat();
  for (let t = 0; t <= dung.duration; t += 0.05) {
    if (chongLan(Gd.than(t), thanNguoi(mk, t))) throw new Error("BM048: Nên làm chạm người lúc " + r2(t));
    if (cum.some((o) => chongLan(Gd.than(t), o))) throw new Error("BM048: Nên làm chạm xe đỗ lúc " + r2(t));
  }
  const matLai = diemXe(Gd.xe(tThay), tThay, giua + 0.8, 0.475);
  if (!nhinThay(matLai, thanNguoi(mk, tThay), thanDo)) throw new Error("BM048: chưa thấy người mà đã ghi sự kiện");
  dung.tracks = { ...dungYen, p: vetGhep(Ld, TL, dung.duration), h: vetNguoi(mk, dung.duration, NAM) };
  dung.xiNhan = { p: [[T_XN, r2(tXong), -1]] };
  dung.events = evSapXep([
    { t: T_XN, type: "xi_nhan", by: "p", huong: -1 },
    { t: r2(T_DUNG + 0.1), type: "nhin_lui", by: "p" },
    { t: TL, type: "go", by: "p" },
    { t: tThay, type: "seen", by: "p", target: "h" },
    { t: r2(timLuc(tPhanh, 40, (t) => cdD.v(t) === 0)), type: "wait", by: "p" },
    { t: tTiep, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.1 };
  // cảnh này chỉ nói về vali che kính sau: không vẽ các vùng gương / sát mũi / sát đuôi, không tô tím bóng xe đỗ
  const TAT = ["sau_thap", "truoc_thap", "goc_trai_sau", "goc_phai_sau"];
  sc.zonesOff = { wrong: TAT, right: TAT };
  Object.assign(sc, { khongTim: true });
  sc.actors = [
    ...dau,
    {
      id: "p",
      type: "o_to_suv",
      role: "player",
      label: "Bạn (ô tô chở hành lý)",
      color: "#1c7ed6",
      trangBi: { loai: "hanh_ly", xong: { right: 0 } },
      extraZones: [{ name: "kinh_sau_bi_che", label: "Vali che kính sau", hmax: 9, poly: vungVali, den: { right: 0 } }],
    },
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Người đi bộ" },
  ] as ActorDu[];
  sai.story =
    "Nhà bạn đi chơi xa, ghé trạm dừng nghỉ. Vali chất kín kính sau nên gương giữa chỉ thấy vali, vậy mà bạn không nhìn kỹ hai gương ngoài, cứ lùi ngay vào ô đỗ. Một người từ nhà hàng đi ra, vòng sau đuôi xe để tới xe của mình. Bạn không hề thấy, đuôi xe chạm vào người đó.";
  dung.story =
    "Trước chuyến đi, vali đã được xếp thấp hơn mép kính nên bạn nhìn được phía sau. Bạn nhìn đủ các gương và kính sau rồi mới lùi thật chậm. Thấy người đang vòng sau đuôi xe, bạn dừng lại nhường; người đó tới xe của mình rồi, bạn mới lùi tiếp vào ô.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Vali che kính sau, người đi bộ ở ngay sau đuôi xe đang lùi." };
  sc.camera = { huong: 0.95, boXeDo: true }; // nhìn từ phía dãy ô đỗ sang nhà hàng: thấy đuôi xe, kính sau và người đi bộ
  khungTheoBan(sc);
  return { T_DUNG, TL, t0, tKhuat, tVa, vVa, tThay, tTiep, tXong, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM049 ─────────────────────────
/**
 * BM049 – đường phố mỗi chiều làn ô tô 3,5 m + làn xe máy 2,5 m. Bạn (xe máy) đang dừng sát lề, gương trái lệch ra ngoài, chỉ thấy nhà bên
 * đường. Phía trước có xe đạp chạy chậm trong làn xe máy; ô tô 45 km/h đi tới ở làn ô tô.
 * Đừng làm: đi luôn với gương lệch, tới sau xe đạp liếc gương thấy trống, xi nhan rồi sang làn ô tô ngay.
 * Nên làm (Điều 13 khoản 2): chỉnh gương trước khi đi; tới sau xe đạp thì giảm tốc, gương cho thấy ô tô → chờ ô tô qua, quay đầu nhìn lại, xi
 * nhan rồi mới sang làn vượt xe đạp.
 */
export function vaBM049(sc: SceneJson) {
  duongPho(sc, null, undefined, -250, 140);
  sc.signs = [];
  const XS = -60; // trục sau xe bạn lúc đỗ sát lề
  const YS = -5.45;
  const V = 8.5;
  const YV = -2.35; // vượt xe đạp ở nửa phải làn ô tô
  const VB = 2.8;
  const XB = -46;
  const B = xe(
    duongTrucSau(XB, -5.1, 0, [{ thang: 300 }]),
    tichPhan(() => VB, VB, 60),
    XD,
  );
  const cat = (lech: number, r: number) => 2 * r * Math.sin(Math.acos(1 - Math.abs(lech) / (2 * r)));
  const dVao = cat(LAN_XM - YS, 25);
  const dLan = cat(YV - LAN_XM, 18);
  const dg = (thang: number, vuot: number) =>
    duongTrucSau(XS, YS, 0, [
      { thang: 2 },
      ...doiLan(LAN_XM - YS, 25),
      { thang },
      ...doiLan(YV - LAN_XM, 18),
      { thang: vuot },
      ...doiLan(LAN_XM - YV, 25),
      { thang: 300 },
    ]);
  const VO = 12.5;
  const dgO = (x: number) => duongTrucSau(x, LAN_OTO, 0, [{ thang: 500 }]);

  // Đừng làm
  const T1 = 1;
  const cdM = (tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < T1 ? 0 : huongToi(v, V, 2.2, 3, dt)), 0, 60, tDung);
  // sang làn khi mũi xe còn cách đuôi xe đạp 7 m
  let thangS = 1;
  for (; thangS < 150; thangS += 0.25) {
    const q = 2 + dVao + thangS;
    const t = timLuc(0, 40, (x) => cdM().q(x) >= q, 0.02);
    if (XS + q + XM.truoc >= diemXe(B, t, XD.sau)[0] - 7) break;
  }
  const dgS = dg(thangS, 60);
  const M0 = xe(dgS, cdM(), XM);
  const tLan = timLuc(0, 40, (t) => cdM().q(t) >= 2 + dVao + thangS);
  const tLan2 = timLuc(tLan, 40, (t) => M0.truc(t).y > -3.9); // xe máy đã lấn rõ về phía làn ô tô
  const cdO = (tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tLan2 + PHAN_XA ? Math.max(0, v - 7 * dt) : VO), VO, 60, tDung);
  let tot: { x: number; tVa: number; v: number } | null = null;
  for (let x = -160; x <= -20; x += 0.5) {
    const O0 = xe(dgO(x), cdO(), OTO);
    const tVa = timLuc(0, 25, (t) => chongLan(M0.than(t), O0.than(t)), 0.02);
    if (tVa < 0) continue;
    const v = cdO().v(tVa) - cdM().v(tVa);
    const cach = diemXe(M0, tLan, XM.sau)[0] - diemXe(O0, tLan, OTO.truoc)[0]; // lúc bắt đầu sang làn ô tô còn ở phía sau
    if (cach < 1 || v < 2) continue;
    if (!tot || Math.abs(v - 3.5) < Math.abs(tot.v - 3.5)) tot = { x, tVa, v };
  }
  if (!tot) throw new Error("BM049: không tìm được va chạm");
  const O0 = xe(dgO(tot.x), cdO(), OTO);
  const tVa = timLuc(0, 25, (t) => chongLan(M0.than(t), O0.than(t)));
  const v = cdO().v(tVa) - cdM().v(tVa);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgS, cdM(tVa), XM);
  const Os = xe(dgO(tot.x), cdO(tVa), OTO);
  // xe đạp thấy va chạm phía sau: vẫn chạy thẳng trong làn của mình
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Os, sai.duration), b: vet(B, sai.duration) };
  const tXn = r2(tLan - 1);
  sai.xiNhan = {
    p: [
      [0.4, 2.4, 1],
      [tXn, tVa, 1],
    ],
  };
  const cham = diemXe(Ms, tVa, 0.4, XM.nua);
  sai.events = evSai(
    [
      { t: T1, type: "go", by: "p" },
      { t: tXn, type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tLan2), type: "seen", by: "h", target: "p" },
      { t: r2(tLan2 + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: kmh(v) },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: kmh(v), with_: "h" };

  // Nên làm: chỉnh gương 1–3 s, nhìn sau, xi nhan, đi; bám sau xe đạp 8 m chờ ô tô qua
  const T_GUONG = 3;
  const T2 = 4.6;
  const cdTheo = tichPhan(
    (t, q, vv, dt) => {
      if (t < T2) return 0;
      const cach = diemXe(B, t, XD.sau)[0] - (XS + q + XM.truoc);
      const vMax = Math.min(V, Math.sqrt(VB * VB + 2 * 1.5 * Math.max(0, cach - 8)));
      return cach < 8 ? huongToi(vv, VB - 0.2, 2, 2, dt) : huongToi(vv, vMax, 2, 2.5, dt);
    },
    0,
    60,
  );
  const tBam = timLuc(T2 + 2, 60, (t) => diemXe(B, t, XD.sau)[0] - (XS + cdTheo.q(t) + XM.truoc) < 8.3);
  // ô tô vượt ngang xe bạn 1,6 s sau khi bạn đã giảm tốc sau xe đạp
  const xOd = XS + cdTheo.q(tBam + 1.6) - VO * (tBam + 1.6) - 2;
  const Od = xe(
    dgO(xOd),
    tichPhan(() => VO, VO, 60),
    OTO,
  );
  const tQua = timLuc(tBam, 60, (t) => diemXe(Od, t, OTO.sau)[0] > XS + cdTheo.q(t) + XM.truoc + 5);
  const tNhin = r2(tQua + 0.2);
  const tDi = r2(tQua + 2);
  const cdD = tichPhan((t, _q, vv, dt) => (t < tDi ? cdTheo.v(t) : huongToi(vv, V, 2, 3, dt)), 0, 60);
  const thangD = cdD.q(tDi) - 2 - dVao;
  let vuot = 2;
  let Md = xe(dg(thangD, vuot), cdD, XM);
  let tVe = 0;
  for (; vuot < 150; vuot += 0.5) {
    Md = xe(dg(thangD, vuot), cdD, XM);
    tVe = timLuc(tDi, 60, (t) => cdD.q(t) >= 2 + dVao + thangD + dLan + vuot, 0.02);
    if (diemXe(Md, tVe, XM.sau)[0] > diemXe(B, tVe, XD.truoc)[0] + 6) break;
  }
  const tXong = timLuc(tVe, 60, (t) => Md.truc(t).y <= LAN_XM + 0.02);
  const dung = sc.variants.right;
  dung.duration = tron4(tXong + 1.5);
  if (chamNhau(Md, B, dung.duration) || chamNhau(Md, Od, dung.duration)) throw new Error("BM049: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), h: vet(Od, dung.duration), b: vet(B, dung.duration) };
  dung.xiNhan = {
    p: [
      [T2 - 1.4, T2 + 1.6, 1],
      [r2(tDi - 1.4), r2(tDi + 1.6), 1],
      [r2(tVe - 1.2), r2(tXong), -1],
    ],
  };
  dung.events = evSapXep([
    { t: 1, type: "chinh_guong", by: "p" },
    { t: T2 - 1.4, type: "nhin", by: "p", huong: 1, den: T2 - 0.2 },
    { t: T2, type: "go", by: "p" },
    { t: r2(tBam), type: "seen", by: "p", target: "h" },
    { t: tNhin, type: "nhin", by: "p", huong: 1, den: r2(tNhin + 1.3) },
    { t: r2(tDi - 1.4), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tVe - 1.2), type: "xi_nhan", by: "p", huong: -1 },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    {
      id: "p",
      type: "xe_may",
      role: "player",
      label: "Bạn (xe máy)",
      trangBi: { loai: "guong_lech", xong: { right: T_GUONG } },
      extraZones: [
        {
          name: "guong_lech_trai",
          label: "Gương trái lệch – không thấy phía sau",
          hmax: 9,
          poly: [
            [-0.6, 0.5],
            [-32, 0.9],
            [-32, 7.5],
            [-1.2, 2.2],
          ],
          den: { right: T_GUONG },
        },
      ],
    },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô đi tới từ phía sau", color: "#1c7ed6" },
    { id: "b", type: "xe_dap", role: "traffic", label: "Xe đạp chạy chậm" },
  ] as ActorDu[];
  sai.story =
    "Gương trái lệch ra ngoài, chỉ thấy nhà bên đường. Tới sau xe đạp chạy chậm, bạn liếc gương thấy trống nên xi nhan rồi sang làn ngay. Ô tô đang chạy tới ở làn bên trái – bạn sang đúng trước đầu xe.";
  dung.story =
    "Trước khi đi, bạn chỉnh gương cho thấy làn đường phía sau. Tới sau xe đạp, nhìn gương thấy ô tô đang tới nên bạn giảm tốc, chờ ô tô qua. Quay đầu nhìn lại chỗ gương không thấy, xi nhan, rồi mới sang làn vượt xe đạp.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe máy sang làn khi ô tô đang tới từ phía sau, ngoài tầm gương chỉnh lệch." };
  khungTheoBan(sc);
  return { tLan, tVa, kmh: kmh(v), tBam, tQua, tDi, tVe, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM050 ─────────────────────────
/**
 * BM050 – đường phố như BM049, bên phải có hẻm rộng 4,4 m (nhà bạn ở trong hẻm). Bạn đi xe máy chở kiện hàng rộng 1,4 m, cao 2,1 m: che cả hai
 * gương và đèn xi nhan phía sau; bạn đi nửa trái làn xe máy, rẽ phải vào hẻm. Một xe máy khác đi thẳng sát lề phía sau bên phải.
 * Đừng làm: chở như vậy và rẽ → không thấy xe sau, người đi sau cũng không thấy xi nhan.
 * Nên làm (Điều 33 khoản 3 điểm đ, khoản 5; Điều 15): xuống xe xếp lại hàng gọn, thấp hơn vai; tới gần hẻm xi nhan sớm, nhìn gương, quay đầu
 * nhìn bên phải, nhường xe máy đi thẳng qua rồi mới rẽ.
 */
export function vaBM050(sc: SceneJson) {
  const XH = 2.2;
  duongPho(sc, null, dayNha(-170, 90, -MEP - 3, -1, [[-XH, XH]]), -170);
  sc.ground = (sc.ground as Vung[]).flatMap((g) =>
    g.kind === "sidewalk" && g.poly.every((p) => p[1] < 0)
      ? [he(chuNhat(-170, -MEP - 3, -XH, -MEP)), he(chuNhat(XH, -MEP - 3, 90, -MEP)), { kind: "concrete", z: 0, poly: chuNhat(-XH, -70, XH, -MEP) }]
      : [g],
  );
  // không kẻ vạch mép qua miệng hẻm
  sc.markings = (sc.markings as Vach[]).filter((m) => !m.pts.every((p) => p[1] < -MEP + 0.4));
  (sc.markings as Vach[]).push(
    ...doanX(
      -MEP + 0.25,
      [
        [-170, -XH - 0.5],
        [XH + 0.5, 90],
      ],
      "solid",
      "white",
      0.12,
    ),
  );
  sc.signs = [];
  const XS = -48;
  const YS = -5.2;
  const YM = -4.0;
  const YH = -5.35;
  const R = 4;
  const XHEM = -0.5; // đi nửa phải hẻm
  const dLan = 2 * 25 * Math.sin(Math.acos(1 - Math.abs(YM - YS) / 50));
  const qRe = XHEM - R - XS; // quãng đường tới đầu cung rẽ (đổi làn nhỏ: bù chênh dài cung)
  const doi = doiLan(YM - YS, 25);
  const daiDoi = doi.reduce((s, d) => s + ("cung" in d ? d.cung * d.goc : 0), 0);
  const dg = duongTrucSau(XS, YS, 0, [{ thang: 2 }, ...doi, { thang: qRe - 2 - dLan }, { cung: R, goc: BAC, phai: true }, { thang: 60 }]);
  const Q = qRe - dLan + daiDoi;
  const V = 7;
  const VR = 3.2;
  const vNen = (q: number) => (q > Q ? VR : Math.min(V, Math.sqrt(VR * VR + 2 * 1.6 * (Q - q))));
  const T1 = 1;
  const cdS = (tDung = Infinity) => tichPhan((t, q, v, dt) => (t < T1 ? 0 : huongToi(v, vNen(q), 1.8, 3, dt)), 0, 60, tDung);
  const M0 = xe(dg, cdS(), XM_HANG);
  const VH = 8.5;
  const dgH = (x: number) => duongTrucSau(x, YH, 0, [{ thang: 400 }]);
  // người đi sau chỉ biết bạn rẽ khi thân xe đã lệch rõ (xi nhan bị hàng che)
  const tBiet = timLuc(0, 60, (t) => M0.truc(t).h < -15 * RAD);
  const cdH = (tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tBiet + PHAN_XA ? Math.max(0, v - 6 * dt) : VH), VH, 60, tDung);
  let tot: { x: number; tVa: number; v: number } | null = null;
  for (let x = -150; x <= -30; x += 0.25) {
    const H0 = xe(dgH(x), cdH(), XM);
    const tVa = timLuc(0, 30, (t) => chongLan(M0.than(t), H0.than(t)), 0.02);
    if (tVa < tBiet + 0.3) continue;
    const a = M0.truc(tVa).h;
    const vh = cdH().v(tVa);
    const vm = cdS().v(tVa);
    const v = Math.hypot(vh - vm * Math.cos(a), vm * Math.sin(a));
    // lúc bắt đầu rẽ xe kia còn ở phía sau
    const cach = diemXe(M0, tBiet - 0.4, XM.sau)[0] - diemXe(H0, tBiet - 0.4, XM.truoc)[0];
    if (cach < 0.5 || v < 2.5) continue;
    if (!tot || Math.abs(v - 5) < Math.abs(tot.v - 5)) tot = { x, tVa, v };
  }
  if (!tot) throw new Error("BM050: không tìm được va chạm");
  const H0 = xe(dgH(tot.x), cdH(), XM);
  const tVa = timLuc(0, 30, (t) => chongLan(M0.than(t), H0.than(t)));
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dg, cdS(tVa), XM_HANG);
  const Hs = xe(dgH(tot.x), cdH(tVa), XM);
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Hs, sai.duration) };
  const tXn = r2(timLuc(0, 60, (t) => cdS().q(t) >= Q - 14));
  sai.xiNhan = { p: [[tXn, tVa, -1]] };
  const cham = diemXe(Hs, tVa, XM.truoc);
  const vVa = kmh(tot.v);
  sai.events = evSai(
    [
      { t: T1, type: "go", by: "p" },
      { t: tXn, type: "xi_nhan", by: "p", huong: -1 },
      { t: r2(tBiet), type: "detect", by: "h", target: "p" },
      { t: r2(tBiet + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm
  const XC = XS + (XM.sau + XM.truoc) / 2;
  const T_XEP = 6;
  const mocTx: Moc = [
    [0.8, XC - 0.2, -MEP - 0.2],
    [1.8, XC - 1.1, -MEP - 0.2],
    [7.4, XC - 1.1, -MEP - 0.2],
    [8.4, XC - 0.2, -MEP - 0.2],
  ];
  const T2 = 9.4;
  const cdT = tichPhan((t, q, v, dt) => (t < T2 ? 0 : huongToi(v, vNen(q), 1.8, 3, dt)), 0, 60);
  const tGan = timLuc(T2, 60, (t) => cdT.q(t) >= Q - 5); // còn 5 m tới chỗ rẽ
  const xHd = XS + qRe - 3 - VH * (tGan + 0.8); // xe máy kia đi ngang bạn lúc bạn đang chậm lại
  const Hd = xe(
    dgH(xHd),
    tichPhan(() => VH, VH, 60),
    XM,
  );
  const qCho = Q - 1.5;
  const tHQua = timLuc(T2, 60, (t) => diemXe(Hd, t, XM.sau)[0] > XHEM - R + XM.truoc + 1.5);
  const tRe = r2(tHQua + 0.3);
  const cdD = tichPhan(
    (t, q, v, dt) =>
      t < T2 ? 0 : t < tRe ? (q >= qCho - 0.02 ? 0 : Math.min(huongToi(v, vNen(q), 1.8, 3, dt), kipDung(q, qCho, 2))) : huongToi(v, VR, 1.5, 2, dt),
    0,
    60,
  );
  const Md = xe(dg, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tRe, 60, (t) => Md.truc(t).y < -16) + 0.5);
  if (chamNhau(Md, Hd, dung.duration)) throw new Error("BM050: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), h: vet(Hd, dung.duration), tx: vetNguoi(mocTx, dung.duration, BAC) };
  const tXnD = r2(timLuc(0, 60, (t) => cdD.q(t) >= Q - 22));
  dung.xiNhan = {
    p: [
      [T2 - 1, T2 + 1.5, 1],
      [tXnD, r2(timLuc(tRe, 60, (t) => Md.truc(t).h < -80 * RAD)), -1],
    ],
  };
  const tNhin = r2(timLuc(0, 60, (t) => cdD.q(t) >= Q - 10));
  const tDung = timLuc(tNhin, 60, (t) => cdD.v(t) < 0.05);
  dung.events = evSapXep([
    { t: 1.8, type: "xep_hang", by: "tx" },
    { t: T2 - 1, type: "nhin", by: "p", huong: 1, den: T2 - 0.1 },
    { t: T2, type: "go", by: "p" },
    { t: tXnD, type: "xi_nhan", by: "p", huong: -1 },
    { t: tNhin, type: "nhin", by: "p", huong: -1, den: r2(tNhin + 1.3) },
    { t: r2(tNhin + 0.4), type: "seen", by: "p", target: "h" },
    ...(tDung > 0 && tDung < tRe ? [{ t: r2(tDung), type: "wait", by: "p" }] : []),
    { t: tRe, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    {
      id: "p",
      type: "xe_may",
      role: "player",
      label: "Bạn (xe máy chở hàng)",
      trangBi: { loai: "hang_cong_kenh", xong: { right: T_XEP } },
      extraZones: [
        {
          name: "hang_che_guong",
          label: "Hàng che gương – không thấy phía sau",
          hmax: 9,
          poly: [
            [-1.1, -0.7],
            [-24, -6],
            [-24, 6],
            [-1.1, 0.7],
          ],
          den: { right: T_XEP },
        },
      ],
    },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy đi thẳng sát lề", color: "#e8590c" },
    { id: "tx", type: "nguoi_di_bo", role: "traffic", label: "Bạn (xếp lại hàng)", taiXeCua: "p", hien: { right: [0.8, 8.4] } },
  ] as ActorDu[];
  sai.story =
    "Kiện hàng buộc cao quá đầu, rộng ra hai bên, che kín cả hai gương và đèn xi nhan phía sau. Bạn bật xi nhan rẽ phải vào hẻm nhưng người đi sau không thấy đèn, còn bạn không biết có xe máy đang đi sát lề bên phải – hai xe chạm nhau ở miệng hẻm.";
  dung.story =
    "Trước khi đi, bạn xuống xe xếp lại hàng cho gọn và buộc chắc: hai gương thoáng, đèn sau không bị che. Gần tới hẻm, bạn xi nhan sớm, giảm tốc, quay đầu nhìn bên phải, thấy xe máy đang tới nên nhường cho qua rồi mới rẽ.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe máy chở hàng rẽ phải vào hẻm, cắt ngang xe máy đi thẳng sát lề mà gương bị hàng che." };
  sc.camera = { huong: -0.5, canCanh: { right: T2 } }; // nhìn từ phía đuôi xe: thấy kiện hàng, xe máy phía sau và miệng hẻm
  khungTheoBan(sc);
  return { tVa, vVa, tBiet, tGan, tRe, dur: [sai.duration, dung.duration] };
}
