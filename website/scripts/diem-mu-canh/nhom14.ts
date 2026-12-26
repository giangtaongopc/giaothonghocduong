// Bản vá nhóm 14 "Bến phà, đò và đường thủy" (26/12/2026): dựng lại BM067–BM070 theo lời kể ngân hàng (ngân hàng không có BM066).
// BM067, BM069 dùng chung bến phà `benPha`: bãi chờ trên bờ, cầu dẫn dốc xuống phà, phà sông có lối hành khách hai bên.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – Điều 23 khoản 3 điểm b: xuống phà thì xe cơ giới xuống trước, người đi bộ xuống sau; lên bến thì người đi bộ lên trước, xe lên sau,
//    theo hướng dẫn của người điều khiển giao thông. Cảnh ngân hàng để người đi bộ chờ xe lên bến trước là ngược thứ tự này nên đã đổi:
//    BM067 dựng lúc XUỐNG phà (xe trước, người sau), BM069 dựng lúc LÊN bến (người trước, xe sau);
//  – Điều 15 khoản 2, Điều 22 khoản 1 (từ đường nhánh ra đường chính: quan sát, nhường xe trên đường chính).
// BM070 là hành trình trên sông, KHÔNG thuộc Luật 36; kho căn cứ chưa có luật đường thủy nội địa nên không trích điều nào.
// Kích thước bến, phà, tàu, ghe, tốc độ, khoảng cách là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, doanY, kmh, nhua, timLuc, type P, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, NAM, OTO, PHAN_XA, TAY, tichPhan, vet, xe, XM, type Xe } from "./nhom5.ts";
import { catMoc, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { khungTheoBan } from "./nhom9.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, phanh, tam, vatChe } from "./nhom13.ts";

type Obj = Record<string, unknown> & { kind: string };
type VungDoc = Vung & { doc?: boolean };
const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 }; // xe tải 7,5 × 2,4 m

// ───────────────────────── bến phà ─────────────────────────
const RAMP = 8; // cầu dẫn từ mép bờ x = 0 tới phà x = 8
const PHA = 40; // đuôi phà
const NUA_PHA = 5.5;
const LOI = -4.85; // tim lối hành khách phía nam trên phà
const NUOC = -1; // mặt nước thấp hơn bờ 1 m
const SAN = -0.6; // sàn phà
/** Bờ ở x < 0 (bằng mặt đường), nước và phà ở x > 0. Phà neo theo trục x, cầu dẫn dốc 0,6 m trên 8 m. */
function benPha(sc: SceneJson) {
  const co = (x0: number, y0: number, x1: number, y1: number): Vung => ({ kind: "grass", z: 0, poly: chuNhat(x0, y0, x1, y1) });
  const ground: VungDoc[] = [
    { kind: "water", z: NUOC, poly: chuNhat(0, -90, 150, 90) },
    co(-120, 3.5, -24, 90),
    co(-120, -90, -24, -3.5),
    co(-24, 11, 0, 90),
    co(-24, -90, 0, -12),
    nhua(chuNhat(-120, -3.5, -24, 3.5)),
    { kind: "concrete", z: 0, poly: chuNhat(-24, -12, 0, 11) },
    { kind: "concrete", z: 0, poly: chuNhat(0, -4.2, RAMP, 4.2), doc: true },
    { kind: "deck", z: 0, poly: chuNhat(RAMP, -NUA_PHA, PHA, NUA_PHA), doc: true },
  ];
  const cay = (x: number, y: number): Obj => ({ kind: "tree", shape: "box", x, y, l: 3.6, w: 3.6, h: 5.5, rot: 0 });
  Object.assign(sc, {
    ground,
    markings: doanX(0, [[-120, -27]], "dashed", "yellow") as Vach[],
    objects: [
      { kind: "pillar", shape: "box", x: -0.15, y: 0, l: 0.3, w: 180, h: 0.9, rot: 0, z0: NUOC }, // kè bờ sông
      { kind: "barrier", kieu: "pha", shape: "box", x: (RAMP + PHA) / 2, y: 0, l: PHA - RAMP, w: 2 * NUA_PHA, h: 6, rot: 0, z0: SAN },
      { kind: "bus_shelter", shape: "box", x: -13, y: -10.4, l: 7, w: 2, h: 2.6, rot: 0 }, // nhà chờ của bến
      ...[-20, -30, -41, -52].flatMap((x) => [cay(x, 15), cay(x, -16)]),
      cay(-8, 16),
      cay(-6, -17),
    ],
    signs: [{ code: "W.217", x: -36, y: -4.6, facing: 0, label: "Bến phà" }],
    labels: [{ x: 30, y: 7, text: "Phà" }],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: {
      y0: -90,
      y1: 90,
      profile: [
        [0, 0],
        [RAMP, SAN],
        [PHA, SAN],
      ],
      gam: [0, 150],
      nuoc: NUOC,
    },
    bounds: [-20, -13, 38, 12],
    khongTim: true, // bài nói về vùng mù quanh xe tải: không vẽ mảng tím
  });
}
/** Người quan sát là tài xế xe tải, chỉ vẽ vùng mù của bài. */
const taiXeNhin = (sc: SceneJson, tat: string[]) => Object.assign(sc, { observer: { actor: "h", targetH: 1.1 }, zonesOff: { wrong: tat, right: tat } });
const NHAN_VIEN = (x: number, y: number, h: number) => ({
  id: "nv",
  type: "nguoi_di_bo",
  role: "obstacle",
  label: "Nhân viên bến phà",
  color: "#f76707",
  mauAo: true,
  static: [x, y, h],
});
const chamNguoi = (id: string, het: number, moc: Moc, ds: ((t: number) => P[])[]) => {
  for (let t = 0; t <= het; t += 0.05) if (ds.some((f) => chongLan(thanNguoi(moc, t, 0.25), f(t)))) throw new Error(`${id}: Nên làm chạm lúc ${r2(t)}`);
};
/** Mốc đi bộ qua các điểm với tốc độ đều. */
const diQua = (t0: number, v: number, ds: P[]): Moc => {
  let t = t0;
  return ds.map((p, i) => {
    if (i) t += Math.hypot(p[0] - ds[i - 1][0], p[1] - ds[i - 1][1]) / v;
    return [r2(t), p[0], p[1]];
  });
};

