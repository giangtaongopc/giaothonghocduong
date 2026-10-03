// GĐ3 – Xe người chơi trong mô phỏng: ga / phanh, chuyển làn từng bước, xi nhan, hướng đi ở ngã tư,
// ô giữ chỗ cho xe người chơi, va chạm. Kèm bất biến: xe máy tính không bao giờ đâm vào xe người chơi
// đi đúng luật, và người chơi lái ẩu cũng không làm xe máy tính chồng lên nhau.

import { describe, expect, it } from "vitest";
import { Rng } from "../logic/random";
import { Autopilot } from "./autopilot";
import { findOverlaps, fingerprint, junctionCoverageViolations } from "./invariants";
import { INTERSECTION } from "./maps/intersection";
import { STRAIGHT_ROAD } from "./maps/straightRoad";
import { buildNetwork } from "./network";
import { MOTORBIKE_PLAYER, playerAccel, playerRoute, emptyCommand } from "./player";
import { DT, TrafficSim, type SimEvent } from "./sim";
import { kmh } from "./specs";

const straight = buildNetwork(STRAIGHT_ROAD);
const ix = buildNetwork(INTERSECTION);

function run(sim: TrafficSim, seconds: number, each?: () => void): void {
  const n = Math.round(seconds / DT);
  for (let i = 0; i < n; i++) {
    each?.();
    sim.step();
  }
}

function soloStraight(u = 0.85, v = 0) {
  const sim = new TrafficSim(straight, { seed: 1, targetCount: 0 });
  const p = sim.addPlayer({ laneId: "B3", s: 20, u, v });
  if (!p) throw new Error("không đặt được xe người chơi");
  const events: SimEvent[] = [];
  sim.onEvent = (e) => events.push(e);
  return { sim, p, v: p.vehicle, events };
}

describe("xe người chơi – ga và phanh", () => {
  it("vặn hết ga: tăng tốc tới tốc độ tối đa và không bao giờ vượt", () => {
    const { sim, p, v } = soloStraight();
    p.cmd.throttle = 1;
    let max = 0;
    run(sim, 30, () => {
      max = Math.max(max, v.v);
    });
    expect(max).toBeLessThanOrEqual(MOTORBIKE_PLAYER.maxSpeed + 1e-9);
    expect(v.v).toBeGreaterThan(0.95 * MOTORBIKE_PLAYER.maxSpeed);
  });

  it("tốc độ tối đa lấy từ cấu hình, không viết cứng", () => {
    const sim = new TrafficSim(straight, { seed: 1, targetCount: 0 });
    const p = sim.addPlayer({ laneId: "B3", s: 20, u: 0.85, settings: { ...MOTORBIKE_PLAYER, maxSpeed: kmh(25) } })!;
    p.cmd.throttle = 1;
    run(sim, 30);
    expect(p.vehicle.v).toBeLessThanOrEqual(kmh(25) + 1e-9);
    expect(p.vehicle.v).toBeGreaterThan(0.95 * kmh(25));
  });

  it("phanh: dừng hẳn, không chạy lùi; phanh thắng ga; nhả ga thì chậm dần", () => {
    expect(playerAccel(5, { ...emptyCommand(), throttle: 1, brake: 1 }, MOTORBIKE_PLAYER)).toBe(-MOTORBIKE_PLAYER.brake);
    expect(playerAccel(5, emptyCommand(), MOTORBIKE_PLAYER)).toBe(-MOTORBIKE_PLAYER.coast);
    expect(playerAccel(0, emptyCommand(), MOTORBIKE_PLAYER)).toBe(0);
    const { sim, p, v } = soloStraight(0.85, 10);
    p.cmd.brake = 1;
    let s0 = v.s;
    run(sim, 4, () => {
      expect(v.v).toBeGreaterThanOrEqual(0);
      expect(v.s).toBeGreaterThanOrEqual(s0);
      s0 = v.s;
    });
    expect(v.v).toBe(0);
    // Quãng phanh từ 10 m/s với 6 m/s²: 100 / 12 ≈ 8,3 m
    expect(v.s - 20).toBeCloseTo(100 / 12, 0);
  });
});

