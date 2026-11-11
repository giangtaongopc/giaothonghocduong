// VÙNG QUÉT KHI RẼ (Việc 6 – chế độ "Dễ hiểu"): hợp các vị trí thân xe dọc một lần rẽ mô phỏng (truck.ts simulate) →
// đường viền vùng mặt đường thân xe quét qua, trong toạ độ thế giới. Rời rạc hoá lưới 0,25 m rồi dò viền + làm mượt
// (cùng hàm với bản đồ vùng mù – visionData.ts), dùng chung đường đi với hoạt cảnh để vùng tô khớp hình xe chạy.
import { pointInPolygon, rectCorners, toWorld, type Polygon, type Pose, type Rect, type Vec2 } from "./geometry";
import { chaikin, simplifyLoop, traceLoops } from "../vision/visionData";

/** Thân xe ở một thời điểm: các hình chữ nhật (khung cục bộ) và khung thế giới tương ứng. */
export interface BodyPart {
  rect: Rect;
  frame: Pose;
}

/** Hợp các thân xe → đường viền (thế giới, [x, y]); `cell` m, bỏ vùng trong `exclude` (vd. chỗ xe đứng chờ lúc đầu). */
export function sweptLoops(bodies: BodyPart[][], cell = 0.25, exclude: Polygon[] = []): Vec2[][] {
  const quads = bodies.flatMap((b) => b.map((p) => rectCorners(p.rect).map((c) => toWorld(c, p.frame))));
  const xs = quads.flat().map((p) => p.x);
  const ys = quads.flat().map((p) => p.y);
  const x0 = Math.floor(Math.min(...xs) / cell) * cell - cell;
  const y0 = Math.floor(Math.min(...ys) / cell) * cell - cell;
  const nu = Math.ceil((Math.max(...xs) - x0) / cell) + 2;
  const nv = Math.ceil((Math.max(...ys) - y0) / cell) + 2;
  const mask = new Uint8Array(nu * nv);
  for (const q of quads) {
    const poly = q.map((p) => ({ u: p.x, v: p.y }));
    const qx = q.map((p) => p.x);
    const qy = q.map((p) => p.y);
    const i0 = Math.max(0, Math.floor((Math.min(...qx) - x0) / cell));
    const i1 = Math.min(nu - 1, Math.ceil((Math.max(...qx) - x0) / cell));
    const j0 = Math.max(0, Math.floor((Math.min(...qy) - y0) / cell));
    const j1 = Math.min(nv - 1, Math.ceil((Math.max(...qy) - y0) / cell));
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        const c = { u: x0 + (i + 0.5) * cell, v: y0 + (j + 0.5) * cell };
        if (!mask[j * nu + i] && pointInPolygon(c, poly) && !exclude.some((e) => pointInPolygon(c, e))) mask[j * nu + i] = 1;
      }
  }
  const g = { u0: x0, v0: y0, nu, nv, cell };
  return traceLoops(g, (i, j) => mask[j * nu + i] === 1).map((l) => chaikin(simplifyLoop(l, 0.12), 2).map((p) => ({ x: p.u, y: p.v })));
}
