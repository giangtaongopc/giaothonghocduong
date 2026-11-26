// Tài xế xe lớn thấy từng người đi đường bằng cách nào (kính chắn gió / gương trái / gương phải / gương cầu lồi) – cùng
// phép tính với các màn khác (drive/driverView.visibleChannels, bộ tính vùng mù src/game/vision), không ghi tay.
// Điểm mẫu: xe đạp, xe đạp điện = drive/rider.ts (bạn học sinh cao tới đỉnh mũ 1,70 m); xe máy = motorbikePoints (người
// lớn, 1,72 m); em nhỏ đi bộ = cột người cao 1,30 m (bảng thông số vùng mù "Học sinh đi bộ" – vision/specs.ts).

import { motorbikePoints, visibleChannels, type ViewChannel, type WorldPoint } from "../../drive/driverView";
import { riderPoints } from "../../drive/rider";
import { PERSONS } from "../../vision/specs";
import type { VehiclePose } from "../../traffic/vehicle";
import { CHANNELS, type BikeSight } from "../ghe-tai-xe/logic";
import type { ActorKind } from "./sim";

/** Chiều cao các mốc của "Học sinh đi bộ" (đỉnh đầu, vai, hông, đầu gối). */
const KID_Z = PERSONS["di-bo"].points.map((p) => p.z.v);
export const KID_HEIGHT = Math.max(...KID_Z);

function kidPoints(x: number, y: number, theta: number): WorldPoint[] {
  const fx = Math.cos(theta);
  const fy = Math.sin(theta);
  const out: WorldPoint[] = [];
  const add = (a: number, s: number, z: number) => out.push({ x: x + fx * a + fy * s, y: y + fy * a - fx * s, z });
  for (const z of KID_Z)
    for (const [a, s] of [
      [0, 0],
      [0.12, 0],
      [-0.12, 0],
      [0, 0.17],
      [0, -0.17],
    ] as const)
      add(a, s, z);
  // Bàn chân, cặp sách sau lưng
  add(0.08, 0.08, 0.05);
  add(0.08, -0.08, 0.05);
  add(-0.2, 0, 0.95);
  return out;
}

export function actorPoints(kind: ActorKind, x: number, y: number, theta: number): WorldPoint[] {
  if (kind === "xe-may") return motorbikePoints(x, y, theta);
  if (kind === "di-bo") return kidPoints(x, y, theta);
  return riderPoints(x, y, theta);
}

const RANK: Record<ViewChannel, number> = { direct: 3, left: 2, right: 2, convex: 1 };

/** Thấy qua đâu (cùng dạng BikeSight của màn "Ngồi ghế tài xế" để dùng lại phép chạm trúng ảnh trong gương). */
export function actorSight(kind: ActorKind, x: number, y: number, theta: number, pose: VehiclePose): BikeSight {
  const points: Record<ViewChannel, WorldPoint[]> = { direct: [], left: [], right: [], convex: [] };
  for (const pt of actorPoints(kind, x, y, theta)) for (const ch of visibleChannels(pt, pose)) points[ch].push(pt);
  const channels = CHANNELS.filter((c) => points[c].length > 0);
  let best: ViewChannel | null = null;
  for (const c of channels) if (!best || RANK[c] > RANK[best] || (RANK[c] === RANK[best] && points[c].length > points[best].length)) best = c;
  return { points, channels, best };
}
