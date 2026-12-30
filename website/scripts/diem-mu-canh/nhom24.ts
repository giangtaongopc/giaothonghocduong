// Bản vá nhóm 24 "Bãi giữ xe và tầng hầm" (30/12/2026): dựng lại BM117, BM120 theo lời kể ngân hàng (ngân hàng không có BM116, BM118, BM119).
// Hình tầng hầm (vách, trần, đèn, cột sơn vàng đen, gương cầu lồi soi thật) vẽ ở Sim/TangHam.tsx; vách, trần chỉ vẽ MẶT TRONG nên góc Toàn cảnh nhìn
// xuyên được vào hầm, còn Mắt bạn thì kín. Phần che tầm nhìn là các khối ngắn "khoi_che" chạy dọc vách.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM117: Điều 10 khoản 1 (đi bên phải, đúng làn), Điều 12 khoản 3 điểm c (tầm nhìn bị hạn chế), d (đường vòng, dốc), Điều 11 khoản 2 điểm d + vạch 1.2;
//  – BM120: Điều 12 khoản 3 điểm c, Điều 18 khoản 3 điểm a (có tín hiệu khi ra khỏi vị trí đỗ xe).
// Bề rộng lối đi, độ dốc, chiều cao trần, tốc độ, gia tốc là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, duongTrucSau, r2, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, timLuc, vach, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, matXeMay, OTO, PHAN_XA, SUV, TAY, tichPhan, vet, xe, XM, type CD } from "./nhom5.ts";
import { banQuanSat, ketDung, ketSai, khongCham, tam } from "./nhom13.ts";
import { lucThay, type Che, type Obj } from "./nhom16.ts";