// ───────────────────────── BM067 ─────────────────────────
/**
 * BM067 – xe tải và hành khách cùng xuống phà. Đừng làm: Bạn đi sát hông phải xe tải trên cầu dẫn, tới sàn phà xe đánh lái sang phải vào hàng đỗ → ép trúng.
 * Nên làm: đứng ở khu chờ trên bờ, xe xuống xong, nhân viên ra hiệu mới đi bộ xuống, vào lối hành khách.
 */
export function vaBM067(sc: SceneJson) {
  benPha(sc);
  const YX = 0.7;
  const YDO = -2.35; // hàng đỗ bên phải trên phà
  const dgH = (x0: number) => duongTrucSau(x0, YX, 0, [{ thang: 9.5 - x0 }, ...doiLan(YDO - YX, 13), { thang: 60 }]);
  const VH = 2.5;
  const X0 = -15;
  const qDo = 37.6 - TAI.truoc - X0;
  const cdH = (tP = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tP ? Math.max(0, v - 4 * dt) : t < 1 ? 0 : Math.min(huongToi(v, VH, 0.8, 1, dt), kipDung(q, qDo, 0.8))), 0, 90);
  const H0 = xe(dgH(X0), cdH(), TAI);
  const YB = -1.75; // Bạn đi dọc cầu dẫn, cách hông xe ≈ 1,2 m
  const duongBan: P[] = [
    [-6, -6],
    [-3, YB],
    [34, YB],
  ];
  // Đừng làm: chọn lúc xuất phát để chạm ở hông phải ngay sau cabin (chỗ gương không soi tới)
  let tot: { t0: number; tVa: number; lech: number } | null = null;
  for (let t0 = -6; t0 < 10; t0 += 0.1) {
    const m = diQua(t0, 1.5, duongBan);
    const tVa = timLuc(0, 14, (t) => chongLan(H0.than(t), thanNguoi(m, t, 0.25)), 0.02);
    if (tVa < 0) continue;
    const p = H0.truc(tVa);
    const [x, y] = viTri(m, tVa);
    const doc = (x - p.x) * Math.cos(p.h) + (y - p.y) * Math.sin(p.h);
    const lech = Math.abs(doc - 4.5);
    if (x < RAMP + 1.5) continue;
    if (!tot || lech < tot.lech) tot = { t0: r2(t0), tVa, lech };
  }
  if (!tot) throw new Error("BM067: không va chạm");
  const tVa = r2(tot.tVa + 0.05);
  const mS = diQua(tot.t0, 1.5, duongBan);
  const cham = viTri(mS, tVa);
  const vVa = kmh(cdH().v(tVa));
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vetNguoi(catMoc(mS, tVa), sai.duration, BAC), h: vet(xe(dgH(X0), cdH(tVa), TAI), sai.duration) };
  const tXN = r2(timLuc(0, 60, (t) => H0.truc(t).x > 6));
  sai.xiNhan = { h: [[tXN, tVa, -1]] };
  ketSai(
    sc,
    tVa,
    [
      { t: 1, type: "go", by: "h" },
      { t: Math.max(0.2, tot.t0), type: "go", by: "p" },
      { t: tXN, type: "xi_nhan", by: "h", huong: -1 },
    ],
    cham,
    vVa,
  );

  // Nên làm
  const tDo = dungHan(cdH(), 6);
  const tDi = r2(tDo + 1.2);
  const mD = diQua(tDi, 1.5, [
    [-7, -10.3],
    [-2.5, -2.6],
    [9.2, -2.6],
    [11.4, LOI],
    [15, LOI],
  ]);
  const dung = sc.variants.right;
  dung.duration = tron4(mD[4][0] + 1);
  chamNguoi("BM067", dung.duration, mD, [H0.than]);
  dung.tracks = { p: vetNguoi(mD, dung.duration, BAC), h: vet(H0, dung.duration) };
  dung.xiNhan = { h: [[tXN, r2(tXN + 8), -1]] };
  sc.actors = [
    { id: "p", type: "hoc_sinh", role: "player", label: "Bạn (hành khách đi bộ)" },
    { id: "h", type: "xe_tai", role: "hazard", label: "Xe tải xuống phà", color: "#f59f00" },
    { id: "v", type: "xe_van", role: "obstacle", label: "Xe đã đỗ trên phà", color: "#e9ecef", static: [34, 2.3, 0] },
    NHAN_VIEN(-1.4, 5.4, NAM),
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.5, type: "wait", by: "p" },
    { t: 1, type: "go", by: "h" },
    { t: tXN, type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tDo), type: "wait", by: "h" },
    { t: r2(tDi - 1), type: "nhin_hai_ben", by: "p", den: tDi },
    { t: tDi, type: "go", by: "p" },
  ]);
  taiXeNhin(sc, ["sau", "hong_trai"]);
  sai.story =
    "Bạn đi bộ xuống phà cùng lúc với xe tải, sát hông phải của xe. Chỗ này là điểm mù, tài xế không thấy bạn. Vừa xuống tới sàn phà, xe đánh lái sang phải để vào hàng đỗ và ép trúng bạn.";
  dung.story =
    "Bạn đứng ở khu chờ trên bờ, cách xa lối xe chạy. Xe tải xuống phà trước và dừng hẳn. Nhân viên bến phà ra hiệu, bạn nhìn lại hai bên rồi mới đi bộ xuống, vào lối dành cho hành khách.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Hông phải xe tải là vùng tài xế không thấy; xuống tới sàn phà xe còn phải đánh lái vào hàng đỗ." };
  return { ...tot, vVa, xVa: cham[0], tDo, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM069 ─────────────────────────
/**
 * BM069 – phà vừa cập bến, xe trên phà chuẩn bị lên bờ. Đừng làm: Bạn đi giữa các xe rồi đứng ngay trước đầu xe tải để nhìn lên bờ → xe chạy.
 * Nên làm (Điều 23 khoản 3 điểm b): đứng ở lối hành khách, khi được hướng dẫn thì người đi bộ lên bờ trước, xe lên sau.
 */
export function vaBM069(sc: SceneJson) {
  benPha(sc);
  const YH = 2.35;
  const MUI = 13; // mũi xe tải
  const dgH = duongTrucSau(MUI + TAI.truoc, YH, TAY, [{ thang: 34 }, ...doiLan(0.6, 30), { thang: 80 }]);
  const cdH = (tDi: number, tP = Infinity) =>
    tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 3 * dt) : t < tDi ? 0 : huongToi(v, 2.6, 0.8, 1, dt)), 0, 90);
  const XB = MUI - 1.35; // chỗ Bạn đứng trước đầu xe
  const mS = diQua(1, 1.4, [
    [19, LOI],
    [14.2, LOI],
    [XB, -0.6],
    [XB, YH],
  ]);
  const tToi = mS[3][0];
  const tLenh = r2(tToi + 3.2);
  const HS = xe(dgH, cdH(tLenh), TAI);
  const tVa = r2(timLuc(tLenh, 40, (t) => chongLan(HS.than(t), thanNguoi(mS, t, 0.25))) + 0.03);
  if (!(tVa > tLenh)) throw new Error("BM069: không va chạm");
  const vVa = kmh(cdH(tLenh).v(tVa));
  const cham: P = [XB, YH];
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vetNguoi(catMoc(mS, tVa), sai.duration, TAY), h: vet(xe(dgH, cdH(tLenh, tVa), TAI), sai.duration) };
  sai.xiNhan = { h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: 1, type: "go", by: "p" },
      { t: tToi, type: "wait", by: "p" },
      { t: tLenh, type: "go", by: "h" },
    ],
    cham,
    vVa,
  );

  const tDi = 3.5;
  const mD = diQua(tDi, 1.5, [
    [19, LOI],
    [10.6, LOI],
    [8, -2.8],
    [-2, -2.8],
    [-7, -10.3],
  ]);
  const tXe = r2(mD[3][0] + 2.2);
  const HD = xe(dgH, cdH(tXe), TAI);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tXe, 60, (t) => diemXe(HD, t, TAI.sau)[0] < -1));
  chamNguoi("BM069", dung.duration, mD, [HD.than]);
  dung.tracks = { p: vetNguoi(mD, dung.duration, TAY), h: vet(HD, dung.duration) };
  dung.xiNhan = { h: [] };
  sc.actors = [
    { id: "p", type: "hoc_sinh", role: "player", label: "Bạn (hành khách)" },
    { id: "h", type: "xe_tai", role: "hazard", label: "Xe tải chờ lên bờ", color: "#1c7ed6" },
    { id: "v", type: "xe_van", role: "obstacle", label: "Xe trên phà", color: "#e9ecef", static: [19.5, -2.2, TAY] },
    { id: "o", type: "o_to_con", role: "obstacle", label: "Xe trên phà", color: "#c92a2a", static: [27, YH, TAY] },
    NHAN_VIEN(-1.4, 6, 0),
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.5, type: "wait", by: "p" },
    { t: r2(tDi - 1.2), type: "nhin_hai_ben", by: "p", den: tDi },
    { t: tDi, type: "go", by: "p" },
    { t: tXe, type: "go", by: "h" },
  ]);
  taiXeNhin(sc, ["sau", "hong_trai", "hong_phai"]);
  sai.story =
    "Phà vừa cập bến, bạn rời lối hành khách, len qua giữa các xe rồi đứng ngay trước đầu xe tải để nhìn lên bờ. Đầu xe cao che mất bạn. Tới lượt lên bờ, tài xế cho xe chạy mà không biết có người đứng sát mũi xe.";
  dung.story =
    "Bạn đứng ở lối dành cho hành khách, xa đầu và đuôi xe. Phà cập bến, nhân viên ra hiệu, người đi bộ lên bờ trước. Bạn đi hẳn về khu chờ, xe tải mới bắt đầu chạy lên.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Sát đầu xe tải là vùng tài xế ngồi cao không nhìn thấy." };
  return { tToi, tLenh, tVa, vVa, tXe, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM068 ─────────────────────────
/**
 * BM068 – đường dẫn bến phà ra tỉnh lộ hai làn. Hàng xe chờ phà và quầy bán hàng ở góc che phía bên trái. Đừng làm: chạy thẳng ra rẽ phải → ô tô từ bên trái tới.
 * Nên làm (Điều 15 khoản 2, Điều 22 khoản 1): dừng ở mép tỉnh lộ, nhích tới chỗ nhìn rõ, nhường rồi rẽ phải.
 */
export function vaBM068(sc: SceneJson) {
  const M = 3.5;
  const N = 3.5;
  const rc = 3;
  const mieng: P[] = [
    [-N - rc, -M],
    ...cungTron(-N - rc, -M - rc, rc, BAC, 0),
    [-N, -52],
    [N, -52],
    ...cungTron(N + rc, -M - rc, rc, Math.PI, BAC),
    [N + rc, -M],
  ];
  const nen = (kind: string, x0: number, y0: number, x1: number, y1: number): Vung => ({ kind, z: 0, poly: chuNhat(x0, y0, x1, y1) });
  const ground: Vung[] = [
    nen("water", -300, -150, 300, -58),
    nhua(chuNhat(-300, -M, 300, M)),
    nen("grass", -300, M + 1.5, 300, 90),
    nen("gravel", -300, M, 300, M + 1.5),
    nen("grass", -300, -58, -22, -M),
    nen("grass", 16, -58, 300, -M),
    nen("gravel", -22, -58, 16, -M),
    { ...nhua(mieng), z: 0.006 },
    { ...nen("concrete", -N, -58, N, -52), z: 0.006 },
  ];
  // quầy bán hàng ở góc trái, sát lề tỉnh lộ
  const quay = [
    [-7.3, -6.6],
    [-10.9, -6.6],
    [-14.5, -6.6],
  ].map(([x, y], i) => ({
    kind: "stall",
    shape: "box",
    x,
    y,
    l: 3.3,
    w: 2.2,
    h: 2.3,
    rot: 0,
    mau: ["#e03131", "#1c7ed6", "#f08c00"][i],
    ...(i === 0 ? { label: "Quầy bán hàng" } : {}),
  }));
  const cay = (x: number, y: number): Obj => ({ kind: "tree", shape: "box", x, y, l: 3.6, w: 3.6, h: 5.5, rot: 0 });
  Object.assign(sc, {
    ground,
    markings: [
      ...doanX(
        0,
        [
          [-300, -8],
          [8, 300],
        ],
        "dashed",
        "yellow",
      ),
      ...doanY(0, [[-50, -8]], "solid", "yellow"),
      {
        style: "stop",
        color: "white",
        w: 0.4,
        pts: [
          [0.2, -M - 1.2],
          [N - 0.2, -M - 1.2],
        ],
      },
    ] as Vach[],
    objects: [
      ...quay,
      { kind: "barrier", kieu: "pha", shape: "box", x: 0, y: -76, l: 30, w: 11, h: 6, rot: BAC },
      ...[-62, -49, -36, 28, 41, 54].map((x) => cay(x, -9)),
      ...[-62, -48, -34, -20, -6, 8, 22, 36, 50].map((x) => cay(x, 9)),
      cay(12, -20),
      cay(13, -34),
      cay(-14, -26),
      cay(-15, -40),
    ],
    signs: [
      { code: "W.208", x: N + 0.9, y: -11, facing: BAC, label: "Giao nhau với đường ưu tiên" },
      { code: "W.217", x: -5, y: -13, facing: NAM, label: "Bến phà" },
      { code: "W.207b", x: -42, y: -4.4, facing: 0, label: "Giao nhau với đường nhánh" },
    ],
    labels: [{ x: 0, y: -60, text: "Bến phà" }],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: null,
    bounds: [-34, -24, 24, 8],
  });
  // hàng xe chờ phà quay đầu về phía sông (nam), đuôi hàng cách tỉnh lộ
  const hang = [
    { id: "q0", type: "xe_tai", label: "Xe chờ phà", color: "#f59f00", y: -13.6, l: 7.5, w: 2.4, h: 3.2 },
    { id: "q1", type: "xe_van", label: "Xe chờ phà", color: "#e9ecef", y: -22, l: 5.3, w: 1.95, h: 2.2 },
    { id: "q2", type: "xe_tai_nho", label: "Xe chờ phà", color: "#2b8a3e", y: -30, l: 5.6, w: 2, h: 2.6 },
    { id: "q3", type: "o_to_con", label: "Xe chờ phà", color: "#c92a2a", y: -37.5, l: 4.5, w: 1.8, h: 1.45 },
  ];
  const XQ = -1.9;
  const che = [
    ...quay.map((o) => ({ day: thanXe(o.x, o.y, 0, -o.l / 2, o.l / 2, o.w / 2), dinh: o.h })),
    ...hang.map((o) => ({ day: thanXe(XQ, o.y, NAM, -o.l / 2, o.l / 2, o.w / 2), dinh: o.h })),
  ];
  const phang = () => 0;
  const khuat = (m: P, d: P) => Math.hypot(d[0] - m[0], d[1] - m[1]) > 40 || che.some((c) => vatChe(phang, m, d, c.day, c.dinh));

  const XB = 1.75;
  const Y0 = -30;
  const RC = 4.6;
  const YL = -1.75;
  const yCua = YL - RC;
  const dg = (y0: number) => duongTrucSau(XB, y0, BAC, [{ thang: yCua - y0 }, { cung: RC, goc: BAC, phai: true }, { thang: 200 }]);
  const VO = 12.5; // 45 km/h
  const dgO = (x: number) => duongTrucSau(x, YL, 0, [{ thang: 400 }]);
  const cdO = (tP = Infinity) => phanh(() => VO, VO, tP, 6);

  // Đừng làm
  const VS = 6.5;
  const chayS = (_t: number, _q: number, v: number, dt: number) => (_q < yCua - Y0 - 4 ? VS : huongToi(v, 5, 1, 3, dt));
  const S0 = xe(dg(Y0), tichPhan(chayS, VS, 80), XM);
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = -120; x < -40; x += 0.25) {
    const O0 = xe(dgO(x), cdO(), OTO);
    const tThay = timLuc(0, 20, (t) => !khuat(tam(S0, t, XM), tam(O0, t, OTO)), 0.02);
    if (tThay < 0) continue;
    let lo = false;
    for (let t = tThay; t < tThay + 1; t += 0.05) if (khuat(tam(S0, t, XM), tam(O0, t, OTO))) lo = true;
    if (lo) continue;
    const S = xe(dg(Y0), phanh(chayS, VS, tThay + PHAN_XA, 5), XM);
    const Ox = xe(dgO(x), cdO(tThay + PHAN_XA), OTO);
    const tVa = timLuc(tThay, 20, (t) => chongLan(S.than(t), Ox.than(t)));
    if (tVa < 0 || tVa - tThay < 0.4 || tVa - tThay > 1.9) continue;
    const v = cdO(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v) tot = { x, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM068: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const dungLai = (f: (tD: number) => Xe) => f(tVa);
  const Ss = dungLai((tD) => xe(dg(Y0), phanh(chayS, VS, tThay + PHAN_XA, 5, tD), XM));
  const Os = dungLai((tD) =>
    xe(
      dgO(tot!.x),
      phanh(() => VO, VO, tThay + PHAN_XA, 6, tD),
      OTO,
    ),
  );
  const cham = diemXe(Os, tVa, OTO.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Os, sai.duration) };
  const tXN = r2(timLuc(0, 20, (t) => S0.truc(t).y > -20));
  sai.xiNhan = { p: [[tXN, tVa, -1]], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: tXN, type: "xi_nhan", by: "p", huong: -1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm: dừng trước vạch, nhích tới khi nhìn hết góc quầy hàng, nhường, rẽ phải
  const Y0D = -30;
  const qVach = -M - 1.5 - XM.truoc - Y0D;
  const qNhich = -M - 0.15 - XM.truoc - Y0D; // mũi xe sát mép tỉnh lộ
  const tNhich = 7.2;
  const dgD = duongTrucSau(XB, Y0D, BAC, [{ thang: qNhich + 0.1 }, { cung: 3.4, goc: BAC, phai: true }, { thang: 200 }]);
  const chayD = (tDi: number) =>
    tichPhan(
      (t, q, v, dt) => {
        if (t < tNhich) return Math.min(huongToi(v, 5, 1, 1.2, dt), kipDung(q, qVach, 1.4));
        if (t < tDi) return Math.min(huongToi(v, 0.7, 0.8, 1, dt), kipDung(q, qNhich, 0.8));
        return huongToi(v, q < qNhich + 6 ? 3 : 7, 1.3, 2, dt);
      },
      5,
      80,
    );
  const N0 = xe(dgD, chayD(Infinity), XM);
  const tDung = dungHan(chayD(Infinity), 2);
  const tDung2 = dungHan(chayD(Infinity), tNhich + 1);
  // ô tô lộ ra sau quầy hàng khoảng lúc Bạn vừa nhích xong
  let xD = NaN;
  let tSeen = 0;
  for (let x = -260; x < -60; x += 0.5) {
    const t = timLuc(0, 40, (u) => !khuat(tam(N0, u, XM), tam(xe(dgO(x), cdO(), OTO), u, OTO)), 0.05);
    if (t > 0 && t < tDung2 + 0.6) {
      xD = x;
      break;
    }
  }
  if (Number.isNaN(xD)) throw new Error("BM068: Nên làm không thấy ô tô");
  const Od = xe(dgO(xD), cdO(), OTO);
  tSeen = r2(timLuc(0, 40, (t) => !khuat(tam(N0, t, XM), tam(Od, t, OTO)), 0.02));
  const tDi = r2(timLuc(tSeen, 60, (t) => diemXe(Od, t, OTO.sau)[0] > XB + 9) + 0.6);
  const D = xe(dgD, chayD(tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 80, (t) => D.truc(t).x > 22));
  khongCham("BM068", dung.duration, D, [Od.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = { p: [[2, r2(timLuc(tDi, 80, (t) => D.truc(t).x > XB + 5)), -1]], h: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy từ bến phà)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô trên tỉnh lộ", color: "#1c7ed6" },
    ...hang.map((o, i) => ({ id: o.id, type: o.type, role: "obstacle", label: i === 0 ? "Hàng xe chờ phà" : "", color: o.color, static: [XQ, o.y, NAM] })),
  ];
  ketDung(sc, [
    { t: 1, type: "giam_toc", by: "p" },
    { t: 2, type: "xi_nhan", by: "p", huong: -1 },
    { t: tDung, type: "wait", by: "p" },
    { t: tNhich, type: "nhich", by: "p" },
    { t: r2(tNhich + 0.4), type: "nhin_hai_ben", by: "p", den: r2(tDung2 + 0.5) },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Vừa rời bến phà, bạn chạy thẳng ra tỉnh lộ để rẽ phải. Hàng xe chờ phà và quầy bán hàng ở góc đường che hết phía bên trái. Ló ra khỏi quầy hàng mới thấy ô tô đang tới, cả hai đều phanh không kịp.";
  dung.story =
    "Tới gần tỉnh lộ, bạn giảm tốc, xi nhan phải và dừng trước vạch. Quầy hàng còn che bên trái nên bạn nhích lên từng chút tới mép đường, nhìn cả hai phía. Có ô tô đang tới, bạn nhường cho xe đi qua rồi mới rẽ phải.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Hàng xe chờ phà và quầy bán hàng che dòng xe từ bên trái trên tỉnh lộ." };
  const b = [...(sc as unknown as { bounds: number[] }).bounds];
  Object.assign(sc, { bounds: b });
  khungTheoBan(sc);
  return { ...tot, vVa, xD, tDung, tDung2, tSeen, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM070 ─────────────────────────
/**
 * BM070 – ghe nhỏ từ kênh ra, cắt ngang luồng trước mũi tàu hàng; ghe máy đang vượt tàu ở phía bên kia bị thân tàu che.
 * Nên làm: chờ trong miệng kênh, tàu và ghe máy qua hẳn, nhìn hai phía rồi mới cắt ngang phía sau tàu.
 * Tàu hàng 28 × 6 m (vocab.json do script này sinh), ghe 6 × 1,6 m, tốc độ tàu 2,4 m/s, ghe gần như không phanh được (0,8 m/s²) – số giả định.
 */
export function vaBM070(sc: SceneJson) {
  const BO = 22; // nửa bề rộng sông
  const nen = (kind: string, x0: number, y0: number, x1: number, y1: number): Vung => ({ kind, z: 0, poly: chuNhat(x0, y0, x1, y1) });
  const cay = (x: number, y: number): Obj => ({ kind: "bush", kieu: "bui_ram", shape: "box", x, y, l: 4, w: 3.4, h: 3.2, rot: 0 });
  const xs = [-68, -57, -46, -35, -24, 24, 35, 46, 57, 68];
  Object.assign(sc, {
    ground: [
      nen("water", -160, -BO, 160, BO + 4),
      nen("water", -6, -90, 6, -BO),
      nen("dirt", -160, BO + 4, 160, BO + 6),
      nen("grass", -160, BO + 6, 160, 90),
      nen("dirt", -160, -BO - 2, -6, -BO),
      nen("dirt", 6, -BO - 2, 160, -BO),
      nen("grass", -160, -90, -6, -BO - 2),
      nen("grass", 6, -90, 160, -BO - 2),
    ],
    markings: [],
    objects: [
      ...xs.flatMap((x) => [cay(x, BO + 9), cay(x + 4, -BO - 5)]),
      { kind: "building", shape: "box", x: -14, y: BO + 13, l: 9, w: 7, h: 4, rot: 0 },
      { kind: "building", shape: "box", x: 13, y: BO + 13, l: 8, w: 7, h: 4, rot: 0 },
    ],
    signs: [],
    labels: [
      { x: -34, y: 15, text: "Luồng sông chính" },
      { x: 0, y: -29, text: "Kênh nhánh" },
    ],
    den: undefined,
    env: { time: "day", weather: "clear" },
    terrain: null,
    bounds: [-36, -30, 30, 25],
  });
  const GHE: XeCung = { sau: -3, truoc: 3, nua: 0.8 };
  const TAU: XeCung = { sau: -14, truoc: 14, nua: 3 };
  const YT = -5; // tàu đi bên phải luồng (về phía đông → sát bờ nam hơn)
  const YH = 5; // ghe máy vượt bên trái tàu
  const VT = 2.4;
  const VP = 3.2;
  const VH = 7.5;
  const thangDeu = (x0: number, y0: number, h: number, v: number, k: XeCung) =>
    xe(
      duongTrucSau(x0, y0, h, [{ thang: 600 }]),
      tichPhan(() => v, v, 90),
      k,
    );
  const Y0 = -30;
  const dgP = duongTrucSau(0, Y0, BAC, [{ thang: 300 }]);
  const chayP = () => VP;
  const S0 = xe(dgP, tichPhan(chayP, VP, 80), GHE);
  const khuat = (T: Xe, m: P, d: P, t: number) => Math.hypot(d[0] - m[0], d[1] - m[1]) > 40 || vatChe(() => 0, m, d, T.than(t), 4.5);
  let tot: { xT: number; xH: number; tThay: number; tVa: number; v: number } | null = null;
  for (let xT = -90; xT < -30; xT += 1) {
    const T = thangDeu(xT, YT, 0, VT, TAU);
    if (timLuc(0, 25, (t) => chongLan(S0.than(t), thanXe(T.truc(t).x, YT, 0, -14, 15.5, 3.6)), 0.05) >= 0) continue; // còn cách mũi tàu ít nhất 1,5 m
    for (let xH = -140; xH < -50; xH += 0.5) {
      const H0 = thangDeu(xH, YH, 0, VH, GHE);
      // lúc Bạn ra khỏi miệng kênh, ghe máy đã nằm sau thân tàu và khuất liền tới khi ló ra
      const t0 = timLuc(0, 25, (t) => S0.truc(t).y > -20, 0.05);
      const tThay = timLuc(t0, 25, (t) => !khuat(T, tam(S0, t, GHE), tam(H0, t, GHE), t), 0.05);
      if (tThay < t0 + 1.5) continue;
      const S = xe(dgP, phanh(chayP, VP, tThay + PHAN_XA, 0.8), GHE);
      const H = xe(
        duongTrucSau(xH, YH, 0, [{ thang: 600 }]),
        phanh(() => VH, VH, tThay + PHAN_XA, 0.8),
        GHE,
      );
      const tVa = timLuc(tThay, 25, (t) => chongLan(S.than(t), H.than(t)), 0.05);
      if (tVa < 0 || tVa - tThay < 0.6 || tVa - tThay > 3) continue;
      if (timLuc(tThay, tVa, (t) => chongLan(S.than(t), T.than(t)), 0.05) >= 0) continue;
      const v = phanh(() => VH, VH, tThay + PHAN_XA, 0.8).v(tVa);
      if (!tot || v > tot.v) tot = { xT, xH, tThay, tVa, v };
    }
  }
  if (!tot) throw new Error("BM070: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.05);
  const vVa = kmh(tot.v);
  const T = thangDeu(tot.xT, YT, 0, VT, TAU);
  const Ss = xe(dgP, phanh(chayP, VP, tThay + PHAN_XA, 0.8, tVa), GHE);
  const Hs = xe(
    duongTrucSau(tot.xH, YH, 0, [{ thang: 600 }]),
    phanh(() => VH, VH, tThay + PHAN_XA, 0.8, tVa),
    GHE,
  );
  const cham = diemXe(Hs, tVa, GHE.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), s: vet(T, sai.duration), h: vet(Hs, sai.duration) };
  sai.xiNhan = { p: [], s: [], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: r2(timLuc(0, 25, (t) => S0.truc(t).y > -22, 0.05)), type: "go", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: thả chậm, dừng trong miệng kênh; tàu và ghe máy như Đừng làm
  const qD = -20.5 - GHE.truoc - Y0;
  const H1 = thangDeu(tot.xH, YH, 0, VH, GHE);
  const tQua = Math.max(
    timLuc(0, 80, (t) => diemXe(T, t, TAU.sau)[0] > 5, 0.05),
    timLuc(0, 80, (t) => diemXe(H1, t, GHE.sau)[0] > 5, 0.05),
  );
  const tDi = r2(tQua + 1.6);
  const cdP = tichPhan((t, q, v, dt) => (t < tDi ? Math.min(huongToi(v, VP, 0.6, 0.6, dt), kipDung(q, qD, 0.5)) : huongToi(v, 3.4, 0.7, 1, dt)), VP, 90);
  const D = xe(dgP, cdP, GHE);
  const tDung = dungHan(cdP, 1);
  const tSeen = r2(timLuc(0, 80, (t) => !khuat(T, tam(D, t, GHE), tam(H1, t, GHE), t), 0.02));
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).y > 14));
  khongCham("BM070", dung.duration, D, [T.than, H1.than]);
  dung.tracks = { p: vet(D, dung.duration), s: vet(T, dung.duration), h: vet(H1, dung.duration) };
  dung.xiNhan = { p: [], s: [], h: [] };
  sc.actors = [
    { id: "p", type: "ghe", role: "player", label: "Bạn (ghe nhỏ)" },
    { id: "s", type: "tau_hang", role: "traffic", label: "Tàu hàng lớn", color: "#1864ab" },
    { id: "h", type: "ghe", role: "hazard", label: "Ghe máy vượt bên kia tàu", color: "#e8590c" },
  ];
  ketDung(sc, [
    { t: 1, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tDi - 1.4), type: "nhin_hai_ben", by: "p", den: tDi },
    { t: tDi, type: "go", by: "p" },
  ]);
  Object.assign(sc, { observer: { actor: "p", targetH: 1.1 }, zonesOff: { wrong: [], right: [] } });
  sai.story =
    "Ghe của bạn từ kênh nhánh ra sông, thấy tàu hàng còn cách một đoạn nên cắt ngang trước mũi tàu. Thân tàu cao che kín phía bên kia. Vừa qua khỏi mũi tàu thì gặp ghe máy đang vượt lên ở bên đó, ghe không dừng gấp được nên hai ghe đâm nhau.";
  dung.story =
    "Bạn cho ghe chậm lại, chờ trong miệng kênh, không cắt trước mũi tàu lớn. Tàu hàng và chiếc ghe máy bị tàu che đều đi qua hết. Bạn nhìn cả hai phía thấy sông trống rồi mới cho ghe qua, ở phía sau tàu.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thân tàu hàng cao che ghe máy đang vượt ở phía bên kia." };
  return { ...tot, vVa, tDung, tSeen, tDi, dur: [sai.duration, dung.duration] };
}
