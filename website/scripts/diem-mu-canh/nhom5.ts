// Bản vá nhóm 5 "Giao lộ và đường hẻm" (18/12/2026). Dựng lại BM021, BM022, BM025 theo lời kể ngân hàng bằng hình học:
// xe đi theo đường trục sau (đoạn thẳng + cung tròn), tầm nhìn tính bằng đường ngắm từ mắt người lái tới thân xe kia có bị
// nhà / tường / thân xe cao hơn tầm mắt chắn không, phản xạ 0,75 s rồi mới phanh, va chạm tìm bằng chồng lấn thân xe.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – Điều 22: "Khi đến gần đường giao nhau, người điều khiển phương tiện … phải quan sát, giảm tốc độ và nhường đường …":
//    khoản 1 xe từ đường nhánh nhường xe trên đường chính từ bất kỳ hướng nào tới (BM021 hẻm ra đường lớn);
//    khoản 2 nơi giao nhau không có báo hiệu đi theo vòng xuyến, nhường xe đi đến từ bên phải (BM022 – ngân hàng cho ô tô
//    đến từ BÊN TRÁI mà xe máy lại nhường → ngược khoản 2, nên đổi ô tô sang đến từ bên phải).
//  – Điều 15 khoản 2 rẽ phải chuyển dần sang làn gần nhất với hướng rẽ, khoản 3 khi chuyển hướng nhường xe đi ngược chiều
//    (BM025).
// Bề rộng làn, tốc độ, gia tốc, vị trí trục xe, thời gian phản xạ là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson, type Track } from "./chung.ts";
import {
  chuNhat,
  dayNha,
  doanX,
  doanY,
  he,
  heGoc,
  hoSo,
  kmh,
  nhua,
  timLuc,
  xeTheoDuong,
  type Nha,
  type P,
  type Su,
  type Vach,
  type Vung,
  type XeCung,
} from "./nhom4.ts";

export const BAC = Math.PI / 2;
export const NAM = -Math.PI / 2;
export const TAY = Math.PI;
/** Thân xe tính từ trục sau (số giả định theo kích thước vocab ngân hàng). */
export const XM: XeCung = { sau: -0.35, truoc: 1.55, nua: 0.35 }; // xe máy dài 1,9 m, rộng 0,7 m
export const OTO: XeCung = { sau: -0.9, truoc: 3.6, nua: 0.9 }; // ô tô con 4,5 × 1,8 m
export const SUV: XeCung = { sau: -1.0, truoc: 3.8, nua: 0.95 }; // ô tô gầm cao 4,8 × 1,9 m
export const PHAN_XA = 0.75; // s, từ lúc thấy tới lúc bắt đầu phanh

export type Duong = ReturnType<typeof duongTrucSau>;
export type CD = { q: (t: number) => number; v: (t: number) => number };
export type Xe = ReturnType<typeof xeTheoDuong>;

// ───────────────────────── chuyển động ─────────────────────────
/** Tích phân 0,01 s: hàm điều tốc f(t, q, v, dt) trả tốc độ mới; từ tDung đứng yên (va chạm). */
export function tichPhan(f: (t: number, q: number, v: number, dt: number) => number, v0: number, het: number, tDung = Infinity): CD {
  const dt = 0.01;
  const qs = [0];
  const vs = [v0];
  let q = 0;
  let v = v0;
  const n = Math.ceil((het + 1) / dt);
  for (let i = 1; i <= n; i++) {
    const t = i * dt;
    v = t > tDung ? 0 : Math.max(0, f(t, q, v, dt));
    q += v * dt;
    qs.push(q);
    vs.push(v);
  }
  const k = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
  return { q: (t) => qs[k(t)], v: (t) => vs[k(t)] };
}
/** Tiến tốc độ v về mức `muc` (tăng aTang, giảm aGiam m/s²). */
export const huongToi = (v: number, muc: number, aTang: number, aGiam: number, dt: number) =>
  v < muc ? Math.min(muc, v + aTang * dt) : Math.max(muc, v - aGiam * dt);
/** Tốc độ lớn nhất còn dừng kịp ở qDung với gia tốc phanh a. */
export const kipDung = (q: number, qDung: number, a: number) => (qDung - q < 0.01 ? 0 : Math.sqrt(2 * a * (qDung - q)));
/** Chạy theo hồ sơ tốc độ vq(q); từ tPhanh phanh đều a m/s² tới dừng. */
export const phanhLuc = (vq: (q: number) => number, tPhanh: number, a: number) => (t: number, q: number, v: number, dt: number) =>
  t < tPhanh ? vq(q) : Math.max(0, v - a * dt);

export const xe = (dg: Duong, cd: CD, k: XeCung) => xeTheoDuong(dg, cd, k);
/** Điểm trên xe theo hệ xe (dọc a từ trục sau, ngang b sang trái). */
export const diemXe = (x: Xe, t: number, a: number, b = 0): P => {
  const p = x.truc(t);
  return [p.x + a * Math.cos(p.h) - b * Math.sin(p.h), p.y + a * Math.sin(p.h) + b * Math.cos(p.h)];
};
/** Mắt người lái: xe máy ngồi giữa xe, ô tô ghế lái bên trái. */
export const matXeMay = (x: Xe, t: number) => diemXe(x, t, 0.55);
export const matOTo = (x: Xe, t: number) => diemXe(x, t, 1.3, 0.4);
/** Mũi xe (giữa đầu xe). */
export const muiXe = (x: Xe, t: number, k: XeCung) => diemXe(x, t, k.truoc);

