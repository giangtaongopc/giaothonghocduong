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

export const BUYT: XeCung = { sau: -2.8, truoc: 8.2, nua: 1.25 }; // xe buýt 11 × 2,5 m (như BM019)
const DUADON: XeCung = { sau: -1.5, truoc: 6.5, nua: 1.15 }; // xe đưa đón 8 × 2,3 m (vocab)
export const MAT_BUYT = (x: Xe, t: number) => diemXe(x, t, BUYT.truoc - 0.9, 0.7); // ghế lái bên trái, sát kính trước
/** Mặt cắt đường: mỗi chiều làn ô tô 3,5 m (sát tim) + làn xe máy 2,5 m (sát lề); bó vỉa y = ±6, vỉa hè 3 m. */
export const MEP = 6;
export const LAN_OTO = -1.75; // giữa làn ô tô chiều về đông
export const LAN_XM = -4.75; // giữa làn xe máy chiều về đông
const DUNG_YEN: CD = { q: () => 0, v: () => 0 };
const BAN_KINH_NGUOI = 0.25;

// ───────────────────────── người đi bộ ─────────────────────────
export type Moc = [number, number, number][]; // [t, x, y]
export const viTri = (moc: Moc, t: number): P => {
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
export const thanNguoi = (moc: Moc, t: number, r = BAN_KINH_NGUOI): P[] => {
  const [x, y] = viTri(moc, t);
  return thanXe(x, y, 0, -r, r, r);
};
/** Người đã bước xuống lòng đường (người trên vỉa hè chưa phải mối nguy với xe đang chạy). */
export const duoiDuong = (moc: Moc, t: number, mep = MEP) => Math.abs(viTri(moc, t)[1]) < mep - 0.05;
/** Cắt quỹ đạo người ở lúc t (va chạm): sau đó đứng yên. */
export const catMoc = (moc: Moc, t: number): Moc => {
  const truoc = moc.filter((m) => m[0] < t);
  const [x, y] = viTri(moc, t);
  return [...truoc, [t, x, y]];
};
/** Quỹ đạo 0,25 s của người theo mốc; h0 hướng lúc đứng yên ban đầu. */
export const vetNguoi = (moc: Moc, het: number, h0: number): Track => {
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
export function duongPho(sc: SceneJson, tram: number | null, nhaNam?: Nha[], tay = -90, dong = 90) {
  const ground: Vung[] = [nhua(chuNhat(tay, -MEP, dong, MEP)), he(chuNhat(tay, -MEP - 3, dong, -MEP)), he(chuNhat(tay, MEP, dong, MEP + 3))];
  const vienNam: [number, number][] =
    tram === null
      ? [[tay, dong]]
      : [
          [tay, tram - 7.5],
          [tram + 8.5, dong],
        ];
  const markings: Vach[] = [
    ...doanX(0, [[tay, dong]], "dashed", "yellow"),
    ...doanX(-3.5, [[tay, dong]], "dashed", "white", 0.12),
    ...doanX(3.5, [[tay, dong]], "dashed", "white", 0.12),
    ...doanX(-MEP + 0.25, vienNam, "solid", "white", 0.12),
    ...doanX(MEP - 0.25, [[tay, dong]], "solid", "white", 0.12),
  ];
  const objects: Nha[] = [...dayNha(tay, dong, MEP + 3, 1), ...(nhaNam ?? dayNha(tay, dong, -MEP - 3, -1))];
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
export const dungYen = (x: number, y: number, k: XeCung) => xe(duongTrucSau(x, y, 0, [{ thang: 200 }]), DUNG_YEN, k);

// ───────────────────── xe buýt vào bến (BM028, BM030) ─────────────────────
/**
 * Mở đầu dùng chung khi cảnh đã dựng với xe buýt đứng yên ở bến (góp ý chủ dự án 19/12: xe buýt phải xi nhan khi vào bến):
 * xe buýt chạy tới ở làn ô tô 9 m/s, xi nhan phải, tấp vào bến theo cung bán kính `R` (góc trước không quét lên vỉa hè), phanh
 * êm 2 m/s² dừng đúng chỗ cũ (đầu xe ở XB + 5,5). Cả diễn biến cũ (xe khác, khách – khách hiện từ `tX`) lùi về sau D giây sao
 * cho xe dừng hẳn ≥ 1,5 s khách mới xuống và D ≥ `dMin`; trước đó mọi xe chạy thẳng đều như lúc bắt đầu. Xe buýt có id "bus".
 */
function xeBuytVaoBen(sc: SceneJson, XB: number, YB: number, tX: number, R: number, dMin: number) {
  const dLanV = 2 * R * Math.sin(Math.acos(1 - Math.abs(YB - LAN_OTO) / (2 * R)));
  const xTrucB = XB - (BUYT.sau + BUYT.truoc) / 2;
  const dgV = duongTrucSau(xTrucB - 6 - dLanV - 3, LAN_OTO, 0, [{ thang: 3 }, ...doiLan(YB - LAN_OTO, R), { thang: 300 }]);
  const qDungV = qKhi(dgV, BUYT, (m) => m[0] >= XB + 5.5);
  const cdV = tichPhan((_t, q, v, dt) => (q >= qDungV - 0.02 ? 0 : Math.min(huongToi(v, 9, 1, 2, dt), kipDung(q, qDungV, 2))), 9, 60);
  const BV = xe(dgV, cdV, BUYT);
  const tDungV = r2(timLuc(0.5, 30, (t) => cdV.v(t) === 0));
  const D = Math.ceil(Math.max(dMin, tDungV + 1.5 - tX) * 4) / 4;
  const lui = (tr: Track): Track => {
    const [, x0, y0, h0, v0] = tr[0];
    const dau: Track = [];
    for (let t = 0; t < D - 1e-9; t += 0.25) dau.push([t, r2(x0 - v0 * Math.cos(h0) * (D - t)), r2(y0 - v0 * Math.sin(h0) * (D - t)), h0, v0]);
    return [...dau, ...tr.map(([t, ...r]) => [r2(t + D), ...r] as Track[number])];
  };
  for (const V of [sc.variants.wrong, sc.variants.right]) {
    V.duration = tron4(V.duration + D);
    for (const k of Object.keys(V.tracks)) V.tracks[k] = k === "bus" ? vet(BV, V.duration) : lui(V.tracks[k]);
    V.xiNhan = Object.fromEntries(Object.entries(V.xiNhan ?? {}).map(([k, ds]) => [k, ds.map(([a, b, h]) => [r2(a + D), r2(b + D), h])]));
    V.xiNhan.bus = [[0.5, tDungV, -1]];
    V.events = evSapXep([
      { t: 0.5, type: "xi_nhan", by: "bus", huong: -1 },
      { t: tDungV, type: "wait", by: "bus" },
      ...(V.events as Su[]).filter((e) => !(e.type === "wait" && e.by === "bus")).map((e) => ({ ...e, t: r2((e.t as number) + D) })),
    ] as Su[]);
  }
  for (const a of sc.actors) if (a.hien) a.hien = Object.fromEntries(Object.entries(a.hien).map(([k, [x, y]]) => [k, [r2(x + D), y]]));
  return { D, tDungV };
}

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
  duongPho(sc, XB, undefined, -170); // xe máy của bạn bắt đầu xa ≈ 140 m (xe buýt vào bến trước) → đường kéo dài về tây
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
  // mở đầu: xe buýt chạy tới, xi nhan phải tấp vào bến (lệch 2,65 m → R 150 m như BM027), dừng hẳn rồi khách mới xuống cửa trước
  const { D, tDungV } = xeBuytVaoBen(sc, XB, YB, tX, 150, 0);
  sc.actors[0].label = "Xe buýt vào bến trả khách";
  // xe máy của bạn còn xa (≈ 100 m sau xe buýt) → Toàn cảnh mở đầu đi theo xe buýt vào bến, dừng hẳn rồi mới về bạn
  sc.camera = { ...(sc.camera ?? {}), theo: { id: "bus", den: tDungV } };
  sai.story = "Xe buýt xi nhan phải vào bến, dừng trả khách. " + sai.story.slice("Xe buýt dừng ở bến trả khách. ".length);
  return { tX, tVa, tThay, tThayD, tDungD, tDiD, D, tDungV };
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

  // Mở đầu (góp ý chủ dự án: xe buýt phải xi nhan khi vào bến): xe buýt chạy tới, xi nhan phải tấp vào bến (R 80 m – lệch 1,7 m)
  const { D, tDungV } = xeBuytVaoBen(sc, XB, YB, tX, 80, 2.5); // ≥ 2,5 s: ô tô đi sau cách đuôi xe buýt ≥ 15 m lúc mở đầu
  sc.actors[0].label = "Xe buýt vào bến";
  sai.story = "Xe buýt xi nhan phải vào bến " + sai.story.slice("Xe buýt dừng ở bến ".length);
  dung.story = "Xe buýt xi nhan phải vào bến, dừng cách lề hơn 1 m. " + dung.story;
  return { tX, tVa, tThay, tDungD, tDiD, D, tDungV };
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
  const xTruc = XB - (BUYT.sau + BUYT.truoc) / 2; // trục sau lúc dừng ở trạm
  // mở đầu: xe buýt chạy tới ở làn ô tô 9 m/s, xi nhan phải, tấp vào trạm (R 150 m: góc trước không quét lên vỉa hè), phanh êm
  // 2 m/s² dừng đầu xe ở cuối vạch trạm; trả khách xong xi nhan trái, rời bến nhập lại làn ô tô (như BM027)
  const R_LAN = 150;
  const dLan = 2 * R_LAN * Math.sin(Math.acos(1 - Math.abs(YB - LAN_OTO) / (2 * R_LAN)));
  const X_B0 = xTruc - 6 - dLan - 12;
  const dgB = duongTrucSau(X_B0, LAN_OTO, 0, [{ thang: 12 }, ...doiLan(YB - LAN_OTO, R_LAN), { thang: 6.5 }, ...doiLan(LAN_OTO - YB, 40), { thang: 300 }]);
  const qDung = qKhi(dgB, BUYT, (m) => m[0] >= XB + 5.5);
  const cdBuyt = (tDi: number, tDung = Infinity) =>
    tichPhan(
      (t, q, v, dt) => (t >= tDi ? huongToi(v, 8, 1, 3, dt) : q >= qDung - 0.02 ? 0 : Math.min(huongToi(v, 9, 1, 2, dt), kipDung(q, qDung, 2))),
      9,
      70,
      tDung,
    );
  const tDungXe = r2(timLuc(0.5, 30, (t) => cdBuyt(Infinity).v(t) === 0));
  const XN_VAO: [number, number, number] = [0.5, tDungXe, -1]; // xi nhan phải từ lúc bắt đầu tấp vào tới khi dừng hẳn
  const hongTrai = YB + BUYT.nua;
  const dauBuyt = XB + 5.5;

  // xe máy: làn xe máy về đông 9 m/s, 12 m trước đuôi xe buýt lách sang làn ô tô
  const V0 = 9;
  const dgXM = (x0: number, y: number) =>
    duongTrucSau(x0, LAN_XM, 0, [{ thang: Math.max(0.5, XB - 5.5 - 12 - 20 - x0) }, ...doiLan(y - LAN_XM, 20), { thang: 300 }]);
  const YSAT = hongTrai + 0.3 + XM.nua;
  const T_XN = r2(tDungXe + 3); // dừng ≈ 3 s trả khách rồi mới xi nhan trái
  const T_DI_SAI = T_XN + 1;
  const B0 = xe(dgB, cdBuyt(T_DI_SAI), BUYT);
  const cdXMSai = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < tPhanh ? V0 : Math.max(0, v - 5 * dt)), V0, 40, tDung);
  // xe máy chỉ phản ứng khi thấy xe buýt đã lăn bánh (0,75 s sau lúc xe buýt chạy)
  const tPhanhXM = T_DI_SAI + PHAN_XA;
  type KQ = { x0: number; tVa: number; lech: number };
  let tot: KQ | null = null;
  for (let x0 = -260; x0 <= -60; x0 += 0.25) {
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
  sai.xiNhan = { p: [XN_VAO, [T_XN, r2(tVa + 0.3), 1]] };
  const vVa = kmh(cdXMSai(tPhanhXM).v(tVa));
  const cham = diemXe(Bs, tVa, BUYT.truoc, BUYT.nua);
  const tLach = timLuc(0, 30, (t) => Hs.truc(t).y > LAN_XM + 0.05);
  sai.events = evSai(
    [
      { t: XN_VAO[0], type: "xi_nhan", by: "p", huong: -1 },
      { t: tDungXe, type: "wait", by: "p" },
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
  // xi nhan trái giữ tới khi cả thân xe đã nhập hẳn làn ô tô (trục sau giữa làn), cảnh chạy thêm 2 s cho thấy đèn đã tắt
  const tNhap = timLuc(tDiD, 60, (t) => Bd.truc(t).y > LAN_OTO - 0.05);
  dung.duration = tron4(Math.max(tDiD + 7, tNhap + 2));
  dung.tracks = { p: vet(Bd, dung.duration), h: vet(Hd, dung.duration) };
  dung.xiNhan = { p: [XN_VAO, [T_XN, r2(tNhap), 1]] };
  dung.events = evSapXep([
    { t: XN_VAO[0], type: "xi_nhan", by: "p", huong: -1 },
    { t: tDungXe, type: "wait", by: "p" },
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
    "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Xong, tài xế bật xi nhan trái rồi một giây sau đã lăn bánh nhập làn, không nhìn gương và vùng hông trái – xe máy đang vượt sát hông bị đầu xe buýt xoay ra kẹp vào.";
  dung.story =
    "Xe buýt xi nhan phải tấp vào trạm, dừng trả khách. Rời bến: tài xế xi nhan trái sớm, nhìn gương trái thấy xe máy đang tới nên chờ; xe máy thấy xi nhan thì giảm tốc, đi cách hông xe buýt ≈ 1 m. Xe máy qua hẳn đầu xe, xe buýt mới rời bến, giữ xi nhan trái tới khi nhập hẳn làn ô tô.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Góc trước trái xe buýt xoay ra khi rời bến, đúng chỗ xe máy chạy sát hông." };
  return { x0, tVa, tDiD, tThayGuong, tDungXe, tNhap };
}

// ───────────────────────── BM027 ─────────────────────────
/**
 * BM027 – buổi sáng, đường phố trước trường (mặt cắt như BM028: mỗi chiều làn ô tô 3,5 m + làn xe máy 2,5 m). Trường ở BÊN KIA
 * đường (phía bắc), cổng đối diện vạch người đi bộ qua đường + biển I.423a (ngân hàng: "I.423 nếu có vị trí sang đường"); biển
 * W.225 "Trẻ em" bên phải mỗi chiều trước đoạn trường. Xe đưa đón chạy về đông nên dừng ở lề phía nam (bên nhà dân), đầu xe cách
 * vạch 4 m; bạn (học sinh) xuống cửa trước bên phải, phải sang đường để vào cổng trường.
 * Đừng làm (ngân hàng: "đi vòng sau xe đưa đón rồi bước thẳng xuống đường"): sắp vào lớp, không ra vạch mà đi dọc hông xe ra sau
 * đuôi, chạy vội sang cổng. Thân xe che hai chiều: em không thấy ô tô ngược chiều đang tới từ phía đầu xe, ô tô cũng không thấy
 * em – chỉ thấy nhau khi em ló ra ngoài hông xe. (Xe cùng chiều tới từ phía sau đuôi thì em đứng giữa nó và xe đưa đón – không
 * bị che; chỉ xe tới từ phía đầu xe mới bị thân xe che, như cảnh tự sinh của ngân hàng.)
 * Nên làm (Điều 30 khoản 1 điểm b; ngân hàng: "không băng sát phía sau xe; dùng vị trí qua đường có tầm nhìn tốt"): đi dọc vỉa
 * hè tới vạch, đứng chờ – xe đưa đón còn đỗ thì che tầm nhìn về phía sau; xe đi khỏi, ô tô qua, nhìn hai phía rồi giơ tay qua
 * đường trên vạch, vào cổng trường.
 */
const VQ27 = 3; // m/s – học sinh chạy vội qua đường (đi bộ thường 1,4 m/s thì ô tô kịp thấy và dừng: từ hông xe tới làn ngược chiều > 4 m)
const VO27 = 11; // m/s ≈ 40 km/h
export function vaBM027(sc: SceneJson) {
  const XV = 10; // tâm xe buýt đưa đón = tâm trạm (vạch 9.2 + biển I.434a + nhà chờ như BM028)
  const YV = -MEP + 0.35 + BUYT.nua; // mép phải xe cách bó vỉa 35 cm
  const duoiV = XV - 5.5;
  const XZ = XV + 8.5 + 1 + 2; // tâm vạch người đi bộ (rộng 4 m), ngay sau cuối vạch trạm 1 m
  // trường ở BÊN KIA đường (phía bắc), cổng đối diện vạch người đi bộ; phía nam (bên xe đưa đón dừng) là nhà dân
  const tuong = (xa: number, xb: number, label: string): Nha =>
    ({ kind: "wall", shape: "box", x: (xa + xb) / 2, y: MEP + 3.15, l: xb - xa, w: 0.3, h: 2.2, rot: 0, label }) as Nha;
  duongPho(sc, XV);
  sc.objects = sc.objects.filter((o) => !(o.y > 0 && o.x + o.l / 2 > -24 && o.x - o.l / 2 < 44));
  sc.objects.push(tuong(-22, XZ - 3, "Tường rào trường học"), tuong(XZ + 3, 42, "Tường rào trường học"), {
    kind: "building",
    shape: "box",
    x: XZ,
    y: MEP + 14,
    l: 40,
    w: 12,
    h: 11,
    rot: 0,
    label: "Trường học",
  } as Nha);
  sc.bounds = [-35, -12, 40, 22];
  sc.camera = { diem: [[XZ, MEP + 8]] }; // cổng + mặt trước trường luôn trong khung Toàn cảnh (theo xe buýt: gán sau khi biết lúc xuống xe)
  sc.markings.push({
    style: "zebra",
    color: "white",
    w: 4,
    pts: [
      [XZ, -MEP + 0.4],
      [XZ, MEP - 0.4],
    ],
  });
  sc.signs = [
    ...sc.signs,
    { code: "W.225", x: -28, y: -MEP - 0.4, facing: 0, label: "Trẻ em" }, // trước đoạn trường, bên phải chiều về đông
    { code: "W.225", x: 47, y: MEP + 0.4, facing: Math.PI, label: "Trẻ em" }, // bên phải chiều về tây
    { code: "I.423a", x: XZ - 2.6, y: -MEP - 0.4, facing: 0, label: "Vị trí người đi bộ sang ngang" },
    { code: "I.423a", x: XZ + 2.6, y: MEP + 0.4, facing: Math.PI, label: "Vị trí người đi bộ sang ngang" },
  ];
  // xe buýt chạy tới ở làn ô tô (xe lớn đi làn trái) 9 m/s, xi nhan phải, tấp vào trạm, phanh êm 2 m/s² dừng đầu xe ở cuối
  // vạch trạm; rời trạm (Nên làm) xi nhan trái nhập lại làn ô tô
  const xTruc = XV - (BUYT.sau + BUYT.truoc) / 2; // trục sau lúc dừng
  const R_LAN = 150; // tấp vào êm: góc trước xe (trước trục sau 8,2 m) không quét lên vỉa hè
  const dLan = 2 * R_LAN * Math.sin(Math.acos(1 - Math.abs(YV - LAN_OTO) / (2 * R_LAN))); // quãng dọc đường khi tấp vào
  const X_B0 = xTruc - 6 - dLan - 12;
  const dgV = duongTrucSau(X_B0, LAN_OTO, 0, [{ thang: 12 }, ...doiLan(YV - LAN_OTO, R_LAN), { thang: 6.5 }, ...doiLan(LAN_OTO - YV, 30), { thang: 300 }]);
  const qDung = qKhi(dgV, BUYT, (m) => m[0] >= XV + 5.5);
  const cdV = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t >= tDi ? huongToi(v, 7, 1, 3, dt) : q >= qDung - 0.02 ? 0 : Math.min(huongToi(v, 9, 1, 2, dt), kipDung(q, qDung, 2))), 9, 70);
  const V0 = xe(dgV, cdV(Infinity), BUYT);
  const tDungXe = r2(timLuc(0.5, 30, (t) => cdV(Infinity).v(t) === 0));
  const tXNVao = 0.5;
  const chan = (t: number) => [V0.than(t)];
  const R_HS = 0.22;
  const thanHS = (moc: Moc, t: number) => thanNguoi(moc, t, R_HS);

  // học sinh: xe dừng hẳn 1,5 s thì bước xuống cửa giữa bên phải xe buýt (ngay sát hông xe) lên vỉa hè, đi dọc vỉa hè ra sau
  // đuôi, chạy vội thẳng qua đường
  const T_XUONG = r2(tDungXe + 1.5);
  const xCua = XV - 0.5; // cửa giữa (như BM030)
  const yCua = YV - BUYT.nua - R_HS - 0.03;
  const yHe = -MEP - 0.8;
  const tLen = T_XUONG + 0.8;
  const xSau = duoiV - 0.6;
  const tSau = tLen + (xCua - xSau) / 1.4;
  const mkSai: Moc = [
    [T_XUONG, xCua, yCua],
    [tLen, xCua, yHe],
    [tSau, xSau, yHe],
    [tSau + (MEP + 1 - yHe) / VQ27, xSau, MEP + 1],
  ];

  // ô tô ngược chiều (về tây) giữa làn ô tô phía bắc y = 1,75
  const dgO = (x0: number) => duongTrucSau(x0, -LAN_OTO, Math.PI, [{ thang: 300 }]);
  const cdOSai = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t < tPhanh ? VO27 : Math.max(0, v - 7 * dt)), VO27, 40, tDung);
  type KQ = { x0: number; tVa: number; tThay: number; v: number };
  let tot: KQ | null = null;
  for (let x0 = 20; x0 <= 320; x0 += 0.25) {
    const O0 = xe(dgO(x0), cdOSai(Infinity), OTO);
    const tThay = timLuc(tSau, 30, (t) => duoiDuong(mkSai, t) && nhinThay(matOTo(O0, t), thanHS(mkSai, t), chan(t)), 0.05);
    if (tThay < 0) continue;
    const O = xe(dgO(x0), cdOSai(tThay + PHAN_XA), OTO);
    const tVa = timLuc(tSau, 30, (t) => chongLan(O.than(t), thanHS(mkSai, t)));
    if (tVa < 0) continue;
    const [px] = viTri(mkSai, tVa);
    const lech = Math.abs(muiXe(O, tVa, OTO)[0] - (px + R_HS)); // đầu ô tô chạm em
    const v = cdOSai(tThay + PHAN_XA).v(tVa);
    if (lech < 0.4 && (!tot || v > tot.v)) tot = { x0, tVa, tThay, v };
  }
  if (!tot) throw new Error("BM027: không tìm được va chạm");
  const { x0, tVa, tThay } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Os = xe(dgO(x0), cdOSai(tThay + PHAN_XA, tVa), OTO);
  sai.tracks = { bus: vet(V0, sai.duration), p: vetNguoi(catMoc(mkSai, tVa), sai.duration, Math.PI / 2), h: vet(Os, sai.duration) };
  sai.xiNhan = { bus: [[tXNVao, tDungXe, -1]] };
  const vVa = kmh(cdOSai(tThay + PHAN_XA).v(tVa));
  const cham = viTri(mkSai, tVa);
  sai.events = evSai(
    [
      { t: tXNVao, type: "xi_nhan", by: "bus", huong: -1 },
      { t: tDungXe, type: "wait", by: "bus" },
      { t: r2(tSau), type: "go", by: "p" },
      { t: r2(tThay), type: "seen", by: "h", target: "p" },
      { t: r2(tThay), type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: đi dọc vỉa hè (cách mép 1 m) ra đầu vạch người đi bộ, đứng chờ; xe đưa đón xi nhan trái rồi rời đi; khi đuôi xe
  // đưa đón qua khỏi vạch 3 m và ô tô ngược chiều qua khỏi vạch, nhìn hai phía thêm 1 s rồi qua đường trên vạch 1,4 m/s
  const yCho = -MEP - 1;
  const tViTri = tLen + Math.hypot(XZ - xCua, yCho - yHe) / 1.4;
  const T_XN_V = r2(T_XUONG + 2);
  const T_DI_V = r2(T_XUONG + 3.5);
  const Vd = xe(dgV, cdV(T_DI_V), BUYT);
  const Od = xe(
    dgO(x0),
    tichPhan(() => VO27, VO27, 60),
    OTO,
  );
  const tVDi = timLuc(T_DI_V, 60, (t) => diemXe(Vd, t, BUYT.sau)[0] > XZ + 2 + 3);
  const tOQua = timLuc(0, 60, (t) => diemXe(Od, t, OTO.sau)[0] < XZ - 2 - 3);
  const tQua = r2(Math.max(tVDi, tOQua) + 1);
  const mkDung: Moc = [
    [T_XUONG, xCua, yCua],
    [tLen, xCua, yHe],
    [tViTri, XZ, yCho],
    [tQua, XZ, yCho],
    [tQua + (MEP + 1 - yCho) / 1.4, XZ, MEP + 1],
    [tQua + (MEP + 4.5 - yCho) / 1.4, XZ, MEP + 4.5], // vào cổng trường
  ];
  const dung = sc.variants.right;
  dung.duration = tron4(tQua + (MEP + 4.5 - yCho) / 1.4 + 0.5);
  const trP = vetNguoi(mkDung, dung.duration, Math.PI / 2);
  for (const q of trP) if (q[0] > tViTri && q[0] < tQua) q[3] = r2(Math.PI / 2); // đứng chờ quay mặt ra đường
  dung.tracks = { bus: vet(Vd, dung.duration), p: trP, h: vet(Od, dung.duration) };
  dung.xiNhan = {
    bus: [
      [tXNVao, tDungXe, -1],
      [T_XN_V, r2(timLuc(T_DI_V, 60, (t) => Vd.truc(t).y > LAN_OTO - 0.05)), 1],
    ],
  };
  dung.events = evSapXep([
    { t: tXNVao, type: "xi_nhan", by: "bus", huong: -1 },
    { t: tDungXe, type: "wait", by: "bus" },
    { t: r2(tViTri), type: "wait", by: "p" },
    { t: T_XN_V, type: "xi_nhan", by: "bus", huong: 1 },
    { t: T_DI_V, type: "go", by: "bus" },
    { t: tQua, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.actors = [
    { id: "bus", type: "xe_buyt", role: "obstacle", label: "Xe buýt đưa đón học sinh" },
    { id: "p", type: "hoc_sinh", role: "player", label: "Bạn (học sinh xuống xe, sang cổng trường)", hien: { wrong: [T_XUONG, 1e9], right: [T_XUONG, 1e9] } },
    {
      id: "h",
      type: "o_to_con",
      role: "hazard",
      label: "Ô tô ngược chiều",
      // ô tô bắt đầu ngoài mép bản đồ: chỉ hiện khi đã vào đoạn đường
      hien: { wrong: [r2(timLuc(0, 60, (t) => Os.truc(t).x < 88)), 1e9], right: [r2(timLuc(0, 60, (t) => Od.truc(t).x < 88)), 1e9] },
    },
  ];
  sc.camera.theo = { id: "bus", den: T_XUONG }; // mở đầu: máy quay đi theo xe buýt tới trạm, em xuống xe rồi mới về bối cảnh
  sai.story =
    "Buổi sáng, xe buýt đưa đón dừng ở trạm bên này đường, cổng trường ở bên kia. Sắp tới giờ vào lớp, bạn xuống xe không ra vạch người đi bộ mà đi dọc hông xe ra sau đuôi rồi chạy vội sang cổng – thân xe buýt che: bạn không thấy ô tô ngược chiều đang tới, ô tô cũng không thấy bạn; hai bên chỉ thấy nhau khi bạn đã ló ra giữa đường.";
  dung.story =
    "Xuống xe buýt, bạn đi dọc vỉa hè tới vạch người đi bộ đối diện cổng trường và đứng chờ – xe buýt còn đỗ ở trạm thì che tầm nhìn về phía sau. Xe đi khỏi, bạn nhìn hai phía, chờ ô tô ngược chiều qua hẳn rồi giơ tay qua đường trên vạch, vào cổng trường.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Học sinh băng ra từ sau đuôi xe buýt đưa đón – thân xe che em với xe tới từ phía đầu xe, và che xe đó với em.",
  };
  return { x0, tVa, tThay, tQua };
}