describe("xe người chơi – chuyển làn từng bước", () => {
  it("mỗi lần bấm lượn mượt sang làn con kế bên trong 0,8–1,2 s", () => {
    const { sim, p, v, events } = soloStraight(0.85, 8);
    p.cmd.throttle = 0.3;
    p.cmd.lane = "left";
    let prevU = v.u;
    let maxStep = 0;
    let t = 0;
    run(sim, 2, () => {
      maxStep = Math.max(maxStep, Math.abs(v.u - prevU));
      prevU = v.u;
      if (v.lc) t += DT;
    });
    expect(MOTORBIKE_PLAYER.laneChangeDuration).toBeGreaterThanOrEqual(0.8);
    expect(MOTORBIKE_PLAYER.laneChangeDuration).toBeLessThanOrEqual(1.2);
    expect(t).toBeGreaterThan(0.8 - 2 * DT);
    expect(t).toBeLessThan(1.2 + 2 * DT);
    expect(v.u).toBeCloseTo(-0.85, 6);
    expect(v.lane.id).toBe("B3");
    // Không nhảy: mỗi bước 1/60 s lệch ngang rất ít
    expect(maxStep).toBeLessThan(0.06);
    expect(events.filter((e) => e.kind === "laneChangeStart")).toHaveLength(1);
    expect(events.filter((e) => e.kind === "laneChangeEnd")).toHaveLength(1);
  });

  it("đang lượn thì bỏ qua lệnh chuyển làn mới", () => {
    const { sim, p, v, events } = soloStraight(0.85, 8);
    p.cmd.lane = "left";
    run(sim, 0.4);
    p.cmd.lane = "right";
    run(sim, 1.5);
    expect(v.u).toBeCloseTo(-0.85, 6);
    const blocked = events.filter((e) => e.kind === "laneChangeBlocked");
    expect(blocked).toHaveLength(1);
    expect(blocked[0].reason).toBe("maneuvering");
  });

  it("chỉ đi trong làn xe máy: không lượn sang làn ô tô", () => {
    const { sim, p, v, events } = soloStraight(-0.85, 8);
    p.cmd.lane = "left";
    run(sim, 1.5);
    expect(v.lane.id).toBe("B3");
    expect(v.u).toBeCloseTo(-0.85, 6);
    expect(events.find((e) => e.kind === "laneChangeBlocked")?.reason).toBe("no_lane");
    p.cmd.lane = "right";
    run(sim, 1.5);
    expect(v.u).toBeCloseTo(0.85, 6);
    p.cmd.lane = "right";
    run(sim, 1.5);
    expect(v.u).toBeCloseTo(0.85, 6);
    expect(v.lane.id).toBe("B3");
  });

  it("xi nhan: bật / tắt bằng lệnh, ghi lại đã bật bao lâu khi lượn, lượn xong tự tắt", () => {
    const { sim, p, v, events } = soloStraight(0.85, 8);
    p.cmd.blinker = "left";
    run(sim, 0.1);
    expect(v.signal).toBe("left");
    p.cmd.blinker = "left";
    run(sim, 0.1);
    expect(v.signal).toBe("none");
    p.cmd.blinker = "right";
    run(sim, 0.1);
    p.cmd.blinker = "left";
    run(sim, 1.2);
    expect(v.signal).toBe("left");
    p.cmd.lane = "left";
    run(sim, 1.5);
    const start = events.find((e) => e.kind === "laneChangeStart");
    expect(start?.signalFor).toBeGreaterThan(1.1);
    expect(v.signal).toBe("none");
    // Lượn mà không bật xi nhan: signalFor = 0 (GĐ5 dùng để chấm LANE_CHANGE_NO_SIGNAL)
    p.cmd.lane = "right";
    run(sim, 1.5);
    expect(events.filter((e) => e.kind === "laneChangeStart")[1].signalFor).toBe(0);
  });
});

