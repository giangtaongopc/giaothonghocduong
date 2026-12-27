// Bản vá nhóm 4 "Hai bên hông phương tiện" (18/12/2026). Quỹ đạo ngân hàng không theo động học xe thật: container chỉ có
// đầu kéo (rơ-moóc không vẽ, không gập), xe tải/xe buýt rẽ – tấp lề không tính đường quét thân xe (chỗ va chạm nằm trên vỉa
// hè), xe máy đi làn trái còn xe tải đi làn phải (ngược quy ước chủ dự án: xe lớn làn trái, xe máy làn phải). Dựng lại ĐÚNG
// lời kể ngân hàng bằng hình học: trục sau xe đi theo đoạn thẳng + cung tròn (thân xe luôn tiếp tuyến), rơ-moóc gập theo
// động học khớp nối, va chạm tìm bằng chồng lấn thân xe. Kích thước xe từ vocab.json của ngân hàng; vị trí trục xe, bán kính
// quay, tốc độ, gia tốc, thời gian phản xạ là SỐ GIẢ ĐỊNH để dựng hình (ghi ở docs/diem-mu/van-de-du-lieu.md).
import { chongLan, cungTron, deLen, doiLan, duongTrucSau, huongRoMooc, r2, thanXe, tron4, type Doan, type SceneJson, type Track } from "./chung.ts";

export type P = [number, number];
export type Vung = { kind: string; z: number; poly: P[] };
export type Vach = { style: string; color: string; w: number; pts: P[] };
export type Nha = { kind: string; shape: string; x: number; y: number; l: number; w: number; h: number; rot: number; label?: string; kieu?: "xuong" };
export type Su = Record<string, unknown>;
export const kmh = (v: number) => Math.round(v * 3.6);
const BUOC = 0.25;

// ───────────────────────── dựng nền đường ─────────────────────────
export const chuNhat = (x0: number, y0: number, x1: number, y1: number): P[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];
export const nhua = (poly: P[]): Vung => ({ kind: "asphalt", z: 0, poly });
export const he = (poly: P[]): Vung => ({ kind: "sidewalk", z: 0, poly });
export const vach = (style: "dashed" | "solid", color: "white" | "yellow", pts: P[], w = 0.15): Vach => ({ style, color, w, pts });
/** Đoạn kẻ dọc trục x (y cố định) chia theo các khoảng [x0, x1]. */
export const doanX = (y: number, khoang: [number, number][], style: "dashed" | "solid", color: "white" | "yellow", w = 0.15) =>
  khoang.map(([a, b]) =>
    vach(
      style,
      color,
      [
        [a, y],
        [b, y],
      ],
      w,
    ),
  );
export const doanY = (x: number, khoang: [number, number][], style: "dashed" | "solid", color: "white" | "yellow", w = 0.15) =>
  khoang.map(([a, b]) =>
    vach(
      style,
      color,
      [
        [x, a],
        [x, b],
      ],
      w,
    ),
  );

/**
 * Góc vỉa hè bo tròn ở giao lộ (góc phố đường ngang/đường nhánh). Góc phía (sx, sy) = dấu x, y của khối nhà; mép đường
 * chính y = sy·yM, mép đường nhánh x = sx·xN, bán kính bó vỉa rc, vỉa hè rộng b, kéo dài tới xa ±dai.
 */
export function heGoc(sx: 1 | -1, sy: 1 | -1, xN: number, yM: number, rc: number, b: number, dai = 80): P[] {
  const cx = sx * (xN + rc);
  const cy = sy * (yM + rc);
  // cung từ phía đường chính (điểm (sx·(xN+rc), sy·yM)) sang phía đường nhánh (điểm (sx·xN, sy·(yM+rc)))
  const a0 = Math.atan2(-sy, 0);
  const a1 = Math.atan2(0, -sx);
  let cung = cungTron(cx, cy, rc, a0, a1);
  if (Math.abs(a1 - a0) > Math.PI) cung = cungTron(cx, cy, rc, a0, a1 + (a1 < a0 ? 2 * Math.PI : -2 * Math.PI));
  return [[sx * dai, sy * yM], ...cung, [sx * xN, sy * dai], [sx * (xN + b), sy * dai], [sx * (xN + b), sy * (yM + b)], [sx * dai, sy * (yM + b)]];
}

/** Dãy nhà phố mặt tiền ở y = yMat (phia = +1: nhà ở phía bắc), từ x0 tới x1, chừa các khoảng trống (đường nhánh). */
export function dayNha(x0: number, x1: number, yMat: number, phia: 1 | -1, chua: [number, number][] = []): Nha[] {
  const dai = [8.4, 10.4, 12.4];
  const cao = [6, 8.5, 11, 13.5];
  const out: Nha[] = [];
  let x = x0;
  let k = 0;
  while (x < x1) {
    const l = dai[k % 3];
    const a = x;
    const b = Math.min(x1, x + l);
    if (b - a > 4 && !chua.some(([c, d]) => b > c && a < d))
      out.push({ kind: "building", shape: "box", x: r2((a + b) / 2), y: r2(yMat + phia * 5), l: r2(b - a), w: 10, h: cao[k % 4], rot: 0 });
    x += l + 1.6;
    k++;
  }
  return out;
}

// ───────────────────────── chuyển động ─────────────────────────
/** Tích phân tốc độ theo quãng đường: v(q) → q(t), v(t), lấy mẫu 0,01 s; dừng hẳn từ tDung (va chạm). */
export function chay(vq: (q: number) => number, het: number, tDung = Infinity) {
  const dt = 0.01;
  const qs: number[] = [0];
  const vs: number[] = [vq(0)];
  let q = 0;
  for (let t = dt; t <= het + 1; t += dt) {
    const v = t > tDung ? 0 : vq(q);
    q += v * dt;
    qs.push(q);
    vs.push(v);
  }
  const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
  return { q: (t: number) => qs[i(t)], v: (t: number) => vs[i(t)] };
}

/** Hồ sơ tốc độ theo quãng đường: các mốc [q, v] nối bằng gia tốc đều (v² tuyến tính theo q). */
export function hoSo(moc: [number, number][]) {
  return (q: number) => {
    if (q <= moc[0][0]) return moc[0][1];
    for (let i = 0; i < moc.length - 1; i++) {
      const [qa, va] = moc[i];
      const [qb, vb] = moc[i + 1];
      if (q <= qb) return Math.sqrt(Math.max(0, va * va + ((vb * vb - va * va) * (q - qa)) / (qb - qa)));
    }
    return moc[moc.length - 1][1];
  };
}

export interface XeCung {
  /** từ trục sau tới đuôi (âm), tới mũi xe (dương), nửa bề rộng */
  sau: number;
  truoc: number;
  nua: number;
}
/** Xe thân cứng chạy theo đường trục sau `dg` với chuyển động `cd`: tư thế trục sau, tâm thân xe, thân xe lúc t. */
export function xeTheoDuong(dg: ReturnType<typeof duongTrucSau>, cd: ReturnType<typeof chay>, x: XeCung) {
  const giua = (x.sau + x.truoc) / 2;
  const truc = (t: number) => dg.tai(cd.q(t));
  return {
    truc,
    than: (t: number) => {
      const a = truc(t);
      return thanXe(a.x, a.y, a.h, x.sau, x.truoc, x.nua);
    },
    vet: (het: number, h2?: (t: number) => number): Track => {
      const out: Track = [];
      for (let i = 0; i * BUOC <= het + 1e-9; i++) {
        const t = i * BUOC;
        const a = truc(t);
        const q: number[] = [t, r2(a.x + giua * Math.cos(a.h)), r2(a.y + giua * Math.sin(a.h)), r2(a.h), r2(cd.v(t))];
        if (h2) q.push(r2(h2(t)));
        out.push(q as Track[number]);
      }
      return out;
    },
  };
}

/** Xe hai bánh / ô tô chạy thẳng theo trục x ở làn y (tâm xe), quãng đường theo `cd`. */
export function thang(x0: number, y: number, cd: ReturnType<typeof chay>, L: number, W: number) {
  return {
    tam: (t: number) => ({ x: x0 + cd.q(t), y }),
    than: (t: number) => thanXe(x0 + cd.q(t), y, 0, -L / 2, L / 2, W / 2),
    vet: (het: number): Track => {
      const out: Track = [];
      for (let i = 0; i * BUOC <= het + 1e-9; i++) {
        const t = i * BUOC;
        out.push([t, r2(x0 + cd.q(t)), r2(y), 0, r2(cd.v(t))]);
      }
      return out;
    },
  };
}

export function timLuc(tu: number, den: number, dk: (t: number) => boolean, buoc = 0.01) {
  for (let t = tu; t <= den; t += buoc) if (dk(t)) return Math.round(t * 100) / 100;
  return -1;
}

