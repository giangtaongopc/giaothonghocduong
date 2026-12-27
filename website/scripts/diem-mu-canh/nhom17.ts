// Bản vá nhóm 17 "Sạt lở và vật cản trên đường" (27/12/2026): dựng lại BM081, BM082, BM084, BM085 theo lời kể ngân hàng (ngân hàng không có BM083).
// Đường đèo dùng chung vách đá, sườn dốc của nhóm 16; đá rơi, đống đất, máy xúc, công nhân vẽ ở Sim/SatLo.tsx.
// Lúc "nhìn thấy" tính bằng đúng phép tính mảng tím của web (vatChe – nhom13.ts, 40 m; đỉnh dốc: người / rào cao 1,4 m).
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM081, BM082, BM084: Điều 12 khoản 1 (khoảng cách), khoản 3 điểm b, c, d, m; Điều 17 khoản 2 điểm c (bên có chướng ngại vật phải nhường);
//  – BM085: Điều 2 khoản 10 (người được giao nhiệm vụ hướng dẫn giao thông cũng là người điều khiển giao thông), Điều 11 khoản 2 điểm a, khoản 3
//    điểm b (dang tay: phía trước và phía sau phải dừng), Điều 12 khoản 3 điểm e (khu vực đang thi công).
// Biển theo QCVN 41:2024: W.228b "Đá lở" (vách bên phải), W.228d "Nền đường yếu", W.227 "Công trường", W.203b/c "Đường bị thu hẹp".
// Bán kính cua, độ dốc, bề rộng đường, kích thước đá, tốc độ, gia tốc, khoảng cách đặt biển là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, nhua, timLuc, vach, type P, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, PHAN_XA, TAY, tichPhan, vet, xe, XM } from "./nhom5.ts";
import { thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { duongMau, lanCanDoc, tron } from "./nhom8.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, phanh, tam } from "./nhom13.ts";
import { MEP_SUT } from "./nhom15.ts";
import { DIA_HINH, khoiNui, lucThay, nuiXa, TAI, taLuy, vachNui, XA, type Che, type Obj } from "./nhom16.ts";

const M = 3.7; // nửa bề rộng mặt đường
const CHAN = M + 0.9; // chân vách
const H = 9;
const hopXe = (x: number, y: number, h: number, L: number, W: number) => thanXe(x, y, h, -L / 2, L / 2, W / 2);
const daRoi = (x: number, y: number, l: number, w: number, h: number): Obj => ({
  kind: "rock",
  kieu: "da_roi",
  shape: "cyl",
  x: r2(x),
  y: r2(y),
  l,
  w,
  h,
  rot: 0,
});
const dongDat = (poly: P[], x: number, y: number, h: number): Obj => ({
  kind: "landslide",
  kieu: "dong_dat",
  shape: "poly",
  x,
  y,
  l: 1,
  w: 1,
  h,
  rot: 0,
  poly,
});
const raoDay = (poly: P[], them: Partial<Obj> = {}): Obj => ({
  kind: "rao_day",
  kieu: "rao_day",
  shape: "poly",
  x: 0,
  y: 0,
  l: 1,
  w: 1,
  h: 0.9,
  rot: 0,
  poly,
  ...them,
});
const deu = (v: number) => tichPhan(() => v, v, 90);
/** Xe ngược chiều chỉ có ở Nên làm: đứng khuất ở đầu cảnh tới lúc `t0` rồi mới chạy (khỏi phải nới khung cảnh ra quá xa). */
const tuLuc = (v: number, t0: number) => tichPhan((t) => (t < t0 ? 0 : v), 0, 90);

// ───────────────────────── BM081 ─────────────────────────
/**
 * BM081 – cua phải gần 90° bán kính 32 m, vách núi sát mép trong; sau mưa đá lăn xuống đúng phần đường của Bạn ở cuối cua. Mặt đường còn ướt (phanh 4 m/s²).
 * Đừng làm: vào cua hơn 40 km/h → thấy đá thì không đủ quãng dừng.
 * Nên làm (Điều 12 khoản 3 điểm b, d, m; W.201b, W.228b): giảm còn 18 km/h trước cua, thấy đá thì dừng, nhường xe ngược chiều rồi đi chậm qua phần đường
 * còn trống, không đè vạch liền, không nán lại dưới vách.
 */
export function vaBM081(sc: SceneJson) {
  const R = 32;
  const GOC = 1.5;
  const d: P = [Math.cos(GOC), -Math.sin(GOC)];
  /** Đường song song tim đường, lệch `s` m sang trái (phía ngoài cua). */
  const song = (s: number, a = -XA, b = XA, n = 28): P[] => {
    const c = cungTron(0, -R, R + s, BAC, BAC - GOC, n);
    const e = c[c.length - 1];
    return [[a, s], ...c, [r2(e[0] + b * d[0]), r2(e[1] + b * d[1])]];
  };
  /** Điểm trên đường: u = quãng dọc tim đường (0 = đầu cua). */
  const diem = (u: number, s: number): P => {
    if (u < 0) return [u, s];
    const a = Math.min(u / R, GOC);
    const du = Math.max(0, u - GOC * R);
    return [(R + s) * Math.sin(a) + du * d[0], -R + (R + s) * Math.cos(a) + du * d[1]];
  };
  const dai = (a: number, b: number, kind: string): Vung => ({ kind, z: 0, poly: [...song(a), ...song(b).reverse()] });
  const chia = (t: number): P[] => {
    const c = cungTron(0, -R, R - t, BAC, BAC - GOC, 7);
    const e = c[c.length - 1];
    return [...[-75, -60, -45, -30, -15].map((x): P => [x, -t]), ...c, ...[15, 30, 45, 60].map((k): P => [e[0] + k * d[0], e[1] + k * d[1]])];
  };
  const [ngoai, trong] = [chia(CHAN), chia(CHAN + 12)];
  const khoi = ngoai.slice(1).map((q, i): P[] => [ngoai[i], q, trong[i + 1], trong[i]]);
  const che: Che[] = khoi.map((day) => ({ day, dinh: H }));
  // đá: một tảng lớn, vài tảng nhỏ trong phần đường của Bạn (lệch 1,8–3,7 m về phía vách)
  const AD = 1.22;
  const uD = AD * R;
  const [hx, hy] = diem(uD, -2.75);
  const da = [
    [-0.1, -2.7, 1.5, 1.35, 0.95],
    [0.75, -2.15, 0.6, 0.5, 0.4],
    [-0.95, -3.2, 0.7, 0.75, 0.5],
    [0.7, -3.35, 0.8, 0.6, 0.55],
    [1.5, -4.1, 0.9, 0.8, 0.6],
    [-1.8, -4.15, 0.6, 0.5, 0.4],
  ].map(([u, s, l, w, h]) => daRoi(...diem(uD + u, s), l, w, h));
  Object.assign(sc, {
    ground: [{ kind: "grass", z: 0, poly: song(-CHAN) }, dai(-CHAN, -M, "gravel"), dai(-M, M, "asphalt"), dai(M, M + 1.3, "gravel")],
    markings: [
      vach("solid", "yellow", song(0, -45, 30), 0.15),
      vach(
        "dashed",
        "yellow",
        [
          [-XA, 0],
          [-45, 0],
        ],
        0.15,
      ),
      vach("dashed", "yellow", [song(0, 0, XA).at(-1)!, song(0, 0, 30).at(-1)!], 0.15),
      vach("solid", "white", song(M - 0.2), 0.12),
      vach("solid", "white", song(-M + 0.2), 0.12),
    ],
    objects: [
      vachNui(song(-CHAN, -150, 150, 18), H),
      ...khoi.map((k) => khoiNui(k, H)),
      taLuy(song(M + 1.3), song(M + 13)),
      ...lanCanDoc(song(M + 0.75, -90, 70, 16), 4),
      ...da,
      nuiXa(95, 60, 90, 56),
      nuiXa(130, -50, 95, 62),
      nuiXa(-20, 120, 85, 50),
    ],
    signs: [
      { code: "W.228b", x: -48, y: -(M + 0.45), facing: 0, label: "Đá lở" },
      { code: "W.201b", x: -36, y: -(M + 0.45), facing: 0, label: "Chỗ ngoặt nguy hiểm vòng bên phải" },
    ],
    labels: [],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: DIA_HINH,
    bounds: [-30, -56, 44, 12],
    camera: { toanCanhDoc: true },
  });
  const X0 = -60;
  /** Đường chạy của Bạn: lệch tim đường s(u). */
  const dgS = (s: (u: number) => number) => {
    const t: P[] = [];
    for (let u = X0; u < GOC * R + 120; u += 0.15) t.push(diem(u, s(u)));
    return duongMau(t);
  };
  const YB = -1.95;
  const than = hopXe(hx, hy, -AD, 2.2, 1.9);
  const V = 11.5; // 41 km/h
  const A = 4;
  const dgSai = dgS(() => YB);
  const cd = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, A, tD);
  const thay = (S: ReturnType<typeof xe>) =>
    lucThay(
      (t) => tam(S, t, XM),
      () => [hx, hy],
      () => che,
    );
  const tThay = r2(thay(xe(dgSai, cd(), XM)));
  const S1 = xe(dgSai, cd(tThay + PHAN_XA), XM);
  const tVa = r2(timLuc(tThay, 20, (t) => chongLan(S1.than(t), than)) + 0.02);
  if (!(tVa > tThay)) throw new Error("BM081: không va chạm");
  const vVa = kmh(cd(tThay + PHAN_XA).v(tVa));
  const Ss = xe(dgSai, cd(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const VC = 7;
  const dgC = (u0: number, t0: number) => {
    const t: P[] = [];
    for (let u = u0; u > -90; u -= 0.15) t.push(diem(u, 1.9));
    return xe(duongMau(t), tuLuc(VC, t0), XM);
  };

  // Nên làm
  const VD = 5; // 18 km/h
  const YQ = -0.85; // phần đường còn trống, chưa tới vạch liền
  const uDung = uD - 1.1 - 7 - XM.truoc; // trục sau khi dừng: đầu xe cách đá 7 m
  const dgD = dgS((u) => YB + (YQ - YB) * tron(uDung + 0.4, uD - 1.9, u) * (1 - tron(uD + 2.5, uD + 9, u)));
  const qDung = quangTheoU(dgD, uDung, diem);
  const cdD = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t < 0.8 ? V : t < tDi ? Math.min(huongToi(v, VD, 1, 1.8, dt), kipDung(q, qDung, 1.6)) : huongToi(v, 2.6, 0.9, 2, dt)), V, 90);
  const tSeen = r2(thay(xe(dgD, cdD(Infinity), XM)));
  const tDung = dungHan(cdD(Infinity), 3);
  if (tDung < tSeen + PHAN_XA) throw new Error("BM081: Nên làm dừng quá sớm");
  const tC = r2(tDung + 2 - 45 / VC);
  const C = dgC(uDung + 45, tC);
  const tDi = r2(timLuc(tDung, 60, (t) => Math.hypot(C.truc(t).x - diem(uDung, 0)[0], C.truc(t).y - diem(uDung, 0)[1]) > 6 && t > tDung + 2) + 1);
  const D = xe(dgD, cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => cdD(tDi).q(t) > qDung + 22, 0.05));
  khongCham("BM081", dung.duration, D, [() => than, C.than]);
  dung.tracks = { p: vet(D, dung.duration), c: vet(C, dung.duration) };
  const tXN = (S: typeof D) => r2(timLuc(0, 40, (t) => S.truc(t).x > -27));
  // qua đá xong vẫn còn trong cua phải: bật lại xi nhan phải tới khi ra khỏi cua
  const tVe = r2(
    Math.max(
      tDi + 3.3,
      timLuc(tDi, 90, (t) => cdD(tDi).q(t) > qDung + 11),
    ),
  );
  const tRaCua = r2(
    Math.max(
      tVe + 3,
      timLuc(tDi, 90, (t) => cdD(tDi).q(t) > quangTheoU(dgD, GOC * R, diem)),
    ),
  );
  dung.xiNhan = {
    p: [
      [tXN(D), r2(tDung + 0.5), -1],
      [r2(tDi - 1.5), r2(tDi + 3), 1],
      [tVe, tRaCua, -1],
    ],
    // với xe ngược chiều đây là cua trái: bật từ trước cua, giữ tới khi ra hẳn đoạn thẳng
    c: [[Math.max(0, tC), r2(timLuc(Math.max(0, tC), 90, (t) => C.truc(t).x < 0)), 1]],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration) };
  sai.xiNhan = { p: [[tXN(Ss), tVa, -1]] };
  ketSai(
    sc,
    tVa,
    [
      { t: tXN(Ss), type: "xi_nhan", by: "p", huong: -1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "da_roi", role: "hazard", label: "Đá rơi", static: [r2(hx), r2(hy), -AD] },
    { id: "c", type: "xe_may", role: "traffic", label: "Xe máy ngược chiều", color: "#e8590c", hien: { right: [Math.max(0, tC), 999] } },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tXN(D), type: "xi_nhan", by: "p", huong: -1 },
    { t: r2(timLuc(0, 40, (t) => D.truc(t).x > -8)), type: "coi", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDi - 1.5), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDi - 0.9), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    'Trời vừa tạnh mưa, mặt đường còn ướt. Bạn đi qua biển "Đá lở" và biển chỗ ngoặt nguy hiểm mà vẫn vào cua hơn 40 km/h. Đá vừa lăn từ vách núi xuống đúng phần đường của bạn, vách núi che nên gần hết cua bạn mới thấy. Bạn phanh nhưng không đủ quãng để dừng.';
  dung.story =
    'Thấy biển "Đá lở" và biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h trước khi vào cua, bật xi nhan và bấm còi. Thấy đá nằm trên đường, bạn còn đủ quãng để dừng lại từ xa. Bạn nhường xe máy ngược chiều, nhìn lên vách núi và nhìn quanh, rồi đi chậm qua phần đường còn trống mà không đè vạch liền. Đừng dừng lâu dưới vách núi: đá có thể rơi tiếp. Nếu đá chắn hết đường thì quay lại và báo cho người lớn.';
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Vách núi phía trong cua che kín chỗ đá rơi; phải đi đủ chậm để dừng được trong quãng đường mình nhìn thấy.",
  };
  return { tThay, tVa, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}