describe("xe người chơi ở ngã tư", () => {
  function approach(signal: "none" | "right") {
    const sim = new TrafficSim(ix, { seed: 3, targetCount: 0 });
    const p = sim.addPlayer({ laneId: "Bv3", s: 100, u: 0.85, v: 8 })!;
    const events: SimEvent[] = [];
    sim.onEvent = (e) => events.push(e);
    if (signal === "right") p.cmd.blinker = "right";
    p.cmd.throttle = 0.6;
    const lanes: string[] = [];
    let granted = false;
    run(sim, 20, () => {
      if (lanes[lanes.length - 1] !== p.vehicle.lane.id) lanes.push(p.vehicle.lane.id);
      if (p.vehicle.res && !p.vehicle.res.forced) granted = true;
    });
    return { sim, p, lanes, events, granted };
  }

  it("làn xe máy chỉ có hướng đi thẳng và rẽ phải; hướng đi chọn theo xi nhan", () => {
    const a = ix.byId.get("Bv3")!;
    expect(a.next.map((n) => n.turn).sort()).toEqual(["right", "straight"]);
    expect(playerRoute(a, "none", "motorbike")?.id).toBe("Bv3-Br3");
    expect(playerRoute(a, "right", "motorbike")?.id).toBe("Bv3-Dr3");
    // Không có làn rẽ trái cho xe máy → bật xi nhan trái vẫn đi thẳng
    expect(playerRoute(a, "left", "motorbike")?.id).toBe("Bv3-Br3");
  });

  it("không bật xi nhan: đi thẳng qua ngã tư khi đèn xanh, có xin ô đàng hoàng", () => {
    const r = approach("none");
    expect(r.lanes).toEqual(["Bv3", "Bv3-Br3", "Br3"]);
    expect(r.granted).toBe(true);
    expect(r.sim.junctions[0].stats.forcedClaims).toBe(0);
    expect(r.events.some((e) => e.kind === "redLight")).toBe(false);
  });

  it("bật xi nhan phải: rẽ phải, tự giảm tốc vào cua, rẽ xong xi nhan tự tắt", () => {
    const r = approach("right");
    expect(r.lanes).toEqual(["Bv3", "Bv3-Dr3", "Dr3"]);
    expect(r.granted).toBe(true);
    expect(r.p.vehicle.signal).toBe("none");
    expect(r.events.filter((e) => e.kind === "blinker").map((e) => e.dir ?? "none")).toEqual(["right", "none"]);
  });

  it("bật xi nhan phải từ xa: ga vẫn ăn, chỉ tự hãm khi đã gần khúc cua", () => {
    const sim = new TrafficSim(ix, { seed: 3, targetCount: 0 });
    const p = sim.addPlayer({ laneId: "Bv3", s: 5, u: 0.85, v: 11 })!;
    p.cmd.blinker = "right";
    p.cmd.throttle = 1;
    let at60 = 0;
    let inTurn = 0;
    run(sim, 25, () => {
      const v = p.vehicle;
      if (v.lane.id === "Bv3" && at60 === 0 && v.lane.length - v.s < 60) at60 = v.v;
      if (v.lane.id === "Bv3-Dr3") inTurn = Math.max(inTurn, v.v);
    });
    // Còn 60 m tới vạch: vẫn gần tốc độ tối đa (chưa cần hãm)
    expect(at60).toBeGreaterThan(0.97 * MOTORBIKE_PLAYER.maxSpeed);
    // Qua cua không nhanh quá tốc độ an toàn của làn rẽ (cho phép lệch nhỏ lúc vừa vào cua)
    const turn = ix.byId.get("Bv3-Dr3")!;
    expect(inTurn).toBeGreaterThan(0);
    expect(inTurn).toBeLessThan(turn.speedLimit + 0.5);
  });

  it("vượt đèn đỏ: ghi sự kiện, giữ ô cưỡng bức; xe máy tính không được cấp ô trùng cho tới khi trả", () => {
    const sim = new TrafficSim(ix, { seed: 5, targetCount: 30 });
    sim.warmup(31); // Đông–Tây đang xanh, Bắc–Nam đỏ
    const p = sim.addPlayer({ laneId: "Bv3", s: 120, u: 0.85, v: 11 }) ?? sim.addPlayer({ laneId: "Bv3", s: 110, u: -0.85, v: 11 });
    expect(p).not.toBeNull();
    const events: SimEvent[] = [];
    sim.onEvent = (e) => events.push(e);
    p!.cmd.throttle = 1;
    const jn = sim.junctions[0];
    const seen = new Set<object>();
    let badGrants = 0;
    run(sim, 12, () => {
      for (const v of sim.vehicles) {
        const r = v.res;
        if (!r || r.forced || seen.has(r)) continue;
        seen.add(r);
        // Ô mới cấp không được trùng ô đang bị xe người chơi giữ cưỡng bức
        for (const c of r.path.cells) if (jn.forced[c] > 0) badGrants++;
      }
    });
    expect(events.some((e) => e.kind === "redLight")).toBe(true);
    expect(jn.stats.forcedClaims).toBe(1);
    expect(badGrants).toBe(0);
    // Đã ra khỏi nút: trả hết ô cưỡng bức
    expect(jn.forced.every((x) => x === 0)).toBe(true);
  });
});