// ───────────────────────── BM016 ─────────────────────────
/**
 * BM016 – xe máy chạy lâu sát hông phải container; container rẽ phải vào đường nhánh phía nam.
 * Đường chính 2 làn mỗi chiều (làn trái y ∈ [−3,5; 0] xe lớn, làn phải y ∈ [−7; −3,5] xe máy), đường nhánh 2 làn mỗi
 * chiều (x ∈ [−7; 7]), bó vỉa góc phố bo tròn bán kính 8 m. Container (đầu kéo 6,2 m + rơ-moóc 12,2 m, vocab): chốt kéo đi
 * làn trái, giảm tốc 7 → 3,5 m/s, rẽ phải theo cung bán kính 10 m vào làn trái đường nhánh (x = −1,75), rơ-moóc gập theo
 * khớp nối và quét lấn sang làn phải – không leo vỉa hè (kiểm bằng hình học). Đừng làm: xe máy chạy ngang hông rơ-moóc,
 * container chậm lại thì xe máy vẫn giữ 7 m/s vượt dọc hông phải, đầu kéo cắt ngang làn → thấy, phản xạ 0,75 s, phanh
 * 6 m/s², không kịp. Nên làm: thấy container bật xi nhan phải thì giảm tốc, lùi về sau đuôi rơ-moóc (ra khỏi vùng mù
 * hông, tài xế thấy qua gương), dừng chờ container rẽ hết rồi mới đi thẳng.
 */
export function vaBM016(sc: SceneJson) {
  const RC = 8;
  const B = 2.5;
  const ground: Vung[] = [
    nhua(chuNhat(-80, -7, 80, 7)),
    nhua(chuNhat(-7, -80, 7, -7)),
    nhua([
      [-7 - RC, -7],
      [7 + RC, -7],
      [7, -7 - RC],
      [-7, -7 - RC],
    ]),
    he(chuNhat(-80, 7, 80, 7 + B)),
    he(heGoc(-1, -1, 7, 7, RC, B)),
    he(heGoc(1, -1, 7, 7, RC, B)),
  ];
  const ngoai: [number, number][] = [
    [-80, -7 - RC],
    [7 + RC, 80],
  ];
  const markings: Vach[] = [
    ...doanX(0, ngoai, "dashed", "yellow"),
    ...doanX(-3.5, ngoai, "dashed", "white"),
    ...doanX(3.5, [[-80, 80]], "dashed", "white"),
    ...doanX(-6.75, ngoai, "solid", "white", 0.12),
    ...doanX(6.75, [[-80, 80]], "solid", "white", 0.12),
    ...doanY(0, [[-80, -7 - RC]], "dashed", "yellow"),
    ...doanY(-3.5, [[-80, -7 - RC]], "dashed", "white"),
    ...doanY(3.5, [[-80, -7 - RC]], "dashed", "white"),
    ...doanY(-6.75, [[-80, -7 - RC]], "solid", "white", 0.12),
    ...doanY(6.75, [[-80, -7 - RC]], "solid", "white", 0.12),
  ];
  const objects: Nha[] = [...dayNha(-80, 80, 7 + B, 1), ...dayNha(-80, -7 - B - 2, -7 - B, -1), ...dayNha(7 + B + 2, 80, -7 - B, -1)];
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [], bounds: [-55, -42, 35, 16] });

  // container: chốt kéo (= trục sau đầu kéo, cách tâm đầu kéo 2,2 m – vocab hitch) đi làn trái rồi rẽ phải
  const R = 10;
  const YL = -1.75;
  const XE = -1.75; // làn trái đường nhánh (chiều đi về nam)
  const X0 = -60;
  const LS = XE - R - X0;
  const dg = duongTrucSau(X0, YL, 0, [{ thang: LS }, { cung: R, goc: Math.PI / 2, phai: true }, { thang: 80 }]);
  const QG = LS - (7 * 7 - 3.5 * 3.5) / (2 * 1.5); // bắt đầu giảm tốc 1,5 m/s²
  const QC = LS + (R * Math.PI) / 2;
  const vCont = hoSo([
    [QG, 7],
    [LS, 3.5],
    [QC, 3.5],
    [QC + (7 * 7 - 3.5 * 3.5) / 2, 7],
  ]);
  const DAU: XeCung = { sau: -0.9, truoc: 5.3, nua: 1.25 }; // đầu kéo tính từ trục sau (tâm = trục sau + 2,2)
  const D_ROMOOC = 10.7; // chốt kéo → cụm trục rơ-moóc (12,2/2 + 4,6)
  const mkCont = (tDung?: number) => {
    const cd = chay(vCont, 40, tDung);
    const xe = xeTheoDuong(dg, cd, DAU);
    const h2 = huongRoMooc(xe.truc, D_ROMOOC, 40, 0);
    const roMooc = (t: number) => {
      const a = xe.truc(t);
      return thanXe(a.x, a.y, h2(t), -12.2, 0, 1.25);
    };
    return { ...xe, h2, roMooc, cd };
  };
  const cont = mkCont();
  const tXiNhan = timLuc(0, 40, (t) => cont.cd.q(t) >= QG) - 1.5;
  const tRe = timLuc(0, 40, (t) => cont.cd.q(t) >= LS);
  const tXong = timLuc(0, 40, (t) => cont.cd.q(t) >= QC + 4);

  // Đừng làm: xe máy giữa hông rơ-moóc, làn phải y = −5,25, giữ 7 m/s
  const YM = -5.25;
  const XM0 = X0 - 6.5;
  const LM = 1.9;
  const WM = 0.7;
  const dauVaoLan = (c: ReturnType<typeof mkCont>, t: number) => c.than(t).some(([, y]) => y < -3.5);
  const tThay = timLuc(0, 40, (t) => dauVaoLan(cont, t));
  const tPhanh = tThay + 0.75;
  const xmPhanh = (tDung?: number) => {
    const cd0 = chay(hoSo([[0, 7]]), 40);
    const q0 = cd0.q(tPhanh);
    const dt = 0.01;
    const qs: number[] = [];
    const vs: number[] = [];
    for (let t = 0; t <= 41; t += dt) {
      const tt = tDung !== undefined && t > tDung ? tDung : t;
      const v = tt < tPhanh ? 7 : Math.max(0, 7 - 6 * (tt - tPhanh));
      const q = tt < tPhanh ? 7 * tt : q0 + (7 * 7 - v * v) / 12;
      qs.push(q);
      vs.push(tDung !== undefined && t > tDung ? 0 : v);
    }
    const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
    return thang(XM0, YM, { q: (t) => qs[i(t)], v: (t) => vs[i(t)] }, LM, WM);
  };
  const xm = xmPhanh();
  const tVa = timLuc(tThay, 40, (t) => chongLan(xm.than(t), cont.than(t)) || chongLan(xm.than(t), cont.roMooc(t)));
  if (tVa < 0) throw new Error("BM016: không tìm được va chạm");
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const contSai = mkCont(tVa + 0.4);
  sai.tracks.h = contSai.vet(sai.duration, contSai.h2);
  const xmS = xmPhanh(tVa);
  sai.tracks.p = xmS.vet(sai.duration);
  const vVa = kmh(Math.max(0, 7 - 6 * Math.max(0, tVa - tPhanh)));
  const cham = xm.tam(tVa);
  sai.xiNhan = { h: [[r2(tXiNhan), r2(tVa + 0.4), -1]] };
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: r2(tXiNhan), type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tThay), type: "seen", by: "p", target: "h" },
    { t: r2(tPhanh), type: "brake", by: "p" },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham.x + LM / 2), y: r2(YM + WM / 2), kmh: vVa },
  ] as Su[];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: thấy xi nhan phải → giảm tốc 1,5 m/s² lùi về sau đuôi rơ-moóc, dừng cách mép đường nhánh; chờ container rẽ
  // hết khỏi đường chính rồi mới đi thẳng
  const XDUNG = -7 - RC - 6; // mũi xe máy dừng trước miệng đường nhánh
  const tDi = tron4(timLuc(tRe, 40, (t) => Math.max(...cont.roMooc(t).map(([, y]) => y)) < -7.3) + 1);
  const qDung = XDUNG - LM / 2 - XM0;
  const qGiam = tXiNhan * 7;
  const xmDung = (() => {
    const dt = 0.01;
    const qs: number[] = [];
    const vs: number[] = [];
    // chạy đều tới lúc thấy xi nhan, giảm tốc đều để dừng đúng chỗ, đứng chờ, rồi tăng tốc 1,5 m/s² lên 7 m/s
    const a = (7 * 7) / (2 * (qDung - qGiam));
    let q = 0;
    let v = 7;
    for (let t = 0; t <= 60; t += dt) {
      if (t < tXiNhan) v = 7;
      else if (t < tDi) v = Math.max(0, v - a * dt);
      else v = Math.min(7, v + 1.5 * dt);
      if (t < tDi && q >= qDung) v = 0;
      q += v * dt;
      qs.push(q);
      vs.push(v);
    }
    const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
    return thang(XM0, YM, { q: (t) => qs[i(t)], v: (t) => vs[i(t)] }, LM, WM);
  })();
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 9);
  dung.tracks.h = cont.vet(dung.duration, cont.h2);
  dung.tracks.p = xmDung.vet(dung.duration);
  dung.xiNhan = { h: [[r2(tXiNhan), r2(tXong), -1]] };
  const tCho = timLuc(tXiNhan, 40, (t) => xmDung.tam(t).x >= XDUNG - LM / 2 - 0.05);
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: r2(tXiNhan), type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tCho), type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[];
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.conflict = { x: r2(cham.x), y: YM, note: "Container rẽ phải từ làn trái: đầu kéo cắt ngang làn xe máy, rơ-moóc gập và quét lấn vào làn sát lề." };
  return { cont, xmDung, xm, tVa, ground, RC };
}

