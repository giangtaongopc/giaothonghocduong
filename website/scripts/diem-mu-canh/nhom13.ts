// Bản vá nhóm 13 "Cầu hẹp và cầu nông thôn" (26/12/2026): dựng lại BM061–BM065 theo lời kể ngân hàng. Cầu bê tông qua kênh có cao độ thật (`terrain`),
// thứ che tầm nhìn là đỉnh dốc cầu (BM061, BM065), mố cầu và bụi cây (BM063), xe chở hàng phía trước (BM064); BM062 là vùng mù bên phải ô tô.
// Lúc "nhìn thấy" tính bằng đúng phép tính mảng tím của web (scene/tamNhin.ts: docChe, bongChe – người cao 1,4 m) nên lời kể, mảng tím và va chạm khớp
// nhau (có test). Phản xạ 0,75 s rồi mới phanh, va chạm = chồng lấn thân xe.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt) và QCVN 41:2024 Phụ lục C mục C.12:
//  – Điều 12 khoản 3 điểm c, d (đường hẹp, dốc), đ (nơi cầu hẹp); Điều 14 khoản 6 điểm b: không vượt "Trên cầu hẹp có một làn đường";
//  – Điều 15 khoản 2, 3 (chuyển hướng: quan sát, giảm tốc, nhường xe thô sơ); Điều 22 khoản 1 (đường nhánh nhường đường chính);
//  – Điều 17 khoản 2 điểm a (nơi hẹp: xe gần chỗ tránh hơn vào tránh), điểm c (xe có chướng ngại vật phía trước phải nhường);
//  – Điều 18 khoản 7 (xe gặp sự cố phải có báo hiệu); biển W.212 cho cầu có phần xe chạy ≤ 4,5 m: đi chậm, nhường nhau, chờ ở hai đầu cầu.
// Kích thước cầu, độ dốc, tốc độ, gia tốc, khoảng cách là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { baoLoi, chongLan, cungTron, doiLan, duongTrucSau, r2, thanXe, tron4, trongDaGiac, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, timLuc, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, evSai, evSapXep, huongToi, kipDung, OTO, PHAN_XA, TAY, tichPhan, vet, xe, XM, type CD, type Xe } from "./nhom5.ts";
import { dungYen } from "./nhom6.ts";
import { lanCanDoc } from "./nhom8.ts";
import { khungTheoBan } from "./nhom9.ts";

type Obj = Record<string, unknown> & { kind: string };
export const TAI_NHO: XeCung = { sau: -1.4, truoc: 4.2, nua: 1 }; // xe tải nhỏ 5,6 × 2 m
const XD: XeCung = { sau: -0.3, truoc: 1.45, nua: 0.3 }; // xe đạp 1,75 × 0,6 m
const MAT = 1.4; // mắt người đi xe máy (vocab xe_may.eye)
const CAO = 1.4; // người cần thấy (CAO_CAN_THAY của tamNhin.ts)
const L = 240; // nửa chiều dài đường dựng sẵn

// ───────────────────────── cầu qua kênh ─────────────────────────
interface Cau {
  /** cao đỉnh cầu, nửa chiều dài cầu + dốc dẫn */
  H: number;
  nua: number;
  /** nửa bề rộng phần xe chạy trên cầu, nửa bề rộng cả mặt cầu (tới lan can) */
  rong: number;
  mep: number;
  /** nửa bề rộng đường hai đầu cầu */
  duong: number;
  /** nửa bề rộng khoảng cầu bắc trên kênh */
  kenh: number;
  nen: "concrete" | "asphalt";
  /** nền bê tông thêm (chỗ tránh xe, đường nhánh) */
  them?: Vung[];
  /** không trồng cây trong khoảng x này (phía nam) */
  trong?: [number, number];
}
const caoCau = (c: Cau) => (x: number) => (Math.abs(x) < c.nua ? (c.H / 2) * (1 + Math.cos((Math.PI * x) / c.nua)) : 0);

