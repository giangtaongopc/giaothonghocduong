// Bản vá nhóm 26 "Khu công nghiệp và nhà máy" (30/12/2026): dựng lại BM126, BM127, BM128 theo lời kể ngân hàng (nhóm cuối).
// Cổng nhà máy, xe nâng, kiện hàng vẽ ở Sim/NhaMay.tsx. Tường rào là các đoạn 6 m (web chỉ đổ bóng 40 m sau vật).
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM126, BM128: Điều 12 khoản 3 điểm c ("Chuyển hướng xe chạy hoặc tầm nhìn bị hạn chế": quan sát, giảm tốc hoặc dừng), Điều 15 khoản 2, 3 (chuyển hướng);
//    BM128: xe buýt đỗ cách mép cổng hơn 5 m theo Điều 18 khoản 4 điểm k;
//  – BM127: quy tắc vận hành xe nâng, ngoài phạm vi Luật 36.
// Kích thước cổng, bề rộng đường, tốc độ, gia tốc, khoảng cách là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, duongTrucSau, r2, thanXe, tron4, type SceneJson, type Track } from "./chung.ts";
import { chuNhat, doanX, kmh, timLuc, vach, type P, type Su, type Vach, type Vung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, matXeMay, NAM, PHAN_XA, TAY, tichPhan, vet, xe, XM, type CD } from "./nhom5.ts";
import { BUYT, catMoc, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, tam } from "./nhom13.ts";
import { lucThay, TAI, type Che, type Obj } from "./nhom16.ts";

const nen = (kind: string, poly: P[]): Vung => ({ kind, z: 0, poly });
const LUC = (den: number, dk: (t: number) => boolean, tu = 0) => r2(timLuc(tu, den, dk, 0.02));
const hop = (kind: string, x: number, y: number, l: number, w: number, h: number, them: Record<string, unknown> = {}): Obj => ({
  kind,
  shape: "box",
  x: r2(x),
  y: r2(y),
  l: r2(l),
  w: r2(w),
  h,
  rot: 0,
  ...them,
});
const cheCua = (ds: Obj[]): Che[] =>
  ds.map((o) => ({
    day: thanXe(o.x as number, o.y as number, o.rot as number, -(o.l as number) / 2, (o.l as number) / 2, (o.w as number) / 2),
    dinh: o.h as number,
  }));
/** Tường rào cao 2,6 m dọc y, chia đoạn 6 m, chừa lối cổng [a, b]. */
function tuongRao(y: number, a: number, b: number, dai: number): Obj[] {
  const out: Obj[] = [];
  for (let x = a; x > -dai; x -= 6) out.push(hop("wall", x - 3, y, 6, 0.3, 2.6));
  for (let x = b; x < dai; x += 6) out.push(hop("wall", x + 3, y, 6, 0.3, 2.6));
  return out;
}
/** Đường chính dọc x (nửa rộng M), vỉa hè B, nhà máy phía nam: lối cổng [a, b] loe ra 2 m ở mép đường. */
function nenCong(M: number, B: number, a: number, b: number, dai: number): Vung[] {
  const loe = 2.5;
  return [
    nen("asphalt", chuNhat(-dai, -M, dai, M)),
    nen("sidewalk", [
      [-dai, -M - B],
      [a, -M - B],
      [a - loe, -M],
      [-dai, -M],
    ]),
    nen("sidewalk", [
      [b, -M - B],
      [dai, -M - B],
      [dai, -M],
      [b + loe, -M],
    ]),
    nen("concrete", [
      [a, -M - B],
      [b, -M - B],
      [b + loe, -M],
      [a - loe, -M],
    ]),
    nen("concrete", chuNhat(-dai, -M - B - 60, dai, -M - B)),
    nen("sidewalk", chuNhat(-dai, M, dai, M + B)),
  ];
}
const chayDeu = (v: number): CD => ({ q: (t) => v * t, v: () => v });
const MAU_XE = ["#1C7ED6", "#2F9E44", "#7048E8", "#E8590C", "#0B7285", "#C2255C"];

// ───────────────────────── BM126 ─────────────────────────
/**
 * BM126 – cổng nhà máy phía nam, tường rào cao 2,6 m sát vỉa hè. Bạn lái xe tải ra cổng, rẽ phải vào đường chính; xe máy từ phía tây (bên trái Bạn) chạy tới.
 * Đừng làm: ra cổng không giảm tốc. Nên làm: dừng trước vỉa hè nhường xe máy, nhích đầu xe tới sát mép đường, dừng nhìn hai phía rồi mới ra.
 */