export type { Doan };

/** Xe chạy theo đường trục sau, quãng đường theo hồ sơ tốc độ – trả về đối tượng xe + hàm tạo bản dừng tại tDung. */
export function xeCung(dg: ReturnType<typeof duongTrucSau>, vq: (q: number) => number, x: XeCung, het = 60) {
  const tao = (tDung?: number) => {
    const cd = chay(vq, het, tDung);
    return { ...xeTheoDuong(dg, cd, x), cd };
  };
  return tao;
}

/** Xe chạy theo quỹ đạo [t, x, y] đều tuyến tính có tốc độ do hồ sơ theo thời gian – dùng cho xe hai bánh đổi làn nhẹ. */
export function vetTuHam(f: (t: number) => { x: number; y: number; h: number; v: number }, het: number): Track {
  const out: Track = [];
  for (let i = 0; i * BUOC <= het + 1e-9; i++) {
    const t = i * BUOC;
    const a = f(t);
    out.push([t, r2(a.x), r2(a.y), r2(a.h), r2(a.v)]);
  }
  return out;
}

/** Tốc độ theo thời gian (các mốc [t, v], tuyến tính) → quãng đường (tích phân 0,01 s), dừng từ tDung. */
export function theoGio(moc: [number, number][], het: number, tDung = Infinity) {
  const vt = (t: number) => {
    if (t <= moc[0][0]) return moc[0][1];
    for (let i = 0; i < moc.length - 1; i++)
      if (t <= moc[i + 1][0]) return moc[i][1] + ((moc[i + 1][1] - moc[i][1]) * (t - moc[i][0])) / (moc[i + 1][0] - moc[i][0]);
    return moc[moc.length - 1][1];
  };
  const dt = 0.01;
  const qs: number[] = [0];
  const vs: number[] = [vt(0)];
  let q = 0;
  for (let t = dt; t <= het + 1; t += dt) {
    const v = t > tDung ? 0 : vt(t);
    q += v * dt;
    qs.push(q);
    vs.push(v);
  }
  const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
  return { q: (t: number) => qs[i(t)], v: (t: number) => vs[i(t)] };
}

/** Đường thẳng đông – tây 2 làn mỗi chiều + vỉa hè 2,5 m, có (hoặc không) đường nhánh phía nam ở x ∈ [xa; xb] bo góc rc. */
function duongBonLan(sc: SceneJson, nhanh?: { xc: number; nua: number; rc: number }) {
  const B = 2.5;
  const ground: Vung[] = [nhua(chuNhat(-100, -7, 100, 7)), he(chuNhat(-100, 7, 100, 7 + B))];
  let ngoai: [number, number][] = [[-100, 100]];
  if (nhanh) {
    const { xc, nua, rc } = nhanh;
    ground.push(nhua(chuNhat(xc - nua, -100, xc + nua, -7)));
    ground.push(
      nhua([
        [xc - nua - rc, -7],
        [xc + nua + rc, -7],
        [xc + nua, -7 - rc],
        [xc - nua, -7 - rc],
      ]),
    );
    const doi = (poly: P[]) => poly.map(([x, y]) => [r2(x + xc), y] as P);
    ground.push(he(doi(heGoc(-1, -1, nua, 7, rc, B, 100))), he(doi(heGoc(1, -1, nua, 7, rc, B, 100))));
    ngoai = [
      [-100, xc - nua - rc],
      [xc + nua + rc, 100],
    ];
  } else ground.push(he(chuNhat(-100, -7 - B, 100, -7)));
  const markings: Vach[] = [
    ...doanX(0, [[-100, 100]], "dashed", "yellow"),
    ...doanX(-3.5, ngoai, "dashed", "white"),
    ...doanX(3.5, [[-100, 100]], "dashed", "white"),
    ...doanX(-6.75, ngoai, "solid", "white", 0.12),
    ...doanX(6.75, [[-100, 100]], "solid", "white", 0.12),
  ];
  if (nhanh) {
    const { xc, nua, rc } = nhanh;
    markings.push(...doanY(xc, [[-100, -7 - rc]], "dashed", "yellow"), ...doanY(xc - nua + 0.25, [[-100, -7 - rc]], "solid", "white", 0.12));
    markings.push(...doanY(xc + nua - 0.25, [[-100, -7 - rc]], "solid", "white", 0.12));
  }
  const chua: [number, number][] = nhanh ? [[nhanh.xc - nhanh.nua - nhanh.rc - 3, nhanh.xc + nhanh.nua + nhanh.rc + 3]] : [];
  const objects: Nha[] = [...dayNha(-100, 100, 7 + B, 1), ...dayNha(-100, 100, -7 - B, -1, chua)];
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [] });
  return ground;
}

// ───────────────────────── BM017 ─────────────────────────
/**
 * BM017 – bạn lái ô tô ở làn trái (làn xe lớn/ô tô), sắp rẽ phải vào đường nhánh phía trước nên phải chuyển dần sang
 * làn phải (Điều 15 Luật 36: chuyển hướng phải chuyển dần sang làn gần nhất bên phải). Xe máy đi làn phải, nhanh hơn
 * một chút, đang ở góc sau bên phải ô tô – ngoài tầm gương (vùng "góc phải sau" của vocab). Đừng làm: liếc gương một lần,
 * bật xi nhan rồi chuyển làn ngay (≈ 1 s) → cắt vào xe máy. Nên làm: bật xi nhan sớm, nhìn gương + ngoảnh đầu kiểm tra
 * thấy xe máy, giữ làn giảm tốc nhẹ cho xe máy vượt lên, rồi mới chuyển làn sau xe máy và rẽ phải vào đường nhánh.
 */
