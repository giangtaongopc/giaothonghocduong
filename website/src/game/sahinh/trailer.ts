// TRAILER MỞ ĐẦU (đặc tả nâng cấp mục 7 + người dùng 22/10: "làm trailer từ trên cao trước rồi cho mô hình tải từ từ").
// Máy quay bay theo các cảnh (thứ tự cảnh lấy từ danh sách ảnh người dùng gửi): nhìn từ trên cao → dọc đường phố →
// qua cổng chào → lướt sân thi → nhà chờ + xe thi → cửa kính phòng giám khảo → thí sinh ở vạch xuất phát, phía sau là
// chốt giám khảo. Nối mượt bằng đường cong Catmull-Rom theo thời gian. Thuần TypeScript (không phụ thuộc three / React).
// Toạ độ như sân: x đông, y bắc, h = độ cao (m).
import type { Course } from "./course";
import type { CenterLayout } from "./centerLayout";

type V3 = [number, number, number];

export interface Shot {
  /** Giây kể từ đầu trailer */
  t: number;
  /** Chỗ đặt máy quay (x, y, độ cao) */
  pos: V3;
  /** Điểm máy quay nhìn vào */
  look: V3;
}

export interface TrailerTitle {
  from: number;
  to: number;
  title: string;
  sub?: string;
}

/** Chữ chạy theo cảnh (không trích văn bản luật – chỉ giới thiệu và luật chấm điểm của trò chơi do nhóm dự án chốt) */
export const TRAILER_TITLES: TrailerTitle[] = [
  { from: 0.3, to: 3.6, title: "TRUNG TÂM SÁT HẠCH MÔ PHỎNG", sub: "GIAO THÔNG HỌC ĐƯỜNG" },
  { from: 3.8, to: 7.0, title: "Bài sát hạch số 1 – Hạng A1", sub: "Hình số 8 · Đường thẳng · Đường có vạch cản · Đường gồ ghề" },
  { from: 7.2, to: 10.8, title: "Đội mũ bảo hiểm, cài quai trước khi vào sân" },
  { from: 11.0, to: 13.8, title: "100 điểm – đạt từ 80 điểm", sub: "Chạm vạch, chống chân, chết máy: trừ 5 điểm mỗi lần" },
  { from: 14.0, to: 16.2, title: "Phòng giám khảo theo dõi từng thí sinh" },
  { from: 16.4, to: 99, title: "Thí sinh chuẩn bị" },
];

/** Các cảnh của trailer, tính theo bố cục khu sát hạch (sân đổi thì đường bay đổi theo) */
export function trailerShots(course: Course, l: CenterLayout): Shot[] {
  const P = course.pavement;
  const cx = (P.minX + P.maxX) / 2;
  const cy = (P.minY + P.maxY) / 2;
  const N = P.maxY;
  const r = l.road;
  const archX = (l.arch.x0 + l.arch.x1) / 2;
  const sh = l.shelter;
  const b = l.booth;
  const s = course.start;
  return [
    // 1. nhìn từ trên cao, từ phía đường vào (như ảnh chụp từ trên cao)
    { t: 0, pos: [P.maxX + 45, r.south - 55, 75], look: [cx, cy, 0] },
    { t: 3.5, pos: [cx + 6, r.south - 28, 38], look: [cx - 4, cy, 0] },
    // 2. hạ thấp dọc đường phố, hướng về cổng chào
    { t: 6.5, pos: [archX + 4, r.south + 2, 7], look: [archX, l.arch.y, 6] },
    // 3. bay qua cổng chào vào trong
    { t: 9, pos: [archX, l.arch.y + 3, 6.5], look: [cx - 10, cy + 6, 1] },
    // 4. lướt trên sân thi về phía nhà chờ
    { t: 11.5, pos: [cx, P.minY + 4, 9], look: [(sh.minX + sh.maxX) / 2, N + 3, 1] },
    // 5. dọc hàng xe thi và người ngồi chờ
    { t: 14, pos: [sh.minX + 1, N - 2.5, 3.2], look: [sh.maxX, N + 4, 1.2] },
    // 6. trước cửa kính phòng giám khảo
    { t: 16, pos: [b.x, b.y - 5.5, 2.2], look: [b.x, b.y, 1.6] },
    // 7. thí sinh trên xe ở vạch xuất phát, phía sau là chốt giám khảo
    //    (thí sinh + chốt nằm nửa phải khung hình – nửa trái để bảng chuẩn bị, thấy hoạt ảnh đội mũ / chỉnh gương)
    { t: 18.5, pos: [s.x - 3.2, s.y - 4.0, 1.7], look: [s.x - 1.4, s.y + 3.6, 1.3] },
  ];
}

export const trailerDuration = (shots: Shot[]) => shots[shots.length - 1].t;

const cr = (p0: number, p1: number, p2: number, p3: number, u: number) =>
  0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);

function at(shots: Shot[], key: "pos" | "look", t: number): V3 {
  const n = shots.length;
  if (t <= shots[0].t) return [...shots[0][key]];
  if (t >= shots[n - 1].t) return [...shots[n - 1][key]];
  let i = 0;
  while (i < n - 2 && t >= shots[i + 1].t) i++;
  let u = (t - shots[i].t) / (shots[i + 1].t - shots[i].t);
  if (i === n - 2) u = 1 - (1 - u) * (1 - u); // hạ cánh nhẹ ở cảnh cuối
  const p0 = shots[Math.max(0, i - 1)][key];
  const p1 = shots[i][key];
  const p2 = shots[i + 1][key];
  const p3 = shots[Math.min(n - 1, i + 2)][key];
  return [cr(p0[0], p1[0], p2[0], p3[0], u), cr(p0[1], p1[1], p2[1], p3[1], u), cr(p0[2], p1[2], p2[2], p3[2], u)];
}

/** Vị trí máy quay + điểm nhìn tại thời điểm t */
export function trailerPose(shots: Shot[], t: number): { pos: V3; look: V3 } {
  return { pos: at(shots, "pos", t), look: at(shots, "look", t) };
}

export function titleAt(t: number): TrailerTitle | null {
  return TRAILER_TITLES.find((x) => t >= x.from && t < x.to) ?? null;
}
