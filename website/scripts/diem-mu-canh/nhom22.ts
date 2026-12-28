// Bản vá nhóm 22 "Hầm đường bộ" (28/12/2026): dựng lại BM106–BM109 theo lời kể ngân hàng. Mỗi chiều một ống hầm riêng, hai làn 3,5 m, lề đi bộ
// hẹp hai bên; hình hầm (vách, vòm, đèn trần, cửa hầm) vẽ ở Sim/Ham.tsx theo tim ống `poly` của vật "ham".
//  – BM106, BM107: thứ che tầm nhìn là ÁNH SÁNG (mắt chưa quen tối / bị chói). `moiTruong` loại "ham" có `choi` là quạt phía trước Bạn không nhìn
//    rõ; quãng nhìn tính theo chỗ mắt đang ở so với cửa hầm. Lúc "nhìn thấy" lấy từ CHÍNH hàm đó nên lời kể, mảng tím, va chạm khớp nhau.
//  – BM108: thân xe tải che; BM109: vách hầm phía trong đoạn cong che (các khối ngắn "khoi_che", như vách đèo nhóm 16).
// Luật đối chiếu nguyên văn Luật 36/2024/QH15 (Doc/Văn Bản luật/_text/36_2024_QH15_tu-docx.txt): Điều 26 khoản 1 (xe cơ giới bật đèn chiếu gần),
// khoản 2 (gặp sự cố trong hầm); Điều 12 khoản 1, khoản 2, khoản 3 điểm đ (hầm đường bộ), d (đường vòng); Điều 13 khoản 2.
// Biển W.240 "Đường hầm" theo Hình C.42 QCVN 41:2024/BGTVT; biển tốc độ P.127.
// Kích thước hầm, bán kính cong, quãng nhìn, tốc độ, gia tốc là SỐ GIẢ ĐỊNH (docs/diem-mu/van-de-du-lieu.md).
import { thayDiemMoi } from "../../src/diemMu/scene/moiTruong.ts";
import type { MoiTruong } from "../../src/diemMu/scene/types.ts";
import { chongLan, doiLan, duongTrucSau, r2, tron4, type Doan, type SceneJson } from "./chung.ts";
import { chuNhat, doanX, kmh, nhua, timLuc, vach, type P, type Su, type Vung, type XeCung } from "./nhom4.ts";
import { diemXe, huongToi, kipDung, OTO, PHAN_XA, SUV, TAY, tichPhan, vet, xe, type CD, type Xe } from "./nhom5.ts";
import { ketDung, ketSai, khongCham, tam } from "./nhom13.ts";
import { lucThay, TAI, type Che, type Obj } from "./nhom16.ts";

const KHACH: XeCung = { sau: -3.3, truoc: 8.7, nua: 1.25 }; // xe khách 12 × 2,5 m
// Mặt cắt một ống hầm (chiều về đông): mặt trong vách trái y = 0, vách phải y = −8,6; lề đi bộ 0,8 m; hai làn 3,5 m
const RONG = 8.6;
const LE = 0.8;
const TIM = -RONG / 2;
const TRAI = -2.55; // giữa làn trái
const PHAI = -6.05; // giữa làn phải
const DAY = 1.6; // khối đất giữa hai ống hầm
const CAO = 6.2;
const TUONG = 0.6;

const hop = (kind: string, x: number, y: number, l: number, w: number, h: number, them: Partial<Obj> = {}): Obj => ({
  kind,
  shape: "box",
  x: r2(x),
  y: r2(y),
  l: r2(l),
  w,
  h,
  rot: 0,
  ...them,
});
const cay = (x: number, y: number, h = 5.5): Obj => ({ kind: "tree", shape: "cyl", x: r2(x), y: r2(y), l: 3, w: 3, h, rot: 0 });
const hoLan = (a: number, b: number, y: number): Obj => hop("guardrail", (a + b) / 2, y, b - a, 0.3, 0.8);
const da = (kind: string, poly: P[]): Vung => ({ kind, z: 0, poly: poly.map(([x, y]): P => [r2(x), r2(y)]) });
/** Ống hầm: `tim` = tim ống; `cua` = đầu nào là cửa hầm (đầu kia chạy tiếp vào chỗ tối). */
const ongHam = (tim: P[], cua: ("dau" | "cuoi")[]): Obj => ({
  kind: "ham",
  kieu: "ham",
  shape: "poly",
  x: 0,
  y: 0,
  l: 1,
  w: RONG,
  h: CAO,
  rot: 0,
  poly: tim.map(([x, y]): P => [r2(x), r2(y)]),
  cua,
});
const khoiVach = (poly: P[]): Obj => ({
  kind: "tunnel_wall",
  kieu: "khoi_che",
  shape: "poly",
  x: 0,
  y: 0,
  l: 1,
  w: 1,
  h: CAO,
  rot: 0,
  poly: poly.map(([x, y]): P => [r2(x), r2(y)]),
});
/** Vách thẳng dọc x chia khối 8 m (web chỉ đổ bóng 40 m sau vật). */
const vachThang = (a: number, b: number, y0: number, y1: number): Obj[] => {
  const n = Math.ceil((b - a) / 8);
  return Array.from({ length: n }, (_, i) => khoiVach(chuNhat(a + ((b - a) * i) / n, y0, a + ((b - a) * (i + 1)) / n, y1)));
};
const bien = (code: string, x: number, y: number, label: string) => ({ code, x: r2(x), y: r2(y), facing: 0, label });
const phang = { terrain: null, den: undefined, labels: [], signs: [], env: { time: "day", weather: "clear" } };
const matLai = (x: Xe, t: number) => diemXe(x, t, 2.025, 0.45); // ghế lái ô tô con, khớp matCua (tamNhin.ts)
const thayQua = (mt: MoiTruong, v: "wrong" | "right", ban: Xe, t: number, than: P[]) => {
  const [x, y] = matLai(ban, t);
  const giua: P = [than.reduce((s, p) => s + p[0], 0) / than.length, than.reduce((s, p) => s + p[1], 0) / than.length];
  return [giua, ...than].some((q) => thayDiemMoi(mt, v, t, { x, y }, ban.truc(t).h, q));
};
const TAT = ["goc_trai_sau", "goc_phai_sau"];
const quanSat = (sc: SceneJson) => Object.assign(sc, { observer: { actor: "p", targetH: 1.1 }, zonesOff: { wrong: TAT, right: TAT } });
const dungYen: CD = { q: () => 0, v: () => 0 };
const thangX = (xTam: number, y: number, k: XeCung, cd: CD, h = 0) => {
  const giua = (k.sau + k.truoc) / 2;
  return xe(duongTrucSau(xTam - giua * Math.cos(h), y, h, [{ thang: 900 }]), cd, k);
};
const LUC = (den: number, dk: (t: number) => boolean, tu = 0) => r2(timLuc(tu, den, dk, 0.02));

