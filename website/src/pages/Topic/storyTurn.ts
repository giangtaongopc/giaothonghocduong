// Đường rẽ phải của câu chuyện 3D (dùng chung cho hoạt cảnh StoryScene và vùng quét của chế độ "Dễ hiểu"), dữ liệu thuần.
// Container: đi thẳng tới sát vạch dừng rồi rẽ theo khúc cua đã thử không leo lề; xe thân liền: trục sau đi thẳng tới khi
// còn cách làn hướng Đông đúng một bán kính rồi rẽ phải 90°.

import { tractorFrame, trailerFrame, simulate, straight, arc, truckFromFront, TRACTOR_RECT, TRAILER_RECT, type Simulation } from "@/game/logic/truck";
import { BIG_VEHICLES, rigidFromFront, rigidFront, type BigVehicleId } from "@/game/logic/bigVehicles";
import { setHeavy } from "@/game/logic/heavy";
import { NB_TURN_FROM_Y } from "@/game/logic/world";
import { sweptLoops, type BodyPart } from "@/game/logic/sweptArea";
import type { Vec2 } from "@/game/logic/geometry";
import { STORY_FRONT } from "./storySteps";

export const RIGID_TURN_RADIUS = 13.5;

/** Mô phỏng rẽ phải của xe container (đặt xe đang chọn = container trước khi tính). */
export function containerTurnSim(): Simulation {
  setHeavy("container");
  return simulate(truckFromFront(STORY_FRONT), [straight(NB_TURN_FROM_Y - STORY_FRONT.y), arc("right", 14.75, 90), straight(8)]);
}

/** Mô phỏng rẽ phải của xe thân liền (trục sau). */
export function rigidTurnSim(id: Exclude<BigVehicleId, "container">): Simulation {
  const v = BIG_VEHICLES[id];
  const start = rigidFromFront(STORY_FRONT, v.rearAxle);
  const lead = Math.max(0, -1.75 - RIGID_TURN_RADIUS - start.y);
  return simulate(start, [straight(lead), arc("right", RIGID_TURN_RADIUS, 90), straight(8)]);
}

const CACHE = new Map<BigVehicleId, Vec2[][]>();

/**
 * Vùng mặt đường thân xe quét qua khi rẽ phải (toạ độ thế giới, [x, y]) – cùng đường đi với hoạt cảnh. Tính một lần mỗi xe
 * (khoảng vài chục mili-giây).
 */
export function turnSweep(id: BigVehicleId): Vec2[][] {
  const hit = CACHE.get(id);
  if (hit) return hit;
  const bodies: BodyPart[][] = [];
  if (id === "container") {
    const sim = containerTurnSim();
    const tr = { ...TRACTOR_RECT };
    const tl = { ...TRAILER_RECT };
    for (let i = 0; i < sim.states.length; i += 2)
      bodies.push([
        { rect: tr, frame: tractorFrame(sim.states[i]) },
        { rect: tl, frame: trailerFrame(sim.states[i]) },
      ]);
  } else {
    const v = BIG_VEHICLES[id];
    const sim = rigidTurnSim(id);
    const rect = { uMin: -v.width / 2, uMax: v.width / 2, vMin: -v.length, vMax: 0 };
    for (let i = 0; i < sim.states.length; i += 2) bodies.push([{ rect, frame: rigidFront(sim.states[i], v.rearAxle) }]);
  }
  const loops = sweptLoops(bodies);
  CACHE.set(id, loops);
  return loops;
}
