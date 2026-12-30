// Bản vá nhóm 7 "Chuyển hướng, quay đầu" (19/12/2026). Dựng lại BM031–BM034 theo lời kể ngân hàng bằng hình học xe thật:
// đường đi trục sau (đoạn thẳng + cung tròn, có cả đoạn lùi khi quay đầu nhiều nhịp), rơ-moóc gập theo khớp nối (huongRoMooc),
// phản xạ 0,75 s rồi mới phanh, va chạm tìm bằng chồng lấn thân xe. Xe lớn không leo vỉa hè / dải phân cách (kiểm trong test).
// Bề rộng làn, bán kính quay, tốc độ, gia tốc, thời gian phản xạ là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, huongRoMooc, r2, thanXe, tron4, type SceneJson, type Track } from "./chung.ts";
import {
  chay,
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
import { diemXe, evSai, evSapXep, huongToi, kipDung, matXeMay, muiXe, nhinThay, PHAN_XA, qKhi, tichPhan, vet, xe, XM, type CD, type Duong } from "./nhom5.ts";

// ───────────────────────── chung ─────────────────────────
/** Đầu kéo container tính từ chốt kéo (= trục sau đầu kéo; tâm đầu kéo cách chốt 2,2 m – vocab hitch). */
const DAU_KEO: XeCung = { sau: -0.9, truoc: 5.3, nua: 1.25 };
const D_ROMOOC = 10.7; // chốt kéo → cụm trục rơ-moóc (12,2/2 + 4,6)
const RM_DAI = 12.2;
/** Xe tải thùng 7,5 m (trục sau cách đuôi 1,9 m, chiều dài cơ sở ≈ 4,5 m). */
const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 };
/** Ô tô con 4,5 × 1,8 m (chiều dài cơ sở 2,7 m). */
const OTO: XeCung = { sau: -0.9, truoc: 3.6, nua: 0.9 };
const B_HE = 3; // vỉa hè

/** Container: đầu kéo theo đường chốt kéo `dg`, chuyển động `cd`; rơ-moóc gập theo khớp nối. */
export function container(dg: Duong, cd: CD, het = 60) {
  const x = xe(dg, cd, DAU_KEO);
  const h2 = huongRoMooc(x.truc, D_ROMOOC, het, dg.tai(0).h);
  const roMooc = (t: number) => {
    const a = x.truc(t);
    return thanXe(a.x, a.y, h2(t), -RM_DAI, 0, 1.25);
  };
  return { ...x, h2, roMooc, cd, vetDu: (d: number) => x.vet(d, h2) };
}
type Cont = ReturnType<typeof container>;
const chamCont = (c: Cont, t: number, than: P[]) => chongLan(than, c.than(t)) || chongLan(than, c.roMooc(t));

/**
 * Dãy khu công nghiệp dọc một bên đường (thay nhà phố – xe container không chạy vào khu dân cư đông nhà): tường rào sát mép
 * sau vỉa hè (mỗi lô 48 m chừa cổng 8 m), cây xanh trong rào, nhà xưởng lùi vào 8 m. `chua`: đoạn x để trống (đường nhánh).
 */
function khuCongNghiep(x0: number, x1: number, yMat: number, phia: 1 | -1, chua: [number, number][] = []): Nha[] {
  const ngoai = (a: number, b: number) => !chua.some(([c, d]) => b > c && a < d);
  const out: Nha[] = [];
  const LO = 48;
  let a: number | null = null;
  const dongTuong = (b: number) => {
    if (a !== null && b - a > 1) out.push({ kind: "wall", shape: "box", x: r2((a + b) / 2), y: r2(yMat + phia * 0.15), l: r2(b - a), w: 0.3, h: 2.2, rot: 0 });
    a = null;
  };
  for (let x = x0; x < x1; x += 0.5) {
    const cong = (((x - x0) % LO) + LO) % LO >= LO - 8;
    if (!cong && ngoai(x, x + 0.5)) a ??= x;
    else dongTuong(x);
  }
  dongTuong(x1);
  for (let x = x0 + 4; x < x1 - 2; x += 9)
    if (ngoai(x - 3, x + 3)) out.push({ kind: "tree", shape: "box", x: r2(x), y: r2(yMat + phia * 2.6), l: 4, w: 4, h: 6, rot: 0 });
  for (let k = 0, xa = x0; xa < x1; xa += LO, k++) {
    const b = Math.min(x1, xa + LO - 10);
    if (b - xa > 20 && ngoai(xa - 2, b + 2))
      out.push({
        kind: "building",
        kieu: "xuong",
        shape: "box",
        x: r2((xa + b) / 2),
        y: r2(yMat + phia * 18),
        l: r2(b - xa),
        w: 20,
        h: k % 2 ? 10 : 8,
        rot: 0,
      });
  }
  return out;
}

/**
 * Ngã tư: đường chính đông – tây nửa bề rộng `hm` (bó vỉa ở y = ±hm), đường ngang bắc – nam nửa bề rộng `hn`, bó vỉa góc bo
 * tròn bán kính `rc`. `nam` / `bac`: có nhánh phía nam / bắc. Trả về các vỉa hè (đa giác) để kiểm leo lề.
 */
export function ngaTu(
  sc: SceneJson,
  o: { hm: number; hn: number; rc: number; nam: boolean; bac: boolean; lanNgang?: number[]; lanChinh?: number[]; dai?: number; kcn?: boolean },
) {
  const { hm, hn, rc } = o;
  const L = o.dai ?? 90;
  const ground: Vung[] = [nhua(chuNhat(-L, -hm, L, hm))];
  const ngoai: [number, number][] = [
    [-L, -hn - rc],
    [hn + rc, L],
  ];
  const markings: Vach[] = [];
  for (const sy of [-1, 1] as const) {
    const co = sy === -1 ? o.nam : o.bac;
    if (co) {
      ground.push(nhua(chuNhat(-hn, sy < 0 ? -L : hm, hn, sy < 0 ? -hm : L)));
      ground.push(
        nhua([
          [-hn - rc, sy * hm],
          [hn + rc, sy * hm],
          [hn, sy * (hm + rc)],
          [-hn, sy * (hm + rc)],
        ]),
      );
      ground.push(he(heGoc(-1, sy, hn, hm, rc, B_HE, L)), he(heGoc(1, sy, hn, hm, rc, B_HE, L)));
      const doc: [number, number][] = [sy < 0 ? [-L, -hm - rc] : [hm + rc, L]];
      markings.push(...doanY(0, doc, "dashed", "yellow"), ...doanY(-hn + 0.25, doc, "solid", "white", 0.12), ...doanY(hn - 0.25, doc, "solid", "white", 0.12));
      for (const x of o.lanNgang ?? []) markings.push(...doanY(x, doc, "dashed", "white", 0.12), ...doanY(-x, doc, "dashed", "white", 0.12));
    } else ground.push(he(chuNhat(-L, sy < 0 ? -hm - B_HE : hm, L, sy < 0 ? -hm : hm + B_HE)));
    markings.push(...doanX(sy * (hm - 0.25), co ? ngoai : [[-L, L]], "solid", "white", 0.12));
  }
  markings.push(...doanX(0, ngoai, "dashed", "yellow"));
  for (const y of o.lanChinh ?? []) markings.push(...doanX(y, ngoai, "dashed", "white", 0.12), ...doanX(-y, ngoai, "dashed", "white", 0.12));
  const chua: [number, number][] = [[-hn - rc - 3, hn + rc + 3]];
  const day = o.kcn ? khuCongNghiep : dayNha;
  const objects: Nha[] = [...day(-L, L, hm + B_HE, 1, o.bac ? chua : []), ...day(-L, L, -hm - B_HE, -1, o.nam ? chua : [])];
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [], bounds: [-45, -30, 35, 20] });
  return ground.filter((g) => g.kind === "sidewalk").map((g) => g.poly);
}