/** Hai chiều đường thẳng dọc x: bên ngoài hầm (hộ lan, dải phân cách) và hai ống hầm từ xa..xb. */
function duongHam(a: number, b: number, xa: number, xb: number, cat: [number, number][] = [[a, b]]) {
  const kia = (y: number) => DAY - y;
  const ngoai = cat.flatMap(([c, d]): [number, number][] => (xa <= c ? (xb < d ? [[Math.max(c, xb), d]] : []) : [[c, xa]]));
  const ground: Vung[] = [
    ...cat.flatMap(([c, d]) => [
      nhua(chuNhat(c, -RONG + LE, d, -LE)),
      nhua(chuNhat(c, kia(-LE), d, kia(-RONG + LE))),
      da("sidewalk", chuNhat(c, -RONG, d, -RONG + LE)),
      da("sidewalk", chuNhat(c, kia(-RONG + LE), d, kia(-RONG))),
    ]),
    // giữa hai chiều: ngoài trời là dải phân cách trồng cỏ, trong hầm là lề đi bộ sát vách của từng ống
    ...ngoai.map(([c, d]) => da("island", chuNhat(c, -LE, d, kia(-LE)))),
    da("sidewalk", chuNhat(xa, -LE, xb, 0)),
    da("sidewalk", chuNhat(xa, DAY, xb, kia(-LE))),
    da("gravel", chuNhat(xa, 0, xb, DAY)),
    da("gravel", chuNhat(xa, -RONG - 6, xb, -RONG)),
    da("gravel", chuNhat(xa, kia(-RONG), xb, kia(-RONG) + 6)),
  ];
  const vien = cat.flatMap(([c, d]) => [-LE - 0.2, -RONG + LE + 0.2].flatMap((y) => [y, kia(y)].flatMap((k) => doanX(k, [[c, d]], "solid", "white", 0.15))));
  return { ground, vien };
}
const lanDut = (y: number, a: number, b: number) => doanX(y, [[a, b]], "dashed", "white");
const lanLien = (y: number, a: number, b: number) => doanX(y, [[a, b]], "solid", "white");

// ───────────────────────── BM106 ─────────────────────────
/**
 * BM106 – trưa nắng gắt, cửa vào hầm ở x = 0. Xe tải chở nặng chạy chậm ≈ 20 km/h vừa vào hầm trước Bạn.
 * Đừng làm: giữ 60 km/h, không bật đèn → đầu hầm là một khoảng đen, thấy đuôi xe tải khi còn hơn chục mét.
 * Nên làm: thấy biển "Đường hầm" thì giảm tốc, bật đèn chiếu gần, mắt có thêm thời gian quen tối → thấy xe tải từ xa, đi sau giữ khoảng cách.
 */
