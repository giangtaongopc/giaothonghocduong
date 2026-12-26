// Bản vá nhóm 8 "Địa hình và công trình" (19/12/2026). Dựng lại BM036, BM037, BM040 theo lời kể ngân hàng:
// tầm nhìn tính bằng đường ngắm – qua sườn núi / trụ cầu / bồn cây (mặt bằng) và qua đỉnh dốc cầu (theo cao độ, trường
// `terrain` của cảnh). Phản xạ 0,75 s rồi mới phanh, va chạm tìm bằng chồng lấn thân xe.
// Bán kính cua, cao độ cầu, bề rộng làn, tốc độ, gia tốc là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, dayNha, doanX, doanY, he, heGoc, kmh, nhua, timLuc, vach, type Nha, type P, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { diemXe, evSai, evSapXep, huongToi, kipDung, matOTo, matXeMay, nhinThay, OTO, PHAN_XA, tichPhan, vet, xe, XM, type CD, type Duong } from "./nhom5.ts";

/** Xe tải thùng 7,5 m (trục sau cách đuôi 1,9 m). */
const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 };
type Obj = Record<string, unknown> & { kind: string };

/** Đường đi trục sau dạng điểm mẫu dày (đường cong tuỳ ý, vd. cắt cua bán kính đổi dần): tai(q), tong – như duongTrucSau. */
export function duongMau(pts: P[]): Duong {
  const s = [0];
  for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tong = s[s.length - 1];
  const hd = (i: number) => Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]);
  const tai = (q: number) => {
    if (q >= tong) {
      const h = hd(pts.length - 2);
      const [x, y] = pts[pts.length - 1];
      return { x: x + (q - tong) * Math.cos(h), y: y + (q - tong) * Math.sin(h), h };
    }
    if (q <= 0) return { x: pts[0][0], y: pts[0][1], h: hd(0) };
    let lo = 0;
    let hi = s.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (s[m] <= q) lo = m;
      else hi = m;
    }
    const u = (q - s[lo]) / (s[hi] - s[lo] || 1);
    return { x: pts[lo][0] + (pts[hi][0] - pts[lo][0]) * u, y: pts[lo][1] + (pts[hi][1] - pts[lo][1]) * u, h: hd(lo) };
  };
  return { tai, tong } as Duong;
}
export const tron = (a: number, b: number, x: number) => {
  const u = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};
/** Lan can / hộ lan dọc một đường gấp khúc: các đoạn hộp dài ≤ `doan` m. */
export function lanCanDoc(pts: P[], doan = 3, z?: (x: number, y: number) => number): Obj[] {
  const out: Obj[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.ceil(len / doan));
    for (let k = 0; k < n; k++) {
      const x0 = ax + ((bx - ax) * k) / n;
      const y0 = ay + ((by - ay) * k) / n;
      const x1 = ax + ((bx - ax) * (k + 1)) / n;
      const y1 = ay + ((by - ay) * (k + 1)) / n;
      const o: Obj = {
        kind: "guardrail",
        shape: "box",
        x: r2((x0 + x1) / 2),
        y: r2((y0 + y1) / 2),
        l: r2(len / n),
        w: 0.12,
        h: 0.8,
        rot: r2(Math.atan2(y1 - y0, x1 - x0)),
      };
      if (z) {
        const za = z(x0, y0);
        const zb = z(x1, y1);
        o.z0 = r2((za + zb) / 2);
        o.doc = Math.round(Math.atan2(zb - za, len / n) * 1000) / 1000;
      }
      out.push(o);
    }
  }
  return out;
}
const catDoan = (a: P, b: P, c: P, d: P) => {
  const h = (p: P, q: P, r: P) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  return h(c, d, a) * h(c, d, b) < 0 && h(a, b, c) * h(a, b, d) < 0;
};
const catDaGiac = (a: P, b: P, poly: P[]) => poly.some((c, i) => catDoan(a, b, c, poly[(i + 1) % poly.length]));

// ───────────────────────── BM036 ─────────────────────────
/**
 * BM036 – đường đèo hai làn (mỗi làn 3,5 m, vạch tim liền vàng), khúc cua tay áo 180° ôm quanh một mỏm núi: tim đường bán kính
 * 27 m, vách núi sát mép trong (cách mép đường 0,5 m rãnh dọc), mép ngoài có hộ lan, bên ngoài là sườn đồi. Xe máy của bạn đi
 * ngược chiều kim đồng hồ (mỏm núi bên trái) ở làn ngoài; ô tô đi ngược lại ở làn trong sát vách núi. Mỏm núi che nhau tới khi
 * cả hai đã vào gần giữa cua.
 * Đừng làm (ngân hàng: "ôm cua đèo tốc độ cao hoặc cắt cua sang chiều ngược"): vào cua 40 km/h, cắt góc lấn hẳn sang làn trong
 * → gặp ô tô ngay giữa cua, không còn quãng dừng.
 * Nên làm: giảm còn ≈ 25 km/h trước cua, bấm còi, giữ phần đường bên phải → ô tô đi qua trong làn của nó.
 */