// ───────────────────────── tầm nhìn ─────────────────────────
const huongBa = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function catDoan(a: P, b: P, c: P, d: P) {
  const d1 = huongBa(c, d, a);
  const d2 = huongBa(c, d, b);
  const d3 = huongBa(a, b, c);
  const d4 = huongBa(a, b, d);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
const catDaGiac = (a: P, b: P, poly: P[]) => poly.some((c, i) => catDoan(a, b, c, poly[(i + 1) % poly.length]));
/** Từ mắt nhìn thấy ít nhất một góc / tâm thân xe kia mà không bị vật nào chắn. */
export function nhinThay(mat: P, than: P[], vatCan: P[][]): boolean {
  const tam: P = [than.reduce((s, p) => s + p[0], 0) / than.length, than.reduce((s, p) => s + p[1], 0) / than.length];
  // góc thu vào 5 cm để đường ngắm không trượt dọc cạnh thân xe đích
  const diem = [tam, ...than.map(([x, y]) => [x + (tam[0] - x) * 0.03, y + (tam[1] - y) * 0.03] as P)];
  return diem.some((d) => !vatCan.some((poly) => catDaGiac(mat, d, poly)));
}
/** Đa giác khối nhà / tường (hộp dài l theo hướng rot, rộng w). */
export const khoi = (o: Nha): P[] => thanXe(o.x, o.y, o.rot, -o.l / 2, o.l / 2, o.w / 2);
const hop = (xa: number, xb: number, ya: number, yb: number, h: number, kind = "building"): Nha => ({
  kind,
  shape: "box",
  x: r2((xa + xb) / 2),
  y: r2((ya + yb) / 2),
  l: r2(Math.abs(xb - xa)),
  w: r2(Math.abs(yb - ya)),
  h,
  rot: 0,
});
const RONG = [5, 4, 6, 4.5, 5.5];
// nhà ống 2–3 tầng (6–9,5 m): vẫn cao hơn hẳn tầm mắt người lái (1,2–1,4 m) nhưng máy quay nhìn xiên còn thấy lòng hẻm
const CAO = [6.5, 8, 7, 9.5, 6];

/** Quỹ đạo tâm thân xe từ xe theo đường trục sau. */
export const vet = (x: Xe, het: number): Track => x.vet(het);
/** Lấy tổng quãng đường trục sau khi mũi xe chạm vạch (hàm đơn điệu) – tìm nhị phân. */
export function qKhi(dg: Duong, k: XeCung, dk: (p: P) => boolean, qMax = 400) {
  let lo = 0;
  let hi = qMax;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    const a = dg.tai(m);
    const mui: P = [a.x + k.truoc * Math.cos(a.h), a.y + k.truoc * Math.sin(a.h)];
    if (dk(mui)) hi = m;
    else lo = m;
  }
  return hi;
}
export const evSapXep = (ds: Su[]) => ds.sort((a, b) => (a.t as number) - (b.t as number));
/** Sự kiện Đừng làm: bỏ mọi việc sau lúc va chạm (phản xạ chưa kịp thì không có phanh). */
export const evSai = (ds: Su[], tVa: number) => evSapXep(ds.filter((e) => e.type === "collision" || (e.t as number) < tVa));
export const docNhan = (sc: SceneJson, nhan: Record<string, string>) => {
  for (const a of sc.actors) if (nhan[a.id]) a.label = nhan[a.id];
};

// ───────────────────────── BM021 ─────────────────────────
/**
 * BM021 – xe máy từ hẻm (bê tông, rộng 4 m) ra đường phố hai làn (mỗi làn 3,75 m, vỉa hè 3 m), rẽ trái sang làn phía bắc.
 * Nhà ống hai bên hẻm xây sát mép vỉa hè và sát mép hẻm (góc nhà kín) → từ trong hẻm không thấy ô tô làn phía nam (đến từ
 * bên trái) cho tới khi đầu xe gần ra khỏi dãy nhà. Ô tô 40 km/h. Đừng làm: phóng 20 km/h ra luôn → hai bên thấy nhau quá
 * muộn, phanh không kịp. Nên làm (Điều 22 khoản 1 – hẻm là đường nhánh): giảm tốc, dừng hẳn ở miệng hẻm (ô tô vụt qua ngay
 * trước mặt), nhích đầu xe ra tới mép đường để nhìn rõ hai phía, thấy ô tô thứ hai đang tới thì chờ nó qua rồi mới rẽ.
 */
