// GĐ4 – Xe container của người chơi trong mô phỏng: giữ làn bằng pure pursuit, chuyển làn chậm như xe lớn,
// không vào làn xe máy, rẽ theo xi nhan với rơ-moóc cắt vào trong cua, ô giữ chỗ phủ kín thân xe thật,
// chế độ tự lái 10 phút không va chạm.

import { describe, expect, it } from "vitest";
import { Rng } from "../logic/random";
import { Autopilot } from "./autopilot";
import { findOverlaps, fingerprint, junctionCoverageViolations } from "./invariants";
import { INTERSECTION } from "./maps/intersection";
import { buildNetwork } from "./network";
import { CONTAINER_PLAYER } from "./player";
import { DT, TrafficSim, type SimEvent } from "./sim";
import { setHeavy } from "../logic/heavy";

// Các test này kiểm động học XE CONTAINER có rơ-moóc (vẫn là một lựa chọn; mặc định xe tải)
setHeavy("container");

const ix = buildNetwork(INTERSECTION);

function run(sim: TrafficSim, seconds: number, each?: () => void): void {
  const n = Math.round(seconds / DT);
  for (let i = 0; i < n; i++) {
    each?.();
    sim.step();
  }
}

function solo(laneId: string, s: number, v: number) {
  const sim = new TrafficSim(ix, { seed: 4, targetCount: 0 });
  const p = sim.addPlayer({ type: "container", laneId, s, v });
  if (!p) throw new Error("không đặt được xe");
  const events: SimEvent[] = [];
  sim.onEvent = (e) => events.push(e);
  return { sim, p, v: p.vehicle, events };
}

describe("container người chơi – giữ làn và chuyển làn", () => {
  it("chạy thẳng: tự giữ đúng tim làn, tăng tốc chậm, không vượt tốc độ tối đa", () => {
    const { sim, p, v } = solo("Bv2", 10, 0);
    p.cmd.throttle = 1;
    let maxU = 0;
    let maxV = 0;
    let at5 = 0;
    let t = 0;
    run(sim, 14, () => {
      t += DT;
      maxU = Math.max(maxU, Math.abs(v.u));
      maxV = Math.max(maxV, v.v);
      if (at5 === 0 && t >= 5) at5 = v.v;
    });
    expect(v.lane.id).toBe("Bv2");
    expect(maxU).toBeLessThan(0.05);
    expect(maxV).toBeLessThanOrEqual(CONTAINER_PLAYER.maxSpeed + 1e-9);
    // Xe nặng: sau 5 s vẫn chưa tới 15 km/h
    expect(at5).toBeLessThan(15 / 3.6);
  });

  it("phanh: quãng phanh dài hơn xe máy nhiều", () => {
    const { sim, p, v } = solo("Bv2", 10, 10);
    const s0 = v.s;
    p.cmd.brake = 1;
    run(sim, 6);
    expect(v.v).toBe(0);
    // 10 m/s, phanh 3,2 m/s² → khoảng 15,6 m (xe máy cùng tốc độ: 8,3 m)
    expect(v.s - s0).toBeGreaterThan(14);
  });

  it("chuyển làn từng bước: sang làn ô tô bên trái trong ~4,5 s, vô lăng xoay mượt có giới hạn", () => {
    const { sim, p, v, events } = solo("Bv2", 10, 8);
    p.cmd.throttle = 0.4;
    p.cmd.lane = "left";
    let maxSteer = 0;
    let prevSteer = 0;
    let maxRate = 0;
    run(sim, 7, () => {
      const k = p.truck!;
      maxSteer = Math.max(maxSteer, Math.abs(k.steer));
      maxRate = Math.max(maxRate, Math.abs(k.steer - prevSteer) / DT);
      prevSteer = k.steer;
    });
    expect(v.lane.id).toBe("Bv1");
    expect(Math.abs(v.u)).toBeLessThan(0.15);
    expect(maxSteer).toBeLessThan(p.kin!.maxSteer);
    expect(maxRate).toBeLessThanOrEqual(p.kin!.maxSteerRate + 1e-9);
    const start = events.find((e) => e.kind === "laneChangeStart");
    const end = events.find((e) => e.kind === "laneChangeEnd");
    expect(end!.t - start!.t).toBeCloseTo(CONTAINER_PLAYER.laneChangeDuration, 1);
  });

  it("không vào làn xe máy, không cắt qua đoạn vạch liền trước ngã tư", () => {
    const a = solo("Bv2", 10, 6);
    a.p.cmd.lane = "right";
    run(a.sim, 0.5);
    expect(a.events.find((e) => e.kind === "laneChangeBlocked")?.reason).toBe("no_lane");
    const b = solo("Bv2", 130, 3); // còn 20 m tới vạch dừng: đang trong đoạn vạch liền
    b.p.cmd.lane = "left";
    run(b.sim, 0.5);
    expect(b.events.find((e) => e.kind === "laneChangeBlocked")?.reason).toBe("solid_line");
    expect(b.v.lane.id).toBe("Bv2");
  });
});