function dungCau(sc: SceneJson, c: Cau) {
  const zx = caoCau(c);
  const profile: P[] = [];
  for (let x = -c.nua; x <= c.nua + 1e-9; x += 1) profile.push([x, r2(zx(x))]);
  const bo = c.kenh + 3;
  const le = c.duong + 1.6;
  const ground: (Vung & { doc?: boolean })[] = [{ kind: "water", z: 0, poly: chuNhat(-c.kenh, -90, c.kenh, 90) }];
  const mat = (poly: P[], doc = false): Vung & { doc?: boolean } => ({ kind: c.nen, z: 0, poly, ...(doc ? { doc } : {}) });
  // web chỉ xếp lớp 6 nền đầu, nên các mảnh nền không được chồng nhau (chỗ phải chồng thì nâng z 1 cm)
  const gom = (a: number, b: number): [number, number][] =>
    a < c.nua
      ? [
          [a, c.nua],
          [c.nua, b],
        ]
      : [[a, b]];
  for (const s of [-1, 1]) {
    const x = (a: number, b: number): [number, number] => (s < 0 ? [-b, -a] : [a, b]);
    const hop = (a: number, b: number, y0: number, y1: number) => chuNhat(x(a, b)[0], y0, x(a, b)[1], y1);
    ground.push(
      { kind: "dirt", z: 0, poly: hop(c.kenh, bo, -90, 90) },
      { kind: "grass", z: 0, poly: hop(bo, L, le, 14) },
      { kind: "rice", z: 0, poly: hop(bo, L, 14, 60) },
    );
    // phía nam: chừa đường nhánh (BM063)
    const nam: [number, number][] =
      c.trong && s > 0
        ? [
            [bo, c.trong[0]],
            [c.trong[1], L],
          ]
        : [[bo, L]];
    // lề sỏi hai bên: ôm mép cầu ở đoạn dốc dẫn, ôm mép đường ở phía sau
    const lai = (a: number) => (a < c.nua ? c.mep : c.duong);
    for (const [a, b] of gom(bo, L)) ground.push({ kind: "gravel", z: 0, poly: hop(a, b, lai(a), le) });
    for (const [a, b] of nam.flatMap(([a, b]) => gom(a, b))) ground.push({ kind: "gravel", z: 0, poly: hop(a, b, -le, -lai(a)) });
    for (const [a, b] of nam) ground.push({ kind: "grass", z: 0, poly: hop(a, b, -14, -le) }, { kind: "rice", z: 0, poly: hop(a, b, -60, -14) });
    ground.push(mat(hop(c.nua, L, -c.duong, c.duong)));
  }
  ground.push(...(c.them ?? []), mat(chuNhat(-c.nua, -c.mep, c.nua, c.mep), true));

  const objects: Obj[] = [];
  const yl = c.mep + 0.06;
  const day = (a: number, b: number, y: number) =>
    lanCanDoc(
      [
        [a, y],
        [b, y],
      ],
      2,
      (x) => zx(x),
    ).map((o) => ({ ...o, kieu: "cau_son", w: 0.2, h: 1.05 })); // kiểu cầu nông thôn thật: gờ đỏ trắng thấp, trụ trắng đầu đỏ, hai thanh ngang
  objects.push(...day(-c.nua, c.nua, yl), ...day(-c.nua, c.nua, -yl));
  for (const xt of [-c.kenh / 2, c.kenh / 2])
    objects.push({ kind: "pillar", shape: "box", x: xt, y: 0, l: 0.7, w: r2(c.mep * 1.7), h: r2(Math.max(0.3, zx(xt) - 0.8)), rot: 0 });
  for (const sy of [-1, 1])
    for (let x = -L + 6; x < L; x += 13) {
      if (Math.abs(x) < c.kenh + 7) continue;
      if (sy < 0 && c.trong && x > c.trong[0] - 5 && x < c.trong[1] + 5) continue;
      objects.push({ kind: "tree", shape: "box", x, y: sy * (le + 5), l: 3.6, w: 3.6, h: 5.5, rot: 0 });
    }
  Object.assign(sc, {
    ground,
    markings: [] as Vach[],
    objects,
    signs: [],
    labels: [],
    den: undefined,
    env: { time: "day", weather: "clear" },
    bounds: [-50, -14, 50, 14],
    terrain: { y0: -c.mep - 0.1, y1: c.mep + 0.1, profile, gam: [-c.kenh, c.kenh] },
  });
  return (x: number, y: number) => (Math.abs(y) <= c.mep + 0.1 ? zx(x) : 0);
}
type CaoDo = (x: number, y: number) => number;
const bienCauHep = (sc: SceneJson, x: number, y: number) =>
  sc.signs.push({ code: "W.212", x: -x, y: -y, facing: 0, label: "Cầu hẹp" }, { code: "W.212", x, y, facing: Math.PI, label: "Cầu hẹp" });

// ───────────────────────── tầm nhìn (đúng phép tính mảng tím của web) ─────────────────────────
export const tam = (x: Xe, t: number, k: XeCung) => diemXe(x, t, (k.sau + k.truoc) / 2);
/** Đỉnh dốc che đường ngắm (docChe – tamNhin.ts). */
function docChe(z: CaoDo, m: P, d: P) {
  const zm = z(...m) + MAT;
  const zt = z(...d) + CAO;
  const n = Math.max(6, Math.ceil(Math.hypot(d[0] - m[0], d[1] - m[1]) / 2));
  for (let k = 1; k < n; k++) {
    const s = k / n;
    if (z(m[0] + (d[0] - m[0]) * s, m[1] + (d[1] - m[1]) * s) > zm + (zt - zm) * s + 0.05) return true;
  }
  return false;
}
/** Vật che (tường, thân xe tải) cao hơn đầu người: bóng dài 40 m sau vật (bongChe – tamNhin.ts). */
export function vatChe(z: CaoDo, m: P, d: P, day: P[], dinh: number) {
  if (dinh < z(...m) + CAO) return false;
  const R = 40;
  const xa = day.map(([x, y]): P => {
    const r = Math.hypot(x - m[0], y - m[1]) || 1;
    const k = Math.max(R, r) / r;
    return [m[0] + (x - m[0]) * k, m[1] + (y - m[1]) * k];
  });
  return trongDaGiac(d, baoLoi([...day, ...xa]));
}

// ───────────────────────── tiện ích chung ─────────────────────────
export const phanh = (cd: (t: number, q: number, v: number, dt: number) => number, v0: number, tP: number, a: number, tDung = Infinity): CD =>
  tichPhan((t, q, v, dt) => (t >= tP ? Math.max(0, v - a * dt) : cd(t, q, v, dt)), v0, 80, tDung);
export const khongCham = (id: string, het: number, ban: Xe, ds: ((t: number) => P[])[]) => {
  for (let t = 0; t <= het; t += 0.05) if (ds.some((f) => chongLan(ban.than(t), f(t)))) throw new Error(`${id}: Nên làm chạm lúc ${r2(t)}`);
};
export const ketSai = (sc: SceneJson, tVa: number, ev: Su[], cham: P, vVa: number) => {
  const sai = sc.variants.wrong;
  sai.events = evSai([...ev, { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa }], tVa);
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };
};
export const ketDung = (sc: SceneJson, ev: Su[]) => {
  sc.variants.right.events = evSapXep(ev);
  sc.variants.right.outcome = { collision: false, impactKmh: 0, with_: null };
};
/** Người quan sát là Bạn; bài nói về đỉnh dốc / vật che phía trước nên không vẽ góc khuất thường của gương. */
export const banQuanSat = (sc: SceneJson) => {
  const TAT = ["goc_trai_sau", "goc_phai_sau"];
  Object.assign(sc, { observer: { actor: "p", targetH: CAO }, zonesOff: { wrong: TAT, right: TAT } });
};
export const dungHan = (cd: CD, tu: number) => r2(timLuc(tu, 80, (t) => cd.v(t) < 0.02));

// ───────────────────────── BM061 ─────────────────────────
/**
 * BM061 – cầu bê tông nông thôn qua kênh, mặt cầu 2,4 m chỉ đủ một làn, ai cũng chạy giữa cầu, đỉnh cao 2,2 m, dốc lớn nhất ≈ 19 %. Hai đầu cầu có chỗ tránh xe.
 * Đừng làm: hai xe máy cùng tăng tốc lên dốc giành qua trước → tới gần đỉnh mới thấy nhau.
 * Nên làm (Điều 17 khoản 2 điểm a; W.212): giảm tốc trước dốc, vào chỗ tránh sát phải, bấm còi, nhường xe đã lên cầu qua hết rồi mới lên, đi chậm.
 */