/** Đưa xe người chơi hết đường sang đầu nhánh kế tiếp (vòng qua 4 hướng). */
function wrapPlayer(sim: TrafficSim, order: string[]): boolean {
  const p = sim.player!;
  const v = p.vehicle;
  if (v.lane.next.length > 0 || v.s < v.lane.length - 3) return false;
  const k = order.findIndex((id) => id[0] === v.lane.id[0]);
  const lane = order[(k + 1) % order.length];
  return sim.movePlayer(lane, [30, 45, 60, 75, 90], v.v);
}
const WRAP = ["Bv3", "Dv3", "Nv3", "Tv3"];

describe("bất biến khi có xe người chơi (10 phút, nhiều seed)", () => {
  it(
    "người chơi đi đúng luật (lái hộ): không va chạm, không chồng xe, ô giữ chỗ phủ kín, không kẹt cứng",
    () => {
      const out = [];
      for (const seed of [11, 12, 13]) {
        const sim = new TrafficSim(ix, { seed, targetCount: 30 });
        sim.warmup(30);
        const p = sim.addPlayer({ laneId: "Bv3", s: 40, u: 0.85, v: 8 }) ?? sim.addPlayer({ laneId: "Nv3", s: 40, u: 0.85, v: 8 });
        const pilot = new Autopilot(sim, new Rng(seed * 7), { laneChanges: true, turnRight: 0.4 });
        let collisions = 0;
        let red = 0;
        let unsafe = 0;
        let changes = 0;
        let crossings = 0;
        let overlapSteps = 0;
        let coverageSteps = 0;
        sim.onEvent = (e) => {
          if (e.id !== p?.vehicle.id) return;
          if (e.kind === "collision") collisions++;
          else if (e.kind === "redLight") red++;
          else if (e.kind === "enterJunction") crossings++;
          else if (e.kind === "laneChangeStart") {
            changes++;
            if (e.unsafe || (e.signalFor ?? 0) < 1) unsafe++;
          }
        };
        run(sim, 600, () => {
          pilot.update();
          wrapPlayer(sim, WRAP);
          if (findOverlaps(sim.vehicles).length > 0) overlapSteps++;
          if (junctionCoverageViolations(sim) > 0) coverageSteps++;
        });
        out.push({
          seed,
          placed: p !== null,
          collisions,
          red,
          unsafe,
          overlapSteps,
          coverageSteps,
          redAi: sim.stats.redLightRuns,
          unreserved: sim.stats.unreservedEntries,
          stuck: sim.stats.maxStoppedGreen < 60,
          forced: sim.junctions[0].stats.forcedClaims,
          crossedOften: crossings >= 8,
          changedLanes: changes >= 10,
        });
      }
      const ok = out.map((r) => ({ ...r, ok: true }));
      expect(out).toEqual(
        ok.map((r) => ({
          seed: r.seed,
          placed: true,
          collisions: 0,
          red: 0,
          unsafe: 0,
          overlapSteps: 0,
          coverageSteps: 0,
          redAi: 0,
          unreserved: 0,
          stuck: true,
          forced: 0,
          crossedOften: true,
          changedLanes: true,
        })),
      );
    },
    240_000,
  );

  it(
    "người chơi lái ẩu (lệnh ngẫu nhiên, vượt đèn đỏ): xe máy tính vẫn không chồng lên nhau",
    () => {
      const out = [];
      for (const seed of [21, 22]) {
        const sim = new TrafficSim(ix, { seed, targetCount: 30 });
        sim.warmup(30);
        const p = sim.addPlayer({ laneId: "Bv3", s: 40, u: 0.85, v: 8 }) ?? sim.addPlayer({ laneId: "Nv3", s: 40, u: 0.85, v: 8 });
        const rng = new Rng(seed);
        let aiOverlapSteps = 0;
        let collisions = 0;
        let coverageSteps = 0;
        let hold = 0;
        sim.onEvent = (e) => {
          if (e.kind === "collision") collisions++;
        };
        run(sim, 600, () => {
          if (!p) return;
          // Đổi lệnh ga / phanh mỗi 0,5–3 s; thỉnh thoảng bấm chuyển làn / xi nhan bừa
          hold -= DT;
          if (hold <= 0) {
            hold = rng.range(0.5, 3);
            const r = rng.next();
            p.cmd.throttle = r < 0.7 ? 1 : 0;
            p.cmd.brake = r > 0.85 ? rng.range(0.3, 1) : 0;
            if (rng.next() < 0.4) p.cmd.lane = rng.next() < 0.5 ? "left" : "right";
            if (rng.next() < 0.3) p.cmd.blinker = rng.next() < 0.5 ? "left" : "right";
          }
          wrapPlayer(sim, WRAP);
          if (p.contacts.length > 0) sim.clearPlayerContacts();
          const pairs = findOverlaps(sim.vehicles).filter(([a, b]) => a !== p.vehicle && b !== p.vehicle);
          if (pairs.length > 0) aiOverlapSteps++;
          if (junctionCoverageViolations(sim) > 0) coverageSteps++;
        });
        out.push({ seed, placed: p !== null, aiOverlapSteps, coverageSteps, stuck: sim.stats.maxStoppedGreen < 60, played: sim.junctions[0].stats.forcedClaims + sim.junctions[0].stats.grants > 0 });
        expect(collisions).toBeGreaterThanOrEqual(0);
      }
      expect(out).toEqual(
        out.map((r) => ({ seed: r.seed, placed: true, aiOverlapSteps: 0, coverageSteps: 0, stuck: true, played: true })),
      );
    },
    240_000,
  );

  it("cùng seed + cùng chuỗi lệnh → cùng kết quả (tất định)", () => {
    const once = () => {
      const sim = new TrafficSim(ix, { seed: 31, targetCount: 25 });
      sim.warmup(20);
      sim.addPlayer({ laneId: "Bv3", s: 40, u: 0.85, v: 8 }) ?? sim.addPlayer({ laneId: "Nv3", s: 40, u: 0.85, v: 8 });
      const pilot = new Autopilot(sim, new Rng(99), { laneChanges: true, turnRight: 0.5 });
      run(sim, 90, () => {
        pilot.update();
        wrapPlayer(sim, WRAP);
      });
      return fingerprint(sim);
    };
    expect(once()).toBe(once());
  });
});