export function vaBM036(sc: SceneJson) {
  const RC = 27;
  const RT = RC - 1.75; // làn trong (ô tô)
  const RN = RC + 1.75; // làn ngoài (bạn)
  const YD = -110;
  /** Đường "sân vận động" bán kính r: chân phải (x = r) đi lên, nửa vòng trên, chân trái đi xuống. */
  const vanh = (r: number, n = 60): P[] => [[r, YD], ...cungTron(0, 0, r, 0, Math.PI, n), [-r, YD]];
  const vung = (a: number, b: number, kind: string): Vung => ({ kind, z: 0, poly: [...vanh(b), ...vanh(a).reverse()] });
  const ground: Vung[] = [vung(RC - 3.5, RC + 3.5, "asphalt"), vung(RC - 4, RC - 3.5, "gravel"), vung(RC + 3.5, RC + 4.5, "gravel")];
  const markings: Vach[] = [vach("solid", "yellow", vanh(RC)), vach("solid", "white", vanh(RC - 3.25), 0.12), vach("solid", "white", vanh(RC + 3.25), 0.12)];
  // mỏm núi: các bậc vách đá thu nhỏ dần lên cao, trên cùng là đồi cây
  const nui: [number, number, string][] = [
    [RC - 4.2, 6, "cliff"],
    [RC - 8, 11, "cliff"],
    [RC - 12.5, 16, "mound"],
    [RC - 18, 21, "mound"],
  ];
  const objects: Obj[] = nui.map(([r, h, kind], i) => ({
    kind,
    shape: "poly",
    x: 0,
    y: 0,
    l: 1,
    w: 1,
    h,
    rot: 0,
    poly: vanh(r, 48),
    ...(i ? {} : { label: "Sườn núi" }),
  }));
  objects.push(...lanCanDoc(vanh(RC + 4.6, 60), 3));
  // cây bên sườn đồi phía ngoài hộ lan
  for (const r of [RC + 10, RC + 17])
    for (const [x, y] of vanh(r, 18))
      if (y > -60 && Math.abs(Math.hypot(x, y) - r) < 50) objects.push({ kind: "tree", shape: "box", x: r2(x), y: r2(y), l: 4, w: 4, h: 6, rot: 0 });
  Object.assign(sc, {
    ground,
    markings,
    objects,
    signs: [
      { code: "W.201a", x: RC + 5.2, y: -45, facing: Math.PI / 2, label: "Chỗ ngoặt nguy hiểm vòng bên trái" },
      { code: "W.201b", x: -(RC - 4.6), y: -45, facing: Math.PI / 2, label: "Chỗ ngoặt nguy hiểm vòng bên phải" },
    ],
    labels: [],
    bounds: [-45, -45, 45, 40],
    camera: { toanCanhDoc: true },
  });
  const nuiChe = vanh(RC - 4.2, 48);

  // xe máy của bạn: chân phải đi lên (hướng bắc), làn ngoài
  const Y0 = -62;
  const dgDung = duongTrucSau(RN, Y0, Math.PI / 2, [{ thang: -Y0 }, { cung: RN, goc: Math.PI, phai: false }, { thang: 150 }]);
  // cắt cua: bán kính giảm dần từ làn ngoài vào hẳn làn trong (lệch 3,3 m) quanh đỉnh cua
  const ptsCat: P[] = [];
  for (let y = Y0; y < 0; y += 0.2) ptsCat.push([RN, y]);
  for (let a = 0; a <= Math.PI + 1e-9; a += 0.004) {
    const r = RN - 3.3 * tron(0.1, 0.9, a) * (1 - tron(2.3, 3.0, a));
    ptsCat.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  for (let y = 0; y > -150; y -= 0.2) ptsCat.push([-RN, y]);
  const dgCat = duongMau(ptsCat);
  // ô tô: chân trái đi lên (hướng bắc), làn trong, cua phải
  const dgOto = (yc: number) => duongTrucSau(-RT, yc, Math.PI / 2, [{ thang: -yc }, { cung: RT, goc: Math.PI, phai: true }, { thang: 150 }]);
  const VM = 11.1; // 40 km/h
  const VO = 8.3; // 30 km/h
  const thayP = (M: ReturnType<typeof xe>, O: ReturnType<typeof xe>, t: number) => nhinThay(matXeMay(M, t), O.than(t), [nuiChe]);
  const thayO = (M: ReturnType<typeof xe>, O: ReturnType<typeof xe>, t: number) => nhinThay(matOTo(O, t), M.than(t), [nuiChe]);
  const cdPhanh = (v0: number, tPhanh: number, a: number, tDung = Infinity) =>
    tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - a * dt) : v0), v0, 60, tDung);

  type KQ = { yc: number; tVa: number; tP: number; tO: number; goc: number; v: number };
  let tot: KQ | null = null;
  for (let yc = -40; yc >= -120; yc -= 0.5) {
    const M0 = xe(dgCat, cdPhanh(VM, Infinity, 6), XM);
    const O0 = xe(dgOto(yc), cdPhanh(VO, Infinity, 7), OTO);
    const tP = timLuc(0, 30, (t) => thayP(M0, O0, t), 0.05);
    const tO = timLuc(0, 30, (t) => thayO(M0, O0, t), 0.05);
    if (tP < 0 || tO < 0) continue;
    const M = xe(dgCat, cdPhanh(VM, tP + PHAN_XA, 6), XM);
    const O = xe(dgOto(yc), cdPhanh(VO, tO + PHAN_XA, 7), OTO);
    const tVa = timLuc(Math.min(tP, tO), 30, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0) continue;
    const pm = M.truc(tVa);
    const goc = Math.atan2(pm.y, pm.x);
    const v = cdPhanh(VM, tP + PHAN_XA, 6).v(tVa);
    if (v < 4 || tVa - tP > 2) continue;
    if (!tot || Math.abs(goc - 1.5) < Math.abs(tot.goc - 1.5)) tot = { yc, tVa, tP, tO, goc, v };
  }
  if (!tot) throw new Error("BM036: không tìm được va chạm");
  const { yc, tVa, tP, tO } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgCat, cdPhanh(VM, tP + PHAN_XA, 6, tVa), XM);
  const Os = xe(dgOto(yc), cdPhanh(VO, tO + PHAN_XA, 7, tVa), OTO);
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Os, sai.duration) };
  const cham = diemXe(Ms, tVa, XM.truoc);
  const vVa = kmh(cdPhanh(VM, tP + PHAN_XA, 6).v(tVa));
  const tVaoCua = timLuc(0, 30, (t) => Ms.truc(t).y > 0);
  sai.events = evSai(
    [
      { t: r2(tVaoCua), type: "go", by: "p" },
      { t: r2(tP), type: "seen", by: "p", target: "h" },
      { t: r2(tO), type: "seen", by: "h", target: "p" },
      { t: r2(tP + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tO + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: giảm dần còn 7 m/s (25 km/h) trước khi vào cua, bấm còi, giữ làn ngoài
  const qGiam = -Y0 - 40;
  const cdD = tichPhan((_t, q, v, dt) => (q < qGiam ? VM : huongToi(v, 7, 1.5, 2, dt)), VM, 60);
  const Md = xe(dgDung, cdD, XM);
  const Od = xe(dgOto(yc), cdPhanh(VO, Infinity, 7), OTO);
  const tCoi = r2(timLuc(0, 30, (t) => Md.truc(t).y > -12));
  const tPd = timLuc(0, 40, (t) => thayP(Md, Od, t), 0.05);
  const tQua = timLuc(tPd, 60, (t) => Math.hypot(Md.truc(t).x - Od.truc(t).x, Md.truc(t).y - Od.truc(t).y) > 12 && Od.truc(t).x > Md.truc(t).x + 4);
  const dung = sc.variants.right;
  dung.duration = tron4(Math.max(tQua + 3, timLuc(0, 60, (t) => Md.truc(t).y < -8 && Md.truc(t).x < 0) + 1));
  for (let t = 0; t <= dung.duration; t += 0.05) if (chongLan(Md.than(t), Od.than(t))) throw new Error("BM036: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), h: vet(Od, dung.duration) };
  dung.events = evSapXep([
    { t: r2(timLuc(0, 30, (t) => Md.truc(t).y - Y0 >= qGiam)), type: "brake", by: "p" },
    { t: tCoi, type: "coi", by: "p" },
    { t: r2(tPd), type: "seen", by: "p", target: "h" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  // che khuất chính là mỏm núi; vùng đỏ vẽ vùng mù của Ô TÔ (không vẽ vùng khuất sau của xe máy – không liên quan, dễ nhầm)
  sc.observer = { actor: "h", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô ngược chiều sau mỏm núi", color: "#1c7ed6" },
  ];
  sai.story =
    "Khúc cua tay áo ôm quanh mỏm núi, vạch tim liền. Bạn vào cua 40 km/h, ôm cua cắt góc lấn hẳn sang làn bên kia. Mỏm núi che ô tô đang đi lên ở làn sát vách – tới khi thấy nhau thì cả hai đã ở giữa cua, không còn quãng để dừng.";
  dung.story =
    "Thấy biển chỗ ngoặt nguy hiểm, bạn giảm còn khoảng 25 km/h trước khi vào cua, bấm còi báo hiệu và giữ phần đường bên phải. Ô tô hiện ra sau mỏm núi nhưng hai xe đi đúng làn của mình nên qua nhau an toàn.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Mỏm núi che tầm nhìn phía trong khúc cua: cắt cua là lao vào làn ngược chiều đúng chỗ không nhìn thấy.",
  };
  return { yc, tVa, tP, tO, goc: tot.goc, vVa, tPd, tQua, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM037 ─────────────────────────
/**
 * BM037 – đường hai làn (mỗi làn 3,5 m) qua một cầu vồng nhỏ bắc qua sông: mặt cầu + đường dẫn đắp dài 100 m, đỉnh cầu cao 4 m
 * (dốc lớn nhất ≈ 12,5 % – cầu vồng nông thôn), lề bộ hành 1,5 m có lan can. Vạch tim liền vàng 60 m mỗi phía đỉnh cầu (cấm lấn làn), xa hơn là vạch
 * đứt. Bạn đi xe máy sau một xe tải chở nặng leo dốc chậm (25 km/h) – thùng xe tải che kín phía trước.
 * Đừng làm (ngân hàng: "vượt xe gần đỉnh dốc cầu khi không thấy xe ngược chiều"): sốt ruột, lấn trái vượt ngay khi lên dốc →
 * đỉnh cầu che ô tô đang lên từ bên kia, thấy nhau khi đã quá gần.
 * Nên làm (Luật 36 Điều 14 khoản 6 điểm d: không vượt "trên đường hai chiều tại khu vực đỉnh dốc có tầm nhìn bị hạn chế"): giữ
 * khoảng cách sau xe tải qua hết cầu; tới đoạn thẳng vạch đứt, nhìn rõ phía trước, bấm còi + xi nhan trái rồi mới vượt.
 */
export function vaBM037(sc: SceneJson) {
  const H = 4;
  const NUA = 50;
  const YB = 5; // nửa bề rộng mặt cầu (gồm lề bộ hành)
  const L = 360;
  const zx = (x: number) => (Math.abs(x) < NUA ? (H / 2) * (1 + Math.cos((Math.PI * x) / NUA)) : 0);
  const z = (x: number, y: number) => (Math.abs(y) <= YB ? zx(x) : 0);
  const profile: [number, number][] = [];
  for (let x = -NUA; x <= NUA + 1e-9; x += 2) profile.push([x, r2(zx(x))]);
  const ground: (Vung & { doc?: boolean })[] = [
    { kind: "water", z: 0, poly: chuNhat(-22, -90, 22, 90) },
    { kind: "dirt", z: 0, poly: chuNhat(-27, -90, -22, 90) },
    { kind: "dirt", z: 0, poly: chuNhat(22, -90, 27, 90) },
    nhua(chuNhat(-L, -3.5, -NUA, 3.5)),
    nhua(chuNhat(NUA, -3.5, L, 3.5)),
    { kind: "gravel", z: 0, poly: chuNhat(-L, 3.5, -NUA, 4.5) },
    { kind: "gravel", z: 0, poly: chuNhat(-L, -4.5, -NUA, -3.5) },
    { kind: "gravel", z: 0, poly: chuNhat(NUA, 3.5, L, 4.5) },
    { kind: "gravel", z: 0, poly: chuNhat(NUA, -4.5, L, -3.5) },
    { ...nhua(chuNhat(-NUA, -3.5, NUA, 3.5)), doc: true },
    { ...he(chuNhat(-NUA, 3.5, NUA, YB)), doc: true },
    { ...he(chuNhat(-NUA, -YB, NUA, -3.5)), doc: true },
  ];
  const LIEN = 60;
  const markings: Vach[] = [
    ...doanX(0, [[-LIEN, LIEN]], "solid", "yellow"),
    ...doanX(
      0,
      [
        [-L, -LIEN],
        [LIEN, L],
      ],
      "dashed",
      "yellow",
    ),
    ...doanX(3.3, [[-L, L]], "solid", "white", 0.12),
    ...doanX(-3.3, [[-L, L]], "solid", "white", 0.12),
  ];
  const objects: Obj[] = [];
  for (const sy of [-1, 1])
    objects.push(
      ...lanCanDoc(
        [
          [-NUA, sy * (YB - 0.1)],
          [NUA, sy * (YB - 0.1)],
        ],
        2,
        (x) => zx(x) + 0.15,
      ),
    );
  for (const xt of [-11, 11])
    objects.push({ kind: "pillar", shape: "box", x: xt, y: 0, l: 1.2, w: 8.5, h: r2(zx(xt) - 0.8), rot: 0, ...(xt < 0 ? { label: "Trụ cầu" } : {}) });
  for (const sy of [-1, 1])
    for (let x = -L + 8; x < L; x += 14) if (Math.abs(x) > 32) objects.push({ kind: "tree", shape: "box", x, y: sy * 10, l: 4, w: 4, h: 6, rot: 0 });
  Object.assign(sc, {
    ground,
    markings,
    objects,
    signs: [],
    labels: [],
    bounds: [-60, -14, 60, 14],
    terrain: { y0: -YB, y1: YB, profile, gam: [-22, 22] },
  });

  /** Đường ngắm theo cao độ: từ mắt (cao zm trên mặt đường) tới các điểm thân xe đích (cao hd) – không bị đỉnh cầu, thân xe tải che. */
  const thay3D = (mat: P, zm: number, than: P[], hd: number, che: P[][]) => {
    const tam: P = [than.reduce((s, p) => s + p[0], 0) / than.length, than.reduce((s, p) => s + p[1], 0) / than.length];
    const diem = [tam, ...than.map(([x, y]) => [x + (tam[0] - x) * 0.05, y + (tam[1] - y) * 0.05] as P)];
    const za = z(mat[0], mat[1]) + zm;
    return diem.some((d) => {
      if (che.some((poly) => catDaGiac(mat, d, poly))) return false;
      const zb = z(d[0], d[1]) + hd;
      for (let k = 1; k < 60; k++) {
        const u = k / 60;
        const x = mat[0] + (d[0] - mat[0]) * u;
        const y = mat[1] + (d[1] - mat[1]) * u;
        if (z(x, y) >= za + (zb - za) * u - 0.02) return false;
      }
      return true;
    });
  };

  const VT = 6.9; // xe tải 25 km/h
  const VO = 13.9; // ô tô 50 km/h
  const XP0 = -80;
  const XT0 = XP0 + 1.55 + 12 + 1.9; // Nên làm: đầu xe máy cách đuôi xe tải 12 m (ngoài vùng mù sau xe tải 9 m)
  const XS0 = XP0 + 7; // Đừng làm: bám sát đuôi – còn 5 m, nằm trong vùng mù sau xe tải
  const dgT = duongTrucSau(XT0, -1.75, 0, [{ thang: 600 }]);
  const T = xe(
    dgT,
    tichPhan(() => VT, VT, 80),
    TAI,
  );
  const dgO = (x0: number) => duongTrucSau(x0, 1.75, Math.PI, [{ thang: 700 }]);
  const cdPhanh = (f: (t: number, q: number, v: number, dt: number) => number, v0: number, tPhanh: number, a: number, tDung = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tPhanh ? Math.max(0, v - a * dt) : f(t, q, v, dt)), v0, 80, tDung);

  // Đừng làm: theo sau xe tải lên lưng dốc (x = −35) thì xi nhan trái, lấn sang làn ngược chiều, tăng ga lên 45 km/h
  const XVUOT = -35;
  const dgS = duongTrucSau(XS0, -1.75, 0, [{ thang: XVUOT - XS0 }, ...doiLan(3.45, 30), { thang: 400 }]);
  const fS = (_t: number, q: number, v: number, dt: number) => (q < XVUOT - XS0 ? VT : huongToi(v, 12.5, 3, 3, dt));
  type KQ = { x0: number; tVa: number; tP: number; tO: number; v: number; vO: number; xVa: number };
  let tot: KQ | null = null;
  for (let x0 = 60; x0 <= 320; x0 += 0.5) {
    const M0 = xe(dgS, cdPhanh(fS, VT, Infinity, 6), XM);
    const O0 = xe(
      dgO(x0),
      cdPhanh(() => VO, VO, Infinity, 7),
      OTO,
    );
    const tP = timLuc(0, 40, (t) => thay3D(matXeMay(M0, t), 1.45, O0.than(t), 1.3, [T.than(t)]), 0.05);
    const tO = timLuc(0, 40, (t) => thay3D(matOTo(O0, t), 1.2, M0.than(t), 1.4, [T.than(t)]), 0.05);
    const tLan = timLuc(0, 40, (t) => M0.truc(t).y > -0.4);
    if (tP < 0 || tO < 0 || tP < tLan || tO < tLan) continue;
    const M = xe(dgS, cdPhanh(fS, VT, tP + PHAN_XA, 6), XM);
    const O = xe(
      dgO(x0),
      cdPhanh(() => VO, VO, tO + PHAN_XA, 7),
      OTO,
    );
    const tVa = timLuc(Math.min(tP, tO), 40, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0) continue;
    if (timLuc(0, tVa, (t) => chongLan(M.than(t), T.than(t))) >= 0) continue;
    const v = cdPhanh(fS, VT, tP + PHAN_XA, 6).v(tVa);
    const xVa = M.truc(tVa).x;
    const vO = cdPhanh(() => VO, VO, tO + PHAN_XA, 7).v(tVa);
    if (v + vO < 8 || xVa < -30 || xVa > 15) continue;
    if (!tot || v + vO > tot.v + tot.vO) tot = { x0, tVa, tP, tO, v, vO, xVa };
  }
  if (!tot) throw new Error("BM037: không tìm được va chạm");
  const { x0, tVa, tP, tO } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgS, cdPhanh(fS, VT, tP + PHAN_XA, 6, tVa), XM);
  const Os = xe(
    dgO(x0),
    cdPhanh(() => VO, VO, tO + PHAN_XA, 7, tVa),
    OTO,
  );
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Os, sai.duration), s: vet(T, sai.duration) };
  const tXn = timLuc(0, 40, (t) => Ms.truc(t).x >= XVUOT) - 1.5;
  sai.xiNhan = { p: [[r2(tXn), r2(tVa), 1]] };
  const cham = diemXe(Ms, tVa, XM.truoc);
  const vVa = kmh(tot.v);
  sai.events = evSai(
    [
      { t: r2(tXn), type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tXn + 1.5), type: "go", by: "p" },
      { t: r2(tP), type: "seen", by: "p", target: "h" },
      { t: r2(tO), type: "seen", by: "h", target: "p" },
      { t: r2(tP + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tO + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: giữ sau xe tải qua hết cầu; tới x = 70 (vạch đứt, đường thẳng, ô tô đã qua) bấm còi + xi nhan trái 2 s, vượt
  // bên trái, cách đầu xe tải ≥ 10 m thì xi nhan phải, trở về làn
  const XOK = 70;
  const Od = xe(
    dgO(x0),
    cdPhanh(() => VO, VO, Infinity, 7),
    OTO,
  );
  const cdTruoc = tichPhan(() => VT, VT, 80);
  const tOK = timLuc(0, 80, (t) => XP0 + cdTruoc.q(t) >= XOK);
  if (Od.truc(tOK).x > XOK - 40) throw new Error("BM037: Nên làm ô tô chưa qua lúc vượt");
  const fD = (_t: number, q: number, v: number, dt: number) => (q < XOK - XP0 ? VT : huongToi(v, 12.5, 3, 3, dt));
  const cdD = tichPhan(fD, VT, 80);
  let dai = 5;
  let dgD = duongTrucSau(XP0, -1.75, 0, [{ thang: XOK - XP0 }, ...doiLan(3.5, 40), { thang: dai }, ...doiLan(-3.5, 40), { thang: 400 }]);
  const qDoi = XOK - XP0 + 2 * 40 * Math.acos(1 - 3.5 / 80);
  for (; dai < 200; dai += 0.5) {
    dgD = duongTrucSau(XP0, -1.75, 0, [{ thang: XOK - XP0 }, ...doiLan(3.5, 40), { thang: dai }, ...doiLan(-3.5, 40), { thang: 400 }]);
    const tVe = timLuc(0, 80, (t) => cdD.q(t) >= qDoi + dai);
    if (dgD.tai(qDoi + dai).x - XM.sau >= T.truc(tVe).x + TAI.truoc + 10) break;
  }
  const Md = xe(dgD, cdD, XM);
  const tVe = timLuc(0, 80, (t) => cdD.q(t) >= qDoi + dai);
  const tXong = timLuc(tVe, 80, (t) => Md.truc(t).y <= -1.74);
  const dung = sc.variants.right;
  dung.duration = tron4(tXong + 2);
  for (let t = 0; t <= dung.duration; t += 0.05)
    if (chongLan(Md.than(t), Od.than(t)) || chongLan(Md.than(t), T.than(t))) throw new Error("BM037: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), h: vet(Od, dung.duration), s: vet(T, dung.duration) };
  // khung cảnh chứa trọn đường vượt của Bạn (về làn ở x ≈ 170) – xe ngoài khung bị ẩn, trước đây Bạn biến mất giữa lúc vượt
  const b = (sc as unknown as { bounds: number[] }).bounds;
  for (const [, x] of dung.tracks.p) b[2] = Math.max(b[2], Math.ceil(x + 6));
  dung.xiNhan = {
    p: [
      [r2(tOK - 2), r2(tOK + 3), 1],
      [r2(tVe - 1.5), r2(tXong), -1],
    ],
  };
  const tPd = timLuc(0, 60, (t) => thay3D(matXeMay(Md, t), 1.45, Od.than(t), 1.3, [T.than(t)]), 0.05);
  dung.events = evSapXep([
    ...(tPd >= 0 ? [{ t: r2(tPd), type: "seen", by: "p", target: "h" }] : []),
    { t: r2(tOK - 2), type: "coi", by: "p" },
    { t: r2(tOK - 2), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tOK), type: "go", by: "p" },
    { t: r2(tVe - 1.5), type: "xi_nhan", by: "p", huong: -1 },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  // vùng đỏ: vùng mù XE TẢI (xe máy bám sát đuôi / lấn trái vượt nằm trong vùng tài xế không thấy) + vùng mù Ô TÔ
  sc.observer = { actor: "s", targetH: 1.1, them: ["h"] };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "s", type: "xe_tai", role: "traffic", label: "Xe tải chở nặng leo dốc chậm", color: "#2b8a3e" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô đang lên dốc phía bên kia", color: "#1c7ed6" },
  ];
  sai.story =
    "Bạn bám sát đuôi xe tải chở nặng leo dốc cầu chỉ 25 km/h – lọt vào vùng mù phía sau, tài xế xe tải không thấy bạn. Sốt ruột, bạn xi nhan trái rồi lấn qua vạch liền để vượt ngay khi lên dốc. Đỉnh cầu che ô tô đang lên từ phía bên kia – khi hai bên thấy nhau thì đã quá gần, không kịp dừng.";
  dung.story =
    "Đỉnh dốc cầu che phía bên kia, vạch tim liền: bạn giữ khoảng cách sau xe tải qua hết cầu (ô tô bên kia đi qua đúng lúc đó). Tới đoạn đường thẳng vạch đứt, nhìn rõ không có xe ngược chiều, bạn bấm còi, xi nhan trái, vượt rồi xi nhan phải trở về làn.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Đỉnh dốc cầu che xe đang lên từ phía bên kia: vượt ở đây là lấn sang làn ngược chiều mà không nhìn thấy ai đang tới.",
  };
  return { x0, tVa, tP, tO, vVa, vO: kmh(tot.vO), xVa: tot.xVa, tOK, dai, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM040 ─────────────────────────
/**
 * BM040 – nút giao dưới gầm cầu vượt (đô thị): đường dưới cầu mỗi chiều 2 làn 3,5 m, dải phân cách giữa 3 m đặt hàng trụ cầu
 * (mỗi trụ 2,2 × 1,6 m, cách nhau 16 m) và bồn cây xen giữa các trụ; một khe dải phân cách rộng 10 m cho xe từ đường nhánh phía
 * bắc rẽ trái. Mặt cầu vượt cao 7,6 m (vẽ trong mờ để máy quay trên cao thấy nút giao). Đường nhánh có biển W.208.
 * Ngân hàng kể "quay đầu dưới gầm cầu" – Luật 36 Điều 15 khoản 4 cấm quay đầu ở gầm cầu vượt, nên dựng thành RẼ TRÁI từ đường
 * nhánh qua khe dải phân cách (đúng tên tình huống "tại lối rẽ"; thao tác ngân hàng: giảm tốc, xi nhan, dịch góc nhìn, nhường).
 * Bạn đi xe máy từ đường nhánh: dừng ở vạch, nhìn chiều về tây (bên trái) trống, qua nửa đường bên này vào khe.
 * Đừng làm: không dừng ở khe, rẽ trái luôn vào chiều về đông – hàng trụ + bồn cây che ô tô đang tới ở làn trong.
 * Nên làm: dừng hẳn ở mép khe (đầu xe chưa ra làn), nhìn qua khe giữa các trụ, nhường ô tô qua rồi mới rẽ vào làn ngoài.
 */
export function vaBM040(sc: SceneJson) {
  const PC = 1.5; // nửa dải phân cách
  const W = PC + 7; // mép đường y = ±8,5
  const B = 3; // vỉa hè
  const L = 220;
  const KHE = 5; // khe dải phân cách x ∈ [−5; 5]
  const HN = 4; // nửa bề rộng đường nhánh phía bắc
  const RCG = 5; // bán kính bó vỉa góc
  const ground: Vung[] = [
    nhua(chuNhat(-L, -W, L, W)),
    { kind: "island", z: 0, poly: chuNhat(-L, -PC, -KHE, PC) },
    { kind: "island", z: 0, poly: chuNhat(KHE, -PC, L, PC) },
    nhua(chuNhat(-HN, W, HN, L)),
    nhua([
      [-HN - RCG, W],
      [HN + RCG, W],
      [HN, W + RCG],
      [-HN, W + RCG],
    ]),
    he(heGoc(-1, 1, HN, W, RCG, B, L)),
    he(heGoc(1, 1, HN, W, RCG, B, L)),
    he(chuNhat(-L, -W - B, L, -W)),
  ];
  const lan: [number, number][] = [[-L, L]];
  const ngoaiNhanh: [number, number][] = [
    [-L, -HN - RCG],
    [HN + RCG, L],
  ];
  const markings: Vach[] = [
    ...doanX(PC + 3.5, lan, "dashed", "white", 0.12),
    ...doanX(-PC - 3.5, lan, "dashed", "white", 0.12),
    ...doanX(W - 0.25, ngoaiNhanh, "solid", "white", 0.12),
    ...doanX(-W + 0.25, lan, "solid", "white", 0.12),
    ...doanY(0, [[W + RCG, L]], "dashed", "yellow"),
    {
      style: "stop",
      color: "white",
      w: 0.4,
      pts: [
        [-HN + 0.2, W + 0.6],
        [0, W + 0.6],
      ],
    },
  ];
  const objects: Obj[] = [...dayNha(-L, L, W + B, 1, [[-HN - RCG - 3, HN + RCG + 3]]), ...dayNha(-L, L, -W - B, -1)];
  const TRU: number[] = [];
  for (let x = 9; x < L; x += 16) TRU.push(x, -x);
  TRU.sort((a, b) => a - b);
  for (const x of TRU) objects.push({ kind: "pillar", shape: "box", x, y: 0, l: 2.2, w: 1.6, h: 7.6, rot: 0, ...(x === -9 ? { label: "Trụ cầu vượt" } : {}) });
  // bồn cây giữa các trụ (cao 1,8 m)
  const bon: P[][] = [];
  const moc = [-L, ...TRU.flatMap((x) => [x - 1.1, x + 1.1]), L];
  for (let i = 0; i + 1 < moc.length; i += 2) {
    const [a, b] = [moc[i], moc[i + 1]];
    for (const [c, d] of [
      [a, Math.min(b, -KHE)],
      [Math.max(a, KHE), b],
    ]) {
      if (d - c < 1) continue;
      const xa = c + 0.3;
      const xb = d - 0.3;
      objects.push({ kind: "hedge", shape: "box", x: r2((xa + xb) / 2), y: 0, l: r2(xb - xa), w: 1.4, h: 1.8, rot: 0 });
      bon.push(thanXe((xa + xb) / 2, 0, 0, -(xb - xa) / 2, (xb - xa) / 2, 0.7));
    }
  }
  objects.push({ kind: "cau_vuot", shape: "box", x: 0, y: 0, l: 2 * L, w: 17, h: 1.3, z0: 7.6, rot: 0, label: "Cầu vượt" });
  Object.assign(sc, {
    ground,
    markings,
    objects,
    signs: [{ code: "W.208", x: -HN - 1.2, y: 30, facing: -Math.PI / 2, label: "Giao nhau với đường ưu tiên" }],
    labels: [],
    bounds: [-45, -16, 30, 40],
  });
  const che: P[][] = [...TRU.map((x) => thanXe(x, 0, 0, -1.1, 1.1, 0.8)), ...bon];

  // xe máy của bạn: đường nhánh đi về nam ở nửa phải (x = −2), rẽ trái bán kính 6 m vào làn ngoài chiều về đông (y = −6,75)
  const XM0 = -2;
  const Y0 = 46;
  const R = 6;
  const YA = -6.75 + R;
  const dgM = duongTrucSau(XM0, Y0, -Math.PI / 2, [{ thang: Y0 - YA }, { cung: R, goc: Math.PI / 2, phai: false }, { thang: 200 }]);
  const q1 = Y0 - (W + 0.6 + 0.1 + XM.truoc); // dừng: mũi xe trước vạch dừng
  const q2 = Y0 - (-PC + 0.2 + XM.truoc); // Nên làm: dừng ở mép khe, mũi xe chưa ra làn
  // ô tô: chiều về đông, làn trong (y = −3,25), 40 km/h
  const VO = 11.1;
  const dgO = (x0: number) => duongTrucSau(x0, -3.25, 0, [{ thang: 600 }]);
  const cdO = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 7 * dt) : VO), VO, 60, tDung);
  // chặng 1 (cả hai phương án): 6 m/s, dừng hẳn ở vạch, nhìn trái 1,2 s, đi tiếp 4,5 m/s
  const fDen = (q: number, v: number, dt: number) => Math.min(huongToi(v, 6, 1.5, 3, dt), kipDung(q, q1, 2.5));
  const cd1 = tichPhan((_t, q, v, dt) => fDen(q, v, dt), 6, 60);
  const tDung1 = timLuc(0, 60, (t) => cd1.v(t) === 0 && cd1.q(t) > q1 - 0.05);
  const tDi1 = r2(tDung1 + 1.2);
  const fSai = (t: number, q: number, v: number, dt: number) => (t < tDi1 ? fDen(q, v, dt) : huongToi(v, q > Y0 - YA ? 7 : 4.5, 1.5, 3, dt));
  const cdSai = (tPhanh: number, tDung = Infinity) => tichPhan((t, q, v, dt) => (t >= tPhanh ? Math.max(0, v - 5 * dt) : fSai(t, q, v, dt)), 6, 60, tDung);

  type KQ = { x0: number; tVa: number; tP: number; tO: number; vO: number; vP: number };
  let tot: KQ | null = null;
  // Nên làm dừng ở mép khe lúc nào (không phụ thuộc ô tô): ô tô phải còn đang tới khi bạn đã dừng ≥ 1 s
  const cdKhe = tichPhan((t, q, v, dt) => (t < tDi1 ? fDen(q, v, dt) : Math.min(huongToi(v, 4.5, 1.5, 3, dt), kipDung(q, q2, 3.5))), 6, 60);
  const tKhe = timLuc(tDi1, 60, (t) => cdKhe.v(t) === 0 && cdKhe.q(t) > q2 - 0.05);
  for (let x0 = -40; x0 >= -260; x0 -= 0.5) {
    const M0 = xe(dgM, cdSai(Infinity), XM);
    const O0 = xe(dgO(x0), cdO(Infinity), OTO);
    const tP = timLuc(tDi1, 40, (t) => nhinThay(matXeMay(M0, t), O0.than(t), che), 0.05);
    const tO = timLuc(tDi1, 40, (t) => nhinThay(matOTo(O0, t), M0.than(t), che), 0.05);
    if (tP < 0 || tO < 0) continue;
    const M = xe(dgM, cdSai(tP + PHAN_XA), XM);
    const O = xe(dgO(x0), cdO(tO + PHAN_XA), OTO);
    const tVa = timLuc(tDi1, 40, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0 || O.truc(tVa).x > M.truc(tVa).x) continue;
    const vO = cdO(tO + PHAN_XA).v(tVa);
    const vP = cdSai(tP + PHAN_XA).v(tVa);
    if (vO < 5 || tVa - Math.min(tP, tO) > 1.8) continue;
    const tQuaX = timLuc(0, 60, (t) => xe(dgO(x0), cdO(Infinity), OTO).truc(t).x + OTO.sau > XM0 + 3);
    if (tQuaX < tKhe + 1) continue;
    if (!tot || vO > tot.vO) tot = { x0, tVa, tP, tO, vO, vP };
  }
  if (!tot) throw new Error("BM040: không tìm được va chạm");
  const { x0, tVa, tP, tO } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgM, cdSai(tP + PHAN_XA, tVa), XM);
  const Os = xe(dgO(x0), cdO(tO + PHAN_XA, tVa), OTO);
  sai.tracks = { p: vet(Ms, sai.duration), h: vet(Os, sai.duration) };
  const tXn = r2(Math.max(0.3, tDung1 - 2));
  sai.xiNhan = { p: [[tXn, r2(tVa), 1]] };
  const cham = diemXe(Os, tVa, OTO.truoc);
  const vVa = kmh(tot.vO);
  sai.events = evSai(
    [
      { t: tXn, type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tDung1), type: "wait", by: "p" },
      // dừng ở vạch, chống chân, quay đầu nhìn bên trái (chiều xe nửa đường bên này) – rồi đi luôn, không dừng ở khe
      { t: r2(tDung1 + 0.15), type: "nhin", by: "p", huong: 1, den: r2(tDi1 - 0.1) },
      { t: tDi1, type: "go", by: "p" },
      { t: r2(tP), type: "seen", by: "p", target: "h" },
      { t: r2(tO), type: "seen", by: "h", target: "p" },
      { t: r2(tP + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tO + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: qua nửa đường bên này rồi dừng hẳn ở mép khe; ô tô qua hẳn (đuôi xe qua khỏi bạn 3 m) + 1 s mới rẽ
  const Od = xe(dgO(x0), cdO(Infinity), OTO);
  const tQua = timLuc(0, 60, (t) => Od.truc(t).x + OTO.sau > XM0 + 3);
  const tDi2 = r2(tQua + 1);
  const cdD = tichPhan(
    (t, q, v, dt) =>
      t < tDi1 ? fDen(q, v, dt) : t < tDi2 ? Math.min(huongToi(v, 4.5, 1.5, 3, dt), kipDung(q, q2, 3.5)) : huongToi(v, q > Y0 - YA ? 7 : 4.5, 1.5, 3, dt),
    6,
    60,
  );
  const tDung2 = timLuc(tDi1, 60, (t) => cdD.v(t) === 0 && cdD.q(t) > q2 - 0.05);
  if (tDung2 < 0 || tDung2 > tDi2) throw new Error("BM040: Nên làm không dừng kịp ở khe");
  const Md = xe(dgM, cdD, XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi2 + 5);
  for (let t = 0; t <= dung.duration; t += 0.05) if (chongLan(Md.than(t), Od.than(t))) throw new Error("BM040: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = { p: [[tXn, r2(tDi2 + 2.5), 1]] };
  const tPd = timLuc(tDi1, 60, (t) => nhinThay(matXeMay(Md, t), Od.than(t), che), 0.05);
  dung.events = evSapXep([
    { t: tXn, type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tDung1), type: "wait", by: "p" },
    { t: r2(tDung1 + 0.15), type: "nhin", by: "p", huong: 1, den: r2(tDi1 - 0.1) },
    { t: tDi1, type: "go", by: "p" },
    { t: r2(tDung2), type: "wait", by: "p" },
    // dừng hẳn ở mép khe, chống chân, quay đầu nhìn sang PHẢI qua khe trụ cầu (chiều xe bên kia tới từ phía tây)
    { t: r2(tDung2 + 0.15), type: "nhin", by: "p", huong: -1, den: r2(tDi2 - 0.15) },
    ...(tPd >= 0 ? [{ t: r2(tPd), type: "seen", by: "p", target: "h" }] : []),
    { t: tDi2, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  // che khuất chính là trụ cầu + bồn cây; vùng đỏ vẽ vùng mù của Ô TÔ (không vẽ vùng khuất sau của xe máy – không liên quan)
  sc.observer = { actor: "h", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô sau hàng trụ cầu", color: "#e8590c" },
  ];
  sai.story =
    "Bạn ra từ đường nhánh dưới gầm cầu vượt, muốn rẽ trái. Dừng ở vạch, nhìn bên trái trống, bạn băng qua nửa đường bên này rồi rẽ luôn qua khe dải phân cách – hàng trụ cầu và bồn cây che kín chiều xe bên kia. Ô tô đang tới ở làn trong chỉ hiện ra khi bạn đã ra giữa làn.";
  dung.story =
    "Qua nửa đường bên này, bạn dừng hẳn ở mép khe dải phân cách (đầu xe chưa ra làn), nhìn qua khe giữa các trụ cầu sang chiều bên kia. Thấy ô tô đang tới, bạn nhường cho ô tô qua hẳn rồi mới rẽ trái vào làn ngoài.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Hàng trụ cầu vượt + bồn cây ở dải phân cách che chiều xe bên kia: chỉ nhìn được khi đã dừng ở mép khe.",
  };
  return { x0, tVa, tP, tO, vVa, vP: kmh(tot.vP), tDung1, tDung2, tDi2, dur: [sai.duration, dung.duration] };
}