// ───────────────────────── BM031 ─────────────────────────
/**
 * BM031 – đường trong khu công nghiệp (nhà xưởng, tường rào – không phải khu dân cư), hai chiều, mỗi chiều MỘT làn hỗn hợp 5,5 m (không tách làn xe máy) – ngân hàng: "ngã tư rộng vừa đủ cho
 * đầu kéo lấy lái, cạnh góc cua có lề đường". Đường ngang phía nam là đường vào khu công nghiệp, mỗi chiều 2 làn (7 m), góc
 * bo 10 m. Container chạy giữa làn về đông, xe máy của bạn đi sau đuôi rơ-moóc. Tới gần ngã tư container bật xi nhan phải,
 * chậm lại và lấy lái rộng SANG TRÁI (sát tim đường) để đủ chỗ cho rơ-moóc khi rẽ phải → bên phải mở ra khoảng trống ≈ 3 m
 * trông như mời xe máy vượt.
 * Đừng làm (ngân hàng: "thấy container đánh lái rộng thì chen vào khoảng trống bên phải"): bạn tăng ga lách vào khoảng trống
 * để vượt bên phải; đầu kéo rẽ cắt ngang trước mặt, rơ-moóc gập vào phía trong cua quét đúng chỗ khoảng trống.
 * Nên làm (Luật 36 Điều 14 khoản 2: vượt bên trái – chỉ được vượt phải khi xe trước báo rẽ TRÁI; khoản 6 điểm đ: không vượt nơi
 * đường giao nhau): giảm tốc, giữ hẳn phía sau đuôi rơ-moóc
 * (ngoài phạm vi quét), dừng chờ cả rơ-moóc rẽ xong khỏi đường chính rồi mới đi thẳng.
 */