export function vaBM061(sc: SceneJson) {
  const N = 18;
  const pad = (x0: number, x1: number, y0: number, y1: number): Vung => ({ kind: "concrete", z: 0.01, poly: chuNhat(x0, y0, x1, y1) });
  const z = dungCau(sc, {
    H: 2.2,
    nua: N,
    rong: 1.2,
    mep: 1.2,
    duong: 2,
    kenh: 8,
    nen: "concrete",
    them: [pad(-42, -N - 1, -3.2, -2), pad(N + 1, 42, 2, 3.2)],
  });
  bienCauHep(sc, 46, 2.9);
  sc.labels!.push({ x: -31, y: -4.4, text: "Chỗ tránh xe" });
  const X0 = -72;
  const V = 7;
  const VT = 9;
  const vao = (y: number) => [{ thang: 40 }, ...doiLan(y, 30)];
  const dgS = duongTrucSau(X0, -1, 0, [...vao(1), { thang: 400 }]);
  // xe kia: từ phía đông, qua hết cầu thì về bên phải đường của mình
  const xh = 71;
  const dai = (d: { cung: number; goc: number }[]) => d.reduce((s, k) => s + 2 * k.cung * Math.sin(k.goc / 2) * Math.cos(k.goc / 2), 0);
  const dDoi = dai(doiLan(1, 30) as { cung: number; goc: number }[]);
  const dgH = duongTrucSau(xh, 1, TAY, [...vao(1), { thang: xh - 40 - dDoi + N + 0.6 }, ...doiLan(-1, 30), { thang: 400 }]);
  const tang = (x0: number) => (_t: number, q: number, v: number, dt: number) => (q < Math.abs(x0) - N - 8 ? V : huongToi(v, VT, 1.5, 3, dt));

  // Đừng làm
  const S0 = xe(dgS, tichPhan(tang(X0), V, 80), XM);
  const H0 = xe(dgH, tichPhan(tang(xh), V, 80), XM);
  const tThay = r2(timLuc(3, 40, (t) => !docChe(z, tam(S0, t, XM), tam(H0, t, XM)), 0.02));
  const cdS = (tD = Infinity) => phanh(tang(X0), V, tThay + PHAN_XA, 6, tD);
  const cdH = (tD = Infinity) => phanh(tang(xh), V, tThay + PHAN_XA, 6, tD);
  const S1 = xe(dgS, cdS(), XM);
  const H1 = xe(dgH, cdH(), XM);
  const tVa = r2(timLuc(tThay, 40, (t) => chongLan(S1.than(t), H1.than(t))) + 0.01);
  if (!(tVa > tThay)) throw new Error("BM061: không va chạm");
  const Ss = xe(dgS, cdS(tVa), XM);
  const vVa = kmh(cdS().v(tVa));
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(xe(dgH, cdH(tVa), XM), sai.duration) };
  sai.xiNhan = { p: [], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );

  // Nên làm: tấp vào chỗ tránh, dừng cách chân cầu ≈ 10 m
  const XD0 = -29.2; // trục sau lúc dừng
  const dTanh = dai(doiLan(-1.4, 15) as { cung: number; goc: number }[]);
  const doan = [{ thang: XD0 - 3 - dTanh - X0 }, ...doiLan(-1.4, 15), { thang: 3.4 }, ...doiLan(2.4, 10), { thang: 400 }];
  const dgD = duongTrucSau(X0, -1, 0, doan);
  const qD = XD0 - X0 + 0.15;
  const cdHd = tichPhan((_t, q, v, dt) => (q < xh - N - 8 ? V : huongToi(v, 6.5, 1, 1.5, dt)), V, 80);
  const Hd = xe(dgH, cdHd, XM);
  const tQua = timLuc(0, 60, (t) => diemXe(Hd, t, XM.sau)[0] < XD0 - 2);
  const tDi = r2(tQua + 0.6);
  const T_GIAM = 2;
  const cdD = tichPhan(
    (t, q, v, dt) => (t < T_GIAM ? V : t < tDi ? Math.min(huongToi(v, 5, 1, 1.2, dt), kipDung(q, qD, 1.3)) : huongToi(v, 5, 1.2, 2, dt)),
    V,
    80,
  );
  const D = xe(dgD, cdD, XM);
  const tDung = dungHan(cdD, T_GIAM);
  if (tDung > tQua) throw new Error("BM061: Nên làm chưa dừng đã gặp xe kia");
  const tSeen = r2(timLuc(3, 60, (t) => !docChe(z, tam(D, t, XM), tam(Hd, t, XM)), 0.02));
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 80, (t) => D.truc(t).x > N + 3));
  khongCham("BM061", dung.duration, D, [Hd.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Hd, dung.duration) };
  dung.xiNhan = {
    p: [
      [r2(T_GIAM + 0.4), tDung, -1],
      [r2(tDi - 1), r2(tDi + 3), 1],
    ],
    h: [],
  };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy từ bên kia cầu", color: "#e8590c" },
  ];
  ketDung(sc, [
    { t: T_GIAM, type: "giam_toc", by: "p" },
    { t: r2(T_GIAM + 0.4), type: "xi_nhan", by: "p", huong: -1 },
    { t: r2(tDung - 1.5), type: "coi", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tDi - 1), type: "xi_nhan", by: "p", huong: 1 },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Cầu nhỏ chỉ đủ một làn nên ai cũng chạy giữa cầu. Bạn tăng ga lên dốc để qua trước, người đi xe máy bên kia cũng làm y như vậy. Dốc cầu che nên hai người không biết có nhau. Lên gần tới đỉnh mới thấy thì chỉ còn chừng một giây, lan can hai bên, không kịp tránh nhau.";
  dung.story =
    "Thấy biển cầu hẹp, bạn giảm tốc từ xa, tấp vào chỗ tránh trước chân cầu, bấm còi và nhìn lên đỉnh cầu. Có xe đã lên cầu trước, bạn chờ xe đó qua hẳn. Mặt cầu trống bạn mới lên, đi chậm qua đỉnh dốc.";
  sc.conflict = { x: r2(cham[0]), y: 0, note: "Đỉnh cầu che hai xe đang lên dốc từ hai phía, mặt cầu chỉ đủ một làn, hai xe đều chạy giữa cầu." };
  khungTheoBan(sc);
  return { tThay, tVa, vVa, tDung, tSeen, tQua, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM062 ─────────────────────────
/**
 * BM062 – cầu một làn, phần xe chạy 4 m, hai bên là lan can. Ô tô con đi giữa cầu, tới cuối cầu thì lái dần về bên phải đường của mình.
 * Đừng làm: Bạn luồn vào khe bên phải ô tô, nằm trong vùng mù gương phải → ô tô về bên phải, Bạn bị ép vào lan can.
 * Nên làm (Điều 14 khoản 6 điểm b; W.212): dừng ở đầu cầu, ô tô qua hẳn rồi mới lên.
 */
export function vaBM062(sc: SceneJson) {
  const N = 22;
  dungCau(sc, { H: 1.4, nua: N, rong: 2, mep: 2, duong: 2.8, kenh: 9, nen: "concrete" });
  bienCauHep(sc, 32, 3.7);
  const VO = 5;
  const XO = -44;
  const XRA = 6; // ô tô bắt đầu về bên phải
  const vaoO = doiLan(1.3, 40);
  const dVao = 2 * 40 * Math.sin((vaoO[0] as { goc: number }).goc);
  const dgO = duongTrucSau(XO, -1.3, 0, [
    { thang: 5 },
    ...vaoO,
    { thang: XRA - XO - 5 - dVao },
    ...doiLan(-0.8, 60),
    { thang: 6 },
    ...doiLan(-0.5, 40),
    { thang: 400 },
  ]);
  const cdO = tichPhan(() => VO, VO, 80);
  const O = xe(dgO, cdO, OTO);
  const VM = 7.2;
  const Y = -1.52;

  // Đừng làm: tìm chỗ xuất phát để lúc chạm, Bạn ở ngang hông sau bên phải ô tô
  const cdS = (tD = Infinity) => tichPhan(() => VM, VM, 80, tD);
  let tot: { x: number; tVa: number; lech: number } | null = null;
  for (let x = -100; x < -46; x += 0.25) {
    const S = xe(duongTrucSau(x, Y, 0, [{ thang: 400 }]), cdS(), XM);
    const tVa = timLuc(0, 25, (t) => chongLan(S.than(t), O.than(t)), 0.02);
    if (tVa < 0 || S.truc(tVa).x > N - 2) continue;
    const lech = Math.abs(tam(S, tVa, XM)[0] - (tam(O, tVa, OTO)[0] - 1.1));
    if (!tot || lech < tot.lech) tot = { x, tVa, lech };
  }
  if (!tot) throw new Error("BM062: không va chạm");
  const X0 = tot.x;
  const tVa = r2(tot.tVa + 0.04);
  const dgS = duongTrucSau(X0, Y, 0, [{ thang: 400 }]);
  const Ss = xe(dgS, cdS(tVa), XM);
  const cham = diemXe(Ss, tVa, 1, XM.nua);
  const vVa = kmh(VM);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  // tài xế nghe tiếng va mới phanh
  const cdOs = tichPhan((t, _q, v, dt) => (t >= tVa ? Math.max(0, v - 40 * dt) : VO), VO, 80);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(xe(dgO, cdOs, OTO), sai.duration) };
  sai.xiNhan = { p: [], h: [] };
  ketSai(sc, tVa, [{ t: 0.5, type: "seen", by: "p", target: "h" }], cham, vVa);

  // Nên làm
  const XDUNG = -N - 6; // mũi xe dừng trước chân cầu
  const qD = XDUNG - XM.truoc - X0;
  const tQua = timLuc(0, 60, (t) => diemXe(O, t, OTO.sau)[0] > N + 1);
  const tDi = r2(tQua + 0.5);
  const VQ = 5.5;
  const dgD = duongTrucSau(X0, Y, 0, [{ thang: qD + 1 }, ...doiLan(0.7, 20), { thang: 400 }]);
  const cdD = tichPhan(
    (t, q, v, dt) => (t < 1.5 ? VM : t < tDi ? Math.min(huongToi(v, 5, 1, 1, dt), kipDung(q, qD, 1.5)) : huongToi(v, VQ, 1.2, 2, dt)),
    VM,
    80,
  );
  const D = xe(dgD, cdD, XM);
  const tDung = dungHan(cdD, 1.5);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 80, (t) => D.truc(t).x > 8));
  khongCham("BM062", dung.duration, D, [O.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(O, dung.duration) };
  dung.xiNhan = { p: [], h: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô đang qua cầu", color: "#1c7ed6" },
  ];
  ketDung(sc, [
    { t: 0.5, type: "seen", by: "p", target: "h" },
    { t: 1.5, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  // vùng đỏ: vùng mù của ô tô – chỗ Bạn chen vào
  const TAT = ["sau_thap", "truoc_thap"];
  Object.assign(sc, { observer: { actor: "h", targetH: 1.1 }, zonesOff: { wrong: TAT, right: TAT } });
  sai.story =
    "Ô tô đang đi giữa cầu hẹp, bạn thấy bên phải còn một khe nhỏ nên luồn lên. Lúc này bạn ở trong điểm mù gương phải của ô tô. Gần hết cầu, tài xế lái dần về bên phải đường mà không biết có bạn. Bạn bị ép vào lan can, không còn chỗ thoát.";
  dung.story =
    "Cầu chỉ đủ một ô tô, bạn giảm tốc và dừng ở đầu cầu. Ô tô qua hết cầu, mặt cầu trống, bạn mới lên và đi giữa phần đường. Chờ vài giây thì không ai bị ép vào lan can.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Khe giữa hông phải ô tô và lan can: Bạn nằm trong điểm mù gương phải, không có đường tránh." };
  khungTheoBan(sc);
  return { X0, tVa, xVa: cham[0], lech: tot.lech, tDung, tQua, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM063 ─────────────────────────
/**
 * BM063 – cầu hai làn; mố cầu và bụi cây sát taluy che đường nhỏ rộng 4 m nằm ngay chân cầu. Xe đạp từ đường nhỏ đi ra.
 * Đừng làm: đổ dốc nhanh, ôm cua rộng rẽ phải vào đường nhỏ → lấn sang phần đường của xe đạp.
 * Nên làm (Điều 12 khoản 3 điểm d; Điều 15 khoản 2, 3): giảm tốc từ trên cầu, xi nhan phải, nhìn qua mố cầu, nhường xe đạp ra rồi mới rẽ chậm.
 */
export function vaBM063(sc: SceneJson) {
  const N = 26;
  const XN = 32; // tim đường nhỏ
  const RN = 2; // nửa bề rộng đường nhỏ
  const YM = 3.5;
  const rc = 2;
  // miệng đường nhỏ loe tròn bán kính 2 m ở hai góc
  const mieng: P[] = [
    [XN - RN - rc, -YM],
    ...cungTron(XN - RN - rc, -YM - rc, rc, BAC, 0),
    [XN - RN, -60],
    [XN + RN, -60],
    ...cungTron(XN + RN + rc, -YM - rc, rc, Math.PI, BAC),
    [XN + RN + rc, -YM],
  ];
  const cfg: Cau = {
    H: 1.8,
    nua: N,
    rong: 3.5,
    mep: 3.9,
    duong: YM,
    kenh: 10,
    nen: "asphalt",
    trong: [XN - RN - rc - 0.5, XN + RN + rc + 0.5],
    them: [
      { kind: "gravel", z: 0, poly: chuNhat(XN - RN - rc - 0.5, -60, XN + RN + rc + 0.5, -YM) },
      { kind: "concrete", z: 0.01, poly: mieng },
    ],
  };
  const z = dungCau(sc, cfg);
  const s = sc as unknown as { markings: Vach[]; objects: Obj[] };
  s.markings.push(
    ...doanX(0, [[-40, 40]], "solid", "yellow"),
    ...doanX(
      0,
      [
        [-L, -40],
        [40, L],
      ],
      "dashed",
      "yellow",
    ),
  );
  // vật che: mố cầu (bệ gắn bảng tên cuối lan can, cao 1,5 m, dày 0,22 m) và bụi cây rậm mọc sát taluy – lan can thưa thì nhìn xuyên qua được
  const che: { day: P[]; dinh: number }[] = [];
  const vatChan = (o: Obj & { x: number; y: number; l: number; w: number; h: number }) => {
    s.objects.push({ shape: "box", rot: 0, ...o });
    che.push({ day: thanXe(o.x, o.y, 0, -o.l / 2, o.l / 2, o.w / 2), dinh: o.h });
  };
  const XT = XN - RN - rc;
  vatChan({ kind: "wall", kieu: "mo_cau", x: XT - 1, y: -4.05, l: 2, w: 0.22, h: 1.5, label: "Mố cầu" });
  for (const [x, y, h] of [
    [14.8, -6.8, 3.4],
    [17.8, -6.8, 3.3],
    [20.7, -6.8, 3.1],
    [23.5, -6.8, 2.9],
    [26, -6.8, 2.5],
    // hàng cây bụi ven bờ kênh
    [15.2, -9.8, 3.6],
    [15, -12.8, 3.7],
    [15.3, -15.8, 3.5],
    [15, -18.8, 3.6],
  ])
    vatChan({ kind: "bush", kieu: "bui_ram", x, y, l: 3.1, w: 3.1, h });
  sc.signs.push(
    { code: "W.207b", x: -36, y: -4.6, facing: 0, label: "Giao nhau với đường nhánh" },
    { code: "W.208", x: XN + RN + 0.9, y: -9.5, facing: BAC, label: "Giao nhau với đường ưu tiên" },
  );
  const khuat = (m: P, d: P) => docChe(z, m, d) || che.some((w) => vatChe(z, m, d, w.day, w.dinh));

  const X0 = -48;
  const YP = -1.75;
  // Đừng làm: đổ dốc 40 km/h, tới sát chân cầu mới rà phanh rồi ôm cua rộng
  const RS = 6.6;
  const xs = XN + 0.55 - RS;
  const dgS = duongTrucSau(X0, YP, 0, [{ thang: xs - X0 }, { cung: RS, goc: BAC, phai: true }, { thang: 60 }]);
  const VS = 10.5;
  const VR = 5.6;
  const A_CUA = 4; // đang nghiêng xe trong cua nên phanh được ít hơn đường thẳng
  const chayS = (_t: number, q: number, v: number, dt: number) =>
    q < xs - X0 ? Math.min(v, Math.sqrt(VR * VR + 2 * 4 * Math.max(0, xs - X0 - q))) : huongToi(v, VR, 1, 4, dt);
  const VB = 3.3;
  const XB = XN + 0.95;
  const R_B = 3.2;
  const dgB = (y0: number) => duongTrucSau(XB, y0, BAC, [{ thang: -2.75 - R_B - y0 }, { cung: R_B, goc: BAC, phai: true }, { thang: 200 }]);
  const cdB = (tP = Infinity, tD = Infinity) => phanh(() => VB, VB, tP, 4, tD);
  const S0 = xe(dgS, tichPhan(chayS, VS, 80), XM);
  let tot: { y0: number; tThay: number; tVa: number; v: number; diem: number } | null = null;
  for (let y0 = -45; y0 < -8; y0 += 0.1) {
    const B0 = xe(dgB(y0), cdB(), XD);
    const tThay = timLuc(
      0,
      20,
      (t) => Math.hypot(tam(S0, t, XM)[0] - tam(B0, t, XD)[0], tam(S0, t, XM)[1] - tam(B0, t, XD)[1]) < 40 && !khuat(tam(S0, t, XM), tam(B0, t, XD)),
      0.02,
    );
    // chỉ thấy một lần (không lấp ló rồi khuất lại), lúc đã ở chân cầu
    if (tThay < 0 || S0.truc(tThay).x < 12) continue;
    let lo = false;
    for (let t = tThay; t < tThay + 1.5; t += 0.05) if (khuat(tam(S0, t, XM), tam(B0, t, XD))) lo = true;
    if (lo) continue;
    const cd = phanh(chayS, VS, tThay + PHAN_XA, A_CUA);
    const S = xe(dgS, cd, XM);
    const B = xe(dgB(y0), cdB(tThay + PHAN_XA), XD);
    const tVa = timLuc(tThay, 20, (t) => chongLan(S.than(t), B.than(t)));
    if (tVa < 0 || tVa - tThay < 0.4 || tVa - tThay > 1.7) continue;
    if (tam(B, tVa, XD)[1] > -4.5) continue; // chạm trong miệng đường nhỏ
    const v = cd.v(tVa);
    if (!tot || v > tot.v) tot = { y0, tThay, tVa, v, diem: v };
  }
  if (!tot) throw new Error("BM063: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const cdS = (tD = Infinity) => phanh(chayS, VS, tThay + PHAN_XA, A_CUA, tD);
  const Ss = xe(dgS, cdS(tVa), XM);
  const vVa = kmh(cdS().v(tVa));
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(xe(dgB(tot.y0), cdB(tThay + PHAN_XA, tVa), XD), sai.duration) };
  const tXN = r2(timLuc(0, 20, (t) => S0.truc(t).x > xs - 7));
  sai.xiNhan = { p: [[tXN, tVa, -1]], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: tXN, type: "xi_nhan", by: "p", huong: -1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: giảm từ đỉnh cầu, rà tới mố cầu, dừng nhường xe đạp ra, rồi rẽ hẹp sát phải
  const RD = 4.2;
  const xd = XN - 1 - RD;
  const dgD = duongTrucSau(X0, YP, 0, [{ thang: xd - X0 }, { cung: RD, goc: BAC, phai: true }, { thang: 60 }]);
  const qD = xd - 1.4 - X0;
  const chayD = (tDi: number) => (t: number, q: number, v: number, dt: number) =>
    t < tDi ? Math.min(huongToi(v, X0 + q < -6 ? VS : 4.5, 1, 1.9, dt), kipDung(q, qD, 1.3)) : huongToi(v, 2.8, 1, 2, dt);
  const N0 = xe(dgD, tichPhan(chayD(Infinity), VS, 80), XM);
  const cdN = tichPhan(chayD(Infinity), VS, 80);
  const tDung = dungHan(cdN, 3);
  // xe đạp ra tới miệng đường nhỏ khi Bạn vừa tới mố cầu
  let y0D = NaN;
  for (let y = -60; y < -8; y += 0.1) {
    const B = xe(dgB(y), cdB(), XD);
    if (tam(B, tDung, XD)[1] > -7.6) {
      y0D = r2(y);
      break;
    }
  }
  const Bd = xe(dgB(y0D), cdB(), XD);
  // mốc nhìn thấy: lần cuối xe đạp ra khỏi vùng mố cầu / bụi cây / dốc che, trong bán kính 40 m
  const anD = (t: number) =>
    Math.hypot(tam(N0, t, XM)[0] - tam(Bd, t, XD)[0], tam(N0, t, XM)[1] - tam(Bd, t, XD)[1]) > 40 || khuat(tam(N0, t, XM), tam(Bd, t, XD));
  let tSeen = tDung + 3;
  while (tSeen > 0 && !anD(tSeen)) tSeen -= 0.02;
  tSeen = r2(tSeen + 0.02);
  let som = 0; // số giây thấy sớm lúc còn trên đỉnh cầu
  for (let t = 0; t < tSeen; t += 0.1) if (!anD(t)) som += 0.1;
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Bd, t, XD.sau)[0] > XN + 6) + 0.3);
  const D = xe(dgD, tichPhan(chayD(tDi), VS, 80), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 60, (t) => D.truc(t).y < -15));
  khongCham("BM063", dung.duration, D, [Bd.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Bd, dung.duration) };
  const tGiam = r2(timLuc(0, 30, (t) => N0.truc(t).x > -6));
  const tXNd = r2(timLuc(0, 40, (t) => N0.truc(t).x > 8));
  dung.xiNhan = { p: [[tXNd, r2(timLuc(tDi, 60, (t) => D.truc(t).h < -1.5)), -1]], h: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_dap", role: "hazard", label: "Xe đạp từ đường nhỏ" },
  ];
  ketDung(sc, [
    { t: tGiam, type: "giam_toc", by: "p" },
    { t: tXNd, type: "xi_nhan", by: "p", huong: -1 },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn thả dốc cầu nhanh, tới sát chân cầu mới xi nhan rồi ôm cua vào đường nhỏ. Mố cầu và bụi cây rậm che đường nhỏ nên bạn không biết có xe đạp đang đi ra. Cua rộng làm bạn lấn sang phần đường của xe đạp, thấy nhau thì đã ở ngay trước mặt.";
  dung.story =
    "Từ trên cầu bạn đã giảm tốc và bật xi nhan phải. Tới chân cầu, bạn đi thật chậm, nhìn qua mố cầu thì thấy xe đạp, dừng nhường cho xe đạp ra hẳn. Đường trống, bạn rẽ chậm, đi sát bên phải.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Mố cầu và bụi cây che miệng đường nhỏ sát chân cầu." };
  khungTheoBan(sc);
  const b = (sc as unknown as { bounds: number[] }).bounds;
  b[1] = Math.min(b[1], Math.floor(Math.min(tot.y0, y0D) - 3));
  return { ...tot, xThay: S0.truc(tThay).x, vVa, tDung, tSeen, som: r2(som), tDi, y0D, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM064 ─────────────────────────
/**
 * BM064 – cầu hẹp phần xe chạy 4,5 m, không vỉa hè. Bạn đi sau xe tải nhỏ chở hàng cao; phía trước xe tải có người đi xe đạp ngược chiều.
 * Đừng làm: bám đuôi 3,5 m (thùng hàng che gần hết mặt cầu) rồi lách trái vượt trên cầu → gặp xe đạp.
 * Nên làm (Điều 12 khoản 1; Điều 14 khoản 3, khoản 6 điểm b): giãn khoảng cách nên nhìn được hai bên xe tải, không vượt trên cầu.
 */
export function vaBM064(sc: SceneJson) {
  const N = 30;
  const z = dungCau(sc, { H: 1.4, nua: N, rong: 2.25, mep: 2.25, duong: 3, kenh: 12, nen: "concrete" });
  bienCauHep(sc, 40, 3.9);
  const VT = 5;
  const YL = -1.1;
  const X0 = -52;
  const XT = X0 + XM.truoc + 3.5 - TAI_NHO.sau;
  const T = xe(
    duongTrucSau(XT, YL, 0, [{ thang: 400 }]),
    tichPhan(() => VT, VT, 80),
    TAI_NHO,
  );
  const khuat = (m: P, d: P, t: number) => docChe(z, m, d) || vatChe(z, m, d, T.than(t), z(...tam(T, t, TAI_NHO)) + 2.6);
  const YB = 1.25;
  const VB = 3.6;
  const dgB = (x: number) => duongTrucSau(x, YB, TAY, [{ thang: 400 }]);
  const cdB = (tP = Infinity, tD = Infinity) => phanh(() => VB, VB, tP, 4, tD);

  // Đừng làm
  const XLACH = -16;
  const dgS = duongTrucSau(X0, YL, 0, [{ thang: XLACH - X0 }, ...doiLan(1.9, 14), { thang: 400 }]);
  const chayS = (_t: number, q: number, v: number, dt: number) => (q < XLACH - X0 ? VT : huongToi(v, 9, 3, 3, dt));
  const S0 = xe(dgS, tichPhan(chayS, VT, 80), XM);
  const tLach = r2(timLuc(0, 40, (t) => S0.truc(t).x >= XLACH));
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = 5; x < 90; x += 0.2) {
    const B0 = xe(dgB(x), cdB(), XD);
    if (timLuc(0, tLach + 0.2, (t) => !khuat(tam(S0, t, XM), tam(B0, t, XD), t) && tam(B0, t, XD)[0] - tam(S0, t, XM)[0] < 40, 0.05) >= 0) continue;
    const tThay = timLuc(tLach, 40, (t) => !khuat(tam(S0, t, XM), tam(B0, t, XD), t), 0.02);
    if (tThay < 0) continue;
    const cd = phanh(chayS, VT, tThay + PHAN_XA, 6);
    const S = xe(dgS, cd, XM);
    const B = xe(dgB(x), cdB(tThay + PHAN_XA), XD);
    const tVa = timLuc(tThay, 40, (t) => chongLan(S.than(t), B.than(t)));
    if (tVa < 0 || timLuc(0, tVa, (t) => chongLan(S.than(t), T.than(t)) || chongLan(B.than(t), T.than(t))) >= 0) continue;
    const v = cd.v(tVa);
    if (tVa - tThay < 0.4 || S.truc(tVa).x > 14) continue;
    if (!tot || v > tot.v) tot = { x, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM064: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const cdS = phanh(chayS, VT, tThay + PHAN_XA, 6, tVa);
  const Ss = xe(dgS, cdS, XM);
  const vVa = kmh(tot.v);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), t: vet(T, sai.duration), h: vet(xe(dgB(tot.x), cdB(tThay + PHAN_XA, tVa), XD), sai.duration) };
  sai.xiNhan = { p: [[r2(tLach - 0.8), tVa, 1]], t: [], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: r2(tLach - 0.8), type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm: thả chậm cho khoảng cách ra ≈ 14 m rồi đi bằng tốc độ xe tải
  const GAP = 14;
  const cdD = tichPhan(
    (t, q, v, dt) => {
      const gap = XT + VT * t + TAI_NHO.sau - (X0 + q + XM.truoc);
      return t < 0.8 ? VT : huongToi(v, gap < GAP - 1.2 ? 3 : VT, 0.9, 1, dt);
    },
    VT,
    80,
  );
  const D = xe(duongTrucSau(X0, YL, 0, [{ thang: 400 }]), cdD, XM);
  const Bd = xe(dgB(tot.x), cdB(), XD);
  const tSeen = r2(
    timLuc(
      0,
      60,
      (t) => Math.hypot(tam(D, t, XM)[0] - tam(Bd, t, XD)[0], tam(D, t, XM)[1] - tam(Bd, t, XD)[1]) < 40 && !khuat(tam(D, t, XM), tam(Bd, t, XD), t),
      0.02,
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(0, 60, (t) => D.truc(t).x > 18));
  khongCham("BM064", dung.duration, D, [Bd.than, T.than]);
  dung.tracks = { p: vet(D, dung.duration), t: vet(T, dung.duration), h: vet(Bd, dung.duration) };
  dung.xiNhan = { p: [], t: [], h: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "t", type: "xe_tai_nho", role: "traffic", label: "Xe tải chở hàng cao", color: "#5c940d" },
    { id: "h", type: "xe_dap", role: "hazard", label: "Người đi xe đạp ngược chiều" },
  ];
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: r2(timLuc(2, 60, (t) => XT + VT * t + TAI_NHO.sau - (X0 + cdD.q(t) + XM.truoc) > GAP - 1.2)), type: "giu_khoang_cach", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn bám sát đuôi xe tải chở hàng cao, trước mắt chỉ thấy thùng xe. Sốt ruột vì xe tải chạy chậm, bạn lách sang trái để vượt ngay trên cầu hẹp. Người đi xe đạp ngược chiều bị thùng hàng che nãy giờ hiện ra ngay trước mặt, hai bên là xe tải và lan can.";
  dung.story =
    "Bạn giảm tốc, giữ khoảng cách khoảng 14 m với xe tải. Nhờ lùi xa ra, bạn nhìn được mặt cầu bên cạnh xe tải và thấy người đi xe đạp từ sớm. Bạn không vượt trên cầu hẹp, đi chậm sau xe tải, qua hết cầu và nhìn rõ phía trước rồi mới tính chuyện vượt.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thùng hàng cao che người đi xe đạp ngược chiều trên cầu hẹp." };
  khungTheoBan(sc);
  return { ...tot, tLach, vVa, tSeen, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM065 ─────────────────────────
/**
 * BM065 – cầu bê tông hai chiều dốc, đỉnh cao 3 m, vạch tim liền. Xe máy chết máy đứng sát lan can bên phải, ngay sau đỉnh cầu, chưa có cảnh báo.
 * Đừng làm: lên dốc gần 50 km/h, qua đỉnh mới thấy → phanh không kịp.
 * Nên làm (Điều 12 khoản 2, 3; Điều 17 khoản 2 điểm c): qua đỉnh chậm, thấy xe hỏng thì dừng, nhường xe ngược chiều rồi mới đi vòng, không đè vạch liền.
 */
export function vaBM065(sc: SceneJson) {
  const N = 24;
  const z = dungCau(sc, { H: 3, nua: N, rong: 2.6, mep: 2.6, duong: 3, kenh: 10, nen: "asphalt" });
  (sc as unknown as { markings: Vach[] }).markings.push(
    ...doanX(0, [[-40, 40]], "solid", "yellow"),
    ...doanX(
      0,
      [
        [-L, -40],
        [40, L],
      ],
      "dashed",
      "yellow",
    ),
  );
  const XH = 9;
  const YH = -2.1;
  const O = dungYen(XH, YH, XM);
  const X0 = -66;
  const YP = -1.6;
  const V = 13.5;
  const dgS = duongTrucSau(X0, YP, 0, [{ thang: 400 }]);
  const S0 = xe(
    dgS,
    tichPhan(() => V, V, 80),
    XM,
  );
  const thay = (x: Xe) => r2(timLuc(0, 60, (t) => !docChe(z, tam(x, t, XM), tam(O, 0, XM)) && tam(O, 0, XM)[0] - tam(x, t, XM)[0] < 40, 0.02));
  const tThay = thay(S0);
  const cdS = (tD = Infinity) => phanh(() => V, V, tThay + PHAN_XA, 5, tD); // đang xuống dốc nên phanh yếu hơn đường bằng
  const S1 = xe(dgS, cdS(), XM);
  const tVa = r2(timLuc(tThay, 40, (t) => chongLan(S1.than(t), O.than(t))) + 0.02);
  if (!(tVa > tThay)) throw new Error("BM065: không va chạm");
  const vVa = kmh(cdS().v(tVa));
  const Ss = xe(dgS, cdS(tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);
  const VC = 6;
  const C = (x: number) =>
    xe(
      duongTrucSau(x, 1.4, TAY, [{ thang: 500 }]),
      tichPhan(() => VC, VC, 80),
      XM,
    );
  const nguoi = (het: number) => dungYen(XH + 4.6, -2.25, { sau: -0.25, truoc: 0.25, nua: 0.25 }).vet(het);

  // Nên làm
  const qD = XH + XM.sau - 5 - XM.truoc - X0;
  const VD = 5;
  const cdN = tichPhan((t, q, v, dt) => (t < 0.8 ? V : Math.min(huongToi(v, VD, 1, 2.2, dt), kipDung(q, qD, 2))), V, 80);
  const Nn = xe(dgS, cdN, XM);
  const tSeen = thay(Nn);
  const tDung = dungHan(cdN, 2);
  // xe ngược chiều ngang chỗ Bạn chờ sau khi Bạn dừng 2,5 s
  const xC = X0 + qD + VC * (tDung + 2.5);
  const Cx = C(xC);
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Cx, t, XM.sau)[0] < X0 + qD - 2) + 0.5);
  const cdD = tichPhan((t, q, v, dt) => (t < 0.8 ? V : t < tDi ? Math.min(huongToi(v, VD, 1, 2.2, dt), kipDung(q, qD, 2)) : huongToi(v, 3, 1, 2, dt)), V, 80);
  const D = xe(duongTrucSau(X0, YP, 0, [{ thang: qD + 0.2 }, ...doiLan(0.8, 7), { thang: 7.5 }, ...doiLan(-0.75, 10), { thang: 400 }]), cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 60, (t) => D.truc(t).x > N - 2));
  const Ng = thanXe(XH + 4.6, -2.25, 0, -0.25, 0.25, 0.25);
  khongCham("BM065", dung.duration, D, [O.than, Cx.than, () => Ng]);
  for (let t = 0; t < dung.duration; t += 0.1) if (Math.max(...D.than(t).map((p) => p[1])) > -0.1) throw new Error("BM065: đè vạch liền lúc " + r2(t));
  dung.tracks = { p: vet(D, dung.duration), h: vet(O, dung.duration), c: vet(Cx, dung.duration), n: nguoi(dung.duration) };
  const tVe = r2(timLuc(tDi, 60, (t) => D.truc(t).x > XH + 5));
  dung.xiNhan = {
    p: [
      [r2(tDi - 1.5), r2(tDi + 2.5), 1],
      [r2(tVe - 0.5), r2(tVe + 1.5), -1],
    ],
    c: [],
    h: [],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(O, sai.duration), c: vet(Cx, sai.duration), n: nguoi(sai.duration) };
  sai.xiNhan = { p: [], c: [], h: [] };
  if (diemXe(Cx, sai.duration, XM.truoc)[0] < cham[0] + 12) throw new Error("BM065: xe ngược chiều tới quá sớm ở Đừng làm");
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
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy bị hỏng", color: "#868e96", khongNguoi: true },
    { id: "n", type: "nguoi_di_bo", role: "obstacle", label: "Chủ xe" },
    { id: "c", type: "xe_may", role: "traffic", label: "Xe máy ngược chiều", color: "#e8590c" },
  ];
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: r2(tDi - 1.5), type: "xi_nhan", by: "p", huong: 1 },
    { t: tDi, type: "go", by: "p" },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn lên dốc cầu gần 50 km/h. Ngay bên kia đỉnh cầu có xe máy bị hỏng, chủ xe chưa kịp đặt gì để cảnh báo. Đỉnh dốc che kín nên khi bạn thấy xe hỏng thì khoảng trống không còn đủ để dừng.";
  dung.story =
    "Không nhìn được bên kia đỉnh cầu, bạn giảm tốc từ chân dốc, qua đỉnh ở mức dừng kịp. Thấy xe hỏng, bạn dừng lại, nhường xe máy ngược chiều đi qua, xi nhan trái rồi đi vòng chậm mà không đè vạch liền. Xe hỏng phải dừng trên cầu thì bật đèn khẩn cấp hoặc đặt cảnh báo phía sau xe.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe hỏng đứng ngay sau đỉnh cầu, dốc cầu che khỏi mắt người đang lên từ phía kia." };
  khungTheoBan(sc);
  return { tThay, tVa, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}