export function vaBM017(sc: SceneJson) {
  const XC = 58; // đường nhánh phía nam, hai làn (x ∈ [54; 62])
  const NUA = 4;
  const ground = duongBonLan(sc, { xc: XC, nua: NUA, rc: 5 });
  (sc as unknown as { bounds: number[] }).bounds = [-45, -24, 72, 12];
  const OTO: XeCung = { sau: -0.9, truoc: 3.6, nua: 0.9 }; // ô tô con 4,5 m: trục sau cách đuôi 0,9 m
  const LM = 1.9;
  const WM = 0.7;
  const YT = -1.75;
  const YP = -5.25;
  const X0 = -60;
  // xe máy làn phải 10 m/s, bắt đầu sau ô tô sao cho lúc ô tô đổi làn nó nằm ở góc sau phải
  const XM0 = X0 - 8.2;
  const vMay = 10;

  // Đừng làm: đổi làn gấp (R 18 m ≈ 1,5 s) bắt đầu ở x trục sau = −8
  const lenhSai = doiLan(YP - YT, 18);
  const dgSai = duongTrucSau(X0, YT, 0, [{ thang: 52 }, ...lenhSai, { thang: 60 }]);
  const otoSai = xeCung(dgSai, () => 9, OTO);
  const may = (cd: ReturnType<typeof chay>) => thang(XM0, YP, cd, LM, WM);
  const mayDeu = may(theoGio([[0, vMay]], 60));
  const o0 = otoSai();
  const tDoi = timLuc(0, 30, (t) => o0.cd.q(t) >= 52);
  const tVa = timLuc(tDoi, 30, (t) => chongLan(o0.than(t), mayDeu.than(t)));
  if (tVa < 0) throw new Error("BM017: không có va chạm");
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const oS = otoSai(tVa + 0.3);
  sai.tracks.p = oS.vet(sai.duration);
  const mS = may(theoGio([[0, vMay]], 60, tVa + 0.2));
  sai.tracks.h = mS.vet(sai.duration);
  // xe tải đi thẳng làn trái phía trước (xe lớn làn trái), cùng tốc độ
  const tai = (het: number) => vetTuHam((t) => ({ x: X0 + 30 + 8.5 * t, y: YT, h: 0, v: 8.5 }), het);
  sai.tracks.b = tai(sai.duration);
  sai.xiNhan = { p: [[r2(tDoi - 1), r2(tVa + 0.3), -1]] };
  const cham = mayDeu.tam(tVa);
  const vVa = kmh(vMay);
  sai.events = [
    { t: r2(tDoi - 1), type: "xi_nhan", by: "p", huong: -1 },
    { t: r2(tVa - 0.3), type: "seen", by: "p", target: "h" },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham.x + LM / 2), y: r2(YP + WM / 2), kmh: vVa },
  ] as Su[];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: xi nhan sớm, ngoảnh kiểm tra thấy xe máy → giữ làn, giảm 9 → 7 m/s cho xe máy vượt; xe máy qua khỏi mũi
  // ô tô thêm 8 m thì đổi làn (R 40 m, êm), chạy làn phải, giảm còn 4 m/s, rẽ phải bán kính 7 m vào làn phải đường nhánh
  const vDung = hoSo([
    [40, 9],
    [52, 5],
  ]);
  // tìm quãng đường bắt đầu đổi làn: lúc xe máy đã qua mũi ô tô 8 m
  const thu = (qDoi: number) => {
    const lenh = doiLan(YP - YT, 40);
    const dai = lenh.reduce((s, d) => s + ("cung" in d ? d.cung * d.goc : 0), 0);
    const xDoiXong = X0 + qDoi + dai * Math.cos(0) - 0; // gần đúng (góc nhỏ)
    const R = 7;
    const xaRe = XC - NUA / 2 - R; // rẽ vào làn phải đường nhánh (x = XC − 2), trục sau cung R
    const thangSau = xaRe - (X0 + qDoi) - dai * 0.999;
    void xDoiXong;
    if (thangSau < 3) throw new Error("BM017: không đủ chỗ chuyển làn trước khi rẽ");
    return duongTrucSau(X0, YT, 0, [{ thang: qDoi }, ...lenh, { thang: thangSau }, { cung: R, goc: Math.PI / 2, phai: true }, { thang: 60 }]);
  };
  // hồ sơ tốc độ ô tô theo quãng đường (khi đã có đường): giảm nhẹ khi chờ, sau đó giữ 7, giảm còn 4 trước khi rẽ
  let qDoi = 56;
  let dg = thu(qDoi);
  for (let lap = 0; lap < 40; lap++) {
    const cd = chay(vDung, 60);
    const t = timLuc(0, 40, (tt) => cd.q(tt) >= qDoi);
    const mui = dg.tai(qDoi).x + OTO.truoc;
    if (mayDeu.tam(t).x - LM / 2 > mui + 8) break;
    qDoi += 2;
    dg = thu(qDoi);
  }
  // độ dài tới lúc bắt đầu cung rẽ
  const lenh = doiLan(YP - YT, 40);
  const daiDoi = lenh.reduce((s, d) => s + ("cung" in d ? d.cung * d.goc : 0), 0);
  const xaRe = XC - NUA / 2 - 7;
  const qRe = qDoi + daiDoi + (xaRe - (X0 + qDoi) - daiDoi * 0.999);
  const vRight = hoSo([
    [40, 9],
    [52, 5],
    [qDoi, 5],
    [qDoi + 20, 7],
    [qRe - 10, 7],
    [qRe, 4],
    [qRe + (7 * Math.PI) / 2, 4],
    [qRe + (7 * Math.PI) / 2 + 12, 8],
  ]);
  const otoDung = xeCung(dg, vRight, OTO)();
  const dung = sc.variants.right;
  const tRaKhung = timLuc(0, 60, (t) => otoDung.truc(t).y < -24);
  dung.duration = tron4(Math.max(tRaKhung, 14));
  dung.tracks.p = otoDung.vet(dung.duration);
  dung.tracks.h = mayDeu.vet(dung.duration);
  dung.tracks.b = tai(dung.duration);
  const tBatDauDoi = timLuc(0, 60, (t) => otoDung.cd.q(t) >= qDoi);
  const tReXong = timLuc(0, 60, (t) => otoDung.cd.q(t) >= qRe + (7 * Math.PI) / 2);
  dung.xiNhan = { p: [[r2(tDoi - 1), r2(tReXong), -1]] };
  dung.events = [
    { t: r2(tDoi - 1), type: "xi_nhan", by: "p", huong: -1 },
    { t: r2(tDoi - 0.5), type: "seen", by: "p", target: "h" },
    { t: r2(tDoi - 0.5), type: "wait", by: "p" },
    { t: r2(tBatDauDoi), type: "go", by: "p" },
  ] as Su[];
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  const h = sc.actors.find((a) => a.id === "h");
  if (h) h.label = "Xe máy ở góc sau phải";
  const b = sc.actors.find((a) => a.id === "b");
  if (b) b.label = "Xe tải đi thẳng ở làn trái";
  const p = sc.actors.find((a) => a.id === "p");
  if (p) p.label = "Bạn (tài xế ô tô, sắp rẽ phải)";
  sc.conflict = { x: r2(cham.x), y: YP, note: "Ô tô ở làn trái chuyển sang làn phải để rẽ phải, cắt vào xe máy đang ở góc sau bên phải – ngoài tầm gương." };
  return { ground, otoDung, otoSai: o0, mayDeu, tVa };
}

// ───────────────────────── BM018 ─────────────────────────
/**
 * BM018 – ngã tư đường nông thôn mỗi chiều một làn (làn 3,75 m + lề gia cố 1,25 m / 3,5 m + 0,75 m), góc bo tròn 6 m. Xe tải thùng 7,5 m (trục sau cách
 * đuôi 1,9 m, chiều dài cơ sở 4,3 m) bật xi nhan phải, giảm tốc, dừng ở miệng ngã tư rồi rẽ phải: trục sau đi cung bán
 * kính 8 m vào làn phải đường ngang – thân xe phía trong quét sát góc (không leo vỉa hè, kiểm bằng hình học).
 * Đừng làm: xe đạp đi sát lề, vượt lên bên phải xe tải đang chờ rẽ, dừng ở góc cua ngang cabin – nằm trong đường
 * quét phía trong của thân xe; xe tải lăn bánh rẽ → va. Nên làm: dừng phía sau đuôi xe tải, chờ xe rẽ xong hẳn rồi mới đi.
 */