export function vaBM031(sc: SceneJson) {
  const HM = 5.5;
  const HN = 7;
  const RC = 10;
  ngaTu(sc, { hm: HM, hn: HN, rc: RC, nam: true, bac: false, lanNgang: [3.5], kcn: true, dai: 130 });
  // container: chốt kéo giữa làn y = −2,75 → lấy lái sang trái tới y = −1,05 (thân xe lấn tim đường 0,2 m) → rẽ phải R 12 m
  // vào làn trái đường ngang (x = −1,75, chiều về nam)
  const YL = -2.75;
  const YRONG = -1.05;
  const R = 12;
  const XE = -1.75;
  const xCung = XE - R; // điểm bắt đầu cung rẽ
  const doi = doiLan(YRONG - YL, 40);
  const dDoi = 2 * 40 * Math.sin(Math.acos(1 - Math.abs(YRONG - YL) / 80));
  const TRUOC = 34; // đoạn thẳng trước khi lấy lái
  const X0 = xCung - 6 - dDoi - TRUOC;
  const dg = duongTrucSau(X0, YL, 0, [{ thang: TRUOC }, ...doi, { thang: 6 }, { cung: R, goc: Math.PI / 2, phai: true }, { thang: 120 }]);
  const QDOI = TRUOC;
  const QRE = TRUOC + dDoi + 6;
  const QXONG = QRE + (R * Math.PI) / 2;
  const vCont = hoSo([
    [QDOI - 18, 6],
    [QDOI, 3],
    [QXONG, 3],
    [QXONG + 12, 6],
  ]);
  const mk = (tDung?: number) => container(dg, chay(vCont, 60, tDung), 60);
  const C = mk();
  const tXiNhan = r2(timLuc(0, 60, (t) => C.cd.q(t) >= QDOI - 18) - 1);
  const tRe = timLuc(0, 60, (t) => C.cd.q(t) >= QRE);
  const tXongRe = timLuc(tRe, 60, (t) => Math.max(...C.roMooc(t).map(([, y]) => y)) < -HM - 0.3);
  const tLayLai = timLuc(0, 60, (t) => C.cd.q(t) >= QDOI);
  const duoiRM = (c: Cont, t: number) => Math.min(...c.roMooc(t).map(([x]) => x));

  // xe máy của bạn: sau đuôi rơ-moóc khoảng cách d, giữa phần làn bên phải y = −3,5, chạy cùng tốc độ container
  const YXM = -3.5;
  const YKHE = -4.25; // giữa khoảng trống bên phải
  const xm0 = (d: number) => duoiRM(C, 0) - d - XM.truoc;
  // Đừng làm: khoảng trống mở ra (container lấy lái được 1/2) thì lách sang y = −4,25 và tăng ga 6,5 m/s vượt bên phải
  const tMo = timLuc(tLayLai, 60, (t) => C.truc(t).y > (YL + YRONG) / 2);
  const dgS = (d: number) => {
    const C0 = xm0(d);
    const xLach = C0 + C.cd.q(tMo) + 2;
    return duongTrucSau(C0, YXM, 0, [{ thang: xLach - C0 }, ...doiLan(YKHE - YXM, 12), { thang: 200 }]);
  };
  const cdS = (tPhanh: number, tDung = Infinity) =>
    tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : t < tMo ? C.cd.v(t) : huongToi(v, 6.5, 2, 3, dt)), C.cd.v(0), 60, tDung);
  // thấy đầu kéo cắt ngang trước mặt: thân đầu kéo vào dải đường đi của xe máy (y < −3,6) ở phía trước
  type KQ = { d: number; tThay: number; tVa: number; voiRM: boolean };
  let tot: KQ | null = null;
  for (let d = 3; d <= 14; d += 0.1) {
    const M0 = xe(dgS(d), cdS(Infinity), XM);
    const tThay = timLuc(tMo, 60, (t) => C.than(t).some(([x, y]) => y < -3.6 && x > muiXe(M0, t, XM)[0]));
    if (tThay < 0) continue;
    const M = xe(dgS(d), cdS(tThay + PHAN_XA), XM);
    const tVa = timLuc(tMo, 60, (t) => chamCont(C, t, M.than(t)));
    if (tVa < 0) continue;
    const voiRM = chongLan(M.than(tVa), C.roMooc(tVa)) && !chongLan(M.than(tVa), C.than(tVa));
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (!voiRM || v < 2) continue;
    if (!tot || v > cdS(tot.tThay + PHAN_XA).v(tot.tVa)) tot = { d, tThay, tVa, voiRM };
  }
  if (!tot) throw new Error("BM031: không tìm được va chạm với rơ-moóc");
  const { d, tThay, tVa } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Cs = mk(tVa + 0.4);
  const Ms = xe(dgS(d), cdS(tThay + PHAN_XA, tVa), XM);
  sai.tracks = { p: vet(Ms, sai.duration), h: Cs.vetDu(sai.duration) };
  sai.xiNhan = { h: [[tXiNhan, r2(tVa + 0.4), -1]] };
  const vVa = kmh(Math.max(cdS(tThay + PHAN_XA).v(tVa), C.cd.v(tVa)));
  const cham = diemXe(Ms, tVa, XM.truoc / 2);
  sai.events = evSai(
    [
      { t: 0, type: "seen", by: "p", target: "h" },
      { t: tXiNhan, type: "xi_nhan", by: "h", huong: -1 },
      { t: r2(tMo), type: "go", by: "p" },
      { t: r2(tThay), type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: thấy xi nhan phải (+ phản xạ) thì giảm tốc, dừng hẳn sau chỗ đuôi rơ-moóc lúc bắt đầu rẽ ≥ 6 m; chờ cả rơ-moóc
  // rẽ khỏi đường chính 1 s rồi đi thẳng
  const xDung = duoiRM(C, tRe) - 6;
  const dgD = duongTrucSau(xm0(d), YXM, 0, [{ thang: 300 }]);
  const qDung = xDung - XM.truoc - xm0(d);
  const tDi = r2(tXongRe + 1);
  const cdD = tichPhan(
    (t, q, v, dt) =>
      t >= tDi ? huongToi(v, 6, 1.5, 3, dt) : t < tXiNhan + PHAN_XA ? C.cd.v(t) : Math.min(huongToi(v, C.cd.v(t), 1, 3, dt), kipDung(q, qDung, 2)),
    C.cd.v(0),
    60,
  );
  const Md = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 6);
  dung.tracks = { p: vet(Md, dung.duration), h: C.vetDu(dung.duration) };
  dung.xiNhan = { h: [[tXiNhan, r2(timLuc(tRe, 60, (t) => C.truc(t).h < -Math.PI / 2 + 0.05)), -1]] };
  const tCho = timLuc(tXiNhan, 60, (t) => cdD.v(t) === 0);
  dung.events = evSapXep([
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: tXiNhan, type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tXiNhan + PHAN_XA), type: "brake", by: "p" },
    { t: r2(tCho), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_container", role: "hazard", label: "Container lấy lái rộng để rẽ phải", color: "#c92a2a" },
  ];
  sai.story =
    "Container xi nhan phải, chậm lại rồi lấn sang sát tim đường để lấy lái rộng – bên phải mở ra một khoảng trống như mời vượt. Bạn tăng ga lách vào khoảng trống đó; đầu kéo rẽ cắt ngang trước mặt, rơ-moóc gập vào phía trong cua quét đúng chỗ bạn.";
  dung.story =
    "Thấy container xi nhan phải và lấy lái sang trái, bạn hiểu đó là chỗ rơ-moóc sắp quét qua: giảm tốc, dừng hẳn phía sau đuôi rơ-moóc, chờ cả rơ-moóc rẽ xong khỏi đường chính rồi mới đi thẳng.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Khoảng trống bên phải container lấy lái rộng chính là chỗ rơ-moóc gập vào khi rẽ phải." };
  return { d, tVa, tThay, tMo, tDi, vVa };
}

// ───────────────────────── BM034 ─────────────────────────
/**
 * BM034 – cửa kho (ngân hàng: "góc đường hẹp hoặc cửa kho, xe đầu kéo rẽ qua góc vuông"): đường khu công nghiệp hai chiều mỗi chiều một làn
 * hỗn hợp 5,5 m; phía nam là cổng bãi kho hàng – vỉa hè hạ thành sân bê tông phẳng rộng 24 m trước cổng (xe lớn ra vào), hai bên
 * là tường rào. Xe đầu kéo về đông chậm lại, xi nhan phải, rẽ vào bãi; đầu kéo cắt ngang phần đường bên phải trước cổng nên xe
 * đi thẳng phía sau phải chờ. Bánh rơ-moóc đi lẹm vào phía trong cua hơn bánh đầu kéo, cắt qua góc sân bê tông.
 * Đừng làm (ngân hàng: "bám sát phía trong bánh rơ-moóc ở khúc cua"): bạn vượt lên bên phải rơ-moóc rồi dừng sát mép đường ở góc
 * cổng chờ đầu kéo qua – đầu kéo đã qua trước mặt nên tưởng an toàn, nhưng rơ-moóc gập vào cắt góc đúng chỗ bạn đứng.
 * Nên làm (Luật 36 Điều 14 khoản 2: xe trước báo rẽ phải thì không vượt bên phải): giữ khoảng cách, dừng hẳn phía sau đuôi
 * rơ-moóc (ngoài toàn bộ vùng bánh sau cắt góc), chờ cả đoàn xe vào hẳn bãi
 * rồi mới đi thẳng.
 */