export function vaBM021(sc: SceneJson) {
  const LAN = 3.75;
  const YM = LAN; // mép đường
  const YH = LAN + 3; // mặt tiền nhà
  const XH = 2; // nửa bề rộng hẻm
  const ground: Vung[] = [
    nhua(chuNhat(-90, -YM, 90, YM)),
    { kind: "concrete", z: 0, poly: chuNhat(-XH, -75, XH, -YM) },
    he(chuNhat(-90, YM, 90, YH)),
    he(chuNhat(-90, -YH, -XH, -YM)),
    he(chuNhat(XH, -YH, 90, -YM)),
  ];
  const markings: Vach[] = [...doanX(0, [[-90, 90]], "dashed", "yellow")];
  const nha: Nha[] = [...dayNha(-90, 90, YH, 1)];
  // nhà ống mặt phố phía nam, liền nhau, sâu 12 m – căn góc sát mép hẻm và mép vỉa hè
  for (const s of [-1, 1]) {
    let x = XH;
    let k = s > 0 ? 0 : 2;
    while (x < 90) {
      const w = RONG[k % 5];
      nha.push(hop(s * x, s * (x + w), -YH - 12, -YH, CAO[k % 5]));
      x += w;
      k++;
    }
  }
  // nhà hai bên hẻm phía sau dãy mặt phố: sâu 10 m, quay mặt ra hẻm
  for (const s of [-1, 1]) {
    let y = -YH - 12;
    let k = s > 0 ? 1 : 3;
    while (y > -75) {
      const w = RONG[k % 5] + 1;
      nha.push(hop(s * XH, s * (XH + 10), y - w, y, CAO[(k + 2) % 5]));
      y -= w;
      k++;
    }
  }
  // biển: ngân hàng ghi "không mặc định mọi hẻm đều có biển" → miệng hẻm không đặt biển
  Object.assign(sc, { ground, markings, objects: nha, signs: [], labels: [] });
  const vatCan = nha.map(khoi);

  // xe máy: trục sau đi nửa phải hẻm (x = 0,6 – ngoài mái hiên chìa ra từ nhà hai bên), rẽ trái cung 5 m vào làn phía bắc (y = 1,875), đi về tây
  const R = 5;
  const YL = LAN / 2;
  const yA = YL - R;
  const dgM = duongTrucSau(0.6, -40, BAC, [{ thang: yA + 40 }, { cung: R, goc: BAC }, { thang: 100 }]);
  const qCung = yA + 40;
  const qMui = (y: number) => qKhi(dgM, XM, (m) => m[1] >= y);
  const vqSai = hoSo([
    [0, 5.5],
    [qCung - 6, 5.5],
    [qCung, 4.2],
  ]);
  // ô tô làn phía nam (đi về đông, đến từ bên trái xe máy) 11 m/s; ô tô thứ hai sau 45 m
  const V = 11;
  const dgO = (x0: number) => duongTrucSau(x0, -YL, 0, [{ thang: 400 }]);
  const KC2 = 55;

  // Đừng làm: tìm chỗ xuất phát ô tô để đầu ô tô đâm vào hông xe máy khi xe máy đang cắt ngang làn phía nam
  const cdM0 = tichPhan((_t, q) => vqSai(q), 5.5, 40);
  const M0 = xe(dgM, cdM0, XM);
  type KQ = { x0: number; tVa: number; tThayM: number; tThayO: number; lech: number };
  let tot: KQ | null = null;
  for (let x0 = -80; x0 <= -15; x0 += 0.25) {
    const O0 = xe(
      dgO(x0),
      tichPhan(() => V, V, 40),
      OTO,
    );
    const tThayM = timLuc(0, 30, (t) => nhinThay(matXeMay(M0, t), O0.than(t), vatCan), 0.05);
    const tThayO = timLuc(0, 30, (t) => nhinThay(matOTo(O0, t), M0.than(t), vatCan), 0.05);
    if (tThayM < 0 || tThayO < 0) continue;
    const M = xe(dgM, tichPhan(phanhLuc(vqSai, tThayM + PHAN_XA, 5), 5.5, 40), XM);
    const O = xe(
      dgO(x0),
      tichPhan(
        phanhLuc(() => V, tThayO + PHAN_XA, 7),
        V,
        40,
      ),
      OTO,
    );
    const tVa = timLuc(0, 30, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0) continue;
    const pm = M.truc(tVa);
    const ym = pm.y + 0.6 * Math.sin(pm.h);
    if (ym < -YM + 0.5 || ym > -0.6) continue; // xe máy đang ở giữa làn phía nam
    const lech = Math.abs(muiXe(O, tVa, OTO)[0] - (pm.x - XM.nua)); // đầu ô tô chạm hông trái xe máy
    if (!tot || lech < tot.lech) tot = { x0, tVa, tThayM, tThayO, lech };
  }
  if (!tot) throw new Error("BM021: không tìm được va chạm");
  const { x0, tVa, tThayM, tThayO } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgM, tichPhan(phanhLuc(vqSai, tThayM + PHAN_XA, 5), 5.5, 40, tVa), XM);
  const Os = xe(
    dgO(x0),
    tichPhan(
      phanhLuc(() => V, tThayO + PHAN_XA, 7),
      V,
      40,
      tVa + 0.3,
    ),
    OTO,
  );
  // ô tô thứ hai thấy xe trước phanh → phản xạ 1 s, phanh 6 m/s², dừng sau xe trước
  const O2s = xe(
    dgO(x0 - KC2),
    tichPhan(
      phanhLuc(() => V, tThayO + PHAN_XA + 1, 6),
      V,
      40,
    ),
    OTO,
  );
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Os, sai.duration), x2: vet(O2s, sai.duration) };
  const tXN = timLuc(0, 30, (t) => cdM0.q(t) >= qCung - 14);
  sai.xiNhan = { p: [[r2(tXN), r2(tVa + 0.3), 1]] };
  const vOVa = kmh(
    tichPhan(
      phanhLuc(() => V, tThayO + PHAN_XA, 7),
      V,
      40,
    ).v(tVa),
  );
  const vMVa = kmh(tichPhan(phanhLuc(vqSai, tThayM + PHAN_XA, 5), 5.5, 40).v(tVa));
  const cham = diemXe(Ms, tVa, 0.6);
  sai.events = evSai(
    [
      { t: r2(tXN), type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tThayO), type: "seen", by: "h", target: "p" },
      { t: r2(tThayM), type: "seen", by: "p", target: "h" },
      { t: r2(tThayO + PHAN_XA), type: "brake", by: "h" },
      { t: r2(tThayM + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: Math.max(vOVa, vMVa) },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: Math.max(vOVa, vMVa), with_: "h" };

  // Nên làm: giảm tốc, dừng hẳn khi đầu xe vừa tới mặt tiền nhà; chờ 1 s; nhích 1,2 m/s tới sát mép đường; nhìn hai phía,
  // ô tô nào cách dưới 40 m thì chờ nó qua hẳn miệng hẻm; rồi mới rẽ
  const qD1 = qMui(-YH + 0.15);
  const qD2 = qMui(-YM - 0.3);
  const O = xe(
    dgO(x0),
    tichPhan(() => V, V, 60),
    OTO,
  );
  const O2 = xe(
    dgO(x0 - KC2),
    tichPhan(() => V, V, 60),
    OTO,
  );
  const cachXa = (o: Xe, t: number) => {
    const duoi = diemXe(o, t, OTO.sau)[0];
    const mui = muiXe(o, t, OTO)[0];
    return duoi > XH + 1.5 || mui < -40; // đã qua hẳn miệng hẻm hoặc còn xa hơn 40 m
  };
  let pha = 0;
  let tMoc = 0;
  const moc: Record<string, number> = {};
  const fDung = (t: number, q: number, v: number, dt: number) => {
    if (pha === 0) {
      const nv = huongToi(v, Math.min(vqSai(q), kipDung(q, qD1, 2)), 1.5, 8, dt);
      if (nv === 0 && q > qD1 - 0.05) {
        pha = 1;
        tMoc = t;
        moc.dung1 = t;
      }
      return nv;
    }
    if (pha === 1) {
      if (t >= tMoc + 1) {
        pha = 2;
        moc.nhich = t;
      }
      return 0;
    }
    if (pha === 2) {
      const nv = huongToi(v, Math.min(1.2, kipDung(q, qD2, 1.2)), 1.2, 4, dt);
      if (nv === 0 && q > qD2 - 0.05) {
        pha = 3;
        tMoc = t;
        moc.dung2 = t;
      }
      return nv;
    }
    if (pha === 3) {
      if (t >= tMoc + 1 && cachXa(O, t) && cachXa(O2, t)) {
        pha = 4;
        moc.di = t;
      }
      return 0;
    }
    return huongToi(v, q < qCung + (R * BAC) / 2 ? 4.2 : 6, 1.5, 3, dt);
  };
  const cdD = tichPhan(fDung, 5.5, 60);
  const Md = xe(dgM, cdD, XM);
  const tReXong = timLuc(moc.di, 60, (t) => Md.truc(t).h >= TAY - 0.01);
  const dung = sc.variants.right;
  dung.duration = tron4(tReXong + 3);
  dung.tracks = { p: vet(Md, dung.duration), h: vet(O, dung.duration), x2: vet(O2, dung.duration) };
  dung.xiNhan = { p: [[r2(moc.dung1 - 1), r2(tReXong), 1]] };
  const tThayMd = timLuc(0, 40, (t) => nhinThay(matXeMay(Md, t), O.than(t), vatCan), 0.05);
  const tThayHd = timLuc(0, 40, (t) => nhinThay(matOTo(O, t), Md.than(t), vatCan), 0.05);
  const tThay2 = timLuc(moc.nhich, 40, (t) => nhinThay(matXeMay(Md, t), O2.than(t), vatCan), 0.05);
  dung.events = evSapXep([
    { t: r2(moc.dung1 - 1), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tThayMd), type: "seen", by: "p", target: "h" },
    { t: r2(tThayHd), type: "seen", by: "h", target: "p" },
    { t: r2(moc.dung1), type: "wait", by: "p" },
    { t: r2(tThay2), type: "seen", by: "p", target: "x2" },
    { t: r2(moc.dung2), type: "wait", by: "p" },
    { t: r2(moc.di), type: "go", by: "p" },
  ]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy từ hẻm, rẽ trái)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô trên đường lớn (đến từ bên trái)", color: "#1c7ed6" },
    { id: "x2", type: "o_to_con", role: "traffic", label: "Ô tô thứ hai trên đường lớn", color: "#868e96" },
  ];
  sai.story =
    "Bạn chạy 20 km/h trong hẻm, ra thẳng đường lớn để rẽ trái; dãy nhà xây sát mép vỉa hè che ô tô đang tới từ bên trái – hai bên thấy nhau khi chỉ còn vài mét.";
  dung.story =
    "Bạn giảm tốc, dừng hẳn ở miệng hẻm – ô tô vụt qua ngay trước mặt; nhích đầu xe ra sát mép đường nhìn hai phía, thấy ô tô thứ hai đang tới thì chờ nó qua rồi mới rẽ trái.";
  (sc as { camera?: unknown }).camera = { toanCanhDoc: true }; // hẻm 4 m kẹp giữa nhà: Toàn cảnh nhìn dốc mới thấy lòng hẻm
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Đầu xe máy ra khỏi góc nhà thì đã ở ngay làn ô tô – góc nhà kín che tầm nhìn cả hai phía." };
  return { tVa, moc, tThayM, tThayO };
}

