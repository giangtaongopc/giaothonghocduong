// Bản vá nhóm 21 "Đường cao tốc" (28/12/2026): dựng lại BM101, BM103, BM105 theo lời kể ngân hàng (ngân hàng không có BM102, BM104).
// Mặt cắt: hai chiều cách nhau bằng dải phân cách có hộ lan; mỗi làn 3,75 m, làn dừng khẩn cấp 3 m; làn tăng tốc / giảm tốc kiểu song song.
// Biển và vạch theo QCVN 41:2024: IE.467a "Nhập làn", IE.474 "Lối ra"; vạch 3.2 (liền 45 cm), 3.3 (đứt 3 m – 3 m, 45 cm), vạch chữ V ở mũi đảo.
// (Ngân hàng ghi I.443, I.449: theo QCVN là "Xe kéo rơ-moóc" và "Biển tên đường" → thay.) Biển vẽ ở Sim/CaoToc.tsx.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM101: Điều 25 khoản 1 điểm a (nhập cao tốc); Điều 13 khoản 2 (chuyển làn);
//  – BM103: Điều 25 khoản 2 (dừng xe khi gặp sự cố trên cao tốc);
//  – BM105: Điều 25 khoản 1 điểm b (ra khỏi cao tốc); Điều 13 khoản 2 (mỗi lần chỉ chuyển một làn).
// Khoảng cách sau xe tải ở BM101: Thông tư 38/2024/TT-BGTVT Điều 11, Bảng 3 (60 km/h: 35 m).
// Tốc độ, gia tốc, chiều dài làn tăng / giảm tốc, góc nhánh, vị trí biển là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, r2, tron4, type Doan, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, nhua, timLuc, vach, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, evSai, evSapXep, huongToi, OTO, PHAN_XA, SUV, TAY, tichPhan, vet, xe, type Xe } from "./nhom5.ts";
import { catMoc, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { ketDung, ketSai, khongCham, tam } from "./nhom13.ts";
import { lucThay, type Obj } from "./nhom16.ts";

const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 }; // xe tải 7,5 × 2,4 m
const LAN = 3.75;
const GIAI = 0.6; // dải an toàn sát dải phân cách
const DPC = 2; // bề rộng dải phân cách
const KHAN = 3; // làn dừng khẩn cấp
/** Giữa làn thứ i (0 = làn trái, sát dải phân cách) của chiều đi về đông. */
const lan = (i: number) => r2(-(GIAI + LAN * (i + 0.5)));
/** Mép phải phần xe chạy (vạch liền) khi mỗi chiều có n làn. */
const mep = (n: number) => r2(-(GIAI + LAN * n));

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
const hoLan = (a: number, b: number, y: number): Obj => hop("guardrail", (a + b) / 2, y, r2(b - a), 0.3, 0.8);
const phang = { terrain: null, den: undefined, labels: [], signs: [], env: { time: "day", weather: "clear" }, camera: { huong: 0 }, caoToc: true };
/** Vạch 3.3: đứt 3 m – 3 m, rộng 45 cm (kẻ từng đoạn vì vạch đứt mặc định của web là 3 m – 6 m). */
const vach33 = (y: number, a: number, b: number): Vach[] => {
  const k: [number, number][] = [];
  for (let x = a; x + 3 <= b; x += 6) k.push([x, x + 3]);
  return doanX(y, k, "solid", "white", 0.45);
};
/** Dải song song với đường tim `t` (lệch trái `s` m). */
const lech = (t: P[], s: number): P[] =>
  t.map(([x, y], i) => {
    const [a, b] = [t[Math.max(0, i - 1)], t[Math.min(t.length - 1, i + 1)]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [r2(x - ((b[1] - a[1]) / d) * s), r2(y + ((b[0] - a[0]) / d) * s)];
  });
const dai = (t: P[], trai: number, phai: number): Vung => nhua([...lech(t, trai), ...lech(t, -phai).reverse()]);
/** Tim đường nhánh lấy mẫu từ đường trục sau. */
const timDuong = (dg: ReturnType<typeof duongTrucSau>, a: number, b: number): P[] =>
  Array.from({ length: Math.ceil((b - a) / 4) + 1 }, (_, i) => {
    const p = dg.tai(Math.min(b, a + i * 4));
    return [p.x, p.y];
  });
/** Vạch chữ V tô mũi đảo giữa mép phần xe chạy `yM` và mép nhánh `duoi(x)`. */
const vachV = (a: number, b: number, yM: number, duoi: (x: number) => number, chieu: 1 | -1): Vach[] => {
  const out: Vach[] = [];
  for (let x = a; x <= b; x += 3.2) {
    const cao = yM - duoi(x) - 0.7;
    if (cao < 0.5) continue;
    out.push(
      vach(
        "solid",
        "white",
        [
          [r2(x - (chieu * cao) / 2), r2(yM - 0.35)],
          [r2(x), r2(yM - 0.35 - cao / 2)],
          [r2(x - (chieu * cao) / 2), r2(yM - 0.35 - cao)],
        ],
        0.45,
      ),
    );
  }
  return out;
};

/** Cao tốc n làn mỗi chiều dọc x từ `a` tới `b`; `khan` = các đoạn có làn dừng khẩn cấp bên chiều của Bạn, `lien` = đoạn có vạch mép liền. */
function caoToc(n: number, a: number, b: number, khan: [number, number][], lien: [number, number][]) {
  const m = mep(n);
  const kia = DPC - m; // mép phải phần xe chạy của chiều ngược lại
  const ground: Vung[] = [
    { kind: "island", z: 0, poly: chuNhat(a, 0, b, DPC) },
    nhua(chuNhat(a, m, b, 0)),
    nhua(chuNhat(a, DPC, b, kia + KHAN)),
    ...khan.map(([c, d]) => nhua(chuNhat(c, m - KHAN, d, m))),
  ];
  const markings: Vach[] = [
    ...doanX(-GIAI + 0.2, [[a, b]], "solid", "white", 0.2),
    ...doanX(DPC + GIAI - 0.2, [[a, b]], "solid", "white", 0.2),
    ...doanX(m, lien, "solid", "white", 0.2),
    ...doanX(kia, [[a, b]], "solid", "white", 0.2),
  ];
  for (let i = 1; i < n; i++)
    markings.push(...doanX(-(GIAI + LAN * i), [[a, b]], "dashed", "white"), ...doanX(DPC + GIAI + LAN * i, [[a, b]], "dashed", "white"));
  const objects: Obj[] = [hoLan(a, b, DPC / 2), hoLan(a, b, kia + KHAN + 0.7)];
  for (let x = a + 12, i = 0; x < b; x += 23, i++) objects.push(cay(x, kia + KHAN + 6 + (i % 3) * 2.5, 5 + (i % 3) * 0.7));
  return { ground, markings, objects };
}
/** Hai xe chiều ngược lại cho cảnh có xe qua lại – không liên quan tình huống. */
const NGUOC = [
  { id: "n1", type: "xe_khach", role: "traffic", label: "Xe khách chiều ngược lại", color: "#0CA678" },
  { id: "n2", type: "o_to_con", role: "traffic", label: "Ô tô chiều ngược lại", color: "#ADB5BD" },
];
function nguoc(n: number, x1: number, x2: number, a: number) {
  const KHACH: XeCung = { sau: -3, truoc: 9, nua: 1.25 };
  const mot = (x: number, i: number, v: number, k: XeCung) =>
    xe(
      duongTrucSau(x, DPC - lan(i), TAY, [{ thang: 900 }]),
      tichPhan((_t, q) => (x - q < a + 14 ? 0 : v), v, 60),
      k,
    );
  const [k, o] = [mot(x1, n - 1, 22, KHACH), mot(x2, 0, 27, OTO)];
  return (het: number) => ({ n1: vet(k, het), n2: vet(o, het) });
}
/** Chạy tốc độ `v0`, từ các mốc [giây, tốc độ đích, tăng, giảm] đổi dần sang tốc độ mới. */
const tocDo = (v0: number, moc: [number, number, number, number][], tP = Infinity, aP = 7, tD = Infinity) =>
  tichPhan(
    (t, _q, v, dt) => {
      if (t >= tP) return Math.max(0, v - aP * dt);
      const m = moc.filter(([t0]) => t >= t0).at(-1);
      return m ? huongToi(v, m[1], m[2], m[3], dt) : v;
    },
    v0,
    60,
    tD,
  );
const daiDoi = (l: number, R: number) => 2 * R * Math.acos(1 - Math.abs(l) / (2 * R));
const quanSat = (sc: SceneJson, actor: string, targetH: number, tat: string[] = []) =>
  Object.assign(sc, { observer: { actor, targetH }, zonesOff: { wrong: tat, right: tat } });
const saiGan = (a: number, b: number) => Math.abs(a - b);

// ───────────────────────── BM101 ─────────────────────────
/**
 * BM101 – cao tốc 2 làn mỗi chiều, làn tăng tốc song song dài 270 m. Xe tải chạy chậm ở làn phải, ngang Bạn; ô tô ở làn trái vượt xe tải rồi về làn phải.
 * Đừng làm: gương chỉ thấy xe tải nên tưởng khoảng trước đầu xe tải còn trống, không xi nhan, cắt vào – đúng lúc ô tô kia về làn.
 * Nên làm: xi nhan sớm, nhìn gương, ngoảnh nhìn, chậm lại trên làn tăng tốc cho cả hai xe đi trước rồi nhập vào sau xe tải.
 */
export function vaBM101(sc: SceneJson) {
  const N = 2;
  const M = mep(N);
  const YA = r2(M - LAN / 2); // giữa làn tăng tốc
  const Y1 = lan(0);
  const Y2 = lan(1);
  const GOC = 0.12;
  const RN = 400;
  const L1 = 45;
  const HET = 270; // cuối làn tăng tốc
  const THU = 60; // đoạn thu hẹp
  const [A, B] = [-270, 510];
  const vao: Doan[] = [{ thang: L1 }, { cung: RN, goc: GOC, phai: true }];
  const X0 = -(L1 * Math.cos(GOC) + RN * Math.sin(GOC));
  const Y0 = YA - (L1 * Math.sin(GOC) + RN * (1 - Math.cos(GOC)));
  const Q0 = L1 + RN * GOC; // quãng đường tới đầu làn tăng tốc (x = 0)
  // nhánh dẫn kéo dài thêm 90 m phía trước chỗ Bạn xuất phát
  const L0 = 110;
  const dgN = duongTrucSau(X0 - L0 * Math.cos(GOC), Y0 - L0 * Math.sin(GOC), GOC, [{ thang: L0 + L1 }, vao[1]]);
  const tim = timDuong(dgN, 0, dgN.tong);
  const mepNhanh = (x: number) => {
    const i = tim.findIndex((p) => p[0] >= x);
    return (i < 0 ? YA : tim[i][1]) + LAN / 2;
  };
  const ct = caoToc(
    N,
    A,
    B,
    [
      [A, -44],
      [HET + THU - 6, B],
    ],
    [
      [A, 0],
      [HET + THU, B],
    ],
  );
  const DUOI = M - LAN - 1;
  Object.assign(sc, phang, {
    camera: { huong: 0, om: ["t"] },
    ground: [
      ...ct.ground,
      dai(tim, 2.1, 2.9),
      nhua(chuNhat(-50, M - KHAN, 2, M)),
      nhua([
        [-2, DUOI],
        [HET, DUOI],
        [HET + THU, M - KHAN],
        [HET + THU, M],
        [-2, M],
      ]),
    ],
    markings: [
      ...ct.markings,
      ...doanX(M, [[0, 36]], "solid", "white", 0.45),
      ...vach33(M, 39, HET),
      vach(
        "solid",
        "white",
        lech(
          tim.filter((p) => p[0] > -62),
          LAN / 2,
        ),
        0.2,
      ),
      vach("solid", "white", [...lech(tim, -LAN / 2), [HET, M - LAN], [HET + THU, M]], 0.2),
      vach(
        "solid",
        "white",
        lech(
          tim.filter((p) => p[0] < -62),
          LAN / 2,
        ),
        0.2,
      ),
      ...vachV(-46, -8, M, mepNhanh, 1),
    ],
    objects: [
      ...ct.objects,
      hoLan(HET + THU + 4, B, M - KHAN - 0.7),
      hoLan(20, HET - 10, DUOI - 0.8),
      ...[-245, -222, -198].map((x, i) => cay(x, -34 - (i % 2) * 3, 5.5)),
      ...[-70, -46, -22, 6, 32, 61, 88, 117, 146, 174, 205, 236, 266, 297, 330, 362, 395, 428, 461, 492].map((x, i) =>
        cay(x, -25 - (i % 3) * 2.5, 5 + (i % 3) * 0.6),
      ),
    ],
    signs: [{ code: "IE.467a", x: -30, y: -19.5, facing: 0, label: "Nhập làn" }],
    bounds: [A, -34, B, 24],
  });

  const V0 = 15;
  const VP = 17.5; // 63 km/h
  const VT = 16.6; // xe tải ≈ 60 km/h
  const VH = 26.5; // ô tô vượt ≈ 95 km/h
  const RC = 85;
  const XC = 66; // Bạn bắt đầu cắt vào (trục sau)
  const nhanh: [number, number, number, number][] = [[1, VP, 0.9, 1]];
  const dgS = duongTrucSau(X0, Y0, GOC, [...vao, { thang: XC }, ...doiLan(Y2 - YA, RC), { thang: 600 }]);
  const cdS = (tP = Infinity, tD = Infinity) => tocDo(V0, nhanh, tP, 7, tD);
  const S0 = xe(dgS, cdS(), OTO);
  const tCat = r2(timLuc(0, 40, (t) => cdS().q(t) >= Q0 + XC));
  const RH = 170;
  let tot: { d: number; k: number; g: number; tThay: number; tVa: number } | null = null;
  const dgT = (x: number) => duongTrucSau(x, Y2, 0, [{ thang: 900 }]);
  const dgH = (x: number, xl: number) => duongTrucSau(x, Y1, 0, [{ thang: xl - x }, ...doiLan(Y2 - Y1, RH), { thang: 900 }]);
  const xT0 = (d: number) => S0.truc(tCat).x - d - TAI.truoc - VT * tCat; // mũi xe tải cách trục sau xe Bạn d lúc Bạn bắt đầu cắt
  // g: đuôi ô tô vượt qua mũi xe tải g m thì bắt đầu về làn phải; k: ô tô ở đâu lúc Bạn cắt vào (so với mũi xe tải)
  const taiTruoc = (d: number, t: number) => xT0(d) + TAI.truoc + VT * t;
  const lapH = (d: number, k: number, g: number) => {
    const x = taiTruoc(d, tCat) + k - VH * tCat;
    const tl = (taiTruoc(d, 0) + g - SUV.sau - x) / (VH - VT);
    return { x, xl: x + VH * tl, tl };
  };
  for (let d = 7; d <= 19; d += 1)
    for (let g = 1; g <= 4; g += 1)
      for (let k = -22; k <= 2; k += 1) {
        const { x, xl } = lapH(d, k, g);
        if (x < A + 8) continue;
        const T = xe(dgT(xT0(d)), tocDo(VT, [], tCat + 1.1, 5), TAI);
        const H0 = xe(dgH(x, xl), tocDo(VH, []), SUV);
        const tThay = lucThay(
          (t) => tam(S0, t, OTO),
          (t) => tam(H0, t, SUV),
          (t) => [{ day: T.than(t), dinh: 3.2 }],
          tCat + 4,
        );
        if (tThay < tCat - 0.4) continue;
        const S = xe(dgS, cdS(tThay + PHAN_XA), OTO);
        const H = xe(dgH(x, xl), tocDo(VH, [], tThay + PHAN_XA, 6), SUV);
        const tVa = timLuc(tThay, tThay + 3, (t) => chongLan(S.than(t), H.than(t)), 0.02);
        if (tVa < 0 || tVa - tThay < 0.9 || tVa - tThay > 2.1) continue;
        // lúc chạm: ô tô kia đã qua hẳn mũi xe tải, xe tải còn cách cả hai xe
        if (diemXe(H, tVa, SUV.sau)[0] < diemXe(T, tVa, TAI.truoc)[0] + 4) continue;
        if (!tot || d + g > tot.d + tot.g) tot = { d, k, g, tThay, tVa };
      }
  if (!tot) throw new Error("BM101: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const { x: xH, xl, tl } = lapH(tot.d, tot.k, tot.g);
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), OTO);
  const Hs = xe(dgH(xH, xl), tocDo(VH, [], tThay + PHAN_XA, 6, tVa), SUV);
  const Ts = xe(dgT(xT0(tot.d)), tocDo(VT, [], tCat + 1.1, 5.5), TAI);
  const hai = nguoc(N, 330, 250, A);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  for (const X of [Ss, Hs]) khongCham("BM101 sai (xe tải)", sai.duration, X, [Ts.than]);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration), t: vet(Ts, sai.duration), ...hai(sai.duration) };
  const xnH: [number, number, 1 | -1][] = [[r2(tl - 1.5), r2(tl + 4), -1]];
  sai.xiNhan = { p: [], h: xnH, t: [], n1: [], n2: [] };
  // điểm chạm: góc trước trái xe Bạn / hông phải xe kia
  const [a, b] = [tam(Ss, tVa, OTO), tam(Hs, tVa, SUV)];
  const cham: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tVa));
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tl - 1.5), type: "xi_nhan", by: "h", huong: -1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm
  const tXN = r2(timLuc(0, 40, (t) => cdS().q(t) >= Q0 - 18));
  const tNhin = r2(tXN + 1.4);
  const tCham = r2(tNhin + 0.8);
  const Tr = xe(dgT(xT0(tot.d)), tocDo(VT, []), TAI);
  const Hr = xe(dgH(xH, xl), tocDo(VH, []), SUV);
  const cdD = (tL: number) => tocDo(V0, [...nhanh, [tCham, 11.5, 0.9, 1.3], [r2(tL - 0.5), VT, 1.1, 1]]);
  const cho = duongTrucSau(X0, Y0, GOC, [...vao, { thang: 600 }]);
  const C = xe(cho, cdD(Infinity), OTO);
  const khoang = (X: Xe, t: number) => diemXe(Tr, t, TAI.sau)[0] - diemXe(X, t, OTO.truoc)[0];
  const tL = r2(timLuc(tCham, 50, (t) => khoang(C, t) > 32));
  const D = xe(duongTrucSau(X0, Y0, GOC, [...vao, { thang: cdD(tL).q(tL) - Q0 }, ...doiLan(Y2 - YA, 190), { thang: 600 }]), cdD(tL), OTO);
  const tVao = r2(timLuc(tL, 60, (t) => D.truc(t).y > Y2 - 0.05));
  if (D.truc(tVao).x > HET) throw new Error("BM101: Nên làm hết làn tăng tốc mới nhập xong: " + r2(D.truc(tVao).x));
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, OTO),
      (t) => tam(Hr, t, SUV),
      (t) => [{ day: Tr.than(t), dinh: 3.2 }],
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(tVao + 2.5);
  khongCham("BM101", dung.duration, D, [Tr.than, Hr.than]);
  if (khoang(D, tVao) < 35) throw new Error("BM101: nhập quá sát xe tải");
  dung.tracks = { p: vet(D, dung.duration), h: vet(Hr, dung.duration), t: vet(Tr, dung.duration), ...hai(dung.duration) };
  dung.xiNhan = { p: [[tXN, tVao, 1]], h: xnH, t: [], n1: [], n2: [] };
  ketDung(sc, [
    { t: tXN, type: "xi_nhan", by: "p", huong: 1 },
    { t: tNhin, type: "nhin", by: "p", huong: 1, den: r2(tNhin + 1) },
    { t: tCham, type: "giam_toc", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tL - 1.2), type: "nhin", by: "p", huong: 1, den: r2(tL - 0.3) },
    { t: tL, type: "nhap_lan", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (ô tô)" },
    { id: "h", type: "o_to_suv", role: "hazard", label: "Ô tô vượt xe tải", color: "#E03131" },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải", color: "#F59F00" },
    ...NGUOC,
  ] as typeof sc.actors;
  quanSat(sc, "p", 1.1, ["goc_phai_sau"]);
  sai.story =
    "Bạn chạy trên làn tăng tốc, ngang với một xe tải. Nhìn gương chỉ thấy xe tải nên bạn tưởng khoảng trống trước đầu xe tải là của mình, không xi nhan mà lái vào luôn. Thân xe tải che một ô tô ở làn trái vừa vượt lên và đang về lại đúng khoảng trống đó. Lúc bạn thấy thì đã quá gần, phanh không kịp.";
  dung.story =
    "Vừa vào làn tăng tốc, bạn bật xi nhan trái, nhìn gương rồi ngoảnh nhìn sang trái. Xe tải còn che làn bên kia nên bạn chưa vào, chạy chậm lại trên làn tăng tốc để xe tải và ô tô đang vượt đi trước. Khi hai xe đã đi xa, bạn nhìn lại lần nữa rồi mới nhập vào phía sau xe tải, giữ khoảng cách.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Xe tải chạy ngang che làn bên trái: gương chỉ thấy xe tải không có nghĩa là khoảng trống phía trước nó không có ai vào.",
  };
  return { ...tot, tCat, vVa, tSeen, tL, tVao, xVao: r2(D.truc(tVao).x), kc: r2(khoang(D, tVao)), dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM103 ─────────────────────────
/**
 * BM103 – cao tốc 2 làn mỗi chiều có làn dừng khẩn cấp; Bạn là người lái chiếc xe hỏng. Xe tải chạy làn phải, ô tô bám sau xe tải.
 * Đừng làm: xe đỗ lấn vạch, không đèn khẩn cấp, Bạn xuống bên trái đi dọc hông xe ra cốp, sát làn xe chạy; xe tải lách sang trái thì ô tô phía sau mới thấy.
 * Nên làm: xe nép hẳn vào làn khẩn cấp, bật đèn, xuống bên phải, đặt cọc + dây + biển tam giác phía sau, ra ngoài hộ lan đứng và gọi báo.
 */
export function vaBM103(sc: SceneJson) {
  const N = 2;
  const M = mep(N);
  const [A, B] = [-230, 350];
  const YR = M - KHAN - 1; // hộ lan
  const LOI: [number, number] = [-14.5, -12]; // lối mở qua hộ lan
  const Y1 = lan(0);
  const YT = lan(1);
  const YH = r2(lan(1) - 0.1);
  const RAO: P[] = [
    [-4.3, -10.9],
    [-5.6, -9.9],
    [-5.6, -8.7],
  ];
  // xe Bạn: Đừng làm đuôi đúng chỗ dừng vội, thân lấn vạch 45 cm; Nên làm sát mép phải làn khẩn cấp
  const YS = r2(M + 0.45 - 0.9);
  const YD = -10;
  const dgOto = (y: number) => xe(duongTrucSau(-(OTO.sau + OTO.truoc) / 2, y, 0, [{ thang: 9 }]), { q: () => 0, v: () => 0 }, OTO);
  const [Os, Od] = [dgOto(YS), dgOto(YD)];
  const V = 22; // 79 km/h
  const RL = 170;
  // Đừng làm: ra cửa trái, đi dọc hông xe tới cốp
  const mS: Moc = [
    [0, 0.7, -7.38],
    [1.2, 0.7, -7.38],
    [4.2, -2.35, -7.2],
    [60, -2.35, -7.2],
  ];
  let tot: { kc: number; xl: number; tThay: number; tVa: number; v: number } | null = null;
  const XT = -150;
  const taiS = (xl: number) => xe(duongTrucSau(XT, YT, 0, [{ thang: xl - XT }, ...doiLan(Y1 - YT, RL), { thang: 500 }]), tocDo(V, []), TAI);
  const dgH = (kc: number) => duongTrucSau(XT + TAI.sau - kc - OTO.truoc, YH, 0, [{ thang: 700 }]);
  for (let kc = 9; kc <= 22; kc += 1)
    for (let xl = -60; xl <= -20; xl += 0.5) {
      const T = taiS(xl);
      if (timLuc(3, 12, (t) => chongLan(T.than(t), thanNguoi(mS, t, 0.55)) || chongLan(T.than(t), Os.than(t)), 0.02) >= 0) continue;
      const H0 = xe(dgH(kc), tocDo(V, []), OTO);
      const tThay = lucThay(
        (t) => tam(H0, t, OTO),
        (t) => viTri(mS, t),
        (t) => [{ day: T.than(t), dinh: 3.2 }],
        12,
      );
      if (tThay < 4.3) continue;
      const cd = tocDo(V, [], tThay + PHAN_XA, 7);
      const H = xe(dgH(kc), cd, OTO);
      const tVa = timLuc(tThay, tThay + 4, (t) => chongLan(H.than(t), thanNguoi(mS, t)), 0.01);
      if (tVa < 0 || tVa - tThay < 0.9 || tVa - tThay > 1.75) continue;
      if (!tot || saiGan(tVa - tThay, 1.4) < saiGan(tot.tVa - tot.tThay, 1.4)) tot = { kc, xl, tThay, tVa, v: cd.v(tVa) };
    }
  if (!tot) throw new Error("BM103: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.01);
  const vVa = kmh(tot.v);
  const Ts = taiS(tot.xl);
  const Hs = xe(dgH(tot.kc), tocDo(V, [], tThay + PHAN_XA, 7, tVa), OTO);
  const hai = nguoc(N, 190, 240, A);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  khongCham("BM103 sai", sai.duration, Hs, [Os.than, Ts.than]);
  sai.tracks = { p: vetNguoi(catMoc(mS, tVa), sai.duration, 0), h: vet(Hs, sai.duration), t: vet(Ts, sai.duration), ...hai(sai.duration) };
  const lucX = (X: Xe, x: number) => r2(timLuc(0, 40, (t) => X.truc(t).x >= x));
  const tLach = lucX(Ts, tot.xl);
  sai.xiNhan = { h: [], t: [[r2(tLach - 0.4), r2(tLach + 2.4), 1]], n1: [], n2: [] };
  const cham = viTri(mS, tVa);
  sai.events = evSai(
    [
      { t: r2(tLach - 0.4), type: "xi_nhan", by: "t", huong: 1 },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "h", b: "p", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: hai xe thấy đèn khẩn cấp từ xa, xi nhan sang làn trái sớm
  const xlT = -112;
  const xlH = -118;
  const Td = xe(duongTrucSau(XT, YT, 0, [{ thang: xlT - XT }, ...doiLan(Y1 - YT, 420), { thang: 600 }]), tocDo(V, []), TAI);
  const cdH = tocDo(V, [[0.8, 19.5, 1, 1.2]]);
  const Hd = xe(
    duongTrucSau(XT + TAI.sau - tot.kc - OTO.truoc, YH, 0, [{ thang: xlH - (XT + TAI.sau - tot.kc - OTO.truoc) }, ...doiLan(Y1 - YH, 420), { thang: 600 }]),
    cdH,
    OTO,
  );
  const mD: Moc = [
    [0, 0.6, -11.25],
    [1.6, 0.6, -11.25], // vừa bước ra bên phải, tay lấy cọc và biển
    [4.6, -3.4, -11.45],
    [6.4, -4.6, -11.35], // đặt cọc + dây
    [12.6, -13.1, -11.45], // đặt biển tam giác
    [14.2, -13.1, -11.45],
    [15.8, -13.2, -13.5], // qua lối mở, ra ngoài hộ lan
    [18.2, -16.2, -14.3],
    [90, -16.2, -14.3],
  ];
  const T_COC = 5.8;
  const T_BIEN = 13.4;
  const T_GOI = 19;
  const dung = sc.variants.right;
  dung.duration = 22;
  for (const X of [Td, Hd]) khongCham("BM103", dung.duration, X, [Od.than, (t) => thanNguoi(mD, t, 1)]);
  khongCham("BM103", dung.duration, Hd, [Td.than]);
  dung.tracks = { p: vetNguoi(mD, dung.duration, TAY), h: vet(Hd, dung.duration), t: vet(Td, dung.duration), ...hai(dung.duration) };
  const lucT = lucX(Td, xlT);
  const lucH = lucX(Hd, xlH);
  dung.xiNhan = { h: [[r2(Math.max(0, lucH - 1)), r2(lucH + 4), 1]], t: [[r2(Math.max(0, lucT - 1.2)), r2(lucT + 3.6), 1]], n1: [], n2: [] };
  ketDung(sc, [
    { t: 0.3, type: "den_khan_cap", by: "p" },
    { t: T_COC, type: "dat_rao", by: "p" },
    { t: T_BIEN, type: "dat_canh_bao", by: "p" },
    { t: 16, type: "roi_xa", by: "p" },
    { t: T_GOI, type: "goi_bao", by: "p" },
  ] as Su[]);

  const ct = caoToc(N, A, B, [[A, B]], [[A, B]]);
  Object.assign(sc, phang, {
    ground: [...ct.ground, { kind: "gravel", z: 0, poly: chuNhat(A, M - KHAN - 1.6, B, M - KHAN) }],
    markings: ct.markings,
    objects: [
      ...ct.objects,
      hoLan(A, LOI[0], YR),
      hoLan(LOI[1], B, YR),
      { ...hop("rao_day", 0, 0, 1, 1, 0.9), kieu: "rao_day", shape: "poly", poly: RAO, hien: { right: [T_COC, 999] } },
      hop("triangle", -13.1, -10.2, 0.64, 0.1, 0.6, { rot: r2(BAC), label: "Biển cảnh báo", hien: { right: [T_BIEN, 999] } }),
      ...[-200, -172, -141, -113, -84, -57, -33, 8, 31, 58, 88, 119, 150, 183, 214, 243, 274, 305, 334].map((x, i) =>
        cay(x, -21 - (i % 3) * 2.5, 5 + (i % 3) * 0.6),
      ),
    ],
    bounds: [A, -24, B, 24],
    camera: { huong: 0, diem: [[0, -9]], om: ["t"] },
  });
  sc.labels = [{ x: 14, y: -9.6, text: "Làn dừng khẩn cấp" }];
  // hai bản của cùng một chiếc xe (có / không đèn khẩn cấp), mỗi cách làm chỉ hiện một
  for (const id of ["o", "o2"]) {
    dung.tracks[id] = vet(Od, dung.duration);
    sai.tracks[id] = vet(Os, sai.duration);
  }
  sc.actors = [
    { id: "p", type: "nguoi_di_bo", role: "player", label: "Bạn (tài xế xe hỏng)" },
    { id: "o", type: "o_to_con", role: "obstacle", label: "Xe của bạn (hỏng)", khongNhan: true, color: "#4C6EF5", hien: { wrong: [0, 999] } },
    {
      id: "o2",
      type: "o_to_con",
      role: "obstacle",
      label: "Xe của bạn (hỏng)",
      khongNhan: true,
      color: "#4C6EF5",
      hien: { right: [0, 999] },
      suCo: true,
      dongCapo: true,
    },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô chạy sau xe tải", color: "#E03131" },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải", color: "#F59F00" },
    ...NGUOC,
  ] as typeof sc.actors;
  quanSat(sc, "h", 1.6, ["goc_trai_sau", "goc_phai_sau", "sau_thap"]);
  sai.story =
    "Xe hỏng, bạn dừng vội nên thân xe còn lấn vạch, cũng không bật đèn khẩn cấp. Bạn xuống bên trái rồi đi dọc hông xe ra cốp, sát làn xe đang chạy. Một xe tải tới gần mới lách sang trái. Thân xe tải che kín bạn, nên ô tô bám phía sau chỉ thấy bạn khi xe tải đã lách ra, phanh không kịp.";
  dung.story =
    "Bạn cho xe nép hẳn vào làn dừng khẩn cấp và bật đèn khẩn cấp. Bạn xuống xe ở bên phải, đi phía ngoài, đặt cọc có dây rào ngay sau xe và biển cảnh báo xa hơn phía sau. Xe tải và ô tô thấy đèn từ xa nên xi nhan sang làn trái từ sớm. Xong, bạn ra đứng ngoài hộ lan, xa làn xe chạy, rồi gọi báo Cảnh sát giao thông hoặc đơn vị quản lý đường cao tốc.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Xe tải đi trước che xe hỏng và người đứng cạnh; xe phía sau chỉ thấy khi xe tải lách ra, lúc đó đã quá gần.",
  };
  return { ...tot, vVa, tLach, lucT, lucH, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM105 ─────────────────────────
/**
 * BM105 – cao tốc 3 làn mỗi chiều, làn giảm tốc song song dài 170 m rồi tách nhánh. Ô tô khác chạy làn phải, nằm trong điểm mù gương phải của Bạn.
 * Đừng làm: tới sát chỗ tách mới nhớ lối ra, cắt chéo hai làn một lúc → va xe trong điểm mù.
 * Nên làm: thấy biển Lối ra từ xa, xi nhan, nhìn gương, ngoảnh nhìn, chậm lại cho xe kia đi trước, chuyển từng làn, vào làn giảm tốc rồi mới ra.
 */
export function vaBM105(sc: SceneJson) {
  const N = 3;
  const M = mep(N);
  const YG = r2(M - LAN / 2); // giữa làn giảm tốc
  const YP = lan(1);
  const YH = lan(2);
  const [A, B] = [-290, 420];
  const TACH = 170;
  const GOC = 0.16;
  const RN = 300;
  const dgN = duongTrucSau(TACH - 20, YG, 0, [{ thang: 20 }, { cung: RN, goc: GOC, phai: true }, { thang: 170 }]);
  const tim = timDuong(dgN, 0, dgN.tong);
  const mepNhanh = (x: number) => (tim.find((p) => p[0] >= x)?.[1] ?? -99) + LAN / 2;
  const ct = caoToc(
    N,
    A,
    B,
    [
      [A, -44],
      [TACH, B],
    ],
    [
      [A, -50],
      [TACH, B],
    ],
  );
  const DUOI = M - LAN - 1;
  Object.assign(sc, phang, {
    ground: [
      ...ct.ground,
      nhua([
        [-50, M],
        [-50, M - KHAN],
        [0, DUOI],
        [TACH + 2, DUOI],
        [TACH + 2, M],
      ]),
      dai(tim, 2.1, 2.9),
    ],
    markings: [
      ...ct.markings,
      ...vach33(M, -50, TACH - 34),
      ...doanX(M, [[TACH - 34, TACH]], "solid", "white", 0.45),
      vach("solid", "white", [[-50, M], [0, M - LAN], ...lech(tim, -LAN / 2)], 0.2),
      vach(
        "solid",
        "white",
        lech(
          tim.filter((p) => p[0] > TACH),
          LAN / 2,
        ),
        0.2,
      ),
      ...vachV(TACH + 14, TACH + 46, M, mepNhanh, -1),
    ],
    objects: [
      ...ct.objects,
      hoLan(A, -56, M - KHAN - 0.7),
      hoLan(TACH + 78, B, M - KHAN - 0.7),
      hoLan(6, TACH - 20, DUOI - 0.8),
      ...[-270, -243, -214, -187, -158, -131, -102, -75, -44, 14, 42, 71, 99, 128].map((x, i) => cay(x, -26 - (i % 3) * 2.5, 5 + (i % 3) * 0.6)),
      ...[262, 288, 317, 345, 374, 402].map((x, i) => cay(x, -22 - (i % 2) * 2, 5.2)),
    ],
    signs: [{ code: "IE.474", x: -58, y: r2(M - KHAN - 2.4), facing: 0, label: "Lối ra" }],
    bounds: [A, -58, B, 30],
    camera: { huong: 0, diem: [[TACH + 20, M - 2]] },
  });
  const X0 = -190;
  const V = 24; // 86 km/h
  const XCAT = 92;
  const RC = 125;
  const DX = -3.6; // tâm xe kia lùi sau tâm xe Bạn (trong điểm mù gương phải)
  const dgS = duongTrucSau(X0, YP, 0, [{ thang: XCAT - X0 }, ...doiLan(YG - YP, RC), { thang: 200 }]);
  const tCat = r2((XCAT - X0) / V);
  const cdS = (tD = Infinity) => tocDo(V, [[tCat, 19, 1, 2]], Infinity, 7, tD);
  const dgH = duongTrucSau(X0 + DX, YH, 0, [{ thang: 900 }]);
  const tBiet = r2(tCat + 0.55); // xe kia thấy Bạn lấn sang
  const cdH = (tD = Infinity) => tocDo(V, [], tBiet + PHAN_XA, 6, tD);
  const tVa = r2(timLuc(tCat, tCat + 5, (t) => chongLan(xe(dgS, cdS(), OTO).than(t), xe(dgH, cdH(), OTO).than(t)), 0.01) + 0.01);
  if (tVa < tCat) throw new Error("BM105: không va chạm");
  const Ss = xe(dgS, cdS(tVa), OTO);
  const Hs = xe(dgH, cdH(tVa), OTO);
  const hai = nguoc(N, 330, 395, A);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration), ...hai(sai.duration) };
  sai.xiNhan = { p: [[r2(tCat - 0.1), sai.duration, -1]], h: [], n1: [], n2: [] };
  const cham = diemXe(Ss, tVa, 1.4, -OTO.nua);
  const vVa = kmh(cdS().v(tVa));
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tCat - 0.1), type: "xi_nhan", by: "p", huong: -1 },
      { t: tCat, type: "cat_lan", by: "p" },
      { t: tBiet, type: "detect", by: "h", target: "p" },
      { t: r2(tBiet + PHAN_XA), type: "brake", by: "h" },
    ] as Su[],
    cham,
    vVa,
  );

  // Nên làm
  const Hr = xe(dgH, tocDo(V, []), OTO);
  const T_XN = 0.8;
  const T_CHAM = 2;
  const kcH = (X: Xe, t: number) => diemXe(Hr, t, OTO.sau)[0] - diemXe(X, t, OTO.truoc)[0];
  const cd1 = tocDo(V, [[T_CHAM, 17.2, 1, 1.8]]);
  const cho = xe(duongTrucSau(X0, YP, 0, [{ thang: 900 }]), cd1, OTO);
  const t1 = r2(timLuc(T_CHAM, 40, (t) => kcH(cho, t) > 17));
  const R1 = 230;
  const l1 = daiDoi(LAN, R1);
  const q1 = cd1.q(t1);
  const t1x = r2(timLuc(t1, 40, (t) => cd1.q(t) > q1 + l1));
  const t2 = r2(t1x + 1.6); // xi nhan, nhìn lại rồi mới sang làn thứ hai
  const cdD = tocDo(V, [
    [T_CHAM, 17.2, 1, 1.8],
    [r2(t2 + 3), 11.5, 1, 1],
  ]);
  const q2 = cdD.q(t2);
  const x2 = X0 + cdD.q(t2) - 1;
  const xLan2 = x2 + daiDoi(LAN, R1);
  if (x2 < 0 || xLan2 > TACH - 36) throw new Error(`BM105: Nên làm vào làn giảm tốc sai chỗ x=${r2(x2)}–${r2(xLan2)}`);
  // hết hai lần chuyển làn thì chạy giữa làn giảm tốc tới TACH rồi theo nhánh
  const doan: Doan[] = [{ thang: q1 }, ...doiLan(-LAN, R1), { thang: q2 - q1 - l1 }, ...doiLan(-LAN, R1)];
  const cuoi = duongTrucSau(X0, YP, 0, doan);
  const xc = cuoi.tai(cuoi.tong).x;
  const D = xe(duongTrucSau(X0, YP, 0, [...doan, { thang: TACH - xc }, { cung: RN, goc: GOC, phai: true }, { thang: 200 }]), cdD, OTO);
  const t2x = r2(timLuc(t2, 60, (t) => D.truc(t).x > xc));
  const tRa = r2(timLuc(t2x, 60, (t) => D.truc(t).x > TACH));
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tRa, 60, (t) => D.truc(t).x > TACH + 62));
  khongCham("BM105", dung.duration, D, [Hr.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Hr, dung.duration), ...hai(dung.duration) };
  dung.xiNhan = {
    p: [
      [T_XN, t1x, -1],
      [r2(t1x + 0.3), t2x, -1],
      [r2(tRa - 1.5), dung.duration, -1],
    ],
    h: [],
    n1: [],
    n2: [],
  };
  ketDung(sc, [
    { t: T_XN, type: "xi_nhan", by: "p", huong: -1 },
    { t: 1.3, type: "nhin", by: "p", huong: -1, den: 2.2 },
    { t: r2(T_CHAM + 0.3), type: "giam_toc", by: "p" },
    { t: t1, type: "chuyen_lan", by: "p", huong: -1 },
    { t: r2(t1x + 0.6), type: "nhin", by: "p", huong: -1, den: r2(t1x + 1.4) },
    { t: t2, type: "vao_giam_toc", by: "p" },
    { t: tRa, type: "ra_cao_toc", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (ô tô)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô ở làn phải", color: "#E8590C" },
    ...NGUOC,
  ] as typeof sc.actors;
  quanSat(sc, "p", 1.1, ["goc_trai_sau"]);
  sai.story =
    "Bạn chạy làn giữa, đi qua biển Lối ra mà không để ý. Tới sát chỗ tách nhánh mới nhớ, bạn vừa bật xi nhan vừa cắt chéo luôn hai làn, không ngoảnh nhìn. Một ô tô ở làn phải nằm đúng điểm mù gương phải của bạn nên gương không thấy. Hai xe va vào nhau.";
  dung.story =
    "Thấy biển Lối ra từ xa, bạn bật xi nhan phải, nhìn gương rồi ngoảnh nhìn sang phải và thấy một ô tô ở làn phải. Bạn chậm lại cho xe đó đi trước, chuyển sang làn phải. Bạn nhìn lại, chuyển tiếp vào làn giảm tốc rồi mới theo nhánh ra. Nếu lỡ lối ra thì cứ đi tiếp tới lối sau, không cắt vội, không lùi xe.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Xe chạy song song hơi lùi phía sau bên phải nằm trong điểm mù gương phải; cắt ngang nhiều làn thì xe đó không kịp tránh.",
  };
  return { tCat, tVa, vVa, vH: kmh(cdH().v(tVa)), t1, t1x, t2, x2: r2(x2), xLan2: r2(xLan2), t2x, tRa, dur: [sai.duration, dung.duration] };
}
