// Bản vá nhóm 18 "Tai nạn và sự cố phương tiện" (27/12/2026): dựng lại BM086, BM088, BM089, BM090 theo lời kể ngân hàng (ngân hàng không có BM087).
// Xe cứu hộ, cảnh sát giao thông, người ôm lốp vẽ ở Sim/SuCo.tsx và Sim/SatLo.tsx. Lúc "nhìn thấy" tính bằng đúng phép tính mảng tím của web.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – BM086: Điều 12 khoản 2, khoản 3 điểm b, c, d (đường vòng, tầm nhìn bị hạn chế, chướng ngại vật); Điều 18 khoản 7 (xe hỏng phải có đèn khẩn cấp hoặc biển);
//  – BM088: Điều 12 khoản 3 điểm b, c; Điều 17 khoản 2 điểm c; Điều 18 khoản 7;
//  – BM089: Điều 14 khoản 3, khoản 6 điểm a; Điều 12 khoản 3 điểm b, c; Điều 17 khoản 2 điểm c;
//  – BM090: Điều 12 khoản 3 điểm a, c, e (người đi bộ đang qua đường, hiện trường vụ tai nạn); Điều 11 khoản 2 điểm a (hiệu lệnh người điều khiển giao thông).
// Bán kính cua, bề rộng đường, tốc độ, gia tốc, khoảng cách đặt biển tam giác là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, dayNha, doanX, he, kmh, nhua, timLuc, vach, type P, type Vach, type Vung } from "./nhom4.ts";
import { BAC, diemXe, huongToi, kipDung, OTO, PHAN_XA, TAY, tichPhan, vet, xe, XM } from "./nhom5.ts";
import { catMoc, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { duongMau, tron } from "./nhom8.ts";
import { banQuanSat, dungHan, ketDung, ketSai, khongCham, phanh, tam } from "./nhom13.ts";
import { lucThay, XA, type Che, type Obj } from "./nhom16.ts";

type Xe1 = ReturnType<typeof xe>;
const hopXe = (x: number, y: number, h: number, L: number, W: number) => thanXe(x, y, h, -L / 2, L / 2, W / 2);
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
/** Biển tam giác cảnh báo đặt phía sau xe hỏng, mặt quay về phía xe đang tới (`h` = hướng đường). */
const tamGiac = (x: number, y: number, h = 0): Obj => hop("triangle", x, y, 0.64, 0.1, 0.6, { rot: r2(h + BAC), label: "Biển cảnh báo" });
/** Cọc tiêu + dây rào chặn ngang sau đuôi xe hỏng (chủ dự án 27/12, BM088: tới gần xe vẫn phải có thứ chặn, báo – không chỉ một biển tam giác ở xa). */
const raoSau = (poly: P[]): Obj => ({ ...hop("rao_day", 0, 0, 1, 1, 0.9), kieu: "rao_day", shape: "poly", poly: poly.map(([x, y]): P => [r2(x), r2(y)]) });
/** Xe ngược chiều chỉ có ở Nên làm: đứng khuất ở đầu cảnh tới `t0` rồi mới chạy. */
const tuLuc = (v: number, t0: number, qHet = 170) => tichPhan((t, q) => (t < t0 || q > qHet ? 0 : v), 0, 90);
/** Chạy tới gần thì giảm còn `vCham`, dừng ở quãng `qD`, từ `tDi` đi tiếp với tốc độ `vQua`. */
const dungRoiDi = (V: number, vCham: number, qD: number, tDi: number, vQua: number) =>
  tichPhan((t, q, v, dt) => (t < 0.8 ? V : t < tDi ? Math.min(huongToi(v, vCham, 1, 1.6, dt), kipDung(q, qD, 1.6)) : huongToi(v, vQua, 0.9, 2, dt)), V, 90);
const phang = { terrain: null, den: undefined, labels: [], env: { time: "day", weather: "clear" } };

// ───────────────────────── BM086 ─────────────────────────
/**
 * BM086 – đường qua khu dân cư, cua phải gần 90° bán kính 28 m, tường rào và nhà che phía trong cua; ô tô chết máy nép mép phải ngay sau cua, biển tam giác
 * đặt quá sát xe. Đừng làm: vào cua ≈ 40 km/h, ôm sát mép trong → ra cua mới thấy xe hỏng.
 * Nên làm: giảm còn 18 km/h trước cua, thấy xe hỏng từ xa, tránh rộng hơn 1 m mà không đè vạch liền, không phải dừng.
 */
export function vaBM086(sc: SceneJson) {
  const R = 28;
  const GOC = 1.5;
  const M = 3.6;
  const LE = 1.2; // lề sỏi
  const cuoi = GOC * R;
  const d: P = [Math.cos(GOC), -Math.sin(GOC)];
  const song = (s: number, a = -XA, b = XA, n = 28): P[] => {
    const c = cungTron(0, -R, R + s, BAC, BAC - GOC, n);
    const e = c[c.length - 1];
    return [[a, s], ...c, [r2(e[0] + b * d[0]), r2(e[1] + b * d[1])]];
  };
  /** Điểm trên đường: u = quãng dọc tim đường (0 = đầu cua), s = lệch trái tim đường. */
  const diem = (u: number, s: number): P => {
    if (u < 0) return [u, s];
    const a = Math.min(u / R, GOC);
    const du = Math.max(0, u - cuoi);
    return [(R + s) * Math.sin(a) + du * d[0], -R + (R + s) * Math.cos(a) + du * d[1]];
  };
  const huong = (u: number) => -Math.min(Math.max(u, 0) / R, GOC);
  const dai = (a: number, b: number, kind: string): Vung => ({ kind, z: 0, poly: [...song(a), ...song(b).reverse()] });
  // tường rào men phía trong cua, nhà sau tường; phía ngoài cua là vườn cây
  const TUONG = -(M + LE + 0.25);
  const doanTuong = (a: number, b: number): Obj => {
    const [p, q] = [diem(a, TUONG), diem(b, TUONG)];
    return hop("wall", (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, r2(Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.05), 0.2, 2.3, {
      rot: r2(Math.atan2(q[1] - p[1], q[0] - p[0])),
    });
  };
  const moc: number[] = [-70, -58, -46, -34, -22, -11];
  for (let k = 0; k <= 12; k++) moc.push((cuoi * k) / 12);
  for (const k of [11, 22, 34, 46, 58]) moc.push(cuoi + k);
  const tuong = moc.slice(1).map((b, i) => doanTuong(moc[i], b));
  const nhaTrong = (u: number, l: number, h: number): Obj => {
    const [x, y] = diem(u, TUONG - 5.5);
    return hop("building", x, y, l, 7, h, { rot: r2(huong(u)) });
  };
  const nha = [
    nhaTrong(-58, 11, 6.5),
    nhaTrong(-40, 12, 8),
    nhaTrong(-22, 10, 6.5),
    nhaTrong(-7, 9, 7.5),
    nhaTrong(cuoi + 8, 9, 6.5),
    nhaTrong(cuoi + 24, 11, 8),
  ];
  nha.push(hop("building", 10.2, -18.2, 8, 7, 6.5, { rot: r2(-GOC / 2) }));
  const che: Che[] = [...tuong, ...nha].map((o) => ({ day: thanXe(o.x, o.y, o.rot, -o.l / 2, o.l / 2, o.w / 2), dinh: o.h }));
  const uH = cuoi + 6.5; // tâm ô tô hỏng
  const [hx, hy] = diem(uH, -3.15);
  const than = hopXe(hx, hy, -GOC, 4.5, 1.8);
  const uR = uH - 2.25 - 1.6; // rào ngay sau đuôi xe
  const rao = raoSau([diem(uR, -4.4), diem(uR, -2)]);
  Object.assign(sc, phang, {
    ground: [
      { kind: "grass", z: 0, poly: song(-M - LE) },
      { kind: "grass", z: 0, poly: [...song(M + LE), [XA, -XA], [XA, XA], [-XA, XA]] },
      dai(-M - LE, -M, "gravel"),
      dai(-M, M, "asphalt"),
      dai(M, M + LE, "gravel"),
    ],
    markings: [
      vach("solid", "yellow", song(0, -40, 30), 0.15),
      ...doanX(0, [[-105, -40]], "dashed", "yellow"),
      vach("dashed", "yellow", [song(0, 0, XA).at(-1)!, song(0, 0, 30).at(-1)!], 0.15),
      vach("solid", "white", song(M - 0.2), 0.12),
      vach("solid", "white", song(-M + 0.2), 0.12),
    ],
    objects: [
      ...tuong,
      ...nha,
      ...[-62, -48, -34, -20, -6, 9, 22, 35, cuoi + 8, cuoi + 22, cuoi + 36].map((u, i) => cay(...diem(u, M + LE + 2.6 + (i % 2) * 1.6), 5 + (i % 3) * 0.7)),
      { ...tamGiac(...diem(uH - 2.25 - 3.4, -3.55), -GOC), label: undefined },
      rao,
    ],
    signs: [{ code: "W.201b", x: -36, y: -(M + 0.6), facing: 0, label: "Chỗ ngoặt nguy hiểm vòng bên phải" }],
    bounds: [-30, -52, 40, 12],
    camera: { toanCanhDoc: true },
  });
  const X0 = -58;
  const dgS = (s: (u: number) => number) => {
    const t: P[] = [];
    for (let u = X0; u < cuoi + 100; u += 0.15) t.push(diem(u, s(u)));
    return duongMau(t);
  };
  const quangU = (S: Xe1, u: number) => {
    const [x, y] = diem(u, 0);
    let tot = [Infinity, 0];
    for (let t = 0; t < 60; t += 0.02) {
      const k = Math.hypot(S.truc(t).x - x, S.truc(t).y - y);
      if (k < tot[0]) tot = [k, t];
    }
    return r2(tot[1]);
  };
  const thay = (S: Xe1) =>
    r2(
      lucThay(
        (t) => tam(S, t, XM),
        () => [hx, hy],
        () => che,
      ),
    );
  // Đừng làm
  const V = 11; // 40 km/h
  const dgSai = dgS((u) => -1.9 - 0.75 * tron(-22, 4, u));
  const cd = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  const tThay = thay(xe(dgSai, cd(), XM));
  const S1 = xe(dgSai, cd(tThay + PHAN_XA), XM);
  const tVa = r2(timLuc(tThay, 20, (t) => chongLan(S1.than(t), than)) + 0.02);
  if (!(tVa > tThay)) throw new Error("BM086: không va chạm");
  const vVa = kmh(cd(tThay + PHAN_XA).v(tVa));
  const Ss = xe(dgSai, cd(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);

  const moc2 = diem(uR, -2.65);
  rao.nga = {
    cach: "wrong",
    t: r2(timLuc(tThay, tVa, (t) => Math.hypot(diemXe(Ss, t, XM.truoc)[0] - moc2[0], diemXe(Ss, t, XM.truoc)[1] - moc2[1]) < 0.35, 0.02)),
    coc: 1,
  };
  if ((rao.nga as { t: number }).t < 0) throw new Error("BM086: không thấy lúc tông dây rào");

  // Nên làm
  const VD = 5; // 18 km/h
  const YB = -1.9;
  const YQ = -0.75; // cách ô tô hỏng hơn 1 m, chưa tới vạch liền
  const dgD = dgS((u) => YB + (YQ - YB) * tron(uH - 15, uH - 6, u) * (1 - tron(uH + 4, uH + 13, u)));
  const TD0 = xe(
    dgD,
    tichPhan((t, _q, v, dt) => (t < 0.8 ? V : huongToi(v, VD, 1, 2, dt)), V, 90),
    XM,
  );
  const tSeen = thay(TD0);
  const cdD = tichPhan((t, _q, v, dt) => (t < 0.8 ? V : huongToi(v, t < tSeen + PHAN_XA ? VD : 3.2, 1, t < tSeen ? 2 : 1.2, dt)), V, 90);
  const D = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(quangU(D, uH + 17));
  khongCham("BM086", dung.duration, D, [() => hopXe(hx, hy, -GOC, 4.5, 1.8 + 1.8), () => hopXe(...diem(uR, -3.2), -GOC, 0.6, 2.9)]); // chừa ít nhất 0,9 m bên hông
  dung.tracks = { p: vet(D, dung.duration) };
  const tXN = (S: Xe1) => r2(timLuc(0, 40, (t) => S.truc(t).x > -27));
  const tTranh = r2(Math.max(tSeen + 0.4, quangU(D, uH - 17)));
  const tVe = quangU(D, uH + 3);
  dung.xiNhan = {
    p: [
      [tXN(D), r2(tTranh - 0.2), -1],
      [tTranh, quangU(D, uH - 5), 1],
      [tVe, quangU(D, uH + 13), -1],
    ],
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
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô hỏng", color: "#4C6EF5", static: [r2(hx), r2(hy), -GOC], suCo: true },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tXN(D), type: "xi_nhan", by: "p", huong: -1 },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tTranh, type: "xi_nhan", by: "p", huong: 1 },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    "Bạn đi qua biển chỗ ngoặt nguy hiểm mà vẫn vào cua khoảng 40 km/h, ôm sát mép trong. Tường rào và nhà che kín phía sau cua. Ra gần hết cua bạn mới thấy ô tô chết máy nép bên phải, biển cảnh báo và dây rào lại đặt quá sát xe. Bạn phanh nhưng không đủ quãng để dừng, xe tông đứt dây rào rồi đâm vào ô tô.";
  dung.story =
    "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 18 km/h và bật xi nhan phải trước khi vào cua, đi đúng phần đường của mình. Ô tô hỏng hiện ra khi bạn còn đủ quãng để xử lý. Bạn giảm thêm tốc độ, xi nhan trái rồi tránh ra, cách xe hỏng khoảng 1 mét mà không đè vạch liền. Nếu có xe ngược chiều lấn sang hoặc không đủ chỗ thì dừng lại chờ.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Tường rào và nhà phía trong cua che ô tô hỏng; phải đi đủ chậm để dừng được trong quãng đường mình nhìn thấy.",
  };
  return { tThay, tVa, vVa, tSeen, tTranh, tVe, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM088 ─────────────────────────
/**
 * BM088 – đường thẳng ngoài đô thị, ô tô gầm cao nổ lốp nép mép phải, có đèn khẩn cấp và biển tam giác từ xa; người thay lốp ở trước đầu xe ôm lốp bước ra
 * phía lòng đường. Đừng làm: không giảm tốc, đi sát thân xe → người thay lốp vừa hiện ra.
 * Nên làm: giảm tốc từ biển tam giác, dừng nhường ô tô ngược chiều, vòng rộng cách thân xe và người thay lốp hơn 1,5 m.
 */
export function vaBM088(sc: SceneJson) {
  const M = 3.9;
  const LE = 1.4;
  const YH = -3.05; // ô tô hỏng: y ∈ [−4; −2,1]
  const than = hopXe(0, YH, 0, 4.8, 1.9);
  const che: Che[] = [{ day: than, dinh: 1.75 }];
  const RAO: P[] = [
    [-3.2, -4.3],
    [-6.4, -4.3],
    [-6.4, -1.9],
    [-3.2, -1.9],
  ];
  const thanRao = chuNhat(-6.6, -4.5, -3, -1.7);
  const nen = (kind: string, y0: number, y1: number): Vung => ({ kind, z: 0, poly: chuNhat(-120, y0, 120, y1) });
  Object.assign(sc, phang, {
    ground: [nen("grass", -60, -M - LE), nen("grass", M + LE, 60), nen("gravel", -M - LE, -M), nhua(chuNhat(-120, -M, 120, M)), nen("gravel", M, M + LE)],
    markings: [
      ...doanX(0, [[-120, 120]], "dashed", "yellow"),
      ...doanX(M - 0.2, [[-120, 120]], "solid", "white", 0.12),
      ...doanX(-M + 0.2, [[-120, 120]], "solid", "white", 0.12),
    ] as Vach[],
    objects: [
      tamGiac(-24, -3.2),
      raoSau(RAO),
      ...[-62, -47, -33, -18, 14, 28, 43, 58].map((x, i) => cay(x, -(M + LE + 2.6 + (i % 2)), 5 + (i % 3) * 0.6)),
      ...[-55, -40, -25, -9, 6, 21, 36, 51].map((x, i) => cay(x, M + LE + 2.8 + (i % 2), 5 + (i % 3) * 0.6)),
      hop("building", -38, -16, 11, 8, 4.2),
      hop("building", 22, -17, 12, 9, 4.2),
      hop("building", -14, 17, 12, 9, 4.2),
      hop("building", 40, 16, 10, 8, 4.2),
    ],
    signs: [],
    bounds: [-34, -11, 26, 11],
    camera: null,
  });
  const X0 = -58;
  const YB = -1.95;
  const YS = -0.95; // Đừng làm: hông xe máy cách thân ô tô chưa tới 0,8 m
  const V = 7.5; // 27 km/h
  const dgSai = duongTrucSau(X0, YB, 0, [{ thang: 33 }, ...doiLan(YS - YB, 22), { thang: 200 }]);
  const cd = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  const S0 = xe(dgSai, cd(), XM);
  const XN = 3.35; // trước đầu xe
  const Y0 = -2.75;
  const VN = 0.62; // ôm lốp lùi ra chậm
  const buoc = (tB: number): Moc => [
    [0, XN, Y0],
    [tB, XN, Y0],
    [tB + 2 / VN, XN, Y0 + 2],
  ];
  let tot: { tB: number; tThay: number; tVa: number; v: number } | null = null;
  for (let tB = 2; tB < 12; tB += 0.05) {
    const m = buoc(tB);
    const tThay = lucThay(
      (t) => tam(S0, t, XM),
      (t) => viTri(m, t),
      () => che,
      15,
    );
    if (tThay < 1) continue;
    const S = xe(dgSai, cd(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 15, (t) => chongLan(S.than(t), thanNguoi(m, t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2) continue;
    if (viTri(m, tVa)[1] > YS + 0.1) continue; // người thay lốp mới bước ra, không đi qua mặt Bạn
    const v = cd(tThay + PHAN_XA).v(tVa);
    if (v < 2.5) continue;
    if (!tot || v < tot.v) tot = { tB: r2(tB), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM088: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const Ss = xe(dgSai, cd(tThay + PHAN_XA, tVa), XM);
  if (timLuc(0, tVa, (t) => chongLan(Ss.than(t), thanRao), 0.05) >= 0) throw new Error("BM088: Đừng làm quẹt rào");
  const cham = diemXe(Ss, tVa, XM.truoc);

  // Nên làm: dừng cách đuôi xe hỏng 9 m, trước dây rào
  const YQ = 0.55; // hông xe máy cách thân ô tô 2,3 m
  const qD = -2.4 - 9 - XM.truoc - X0;
  const dgD = duongTrucSau(X0, YB, 0, [{ thang: qD + 0.3 }, ...doiLan(YQ - YB, 7), { thang: 9.5 }, ...doiLan(YB - YQ, 11), { thang: 200 }]);
  const tDung = dungHan(dungRoiDi(V, 5, qD, Infinity, 3), 3);
  const VC = 10; // ô tô ngược chiều 36 km/h
  const xC0 = 92;
  const tC = r2(tDung + 1.6 - (xC0 - (X0 + qD)) / VC); // qua mặt Bạn sau khi Bạn đã dừng
  if (tC < 0) throw new Error("BM088: ô tô ngược chiều phải chạy trước đầu cảnh");
  const Cx = xe(duongTrucSau(xC0, 1.95, TAY, [{ thang: 180 }]), tuLuc(VC, tC, 175), OTO);
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Cx, t, OTO.sau)[0] < X0 + qD - 1) + 1.4);
  const D = xe(dgD, dungRoiDi(V, 5, qD, tDi, 3), XM);
  // người thay lốp: ôm lốp từ đầu xe ra bánh trước bên trái, đứng sát hông xe
  const tRa = r2(tDung + 0.8);
  const mD: Moc = [
    [0, XN, Y0],
    [tRa, XN, Y0],
    [tRa + 1.6, XN - 0.3, -1.8],
    [tRa + 4, 1.45, -1.72],
  ];
  const tSeen = r2(
    lucThay(
      (t) => tam(D, t, XM),
      (t) => viTri(mD, t),
      () => che,
      60,
    ),
  );
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x > 16));
  khongCham("BM088", dung.duration, D, [Cx.than, () => thanRao, () => hopXe(0, YH, 0, 5, 1.9 + 2.8), (t) => thanNguoi(mD, t, 1.2)]);
  dung.tracks = { p: vet(D, dung.duration), h: vetNguoi(mD, dung.duration, 0), c: vet(Cx, dung.duration) };
  const tVe = r2(timLuc(tDi, 90, (t) => D.truc(t).x > 3));
  dung.xiNhan = {
    p: [
      [r2(tDi - 1.4), r2(tDi + 3.2), 1],
      [tVe, r2(tVe + 3), -1],
    ],
    c: [],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vetNguoi(catMoc(buoc(tot.tB), tVa), sai.duration, 0) };
  const tXN = r2(33 / V - 1.2);
  sai.xiNhan = { p: [[tXN, r2(tXN + 3), 1]] };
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
    { id: "h", type: "cong_nhan", role: "hazard", label: "Người thay lốp", color: "#F76707", omLop: true },
    { id: "o", type: "o_to_suv", role: "obstacle", label: "Ô tô nổ lốp", color: "#ADB5BD", static: [0, YH, 0], suCo: true, dongCapo: true },
    { id: "c", type: "o_to_con", role: "traffic", label: "Ô tô ngược chiều", color: "#1c7ed6", hien: { right: [0, 999] } },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tDi - 1.4), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDi - 1), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    "Ô tô nổ lốp nép bên phải, có đèn khẩn cấp, biển cảnh báo và cọc tiêu căng dây rào phía sau. Bạn không giảm tốc mà lách qua dây rào rồi đi sát thân xe. Người thay lốp ở phía trước đầu xe đang ôm lốp bước ra, thân xe che kín nên bạn chỉ thấy khi đã quá gần, phanh không kịp.";
  dung.story =
    "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng trước dây rào, nhường ô tô ngược chiều. Trong lúc chờ, bạn thấy người thay lốp ôm lốp ra bánh trước. Đường trống, bạn xi nhan trái, quay đầu nhìn rồi vòng rộng, cách xa thân xe và người thay lốp, đi thật chậm.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Thân ô tô hỏng che người thay lốp ở trước đầu xe; quanh xe hỏng lúc nào cũng có thể có người bước ra.",
  };
  return { ...tot, vVa, tDung, tC, tSeen, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── đường phố có vỉa hè (BM089, BM090) ─────────────────────────
function pho(sc: SceneJson, M: number, HE: number, objects: Obj[], signs: unknown[]) {
  Object.assign(sc, phang, {
    ground: [
      { kind: "sidewalk", z: 0, poly: chuNhat(-110, -M - HE - 12, 110, -M - HE) },
      { kind: "sidewalk", z: 0, poly: chuNhat(-110, M + HE, 110, M + HE + 12) },
      he(chuNhat(-110, -M - HE, 110, -M)),
      he(chuNhat(-110, M, 110, M + HE)),
      nhua(chuNhat(-110, -M, 110, M)),
    ],
    markings: [
      ...doanX(0, [[-110, 110]], "dashed", "yellow"),
      ...doanX(M - 0.2, [[-110, 110]], "solid", "white", 0.12),
      ...doanX(-M + 0.2, [[-110, 110]], "solid", "white", 0.12),
    ] as Vach[],
    objects: [...(dayNha(-105, 105, M + HE, 1) as unknown as Obj[]), ...(dayNha(-105, 105, -M - HE, -1) as unknown as Obj[]), ...objects],
    signs,
  });
}

// ───────────────────────── BM089 ─────────────────────────
/**
 * BM089 – phố hẹp 6,8 m, xe cứu hộ đỗ kéo ô tô hỏng lên bằng dây tời, thợ cứu hộ đứng cạnh dây. Đừng làm: Bạn vượt cả cụm xe theo phần đường ngược chiều, xe
 * cứu hộ che xe máy đang tới. Nên làm: dừng sau biển cảnh báo, nhường xe ngược chiều, nhìn rõ cả cụm xe rồi mới đi chậm qua, cách xa dây kéo.
 */
export function vaBM089(sc: SceneJson) {
  const M = 3.4;
  const YT = -1.35; // xe cứu hộ đứng sát tim phố hẹp: y ∈ [−2,55; −0,15]
  const [XT, XO] = [6.3, -3.1];
  const thanT = hopXe(XT, YT, 0, 7, 2.4);
  const thanO = hopXe(XO, YT, 0, 4.5, 1.8);
  const W: P = [0.95, -0.7]; // thợ cứu hộ cạnh dây kéo
  const thanW = hopXe(W[0], W[1], 0, 0.5, 0.5);
  pho(
    sc,
    M,
    4.4,
    [
      hop("rope", (XO + 2.25 + XT - 3.5) / 2, YT, r2(XT - 3.5 - XO - 2.25 + 0.5), 0.06, 0.06, { z0: 0.52, label: "Dây kéo" }),
      tamGiac(-19, -1.5),
      {
        ...hop("rao_day", 0, 0, 1, 1, 0.9),
        kieu: "rao_day",
        shape: "poly",
        poly: [
          [-6.8, -2.6],
          [-6.8, -0.3],
        ],
      } as Obj,
      ...[-44, -27, 21, 38].flatMap((x) => [cay(x, M + 2, 4.6), cay(x + 6, -M - 2, 4.6)]),
    ],
    [],
  );
  Object.assign(sc, { bounds: [-34, -7, 28, 7], camera: { toanCanhDoc: true } });
  const che: Che[] = [
    { day: thanT, dinh: 2.9 },
    { day: thanO, dinh: 1.45 },
  ];
  const X0 = -60;
  const YB = -2.7;
  const YL = 0.95;
  const YO = 1.6;
  const V = 11; // 40 km/h
  const VO = 10; // 36 km/h
  const R = 12;
  const lenL = 2 * R * Math.sin(Math.acos(1 - (YL - YB) / (2 * R)));
  const xLech = XO - 2.25 - 1.2 - XM.truoc - lenL;
  const dgS = duongTrucSau(X0, YB, 0, [{ thang: xLech - X0 }, ...doiLan(YL - YB, R), { thang: 200 }]);
  const cdS = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  const dgO = (x: number) => duongTrucSau(x, YO, TAY, [{ thang: 400 }]);
  const cdO = (tP = Infinity, tD = Infinity) => phanh(() => VO, VO, tP, 5, tD);
  const S0 = xe(dgS, cdS(), XM);
  const thay = (S: Xe1, O: Xe1) =>
    lucThay(
      (t) => tam(S, t, XM),
      (t) => tam(O, t, XM),
      () => che,
      30,
    );
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = 10; x < 90; x += 0.25) {
    const tThay = thay(S0, xe(dgO(x), cdO(), XM));
    if (tThay < 2) continue;
    const S = xe(dgS, cdS(tThay + PHAN_XA), XM);
    const O = xe(dgO(x), cdO(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 20, (t) => chongLan(S.than(t), O.than(t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2.4) continue;
    const xv = S.truc(tVa).x;
    if (xv < XO - 3 || xv > XT + 2) continue; // chạm nhau ngay cạnh cụm xe cứu hộ
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (!tot || v > tot.v) tot = { x, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM089: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.03);
  const vVa = kmh(tot.v);
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  const Os = xe(dgO(tot.x), cdO(tThay + PHAN_XA, tVa), XM);
  if (timLuc(0, tVa, (t) => [thanT, thanO, thanW].some((k) => chongLan(Ss.than(t), k)), 0.05) >= 0) throw new Error("BM089: Đừng làm quẹt cụm xe");
  const cham = diemXe(Ss, tVa, XM.truoc);

  // Nên làm: dừng sau đuôi ô tô hỏng 7,5 m
  const qD = XO - 2.25 - 7.5 - XM.truoc - X0;
  const YQ = 1.25;
  const dgD = duongTrucSau(X0, YB, 0, [{ thang: qD + 0.3 }, ...doiLan(YQ - YB, 6.5), { thang: 15.5 }, ...doiLan(YB - YQ, 10), { thang: 200 }]);
  const tDung = dungHan(dungRoiDi(V, 5, qD, Infinity, 2.8), 3);
  let xD = NaN;
  let tSeen = 0;
  const choDung = xe(dgD, dungRoiDi(V, 5, qD, Infinity, 2.8), XM);
  for (let x = 15; x < 200; x += 0.5) {
    const t = thay(choDung, xe(dgO(x), cdO(), XM));
    if (t > tDung + 0.8) {
      xD = x;
      tSeen = r2(t);
      break;
    }
  }
  if (Number.isNaN(xD)) throw new Error("BM089: Nên làm không thấy xe ngược chiều");
  const xHien = Math.min(xD, 80);
  const tO = r2((xD - xHien) / VO); // đứng khuất ở cuối phố tới lúc này rồi chạy
  const Od = xe(dgO(xHien), tuLuc(VO, tO), XM);
  const tDi = r2(timLuc(tDung, 60, (t) => diemXe(Od, t, XM.sau)[0] < X0 + qD - 1) + 1.8);
  const D = xe(dgD, dungRoiDi(V, 5, qD, tDi, 2.8), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x > 18));
  khongCham("BM089", dung.duration, D, [Od.than, () => hopXe(XT, YT, 0, 7, 2.4 + 1.6), () => thanO, () => hopXe(W[0], W[1], 0, 1.8, 1.8)]);
  dung.tracks = { p: vet(D, dung.duration), h: vet(Od, dung.duration) };
  const tVe = r2(timLuc(tDi, 90, (t) => D.truc(t).x > XT + 1.5));
  dung.xiNhan = {
    p: [
      [r2(tDi - 1.5), r2(tDi + 3.4), 1],
      [tVe, r2(tVe + 3.2), -1],
    ],
    h: [],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(Os, sai.duration) };
  const tXN = r2((xLech - X0) / V - 1.5);
  sai.xiNhan = { p: [[tXN, tVa, 1]], h: [] };
  ketSai(
    sc,
    tVa,
    [
      { t: tXN, type: "xi_nhan", by: "p", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: tThay, type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
    ],
    cham,
    vVa,
  );
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy ngược chiều", color: "#e8590c", hien: { wrong: [0, 999], right: [tO, 999] } },
    { id: "k", type: "xe_cuu_ho", role: "obstacle", label: "Xe cứu hộ", color: "#FFC20E", static: [XT, YT, 0], suCo: true },
    { id: "o", type: "o_to_con", role: "obstacle", label: "Ô tô hỏng", color: "#7FB3D5", static: [XO, YT, 0] },
    { id: "w", type: "cong_nhan", role: "obstacle", label: "Thợ cứu hộ", color: "#F76707", static: [W[0], W[1], -BAC] },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tDung, type: "wait", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: r2(tDi - 1.5), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDi - 1), type: "nhin", by: "p", huong: 1, den: tDi },
    { t: tDi, type: "go", by: "p" },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    "Xe cứu hộ đang đỗ kéo ô tô hỏng trên phố hẹp. Bạn không giảm tốc mà lách sang trái để vượt cả cụm xe. Xe cứu hộ cao che kín phía trước, tới lúc bạn sang phần đường bên kia mới thấy xe máy ngược chiều. Bên phải là dây kéo và thợ cứu hộ nên không còn chỗ tránh.";
  dung.story =
    "Thấy biển cảnh báo và đèn khẩn cấp, bạn giảm tốc rồi dừng phía sau cụm xe. Bạn nhường xe máy ngược chiều đi qua. Khi đã nhìn rõ cả xe cứu hộ, dây kéo, thợ cứu hộ và đường phía trước trống, bạn xi nhan trái, quay đầu nhìn rồi đi chậm qua, giữ khoảng cách với dây kéo. Không chui qua giữa xe cứu hộ và ô tô đang được kéo.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Xe cứu hộ che xe ngược chiều; giữa hai xe có dây kéo và thợ cứu hộ nên lách ra rồi là không còn chỗ tránh.",
  };
  return { ...tot, vVa, tDung, xD, tSeen, tO, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM090 ─────────────────────────
/**
 * BM090 – va chạm giữa ô tô và xe máy ở phần đường bên kia, đã rào dây, cảnh sát giao thông đang phân luồng; một ô tô dừng lại xem và đám đông trên vỉa hè
 * bên phải che người đi bộ bước xuống đường. Đừng làm: đi ≈ 32 km/h, mải nhìn vụ tai nạn.
 * Nên làm: giảm còn ≈ 10 km/h, đi xa đám đông, dừng nhường người đi bộ rồi đi theo hướng dẫn của cảnh sát giao thông.
 */
export function vaBM090(sc: SceneJson) {
  const M = 4;
  const HE = 3.4;
  const YX = -3; // ô tô dừng xem: y ∈ [−3,95; −2,05]
  const XX = -3.4;
  const thanX = hopXe(XX, YX, 0, 4.8, 1.9);
  const dam: Obj[] = [hop("crowd", -2.2, -M - 1.3, 5.4, 1.6, 1.7), hop("crowd", 4.9, -M - 1.2, 4.2, 1.6, 1.7), hop("crowd", 7.4, M + 1.3, 7.2, 1.6, 1.7)];
  pho(
    sc,
    M,
    HE,
    [
      ...dam,
      {
        ...hop("rao_day", 0, 0, 1, 1, 0.9),
        kieu: "rao_day",
        shape: "poly",
        poly: [
          [3.1, 3.7],
          [3.1, 0.55],
          [6, 0.5],
          [8.9, 0.5],
          [11.8, 0.55],
          [11.8, 3.7],
        ],
      } as Obj,
      ...[-44, -27, 24, 41].flatMap((x) => [cay(x, M + 2.2, 4.8), cay(x + 6, -M - 2.2, 4.8)]),
    ],
    [],
  );
  Object.assign(sc, { bounds: [-32, -8, 24, 8], camera: { toanCanhDoc: true } });
  const che: Che[] = [{ day: thanX, dinh: 1.75 }, ...dam.map((o) => ({ day: hopXe(o.x, o.y, 0, o.l, o.w), dinh: o.h }))];
  const G: P = [13.6, 0.35]; // cảnh sát giao thông
  const thanG = hopXe(G[0], G[1], 0, 0.6, 0.6);
  const X0 = -56;
  const YB = -2;
  const YQ = -0.55;
  const V = 9; // 32 km/h
  const lenR = (R: number) => 2 * R * Math.sin(Math.acos(1 - (YQ - YB) / (2 * R)));
  const xLech = XX - 2.4 - 6 - lenR(30);
  const dgS = duongTrucSau(X0, YB, 0, [{ thang: xLech - X0 }, ...doiLan(YQ - YB, 30), { thang: 200 }]);
  const cd = (tP = Infinity, tD = Infinity) => phanh(() => V, V, tP, 5, tD);
  const S0 = xe(dgS, cd(), XM);
  const XN = 1.35;
  const VN = 1.05;
  const YN = -5.3;
  const buoc = (tB: number): Moc => [
    [0, XN, YN],
    [tB, XN, YN],
    [tB + (M + 1.6 - YN) / VN, XN, M + 1.6],
  ];
  const thay = (S: Xe1, m: Moc) =>
    lucThay(
      (t) => tam(S, t, XM),
      (t) => viTri(m, t),
      () => che,
      30,
    );
  let tot: { tB: number; tThay: number; tVa: number; v: number } | null = null;
  for (let tB = 0.5; tB < 10; tB += 0.05) {
    const m = buoc(tB);
    const tThay = thay(S0, m);
    if (tThay < 1) continue;
    const S = xe(dgS, cd(tThay + PHAN_XA), XM);
    const tVa = timLuc(tThay, 15, (t) => chongLan(S.than(t), thanNguoi(m, t)), 0.02);
    if (tVa < 0 || tVa - tThay < 0.85 || tVa - tThay > 2) continue;
    if (viTri(m, tVa)[1] > YQ + 0.1) continue;
    const v = cd(tThay + PHAN_XA).v(tVa);
    if (v < 3) continue;
    if (!tot || v < tot.v) tot = { tB: r2(tB), tThay, tVa, v };
  }
  if (!tot) throw new Error("BM090: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const Ss = xe(dgS, cd(tThay + PHAN_XA, tVa), XM);
  const cham = diemXe(Ss, tVa, XM.truoc);

  // Nên làm: giảm còn 10 km/h trước ô tô dừng xem; người đi bộ bước ra thì dừng cách 3,5 m
  const lenD = lenR(12);
  const xD0 = XX - 2.4 - 5 - lenD;
  const dgD = duongTrucSau(X0, YB, 0, [{ thang: xD0 - X0 }, ...doiLan(YQ - YB, 12), { thang: XN + 1.5 - xD0 - lenD }, ...doiLan(YB - YQ, 16), { thang: 200 }]);
  const quang = (x: number) => {
    const S = xe(
      dgD,
      tichPhan(() => 1, 1, 120),
      XM,
    );
    return timLuc(0, 119, (t) => S.truc(t).x >= x);
  };
  const qD = quang(XN - 3.5 - XM.truoc);
  const qCham = quang(xD0 - 1);
  const VD = 2.8;
  const cdD = (tS: number, tDi: number) =>
    tichPhan(
      (t, q, v, dt) =>
        t >= tDi
          ? huongToi(v, 2.8, 0.9, 2, dt)
          : Math.min(huongToi(v, t < 0.8 ? V : VD, 1, 1.7, dt), Math.max(VD, kipDung(q, qCham, 1.4)), t > tS + PHAN_XA ? kipDung(q, qD, 1.8) : Infinity),
      V,
      90,
    );
  // người đi bộ bước ra khi Bạn còn cách chỗ dừng khoảng 4 m
  const chayKhong = xe(dgD, cdD(Infinity, Infinity), XM);
  const tToi = timLuc(0, 60, (t) => chayKhong.truc(t).x > XN - 3.5 - XM.truoc - 4.5);
  let mD: Moc = buoc(0);
  let tSeen = -1;
  for (let tB = 1; tB < 40; tB += 0.05) {
    const m = buoc(tB);
    const t = thay(chayKhong, m);
    if (t >= tToi) {
      mD = m;
      tSeen = r2(t);
      break;
    }
  }
  if (tSeen < 0) throw new Error("BM090: Nên làm không thấy người đi bộ");
  const tDung = dungHan(cdD(tSeen, Infinity), tSeen);
  const tDi = r2(timLuc(tDung, 60, (t) => viTri(mD, t)[1] > 1.6) + 0.9);
  const D = xe(dgD, cdD(tSeen, tDi), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDi, 90, (t) => D.truc(t).x > 20));
  khongCham("BM090", dung.duration, D, [() => hopXe(XX, YX, 0, 4.8, 1.9 + 1.6), (t) => thanNguoi(mD, t, 0.8), () => thanG, () => chuNhat(3, 0.4, 12, 3.8)]);
  dung.tracks = { p: vet(D, dung.duration), h: vetNguoi(mD, dung.duration, BAC) };
  const tL = r2(timLuc(0, 60, (t) => D.truc(t).x > xD0) - 2);
  const tVe = r2(
    Math.max(
      tDi - 0.3,
      timLuc(tDi, 90, (t) => D.truc(t).x > XN - 1),
    ),
  );
  dung.xiNhan = {
    p: [
      [tL, r2(tL + 5), 1],
      [tVe, r2(tVe + 4), -1],
    ],
  };
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), h: vetNguoi(catMoc(buoc(tot.tB), tVa), sai.duration, BAC) };
  const tXN = r2((xLech - X0) / V - 1.2);
  sai.xiNhan = { p: [[tXN, r2(tXN + 2.6), 1]] };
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
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Người đi bộ", color: "#e8590c", mauAo: true },
    { id: "x", type: "o_to_suv", role: "obstacle", label: "Ô tô dừng lại xem", color: "#8CB88A", static: [XX, YX, 0] },
    { id: "a", type: "o_to_con", role: "obstacle", label: "Xe bị va chạm", color: "#C0392B", static: [6.4, 2.25, 2.88], suCo: true },
    { id: "b", type: "xe_may", role: "obstacle", label: "Xe bị va chạm", color: "#1c7ed6", static: [10, 2.1, 2.2], khongNguoi: true },
    {
      id: "g",
      type: "cong_nhan",
      role: "obstacle",
      label: "Cảnh sát giao thông",
      color: "#E0B45C",
      static: [G[0], G[1], TAY],
      csgt: true,
      raHieu: { wrong: 0, right: 0 },
    },
  ] as typeof sc.actors;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tL, type: "xi_nhan", by: "p", huong: 1 },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
    { t: tVe, type: "xi_nhan", by: "p", huong: -1 },
  ]);
  banQuanSat(sc);
  sai.story =
    "Phía bên kia đường vừa có va chạm giao thông, một ô tô dừng lại xem và nhiều người đứng trên vỉa hè. Bạn đi qua ở tốc độ hơn 30 km/h, mải nhìn vụ va chạm. Ô tô dừng xem và đám đông che người đi bộ vừa bước xuống đường. Bạn thấy người đó quá muộn, phanh không kịp.";
  dung.story =
    "Từ xa thấy đông người và xe dừng, bạn giảm còn khoảng 10 km/h, đi cách xa ô tô dừng xem và không dừng lại xem. Người đi bộ bước ra từ phía trước ô tô, bạn dừng hẳn, nhường người đó qua. Đường trống, bạn đi tiếp theo hướng dẫn của cảnh sát giao thông. Khi chưa có lực lượng chức năng mà có người bị thương, hãy đứng ở chỗ an toàn và gọi cấp cứu 115.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Ô tô dừng xem và đám đông che người bước xuống đường; người đi bộ cũng đang mải nhìn vụ tai nạn." };
  return { ...tot, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}