// ───────────────────────── BM022 ─────────────────────────
/**
 * BM022 – ngã tư trong khu dân cư, không đèn, không vòng xuyến; hai đường cùng cấp (mỗi đường 2 làn × 3 m, vỉa hè 1,5 m),
 * tường rào cao 2,8 m xây sát mép vỉa hè ở cả bốn góc. Xe máy đi về bắc, ô tô đi về tây – đến từ BÊN PHẢI xe máy (Điều 22
 * khoản 2: nhường xe đến từ bên phải). Biển W.205a "Giao nhau với đường đồng cấp" đặt bên phải chiều đi của cả hai xe.
 * Đừng làm: cả hai giữ nguyên ≈ 30 km/h qua góc tường → thấy nhau khi còn vài mét. Nên làm: xe máy giảm tốc từ xa, dừng ở
 * mép giao lộ (chỗ thấy được hai phía), nhường ô tô bên phải qua rồi mới đi; ô tô cũng giảm tốc khi tới gần giao lộ.
 */
export function vaBM022(sc: SceneJson) {
  const NUA = 3; // nửa bề rộng đường
  const BIA = NUA + 1.5; // mép rào
  const ground: Vung[] = [nhua(chuNhat(-90, -NUA, 90, NUA)), nhua(chuNhat(-NUA, -90, NUA, 90)), nhua(chuNhat(-BIA, -BIA, BIA, BIA))];
  for (const sx of [-1, 1] as const) for (const sy of [-1, 1] as const) ground.push(he(heGoc(sx, sy, NUA, NUA, 1.5, 1.5, 90)));
  const ngoai: [number, number][] = [
    [-90, -BIA],
    [BIA, 90],
  ];
  const markings: Vach[] = [...doanX(0, ngoai, "dashed", "yellow"), ...doanY(0, ngoai, "dashed", "yellow")];
  const objects: Nha[] = [];
  // tường rào chạy suốt dọc hai đường (khu nhà có sân, rào kín) – ngân hàng chỉ dựng 25 m nên từ xa hai xe vẫn thấy nhau qua
  // khoảng trống ngoài đầu tường; nhà trong sân lùi sau rào
  const DAI = 85.5;
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      objects.push({ kind: "wall", shape: "box", x: r2(sx * (BIA + DAI / 2)), y: r2(sy * (BIA + 0.15)), l: DAI, w: 0.3, h: 2.8, rot: 0 });
      objects.push({ kind: "wall", shape: "box", x: r2(sx * (BIA + 0.15)), y: r2(sy * (BIA + DAI / 2)), l: DAI, w: 0.3, h: 2.8, rot: BAC });
      for (const [a, b, h] of [
        [17.5, 17.5, 7],
        [42.5, 15.5, 9],
        [15.5, 42.5, 6],
        [67.5, 16.5, 8],
        [16.5, 67.5, 10],
      ])
        objects.push({ kind: "building", shape: "box", x: sx * a, y: sy * b, l: 16, w: 16, h, rot: 0 });
    }
  const signs = [
    { code: "W.205a", x: 3.9, y: -22, facing: BAC, label: "Giao nhau với đường đồng cấp" },
    { code: "W.205a", x: 22, y: 3.9, facing: TAY, label: "Giao nhau với đường đồng cấp" },
  ];
  Object.assign(sc, { ground, markings, objects, signs, labels: [] });
  const vatCan = objects.map(khoi);

  const XL = 1.8; // xe máy: nửa phải làn đi về bắc
  const YL = 1.5; // ô tô: làn đi về tây
  const VM = 8;
  const VO = 8.5;
  const dgM = duongTrucSau(XL, -70, BAC, [{ thang: 200 }]);
  const dgO = (x0: number) => duongTrucSau(x0, YL, TAY, [{ thang: 300 }]);
  const M0 = xe(
    dgM,
    tichPhan(() => VM, VM, 40),
    XM,
  );
  type KQ = { x0: number; tVa: number; tThayM: number; tThayO: number; lech: number };
  let tot: KQ | null = null;
  for (let x0 = 20; x0 <= 90; x0 += 0.25) {
    const O0 = xe(
      dgO(x0),
      tichPhan(() => VO, VO, 40),
      OTO,
    );
    const tThayM = timLuc(0, 30, (t) => nhinThay(matXeMay(M0, t), O0.than(t), vatCan), 0.05);
    const tThayO = timLuc(0, 30, (t) => nhinThay(matOTo(O0, t), M0.than(t), vatCan), 0.05);
    if (tThayM < 0 || tThayO < 0) continue;
    const M = xe(
      dgM,
      tichPhan(
        phanhLuc(() => VM, tThayM + PHAN_XA, 6),
        VM,
        40,
      ),
      XM,
    );
    const O = xe(
      dgO(x0),
      tichPhan(
        phanhLuc(() => VO, tThayO + PHAN_XA, 7),
        VO,
        40,
      ),
      OTO,
    );
    const tVa = timLuc(0, 30, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0) continue;
    const pm = M.truc(tVa);
    const lech = Math.abs(muiXe(O, tVa, OTO)[0] - (pm.x + XM.nua)); // đầu ô tô chạm hông phải xe máy
    if (pm.y + 0.6 < 0.3) continue;
    if (!tot || lech < tot.lech) tot = { x0, tVa, tThayM, tThayO, lech };
  }
  if (!tot) throw new Error("BM022: không tìm được va chạm");
  const { x0, tVa, tThayM, tThayO } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const cdMs = tichPhan(
    phanhLuc(() => VM, tThayM + PHAN_XA, 6),
    VM,
    40,
    tVa,
  );
  const cdOs = tichPhan(
    phanhLuc(() => VO, tThayO + PHAN_XA, 7),
    VO,
    40,
    tVa + 0.3,
  );
  const Ms = xe(dgM, cdMs, XM);
  const Os = xe(dgO(x0), cdOs, OTO);
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Os, sai.duration) };
  const vVa = Math.max(
    kmh(
      tichPhan(
        phanhLuc(() => VM, tThayM + PHAN_XA, 6),
        VM,
        40,
      ).v(tVa),
    ),
    kmh(
      tichPhan(
        phanhLuc(() => VO, tThayO + PHAN_XA, 7),
        VO,
        40,
      ).v(tVa),
    ),
  );
  const cham = diemXe(Ms, tVa, 0.6);
  sai.xiNhan = {};
  sai.events = evSai(
    [
      { t: r2(tThayM), type: "seen", by: "p", target: "h" },
      { t: r2(tThayO), type: "seen", by: "h", target: "p" },
      { t: r2(tThayM + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThayO + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: ô tô giảm tốc còn 4 m/s khi cách giao lộ 30 m (Điều 22 đầu điều: tới gần nơi giao nhau phải giảm tốc độ), qua
  // khỏi giao lộ thì tăng tốc lại; xe máy giảm tốc từ xa (2 m/s²), dừng khi đầu xe cách mép đường ngang 0,3 m (mắt đã ra
  // khỏi góc rào, thấy hai phía), chờ ô tô qua hẳn rồi đi
  const qGiamO = x0 - (BIA + 30);
  const qQuaO = x0 + BIA + OTO.truoc + 1;
  const vqO = (q: number) => (q < qGiamO ? VO : q < qQuaO ? Math.max(4, Math.sqrt(Math.max(0, VO * VO - 2 * 1.2 * (q - qGiamO)))) : 4);
  const cdOd = tichPhan((_t, q, v, dt) => (q < qQuaO ? vqO(q) : huongToi(v, VO, 1.2, 3, dt)), VO, 60);
  const Od = xe(dgO(x0), cdOd, OTO);
  const qDung = qKhi(dgM, XM, (m) => m[1] >= -NUA - 0.3);
  let pha = 0;
  let tMoc = 0;
  const moc: Record<string, number> = {};
  const qua = (t: number) => diemXe(Od, t, OTO.sau)[0] < XL - XM.nua - 1;
  const cdMd = tichPhan(
    (t, q, v, dt) => {
      if (pha === 0) {
        const nv = huongToi(v, Math.min(VM, kipDung(q, qDung, 2)), 1.5, 8, dt);
        if (nv === 0 && q > qDung - 0.05) {
          pha = 1;
          tMoc = t;
          moc.dung = t;
        }
        return nv;
      }
      if (pha === 1) {
        if (t >= tMoc + 1 && qua(t)) {
          pha = 2;
          moc.di = t;
        }
        return 0;
      }
      return huongToi(v, 6, 1.5, 3, dt);
    },
    VM,
    60,
  );
  const Md = xe(dgM, cdMd, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(moc.di + 7);
  dung.tracks = { p: vet(Md, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = {};
  const tThayMd = timLuc(0, 40, (t) => nhinThay(matXeMay(Md, t), Od.than(t), vatCan), 0.05);
  const tThayOd = timLuc(0, 40, (t) => nhinThay(matOTo(Od, t), Md.than(t), vatCan), 0.05);
  dung.events = evSapXep([
    { t: r2(timLuc(0, 40, (t) => cdMd.v(t) < VM - 0.05)), type: "brake", by: "p" },
    { t: r2(tThayMd), type: "seen", by: "p", target: "h" },
    { t: r2(tThayOd), type: "seen", by: "h", target: "p" },
    { t: r2(moc.dung), type: "wait", by: "p" },
    { t: r2(moc.di), type: "go", by: "p" },
  ]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  docNhan(sc, { p: "Bạn (xe máy đi thẳng)", h: "Ô tô từ đường bên phải" });
  sai.story =
    "Bạn giữ nguyên ≈ 30 km/h đi thẳng qua ngã tư không đèn; tường rào cao ở góc che ô tô đang tới từ bên phải – cả hai thấy nhau khi chỉ còn vài mét.";
  dung.story = "Bạn giảm tốc từ xa, dừng ở mép giao lộ chỗ nhìn được hai phía, nhường ô tô đến từ bên phải qua hẳn rồi mới đi.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Hai xe vào giao lộ cùng lúc; tường rào cao ở góc che nhau tới khi chỉ còn vài mét." };
  return { tVa, moc, tThayM, tThayO, x0 };
}

// ───────────────────────── BM025 ─────────────────────────
/**
 * BM025 – ngã tư không đèn: đường chính 2 làn mỗi chiều (3,5 m), đường ngang 1 làn mỗi chiều; bó vỉa bo 5 m, vỉa hè 2,5 m.
 * Ngân hàng: sai lầm là "rẽ trái THEO XE TRƯỚC mà không kiểm tra làn xe đi thẳng bị che"; giờ cao điểm, dòng xe ngược chiều
 * liên tục, khoảng trống ngắn. Dựng: ô tô gầm cao PHÍA TRƯỚC bạn (cùng chiều về đông, làn trái) đứng ở mép giao lộ chờ rẽ trái
 * vì xe ngược chiều chạy liên tục. Bạn đi làn phải, xi nhan trái, chuyển dần sang làn trái (Điều 15 khoản 2), dừng sau ô tô –
 * thân ô tô che làn ngược chiều phía trước. Có khoảng trống vừa đủ cho ô tô, nó rẽ. Đừng làm: bám theo ô tô rẽ luôn → xe máy
 * đi thẳng ngược chiều (bị che tới lúc đó) lao tới. Nên làm (Điều 15 khoản 3): không bám theo, lên mép giao lộ, dừng nhìn lại,
 * nhường hết xe đi thẳng rồi mới rẽ.
 */
export function vaBM025(sc: SceneJson) {
  const LAN = 3.5;
  const YM = 2 * LAN; // mép đường chính
  const XN = LAN; // nửa bề rộng đường ngang
  const RC = 5;
  const B = 2.5;
  const ground: Vung[] = [nhua(chuNhat(-110, -YM, 110, YM)), nhua(chuNhat(-XN, -100, XN, 100)), nhua(chuNhat(-XN - RC, -YM - RC, XN + RC, YM + RC))];
  for (const sx of [-1, 1] as const) for (const sy of [-1, 1] as const) ground.push(he(heGoc(sx, sy, XN, YM, RC, B, 110)));
  const ngoai: [number, number][] = [
    [-110, -XN - RC],
    [XN + RC, 110],
  ];
  const doc: [number, number][] = [
    [-100, -YM - RC],
    [YM + RC, 100],
  ];
  const markings: Vach[] = [
    ...doanX(0, ngoai, "dashed", "yellow"),
    ...doanX(-LAN, ngoai, "dashed", "white"),
    ...doanX(LAN, ngoai, "dashed", "white"),
    ...doanX(-YM + 0.25, ngoai, "solid", "white", 0.12),
    ...doanX(YM - 0.25, ngoai, "solid", "white", 0.12),
    ...doanY(0, doc, "dashed", "yellow"),
  ];
  const chua: [number, number][] = [[-XN - RC - 3, XN + RC + 3]];
  const objects: Nha[] = [...dayNha(-110, 110, YM + B, 1, chua), ...dayNha(-110, 110, -YM - B, -1, chua)];
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [] });

  // ── ô tô gầm cao PHÍA TRƯỚC bạn, cùng chiều về đông, làn trái, bật xi nhan trái chờ rẽ: mũi xe ở mép giao lộ x = −3,8.
  // Nó đứng chờ vì dòng xe ngược chiều đi thẳng liên tục (Điều 15 khoản 3 – rẽ phải nhường xe đi ngược chiều).
  const XO = -3.8 - SUV.truoc;
  const RO = 6;
  const dgO = duongTrucSau(XO, -LAN / 2, 0, [{ thang: LAN / 2 - RO - XO }, { cung: RO, goc: BAC }, { thang: 100 }]);
  const qOCungXong = LAN / 2 - RO - XO + (RO * Math.PI) / 2;
  const cdOTheo = (tDi: number) => tichPhan((t, q, v, dt) => (t < tDi ? 0 : huongToi(v, q < qOCungXong ? 5.5 : 8, 2.5, 3, dt)), 0, 60);

  // ── dòng xe ngược chiều về tây (đi thẳng): ô tô làn trái y = 1,75, xe máy làn phải y = 5,25, 10 m/s.
  // Đuôi xe qua x = −6 (ra khỏi đường rẽ của ô tô) lúc T → trục sau ban đầu x0 = 10·T − 6 − |sau|.
  const VT = 10;
  const dgT = (x0: number, y: number) => duongTrucSau(x0, y, TAY, [{ thang: 400 }]);
  const deu = (v: number) => tichPhan(() => v, v, 60);
  const x0Qua = (T: number, k: XeCung) => VT * T - 6 + k.sau;
  const C1 = xe(dgT(x0Qua(3.5, OTO), LAN / 2), deu(VT), OTO);
  const C2 = xe(dgT(x0Qua(5.5, XM), 1.5 * LAN), deu(VT), XM);
  const C3 = xe(dgT(x0Qua(8, OTO), LAN / 2), deu(VT), OTO);
  // ô tô rẽ khi đuôi xe cuối của dòng (C3) đã qua + 0,75 s phản xạ
  const tDiO = 8 + PHAN_XA;
  const O = xe(dgO, cdOTheo(tDiO), SUV);
  const tOXong = timLuc(tDiO, 60, (t) => O.truc(t).h >= BAC - 0.01);

  // ── xe máy của bạn: làn phải (y = −5,25) 9 m/s → xi nhan trái, chuyển sang làn trái (y = −1,75) → dừng sau ô tô 2 m
  // → rẽ trái cung 5 m vào làn đi về bắc của đường ngang (x = 1,75)
  const R = 5;
  const doi = doiLan(LAN, 30);
  const dxDoi = 2 * 30 * Math.sin((doi[0] as { goc: number }).goc);
  const X0 = -56;
  const xCung = LAN / 2 - R;
  const dgM = duongTrucSau(X0, -1.5 * LAN, 0, [{ thang: 4 }, ...doi, { thang: xCung - (X0 + 4 + dxDoi) }, { cung: R, goc: BAC }, { thang: 100 }]);
  const qCung = 4 + 2 * 30 * (doi[0] as { goc: number }).goc + xCung - (X0 + 4 + dxDoi);
  const VM = 9;
  const VRE = 4.5;
  const qSauO = qKhi(dgM, XM, (m) => m[0] >= XO + SUV.sau - 2); // mũi xe bạn cách đuôi ô tô 2 m
  const den = (q: number, v: number, dt: number) => huongToi(v, Math.min(VM, kipDung(q, qSauO, 2.5)), 1.5, 3, dt);
  const re = (q: number, v: number, dt: number) => huongToi(v, q < qCung + (R * BAC) / 2 + 2 ? VRE : 7, 2, 3, dt);
  const cdDen = tichPhan((_t, q, v, dt) => den(q, v, dt), VM, 40);
  const tDungSau = timLuc(0, 40, (t) => cdDen.v(t) === 0);
  // Đừng làm: thấy ô tô phía trước lăn bánh là bám theo sau 0,6 s, không nhìn lại làn đối diện
  const tDiP = tDiO + 0.6;
  const cdSai = (tPhanh: number, tDung = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tPhanh ? Math.max(0, v - 5 * dt) : t < tDiP ? den(q, v, dt) : re(q, v, dt)), VM, 40, tDung);

  const VH = 10;
  const KC2 = 26;
  const nha = objects.map(khoi);
  const chan = (t: number) => [...nha, O.than(t)]; // SUV cao 1,75 m > mắt người đi xe máy 1,4 m
  // "thấy" = trong vòng 40 m và đường ngắm không bị nhà / thân ô tô chắn
  const gan = (a: Xe, b: Xe, t: number) => Math.hypot(a.truc(t).x - b.truc(t).x, a.truc(t).y - b.truc(t).y) < 40;
  const M0 = xe(dgM, cdSai(Infinity), XM);
  const hDeu = (x0: number) => xe(dgH(x0), deu(VH), XM);
  const dgH = (x0: number) => dgT(x0, 1.5 * LAN);
  // ô tô rẽ an toàn với nó: đuôi ô tô ra khỏi làn phải ngược chiều (y > 7,5) trước khi mũi xe đi thẳng tới đường rẽ (x = 3)
  const tORaKhoi = timLuc(tDiO, 60, (t) => diemXe(O, t, SUV.sau)[1] > 2 * LAN + 0.5);
  type KQ = { x0: number; tVa: number; tThayM: number; tThayH: number; lech: number };
  let tot: KQ | null = null;
  for (let x0 = 40; x0 <= 200; x0 += 0.25) {
    const H0 = hDeu(x0);
    if (muiXe(H0, tORaKhoi, XM)[0] < 3 + VH * 0.5) continue; // khoảng trống đủ cho ô tô phía trước (dư ≥ 0,5 s)
    if (x0 < x0Qua(5.5, XM) + 12) continue; // sau xe máy C2 cùng làn
    // Đừng làm: bạn mải bám theo ô tô, chỉ nhìn sang làn đối diện khi mũi xe đã qua vạch giữa 0,5 m; xe đi thẳng cũng chỉ coi bạn là
    // nguy hiểm khi bạn lấn sang phần đường của nó (trước đó bạn vẫn ở phần đường mình). Cả hai còn phải không bị che.
    const quaVach = (t: number) => muiXe(M0, t, XM)[1] > 0.5;
    const tThayM = timLuc(tDiP, 30, (t) => quaVach(t) && gan(M0, H0, t) && nhinThay(matXeMay(M0, t), H0.than(t), chan(t)), 0.05);
    const tThayH = timLuc(tDiP, 30, (t) => quaVach(t) && gan(M0, H0, t) && nhinThay(matXeMay(H0, t), M0.than(t), chan(t)), 0.05);
    if (tThayM < 0 || tThayH < 0) continue;
    const M = xe(dgM, cdSai(tThayM + PHAN_XA), XM);
    const H = xe(
      dgH(x0),
      tichPhan(
        phanhLuc(() => VH, tThayH + PHAN_XA, 6),
        VH,
        40,
      ),
      XM,
    );
    const tVa = timLuc(tDiP, 30, (t) => chongLan(M.than(t), H.than(t)));
    if (tVa < 0) continue;
    if (timLuc(0, tVa, (t) => chongLan(O.than(t), H.than(t)) || chongLan(O.than(t), M.than(t))) >= 0) continue;
    const pm = diemXe(M, tVa, 0.6);
    if (pm[1] < LAN + 0.3) continue; // va ở làn phải chiều về tây
    const lech = Math.abs(muiXe(H, tVa, XM)[0] - (pm[0] + 0.35)); // đầu xe đi thẳng chạm hông phải xe bạn
    if (!tot || lech < tot.lech) tot = { x0, tVa, tThayM, tThayH, lech };
  }
  if (!tot) throw new Error("BM025: không tìm được va chạm");
  const { x0, tVa, tThayM, tThayH } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgM, cdSai(tThayM + PHAN_XA, tVa), XM);
  const cdHs = tichPhan(
    phanhLuc(() => VH, tThayH + PHAN_XA, 6),
    VH,
    40,
    tVa + 0.2,
  );
  const Hs = xe(dgH(x0), cdHs, XM);
  // xe thứ hai thấy va chạm → 1 s phản xạ, phanh 6 m/s²
  const H2s = xe(
    dgH(x0 + KC2),
    tichPhan(
      phanhLuc(() => VH, tVa + 1, 6),
      VH,
      40,
    ),
    XM,
  );
  const chung = (d: number) => ({ o: vet(O, d), c1: vet(C1, d), c2: vet(C2, d), c3: vet(C3, d) });
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Hs, sai.duration), h2: vet(H2s, sai.duration), ...chung(sai.duration) };
  const tXN = timLuc(0, 30, (t) => cdDen.q(t) >= 4) - 1;
  sai.xiNhan = { p: [[r2(Math.max(0, tXN)), r2(tVa + 0.3), 1]], o: [[0, r2(tOXong), 1]] };
  const vVa = Math.max(
    kmh(cdSai(tThayM + PHAN_XA).v(tVa)),
    kmh(
      tichPhan(
        phanhLuc(() => VH, tThayH + PHAN_XA, 6),
        VH,
        40,
      ).v(tVa),
    ),
  );
  const cham = diemXe(Ms, tVa, 0.6);
  sai.events = evSai(
    [
      { t: 0, type: "wait", by: "o" },
      { t: r2(Math.max(0, tXN)), type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tDungSau), type: "wait", by: "p" },
      { t: r2(tDiO), type: "go", by: "o" },
      { t: r2(tDiP), type: "go", by: "p" },
      { t: r2(tThayM), type: "seen", by: "p", target: "h" },
      { t: r2(tThayH), type: "seen", by: "h", target: "p" },
      { t: r2(tThayM + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThayH + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: dừng sau ô tô; ô tô rẽ thì KHÔNG bám theo – chờ 1,5 s cho ô tô đi xa rồi chạy chậm lên mép giao lộ (mũi xe x = −3,8,
  // chỗ ô tô vừa đứng), dừng, nhìn cả hai làn ngược chiều; xe đi thẳng nào cách dưới 35 m thì chờ qua hẳn; rồi rẽ
  const H = hDeu(x0);
  const H2 = hDeu(x0 + KC2);
  const qMep = qKhi(dgM, XM, (m) => m[0] >= -3.8);
  let pha = 0;
  let tMoc = 0;
  const moc: Record<string, number> = {};
  const cdD = tichPhan(
    (t, q, v, dt) => {
      const px = muiXe(xe(dgM, { q: () => q, v: () => v }, XM), 0, XM)[0];
      const trong = (h: Xe) => diemXe(h, t, XM.sau)[0] < px - 2 || muiXe(h, t, XM)[0] > px + 35;
      if (pha === 0) {
        const nv = den(q, v, dt);
        if (nv === 0 && q > qSauO - 0.05) {
          pha = 1;
          moc.dung1 = t;
        }
        return nv;
      }
      if (pha === 1) {
        if (t >= tDiO + 1.5) {
          pha = 2;
          moc.nhich = t;
        }
        return 0;
      }
      if (pha === 2) {
        const nv = huongToi(v, Math.min(3, kipDung(q, qMep, 1.5)), 1.5, 3, dt);
        if (nv === 0 && q > qMep - 0.05) {
          pha = 3;
          tMoc = t;
          moc.dung2 = t;
        }
        return nv;
      }
      if (pha === 3) {
        if (t >= tMoc + 1 && trong(H) && trong(H2)) {
          pha = 4;
          moc.di = t;
        }
        return 0;
      }
      return re(q, v, dt);
    },
    VM,
    60,
  );
  const Md = xe(dgM, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(moc.di, 60, (t) => Md.truc(t).y > 14) + 0.5);
  dung.tracks = { p: vet(Md, dung.duration), h: vet(H, dung.duration), h2: vet(H2, dung.duration), ...chung(dung.duration) };
  const tReXong = timLuc(moc.di, 60, (t) => Md.truc(t).h >= BAC - 0.01);
  dung.xiNhan = { p: [[r2(Math.max(0, tXN)), r2(tReXong), 1]], o: [[0, r2(tOXong), 1]] };
  const tThayMd = timLuc(moc.nhich, 40, (t) => gan(Md, H, t) && nhinThay(matXeMay(Md, t), H.than(t), chan(t)), 0.05);
  dung.events = evSapXep([
    { t: 0, type: "wait", by: "o" },
    { t: r2(Math.max(0, tXN)), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(moc.dung1), type: "wait", by: "p" },
    { t: r2(tDiO), type: "go", by: "o" },
    { t: r2(tThayMd), type: "seen", by: "p", target: "h" },
    { t: r2(moc.dung2), type: "wait", by: "p" },
    { t: r2(moc.di), type: "go", by: "p" },
  ]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "o", type: "o_to_suv", role: "obstacle", label: "Ô tô phía trước chờ rẽ trái", color: "#495057" },
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy rẽ trái)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy ngược chiều đi thẳng", color: "#e8590c" },
    { id: "h2", type: "xe_may", role: "traffic", label: "Xe máy đi thẳng phía sau", color: "#f08c00" },
    { id: "c1", type: "o_to_con", role: "traffic", label: "Ô tô ngược chiều", color: "#868e96" },
    { id: "c2", type: "xe_may", role: "traffic", label: "Xe máy ngược chiều", color: "#868e96" },
    { id: "c3", type: "o_to_con", role: "traffic", label: "Ô tô ngược chiều", color: "#868e96" },
  ];
  sai.story =
    "Ô tô phía trước bạn chờ rẽ trái vì xe ngược chiều chạy liên tục. Vừa có khoảng trống, ô tô rẽ; bạn bám theo rẽ luôn mà không nhìn lại làn đối diện – xe máy đi thẳng nãy giờ bị thân ô tô che, lao tới đúng lúc bạn cắt ngang.";
  dung.story =
    "Ô tô rẽ rồi, bạn không bám theo: chạy chậm lên mép giao lộ, dừng, nhìn lại cả hai làn ngược chiều, thấy xe máy đi thẳng đang tới nên nhường hết rồi mới rẽ.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Khoảng trống chỉ vừa đủ cho ô tô phía trước; xe đi thẳng ngược chiều bị thân ô tô che tới khi ô tô rẽ đi.",
  };
  return { tVa, moc, tThayM, tThayH, x0, tDungSau, tDiO, tDiP, tOXong };
}