export function vaBM034(sc: SceneJson) {
  const HM = 5.5;
  const GA = -18; // sân bê tông trước cổng x ∈ [GA; GB]
  const GB = 6;
  const YR = -HM - B_HE; // tường rào bãi kho
  const L = 90;
  const ground: Vung[] = [
    nhua(chuNhat(-L, -HM, L, HM)),
    he(chuNhat(-L, HM, L, HM + B_HE)),
    he(chuNhat(-L, YR, GA, -HM)),
    he(chuNhat(GB, YR, L, -HM)),
    { kind: "concrete", z: 0.01, poly: chuNhat(GA, YR, GB, -HM) },
    { kind: "concrete", z: 0, poly: chuNhat(-45, -75, 45, YR) },
  ];
  const markings: Vach[] = [
    ...doanX(0, [[-L, L]], "dashed", "yellow"),
    ...doanX(HM - 0.25, [[-L, L]], "solid", "white", 0.12),
    ...doanX(
      -HM + 0.25,
      [
        [-L, GA],
        [GB, L],
      ],
      "solid",
      "white",
      0.12,
    ),
  ];
  const tuong = (xa: number, xb: number, y: number): Nha => ({
    kind: "wall",
    shape: "box",
    x: r2((xa + xb) / 2),
    y,
    l: r2(xb - xa),
    w: 0.3,
    h: 2.2,
    rot: 0,
    label: "Tường rào kho",
  });
  const objects: Nha[] = [
    ...khuCongNghiep(-L, L, HM + B_HE, 1),
    ...khuCongNghiep(-L, -47, YR, -1),
    ...khuCongNghiep(47, L, YR, -1),
    tuong(-45, GA, YR - 0.15),
    tuong(GB, 45, YR - 0.15),
    { kind: "building", shape: "box", x: 24, y: -40, l: 30, w: 18, h: 9, rot: 0, label: "Kho hàng" },
  ];
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [], bounds: [-45, -30, 35, 16] });

  // xe đầu kéo: chốt kéo y = −1,5 (lệch trái trong làn để rẽ) → rẽ phải R 11 m vào bãi (x = −1,5, về nam) → dừng ở chỗ xếp dỡ
  const YL = -1.5;
  const R = 11;
  const XE = -1.5;
  const xCung = XE - R;
  const TRUOC = 55;
  const X0 = xCung - TRUOC;
  const dg = duongTrucSau(X0, YL, 0, [{ thang: TRUOC }, { cung: R, goc: Math.PI / 2, phai: true }, { thang: 60 }]);
  const QRE = TRUOC;
  const QXONG = QRE + (R * Math.PI) / 2;
  const vCont = hoSo([
    [QRE - 24, 6],
    [QRE - 4, 3],
    [QXONG + 4, 3],
    [QXONG + 22, 0],
  ]);
  const mk = (tDung?: number) =>
    container(
      dg,
      chay((q) => Math.max(q < QXONG + 21.9 ? 0.3 : 0, vCont(q)), 60, tDung),
      60,
    );
  const C = mk();
  const tXiNhan = r2(Math.max(0.5, timLuc(0, 60, (t) => C.cd.q(t) >= QRE - 24) - 1));
  const tRe = timLuc(0, 60, (t) => C.cd.q(t) >= QRE);
  const tXongRe = timLuc(tRe, 60, (t) => Math.max(...C.roMooc(t).map(([, y]) => y)) < -HM - 0.3);
  const duoiRM = (t: number) => Math.min(...C.roMooc(t).map(([x]) => x));

  // xe máy của bạn đi thẳng: sau đuôi rơ-moóc 4 m, y = −4,0, cùng tốc độ container. Đừng làm: lách sát mép đường (y = −4,75)
  // vượt bên phải rơ-moóc, dừng ở chỗ gần góc cổng nhất mà đầu kéo không chạm (chờ đầu kéo qua) – nhưng rơ-moóc quét trúng
  const YXM = -4.0;
  const YG = -4.75;
  const xm0 = duoiRM(0) - 4 - XM.truoc;
  const qLach = 6;
  const dLach = 2 * 14 * Math.sin(Math.acos(1 - Math.abs(YG - YXM) / 28));
  const dgS = duongTrucSau(xm0, YXM, 0, [{ thang: qLach }, ...doiLan(YG - YXM, 14), { thang: 200 }]);
  const thanO = (q: number): P[] => {
    const a = dgS.tai(q);
    return thanXe(a.x, a.y, a.h, XM.sau, XM.truoc, XM.nua);
  };
  let qDungS = -1;
  let tVa = -1;
  for (let q = qLach + dLach; dgS.tai(q).x < GB; q += 0.1) {
    const P = thanO(q);
    let dauCham = false;
    let rm = -1;
    for (let t = 0; t <= 60; t += 0.02) {
      if (chongLan(P, C.than(t))) {
        dauCham = true;
        break;
      }
      if (rm < 0 && chongLan(P, C.roMooc(t))) rm = t;
    }
    if (dauCham) break; // xa hơn nữa là đứng trên đường đầu kéo
    if (rm > 0) {
      qDungS = q;
      tVa = r2(rm);
    }
  }
  if (!(tVa > 0)) throw new Error("BM034: không có chỗ đứng chỉ rơ-moóc quét tới");
  const xGoc = dgS.tai(qDungS).x;
  // tới chỗ dừng trước khi rơ-moóc quét tới ≥ 1,5 s: tăng ga 9 m/s vượt rồi phanh êm 3 m/s²
  const cdS = tichPhan((_t, q, v, dt) => (q >= qDungS - 0.02 ? 0 : Math.min(huongToi(v, 9, 1.5, 3, dt), kipDung(q, qDungS, 3))), C.cd.v(0), 60);
  const tToi = timLuc(0, 60, (t) => cdS.v(t) === 0 && cdS.q(t) > qDungS - 0.05);
  if (tToi < 0 || tToi > tVa - 1.5) throw new Error(`BM034: xe máy tới góc muộn (${tToi} / ${tVa})`);
  const Ms0 = xe(dgS, cdS, XM);
  // xe máy không được chạm container trên đường vượt
  if (timLuc(0, tVa - 0.05, (t) => chamCont(C, t, Ms0.than(t)), 0.02) >= 0) throw new Error("BM034: xe máy chạm container khi vượt");
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Cs = mk(tVa + 0.5);
  const Ms = xe(
    dgS,
    tichPhan((t, q, v, dt) => (t > tVa ? 0 : cdS.v(t)), C.cd.v(0), 60),
    XM,
  );
  sai.tracks = { p: vet(Ms, sai.duration), h: Cs.vetDu(sai.duration) };
  sai.xiNhan = { h: [[tXiNhan, r2(tVa + 0.5), -1]] };
  const vVa = kmh(C.cd.v(tVa));
  const cham = diemXe(Ms, tVa, XM.truoc / 2, XM.nua);
  const tQuaDau = timLuc(tToi, 60, (t) => Math.max(...C.than(t).map(([, y]) => y)) < -HM);
  sai.events = evSai(
    [
      { t: 0, type: "seen", by: "p", target: "h" },
      { t: tXiNhan, type: "xi_nhan", by: "h", huong: -1 },
      { t: r2(tToi), type: "wait", by: "p" },
      ...(tQuaDau > 0 ? [{ t: r2(tQuaDau), type: "seen", by: "p", target: "h" }] : []),
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: giữ sau đuôi rơ-moóc, dừng hẳn cách chỗ đuôi rơ-moóc lúc bắt đầu rẽ 6 m; rơ-moóc rẽ khỏi đường chính 1 s thì đi thẳng
  const xDung = duoiRM(tRe) - 6;
  const dgD = duongTrucSau(xm0, YXM, 0, [{ thang: 300 }]);
  const qDung = xDung - XM.truoc - xm0;
  const tDi = r2(tXongRe + 1);
  const cdD = tichPhan(
    (t, q, v, dt) =>
      t >= tDi ? huongToi(v, 6, 1.5, 3, dt) : t < tXiNhan + PHAN_XA ? C.cd.v(t) : Math.min(huongToi(v, C.cd.v(t), 1, 3, dt), kipDung(q, qDung, 2)),
    C.cd.v(0),
    60,
  );
  const Md = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 6);
  dung.tracks = { p: vet(Md, dung.duration), h: C.vetDu(dung.duration) };
  dung.xiNhan = { h: [[tXiNhan, r2(timLuc(tRe, 60, (t) => C.truc(t).h < -Math.PI / 2 + 0.05)), -1]] };
  dung.events = evSapXep([
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: tXiNhan, type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tXiNhan + PHAN_XA), type: "brake", by: "p" },
    { t: r2(timLuc(tXiNhan, 60, (t) => cdD.v(t) === 0)), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_container", role: "hazard", label: "Xe đầu kéo rẽ phải vào cổng kho", color: "#5f3dc4" },
  ];
  sai.story =
    "Xe đầu kéo xi nhan phải, chậm lại để rẽ vào cổng kho. Bạn vượt lên bên phải rơ-moóc rồi dừng sát mép đường ở góc cổng chờ đầu kéo qua. Đầu kéo đi qua trước mặt nên tưởng đã an toàn – nhưng bánh rơ-moóc đi lẹm vào phía trong cua, quét đúng chỗ bạn đứng.";
  dung.story =
    "Thấy xe đầu kéo xi nhan phải, bạn giữ khoảng cách, dừng hẳn phía sau đuôi rơ-moóc – ngoài cả vùng bánh sau cắt góc. Chờ cả đoàn xe vào hẳn bãi kho rồi mới đi thẳng.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Bánh rơ-moóc đi lẹm vào phía trong cua hơn bánh đầu kéo – góc cua là vùng bị quét." };
  return { xGoc, tVa, tToi, tDi, vVa, tRe, tXongRe };
}

