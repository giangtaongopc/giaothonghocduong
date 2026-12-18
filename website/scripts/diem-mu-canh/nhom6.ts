// Bản vá nhóm 6 "Che khuất do xe buýt/xe đưa đón" (18/12/2026). Dựng lại BM027, BM028, BM029, BM030 theo lời kể ngân hàng
// bằng hình học (cách làm nhóm 5): xe đi theo đường trục sau, người đi theo các mốc, tầm nhìn bằng đường ngắm qua thân xe
// buýt / xe đưa đón (cao hơn tầm mắt), phản xạ 0,75 s rồi mới phanh, va chạm tìm bằng chồng lấn thân.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – Điều 12 khoản 3: phải quan sát, giảm tốc độ hoặc dừng lại … điểm e) khu vực có trường học …; điểm h) … khi có tín hiệu
//    xin đường … của xe đi cùng chiều phía trước; điểm i) điểm dừng xe, đỗ xe trên đường bộ có khách đang lên, xuống xe.
//  – Điều 13 khoản 2: chuyển làn phải có tín hiệu báo trước, quan sát bảo đảm khoảng cách an toàn … mới được chuyển làn.
//  – Điều 14 khoản 2: khi vượt các xe phải vượt bên trái.
//  – Điều 30 khoản 1 điểm b: nơi không có đèn, vạch kẻ đường … người đi bộ phải quan sát các xe đang đi tới, chỉ qua đường khi
//    bảo đảm an toàn, khi qua đường phải có tín hiệu bằng tay.
// Bề rộng làn, tốc độ, gia tốc, vị trí cửa xe, thời gian phản xạ là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson, type Track } from "./chung.ts";
import { chuNhat, dayNha, doanX, he, kmh, nhua, timLuc, type Nha, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import {
  OTO,
  PHAN_XA,
  SUV,
  XM,
  diemXe,
  evSai,
  evSapXep,
  huongToi,
  khoi,
  kipDung,
  matOTo,
  matXeMay,
  muiXe,
  nhinThay,
  qKhi,
  tichPhan,
  vet,
  xe,
  type CD,
  type Duong,
  type Xe,
} from "./nhom5.ts";

const BUYT: XeCung = { sau: -2.8, truoc: 8.2, nua: 1.25 }; // xe buýt 11 × 2,5 m (như BM019)
const DUADON: XeCung = { sau: -1.5, truoc: 6.5, nua: 1.15 }; // xe đưa đón 8 × 2,3 m (vocab)
const MAT_BUYT = (x: Xe, t: number) => diemXe(x, t, BUYT.truoc - 0.9, 0.7); // ghế lái bên trái, sát kính trước
/** Mặt cắt đường: mỗi chiều làn ô tô 3,5 m (sát tim) + làn xe máy 2,5 m (sát lề); bó vỉa y = ±6, vỉa hè 3 m. */
const MEP = 6;
const LAN_OTO = -1.75; // giữa làn ô tô chiều về đông
const LAN_XM = -4.75; // giữa làn xe máy chiều về đông
const DUNG_YEN: CD = { q: () => 0, v: () => 0 };
const BAN_KINH_NGUOI = 0.25;

// ───────────────────────── người đi bộ ─────────────────────────
type Moc = [number, number, number][]; // [t, x, y]
const viTri = (moc: Moc, t: number): P => {
  if (t <= moc[0][0]) return [moc[0][1], moc[0][2]];
  for (let i = 0; i < moc.length - 1; i++) {
    const [ta, xa, ya] = moc[i];
    const [tb, xb, yb] = moc[i + 1];
    if (t <= tb) {
      const k = (t - ta) / (tb - ta || 1);
      return [xa + (xb - xa) * k, ya + (yb - ya) * k];
    }
  }
  const c = moc[moc.length - 1];
  return [c[1], c[2]];
};
const thanNguoi = (moc: Moc, t: number, r = BAN_KINH_NGUOI): P[] => {
  const [x, y] = viTri(moc, t);
  return thanXe(x, y, 0, -r, r, r);
};
/** Người đã bước xuống lòng đường (người trên vỉa hè chưa phải mối nguy với xe đang chạy). */
const duoiDuong = (moc: Moc, t: number, mep = MEP) => Math.abs(viTri(moc, t)[1]) < mep - 0.05;
/** Cắt quỹ đạo người ở lúc t (va chạm): sau đó đứng yên. */
const catMoc = (moc: Moc, t: number): Moc => {
  const truoc = moc.filter((m) => m[0] < t);
  const [x, y] = viTri(moc, t);
  return [...truoc, [t, x, y]];
};
/** Quỹ đạo 0,25 s của người theo mốc; h0 hướng lúc đứng yên ban đầu. */
const vetNguoi = (moc: Moc, het: number, h0: number): Track => {
  const out: Track = [];
  let h = h0;
  for (let i = 0; i * 0.25 <= het + 1e-9; i++) {
    const t = i * 0.25;
    const [x, y] = viTri(moc, t);
    const [x2, y2] = viTri(moc, t + 0.25);
    const d = Math.hypot(x2 - x, y2 - y);
    if (d > 0.01) h = Math.atan2(y2 - y, x2 - x);
    out.push([t, r2(x), r2(y), r2(h), r2(d / 0.25)]);
  }
  return out;
};

// ───────────────────────── nền đường phố ─────────────────────────
/** Đường phố hai chiều, nhà hai bên; `tram` = vị trí tâm xe buýt dừng (kẻ vạch 9.2 chữ M + biển I.434a + nhà chờ). */
function duongPho(sc: SceneJson, tram: number | null, nhaNam?: Nha[]) {
  const ground: Vung[] = [nhua(chuNhat(-90, -MEP, 90, MEP)), he(chuNhat(-90, -MEP - 3, 90, -MEP)), he(chuNhat(-90, MEP, 90, MEP + 3))];
  const vienNam: [number, number][] =
    tram === null
      ? [[-90, 90]]
      : [
          [-90, tram - 7.5],
          [tram + 8.5, 90],
        ];
  const markings: Vach[] = [
    ...doanX(0, [[-90, 90]], "dashed", "yellow"),
    ...doanX(-3.5, [[-90, 90]], "dashed", "white", 0.12),
    ...doanX(3.5, [[-90, 90]], "dashed", "white", 0.12),
    ...doanX(-MEP + 0.25, vienNam, "solid", "white", 0.12),
    ...doanX(MEP - 0.25, [[-90, 90]], "solid", "white", 0.12),
  ];
  const objects: Nha[] = [...dayNha(-90, 90, MEP + 3, 1), ...(nhaNam ?? dayNha(-90, 90, -MEP - 3, -1))];
  const signs: SceneJson["signs"] = [];
  if (tram !== null) {
    // vạch 9.2 (QCVN 41:2024 Phụ lục G, Hình G.72): vạch vàng liền chữ M sát mép đường đoạn xe buýt dừng
    const zz: P[] = [[tram - 7.5, -MEP + 0.2]];
    for (let x = tram - 7.5, k = 0; x <= tram + 8.5 + 1e-9; x += 2, k++) zz.push([x, k % 2 === 0 ? -MEP + 2.2 : -MEP + 0.2]);
    zz.push([tram + 8.5, -MEP + 0.2]);
    markings.push({ style: "solid", color: "yellow", w: 0.1, pts: zz });
    objects.push({ kind: "bus_shelter", shape: "box", x: tram + 3.2, y: -MEP - 2.1, l: 4.4, w: 1.3, h: 2.6, rot: 0, label: "Nhà chờ xe buýt" } as Nha);
    signs.push({ code: "I.434a", x: tram + 0.4, y: -MEP - 0.35, facing: 0, label: "Bến xe buýt" });
  }
  Object.assign(sc, { ground, markings, objects, signs, labels: [], bounds: [-40, -16, 45, 12] });
  return objects.filter((o) => o.kind === "building").map(khoi);
}

/** Xe đứng yên: trục sau ở (x, y), hướng đông. */
const dungYen = (x: number, y: number, k: XeCung) => xe(duongTrucSau(x, y, 0, [{ thang: 200 }]), DUNG_YEN, k);

// ───────────────────────── BM028 ─────────────────────────
/**
 * BM028 – xe buýt dừng ở bến (sát lề, chiếm làn xe máy), cửa mở trả khách. Bạn đi xe máy làn xe máy về đông; muốn đi tiếp
 * phải xi nhan trái sang làn ô tô để vượt bên trái (Điều 14 khoản 2). Một hành khách vừa xuống cửa trước, đi vòng ra trước
 * đầu xe buýt để sang đường – thân xe buýt (cao 3,2 m) che hai bên.
 * Đừng làm: giữ ≈ 40 km/h, vượt sát hông xe buýt (cách ≈ 0,4 m) → khách ló ra từ đầu xe buýt, thấy nhau khi chỉ còn vài mét.
 * Nên làm (Điều 12 khoản 3 điểm i): giảm còn ≈ 16 km/h trước bến, vượt cách hông xe buýt ≈ 1 m, nhìn cả hai đầu xe; thấy
 * khách thì dừng nhường, khách qua hẳn rồi mới đi.
 */
export function vaBM028(sc: SceneJson) {
  const XB = 10; // tâm xe buýt
  const YB = -MEP + 0.35 + BUYT.nua; // mép phải xe buýt cách bó vỉa 35 cm
  duongPho(sc, XB);
  const B = dungYen(XB - (BUYT.sau + BUYT.truoc) / 2, YB, BUYT);
  const chan = (t: number) => [B.than(t)];
  const dauBuyt = XB + 5.5;
  const hongTrai = YB + BUYT.nua;

  // khách: xuống cửa trước (x ≈ dauBuyt − 1,5) lúc tX, đi dọc mép vỉa hè ra trước đầu xe buýt 1,1 m rồi băng sang bên kia đường 1,4 m/s
  const xQua = dauBuyt + 1.1;
  const mocKhach = (tX: number): Moc => [
    [tX, dauBuyt - 1.5, -MEP - 0.4],
    [tX + 1.8, xQua, -MEP - 0.4],
    [tX + 1.8 + (MEP + 1.5 - (-MEP - 0.4)) / 1.4, xQua, MEP + 1.5],
  ];

  // xe máy của bạn: làn xe máy, 30 m trước đuôi xe buýt xi nhan trái sang làn ô tô
  const X0 = -50;
  const V0 = 11;
  const dgM = (y: number) => {
    const lech = y - LAN_XM;
    const doi = doiLan(lech, 30);
    return duongTrucSau(X0, LAN_XM, 0, [{ thang: 20 }, ...doi, { thang: 300 }]);
  };
  const YSAI = hongTrai + 0.4 + XM.nua; // cách hông xe buýt 0,4 m
  const dgS = dgM(YSAI);
  const cdSai = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < tPhanh ? V0 : Math.max(0, v - 5 * dt)), V0, 40, tDung);
  const M0 = xe(dgS, cdSai(Infinity), XM);
  type KQ = { tX: number; tVa: number; tThay: number; lech: number };
  let tot: KQ | null = null;
  for (let tX = 0.5; tX <= 10; tX += 0.05) {
    const mk = mocKhach(tX);
    const tThay = timLuc(tX, 30, (t) => duoiDuong(mk, t) && nhinThay(matXeMay(M0, t), thanNguoi(mk, t), chan(t)), 0.05);
    if (tThay < 0) continue;
    const M = xe(dgS, cdSai(tThay + PHAN_XA), XM);
    const tVa = timLuc(tX, 30, (t) => chongLan(M.than(t), thanNguoi(mk, t)));
    if (tVa < 0) continue;
    const [px] = viTri(mk, tVa);
    const lech = Math.abs(muiXe(M, tVa, XM)[0] - (px - BAN_KINH_NGUOI)); // đầu xe máy chạm người
    if (!tot || lech < tot.lech) tot = { tX, tVa, tThay, lech };
  }
  if (!tot) throw new Error("BM028: không tìm được va chạm");
  const { tX, tVa, tThay } = tot;
  const mk = mocKhach(tX);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgS, cdSai(tThay + PHAN_XA, tVa), XM);
  sai.tracks = { p: vet(Ms, sai.duration), bus: vet(B, sai.duration), h: vetNguoi(catMoc(mk, tVa), sai.duration, -Math.PI / 2 + Math.PI) };
  const tXN = timLuc(0, 30, (t) => cdSai(Infinity).q(t) >= 17);
  sai.xiNhan = { p: [[r2(tXN), r2(tXN + 4), 1]] };
  const vVa = kmh(cdSai(tThay + PHAN_XA).v(tVa));
  const cham = viTri(mk, tVa);
  sai.events = evSai(
    [
      { t: 0, type: "wait", by: "bus" },
      { t: r2(tXN), type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tThay), type: "seen", by: "p", target: "h" },
      { t: r2(tThay), type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: cách hông xe buýt ≈ 1 m; phanh đều 2,5 m/s² để tới đuôi xe buýt chỉ còn 4,5 m/s; thấy khách → 0,75 s → phanh dừng trước lối
  // khách đi 1,5 m; khách qua hết nửa đường chiều mình thì đi tiếp
  const YDUNG = hongTrai + 1.0 + XM.nua;
  const dgD = dgM(YDUNG);
  const qDuoi = qKhi(dgD, XM, (m) => m[0] >= dauBuyt - 11); // mũi xe máy ngang đuôi xe buýt
  const qDungKhach = qKhi(dgD, XM, (m) => m[0] >= xQua - BAN_KINH_NGUOI - 1.5);
  const quaLan = (t: number) => viTri(mk, t)[1] > 0.5; // khách đã qua hết nửa đường chiều mình (qua tim đường 0,5 m)
  let tThayD = -1;
  let tDungD = -1;
  let tDiD = -1;
  const cdD = tichPhan(
    (t, q, v, dt) => {
      const M = xe(dgD, { q: () => q, v: () => v }, XM);
      if (tThayD < 0 && t >= tX && duoiDuong(mk, t) && !quaLan(t) && nhinThay(matXeMay(M, t), thanNguoi(mk, t), chan(t))) tThayD = t;
      const vNen = Math.min(V0, Math.sqrt(4.5 * 4.5 + 2 * 2.5 * Math.max(0, qDuoi - q)));
      if (tThayD >= 0 && t >= tThayD + PHAN_XA && !quaLan(t) && q < qDungKhach + 0.5) {
        const nv = huongToi(v, Math.min(vNen, kipDung(q, qDungKhach, 4)), 1.5, 5, dt);
        if (nv === 0 && tDungD < 0) tDungD = t;
        return nv;
      }
      if (tDungD >= 0 && tDiD < 0) tDiD = t;
      return huongToi(v, tDiD >= 0 ? 8 : vNen, 1.5, 2.5, dt);
    },
    V0,
    40,
  );
  const Md = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(
    Math.max(
      timLuc(0, 40, (t) => Md.truc(t).x > xQua + 12),
      timLuc(0, 40, (t) => quaLan(t)) + 1,
    ),
  );
  dung.tracks = { p: vet(Md, dung.duration), bus: vet(B, dung.duration), h: vetNguoi(mk, dung.duration, Math.PI / 2) };
  dung.xiNhan = { p: [[r2(tXN), r2(tXN + 4), 1]] };
  dung.events = evSapXep(
    [
      { t: 0, type: "wait", by: "bus" },
      { t: r2(tXN), type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(timLuc(0, 40, (t) => cdD.v(t) < V0 - 0.05)), type: "brake", by: "p" },
      tThayD >= 0 ? { t: r2(tThayD), type: "seen", by: "p", target: "h" } : null,
      tThayD >= 0 ? { t: r2(tThayD + PHAN_XA), type: "brake", by: "p" } : null,
      tDungD >= 0 ? { t: r2(tDungD), type: "wait", by: "p" } : null,
      tDiD >= 0 ? { t: r2(tDiD), type: "go", by: "p" } : null,
    ].filter(Boolean) as Su[],
  );
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "bus", type: "xe_buyt", role: "obstacle", label: "Xe buýt đang dừng trả khách" },
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy vượt xe buýt)" },
    {
      id: "h",
      type: "nguoi_di_bo",
      role: "hazard",
      label: "Hành khách vừa xuống xe",
      hien: { wrong: [r2(tX), 1e9], right: [r2(tX), 1e9] },
    },
  ];
  sai.story =
    "Xe buýt dừng ở bến trả khách. Bạn xi nhan sang làn ô tô vượt lên nhưng giữ ≈ 40 km/h và đi sát hông xe buýt – hành khách vừa xuống đi vòng ra trước đầu xe để sang đường, hai bên chỉ thấy nhau khi còn vài mét.";
  dung.story =
    "Thấy xe buýt dừng có khách lên xuống, bạn giảm còn ≈ 16 km/h, vượt cách hông xe buýt ≈ 1 m và nhìn cả hai đầu xe; hành khách bước ra trước đầu xe, bạn còn đủ xa để phanh chậm lại, nhường khách qua hết nửa đường rồi mới đi tiếp.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Hành khách ló ra từ trước đầu xe buýt đúng làn xe vượt – thân xe buýt che cả hai phía." };
  return { tX, tVa, tThay, tThayD, tDungD, tDiD };
}

