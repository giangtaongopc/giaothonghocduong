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
import { chongLan, doiLan, duongTrucSau, r2, tron4, type SceneJson, type Track } from "./chung.ts";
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
 * BM048 – bãi đỗ xe: lối đi chung hai chiều rộng 7 m, hai dãy ô đỗ vuông góc 2,6 × 5,2 m. Ô tô gầm cao của bạn đỗ quay đầu vào trong, hành
 * lý chất kín kính sau; hai ô hai bên trống. Xe đạp đi dọc lối đi, bên phải chiều đi, ngang sau đuôi xe.
 * Đừng làm: lùi luôn (5 km/h) → gương giữa chỉ thấy hành lý, đuôi xe ra lối đi đúng lúc xe đạp tới.
 * Nên làm (Điều 16 khoản 1): xuống xe xếp lại hành lý thấp hơn mép kính, lùi thật chậm cho đuôi vừa ló ra, thấy xe đạp thì dừng nhường,
 * trống hẳn mới lùi tiếp rồi chạy ra.
 */
export function vaBM048(sc: SceneJson) {
  const LOI = 3.5;
  const O = 8.7; // hết ô đỗ
  const RONG = 2.6;
  const ground: Vung[] = [
    nhua(chuNhat(-90, -LOI, 90, LOI)),
    { kind: "parking", z: 0, poly: chuNhat(-90, -O, 90, -LOI) },
    { kind: "parking", z: 0, poly: chuNhat(-90, LOI, 90, O) },
    he(chuNhat(-90, -O - 2.5, 90, -O)),
    he(chuNhat(-90, O, 90, O + 2.5)),
    { kind: "grass", z: 0, poly: chuNhat(-90, -O - 14, 90, -O - 2.5) },
    { kind: "grass", z: 0, poly: chuNhat(-90, O + 2.5, 90, O + 14) },
  ];
  const markings: Vach[] = [...doanX(0, [[-90, 90]], "dashed", "white", 0.12)];
  for (let k = -9; k <= 10; k++)
    for (const s of [-1, 1])
      markings.push(
        vach(
          "solid",
          "white",
          [
            [r2((k - 0.5) * RONG), s * (LOI + 0.1)],
            [r2((k - 0.5) * RONG), s * O],
          ],
          0.12,
        ),
      );
  // bãi đỗ ngoài trời: hàng cây sau vỉa hè hai bên (không nhà – máy quay nhìn rõ đuôi xe)
  const objects: Record<string, unknown>[] = [];
  for (const s of [-1, 1])
    for (let x = -84; x < 90; x += 9) objects.push({ kind: "tree", shape: "box", x: x + s * 2, y: s * (O + 5.5), l: 4, w: 4, h: 5.5, rot: 0 });
  Object.assign(sc, { ground, markings, objects, labels: [], bounds: [-26, -11, 26, 11], terrain: null });
  sc.signs = [
    { code: "I.408", x: -14, y: -O - 0.5, facing: 0, label: "Nơi đỗ xe" },
    { code: "I.408", x: 14, y: O + 0.5, facing: Math.PI, label: "Nơi đỗ xe" },
  ];
  const YD = 6.1;
  const MAU = ["#adb5bd", "#495057", "#e9ecef", "#868e96"];
  const dau: ActorDu[] = [];
  for (const k of [-4, -3, -2, 2, 3])
    dau.push({ id: `s${k}`, type: k % 3 ? "o_to_con" : "o_to_suv", role: "obstacle", label: "Ô tô đang đỗ", static: [r2(k * RONG), -YD, -1.571] });
  for (const k of [-3, -2, 0, 2, 3])
    dau.push({ id: `n${k}`, type: k % 2 ? "o_to_con" : "o_to_suv", role: "obstacle", label: "Ô tô đang đỗ", static: [r2(k * RONG), YD, 1.571] });
  dau.forEach((a, i) => (a.color = MAU[i % 4]));
  const thanDo = dau.map((a) =>
    khoi({ kind: "x", shape: "box", x: a.static![0], y: a.static![1], l: a.type === "o_to_suv" ? 4.8 : 4.5, w: 1.9, h: 1.6, rot: a.static![2] }),
  );

  // lùi: trục sau thẳng ra 1,2 m rồi vòng cung 5 m quay 70° (đuôi sang tây), sau đó tiến chéo xuống nửa phải lối đi rồi thẳng về đông
  const Y0 = -YD + (SUV.sau + SUV.truoc) / 2;
  const S1 = 1.2;
  const R = 5;
  const GOC = 70 * RAD;
  const qLui = S1 + R * GOC;
  const dgLui = {
    tong: qLui,
    tai: (q: number) => {
      const g = Math.max(0, q - S1) / R;
      return { x: -R * (1 - Math.cos(g)), y: Y0 + Math.min(q, S1) + R * Math.sin(g), h: NAM + g };
    },
  };
  const VB = 4.2; // xe đạp 15 km/h
  const YB = -1.7;
  const dgB = (x0: number) => duongTrucSau(x0, YB, 0, [{ thang: 300 }]);
  const T_LUI = 1.2;
  const cdL = (tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < T_LUI ? 0 : huongToi(v, 1.4, 0.8, 2, dt)), 0, 30, tDung);
  const L0 = xe(dgLui, cdL(), SUV);
  const tHien = timLuc(0, 20, (t) => cdL().q(t) > 0.4); // người đi xe đạp nhận ra xe đang lùi khi đuôi đã nhích 0,4 m
  const cdB = (tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tHien + PHAN_XA ? Math.max(0, v - 3 * dt) : VB), VB, 30, tDung);
  let tot: { x0: number; tVa: number; v: number } | null = null;
  for (let x0 = -30; x0 <= -4; x0 += 0.1) {
    const B = xe(dgB(x0), cdB(), XD);
    const tVa = timLuc(0, 12, (t) => chongLan(L0.than(t), B.than(t)));
    if (tVa < 0) continue;
    const [bx] = diemXe(B, tVa, XD.truoc);
    const v = Math.hypot(cdB().v(tVa), cdL().v(tVa));
    if (bx < -1.2 || bx > 0.6) continue;
    if (!tot || v > tot.v) tot = { x0, tVa, v };
  }
  if (!tot) throw new Error("BM048: không tìm được va chạm");
  const { x0, tVa } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Bs = xe(dgB(x0), cdB(tVa), XD);
  const Ls = xe(dgLui, cdL(tVa), SUV);
  const vVa = kmh(tot.v);
  const cham = diemXe(Bs, tVa, XD.truoc);
  const dungYen: Record<string, Track> = Object.fromEntries(dau.map((a) => [a.id, [[0, a.static![0], a.static![1], a.static![2], 0]] as Track]));
  sai.tracks = { ...dungYen, p: vet(Ls, sai.duration), h: vet(Bs, sai.duration) };
  sai.xiNhan = {};
  sai.events = evSai(
    [
      { t: T_LUI, type: "go", by: "p" },
      { t: r2(tHien), type: "seen", by: "h", target: "p" },
      { t: r2(tHien + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm
  const T_XEP = 7;
  const mocTx: Moc = [
    [1, 1.5, -6.4],
    [3, 1.5, -3.4],
    [3.6, 0.6, -2.9],
    [9, 0.6, -2.9],
    [9.6, 1.5, -3.4],
    [11.6, 1.5, -6.4],
  ];
  const T2 = 13;
  const Q_NHU = 0.7; // đuôi vừa ló ra khỏi ô đỗ
  const X0D = -VB * 16.6; // xe đạp ngang đuôi xe lúc ≈ 16,6 s
  const Bd = xe(
    dgB(X0D),
    tichPhan(() => VB, VB, 60),
    XD,
  );
  const tBQua = timLuc(T2, 60, (t) => diemXe(Bd, t, XD.sau)[0] > 4);
  const tTiep = r2(tBQua + 0.6);
  const cdL2 = tichPhan(
    (t, q, v, dt) => {
      if (t < T2) return 0;
      if (t < tTiep) return q >= Q_NHU - 0.01 ? 0 : Math.min(huongToi(v, 0.5, 0.5, 2, dt), kipDung(q, Q_NHU, 0.8));
      return q >= qLui - 0.01 ? 0 : Math.min(huongToi(v, 1.2, 0.6, 2, dt), kipDung(q, qLui, 0.8));
    },
    0,
    60,
  );
  const Ld = xe(dgLui, cdL2, SUV);
  const tHetLui = timLuc(tTiep, 60, (t) => cdL2.q(t) >= qLui - 0.03);
  const TT = r2(tHetLui + 0.9);
  const cuoi = dgLui.tai(qLui);
  const RT = 8;
  const g2 = -cuoi.h; // còn phải quay trái ngần này để thẳng về đông
  const thang = (cuoi.y - YB - RT * (1 - Math.cos(g2))) / Math.sin(g2);
  const Td = xe(
    duongTrucSau(cuoi.x, cuoi.y, cuoi.h, [{ thang }, { cung: RT, goc: g2 }, { thang: 60 }]),
    tichPhan((t, _q, v, dt) => (t < TT ? 0 : huongToi(v, 4, 1.2, 2, dt)), 0, 60),
    SUV,
  );
  const than = (t: number) => (t < TT ? Ld : Td).than(t);
  const dung = sc.variants.right;
  dung.duration = tron4(TT + 5.5);
  for (let t = 0; t <= dung.duration; t += 0.05) {
    if (chongLan(than(t), Bd.than(t)) || thanDo.some((o) => chongLan(than(t), o))) throw new Error("BM048: Nên làm chạm nhau lúc " + t);
  }
  const vL = vet(Ld, dung.duration);
  const vT = vet(Td, dung.duration);
  dung.tracks = { ...dungYen, p: vL.map((q, i) => (q[0] < TT ? q : vT[i])), h: vet(Bd, dung.duration), tx: vetNguoi(mocTx, dung.duration, BAC) };
  dung.xiNhan = {};
  const matLai = (t: number) => diemXe(Ld, t, 1.75, 0.4);
  const tThay = r2(timLuc(T2, 40, (t) => Bd.truc(t).x > -20 && nhinThay(matLai(t), Bd.than(t), thanDo), 0.05));
  dung.events = evSapXep([
    { t: 3.6, type: "xep_hang", by: "tx" },
    { t: T2, type: "go", by: "p" },
    { t: tThay, type: "seen", by: "p", target: "h" },
    { t: r2(timLuc(T2 + 0.5, 40, (t) => cdL2.v(t) === 0)), type: "wait", by: "p" },
    { t: tTiep, type: "go", by: "p" },
    { t: r2(TT + 0.1), type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.observer = { actor: "p", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    ...dau,
    {
      id: "p",
      type: "o_to_suv",
      role: "player",
      label: "Bạn (ô tô chở hành lý)",
      color: "#1c7ed6",
      trangBi: { loai: "hanh_ly", xong: { right: T_XEP } },
      extraZones: [
        {
          name: "kinh_sau_bi_che",
          label: "Hành lý che kín kính sau",
          hmax: 9,
          poly: [
            [-2.4, -0.85],
            [-13, -6],
            [-13, 6],
            [-2.4, 0.85],
          ],
          den: { right: T_XEP },
        },
      ],
    },
    { id: "h", type: "xe_dap", role: "hazard", label: "Xe đạp đi ngang phía sau" },
    { id: "tx", type: "nguoi_di_bo", role: "traffic", label: "Bạn (xuống xe xếp lại hành lý)", taiXeCua: "p", hien: { right: [1, 11.6] } },
  ] as ActorDu[];
  sai.story =
    "Hành lý chất cao kín kính sau, gương giữa chỉ còn thấy đồ đạc nhưng bạn vẫn lùi ra khỏi ô đỗ. Xe đạp đang đi trên lối chung ngay phía sau; đuôi xe ra tới nơi thì không ai kịp tránh.";
  dung.story =
    "Bạn xuống xe, xếp lại hành lý thấp hơn mép kính để nhìn được phía sau. Lùi thật chậm cho đuôi xe vừa ló ra, bạn thấy xe đạp đang tới nên dừng nhường; lối đi trống hẳn mới lùi tiếp rồi chạy ra.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Đuôi xe lùi ra lối đi đúng lúc xe đạp đi tới, kính sau bị hành lý che kín." };
  sc.camera = { huong: -1.25, canCanh: { right: T2 } }; // nhìn từ phía đuôi xe: thấy kính sau + lối đi
  khungTheoBan(sc);
  return { x0, tVa, vVa, tThay, tTiep, TT, thang, dur: [sai.duration, dung.duration] };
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
