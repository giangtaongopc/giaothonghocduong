// Vai người đi xe hai bánh – 4 loại xe (riders.ts): cùng nhiệm vụ 3 chặng, cùng mô phỏng, chỉ khác thông số lái.
// Chạy cả lượt chơi không cần trình duyệt (xe người chơi do lái hộ điều khiển) cho từng loại xe:
//  - đi hết 3 chặng trong thời gian của nhiệm vụ, kể cả xe đạp chậm nhất;
//  - các tình huống điểm mù vẫn thật sự diễn ra (xe tải giữ được vị trí so với xe chậm);
//  - xe không bao giờ vượt tốc độ tối đa của loại xe (xe đạp điện: 25 km/h – động cơ ngắt);
//  - lái đúng luật không bị ghi lỗi xi nhan / đèn / va chạm.

import { describe, expect, it } from "vitest";
import { LAW36 } from "@/content/law36";
import { Rng } from "../logic/random";
import { Autopilot } from "../traffic/autopilot";
import { DT } from "../traffic/sim";
import { DriveRun } from "../scenario/run";
import { MISSIONS } from "../scenario/missions";
import { createMotorbikeWorld } from "../scenario/worlds";
import { applyRider, DEFAULT_RIDER, riderById, RIDERS, type RiderSpec } from "./riders";

function play(rider: RiderSpec, seed: number) {
  const w = createMotorbikeWorld(30, seed);
  applyRider(w.player, rider);
  w.sim.checkInvariants = true;
  const run = new DriveRun(w, { role: "motorbike" });
  run.install();
  const pilot = new Autopilot(w.sim, new Rng(seed), { laneChanges: true, turnRight: 0, turnFor: run.plannedTurn });
  let top = 0;
  w.sim.onBeforeStep = () => pilot.update();
  run.begin();
  const limit = Math.round((run.mission.maxSeconds + 5) / DT);
  for (let n = 0; n < limit && run.phase !== "finished"; n++) {
    w.sim.step();
    top = Math.max(top, w.player.vehicle.v);
    if (run.phase === "legDone") run.nextLeg();
  }
  return { run, result: run.result(), top, overlaps: w.sim.stats.overlaps, redLightRuns: w.sim.stats.redLightRuns };
}

describe("4 loại xe hai bánh", () => {
  it("thông số: đủ 4 xe, mã không trùng, xe đạp điện tối đa đúng 25 km/h, xe đạp không gương báo rẽ bằng tay", () => {
    expect(RIDERS.map((r) => r.id)).toEqual(["xe-dap", "xe-dap-dien", "xe-may-dien", "xe-gan-may"]);
    expect(riderById(DEFAULT_RIDER)).not.toBeNull();
    expect(riderById("khong-co")).toBeNull();
    const kmh = (r: RiderSpec) => Math.round(r.settings.maxSpeed * 3.6 * 1000) / 1000;
    expect(kmh(riderById("xe-dap-dien") as RiderSpec)).toBe(25);
    const bike = riderById("xe-dap") as RiderSpec;
    expect(bike.mirrors).toBe(false);
    expect(bike.signal).toBe("hand");
    expect(bike.dash).toBe("none");
    for (const r of RIDERS) for (const k of r.law) expect(LAW36[k], `${r.id}: ${k}`).toBeDefined();
    // Căn cứ 25 km/h nằm đúng trong đoạn luật trích kèm xe đạp điện
    expect(LAW36.D34_K2_B.lines.join(" ")).toContain("25 km/h");
  });

  for (const rider of RIDERS) {
    it(`${rider.name}: đi hết 3 chặng, có tình huống điểm mù, không vượt tốc độ tối đa, lái đúng luật không bị lỗi`, () => {
      for (const seed of [1, 2]) {
        const g = play(rider, seed);
        const tag = `${rider.id} seed ${seed}`;
        expect(g.run.phase, tag).toBe("finished");
        expect(g.run.leg, tag).toBe(MISSIONS.motorbike.legs.length - 1);
        expect(g.result.duration, tag).toBeLessThan(MISSIONS.motorbike.maxSeconds);
        expect(g.result.situations.filter((s) => s.presented && s.engaged).length, tag).toBeGreaterThanOrEqual(2);
        expect(g.top, tag).toBeLessThanOrEqual(rider.settings.maxSpeed + 1e-6);
        expect(g.overlaps, tag).toBe(0);
        expect(g.redLightRuns, tag).toBe(0);
        const codes = new Set(g.result.events.map((e) => e.code));
        for (const c of ["LANE_CHANGE_NO_SIGNAL", "RED_LIGHT", "COLLISION"] as const) expect(codes.has(c), `${tag}: ${c}`).toBe(false);
      }
    }, 60_000);
  }
});
