// BM006 "Xe máy chen sau ô tô đang lùi" – DỰNG LẠI theo chủ dự án (17/12/2026).
// Ngân hàng xếp lòng đường → ô đỗ vuông góc → vỉa hè (xe đỗ chiếm một dải đường, trái Luật 36/2024 Điều 18 khoản 6:
// trên đường phố chỉ đỗ sát lề, vỉa hè bên phải). Bản dựng lại – chủ dự án chọn "cách A", bãi công cộng có biển I.408:
//   đường 2 làn (vạch vàng đứt giữa) → bó vỉa → vỉa hè (hạ dốc ở lối vào) → hàng rào có lối vào → BÃI ĐỖ XE nền bê tông,
//   2 dãy ô đỗ + lối đi giữa. Không xe nào đỗ trên lòng đường / vỉa hè.
// Tình huống diễn ra trong bãi: ô tô chạy dọc lối đi, qua ô trống, dừng, lùi vào ô (đèn lùi). Xe máy từ đường rẽ vào bãi,
// Xe đi bên phải (17/12, chủ dự án sửa): ô tô đi lệch phải lối đi, lùi vào ô trống ở DÃY BÊN PHẢI; xe máy cũng đi bên phải.
//   "Đừng làm": xe máy theo sau, luồn qua phía sau bên phải ô tô đang lùi – đúng chỗ đuôi xe quét tới → va chạm
//   (thời điểm tính bằng hình học, không đặt tay).
//   "Nên làm": dừng ở chỗ hai bên nhìn thấy nhau, ngoài vùng quét, chờ ô tô vào ô xong mới đi tiếp.
// Lời mô tả, lời khuyên, căn cứ giữ nguyên của ngân hàng. Số đo (làn 3,5 m, vỉa hè 3 m, ô đỗ 2,6 × 5 m, lối đi 6 m, tốc độ)
// là GIẢ ĐỊNH để dựng hình – chưa đối chiếu quy chuẩn.

type Pt = [number, number];
type TrackPt = [number, number, number, number, number];
interface Pose {
  x: number;
  y: number;
  h: number;
}

