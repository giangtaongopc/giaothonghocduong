// Bản vá nhóm 9 "Phương tiện đang lưu thông" (20/12/2026). Dựng lại BM041–BM045 theo lời kể ngân hàng bằng hình học (cách làm
// nhóm 5–8): xe đi theo đường trục sau, tầm nhìn bằng đường ngắm qua thân xe lớn (cao hơn tầm mắt), phản xạ 0,75 s rồi mới phanh,
// va chạm tìm bằng chồng lấn thân xe.
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt):
//  – Điều 11 khoản 4: b) "Tín hiệu đèn màu vàng phải dừng lại trước vạch dừng; trường hợp đang đi trên vạch dừng hoặc đã đi qua
//    vạch dừng mà tín hiệu đèn màu vàng thì được đi tiếp …"; c) "Tín hiệu đèn màu đỏ là cấm đi." (BM044)
//  – Điều 12 khoản 1 khoảng cách an toàn với xe phía trước cùng làn; khoản 3 phải quan sát, giảm tốc độ hoặc dừng lại: a) nơi có
//    vạch kẻ đường dành cho người đi bộ; b) có chướng ngại vật trên đường; c) chuyển hướng xe chạy hoặc tầm nhìn bị hạn chế.
//  – Điều 14 khoản 3 xe xin vượt chỉ được vượt khi … không có xe chạy ngược chiều trong đoạn đường định vượt …; khoản 4 xe phía
//    trước … giảm tốc độ, có tín hiệu rẽ phải …; khoản 5 xe xin vượt phải có báo hiệu … còi …; khoản 6 không được vượt: a) khi
//    không bảo đảm khoản 3; đ) nơi đường giao nhau; i) khi có người đi bộ … qua đường.
// Bề rộng làn, tốc độ, gia tốc, khoảng cách, thời gian phản xạ là SỐ GIẢ ĐỊNH để dựng hình (docs/diem-mu/van-de-du-lieu.md).
import { chongLan, doiLan, duongTrucSau, r2, thanXe, tron4, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, nhua, timLuc, vach, type Nha, type Su, type Vach, type Vung, type XeCung } from "./nhom4.ts";
import { diemXe, evSai, evSapXep, huongToi, khoi, kipDung, matOTo, matXeMay, nhinThay, OTO, PHAN_XA, SUV, tichPhan, vet, xe, XM } from "./nhom5.ts";
import { BUYT, catMoc, duongPho, LAN_OTO, LAN_XM, MEP, thanNguoi, vetNguoi, viTri, type Moc } from "./nhom6.ts";
import { ngaTu } from "./nhom7.ts";

/** Xe tải thùng 7,5 m (trục sau cách đuôi 1,9 m) – như nhóm 4, 8. */
const TAI: XeCung = { sau: -1.9, truoc: 5.6, nua: 1.2 };
type Obj = Record<string, unknown> & { kind: string };

/** Khung cảnh chứa trọn đường đi của Bạn ở cả hai cách (+ 6 m): xe ngoài khung bị ẩn – không để Bạn biến mất giữa chừng (BM037). */
export function khungTheoBan(sc: SceneJson) {
  const b = (sc as unknown as { bounds: number[] }).bounds;
  const ban = sc.actors.find((a) => a.role === "player");
  if (!ban) return;
  for (const v of Object.values(sc.variants))
    for (const [, x, y] of v.tracks[ban.id] ?? []) {
      b[0] = Math.min(b[0], Math.floor(x - 6));
      b[1] = Math.min(b[1], Math.floor(y - 6));
      b[2] = Math.max(b[2], Math.ceil(x + 6));
      b[3] = Math.max(b[3], Math.ceil(y + 6));
    }
}

// ───────────────────────── BM041 ─────────────────────────
/**
 * BM041 – quốc lộ hai làn xe chạy ngược chiều (mỗi làn 3,5 m, vạch tim vàng đứt – được phép vượt khi đủ điều kiện), lề sỏi
 * 1 m, hai bên đồng ruộng và hàng cây. Bạn đi xe máy sau một xe tải thùng 7,5 m chạy 35 km/h: thùng xe tải che làn ngược chiều.
 * Đừng làm (ngân hàng: "Vượt xe tải khi không quan sát được xe đối diện"): bám sát đuôi xe tải (còn 5 m – trong vùng mù sau
 * xe tải), xi nhan trái rồi lấn ngay sang làn ngược chiều, tăng ga 45 km/h → ô tô 50 km/h chỉ hiện ra khi bạn đã ra giữa
 * đường.
 * Nên làm (Điều 14 khoản 3, 5; Điều 12 khoản 1): lùi xa 20 m, đi lệch trái trong làn của mình để nhìn dọc hông trái xe tải,
 * thấy ô tô ngược chiều thì chờ ô tô qua hẳn; đường trống: bấm còi, xi nhan trái, quay đầu nhìn, vượt; xe tải giảm tốc và xi nhan
 * phải cho vượt (khoản 4); vượt qua đầu xe tải 10 m mới xi nhan phải trở về làn.
 */
/** Nền quốc lộ hai làn (mỗi làn 3,5 m, tim vàng đứt), lề sỏi 1 m, cỏ + hàng cây hai bên – BM041, BM043. */
export function vaBM041Nen(sc: SceneJson) {
  const L0 = -220;
  const L1 = 420;
  const ground: Vung[] = [
    { kind: "grass", z: 0, poly: chuNhat(L0, -40, L1, -4.5) },
    { kind: "grass", z: 0, poly: chuNhat(L0, 4.5, L1, 40) },
    { kind: "gravel", z: 0, poly: chuNhat(L0, -4.5, L1, -3.5) },
    { kind: "gravel", z: 0, poly: chuNhat(L0, 3.5, L1, 4.5) },
    nhua(chuNhat(L0, -3.5, L1, 3.5)),
  ];
  const markings: Vach[] = [
    ...doanX(0, [[L0, L1]], "dashed", "yellow"),
    ...doanX(3.3, [[L0, L1]], "solid", "white", 0.12),
    ...doanX(-3.3, [[L0, L1]], "solid", "white", 0.12),
  ];
  const objects: Obj[] = [];
  for (const sy of [-1, 1]) for (let x = L0 + 6; x < L1; x += 16) objects.push({ kind: "tree", shape: "box", x, y: sy * 9, l: 4, w: 4, h: 6, rot: 0 });
  Object.assign(sc, { ground, markings, objects, signs: [], labels: [], bounds: [-90, -14, 60, 14], terrain: null });
}

