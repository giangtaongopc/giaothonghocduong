// BỐ CỤC TRUNG TÂM SÁT HẠCH MÔ PHỎNG (người dùng gửi ảnh tham khảo 22/10 – ảnh chụp từ trên cao + các góc nhìn):
//  - Đường phố chạy song song cạnh dài của sân (phía NAM), hai chiều, có dải phân cách; vỉa hè, cột điện, đèn đường.
//  - Khu thi có hàng rào sắt trắng phía đường; cổng chào (2 trụ trắng + khung đèn LED) trên lối vào phía TÂY.
//  - Góc xa đường, sát chỗ xuất phát (ĐÔNG BẮC): NHÀ CHỜ khung thép xanh (4 xe thi số 1–4 đậu sẵn, ghế nhựa đỏ, thí
//    sinh ngồi chờ) và ngay cạnh là CHỐT GIÁM KHẢO (nhà container trắng mái xanh, cửa kính, bàn + màn hình).
//  - Phía bắc: bảng LED, nhà để xe thi, nhà điều hành 3 tầng; phía tây: bãi xe buýt sát hạch; phía đông: cây xăng.
// Mọi vị trí tính theo mép sân (course.pavement) → sân đổi kích thước thì khu sát hạch đổi theo. Thuần TypeScript.
// Hệ toạ độ như sân: x đông, y bắc (m); hướng (heading) 0 = bắc, dương = theo chiều kim đồng hồ.
import { type Course, type Pt, type Rect, distToLines } from "./course";
import { seeded } from "../logic/random";

/** Hình chữ nhật theo tâm: w theo trục x, d theo trục y */
export interface Box2 {
  x: number;
  y: number;
  w: number;
  d: number;
}
export interface Placed {
  x: number;
  y: number;
  heading: number;
}
export interface Lane {
  y: number;
  /** +1: chạy về phía đông, −1: về phía tây */
  dir: 1 | -1;
  kind: "car" | "moto";
}

export interface CenterLayout {
  /** Sân bê tông của trung tâm (bao quanh sân thi) */
  yard: Rect;
  road: { north: number; south: number; median: [number, number]; lanes: Lane[]; x0: number; x1: number };
  sidewalks: Rect[];
  driveway: Rect;
  /** Hàng rào sắt trắng (các đường gấp khúc) */
  fence: Pt[][];
  arch: { x0: number; x1: number; y: number; height: number };
  guardBooth: Box2;
  /** Chốt giám khảo: tâm, kích thước; mặt kính chính quay về phía sân (nam) */
  booth: Box2;
  /** Mắt giám khảo ngồi trong chốt (góc nhìn "Phòng giám khảo") */
  examinerEye: { x: number; y: number; h: number };
  /** Hai giám khảo ngồi sau bàn, nhìn ra sân */
  examiners: Placed[];
  shelter: Rect;
  /** 4 xe thi đậu dưới mái chờ (số 1–4) */
  waitingBikes: (Placed & { no: number })[];
  stools: Placed[];
  /** Thí sinh / người nhà ngồi chờ (một phần số ghế) */
  seated: Placed[];
  /** Cán bộ đứng gần chốt */
  staff: Placed[];
  sign: Placed;
  led: { x: number; y: number; w: number; h: number; base: number };
  parking: Rect;
  parkedBikes: (Placed & { no: number })[];
  admin: Rect & { h: number };
  bus: Placed;
  gasStation: Rect;
  planters: Box2[];
  lamps: Placed[];
  poles: Pt[];
  trees: { x: number; y: number; r: number; h: number }[];
  /** Cọc tiêu (nón giao thông) quanh mép sân – đặt xa lộ trình và vạch */
  cones: Pt[];
}

const inBox = (r: Rect, p: Pt, m = 0) => p.x >= r.minX - m && p.x <= r.maxX + m && p.y >= r.minY - m && p.y <= r.maxY + m;