/** Quãng đường (theo đường chạy) lúc tới vị trí u dọc tim đường. */
function quangTheoU(dg: ReturnType<typeof duongMau>, u: number, diem: (u: number, s: number) => P) {
  const S = xe(dg, deu(1), XM);
  const [x, y] = diem(u, 0);
  let tot = [Infinity, 0];
  for (let t = 0; t < 90; t += 0.02) {
    const p = S.truc(t);
    const k = Math.hypot(p.x - x, p.y - y);
    if (k < tot[0]) tot = [k, t];
  }
  return tot[1];
}

// ───────────────────────── đường thẳng dưới vách núi (BM082, BM085) ─────────────────────────
/** Đường đèo thẳng theo hướng đông: vách núi sát bên phải Bạn (nam), sườn dốc xuống vực bên trái (bắc). */
function duongVach(sc: SceneJson, objects: Obj[], signs: unknown[]) {
  const nen = (kind: string, y0: number, y1: number): Vung => ({ kind, z: 0, poly: chuNhat(-XA, y0, XA, y1) });
  const ngang = [-XA, -80, -40, 0, 40, 80, XA];
  Object.assign(sc, {
    ground: [nen("grass", -60, -CHAN), nen("gravel", -CHAN, -M), nhua(chuNhat(-XA, -M, XA, M)), nen("gravel", M, M + 1.3)],
    markings: [
      ...doanX(0, [[-XA, XA]], "dashed", "yellow"),
      ...doanX(M - 0.2, [[-XA, XA]], "solid", "white", 0.12),
      ...doanX(-M + 0.2, [[-XA, XA]], "solid", "white", 0.12),
    ] as Vach[],
    objects: [
      vachNui(chuNhat(-140, -45, 140, -CHAN), H),
      ...Array.from({ length: 12 }, (_, i) => khoiNui(chuNhat(-90 + i * 15, -CHAN - 12, -75 + i * 15, -CHAN), H)),
      taLuy(
        ngang.map((x): P => [x, M + 1.3]),
        ngang.map((x, i): P => [x, M + 12 + (i % 2) * 2]),
      ),
      ...lanCanDoc(
        [
          [-100, M + 0.75],
          [100, M + 0.75],
        ],
        4,
      ),
      nuiXa(60, 120, 95, 58),
      nuiXa(-50, 130, 90, 52),
      nuiXa(170, 20, 90, 64),
      ...objects,
    ],
    signs,
    labels: [],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: DIA_HINH,
    camera: { toanCanhDoc: true },
  });
}