const DT = 0.25;
const r3 = (n: number) => Math.round(n * 1000) / 1000;
const smooth = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const rect = (x0: number, y0: number, x1: number, y1: number): Pt[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

// ── kích thước (giả định) ──
const DUONG = 3.5; // nửa lòng đường: 2 làn × 3,5 m
const HE = 3; // vỉa hè
const RAO_Y = -(DUONG + HE) - 0.3; // hàng rào bãi
const CONG: [number, number] = [-23, -17]; // lối vào bãi (x)
const BAI: [number, number, number, number] = [-30, -26.8, 18, RAO_Y]; // x0, y0, x1, y1
const O_RONG = 2.6;
const DAY_BAC = { y0: -12, y1: -7.2, tam: -9.5 }; // dãy ô phía rào (mũi xe quay về rào)
const DAY_NAM = { y0: -23, y1: -18, tam: -20.5 }; // dãy ô phía trong
const O_X = (k: number) => -13 + O_RONG * k; // tâm ô thứ k (k = 0 … 9)
const O_TRONG = 6; // ô trống ở dãy bên phải (phía trong bãi, theo hướng ô tô chạy) – ô tô lùi vào đây
const Y_OTO = -15.4; // ô tô đi lệch phải lối đi
const Y_XM = -17.3; // xe máy đi sát bên phải lối đi
const DAI_OTO = 4.5;
const RONG_OTO = 1.8;
const DAI_XM = 1.9;
const RONG_XM = 0.7;

// ── ô tô (h): chạy tới (lệch phải lối đi), dừng, lùi thẳng 1,5 m rồi lùi vòng sang phải vào ô ──
const R = Y_OTO - DAY_NAM.tam; // bán kính vòng lùi (≈ 5,1 m) – kết thúc đúng tâm ô
const SX = O_X(O_TRONG);
const X_DUNG = SX + R + 1.5;
const X_DAU = -8;
const V_OTO = 3;
const GIAM = 2.25; // quãng giảm tốc cuối (m), gia tốc 2 m/s²
const T_TOI = (X_DUNG - X_DAU - GIAM) / V_OTO + 1.5;
const T_LUI = T_TOI + 0.7;
const DAI_LUI = 1.5 + (R * Math.PI) / 2;
const TG_LUI = 7;
export const T_XONG = T_LUI + TG_LUI;

function oTo(t: number): Pose {
  if (t <= T_TOI) {
    const tc = T_TOI - 1.5;
    if (t <= tc) return { x: X_DAU + V_OTO * t, y: Y_OTO, h: 0 };
    const u = t - tc;
    return { x: X_DAU + V_OTO * tc + V_OTO * u - u * u, y: Y_OTO, h: 0 };
  }
  if (t <= T_LUI) return { x: X_DUNG, y: Y_OTO, h: 0 };
  const s = DAI_LUI * smooth((t - T_LUI) / TG_LUI); // quãng đã lùi
  if (s <= 1.5) return { x: X_DUNG - s, y: Y_OTO, h: 0 };
  const th = (s - 1.5) / R; // 0 → π/2: đuôi xe quét sang phải vào ô, mũi xe quay về lối đi
  return { x: SX + R - R * Math.sin(th), y: DAY_NAM.tam + R * Math.cos(th), h: th };
}

// ── xe máy (p): đường làn phải → rẽ phải vào lối bãi → rẽ trái vào lối đi, đi sát bên phải lối đi (y = −17,3) ──
interface Doan {
  dai: number;
  at: (s: number) => Pose;
}
function duongXeMay(xDau: number): Doan[] {
  const yLan = -DUONG / 2;
  const r = 3.5;
  const xCong = (CONG[0] + CONG[1]) / 2;
  const yLoi = Y_XM;
  const x1 = xCong - r;
  const yXuong = yLoi + r;
  return [
    { dai: x1 - xDau, at: (s) => ({ x: xDau + s, y: yLan, h: 0 }) },
    {
      dai: (r * Math.PI) / 2,
      at: (s) => {
        const a = s / r; // rẽ phải: tâm (x1, yLan − r)
        return { x: x1 + r * Math.sin(a), y: yLan - r + r * Math.cos(a), h: -a };
      },
    },
    { dai: yLan - r - yXuong, at: (s) => ({ x: xCong, y: yLan - r - s, h: -Math.PI / 2 }) },
    {
      dai: (r * Math.PI) / 2,
      at: (s) => {
        const a = s / r; // rẽ trái: tâm (xCong + r, yXuong)
        return { x: xCong + r - r * Math.cos(a), y: yXuong - r * Math.sin(a), h: -Math.PI / 2 + a };
      },
    },
    { dai: 60, at: (s) => ({ x: xCong + r + s, y: yLoi, h: 0 }) },
  ];
}
function theoQuang(ds: Doan[], s: number): Pose {
  let con = s;
  for (const d of ds) {
    if (con <= d.dai) return d.at(con);
    con -= d.dai;
  }
  const c = ds[ds.length - 1];
  return c.at(c.dai);
}
const DOAN_DUONG = (ds: Doan[]) => ds[0].dai;
/** Tốc độ theo quãng: 7 m/s trên đường, giảm còn 4 m/s trước khi rẽ, 3,6 m/s (≈ 13 km/h) trong bãi. */
function vXeMay(ds: Doan[], s: number): number {
  const d0 = DOAN_DUONG(ds);
  if (s < d0 - 8) return 7;
  if (s < d0) return 7 - (3 * (s - (d0 - 8))) / 8;
  if (s < d0 + ds[1].dai + ds[2].dai + ds[3].dai) return 4;
  return 3.6;
}
/** Quãng xe máy đi được theo thời gian; `dungTai` (quãng) + `diTiep` (giây) cho bản "Nên làm". */
function quangXeMay(ds: Doan[], tMax: number, dungTai?: number, diTiep?: number): { t: number; s: number; v: number }[] {
  const out: { t: number; s: number; v: number }[] = [];
  let s = 0;
  let t = 0;
  const h = 0.01;
  let ke = 0;
  while (t <= tMax + 1e-9) {
    let v = vXeMay(ds, s);
    if (dungTai !== undefined) {
      const con = dungTai - s;
      if (diTiep === undefined || t < diTiep)
        v = Math.min(v, Math.sqrt(Math.max(0, 2 * 2.5 * con))); // phanh êm, dừng đúng chỗ
      else v = Math.min(v, 1 + (t - diTiep) * 1.5);
    }
    if (t >= ke - 1e-9) {
      out.push({ t: r3(t), s, v });
      ke += DT;
    }
    s += v * h;
    t += h;
  }
  return out;
}

// ── va chạm: hai hình chữ nhật chồng nhau (định lý trục phân tách) ──
function goc(p: Pose, L: number, W: number): Pt[] {
  const c = Math.cos(p.h);
  const s = Math.sin(p.h);
  return [
    [L / 2, W / 2],
    [L / 2, -W / 2],
    [-L / 2, -W / 2],
    [-L / 2, W / 2],
  ].map(([a, b]) => [p.x + a * c - b * s, p.y + a * s + b * c]);
}
function chongNhau(A: Pt[], B: Pt[]): boolean {
  for (const P of [A, B])
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = P[i];
      const [x2, y2] = P[(i + 1) % 4];
      const nx = y2 - y1;
      const ny = x1 - x2;
      const chieu = (Q: Pt[]) => Q.map(([x, y]) => x * nx + y * ny);
      const a = chieu(A);
      const b = chieu(B);
      if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return false;
    }
  return true;
}

