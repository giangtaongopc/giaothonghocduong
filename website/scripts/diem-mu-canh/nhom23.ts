// Bản vá nhóm 23 "Vòng xuyến" (29/12/2026): dựng lại BM111, BM113, BM114 theo lời kể ngân hàng (ngân hàng không có BM110, BM112).
// Vòng xuyến 4 nhánh, xe chạy ngược chiều kim đồng hồ quanh đảo (đường Việt Nam đi bên phải); mỗi nhánh là đường đôi có dải phân cách, mỗi chiều
// một làn 3,5 m + một làn 3 m; vành xe chạy 9 m chia hai làn; bó vỉa góc bo tròn. Mỗi lối vào có biển R.303 "Nơi giao nhau chạy theo vòng xuyến".
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM111, BM113: Điều 22 khoản 3 (có báo hiệu vòng xuyến: nhường xe đến từ bên trái);
//  – BM114: Điều 13 khoản 2 (chuyển làn: có tín hiệu báo trước, quan sát), Điều 15 khoản 2 (chuyển hướng: quan sát, giảm tốc, có tín hiệu, chuyển dần sang làn gần nhất).
// Bán kính, bề rộng làn, tốc độ, gia tốc, chiều cao cây là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, duongTrucSau, r2, tron4, type Doan, type SceneJson } from "./chung.ts";
import { chuNhat, dayNha, doanX, doanY, he, kmh, nhua, timLuc, vach, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { BAC, diemXe, evSai, huongToi, kipDung, matXeMay, NAM, OTO, PHAN_XA, TAY, tichPhan, vet, xe, XM, type CD, type Xe } from "./nhom5.ts";
import { banQuanSat, ketDung, ketSai, khongCham, tam } from "./nhom13.ts";
import { lucThay, TAI, type Che, type Obj } from "./nhom16.ts";

const DONG = 0;
const DAI = 200; // chiều dài nhánh dựng sẵn (tính từ tâm)
const PC = 1; // nửa bề rộng dải phân cách của nhánh
const NHANH = 7.5; // nửa bề rộng mặt đường của nhánh
const OFF_OTO = PC + 1.75; // giữa làn ô tô của nhánh (lệch phải so với tim nhánh)
const OFF_XM = 6; // giữa làn xe máy của nhánh
const VE = 4; // bề rộng vỉa hè

const xoay = ([x, y]: P, g: number): P => [r2(x * Math.cos(g) - y * Math.sin(g)), r2(x * Math.sin(g) + y * Math.cos(g))];
const BON = [0, BAC, TAY, -BAC];

/**
 * Đường đi qua vòng xuyến của trục sau: vào từ nhánh ở góc `vao`, chạy ngược chiều kim đồng hồ ở bán kính `R`, ra ở nhánh `ra` (góc nhìn từ tâm).
 * Vào và ra đều là cung rẽ phải tiếp xúc với vòng tròn. `lui` = điểm xuất phát cách tâm bao nhiêu m. `giua` thay đoạn chạy vòng (đổi làn trong vòng).
 */
function tuyen(o: { vao: number; ra: number; offV: number; offR: number; R: number; r1?: number; r2?: number; lui: number; R2?: number; doi?: number }) {
  const [a, b] = [o.r1 ?? 13, o.r2 ?? 13];
  const Rc = o.R2 ?? o.R;
  const xT = (R: number, off: number, r: number) => Math.sqrt((R + r) ** 2 - (off + r) ** 2);
  const g1 = Math.acos((o.offV + a) / (o.R + a)); // góc rẽ phải lúc vào
  const g2 = Math.acos((o.offR + b) / (Rc + b));
  let quay = o.ra - o.vao;
  while (quay <= 0.01) quay += 2 * Math.PI;
  const vong = quay - (Math.PI / 2 - g1) - (Math.PI / 2 - g2);
  const y0 = xT(o.R, o.offV, a);
  const doan: Doan[] = [{ thang: o.lui - y0 }, { cung: a, goc: g1, phai: true }];
  if (o.R2 === undefined) doan.push({ cung: o.R, goc: vong });
  else {
    // dời từ vòng trong ra vòng ngoài: đi thẳng theo tiếp tuyến rồi ôm cung nhỏ hơn, tiếp xúc trong với vòng ngoài
    const p = 12;
    const L = Math.sqrt((Rc - o.R) * (Rc + o.R - 2 * p));
    const g = Math.atan2(L, o.R - p);
    const con = vong - o.doi! - g;
    if (con < 0) throw new Error("nhóm 23: hết chỗ đổi làn trong vòng " + r2(con));
    doan.push({ cung: o.R, goc: o.doi! }, { thang: L }, { cung: p, goc: g }, { cung: Rc, goc: con });
  }
  doan.push({ cung: b, goc: g2, phai: true }, { thang: 300 });
  const [x, y] = xoay([o.offV, -o.lui], o.vao + BAC);
  const dg = duongTrucSau(x, y, o.vao + Math.PI, doan);
  // quãng đường tới lúc vào vòng, tới lúc rời vòng
  const qVao = o.lui - y0 + a * g1;
  return { dg, qVao, qRa: dg.tong - 300 - b * g2 };
}
const gocTam = (p: { x: number; y: number }) => Math.atan2(p.y, p.x);

/** Nền vòng xuyến: đảo bán kính Ri, mép ngoài Ro, bốn nhánh; `cay` = tiểu cảnh giữa đảo (bán kính, chiều cao). */
function vongXuyen(Ri: number, Ro: number, canh: { r: number; h: number; cay?: number }) {
  const rc = 10;
  const cy = NHANH + rc;
  const cx = Math.sqrt((Ro + rc) ** 2 - cy ** 2);
  const g = Math.atan2(cy, cx);
  const vien = (d: number): P[] => [
    [DAI, NHANH + d],
    ...cungTron(cx, cy, rc - d, -BAC, g - Math.PI, 12),
    ...cungTron(0, 0, Ro + d, g, BAC - g, 14),
    ...cungTron(cy, cx, rc - d, -g - BAC, -Math.PI, 12),
    [NHANH + d, DAI],
  ];
  const quay = (ds: P[], k: number) => ds.map((p) => xoay(p, k));
  const mui = (k: number): P[] => quay([[DAI, -PC], [DAI, PC], ...cungTron(MUI, 0, PC, BAC, 3 * BAC, 8)], k);
  const MUI = Ro + 9; // tâm mũi tròn đầu dải phân cách
  const ground: Vung[] = [
    // bốn góc phần tư ghép khít, chừa đảo và dải phân cách để hai lớp nền không chồng nhau
    ...BON.map((k) =>
      nhua(
        quay(
          [...vien(0), [PC, DAI], ...cungTron(0, MUI, PC, 0, -BAC, 4), ...cungTron(0, 0, Ri, BAC, 0, 14), ...cungTron(MUI, 0, PC, Math.PI, BAC, 4), [DAI, PC]],
          k,
        ),
      ),
    ),
    ...BON.map((k) => he([...quay(vien(0), k), ...quay(vien(VE), k).reverse()])),
    ...BON.map((k): Vung => ({ kind: "island", z: 0, poly: mui(k) })),
    { kind: "island", z: 0, poly: cungTron(0, 0, Ri, 0, 2 * Math.PI, 56).slice(0, -1) },
  ];
  const giua = (Ri + Ro) / 2;
  const L = Ro + 9; // vạch phân làn của nhánh dừng trước vòng
  const lan = PC + 3.5;
  const markings: Vach[] = [
    vach("dashed", "white", cungTron(0, 0, giua, 0, 2 * Math.PI, 72)),
    vach("solid", "white", cungTron(0, 0, Ri + 0.35, 0, 2 * Math.PI, 72)),
    ...[-lan, lan].flatMap((k) => [
      ...doanX(
        k,
        [
          [-DAI, -L],
          [L, DAI],
        ],
        "dashed",
        "white",
      ),
      ...doanY(
        k,
        [
          [-DAI, -L],
          [L, DAI],
        ],
        "dashed",
        "white",
      ),
    ]),
  ];
  const tieuCanh: Obj = {
    kind: "planter",
    shape: "poly",
    x: 0,
    y: 0,
    l: canh.r * 2,
    w: canh.r * 2,
    h: canh.h,
    rot: 0,
    poly: cungTron(0, 0, canh.r, 0, 2 * Math.PI, 28).slice(0, -1),
  };
  const MAT = NHANH + VE + 1.5;
  const nha = [...dayNha(46, 110, MAT, 1), ...dayNha(46, 110, -MAT, -1)];
  const cay: Obj[] = [];
  // cây tán rậm trồng sát nhau trên tiểu cảnh: hai vòng, tán chồng tán
  if (canh.cay)
    for (const [so, rv] of [
      [16, canh.r - 1.8],
      [8, canh.r - 6],
    ] as const)
      for (let i = 0; i < so; i++) {
        const [x, y] = xoay([rv, 0], ((i + 0.5) * 2 * Math.PI) / so);
        cay.push({ kind: "bush", shape: "cyl", x, y, l: 4, w: 4, h: r2(canh.cay + (i % 3) * 0.3), rot: 0 });
      }
  for (const k of BON)
    for (const s of [-1, 1])
      for (const d of [Ro + 13, Ro + 21]) {
        const [x, y] = xoay([d, s * (NHANH + VE + 3.4)], k);
        cay.push({ kind: "tree", shape: "cyl", x, y, l: 3, w: 3, h: 5.4 + ((d + s + 9) % 3) * 0.4, rot: 0 });
      }
  const objects: Obj[] = [
    tieuCanh,
    ...BON.flatMap((k) =>
      nha.map((o): Obj => {
        const [x, y] = xoay([o.x, o.y], k);
        return { ...o, x, y, rot: r2(o.rot + k) } as unknown as Obj;
      }),
    ),
    ...cay,
  ];
  // biển R.303 bên phải mỗi lối vào
  const signs = BON.map((k) => {
    const [x, y] = xoay([Ro + 8, NHANH + 1], k);
    return { code: "R.303", x, y, facing: r2(Math.atan2(Math.sin(k + Math.PI), Math.cos(k + Math.PI))), label: "Nơi giao nhau chạy theo vòng xuyến" };
  });
  return { ground, markings, objects, signs };
}
const phang = { terrain: null, den: undefined, labels: [], env: { time: "day", weather: "clear" }, bounds: [-72, -72, 72, 72] };

/** Chạy tốc độ `v0`, từ mỗi mốc [giây, tốc độ đích, tăng, giảm] đổi dần; từ `tP` phanh đều `aP`; đứng yên từ `tD`. */
const tocDo = (v0: number, moc: [number, number, number, number][] = [], tP = Infinity, aP = 7, tD = Infinity): CD =>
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
/** Dừng êm ở quãng đường `qD` rồi đi tiếp từ `tDi` (tăng tốc 1,4 m/s² tới `vDi`). */
const dungRoiDi = (v0: number, a: number, qD: number, tDi: number, vDi: number, tGiam = 0.8, vMuc = v0) =>
  tichPhan(
    (t, q, v, dt) => {
      if (t >= tDi) return huongToi(v, vDi, 1.4, 2, dt);
      const muc = t < tGiam ? v0 : huongToi(v, vMuc, 1, a, dt);
      return Math.min(muc, kipDung(q, qD, a));
    },
    v0,
    80,
  );
/** Quãng đường trục sau khi mũi xe tới cách mép ngoài vòng `du` m. */
const qMep = (dg: ReturnType<typeof tuyen>["dg"], k: XeCung, Ro: number, du: number) => {
  for (let q = 0; q < 200; q += 0.02) {
    const a = dg.tai(q);
    if (Math.hypot(a.x + k.truoc * Math.cos(a.h), a.y + k.truoc * Math.sin(a.h)) <= Ro + du) return q;
  }
  throw new Error("nhóm 23: không tới mép vòng");
};
const lucQ = (cd: CD, q: number) => r2(timLuc(0, 60, (t) => cd.q(t) >= q));
/** Ô tô rẽ phải từ nhánh đông lên nhánh bắc lúc đầu cảnh – chỉ cho vòng xuyến có xe qua lại. */
const xePhu = (R: number, lui: number) => {
  const d = tuyen({ vao: DONG, ra: BAC, offV: OFF_OTO, offR: OFF_OTO, R, lui });
  const cd = tocDo(7.5);
  return { x: xe(d.dg, cd, OTO), xn: [[0, lucQ(cd, d.qRa + 18), -1]] as [number, number, 1 | -1][] };
};
const PHU = { id: "n", type: "o_to_con", role: "traffic", label: "Ô tô nhánh khác", color: "#ADB5BD" };
type XN = [number, number, 1 | -1][];
/** Người đang nhìn thẳng phía trước chỉ để ý tới xe trong khoảng `goc` mỗi bên hướng xe chạy, hoặc xe đã sát dưới 9 m. */
const lotMat = (S: Xe, H: Xe, t: number, goc: number) => {
  const [m, k] = [matXeMay(S, t), tam(H, t, OTO)];
  const g = Math.atan2(k[1] - m[1], k[0] - m[0]) - S.truc(t).h;
  return Math.abs(Math.atan2(Math.sin(g), Math.cos(g))) < goc || Math.hypot(k[0] - m[0], k[1] - m[1]) < 9;
};

// ───────────────────────── BM111 ─────────────────────────
/**
 * BM111 – Bạn (xe máy) vào từ nhánh nam. Xe tải chạy trong vòng từ nhánh tây, qua trước mặt Bạn rồi ra nhánh đông; ô tô nhỏ chạy ngay sau xe tải.
 * Đừng làm: thấy đuôi xe tải vừa qua là nhập ngay, ô tô bị thân xe tải che tới nơi. Nên làm: dừng ở mép vòng, chờ cả ô tô qua, nhìn trái lại rồi mới vào.
 */
export function vaBM111(sc: SceneJson) {
  const [Ri, Ro] = [14, 23];
  const Rn = 20.75;
  const nen = vongXuyen(Ri, Ro, { r: 9, h: 0.6 });
  Object.assign(sc, phang, nen, { camera: { huong: BAC, om: ["t"] } });
  const LUI = 58;
  const ban = tuyen({ vao: NAM, ra: BAC, offV: OFF_XM, offR: OFF_XM, R: 21.2, r1: 12, r2: 12, lui: LUI });
  const qD = qMep(ban.dg, XM, Ro, 0.9);
  const V0 = 7;
  const VT = 6;
  let tot: { dT: number; dH: number; tDi: number; tThay: number; tVa: number; v: number } | null = null;
  const T = (d: number) => xe(tuyen({ vao: TAY, ra: DONG, offV: OFF_OTO, offR: 2.95, R: Rn, r2: 22, lui: d }).dg, tocDo(VT), TAI);
  const Hd = (d: number) => tuyen({ vao: TAY, ra: BAC, offV: OFF_OTO, offR: OFF_OTO, R: Rn, lui: d });
  const VH = 6.6;
  const che =
    (X: Xe) =>
    (t: number): Che[] => [{ day: X.than(t), dinh: 3.2 }];
  // Đừng làm: rà chậm tới mép vòng, đuôi xe tải vừa qua thì tăng tốc vào
  const cdS = (tDi: number, tP = Infinity, tD = Infinity) =>
    tichPhan(
      (t, q, v, dt) => {
        if (t >= tP) return Math.max(0, v - 7 * dt);
        if (t >= tDi) return huongToi(v, 6.2, 2.4, 2, dt);
        return Math.max(1.6, Math.min(v, kipDung(q, qD, 1.7)));
      },
      V0,
      60,
      tD,
    );
  for (let dT = 22; dT <= 50; dT += 1) {
    const X = T(dT);
    // đuôi xe tải đi qua trước mặt chỗ Bạn chờ
    const tDi = timLuc(0, 30, (t) => {
      const [x, y] = diemXe(X, t, TAI.sau);
      return y < 0 && x > 0;
    });
    const S0 = xe(ban.dg, cdS(tDi), XM);
    if (cdS(tDi).q(tDi) < qD - 1.2 || cdS(tDi).q(tDi) > qD + 0.6) continue;
    for (let kc = 5; kc <= 16; kc += 0.5) {
      const dH = dT + -TAI.sau + kc + OTO.truoc;
      const H0 = xe(Hd(dH).dg, tocDo(VH), OTO);
      const tLo = lucThay(
        (t) => matXeMay(S0, t),
        (t) => tam(H0, t, OTO),
        che(X),
      );
      const tThay = timLuc(tLo, 30, (t) => lotMat(S0, H0, t, 1), 0.02);
      if (tThay < 0 || tLo < tDi - 0.8) continue;
      const S = xe(ban.dg, cdS(tDi, tThay + PHAN_XA), XM);
      const H = xe(Hd(dH).dg, tocDo(VH, [], tThay + PHAN_XA, 6), OTO);
      const tVa = timLuc(tThay, tThay + 4, (t) => chongLan(S.than(t), H.than(t)), 0.02);
      if (tVa < 0 || tVa - tThay < 0.7) continue;
      if ([0, 0.5, 1, 1.5, 2].some((u) => chongLan(S.than(tDi + u), X.than(tDi + u)))) continue;
      const v = tocDo(VH, [], tThay + PHAN_XA, 6).v(tVa);
      if (!tot || v > tot.v) tot = { dT, dH, tDi: r2(tDi), tThay, tVa, v };
    }
  }
  if (!tot) throw new Error("BM111: không va chạm");
  const { dT, dH, tDi } = tot;
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const X = T(dT);
  const h = Hd(dH);
  const Ss = xe(ban.dg, cdS(tDi, tThay + PHAN_XA, tVa), XM);
  const Hs = xe(h.dg, tocDo(VH, [], tThay + PHAN_XA, 6, tVa), OTO);
  const phu = xePhu(Rn, 40);
  const td = tuyen({ vao: TAY, ra: DONG, offV: OFF_OTO, offR: 2.95, R: Rn, r2: 22, lui: dT });
  const xnT: XN = [[lucQ(tocDo(VT), td.qRa - 14), lucQ(tocDo(VT), td.qRa + 18), -1]];
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration), t: vet(X, sai.duration), n: vet(phu.x, sai.duration) };
  sai.xiNhan = { p: [], h: [], t: xnT, n: phu.xn };
  const cham = diemXe(Hs, tVa, OTO.truoc);
  const vVa = kmh(tot.v);
  ketSai(
    sc,
    tVa,
    [
      { t: tDi, type: "vao_vong", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm
  const H = xe(h.dg, tocDo(VH), OTO);
  const D0 = xe(ban.dg, dungRoiDi(V0, 1.7, qD, Infinity, 0), XM);
  const tDung = r2(timLuc(0, 40, (t) => dungRoiDi(V0, 1.7, qD, Infinity, 0).v(t) < 0.03));
  const tSeen = r2(
    lucThay(
      (t) => matXeMay(D0, t),
      (t) => tam(H, t, OTO),
      che(X),
    ),
  );
  // ô tô đã qua hẳn trước mặt thì nhìn trái lần nữa rồi mới vào
  const tQua = r2(timLuc(tSeen, 40, (t) => diemXe(H, t, OTO.sau)[0] > OFF_XM + 5));
  const tNhin = r2(tQua + 0.3);
  const tVao = r2(tNhin + 1.2);
  const cdD = dungRoiDi(V0, 1.7, qD, tVao, 6);
  const D = xe(ban.dg, cdD, XM);
  const tRa = lucQ(cdD, ban.qRa);
  const dung = sc.variants.right;
  dung.duration = tron4(tRa + 3);
  khongCham("BM111", dung.duration, D, [H.than, X.than, phu.x.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(H, dung.duration), t: vet(X, dung.duration), n: vet(phu.x, dung.duration) };
  const xnP: XN = [[r2(tRa - 2.5), r2(tRa + 2.6), -1]];
  dung.xiNhan = { p: xnP, h: [[lucQ(tocDo(VH), h.qRa - 14), lucQ(tocDo(VH), h.qRa + 18), -1]], t: xnT, n: phu.xn };
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tNhin, type: "nhin", by: "p", huong: 1 },
    { t: tVao, type: "vao_vong", by: "p" },
    { t: r2(tRa - 2.5), type: "xi_nhan", by: "p", huong: -1 },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô sau xe tải", color: "#E03131" },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải", color: "#F59F00" },
    PHU,
  ] as typeof sc.actors;
  banQuanSat(sc);
  sai.story =
    "Bạn tới vòng xuyến, thấy xe tải lớn đang chạy trong vòng. Đuôi xe tải vừa qua trước mặt là bạn nhập vào ngay. Chiếc ô tô nhỏ chạy sát sau xe tải bị thân xe che kín từ nãy giờ lộ ra ngay bên trái, không ai kịp tránh.";
  dung.story =
    "Bạn giảm tốc và dừng ở mép vòng xuyến. Xe tải qua rồi, bạn vẫn chờ vì phía sau nó có thể còn xe. Ô tô nhỏ hiện ra và chạy qua. Bạn nhìn sang trái lần nữa, thấy trống mới vào vòng, rồi xi nhan phải khi sắp ra.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thân xe tải che chiếc ô tô chạy ngay sau nó trong vòng xuyến." };
  return { ...tot, tDung, tSeen, tQua, tVao, tRa, vVa, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM113 ─────────────────────────
/**
 * BM113 – đảo trồng cây rậm cao 2,6 m che nhánh đối diện. Ô tô từ nhánh bắc vào vòng, chạy qua phía tây tới trước nhánh nam của Bạn rồi ra nhánh đông.
 * Đừng làm: từ xa liếc qua đảo thấy trống nên không giảm tốc, không nhìn trái lại. Nên làm: giảm tốc, nhìn trái lại khi hết cây che, thấy ô tô thì dừng nhường.
 */
export function vaBM113(sc: SceneJson) {
  const [Ri, Ro] = [12, 21];
  const CAY = 11.2;
  const nen = vongXuyen(Ri, Ro, { r: CAY, h: 0.6, cay: 2.6 });
  Object.assign(sc, phang, nen, { camera: { huong: BAC, om: ["h"] } });
  const LUI = 84;
  const Rn = 18.75;
  const ban = tuyen({ vao: NAM, ra: BAC, offV: OFF_XM, offR: OFF_XM, R: 19.2, r1: 13, r2: 13, lui: LUI });
  const V0 = 7.6;
  const VV = 4.8;
  const day = cungTron(0, 0, CAY, 0, 2 * Math.PI, 28).slice(0, -1);
  const che = (): Che[] => [{ day, dinh: 2.6 }];
  const cdS = (tP = Infinity, tD = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tP ? Math.max(0, v - 7 * dt) : huongToi(v, q > ban.qVao - 24 ? VV : V0, 1, 1.6, dt)), V0, 60, tD);
  const hd = (d: number) => tuyen({ vao: BAC, ra: DONG, offV: OFF_OTO, offR: OFF_OTO, R: Rn, lui: d });
  const VH = 7.6;
  const S0 = xe(ban.dg, cdS(), XM);
  let tot: { d: number; tLo: number; tThay: number; tVa: number; v: number } | null = null;
  for (let d = 27; d <= 60; d += 0.5) {
    const H0 = xe(hd(d).dg, tocDo(VH), OTO);
    const tLo = lucThay(
      (t) => matXeMay(S0, t),
      (t) => tam(H0, t, OTO),
      che,
    );
    if (tLo < 1.5) continue;
    const tThay = timLuc(tLo, 30, (t) => lotMat(S0, H0, t, 0.44), 0.02);
    if (tThay < 0) continue;
    const S = xe(ban.dg, cdS(tThay + PHAN_XA), XM);
    const H = xe(hd(d).dg, tocDo(VH, [], tThay + PHAN_XA, 6), OTO);
    const tVa = timLuc(tThay, tThay + 3, (t) => chongLan(S.than(t), H.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.6) continue;
    // đầu ô tô chạm vào hông xe máy khi xe máy đã vào vòng
    if (Math.hypot(S.truc(tVa).x, S.truc(tVa).y) > Ro - 0.6) continue;
    const v = tocDo(VH, [], tThay + PHAN_XA, 6).v(tVa);
    if (!tot || v > tot.v) tot = { d, tLo, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM113: không va chạm");
  const h = hd(tot.d);
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const Ss = xe(ban.dg, cdS(tThay + PHAN_XA, tVa), XM);
  const Hs = xe(h.dg, tocDo(VH, [], tThay + PHAN_XA, 6, tVa), OTO);
  const phu = xePhu(Rn, 36);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration), n: vet(phu.x, sai.duration) };
  sai.xiNhan = { p: [], h: [], n: phu.xn };
  const cham = diemXe(Hs, tVa, OTO.truoc);
  const vVa = kmh(tot.v);
  ketSai(
    sc,
    tVa,
    [
      { t: 0.8, type: "tuong_trong", by: "p" },
      { t: lucQ(cdS(), qMep(ban.dg, XM, Ro, 0)), type: "vao_vong", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm
  const H = xe(h.dg, tocDo(VH), OTO);
  const qD = qMep(ban.dg, XM, Ro, 0.8);
  const cdD = (tDi: number) =>
    tichPhan(
      (t, q, v, dt) => {
        if (t >= tDi) return huongToi(v, 6, 1.4, 2, dt);
        return Math.min(t < 0.8 ? V0 : huongToi(v, 7, 1, 1, dt), kipDung(q, qD, 2));
      },
      V0,
      80,
    );
  const D0 = xe(ban.dg, cdD(Infinity), XM);
  const tDung = r2(timLuc(1, 40, (t) => cdD(Infinity).v(t) < 0.03));
  const tGiam = r2(timLuc(1, 40, (t) => cdD(Infinity).v(t) < 6.9));
  const tSeen = r2(
    lucThay(
      (t) => matXeMay(D0, t),
      (t) => tam(H, t, OTO),
      che,
    ),
  );
  const tQua = r2(timLuc(tSeen, 40, (t) => diemXe(H, t, OTO.sau)[0] > OFF_XM + 5 && diemXe(H, t, 0)[1] < 0));
  const tNhin = r2(Math.max(tQua, tDung) + 0.3);
  const tVao = r2(tNhin + 1.2);
  const D = xe(ban.dg, cdD(tVao), XM);
  const tRa = lucQ(cdD(tVao), ban.qRa);
  const dung = sc.variants.right;
  dung.duration = tron4(tRa + 3);
  khongCham("BM113", dung.duration, D, [H.than, phu.x.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(H, dung.duration), n: vet(phu.x, dung.duration) };
  dung.xiNhan = { p: [[r2(tRa - 2.5), r2(tRa + 2.6), -1]] as XN, h: [[lucQ(tocDo(VH), h.qRa - 15), lucQ(tocDo(VH), h.qRa + 18), -1]] as XN, n: phu.xn };
  ketDung(sc, [
    { t: tGiam, type: "giam_toc", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tNhin, type: "nhin", by: "p", huong: 1 },
    { t: tVao, type: "vao_vong", by: "p" },
    { t: r2(tRa - 2.5), type: "xi_nhan", by: "p", huong: -1 },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô từ nhánh đối diện", color: "#E03131" },
    PHU,
  ] as typeof sc.actors;
  banQuanSat(sc);
  sai.story =
    "Từ xa, bạn liếc qua vòng xuyến và không thấy ai nên nghĩ là trống. Thật ra cây trên đảo đang che chiếc ô tô vừa vào từ nhánh đối diện. Bạn chạy thẳng vào mà không nhìn sang trái lần nữa. Ô tô vòng qua hết đám cây, tới ngay bên trái bạn.";
  dung.story =
    "Bạn biết cây trên đảo có thể che xe nên giảm tốc và nhìn sang trái lần nữa khi tới gần. Thấy ô tô đang vòng tới, bạn dừng ở mép vòng xuyến để nhường. Ô tô qua rồi, bạn nhìn lại lần nữa mới vào vòng.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Cây trên đảo giữa vòng xuyến che xe từ nhánh đối diện." };
  return { ...tot, vVa, tGiam, tDung, tSeen, tQua, tVao, tRa, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM114 ─────────────────────────
/**
 * BM114 – Bạn lái ô tô ở làn trong, định ra nhánh bắc; xe máy cùng vào từ nhánh nam, chạy làn ngoài, nằm trong điểm mù gương phải của Bạn, đi tiếp ra nhánh tây.
 * Đừng làm: cắt thẳng từ làn trong ra lối thoát, không xi nhan. Nên làm: xi nhan phải, nhìn gương, ngoảnh nhìn, chậm lại cho xe máy qua, sang làn ngoài rồi mới ra.
 */
export function vaBM114(sc: SceneJson) {
  const [Ri, Ro] = [14, 23];
  const nen = vongXuyen(Ri, Ro, { r: 9, h: 0.6 });
  Object.assign(sc, phang, nen, { camera: { huong: BAC } });
  const LUI = 40;
  const RT = 16.3;
  const thang = tuyen({ vao: NAM, ra: BAC, offV: OFF_OTO, offR: OFF_OTO, R: RT, r1: 16, r2: 14, lui: LUI });
  const VS = 5.6;
  const hd = (d: number) => tuyen({ vao: NAM, ra: TAY, offV: OFF_XM, offR: OFF_XM, R: 20.3, r1: 12, r2: 12, lui: d });
  // xe máy giữ ngang hông sau bên phải ô tô: cùng tốc độ góc quanh tâm
  const cdH = (dt0: Xe, dg: ReturnType<typeof hd>, lech: number, tP = Infinity, tD = Infinity) =>
    tichPhan(
      (t, q, v, dt) => {
        if (t >= tP) return Math.max(0, v - 6 * dt);
        const a = dg.dg.tai(q);
        const p = dt0.truc(t);
        const [ux, uy] = [Math.cos(p.h), Math.sin(p.h)];
        const doc = (a.x + 0.6 * Math.cos(a.h) - p.x - 1.35 * ux) * ux + (a.y + 0.6 * Math.sin(a.h) - p.y - 1.35 * uy) * uy;
        return huongToi(v, Math.min(8.2, Math.max(3, dt0 === null ? v : 5.6 + (lech - doc) * 0.9 + 1)), 2.2, 2.2, dt);
      },
      VS,
      60,
      tD,
    );
  let tot: { d: number; lech: number; tVa: number; v: number } | null = null;
  const cdS = tocDo(VS);
  const S0 = xe(thang.dg, cdS, OTO);
  const tCat = lucQ(cdS, thang.qRa);
  // sau khi Bạn bắt đầu cắt ra, xe máy vẫn chạy đều theo làn ngoài
  const chayH = (d: number, lech: number, tP = Infinity, tD = Infinity) => {
    const g = hd(d);
    const bam = cdH(S0, g, lech);
    const v1 = bam.v(tCat);
    return { g, cd: tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 6 * dt) : t < tCat ? bam.v(t) : huongToi(v, v1, 1, 1, dt)), VS, 60, tD) };
  };
  for (let lech = -4.6; lech <= -1.4; lech += 0.2) {
    const d = LUI + 1.4 - lech;
    const { g, cd } = chayH(d, lech);
    const H0 = xe(g.dg, cd, XM);
    const tH = tCat + 0.5; // xe máy nhận ra ô tô cắt sang
    const Hp = xe(g.dg, chayH(d, lech, tH + PHAN_XA).cd, XM);
    const tVa = timLuc(tCat, tCat + 5, (t) => chongLan(S0.than(t), Hp.than(t)), 0.02);
    if (tVa < 0) continue;
    if ([...Array(60).keys()].some((i) => i * 0.1 < tCat && chongLan(S0.than(i * 0.1), H0.than(i * 0.1)))) continue;
    const v = chayH(d, lech, tH + PHAN_XA).cd.v(tVa);
    if (!tot || Math.abs(lech + 3) < Math.abs(tot.lech + 3)) tot = { d, lech: r2(lech), tVa, v };
  }
  if (!tot) throw new Error("BM114: không va chạm");
  const { d, lech } = tot;
  const tVa = r2(tot.tVa + 0.02);
  const tH = r2(tCat + 0.5);
  const Ss = xe(thang.dg, tocDo(VS, [], Infinity, 0, tVa), OTO);
  const s = chayH(d, lech, tH + PHAN_XA, tVa);
  const Hs = xe(s.g.dg, s.cd, XM);
  const phu = xePhu(20.75, 34);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Hs, sai.duration), n: vet(phu.x, sai.duration) };
  sai.xiNhan = { p: [], h: [], n: phu.xn };
  const [a, b] = [tam(Ss, tVa, OTO), tam(Hs, tVa, XM)];
  const cham: P = [(a[0] + 2 * b[0]) / 3, (a[1] + 2 * b[1]) / 3];
  const vVa = kmh(VS);
  ketSai(
    sc,
    tVa,
    [
      { t: tCat, type: "cat_ra", by: "p" },
      { t: tH, type: "seen", by: "h", target: "p" },
      { t: r2(tH + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );
  sai.events = evSai(sai.events as Su[], tVa);

  // Nên làm: chậm lại ở làn trong cho xe máy vượt lên, rồi sang làn ngoài và ra
  const tXN = r2(lucQ(cdS, thang.qVao));
  const tNhin = r2(tXN + 0.6);
  const DOI = 0.8;
  const doi = tuyen({ vao: NAM, ra: BAC, offV: OFF_OTO, offR: OFF_OTO, R: RT, r1: 16, r2: 14, lui: LUI, R2: 20.75, doi: DOI });
  const cdD = tichPhan(
    (t, _q, v, dt) => {
      if (t < tNhin + 0.3) return v;
      return huongToi(v, t < tNhin + 3.2 ? 1.6 : 4.4, 1, 2.4, dt);
    },
    VS,
    80,
  );
  const D = xe(doi.dg, cdD, OTO);
  // xe máy không phải phanh: vẫn chạy đều
  const m = chayH(d, lech);
  const H = xe(m.g.dg, m.cd, XM);
  const tDoi = lucQ(cdD, doi.qVao + RT * DOI);
  const tRa = lucQ(cdD, doi.qRa);
  const dung = sc.variants.right;
  dung.duration = tron4(tRa + 4);
  khongCham("BM114", dung.duration, D, [H.than, phu.x.than]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(H, dung.duration), n: vet(phu.x, dung.duration) };
  dung.xiNhan = { p: [[tXN, r2(tRa + 4), -1]] as XN, h: [[lucQ(m.cd, m.g.qRa - 12), lucQ(m.cd, m.g.qRa + 16), -1]] as XN, n: phu.xn };
  ketDung(sc, [
    { t: tXN, type: "xi_nhan", by: "p", huong: -1 },
    { t: tNhin, type: "nhin", by: "p", huong: -1 },
    { t: r2(tNhin + 0.2), type: "seen", by: "p", target: "h" },
    { t: r2(tNhin + 0.3), type: "giam_toc", by: "p" },
    { t: tDoi, type: "chuyen_lan", by: "p", huong: -1 },
    { t: tRa, type: "ra_vong", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (ô tô)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy làn ngoài", color: "#E03131" },
    PHU,
  ] as typeof sc.actors;
  Object.assign(sc, { observer: { actor: "p", targetH: 1.1 }, zonesOff: { wrong: ["goc_trai_sau"], right: ["goc_trai_sau"] } });
  sai.story =
    "Bạn lái ô tô ở làn trong của vòng xuyến. Tới lối ra, bạn đánh lái cắt thẳng ra ngoài, không xi nhan, không nhìn sang phải. Chiếc xe máy chạy song song ở làn ngoài đang nằm trong điểm mù gương phải và bị ép ngay trước lối ra.";
  dung.story =
    "Bạn xi nhan phải sớm, nhìn gương rồi ngoảnh nhìn sang phải và thấy xe máy ở làn ngoài. Bạn chậm lại cho xe máy đi trước, thấy trống mới chuyển sang làn ngoài, rồi từ làn ngoài ra khỏi vòng xuyến.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe máy chạy song song ở làn ngoài nằm trong điểm mù gương phải của ô tô làn trong." };
  return {
    d,
    lech,
    tCat,
    tVa,
    tXN,
    tNhin,
    tDoi,
    tRa,
    vVa,
    cachDoi: r2(Math.hypot(tam(D, tDoi, OTO)[0] - tam(H, tDoi, XM)[0], tam(D, tDoi, OTO)[1] - tam(H, tDoi, XM)[1])),
    g: r2(gocTam(H.truc(tDoi))),
    dur: [sai.duration, dung.duration],
  };
}