// ───────────────────────── BM033 ─────────────────────────
/** Pha thao tác của xe quay đầu nhiều nhịp: chiều (+1 tiến, −1 lùi), độ cong đánh lái (1/m, dương = trái), điều kiện dừng. */
type Pha = { chieu: 1 | -1; k: number; vMax: number; xong: (x: number, y: number, h: number) => boolean; bo?: (x: number, y: number, h: number) => boolean };
/**
 * Xe quay đầu nhiều nhịp: tới điểm bắt đầu (x0, y0, hướng h0) đã dừng hẳn ở thời điểm t0; mỗi pha tăng tốc 1 m/s² tới vMax,
 * giảm tốc 1 m/s² dừng đúng lúc điều kiện thoả (quãng đường tính trước bằng hình học), nghỉ `nghi` s giữa các pha.
 * Trả về tư thế trục sau theo thời gian (lấy mẫu 0,01 s) + tốc độ có dấu.
 */
function quayNhieuNhip(x0: number, y0: number, h0: number, t0: number, pha: Pha[], nghi: number) {
  const ds = 0.01;
  const moc: { t: number; x: number; y: number; h: number; v: number }[] = [];
  let x = x0;
  let y = y0;
  let h = h0;
  let t = t0;
  const lam = pha.filter(() => true);
  for (const [i, p] of lam.entries()) {
    if (p.bo?.(x, y, h)) break;
    if (i > 0) {
      moc.push({ t: t + nghi, x, y, h, v: 0 });
      t += nghi;
    }
    // quãng đường pha (hình học)
    let L = 0;
    let [gx, gy, gh] = [x, y, h];
    while (!p.xong(gx, gy, gh) && L < 60) {
      gx += p.chieu * ds * Math.cos(gh);
      gy += p.chieu * ds * Math.sin(gh);
      gh += p.chieu * ds * p.k;
      L += ds;
    }
    // hồ sơ tốc độ hình thang theo quãng đường (gia tốc 1 m/s²)
    const a = 1;
    const vm = Math.min(p.vMax, Math.sqrt(a * L));
    let s = 0;
    let v = 0;
    const dt = 0.01;
    while (s < L - 1e-4) {
      const conLai = L - s;
      v = Math.min(vm, v + a * dt, Math.sqrt(2 * a * conLai));
      if (v < 0.05 && conLai > 0.001) v = Math.max(v, 0.05);
      const b = Math.min(v * dt, conLai);
      x += p.chieu * b * Math.cos(h);
      y += p.chieu * b * Math.sin(h);
      h += p.chieu * b * p.k;
      s += b;
      t += dt;
      moc.push({ t, x, y, h, v: p.chieu * v });
    }
  }
  const tai = (tt: number) => {
    if (tt <= t0) return { x: x0, y: y0, h: h0, v: 0 };
    if (tt >= moc[moc.length - 1].t) return { ...moc[moc.length - 1] };
    let lo = 0;
    let hi = moc.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (moc[m].t <= tt) lo = m;
      else hi = m;
    }
    const A = moc[lo];
    const B = moc[hi];
    const u = (tt - A.t) / (B.t - A.t || 1);
    return { x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u, h: A.h + (B.h - A.h) * u, v: A.v };
  };
  return { tai, tXong: t, cuoi: { x, y, h } };
}

/**
 * BM033 – phố hẹp hai chiều mỗi chiều một làn 4 m (bó vỉa cách nhau 8 m – 7 m thì ô tô phải quay 5 nhịp), nhà phố hai bên (ngân hàng: "đường phố hẹp, xe ô
 * tô phải đánh lái nhiều nhịp"). Ô tô về đông bật xi nhan trái, chậm lại, dừng rồi quay đầu 3 nhịp: tiến đánh hết lái trái
 * tới sát bó vỉa bên kia → lùi đánh lái phải về sát bó vỉa bên này → tiến đánh lái trái vào làn về tây. Xe máy của bạn đi sau.
 * Đừng làm (ngân hàng: "bám đuôi ô tô đang quay đầu", "áp sát rồi vượt bên trái khi ô tô đang chậm lại"): bạn bám sát rồi lấn
 * sang trái vượt đúng lúc ô tô đánh hết lái sang trái – xe máy ở góc khuất sau trái của ô tô, đầu xe quét vào.
 * Nên làm (Luật 36 Điều 14 khoản 3 + khoản 6 điểm a: chỉ vượt khi xe trước báo rẽ phải, tránh về bên phải – ô tô đang báo rẽ
 * trái nên không được vượt bên trái): giữ khoảng cách, dừng ngoài cả vùng ô tô tiến – lùi,
 * chờ ô tô quay đầu xong vào làn bên kia mới đi tiếp.
 */
