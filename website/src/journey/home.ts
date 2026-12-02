// Nhà xuất phát của học sinh: một căn nhà ở thật trên bản đồ (đường viền OSM / Overture) gần điểm nhà đã chọn ở màn mở
// đầu – nhà phố cỡ thường (25–350 m²), không phải cửa hàng / công trình có tên. Học sinh đứng ngay trước cửa (mép nhà gần
// đường nhất), quay mặt ra đường. Nhà là ngẫu nhiên theo trò chơi, KHÔNG phải nhà thật của học sinh. Thuần TypeScript.

import type { Vec2 } from "@/game/logic/geometry";
import type { OsmBuilding } from "./osm";

/** Loại nhà được chọn làm nhà ở (OSM "building"); phần lớn dữ liệu chỉ ghi "yes". */
const HOMES = new Set(["yes", "house", "residential", "detached", "terrace", "semidetached_house", "apartments"]);
const AREA = [25, 350] as const;
/** Chỉ xét nhà trong bán kính này quanh điểm nhà (m). */
const NEAR = 70;

// Codex — bắt đầu: giới hạn lối đi thật từ cửa nhà ra mạng đường.
export const HOME_CONNECTOR_MAX = 14;

function hasClearConnector(w: HomeWorld, from: Vec2, to: Vec2, clearance: number): boolean {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  if (length < 0.1 || length > HOME_CONNECTOR_MAX) return false;
  const ux = (to.x - from.x) / length;
  const uy = (to.y - from.y) / length;
  const sx = -uy;
  const sy = ux;
  // Codex — bắt đầu: quét cả bề rộng lối ra, không chỉ một đường tâm có thể lọt giữa hai căn nhà.
  for (let d = 0.5; d < length - 0.2; d += 0.5) {
    const x = from.x + ux * d;
    const y = from.y + uy * d;
    for (const side of [0, -clearance * 0.55, clearance * 0.55, -clearance, clearance]) {
      if (w.blocked({ x: x + sx * side, y: y + sy * side })) return false;
    }
  }
  // Codex — kết thúc: xe và camera không còn được sinh trong hẻm kẹp sát mặt tiền.
  return true;
}
// Codex — kết thúc: giới hạn lối đi thật từ cửa nhà ra mạng đường.

export interface HomeDoor {
  /** Điểm giữa mép cửa nhà (toạ độ cửa sổ). */
  door: Vec2;
  /** Chỗ học sinh đứng: trước cửa 1,1 m, quay mặt ra ngoài. */
  at: Vec2 & { h: number };
  /** Đường viền căn nhà (toạ độ cửa sổ). */
  polygon: Vec2[];
}

export interface HomeWorld {
  buildings: OsmBuilding[];
  /** Có ở lòng đường không. */
  onRoad(p: Vec2): boolean;
  /** Trong nhà / dưới nước. */
  blocked(p: Vec2): boolean;
}

function area(pts: Vec2[]): number {
  let a = 0;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += (pts[j].x + pts[i].x) * (pts[j].y - pts[i].y);
  return Math.abs(a) / 2;
}

/**
 * Chọn căn nhà gần điểm p nhất (ưu tiên nhà có vỉa hè / khoảng trống trước cửa, không mở thẳng ra lòng đường; có hướng đi
 * `heading` thì ưu tiên nhà bên phải). Trả null nếu
 * quanh đó không có nhà phù hợp (vd. ven sông, công viên) – khi đó giữ cách đặt cũ.
 */
export function pickHomeDoor(w: HomeWorld, p: Vec2, heading?: number, clearance = 1.2): HomeDoor | null {
  let best: (HomeDoor & { score: number }) | null = null;
  for (const b of w.buildings) {
    if (b.pts.length < 3 || b.shop || b.amenity || b.name || b.building_part || b.tourism || b.historic) continue;
    if (b.building && !HOMES.has(b.building)) continue;
    const pts = b.pts.map((q) => ({ x: q[0], y: q[1] }));
    let cx = 0;
    let cy = 0;
    for (const q of pts) {
      cx += q.x;
      cy += q.y;
    }
    cx /= pts.length;
    cy /= pts.length;
    if (Math.abs(cx - p.x) > NEAR || Math.abs(cy - p.y) > NEAR) continue;
    const a = area(pts);
    if (a < AREA[0] || a > AREA[1]) continue;
    // mép nhà gần p nhất → cửa ở giữa đoạn đó (dời vào trong đoạn nếu điểm gần nhất là góc nhà)
    let dBest = Infinity;
    let door: Vec2 | null = null;
    let nx = 0;
    let ny = 0;
    for (let i = 0; i < pts.length; i++) {
      const A = pts[i];
      const B = pts[(i + 1) % pts.length];
      const L = Math.hypot(B.x - A.x, B.y - A.y);
      if (L < 2.2) continue;
      const t = Math.max(1 / L, Math.min(1 - 1 / L, ((p.x - A.x) * (B.x - A.x) + (p.y - A.y) * (B.y - A.y)) / (L * L)));
      const q = { x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t };
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d >= dBest) continue;
      // pháp tuyến hướng ra ngoài nhà (ngược phía tâm)
      let ux = (B.y - A.y) / L;
      let uy = -(B.x - A.x) / L;
      if ((q.x - cx) * ux + (q.y - cy) * uy < 0) {
        ux = -ux;
        uy = -uy;
      }
      dBest = d;
      door = q;
      nx = ux;
      ny = uy;
    }
    if (!door || dBest > NEAR) continue;
    const at = { x: door.x + nx * 1.1, y: door.y + ny * 1.1, h: Math.atan2(ny, nx) };
    // Codex — bắt đầu: không chọn nhà nằm sâu trong ô phố hoặc bị công trình khác chắn lối ra đường.
    if (w.blocked(at) || w.onRoad(at) || !hasClearConnector(w, at, p, clearance)) continue;
    // Codex — kết thúc: không chọn nhà nằm sâu trong ô phố hoặc bị công trình khác chắn lối ra đường.
    // ưu tiên nhà bên PHẢI chiều đi (đi bộ / đi xe ra khỏi nhà không phải băng qua đường ngay)
    const leftSide = heading !== undefined && (door.x - p.x) * Math.sin(heading) - (door.y - p.y) * Math.cos(heading) < 0;
    // khoảng trống dọc phố trước / sau chỗ đứng (hẻm hẹp, nhà hàng xóm lấn ra → camera sau lưng bị che)
    let cramped = 0;
    if (heading !== undefined)
      for (const k of [-5, -3, 3, 5]) if (w.blocked({ x: at.x + Math.cos(heading) * k, y: at.y + Math.sin(heading) * k })) cramped += 15;
    const score = dBest + (w.onRoad(at) ? 30 : 0) + (leftSide ? 40 : 0) + cramped;
    if (!best || score < best.score) best = { door, at, polygon: pts, score };
  }
  return best ? { door: best.door, at: best.at, polygon: best.polygon } : null;
}
