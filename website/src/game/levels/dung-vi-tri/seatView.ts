// "Nhìn từ ghế tài xế": tài xế xe container (lúc xe đang đứng chờ) thấy bạn ngồi trên xe đạp điện ở một ô bằng cách
// nào – tính bằng ĐÚNG hình học cabin và gương đang vẽ (drive/driverView.ts, drive/truckCabin.ts), không đoán. Điểm mẫu
// đúng hình bạn trên xe đạp điện đang vẽ (drive/rider.ts, đỉnh mũ = bảng thông số vùng mù): nhãn "không thấy" thì mũ không lộ chút nào.

import { isVisibleToDriver, type ViewChannel } from "../../drive/driverView";
import { riderPoints } from "../../drive/rider";
import { toWorld, type Local, type Pose } from "../../logic/geometry";
import { tractorFrame, trailerFrame, type TruckState } from "../../logic/truck";
import type { PreparedScenario } from "./logic";

/** Thấy qua kính chắn gió, qua gương trái / phải, chỉ qua gương cầu lồi nhỏ, hay không thấy. */
export type SeatView = ViewChannel | "hidden";

/** Cách thấy "tốt" hơn: kính chắn gió > gương lớn > gương cầu lồi (vật hiện rất nhỏ) > không thấy. */
const RANK: Record<SeatView, number> = { direct: 3, left: 2, right: 2, convex: 1, hidden: 0 };

export function seatView(p: PreparedScenario, slotId: string): SeatView {
  const slot = p.scenario.slots.find((s) => s.id === slotId);
  if (!slot) throw new Error(`Không có ô ${slotId}`);
  return seatViewAt(p.scenario.front, p.start, slot.at);
}

/** Như seatView nhưng theo vị trí (u, v) so với cản trước – dùng khi đặt ô (config.ts). */
export function seatViewAt(front: Pose, start: TruckState, at: Local): SeatView {
  const c = toWorld(at, front);
  const tf = tractorFrame(start);
  const rf = trailerFrame(start);
  const pose = { x: tf.x, y: tf.y, h: tf.theta, kx: rf.x, ky: rf.y, th: rf.theta };
  let best: SeatView = "hidden";
  for (const pt of riderPoints(c.x, c.y, front.theta)) {
    const via = isVisibleToDriver(pt, pose).via;
    if (via && RANK[via] > RANK[best]) best = via;
    if (best === "direct") break;
  }
  return best;
}
