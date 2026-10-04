// Dựng "thế giới" của chế độ lái (mạng đường, mô phỏng, xe người chơi) cho từng vai – thuần TypeScript, dùng
// chung cho trang chơi và cho test (chạy cả lượt chơi không cần trình duyệt).

import { buildNetwork, type Network } from "../traffic/network";
import { makeIntersection } from "../traffic/maps/intersection";
import type { PlayerState } from "../traffic/player";
import { TrafficSim } from "../traffic/sim";

export interface DriveWorld {
  net: Network;
  sim: TrafficSim;
  player: PlayerState;
}

/** Bản đồ chế độ lái: ngã tư GĐ2 với nhánh dài hơn để có thời gian chạy trong dòng xe trước khi tới ngã tư. */
export const DRIVE_ARM = 220;
/** Thứ tự các nhánh khi sang chặng mới: đi tiếp từ đầu nhánh kế tiếp (B = lên Bắc, D = sang Đông…). */
export const WRAP = ["B", "D", "N", "T"] as const;

export const MOTORBIKE_SEED = 2026;
export const CONTAINER_SEED = 2027;

/** Vai xe máy: nhánh người chơi đang đi được sinh xe dày gấp chừng này lần – luôn có xe phía sau trong gương. */
const MOTORBIKE_BOOST = 3;

export function boostMotorbikeArm(sim: TrafficSim, dir: string): void {
  sim.setSpawnBoost(Object.fromEntries([1, 2, 3].map((i) => [`${dir}v${i}`, MOTORBIKE_BOOST])));
}

/** Vai container: sinh nhiều xe máy ở làn sát lề (chạy song song bên phải container) và thêm xe ở làn ô tô. */
export function boostContainerArm(sim: TrafficSim, dir: string): void {
  sim.setSpawnBoost({ [`${dir}v1`]: 1.5, [`${dir}v2`]: 1.5, [`${dir}v3`]: 4 });
}

export function createMotorbikeWorld(vehicles: number, seed = MOTORBIKE_SEED): DriveWorld {
  const net = buildNetwork(makeIntersection({ armLength: DRIVE_ARM }));
  const sim = new TrafficSim(net, { seed, targetCount: vehicles });
  boostMotorbikeArm(sim, "B");
  sim.warmup(60);
  for (const s of [60, 75, 90, 45, 105]) {
    for (const u of [0.85, -0.85]) {
      const player = sim.addPlayer({ laneId: "Bv3", s, u, v: 0 });
      if (player) return { net, sim, player };
    }
  }
  throw new Error("Không đặt được xe người chơi");
}

export function createContainerWorld(vehicles: number, seed = CONTAINER_SEED): DriveWorld {
  const net = buildNetwork(makeIntersection({ armLength: DRIVE_ARM }));
  const sim = new TrafficSim(net, { seed, targetCount: vehicles });
  boostContainerArm(sim, "B");
  sim.warmup(60);
  for (const s of [115, 130, 100, 145, 85]) {
    const player = sim.addPlayer({ type: "container", laneId: "Bv2", s, v: 0 });
    if (player) return { net, sim, player };
  }
  throw new Error("Không đặt được xe người chơi");
}