// ───────────────────────── BM030 ─────────────────────────
/**
 * BM030 – xe buýt dừng ở bến nhưng cách bó vỉa 1,3 m (ngân hàng: "khoảng hở mép đường rất hẹp"), cửa giữa mở, khách xuống
 * bước qua khe đó lên vỉa hè. Bên trái xe buýt, dòng ô tô cùng chiều đang lách qua (lý do bạn không vượt bên trái được ngay).
 * Đừng làm: bạn không chờ mà lách vào khe hẹp bên phải xe buýt (cách hông xe và bó vỉa mỗi bên ≈ 0,3 m) – khách bước xuống
 * từ cửa giữa, thân xe buýt che tới lúc khách ló ra → va. Nên làm (Điều 12 khoản 3 điểm i; Điều 14 khoản 2 vượt bên trái):
 * dừng sau đuôi xe buýt, chờ khách xuống hết lên vỉa hè và dòng ô tô qua, xi nhan trái vượt bên trái rồi về làn.
 */
export function vaBM030(sc: SceneJson) {
  const XB = 10;
  const HO = 1.3; // khe giữa hông phải xe buýt và bó vỉa
  const YB = -MEP + HO + BUYT.nua;
  duongPho(sc, XB);
  const B = dungYen(XB - (BUYT.sau + BUYT.truoc) / 2, YB, BUYT);
  const duoiBuyt = XB - 5.5;
  const hongPhai = YB - BUYT.nua;
  const hongTrai = YB + BUYT.nua;
  const chan = (t: number) => [B.than(t)];

  // dòng ô tô cùng chiều 6 m/s, cách nhau 14 m, lách sang trái 0,85 m để qua xe buýt
  const YOTO = hongTrai + 0.4 + OTO.nua;
  const dgC = (x0: number) => duongTrucSau(x0, LAN_OTO, 0, [{ thang: -22 - x0 }, ...doiLan(YOTO - LAN_OTO, 60), { thang: 300 }]);
  const deu = (v: number) => tichPhan(() => v, v, 60);
  const C = [-28, -42, -56].map((x0) => xe(dgC(x0), deu(6), OTO));

  // khách: cửa giữa x = XB − 0,5, bước xuống qua khe lên vỉa hè 1,1 m/s rồi đi về nhà chờ
  const XCUA = XB - 0.5;
  const mocKhach = (tX: number): Moc => [
    [tX, XCUA, hongPhai - BAN_KINH_NGUOI - 0.05],
    [tX + (hongPhai - BAN_KINH_NGUOI - 0.05 - (-MEP - 0.6)) / 1.1, XCUA, -MEP - 0.6],
    [tX + (hongPhai - BAN_KINH_NGUOI - 0.05 - (-MEP - 0.6)) / 1.1 + 3, XB + 3.2, -MEP - 1.2],
  ];

  // xe máy của bạn: làn xe máy về đông 7 m/s
  const X0 = -40;
  const V0 = 7;
  const YKHE = (hongPhai + -MEP) / 2; // giữa khe
  const dgS = duongTrucSau(X0, LAN_XM, 0, [{ thang: 26 }, ...doiLan(YKHE - LAN_XM, 25), { thang: 300 }]);
  const qDuoiS = qKhi(dgS, XM, (m) => m[0] >= duoiBuyt);
  const vSai = (q: number) => Math.min(V0, Math.sqrt(5 * 5 + 2 * 1.5 * Math.max(0, qDuoiS - q)));
  const cdSai = (tPhanh: number, tDung = Infinity) =>
    tichPhan((t, q, v, dt) => (t < tPhanh ? huongToi(v, vSai(q), 1.5, 3, dt) : Math.max(0, v - 5 * dt)), V0, 40, tDung);
  const M0 = xe(dgS, cdSai(Infinity), XM);
  type KQ = { tX: number; tVa: number; tThay: number; lech: number };
  let tot: KQ | null = null;
  for (let tX = 1; tX <= 12; tX += 0.05) {
    const mk = mocKhach(tX);
    const tThay = timLuc(tX, 30, (t) => viTri(mk, t)[1] < hongPhai && nhinThay(matXeMay(M0, t), thanNguoi(mk, t), chan(t)), 0.05);
    if (tThay < 0) continue;
    const M = xe(dgS, cdSai(tThay + PHAN_XA), XM);
    const tVa = timLuc(tX, 30, (t) => chongLan(M.than(t), thanNguoi(mk, t)));
    if (tVa < 0) continue;
    const [px] = viTri(mk, tVa);
    const lech = Math.abs(muiXe(M, tVa, XM)[0] - (px - BAN_KINH_NGUOI));
    if (!tot || lech < tot.lech) tot = { tX, tVa, tThay, lech };
  }
  if (!tot) throw new Error("BM030: không tìm được va chạm");
  const { tX, tVa, tThay } = tot;
  const mk = mocKhach(tX);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgS, cdSai(tThay + PHAN_XA, tVa), XM);
  const xeC = (d: number) => Object.fromEntries(C.map((c, i) => [`c${i + 1}`, vet(c, d)]));
  sai.tracks = { p: vet(Ms, sai.duration), bus: vet(B, sai.duration), h: vetNguoi(catMoc(mk, tVa), sai.duration, -Math.PI / 2), ...xeC(sai.duration) };
  sai.xiNhan = {};
  const vVa = kmh(cdSai(tThay + PHAN_XA).v(tVa));
  const cham = viTri(mk, tVa);
  sai.events = evSai(
    [
      { t: 0, type: "wait", by: "bus" },
      { t: r2(timLuc(0, 30, (t) => M0.truc(t).y < LAN_XM - 0.05)), type: "brake", by: "p" },
      { t: r2(tThay), type: "seen", by: "p", target: "h" },
      { t: r2(tThay), type: "seen", by: "h", target: "p" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: dừng mũi xe cách đuôi xe buýt 6 m (giữa làn xe máy); chờ khách lên hẳn vỉa hè + ô tô cuối qua khỏi chỗ mình
  // vượt; xi nhan trái, vượt bên trái cách hông xe buýt 0,9 m, qua đầu xe buýt 4 m thì xi nhan phải về làn xe máy
  const R = 6;
  const YVUOT = hongTrai + 0.9 + XM.nua;
  const xDung = duoiBuyt - 6 - XM.truoc;
  const vao = doiLan(YVUOT - LAN_XM, R);
  const dxVao = 2 * R * Math.sin((vao[0] as { goc: number }).goc);
  const xQuaDau = XB + 5.5 + 4;
  const dgD = duongTrucSau(X0, LAN_XM, 0, [{ thang: xDung - X0 }, ...vao, { thang: xQuaDau - (xDung + dxVao) }, ...doiLan(LAN_XM - YVUOT, 12), { thang: 300 }]);
  const qDung = xDung - X0;
  const lenHe = (t: number) => t > tX && viTri(mk, t)[1] < -MEP - 0.3;
  const otoQua = (t: number) => C.every((c) => diemXe(c, t, OTO.sau)[0] > xDung + XM.truoc + 3);
  let tDungD = -1;
  let tDiD = -1;
  const cdD = tichPhan(
    (t, q, v, dt) => {
      if (tDiD < 0) {
        const nv = huongToi(v, Math.min(V0, kipDung(q, qDung, 2.5)), 1.5, 3, dt);
        if (nv === 0 && q > qDung - 0.05 && tDungD < 0) tDungD = t;
        if (tDungD >= 0 && t >= tDungD + 1 && lenHe(t) && otoQua(t)) tDiD = t;
        return nv;
      }
      return huongToi(v, q < qDung + 14 ? 3.5 : 6, 1.5, 3, dt);
    },
    V0,
    60,
  );
  const Md = xe(dgD, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(timLuc(tDiD, 60, (t) => Md.truc(t).x > xQuaDau + 14));
  dung.tracks = { p: vet(Md, dung.duration), bus: vet(B, dung.duration), h: vetNguoi(mk, dung.duration, -Math.PI / 2), ...xeC(dung.duration) };
  const tVeLan = timLuc(tDiD, 60, (t) => Md.truc(t).x > xQuaDau - 1);
  dung.xiNhan = {
    p: [
      [r2(tDiD - 1.5), r2(tVeLan - 0.5), 1],
      [r2(tVeLan - 0.5), r2(timLuc(tVeLan, 60, (t) => Md.truc(t).y < LAN_XM + 0.05)), -1],
    ],
  };
  dung.events = evSapXep([
    { t: 0, type: "wait", by: "bus" },
    { t: r2(timLuc(0, 40, (t) => cdD.v(t) < V0 - 0.05)), type: "brake", by: "p" },
    { t: r2(tDungD), type: "wait", by: "p" },
    { t: r2(tDiD - 1.5), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDiD), type: "go", by: "p" },
    { t: r2(tVeLan - 0.5), type: "xi_nhan", by: "p", huong: -1 },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "bus", type: "xe_buyt", role: "obstacle", label: "Xe buýt dừng cách lề" },
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "nguoi_di_bo", role: "hazard", label: "Hành khách bước xuống", hien: { wrong: [r2(tX), 1e9], right: [r2(tX), 1e9] } },
    { id: "c1", type: "o_to_con", role: "traffic", label: "Ô tô cùng chiều", color: "#868e96" },
    { id: "c2", type: "o_to_con", role: "traffic", label: "Ô tô cùng chiều", color: "#868e96" },
    { id: "c3", type: "o_to_con", role: "traffic", label: "Ô tô cùng chiều", color: "#868e96" },
  ];
  sai.story =
    "Xe buýt dừng ở bến nhưng cách lề hơn 1 m; bên trái dòng ô tô đang lách qua. Bạn không chờ mà chen vào khe hẹp bên phải xe buýt – đúng lúc hành khách bước xuống từ cửa giữa, thân xe buýt che tới khi khách ló ra.";
  dung.story =
    "Bạn dừng sau đuôi xe buýt, chờ khách xuống hết lên vỉa hè và dòng ô tô qua, rồi xi nhan trái vượt xe buýt bên trái, cách hông xe ≈ 1 m, qua đầu xe mới xi nhan phải về làn.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Khe giữa xe buýt và bó vỉa là lối khách bước xuống – xe máy chen vào đúng lối đó, thân xe buýt che khách.",
  };
  return { tX, tVa, tThay, tDungD, tDiD };
}