export function vaBM018(sc: SceneJson) {
  // đường nông thôn (chủ dự án 18/12, ảnh mẫu đường cao su): mỗi chiều một làn 3,75 m + lề gia cố 1,25 m (vạch mép trắng
  // liền giữa làn và lề), hai bên là cỏ + hàng cây – không vỉa hè, không nhà phố. Góc giao lộ bo tròn bằng cỏ.
  const RC = 6;
  const LAN = 3.75; // làn đường chính
  const LANN = 3.5; // làn đường ngang
  const YM = LAN + 1.25; // nửa bề rộng mặt nhựa đường chính
  const XN = LANN + 0.75; // nửa bề rộng mặt nhựa đường ngang
  // mảng cỏ góc: mép bo tròn (lấy từ heGoc) rồi khép kín về góc xa (±80, ±80)
  const co = (sx: 1 | -1, sy: 1 | -1): Vung => ({ kind: "grass", z: 0, poly: [...heGoc(sx, sy, XN, YM, RC, 1).slice(0, -3), [sx * 80, sy * 80]] });
  const ground: Vung[] = [
    nhua(chuNhat(-80, -YM, 80, YM)),
    nhua(chuNhat(-XN, -80, XN, 80)),
    nhua(chuNhat(-XN - RC, -YM - RC, XN + RC, YM + RC)),
    co(-1, -1),
    co(1, -1),
    co(-1, 1),
    co(1, 1),
  ];
  const ngX: [number, number][] = [
    [-80, -XN - RC],
    [XN + RC, 80],
  ];
  const ngY: [number, number][] = [
    [-80, -YM - RC],
    [YM + RC, 80],
  ];
  const markings: Vach[] = [
    ...doanX(0, ngX, "dashed", "yellow"),
    ...doanX(-LAN, ngX, "solid", "white", 0.15),
    ...doanX(LAN, ngX, "solid", "white", 0.15),
    ...doanY(0, ngY, "dashed", "yellow"),
    ...doanY(-LANN, ngY, "solid", "white", 0.15),
    ...doanY(LANN, ngY, "solid", "white", 0.15),
  ];
  // hàng cây hai bên đường, cách mép nhựa 3 m, mỗi cây 7 m; chừa giao lộ
  const objects: Nha[] = [];
  const cay = (x: number, y: number) => objects.push({ kind: "tree", shape: "box", x: r2(x), y: r2(y), l: 3, w: 3, h: 6, rot: 0 });
  for (let x = -78; x <= 78; x += 7) if (Math.abs(x) > XN + RC + 2) for (const sy of [-1, 1]) cay(x, sy * (YM + 3));
  for (let y = -78; y <= 78; y += 7) if (Math.abs(y) > YM + RC + 2) for (const sx of [-1, 1]) cay(sx * (XN + 3), y);
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [], bounds: [-45, -38, 28, 14] });

  const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 };
  const R = 8.5; // tâm cung rẽ gần tâm cung bo góc → thân xe phía trong không lấn lên cỏ
  const YT = -1.6;
  const XE = -1.75; // làn phải đường ngang (đi về nam)
  const xa = XE - R; // trục sau bắt đầu vào cung
  const X0 = -62;
  // xe tải dừng chờ ở miệng ngã tư, đầu xe nhú vào giao lộ (trục sau 0,5 m trước điểm vào cung) rồi rẽ luôn
  const qDung = xa - 0.5 - X0;
  const dg = duongTrucSau(X0, YT, 0, [{ thang: xa - X0 }, { cung: R, goc: Math.PI / 2, phai: true }, { thang: 80 }]);
  const T_CHO = 3; // đứng chờ quan sát
  const mkTai = (tDung?: number) => {
    // 5,5 m/s → giảm 1,2 m/s² dừng ở qDung → chờ T_CHO → tăng 1 m/s² lên 3 m/s khi rẽ → 5 m/s sau rẽ
    const dt = 0.01;
    const qs: number[] = [];
    const vs: number[] = [];
    let q = 0;
    let v = 5.5;
    let tDungXe = -1;
    const qPhanh = qDung - (5.5 * 5.5) / (2 * 1.2);
    for (let t = 0; t <= 61; t += dt) {
      if (tDung !== undefined && t > tDung) v = 0;
      else if (tDungXe < 0) {
        v = q < qPhanh ? 5.5 : Math.sqrt(Math.max(0, 2 * 1.2 * (qDung - q)));
        if (q >= qDung - 0.02) {
          v = 0;
          tDungXe = t;
        }
      } else if (t < tDungXe + T_CHO) v = 0;
      else v = Math.min(q < xa - X0 + (R * Math.PI) / 2 ? 3 : 5, v + 1 * dt);
      q += v * dt;
      qs.push(q);
      vs.push(v);
    }
    const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
    const cd = { q: (t: number) => qs[i(t)], v: (t: number) => vs[i(t)] };
    return { ...xeTheoDuong(dg, cd, TAI), cd };
  };
  const tai = mkTai();
  const tDungTai = timLuc(0, 60, (t) => tai.cd.v(t) === 0 && t > 1);
  const tLan = tDungTai + T_CHO;

  // Đừng làm: xe đạp 4,5 m/s trong làn, cách hông xe tải ≈ 0,3 m và cách mép nhựa ≈ 1,6 m (không sát lề), vượt hông phải
  // xe tải, dừng ở góc cua cạnh cabin
  const YD = -3.4;
  const LD = 1.75;
  const WD = 0.6;
  const XD0 = X0 + 2;
  const xDungSai = xa - 0.5 + TAI.truoc - 0.3; // mũi xe đạp ngang mũi xe tải: cabin quét vào khi xe rẽ
  const qDungD = xDungSai - LD / 2 - XD0;
  const dap = (qD: number, tDi: number, tDung?: number) =>
    thang(
      XD0,
      YD,
      (() => {
        const dt = 0.01;
        const qs: number[] = [];
        const vs: number[] = [];
        let q = 0;
        let v = 4.5;
        for (let t = 0; t <= 61; t += dt) {
          if (tDung !== undefined && t > tDung) v = 0;
          else if (t < tDi && q >= qD - 0.01) v = 0;
          else if (t < tDi) v = Math.min(4.5, Math.sqrt(Math.max(0, 2 * 1.5 * (qD - q))));
          else v = Math.min(4.5, v + 1 * dt);
          q += v * dt;
          qs.push(q);
          vs.push(v);
        }
        const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
        return { q: (t: number) => qs[i(t)], v: (t: number) => vs[i(t)] };
      })(),
      LD,
      WD,
    );
  const dapSai = dap(qDungD, 1e9);
  const tVa = timLuc(tLan, 40, (t) => chongLan(dapSai.than(t), tai.than(t)));
  if (tVa < 0) throw new Error("BM018: không có va chạm");
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const taiS = mkTai(tVa + 0.4);
  sai.tracks.h = taiS.vet(sai.duration);
  sai.tracks.p = dap(qDungD, 1e9, tVa).vet(sai.duration);
  sai.xiNhan = { h: [[0, r2(tVa + 0.4), -1]] };
  const tToiGoc = timLuc(0, 40, (t) => dapSai.tam(t).x >= xDungSai - LD / 2 - 0.02);
  const vaO = dapSai.tam(tVa);
  const vVa = kmh(Math.max(0, tai.cd.v(tVa)));
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 0, type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tToiGoc), type: "wait", by: "p" },
    { t: r2(tLan), type: "go", by: "h" },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(vaO.x), y: r2(YD), kmh: vVa },
  ] as Su[];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: dừng sau đuôi xe tải 3 m, chờ xe rẽ xong (thân xe ra khỏi đường chính) rồi đi thẳng
  const xDuoi = X0 + qDung + TAI.sau; // đuôi xe tải lúc dừng (trục sau + sau)
  const xDungDung = xDuoi - 3;
  const tRaKhoi = timLuc(tLan, 60, (t) => Math.max(...tai.than(t).map(([, y]) => y)) < -YM - 0.3);
  const tDi = tron4(tRaKhoi + 0.75);
  const dapDung = dap(xDungDung - LD / 2 - XD0, tDi);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 10);
  dung.tracks.h = tai.vet(dung.duration);
  dung.tracks.p = dapDung.vet(dung.duration);
  const tXongRe = timLuc(tLan, 60, (t) => tai.truc(t).h <= -Math.PI / 2 + 0.01);
  dung.xiNhan = { h: [[0, r2(tXongRe), -1]] };
  const tCho = timLuc(0, 40, (t) => dapDung.tam(t).x >= xDungDung - LD / 2 - 0.02);
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 0, type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tCho), type: "wait", by: "p" },
    { t: r2(tLan), type: "go", by: "h" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[];
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.conflict = { x: r2(vaO.x), y: YD, note: "Xe tải rẽ phải: thân xe phía trong quét vào góc cua, đúng chỗ xe đạp dừng sát hông thùng." };
  return { ground, tai, dapDung, dapSai, tVa };
}

// ───────────────────────── BM019 ─────────────────────────
/**
 * BM019 – đường phố hai chiều, mỗi chiều hai làn: làn trái 3,5 m cho ô tô / xe buýt, làn phải 2,5 m cho xe máy (chủ dự án
 * 18/12: đường rộng hơn); bến xe buýt bên phải (vạch 9.2, biển I.434a, nhà chờ – như BM012). Xe buýt 11 m (trục sau cách
 * đuôi 2,8 m, cơ sở 5,9 m) đi làn trái, bật xi nhan phải, vừa phanh vừa tấp ngang qua làn xe máy vào sát lề (hai cung 160 m),
 * dừng ở bến (thân xe trong đoạn vạch 9.2). Đừng làm: xe máy 9,5 m/s vượt bên phải trong khe giữa xe buýt và lề – khe
 * khép lại → va. Nên làm: giảm tốc, đi sau xe buýt cách ≥ 8 m, dừng chờ xe đón trả khách (8 s), xe buýt xi nhan trái nhập
 * lại làn rồi chạy, xe máy đi theo sau giữ khoảng cách.
 */