export function vaBM106(sc: SceneJson) {
  const [A, B] = [-150, 250];
  const X0 = -92;
  const VS = 16.7;
  const VT = 5.6;
  const d = duongHam(A, B, 0, B);
  const LAN = (TRAI + PHAI) / 2;
  Object.assign(sc, phang, {
    camera: { huong: 0.42, om: ["h"] },
    ground: d.ground,
    markings: [...d.vien, ...lanDut(LAN, A, -30), ...lanLien(LAN, -30, B), ...lanLien(DAY - LAN, -30, B), ...lanDut(DAY - LAN, A, -30)],
    objects: [
      ongHam(
        [
          [0, TIM],
          [B, TIM],
        ],
        ["dau"],
      ),
      ongHam(
        [
          [B, DAY - TIM],
          [0, DAY - TIM],
        ],
        ["cuoi"],
      ),
      ...vachThang(0, B, 0, DAY),
      hoLan(A, -2, DAY / 2),
      hoLan(A, -2, -RONG - 0.4),
      hoLan(A, -2, DAY + RONG + 0.4),
      ...[-140, -121, -103, -84, -66, -47, -29].flatMap((x, i) => [
        cay(x, -RONG - 5 - (i % 3) * 2, 5 + (i % 3) * 0.7),
        cay(x + 7, DAY + RONG + 5 + (i % 2) * 2.5, 5.4),
      ]),
    ],
    signs: [bien("W.240", -62, -RONG - 1.2, "Đường hầm")],
    bounds: [A, -20, 150, 22],
  });

  const dg = duongTrucSau(X0, PHAI, 0, [{ thang: 900 }]);
  const cdS = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 7 * dt) : VS), VS, 60, tD);
  // Nên làm: giảm tốc trước cửa hầm, thấy xe tải thì hạ dần về tốc độ xe tải, giữ khoảng 30 m
  const VC = 9.4; // ≈ 34 km/h
  const cdD0 = (tS: number, xT: (t: number) => number) =>
    tichPhan(
      (t, q, v, dt) => {
        if (t < 0.8) return VS;
        if (t < tS) return huongToi(v, VC, 1, 2, dt);
        const ho = xT(t) - (X0 + q + OTO.truoc);
        return huongToi(v, Math.max(VT, Math.min(VC, VT + (ho - 26) * 0.35)), 0.8, 1.6, dt);
      },
      VS,
      60,
    );
  // quãng nhìn: ở ngoài nắng chỉ thấy tới miệng hầm; vào trong thì tăng dần khi mắt quen tối
  const nhin = (ban: Xe, dau: number, tang: number): [number, number][] => {
    const vao = LUC(40, (t) => matLai(ban, t)[0] >= 0);
    return Array.from({ length: 81 }, (_, i): [number, number] => {
      const t = i * 0.25;
      const x = matLai(ban, t)[0];
      return [t, r2(Math.min(60, Math.max(-x + 2, dau + tang * Math.max(0, t - vao))))];
    });
  };
  const choi: MoiTruong["choi"] = { huong: 0, nua: 0.5 };
  const S0 = xe(dg, cdS(), OTO);
  const N0 = xe(
    dg,
    cdD0(Infinity, () => 0),
    OTO,
  );
  const vaoS = LUC(40, (t) => matLai(S0, t)[0] >= 0);
  const vaoD = LUC(40, (t) => matLai(N0, t)[0] >= 0);
  const mt: MoiTruong = {
    loai: "ham",
    cua: { x: 0, kieu: "vao" },
    nhin: { wrong: nhin(S0, 14, 1.5), right: nhin(N0, 22, 6) },
    choi,
    loa: {
      wrong: [
        [0, 0],
        [vaoS, 0],
        [r2(vaoS + 0.4), 0.6],
        [r2(vaoS + 6), 0.25],
      ],
      right: [
        [0, 0],
        [vaoD, 0],
        [r2(vaoD + 0.5), 0.45],
        [r2(vaoD + 3.5), 0.08],
      ],
    },
    den: {
      wrong: { p: [[0, "tat"]] },
      right: {
        p: [
          [0, "tat"],
          [1.6, "gan"],
        ],
      },
    },
  };
  const H = (x: number, tD = Infinity) =>
    thangX(
      x,
      PHAI,
      TAI,
      tichPhan(() => VT, VT, 60, tD),
    );
  let tot: { x: number; tThay: number; tVa: number; v: number } | null = null;
  for (let x = 0; x < 40; x += 0.5) {
    const T = H(x);
    const tThay = timLuc(0, 30, (t) => T.truc(t).x > 6 && thayQua(mt, "wrong", S0, t, T.than(t)), 0.02);
    if (tThay < vaoS) continue;
    // xe tải đã vào hẳn trong hầm từ đầu cảnh (nếu không, Bạn đã thấy nó từ ngoài nắng)
    if (T.than(0).some((p) => p[0] < 2.5)) continue;
    const S = xe(dg, cdS(tThay + PHAN_XA), OTO);
    const tVa = timLuc(tThay, 30, (t) => chongLan(S.than(t), T.than(t)));
    if (tVa < 0 || S.truc(tVa).x < 14) continue;
    const v = cdS(tThay + PHAN_XA).v(tVa);
    if (!tot) tot = { x, tThay, tVa, v };
  }
  if (!tot) throw new Error("BM106: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.02);
  const vVa = kmh(tot.v);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  const Ss = xe(dg, cdS(tThay + PHAN_XA, tVa), OTO);
  // xe chiều ngược lại ở ống hầm bên kia, chỉ cho cảnh có xe qua lại
  const nguoc = thangX(
    120,
    DAY - TRAI,
    SUV,
    tichPhan((_t, q) => (q > 255 ? 0 : 14), 14, 60),
    TAY,
  );
  sai.tracks = { p: vet(Ss, sai.duration), h: vet(H(tot.x, tVa), sai.duration), n: vet(nguoc, sai.duration) };
  sai.xiNhan = { p: [], h: [], n: [] };
  const cham = diemXe(Ss, tVa, OTO.truoc);
  ketSai(
    sc,
    tVa,
    [
      { t: vaoS, type: "vao_ham", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  const T = H(tot.x);
  const xT = (t: number) => diemXe(T, t, TAI.sau)[0];
  const tSeen = LUC(40, (t) => matLai(N0, t)[0] > -4 && thayQua(mt, "right", N0, t, T.than(t)));
  const D = xe(dg, cdD0(tSeen + PHAN_XA, xT), OTO);
  const dung = sc.variants.right;
  dung.duration = tron4(tSeen + 9);
  khongCham("BM106", dung.duration, D, [T.than]);
  const kc = (t: number) => xT(t) - diemXe(D, t, OTO.truoc)[0];
  const tGiu = LUC(60, (t) => kc(t) < 29, tSeen);
  if (Math.min(...Array.from({ length: 80 }, (_, i) => kc((dung.duration * i) / 79))) < 20)
    throw new Error("BM106: Nên làm đi quá sát xe tải " + JSON.stringify({ tot, vaoD, tSeen, k: [0, 3, 6, 9, 12, 15, 18].map((t) => r2(kc(t))) }));
  dung.tracks = { p: vet(D, dung.duration), h: vet(T, dung.duration), n: vet(nguoc, dung.duration) };
  dung.xiNhan = { p: [], h: [], n: [] };
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: 1.6, type: "bat_den", by: "p" },
    { t: vaoD, type: "vao_ham", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tGiu, type: "giu_khoang_cach", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (ô tô)" },
    { id: "h", type: "xe_tai", role: "hazard", label: "Xe tải chở nặng", color: "#F59F00" },
    { id: "n", type: "o_to_suv", role: "traffic", label: "Ô tô chiều ngược lại", color: "#ADB5BD" },
  ] as typeof sc.actors;
  quanSat(sc);
  sai.story =
    "Trưa nắng gắt, bạn lái ô tô vào hầm với tốc độ ≈ 60 km/h và không bật đèn. Từ ngoài nắng nhìn vào, đầu hầm chỉ là một khoảng đen. Mắt chưa kịp quen thì đuôi chiếc xe tải chở nặng đang đi chậm đã hiện ra ngay trước mặt, phanh không kịp.";
  dung.story =
    "Thấy biển “Đường hầm”, bạn giảm tốc và bật đèn chiếu gần từ trước cửa hầm. Vào hầm chậm lại, mắt có thêm mấy giây để quen với bóng tối, bạn nhận ra xe tải từ xa rồi đi phía sau, giữ khoảng cách.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Mấy giây đầu trong hầm, mắt còn quen với nắng nên gần như không thấy xe đi chậm phía trước." };
  Object.assign(sc, { moiTruong: mt });
  return { x: tot.x, vaoS, tThay, tVa, vVa, vaoD, tSeen, tGiu, kcCuoi: r2(kc(dung.duration)), dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM107 ─────────────────────────
/**
 * BM107 – cửa ra ở x = 0, ngoài trời nắng; cách cửa hầm 42 m có đèn đỏ nên dòng xe xếp hàng về tới gần cửa hầm.
 * Đừng làm: giữ 54 km/h lúc bị chói → thấy ô tô cuối hàng khi còn ≈ 18 m. Nên làm: giảm tốc trước cửa ra, hạ tấm chắn nắng, giữ làn, dừng sau hàng xe.
 */
export function vaBM107(sc: SceneJson) {
  const [A, B] = [-230, 150];
  const XV = 42; // vạch dừng
  const NG: [number, number] = [50, 64]; // đường cắt ngang
  const d = duongHam(A, B, A, 0, [
    [A, XV + 3],
    [NG[1] + 5, B],
  ]);
  const LAN = (TRAI + PHAI) / 2;
  const kia = (y: number) => DAY - y;
  const xk = NG[0] + NG[1] - XV; // vạch dừng chiều ngược lại
  const NGANG = 58;
  const giuaN = (NG[0] + NG[1]) / 2;
  Object.assign(sc, phang, {
    camera: { huong: 0.42, om: ["h"] },
    ground: [
      nhua(chuNhat(XV + 3, -RONG, NG[1] + 5, kia(-RONG))),
      nhua(chuNhat(NG[0], -NGANG, NG[1], -RONG)),
      nhua(chuNhat(NG[0], kia(-RONG), NG[1], NGANG)),
      ...d.ground,
    ],
    markings: [
      ...d.vien,
      ...lanLien(LAN, A, XV),
      ...lanDut(LAN, NG[1] + 6, B),
      ...lanLien(kia(LAN), A, XV),
      ...lanLien(kia(LAN), xk, xk + 30),
      ...lanDut(kia(LAN), xk + 30, B),
      vach(
        "stop",
        "white",
        [
          [XV, -RONG + LE + 0.1],
          [XV, -LE - 0.1],
        ],
        0.4,
      ),
      vach(
        "stop",
        "white",
        [
          [xk, kia(-RONG + LE + 0.1)],
          [xk, kia(-LE - 0.1)],
        ],
        0.4,
      ),
      vach(
        "solid",
        "yellow",
        [
          [giuaN, -NGANG],
          [giuaN, -RONG - 7],
        ],
        0.15,
      ),
      vach(
        "solid",
        "yellow",
        [
          [giuaN, kia(-RONG) + 7],
          [giuaN, NGANG],
        ],
        0.15,
      ),
      vach(
        "stop",
        "white",
        [
          [giuaN + 0.3, -RONG - 7],
          [NG[1] - 0.3, -RONG - 7],
        ],
        0.4,
      ),
      vach(
        "stop",
        "white",
        [
          [NG[0] + 0.3, kia(-RONG) + 7],
          [giuaN - 0.3, kia(-RONG) + 7],
        ],
        0.4,
      ),
    ],
    objects: [
      ongHam(
        [
          [A, TIM],
          [0, TIM],
        ],
        ["cuoi"],
      ),
      ongHam(
        [
          [0, DAY - TIM],
          [A, DAY - TIM],
        ],
        ["dau"],
      ),
      ...vachThang(A, 0, 0, DAY),
      hoLan(2, XV - 4, DAY / 2),
      hoLan(2, XV - 6, -RONG - 0.4),
      hoLan(2, XV + 2, kia(-RONG) + 0.4),
      ...[10, 24, 37, 78, 95, 113, 131].flatMap((x, i) => [
        cay(x, -RONG - 5 - (i % 3) * 2, 5 + (i % 3) * 0.7),
        cay(x + 4, kia(-RONG) + 5.5 + (i % 2) * 2.5, 5.4),
      ]),
    ],
    signs: [],
    bounds: [A, -30, B, 32],
  });

  const X0 = -78;
  const VS = 15;
  const dg = duongTrucSau(X0, PHAI, 0, [{ thang: 900 }]);
  const XH = 25.4;
  const hang = [
    { id: "h", x: XH, y: PHAI, k: OTO },
    { id: "a", x: 31.95, y: PHAI, k: OTO },
    { id: "b", x: 38.6, y: PHAI, k: SUV },
    { id: "c", x: 38.7, y: TRAI, k: OTO },
    { id: "e", x: 32, y: TRAI, k: SUV },
  ];
  const cdS = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 7 * dt) : VS), VS, 60, tD);
  const S0 = xe(dg, cdS(), OTO);
  const VC = 8; // ≈ 29 km/h
  const xDung = XH - 2.25 - 5 - OTO.truoc; // dừng cách đuôi xe cuối hàng 5 m
  const cdD = (tDi: number) =>
    tichPhan(
      (t, q, v, dt) =>
        t < 0.8 ? VS : t < tDi ? Math.min(huongToi(v, VC, 1, 1.9, dt), kipDung(q, xDung - X0, 1.7)) : huongToi(v, t < tDi + 3 ? 5 : 10, 1.1, 2, dt),
      VS,
      70,
    );
  const nhin = (ban: Xe, san: number): [number, number][] =>
    Array.from({ length: 121 }, (_, i): [number, number] => {
      const t = i * 0.25;
      return [t, r2(Math.min(60, Math.max(-matLai(ban, t)[0] + 2, san)))];
    });
  const ra = (X: Xe) => LUC(50, (t) => matLai(X, t)[0] >= 0);
  const N0 = xe(dg, cdD(Infinity), OTO);
  const raS = ra(S0);
  const raD = ra(N0);
  const T_CHE = 3;
  const mt: MoiTruong = {
    loai: "ham",
    cua: { x: 0, kieu: "ra" },
    nhin: { wrong: nhin(S0, 18), right: nhin(N0, 36) },
    choi: { huong: 0, nua: 0.5 },
    loa: {
      wrong: [
        [0, 0.5],
        [r2(raS - 2), 0.7],
        [r2(raS - 0.3), 1],
      ],
      right: [
        [0, 0.5],
        [T_CHE, 0.6],
        [r2(T_CHE + 0.5), 0.3],
        [raD, 0.5],
        [r2(raD + 2.5), 0.15],
      ],
    },
  };
  const xeHang = (k: XeCung, x: number, y: number, cd: CD) => thangX(x, y, k, cd);
  const Hs = xeHang(OTO, XH, PHAI, dungYen);
  const tThay = LUC(30, (t) => thayQua(mt, "wrong", S0, t, Hs.than(t)));
  const S1 = xe(dg, cdS(tThay + PHAN_XA), OTO);
  const tCham = timLuc(tThay, 30, (t) => chongLan(S1.than(t), Hs.than(t)));
  if (tCham < 0) throw new Error("BM107: không va chạm");
  const tVa = r2(tCham + 0.02);
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tCham));
  const Ss = xe(dg, cdS(tThay + PHAN_XA, tVa), OTO);

  const tDung = LUC(60, (t) => N0.truc(t).x > xDung - 0.15);
  const tXanh = r2(tDung + 3.2);
  // hàng xe đi lần lượt khi đèn xanh, xe trước đi trước
  const cdHang = (x: number) => {
    const t0 = tXanh + 0.8 + ((39 - x) / 6.6) * 1.1;
    return tichPhan((t, _q, v, dt) => (t < t0 ? 0 : huongToi(v, 11, 1.5, 2, dt)), 0, 70);
  };
  const tDi = r2(tXanh + 0.8 + ((39 - XH) / 6.6) * 1.1 + 1.3);
  const D = xe(dg, cdD(tDi), OTO);
  const dung = sc.variants.right;
  const sai = sc.variants.wrong;
  dung.duration = tron4(tDi + 6);
  sai.duration = tron4(tVa + 2.5);
  const hangD = hang.map((o) => ({ ...o, X: xeHang(o.k, o.x, o.y, cdHang(o.x)) }));
  khongCham(
    "BM107",
    dung.duration,
    D,
    hangD.map((o) => o.X.than),
  );
  // xe cắt ngang lúc bên Bạn còn đèn đỏ: qua hết trước khi đèn đổi
  const ngangXe = (y0: number, v: number, bac: boolean) =>
    xe(
      duongTrucSau(giuaN + (bac ? 3.5 : -3.5), bac ? y0 : -y0, bac ? Math.PI / 2 : -Math.PI / 2, [{ thang: 300 }]),
      tichPhan((_t, q) => (y0 + q > NGANG - 5 ? 0 : v), v, 70),
      OTO,
    );
  const [N1, N2] = [ngangXe(-54, 11, true), ngangXe(-50, 9, false)];
  if (
    Math.max(
      LUC(60, (t) => N1.truc(t).y > 20),
      LUC(60, (t) => N2.truc(t).y < -20),
    ) > tXanh
  )
    throw new Error("BM107: xe cắt ngang chưa qua hết");
  const nguoc = (tX: number) =>
    thangX(
      xk + 1.2 + 6,
      kia(PHAI),
      KHACH,
      tichPhan((t, q, v, dt) => (q > 215 ? 0 : t < tX + 1 ? 0 : huongToi(v, 9, 1, 2, dt)), 0, 70),
      TAY,
    );
  const them = (het: number) => ({ n1: vet(N1, het), n2: vet(N2, het), n3: vet(nguoc(tXanh), het) });
  sai.tracks = {
    p: vet(Ss, sai.duration),
    ...Object.fromEntries(hang.map((o) => [o.id, vet(xeHang(o.k, o.x, o.y, dungYen), sai.duration)])),
    ...them(sai.duration),
  };
  dung.tracks = { p: vet(D, dung.duration), ...Object.fromEntries(hangD.map((o) => [o.id, vet(o.X, dung.duration)])), ...them(dung.duration) };
  const tat = Object.fromEntries(["p", ...hang.map((o) => o.id), "n1", "n2", "n3"].map((k) => [k, []]));
  sai.xiNhan = tat;
  dung.xiNhan = tat;
  if (sai.duration > tXanh) throw new Error("BM107: đèn xanh trước khi hết cảnh Đừng làm");
  Object.assign(sc, {
    den: [
      { x: XV - 0.6, y: -RONG - 0.9, huong: TAY, xanh: { wrong: tXanh, right: tXanh }, giayXanh: 25 },
      { x: xk + 0.6, y: r2(kia(-RONG) + 0.9), huong: 0, xanh: { wrong: tXanh, right: tXanh }, giayXanh: 25 },
      { x: NG[1] + 1, y: -RONG - 7.6, huong: -Math.PI / 2, xanh: {}, doLuc: { wrong: r2(tXanh - 1), right: r2(tXanh - 1) }, giayDo: 29 },
      { x: NG[0] - 1, y: r2(kia(-RONG) + 7.6), huong: Math.PI / 2, xanh: {}, doLuc: { wrong: r2(tXanh - 1), right: r2(tXanh - 1) }, giayDo: 29 },
    ],
  });
  const cham = diemXe(Ss, tVa, OTO.truoc);
  ketSai(
    sc,
    tVa,
    [
      { t: r2(raS - 0.9), type: "choi_cua_ham", by: "p" },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );
  const tSeen = LUC(60, (t) => thayQua(mt, "right", N0, t, Hs.than(t)));
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: T_CHE, type: "che_nang", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tXanh, type: "den_xanh" },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (ô tô)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô cuối hàng chờ đèn đỏ", color: "#E9ECEF" },
    { id: "a", type: "o_to_con", role: "traffic", label: "Ô tô chờ đèn", color: "#2F9E44" },
    { id: "b", type: "o_to_suv", role: "traffic", label: "Ô tô chờ đèn", color: "#495057" },
    { id: "c", type: "o_to_con", role: "traffic", label: "Ô tô chờ đèn", color: "#E8590C" },
    { id: "e", type: "o_to_suv", role: "traffic", label: "Ô tô chờ đèn", color: "#1971C2" },
    { id: "n1", type: "o_to_con", role: "traffic", label: "Ô tô đường ngang", color: "#F08C00" },
    { id: "n2", type: "o_to_con", role: "traffic", label: "Ô tô đường ngang", color: "#7048E8" },
    { id: "n3", type: "xe_khach", role: "traffic", label: "Xe khách chiều ngược lại", color: "#0CA678" },
  ] as typeof sc.actors;
  quanSat(sc);
  sai.story =
    "Sắp ra khỏi hầm, ánh nắng ở cửa hầm hắt thẳng vào mắt nhưng bạn vẫn giữ ≈ 54 km/h. Phía ngoài, hàng xe chờ đèn đỏ đã kéo dài về gần cửa hầm, chìm trong quầng sáng. Khi bạn nhận ra ô tô cuối hàng thì đã quá gần.";
  dung.story =
    "Còn trong hầm, bạn đã giảm tốc, hạ tấm chắn nắng và giữ đúng làn. Ra tới cửa hầm, tốc độ chỉ ≈ 29 km/h nên bạn kịp nhìn ra hàng xe chờ đèn đỏ, dừng lại phía sau. Đèn xanh, mắt đã nhìn rõ, bạn mới tăng tốc dần.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Từ trong hầm tối nhìn ra, cửa hầm là một quầng sáng che mất hàng xe đang dừng ở ngay bên ngoài." };
  Object.assign(sc, { moiTruong: mt });
  return { raS, tThay, tVa, vVa, raD, tSeen, tDung, tXanh, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM108 ─────────────────────────
/**
 * BM108 – trong hầm, ô tô chết máy nép phải ở làn phải (đèn khẩn cấp, cọc + dây rào, biển tam giác; tài xế đứng trên lề đi bộ gọi báo). Xe tải chạy trước Bạn.
 * Đừng làm: bám xe tải ≈ 12 m → xe tải lách sang trái thì xe hỏng hiện ra sát trước mặt.
 * Nên làm: giãn khoảng cách, thấy sớm, dừng hẳn, chờ làn trái trống rồi xi nhan đi vòng qua.
 */
export function vaBM108(sc: SceneJson) {
  const [A, B] = [-190, 190];
  const B2 = 420; // ống hầm kéo dài cho xe tải, xe làn trái chạy tiếp (ngoài khung cảnh thì ẩn)
  const YH = -6.75;
  const XB = -14; // biển tam giác
  const XR = -4.1; // cọc + dây rào
  const d1 = [nhua(chuNhat(A, -RONG + LE, B2, -LE)), da("sidewalk", chuNhat(A, -RONG, B2, -RONG + LE)), da("sidewalk", chuNhat(A, -LE, B2, 0))];
  const LAN = (TRAI + PHAI) / 2;
  const V = 16; // ≈ 58 km/h
  const X0 = -128;
  const H = thangX(0, YH, OTO, dungYen);
  const cdS = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 7 * dt) : V), V, 60, tD);
  const dgS = duongTrucSau(X0, PHAI, 0, [{ thang: 900 }]);
  const S0 = xe(dgS, cdS(), OTO);
  const xT0 = (kc: number) => X0 + OTO.truoc + kc - TAI.sau;
  const RT = 105;
  const xeTai = (kc: number, xl: number) =>
    xe(duongTrucSau(xT0(kc), PHAI, 0, [{ thang: xl - xT0(kc) }, ...doiLan(TRAI - PHAI, RT), { thang: 900 }]), cdS(), TAI);
  const rao: P[] = [
    [XR, -7.6],
    [XR, -6.7],
    [XR, -5.7],
  ];
  const hopRao = chuNhat(XR - 0.3, -7.7, XR + 0.3, -5.6);
  const hopBien = chuNhat(XB - 0.3, -7.1, XB + 0.3, -6.3);
  let tot: { kc: number; xl: number; tThay: number; tVa: number; v: number } | null = null;
  for (let kc = 10; kc <= 15; kc += 1)
    for (let xl = -62; xl <= -34; xl += 1) {
      const T = xeTai(kc, xl);
      if (timLuc(0, 14, (t) => [H.than(t), hopRao, hopBien].some((k) => chongLan(T.than(t), k)), 0.02) >= 0) continue;
      const tThay = lucThay(
        (t) => matLai(S0, t),
        (t) => tam(H, t, OTO),
        (t) => [{ day: T.than(t), dinh: 3.2 }],
        14,
      );
      if (tThay < 0) continue;
      const S = xe(dgS, cdS(tThay + PHAN_XA), OTO);
      const tVa = timLuc(tThay, 20, (t) => chongLan(S.than(t), H.than(t)), 0.01);
      if (tVa < 0 || tVa - tThay < 1.1 || tVa - tThay > 2.2) continue;
      const v = cdS(tThay + PHAN_XA).v(tVa);
      if (!tot || Math.abs(tVa - tThay - 1.6) < Math.abs(tot.tVa - tot.tThay - 1.6)) tot = { kc, xl, tThay, tVa, v };
    }
  if (!tot) throw new Error("BM108: không va chạm");
  const tThay = r2(tot.tThay);
  const tVa = r2(tot.tVa + 0.01);
  const vVa = kmh(tot.v);
  const T = xeTai(tot.kc, tot.xl);
  const Ss = xe(dgS, cdS(tThay + PHAN_XA, tVa), OTO);
  const mui = (X: Xe, x: number) => LUC(40, (t) => diemXe(X, t, OTO.truoc)[0] >= x);
  const tRao = mui(Ss, XR);
  const tBien = mui(Ss, XB);
  // làn trái: một ô tô ngay sau Bạn, một xe khách ở xa hơn
  const X_L = X0 - 13;
  const X_K = X0 - 44;
  const VK = 14.5;
  const Ls = thangX(
    X_L,
    TRAI,
    SUV,
    tichPhan((t, _q, v, dt) => (t < tThay + 0.6 ? V : huongToi(v, 7, 1, 4, dt)), V, 60),
  );
  const Ks = thangX(
    X_K,
    TRAI,
    KHACH,
    tichPhan((t, _q, v, dt) => (t < tThay + 1 ? VK : huongToi(v, 5, 1, 3, dt)), VK, 60),
  );
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  khongCham("BM108 sai", sai.duration, Ss, [T.than, Ls.than]);
  const nguoi = (het: number): [number, number, number, number, number][] => Array.from({ length: het * 4 + 1 }, (_, i) => [i / 4, 6.5, -8.2, TAY, 0]);
  sai.tracks = {
    p: vet(Ss, sai.duration),
    h: vet(H, sai.duration),
    t: vet(T, sai.duration),
    l: vet(Ls, sai.duration),
    k: vet(Ks, sai.duration),
    d: nguoi(sai.duration),
  };
  const lucX = (X: Xe, x: number) => LUC(40, (t) => X.truc(t).x >= x);
  const tLach = lucX(T, tot.xl);
  const xnT: [number, number, 1 | -1][] = [[r2(Math.max(0, tLach - 1)), r2(tLach + 2.6), 1]];
  sai.xiNhan = { p: [], t: xnT, l: [], k: [] };
  const cham = diemXe(Ss, tVa, OTO.truoc);
  ketSai(
    sc,
    tVa,
    [
      { t: r2(Math.max(0, tLach - 1)), type: "xi_nhan", by: "t", huong: 1 },
      { t: tThay, type: "seen", by: "p", target: "h" },
      { t: r2(tThay + PHAN_XA), type: "brake", by: "p" },
    ],
    cham,
    vVa,
  );

  // Nên làm
  const VC = 11.5; // ≈ 41 km/h
  const xDung = XB - 12 - OTO.truoc; // trục sau lúc dừng: mũi xe cách biển 12 m
  const cho = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t < 0.8 ? V : t < tDi ? Math.min(huongToi(v, VC, 1, 1.6, dt), kipDung(q, xDung - X0, 2)) : huongToi(v, 5.5, 0.9, 2, dt)), V, 70);
  const N0 = xe(dgS, cho(Infinity), OTO);
  const tSeen = lucThay(
    (t) => matLai(N0, t),
    (t) => tam(H, t, OTO),
    (t) => [{ day: T.than(t), dinh: 3.2 }],
    40,
  );
  const tDung = LUC(60, (t) => N0.truc(t).x > xDung - 0.15);
  const Ld = thangX(
    X_L,
    TRAI,
    SUV,
    tichPhan(() => V, V, 60),
  );
  // xe khách chạy chậm lại khi qua chỗ có sự cố
  const Kd = thangX(
    X_K,
    TRAI,
    KHACH,
    tichPhan((t, _q, v, dt) => (t < 3 ? VK : huongToi(v, 9.5, 1, 1.2, dt)), VK, 70),
  );
  const tQua = LUC(60, (t) => diemXe(Kd, t, KHACH.sau)[0] > diemXe(N0, t, OTO.truoc)[0] + 14);
  const tNhin = r2(Math.max(tDung, tQua) + 0.6);
  const tXN = r2(tNhin + 0.7);
  const tDi = r2(tXN + 2.2);
  const doan: Doan[] = [{ thang: xDung - X0 }, ...doiLan(TRAI - PHAI, 20), { thang: 900 }];
  const D = xe(duongTrucSau(X0, PHAI, 0, doan), cho(tDi), OTO);
  const dung = sc.variants.right;
  dung.duration = tron4(LUC(80, (t) => D.truc(t).x > 14, tDi) + 0.5);
  khongCham("BM108", dung.duration, D, [T.than, Ld.than, Kd.than, H.than, () => hopRao, () => hopBien]);
  if (Math.min(tDung, tQua) < 0) throw new Error("BM108: thiếu mốc dừng");
  dung.tracks = {
    p: vet(D, dung.duration),
    h: vet(H, dung.duration),
    t: vet(T, dung.duration),
    l: vet(Ld, dung.duration),
    k: vet(Kd, dung.duration),
    d: nguoi(dung.duration),
  };
  const tHet = LUC(80, (t) => D.truc(t).y > TRAI - 0.05, tDi);
  dung.xiNhan = { p: [[tXN, tHet, 1]], t: xnT, l: [], k: [] };
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: r2(tSeen), type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tNhin, type: "nhin", by: "p", huong: 1, den: r2(tNhin + 1.2) },
    { t: tXN, type: "xi_nhan", by: "p", huong: 1 },
    { t: tDi, type: "go", by: "p" },
  ] as Su[]);
  Object.assign(sc, phang, {
    camera: { huong: 0.42, om: ["t"] },
    ground: [...d1, da("gravel", chuNhat(A, -RONG - 6, B2, -RONG)), da("gravel", chuNhat(A, 0, B2, 6))],
    markings: [...doanX(-LE - 0.2, [[A, B2]], "solid", "white"), ...doanX(-RONG + LE + 0.2, [[A, B2]], "solid", "white"), ...lanDut(LAN, A, B2)],
    objects: [
      ongHam(
        [
          [A, TIM],
          [B2, TIM],
        ],
        [],
      ),
      { ...hop("rao_day", 0, 0, 1, 1, 0.9), kieu: "rao_day", shape: "poly", poly: rao, nga: { cach: "wrong", t: tRao, coc: 1 } },
      hop("triangle", XB, -6.7, 0.64, 0.1, 0.6, { rot: r2(Math.PI / 2), label: "Biển cảnh báo", hien: { wrong: [0, tBien], right: [0, 999] } }),
    ],
    signs: [],
    bounds: [A, -18, B, 9],
  });
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (ô tô)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô hỏng", color: "#FFD43B", suCo: true },
    { id: "t", type: "xe_tai", role: "traffic", label: "Xe tải", color: "#F59F00" },
    { id: "l", type: "o_to_suv", role: "traffic", label: "Ô tô làn trái", color: "#ADB5BD" },
    { id: "k", type: "xe_khach", role: "traffic", label: "Xe khách làn trái", color: "#0CA678" },
    { id: "d", type: "nguoi_di_bo", role: "traffic", label: "Tài xế xe hỏng gọi báo sự cố" },
  ] as typeof sc.actors;
  quanSat(sc);
  sai.story =
    "Trong hầm, bạn chạy ≈ 58 km/h và bám sát sau một xe tải. Phía trước có ô tô chết máy, đã bật đèn khẩn cấp và đặt biển báo, nhưng thùng xe tải che kín nên bạn không hề biết. Xe tải lách sang làn trái, chiếc xe hỏng hiện ra ngay trước mặt. Làn trái đang có xe, bạn phanh không kịp.";
  dung.story =
    "Đi sau xe tải trong hầm, bạn giảm tốc để giãn khoảng cách. Xe tải vừa chuyển làn, bạn thấy đèn khẩn cấp và biển cảnh báo từ xa, dừng hẳn trước biển. Chờ xe ở làn trái đi qua hết, bạn nhìn gương, bật xi nhan trái rồi mới chạy chậm vòng qua.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Thùng xe tải che chiếc xe hỏng: càng bám sát xe tải, xe hỏng hiện ra càng muộn." };
  const mt: MoiTruong = { loai: "ham", nhin: { wrong: [[0, 60]], right: [[0, 60]] } };
  Object.assign(sc, { moiTruong: mt });
  return { ...tot, vVa, tLach, tRao, tBien, tSeen, tDung, tQua, tDi, dur: [sai.duration, dung.duration] };
}