// ───────────────────────── BM029 ─────────────────────────
/**
 * BM029 – bạn ngồi ghế tài xế xe buýt (học sinh quan sát từ chỗ ngồi người lái) đang dừng ở bến sát lề, trả khách xong chuẩn
 * bị rời bến nhập vào làn ô tô (xi nhan trái). Phía sau, xe máy đi làn xe máy – làn bị xe buýt chắn nên lách sang làn ô tô
 * vượt, chạy sát hông trái xe buýt (cách ≈ 0,3 m).
 * Đừng làm (ngân hàng): xe buýt bật xi nhan rồi 1 s sau lăn bánh, không nhìn gương / vùng mù hông trái → đầu xe buýt
 * xoay ra kẹp xe máy. Nên làm (Điều 13 khoản 2 – báo trước, quan sát mới chuyển làn): xi nhan sớm, nhìn gương thấy xe
 * máy đang tới thì chờ xe máy qua hẳn đầu xe mới rời bến; xe máy thấy xi nhan xe buýt thì giảm tốc, giữ cách hông xe
 * ≈ 1 m (Điều 12 khoản 3 điểm h).
 */
export function vaBM029(sc: SceneJson) {
  const XB = 10;
  const YB = -MEP + 0.35 + BUYT.nua;
  duongPho(sc, XB);
  const xTruc = XB - (BUYT.sau + BUYT.truoc) / 2;
  const dgB = duongTrucSau(xTruc, YB, 0, [{ thang: 0.5 }, ...doiLan(LAN_OTO - YB, 40), { thang: 300 }]);
  const cdBuyt = (tDi: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < tDi ? 0 : huongToi(v, 8, 1, 3, dt)), 0, 40, tDung);
  const hongTrai = YB + BUYT.nua;
  const dauBuyt = XB + 5.5;

  // xe máy: làn xe máy về đông 9 m/s, 12 m trước đuôi xe buýt lách sang làn ô tô
  const V0 = 9;
  const dgXM = (x0: number, y: number) =>
    duongTrucSau(x0, LAN_XM, 0, [{ thang: Math.max(0.5, XB - 5.5 - 12 - 20 - x0) }, ...doiLan(y - LAN_XM, 20), { thang: 300 }]);
  const YSAT = hongTrai + 0.3 + XM.nua;
  const T_XN = 4;
  const T_DI_SAI = T_XN + 1;
  const B0 = xe(dgB, cdBuyt(T_DI_SAI), BUYT);
  const cdXMSai = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < tPhanh ? V0 : Math.max(0, v - 5 * dt)), V0, 40, tDung);
  // xe máy chỉ phản ứng khi thấy xe buýt đã lăn bánh (0,75 s sau lúc xe buýt chạy)
  const tPhanhXM = T_DI_SAI + PHAN_XA;
  type KQ = { x0: number; tVa: number; lech: number };
  let tot: KQ | null = null;
  for (let x0 = -110; x0 <= -40; x0 += 0.25) {
    const H = xe(dgXM(x0, YSAT), cdXMSai(tPhanhXM), XM);
    const tVa = timLuc(T_DI_SAI, 20, (t) => chongLan(H.than(t), B0.than(t)));
    if (tVa < 0) continue;
    // đầu xe buýt (góc trước trái) chạm giữa hông phải xe máy
    const goc = diemXe(B0, tVa, BUYT.truoc, BUYT.nua);
    const giua = diemXe(H, tVa, (XM.sau + XM.truoc) / 2);
    const lech = Math.abs(goc[0] - giua[0]);
    if (!tot || lech < tot.lech) tot = { x0, tVa, lech };
  }
  if (!tot) throw new Error("BM029: không tìm được va chạm");
  const { x0, tVa } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Bs = xe(dgB, cdBuyt(T_DI_SAI, tVa + 0.25), BUYT); // tài xế không thấy nên xe còn lăn thêm 0,25 s sau khi chạm
  const Hs = xe(dgXM(x0, YSAT), cdXMSai(tPhanhXM, tVa), XM);
  sai.tracks = { p: vet(Bs, sai.duration), h: vet(Hs, sai.duration) };
  sai.xiNhan = { p: [[T_XN, r2(tVa + 0.3), 1]] };
  const vVa = kmh(cdXMSai(tPhanhXM).v(tVa));
  const cham = diemXe(Bs, tVa, BUYT.truoc, BUYT.nua);
  const tLach = timLuc(0, 30, (t) => Hs.truc(t).y > LAN_XM + 0.05);
  sai.events = evSai(
    [
      { t: 0, type: "wait", by: "p" },
      { t: r2(tLach), type: "xi_nhan", by: "h", huong: 1 },
      { t: T_XN, type: "xi_nhan", by: "p", huong: 1 },
      { t: T_DI_SAI, type: "go", by: "p" },
      { t: r2(T_DI_SAI), type: "seen", by: "h", target: "p" },
      { t: r2(tPhanhXM), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: xe máy thấy xi nhan xe buýt (T_XN + 0,75 s) giảm còn 6 m/s, đi cách hông xe buýt 1 m; tài xế nhìn gương trái
  // thấy xe máy trong vòng 40 m phía sau → chờ; xe máy qua đầu xe buýt 3 m (và đã ≥ 3 s từ lúc xi nhan) mới rời bến
  const YCACH = hongTrai + 1.0 + XM.nua;
  const Hd = xe(
    dgXM(x0, YCACH),
    tichPhan((t, _q, v, dt) => huongToi(v, t < T_XN + PHAN_XA ? V0 : 6, 1.5, 2.5, dt), V0, 60),
    XM,
  );
  const sauLung = (t: number) => muiXe(Hd, t, XM)[0] < dauBuyt + 3 && muiXe(Hd, t, XM)[0] > XB - 5.5 - 40;
  const tThayGuong = timLuc(0, 30, (t) => t >= T_XN && sauLung(t) && nhinThay(MAT_BUYT(B0, t), Hd.than(t), []), 0.05);
  const tQua = timLuc(T_XN, 40, (t) => diemXe(Hd, t, XM.sau)[0] > dauBuyt + 3);
  const tDiD = r2(Math.max(T_XN + 3, tQua + 0.5));
  const Bd = xe(dgB, cdBuyt(tDiD), BUYT);
  const dung = sc.variants.right;
  dung.duration = tron4(tDiD + 7);
  dung.tracks = { p: vet(Bd, dung.duration), h: vet(Hd, dung.duration) };
  const tNhap = timLuc(tDiD, 60, (t) => Bd.truc(t).y > LAN_OTO - 0.05);
  dung.xiNhan = { p: [[T_XN, r2(tNhap), 1]] };
  dung.events = evSapXep([
    { t: 0, type: "wait", by: "p" },
    { t: r2(timLuc(0, 30, (t) => Hd.truc(t).y > LAN_XM + 0.05)), type: "xi_nhan", by: "h", huong: 1 },
    { t: T_XN, type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(T_XN + PHAN_XA), type: "brake", by: "h" },
    { t: r2(tThayGuong < 0 ? T_XN : tThayGuong), type: "seen", by: "p", target: "h" },
    { t: tDiD, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "p", type: "xe_buyt", role: "player", label: "Bạn (ghế tài xế xe buýt rời bến)" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy vượt sát hông trái", color: "#e8590c" },
  ];
  sai.story =
    "Trả khách xong, xe buýt bật xi nhan trái rồi một giây sau đã lăn bánh nhập làn, không nhìn gương và vùng hông trái – xe máy đang vượt sát hông bị đầu xe buýt xoay ra kẹp vào.";
  dung.story =
    "Tài xế xi nhan sớm, nhìn gương trái thấy xe máy đang tới nên chờ; xe máy thấy xi nhan thì giảm tốc, đi cách hông xe buýt ≈ 1 m. Xe máy qua hẳn đầu xe, xe buýt mới rời bến.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Góc trước trái xe buýt xoay ra khi rời bến, đúng chỗ xe máy chạy sát hông." };
  return { x0, tVa, tDiD, tThayGuong };
}

// ───────────────────────── BM027 ─────────────────────────
/**
 * BM027 – đường phố trước cổng trường giờ tan trường (biển W.225 "Trẻ em" hai đầu đoạn), mặt cắt như BM028: mỗi chiều làn ô
 * tô 3,5 m + làn xe máy 2,5 m. Xe đưa đón (8 m, cao 2,9 m) dừng sát lề trước cổng; ngay sau đuôi nó là ô tô gầm cao của phụ
 * huynh đỗ đón con (ngân hàng: "cao ở khung giờ tan trường, có phụ huynh đứng cạnh xe"). Hai xe chiếm làn xe máy nên xe máy
 * đi tới từ phía sau phải xi nhan lách sang trái, chạy ngoài hông hai xe.
 * Đừng làm (ngân hàng): bạn (học sinh) xuống cửa trước, đi dọc mép vỉa hè ra sau đuôi xe đưa đón rồi bước thẳng xuống đường
 * qua khe giữa hai xe – xe máy "lưu thông từ hướng sau đuôi xe" bị ô tô phụ huynh (cao 1,75 m > mắt 1,4 m) và xe đưa đón che,
 * chỉ thấy em khi em ló ra ngoài hông xe.
 * Nên làm (Điều 30 khoản 1 điểm b): ở lại vỉa hè cạnh cổng trường; chờ xe đưa đón đi khỏi, chỗ qua đường không còn xe che,
 * nhìn hai phía, chờ xe máy qua rồi mới giơ tay qua đường.
 */
export function vaBM027(sc: SceneJson) {
  const XV = 8; // tâm xe đưa đón
  const YV = -MEP + 0.3 + DUADON.nua;
  const duoiV = XV - 4;
  const KHE = 2.5; // khe giữa đuôi xe đưa đón và đầu ô tô phụ huynh
  const dauC = duoiV - KHE;
  const YC = -MEP + 0.3 + SUV.nua;
  const tuong = (xa: number, xb: number, label: string): Nha =>
    ({ kind: "wall", shape: "box", x: (xa + xb) / 2, y: -MEP - 3.15, l: xb - xa, w: 0.3, h: 2.2, rot: 0, label }) as Nha;
  const nhaNam: Nha[] = [
    ...dayNha(-90, -28, -MEP - 3, -1),
    ...dayNha(38, 90, -MEP - 3, -1),
    tuong(-26, XV - 3, "Tường rào trường học"),
    tuong(XV + 3, 36, "Tường rào trường học"),
    { kind: "building", shape: "box", x: 5, y: -MEP - 14, l: 40, w: 12, h: 11, rot: 0, label: "Trường học" } as Nha,
  ];
  duongPho(sc, null, nhaNam);
  sc.bounds = [-35, -22, 40, 12];
  sc.signs = [
    { code: "W.225", x: -32, y: -MEP - 0.4, facing: 0, label: "Trẻ em" },
    { code: "W.225", x: 46, y: MEP + 0.4, facing: Math.PI, label: "Trẻ em" },
  ];
  const dgV = duongTrucSau(XV - (DUADON.sau + DUADON.truoc) / 2, YV, 0, [{ thang: 0.5 }, ...doiLan(LAN_OTO - YV, 30), { thang: 300 }]);
  const cdV = (tDi: number) => tichPhan((t, _q, v, dt) => (t < tDi ? 0 : huongToi(v, 7, 1, 3, dt)), 0, 60);
  const V0 = xe(dgV, cdV(Infinity), DUADON);
  const C = dungYen(dauC - SUV.truoc, YC, SUV);
  const R_HS = 0.22;
  const thanHS = (moc: Moc, t: number) => thanNguoi(moc, t, R_HS);

  // học sinh: xuống cửa trước bên phải lúc tX, đi dọc mép vỉa hè ra khe sau đuôi xe đưa đón, bước thẳng xuống đường 1,4 m/s
  const xCua = XV + 2.5;
  const yHe = -MEP - 0.35;
  const xKhe = duoiV - KHE / 2;
  const mocSai = (tX: number): Moc => {
    const tKhe = tX + (xCua - xKhe) / 1.4;
    return [
      [tX, xCua, yHe],
      [tKhe, xKhe, yHe],
      [tKhe + (MEP + 1 - yHe) / 1.4, xKhe, MEP + 1],
    ];
  };

  // xe máy từ phía sau (về đông) ở làn xe máy, 30 m trước ô tô phụ huynh xi nhan trái lách ra ngoài hông hai xe (cách 0,8 m)
  const VM = 8; // ≈ 29 km/h
  const X0 = -70;
  const YM = YV + DUADON.nua + 0.8 + XM.nua;
  const xLach = dauC - SUV.truoc + SUV.sau - 30;
  const dgM = duongTrucSau(X0, LAN_XM, 0, [{ thang: xLach - X0 }, ...doiLan(YM - LAN_XM, 20), { thang: 300 }]);
  const tXN = r2(Math.max(0, (xLach - X0 - 8) / VM));
  const tXNHet = r2((xLach - X0 + 20) / VM);
  const cdMSai = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < tPhanh ? VM : Math.max(0, v - 5 * dt)), VM, 40, tDung);
  const M0 = xe(dgM, cdMSai(Infinity), XM);
  const chan = (t: number) => [V0.than(t), C.than(t)];
  type KQ = { tX: number; tVa: number; tThay: number; v: number };
  let tot: KQ | null = null;
  for (let tX = 0.5; tX <= 12; tX += 0.05) {
    const mk = mocSai(tX);
    const tThay = timLuc(tX, 30, (t) => duoiDuong(mk, t) && nhinThay(matXeMay(M0, t), thanHS(mk, t), chan(t)), 0.05);
    if (tThay < 0) continue;
    const M = xe(dgM, cdMSai(tThay + PHAN_XA), XM);
    const tVa = timLuc(tX, 30, (t) => chongLan(M.than(t), thanHS(mk, t)));
    if (tVa < 0) continue;
    const [px] = viTri(mk, tVa);
    const lech = Math.abs(muiXe(M, tVa, XM)[0] - (px - R_HS)); // đầu xe máy chạm em
    const v = cdMSai(tThay + PHAN_XA).v(tVa);
    if (lech < 0.4 && (!tot || v > tot.v)) tot = { tX, tVa, tThay, v };
  }
  if (!tot) throw new Error("BM027: không tìm được va chạm");
  const { tX, tVa, tThay } = tot;
  const mk = mocSai(tX);
  const tKhe = mk[1][0];
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgM, cdMSai(tThay + PHAN_XA, tVa), XM);
  sai.tracks = { bus: vet(V0, sai.duration), c: vet(C, sai.duration), p: vetNguoi(catMoc(mk, tVa), sai.duration, Math.PI), h: vet(Ms, sai.duration) };
  sai.xiNhan = { h: [[tXN, Math.min(tXNHet, tVa), 1]] };
  const vVa = kmh(cdMSai(tThay + PHAN_XA).v(tVa));
  const cham = viTri(mk, tVa);
  sai.events = evSai(
    [
      { t: 0, type: "wait", by: "bus" },
      { t: tXN, type: "xi_nhan", by: "h", huong: 1 },
      { t: r2(tKhe), type: "go", by: "p" },
      { t: r2(tThay), type: "seen", by: "h", target: "p" },
      { t: r2(tThay), type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: cùng lúc xuống xe, em lùi vào vỉa hè cạnh cổng đứng chờ (cách mép đường 1,5 m); xe đưa đón xi nhan trái rồi
  // rời đi; khi xe đưa đón đã đi khỏi (đuôi xe qua chỗ em 5 m) và xe máy qua khỏi chỗ em, nhìn hai phía thêm 1 s rồi mới qua
  // đường thẳng góc 1,4 m/s – chỗ qua đường cách đầu ô tô phụ huynh hơn 8 m, không còn bị xe che
  const tViTri = tX + 1.2;
  const yCho = -MEP - 1.5;
  const T_XN_V = r2(tX + 2);
  const T_DI_V = r2(tX + 3.5);
  const cdVd = cdV(T_DI_V);
  const Vd = xe(dgV, cdVd, DUADON);
  // xe máy đi sau xe đưa đón vừa nhập làn: giữ cách đuôi xe ≥ 6 m (không vượt trong khu vực trường)
  const Md = xe(
    dgM,
    tichPhan(
      (t, q, v, dt) => {
        const mui = muiXe(xe(dgM, { q: () => q, v: () => v }, XM), t, XM);
        const duoi = diemXe(Vd, t, DUADON.sau);
        const cungLan = Math.abs(duoi[1] - mui[1]) < DUADON.nua + XM.nua + 0.3;
        const kc = duoi[0] - mui[0];
        if (t >= T_DI_V && cungLan && kc > 0 && kc < 12) return huongToi(v, Math.min(VM, cdVd.v(t) + Math.max(0, kc - 6)), 1.5, 4, dt);
        return huongToi(v, VM, 1.5, 4, dt);
      },
      VM,
      60,
    ),
    XM,
  );
  const tVDi = timLuc(T_DI_V, 60, (t) => diemXe(Vd, t, DUADON.sau)[0] > xCua + 5);
  const tMQua = timLuc(0, 60, (t) => diemXe(Md, t, XM.sau)[0] > xCua + 3);
  const tQua = r2(Math.max(tVDi, tMQua) + 1);
  const mkDung: Moc = [
    [tX, xCua, yHe],
    [tViTri, xCua, yCho],
    [tQua, xCua, yCho],
    [tQua + (MEP + 1 - yCho) / 1.4, xCua, MEP + 1],
  ];
  const dung = sc.variants.right;
  dung.duration = tron4(tQua + (MEP + 1 - yCho) / 1.4 + 0.5);
  const trP = vetNguoi(mkDung, dung.duration, Math.PI / 2);
  for (const q of trP) if (q[0] > tViTri && q[0] < tQua) q[3] = r2(Math.PI / 2); // đứng chờ quay mặt ra đường
  dung.tracks = { bus: vet(Vd, dung.duration), c: vet(C, dung.duration), p: trP, h: vet(Md, dung.duration) };
  dung.xiNhan = { bus: [[T_XN_V, r2(timLuc(T_DI_V, 60, (t) => Vd.truc(t).y > LAN_OTO - 0.05)), 1]], h: [[tXN, tXNHet, 1]] };
  dung.events = evSapXep([
    { t: 0, type: "wait", by: "bus" },
    { t: tXN, type: "xi_nhan", by: "h", huong: 1 },
    { t: r2(tViTri), type: "wait", by: "p" },
    { t: T_XN_V, type: "xi_nhan", by: "bus", huong: 1 },
    { t: T_DI_V, type: "go", by: "bus" },
    { t: tQua, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "bus", type: "xe_dua_don", role: "obstacle", label: "Xe đưa đón học sinh" },
    { id: "c", type: "o_to_suv", role: "obstacle", label: "Ô tô phụ huynh đỗ đón con" },
    { id: "p", type: "hoc_sinh", role: "player", label: "Bạn (học sinh vừa xuống xe)", hien: { wrong: [r2(tX), 1e9], right: [r2(tX), 1e9] } },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy tới từ phía sau" },
  ];
  sai.story =
    "Giờ tan trường, xe đưa đón dừng sát lề trước cổng, ngay sau là ô tô phụ huynh đỗ đón con. Bạn xuống xe, đi dọc hông xe ra sau đuôi rồi bước thẳng xuống đường qua khe giữa hai xe – xe máy đang tới từ phía sau bị hai thân xe che, chỉ thấy bạn khi bạn đã ló ra ngoài hông xe.";
  dung.story =
    "Bạn lùi vào vỉa hè cạnh cổng trường đứng chờ. Xe đưa đón xi nhan rồi đi khỏi, chỗ bạn đứng không còn xe nào che; bạn nhìn hai phía, chờ xe máy đi qua rồi mới giơ tay qua đường.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Học sinh bước ra từ khe sau đuôi xe đưa đón – thân xe đưa đón và ô tô phụ huynh che em với xe tới từ phía sau.",
  };
  return { tX, tVa, tThay, tQua };
}