export function vaBM019(sc: SceneJson) {
  const BUYT: XeCung = { sau: -2.8, truoc: 8.2, nua: 1.25 };
  const YB = -1.75; // giữa làn trái
  const MEP = -6; // bó vỉa phía nam
  const LECH = MEP + 0.35 + 1.25 - YB; // dừng: mép phải xe buýt cách bó vỉa 35 cm
  const XDUNG = 12; // tâm xe buýt lúc dừng
  const giua = (BUYT.sau + BUYT.truoc) / 2;
  const lenh = doiLan(LECH, 160); // tấp lề êm – cung gắt hơn thì mũi xe buýt 8,2 m trước trục sau quét lên vỉa hè
  const daiDoi = lenh.reduce((s, d) => s + ("cung" in d ? d.cung * d.goc : 0), 0);
  const xTrucDung = XDUNG - giua;
  const X0 = -60;
  const qThang = xTrucDung - 3 - daiDoi - X0; // xong tấp lề còn 3 m nữa thì dừng
  const lenhRa = doiLan(-LECH, 160);
  const dg = duongTrucSau(X0, YB, 0, [{ thang: qThang }, ...lenh, { thang: 3 + 3 }, ...lenhRa, { thang: 80 }]);
  const qDung = qThang + daiDoi + 3;
  const T_DON = 8;
  const mkBuyt = (tDung?: number, roi = true) => {
    const dt = 0.01;
    const qs: number[] = [];
    const vs: number[] = [];
    let q = 0;
    let v = 8;
    let tD = -1;
    const qPhanh = qDung - (8 * 8) / (2 * 1.6);
    for (let t = 0; t <= 61; t += dt) {
      if (tDung !== undefined && t > tDung) v = 0;
      else if (tD < 0) {
        v = q < qPhanh ? 8 : Math.sqrt(Math.max(0, 2 * 1.6 * (qDung - q)));
        if (q >= qDung - 0.02) {
          v = 0;
          tD = t;
        }
      } else if (!roi || t < tD + T_DON) v = 0;
      else v = Math.min(8, v + 1 * dt);
      q += v * dt;
      qs.push(q);
      vs.push(v);
    }
    const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
    const cd = { q: (t: number) => qs[i(t)], v: (t: number) => vs[i(t)] };
    return { ...xeTheoDuong(dg, cd, BUYT), cd, tD };
  };
  const buyt = mkBuyt();
  // nền: đường y ∈ [−6; 6] (mỗi chiều làn 3,5 m + làn xe máy 2,5 m), vỉa hè 3 m; bến xe buýt
  const ground: Vung[] = [nhua(chuNhat(-80, MEP, 80, -MEP)), he(chuNhat(-80, MEP - 3, 80, MEP)), he(chuNhat(-80, -MEP, 80, -MEP + 3))];
  const X1 = XDUNG + 5.5 + 2.5;
  const X0V = X1 - 16;
  const doanVien: [number, number][] = [
    [-80, X0V],
    [X1, 80],
  ];
  const zz: P[] = [[X0V, MEP + 0.2]];
  for (let x = X0V, k = 0; x <= X1 + 1e-9; x += 2, k++) zz.push([x, k % 2 === 0 ? MEP + 2.2 : MEP + 0.2]);
  zz.push([X1, MEP + 0.2]);
  const markings: Vach[] = [
    ...doanX(0, [[-80, 80]], "dashed", "yellow"),
    ...doanX(-3.5, [[-80, 80]], "dashed", "white", 0.12),
    ...doanX(3.5, [[-80, 80]], "dashed", "white", 0.12),
    ...doanX(MEP + 0.25, doanVien, "solid", "white", 0.12),
    ...doanX(-MEP - 0.25, [[-80, 80]], "solid", "white", 0.12),
    { style: "solid", color: "yellow", w: 0.1, pts: zz },
  ];
  const objects: Nha[] = [
    ...dayNha(-80, 80, -MEP + 3, 1),
    ...dayNha(-80, 80, MEP - 3, -1),
    { kind: "bus_shelter", shape: "box", x: XDUNG + 3.2, y: MEP - 2.1, l: 4.4, w: 1.3, h: 2.6, rot: 0, label: "Nhà chờ xe buýt" },
  ];
  Object.assign(sc, {
    ground,
    markings,
    objects,
    signs: [{ code: "I.434a", x: XDUNG + 0.4, y: MEP - 0.35, facing: 0, label: "Bến xe buýt" }],
    labels: [],
    bounds: [-45, -16, 45, 12],
  });

  // Đừng làm: xe máy 9,5 m/s giữa làn xe máy, không giảm tốc, thấy khe khép thì phanh 6 m/s² (phản xạ 0,75 s)
  const YM = -4.75;
  const LM = 1.9;
  const WM = 0.7;
  const XM0 = X0 - 2; // xe máy đang ngang đuôi xe buýt (mũi xe máy trước đuôi xe buýt ≈ 1,75 m)
  const mayDeu = thang(XM0, YM, theoGio([[0, 9.5]], 60), LM, WM);
  const tKhep = timLuc(
    0,
    40,
    (t) => Math.min(...buyt.than(t).map(([, y]) => y)) < YM + WM / 2 + 0.08 && Math.min(...buyt.than(t).map(([x]) => x)) < mayDeu.tam(t).x + LM / 2,
  );
  const tPhanh = tKhep + 0.75;
  const mayPhanh = (tDung?: number) =>
    thang(
      XM0,
      YM,
      theoGio(
        [
          [0, 9.5],
          [tPhanh, 9.5],
          [tPhanh + 9.5 / 6, 0],
        ],
        60,
        tDung,
      ),
      LM,
      WM,
    );
  const mP = mayPhanh();
  const tVa = timLuc(tKhep, 40, (t) => chongLan(mP.than(t), buyt.than(t)));
  if (tVa < 0) throw new Error("BM019: không có va chạm");
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const bS = mkBuyt(tVa + 0.3);
  sai.tracks.h = bS.vet(sai.duration);
  sai.tracks.p = mayPhanh(tVa).vet(sai.duration);
  const tTap = timLuc(0, 40, (t) => buyt.cd.q(t) >= qThang);
  sai.xiNhan = { h: [[r2(tTap - 3), r2(tVa + 0.3), -1]] };
  const vaO = mP.tam(tVa);
  const vVa = kmh(Math.max(0, 9.5 - 6 * Math.max(0, tVa - tPhanh)));
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: r2(tTap - 3), type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(tKhep), type: "seen", by: "p", target: "h" },
    { t: r2(tPhanh), type: "brake", by: "p" },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(vaO.x + LM / 2), y: r2(YM + WM / 2), kmh: vVa },
  ].filter((e) => e.type !== "brake" || e.t < tVa) as Su[];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: xe máy giảm tốc tụt ra sau, đi sau cách đuôi xe buýt ≥ 8 m; xe buýt dừng → xe máy dừng sau
  // đuôi 8 m; xe buýt rời bến → xe máy đi theo, giữ khoảng cách
  const YMD = YM; // giữ sát mép phải làn, tụt hẳn ra sau đuôi xe buýt
  const tRoi = buyt.tD + T_DON;
  const mayDung = (() => {
    const dt = 0.01;
    const qs: number[] = [];
    const vs: number[] = [];
    let q = 0;
    let v = 9.5;
    for (let t = 0; t <= 61; t += dt) {
      const a = buyt.truc(t);
      const duoi = a.x + BUYT.sau * Math.cos(a.h);
      const muiMay = XM0 + q + LM / 2;
      const khoang = duoi - muiMay;
      // điều khiển giữ khoảng 8 m sau đuôi xe buýt
      const vMuc = Math.max(0, Math.min(9.5, buyt.cd.v(t) + 0.8 * (khoang - 8)));
      v = v + Math.max(-3, Math.min(1.5, (vMuc - v) / 0.5)) * dt;
      v = Math.max(0, v);
      q += v * dt;
      qs.push(q);
      vs.push(v);
    }
    const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
    return thang(XM0, YMD, { q: (t: number) => qs[i(t)], v: (t: number) => vs[i(t)] }, LM, WM);
  })();
  const dung = sc.variants.right;
  dung.duration = tron4(tRoi + 8);
  dung.tracks.h = buyt.vet(dung.duration);
  dung.tracks.p = mayDung.vet(dung.duration);
  dung.xiNhan = {
    h: [
      [r2(tTap - 3), r2(buyt.tD), -1],
      [r2(tRoi - 2), r2(tRoi + 3), 1],
    ],
  };
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: r2(tTap - 3), type: "xi_nhan", by: "h", huong: -1 },
    { t: r2(buyt.tD), type: "wait", by: "p" },
    { t: r2(tRoi - 2), type: "xi_nhan", by: "h", huong: 1 },
    { t: r2(tRoi), type: "go", by: "h" },
  ] as Su[];
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  const h = sc.actors.find((a) => a.id === "h");
  if (h) h.label = "Xe buýt tấp vào bến";
  sc.conflict = { x: r2(vaO.x), y: YM, note: "Xe buýt tấp sát lề vào bến, khe giữa hông phải xe buýt và bó vỉa khép lại đúng chỗ xe máy đang vượt." };
  return { ground, buyt, mayDung, tVa, YMD };
}

// ───────────────────────── BM020 ─────────────────────────
/**
 * BM020 – đường đôi có dải phân cách cứng, mỗi chiều 3 làn (làn 1 trái y ∈ [−3,5; 0] và làn 2 [−7; −3,5] cho ô tô / xe
 * lớn, làn 3 phải [−10,5; −7] cho xe máy); ngã tư có đèn tín hiệu phía trước (tâm x = 30, mỗi hướng một cột đèn bên phải
 * trước vạch dừng; tâm x = 30). Dựng lại 18/12 theo chủ dự án: xe máy phải có LÝ DO để chen – bạn muốn rẽ trái ở ngã tư nên cần sang
 * làn 1; xe ở làn 2 là ô tô con 4 chỗ (H), xe tải B ở làn 1 đi thẳng qua ngã tư lúc đèn xanh. H bật xi nhan trái nhập vào
 * làn 1 phía sau B để rẽ trái. Đèn hướng mình: xanh → vàng (9,5 s) → đỏ 9 s → xanh lại.
 * Đừng làm: xe máy tăng tốc chạy trên vạch giữa làn 1 – làn 2 để vượt lên cho kịp, lọt vào khe giữa đuôi xe tải B và hông
 * trái ô tô H (điểm mù gương trái của H); H nhập làn → khe khép → va. Nên làm: ở làn 3 giảm tốc, để H nhập làn xong rồi
 * mới xi nhan trái chuyển dần sang làn 1 phía sau H; H dừng ở vạch khi đèn đỏ, xe máy dừng sau H; đèn xanh, H rẽ trái,
 * xe máy rẽ trái theo sau, giữ khoảng cách.
 */