const track = (n: number, f: (t: number) => Pose & { v: number }): TrackPt[] =>
  Array.from({ length: n }, (_, i) => {
    const t = i * DT;
    const p = f(t);
    return [r3(t), r3(p.x), r3(p.y), r3(p.h), r3(p.v)];
  });
const vOTo = (t: number) => {
  const t0 = Math.max(0, t - 0.05);
  const a = oTo(t0);
  const b = oTo(t + 0.05);
  return Math.hypot(b.x - a.x, b.y - a.y) / (t + 0.05 - t0);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function dungBM006(goc0: any): any {
  const sc = structuredClone(goc0);

  // ── nền: đường, vỉa hè (tách ở lối vào), lối vào hạ dốc, bãi bê tông ──
  sc.bounds = [-40, -30, 30, 14];
  sc.ground = [
    { kind: "asphalt", z: 0, poly: rect(-80, -DUONG, 80, DUONG) },
    { kind: "sidewalk", z: 0, poly: rect(-80, DUONG, 80, DUONG + HE) },
    { kind: "sidewalk", z: 0, poly: rect(-80, -(DUONG + HE), CONG[0], -DUONG) },
    { kind: "sidewalk", z: 0, poly: rect(CONG[1], -(DUONG + HE), 80, -DUONG) },
    { kind: "concrete", z: 0, poly: rect(CONG[0], RAO_Y, CONG[1], -DUONG) },
    { kind: "concrete", z: 0, poly: rect(BAI[0], BAI[1], BAI[2], BAI[3]) },
  ];
  const vach: { style: string; color: string; w: number; pts: Pt[] }[] = [
    {
      style: "dashed",
      color: "yellow",
      w: 0.15,
      pts: [
        [-80, 0],
        [80, 0],
      ],
    },
    {
      style: "solid",
      color: "white",
      w: 0.12,
      pts: [
        [-80, DUONG - 0.25],
        [80, DUONG - 0.25],
      ],
    },
    {
      style: "solid",
      color: "white",
      w: 0.12,
      pts: [
        [-80, -DUONG + 0.25],
        [CONG[0], -DUONG + 0.25],
      ],
    },
    {
      style: "solid",
      color: "white",
      w: 0.12,
      pts: [
        [CONG[1], -DUONG + 0.25],
        [80, -DUONG + 0.25],
      ],
    },
  ];
  for (let j = 0; j <= 10; j++) {
    const x = O_X(0) - O_RONG / 2 + O_RONG * j;
    vach.push({
      style: "solid",
      color: "white",
      w: 0.12,
      pts: [
        [x, DAY_BAC.y0],
        [x, DAY_BAC.y1],
      ],
    });
    vach.push({
      style: "solid",
      color: "white",
      w: 0.12,
      pts: [
        [x, DAY_NAM.y0],
        [x, DAY_NAM.y1],
      ],
    });
  }
  vach.push({
    style: "solid",
    color: "white",
    w: 0.12,
    pts: [
      [O_X(0) - O_RONG / 2, DAY_BAC.y0],
      [O_X(9) + O_RONG / 2, DAY_BAC.y0],
    ],
  });
  vach.push({
    style: "solid",
    color: "white",
    w: 0.12,
    pts: [
      [O_X(0) - O_RONG / 2, DAY_NAM.y1],
      [O_X(9) + O_RONG / 2, DAY_NAM.y1],
    ],
  });
  sc.markings = vach;

  // ── hàng rào bãi (chừa lối vào) + nhà hai bên phố ──
  const rao = (x0: number, y0: number, x1: number, y1: number) => ({
    kind: "fence",
    shape: "box",
    x: (x0 + x1) / 2,
    y: (y0 + y1) / 2,
    l: Math.max(Math.abs(x1 - x0), 0.2),
    w: Math.max(Math.abs(y1 - y0), 0.2),
    h: 1.6,
    rot: 0,
  });
  const vat: unknown[] = [
    rao(BAI[0], RAO_Y, CONG[0], RAO_Y),
    rao(CONG[1], RAO_Y, BAI[2], RAO_Y),
    rao(BAI[0], BAI[1], BAI[2], BAI[1]),
    rao(BAI[0], BAI[1], BAI[0], RAO_Y),
    rao(BAI[2], BAI[1], BAI[2], RAO_Y),
  ];
  const CAO = [7, 10, 6, 12, 8, 9, 6, 11]; // cố định, không ngẫu nhiên
  let i = 0;
  for (let x = -76; x <= 76; x += 9.5) vat.push({ kind: "building", shape: "box", x, y: DUONG + HE + 5.2, l: 8.4, w: 10, h: CAO[i++ % CAO.length], rot: 0 });
  for (let x = -76; x <= 76; x += 9.5) {
    if (x > BAI[0] - 5 && x < BAI[2] + 5) continue; // chỗ bãi xe
    vat.push({ kind: "building", shape: "box", x, y: -(DUONG + HE + 5.2), l: 8.4, w: 10, h: CAO[i++ % CAO.length], rot: 0 });
  }
  sc.objects = vat;
  sc.signs = [{ code: "I.408", x: CONG[0] - 1.5, y: -(DUONG + 0.6), facing: 0, label: "Nơi đỗ xe" }];
  sc.labels = [
    { x: -60, y: -1.75, text: "Lòng đường" },
    { x: -60, y: -(DUONG + HE / 2), text: "Vỉa hè" },
    { x: (CONG[0] + CONG[1]) / 2, y: -(DUONG + HE / 2), text: "Lối vào bãi" },
    { x: -2, y: BAI[1] + 1.4, text: "Bãi đỗ xe công cộng" },
  ];

  // ── xe đỗ trong ô (không xe nào trên lòng đường / vỉa hè) ──
  const MAU = ["#adb5bd", "#495057", "#e9ecef", "#868e96", "#ced4da", "#343a40"];
  const doXe: unknown[] = [];
  for (let k = 0; k <= 9; k++) {
    if (k !== 8)
      doXe.push({
        id: `pb-${k}`,
        type: k % 3 === 0 ? "o_to_suv" : "o_to_con",
        role: "obstacle",
        label: "Ô tô đang đỗ",
        color: MAU[k % MAU.length],
        static: [O_X(k), DAY_BAC.tam, Math.PI / 2],
      });
    if (k !== O_TRONG && k !== 2)
      doXe.push({
        id: `pn-${k}`,
        type: k % 3 === 1 ? "o_to_suv" : "o_to_con",
        role: "obstacle",
        label: "Ô tô đang đỗ",
        color: MAU[(k + 3) % MAU.length],
        static: [O_X(k), DAY_NAM.tam, -Math.PI / 2],
      });
  }
  const p = sc.actors.find((a: { id: string }) => a.id === "p");
  const h = sc.actors.find((a: { id: string }) => a.id === "h");
  const x1 = { id: "x1", type: "o_to_con", role: "traffic", label: "Xe chạy trên đường", color: "#f59f00" };
  sc.actors = [...doXe, p, h, x1];
  const xeDuong = (t: number) => ({ x: 45 - 8 * t, y: DUONG / 2, h: Math.PI, v: 8 });

  // ── "Đừng làm": chọn chỗ xuất phát của xe máy để nó tới đúng lúc đuôi xe quét qua ──
  let tot: { xDau: number; tc: number } | null = null;
  for (let xDau = -70; xDau <= -30 && !tot; xDau += 0.5) {
    const ds = duongXeMay(xDau);
    const q = quangXeMay(ds, 20);
    for (const { t, s } of q) {
      const pm = theoQuang(ds, s);
      if (!chongNhau(goc(oTo(t), DAI_OTO, RONG_OTO), goc(pm, DAI_XM, RONG_XM))) continue;
      // chỉ nhận va chạm khi ô tô đang lùi vòng và xe máy chạm vào nửa SAU của ô tô
      const ot = oTo(t);
      const tx = (pm.x - ot.x) * Math.cos(ot.h) + (pm.y - ot.y) * Math.sin(ot.h);
      if (t > T_LUI + 1 && ot.h > 0.15 && tx < 0) tot = { xDau, tc: t };
      break;
    }
  }
  if (!tot) throw new Error("BM006: không tìm được thời điểm va chạm hợp lý");
  const dsSai = duongXeMay(tot.xDau);
  const qSai = quangXeMay(dsSai, tot.tc + 3);
  const nSai = qSai.length;
  const pmVc = theoQuang(dsSai, qSai.find((q) => q.t >= tot.tc)!.s);
  const otVc = oTo(tot.tc);
  const vaoBai = (q: { t: number; s: number }[], ds: Doan[]) => q.find((x) => theoQuang(ds, x.s).y < RAO_Y - 1)!.t;
  const sai = sc.variants.wrong;
  sai.duration = r3((nSai - 1) * DT);
  sai.tracks = {
    p: qSai.map(({ t, s, v }) => {
      const a = theoQuang(dsSai, s);
      return [r3(t), r3(a.x), r3(a.y), r3(a.h), r3(v)];
    }),
    h: track(nSai, (t) => ({ ...oTo(t), v: vOTo(t) })),
    x1: track(nSai, xeDuong),
  };
  sai.events = [
    { t: vaoBai(qSai, dsSai), type: "seen", by: "p", target: "h" },
    {
      t: tot.tc,
      type: "collision",
      a: "p",
      b: "h",
      x: r3((pmVc.x + otVc.x) / 2),
      y: r3((pmVc.y + otVc.y) / 2),
      kmh: Math.round(qSai.find((q) => q.t >= tot.tc)!.v * 3.6),
    },
  ];
  sai.outcome = { collision: true, impactKmh: sai.events[1].kmh, with_: "h" };

  // ── "Nên làm": cùng đường vào, dừng ở chỗ nhìn thấy nhau, ngoài vùng quét; ô tô vào ô xong mới đi tiếp ──
  const dsDung = duongXeMay(tot.xDau);
  const sDung = DOAN_DUONG(dsDung) + dsDung[1].dai + dsDung[2].dai + dsDung[3].dai + (-5 - ((CONG[0] + CONG[1]) / 2 + 3.5));
  const diTiep = T_XONG + 0.8;
  const qDung = quangXeMay(dsDung, diTiep + 6, sDung, diTiep);
  const nDung = qDung.length;
  const dung = sc.variants.right;
  dung.duration = r3((nDung - 1) * DT);
  dung.tracks = {
    p: qDung.map(({ t, s, v }) => {
      const a = theoQuang(dsDung, s);
      return [r3(t), r3(a.x), r3(a.y), r3(a.h), r3(v)];
    }),
    h: track(nDung, (t) => ({ ...oTo(t), v: vOTo(t) })),
    x1: track(nDung, xeDuong),
  };
  const tDung = qDung.find((q) => q.s >= sDung - 0.05)!.t;
  dung.events = [
    { t: vaoBai(qDung, dsDung), type: "seen", by: "p", target: "h" },
    { t: tDung, type: "wait", by: "p" },
    { t: r3(diTiep), type: "go", by: "p" },
  ];
  dung.outcome = { collision: false, impactKmh: 0, with_: null };
  sc.conflict = { x: sai.events[1].x, y: sai.events[1].y, note: "Đuôi ô tô đang lùi quét vào đúng chỗ xe máy luồn qua." };
  sc.zonesOff = { wrong: [], right: [] };
  return sc;
}
