// "Nhìn từ ghế tài xế": tài xế xe container (lúc xe đang đứng chờ) thấy bạn ngồi trên xe đạp điện ở một ô bằng cách
// nào – tính bằng ĐÚNG hình học cabin và gương đang vẽ (drive/driverView.ts, drive/truckCabin.ts), không đoán. Điểm mẫu
// đúng hình bạn trên xe đạp điện đang vẽ (drive/rider.ts, đỉnh mũ 1,87 m): nhãn "không thấy" thì mũ không lộ chút nào.

import { isVisibleToDriver, type ViewChannel } from "../../drive/driverView";
import { riderPoints } from "../../drive/rider";
import { toWorld } from "../../logic/geometry";
import { tractorFrame, trailerFrame } from "../../logic/truck";
import type { PreparedScenario } from "./logic";

/** Thấy qua kính chắn gió, qua gương trái / phải, chỉ qua gương cầu lồi nhỏ, hay không thấy. */
export type SeatView = ViewChannel | "hidden";

/** Cách thấy "tốt" hơn: kính chắn gió > gương lớn > gương cầu lồi (vật hiện rất nhỏ) > không thấy. */
const RANK: Record<SeatView, number> = { direct: 3, left: 2, right: 2, convex: 1, hidden: 0 };

export function seatView(p: PreparedScenario, slotId: string): SeatView {
  const slot = p.scenario.slots.find((s) => s.id === slotId);
  if (!slot) throw new Error(`Không có ô ${slotId}`);
  const c = toWorld(slot.at, p.scenario.front);
  const tf = tractorFrame(p.start);
  const rf = trailerFrame(p.start);
  const pose = { x: tf.x, y: tf.y, h: tf.theta, kx: rf.x, ky: rf.y, th: rf.theta };
  let best: SeatView = "hidden";
  for (const pt of riderPoints(c.x, c.y, p.scenario.front.theta)) {
    const via = isVisibleToDriver(pt, pose).via;
    if (via && RANK[via] > RANK[best]) best = via;
    if (best === "direct") break;
  }
  return best;
}