export function vaBM033(sc: SceneJson) {
  const HM = 4;
  ngaTu(sc, { hm: HM, hn: 0, rc: 0, nam: false, bac: false, dai: 80 });
  sc.bounds = [-40, -14, 30, 14];
  const YO = -1.75;
  const XQ = 0; // trục sau ô tô lúc bắt đầu quay đầu
  const K = 1 / 4.2; // đánh hết lái: bán kính trục sau 4,2 m (bán kính quay bánh trước ngoài ≈ 5,3 m)
  const CACH = 0.35; // dừng cách bó vỉa
  const thanO = (x: number, y: number, h: number) => thanXe(x, y, h, OTO.sau, OTO.truoc, OTO.nua);
  const maxY = (x: number, y: number, h: number) => Math.max(...thanO(x, y, h).map((p) => p[1]));
  const minY = (x: number, y: number, h: number) => Math.min(...thanO(x, y, h).map((p) => p[1]));
  // tới: 7 m/s, giảm tốc 1,5 m/s² dừng ở XQ; quay đầu: tiến đánh hết lái trái / lùi đánh hết lái phải xen kẽ tới khi đầu xe
  // quay hẳn về tây (mỗi nhịp dừng cách bó vỉa 0,35 m), rồi chuyển vào giữa làn về tây
  const V0 = 7;
  const qTien = 40;
  const X0 = XQ - qTien;
  const dgT = duongTrucSau(X0, YO, 0, [{ thang: 400 }]);
  const cdT = tichPhan((_t, q, v, dt) => Math.min(huongToi(v, V0, 1, 2, dt), kipDung(q, qTien, 1.5)), V0, 60);
  const tDung = timLuc(0.5, 60, (t) => cdT.v(t) === 0);
  const T0 = r2(tDung + 0.8);
  const Q = quayNhieuNhip(
    XQ,
    YO,
    0,
    T0,
    Array.from({ length: 9 }, (_, i): Pha =>
      i % 2 === 0
        ? { chieu: 1, k: K, vMax: 1.6, xong: (x, y, h) => maxY(x, y, h) >= HM - CACH || h >= Math.PI - 0.01, bo: (_x, _y, h) => h >= Math.PI - 0.01 }
        : { chieu: -1, k: -K, vMax: 1.2, xong: (x, y, h) => minY(x, y, h) <= -HM + CACH, bo: (_x, _y, h) => h >= Math.PI - 0.01 },
    ),
    0.8,
  );
  const yTay = Q.cuoi.y;
  const tTay = Q.tXong;
  const xTay = Q.cuoi.x;
  // xong quay đầu: chuyển vào giữa làn về tây (y = HM/2) rồi chạy đi
  const dgTay = duongTrucSau(xTay, yTay, Math.PI, [...doiLan(-(HM / 2 - yTay), 14), { thang: 300 }]);
  const cdTay = tichPhan((t, _q, v, dt) => (t < tTay ? 0 : huongToi(v, 7, 1.5, 3, dt)), 0, 80);
  const truc = (t: number) => {
    if (t <= T0) {
      const a = dgT.tai(cdT.q(t));
      return { x: a.x, y: a.y, h: 0, v: cdT.v(t) };
    }
    if (t <= tTay) return Q.tai(t);
    const a = dgTay.tai(cdTay.q(t));
    return { x: a.x, y: a.y, h: a.h, v: cdTay.v(t) };
  };
  const O = {
    truc,
    than: (t: number) => {
      const a = truc(t);
      return thanO(a.x, a.y, a.h);
    },
    vet: (het: number, tDungVa = Infinity): Track => {
      const out: Track = [];
      const g = (OTO.sau + OTO.truoc) / 2;
      for (let i = 0; i * 0.25 <= het + 1e-9; i++) {
        const t = Math.min(i * 0.25, tDungVa);
        const a = truc(t);
        out.push([i * 0.25, r2(a.x + g * Math.cos(a.h)), r2(a.y + g * Math.sin(a.h)), r2(a.h), r2(i * 0.25 > tDungVa ? 0 : Math.abs(a.v))]);
      }
      return out;
    },
  };
  const tXiNhan = r2(Math.max(0.5, timLuc(0, 60, (t) => cdT.v(t) < V0 - 0.05) - 1));
  const tVaoLan = timLuc(tTay, 80, (t) => truc(t).y >= HM / 2 - 0.05);

  // xe máy của bạn: sau ô tô, phần làn bên phải y = −2,9, 7 m/s
  const YXM = -2.9;
  const YVUOT = 0.6; // lấn sang làn ngược chiều để vượt
  const duoiO = XQ + OTO.sau;
  const dgS = (x0: number) => duongTrucSau(x0, YXM, 0, [{ thang: duoiO - 12 - x0 }, ...doiLan(YVUOT - YXM, 12), { thang: 200 }]);
  const tThay = r2(timLuc(T0, 60, (t) => truc(t).h > 0.08)); // thấy ô tô bắt đầu đánh lái
  const cdS = (tDungVa = Infinity) => tichPhan((t, _q, v, dt) => (t >= tThay + PHAN_XA ? Math.max(0, v - 6 * dt) : huongToi(v, 6, 1, 3, dt)), V0, 60, tDungVa);
  type KQ = { x0: number; tVa: number; v: number };
  let tot: KQ | null = null;
  for (let x0 = -140; x0 <= -20; x0 += 0.25) {
    if (duoiO - 12 - x0 < 0.5) break;
    const M = xe(dgS(x0), cdS(), XM);
    const tVa = timLuc(1, 40, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0 || tVa < T0) continue;
    const v = cdS().v(tVa);
    if (v < 3) continue;
    // xe máy phải đang ở bên trái ô tô (góc khuất sau trái), không đâm từ phía sau
    const a = truc(tVa);
    const m = diemXe(M, tVa, 0.6);
    const ngang = -(m[0] - a.x) * Math.sin(a.h) + (m[1] - a.y) * Math.cos(a.h);
    if (ngang < 0.9) continue;
    if (!tot || v > tot.v) tot = { x0, tVa, v };
  }
  if (!tot) throw new Error("BM033: không tìm được va chạm");
  const { x0, tVa } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgS(x0), cdS(tVa), XM);
  sai.tracks = { p: vet(Ms, sai.duration), h: O.vet(sai.duration, tVa + 0.2) };
  sai.xiNhan = { h: [[tXiNhan, r2(tVa + 0.2), 1]] };
  const vVa = kmh(cdS().v(tVa));
  const cham = diemXe(Ms, tVa, XM.truoc / 2);
  const tLan = timLuc(0, 40, (t) => Ms.truc(t).y > YXM + 0.05);
  sai.events = evSai(
    [
      { t: 0, type: "seen", by: "p", target: "h" },
      { t: tXiNhan, type: "xi_nhan", by: "h", huong: 1 },
      { t: r2(tLan), type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tDung), type: "wait", by: "h" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: giữ phần làn bên phải, giảm tốc khi thấy xi nhan trái, dừng cách đuôi ô tô ≥ 6 m (ngoài cả vùng ô tô lùi), chờ ô tô
  // quay đầu xong vào làn bên kia 1 s rồi đi tiếp
  let xMinO = Infinity;
  for (let t = T0; t <= tTay; t += 0.05)
    xMinO = Math.min(
      xMinO,
      ...O.than(t)
        .filter(([, y]) => y < 0)
        .map(([x]) => x),
    );
  const xDung = Math.min(duoiO, xMinO) - 6;
  const dgD = duongTrucSau(x0, YXM, 0, [{ thang: 300 }]);
  const qDung = xDung - XM.truoc - x0;
  const tDi = r2(tVaoLan + 1);
  const cdD = tichPhan(
    (t, q, v, dt) => (t >= tDi ? huongToi(v, 6, 1.5, 3, dt) : t < tXiNhan + PHAN_XA ? V0 : Math.min(huongToi(v, 4, 1, 2, dt), kipDung(q, qDung, 2))),
    V0,
    60,
  );
  const Md = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 5);
  dung.tracks = { p: vet(Md, dung.duration), h: O.vet(dung.duration) };
  dung.xiNhan = { h: [[tXiNhan, r2(tVaoLan), 1]] };
  dung.events = evSapXep([
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: tXiNhan, type: "xi_nhan", by: "h", huong: 1 },
    { t: r2(tXiNhan + PHAN_XA), type: "brake", by: "p" },
    { t: r2(tDung), type: "wait", by: "h" },
    { t: r2(timLuc(tXiNhan, 60, (t) => cdD.v(t) === 0)), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô quay đầu trên đường hẹp", color: "#1c7ed6" },
  ];
  sai.story =
    "Ô tô phía trước bật xi nhan trái, chậm lại rồi dừng để quay đầu trên phố hẹp. Bạn bám sát rồi lấn sang trái vượt đúng lúc ô tô đánh hết lái sang trái – xe máy nằm ở góc khuất sau trái của ô tô, đầu xe quét vào bạn.";
  dung.story =
    "Thấy ô tô xi nhan trái và chậm lại, bạn giữ khoảng cách, dừng ngoài cả vùng ô tô tiến – lùi. Ô tô tiến, lùi, tiến ba nhịp mới quay đầu xong vào làn bên kia; lúc đó bạn mới đi tiếp.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Ô tô quay đầu đánh hết lái trái: đầu xe quét sang làn bên kia, đúng góc khuất sau trái nơi xe máy vượt.",
  };
  return { x0, tVa, tThay, tDung, tTay, tDi, vVa };
}