export function vaBM020(sc: SceneJson) {
  const PC = 2; // dải phân cách y ∈ [0; PC]
  const XG = 30; // tâm ngã tư (gần chỗ va chạm để thấy đèn ngay trong Đừng làm)
  const NG = 7; // nửa bề rộng đường ngang (mỗi chiều 2 làn 3,5 m)
  const RC = 6; // bán kính bo góc
  const X0G = -120;
  const X1G = 170;
  const XS = XG - NG - RC - 1; // vạch dừng hướng đông (hướng của bạn)
  const XW = XG + NG + RC + 1; // vạch dừng hướng tây
  const YN = -10.5 - RC - 1; // vạch dừng đường ngang phía nam (xe đi lên bắc)
  const YB = PC + 10.5 + RC + 1; // vạch dừng đường ngang phía bắc (xe đi xuống nam)
  const doi = (poly: P[], dy = 0) => poly.map(([x, y]) => [r2(x + XG), r2(y + dy)] as P);
  const ground: Vung[] = [
    nhua(chuNhat(X0G, -10.5, X1G, 0)),
    nhua(chuNhat(X0G, PC, X1G, PC + 10.5)),
    nhua(chuNhat(XG - NG - 2, 0, XG + NG + 2, PC)), // chỗ mở dải phân cách ở ngã tư
    nhua(chuNhat(XG - NG, -120, XG + NG, 140)),
    nhua(chuNhat(XG - NG - RC, -10.5 - RC, XG + NG + RC, PC + 10.5 + RC)),
    he(chuNhat(X0G, 0, XG - NG - 2, PC)),
    he(chuNhat(XG + NG + 2, 0, X1G, PC)),
    he(doi(heGoc(-1, -1, NG, 10.5, RC, 2, 230))),
    he(doi(heGoc(1, -1, NG, 10.5, RC, 2, 230))),
    he(doi(heGoc(-1, 1, NG, 10.5, RC, 2, 230), PC)),
    he(doi(heGoc(1, 1, NG, 10.5, RC, 2, 230), PC)),
  ];
  const truoc: [number, number] = [X0G, XG - NG - RC];
  const sau: [number, number] = [XG + NG + RC, X1G];
  const ngY: [number, number][] = [
    [-120, YN],
    [YB, 140],
  ];
  const markings: Vach[] = [
    // chiều đông (nam dải phân cách): vạch mép, 2 vạch phân làn (tới vạch dừng), vạch mép sát vỉa hè
    ...doanX(-0.25, [truoc, sau], "solid", "white", 0.12),
    ...doanX(-3.5, [[X0G, XS], sau], "dashed", "white"),
    ...doanX(-7, [[X0G, XS], sau], "dashed", "white"),
    ...doanX(-10.25, [truoc, sau], "solid", "white", 0.12),
    // chiều tây (bắc): đối xứng
    ...doanX(PC + 0.25, [truoc, sau], "solid", "white", 0.12),
    ...doanX(PC + 3.5, [truoc, [XW, X1G]], "dashed", "white"),
    ...doanX(PC + 7, [truoc, [XW, X1G]], "dashed", "white"),
    ...doanX(PC + 10.25, [truoc, sau], "solid", "white", 0.12),
    // đường ngang hai chiều
    ...doanY(XG, ngY, "dashed", "yellow"),
    ...doanY(XG - NG + 0.25, ngY, "solid", "white", 0.12),
    ...doanY(XG + NG - 0.25, ngY, "solid", "white", 0.12),
    // vạch dừng 4 hướng
    vach(
      "solid",
      "white",
      [
        [XS, -0.3],
        [XS, -10.3],
      ],
      0.4,
    ),
    vach(
      "solid",
      "white",
      [
        [XW, PC + 0.3],
        [XW, PC + 10.3],
      ],
      0.4,
    ),
    vach(
      "solid",
      "white",
      [
        [XG + 0.3, YN],
        [XG + NG - 0.3, YN],
      ],
      0.4,
    ),
    vach(
      "solid",
      "white",
      [
        [XG - NG + 0.3, YB],
        [XG - 0.3, YB],
      ],
      0.4,
    ),
  ];
  const chua: [number, number][] = [[XG - NG - RC - 3, XG + NG + RC + 3]];
  const objects: Nha[] = [...dayNha(X0G, X1G, PC + 12.5, 1, chua), ...dayNha(X0G, X1G, -12.5, -1, chua)];
  for (let x = X0G + 4; x <= X1G - 4; x += 6)
    if (x < XG - NG - 4 || x > XG + NG + 4) objects.push({ kind: "bush", shape: "box", x, y: PC / 2, l: 1.4, w: 1.2, h: 1, rot: 0 });
  // đèn: hướng đông/tây xanh → vàng 3 s → đỏ tại T_DO, đỏ DO s rồi xanh lại; đường ngang ngược pha
  const T_DO = 12.5;
  const DO = 9;
  const T_XANH = T_DO + DO;
  const hai = (t: number) => ({ wrong: t, right: t });
  sc.den = [
    { x: XS - 1, y: -11.5, huong: Math.PI, xanh: {}, doLuc: hai(T_DO), giayDo: DO, xanhLai: true },
    { x: XW + 1, y: PC + 11.5, huong: 0, xanh: {}, doLuc: hai(T_DO), giayDo: DO, xanhLai: true },
    { x: XG + NG + 1, y: YN - 1, huong: -Math.PI / 2, xanh: hai(T_DO), giayXanh: DO - 3 },
    { x: XG - NG - 1, y: YB + 1, huong: Math.PI / 2, xanh: hai(T_DO), giayXanh: DO - 3 },
  ];
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [], bounds: [-60, -30, 75, 30] });

  const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 };
  const OTO: XeCung = { sau: -0.9, truoc: 3.6, nua: 0.9 };
  const giuaT = (TAI.sau + TAI.truoc) / 2;
  const giuaO = (OTO.sau + OTO.truoc) / 2;
  const V = 8;
  // B: xe tải làn 1 đi thẳng (qua vạch dừng lúc đèn còn xanh); H: ô tô làn 2, sau B (khe đuôi B – mũi H ≈ 12 m)
  const XB = -60;
  const XH = -78;
  const B = xeTheoDuong(
    duongTrucSau(XB - giuaT, -1.75, 0, [{ thang: 400 }]),
    chay(() => V, 80),
    TAI,
  );
  if (B.truc(T_DO - 3).x + TAI.truoc < XS) throw new Error("BM020: xe tải B chưa qua vạch dừng khi đèn vàng");
  const LM = 1.9;
  const WM = 0.7;
  const XM0 = -88;
  const MAY: XeCung = { sau: -LM / 2, truoc: LM / 2, nua: WM / 2 };
  /** xe máy chạy theo hàm y(t), tốc độ cd – hướng xe theo tiếp tuyến */
  const mayTheo = (cd: ReturnType<typeof chay>, yf: (t: number) => number) => {
    const tam = (t: number) => ({ x: XM0 + cd.q(t), y: yf(t) });
    const huong = (t: number) => {
      const a = tam(t);
      const b = tam(t + 0.05);
      return Math.abs(b.x - a.x) > 1e-6 ? Math.atan2(b.y - a.y, b.x - a.x) : 0;
    };
    return {
      tam,
      huong,
      v: cd.v,
      than: (t: number) => {
        const a = tam(t);
        return thanXe(a.x, a.y, huong(t), -LM / 2, LM / 2, WM / 2);
      },
    };
  };
  const chuyen = (t: number, t0: number, t1: number, y0: number, y1: number) =>
    t <= t0 ? y0 : t >= t1 ? y1 : y0 + ((y1 - y0) * (1 - Math.cos((Math.PI * (t - t0)) / (t1 - t0)))) / 2;
  /** tốc độ theo thời gian (bước 0,01 s): f(t, q, v) → gia tốc */
  const tichPhan = (v0: number, f: (t: number, q: number, v: number) => number, tDung = Infinity) => {
    const dt = 0.01;
    const qs: number[] = [0];
    const vs: number[] = [v0];
    let q = 0;
    let v = v0;
    for (let t = dt; t <= 80; t += dt) {
      v = t > tDung ? 0 : Math.max(0, v + f(t, q, v) * dt);
      q += v * dt;
      qs.push(q);
      vs.push(v);
    }
    const i = (t: number) => Math.max(0, Math.min(qs.length - 1, Math.round(t / dt)));
    return { q: (t: number) => qs[i(t)], v: (t: number) => vs[i(t)] };
  };
  /** q trên đường dg để trục sau tới hoành độ x (đường đi về phía đông trước khi rẽ) */
  const qTaiX = (dg: ReturnType<typeof duongTrucSau>, x: number) => {
    let a = 0;
    let b = dg.tong;
    for (let k = 0; k < 60; k++) {
      const m = (a + b) / 2;
      if (dg.tai(m).x < x) a = m;
      else b = m;
    }
    return a;
  };
  /** điều khiển dừng ở qDung (phanh êm ≤ aMax), chờ tới tDi rồi tăng tốc lên vRe */
  const dungRoiDi =
    (v0: number, qDung: number, tPhanh: number, tDi: number, vRe: number, aMax = 3) =>
    (t: number, q: number, v: number) => {
      if (t >= tDi) return v < vRe ? 1.5 : 0;
      if (t < tPhanh) return 0;
      const con = qDung - q;
      if (con <= 0.02) return -v / 0.01;
      return -Math.min(aMax, (v * v) / (2 * con));
    };

  // ── Đừng làm: từ làn 3 lên vạch làn 1 | làn 2 (y = −3,5) sau đuôi H trong 1 → 3 s, rồi tăng tốc 8,2 → 11 m/s vượt lên
  const vSai = (tDung?: number) =>
    theoGio(
      [
        [0, 8.2],
        [3, 8.2],
        [5, 11],
      ],
      80,
      tDung,
    );
  const yS = (t: number) => chuyen(t, 1, 3, -8.75, -3.5);
  const mS = mayTheo(vSai(), yS);
  // H nhập làn khi xe máy đã lên ngang nửa sau hông trái H (điểm mù gương trái ô tô)
  const tDoi = timLuc(3, 40, (t) => mS.tam(t).x >= XH + V * t - 1.5);
  if (tDoi < 0) throw new Error("BM020: xe máy không đuổi kịp H");
  const QDOI = V * tDoi;
  const XRE = XG + 1.75; // rẽ trái vào làn trái chiều đi lên bắc của đường ngang
  const RH = 12;
  const dgH = duongTrucSau(XH - giuaO, -5.25, 0, [{ thang: QDOI }, ...doiLan(3.5, 45), { thang: 0 }]);
  const xMerge = dgH.tai(dgH.tong).x;
  const dgH2 = duongTrucSau(XH - giuaO, -5.25, 0, [
    { thang: QDOI },
    ...doiLan(3.5, 45),
    { thang: XRE - RH - xMerge },
    { cung: RH, goc: Math.PI / 2, phai: false },
    { thang: 80 },
  ]);
  const qDungH = qTaiX(dgH2, XS - 1 - OTO.truoc); // mũi ô tô cách vạch dừng 1 m
  const mkH = (tDung?: number) => {
    const cd = tichPhan(V, dungRoiDi(V, qDungH, T_DO - 3, T_XANH + 0.6, 5, 3), tDung);
    return { ...xeTheoDuong(dgH2, cd, OTO), cd };
  };
  const H = mkH();
  const tVa = timLuc(tDoi, 40, (t) => chongLan(mS.than(t), H.than(t)));
  if (tVa < 0) throw new Error("BM020: không có va chạm");
  for (let t = 0; t <= tVa; t += 0.05) {
    if (chongLan(mS.than(t), B.than(t))) throw new Error(`BM020: xe máy chạm B lúc ${t.toFixed(2)}`);
    if (t < tDoi && chongLan(mS.than(t), H.than(t))) throw new Error(`BM020: xe máy chạm H trước khi H nhập làn (${t.toFixed(2)})`);
  }
  const vetMay = (m: ReturnType<typeof mayTheo>, het: number) => vetTuHam((t) => ({ ...m.tam(t), h: m.huong(t), v: m.v(t) }), het);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks.h = mkH(tVa + 0.4).vet(sai.duration);
  sai.tracks.b = B.vet(sai.duration);
  sai.tracks.p = vetMay(mayTheo(vSai(tVa), yS), sai.duration);
  sai.xiNhan = { h: [[r2(tDoi - 2), r2(tVa + 0.4), 1]] };
  const vaO = mS.tam(tVa);
  const vVa = kmh(vSai().v(tVa));
  sai.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: r2(tDoi - 2), type: "xi_nhan", by: "h", huong: 1 },
    { t: tVa, type: "collision", a: "p", b: "h", x: r2(vaO.x), y: r2(vaO.y), kmh: vVa },
  ] as Su[];
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // ── Nên làm
  const tHXong = timLuc(tDoi, 40, (t) => Math.abs(H.truc(t).y + 1.75) < 0.02 && Math.abs(H.truc(t).h) < 0.01);
  const cdCham = theoGio(
    [
      [0, 8.2],
      [1.5, 8.2],
      [4, 5],
    ],
    80,
  );
  const duoiH = (t: number) => H.truc(t).x + OTO.sau;
  const tXN = timLuc(Math.max(tHXong, 4), 40, (t) => duoiH(t) - (XM0 + cdCham.q(t) + LM / 2) >= 12);
  const tC0 = tXN + 1.5;
  const tC1 = tC0 + 4;
  const cd1 = theoGio(
    [
      [0, 8.2],
      [1.5, 8.2],
      [4, 5],
      [tC0, 5],
      [tC1, 6],
    ],
    80,
  );
  const m1 = mayTheo(cd1, (t) => chuyen(t, tC0, tC1, -8.75, -1.75));
  // giai đoạn 2 (từ tC1, đã ở làn 1): dừng sau đuôi H 2 m, đèn xanh + H đã đi 4 m thì đi, rẽ trái vào làn phải đường ngang
  const x1 = m1.tam(tC1).x;
  const XRE_M = XG + 5.25;
  const RM = 14.25;
  const dgM = duongTrucSau(x1, -1.75, 0, [{ thang: XRE_M - RM - x1 }, { cung: RM, goc: Math.PI / 2, phai: false }, { thang: 60 }]);
  const qDungM = XS - 1 - 4.5 - 2 - LM / 2 - x1; // mũi xe máy cách đuôi H 2 m
  const tHDi = timLuc(T_XANH, 60, (t) => H.cd.q(t) >= qDungH + 4);
  const cd2 = tichPhan(cd1.v(tC1), dungRoiDi(6, qDungM, 0, tHDi + 0.5 - tC1, 4.5, 3)); // thời gian tính từ tC1
  const may2 = xeTheoDuong(dgM, cd2, MAY);
  const tamD = (t: number) =>
    t < tC1
      ? { ...m1.tam(t), h: m1.huong(t), v: m1.v(t) }
      : (() => {
          const a = may2.truc(t - tC1);
          return { x: a.x, y: a.y, h: a.h, v: cd2.v(t - tC1) };
        })();
  const tDungM = tC1 + timLuc(0, 40, (t) => t > 0.5 && cd2.v(t) === 0);
  const tReXong = tC1 + timLuc(0, 60, (t) => may2.truc(t).h >= Math.PI / 2 - 0.01);
  const dung = sc.variants.right;
  dung.duration = tron4(tReXong + 2.5);
  dung.tracks.h = H.vet(dung.duration);
  dung.tracks.b = B.vet(dung.duration);
  dung.tracks.p = vetTuHam(tamD, dung.duration);
  const tHReXong = timLuc(T_XANH, 60, (t) => H.truc(t).h >= Math.PI / 2 - 0.01);
  dung.xiNhan = {
    h: [
      [r2(tDoi - 2), r2(tHXong), 1],
      [r2(T_DO - 3), r2(tHReXong), 1],
    ],
    p: [
      [r2(tXN), r2(tC1), 1],
      [r2(tDungM - 2), r2(tReXong), 1],
    ],
  };
  dung.events = [
    { t: 0, type: "seen", by: "p", target: "h" },
    { t: 1.5, type: "brake", by: "p" },
    { t: r2(tDoi - 2), type: "xi_nhan", by: "h", huong: 1 },
    { t: r2(tXN), type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(timLuc(T_DO - 3, 40, (t) => H.cd.v(t) === 0)), type: "wait", by: "h" },
    { t: r2(tDungM), type: "wait", by: "p" },
    { t: T_XANH, type: "den_xanh" },
    { t: r2(T_XANH + 0.6), type: "go", by: "h" },
    { t: r2(tHDi + 0.5), type: "go", by: "p" },
  ].sort((a, b) => a.t - b.t) as Su[];
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  const nhan: Record<string, string> = { p: "Bạn (xe máy, sắp rẽ trái ở ngã tư)", h: "Ô tô con làn giữa sang làn trái", b: "Xe tải làn trái (đi thẳng)" };
  for (const a of sc.actors) {
    if (nhan[a.id]) a.label = nhan[a.id];
    if (a.id === "h") {
      a.type = "o_to_con";
      a.color = "#2f9e44";
    }
  }
  sai.story =
    "Bạn muốn rẽ trái ở ngã tư nên tăng tốc chạy trên vạch, len vào khe giữa đuôi xe tải và hông trái ô tô; ô tô xi nhan trái nhập làn mà không thấy bạn.";
  dung.story = "Bạn giảm tốc ở làn xe máy, chờ ô tô nhập làn xong mới xi nhan sang làn trái phía sau, dừng chờ đèn rồi rẽ trái theo sau ô tô.";
  sc.conflict = {
    x: r2(vaO.x),
    y: r2(vaO.y),
    note: "Xe máy muốn rẽ trái, chen trên vạch giữa đuôi xe tải làn trái và hông trái ô tô làn giữa; ô tô nhập làn, khe khép lại.",
  };
  return { ground, B, H, mS, tVa };
}