// ───────────────────────── BM082 ─────────────────────────
/**
 * BM082 – đất đá sạt từ vách núi lấn hết phần đường bên phải, đã có cọc tiêu + dây rào; xe tải đi trước che kín.
 * Đừng làm: bám sát xe tải → xe tải tránh sang mới thấy, đánh lái gấp vẫn đâm vào đống đất.
 * Nên làm (Điều 12 khoản 1, khoản 3 điểm b, m; Điều 17 khoản 2 điểm c; W.228b): giữ khoảng cách, dừng trước rào, nhường xe ngược chiều, đi chậm qua.
 */
export function vaBM082(sc: SceneJson) {
  const RX = 5.6;
  const RY = -1.15;
  const DAT: P[] = [
    [-4.6, -4.7],
    [-4.1, -3.4],
    [-3.5, -2.3],
    [-2.2, -1.6],
    [-0.6, -1.45],
    [1.1, -1.55],
    [2.5, -1.8],
    [3.6, -2.7],
    [4.2, -3.7],
    [4.7, -4.7],
    [1.5, -5.4],
    [-1.8, -5.4],
  ];
  const RAO: P[] = [
    [-RX, -4.35],
    [-RX, -2.5],
    [-RX, RY],
    [-RX / 2, RY],
    [0, RY],
    [RX / 2, RY],
    [RX, RY],
    [RX, -2.5],
    [RX, -4.35],
  ];
  const rao = raoDay(RAO);
  duongVach(
    sc,
    [dongDat(DAT, 0.1, -4.2, 2.1), daRoi(-2.9, -2.1, 0.7, 0.6, 0.45), daRoi(3.6, -2.2, 0.55, 0.6, 0.4), rao],
    [
      { code: "W.228b", x: -58, y: -(M + 0.45), facing: 0, label: "Đá lở" },
      { code: "W.228a", x: 58, y: M + 0.45, facing: Math.PI, label: "Đá lở" },
    ],
  );
  const HO: P = [0, -2.5];
  const thanDat = hopXe(HO[0], HO[1], 0, 7, 2.4); // khớp dat_lo trong vocab
  const thanRao = thanXe(0, (RY - 4.35) / 2, 0, -RX - 0.2, RX + 0.2, (RY + 4.35) / 2 + 0.15);
  const V = 12; // 43 km/h
  const YT = -1.75;
  const LECH = 2.2;
  const RT = 50;
  const lenL = 2 * RT * Math.sin(Math.acos(1 - LECH / (2 * RT)));
  const xLech = -RX - 1 - TAI.truoc - lenL;
  const XT0 = -72;
  const giu = RX + 1.5 - TAI.sau - (xLech + lenL);
  const chayXa = tichPhan((_t, q) => (q < 110 - XT0 ? V : 0), V, 90); // đi khuất thì ẩn, không chạy quá đoạn đường đã dựng
  const T = xe(duongTrucSau(XT0, YT, 0, [{ thang: xLech - XT0 }, ...doiLan(LECH, RT), { thang: giu }, ...doiLan(-LECH, RT), { thang: 400 }]), chayXa, TAI);
  for (let t = 0; t < 30; t += 0.05) if (chongLan(T.than(t), thanRao)) throw new Error("BM082: xe tải quẹt rào");
  const tLech = (xLech - XT0) / V;
  const tVeT = (xLech - XT0 + lenL + giu) / V;
  const xiT: [number, number, 1 | -1][] = [
    [r2(tLech - 1), r2(tLech + lenL / V), 1],
    [r2(tVeT - 0.8), r2(tVeT + lenL / V), -1],
  ];
  const cheT = (t: number): Che[] => [{ day: T.than(t), dinh: 3.2 }];
  const YB = -1.95;
  const x0 = (g: number) => XT0 + TAI.sau - g - XM.truoc;
  /** Đánh lái gấp sang trái 0,35 m kể từ quãng q. */
  const dgSai = (g: number, q = 300) => duongTrucSau(x0(g), YB, 0, [{ thang: q }, ...doiLan(0.35, 14), { thang: 300 }]);
  const cd = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 4, tD); // vừa phanh vừa đánh lái, đường còn đất cát
  const thay = (S: ReturnType<typeof xe>) =>
    lucThay(
      (t) => tam(S, t, XM),
      () => HO,
      cheT,
      30,
    );
  let tot: { g: number; tThay: number; tVa: number; v: number } | null = null;
  for (let g = 3.5; g < 12; g += 0.1) {
    const tThay = thay(xe(dgSai(g), cd(), XM));
    if (tThay < 1) continue;
    const S = xe(dgSai(g, V * (tThay + PHAN_XA)), cd(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 20, (t) => chongLan(S.than(t), thanDat), 0.02);
    if (tVa < 0 || timLuc(0, tVa, (t) => chongLan(S.than(t), T.than(t)), 0.05) >= 0) continue;
    const v = cd(tThay + PHAN_XA).v(tVa);
    if (v < 3.5 || tVa - tThay < 0.95) continue;
    if (!tot || Math.abs(g - 6) < Math.abs(tot.g - 6)) tot = { g: r2(g), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM082: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const Ss = xe(dgSai(tot.g, V * (tThay + PHAN_XA)), cd(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  rao.nga = { cach: "wrong", t: r2(timLuc(0, tVa, (t) => diemXe(Ss, t, XM.truoc)[0] > -RX, 0.02)), coc: 1 };

  const VC = 7;
  const C = (x: number, t0: number) => xe(duongTrucSau(x, 1.9, TAY, [{ thang: 500 }]), tuLuc(VC, t0), XM);
  // Nên làm: cách xe tải 32 m (gần 3 giây), dừng trước rào 8 m
  const X0D = x0(32);
  const qD = -RX - 8 - XM.truoc - X0D;
  const YQ = 0.15;
  const dgD = duongTrucSau(X0D, YB, 0, [{ thang: qD + 0.3 }, ...doiLan(YQ - YB, 9), { thang: 2 * RX + 1 }, ...doiLan(YB - YQ, 9), { thang: 300 }]);
  const tSeen = r2(thay(xe(dgD, cd(), XM)));
  const cdD = (tDi: number) =>
    tichPhan(
      (t, q, v, dt) => (t < tSeen + PHAN_XA ? V : t < tDi ? Math.min(huongToi(v, 4.5, 1, 2.2, dt), kipDung(q, qD, 2)) : huongToi(v, 2.8, 0.9, 2, dt)),
      V,
      90,
    );
  const tDung = dungHan(cdD(Infinity), tSeen + 1);
  const tC = r2(tDung + 3 - 75 / VC);
  const Cx = C(X0D + qD + 75, tC);
  for (let t = 0; t < 30; t += 0.05) if (chongLan(T.than(t), Cx.than(t))) throw new Error("BM082: xe tải chạm xe ngược chiều");
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Cx, t, XM.sau)[0] < X0D + qD - 1) + 1.6);
  const D = xe(dgD, cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x > 17));
  khongCham("BM082", dung.duration, D, [T.than, Cx.than, () => thanRao]);
  dung.tracks = { p: vet(D, dung.duration), t: vet(T, dung.duration), c: vet(Cx, dung.duration) };
  const tVe = r2(timLuc(tDi, 90, (t) => D.truc(t).x > RX - 1));
  dung.xiNhan = {
    p: [
      [r2(tDi - 1.4), r2(tDi + 3.6), 1],
      [tVe, r2(tVe + 3.5), -1],
    ],
    t: xiT,
    c: [],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), t: vet(T, sai.duration) };
  sai.xiNhan = { p: [], t: xiT };
  ketSai(
    sc,
    tVa,
    [
      { t: xiT[0][0], type: "xi_nhan", by: "t", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "dat_lo", role: "hazard", label: "Đất đá sạt lở", static: [HO[0], HO[1], 0] },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải phía trước", color: "#f59f00", hien: { wrong: [0, 999], right: [0, r2((105 - XT0) / V)] } },
    { id: "c", type: "xe_may", role: "traffic", label: "Xe máy ngược chiều", color: "#e8590c", hien: { right: [Math.max(0, tC), 999] } },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.5, type: "giu_khoang_cach", by: "p" },
    { t: xiT[0][0], type: "xi_nhan", by: "t", huong: 1 },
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
    'Bạn đi qua biển "Đá lở" mà vẫn bám sát xe tải, thùng xe che kín phía trước. Xe tải tránh sang trái, lúc đó bạn mới thấy dây rào và đống đất đá sạt từ vách núi xuống. Bạn vừa phanh vừa đánh lái gấp nhưng quá gần, xe tông đứt dây rào và đâm vào đống đất.';
  dung.story =
    'Thấy biển "Đá lở", bạn giữ khoảng cách gần 3 giây sau xe tải nên khi xe tải tránh sang trái, bạn thấy đống đất đá từ xa. Bạn giảm tốc, dừng trước dây rào và nhường xe máy ngược chiều. Đường trống, bạn xi nhan, quay đầu nhìn rồi đi chậm bên ngoài dây rào. Nếu đất đá còn rơi hoặc không nhìn rõ phía trước thì không đi qua: quay lại và báo cho người lớn.';
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thùng xe tải che đống đất đá: bám sát thì chỉ thấy khi xe tải đã tránh sang." };
  Object.assign(sc, { bounds: [-34, -10, 24, 10] });
  return { ...tot, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM084 ─────────────────────────
/**
 * BM084 – đường qua đồi, đỉnh dốc cao 4,3 m (dốc 13 %); ngay sau đỉnh, mép phải mặt đường bị sụt, có cọc tiêu + dây rào, biển W.228d ở hai chân dốc.
 * Đừng làm: vượt đỉnh dốc gần 50 km/h → thấy thì không đủ quãng dừng.
 * Nên làm (Điều 12 khoản 3 điểm b, c, d; Điều 17 khoản 2 điểm c): qua đỉnh dốc chậm, dừng trước rào, nhường xe ngược chiều, đi thật chậm sát tim đường.
 */
export function vaBM084(sc: SceneJson) {
  const g = 0.13;
  const [c, a, b] = [4, 30, 40]; // nửa đoạn cong ở đỉnh, đầu và cuối đoạn cong ở chân dốc
  const DINH = g * (c / 2 + (a - c) + (b - a) / 2);
  const z = (x: number) => {
    const k = Math.abs(x);
    if (k >= b) return 0;
    if (k >= a) return (g * (b - k) ** 2) / (2 * (b - a));
    return k <= c ? DINH - (g * k * k) / (2 * c) : DINH - (g * c) / 2 - g * (k - c);
  };
  const profile: P[] = [];
  for (let x = -b; x <= b; x++) profile.push([x, Math.round(z(x) * 1000) / 1000]);
  const XD = 140;
  const LE = M + 1.2;
  const XH = 13;
  // mép sụt: thu lại để phần đường còn chắc đủ một xe máy đi mà không đè vạch liền
  const SUT = MEP_SUT.map(([x, y]): P => [r2(XH + x), r2(-LE + (y + 4.45) * 0.82)]);
  const nen = (kind: string, x0: number, y0: number, x1: number, y1: number) => ({ kind, z: 0, poly: chuNhat(x0, y0, x1, y1), doc: true });
  const [xa, xb] = [XH - 6, XH + 6];
  // giao mép sụt với mép đường y = −M (hai bên)
  const cat = (i: number, k: number): P => {
    const [p, q] = [SUT[i], SUT[k]];
    const s = (-M - p[1]) / (q[1] - p[1]);
    return [r2(p[0] + (q[0] - p[0]) * s), -M];
  };
  const n = SUT.length;
  const [ct, cp] = [cat(0, 1), cat(n - 2, n - 1)];
  const lung = SUT.slice(1, -1);
  const objects: Obj[] = [];
  for (const s of [-1, 1])
    for (let i = 0; i < 22; i++) {
      const x = -XD + 6 + i * 13 + (s > 0 ? 5 : 0);
      objects.push({ kind: "tree", shape: "box", x, y: s * (LE + 6 + (i % 3) * 2.5), l: 3.6, w: 3.6, h: 5.5, rot: 0, z0: r2(z(x)) });
    }
  const doc = { x: XH, z0: r2(z(XH)), doc: -Math.atan(g) };
  objects.push({ kind: "sinkhole", kieu: "sut_lun", shape: "poly", y: -3.5, l: 1, w: 1, h: 0.05, rot: 0, poly: SUT, ...doc });
  const RX = 5.2;
  const RY = -1.55;
  const RAO = (
    [
      [-RX, -4.75],
      [-RX, -3.1],
      [-RX, RY],
      [-RX / 2, RY],
      [0, RY],
      [RX / 2, RY],
      [RX, RY],
      [RX, -3.1],
      [RX, -4.75],
    ] as P[]
  ).map(([x, y]): P => [XH + x, y]);
  const rao = raoDay(RAO, doc);
  objects.push(rao, { ...nuiXa(120, 110, 95, 50), z0: 0 }, { ...nuiXa(-60, 140, 100, 44), z0: 0 }, { ...nuiXa(160, -70, 90, 46), z0: 0 });
  Object.assign(sc, {
    ground: [
      nen("grass", -XD, -45, XD, -LE),
      nen("grass", -XD, LE, XD, 45),
      nen("gravel", -XD, M, XD, LE),
      nen("gravel", -XD, -LE, xa, -M),
      nen("gravel", xb, -LE, XD, -M),
      nen("asphalt", -XD, -M, xa, M),
      nen("asphalt", xb, -M, XD, M),
      { kind: "asphalt", z: 0, doc: true, poly: [[xa, -M], ct, ...lung.filter((p) => p[1] > -M), cp, [xb, -M], [xb, M], [xa, M]] },
      { kind: "gravel", z: 0, doc: true, poly: [[xa, -LE], [SUT[0][0], -LE], ...SUT.slice(1, 3).filter((p) => p[1] < -M), ct, [xa, -M]] },
      { kind: "gravel", z: 0, doc: true, poly: [[xb, -LE], [xb, -M], cp, ...SUT.slice(-3, -1).filter((p) => p[1] < -M), [SUT[n - 1][0], -LE]] },
    ],
    markings: [
      ...doanX(0, [[-44, 44]], "solid", "yellow"),
      ...doanX(
        0,
        [
          [-XD, -44],
          [44, XD],
        ],
        "dashed",
        "yellow",
      ),
      ...doanX(M - 0.2, [[-XD, XD]], "solid", "white", 0.12),
      ...doanX(
        -M + 0.2,
        [
          [-XD, XH - 4.4],
          [XH + 4.6, XD],
        ],
        "solid",
        "white",
        0.12,
      ),
    ] as Vach[],
    objects,
    signs: [
      { code: "W.228d", x: -47, y: -(M + 0.75), facing: 0, label: "Nền đường yếu" },
      { code: "W.228d", x: 47, y: M + 0.75, facing: Math.PI, label: "Nền đường yếu" },
    ],
    labels: [],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: { y0: -45, y1: 45, profile },
    bounds: [-30, -10, 30, 10],
    camera: undefined,
  });
  const HO: P = [XH, -3.05];
  const thanHo = hopXe(HO[0], HO[1], 0, 6.4, 2); // khớp ho_sut trong vocab
  const thanRao = thanXe(XH, (RY - 4.75) / 2, 0, -RX - 0.2, RX + 0.2, (RY + 4.75) / 2 + 0.15);
  /** Đỉnh dốc che (docChe – tamNhin.ts): mắt 1,4 m, vật cần thấy 1,4 m. */
  const khuatDoc = (m: P) => {
    if (Math.hypot(HO[0] - m[0], HO[1] - m[1]) > 40) return true;
    const [zm, zt] = [z(m[0]) + 1.4, z(HO[0]) + 1.4];
    const k = Math.max(6, Math.ceil(Math.hypot(HO[0] - m[0], HO[1] - m[1]) / 2));
    for (let i = 1; i < k; i++) if (z(m[0] + ((HO[0] - m[0]) * i) / k) > zm + ((zt - zm) * i) / k + 0.05) return true;
    return false;
  };
  const thay = (S: ReturnType<typeof xe>) => r2(timLuc(0, 60, (t) => [0, 0.15, 0.3, 0.45].every((u) => !khuatDoc(tam(S, t + u, XM))), 0.02));
  const X0 = -64;
  const YB = -2.05;
  const V = 13; // 47 km/h
  const dgS = duongTrucSau(X0, YB, 0, [{ thang: 400 }]);
  const tThay = thay(xe(dgS, deu(V), XM));
  const cd = (tD = Infinity) => phanh(() => V, V, tThay + PHAN_XA, 4.5, tD); // đang xuống dốc nên phanh yếu hơn đường bằng
  const S1 = xe(dgS, cd(), XM);
  const tVa = r2(timLuc(tThay, 40, (t) => chongLan(S1.than(t), thanHo)) + 0.08);
  if (!(tVa > tThay)) throw new Error("BM084: không va chạm");
  const vVa = kmh(cd().v(tVa));
  const Ss = xe(dgS, cd(tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  rao.nga = { cach: "wrong", t: r2(timLuc(0, tVa, (t) => diemXe(Ss, t, XM.truoc)[0] > XH - RX, 0.02)), coc: 1 };

  // Nên làm
  const VC = 6;
  const C = (x: number, t0: number) => xe(duongTrucSau(x, 1.9, TAY, [{ thang: 500 }]), tuLuc(VC, t0), XM);
  const YQ = -0.62;
  const qD = XH - RX - 7 - XM.truoc - X0;
  const dgD = duongTrucSau(X0, YB, 0, [{ thang: qD + 0.2 }, ...doiLan(YQ - YB, 7), { thang: 2 * RX + 1.5 }, ...doiLan(YB - YQ, 9), { thang: 300 }]);
  const cdD = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t < 0.8 ? V : t < tDi ? Math.min(huongToi(v, 5, 1, 2, dt), kipDung(q, qD, 1.8)) : huongToi(v, 2.4, 0.9, 2, dt)), V, 90);
  const tSeen = thay(xe(dgD, cdD(Infinity), XM));
  const tDung = dungHan(cdD(Infinity), 3);
  if (tDung < tSeen + PHAN_XA) throw new Error("BM084: Nên làm dừng trước khi thấy");
  const tC = r2(tDung + 3 - 60 / VC);
  const Cx = C(X0 + qD + 60, tC);
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Cx, t, XM.sau)[0] < X0 + qD - 1) + 1.6);
  const D = xe(dgD, cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x > XH + RX + 9));
  khongCham("BM084", dung.duration, D, [Cx.than, () => thanRao]);
  for (let t = 0; t < dung.duration; t += 0.1) if (Math.max(...D.than(t).map((p) => p[1])) > -0.09) throw new Error("BM084: đè vạch liền lúc " + r2(t));
  dung.tracks = { p: vet(D, dung.duration), c: vet(Cx, dung.duration) };
  dung.xiNhan = { p: [[r2(tDi - 1.4), r2(tDi + 3), 1]], c: [] };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration) };
  sai.xiNhan = { p: [] };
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
    { id: "h", type: "ho_sut", role: "hazard", label: "Mặt đường sụt", static: [HO[0], HO[1], 0] },
    { id: "c", type: "xe_may", role: "traffic", label: "Xe máy ngược chiều", color: "#e8590c", hien: { right: [Math.max(0, tC), 999] } },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDi - 1.4), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDi - 1), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    'Bạn đi qua biển "Nền đường yếu" ở chân dốc mà vẫn lên dốc gần 50 km/h. Đỉnh dốc che kín phía bên kia. Qua gần tới đỉnh bạn mới thấy dây rào và chỗ mặt đường sụt ngay trước mặt, phanh khi đang xuống dốc nên không kịp dừng, xe tông đứt dây rào và lao xuống chỗ sụt.';
  dung.story =
    'Thấy biển "Nền đường yếu", bạn giảm còn khoảng 18 km/h từ chân dốc. Tới gần đỉnh, bạn thấy dây rào và chỗ sụt, còn đủ quãng để dừng hẳn. Nhường xe máy ngược chiều xong, bạn xi nhan, quay đầu nhìn rồi đi thật chậm bên ngoài dây rào, sát tim đường mà không đè vạch liền, tránh xa mép nền yếu. Nếu mặt đường còn nứt hoặc lún thêm thì không đi qua: quay lại và báo cho người lớn.';
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Đỉnh dốc che chỗ sụt nằm ngay bên kia: không thấy mặt đường phía trước thì phải giảm tốc." };
  return { DINH: r2(DINH), tThay, tVa, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM085 ─────────────────────────
const XUC: XeCung = { sau: -3, truoc: 3, nua: 1.3 }; // máy xúc 6 × 2,6 m (khớp may_xuc trong vocab), gốc ở tâm
/**
 * BM085 – máy xúc và xe tải dọn đất sạt chiếm phần đường bên phải, quây dây rào; công nhân cầm cờ gác đầu đoạn thi công. Xe tải che một công nhân khác ở
 * khoảng giữa hai xe. Đừng làm: Bạn không dừng theo hiệu lệnh, lách sát xe tải → công nhân vừa bước ra.
 * Nên làm (Điều 11 khoản 2 điểm a, khoản 3 điểm b; Điều 12 khoản 3 điểm e): dừng, chờ xe ngược chiều qua và công nhân cầm cờ cho đi rồi mới đi chậm qua.
 */
export function vaBM085(sc: SceneJson) {
  const RY = -0.35;
  const [KX, KY] = [-6.6, -2.05]; // tâm xe tải
  const [MX, MY] = [4.3, -2.1]; // tâm máy xúc
  const DAT: P[] = [
    [7.6, -4.7],
    [8, -3.3],
    [9, -2.3],
    [10.6, -1.9],
    [12, -2.4],
    [13, -3.4],
    [13.6, -4.7],
    [10.8, -5.4],
  ];
  duongVach(
    sc,
    [
      dongDat(DAT, 10.6, -4.3, 1.9),
      raoDay([
        [-13.4, -4.35],
        [-13.4, -2.4],
        [-13.4, RY],
        [-10.2, RY],
        [-6.4, RY],
        [-2.6, RY],
      ]),
      raoDay([
        [1, RY],
        [4.6, RY],
        [8.2, RY],
        [11.6, RY],
        [15, RY],
        [15, -2.4],
        [15, -4.35],
      ]),
    ],
    [
      { code: "W.227", x: -58, y: -(M + 0.45), facing: 0, label: "Công trường" },
      { code: "W.203c", x: -46, y: -(M + 0.45), facing: 0, label: "Đường bị thu hẹp về phía phải" },
      { code: "W.227", x: 58, y: M + 0.45, facing: Math.PI, label: "Công trường" },
      { code: "W.203b", x: 46, y: M + 0.45, facing: Math.PI, label: "Đường bị thu hẹp về phía trái" },
    ],
  );
  const thanK = hopXe(KX, KY, 0, 7.5, 2.4);
  const thanM = thanXe(MX, MY, 0, XUC.sau, XUC.truoc, XUC.nua);
  const che: Che[] = [
    { day: thanK, dinh: 3.2 },
    { day: thanM, dinh: 3.2 },
  ];
  const G: P = [-15.2, -1.85]; // công nhân cầm cờ
  const thanG = hopXe(G[0], G[1], 0, 0.5, 0.5);
  const thanRao = [thanXe(-8, (RY - 4.35) / 2, 0, -5.5, 5.5, (RY + 4.35) / 2 + 0.1), thanXe(8, (RY - 4.35) / 2, 0, -7.1, 7.1, (RY + 4.35) / 2 + 0.1)];
  const X0 = -58;
  const YB = -1.85;
  const YQ = 0.75; // Đừng làm: lách sát dây rào
  const V = 7.5; // 27 km/h
  const xLech = -27;
  const dgS = duongTrucSau(X0, YB, 0, [{ thang: xLech - X0 }, ...doiLan(YQ - YB, 16), { thang: 300 }]);
  const cd = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  const S0 = xe(dgS, cd(), XM);
  const XN = -0.8;
  const buoc = (tB: number): Moc => [
    [0, XN, -2.3],
    [tB, XN, -2.3],
    [tB + 3.3 / 1.4, XN, 1],
  ];
  let tot: { tB: number; tThay: number; tVa: number; v: number } | null = null;
  for (let tB = 3; tB < 9; tB += 0.05) {
    const m = buoc(tB);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      (t) => viTri(m, t),
      () => che,
      15,
    );
    if (tThay < 1) continue;
    const S = xe(dgS, cd(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 15, (t) => chongLan(S.than(t), thanNguoi(m, t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2) continue;
    const v = cd(tThay + PHAN_XA).v(tVa);
    if (v < 2.5) continue;
    if (!tot || v < tot.v) tot = { tB: r2(tB), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM085: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const Ss = xe(dgS, cd(tThay + PHAN_XA, tVa), XM);
  if (timLuc(0, tVa, (t) => [thanG, ...thanRao].some((k) => chongLan(Ss.than(t), k)), 0.05) >= 0) throw new Error("BM085: Đừng làm quẹt rào hoặc người gác");
  const mS: Moc = [...buoc(tot.tB).slice(0, 2), [tVa, ...viTri(buoc(tot.tB), tVa)]];
  const cham = diemXe(Ss, tVa, XM.truoc);

  // Nên làm: dừng cách người gác 5 m
  const YD = 1.35;
  const qD = G[0] - 5 - XM.truoc - X0;
  const dgD = duongTrucSau(X0, YB, 0, [{ thang: qD + 0.3 }, ...doiLan(YD - YB, 7.5), { thang: 26 }, ...doiLan(YB - YD, 9), { thang: 300 }]);
  const cdD = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t < 0.8 ? V : t < tDi ? Math.min(huongToi(v, 4.5, 1, 1.5, dt), kipDung(q, qD, 1.6)) : huongToi(v, 3, 0.9, 2, dt)), V, 90);
  const tDung = dungHan(cdD(Infinity), 3);
  const VC = 6;
  const tC = r2(tDung + 3.5 - 70 / VC);
  const Cx = xe(duongTrucSau(X0 + qD + 70, 1.9, TAY, [{ thang: 500 }]), tuLuc(VC, tC), XM);
  const tRa = r2(timLuc(tDung, 60, (t) => diemXe(Cx, t, XM.sau)[0] < G[0] - 1) + 0.8); // người gác hạ cờ, vẫy cho đi
  const tDi = r2(tRa + 1.4);
  const D = xe(dgD, cdD(tDi), XM);
  const mD: Moc = [[0, XN, -1.9]];
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, XM),
      () => [XN, -1.9],
      () => che,
      60,
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x > 19));
  khongCham("BM085", dung.duration, D, [Cx.than, () => thanG, ...thanRao.map((k) => () => k), () => thanNguoi(mD, 0)]);
  dung.tracks = { p: vet(D, dung.duration), h: vetNguoi(mD, dung.duration, BAC), c: vet(Cx, dung.duration) };
  const tVe = r2(timLuc(tDi, 90, (t) => D.truc(t).x > 9));
  dung.xiNhan = {
    p: [
      [r2(tDi - 1.2), r2(tDi + 3.4), 1],
      [tVe, r2(tVe + 3), -1],
    ],
    c: [],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vetNguoi(mS, sai.duration, BAC) };
  const tXN = r2((xLech - X0) / V - 1.2);
  sai.xiNhan = { p: [[tXN, r2(tXN + 3.2), 1]] };
  ketSai(
    sc,
    tVa,
    [
      { t: tXN, type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "cong_nhan", role: "hazard", label: "Công nhân" },
    { id: "g", type: "cong_nhan", role: "obstacle", label: "Công nhân cầm cờ", static: [G[0], G[1], TAY], raHieu: { wrong: 999, right: tRa } },
    { id: "k", type: "xe_tai", role: "obstacle", label: "Xe tải chở đất", color: "#e8590c", static: [KX, KY, 0] },
    { id: "x", type: "may_xuc", role: "obstacle", label: "Máy xúc", static: [MX, MY, 0] },
    { id: "c", type: "xe_may", role: "traffic", label: "Xe máy ngược chiều", color: "#1c7ed6", hien: { right: [Math.max(0, tC), 999] } },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDi - 1.2), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDi - 0.9), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    "Xe tải và máy xúc đang dọn đất sạt, chiếm hết phần đường bên phải. Công nhân cầm cờ dang hai tay báo dừng nhưng bạn không dừng, lách sát dây rào để đi tiếp. Thân xe tải che một công nhân khác vừa bước ra từ khoảng trống giữa hai xe. Bạn thấy người đó khi đã quá gần, phanh không kịp.";
  dung.story =
    'Thấy biển "Công trường", bạn giảm tốc và dừng trước công nhân cầm cờ. Xe máy ngược chiều đi qua đoạn hẹp trước. Khi công nhân hạ cờ và vẫy cho đi, bạn xi nhan, nhìn lại rồi đi chậm bên ngoài dây rào, chừa khoảng trống với xe tải và máy xúc vì có thể có người ở giữa hai xe.';
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thân xe tải che công nhân ở khoảng trống trước đầu xe; người lái máy cũng khó thấy họ." };
  Object.assign(sc, { bounds: [-34, -10, 24, 10] });
  return { ...tot, vVa, tSeen, tDung, tRa, tDi, dur: [sai.duration, dung.duration] };
}