const VAN: XeCung = { sau: -1.05, truoc: 4.25, nua: 0.975 }; // xe van 5,3 × 1,95 m
const TRAN = 2.75; // chiều cao trần hầm
const lam = (ds: P[]): P[] => ds.map(([x, y]): P => [r2(x), r2(y)]);
const da = (kieu: string, poly: P[], h: number, them: Partial<Obj> = {}): Obj => ({
  kind: kieu,
  kieu,
  shape: "poly",
  x: 0,
  y: 0,
  l: 1,
  w: 1,
  h,
  rot: 0,
  poly: lam(poly),
  ...them,
});
/** Vách hầm: đường gấp khúc hở, lòng hầm nằm bên TRÁI theo chiều đi của đường; `h` = cao độ đỉnh vách. */
const vachHam = (duong: P[], h: number, them: Partial<Obj> = {}) => da("vach_tang_ham", duong, h, them);
const tran = (poly: P[], den: P[][]) => da("tran_tang_ham", poly, 0.1, { z0: TRAN, den: den.map(lam) });
/** Khối che tầm nhìn (không vẽ) dày 0,4 m phía ngoài vách, chia đoạn ≤ 6 m vì web chỉ đổ bóng 40 m sau vật. */
function cheVach(duong: P[], h: number): Obj[] {
  const out: Obj[] = [];
  for (let i = 1; i < duong.length; i++) {
    const [a, b] = [duong[i - 1], duong[i]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.ceil(L / 6);
    const [nx, ny] = [((b[1] - a[1]) / L) * 0.4, (-(b[0] - a[0]) / L) * 0.4]; // sang phải = ra ngoài lòng hầm
    const p = (k: number): P => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
    for (let k = 0; k < n; k++) {
      const [u, v] = [p(k), p(k + 1)];
      out.push({ ...da("khoi_che", [u, v, [v[0] + nx, v[1] + ny], [u[0] + nx, u[1] + ny]], h), kind: "tunnel_wall" });
    }
  }
  return out;
}
const cheCua = (ds: Obj[]): Che[] => ds.map((o) => ({ day: o.poly as P[], dinh: o.h as number }));
const nen = (kind: string, poly: P[], them = {}): Vung => ({ kind, z: 0, poly: lam(poly), ...them }) as Vung;
const LUC = (den: number, dk: (t: number) => boolean, tu = 0) => r2(timLuc(tu, den, dk, 0.02));

// ───────────────────────── BM117 ─────────────────────────
/**
 * BM117 – hành lang tầng hầm chạy về bắc (tim x = 0) cong phải 90° quanh tâm (6; 0) rồi lên dốc về đông (tim y = 6), cao 2,85 m, dốc 15 %. Hai chiều, mỗi
 * chiều 3,5 m, vạch tim liền. Bạn đi làn trong (sát góc vách), ô tô đi xuống ở làn ngoài.
 * Đừng làm: tăng tốc vào cua, xe văng rộng qua vạch tim, gặp ô tô vừa xuống hết dốc.
 * Nên làm: giảm tốc, nhìn gương cầu lồi thấy ô tô, dừng ở làn của mình trước khúc cong, ô tô qua rồi mới lên dốc.
 */
export function vaBM117(sc: SceneJson) {
  const N = 3.5;
  const RC = 6;
  const LAN = 1.75;
  const Y0 = -46;
  const H = 2.85;
  const [X1, X2, XM_] = [8, 30, 72]; // chân dốc, đỉnh dốc, hết sân
  const cungTrong = cungTron(RC, 0, RC - N, Math.PI, BAC, 10);
  const cungNgoai = cungTron(RC, 0, RC + N, BAC, Math.PI, 18);
  const cungTim = cungTron(RC, 0, RC, Math.PI, BAC, 16);
  const trong: P[] = [[N, Y0], ...cungTrong, [X2, RC - N]];
  const ngoai: P[] = [[X2, RC + N], ...cungNgoai, [-N, Y0]];
  const che = cheVach(trong, H);
  const cheTinh = cheCua(che);
  const ground = [
    nen("concrete", [[-N, Y0], [N, Y0], ...cungTrong, [X1, RC - N], [X1, RC + N], ...cungNgoai]),
    nen("concrete", chuNhat(X1, RC - N, X2, RC + N), { doc: true }),
    nen("asphalt", chuNhat(X2, RC - N, XM_, RC + N), { doc: true }),
  ];
  const markings: Vach[] = [vach("solid", "yellow", lam([[0, Y0], ...cungTim, [XM_ - 8, RC]]), 0.15)];
  const guong: P = [RC - (RC + N - 0.3) * Math.cos(Math.PI / 4), (RC + N - 0.3) * Math.sin(Math.PI / 4)];
  const TRAN_X = 13; // hết trần: từ đây dốc lộ thiên, hai bên là vách chắn đất
  const objects: Obj[] = [
    vachHam(trong, H),
    vachHam(ngoai, H, { matCat: true }),
    vachHam(
      [
        [-N, Y0],
        [N, Y0],
      ],
      H,
      { mau: "#1A2025" },
    ),
    tran([[-N, Y0], [N, Y0], ...cungTrong, [TRAN_X, RC - N], [TRAN_X, RC + N], ...cungNgoai], [[[0, Y0], ...cungTim, [TRAN_X, RC]]]),
    // đất và sân quanh dốc (mặt trên ngang mặt đất); phía bắc, phía tây để trống cho máy Toàn cảnh nhìn vào lòng hầm
    da("khoi_dat", [[N + 0.4, Y0], [XM_, Y0], [XM_, RC - N], [RC, RC - N - 0.4], ...cungTron(RC, 0, RC - N - 0.4, BAC, Math.PI, 8)], H, { mau: "#B9B4A7" }),
    da("khoi_dat", chuNhat(X2, RC + N, XM_, 40), H, { mau: "#8BBF5A" }),
    // mặt cắt đất phía máy quay: chỗ này ngoài đời là đất đặc sau vách, vẽ màu đất cho rõ là mô hình cắt ra
    da("khoi_dat", [...ngoai, [-60, Y0], [-60, 40], [X2, 40]], 0.02, { mau: "#A58F72" }),
    { kind: "guong_cau", kieu: "guong_cau", shape: "cyl", x: r2(guong[0]), y: r2(guong[1]), l: 1, w: 1, h: 2.1, rot: -Math.PI / 4, soi: -0.18 },
    { kind: "building", shape: "box", x: 34, y: -19, l: 34, w: 14, h: 15, rot: 0 },
    ...[36, 46, 56].map((x): Obj => ({ kind: "tree", shape: "cyl", x, y: 15, l: 3, w: 3, h: 5.5, rot: 0, z0: H })),
    ...[RC - N - 0.3, RC + N + 0.3].map((y): Obj => ({
      kind: "guardrail",
      shape: "box",
      x: (TRAN_X + X2) / 2,
      y: r2(y),
      l: X2 - TRAN_X,
      w: 0.12,
      h: 0.9,
      rot: 0,
      z0: H,
    })),
    ...che,
  ];
  Object.assign(sc, {
    ground,
    markings,
    objects,
    signs: [],
    labels: [
      { x: 19, y: 11, text: "Dốc lên mặt đất" },
      { x: -8.5, y: -16, text: "Lối trong tầng hầm" },
    ],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: {
      y0: RC - N,
      y1: RC + N,
      profile: [
        [X1, 0],
        [X1 + 3, 0.225],
        [X2 - 3, 2.625],
        [X2, H],
      ],
    },
    camera: { huong: -Math.PI / 4, om: ["h"] },
    bounds: [-11, -38, 42, 14],
  });

  const YB = -27;
  const oto = (x0: number) => duongTrucSau(x0, RC + LAN, TAY, [{ thang: x0 - RC }, { cung: RC + LAN, goc: BAC }, { thang: 80 }]);
  const VH = 3.3;
  const cdH = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 5 * dt) : VH), VH, 60, tD);
  // Đừng làm: ôm cua bán kính lớn hơn nên hết cua thì đã ở làn ngược chiều. Đang nghiêng xe nên phanh yếu (3,5 m/s²)
  const RW = 6.6;
  const YW = 0.3;
  const dgS = duongTrucSau(LAN, YB, BAC, [{ thang: YW - YB }, { cung: RW, goc: BAC, phai: true }, { thang: 60 }]);
  const V0 = 4.2;
  const VS = 5.7;
  const T_TANG = 1.2;
  const cdS = (tP = Infinity, tD = Infinity) =>
    tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 3.5 * dt) : t < T_TANG ? V0 : huongToi(v, VS, 1, 1, dt)), V0, 60, tD);
  const S0 = xe(dgS, cdS(), XM);
  let tot: { x0: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x0 = 16; x0 <= 44; x0 += 0.25) {
    const H0 = xe(oto(x0), cdH(), OTO);
    const tThay = lucThay(
      (t) => matXeMay(S0, t),
      (t) => tam(H0, t, OTO),
      () => cheTinh,
    );
    if (tThay < 1) continue;
    const S = xe(dgS, cdS(tThay + PHAN_XA), XM);
    const Hx = xe(oto(x0), cdH(tThay + PHAN_XA), OTO);
    const tVa = timLuc(tThay, tThay + 4, (t) => chongLan(S.than(t), Hx.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.8) continue;
    // đâm khi đầu xe máy đã qua vạch tim, ô tô vẫn ở đúng làn của mình
    const mui = diemXe(S, tVa, XM.truoc);
    if (Math.hypot(Math.min(0, mui[0] - RC), mui[1]) < RC + 0.4) continue;
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v) tot = { x0, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM117: không va chạm");
  const { x0 } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  const Hs = xe(oto(x0), cdH(tThay + PHAN_XA, tVa), OTO);
  const lech = (p: P) => (p[0] < RC ? Math.hypot(p[0] - RC, Math.max(0, p[1])) : p[1]) - RC; // > 0 = đã qua vạch tim
  const tLan = LUC(tVa, (t) => lech(diemXe(Ss, t, XM.truoc)) > 0, 4);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const vVa = kmh(tot.v);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration) };
  sai.xiNhan = { p: [], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: T_TANG, type: "tang_toc", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: tLan, type: "lan_tim", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm
  const dgD = duongTrucSau(LAN + 0.35, YB, BAC, [{ thang: -YB }, { cung: RC - N + 1.4, goc: BAC, phai: true }, { thang: 80 }]);
  const qD = -YB - 3.4 - XM.truoc; // đầu xe dừng trước đầu cong 3,4 m
  const cdD = (tDi: number): CD =>
    tichPhan((t, q, v, dt) => (t >= tDi ? huongToi(v, 3.6, 1.1, 2, dt) : Math.min(t < 0.6 ? V0 : huongToi(v, 3.2, 1, 0.9, dt), kipDung(q, qD, 1.3))), V0, 80);
  const Hd = xe(oto(x0), cdH(), OTO);
  const D0 = xe(dgD, cdD(Infinity), XM);
  const tGuong = LUC(40, (t) => Math.hypot(matXeMay(D0, t)[0] - guong[0], matXeMay(D0, t)[1] - guong[1]) < 18 && tam(Hd, t, OTO)[0] < X2 - 5);
  const tDung = LUC(40, (t) => cdD(Infinity).v(t) < 0.03, 1);
  const tSeen = r2(
    lucThay(
      (t) => matXeMay(D0, t),
      (t) => tam(Hd, t, OTO),
      () => cheTinh,
    ),
  );
  const tDi = r2(LUC(60, (t) => diemXe(Hd, t, OTO.sau)[1] < -6 && diemXe(Hd, t, 0)[0] < 0) + 0.6);
  const D = xe(dgD, cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(LUC(80, (t) => D.truc(t).x > 21));
  khongCham("BM117", dung.duration, D, [Hd.than]);
  for (let t = 0; t < dung.duration; t += 0.1) if (D.than(t).some((p) => lech(p) > -0.4)) throw new Error("BM117: Nên làm chạm vạch tim lúc " + r2(t));
  dung.tracks = { p: vet(D, dung.duration), h: vet(Hd, dung.duration) };
  dung.xiNhan = { p: [], h: [] };
  ketDung(sc, [
    { t: 0.6, type: "giam_toc", by: "p" },
    { t: tGuong, type: "thay_guong", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô xuống dốc", color: "#E03131" },
  ];
  banQuanSat(sc);
  sai.story =
    "Bạn từ tầng hầm đi lên và tăng tốc ngay trước khúc cong. Vách hầm che kín dốc phía bên phải nên bạn không biết có ô tô đang xuống. Xe chạy nhanh nên cua rộng, lấn qua vạch liền sang làn bên kia, đúng lúc ô tô vừa xuống hết dốc.";
  dung.story =
    "Bạn giảm tốc trước khúc cong và nhìn gương cầu lồi ở góc vách. Trong gương có ô tô đang xuống dốc. Bạn dừng lại bên phải, trong làn của mình, chờ ô tô qua hẳn rồi mới đi chậm lên dốc.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Vách hầm và khúc cong che ô tô đang xuống dốc." };
  return { x0, tThay, tVa, tLan, vVa, tGuong, tDung, tSeen, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM120 ─────────────────────────
/**
 * BM120 – bãi giữ xe tầng hầm: lối đi chung hai chiều rộng 7 m dọc x, hai bên là ô đỗ sâu 5,7 m, cứ ba ô một cột. Ô giữa phía nam là chỗ để xe máy; bên trái
 * nó là cột hầm và xe van. Ô tô chạy từ trái sang ở làn sát dãy xe của Bạn.
 * Đừng làm: rồ ga lao ra, rẽ phải luôn. Nên làm: đi chậm, dừng ở đầu hàng đỗ, xi nhan phải, nhìn hai phía, cho ô tô qua, nhìn lại rồi mới nhập vào.
 */
export function vaBM120(sc: SceneJson) {
  const M = 3.5; // nửa lối đi
  const SAU = 9.2; // vách sau dãy đỗ
  const DAI = 43;
  const O = 2.6;
  const NHIP = 8.4; // ba ô 2,6 m + cột 0,6 m
  const COT = 4.2;
  const X_O = 34; // hết dãy đỗ, ngoài đó là lối vòng
  const cotX = [-4, -3, -2, -1, 0, 1, 2, 3].map((k) => r2(k * NHIP + COT));
  const cot: Obj[] = cotX.flatMap((x) =>
    [-1, 1].map((s): Obj => ({ kind: "pillar", kieu: "cot_ham", shape: "box", x, y: s * (M + 0.4), l: 0.6, w: 0.6, h: TRAN, rot: 0 })),
  );
  const ground = [
    nen("concrete", chuNhat(-DAI, -M, DAI, M)),
    ...[-1, 1].flatMap((s) => {
      const [a, b] = s < 0 ? [-SAU, -M] : [M, SAU];
      return [
        nen("concrete", chuNhat(-DAI, a, -X_O + 0.2, b)),
        nen("parking", chuNhat(-X_O + 0.2, a, X_O - 0.2, b)),
        nen("concrete", chuNhat(X_O - 0.2, a, DAI, b)),
      ];
    }),
  ];
  const ke = (x: number, s: number) =>
    vach(
      "solid",
      "white",
      lam([
        [x, s * SAU],
        [x, s * (M + 0.1)],
      ]),
      0.1,
    );
  const markings: Vach[] = [...doanX(0, [[-X_O, X_O]], "dashed", "yellow")];
  for (let k = -3; k <= 3; k++)
    for (const s of [-1, 1]) for (const j of [-1.5, -0.5, 0.5, 1.5]) if (!(k === 0 && s < 0 && Math.abs(j) < 1)) markings.push(ke(k * NHIP + j * O, s));
  const vong: P[] = [
    [DAI, -SAU],
    [DAI, SAU],
    [-DAI, SAU],
    [-DAI, -SAU],
  ];
  const vachNam: P[] = [
    [-DAI, -SAU],
    [DAI, -SAU],
  ];
  const hangXe = (x: number, y: number): Obj => ({ kind: "moto_row", shape: "box", x, y, l: 2.7, w: 1.9, h: 1.1, rot: 0 });
  const objects: Obj[] = [
    vachHam(vong, TRAN),
    vachHam(vachNam, TRAN, { matCat: true }),
    // đất quanh hầm (mặt cắt), không phải bãi cỏ
    da("khoi_dat", chuNhat(-DAI - 40, -SAU - 40, DAI + 40, -SAU), 0.02, { mau: "#A58F72" }),
    da("khoi_dat", chuNhat(-DAI - 40, SAU + 0.3, DAI + 40, SAU + 40), TRAN - 0.05, { mau: "#A58F72" }),
    tran(
      chuNhat(-DAI, -SAU, DAI, SAU),
      [0, -6.4, 6.4].map((y) => [
        [-DAI, y],
        [DAI, y],
      ]),
    ),
    ...cot,
    ...[-2.4, 2.4].flatMap((x) => [hangXe(x, -8.1), hangXe(x, -5.7)]),
  ];
  Object.assign(sc, {
    ground,
    markings,
    objects,
    signs: [],
    labels: [
      { x: 13, y: 1.2, text: "Lối đi chung" },
      { x: 0, y: -10.6, text: "Chỗ để xe máy" },
    ],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: BAC, boXeDo: true },
    bounds: [-24, -11, 24, 11],
  });
  // xe đỗ: quay đầu ra lối đi (s = −1 dãy nam, 1 dãy bắc); ô còn trống là xe đã đi
  const MAU = ["#ADB5BD", "#495057", "#E9ECEF", "#868E96", "#5C7CFA"];
  const L = { xe_van: 5.3, o_to_suv: 4.8, o_to_con: 4.5 };
  const doXe = (
    [
      ["xe_van", -NHIP + O, -1, "Xe van đỗ che tầm nhìn"],
      ["o_to_suv", -NHIP, -1],
      ["o_to_con", -NHIP - O, -1],
      ["o_to_suv", NHIP - O, -1],
      ["o_to_con", NHIP, -1],
      ["o_to_suv", -2 * NHIP + O, -1],
      ["o_to_con", -2 * NHIP - O, -1],
      ["o_to_con", 2 * NHIP, -1],
      ["o_to_con", -NHIP, 1],
      ["o_to_suv", -O, 1],
      ["o_to_con", O, 1],
      ["o_to_con", NHIP + O, 1],
      ["o_to_suv", -2 * NHIP + O, 1],
      ["o_to_con", 2 * NHIP - O, 1],
    ] as [keyof typeof L, number, number, string?][]
  ).map(([type, x, s, label], i) => ({
    id: `s${i}`,
    type,
    role: "obstacle",
    label: label ?? "Ô tô đang đỗ",
    color: type === "xe_van" ? "#F1F3F5" : MAU[i % MAU.length],
    khongNhan: type !== "xe_van",
    static: [r2(x), r2(s * (M + 0.25 + L[type] / 2)), s < 0 ? 1.571 : -1.571],
  }));
  const NUA = { xe_van: VAN.nua, o_to_suv: SUV.nua, o_to_con: OTO.nua };
  const thanDo = doXe.map((a) => {
    const [x, y] = a.static;
    const [l, w] = [L[a.type] / 2, NUA[a.type]];
    return chuNhat(x - w, y - l, x + w, y + l);
  });
  const CAO_XE = { xe_van: 2.2, o_to_suv: 1.75, o_to_con: 1.45 };
  const che: Che[] = [
    ...thanDo.map((day, i) => ({ day, dinh: CAO_XE[doXe[i].type] })),
    ...cot.map((o) => ({ day: chuNhat((o.x as number) - 0.3, (o.y as number) - 0.3, (o.x as number) + 0.3, (o.y as number) + 0.3), dinh: TRAN })),
  ];

  const YL = -1.75; // giữa làn chạy về đông
  const Y0 = -8.6;
  const R = 3;
  const dgB = duongTrucSau(0, Y0, BAC, [{ thang: YL - 0.2 - R - Y0 }, { cung: R, goc: BAC, phai: true }, { thang: 90 }]);
  const VH = 4.2;
  const oto = (x0: number) => duongTrucSau(x0, YL, 0, [{ thang: 120 }]);
  const cdH = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 6 * dt) : VH), VH, 60, tD);
  const T0 = 1.6;
  const cdS = (tP = Infinity, tD = Infinity) =>
    tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 6 * dt) : t < T0 ? 0 : huongToi(v, 4.4, 2.6, 2, dt)), 0, 60, tD);
  const S0 = xe(dgB, cdS(), XM);
  let tot: { x0: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x0 = -34; x0 <= -8; x0 += 0.1) {
    const H0 = xe(oto(x0), cdH(), OTO);
    const tThay = lucThay(
      (t) => matXeMay(S0, t),
      (t) => tam(H0, t, OTO),
      () => che,
    );
    if (tThay < T0 + 0.3) continue;
    const S = xe(dgB, cdS(tThay + PHAN_XA), XM);
    const Hx = xe(oto(x0), cdH(tThay + PHAN_XA), OTO);
    const tVa = timLuc(tThay, tThay + 3, (t) => chongLan(S.than(t), Hx.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.5) continue;
    // đầu ô tô đâm vào hông trái xe máy
    const mui = diemXe(Hx, tVa, OTO.truoc);
    const giua = tam(S, tVa, XM);
    if (giua[0] < mui[0] - 0.1) continue;
    const v = cdH(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v + 1e-6) tot = { x0: r2(x0), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM120: không va chạm");
  const { x0 } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const Ss = xe(dgB, cdS(tThay + PHAN_XA, tVa), XM);
  const Hs = xe(oto(x0), cdH(tThay + PHAN_XA, tVa), OTO);
  const mui = diemXe(Hs, tVa, OTO.truoc);
  const g = tam(Ss, tVa, XM);
  const cham: P = [(mui[0] + g[0]) / 2, (mui[1] + g[1]) / 2];
  const vVa = kmh(tot.v);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration) };
  sai.xiNhan = { p: [], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: T0, type: "lao_ra", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: dừng khi bánh trước còn trong ô, chưa ra tới lối đi
  const qD = -M - 0.05 - XM.truoc - Y0;
  const cdD = (tDi: number): CD =>
    tichPhan((t, q, v, dt) => (t < 0.8 ? 0 : t >= tDi ? huongToi(v, 3.6, 1.2, 2, dt) : Math.min(huongToi(v, 1.7, 1, 1, dt), kipDung(q, qD, 1))), 0, 80);
  // kipDung về 0 khi còn cách 1 cm nên coi 0,03 m/s là đã dừng
  const tDung = LUC(40, (t) => cdD(Infinity).v(t) < 0.03, 2);
  const D0 = xe(dgB, cdD(Infinity), XM);
  const Hd = xe(oto(x0), cdH(), OTO);
  const tSeen = r2(
    lucThay(
      (t) => matXeMay(D0, t),
      (t) => tam(Hd, t, OTO),
      () => che,
    ),
  );
  const tQua = LUC(40, (t) => diemXe(Hd, t, OTO.sau)[0] > 4.5);
  const tNhin = r2(Math.max(tQua, tDung + 1.2) + 0.2);
  const tDi = r2(tNhin + 1.6);
  const D = xe(dgB, cdD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(LUC(80, (t) => D.truc(t).x > 15));
  khongCham("BM120", dung.duration, D, [Hd.than, ...thanDo.map((p) => () => p)]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Hd, dung.duration) };
  const tXN = 1.4; // xi nhan từ lúc bắt đầu đi ra
  dung.xiNhan = { p: [[tXN, LUC(80, (t) => D.truc(t).x > 5), -1]], h: [] };
  ketDung(sc, [
    { t: tXN, type: "xi_nhan", by: "p", huong: -1 },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tNhin, type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô trên lối đi chung", color: "#E03131" },
    ...doXe,
  ];
  banQuanSat(sc);
  sai.story =
    "Bạn lấy xe trong bãi giữ xe tầng hầm rồi rồ ga ra ngay, không dừng, không xi nhan. Xe van và cột hầm bên trái che chiếc ô tô đang chạy dọc lối đi chung. Bạn vừa ló đầu xe ra thì ô tô đã tới sát.";
  dung.story =
    "Bạn đi chậm ra đầu hàng đỗ, xi nhan phải và dừng khi đầu xe chưa ra khỏi ô đỗ. Bạn nhìn sang trái, thấy ô tô đang tới nên nhường. Ô tô qua rồi, bạn nhìn lại hai phía, thấy trống mới nhập vào lối đi chung.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe van đỗ và cột hầm che ô tô chạy dọc lối đi chung." };
  return { x0, tThay, tVa, vVa, tDung, tSeen, tQua, tNhin, tDi, dur: [sai.duration, dung.duration] };
}