describe("container người chơi ở ngã tư", () => {
  it("bật xi nhan phải: rẽ phải, rơ-moóc cắt vào phía trong cua hơn đầu xe (off-tracking > 0)", () => {
    const { sim, p, v, events } = solo("Bv2", 60, 6);
    p.cmd.blinker = "right";
    p.cmd.throttle = 0.5;
    const lanes: string[] = [];
    let granted = false;
    // Tâm cung rẽ phải của làn 2 hướng Bắc: (17,5; −17,5)
    const cx = 17.5;
    const cy = -17.5;
    let rFront = Infinity;
    let rTrailer = Infinity;
    run(sim, 40, () => {
      if (lanes[lanes.length - 1] !== v.lane.id) lanes.push(v.lane.id);
      if (v.res && !v.res.forced) granted = true;
      const k = p.truck!;
      const tx = k.x - Math.cos(k.tt) * p.kin!.trailerBase;
      const ty = k.y - Math.sin(k.tt) * p.kin!.trailerBase;
      if (v.lane.id === "Bv2-Dr2" || (v.lane.id === "Dr2" && v.s < 25)) {
        rFront = Math.min(rFront, Math.hypot(v.pose.x - cx, v.pose.y - cy));
        rTrailer = Math.min(rTrailer, Math.hypot(tx - cx, ty - cy));
      }
    });
    expect(lanes.slice(0, 3)).toEqual(["Bv2", "Bv2-Dr2", "Dr2"]);
    expect(granted).toBe(true);
    expect(sim.junctions[0].stats.forcedClaims).toBe(0);
    expect(rFront - rTrailer).toBeGreaterThan(2);
    expect(v.signal).toBe("none");
    expect(events.some((e) => e.kind === "redLight")).toBe(false);
  });
});

/** Hết đường: sang đầu nhánh kế tiếp, làn 2 (làn ô tô sát làn xe máy). */
function wrapTruck(sim: TrafficSim): void {
  const v = sim.player!.vehicle;
  if (v.lane.next.length > 0 || v.s < v.lane.length - 3) return;
  const order = ["B", "D", "N", "T"];
  const k = order.indexOf(v.lane.id[0]);
  for (let i = 1; i <= 4; i++) if (sim.movePlayer(`${order[(k + i) % 4]}v2`, [40, 55, 70, 85, 100], v.v)) return;
}

describe("container người chơi – tự lái 10 phút, nhiều seed", () => {
  it(
    "không va chạm, không chồng xe, ô giữ chỗ phủ kín thân xe thật, không vượt đèn đỏ, không kẹt cứng",
    () => {
      const out = [];
      for (const seed of [41, 42, 43]) {
        const sim = new TrafficSim(ix, { seed, targetCount: 30 });
        sim.warmup(30);
        let p = null;
        for (const s of [40, 60, 80, 20]) {
          p = sim.addPlayer({ type: "container", laneId: "Bv2", s, v: 6 });
          if (p) break;
        }
        const pilot = new Autopilot(sim, new Rng(seed), { laneChanges: false, turnRight: 0.6 });
        let collisions = 0;
        let red = 0;
        let crossings = 0;
        let rights = 0;
        let overlapSteps = 0;
        let coverageSteps = 0;
        sim.onEvent = (e) => {
          if (e.id !== p?.vehicle.id) return;
          if (e.kind === "collision") collisions++;
          else if (e.kind === "redLight") red++;
          else if (e.kind === "enterJunction") {
            crossings++;
            if (p.vehicle.nextLane?.turn === "right" || p.vehicle.lane.turn === "right") rights++;
          }
        };
        run(sim, 600, () => {
          pilot.update();
          wrapTruck(sim);
          if (findOverlaps(sim.vehicles).length > 0) overlapSteps++;
          if (junctionCoverageViolations(sim) > 0) coverageSteps++;
        });
        out.push({
          seed,
          placed: p !== null,
          collisions,
          red,
          overlapSteps,
          coverageSteps,
          forced: sim.junctions[0].stats.forcedClaims,
          stuck: sim.stats.maxStoppedGreen < 60,
          crossedOften: crossings >= 6,
          turnedRight: rights >= 2,
        });
      }
      expect(out).toEqual(
        out.map((r) => ({
          seed: r.seed,
          placed: true,
          collisions: 0,
          red: 0,
          overlapSteps: 0,
          coverageSteps: 0,
          forced: 0,
          stuck: true,
          crossedOften: true,
          turnedRight: true,
        })),
      );
    },
    300_000,
  );

  it("cùng seed + cùng chuỗi lệnh → cùng kết quả (tất định)", () => {
    const once = () => {
      const sim = new TrafficSim(ix, { seed: 51, targetCount: 25 });
      sim.warmup(20);
      sim.addPlayer({ type: "container", laneId: "Bv2", s: 40, v: 6 }) ?? sim.addPlayer({ type: "container", laneId: "Bv2", s: 70, v: 6 });
      const pilot = new Autopilot(sim, new Rng(7), { laneChanges: false, turnRight: 0.5 });
      run(sim, 90, () => {
        pilot.update();
        wrapTruck(sim);
      });
      return fingerprint(sim);
    };
    expect(once()).toBe(once());
  });
});