/**
 * Nới khung cảnh (bounds) cho chứa chỗ xuất phát của mọi xe (+ 4 m lề), không vượt quá mặt đất đã vẽ: xe ngoài khung bị ẩn
 * (hienXe), nên nếu khung hẹp hơn chỗ xuất phát thì mấy giây đầu cảnh trống, máy quay không có xe để bám (chủ dự án 18/12).
 */
export function khungChuaXuatPhat(sc: SceneJson) {
  const s = sc as unknown as {
    bounds: number[];
    ground: { poly: [number, number][] }[];
    variants: Record<string, { tracks: Record<string, number[][]> }>;
  };
  let [gx0, gy0, gx1, gy1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const g of s.ground)
    for (const [x, y] of g.poly) {
      gx0 = Math.min(gx0, x);
      gy0 = Math.min(gy0, y);
      gx1 = Math.max(gx1, x);
      gy1 = Math.max(gy1, y);
    }
  const b = [...s.bounds];
  // tàu hoả tới từ rất xa: không kéo khung ra theo đoàn tàu (nhóm 20)
  const tau = new Set(sc.actors.filter((a) => a.type === "tau_hoa" || a.type === "toa_tau").map((a) => a.id));
  for (const v of Object.values(s.variants))
    for (const [id, tr] of Object.entries(v.tracks)) {
      if (tau.has(id)) continue;
      const [, x, y] = tr[0];
      b[0] = Math.min(b[0], Math.max(gx0, x - 4));
      b[1] = Math.min(b[1], Math.max(gy0, y - 4));
      b[2] = Math.max(b[2], Math.min(gx1, x + 4));
      b[3] = Math.max(b[3], Math.min(gy1, y + 4));
    }
  s.bounds = b.map((k) => Math.round(k));
}
