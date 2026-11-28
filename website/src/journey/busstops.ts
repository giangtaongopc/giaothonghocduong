// Trạm xe buýt thật theo OSM (highway=bus_stop: tên, mái che, ghế) gắn vào làn xe buýt gần nhất để xe buýt dừng đón.
// Thuần TypeScript. Trạm OSM không ghi mái che → chỉ có trụ biển (không tự thêm mái che).

import type { Network } from "@/game/traffic/network";
import { projectToLane } from "@/game/traffic/network";
import type { OsmData } from "./osm";

export interface BusStop {
  id: number;
  name: string;
  /** Vị trí trạm theo OSM. */
  x: number;
  y: number;
  /** Chỗ dựng trụ biển / mái che: sát mép đường, trên vỉa hè (đẩy ra khỏi lòng đường nếu điểm OSM nằm dưới đường). */
  px: number;
  py: number;
  shelter: boolean;
  bench: boolean;
  /** Làn xe buýt dừng đón và vị trí dừng dọc làn (null: không có làn xe buýt gần – chỉ vẽ trạm). */
  laneId: string | null;
  s: number;
  /** Hướng từ trạm nhìn ra lòng đường (rad) – trụ biển / mái che quay ra đường. */
  face: number;
}

/** Trạm cách làn tối đa (m, tính từ tim làn) để gắn được vào làn. */
const MAX_LANE_DIST = 12;

/** Mái che lùi vào vỉa hè tính từ mép làn (m). */
const CURB_SETBACK = 1.7;

export function buildBusStops(data: OsmData, net: Network, onRoad: (p: { x: number; y: number }) => boolean = () => false): BusStop[] {
  const out: BusStop[] = [];
  const lanes = net.lanes.filter((l) => !l.junction && l.allowed.has("bus") && l.length > 12);
  const coord = { s: 0, u: 0 };
  for (const n of data.nodes) {
    if (n.kind !== "bus_stop") continue;
    const p = { x: n.p[0], y: n.p[1] };
    let best: { id: string; s: number; d: number; tx: number; ty: number; w: number; cx: number; cy: number } | null = null;
    for (const l of lanes) {
      projectToLane(l, p.x, p.y, coord);
      // trạm phải nằm bên PHẢI chiều xe chạy (u > 0) và trong đoạn làn
      if (coord.u <= 0 || coord.u > MAX_LANE_DIST || coord.s < 6 || coord.s > l.length - 4) continue;
      if (!best || coord.u < best.d) {
        // hướng làn tại chỗ đó
        let tx = 1;
        let ty = 0;
        for (let i = 1; i < l.points.length; i++) {
          if (l.cum[i] >= coord.s) {
            const L = l.cum[i] - l.cum[i - 1] || 1;
            tx = (l.points[i].x - l.points[i - 1].x) / L;
            ty = (l.points[i].y - l.points[i - 1].y) / L;
            break;
          }
        }
        best = { id: l.id, s: coord.s, d: coord.u, tx, ty, w: l.width, cx: p.x - ty * coord.u, cy: p.y + tx * coord.u };
      }
    }
    // chỗ dựng: từ tim làn sang phải (ty, −tx) qua mép làn + khoảng lùi; tiếp tục lùi nếu vẫn dưới lòng đường
    let px = p.x;
    let py = p.y;
    if (best) {
      const rx = best.ty;
      const ry = -best.tx;
      let off = best.w / 2 + CURB_SETBACK;
      px = best.cx + rx * off;
      py = best.cy + ry * off;
      while (onRoad({ x: px, y: py }) && off < best.w / 2 + 10) {
        off += 0.5;
        px = best.cx + rx * off;
        py = best.cy + ry * off;
      }
    }
    out.push({
      id: n.id,
      name: n.name ?? "Trạm xe buýt",
      x: p.x,
      y: p.y,
      px,
      py,
      shelter: n.shelter === "yes",
      bench: n.bench === "yes",
      laneId: best?.id ?? null,
      s: best?.s ?? 0,
      // nhìn ra lòng đường = bên trái của chiều xe chạy (trạm ở bên phải làn)
      face: best ? Math.atan2(best.tx, -best.ty) : 0,
    });
  }
  return out;
}
