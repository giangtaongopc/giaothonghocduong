// Bản vá nhóm 20 "Đường sắt và đường ngang" (27/12/2026): dựng lại BM096, BM097, BM098, BM100 theo lời kể ngân hàng (ngân hàng không có BM099).
// Tàu = đầu máy 16 m + các toa 19 m nối đuôi, mỗi toa là một đối tượng riêng; đường ray, đèn báo, cần chắn, chòi gác vẽ ở Sim/DuongSat.tsx.
// Lúc "nhìn thấy" tính bằng đúng phép tính mảng tím của web (tàu tính theo mũi tàu).
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM096: Điều 24 khoản 1 (hiệu lệnh người gác, đèn đỏ nháy, chuông, chắn đang dịch chuyển); Điều 12 khoản 3 điểm c, d;
//  – BM097: Điều 24 khoản 1 (đèn đỏ nhấp nháy, chắn đã đóng); Điều 14 khoản 6 điểm đ; vạch tim liền (Điều 11 khoản 2 điểm d, QCVN 41 Phụ lục G);
//  – BM098: Điều 14 khoản 6 điểm đ; Điều 12 khoản 3 điểm a, d; vạch tim liền;
//  – BM100: Điều 24 khoản 1; Điều 30 khoản 1 điểm b.
// Cả bốn cảnh đều có đèn, chuông, cần chắn (góp ý của chủ dự án 28/12/2026) → biển W.210 "Giao nhau với đường sắt có rào chắn" (QCVN 41:2024 Phụ lục C mục C.10).
// Kích thước, tốc độ tàu, bề rộng đường, vị trí nhà, cần chắn, đèn báo, gia tốc là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson, type Track } from "./chung.ts";
import { chuNhat, doanX, doanY, kmh, nhua, timLuc, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, evSapXep, huongToi, kipDung, NAM, PHAN_XA, TAY, tichPhan, vet, xe, XM } from "./nhom5.ts";
import { BUYT, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, tam } from "./nhom13.ts";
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
/** Cỏ hai bên đường, chừa dải đường rộng 2 × nua. */
const coHaiBen = (nua: number, y0: number, y1: number): Vung[] => [nen("grass", -XA, y0, -nua, y1), nen("grass", nua, y0, XA, y1)];
/** Lề sỏi hai bên mặt đường (không nằm dưới mặt đường: web chỉ xếp lớp 6 nền đầu). */
const leSoi = (trong: number, ngoai: number, y0: number, y1: number): Vung[] => [nen("gravel", -ngoai, y0, -trong, y1), nen("gravel", trong, y0, ngoai, y1)];
const phang = { terrain: null, den: undefined, labels: [], signs: [], env: { time: "day", weather: "clear" } };
const vachDung = (x0: number, x1: number, y: number): Vach => ({ ...doanX(y, [[x0, x1]], "solid", "white", 0.3)[0], style: "stop" });

// ───────────────────────── đường sắt ─────────────────────────
const DM = 16; // đầu máy
const TOA = 19;
const HO = 0.5; // khe giữa hai toa
const NUA_TAU = 1.45;
const CAO_TOA = 3.8;
const NUA_NEN = 2.3; // nửa bề rộng nền đá
const duongRay = (y: number, rong: number): Obj => hop("rail", 0, y, 2 * XA, 2, 0.1, { kieu: "duong_ray", rong });
/** Mỗi cách làm: [giây đèn bắt đầu nháy, giây cần bắt đầu hạ]; không ghi = chắn đóng sẵn từ đầu cảnh. */
type Dong = Record<string, [number, number]>;
const denNgang = (x: number, y: number, rot: number, mo: Record<string, number>, dong?: Dong): Obj =>
  hop("den_ngang", x, y, 0.3, 0.3, 3.2, { kieu: "den_ngang", rot, mo, ...(dong && { dong }) });
const canChan = (x: number, y: number, l: number, rot: number, mo: Record<string, number>, dong?: Dong): Obj =>
  hop("can_chan", x, y, l, 0.15, 1, { kieu: "can_chan", rot, mo, ...(dong && { dong }) });

/** Đoàn tàu chạy đều dọc x: mũi tàu tới `xm` lúc `tm`, chiều `s` (1 = về đông), `n` toa; từ `tD` đứng yên (va chạm). */
function tau(y: number, s: 1 | -1, v: number, xm: number, tm: number, n: number, tD = Infinity) {
  const h = s > 0 ? 0 : TAY;
  const mui = (t: number): P => [xm + s * v * (Math.min(t, tD) - tm), y];
  const tamO = (k: number) => (k < 0 ? DM / 2 : DM + HO + TOA / 2 + k * (TOA + HO));
  const than = (t: number, k: number): P[] => thanXe(mui(t)[0] - s * tamO(k), y, h, -(k < 0 ? DM : TOA) / 2, (k < 0 ? DM : TOA) / 2, NUA_TAU);
  const o = Array.from({ length: n + 1 }, (_, i) => i - 1);
  const dai = DM + n * (TOA + HO);
  return {
    mui,
    duoi: (t: number) => mui(t)[0] - s * dai,
    /** thân đầu máy / cả đoàn */
    dau: (t: number) => than(t, -1),
    ca: (t: number): P[] => thanXe(mui(t)[0], y, h, -dai, 0, NUA_TAU),
    che: (t: number): Che[] => o.map((k) => ({ day: than(t, k), dinh: CAO_TOA })),
    /** quỹ đạo: đầu máy là `id`, các toa là `id`1, `id`2… */
    vet: (id: string, het: number): Record<string, Track> =>
      Object.fromEntries(
        o.map((k) => [
          k < 0 ? id : `${id}${k + 1}`,
          Array.from({ length: Math.round(het / 0.25) + 1 }, (_, i) => {
            const t = i * 0.25;
            return [t, r2(mui(t)[0] - s * tamO(k)), y, r2(h), t < tD ? v : 0] as Track[number];
          }),
        ]),
      ),
  };
}
const xeTau = (id: string, role: string, label: string, color: string, n: number) => [
  { id, type: "tau_hoa", role, label, color, khuatMui: true },
  ...Array.from({ length: n }, (_, i) => ({ id: `${id}${i + 1}`, type: "toa_tau", role: "traffic", label: "Toa tàu", color })),
];
/** Dừng ở từng quãng `[qDung, lúc đi tiếp]`, giữa các chỗ dừng chạy `v1`, sau cùng chạy `v2`. */
const dungNhieu = (V: number, v1: number, cho: [number, number][], v2: number) =>
  tichPhan(
    (t, q, v, dt) => {
      if (t < 0.8) return V;
      const c = cho.find(([, tDi]) => t < tDi);
      return c ? Math.min(huongToi(v, v1, 1, 1.6, dt), kipDung(q, c[0], 1.6)) : huongToi(v, v2, 0.9, 2, dt);
    },
    V,
    120,
  );