// ───────────────────────── BM109 ─────────────────────────
/**
 * BM109 – hầm cong phải bán kính 62 m (cong gắt hơn hầm thật để thấy rõ), biển hạn chế tốc độ 50. Cuối đoạn cong dòng xe đang ùn, dừng ở cả hai làn.
 * Đừng làm: ôm cua 65 km/h → qua khúc cong mới thấy đuôi dòng xe. Nên làm: ≈ 36 km/h, giữ làn, dừng nhẹ nhàng rồi đi theo dòng xe.
 */
export function vaBM109(sc: SceneJson) {
  const R = 62; // tim ống
  const GOC = 1.5;
  const L1 = 120;
  const L2 = 90;
  // làn lệch `s` m sang trái tim ống
  const lan = (s: number, l1 = L1): Doan[] => [{ thang: l1 }, { cung: R + s, goc: GOC, phai: true }, { thang: L2 + 60 }];
  const XC = 0; // đầu cong
  const lech = (s: number, l1 = L1) => duongTrucSau(XC - l1, TIM + s, 0, lan(s, l1));
  const mau = (s: number, a: number, b: number, buoc: number): P[] => {
    // lấy mẫu theo quãng đường của tim ống để mọi đường lệch khớp nhau
    const dg = duongTrucSau(XC - L1, TIM, 0, lan(0));
    const n = Math.ceil((b - a) / buoc);
    return Array.from({ length: n + 1 }, (_, i): P => {
      const p = dg.tai(a + ((b - a) * i) / n);
      return [r2(p.x - s * Math.sin(p.h)), r2(p.y + s * Math.cos(p.h))];
    });
  };
  const TONG = L1 + R * GOC + L2;
  const dai = (kind: string, trai: number, phai: number): Vung => da(kind, [...mau(trai, 0, TONG, 3), ...mau(phai, 0, TONG, 3).reverse()]);
  const N = RONG / 2;
  const vachTrong: Obj[] = [];
  for (let u = 0; u < TONG - 1; u += 5) {
    const v = Math.min(TONG, u + 5);
    const [a, b] = [mau(-N, u, v, 10), mau(-N - TUONG, u, v, 10)];
    vachTrong.push(khoiVach([a[0], a.at(-1)!, b.at(-1)!, b[0]]));
  }
  const cheV: Che[] = vachTrong.map((o) => ({ day: o.poly as P[], dinh: CAO }));
  const SP = PHAI - TIM; // lệch làn phải so với tim ống
  const ST = TRAI - TIM;
  // dòng xe ùn: vị trí theo quãng đường trên làn, tính từ đầu cong
  const cungP = (R + SP) * GOC;
  const uH = cungP - 12;
  const dgP = lech(SP);
  const dgT = lech(ST);
  const VS = 18;
  const Q0 = 50; // Bạn xuất phát cách đầu cong 70 m
  const dgB = lech(SP, L1 - Q0);
  const cdS = (tP = Infinity, tD = Infinity) => tichPhan((t, _q, v, dt) => (t >= tP ? Math.max(0, v - 7 * dt) : VS), VS, 60, tD);
  const S0 = xe(dgB, cdS(), OTO);
  /** Xe đứng trong dòng ùn: `q` = quãng đường của trục sau trên làn; `t0` = lúc bắt đầu nhích đi. */
  const dong = (dg: ReturnType<typeof lech>, q: number, k: XeCung, t0 = Infinity) =>
    xe(
      dg,
      (() => {
        const c = tichPhan((t, _q, v, dt) => (t < t0 ? 0 : huongToi(v, 5, 0.8, 2, dt)), 0, 70);
        return { q: (t: number) => q + c.q(t), v: c.v };
      })(),
      k,
    );
  const qH = L1 + uH - (OTO.sau + OTO.truoc) / 2;
  const ds = [
    { id: "h", dg: dgP, q: qH, k: OTO },
    { id: "a", dg: dgP, q: qH + 4.5 - 0.9 - TAI.sau + 1.6, k: TAI },
    { id: "b", dg: dgT, q: L1 + (R + ST) * (uH / (R + SP)) + 0.4, k: SUV },
    { id: "c", dg: dgT, q: L1 + (R + ST) * (uH / (R + SP)) + 7.2, k: OTO },
  ];
  const yen = ds.map((o) => ({ ...o, X: dong(o.dg, o.q, o.k) }));
  const Hs = yen[0].X;
  const nhinThay = (B: Xe) =>
    lucThay(
      (t) => matLai(B, t),
      (t) => tam(Hs, t, OTO),
      () => cheV,
      40,
    );
  const tThay = r2(nhinThay(S0));
  const S1 = xe(dgB, cdS(tThay + PHAN_XA), OTO);
  const tCham = timLuc(tThay, 20, (t) => chongLan(S1.than(t), Hs.than(t)), 0.01);
  if (tThay < 0 || tCham < 0) throw new Error(`BM109: không va chạm (thấy ${tThay})`);
  const tVa = r2(tCham + 0.01);
  const vVa = kmh(cdS(tThay + PHAN_XA).v(tCham));
  const Ss = xe(dgB, cdS(tThay + PHAN_XA, tVa), OTO);
  const sai = sc.variants.wrong;
  sai.duration = tron4(tVa + 2.5);
  sai.tracks = { p: vet(Ss, sai.duration), ...Object.fromEntries(yen.map((o) => [o.id, vet(o.X, sai.duration)])) };
  const tCua = LUC(20, (t) => S0.truc(t).x >= XC);
  const cham = diemXe(Ss, tVa, OTO.truoc);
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

  const VC = 10; // ≈ 36 km/h
  const qDung = qH - Q0 + OTO.sau - 5 - OTO.truoc;
  const cho = (tDi: number) =>
    tichPhan((t, q, v, dt) => (t < 0.8 ? VS : t < tDi ? Math.min(huongToi(v, VC, 1, 2, dt), kipDung(q, qDung, 1.8)) : huongToi(v, 4.6, 0.8, 2, dt)), VS, 70);
  const N0 = xe(dgB, cho(Infinity), OTO);
  const tSeen = r2(nhinThay(N0));
  const cd0 = cho(Infinity);
  const tDung = LUC(60, (t) => cd0.q(t) > qDung - 0.15);
  const tNhuc = r2(tDung + 2);
  const di = ds.map((o) => ({ ...o, X: dong(o.dg, o.q, o.k, tNhuc + (o.id === "a" || o.id === "c" ? 0 : 1)) }));
  const tDi = r2(tNhuc + 2.4);
  const D = xe(dgB, cho(tDi), OTO);
  const dung = sc.variants.right;
  dung.duration = tron4(tDi + 6);
  khongCham(
    "BM109",
    dung.duration,
    D,
    di.map((o) => o.X.than),
  );
  dung.tracks = { p: vet(D, dung.duration), ...Object.fromEntries(di.map((o) => [o.id, vet(o.X, dung.duration)])) };
  const tat = { p: [], h: [], a: [], b: [], c: [] };
  sai.xiNhan = tat;
  dung.xiNhan = tat;
  ketDung(sc, [
    { t: 0.8, type: "giam_toc", by: "p" },
    { t: tSeen, type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: tDi, type: "go", by: "p" },
    { t: r2(tDi + 2.5), type: "giu_khoang_cach", by: "p" },
  ] as Su[]);
  const xs = mau(0, 0, TONG, 5);
  Object.assign(sc, phang, {
    camera: { huong: -0.35, om: ["h"] },
    ground: [dai("asphalt", N - LE, -N + LE), dai("sidewalk", N, N - LE), dai("sidewalk", -N + LE, -N), dai("gravel", N + 6, N), dai("gravel", -N, -N - 6)],
    markings: [
      vach("solid", "white", mau(N - LE - 0.2, 0, TONG, 3), 0.15),
      vach("solid", "white", mau(-N + LE + 0.2, 0, TONG, 3), 0.15),
      vach("solid", "white", mau(0, 0, TONG, 3), 0.15),
    ],
    objects: [ongHam(mau(0, 0, TONG, 3), []), ...vachTrong],
    signs: [
      bien("P.127", XC - 46, TIM - N + 0.12, "Tốc độ tối đa cho phép 50 km/h"),
      bien("W.201b", XC - 34, TIM - N + 0.12, "Chỗ ngoặt nguy hiểm vòng bên phải"),
    ],
    bounds: [XC - L1, Math.floor(Math.min(...xs.map((p) => p[1])) - 14), Math.ceil(Math.max(...xs.map((p) => p[0])) + 14), 9],
  });
  sc.actors = [
    { id: "p", type: "o_to_con", role: "player", label: "Bạn (ô tô)" },
    { id: "h", type: "o_to_con", role: "hazard", label: "Ô tô cuối dòng xe ùn", color: "#E9ECEF" },
    { id: "a", type: "xe_tai", role: "traffic", label: "Xe tải trong dòng ùn", color: "#F59F00" },
    { id: "b", type: "o_to_suv", role: "traffic", label: "Ô tô trong dòng ùn", color: "#2F9E44" },
    { id: "c", type: "o_to_con", role: "traffic", label: "Ô tô trong dòng ùn", color: "#1971C2" },
  ] as typeof sc.actors;
  quanSat(sc);
  sai.story =
    "Biển trong hầm ghi tốc độ tối đa 50 km/h nhưng bạn vẫn ôm cua ≈ 65 km/h. Vách hầm phía trong khúc cong che kín đoạn đường phía trước. Qua khúc cong, bạn mới thấy dòng xe đang ùn, dừng ở cả hai làn. Bạn phanh gấp nhưng không còn đủ chỗ.";
  dung.story =
    "Thấy biển tốc độ và khúc cong, bạn giảm còn ≈ 36 km/h, giữ đúng làn, không vượt. Đi chậm vừa với quãng nhìn thấy được, bạn nhận ra dòng xe đang dừng và còn đủ chỗ phanh nhẹ. Khi dòng xe nhích đi, bạn đi theo và giữ khoảng cách.";
  sc.conflict = { x: r2(cham[0]), y: r2(cham[1]), note: "Vách hầm phía trong khúc cong che xe đang dừng: chỉ thấy khi đã vào giữa khúc cong." };
  const mt: MoiTruong = { loai: "ham", nhin: { wrong: [[0, 60]], right: [[0, 60]] } };
  Object.assign(sc, { moiTruong: mt });
  return { tCua, tThay, tVa, vVa, tSeen, tDung, tDi, dur: [sai.duration, dung.duration] };
}