// ───────────────────────── BM032 ─────────────────────────
/**
 * BM032 – đường đôi có dải phân cách giữa 2 m, mỗi chiều 3 làn (2 làn ô tô 3,5 m + làn xe máy 2,5 m sát lề), dải phân cách
 * mở một đoạn cho phép quay đầu (ngân hàng: "đường hai chiều có chỗ quay đầu"). Xe tải thùng 7,5 m về đông ở làn trong cùng
 * xi nhan trái, chậm lại, quay đầu qua chỗ mở; cung quay rộng nên thân xe chắn cả hai làn ô tô chiều về tây và mũi xe lấn vào
 * làn xe máy rồi mới vào làn ô tô giữa. Xe máy của bạn chạy về tây ở làn xe máy.
 * Đừng làm (ngân hàng: "cố vượt đầu xe tải đang quay đầu"): thấy xe tải quay đầu chậm, bạn tăng ga lách qua khe giữa mũi xe và
 * bó vỉa; khoảng ngay trước mũi xe cao nằm dưới tầm mắt tài xế (đang nhìn dòng xe hai làn ô tô), mũi xe tiếp tục quét tới.
 * Nên làm: giảm tốc, giữ khoảng cách, dừng ngoài phạm vi quay; chờ xe tải quay đầu xong vào làn rồi mới đi tiếp.
 */