/** Chọn cảnh có khoảng từ lúc thấy tới lúc va gần 1,3 s nhất. */
const hop13 = (s: number) => Math.abs(s - 1.3);
type Tim = { tm: number; tThay: number; tVa: number };

// ───────────────────────── BM096 ─────────────────────────
/**
 * BM096 (dựng lại 28/12/2026 theo góp ý của chủ dự án) – đường ngang trong khu dân cư, có người gác, đèn, chuông, cần chắn; nhà hai bên che kín đường ray.
 * Đừng làm: đèn đỏ đã nháy, cần chắn đang hạ, Bạn tăng tốc lách qua; người gác chạy ra dang tay chặn, Bạn phanh gấp dừng giữa cần chắn và đường ray, tàu lướt qua
 * ngay trước mặt (suýt, không va chạm). Nên làm: dừng trước vạch, chờ tàu qua, chắn mở hẳn, nhìn hai phía rồi mới đi.
 */
export function vaBM096(sc: SceneJson) {
  const M = 2.5;
  const XN = 4.7; // mặt nhà hướng ra đường
  const YN = -9.4; // đầu hồi nhà gần đường ray nhất
  const YC = -7; // cần chắn, cách ray ngoài cùng hơn 6 m
  const YV = -8.2; // vạch dừng
  const DAY: [number, number][] = [
    [8, 5.6],
    [7, 6.4],
    [8.5, 5.4],
    [7.5, 6.2],
    [8, 5.8],
  ];
  const nha: Obj[] = [];
  for (const s of [-1, 1]) {
    let y = YN;
    for (const [i, [sau]] of DAY.entries()) {
      nha.push(hop("building", s * (XN + 4.5), y - sau / 2, 9, sau, DAY[(i + (s > 0 ? 2 : 0)) % 5][1]));
      y -= sau;
    }
  }
  const che: Che[] = nha.map((o) => {
    const { x, y, l, w, h } = o as unknown as Record<string, number>;
    return { day: thanXe(x, y, 0, -l / 2, l / 2, w / 2), dinh: h };
  });
  const X = 1.25;
  const Y0 = -50;
  const V = 7; // 25 km/h
  const VL = 8.5; // tăng tốc cố lách qua: 31 km/h
  const VT = 15; // 54 km/h
  const N = 4;
  const dg = duongTrucSau(X, Y0, BAC, [{ thang: 300 }]);

  // Đừng làm
  const DEN_S = 1.2; // đèn bắt đầu nháy
  const PH = 5.5; // phanh gấp
  const Q_DUNG = -4.7 - XM.truoc - Y0; // dừng khi mũi xe cách tim ray 4,7 m
  const cdS = tichPhan((t, q, v, dt) => (t < DEN_S + 0.9 ? V : Math.min(huongToi(v, VL, 1.2, PH, dt), kipDung(q, Q_DUNG, PH))), V, 60);
  const S = xe(dg, cdS, XM);
  const mui = (t: number) => S.truc(t).y + XM.truoc;
  const tDungS = dungHan(cdS, 3);
  const tLach = r2(timLuc(0, 30, (t) => mui(t) > YC));
  const tPhanh = r2(timLuc(DEN_S + 1, 30, (t) => cdS.v(t) < cdS.v(t - 0.01) - 0.03));
  const HA_S = r2(tLach - 1.7); // mũi xe tới cần chắn lúc cần đã hạ gần nửa
  const tGac = r2(tPhanh - PHAN_XA); // người gác lao ra, Bạn phản xạ rồi mới phanh
  const G0: P = [3.45, -5.5]; // chỗ đứng gác cạnh cần chắn
  const G1: P = [X + 0.1, -3.3]; // giữa Bạn và đường ray, còn cách thân tàu 1,8 m
  const mG: Moc = [
    [0, ...G0],
    [tGac, ...G0],
    [r2(tGac + 1.1), ...G1],
    [90, ...G1],
  ];
  const tToi = r2(tDungS + 1.1); // mũi tàu tới trước mặt Bạn
  const Ts = tau(0, 1, VT, X, tToi, N);
  const tThay = r2(
    lucThay(
      (t) => tam(S, t, XM),
      Ts.mui,
      () => che,
    ),
  );
  if (tThay < tGac) throw new Error("BM096: phải thấy người gác trước khi thấy tàu");
  const sai = sc.variants.wrong;
  sai.duration = tron4(timLuc(tToi, 60, (t) => Ts.duoi(t) > X + 5) + 1.5);
  khongCham("BM096 sai", sai.duration, S, [Ts.ca, (t) => thanNguoi(mG, t, 0.4)]);
  const quayNam = (mc: Moc, het: number): Track =>
    vetNguoi(mc, het, NAM).map((q) => (q[4] > 0.05 && q[0] < tGac + 0.8 ? q : [q[0], q[1], q[2], r2(NAM), q[4]]) as Track[number]);
  sai.tracks = { p: vet(S, sai.duration), ...Ts.vet("h", sai.duration), g: quayNam(mG, sai.duration) };
  sai.xiNhan = { p: [] };
  sai.events = evSapXep([
    { t: DEN_S, type: "bao_tau" },
    { t: HA_S, type: "ha_chan" },
    { t: tGac, type: "gac_chan", by: "g", target: "p" },
    { t: tPhanh, type: "brake", by: "p" },
    { t: tLach, type: "lach_chan", by: "p" },
    { t: tThay, type: "seen", by: "p", target: "h" },
    { t: tToi, type: "suyt", by: "h", target: "p" },
  ] as Su[]);
  sai.outcome = { collision: false, impactKmh: 0, with_: null, suyt: "Suýt bị tàu hoả tông – người gác chắn ngăn kịp" };

  // Nên làm
  const DEN_D = 1.2;
  const HA_D = 4.4;
  const qD = YV - 0.5 - XM.truoc - Y0;
  const cho = (tDi: number) => dungNhieu(V, 5, [[qD, tDi]], 4);
  const tDung = dungHan(cho(Infinity), 3);
  const Td = tau(0, 1, VT, X, r2(Math.max(tDung, HA_D + 4) + 2.5), N);
  const tQua = r2(timLuc(tDung, 60, (t) => Td.duoi(t) > X + 8));
  const mo = r2(tQua + 1.2);
  const tNhin = r2(mo + 3.3);
  const tDi = r2(tNhin + 2.6);
  const D = xe(dg, cho(tDi), XM);
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, XM),
      Td.mui,
      () => che,
    ),
  );
  if (tSeen < DEN_D + 1.5) throw new Error("BM096: phải giảm tốc vì đèn báo, trước khi thấy tàu");
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).y > 10));
  khongCham("BM096", dung.duration, D, [Td.ca, () => thanNguoi([[0, ...G0]], 0, 0.4)]);
  dung.tracks = { p: vet(D, dung.duration), ...Td.vet("h", dung.duration), g: vetNguoi([[0, ...G0]], dung.duration, NAM) };
  dung.xiNhan = { p: [] };

  const dong: Dong = { wrong: [DEN_S, HA_S], right: [DEN_D, HA_D] };
  Object.assign(sc, phang, {
    ground: [
      nen("rail_bed", -XA, -NUA_NEN, XA, NUA_NEN),
      ...coHaiBen(XN, -80, -NUA_NEN),
      ...coHaiBen(XN, NUA_NEN, 70),
      ...leSoi(M, XN, -80, -NUA_NEN),
      ...leSoi(M, XN, NUA_NEN, 70),
      nen("concrete", -M, -80, M, 70),
    ],
    markings: [vachDung(0.1, M, YV), vachDung(-M, -0.1, -YV)],
    objects: [
      ...nha,
      duongRay(0, 2 * M + 0.6),
      canChan(M + 0.45, YC, 2.85, TAY, { right: mo }, dong),
      canChan(-M - 0.45, -YC, 2.85, 0, { right: mo }, dong),
      denNgang(M + 0.8, YC - 0.9, NAM, { right: mo }, dong),
      denNgang(-M - 0.8, -YC + 0.9, BAC, { right: mo }, dong),
      hop("booth", 6.6, -5.8, 2.6, 2.2, 2.7, { kieu: "choi_gac" }),
      hop("building", -9, 14, 8, 7, 5.4),
      hop("building", 9.5, 17, 9, 8, 5.8),
      cay(6, 9, 5),
      cay(-17, 9),
      cay(20, 8.5, 5),
      cay(-28, -9, 5.4),
      cay(25, -9.5, 5.2),
    ],
    signs: [{ code: "W.210", x: 3.2, y: -31, facing: BAC, label: "Đường sắt có rào chắn" }],
    bounds: [-32, -34, 32, 16],
    camera: { toanCanhDoc: true, diem: [[0, 0]] },
  });
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    ...xeTau("h", "hazard", "Tàu hoả", "#1864AB", N),
    { id: "g", type: "cong_nhan", role: "obstacle", label: "Người gác chắn", color: "#2563B0", gacChan: true, raHieu: { wrong: 999, right: mo + 3 } },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: DEN_D, type: "bao_tau" },
    { t: r2(DEN_D + 0.8), type: "giam_toc", by: "p" },
    { t: HA_D, type: "ha_chan" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tQua, type: "tau_qua", by: "h" },
    { t: r2(mo + 3), type: "mo_chan" },
    { t: tNhin, type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Đèn đỏ nhấp nháy, chuông kêu, cần chắn đang hạ xuống. Nhà hai bên che kín đường ray, bạn không thấy tàu nên tăng tốc lách qua dưới cần chắn. Người gác chắn chạy ra dang tay chặn, bạn phanh gấp và dừng ngay trước đường ray. Vừa dừng thì đoàn tàu lao qua. Không có người gác ngăn lại thì bạn đã bị tàu tông. Nhiều đường ngang dùng cần chắn tự động, không có ai ra ngăn.";
  dung.story =
    "Đèn đỏ vừa nhấp nháy, chuông vừa kêu là bạn giảm tốc và dừng hẳn trước vạch, dù chưa thấy tàu vì nhà che khuất. Cần chắn hạ xuống, người gác giơ cờ đỏ, đoàn tàu chạy qua. Khi tàu qua hết, đèn tắt, cần chắn mở hẳn, bạn nhìn cả hai phía rồi mới đi.";
  sc.conflict = {
    x: X,
    y: 0,
    note: "Nhà hai bên che kín đường ray: không thấy tàu không có nghĩa là không có tàu. Đèn nháy, chuông kêu, chắn đang hạ là phải dừng.",
  };
  return { DEN_S, HA_S, tGac, tPhanh, tLach, tThay, tDungS, tToi, tDung, tSeen, tQua, mo, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── đường nhựa hai chiều cắt đường sắt (BM097, BM098, BM100) ─────────────────────────
const MN = 3.6;
const LN = 0.9;
const nenNhua = (): Vung[] => [
  nen("rail_bed", -XA, -NUA_NEN, XA, NUA_NEN),
  ...coHaiBen(MN + LN, -90, -NUA_NEN),
  ...coHaiBen(MN + LN, NUA_NEN, 110),
  ...leSoi(MN, MN + LN, -90, -NUA_NEN),
  ...leSoi(MN, MN + LN, NUA_NEN, 110),
  nhua(chuNhat(-MN, -90, MN, 110)),
];
/** Vạch tim liền 30 m trước và sau đường ngang (cấm đè, không được vượt), xa hơn là vạch đứt. */
const vachTim = (y0: number, y1: number): Vach[] =>
  [
    ...doanY(0, [[-90, y0 - 30]], "dashed", "yellow"),
    ...doanY(
      0,
      [
        [y0 - 30, y0],
        [y1, y1 + 30],
      ],
      "solid",
      "yellow",
    ),
    ...doanY(0, [[y1 + 30, 110]], "dashed", "yellow"),
  ] as Vach[];
const vachMep = (khoang: [number, number][]) => [
  ...doanY(MN - 0.2, khoang, "solid", "white", 0.12),
  ...doanY(
    -MN + 0.2,
    [
      [-90, -3],
      [3, 110],
    ],
    "solid",
    "white",
    0.12,
  ),
];

// ───────────────────────── BM097 ─────────────────────────
const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 };
/**
 * BM097 – đường ngang có đèn báo và cần chắn tự động (mỗi bên một nửa đường). Xe tải dừng trước vạch che đèn, cần chắn và phía tàu tới. Đừng làm: Bạn vòng lên
 * bên trái xe tải, lách qua đầu cần chắn. Nên làm: dừng sau xe tải, đứng chếch phải để thấy đèn, đèn tắt và xe tải đi rồi tự nhìn lại mới qua.
 */
export function vaBM097(sc: SceneJson) {
  const YV = -6.2; // vạch dừng
  const YC = -4.7; // cần chắn
  const XT = 1.65;
  const YT = -6.8 - TAI.truoc; // trục sau xe tải khi mũi xe cách vạch 0,6 m
  const X = 2.75;
  const XT2 = -1.15; // đường Bạn lách lên bên trái xe tải
  const Y0 = -62;
  const V = 9; // 32 km/h
  const VT = 15;
  const N = 4;
  const dgS = duongTrucSau(XT, Y0, BAC, [{ thang: 25 }, ...doiLan(XT - XT2, 14), { thang: 300 }]);
  const cdS = (tP = Infinity, tD = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tP ? Math.max(0, v - 5 * dt) : huongToi(v, q < 20 ? V : 5.5, 1.5, 2.2, dt)), V, 60, tD);
  const dgT = duongTrucSau(XT, YT, BAC, [{ thang: 300 }]);
  const Tai0 = xe(dgT, { q: () => 0, v: () => 0 }, TAI);
  const che: Che[] = [{ day: Tai0.than(0), dinh: 3.2 }];
  const S0 = xe(dgS, cdS(), XM);
  let tot: Tim | null = null;
  for (let tm = 5; tm < 14; tm += 0.02) {
    const T = tau(0, -1, VT, XT2, tm, N);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      T.mui,
      () => che,
      20,
    );
    if (tThay < 1) continue;
    const S = xe(dgS, cdS(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 20, (t) => chongLan(S.than(t), T.dau(t)), 0.01);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2.2) continue;
    if (T.mui(tVa)[0] < XT2 - 0.9) continue;
    if (!tot || hop13(tVa - tThay) < hop13(tot.tVa - tot.tThay)) tot = { tm: r2(tm), tThay, tVa };
  }
  if (!tot) throw new Error("BM097: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.01);
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  khongCham("BM097 sai", tVa, Ss, [() => che[0].day]);
  const Ts = tau(0, -1, VT, XT2, tot.tm, N, tVa);
  const cham = diemXe(Ss, tVa, 1);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), ...Ts.vet("h", sai.duration), k: vet(Tai0, sai.duration) };
  const tLech = r2(timLuc(0, 30, (t) => Ss.truc(t).y > Y0 + 25));
  const tThang = r2(timLuc(tLech, 30, (t) => Ss.truc(t).x < XT2 + 0.05));
  sai.xiNhan = { p: [[r2(tLech - 1.2), tThang, 1]], k: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tLech - 1.2), type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    kmh(VT),
  );

  // Nên làm: dừng cách đuôi xe tải 7 m, rồi dừng lần nữa trước vạch
  const dgD = duongTrucSau(X, Y0, BAC, [{ thang: 300 }]);
  const q1 = YT + TAI.sau - 7 - XM.truoc - Y0;
  const q2 = YV - 0.5 - XM.truoc - Y0;
  const tDung = dungHan(dungNhieu(V, 5, [[q1, Infinity]], 3), 3);
  const Td = tau(0, -1, VT, XT2, r2(tDung + 2.6), N);
  const tQua = r2(timLuc(tDung, 60, (t) => Td.duoi(t) < -8));
  const mo = r2(tQua + 1.4);
  const tTai = r2(mo + 3.3);
  const cdT = tichPhan((t, _q, v, dt) => (t < tTai ? 0 : huongToi(v, 6, 1, 1, dt)), 0, 120);
  const TaiD = xe(dgT, cdT, TAI);
  const tLen = r2(tTai + 2);
  const cd1 = dungNhieu(
    V,
    5,
    [
      [q1, tLen],
      [q2, Infinity],
    ],
    4,
  );
  const tDung2 = dungHan(cd1, tLen + 1);
  const tDi = r2(tDung2 + 2.8);
  const D = xe(
    dgD,
    dungNhieu(
      V,
      5,
      [
        [q1, tLen],
        [q2, tDi],
      ],
      4.5,
    ),
    XM,
  );
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, XM),
      Td.mui,
      (t) => [{ day: TaiD.than(t), dinh: 3.2 }],
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 120, (t) => D.truc(t).y > 8));
  khongCham("BM097", dung.duration, D, [Td.ca, TaiD.than]);
  dung.tracks = { p: vet(D, dung.duration), ...Td.vet("h", dung.duration), k: vet(TaiD, dung.duration) };
  dung.xiNhan = { p: [], k: [] };
  Object.assign(sc, phang, {
    ground: nenNhua(),
    markings: [
      ...vachTim(YV, -YV),
      ...vachMep([
        [-90, -3],
        [3, 110],
      ]),
      vachDung(0.1, MN - 0.3, YV),
      vachDung(-MN + 0.3, -0.1, -YV),
    ],
    objects: [
      duongRay(0, 2 * MN + 1),
      canChan(MN + 0.45, YC, 3.75, TAY, { right: mo }),
      canChan(-MN - 0.45, -YC, 3.75, 0, { right: mo }),
      denNgang(MN + 1.05, YC - 0.3, NAM, { right: mo }),
      denNgang(-MN - 1.05, -YC + 0.3, BAC, { right: mo }),
      cay(8.5, -13, 5.2),
      cay(-8, -20, 5.6),
      cay(9, -34),
      cay(-9, 12, 5),
      cay(9.5, 14, 5.4),
      hop("building", 14, 24, 9, 8, 5),
      hop("building", -14, -34, 8, 9, 5.4),
    ],
    signs: [{ code: "W.210", x: MN + 0.7, y: -38, facing: BAC, label: "Đường sắt có rào chắn" }],
    bounds: [-30, -40, 30, 14],
    camera: { diem: [[0, 0]] },
  });
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    ...xeTau("h", "hazard", "Tàu hoả", "#C92A2A", N),
    { id: "k", type: "xe_tai", role: "obstacle", label: "Xe tải dừng chờ tàu", color: "#F08C00" },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDung + 0.5), type: "nhin_den", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tQua, type: "tau_qua", by: "h" },
    { t: r2(mo + 3), type: "mo_chan" },
    { t: tDung2, type: "wait", by: "p" },
    { t: r2(tDung2 + 0.4), type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Xe tải phía trước đang dừng, bạn không hiểu vì sao và sốt ruột. Thân xe tải che mất đèn đỏ đang nhấp nháy, cần chắn tự động đã hạ và cả phía tàu tới. Bạn vòng lên bên trái xe tải, đè lên vạch liền rồi lách qua đầu cần chắn. Qua khỏi đầu xe tải mới thấy tàu thì đã quá gần.";
  dung.story =
    "Xe tải dừng thì bạn cũng dừng, cách đuôi xe khoảng 7 mét và đứng chếch sang phải để nhìn thấy đèn báo. Đèn đỏ còn nhấp nháy, bạn đứng yên chờ. Tàu qua hết, đèn tắt, cần chắn mở, xe tải đi trước. Bạn lên tới vạch, tự nhìn hai phía rồi mới qua, không đi theo đuôi xe tải.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Thân xe tải che đèn báo, cần chắn và phía tàu tới. Xe trước dừng ở đường ngang là có lý do, đừng vượt lên.",
  };
  return { ...tot, tDung, tSeen, tQua, mo, tTai, tDung2, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM098 ─────────────────────────
/**
 * BM098 – đường ngang có rào chắn đang mở (không có tàu), có vạch cho người đi bộ ngay trước đường ray; xe buýt dừng trước vạch dừng để nhường người đi bộ. Bạn từ đường bên rẽ phải vào.
 * Đừng làm: vượt sát bên trái xe buýt. Nên làm: dừng sau xe buýt, xe buýt đi rồi lên vạch, dừng, nhìn hai phía đường ray rồi mới qua.
 */
const MO_SAN = { wrong: -3, right: -3 };
export function vaBM098(sc: SceneJson) {
  const YV = -10.9;
  const YB = -8.4; // giữa vạch đi bộ (rộng 3 m)
  const XB = 2;
  const YBUS = YV - 0.5 - BUYT.truoc;
  const YN = -42; // tim đường bên
  const RB = 3;
  const YL = YN + 1.5;
  const X0 = 32;
  const XP = 2;
  const XV = -0.45;
  const R = 5;
  const vao = [{ thang: X0 - XP - R }, { cung: R, goc: BAC, phai: true }];
  Object.assign(sc, phang, {
    ground: [
      nen("rail_bed", -XA, -NUA_NEN, XA, NUA_NEN),
      nen("grass", -XA, -90, -MN - LN, -NUA_NEN),
      nen("grass", MN + LN, -90, XA, YN - RB),
      nen("grass", MN + LN, YN + RB, XA, -NUA_NEN),
      ...coHaiBen(MN + LN, NUA_NEN, 110),
      nen("gravel", -MN - LN, -90, -MN, -NUA_NEN),
      nen("gravel", MN, -90, MN + LN, YN - RB),
      nen("gravel", MN, YN + RB, MN + LN, -NUA_NEN),
      ...leSoi(MN, MN + LN, NUA_NEN, 110),
      nhua(chuNhat(-MN, -90, MN, 110)),
      { kind: "asphalt", z: 0, poly: chuNhat(MN, YN - RB, XA, YN + RB) },
    ],
    markings: [
      ...vachTim(YV, -YV),
      ...vachMep([
        [-90, YN - RB - 1],
        [YN + RB + 1, YV],
        [-6.4, -3],
        [3, 110],
      ]),
      ...doanX(YN, [[MN + 2, XA]], "dashed", "yellow"),
      vachDung(0.1, MN - 0.3, YV),
      vachDung(-MN + 0.3, -0.1, -YV),
      { ...doanX(YB, [[-MN + 0.2, MN - 0.2]], "solid", "white", 3)[0], style: "zebra" },
    ],
    objects: [
      duongRay(0, 2 * MN + 1),
      // không có tàu: đèn tắt, cần chắn mở suốt cảnh
      ...[-1, 1].flatMap((s) => [
        canChan(-s * (MN + 0.45), s * 6, 3.75, s < 0 ? TAY : 0, MO_SAN),
        denNgang(-s * (MN + 1.05), s * 6.3, s < 0 ? NAM : BAC, MO_SAN),
      ]),
      cay(9, -20, 5.4),
      cay(10, -31, 5),
      cay(-8.5, -16, 5.4),
      cay(-9, -32, 5.8),
      cay(-9, 9, 5),
      cay(9.5, 11, 5.4),
      hop("building", 15, -20, 8, 9, 5.2),
      hop("building", -15, -25, 8, 9, 5.6),
    ],
    signs: [{ code: "W.210", x: MN + 0.7, y: -30, facing: BAC, label: "Đường sắt có rào chắn" }],
    bounds: [-26, -47, 34, 14],
    camera: { diem: [[0, 0]] },
  });
  const dgB = duongTrucSau(XB, YBUS, BAC, [{ thang: 300 }]);
  const Bus0 = xe(dgB, { q: () => 0, v: () => 0 }, BUYT);
  const che: Che[] = [{ day: Bus0.than(0), dinh: 3.2 }];
  const V = 7;
  const dgS = duongTrucSau(X0, YL, TAY, [...vao, { thang: 1 }, ...doiLan(XP - XV, 12), { thang: 300 }]);
  const cdS = (tP = Infinity, tD = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tP ? Math.max(0, v - 5 * dt) : huongToi(v, q < X0 - XP + 4 ? (q > 14 ? 4.5 : V) : 5.6, 1.5, 1.6, dt)), V, 60, tD);
  const S0 = xe(dgS, cdS(), XM);
  const di = (tB: number, v = 1.3): Moc => [
    [0, MN + 0.9, YB],
    [tB, MN + 0.9, YB],
    [tB + (2 * MN + 1.8) / v, -MN - 0.9, YB],
  ];
  const tSau = timLuc(0, 30, (t) => S0.truc(t).y > -33);
  let tot: (Tim & { v: number }) | null = null;
  for (let tm = 1; tm < 16; tm += 0.02) {
    const m = di(tm);
    // tính từ lúc Bạn đã vào sau xe buýt (từ đường bên còn thoáng thấy người đứng ở lề)
    const tThay =
      tSau +
      lucThay(
        (t) => tam(S0, t + tSau, XM),
        (t) => viTri(m, t + tSau),
        () => che,
        25,
      );
    if (tThay < tm || tThay < tSau + 0.5) continue;
    const cd = cdS(tThay + PHAN_XA);
    const S = xe(dgS, cd, XM);
    const tVa = timLuc(tThay, 25, (t) => chongLan(S.than(t), thanNguoi(m, t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 1.8) continue;
    if (viTri(m, tVa)[0] < XV - 0.3) continue;
    if (!tot || cd.v(tVa) > tot.v) tot = { tm: r2(tm), tThay, tVa, v: cd.v(tVa) };
  }
  if (!tot) throw new Error("BM098: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.01);
  const vVa = kmh(tot.v);
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  khongCham("BM098 sai", tVa, Ss, [() => che[0].day]);
  const mS = di(tot.tm);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = {
    p: vet(Ss, sai.duration),
    h: vetNguoi([...mS.filter((q) => q[0] < tVa), [tVa, ...viTri(mS, tVa)]], sai.duration, TAY),
    k: vet(Bus0, sai.duration),
  };
  const quaCua = (x: typeof Ss) => r2(timLuc(0, 60, (t) => x.truc(t).h < BAC + 0.05));
  const tRe = quaCua(Ss);
  const tVuot = r2(timLuc(tRe, 40, (t) => Ss.truc(t).x < XV + 0.05));
  sai.xiNhan = {
    p: [
      [0.8, tRe, -1],
      [r2(tRe + 0.1), tVuot, 1],
    ],
    k: [],
  };
  ketSai(
    sc,
    tVa,
    [
      { t: 0.8, type: "xi_nhan", by: "p", huong: -1 },
      { t: r2(tRe + 0.1), type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  const dgD = duongTrucSau(X0, YL, TAY, [...vao, { thang: 300 }]);
  const Q0 = X0 - XP - R + R * BAC - (YL + R); // q ứng với y = 0 của trục sau
  const q1 = Q0 + YBUS + BUYT.sau - 5 - XM.truoc;
  const q2 = Q0 + YV - 0.5 - XM.truoc;
  const tDung = dungHan(dungNhieu(V, 4.5, [[q1, Infinity]], 3), 4);
  // người đi bộ qua sau khi Bạn đã dừng; xe buýt đi khi người đã sang tới lề bên kia
  const mD = di(r2(tDung - 2.2));
  const tXong = timLuc(tDung, 60, (t) => viTri(mD, t)[0] < -MN - 0.3);
  const tBus = r2(tXong + 0.8);
  const BusD = xe(
    dgB,
    tichPhan((t, _q, v, dt) => (t < tBus ? 0 : huongToi(v, 6, 1, 1, dt)), 0, 120),
    BUYT,
  );
  const tLen = r2(tBus + 3);
  const cho = (tDi: number): [number, number][] => [
    [q1, tLen],
    [q2, tDi],
  ];
  const tDung2 = dungHan(dungNhieu(V, 4.5, cho(Infinity), 4), tLen + 1);
  const tDi = r2(tDung2 + 3);
  const D = xe(dgD, dungNhieu(V, 4.5, cho(tDi), 4.5), XM);
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, XM),
      (t) => viTri(mD, t),
      (t) => [{ day: BusD.than(t), dinh: 3.2 }],
      60,
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 120, (t) => D.truc(t).y > 6));
  khongCham("BM098", dung.duration, D, [BusD.than, (t) => thanNguoi(mD, t, 0.8)]);
  dung.tracks = { p: vet(D, dung.duration), h: vetNguoi(mD, dung.duration, TAY), k: vet(BusD, dung.duration) };
  dung.xiNhan = { p: [[0.8, quaCua(D), -1]], k: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Người đi bộ", color: "#D6336C" },
    { id: "k", type: "xe_buyt", role: "obstacle", label: "Xe buýt dừng nhường đường", color: "#2F9E44" },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "xi_nhan", by: "p", huong: -1 },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDung + 0.3), type: "giu_khoang_cach", by: "p" },
    ...(tSeen > 0 ? [{ t: tSeen, type: "seen", by: "p", target: "h" }] : []),
    { t: tDung2, type: "wait", by: "p" },
    { t: r2(tDung2 + 0.4), type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn từ đường bên rẽ phải vào đường có đường sắt cắt ngang. Xe buýt đang dừng trước vạch, bạn tưởng xe đậu nên vượt sát bên trái, đè lên vạch liền. Thân xe buýt che người đi bộ đang qua đường ngay trước đầu xe. Bạn vừa lên tới đầu xe buýt thì người đó bước ra, phanh không kịp.";
  dung.story =
    "Thấy xe buýt dừng trước đường ray, bạn dừng lại phía sau, không vượt. Người đi bộ qua hết, xe buýt đi rồi bạn mới lên tới vạch dừng. Đèn báo tắt, cần chắn đang mở nhưng bạn vẫn dừng hẳn, nhìn cả hai phía đường ray, không có tàu và không có người qua đường mới đi tiếp.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Xe buýt che kín người đi bộ trước đầu xe. Xe lớn dừng gần đường ray thường là đang nhường người hoặc chờ tàu.",
  };
  return { ...tot, vVa, tDung, tSeen, tBus, tDung2, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM100 ─────────────────────────
/**
 * BM100 – đường ngang có hai đường ray, chòi gác, cần chắn đóng, đèn đỏ nháy. Tàu thứ nhất chạy chậm về đông che tàu thứ hai chạy về tây trên đường ray bên kia.
 * Đừng làm: đuôi tàu thứ nhất vừa qua là chạy băng sang. Nên làm: đứng chờ tới khi tàu thứ hai qua, đèn tắt, cần chắn mở, nhìn hai phía rồi mới đi.
 */
export function vaBM100(sc: SceneJson) {
  const Y2 = 4.8;
  const X = 4.8; // giữa lối đi bộ bên phải đường
  const YD = -6.3;
  const V1 = 5; // 18 km/h, tàu sắp vào ga
  const V2 = 14; // 50 km/h
  const N1 = 2;
  const N2 = 3;
  const T1 = (tD = Infinity) => tau(0, 1, V1, X + 14, 0, N1, tD);
  const A = T1();
  const tDuoi = timLuc(0, 40, (t) => A.duoi(t) > X + 0.9);
  const VC = 3; // chạy vội
  const tGo = r2(tDuoi - (-1.9 - YD) / VC);
  const yS = (tP = Infinity, tD = Infinity) =>
    tichPhan((t, _q, v, dt) => (t < tGo ? 0 : t < tP ? huongToi(v, VC, 6, 6, dt) : Math.max(0, v - 2.5 * dt)), 0, 40, tD);
  const P1 =
    (cd: { q: (t: number) => number }) =>
    (t: number): P => [X, YD + cd.q(t)];
  const p0 = P1(yS());
  let tot: Tim | null = null;
  for (let tm = tGo; tm < tGo + 6; tm += 0.02) {
    const B = tau(Y2, -1, V2, X, tm, N2);
    const tThay = lucThay(p0, B.mui, A.che, 30);
    if (tThay < tGo) continue;
    const p = P1(yS(tThay + PHAN_XA));
    const tVa = timLuc(tThay, 30, (t) => chongLan(thanXe(...p(t), BAC, -0.25, 0.25, 0.25), B.dau(t)), 0.01);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2.5) continue;
    if (B.mui(tVa)[0] < X - 0.6) continue;
    if (!tot || hop13(tVa - tThay) < hop13(tot.tVa - tot.tThay)) tot = { tm: r2(tm), tThay, tVa };
  }
  if (!tot) throw new Error("BM100: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.01);
  const moc = (f: (t: number) => P, het: number): Moc => Array.from({ length: Math.round(het / 0.05) + 1 }, (_, i) => [i * 0.05, ...f(i * 0.05)]);
  const pS = P1(yS(tThay + PHAN_XA, tVa));
  const cham = pS(tVa);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = {
    p: vetNguoi(moc(pS, sai.duration), sai.duration, BAC),
    ...tau(Y2, -1, V2, X, tot.tm, N2, tVa).vet("h", sai.duration),
    ...T1(tVa).vet("t", sai.duration),
  };
  sai.xiNhan = {};
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tDuoi), type: "tau_qua", by: "t" },
      { t: tThay, type: "seen", by: "p", target: "h" },
    ],
    cham,
    kmh(V2),
  );

  const B = tau(Y2, -1, V2, X, tot.tm, N2);
  const tQua2 = r2(timLuc(tot.tm, 60, (t) => B.duoi(t) < X - 5));
  const mo = r2(tQua2 + 1.4);
  const tDi = r2(mo + 5.6);
  const HET = 12.2;
  const cdD = tichPhan((t, q, v, dt) => (t < tDi ? 0 : Math.min(huongToi(v, 1.5, 1.5, 1.5, dt), kipDung(q, HET - YD, 1.5))), 0, 60);
  const pD = P1(cdD);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 60, (t) => pD(t)[1] > 9.6));
  const dg = (t: number) => thanXe(...pD(t), BAC, -0.4, 0.4, 0.4);
  for (let t = 0; t < dung.duration; t += 0.05) if (chongLan(dg(t), A.ca(t)) || chongLan(dg(t), B.ca(t))) throw new Error("BM100: Nên làm chạm tàu");
  dung.tracks = { p: vetNguoi(moc(pD, dung.duration), dung.duration, BAC), ...B.vet("h", dung.duration), ...A.vet("t", dung.duration) };
  dung.xiNhan = {};
  const dungYen = (): P => [X, YD];
  const tSeen = r2(lucThay(dungYen, B.mui, A.che, 30));
  Object.assign(sc, phang, {
    ground: [
      nen("rail_bed", -XA, -NUA_NEN, XA, Y2 + NUA_NEN),
      ...coHaiBen(6, -90, -NUA_NEN),
      ...coHaiBen(6, Y2 + NUA_NEN, 110),
      nen("concrete", MN, -90, 6, 110),
      nen("concrete", -6, -90, -MN, 110),
      nhua(chuNhat(-MN, -90, MN, 110)),
    ],
    markings: [
      ...vachTim(-5.7, Y2 + 5.7),
      ...doanY(
        MN - 0.12,
        [
          [-90, -3],
          [Y2 + 3, 110],
        ],
        "solid",
        "white",
        0.12,
      ),
      ...doanY(
        -MN + 0.12,
        [
          [-90, -3],
          [Y2 + 3, 110],
        ],
        "solid",
        "white",
        0.12,
      ),
      vachDung(0.1, 5.9, -5.7),
      vachDung(-5.9, -0.1, Y2 + 5.7),
    ],
    objects: [
      duongRay(0, 12.6),
      duongRay(Y2, 12.6),
      canChan(MN + 0.25, -4.4, 7.3, TAY, { right: mo }),
      canChan(-MN - 0.25, Y2 + 4.4, 7.3, 0, { right: mo }),
      denNgang(6.5, -4.6, NAM, { right: mo }),
      denNgang(-6.5, Y2 + 4.6, BAC, { right: mo }),
      hop("booth", -9, -6.6, 2.8, 2.4, 2.8, { kieu: "choi_gac" }),
      cay(-13, -11, 5.2),
      cay(11, -12, 5.4),
      cay(-11, 15, 5.2),
      cay(12, 14.5, 5),
      cay(-20, 13, 5.6),
    ],
    signs: [{ code: "W.210", x: 6.4, y: -26, facing: BAC, label: "Đường sắt có rào chắn" }],
    bounds: [-26, -16, 30, 16],
    camera: { toanCanhDoc: true, diem: [[X, 2.4]] },
  });
  sc.actors = [
    { id: "p", type: "nguoi_di_bo", role: "player", label: "Bạn (đi bộ)", color: "#FFC20E" },
    ...xeTau("h", "hazard", "Tàu thứ hai", "#C92A2A", N2),
    ...xeTau("t", "traffic", "Tàu thứ nhất", "#1864AB", N1),
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 1, type: "wait", by: "p" },
    { t: r2(tDuoi), type: "tau_qua", by: "t" },
    { t: r2(tDuoi + 0.4), type: "nhin_den", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tQua2, type: "tau_qua", by: "h" },
    { t: r2(mo + 3), type: "mo_chan" },
    { t: r2(mo + 3.5), type: "nhin_hai_ben", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Đường ngang có hai đường ray, cần chắn đang đóng, đèn đỏ còn nhấp nháy. Đuôi tàu thứ nhất vừa đi qua là bạn chạy vội sang. Đoàn tàu đó vẫn đang che đường ray phía bên kia. Khi nó dạt ra thì tàu thứ hai chạy ngược chiều đã tới ngay trước mặt.";
  dung.story =
    "Tàu thứ nhất qua rồi nhưng đèn đỏ còn nhấp nháy, cần chắn chưa mở, nên bạn vẫn đứng sau vạch. Quả nhiên còn tàu thứ hai chạy trên đường ray bên kia. Khi cả hai tàu đã qua, đèn tắt và cần chắn mở, bạn nhìn hai phía cả hai đường ray rồi mới đi bộ sang.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Tàu thứ nhất che tàu thứ hai trên đường ray kế bên. Đèn còn nháy, chắn còn đóng nghĩa là vẫn còn tàu tới.",
  };
  return { ...tot, tDuoi: r2(tDuoi), tGo, tSeen, tQua2, mo, tDi, dur: [sai.duration, dung.duration] };
}
