// Bản vá nhóm 25 "Cảng biển và logistics" (30/12/2026): dựng lại BM121, BM122, BM123, BM125 theo lời kể ngân hàng (ngân hàng không có BM124).
// Container xếp chồng, xe nâng container, cẩu bờ vẽ ở Sim/CangBien.tsx. Bãi container là khối 20 / 40 feet xếp rời từng ô (web chỉ đổ bóng 40 m sau vật).
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM121: Điều 22 khoản 2 (nhường xe đến từ bên phải – nên đường nhánh đặt bên PHẢI của Bạn), Điều 12 khoản 3 điểm c;
//  – BM122: chưa có điều luật đường bộ phù hợp (quy tắc an toàn của cảng);
//  – BM123: Điều 16 khoản 1 (lùi xe – trách nhiệm của người lái); BM125: Điều 30 khoản 1 điểm b (qua đường ở nơi có vạch).
// Kích thước bãi, bề rộng đường, tốc độ, gia tốc, khoảng cách là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, duongTrucSau, r2, thanXe, tron4, type SceneJson, type Track } from "./chung.ts";
import { chuNhat, doanX, kmh, timLuc, vach, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, NAM, PHAN_XA, TAY, tichPhan, vet, xe, XM, type CD } from "./nhom5.ts";
import { catMoc, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { container } from "./nhom7.ts";
import { banQuanSat, ketDung, ketSai, khongCham, tam, TAI_NHO } from "./nhom13.ts";
import { lucThay, type Che, type Obj } from "./nhom16.ts";

const TANG = 2.6;
const nen = (kind: string, poly: P[]): Vung => ({ kind, z: 0, poly });
/** Một ô container xếp chồng `tang` lớp, tâm (x, y), dài l theo hướng rot, rộng w. */
const chong = (x: number, y: number, l: number, w: number, tang: number, rot = 0): Obj => ({
  kind: "container_stack",
  shape: "box",
  x: r2(x),
  y: r2(y),
  l,
  w,
  h: r2(tang * TANG),
  rot,
});
const cheCua = (ds: Obj[]): Che[] =>
  ds.map((o) => ({
    day: thanXe(o.x as number, o.y as number, o.rot as number, -(o.l as number) / 2, (o.l as number) / 2, (o.w as number) / 2),
    dinh: o.h as number,
  }));
const LUC = (den: number, dk: (t: number) => boolean, tu = 0) => r2(timLuc(tu, den, dk, 0.02));
const zebra = (pts: P[], w: number) => ({ style: "zebra", color: "white", w, pts }) as unknown as Vach;

// ───────────────────────── BM121 ─────────────────────────
/**
 * BM121 – ngã ba trong bãi cảng: đường chính 8 m dọc x, đường nhánh 9 m từ phía nam lên, hai góc xếp container 3–4 tầng. Bạn lái xe đầu kéo về đông, xe
 * phục vụ bãi từ nhánh (bên phải Bạn) ra rẽ trái.
 * Đừng làm: giữ tốc độ qua ngã ba. Nên làm: giảm tốc rất thấp, bấm còi, dừng trước ngã ba, nhường xe bên phải rồi mới qua.
 */
export function vaBM121(sc: SceneJson) {
  const M = 4;
  const N = 4.5;
  const DAI = 75;
  const SAU = -62;
  const BO = 1.4; // vát góc ngã ba
  const ground = [
    nen("asphalt", chuNhat(-DAI, -M, DAI, M)),
    nen("asphalt", [
      [-N, SAU],
      [N, SAU],
      [N, -M - BO],
      [N + BO, -M],
      [-N - BO, -M],
      [-N, -M - BO],
    ]),
    nen("concrete", [
      [-DAI, SAU],
      [-N, SAU],
      [-N, -M - BO],
      [-N - BO, -M],
      [-DAI, -M],
    ]),
    nen("concrete", [
      [N, SAU],
      [DAI, SAU],
      [DAI, -M],
      [N + BO, -M],
      [N, -M - BO],
    ]),
    nen("concrete", chuNhat(-DAI, M, DAI, 24)),
    nen("water", chuNhat(-DAI - 60, 24, DAI + 60, 150)),
  ];
  const O = 6.1;
  const khoi: Obj[] = [];
  const TG = [3, 4, 3, 4, 4, 3, 3];
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 3; j++)
        khoi.push(
          chong(
            s * (N + 1 + O / 2 + i * (O + 0.25) + (i > 3 ? 3 : 0)),
            -M - 1 - 5 - j * 14,
            O,
            10,
            j === 0 && i === 0 ? 3 : TG[(i + 2 * j + (s > 0 ? 3 : 0)) % 7],
          ),
        );
  const che = cheCua(khoi);
  Object.assign(sc, {
    ground,
    markings: [
      ...doanX(
        0,
        [
          [-DAI, -N - 2],
          [N + 2, DAI],
        ],
        "dashed",
        "yellow",
      ),
      vach("dashed", "yellow", [
        [0, SAU],
        [0, -M - 3],
      ]),
      ...doanX(M - 0.25, [[-DAI, DAI]], "solid", "white"),
      ...doanX(
        -M + 0.25,
        [
          [-DAI, -N - BO],
          [N + BO, DAI],
        ],
        "solid",
        "white",
      ),
    ],
    objects: [
      ...khoi,
      ...[-34, 6, 44].map((x): Obj => ({ kind: "crane", kieu: "cau_bo", shape: "box", x, y: 17, l: 14, w: 9, h: 22, rot: 0 })),
      { kind: "guardrail", shape: "box", x: 0, y: 23.6, l: 2 * DAI, w: 0.15, h: 0.9, rot: 0 },
    ],
    signs: [{ code: "W.205b", x: -26, y: -M - 0.8, facing: 0, label: "Đường giao nhau" }],
    labels: [
      { x: -18, y: -11, text: "Container xếp chồng" },
      { x: 0, y: -26, text: "Đường nhánh trong bãi" },
    ],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: NAM },
    bounds: [-40, -30, 40, 12],
  });

  const YL = -2;
  const DAU: XeCung = { sau: -0.9, truoc: 5.3, nua: 1.25 };
  const X0 = -48;
  const V0 = 7;
  const dgP = duongTrucSau(X0, YL, 0, [{ thang: 200 }]);
  const matP = (x: ReturnType<typeof container>, t: number) => diemXe(x, t, 3.7, 0.5);
  const R = 6;
  const YN = 2;
  const XN = 2.25;
  const dgH = (y0: number) => duongTrucSau(XN, y0, BAC, [{ thang: YN - R - y0 }, { cung: R, goc: BAC }, { thang: 90 }]);
  const VH = 4.4;
  const cdH = (y0: number, tP = Infinity, tD = Infinity): CD =>
    tichPhan((t, q, v, dt) => (t >= tP ? Math.max(0, v - 5 * dt) : huongToi(v, q > YN - R - y0 - 4 ? 3.8 : VH, 1, 1.5, dt)), VH, 80, tD);
  const cdS = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 3.5 * dt) : V0), V0, 60, tD);
  const S0 = container(dgP, cdS());
  let tot: { y0: number; tThay: number; tVa: number; v: number } | null = null;
  for (let y0 = -44; y0 <= -14; y0 += 0.25) {
    const H0 = xe(dgH(y0), cdH(y0), TAI_NHO);
    const tThay = lucThay(
      (t) => matP(S0, t),
      (t) => tam(H0, t, TAI_NHO),
      () => che,
    );
    if (tThay < 1) continue;
    const S = container(dgP, cdS(tThay + PHAN_XA));
    const Hx = xe(dgH(y0), cdH(y0, tThay + PHAN_XA), TAI_NHO);
    const tVa = timLuc(tThay, tThay + 5, (t) => chongLan(S.than(t), Hx.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.8) continue;
    // mũi đầu kéo đâm vào hông xe phục vụ
    if (tam(Hx, tVa, TAI_NHO)[0] < diemXe(S, tVa, DAU.truoc)[0] + 0.3) continue;
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v + 1e-6) tot = { y0, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM121: không va chạm");
  const { y0 } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const Ss = container(dgP, cdS(tThay + PHAN_XA, tVa));
  const Hs = xe(dgH(y0), cdH(y0, tThay + PHAN_XA, tVa), TAI_NHO);
  const mui = diemXe(Ss, tVa, DAU.truoc);
  const cham: P = [mui[0], (mui[1] + tam(Hs, tVa, TAI_NHO)[1]) / 2];
  const vVa = kmh(tot.v);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: Ss.vetDu(sai.duration), h: vet(Hs, sai.duration) };
  sai.xiNhan = { p: [], h: [[0, tVa, 1]] };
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

  // Nên làm: đầu xe dừng trước mép đường nhánh 1,6 m; xe phục vụ thấy khoảng trống đi trước
  const qD = -N - BO - 1.6 - DAU.truoc - X0;
  const cdD = (tDi: number): CD =>
    tichPhan(
      (t, q, v, dt) =>
        t >= tDi ? huongToi(v, 3.5, 0.7, 2, dt) : Math.min(t < 0.8 ? V0 : huongToi(v, q < qD - 14 ? 4.5 : 2.6, 1, 1.4, dt), kipDung(q, qD, 1.2)),
      V0,
      90,
    );
  const D0 = container(dgP, cdD(Infinity));
  const Hd = xe(dgH(y0), cdH(y0), TAI_NHO);
  const tDung = LUC(60, (t) => cdD(Infinity).v(t) < 0.03, 1);
  const tCoi = LUC(60, (t) => cdD(Infinity).q(t) > qD - 11);
  const tSeen = r2(
    lucThay(
      (t) => matP(D0, t),
      (t) => tam(Hd, t, TAI_NHO),
      () => che,
    ),
  );
  const tQua = LUC(60, (t) => tam(Hd, t, TAI_NHO)[0] < -8);
  const tNhin = r2(Math.max(tQua, tDung) + 0.4);
  const tDi = r2(tNhin + 1.8);
  const D = container(dgP, cdD(tDi));
  const dung = sc.variants.right;
  dung.duration = tron4(LUC(90, (t) => D.truc(t).x > 14));
  khongCham("BM121", dung.duration, D, [Hd.than, ...che.map((c) => () => c.day)]);
  for (let t = 0; t < dung.duration; t += 0.1) if (chongLan(D.roMooc(t), Hd.than(t))) throw new Error("BM121: chạm rơ-moóc lúc " + r2(t));
  dung.tracks = { p: D.vetDu(dung.duration), h: vet(Hd, dung.duration) };
  dung.xiNhan = { p: [], h: [[0, LUC(60, (t) => tam(Hd, t, TAI_NHO)[0] < -6), 1]] };
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tCoi, type: "coi", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tNhin, type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "xe_container", role: "player", label: "Bạn (xe đầu kéo container)" },
    { id: "h", type: "xe_tai_nho", role: "hazard", label: "Xe phục vụ bãi", color: "#FAB005" },
  ];
  banQuanSat(sc);
  sai.story =
    "Bạn lái xe đầu kéo trong bãi cảng, giữ nguyên tốc độ khi tới ngã ba. Container xếp cao ở góc che kín đường nhánh bên phải. Xe phục vụ bãi từ đó đi ra, hai bên chỉ thấy nhau khi đã sát điểm giao, xe đầu kéo nặng không dừng kịp.";
  dung.story =
    "Gặp biển báo đường giao nhau, bạn giảm tốc rất thấp và bấm còi. Bạn dừng trước ngã ba, thấy xe phục vụ bãi đi ra từ bên phải nên nhường. Xe đó qua rồi, bạn nhìn lại hai phía, thấy trống mới đi chậm qua.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Container xếp chồng ở góc ngã ba che xe đi ra từ đường nhánh." };
  return { y0, tThay, tVa, vVa, tCoi, tSeen, tDung, tNhin, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM122 ─────────────────────────
/**
 * BM122 – lối chạy xe nâng rộng 15 m dọc x giữa hai dãy container; mép nam có lối đi bộ sơn xanh, vạch sang ngang ở x = 0. Xe nâng giữ thùng 20 feet ngang
 * trước mũi (đỉnh thùng 3,5 m, cao hơn mắt người lái 3,4 m) nên người lái không thấy gì ngay trước xe.
 */
export function vaBM122(sc: SceneJson) {
  const M = 7.5;
  const LOI = 1.8; // bề rộng lối đi bộ
  const DAI = 70;
  const XV = 0; // vạch sang ngang
  const O = 6.1;
  const khoi: Obj[] = [];
  const TG = [2, 3, 2, 3, 3, 2, 3];
  for (let i = -7; i <= 7; i++) {
    const x = i * (O + 0.25);
    if (Math.abs(i) > 4) khoi.push(chong(x, -M - LOI - 0.9 - 5, O, 10, TG[(i + 14) % 7])); // chừa khoảng giữa cho máy quay phía nam
    if (Math.abs(i) > 1) khoi.push(chong(x, M + 1.2 + 5, O, 10, TG[(i + 10) % 7]));
  }
  Object.assign(sc, {
    ground: [nen("concrete", chuNhat(-DAI, -M, DAI, 30)), nen("island", chuNhat(-DAI, -M - LOI, DAI, -M)), nen("concrete", chuNhat(-DAI, -36, DAI, -M - LOI))],
    markings: [
      ...doanX(
        -M,
        [
          [-DAI, XV - 1.7],
          [XV + 1.7, DAI],
        ],
        "solid",
        "white",
      ),
      ...doanX(
        M,
        [
          [-DAI, XV - 1.7],
          [XV + 1.7, DAI],
        ],
        "solid",
        "yellow",
      ),
      zebra(
        [
          [XV, -M + 0.3],
          [XV, M - 0.3],
        ],
        3,
      ),
    ],
    objects: [...khoi, { kind: "booth", shape: "box", x: XV, y: M + 5, l: 9, w: 5, h: 3, rot: 0 }],
    signs: [{ code: "I.423a", x: XV + 2.2, y: -M - 0.4, facing: 0, label: "Vị trí người đi bộ sang ngang" }],
    labels: [
      { x: 9, y: -M - 0.9, text: "Lối đi bộ" },
      { x: XV, y: M + 5, text: "Văn phòng bãi" },
    ],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: BAC },
    bounds: [-34, -12, 34, 14],
  });

  const YX = -1.5;
  const NANG: XeCung = { sau: -5.5, truoc: 5.5, nua: 2.1 };
  const V = 3.2;
  const T = { x0: 3.05, x1: 5.49, nua: 3.03 }; // thùng đang nâng (CangBien.tsx)
  const hX = (x0: number, tD = Infinity) =>
    xe(
      duongTrucSau(x0, YX, 0, [{ thang: 200 }]),
      tichPhan(() => V, V, 60, tD),
      NANG,
    );
  const thung = (x: ReturnType<typeof hX>, t: number) => {
    const a = x.truc(t);
    return thanXe(a.x, a.y, a.h, T.x0, T.x1, T.nua);
  };
  // Đừng làm: rời lối đi bộ ở x = 9, đi tắt chéo tới văn phòng bãi
  const YB = -M - 0.9;
  const XB = 13;
  const VN = 1.35;
  const XT = 9;
  const T_TAT = r2((XB - XT) / VN);
  const DICH: P = [3, M + 1.6];
  const dTat = Math.hypot(DICH[0] - XT, DICH[1] - YB);
  const mocS: Moc = [
    [0, XB, YB],
    [T_TAT, XT, YB],
    [T_TAT + dTat / VN, DICH[0], DICH[1]],
  ];
  let tot: { x0: number; tVa: number; lech: number } | null = null;
  for (let x0 = -50; x0 <= -8; x0 += 0.1) {
    const H = hX(x0);
    const tVa = timLuc(T_TAT, 20, (t) => chongLan(H.than(t), thanNguoi(mocS, t)), 0.02);
    if (tVa < 0) continue;
    const [px, py] = viTri(mocS, tVa);
    if (px < diemXe(H, tVa, NANG.truoc)[0] - 0.1) continue; // phải ở trước mũi xe, không phải bên hông
    let cham = false;
    for (let t = T_TAT; t < tVa - 0.1; t += 0.05) cham ||= chongLan(thung(H, t), thanNguoi(mocS, t));
    if (cham) continue;
    const lech = Math.abs(py - (YX - 0.9));
    if (!tot || lech < tot.lech) tot = { x0: r2(x0), tVa, lech };
  }
  if (!tot) throw new Error("BM122: không va chạm");
  const { x0 } = tot;
  const tVa = r2(tot.tVa + 0.02);
  const [cx, cy] = viTri(mocS, tVa);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vetNguoi(catMoc(mocS, tVa), sai.duration, TAY), h: vet(hX(x0, tVa), sai.duration) };
  sai.xiNhan = { h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: 0.5, type: "seen", by: "p", target: "h" },
      { t: T_TAT, type: "di_tat", by: "p" },
    ],
    [cx, cy],
    kmh(V),
  );

  // Nên làm: đi hết lối bộ tới vạch, báo người lái, xe nâng qua khỏi vạch rồi mới sang
  const YC = -M - 0.45;
  const tToi = r2((XB - XV) / VN + 0.4);
  const Hd = hX(x0);
  const tQua = LUC(60, (t) => diemXe(Hd, t, NANG.sau)[0] > XV + 4);
  const tDi = r2(Math.max(tQua, tToi + 1.6) + 1.4);
  const mocD: Moc = [
    [0, XB, YB],
    [(XB - XV) / VN, XV, YB],
    [tToi, XV, YC],
    [tDi, XV, YC],
    [tDi + (M + 1.2 - YC) / VN, XV, M + 1.2],
  ];
  const dung = sc.variants.right;
  dung.duration = tron4(mocD[4][0] + 0.5);
  dung.tracks = { p: vetNguoi(mocD, dung.duration, TAY), h: vet(Hd, dung.duration) };
  // đứng chờ thì quay mặt ra lối xe
  for (const q of dung.tracks.p as Track) if (q[0] >= tToi) q[3] = r2(BAC);
  dung.xiNhan = { h: [] };
  for (let t = 0; t < dung.duration; t += 0.05)
    if (chongLan(Hd.than(t), thanNguoi(mocD, t)) || chongLan(thung(Hd, t), thanNguoi(mocD, t))) throw new Error("BM122: Nên làm chạm lúc " + r2(t));
  ketDung(sc, [
    { t: 0.5, type: "seen", by: "p", target: "h" },
    { t: tToi, type: "wait", by: "p" },
    { t: r2(tToi + 0.7), type: "bao_nguoi_lai", by: "p" },
    { t: r2(tDi - 1.2), type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  // thùng đang nâng che phía trước: hình nêm từ mắt người lái (−1; 0) qua hai góc thùng, tính tới 24 m
  const k = T.nua / (T.x0 + 1);
  const nem = (x: number) => r2((x + 1) * k);
  sc.actors = [
    {
      id: "h",
      type: "xe_nang_cont",
      role: "hazard",
      label: "Xe nâng container",
      color: "#FAB005",
      extraZones: [
        {
          name: "container_nang",
          label: "Thùng đang nâng che phía trước",
          hmax: 3.4,
          poly: [
            [5.6, -nem(5.6)],
            [24, -nem(24)],
            [24, nem(24)],
            [5.6, nem(5.6)],
          ],
        },
      ],
    } as SceneJson["actors"][number],
    { id: "p", type: "cong_nhan", role: "player", label: "Bạn (công nhân trong bãi)" },
  ];
  Object.assign(sc, { observer: { actor: "h", targetH: 1.65 }, zonesOff: { wrong: [], right: [] } });
  sai.story =
    "Bạn thấy xe nâng đang chạy tới nhưng nghĩ người lái cũng thấy mình, nên rời lối đi bộ, đi tắt chéo sang văn phòng bãi. Thùng container đang nâng nằm ngang trước mũi che kín người lái. Bạn đi vào đúng chỗ không ai nhìn thấy.";
  dung.story =
    "Bạn đi hết lối đi bộ tới vạch sang ngang, dừng lại và gọi bộ đàm báo người lái xe nâng. Bạn chờ xe nâng qua hẳn, nhìn hai phía rồi mới đi trong vạch sang văn phòng bãi.";
  sc.conflict = { x: r2(cx), y: r2(cy), note: "Thùng đang nâng che kín người đi bộ ngay trước mũi xe nâng." };
  return { x0, T_TAT, tVa, at: [r2(cx), r2(cy)], tToi, tQua, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM123 ─────────────────────────
/**
 * BM123 – bãi hạ container: các ô rộng 4,2 m dọc y, xe đầu kéo lùi thẳng về nam vào ô x = 0 giữa hai dãy container. Bạn đi từ phía tây.
 * Đừng làm: đi tắt ngay sau đuôi các ô. Nên làm: đi lối bộ phía nam, dừng ngoài vùng lùi theo hiệu người cảnh giới, xe vào chỗ dừng hẳn mới qua.
 */
export function vaBM123(sc: SceneJson) {
  const O = 4.2;
  const DUOI = 1.6; // mép nam các ô
  const DAI = 40;
  const LB = -4.6; // tim lối đi bộ
  const tang = [2, 1, 2, 2, 0, 2, 1, 2, 2];
  const khoi: Obj[] = [];
  tang.forEach((n, i) => {
    if (n) khoi.push(chong((i - 4) * O, DUOI + 6.3, 12.2, 2.5, n, BAC));
  });
  const che = cheCua(khoi);
  const ke = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) =>
    vach(
      "solid",
      "white",
      [
        [r2((i - 0.5) * O), DUOI - 0.6],
        [r2((i - 0.5) * O), DUOI + 13],
      ],
      0.12,
    ),
  );
  // vùng lùi: khung vàng gạch chéo sau ô trống
  const cheo: Vach[] = [0, 1, 2].map((k) =>
    vach(
      "solid",
      "yellow",
      [
        [-1.9, r2(-2.9 + k * 1.1)],
        [1.9, r2(-1.8 + k * 1.1)],
      ],
      0.14,
    ),
  );
  const khung = vach(
    "solid",
    "yellow",
    [
      [-1.95, DUOI - 0.6],
      [-1.95, -3],
      [1.95, -3],
      [1.95, DUOI - 0.6],
    ],
    0.12, // khung vùng xe lùi, không phải vạch tim đường
  );
  Object.assign(sc, {
    ground: [
      nen("concrete", chuNhat(-DAI, LB + 0.9, DAI, 52)),
      nen("island", chuNhat(-DAI, LB - 0.9, DAI, LB + 0.9)),
      nen("concrete", chuNhat(-DAI, -26, DAI, LB - 0.9)),
    ],
    markings: [...ke, khung, ...cheo],
    objects: [...khoi, ...[-24, -11, 2, 15, 28].map((x) => chong(x, -17, 12.2, 5, 1))],
    signs: [],
    labels: [
      { x: 9, y: LB, text: "Lối đi bộ" },
      { x: 5.6, y: -1.6, text: "Vùng xe lùi" },
    ],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: BAC },
    bounds: [-24, -9, 24, 40],
  });
  const DAU: XeCung = { sau: -3.1, truoc: 3.1, nua: 1.25 };
  const DUOI_XE = 14.4; // tâm đầu kéo → đuôi rơ-moóc
  const VL = 1.4;
  const YCUOI = DUOI - 1.1; // đuôi rơ-moóc lúc vào chỗ
  const xeLui = (yDuoi0: number, tBat: number, tD = Infinity) => {
    const S = yDuoi0 - YCUOI;
    const cd = tichPhan((t, q, v, dt) => (t < tBat ? 0 : Math.min(huongToi(v, VL, 0.7, 1, dt), kipDung(q, S, 0.8))), 0, 90, tD);
    const duoi = (t: number) => yDuoi0 - cd.q(t);
    return {
      cd,
      duoi,
      roMooc: (t: number): P[] => chuNhat(-1.25, duoi(t), 1.25, duoi(t) + 12.2),
      than: (t: number) => thanXe(0, duoi(t) + DUOI_XE, BAC, DAU.sau, DAU.truoc, DAU.nua),
      vet: (het: number) => {
        const out: number[][] = [];
        for (let i = 0; i * 0.25 <= het + 1e-9; i++) out.push([i * 0.25, 0, r2(duoi(i * 0.25) + DUOI_XE), r2(BAC), r2(cd.v(i * 0.25)), r2(BAC)]);
        return out as unknown as Track;
      },
    };
  };
  // Đừng làm: đi tắt ở y = 1,1 sát sau đuôi các ô
  const VN = 1.35;
  const YS = DUOI - 0.15 - 0.4;
  const XB = -14;
  const mocS: Moc = [
    [0, XB, LB],
    [1.2, XB + 1.4, LB + 0.8],
    [1.2 + Math.hypot(4, YS - LB - 0.8) / VN, XB + 5.4, YS],
    [1.2 + Math.hypot(4, YS - LB - 0.8) / VN + 30 / VN, XB + 35.4, YS],
  ];
  const T_BAT = 1;
  let tot: { y0: number; tVa: number; lech: number } | null = null;
  for (let y0 = 5; y0 <= 26; y0 += 0.05) {
    const H = xeLui(y0, T_BAT);
    const tVa = timLuc(2, 25, (t) => chongLan(H.roMooc(t), thanNguoi(mocS, t)), 0.02);
    if (tVa < 0 || H.cd.v(tVa) < 0.5) continue;
    const [px, py] = viTri(mocS, tVa);
    if (Math.abs(px) > 1.1 || py > H.duoi(tVa)) continue; // đúng sau đuôi, không phải hông
    const lech = Math.abs(px);
    if (!tot || lech < tot.lech) tot = { y0: r2(y0), tVa, lech };
  }
  if (!tot) throw new Error("BM123: không va chạm");
  const { y0 } = tot;
  const tVa = r2(tot.tVa + 0.02);
  const H0 = xeLui(y0, T_BAT);
  const cheS = (t: number): Che[] => che.concat({ day: H0.roMooc(t), dinh: 0 });
  // chỉ thấy đuôi rơ-moóc khi đã ló khỏi container bên cạnh
  const tThay = r2(
    lucThay(
      (t) => viTri(mocS, t),
      (t) => [-1.25, H0.duoi(t)],
      cheS,
    ),
  );
  const [cx, cy] = viTri(mocS, tVa);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vetNguoi(catMoc(mocS, tVa), sai.duration, 0), h: xeLui(y0, T_BAT, tVa).vet(sai.duration) };
  sai.xiNhan = { h: [] };
  const vVa = kmh(H0.cd.v(tVa));
  ketSai(
    sc,
    tVa,
    [
      { t: 1.2, type: "di_tat", by: "p" },
      { t: T_BAT, type: "go", by: "h" },
      { t: tThay, type: "seen", by: "p", target: "h" },
    ],
    [cx, cy],
    vVa,
  );

  // Nên làm
  const XC = -4.4;
  const tToi = r2((XC - XB) / VN);
  const Hd = xeLui(y0, T_BAT);
  const tXong = LUC(60, (t) => Hd.cd.v(t) < 0.03 && Hd.duoi(t) < YCUOI + 0.2, 3);
  const tVay = r2(Math.max(tXong, tToi) + 1);
  const tDi = r2(tVay + 0.8);
  const mocD: Moc = [
    [0, XB, LB],
    [tToi, XC, LB],
    [tDi, XC, LB],
    [tDi + 12 / VN, XC + 12, LB],
  ];
  const dung = sc.variants.right;
  dung.duration = tron4(mocD[3][0]);
  dung.tracks = { p: vetNguoi(mocD, dung.duration, 0), h: Hd.vet(dung.duration) };
  dung.xiNhan = { h: [] };
  for (let t = 0; t < dung.duration; t += 0.05) if (chongLan(Hd.roMooc(t), thanNguoi(mocD, t))) throw new Error("BM123: Nên làm chạm lúc " + r2(t));
  ketDung(sc, [
    { t: T_BAT, type: "go", by: "h" },
    { t: tToi, type: "nghe_canh_gioi", by: "p" },
    { t: tXong, type: "xe_vao_cho", by: "h" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "h", type: "xe_container", role: "hazard", label: "Xe đầu kéo đang lùi", color: "#1C7ED6" },
    { id: "p", type: "cong_nhan", role: "player", label: "Bạn (công nhân trong bãi)" },
    {
      id: "g",
      type: "cong_nhan",
      role: "obstacle",
      label: "Người cảnh giới",
      static: [-2.7, -2.2, 3.7], // bên trái đuôi xe (người lái thấy trong gương trái), quay mặt về phía Bạn
      hien: { right: [0, 1e9] },
      raHieu: { wrong: 999, right: tVay },
    } as unknown as SceneJson["actors"][number],
  ];
  Object.assign(sc, { observer: { actor: "h", targetH: 1.65 }, zonesOff: { wrong: [], right: [] } });
  sai.story =
    "Bạn rời lối đi bộ, đi tắt ngay sau đuôi các ô container. Container bên cạnh che chiếc rơ-moóc đang lùi vào ô trống. Thùng dài che hết phía sau nên người lái không thấy bạn, xe vẫn lùi.";
  dung.story =
    "Người cảnh giới đứng ngoài vùng xe lùi, chỗ người lái thấy trong gương, và ra hiệu dừng. Bạn đứng chờ trên lối đi bộ. Xe vào chỗ và dừng hẳn, người cảnh giới vẫy tay thì bạn mới đi qua.";
  sc.conflict = { x: r2(cx), y: r2(cy), note: "Phía sau rơ-moóc dài là chỗ người lái không nhìn thấy." };
  return { y0, tThay, tVa, vVa, at: [r2(cx), r2(cy)], tToi, tXong, tVay, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM125 ─────────────────────────
/**
 * BM125 – đường dẫn vào cảng: đường đôi có dải phân cách, mỗi chiều hai làn 3,5 m. Làn sát lề kín xe container xếp hàng chờ, xe máy phải đi làn trong. Bạn từ
 * cổng phụ phía nam ra.
 * Đừng làm: len qua khe giữa hai xe container. Nên làm: đi tới vạch qua đường ở sau đuôi hàng xe, chỗ nhìn rõ, nhìn hai phía rồi mới qua.
 */
export function vaBM125(sc: SceneJson) {
  const G = 0.75; // nửa dải phân cách
  const M = G + 7;
  const HE = M + 3;
  const DAI = 140;
  const XV = -26; // vạch qua đường
  const VR = 4;
  const XG = -13.5; // cổng phụ
  const tuong = (a: number, b: number): Obj => ({ kind: "wall", shape: "box", x: r2((a + b) / 2), y: -HE - 0.2, l: r2(b - a), w: 0.3, h: 1.1, rot: 0 });
  const bai: Obj[] = [];
  for (let i = -8; i <= 8; i++) if (Math.abs(i * 6.4 - XG) > 7) bai.push(chong(i * 6.4, -HE - 17, 6.1, 5, 1 + (Math.abs(i) % 2)));
  Object.assign(sc, {
    ground: [
      nen("asphalt", chuNhat(-DAI, -M, DAI, -G)),
      nen("asphalt", chuNhat(-DAI, G, DAI, M)),
      nen("island", chuNhat(-DAI, -G, XV - VR / 2, G)),
      nen("island", chuNhat(XV + VR / 2, -G, DAI, G)),
      nen("asphalt", chuNhat(XV - VR / 2, -G, XV + VR / 2, G)),
      nen("sidewalk", chuNhat(-DAI, -HE, DAI, -M)),
      nen("sidewalk", chuNhat(-DAI, M, DAI, HE)),
      nen("concrete", chuNhat(-DAI, -HE - 24, DAI, -HE)),
    ],
    markings: [
      ...doanX(
        -G - 3.5,
        [
          [-DAI, XV - VR / 2 - 1],
          [XV + VR / 2 + 1, DAI],
        ] as [number, number][],
        "dashed",
        "white",
      ),
      ...doanX(
        G + 3.5,
        [
          [-DAI, XV - VR / 2 - 1],
          [XV + VR / 2 + 1, DAI],
        ] as [number, number][],
        "dashed",
        "white",
      ),
      zebra(
        [
          [XV, -M + 0.3],
          [XV, -G],
        ],
        VR,
      ),
      zebra(
        [
          [XV, G],
          [XV, M - 0.3],
        ],
        VR,
      ),
    ],
    objects: [
      tuong(-DAI, XG - 1.8),
      tuong(XG + 1.8, DAI),
      ...bai,
      ...[-60, -47, -34, -12, 1, 14, 27, 40, 53].map((x): Obj => ({ kind: "tree", shape: "cyl", x, y: HE + 3, l: 3, w: 3, h: 5.5, rot: 0 })),
    ],
    signs: [
      { code: "I.423a", x: XV - VR / 2 - 0.6, y: -M - 0.4, facing: 0, label: "Vị trí người đi bộ sang ngang" },
      { code: "I.423a", x: XV + VR / 2 + 0.6, y: M + 0.4, facing: Math.PI, label: "Vị trí người đi bộ sang ngang" },
    ],
    labels: [{ x: XG, y: -HE - 2.5, text: "Cổng phụ" }],
    den: undefined,
    terrain: null,
    env: { time: "day", weather: "clear" },
    camera: { huong: BAC, boXeDo: true },
    bounds: [-46, -13, 46, 12],
  });

  // hàng xe container: khe Bạn len qua ở x = 0
  const YQ = -G - 5.35;
  const KHE = 1.2;
  const tamXe = [-KHE - 3.1, KHE + 14.4, KHE + 14.4 + 19.9, KHE + 14.4 + 39.8];
  const MAU = ["#F59F00", "#1C7ED6", "#E03131", "#2F9E44"];
  const hang = tamXe.map((x, i) => ({
    id: `q${i}`,
    type: "xe_container",
    role: "obstacle",
    label: "Xe container xếp hàng chờ vào cảng",
    color: MAU[i],
    khongNhan: i !== 1,
    static: [r2(x), YQ, 0],
  }));
  const thanQ = tamXe.flatMap((x) => [thanXe(x, YQ, 0, -3.1, 3.1, 1.25), thanXe(x, YQ, 0, -14.4, -2.2, 1.25)]);
  const che: Che[] = thanQ.map((day, i) => ({ day, dinh: i % 2 ? 4 : 3.8 }));

  const YM = -G - 2.55; // xe máy đi nửa phải làn trong, cách hàng xe khoảng 1,1 m
  const VM = 9;
  const oto = (x0: number) => duongTrucSau(x0, YM, 0, [{ thang: 200 }]);
  const cdH = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 6 * dt) : VM), VM, 60, tD);
  const YH = -M - 1.6;
  const VN = 1.35;
  const VNH = 1.9; // len qua khe thì đi vội
  const Y_MEP = -M - 0.35;
  const t1 = r2(1.2 / VN);
  const t2 = r2(t1 + (0 - XG) / VN);
  const t3 = r2(t2 + (Y_MEP - YH) / VN);
  const mocS = (tDung = Infinity): Moc => {
    const m: Moc = [
      [0, XG, YH - 1.2],
      [t1, XG, YH],
      [t2, 0, YH],
      [t3, 0, Y_MEP],
      [t3 + (G + 2 - Y_MEP) / VNH, 0, G + 2],
    ];
    return tDung === Infinity ? m : catMoc(m, tDung);
  };
  let tot: { x0: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x0 = -130; x0 <= -60; x0 += 0.25) {
    const H0 = xe(oto(x0), cdH(), XM);
    const tThay = lucThay(
      (t) => viTri(mocS(), t),
      (t) => tam(H0, t, XM),
      () => che,
    );
    if (tThay < t3) continue;
    const m = mocS(tThay + PHAN_XA); // thấy thì khựng lại, nhưng đã đứng trong làn xe chạy
    const Hx = xe(oto(x0), cdH(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, tThay + 3, (t) => chongLan(Hx.than(t), thanNguoi(m, t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.5) continue;
    const v = cdH(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v + 1e-6) tot = { x0: r2(x0), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM125: không va chạm");
  const { x0 } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const m = catMoc(mocS(tThay + PHAN_XA), tVa);
  const [cx, cy] = viTri(m, tVa);
  const vVa = kmh(tot.v);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vetNguoi(m, sai.duration, BAC), h: vet(xe(oto(x0), cdH(tThay + PHAN_XA, tVa), XM), sai.duration) };
  sai.xiNhan = { h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: t3, type: "len_khe", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    [cx, cy],
    vVa,
  );

  // Nên làm
  const d2 = r2(t1 + (XG - XV) / VN);
  const d3 = r2(d2 + (Y_MEP - YH) / VN);
  const Hd = xe(oto(x0), cdH(), XM);
  const p3: P = [XV, Y_MEP];
  const tSeen = Math.max(
    0.2,
    r2(
      lucThay(
        (t) => (t < t1 ? [XG, YH] : t < d2 ? [XG - (t - t1) * VN, YH] : p3),
        (t) => tam(Hd, t, XM),
        () => che,
      ),
    ),
  );
  const tQua = LUC(60, (t) => diemXe(Hd, t, XM.sau)[0] > XV + 4);
  const tNhin = r2(Math.max(tQua, d3 + 0.4) + 0.2);
  const tDi = r2(tNhin + 1.8);
  const mocD: Moc = [
    [0, XG, YH - 1.2],
    [t1, XG, YH],
    [d2, XV, YH],
    [d3, XV, Y_MEP],
    [tDi, XV, Y_MEP],
    [tDi + (M + 1.2 - Y_MEP) / VN, XV, M + 1.2],
  ];
  const dung = sc.variants.right;
  dung.duration = tron4(mocD[5][0] + 0.5);
  dung.tracks = { p: vetNguoi(mocD, dung.duration, BAC), h: vet(Hd, dung.duration) };
  dung.xiNhan = { h: [] };
  for (let t = 0; t < dung.duration; t += 0.05) if (chongLan(Hd.than(t), thanNguoi(mocD, t))) throw new Error("BM125: Nên làm chạm lúc " + r2(t));
  ketDung(sc, [
    { t: d3, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tNhin, type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    ...hang,
    { id: "p", type: "cong_nhan", role: "player", label: "Bạn (công nhân từ cổng phụ)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy", color: "#E8590C" },
  ];
  banQuanSat(sc);
  sai.story =
    "Bạn từ cổng phụ ra, thấy hàng xe container đứng yên nên len qua khe giữa hai xe để sang đường cho nhanh. Thùng xe cao che kín làn trong. Bạn vừa ló ra thì xe máy đã tới sát, hai bên không kịp tránh.";
  dung.story =
    "Bạn đi trên vỉa hè tới vạch qua đường phía sau đuôi hàng xe, chỗ không có xe nào che. Bạn thấy xe máy đang tới nên dừng chờ. Xe qua rồi, bạn nhìn hai phía, thấy trống mới đi trong vạch.";
  sc.conflict = { x: r2(cx), y: r2(cy), note: "Hàng xe container che người bước ra từ khe xe." };
  return { x0, t3, tThay, tVa, vVa, at: [r2(cx), r2(cy)], d3, tSeen, tQua, tDi, dur: [sai.duration, dung.duration] };
}