/** Khoảng cách nhỏ nhất từ điểm tới lộ trình chuẩn (lấy mẫu thưa cho nhanh). */
function distToRoute(course: Course, p: Pt): number {
  let best = Infinity;
  for (let i = 0; i < course.route.length; i += 2) {
    const q = course.route[i];
    const d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y);
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

export function buildCenterLayout(course: Course): CenterLayout {
  const P = course.pavement;
  const W = P.minX;
  const E = P.maxX;
  const S = P.minY;
  const N = P.maxY;
  const rnd = seeded(20261022);

  const fenceY = S - 3;
  const yard: Rect = { minX: W - 20, maxX: E + 20, minY: fenceY, maxY: N + 34 };
  // đường phố: vỉa hè 4 m, hai làn mỗi chiều (3,3 m), dải phân cách 1 m giữa
  const north = fenceY - 4;
  const south = north - 14;
  const mid = (north + south) / 2;
  const road = {
    north,
    south,
    median: [mid - 0.5, mid + 0.5] as [number, number],
    x0: W - 140,
    x1: E + 140,
    // xe đi bên phải: về phía tây dùng nửa bắc (xe máy sát lề bắc), về phía đông dùng nửa nam
    lanes: [
      { y: north - 1.6, dir: -1, kind: "moto" },
      { y: north - 4.7, dir: -1, kind: "car" },
      { y: south + 4.7, dir: 1, kind: "car" },
      { y: south + 1.6, dir: 1, kind: "moto" },
    ] as Lane[],
  };
  const sidewalks: Rect[] = [
    { minX: road.x0, maxX: road.x1, minY: north, maxY: fenceY },
    { minX: road.x0, maxX: road.x1, minY: south - 4, maxY: south },
  ];

  // lối vào + cổng chào phía tây sân thi
  const driveway: Rect = { minX: W - 15.5, maxX: W - 8.5, minY: north, maxY: yard.maxY };
  const arch = { x0: driveway.minX - 0.9, x1: driveway.maxX + 0.9, y: fenceY + 3, height: 6.5 };
  const guardBooth: Box2 = { x: driveway.minX - 2.4, y: fenceY + 3.2, w: 2.2, d: 2.2 };

  // hàng rào: phía đường (chừa lối vào), hai bên hông khu trung tâm
  const fence: Pt[][] = [
    [
      { x: yard.minX, y: yard.maxY },
      { x: yard.minX, y: fenceY },
      { x: guardBooth.x - guardBooth.w / 2 - 0.6, y: fenceY },
    ],
    [
      { x: driveway.maxX + 0.6, y: fenceY },
      { x: yard.maxX, y: fenceY },
      { x: yard.maxX, y: yard.maxY },
    ],
  ];

  // chốt giám khảo ngay góc xuất phát (đông bắc), nhà chờ kéo dài về phía tây dọc mép bắc
  const booth: Box2 = { x: E - 1.75, y: N + 3.6, w: 5, d: 3.2 };
  const examiners: Placed[] = [
    { x: booth.x - 1.25, y: booth.y - 0.15, heading: Math.PI },
    { x: booth.x + 1.25, y: booth.y - 0.15, heading: Math.PI },
  ];
  // ngồi sau lưng hai giám khảo (thấy bàn, màn hình, kính và sân như ảnh 1–2)
  const examinerEye = { x: booth.x, y: booth.y + 0.95, h: 1.62 };
  const shelter: Rect = { minX: E - 18.25, maxX: E - 4.75, minY: N + 1, maxY: N + 7.5 };
  const waitingBikes = [1, 2, 3, 4].map((no, i) => ({ x: shelter.maxX - 2 - i * 1.9, y: N + 2.3, heading: Math.PI, no }));
  const stools: Placed[] = [];
  const seated: Placed[] = [];
  for (const yy of [N + 5, N + 6.4])
    for (let x = shelter.minX + 1; x < shelter.maxX - 0.8; x += 1.05) {
      const p = { x: x + (rnd() - 0.5) * 0.2, y: yy + (rnd() - 0.5) * 0.2, heading: Math.PI + (rnd() - 0.5) * 0.5 };
      stools.push(p);
      if (rnd() < 0.7) seated.push(p);
    }
  const staff: Placed[] = [
    // đứng bên kia chốt (không che biển "KHU VỰC THI")
    { x: booth.x + booth.w / 2 + 0.9, y: N + 1.3, heading: Math.PI + 0.4 },
    { x: shelter.maxX - 0.6, y: N + 3.3, heading: Math.PI + 0.3 },
  ];
  const sign: Placed = { x: shelter.maxX + 0.2, y: N + 0.9, heading: Math.PI };

  const led = { x: E - 26.25, y: N + 1.8, w: 7.2, h: 2.4, base: 2.1 };
  const parking: Rect = { minX: E - 44, maxX: E - 22, minY: N + 9, maxY: N + 15 };
  const parkedBikes: (Placed & { no: number })[] = [];
  for (let i = 0, x = parking.minX + 1.2; x < parking.maxX - 0.8; x += 1.75, i++) parkedBikes.push({ x, y: N + 11.6, heading: 0, no: 5 + i });
  const admin = { minX: W - 2, maxX: W + 20, minY: N + 18, maxY: N + 31, h: 11 };
  // xe buýt sát hạch đậu ở bãi phía tây, gần đích (ảnh "thí sinh chạy về đích")
  const bus: Placed = { x: W - 5.6, y: N + 10, heading: 0 };
  const gasStation: Rect = { minX: E + 24, maxX: E + 40, minY: S + 4, maxY: S + 14 };
  const planters: Box2[] = [];
  for (let y = S + 3; y <= N - 2; y += 6) planters.push({ x: W - 2.6, y, w: 1.2, d: 2.4 });

  // đèn đường hai cần (như ảnh) dọc hàng rào phía đường; cột điện dọc vỉa hè
  const lamps: Placed[] = [];
  for (let x = yard.minX + 6; x <= yard.maxX - 4; x += 18) lamps.push({ x, y: fenceY + 0.8, heading: 0 });
  for (let y = fenceY + 12; y <= yard.maxY - 6; y += 16) lamps.push({ x: driveway.maxX + 0.8, y, heading: Math.PI / 2 });
  const poles: Pt[] = [];
  for (let x = road.x0 + 10; x <= road.x1 - 10; x += 32) poles.push({ x, y: north + 0.7 });

  // cây xanh: hàng cây bên kia đường, quanh khu trung tâm (không đè lên sân, lối vào, nhà)
  const trees: CenterLayout["trees"] = [];
  const blocked = (p: Pt) =>
    inBox(yard, p, 3) || inBox({ minX: road.x0, maxX: road.x1, minY: south - 4.5, maxY: fenceY }, p, 0.5) || inBox(gasStation, p, 3);
  for (let x = road.x0 + 4; x <= road.x1; x += 9 + rnd() * 5) {
    const p = { x, y: south - 6 - rnd() * 3 };
    trees.push({ ...p, r: 2 + rnd() * 1.4, h: 4.5 + rnd() * 2.5 });
  }
  for (let k = 0; k < 70; k++) {
    const p = { x: yard.minX - 30 + rnd() * (yard.maxX - yard.minX + 60), y: fenceY + 2 + rnd() * (yard.maxY - fenceY + 30) };
    if (blocked(p)) continue;
    trees.push({ ...p, r: 1.8 + rnd() * 1.6, h: 4 + rnd() * 3 });
  }

  // cọc tiêu quanh mép sân, cách lộ trình ≥ 2,4 m và vạch ≥ 0,8 m (không làm vướng đường chạy)
  const cones: Pt[] = [];
  const keepOut = (p: Pt) =>
    distToRoute(course, p) < 2.4 || distToLines(course, p.x, p.y) < 0.8 || inBox(course.start, p, 0.6) || inBox(course.finish, p, 0.6);
  for (let x = W + 1.5; x <= E - 1.5; x += 4.5)
    for (const y of [S + 0.7, N - 0.7]) {
      const p = { x, y };
      if (!keepOut(p)) cones.push(p);
    }
  for (let y = S + 4; y <= N - 4; y += 4.5)
    for (const x of [W + 0.7, E - 0.7]) {
      const p = { x, y };
      if (!keepOut(p)) cones.push(p);
    }

  return {
    yard,
    road,
    sidewalks,
    driveway,
    fence,
    arch,
    guardBooth,
    booth,
    examinerEye,
    examiners,
    shelter,
    waitingBikes,
    stools,
    seated,
    staff,
    sign,
    led,
    parking,
    parkedBikes,
    admin,
    bus,
    gasStation,
    planters,
    lamps,
    poles,
    trees,
    cones,
  };
}

/** Các khối nhà / vật đặc trên mặt đất (để kiểm tra không vật nào lấn vào sân thi). */
export function solidFootprints(l: CenterLayout): Rect[] {
  const box = (b: Box2): Rect => ({ minX: b.x - b.w / 2, maxX: b.x + b.w / 2, minY: b.y - b.d / 2, maxY: b.y + b.d / 2 });
  return [
    box(l.booth),
    box(l.guardBooth),
    l.shelter,
    l.parking,
    { ...l.admin },
    l.gasStation,
    { minX: l.led.x - l.led.w / 2, maxX: l.led.x + l.led.w / 2, minY: l.led.y - 0.2, maxY: l.led.y + 0.2 },
    ...l.planters.map(box),
  ];
}
