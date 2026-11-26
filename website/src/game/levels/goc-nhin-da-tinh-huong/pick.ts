// Người chơi chạm vào màn hình trúng người đi đường nào – qua kính hay trong gương nào. Người đi đường đang di chuyển,
// nên tính theo đúng chỗ họ đứng LÚC CHẠM; chỉ những điểm THẤY ĐƯỢC (phép tính tầm nhìn chung) mới tạo thành ảnh để chạm,
// ảnh trong gương lật ngang như gương thật (dùng lại phép chiếu của màn "Ngồi ghế tài xế").

import type * as THREE from "three";
import type { ViewChannel } from "../../drive/driverView";
import { bikeScreenBox, cabinRig, distToPolygon, mirrorOnScreen, poseOf, type BikeSight, type MirrorId, type MirrorRig } from "../ghe-tai-xe/logic";
import type { Run } from "./sim";
import { actorSight } from "./sight";

export interface ActorPick {
  actor: string | null;
  channel: ViewChannel;
  mirror: MirrorId | null;
  /** Thấy qua đâu của từng người lúc chạm (để chấm "đã thấy" đúng kênh). */
  sights: Record<string, BikeSight>;
}

const MIRROR_PAD = 6;

export function sightsNow(run: Run): Record<string, BikeSight> {
  const pose = poseOf(run.truck);
  const out: Record<string, BikeSight> = {};
  run.sc.actors.forEach((a, i) => {
    const st = run.actors[i];
    out[a.id] = actorSight(a.kind, st.x, st.y, st.theta, pose);
  });
  return out;
}

export function pickActor(tap: { x: number; y: number }, run: Run, cam: THREE.Camera, width: number, height: number, tolerance: number): ActorPick {
  const rig = cabinRig(poseOf(run.truck));
  let mirror: MirrorRig | null = null;
  let mirrorDist = Infinity;
  for (const m of rig.mirrors) {
    const poly = mirrorOnScreen(m, cam, width, height);
    if (!poly) continue;
    const d = distToPolygon(tap, poly);
    if (d <= MIRROR_PAD && d < mirrorDist) {
      mirror = m;
      mirrorDist = d;
    }
  }
  const channel: ViewChannel = mirror ? mirror.id : "direct";
  const sights = sightsNow(run);
  let actor: string | null = null;
  let best = Infinity;
  for (const a of run.sc.actors) {
    const box = bikeScreenBox(sights[a.id], channel, cam, rig, width, height);
    if (!box) continue;
    const dx = Math.max(box.x0 - tap.x, 0, tap.x - box.x1);
    const dy = Math.max(box.y0 - tap.y, 0, tap.y - box.y1);
    const d = Math.hypot(dx, dy);
    if (d > tolerance) continue;
    const score = d * 4 + Math.hypot((box.x0 + box.x1) / 2 - tap.x, (box.y0 + box.y1) / 2 - tap.y);
    if (score < best) {
      best = score;
      actor = a.id;
    }
  }
  return { actor, channel, mirror: mirror ? mirror.id : null, sights };
}