export function vaBM041(sc: SceneJson) {
  vaBM041Nen(sc);

  const VT = 9.7; // xe tải 35 km/h
  const VO = 13.9; // ô tô 50 km/h
  const VV = 12.5; // xe máy khi vượt 45 km/h
  const XP0 = -80; // trục sau xe máy lúc đầu
  const gap = (g: number) => XP0 + XM.truoc + g - TAI.sau; // trục sau xe tải khi đầu xe máy cách đuôi xe tải g m
  const dgO = (x0: number) => duongTrucSau(x0, 1.75, Math.PI, [{ thang: 800 }]);
  const cdPhanh = (f: (t: number, q: number, v: number, dt: number) => number, v0: number, tPhanh: number, a: number, tDung = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tPhanh ? Math.max(0, v - a * dt) : f(t, q, v, dt)), v0, 80, tDung);

  // ── Đừng làm: bám đuôi 5 m, tới x = −45 xi nhan trái, 1,5 s sau lấn sang làn ngược chiều và tăng ga ──
  const Ts = xe(
    duongTrucSau(gap(5), -1.75, 0, [{ thang: 800 }]),
    tichPhan(() => VT, VT, 80),
    TAI,
  );
  const XVUOT = -45;
  const dgS = duongTrucSau(XP0, -1.75, 0, [{ thang: XVUOT - XP0 }, ...doiLan(3.5, 30), { thang: 600 }]);
  const fS = (_t: number, q: number, v: number, dt: number) => (q < XVUOT - XP0 ? VT : huongToi(v, VV, 2.5, 3, dt));
  type KQ = { x0: number; tVa: number; tP: number; tO: number; v: number; vO: number };
  let tot: KQ | null = null;
  for (let x0 = 0; x0 <= 300; x0 += 0.5) {
    const M0 = xe(dgS, cdPhanh(fS, VT, Infinity, 6), XM);
    const O0 = xe(
      dgO(x0),
      cdPhanh(() => VO, VO, Infinity, 7),
      OTO,
    );
    // chỉ thấy nhau sau khi xe máy đã bắt đầu lấn ra (đầu xe lệch khỏi tim làn 0,15 m)
    const tLan = timLuc(0, 30, (t) => M0.truc(t).y > -1.6);
    const tP = timLuc(0, 30, (t) => nhinThay(matXeMay(M0, t), O0.than(t), [Ts.than(t)]), 0.05);
    const tO = timLuc(0, 30, (t) => nhinThay(matOTo(O0, t), M0.than(t), [Ts.than(t)]), 0.05);
    if (tLan < 0 || tP < tLan || tO < tLan) continue;
    const M = xe(dgS, cdPhanh(fS, VT, tP + PHAN_XA, 6), XM);
    const O = xe(
      dgO(x0),
      cdPhanh(() => VO, VO, tO + PHAN_XA, 7),
      OTO,
    );
    const tVa = timLuc(Math.min(tP, tO), 30, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0 || timLuc(0, tVa, (t) => chongLan(M.than(t), Ts.than(t))) >= 0) continue;
    const v = cdPhanh(fS, VT, tP + PHAN_XA, 6).v(tVa);
    const vO = cdPhanh(() => VO, VO, tO + PHAN_XA, 7).v(tVa);
    // va chạm lúc xe máy đã lấn ra bên hông / sát đuôi xe tải (chưa vượt được); tổng tốc độ lúc va ≈ 30–55 km/h, chọn gần 43 km/h
    const muiM = diemXe(M, tVa, XM.truoc)[0];
    const duoiT = diemXe(Ts, tVa, TAI.sau)[0];
    if (muiM < duoiT - 4 || muiM > duoiT + 7.5 || v + vO < 8 || v + vO > 15.5) continue;
    if (!tot || Math.abs(v + vO - 12) < Math.abs(tot.v + tot.vO - 12)) tot = { x0, tVa, tP, tO, v, vO };
  }
  if (!tot) throw new Error("BM041: không tìm được va chạm");
  const { x0, tVa, tP, tO } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgS, cdPhanh(fS, VT, tP + PHAN_XA, 6, tVa), XM);
  const Os = xe(
    dgO(x0),
    cdPhanh(() => VO, VO, tO + PHAN_XA, 7, tVa),
    OTO,
  );
  sai.tracks = { p: vet(Ms, sai.duration), t: vet(Ts, sai.duration), h: vet(Os, sai.duration) };
  const tRe = timLuc(0, 30, (t) => Ms.truc(t).x >= XVUOT);
  const tXn = r2(tRe - 1.5);
  sai.xiNhan = { p: [[tXn, r2(tVa), 1]] };
  const cham = diemXe(Ms, tVa, XM.truoc);
  const vVa = kmh(tot.v + tot.vO);
  sai.events = evSai(
    [
      { t: tXn, type: "xi_nhan", by: "p", huong: 1 },
      { t: r2(tRe), type: "go", by: "p" },
      { t: r2(tP), type: "seen", by: "p", target: "h" },
      { t: r2(tO), type: "seen", by: "h", target: "p" },
      { t: r2(tP + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tO + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // ── Nên làm: giữ 20 m sau xe tải, đi lệch trái trong làn (y = −1,0) để nhìn dọc hông xe tải ──
  const YL = -1.0;
  const Od = xe(
    dgO(x0),
    cdPhanh(() => VO, VO, Infinity, 7),
    OTO,
  );
  // ô tô qua hẳn khỏi xe máy (đuôi ô tô sau xe máy 15 m) + 1 s nhìn lại đường trống → bấm còi, xi nhan trái
  const tQua = timLuc(0, 40, (t) => Od.truc(t).x + OTO.sau < XP0 + VT * t - 15);
  if (tQua < 0) throw new Error("BM041: Nên làm ô tô không qua");
  const tOK = r2(tQua + 1);
  const tDi = r2(tOK + 2); // xi nhan 2 s rồi mới lấn làn
  // xe tải thấy xe xin vượt: giảm còn 30 km/h, xi nhan phải tới khi xe máy vượt xong
  const VTG = 8.3;
  const dgD = (dai: number, xGiu: number) =>
    duongTrucSau(XP0, -1.75, 0, [
      { thang: 6 },
      ...doiLan(YL + 1.75, 30),
      { thang: xGiu },
      ...doiLan(1.75 - YL, 40),
      { thang: dai },
      ...doiLan(-3.5, 40),
      { thang: 600 },
    ]);
  const lenD = (dx: number) => 2 * 40 * Math.sin(Math.acos(1 - Math.abs(dx) / 80));
  const len30 = 2 * 30 * Math.sin(Math.acos(1 - Math.abs(YL + 1.75) / 60));
  const cdD = tichPhan((t, _q, v, dt) => (t < tDi ? VT : huongToi(v, VV, 2, 3, dt)), VT, 80);
  const xGiu = VT * tDi - 6 - len30;
  const qVao = 6 + len30 + xGiu + lenD(1.75 - YL); // hết đoạn sang làn ngược chiều
  let dai = 5;
  let tVe = -1;
  let Td = xe(
    duongTrucSau(gap(20), -1.75, 0, [{ thang: 800 }]),
    tichPhan(() => VT, VT, 80),
    TAI,
  );
  for (; dai < 300; dai += 0.5) {
    tVe = timLuc(tDi, 60, (t) => cdD.q(t) >= qVao + dai);
    const cdT = tichPhan((t, _q, v, dt) => (t >= tOK + 0.5 && t < tVe ? huongToi(v, VTG, 1, 1, dt) : huongToi(v, VT, 1, 1, dt)), VT, 80);
    Td = xe(duongTrucSau(gap(20), -1.75, 0, [{ thang: 800 }]), cdT, TAI);
    const M = xe(dgD(dai, xGiu), cdD, XM);
    if (diemXe(M, tVe, XM.sau)[0] >= diemXe(Td, tVe, TAI.truoc)[0] + 10) break;
  }
  const Md = xe(dgD(dai, xGiu), cdD, XM);
  const tXong = timLuc(tVe, 60, (t) => Md.truc(t).y <= -1.74);
  const dung = sc.variants.right;
  dung.duration = tron4(tXong + 2);
  for (let t = 0; t <= dung.duration; t += 0.05)
    if (chongLan(Md.than(t), Od.than(t)) || chongLan(Md.than(t), Td.than(t))) throw new Error("BM041: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), t: vet(Td, dung.duration), h: vet(Od, dung.duration) };
  dung.xiNhan = {
    p: [
      [tOK, r2(tDi + 1.5), 1],
      [r2(tVe - 1.5), r2(tXong), -1],
    ],
    t: [[r2(tOK + 0.5), r2(tVe), -1]],
  };
  const tPd = timLuc(0, 40, (t) => nhinThay(matXeMay(Md, t), Od.than(t), [Td.than(t)]), 0.05);
  dung.events = evSapXep([
    ...(tPd >= 0 ? [{ t: r2(tPd), type: "seen", by: "p", target: "h" }] : []),
    { t: tOK, type: "coi", by: "p" },
    { t: tOK, type: "xi_nhan", by: "p", huong: 1 },
    { t: r2(tOK + 0.5), type: "xi_nhan", by: "t", huong: -1 },
    // trước khi lấn làn: quay đầu nhìn trái / sau
    { t: r2(tDi - 1.2), type: "nhin", by: "p", huong: 1, den: r2(tDi - 0.2) },
    { t: tDi, type: "go", by: "p" },
    { t: r2(tVe - 1.5), type: "xi_nhan", by: "p", huong: -1 },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.observer = { actor: "t", targetH: 1.1, them: ["h"] };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải chạy chậm", color: "#2b8a3e" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô ngược chiều", color: "#1c7ed6" },
  ];
  sai.story =
    "Bạn bám sát đuôi xe tải chỉ còn 5 m – thùng xe che kín làn ngược chiều, bạn cũng nằm trong vùng tài xế xe tải không thấy. Sốt ruột, bạn xi nhan trái rồi lấn ngay sang làn ngược chiều để vượt. Ô tô đang tới chỉ hiện ra khi bạn đã ra giữa đường, ngang hông xe tải – không còn chỗ lùi.";
  dung.story =
    "Bạn lùi xa xe tải 20 m và đi lệch về bên trái trong làn của mình để nhìn dọc hông xe tải: thấy ô tô ngược chiều đang tới nên chờ. Ô tô qua hẳn, đường phía trước trống – bạn bấm còi, xi nhan trái, quay đầu quan sát rồi mới vượt. Xe tải giảm tốc, xi nhan phải cho bạn vượt; vượt qua đầu xe tải đủ xa bạn mới xi nhan phải trở về làn.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Thùng xe tải che kín làn ngược chiều: xe máy bám sát chỉ nhìn thấy ô tô khi đã lấn ra giữa đường.",
  };
  khungTheoBan(sc);
  return { x0, tVa, tP, tO, vVa, tOK, dai, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM042 ─────────────────────────
/**
 * BM042 – đường phố hai chiều (mặt cắt như nhóm 6: mỗi chiều làn ô tô 3,5 m sát tim + làn xe máy 2,5 m sát lề, vỉa hè 3 m),
 * vạch người đi bộ qua đường rộng 4 m, biển I.423a hai bên. Bạn là người đi bộ từ vỉa hè phía bắc sang phía nam. Chiều về
 * đông: ô tô gầm cao ở làn ô tô thấy bạn chờ ở mép đường nên dừng trước vạch nhường; xe máy ở làn xe máy bên phải ô tô vẫn chạy
 * 30 km/h – thân ô tô che bạn khỏi người lái xe máy và che xe máy khỏi bạn.
 * Đừng làm (ngân hàng: "Thấy xe làn gần đã nhường nên đi ngay qua làn kế bên"): bạn đi thẳng qua đầu ô tô sang làn xe máy.
 * Nên làm (ngân hàng: "Dừng kiểm tra từng làn riêng"): tới mép đầu ô tô thì dừng, nhìn sang làn xe máy; xe máy thấy bạn, giảm
 * tốc (Điều 12 khoản 3 điểm a) và qua; bạn chờ xe máy qua hẳn mới đi tiếp.
 */
export function vaBM042(sc: SceneJson) {
  duongPho(sc, null);
  const XZ = 0; // tâm vạch người đi bộ
  sc.markings.push({
    style: "zebra",
    color: "white",
    w: 4,
    pts: [
      [XZ, -MEP + 0.4],
      [XZ, MEP - 0.4],
    ],
  } as Vach);
  sc.signs = [
    { code: "I.423a", x: XZ - 2.6, y: -MEP - 0.4, facing: 0, label: "Vị trí người đi bộ sang ngang" },
    { code: "I.423a", x: XZ + 2.6, y: MEP + 0.4, facing: Math.PI, label: "Vị trí người đi bộ sang ngang" },
  ];
  // ô tô gầm cao: 8,3 m/s, thấy người chờ ở mép đường thì phanh êm 2 m/s², dừng mũi xe cách mép vạch 0,5 m
  const VS = 8.3;
  const qDungS = XZ - 2 - 0.5 - SUV.truoc - -40; // từ trục sau x = −40
  const cdS = tichPhan((_t, q, v, dt) => (q >= qDungS - 0.02 ? 0 : Math.min(VS, kipDung(q, qDungS, 2))), VS, 60);
  const S = xe(duongTrucSau(-40, LAN_OTO, 0, [{ thang: 300 }]), cdS, SUV);
  const tDungS = r2(timLuc(0, 30, (t) => cdS.v(t) === 0));
  // người đi bộ 1,3 m/s đi dọc mép tây vạch (sát đầu ô tô): tới mép vỉa hè, đứng nhìn 1,5 s, xuống đường
  const VN = 1.3;
  const XN = XZ - 1.7; // sát đầu ô tô (mũi xe ở x = −2,5)
  const Y0 = MEP + 1.5;
  const tBo = 1.0;
  const tXuong = 2.5;
  const yMepOTo = LAN_OTO - SUV.nua - 0.3; // mép phải thân ô tô + 0,3 m: chỗ đứng nhìn sang làn xe máy
  const mocDi = (yDung: number | null, tDi: number): Moc => {
    const m: Moc = [
      [0, XN, Y0],
      [tBo, XN, MEP + 0.2],
      [tXuong, XN, MEP + 0.2],
    ];
    if (yDung === null) m.push([tXuong + (MEP + 0.2 + MEP + 1.5) / VN, XN, -MEP - 1.5]);
    else {
      const tToi = tXuong + (MEP + 0.2 - yDung) / VN;
      m.push([tToi, XN, yDung], [Math.max(tToi, tDi), XN, yDung], [Math.max(tToi, tDi) + (yDung + MEP + 1.5) / VN, XN, -MEP - 1.5]);
    }
    return m;
  };
  const mkSai = mocDi(null, 0);
  if (viTri(mkSai, tDungS)[1] < LAN_OTO + SUV.nua) throw new Error("BM042: ô tô chưa dừng mà người đã tới làn ô tô");
  const matNguoi = (m: Moc, t: number) => viTri(m, t);
  // xe máy làn xe máy 30 km/h; thấy người → phản xạ 0,75 s → phanh 6 m/s²
  const VM = 8.3;
  const dgM = (x0: number) => duongTrucSau(x0, LAN_XM, 0, [{ thang: 300 }]);
  const cdM = (f: (t: number, q: number, v: number, dt: number) => number, tPhanh: number, tDung = Infinity) =>
    tichPhan((t, q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : f(t, q, v, dt)), VM, 60, tDung);
  type KQ = { x0: number; tVa: number; tH: number; tP: number; v: number };
  let tot: KQ | null = null;
  for (let x0 = -140; x0 <= -40; x0 += 0.25) {
    const M0 = xe(
      dgM(x0),
      cdM(() => VM, Infinity),
      XM,
    );
    // người lái xe máy coi là nguy hiểm khi người đi bộ đã sang nửa đường chiều mình (qua tim đường) và nhìn thấy được
    const tH = timLuc(tXuong, 30, (t) => viTri(mkSai, t)[1] < 0 && nhinThay(matXeMay(M0, t), thanNguoi(mkSai, t), [S.than(t)]), 0.05);
    if (tH < 0) continue;
    const M = xe(
      dgM(x0),
      cdM(() => VM, tH + PHAN_XA),
      XM,
    );
    const tVa = timLuc(tXuong, 30, (t) => chongLan(M.than(t), thanNguoi(mkSai, t)));
    if (tVa < 0) continue;
    const v = cdM(() => VM, tH + PHAN_XA).v(tVa);
    // người đã vào làn xe máy, mũi xe máy chạm người (không phải người đi vào hông xe)
    const [px, py] = viTri(mkSai, tVa);
    if (py > LAN_XM + 0.6 || Math.abs(diemXe(M, tVa, XM.truoc)[0] - (px - 0.25)) > 0.4) continue;
    if (v < 3 || v > 7.5) continue;
    if (!tot || Math.abs(v - 5.5) < Math.abs(tot.v - 5.5)) {
      const tP = timLuc(tXuong, 30, (t) => viTri(mkSai, t)[1] < 0 && nhinThay(matNguoi(mkSai, t), M.than(t), [S.than(t)]), 0.05);
      tot = { x0, tVa, tH, tP, v };
    }
  }
  if (!tot) throw new Error("BM042: không tìm được va chạm");
  const { x0, tVa, tH, tP } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(
    dgM(x0),
    cdM(() => VM, tH + PHAN_XA, tVa),
    XM,
  );
  sai.tracks = { o: vet(S, sai.duration), p: vetNguoi(catMoc(mkSai, tVa), sai.duration, -Math.PI / 2), h: vet(Ms, sai.duration) };
  const cham = viTri(mkSai, tVa);
  const vVa = kmh(tot.v);
  sai.events = evSai(
    [
      { t: tBo, type: "wait", by: "p" },
      { t: tXuong, type: "go", by: "p" },
      { t: tDungS, type: "wait", by: "o" },
      ...(tP >= 0 ? [{ t: r2(tP), type: "seen", by: "p", target: "h" }] : []),
      { t: r2(tH), type: "seen", by: "h", target: "p" },
      { t: r2(tH + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: dừng ở mép thân ô tô; xe máy thấy người ló ra → giảm còn 15 km/h qua; người chờ xe máy qua hẳn + 1 s
  const mk0 = mocDi(yMepOTo, 1e9);
  const M1 = xe(
    dgM(x0),
    cdM(() => VM, Infinity),
    XM,
  );
  const tHd = timLuc(tXuong, 30, (t) => viTri(mk0, t)[1] < 0 && nhinThay(matXeMay(M1, t), thanNguoi(mk0, t), [S.than(t)]), 0.05);
  if (tHd < 0) throw new Error("BM042: Nên làm xe máy không thấy người");
  const cdMd = tichPhan((t, _q, v, dt) => (t < tHd + PHAN_XA ? VM : huongToi(v, 4.2, 1.5, 3, dt)), VM, 60);
  const Md = xe(dgM(x0), cdMd, XM);
  const tQua = timLuc(tHd, 40, (t) => diemXe(Md, t, XM.sau)[0] > XN + 2);
  const tDiTiep = r2(tQua + 1);
  const mkD = mocDi(yMepOTo, tDiTiep);
  const tToi = mkD[3][0];
  const dung = sc.variants.right;
  // ô tô đi tiếp khi người đã qua hẳn làn ô tô và lên vỉa hè (giữ đứng yên trong cảnh để thấy rõ)
  dung.duration = tron4(mkD[mkD.length - 1][0] + 1);
  for (let t = 0; t <= dung.duration; t += 0.05) if (chongLan(Md.than(t), thanNguoi(mkD, t))) throw new Error("BM042: Nên làm chạm nhau");
  dung.tracks = { o: vet(S, dung.duration), p: vetNguoi(mkD, dung.duration, -Math.PI / 2), h: vet(Md, dung.duration) };
  const tPd = timLuc(tXuong, 30, (t) => viTri(mkD, t)[1] < 0 && nhinThay(matNguoi(mkD, t), Md.than(t), [S.than(t)]), 0.05);
  dung.events = evSapXep([
    { t: tBo, type: "wait", by: "p" },
    { t: tXuong, type: "go", by: "p" },
    { t: tDungS, type: "wait", by: "o" },
    { t: r2(tToi), type: "wait", by: "p" },
    ...(tPd >= 0 ? [{ t: r2(tPd), type: "seen", by: "p", target: "h" }] : []),
    { t: r2(tHd), type: "seen", by: "h", target: "p" },
    { t: r2(tHd + PHAN_XA), type: "brake", by: "h" },
    { t: tDiTiep, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.observer = { actor: "o", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "nguoi_di_bo", role: "player", label: "Bạn (đi bộ)" },
    { id: "o", type: "o_to_suv", role: "traffic", label: "Ô tô dừng nhường", color: "#495057" },
    { id: "h", type: "xe_may", role: "hazard", label: "Xe máy làn bên", color: "#e8590c" },
  ];
  sai.story =
    "Bạn chờ ở mép vỉa hè, thấy ô tô làn trong dừng lại trước vạch để nhường nên đi thẳng một mạch qua đầu ô tô. Thân ô tô gầm cao che bạn khỏi người lái xe máy đang chạy ở làn xe máy bên cạnh – và che xe máy khỏi bạn. Bước ra khỏi đầu ô tô là gặp xe máy, không kịp tránh.";
  dung.story =
    "Ô tô dừng nhường, bạn đi qua đầu ô tô nhưng dừng lại ở mép thân xe, nhìn sang làn xe máy. Xe máy thấy bạn ló ra nên giảm tốc; bạn chờ xe máy qua hẳn rồi mới đi tiếp sang vỉa hè.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Ô tô dừng nhường ở làn trong che người đi bộ khỏi xe máy làn ngoài (và ngược lại)." };
  khungTheoBan(sc);
  return { x0, tVa, tH, vVa, tDungS, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM043 ─────────────────────────
/**
 * BM043 – quốc lộ hai làn (như BM041). Một ô tô chết máy nằm lệch một nửa trên lề phải, chiếm nửa phải làn (tài xế đặt
 * biển tam giác cảnh báo ở mép đường phía sau, bật đèn khẩn cấp, mở nắp ca-pô – Điều 18 khoản 7). Xe tải 50 km/h đi trước bạn xi nhan trái, lấn qua vạch tim đứt (chiều ngược lại
 * đang trống) tránh rồi trở về làn. Bạn đi xe máy 50 km/h sau xe tải – thùng xe tải che
 * hết đoạn đường trước mặt. Xe tải chỉ đánh lái tránh khi còn cách xe hỏng 10 m.
 * Đừng làm (ngân hàng: "Bám sát xe tải khiến không thấy vật cản"): bám sát (khoảng cách tìm cho va chạm, gần 8 m) → xe tải tránh
 * sang thì xe hỏng hiện ra quá gần, phanh không kịp.
 * Nên làm (Điều 12 khoản 1, khoản 3 điểm b): giữ khoảng cách 2 giây (≈ 28 m) → thấy xe hỏng sớm, giảm còn 15 km/h, xi nhan trái,
 * quay đầu nhìn, lách sang nửa trái làn của mình đi qua rồi xi nhan phải trở về.
 */
export function vaBM043(sc: SceneJson) {
  vaBM041Nen(sc);
  const V = 13.9; // 50 km/h
  const XC = 60; // tâm ô tô chết máy
  const YC = -2.6; // lệch nửa xe lên lề sỏi: thân y ∈ [−3,5; −1,7]
  const hong = xe(duongTrucSau(XC - (OTO.sau + OTO.truoc) / 2, YC, 0, [{ thang: 10 }]), { q: () => 0, v: () => 0 }, OTO);
  const thanHong = hong.than(0);
  const duoiHong = XC - 2.25;
  (sc.objects as Obj[]).push({ kind: "triangle", shape: "box", x: duoiHong - 20, y: -3.3, l: 0.64, w: 0.1, h: 0.6, rot: Math.PI / 2, label: "Biển cảnh báo" });
  // xe tải: mũi xe cách đuôi xe hỏng 10 m mới đánh lái lấn trái (dời 1,85 m → y = 0,1 – "bất ngờ tránh"), qua hết xe hỏng 8 m
  // mới trở về; xi nhan trái 3 s trước khi lấn, xi nhan phải khi trở về
  const R = 22;
  const lenL = 2 * R * Math.sin(Math.acos(1 - 1.85 / (2 * R)));
  const xTruc0 = -70; // trục sau xe tải lúc đầu
  const xBatDau = duoiHong - 10 - TAI.truoc; // trục sau khi bắt đầu lấn
  const giu = XC + 2.25 + 8 - TAI.sau - (xBatDau + lenL); // giữ lệch tới khi đuôi xe tải qua đầu xe hỏng 8 m
  const dgT = duongTrucSau(xTruc0, -1.75, 0, [{ thang: xBatDau - xTruc0 }, ...doiLan(1.85, R), { thang: giu }, ...doiLan(-1.85, R), { thang: 600 }]);
  const T = xe(
    dgT,
    tichPhan(() => V, V, 80),
    TAI,
  );
  for (let t = 0; t < 30; t += 0.05) if (chongLan(T.than(t), thanHong)) throw new Error("BM043: xe tải quẹt xe hỏng");
  const tLech = (xBatDau - xTruc0) / V;
  const tVe = (xBatDau - xTruc0 + lenL + giu) / V;
  const tXong = (xBatDau - xTruc0 + 2 * lenL + giu) / V;
  const xiT: [number, number, 1 | -1][] = [
    [r2(tLech - 3), r2(tLech + lenL / V), 1],
    [r2(tVe - 0.5), r2(tXong), -1],
  ];
  // xe máy: trục sau cách đuôi xe tải `g` m
  const dgM = (x0: number) => duongTrucSau(x0, -1.75, 0, [{ thang: 300 }]);
  const x0Theo = (g: number) => xTruc0 + TAI.sau - g - XM.truoc;
  const cdM = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : V), V, 60, tDung);
  type KQ = { g: number; tVa: number; tP: number; v: number };
  let tot: KQ | null = null;
  for (let g = 4; g <= 14; g += 0.1) {
    const M0 = xe(dgM(x0Theo(g)), cdM(Infinity), XM);
    const tP = timLuc(0, 30, (t) => nhinThay(matXeMay(M0, t), thanHong, [T.than(t)]), 0.05);
    if (tP < 0) continue;
    const M = xe(dgM(x0Theo(g)), cdM(tP + PHAN_XA), XM);
    const tVa = timLuc(tP, 30, (t) => chongLan(M.than(t), thanHong));
    if (tVa < 0 || timLuc(0, tVa, (t) => chongLan(M.than(t), T.than(t))) >= 0) continue;
    const v = cdM(tP + PHAN_XA).v(tVa);
    if (v < 4 || v > 7.5) continue;
    if (!tot || Math.abs(g - 8) < Math.abs(tot.g - 8)) tot = { g, tVa, tP, v };
  }
  if (!tot) throw new Error("BM043: không tìm được va chạm");
  const { g, tVa, tP } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgM(x0Theo(g)), cdM(tP + PHAN_XA, tVa), XM);
  const dungYenVet = (het: number) => vet(hong, het);
  sai.tracks = { p: vet(Ms, sai.duration), t: vet(T, sai.duration), o: dungYenVet(sai.duration) };
  sai.xiNhan = { t: xiT };
  const cham = diemXe(Ms, tVa, XM.truoc);
  const vVa = kmh(tot.v);
  sai.events = evSai(
    [
      { t: r2(tLech - 3), type: "xi_nhan", by: "t", huong: 1 },
      { t: r2(tP), type: "seen", by: "p", target: "o" },
      { t: r2(tP + PHAN_XA), type: "brake", by: "p" },
      { t: tVa, type: "collision", a: "p", b: "o", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "o" };

  // Nên làm: cách đuôi xe tải 2 giây (≈ 28 m ở 50 km/h – TT 38/2024 Điều 11: 35 m ở 60 km/h, dưới 60 km/h tự giữ phù hợp)
  const x0D = x0Theo(2 * V);
  const M1 = xe(dgM(x0D), cdM(Infinity), XM);
  const tPd = timLuc(0, 30, (t) => nhinThay(matXeMay(M1, t), thanHong, [T.than(t)]), 0.05);
  if (tPd < 0) throw new Error("BM043: Nên làm không thấy xe hỏng");
  const VC = 4.2; // 15 km/h khi lách qua
  const YL = -0.6; // nửa trái làn của mình: mép phải xe máy cách thân xe hỏng ≥ 0,7 m
  const RL = 20;
  const lenM = 2 * RL * Math.sin(Math.acos(1 - Math.abs(YL + 1.75) / (2 * RL)));
  const xLach = duoiHong - 10 - lenM - XM.truoc; // trục sau khi bắt đầu lách (mũi xe xong đoạn lách còn cách đuôi xe hỏng 10 m)
  const giuM = XC + 2.25 + 4 - XM.sau - (xLach + lenM);
  const dgD = duongTrucSau(x0D, -1.75, 0, [{ thang: xLach - x0D }, ...doiLan(YL + 1.75, RL), { thang: giuM }, ...doiLan(-1.75 - YL, RL), { thang: 400 }]);
  const qQua = xLach - x0D + lenM + giuM;
  const cdD = tichPhan((t, q, v, dt) => (t < tPd + PHAN_XA ? V : q < qQua ? huongToi(v, VC, 1.5, 3, dt) : huongToi(v, V, 1.5, 3, dt)), V, 60);
  const Md = xe(dgD, cdD, XM);
  const tLachD = timLuc(0, 60, (t) => cdD.q(t) >= xLach - x0D);
  const tVeD = timLuc(0, 60, (t) => cdD.q(t) >= qQua);
  const tXongD = timLuc(0, 60, (t) => cdD.q(t) >= qQua + lenM);
  // xi nhan + quay đầu nhìn sau khi đã thấy xe hỏng và bắt đầu giảm tốc
  const tXiD = r2(Math.max(tLachD - 2, tPd + PHAN_XA + 0.2));
  const tNhinD = r2(Math.max(tLachD - 1.3, tXiD + 0.3));
  const dung = sc.variants.right;
  dung.duration = tron4(tXongD + 2);
  for (let t = 0; t <= dung.duration; t += 0.05)
    if (chongLan(Md.than(t), thanHong) || chongLan(Md.than(t), T.than(t))) throw new Error("BM043: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), t: vet(T, dung.duration), o: dungYenVet(dung.duration) };
  dung.xiNhan = {
    t: xiT,
    p: [
      [tXiD, r2(tLachD + lenM / VC), 1],
      [r2(tVeD - 1), r2(tXongD), -1],
    ],
  };
  dung.events = evSapXep([
    { t: r2(tLech - 3), type: "xi_nhan", by: "t", huong: 1 },
    { t: r2(tPd), type: "seen", by: "p", target: "o" },
    { t: r2(tPd + PHAN_XA), type: "brake", by: "p" },
    { t: tXiD, type: "xi_nhan", by: "p", huong: 1 },
    { t: tNhinD, type: "nhin", by: "p", huong: 1, den: r2(tNhinD + 1) },
    { t: r2(tVeD - 1), type: "xi_nhan", by: "p", huong: -1 },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.observer = { actor: "t", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải phía trước", color: "#2b8a3e" },
    { id: "o", type: "o_to_con", role: "obstacle", label: "Ô tô chết máy", color: "#adb5bd", suCo: true },
  ];
  sai.story =
    "Bạn bám sát đuôi xe tải, khoảng cách chưa tới 1 giây – thùng xe tải che hết đoạn đường phía trước. Xe tải bất ngờ đánh lái lấn trái tránh một ô tô chết máy. Ô tô hỏng đã nháy đèn khẩn cấp và đặt biển cảnh báo phía sau, nhưng bạn bị xe tải che nên không thấy kịp; xe tải vừa dịch sang thì chiếc ô tô hiện ra ngay trước mặt bạn, phanh không kịp.";
  dung.story =
    "Bạn giữ khoảng cách khoảng 2 giây (gần 30 m) sau xe tải. Xe tải tránh sang là bạn thấy ngay ô tô chết máy còn ở xa, đang nháy đèn khẩn cấp, phía sau có biển cảnh báo: giảm tốc còn 15 km/h, xi nhan trái, quay đầu quan sát rồi lách sang nửa trái làn của mình đi qua, sau đó xi nhan phải trở về.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thùng xe tải che đoạn đường phía trước: xe máy bám sát chỉ thấy xe hỏng khi xe tải đã tránh sang." };
  khungTheoBan(sc);
  return { g, tVa, tP, vVa, tPd, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM044 ─────────────────────────
/**
 * BM044 – ngã tư phố có đèn tín hiệu: đường chính đông – tây và đường ngang bắc – nam đều hai làn (mỗi làn 3,75 m), vỉa hè 3 m,
 * nhà phố sát góc (che đường ngang). Mỗi hướng một cột đèn ở bên phải, trước vạch dừng. Đèn hướng bạn (về đông): xanh → vàng
 * 3 s → đỏ 9 s → xanh lại; đường ngang ngược pha. Xe buýt 11 m giảm tốc khi tới ngã tư và qua vạch dừng lúc đèn CÒN XANH, rồi
 * tăng tốc rời ngã tư. Ô tô trên đường ngang đi về nam, qua vạch dừng của mình khi đã được đèn xanh.
 * Đừng làm (ngân hàng: "Vượt qua giao lộ vì đèn tín hiệu bị xe buýt che"): từ xa bạn đã không thấy cột đèn (xe buýt che), thấy xe buýt vẫn đi thì tưởng còn đèn xanh, cứ chạy đều nên áp sát đuôi
 * xe buýt đang chậm lại – thân xe buýt che cột đèn suốt lúc bạn còn dừng kịp (tính bằng đường ngắm). Đèn đã vàng rồi đỏ mà bạn
 * không biết: bạn qua vạch dừng khi đèn ĐÃ ĐỎ.
 * Nên làm (Điều 12 khoản 1, khoản 3 điểm c; Điều 11 khoản 4): giữ khoảng cách 3 giây, đi lệch phải trong làn để nhìn thấy cột đèn;
 * thấy đèn vàng thì giảm tốc dừng trước vạch, chờ hết đỏ, quay đầu nhìn hai phía rồi mới đi.
 */
export function vaBM044(sc: SceneJson) {
  const HM = 3.75;
  const HN = 3.75;
  const RC = 5;
  ngaTu(sc, { hm: HM, hn: HN, rc: RC, nam: true, bac: true, dai: 120 });
  const nha = (sc.objects as unknown as Nha[]).filter((o) => o.kind === "building").map(khoi);
  const XS = -HN - RC - 1; // vạch dừng hướng đông (hướng bạn)
  const XW = HN + RC + 1;
  const YN = -HM - RC - 1; // vạch dừng xe đi về bắc
  const YB = HM + RC + 1;
  sc.markings.push(
    vach(
      "solid",
      "white",
      [
        [XS, -0.2],
        [XS, -HM + 0.2],
      ],
      0.4,
    ),
    vach(
      "solid",
      "white",
      [
        [XW, 0.2],
        [XW, HM - 0.2],
      ],
      0.4,
    ),
    vach(
      "solid",
      "white",
      [
        [0.2, YN],
        [HN - 0.2, YN],
      ],
      0.4,
    ),
    vach(
      "solid",
      "white",
      [
        [-HN + 0.2, YB],
        [-0.2, YB],
      ],
      0.4,
    ),
  );
  const LAN = -HM / 2; // giữa làn về đông (Nên làm)
  const LANS = -1.1; // Đừng làm: bạn đi lệch trái trong làn, sau đuôi xe buýt
  const CD = 0.4; // tim cột đèn cách mép đường 0,4 m
  const LANN = -HN / 2; // giữa làn về nam (phía tây đường ngang – làn gần, ô tô tới từ bên trái bạn)
  const VB = 6.9; // xe buýt 25 km/h, giảm còn 2,5 m/s (9 km/h) khi tới vạch dừng, qua vạch 1 s thì tăng tốc lại
  const VQ = 2.5;
  const XB0 = -60; // trục sau xe buýt lúc đầu
  const qVachB = XS - BUYT.truoc - XB0;
  const cdB = (tTang: number) =>
    tichPhan((t, q, v, dt) => (t >= tTang ? huongToi(v, VB, 1.6, 2, dt) : Math.min(VB, Math.sqrt(VQ * VQ + 2 * Math.max(0, qVachB - q)))), VB, 80);
  const cdB0 = cdB(Infinity);
  const T_QUA = timLuc(0, 40, (t) => cdB0.q(t) >= qVachB); // mũi xe buýt qua vạch dừng – đèn còn xanh
  const T_VANG = r2(T_QUA + 0.3);
  const T_DO = r2(T_VANG + 3);
  const DO = 9;
  const hai = (t: number) => ({ wrong: t, right: t });
  sc.den = [
    { x: XS - 1, y: -HM - CD, huong: Math.PI, xanh: {}, doLuc: hai(T_DO), giayDo: DO, xanhLai: true },
    { x: XW + 1, y: HM + CD, huong: 0, xanh: {}, doLuc: hai(T_DO), giayDo: DO, xanhLai: true },
    { x: HN + CD, y: YN - 1, huong: -Math.PI / 2, xanh: hai(T_DO), giayXanh: DO - 3 },
    { x: -HN - CD, y: YB + 1, huong: Math.PI / 2, xanh: hai(T_DO), giayXanh: DO - 3 },
  ].map((d) => ({ ...d, ha: 0.85 })) as SceneJson["den"]; // đèn cột thấp (đỉnh hộp ≈ 3,2 m): từ mắt người lái, xe buýt cao 3,2 m che kín
  sc.camera = { huong: 0 }; // Toàn cảnh nhìn từ sau lưng bạn: thấy mặt đèn hướng bạn
  // xe buýt đi sát lề phải (mép phải cách bó vỉa 0,2 m) như khi chạy tuyến có trạm
  const YBUS = -HM + 0.2 + BUYT.nua;
  const B = xe(duongTrucSau(XB0, YBUS, 0, [{ thang: 400 }]), cdB(T_QUA + 1), BUYT);
  // ô tô từ phía bắc đi về nam 35 km/h, tới vạch dừng của mình ngay khi đèn xanh (đang chạy, không phải dừng)
  const VO = 9.7; // 35 km/h
  const dgO = (y0: number) => duongTrucSau(LANN, y0, -Math.PI / 2, [{ thang: 400 }]);
  let y0O = 0; // mũi ô tô tới vạch dừng lúc T_DO + tre (chọn khi tìm va chạm)
  const y0Tre = (tre: number) => YB + OTO.truoc + VO * (T_DO + tre);
  const cdO = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 7 * dt) : VO), VO, 60, tDung);
  const VM = 7.6; // 27 km/h
  const dgM = (x0: number) => duongTrucSau(x0, LANS, 0, [{ thang: 400 }]);
  const x0Den = (sau: number) => XS - XM.truoc - VM * (T_DO + sau); // mũi xe máy tới vạch dừng `sau` giây sau khi đèn đỏ
  const cdM = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : VM), VM, 60, tDung);
  // cột đèn hướng bạn (hộp đèn 0,4 m) – đường ngắm từ mắt người lái qua thân xe buýt
  const denBan = thanXe(XS - 1, -HM - CD, 0, -0.2, 0.2, 0.2);
  const thayDen = (M: { truc: (t: number) => { x: number; y: number; h: number } }, t: number) => nhinThay(matXeMay(M, t), denBan, [B.than(t)]);
  const QUANG_DUNG = PHAN_XA * VM + (VM * VM) / (2 * 5); // còn dừng kịp trước vạch (phanh 5 m/s²)
  type KQ = { sau: number; tre: number; tVa: number; tP: number; tO: number; v: number; vO: number };
  let tot: KQ | null = null;
  // xe máy tới vạch dừng khi đèn đã đỏ 0,1–0,6 s; ô tô qua vạch dừng của mình khi đã được đèn xanh
  for (let sau = 0.1; sau <= 0.6; sau += 0.05) {
    const M0 = xe(dgM(x0Den(sau)), cdM(Infinity), XM);
    // Đừng làm: suốt lúc còn dừng kịp (từ khi đèn vàng), xe buýt che đèn
    const tHetDung = timLuc(0, 30, (t) => diemXe(M0, t, XM.truoc)[0] >= XS - QUANG_DUNG);
    if (timLuc(T_VANG, tHetDung, (t) => thayDen(M0, t), 0.05) >= 0) continue;
    for (let tre = 0.1; tre <= 1.2; tre += 0.1) {
      y0O = y0Tre(tre);
      const O0 = xe(dgO(y0O), cdO(Infinity), OTO);
      if (timLuc(0, 20, (t) => chongLan(B.than(t), O0.than(t)), 0.05) >= 0) continue;
      const che = (t: number) => [...nha, B.than(t)];
      // ở ngã tư có đèn: người lái chỉ nhận ra nguy hiểm khi xe kia đã qua vạch dừng của nó (trước đó tưởng xe kia sẽ dừng)
      const tP = timLuc(0, 30, (t) => diemXe(O0, t, OTO.truoc)[1] <= YB && nhinThay(matXeMay(M0, t), O0.than(t), che(t)), 0.05);
      const tO = timLuc(0, 30, (t) => diemXe(M0, t, XM.truoc)[0] >= XS && nhinThay(matOTo(O0, t), M0.than(t), che(t)), 0.05);
      if (tP < 0 || tO < 0) continue;
      const M = xe(dgM(x0Den(sau)), cdM(tP + PHAN_XA), XM);
      const O = xe(dgO(y0O), cdO(tO + PHAN_XA), OTO);
      const tVa = timLuc(Math.min(tP, tO), 30, (t) => chongLan(M.than(t), O.than(t)));
      if (tVa < 0) continue;
      const v = cdM(tP + PHAN_XA).v(tVa);
      const vO = cdO(tO + PHAN_XA).v(tVa);
      if (v + vO < 8) continue;
      if (!tot || sau + tre > tot.sau + tot.tre + 1e-9) tot = { sau, tre, tVa, tP, tO, v, vO };
    }
  }
  if (!tot) throw new Error("BM044: không tìm được va chạm");
  const { sau, tVa, tP, tO } = tot;
  y0O = y0Tre(tot.tre);
  for (let t = 0; t < 30; t += 0.05) if (chongLan(B.than(t), xe(dgO(y0O), cdO(Infinity), OTO).than(t))) throw new Error("BM044: xe buýt chạm ô tô");
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgM(x0Den(sau)), cdM(tP + PHAN_XA, tVa), XM);
  const Os = xe(dgO(y0O), cdO(tO + PHAN_XA, tVa), OTO);
  sai.tracks = { p: vet(Ms, sai.duration), b: vet(B, sai.duration), h: vet(Os, sai.duration) };
  const tThayDen = timLuc(T_VANG, 30, (t) => thayDen(Ms, t), 0.05); // lúc xe buýt đi qua, cột đèn mới lộ ra
  const cham = diemXe(Ms, tVa, XM.truoc);
  const vVa = kmh(tot.v + tot.vO);
  sai.events = evSai(
    [
      { t: T_VANG, type: "den_vang" },
      { t: T_DO, type: "den_do" },
      { t: r2(tP), type: "seen", by: "p", target: "h" },
      { t: r2(tO), type: "seen", by: "h", target: "p" },
      { t: r2(tP + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tO + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };

  // Nên làm: xa hơn 10 m (cách đuôi xe buýt khoảng 3 giây), đi lệch phải trong làn (y = −2,8): thấy đèn vàng → phản xạ → phanh 3 m/s² dừng trước vạch
  const x0D = x0Den(sau) - 10;
  const YP = -2.8;
  const qVach = XS - 0.3 - XM.truoc - x0D; // trục sau khi mũi xe cách vạch 0,3 m (đường gần như thẳng)
  const T_XANH = T_DO + DO;
  const tDiD = r2(T_XANH + 2.2); // đèn xanh: nhìn trái, nhìn phải rồi đi
  const cdD = tichPhan(
    (t, q, v, dt) => (t >= tDiD ? huongToi(v, VM, 1.5, 3, dt) : t >= T_VANG + PHAN_XA ? (q >= qVach - 0.02 ? 0 : Math.min(v, kipDung(q, qVach, 3))) : VM),
    VM,
    80,
  );
  const dgD = duongTrucSau(x0D, LAN, 0, [{ thang: 2 }, ...doiLan(YP - LAN, 30), { thang: 400 }]);
  const Md = xe(dgD, cdD, XM);
  const tDungD = timLuc(T_VANG, 40, (t) => cdD.v(t) === 0);
  if (tDungD < 0 || diemXe(Md, tDungD, XM.truoc)[0] > XS) throw new Error("BM044: Nên làm không dừng kịp trước vạch");
  if (!thayDen(Md, T_VANG)) throw new Error("BM044: Nên làm không thấy đèn lúc vàng");
  const Od = xe(dgO(y0O), cdO(Infinity), OTO);
  const dung = sc.variants.right;
  dung.duration = tron4(tDiD + 5);
  for (let t = 0; t <= dung.duration; t += 0.05)
    if (chongLan(Md.than(t), Od.than(t)) || chongLan(Md.than(t), B.than(t))) throw new Error("BM044: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), b: vet(B, dung.duration), h: vet(Od, dung.duration) };
  dung.events = evSapXep([
    { t: T_VANG, type: "den_vang" },
    { t: r2(T_VANG + PHAN_XA), type: "brake", by: "p" },
    { t: T_DO, type: "den_do" },
    { t: r2(tDungD), type: "wait", by: "p" },
    { t: r2(T_XANH), type: "den_xanh" },
    { t: r2(T_XANH + 0.1), type: "nhin", by: "p", huong: 1, den: r2(T_XANH + 1) },
    { t: r2(T_XANH + 1.1), type: "nhin", by: "p", huong: -1, den: r2(T_XANH + 2) },
    { t: tDiD, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };

  sc.observer = { actor: "b", targetH: 1.1 };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "b", type: "xe_buyt", role: "traffic", label: "Xe buýt phía trước", color: "#1971c2" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô bên trái", color: "#e8590c" },
  ];
  const tHetS = timLuc(0, 30, (t) => diemXe(Ms, t, XM.truoc)[0] >= XS - QUANG_DUNG);
  const conLai = r2(XS - diemXe(Ms, tThayDen, XM.truoc)[0]);
  if (conLai > QUANG_DUNG) throw new Error("BM044: Đừng làm thấy đèn khi còn dừng kịp");
  const cachDau = Math.round(diemXe(B, 0, BUYT.sau)[0] - diemXe(Ms, 0, XM.truoc)[0]);
  const cachVang = Math.round(diemXe(B, tHetS, BUYT.sau)[0] - diemXe(Ms, tHetS, XM.truoc)[0]);
  sai.story = `Xe buýt giảm tốc khi tới ngã tư và qua vạch lúc đèn xanh. Bạn chạy phía sau, không thấy cột đèn nhưng thấy xe buýt vẫn đi nên tưởng còn đèn xanh, cứ chạy đều áp sát đuôi xe: từ khoảng ${cachDau} m chỉ còn khoảng ${cachVang} m. Thân xe buýt cao che kín cột đèn: đèn đã chuyển vàng mà bạn không biết. Khi cột đèn lộ ra thì đèn vàng sắp hết, bạn chỉ còn cách vạch khoảng ${Math.round(conLai)} m – không dừng kịp – và qua vạch khi đèn đã đỏ, đúng lúc ô tô bên trái được đèn xanh chạy tới.`;
  dung.story =
    "Bạn giữ khoảng cách khoảng 3 giây sau xe buýt và đi lệch về bên phải trong làn nên nhìn thấy cột đèn. Xe buýt qua vạch lúc đèn xanh; đèn chuyển vàng khi bạn còn xa vạch: bạn giảm tốc, dừng trước vạch dừng, chờ hết đèn đỏ. Đèn xanh, bạn quay đầu nhìn hai phía rồi mới đi.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Xe buýt cao che cột đèn tín hiệu: xe máy bám sát không biết đèn đã vàng, đỏ." };
  khungTheoBan(sc);
  return { sau, tre: tot.tre, tVa, tP, tO, vVa, T_VANG, T_DO, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM045 ─────────────────────────
/**
 * BM045 – ngã tư không đèn: đường chính mỗi chiều 6 m (làn ô tô 3,5 m sát tim + làn xe máy 2,5 m sát lề), đường ngang mỗi
 * chiều một làn 3,75 m. Xe buýt 11 m đi làn ô tô về đông 25 km/h, chậm lại rồi dừng ở đầu ngã tư để nhường ô tô ngược chiều
 * đang bật xi nhan rẽ trái (tài xế ô tô thấy xe buýt dừng nên rẽ cắt qua trước đầu xe buýt). Bạn đi làn xe máy bên phải xe buýt.
 * Thân xe buýt (cao hơn tầm mắt) nằm giữa bạn và ô tô: hai bên không thấy nhau.
 * Đừng làm (ngân hàng: "cắt trước xe lớn ngay khi vừa lộ ra từ bên hông xe này"): giữ 30 km/h vượt lên dọc hông xe buýt đang dừng,
 * ló ra khỏi đầu xe buýt thì ô tô đã cắt ngang trước mặt.
 * Nên làm (Điều 12 khoản 3 điểm c, d; Điều 22: tới gần đường giao nhau phải quan sát, giảm tốc độ): xe lớn dừng ở ngã tư mà
 * phía trước trống là dấu hiệu có xe đang cắt ngang – giảm tốc, dừng ngang đuôi xe buýt, chờ ô tô rẽ xong, nhìn rồi mới đi.
 * Ô tô rẽ trái phải nhường xe đi ngược chiều (Điều 15 khoản 3) – lỗi của ô tô không làm bạn bớt nguy hiểm.
 */
export function vaBM045(sc: SceneJson) {
  const HM = 6;
  const HN = 3.75;
  const RC = 6;
  ngaTu(sc, { hm: HM, hn: HN, rc: RC, nam: true, bac: true, lanChinh: [3.5], dai: 120 });
  const nha = (sc.objects as unknown as Nha[]).filter((o) => o.kind === "building").map(khoi);
  const YO = -1.75; // làn ô tô về đông
  const YX = -4.75; // làn xe máy về đông
  // xe buýt: 25 km/h, phanh êm 1,5 m/s² dừng với đầu xe cách mép đường ngang 1,5 m
  const VB = 6.9;
  const XB0 = -60;
  const XBD = -HN - 1.5;
  const qDungB = XBD - BUYT.truoc - XB0;
  const dgB = duongTrucSau(XB0, YO, 0, [{ thang: 400 }]);
  const cdBus = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t >= tDi ? huongToi(v, VB, 1.0, 2, dt) : q >= qDungB - 0.02 ? 0 : Math.min(VB, kipDung(q, qDungB, 1.5))), VB, 80);
  const B0 = xe(dgB, cdBus(Infinity), BUYT);
  const tDungB = timLuc(0, 40, (t) => cdBus(Infinity).v(t) === 0);
  const tPhanhB = timLuc(0, 40, (t) => cdBus(Infinity).v(t) < VB - 0.01);
  // ô tô ngược chiều về tây trên làn ô tô (y = 1,75), xi nhan trái, chậm còn 3,5 m/s rồi rẽ trái R 6 m vào làn về nam (x = −1,875)
  const R = 6;
  const XA = -HN / 2 + R; // đầu cung của trục sau
  const VO = 8.3;
  const dgO = (x0: number) => duongTrucSau(x0, HM - 4.25, Math.PI, [{ thang: x0 - XA }, { cung: R, goc: Math.PI / 2 }, { thang: 200 }]);
  const cdO = (x0: number, tPhanh = Infinity, tDung = Infinity) => {
    const qCung = x0 - XA;
    return tichPhan(
      (t, q, v, dt) =>
        t >= tPhanh ? Math.max(0, v - 6 * dt) : q < qCung - 16 ? VO : q < qCung ? huongToi(v, 3.5, 1.2, 2.2, dt) : huongToi(v, 5.5, 1.2, 2, dt),
      VO,
      60,
      tDung,
    );
  };
  // ô tô tới: mũi xe qua tim đường (y = 0) sau khi xe buýt đã dừng 0,6 s
  let x0O = 0;
  for (let x0 = 20; x0 <= 120; x0 += 0.25) {
    const O = xe(dgO(x0), cdO(x0), OTO);
    if (timLuc(0, 40, (t) => diemXe(O, t, OTO.truoc)[1] < 0) >= tDungB + 0.6) {
      x0O = x0;
      break;
    }
  }
  const O0 = xe(dgO(x0O), cdO(x0O), OTO);
  for (let t = 0; t < 30; t += 0.05) if (chongLan(O0.than(t), B0.than(t))) throw new Error("BM045: ô tô chạm xe buýt");
  const tQuaTim = timLuc(0, 40, (t) => diemXe(O0, t, OTO.truoc)[1] < 0);
  const tHetCung = timLuc(0, 40, (t) => O0.truc(t).h <= -Math.PI / 2 + 0.01 || O0.truc(t).h >= (3 * Math.PI) / 2 - 0.01);
  // xe máy của bạn
  const VM = 8.3;
  const dgM = (x0: number) => duongTrucSau(x0, YX, 0, [{ thang: 400 }]);
  const cdM = (tPhanh: number, tDung = Infinity) => tichPhan((t, _q, v, dt) => (t >= tPhanh ? Math.max(0, v - 6 * dt) : VM), VM, 60, tDung);
  type KQ = { x0: number; tVa: number; tP: number; tO: number; v: number; vO: number };
  let tot: KQ | null = null;
  for (let x0 = -110; x0 <= -20; x0 += 0.25) {
    const M0 = xe(dgM(x0), cdM(Infinity), XM);
    const che = (t: number) => [...nha, B0.than(t)];
    // bạn coi là nguy hiểm khi ô tô đã qua tim đường sang nửa đường chiều mình và nhìn thấy được
    const tP = timLuc(0, 30, (t) => diemXe(O0, t, OTO.truoc)[1] < 0 && nhinThay(matXeMay(M0, t), O0.than(t), che(t)), 0.05);
    // tài xế ô tô thấy xe máy đang tới (chưa qua đường rẽ của mình)
    const tO = timLuc(tQuaTim - 1, 30, (t) => diemXe(M0, t, XM.truoc)[0] < 1 && nhinThay(matOTo(O0, t), M0.than(t), che(t)), 0.05);
    if (tP < 0 || tO < 0) continue;
    const M = xe(dgM(x0), cdM(tP + PHAN_XA), XM);
    const O = xe(dgO(x0O), cdO(x0O, tO + PHAN_XA), OTO);
    const tVa = timLuc(Math.min(tP, tO), 30, (t) => chongLan(M.than(t), O.than(t)));
    if (tVa < 0) continue;
    if (timLuc(0, tVa, (t) => chongLan(M.than(t), B0.than(t))) >= 0) continue;
    const v = cdM(tP + PHAN_XA).v(tVa);
    const vO = cdO(x0O, tO + PHAN_XA).v(tVa);
    if (!tot || v + vO > tot.v + tot.vO + 1e-9) tot = { x0, tVa, tP, tO, v, vO };
  }
  if (!tot) throw new Error("BM045: không tìm được va chạm");
  const { x0: x0M, tVa, tP, tO } = tot;
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ms = xe(dgM(x0M), cdM(tP + PHAN_XA, tVa), XM);
  const Os = xe(dgO(x0O), cdO(x0O, tO + PHAN_XA, tVa), OTO);
  sai.tracks = { p: vet(Ms, sai.duration), b: vet(B0, sai.duration), h: vet(Os, sai.duration) };
  const cham = diemXe(Ms, tVa, XM.truoc);
  const vVa = kmh(tot.v + tot.vO);
  sai.events = evSai(
    [
      { t: r2(tPhanhB), type: "brake", by: "b" },
      { t: r2(tDungB), type: "wait", by: "b" },
      { t: r2(tP), type: "seen", by: "p", target: "h" },
      { t: r2(tO), type: "seen", by: "h", target: "p" },
      { t: r2(tP + PHAN_XA), type: "brake", by: "p" },
      { t: r2(tO + PHAN_XA), type: "brake", by: "h" },
      { t: tVa, type: "collision", a: "p", b: "h", x: r2(cham[0]), y: r2(cham[1]), kmh: vVa },
    ],
    tVa,
  );
  sai.outcome = { collision: true, impactKmh: vVa, with_: "h" };
  sai.xiNhan = { h: [[0, r2(Math.min(tVa, tHetCung)), 1]] };

  // Nên làm: thấy xe buýt phanh (đèn phanh) → phản xạ → giảm tốc, dừng mũi xe ngang đuôi xe buýt đang dừng (lùi 1 m)
  const qDungM = XBD - BUYT.truoc + BUYT.sau - 1 - XM.truoc - x0M;
  const tGiam = tPhanhB + PHAN_XA;
  const tRaCung = timLuc(tHetCung, 40, (t) => O0.truc(t).y < -HM - 3); // ô tô đã ra khỏi đường chính
  const tDiB = r2(tRaCung + 0.5);
  const Bd = xe(dgB, cdBus(tDiB), BUYT);
  const cdDi = (tDiD: number) =>
    tichPhan(
      (t, q, v, dt) =>
        t >= tDiD ? huongToi(v, VM, 1.5, 3, dt) : t >= tGiam ? (q >= qDungM - 0.02 ? 0 : Math.min(huongToi(v, 5.5, 1, 2, dt), kipDung(q, qDungM, 2))) : VM,
      VM,
      80,
    );
  const tDungD = timLuc(tGiam, 40, (t) => cdDi(Infinity).v(t) === 0);
  if (tDungD < 0 || tDungD > tDiB) throw new Error("BM045: Nên làm không dừng được");
  // dừng hẳn, chống chân: nhìn trái rồi nhìn phải (đường ngang), xe buýt đã đi mới đi
  const tN = r2(Math.max(tDungD + 0.3, tDiB - 1));
  const tDiD = r2(Math.max(tDiB + 1, tN + 2.1));
  const Md = xe(dgM(x0M), cdDi(tDiD), XM);
  const dung = sc.variants.right;
  dung.duration = tron4(tDiD + 6);
  for (let t = 0; t <= dung.duration; t += 0.05)
    if (chongLan(Md.than(t), O0.than(t)) || chongLan(Md.than(t), Bd.than(t))) throw new Error("BM045: Nên làm chạm nhau");
  dung.tracks = { p: vet(Md, dung.duration), b: vet(Bd, dung.duration), h: vet(O0, dung.duration) };
  const tThayO = timLuc(0, dung.duration, (t) => diemXe(O0, t, OTO.truoc)[1] < 0 && nhinThay(matXeMay(Md, t), O0.than(t), [...nha, Bd.than(t)]), 0.05);
  dung.events = evSapXep([
    { t: r2(tPhanhB), type: "brake", by: "b" },
    { t: r2(tGiam), type: "brake", by: "p" },
    { t: r2(tDungB), type: "wait", by: "b" },
    { t: r2(tDungD), type: "wait", by: "p" },
    ...(tThayO >= 0 ? [{ t: r2(tThayO), type: "seen", by: "p", target: "h" }] : []),
    { t: tDiB, type: "go", by: "b" },
    { t: tN, type: "nhin", by: "p", huong: 1, den: r2(tN + 0.9) },
    { t: r2(tN + 1), type: "nhin", by: "p", huong: -1, den: r2(tN + 1.9) },
    { t: tDiD, type: "go", by: "p" },
  ] as Su[]);
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  dung.xiNhan = { h: [[0, r2(tHetCung), 1]] };

  sc.observer = { actor: "h", targetH: 1.1, them: ["b"] };
  sc.zonesOff = { wrong: [], right: [] };
  sc.actors = [
    { id: "p", type: "xe_may", role: "player", label: "Bạn (xe máy)" },
    { id: "b", type: "xe_buyt", role: "traffic", label: "Xe buýt dừng nhường ô tô rẽ", color: "#1971c2" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô ngược chiều rẽ trái", color: "#d9480f" },
  ];
  sai.story =
    "Xe buýt đi làn ô tô chậm lại rồi dừng ở đầu ngã tư để nhường ô tô ngược chiều đang bật xi nhan rẽ trái. Bạn đi làn xe máy bên phải, thấy xe buýt dừng liền giữ nguyên 30 km/h vượt lên dọc hông xe. Thân xe buýt che kín: tài xế ô tô không thấy bạn, bạn cũng không thấy ô tô đang cắt ngang trước đầu xe buýt. Bạn vừa ló ra khỏi đầu xe buýt thì ô tô đã ở ngay trước mặt.";
  dung.story =
    "Xe buýt dừng ở đầu ngã tư mà phía trước trống – dấu hiệu đang có xe cắt ngang mà bạn không nhìn thấy. Bạn giảm tốc, dừng ngang đuôi xe buýt, không vượt lên. Ô tô rẽ xong, xe buýt đi tiếp; bạn quay đầu nhìn hai bên đường ngang rồi mới đi.";
  sc.conflict = {
    x: r2(cham[0]),
    y: r2(cham[1]),
    note: "Xe buýt dừng nhường ô tô rẽ trái che khuất xe máy đi làn bên phải: hai bên chỉ thấy nhau khi đã quá gần.",
  };
  (sc as unknown as { bounds: number[] }).bounds = [-70, -35, 60, 25];
  khungTheoBan(sc);
  return { x0M, x0O, tVa, tP, tO, vVa, tDungB, dur: [sai.duration, dung.duration] };
}