export function vaBM032(sc: SceneJson) {
  const PC = 1; // nửa dải phân cách
  const W = PC + 3.5 + 3.5 + 2.5; // bó vỉa y = ±10,5
  const L = 130; // xe máy xuất phát ≈ 103 m phía đông – đường phải dài hơn
  const YT = -PC - 1.75; // làn trong cùng chiều về đông
  const R = 4.5; // bán kính trục sau khi quay đầu (bánh trước ngoài ≈ 8 m)
  const XQ = 0; // trục sau lúc bắt đầu cung quay
  const OA = XQ - 6; // chỗ mở dải phân cách
  const OB = XQ + 14;
  const ground: Vung[] = [
    nhua(chuNhat(-L, -W, L, W)),
    he(chuNhat(-L, W, L, W + B_HE)),
    he(chuNhat(-L, -W - B_HE, L, -W)),
    { kind: "island", z: 0, poly: chuNhat(-L, -PC, OA, PC) },
    { kind: "island", z: 0, poly: chuNhat(OB, -PC, L, PC) },
  ];
  const lan: [number, number][] = [[-L, L]];
  const markings: Vach[] = [];
  for (const sy of [-1, 1]) {
    markings.push(...doanX(sy * (PC + 3.5), lan, "dashed", "white", 0.12), ...doanX(sy * (PC + 7), lan, "dashed", "white", 0.12));
    markings.push(...doanX(sy * (W - 0.25), lan, "solid", "white", 0.12));
  }
  const objects: Nha[] = [...dayNha(-L, L, W + B_HE, 1), ...dayNha(-L, L, -W - B_HE, -1)];
  for (let x = -L + 4; x <= L - 4; x += 6) if (x < OA - 2 || x > OB + 2) objects.push({ kind: "bush", shape: "box", x, y: 0, l: 1.4, w: 1.2, h: 1, rot: 0 });
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [], bounds: [-40, -16, 45, 16] });
  const daiPC = ground.filter((g) => g.kind === "island").map((g) => g.poly);

  // xe tải: 8 m/s → giảm còn 2,5 m/s trước chỗ quay, cung quay trái 180° bán kính R, ra hướng tây ở y = YT + 2R (làn ô tô giữa)
  const QT = 50;
  const X0 = XQ - QT;
  const dg = duongTrucSau(X0, YT, 0, [{ thang: QT }, { cung: R, goc: Math.PI, phai: false }, { thang: 200 }]);
  const QC = QT + Math.PI * R;
  const vTai = hoSo([
    [QT - 26, 8],
    [QT - 2, 2.5],
    [QC, 2.5],
    [QC + 15, 7],
  ]);
  const mkT = (tDung?: number) => xe(dg, chay(vTai, 60, tDung), TAI);
  const T = mkT();
  const cdT = chay(vTai, 60);
  const tXiNhan = r2(Math.max(0.5, timLuc(0, 60, (t) => cdT.q(t) >= QT - 26) - 1.5));
  const tQuay = timLuc(0, 60, (t) => cdT.q(t) >= QT);
  const tXong = timLuc(0, 60, (t) => cdT.q(t) >= QC);
  const yRa = YT + 2 * R;

  // xe máy của bạn: làn xe máy chiều về tây, 8 m/s
  const YXM = PC + 7 + 1.25;
  const YKHE = W - 0.7; // khe sát bó vỉa
  const V0 = 8;
  const dgM = (x0: number, xLach: number) => duongTrucSau(x0, YXM, Math.PI, [{ thang: x0 - xLach }, ...doiLan(-(YKHE - YXM), 10), { thang: 200 }]);
  // Đừng làm: thấy mũi xe tải sang làn ô tô sát làn mình (y > PC + 3.5) → lách sát bó vỉa, tăng ga 10 m/s cố qua trước mũi xe;
  // thấy mũi xe lấn vào khe trước mặt → phản xạ 0,75 s → phanh 6 m/s²
  const tCo = timLuc(tQuay, 60, (t) => Math.max(...T.than(t).map(([, y]) => y)) > PC + 3.5);
  type KQ = { x0: number; tVa: number; tThay: number; v: number };
  let tot: KQ | null = null;
  for (let x0 = 30; x0 <= 160; x0 += 0.25) {
    const M0x = x0 - V0 * tCo; // vị trí lúc bắt đầu lách
    const dgS = dgM(x0, M0x - 3);
    const cd0 = (tPhanh: number, tDung = Infinity) =>
      tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : t < tCo ? V0 : huongToi(v, 10, 2, 3, dt)), V0, 60, tDung);
    const M0 = xe(dgS, cd0(Infinity), XM);
    const tThay = timLuc(tCo, 60, (t) => T.than(t).some(([x, y]) => y > YKHE - 0.6 && x < muiXe(M0, t, XM)[0]));
    if (tThay < 0) continue;
    const M = xe(dgS, cd0(tThay + PHAN_XA), XM);
    const tVa = timLuc(tCo, 60, (t) => chongLan(M.than(t), T.than(t)));
    if (tVa < 0) continue;
    const v = cd0(tThay + PHAN_XA).v(tVa);
    // va vào phía trước thân xe tải (đầu xe), không đâm vào hông sau
    const dau = diemXe(T, tVa, TAI.truoc - 1);
    const m = diemXe(M, tVa, XM.truoc);
    if (Math.hypot(dau[0] - m[0], dau[1] - m[1]) > 2.6 || v < 3) continue;
    if (!tot || v > tot.v) tot = { x0, tVa, tThay, v };
  }
  if (!tot) throw new Error("BM032: không tìm được va chạm");
  const { x0, tVa, tThay } = tot;
  const dgS = dgM(x0, x0 - V0 * tCo - 3);
  const cdS = (tPhanh: number, tDung = Infinity) =>
    tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : t < tCo ? V0 : huongToi(v, 10, 2, 3, dt)), V0, 60, tDung);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgS, cdS(tThay + PHAN_XA, tVa), XM);
  const Ts = mkT(tVa + 0.3);
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Ts, sai.duration) };
  sai.xiNhan = { h: [[tXiNhan, r2(tVa + 0.3), 1]] };
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tVa));
  const cham = diemXe(Ms, tVa, XM.truoc);
  sai.events = evSai(
    [
      { t: 0, type: "seen", by: "p", target: "h" },
      { t: tXiNhan, type: "xi_nhan", by: "h", huong: 1 },
      { t: r2(tCo), type: "go", by: "p" },
      { t: r2(tThay), type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: thấy xe tải quay đầu cắt sang chiều mình (thân xe qua dải phân cách) → giảm tốc, dừng cách điểm xa nhất về phía đông
  // mà xe tải quét tới ≥ 8 m; xe tải quay đầu xong vào làn 1 s thì đi tiếp (xe tải đã chạy trước, cùng chiều)
  const tCat = timLuc(tQuay, 60, (t) => Math.max(...T.than(t).map(([, y]) => y)) > PC);
  let xMax = -Infinity;
  for (let t = tQuay; t <= tXong + 2; t += 0.05)
    xMax = Math.max(
      xMax,
      ...T.than(t)
        .filter(([, y]) => y > PC + 3.5)
        .map(([x]) => x),
    );
  const xDung = xMax + 8;
  const dgD = duongTrucSau(x0, YXM, Math.PI, [{ thang: 300 }]);
  const qDung = x0 - xDung - XM.truoc;
  const tDi = r2(tXong + 1);
  const cdD = tichPhan(
    (t, q, v, dt) => (t >= tDi ? huongToi(v, 7, 1.5, 3, dt) : t < tCat + PHAN_XA ? V0 : Math.min(huongToi(v, V0, 1, 3, dt), kipDung(q, qDung, 2.5))),
    V0,
    60,
  );
  if (timLuc(0, tCat + PHAN_XA, (t) => cdD.q(t) >= qDung) >= 0) throw new Error("BM032: Nên làm phanh không kịp");
  const Md = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 6);
  dung.tracks = { p: vet(Md, dung.duration), h: vet(T, dung.duration) };
  dung.xiNhan = { h: [[tXiNhan, r2(timLuc(tQuay, 60, (t) => T.truc(t).h >= Math.PI - 0.05)), 1]] };
  dung.events = evSapXep([
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: tXiNhan, type: "xi_nhan", by: "h", huong: 1 },
    { t: r2(tCat), type: "seen", by: "p", target: "h" },
    { t: r2(tCat + PHAN_XA), type: "brake", by: "p" },
    { t: r2(timLuc(tCat, 60, (t) => cdD.v(t) === 0)), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "xe_tai", role: "hazard", label: "Xe tải quay đầu", color: "#f59f00" },
  ];
  sai.story =
    "Xe tải bên kia dải phân cách xi nhan trái, quay đầu qua chỗ mở; cung quay rộng nên thân xe chắn hai làn ô tô chiều bạn, mũi xe lấn vào làn xe máy. Bạn tăng ga lách sát bó vỉa cố qua trước mũi xe – sát mũi xe cao là chỗ tài xế không thấy, mũi xe tiếp tục quét tới.";
  dung.story =
    "Thấy xe tải quay đầu cắt sang chiều mình, bạn giảm tốc, dừng cách xa phạm vi quay. Xe tải quay đầu xong vào làn ô tô và chạy đi, bạn mới đi tiếp ở làn xe máy.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Xe tải quay đầu cần cung rất rộng: mũi xe quét qua cả làn xe máy, khoảng sát mũi xe nằm dưới tầm mắt tài xế.",
  };
  return { x0, tVa, tThay, tCo, tDi, vVa, yRa, daiPC, xMax };
}