export function vaBM126(sc: SceneJson) {
  const M = 7;
  const B = 3;
  const [A, C] = [-3.2, 4.6];
  const DAI = 220;
  const YT = -M - B - 0.15;
  const tuong = tuongRao(YT, A - 0.7, C + 0.7, 90);
  const che = cheCua(tuong);
  Object.assign(sc, {
    ground: nenCong(M, B, A, C, DAI),
    markings: [...doanX(0, [[-DAI, DAI]], "dashed", "yellow"), ...[-4, 4].flatMap((y) => doanX(y, [[-DAI, DAI]], "dashed", "white"))],
    objects: [
      ...tuong,
      hop("pole", (A + C) / 2, YT, C - A, 0.7, 3.2, { kieu: "cong_nha_may" }),
      hop("booth", C + 3, YT - 3, 2.4, 2.4, 2.6),
      hop("building", -27, YT - 22, 38, 20, 9, { kieu: "xuong" }),
      hop("building", 27, YT - 22, 34, 20, 8, { kieu: "xuong" }),
    ],
    signs: [],
    labels: [
      { x: -15, y: YT - 2.4, text: "Tường rào nhà máy" },
      { x: (A + C) / 2, y: YT - 6, text: "Cổng nhà máy" },
    ],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: NAM },
    bounds: [-34, -24, 34, 9],
  });

  const XN = 2.2;
  const R = 8;
  const YL = -2.2;
  const Y0 = YT - 19.5; // trục sau lúc đầu
  const dgP = duongTrucSau(XN, Y0, BAC, [{ thang: YL - R - Y0 }, { cung: R, goc: BAC, phai: true }, { thang: 120 }]);
  const mat = (x: ReturnType<typeof xe>, t: number) => diemXe(x, t, 4, 0.5);
  const V0 = 5;
  const cdS = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 3.8 * dt) : V0), V0, 60, tD);
  const YX = -5.5;
  const VX = 10;
  const cdX = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 4.5 * dt) : VX), VX, 60, tD);
  const dgX = (x0: number) => duongTrucSau(x0, YX, 0, [{ thang: 300 }]);
  const S0 = xe(dgP, cdS(), TAI);
  let tot: { x0: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x0 = -70; x0 <= -15; x0 += 0.25) {
    const H0 = xe(dgX(x0), cdX(), XM);
    const tThay = lucThay(
      (t) => mat(S0, t),
      (t) => tam(H0, t, XM),
      () => che,
      12,
    );
    if (tThay < 1) continue;
    const S = xe(dgP, cdS(tThay + PHAN_XA), TAI);
    const Hx = xe(dgX(x0), cdX(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, tThay + 4, (t) => chongLan(S.than(t), Hx.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < PHAN_XA + 0.1) continue;
    const v = cdX(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v + 1e-6) tot = { x0: r2(x0), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM126: không va chạm");
  const { x0 } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const Hs = xe(dgX(x0), cdX(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Hs, tVa, XM.truoc);
  const vVa = kmh(tot.v);
  // xe máy khác: một xe cách sau 42 m cùng làn, hai xe chiều ngược lại
  const DS: [string, number, number, number, number][] = [
    ["e", x0 - 42, YX, 0, VX],
    ["n1", 30, 5.4, TAY, 9],
    ["n2", 62, 5.6, TAY, 9.5],
  ];
  const phu = (het: number) => Object.fromEntries(DS.map(([id, x, y, h, v]) => [id, vet(xe(duongTrucSau(x, y, h, [{ thang: 400 }]), chayDeu(v), XM), het)]));
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(xe(dgP, cdS(tThay + PHAN_XA, tVa), TAI), sai.duration), h: vet(Hs, sai.duration), ...phu(sai.duration) };
  sai.xiNhan = { p: [[0, tVa, -1]] };
  const tCong = LUC(20, (t) => diemXe(S0, t, TAI.truoc)[1] > YT);
  ketSai(
    sc,
    tVa,
    [
      { t: tCong, type: "ra_cong", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: dừng 1 – mũi xe ngang mép trong vỉa hè; dừng 2 – mũi xe cách mép đường 0,4 m
  const q1 = YT + 0.1 - TAI.truoc - Y0;
  const q2 = -M - 0.4 - TAI.truoc - Y0;
  const cd = (t1: number, t2: number): CD =>
    tichPhan(
      (t, q, v, dt) => {
        if (t < t1) return Math.min(t < 0.3 ? V0 : huongToi(v, 3, 1, 1.6, dt), kipDung(q, q1, 1.4));
        if (t < t2) return Math.min(huongToi(v, 0.9, 0.6, 1, dt), kipDung(q, q2, 0.7));
        return huongToi(v, q < q2 + 14 ? 3 : 6, 0.9, 1.5, dt);
      },
      V0,
      90,
    );
  const Hd = xe(dgX(x0), cdX(), XM);
  const E = xe(dgX(x0 - 42), chayDeu(VX), XM);
  const dung1 = dungHan(cd(Infinity, Infinity), 1);
  const quaH = LUC(60, (t) => tam(Hd, t, XM)[0] > 8);
  const t1 = r2(Math.max(dung1 + 1, quaH));
  const dung2 = dungHan(cd(t1, Infinity), t1 + 0.6);
  const quaE = LUC(60, (t) => tam(E, t, XM)[0] > 12);
  const tNhin = r2(Math.max(dung2 + 0.4, quaE - 1));
  const t2 = r2(Math.max(tNhin + 1.8, quaE + 0.3));
  const D = xe(dgP, cd(t1, t2), TAI);
  const tSeen = r2(
    lucThay(
      (t) => mat(D, t),
      (t) => tam(Hd, t, XM),
      () => che,
      30,
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(LUC(80, (t) => D.truc(t).x > 14));
  const phuD = phu(dung.duration);
  khongCham("BM126", dung.duration, D, [Hd.than, E.than, ...che.map((c) => () => c.day)]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Hd, dung.duration), ...phuD };
  dung.xiNhan = { p: [[0, dung.duration - 1.5, -1]] };
  ketDung(sc, [
    { t: 0.4, type: "giam_toc", by: "p" },
    { t: dung1, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: t1, type: "nhich", by: "p" },
    { t: tNhin, type: "nhin_hai_ben", by: "p" },
    { t: t2, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "xe_tai", role: "player", label: "Bạn (xe tải)", color: "#F59F00" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy trên đường chính", color: "#E8590C" },
    ...DS.map(([id], i) => ({ id, type: "xe_may", role: "traffic", label: "Xe máy", color: MAU_XE[i], khongNhan: true })),
  ];
  banQuanSat(sc);
  sai.story =
    "Bạn lái xe tải ra cổng nhà máy, không giảm tốc. Tường rào cao che kín đường chính ở cả hai phía. Đầu xe nhô ra khỏi tường thì bạn mới thấy xe máy đang chạy tới, hai bên phanh không kịp.";
  dung.story =
    "Bạn giảm tốc và dừng ở cổng, nhường xe máy đang chạy trên đường chính. Bạn cho đầu xe nhích thật chậm tới sát mép đường, dừng lại nhìn hai phía. Đường trống, bạn mới rẽ phải ra.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Tường rào cao che đường chính, đầu xe phải nhô ra mới nhìn thấy." };
  return { x0, tThay, tVa, vVa, vP: cdS(tThay + PHAN_XA).v(tVa), dung1, tSeen, quaH, t1, dung2, quaE, tNhin, t2, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM127 ─────────────────────────
/**
 * BM127 – sân nhà máy: lối xe nâng rộng 5 m dọc x, lối người đi bộ cắt ngang ở x = 0. Xe nâng chở kiện hàng cao 2,2 m (mắt người lái 1,9 m).
 * Đừng làm: xe nâng chạy tiến khi hàng che kín, Bạn bước vào lối xe. Nên làm: Bạn đứng chờ ngoài lối xe; người lái cho xe chạy lùi, có người hướng dẫn.
 */
export function vaBM127(sc: SceneJson) {
  const M = 2.5;
  const DAI = 60;
  const XC = 0;
  const kien = (x: number, y: number, n: number, h: number) => hop("container_stack", x, y, n * 1.35, 2.7, h, { kieu: "kien_hang" });
  Object.assign(sc, {
    ground: [nen("concrete", chuNhat(-DAI, -30, DAI, -M)), nen("asphalt", chuNhat(-DAI, -M, DAI, M)), nen("concrete", chuNhat(-DAI, M, DAI, 40))],
    markings: [
      ...[-M, M].flatMap((y) =>
        doanX(
          y,
          [
            [-DAI, XC - 1.5],
            [XC + 1.5, DAI],
          ],
          "solid",
          "yellow",
          0.12,
        ),
      ),
      {
        style: "zebra",
        color: "white",
        w: 3,
        pts: [
          [XC, -M + 0.2],
          [XC, M - 0.2],
        ],
      } as Vach,
      // lối người đi bộ: hai vạch trắng hai bên
      ...[-1.5, 1.5].flatMap((dx) =>
        [
          [-13, -M],
          [M, 8],
        ].map(([a, b]) =>
          vach(
            "solid",
            "white",
            [
              [XC + dx, a],
              [XC + dx, b],
            ],
            0.12,
          ),
        ),
      ),
    ],
    objects: [
      hop("building", -4, 18.5, 40, 20, 8, { kieu: "xuong" }),
      ...[-15, -10.5, -6].map((x, i) => kien(x, M + 2.6, 2, i % 2 ? 1.2 : 2.3)),
      ...[7, 11.5, 16].map((x, i) => kien(x, M + 2.6, 2, i % 2 ? 2.3 : 1.2)),
      ...[-13, -8, 9, 14].map((x) => kien(x, -M - 3.4, 2, 1.2)),
    ],
    signs: [],
    labels: [
      { x: 10, y: 0, text: "Lối xe nâng" },
      { x: XC, y: -9, text: "Lối người đi bộ" },
    ],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: BAC },
    bounds: [-20, -11, 20, 12],
  });

  const NUA = { sau: -1.6, truoc: 1.6, nua: 0.65 };
  const V = 2.2;
  const than = (x: number): P[] => thanXe(x, 0, 0, NUA.sau, NUA.truoc, NUA.nua);
  const VN = 1.3;
  const Y0 = -9;
  // Đừng làm: Bạn đi thẳng vào lối xe, nghĩ người lái đã thấy mình
  const mocS: Moc = [
    [0, XC, Y0],
    [(8 - Y0) / VN, XC, 8],
  ];
  const tVao = r2((-M - 0.3 - Y0) / VN);
  const tMuc = (-0.35 - Y0) / VN; // chạm khi Bạn gần giữa kiện hàng
  const x0 = r2(XC - 0.25 - NUA.truoc - V * tMuc);
  const xS = (t: number) => x0 + V * t;
  const tVa = r2(timLuc(tVao, 20, (t) => chongLan(than(xS(t)), thanNguoi(mocS, t)), 0.02) + 0.02);
  if (tVa < 0.5) throw new Error("BM127: không va chạm");
  const [cx, cy] = viTri(mocS, tVa);
  const vetX = (f: (t: number) => number, h: number, het: number): Track => {
    const out: Track = [];
    for (let i = 0; i * 0.25 <= het + 1e-9; i++) out.push([i * 0.25, r2(f(i * 0.25)), 0, r2(h), r2(Math.abs(f(i * 0.25 + 0.25) - f(i * 0.25)) / 0.25)]);
    return out;
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vetNguoi(catMoc(mocS, tVa), sai.duration, BAC), h: vetX((t) => xS(Math.min(t, tVa)), 0, sai.duration) };
  sai.xiNhan = { h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: 0.6, type: "seen", by: "p", target: "h" },
      { t: 1.4, type: "chay_tien_khuat", by: "h" },
      { t: tVao, type: "vao_loi", by: "p" },
    ],
    [cx, cy],
    kmh(V),
  );

  // Nên làm: xe nâng quay đuôi về phía trước, chạy lùi 1,4 m/s; người hướng dẫn đứng ở mép lối đi bộ
  const VL = 1.4;
  const xL0 = -12;
  const xD = (t: number) => xL0 + VL * t;
  const YC = -M - 2;
  const tToi = r2((YC - Y0) / VN);
  const tQua = LUC(60, (t) => xD(t) + NUA.sau > XC + 2.6);
  const tVay = r2(tQua + 0.3);
  const tDi = r2(tVay + 0.9);
  const mocD: Moc = [
    [0, XC, Y0],
    [tToi, XC, YC],
    [tDi, XC, YC],
    [tDi + (7.6 - YC) / VN, XC, 7.6],
  ];
  const dung = sc.variants.right;
  dung.duration = tron4(mocD[3][0]);
  dung.tracks = { p: vetNguoi(mocD, dung.duration, BAC), h: vetX(xD, Math.PI, dung.duration) };
  dung.xiNhan = { h: [] };
  for (let t = 0; t < dung.duration; t += 0.05) if (chongLan(than(xD(t)), thanNguoi(mocD, t))) throw new Error("BM127: Nên làm chạm lúc " + r2(t));
  ketDung(sc, [
    { t: 0.6, type: "chay_lui", by: "h" },
    { t: tToi, type: "dung_xa", by: "p" },
    { t: r2(tDi - 0.5), type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  const k = 0.65 / (0.42 + 0.7); // từ mắt người lái (−0,7; 0) qua hai mép kiện hàng
  const nem = (x: number) => r2((x + 0.7) * k);
  sc.actors = [
    {
      id: "h",
      type: "xe_nang",
      role: "hazard",
      label: "Xe nâng chở kiện hàng",
      color: "#FAB005",
      extraZones: [
        {
          name: "kien_hang",
          label: "Kiện hàng che phía trước",
          hmax: 1.9,
          poly: [
            [1.6, -nem(1.6)],
            [12, -nem(12)],
            [12, nem(12)],
            [1.6, nem(1.6)],
          ],
        },
      ],
    } as SceneJson["actors"][number],
    { id: "p", type: "cong_nhan", role: "player", label: "Bạn (công nhân nhà máy)" },
    {
      id: "g",
      type: "cong_nhan",
      role: "obstacle",
      label: "Người hướng dẫn",
      static: [XC + 2.6, -M - 1, 2.6],
      hien: { right: [0, 1e9] },
      raHieu: { wrong: 999, right: tVay },
    } as unknown as SceneJson["actors"][number],
  ];
  Object.assign(sc, { observer: { actor: "h", targetH: 1.65 }, zonesOff: { wrong: [], right: [] } });
  sai.story =
    "Kiện hàng trên càng cao hơn tầm mắt người lái, che kín phía trước mà xe nâng vẫn chạy tiến. Bạn thấy xe nên tưởng người lái cũng thấy mình, bước vào lối xe nâng. Người lái không hề biết có người ngay trước kiện hàng.";
  dung.story =
    "Vì hàng che phía trước, người lái cho xe chạy lùi thật chậm, quay đầu nhìn đường và có người hướng dẫn. Bạn đứng chờ ngoài lối xe nâng. Xe qua hẳn, người hướng dẫn vẫy tay, bạn nhìn hai bên rồi mới sang.";
  sc.conflict = { x: r2(cx), y: r2(cy), note: "Kiện hàng cao che kín người đi bộ ngay trước xe nâng." };
  return { x0, tVao, tVa, at: [r2(cx), r2(cy)], tToi, tQua, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM128 ─────────────────────────
/**
 * BM128 – cổng phụ nhà máy lúc tan ca. Xe buýt công nhân và ô tô đỗ sát lề bên trái cổng (cách mép cổng hơn 5 m) che đường chính. Bạn đi xe máy ra, rẽ phải.
 * Đừng làm: bám hai xe phía trước, không nhìn hai phía, ôm cua rộng ra ngoài. Nên làm: dừng theo hiệu bảo vệ, nhích ra nhìn hai phía rồi nhập sát lề.
 */
export function vaBM128(sc: SceneJson) {
  const M = 8.5;
  const B = 3;
  const [A, C] = [-2.6, 3.4];
  const DAI = 220;
  const YT = -M - B - 0.15;
  const tuong = tuongRao(YT, A - 0.7, C + 0.7, 90);
  Object.assign(sc, {
    ground: nenCong(M, B, A, C, DAI),
    markings: [...doanX(0, [[-DAI, DAI]], "dashed", "yellow"), ...[-3.5, 3.5].flatMap((y) => doanX(y, [[-DAI, DAI]], "dashed", "white"))],
    objects: [
      ...tuong,
      hop("pole", (A + C) / 2, YT, C - A, 0.7, 2.8, { kieu: "cong_nha_may" }),
      hop("building", -26, YT - 22, 36, 20, 8, { kieu: "xuong" }),
      hop("building", 24, YT - 22, 30, 20, 9, { kieu: "xuong" }),
    ],
    signs: [],
    labels: [{ x: (A + C) / 2, y: YT - 5, text: "Cổng phụ nhà máy" }],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: NAM },
    bounds: [-32, -22, 32, 10],
  });
  // mũi xe buýt cách mép cổng hơn 5 m (Điều 18 khoản 4 điểm k)
  const xB = r2(A - 5.2 - 5.5);
  const YB = -M + 0.15 + BUYT.nua;
  const xO = r2(xB - 5.5 - 1.5 - 2.25);
  const YO = -M + 0.15 + 0.9;
  const che = cheCua(tuong).concat({ day: thanXe(xB, YB, 0, -5.5, 5.5, 1.25), dinh: 3.2 }, { day: thanXe(xO, YO, 0, -2.25, 2.25, 0.9), dinh: 1.45 });

  const XN = 1.2;
  const Y0 = -30;
  const duong = (y0: number, R: number, yl: number) => duongTrucSau(XN, y0, BAC, [{ thang: yl - R - y0 }, { cung: R, goc: BAC, phai: true }, { thang: 200 }]);
  const V0 = 4;
  const dgS = duong(Y0, 4, -4.6);
  const cdS = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 5 * dt) : V0), V0, 60, tD);
  const YX = -4.6;
  const VX = 9;
  const cdX = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 5 * dt) : VX), VX, 60, tD);
  const dgX = (x0: number) => duongTrucSau(x0, YX, 0, [{ thang: 300 }]);
  const S0 = xe(dgS, cdS(), XM);
  let tot: { x0: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x0 = -80; x0 <= -20; x0 += 0.25) {
    const H0 = xe(dgX(x0), cdX(), XM);
    const tThay = lucThay(
      (t) => matXeMay(S0, t),
      (t) => tam(H0, t, XM),
      () => che,
      14,
    );
    if (tThay < 1) continue;
    const S = xe(dgS, cdS(tThay + PHAN_XA), XM);
    const Hx = xe(dgX(x0), cdX(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, tThay + 4, (t) => chongLan(S.than(t), Hx.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.6) continue;
    const v = cdX(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v + 1e-6) tot = { x0: r2(x0), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM128: không va chạm");
  const { x0 } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  // dòng xe tan ca: hai xe ra trước Bạn (nhập sát lề), xe trên đường chính hai chiều
  const DS: [string, ReturnType<typeof xe>][] = [
    [
      "a",
      xe(
        duong(Y0 + 7, 3, -7),
        tichPhan((_t, q, v, dt) => huongToi(v, q > 24 ? 8 : V0, 1.4, 1, dt), V0, 60),
        XM,
      ),
    ],
    [
      "b",
      xe(
        duong(Y0 + 13, 3, -7),
        tichPhan((_t, q, v, dt) => huongToi(v, q > 18 ? 8 : V0, 1.4, 1, dt), V0, 60),
        XM,
      ),
    ],
    ["m1", xe(duongTrucSau(x0 + 15, -2, 0, [{ thang: 400 }]), chayDeu(9), XM)],
    ["m2", xe(duongTrucSau(x0 - 9, -1.8, 0, [{ thang: 400 }]), chayDeu(9), XM)],
    ["n1", xe(duongTrucSau(36, 5, TAY, [{ thang: 400 }]), chayDeu(8), XM)],
    ["n2", xe(duongTrucSau(44, 3.9, TAY, [{ thang: 400 }]), chayDeu(8), XM)],
    ["n3", xe(duongTrucSau(58, 5.4, TAY, [{ thang: 400 }]), chayDeu(8.5), XM)],
    ["n4", xe(duongTrucSau(75, 4.6, TAY, [{ thang: 400 }]), chayDeu(8), XM)],
  ];
  const phu = (het: number) => Object.fromEntries(DS.map(([id, x]) => [id, vet(x, het)]));
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  const Hs = xe(dgX(x0), cdX(tThay + PHAN_XA, tVa), XM);
  const [g1, g2] = [tam(Ss, tVa, XM), tam(Hs, tVa, XM)];
  const cham: P = [(g1[0] + g2[0]) / 2, (g1[1] + g2[1]) / 2];
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  for (const [id, x] of DS)
    for (let t = 0; t < sai.duration; t += 0.1)
      if (chongLan(x.than(t), Ss.than(t)) || chongLan(x.than(t), Hs.than(t))) throw new Error(`BM128: Đừng làm xe ${id} chạm lúc ${r2(t)}`);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration), ...phu(sai.duration) };
  sai.xiNhan = { p: [], a: [[0, 60, -1]], b: [[0, 60, -1]] };
  ketSai(
    sc,
    tVa,
    [
      { t: 1.2, type: "bam_theo", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: dừng 1 ở mép trong vỉa hè theo hiệu bảo vệ; dừng 2 mũi xe ra ngang giữa làn sát lề, nhìn qua mũi xe buýt
  const dgD = duong(Y0, 3, -6.9);
  const q1 = YT + 0.4 - XM.truoc - Y0;
  const q2 = -M + 0.5 - XM.truoc - Y0;
  const cd = (t1: number, t2: number): CD =>
    tichPhan(
      (t, q, v, dt) => {
        if (t < t1) return Math.min(t < 0.8 ? V0 : huongToi(v, 2.6, 1, 1.2, dt), kipDung(q, q1, 1.5));
        if (t < t2) return Math.min(huongToi(v, 1, 0.8, 1, dt), kipDung(q, q2, 0.8));
        return huongToi(v, q < q2 + 5 ? 2.6 : 6, 1.1, 1.5, dt);
      },
      V0,
      90,
    );
  const Hd = xe(dgX(x0), cdX(), XM);
  const dung1 = dungHan(cd(Infinity, Infinity), 2);
  const quaH = LUC(60, (t) => tam(Hd, t, XM)[0] > 6);
  const tVay = r2(Math.max(dung1 + 0.8, quaH));
  const t1 = r2(tVay + 0.7);
  const dung2 = dungHan(cd(t1, Infinity), t1 + 0.6);
  const t2 = r2(dung2 + 1.9);
  const D = xe(dgD, cd(t1, t2), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(LUC(80, (t) => D.truc(t).x > 13));
  khongCham("BM128", dung.duration, D, [Hd.than, ...DS.map(([, x]) => x.than), ...che.map((c) => () => c.day)]);
  for (const [id, x] of DS)
    for (let t = 0; t < dung.duration; t += 0.1) if (chongLan(x.than(t), Hd.than(t))) throw new Error(`BM128: Nên làm xe ${id} chạm h lúc ${r2(t)}`);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Hd, dung.duration), ...phu(dung.duration) };
  dung.xiNhan = { p: [[1, dung.duration - 1, -1]], a: [[0, 60, -1]], b: [[0, 60, -1]] };
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: dung1, type: "theo_bao_ve", by: "p" },
    { t: t1, type: "nhich", by: "p" },
    { t: r2(dung2 + 0.2), type: "nhin_hai_ben", by: "p" },
    { t: t2, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)", color: "#1C7ED6" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy trên đường lớn", color: "#E8590C" },
    { id: "bus", type: "xe_buyt", role: "obstacle", label: "Xe buýt công nhân đang đỗ", static: [xB, r2(YB), 0] },
    { id: "oto", type: "o_to_con", role: "obstacle", label: "Ô tô đỗ", static: [xO, r2(YO), 0], color: "#ADB5BD" },
    ...DS.map(([id], i) => ({ id, type: "xe_may", role: "traffic", label: "Xe tan ca", color: MAU_XE[i % MAU_XE.length], khongNhan: true })),
    {
      id: "g",
      type: "cong_nhan",
      role: "obstacle",
      label: "Bảo vệ cổng",
      static: [r2(C + 0.6), -M - 1.2, r2(NAM - 0.5)],
      hien: { right: [0, 1e9] },
      raHieu: { wrong: 999, right: tVay },
    } as unknown as SceneJson["actors"][number],
  ];
  banQuanSat(sc);
  sai.story =
    "Giờ tan ca, bạn bám theo hai xe phía trước ra cổng phụ, không nhìn hai phía. Xe buýt công nhân và ô tô đỗ sát lề che xe đang chạy trên đường lớn. Bạn ôm cua rộng ra ngoài, gặp xe máy vừa vượt qua xe buýt.";
  dung.story =
    "Bạn giảm tốc, giữ khoảng cách với xe trước và dừng theo hiệu của bảo vệ. Xe trên đường lớn qua rồi, bạn nhích ra chỗ nhìn được qua mũi xe buýt, nhìn hai phía rồi mới nhập vào, đi sát lề phải.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe buýt và ô tô đỗ che xe đang chạy trên đường lớn." };
  return { x0, tThay, tVa, vVa, at: cham.map(r2), dung1, quaH, tVay, dung2, t2, dur: [sai.duration, dung.duration] };
}
