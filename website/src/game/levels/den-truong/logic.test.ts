// Màn "Đến trường an toàn": chạy CẢ LƯỢT không cần trình duyệt với 3 kiểu lái (ghi lệnh qua PlayerCommand như bàn phím
// / nút cảm ứng):
//  - lái cẩn thận (đúng luật, nhường xe container, luôn ở sau đuôi xe): tới trường, 100 điểm → đạt 3 sao là làm được;
//  - lái đúng luật nhưng cứ chạy theo dòng xe (lái hộ): bị trừ điểm vùng mù / chạy song song → bài học có ý nghĩa;
//  - lái ẩu (luôn giữ ga): bị trừ điểm.
// Kèm: bộ chấm công bằng (xe lớn tự tới cạnh lúc bạn đứng chờ thì không bị trừ), cách tính điểm, cổng trường.

import { afterAll, describe, expect, it } from "vitest";
import { DEFAULT_HEAVY, LEVEL_HEAVY_IDS, setHeavy } from "../../logic/heavy";
import { Rng } from "../../logic/random";
import { TRAILER_RECT, TRUCK } from "../../logic/truck";
import { DriveRun, LEG_EXIT, type DriveRunResult } from "../../scenario/run";
import { Autopilot } from "../../traffic/autopilot";
import { projectToLane } from "../../traffic/network";
import { DT } from "../../traffic/sim";
import { LEVEL, PARALLEL, RIDE_MISSION, RIDE_PACE, RIDE_SEED } from "./config";
import { alongside, createRideWorld, exitLane, gateOnLane, RideTracker, rideScore, schoolGate, Streak, type RideExtraEvent } from "./logic";

type Driver = "careful" | "pilot" | "careless";

function setup(seed: number) {
  const w = createRideWorld(24, seed);
  w.sim.checkInvariants = true;
  const run = new DriveRun(w, { role: "motorbike", mission: RIDE_MISSION, ...RIDE_PACE });
  run.install();
  const tracker = new RideTracker();
  tracker.install(run);
  return { w, run, tracker };
}

/** Chơi hết một lượt. */
function play(seed: number, driver: Driver) {
  const { w, run, tracker } = setup(seed);
  const p = w.player;
  const pv = p.vehicle;
  if (driver === "careless") {
    // Luôn giữ ga; bật xi nhan phải trước ngã tư khi chặng này phải rẽ phải (để còn tới được trường)
    let signaled = "";
    w.sim.onBeforeStep = () => {
      p.cmd.throttle = 1;
      p.cmd.brake = 0;
      if (pv.nextLane?.junction && run.legDef.turn === "right" && pv.signal !== "right" && signaled !== pv.lane.id) {
        p.cmd.blinker = "right";
        signaled = pv.lane.id;
      }
    };
  } else {
    const pilot = new Autopilot(w.sim, new Rng(seed), { laneChanges: false, turnRight: 0, turnFor: run.plannedTurn });
    w.sim.onBeforeStep = () => {
      pilot.update();
      if (driver !== "careful") return;
      // Cẩn thận: xe container cùng chiều ở làn bên cạnh mà mình chưa ở hẳn sau đuôi xe (≥ 4 m) và chưa ở hẳn phía
      // trước mũi xe → phanh, để xe lớn đi trước
      for (const c of w.sim.vehicles) {
        if (c.type !== "container" || c === pv) continue;
        const dh = Math.abs(Math.atan2(Math.sin(c.pose.h - pv.pose.h), Math.cos(c.pose.h - pv.pose.h)));
        if (dh > 1.2) continue;
        const fx = Math.cos(c.pose.th);
        const fy = Math.sin(c.pose.th);
        const rx = c.pose.kx + fx * TRAILER_RECT.vMin;
        const ry = c.pose.ky + fy * TRAILER_RECT.vMin;
        const behind = (rx - pv.pose.x) * fx + (ry - pv.pose.y) * fy;
        const lat = Math.abs((pv.pose.x - c.pose.kx) * fy - (pv.pose.y - c.pose.ky) * fx);
        const ahead = (pv.pose.x - c.pose.x) * Math.cos(c.pose.h) + (pv.pose.y - c.pose.y) * Math.sin(c.pose.h);
        if (lat < 6 && behind < 4 && ahead < 3) {
          p.cmd.throttle = 0;
          p.cmd.brake = 1;
        }
      }
    };
  }
  run.begin();
  const limit = Math.round((RIDE_MISSION.maxSeconds + 5) / DT);
  for (let n = 0; n < limit && run.phase !== "finished"; n++) {
    w.sim.step();
    if (run.phase === "legDone") run.nextLeg();
  }
  tracker.close();
  const result = run.result();
  return { w, run, tracker, result, score: rideScore(result, tracker.events, tracker.arrived) };
}

const SEEDS = [RIDE_SEED, 1, 2];
const happened = (r: DriveRunResult) => r.situations.filter((s) => s.presented && s.engaged).length;

describe("cả lượt chơi: đường tới trường qua 3 ngã tư", () => {
  const careful = SEEDS.map((seed) => ({ seed, ...play(seed, "careful") }));
  const pilot = SEEDS.map((seed) => ({ seed, ...play(seed, "pilot") }));
  const careless = SEEDS.map((seed) => ({ seed, ...play(seed, "careless") }));

  it("lái cẩn thận – nhường xe container, luôn ở sau đuôi xe: tới cổng trường, đủ 100 điểm", () => {
    for (const g of careful) {
      expect(g.tracker.arrived, `seed ${g.seed}`).toBe(true);
      expect(g.run.leg, `seed ${g.seed}`).toBe(RIDE_MISSION.legs.length - 1);
      expect(g.result.duration, `seed ${g.seed}`).toBeLessThan(RIDE_MISSION.maxSeconds);
      expect(g.score.score, `seed ${g.seed} ${JSON.stringify(g.score.deductions)}`).toBe(100);
      expect(g.score.mistakes, `seed ${g.seed}`).toEqual([]);
    }
  });

  it("lái đúng luật nhưng cứ chạy theo dòng xe: bị trừ điểm vì ở chỗ tài xế không thấy / chạy song song xe container", () => {
    for (const g of pilot) {
      expect(g.tracker.arrived, `seed ${g.seed}`).toBe(true);
      const ded = g.score.deductions;
      expect((ded.IN_BLIND_ZONE ?? 0) + (ded.PARALLEL_RIDING ?? 0), `seed ${g.seed}`).toBeGreaterThan(20);
      expect(g.score.score, `seed ${g.seed}`).toBeLessThan(80);
      // Không có lỗi lái: không va chạm, không vượt đèn
      for (const c of ["COLLISION", "RED_LIGHT", "YELLOW_LIGHT", "LANE_CHANGE_NO_SIGNAL"]) expect(ded[c], `seed ${g.seed} ${c}`).toBeUndefined();
    }
  });

  it("mỗi lượt có ít nhất 2 tình huống xe container thật sự diễn ra", () => {
    for (const g of pilot) expect(happened(g.result), `seed ${g.seed}`).toBeGreaterThanOrEqual(2);
  });

  it("lái ẩu – luôn giữ ga: bị trừ điểm", () => {
    for (const g of careless) {
      expect(g.score.score, `seed ${g.seed}`).toBeLessThan(80);
      expect(g.score.mistakes.length, `seed ${g.seed}`).toBeGreaterThan(0);
    }
  });

  it("xe tình huống vẫn theo luật: không chồng xe, không vượt đèn đỏ, không vào nút giao khi chưa giữ ô", () => {
    for (const g of [...careful, ...pilot]) {
      expect(g.w.sim.stats.overlaps, `seed ${g.seed}`).toBe(0);
      expect(g.w.sim.stats.redLightRuns, `seed ${g.seed}`).toBe(0);
      expect(g.w.sim.stats.unreservedEntries, `seed ${g.seed}`).toBe(0);
    }
  });

  it("tới trường: xe đạp điện dừng đúng ở cổng trường, cổng nằm bên phải đường", () => {
    for (const g of careful) {
      const gate = schoolGate(g.run);
      expect(gate, `seed ${g.seed}`).not.toBeNull();
      const lane = g.w.net.byId.get(gate!.laneId)!;
      expect(lane.id).toBe(g.w.player.vehicle.lane.id);
      const at = projectToLane(lane, gate!.x, gate!.y);
      expect(at.s).toBeCloseTo(LEG_EXIT, 1);
      expect(at.u).toBeGreaterThan(lane.width / 2);
    }
  });

  it("lỗi gửi lên máy chủ đúng định dạng, đều có lời giải thích", () => {
    for (const g of [...careful, ...pilot, ...careless]) {
      for (const m of g.score.mistakes) {
        expect(m.code).toMatch(/^[A-Z_]{2,40}$/);
        expect(LEVEL.mistakeInfo[m.code], m.code).toBeDefined();
        expect(m.t).toBeLessThanOrEqual(g.result.duration + 0.05);
      }
    }
  });
});

describe("bộ chấm công bằng", () => {
  it("chỉ tính thời gian khi bạn đang chạy hoặc tự chạy vào; mỗi lần được tha một ít giây đầu", () => {
    const out: RideExtraEvent[] = [];
    // Xe lớn tự tới cạnh lúc bạn đứng chờ: không tính
    const s = new Streak("IN_BLIND_ZONE", 1);
    for (let i = 0; i < 50; i++) s.update(true, i * 0.1, 0.1, false, () => false, out);
    s.close(out);
    expect(out).toEqual([]);
    // Bạn tự chạy vào rồi dừng ở đó: tính cả lúc đứng
    for (let i = 0; i < 30; i++) s.update(true, 10 + i * 0.1, 0.1, i < 5, () => true, out);
    s.close(out);
    expect(out).toEqual([{ code: "IN_BLIND_ZONE", t: 10, dur: 3 }]);
    // Đèn xanh, xe lớn chạy mà bạn chạy song song theo: tính lúc đang chạy
    const p = new Streak("PARALLEL_RIDING", PARALLEL.grace);
    for (let i = 0; i < 60; i++) p.update(true, 20 + i * 0.1, 0.1, i >= 20, () => false, out);
    p.close(out);
    expect(out[1]).toEqual({ code: "PARALLEL_RIDING", t: 20, dur: 4 });
    // Ngắn hơn thời gian được tha: không ghi lỗi
    const q = new Streak("PARALLEL_RIDING", PARALLEL.grace);
    for (let i = 0; i < Math.floor(PARALLEL.grace * 10) - 2; i++) q.update(true, 40 + i * 0.1, 0.1, true, () => true, out);
    q.close(out);
    expect(out).toHaveLength(2);
  });

  it("xe container tự chạy tới dừng ngay cạnh lúc bạn đứng yên: không bị trừ điểm", () => {
    const { w, run, tracker } = setup(RIDE_SEED);
    const p = w.player;
    w.sim.onBeforeStep = () => {
      p.cmd.throttle = 0;
      p.cmd.brake = 1;
    };
    run.begin();
    // Xe container sau lưng ở làn bên cạnh, chạy lên ngang bạn
    const c = w.sim.placeVehicle({ type: "container", laneId: "Bv2", s: p.vehicle.s - 22, v: 6, clearFront: 2, clearBack: 4, evict: true });
    expect(c).not.toBeNull();
    // giữ làn (xe tải ngắn hay tự chuyển sang làn trái để vượt – test này cần xe lớn chạy ngang qua bạn)
    if (c) c.cooldown = 1e6;
    let beside = 0;
    for (let n = 0; n < Math.round(25 / DT); n++) {
      w.sim.step();
      if (c && alongside(p.vehicle, c)) beside++;
    }
    tracker.close();
    expect(beside * DT, "xe container có chạy ngang qua bạn").toBeGreaterThan(1);
    expect(tracker.events).toEqual([]);
  });
});

describe("điểm màn", () => {
  const base: DriveRunResult = {
    role: "motorbike",
    autopilot: false,
    events: [
      { code: "IN_BLIND_ZONE", t: 5, dur: 9 },
      { code: "COLLISION", t: 20 },
      { code: "RED_LIGHT", t: 30 },
    ],
    score: { score: 0, deductions: {}, bonus: 0, mistakeCount: 0 },
    clip: null,
    situations: [],
    laneChanges: 0,
    signaledChanges: 0,
    duration: 120,
  };

  it("100 − lỗi lái − vùng mù (bộ chấm của màn) − chạy song song − chưa tới trường; vùng mù của bộ chấm chung bị bỏ qua", () => {
    const extra: RideExtraEvent[] = [
      { code: "IN_BLIND_ZONE", t: 12, dur: 3.5 },
      { code: "PARALLEL_RIDING", t: 40, dur: 8 },
    ];
    const r = rideScore(base, extra, false);
    // chạy song song 8 giây: (8 − 1,5 giây được tha) × 3 điểm = 19,5 → 20
    expect(r.deductions).toEqual({ COLLISION: 25, RED_LIGHT: 20, IN_BLIND_ZONE: 10, PARALLEL_RIDING: 20, NOT_ARRIVED: 10 });
    expect(r.score).toBe(15);
    expect(r.mistakes.map((m) => m.code)).toEqual(["IN_BLIND_ZONE", "COLLISION", "RED_LIGHT", "PARALLEL_RIDING", "NOT_ARRIVED"]);
    expect(r.mistakes.map((m) => m.t)).toEqual([12, 20, 30, 40, 120]);
  });

  it("mức trừ tối đa: chạy song song 30, vùng mù 40; tới trường thì không trừ; đi chậm không bị trừ", () => {
    const extra: RideExtraEvent[] = [
      { code: "PARALLEL_RIDING", t: 1, dur: 60 },
      { code: "IN_BLIND_ZONE", t: 70, dur: 50 },
    ];
    const slow = { ...base, events: [], duration: RIDE_MISSION.maxSeconds - 1 };
    const r = rideScore(slow, extra, true);
    expect(r.deductions).toEqual({ PARALLEL_RIDING: 30, IN_BLIND_ZONE: 40 });
    expect(r.score).toBe(30);
    expect(rideScore(slow, [], true).score).toBe(100);
  });
});

describe("hình học", () => {
  it("ngang hông xe container: tính cả hai làn con của làn xe máy, không tính lúc ở hẳn trước mũi / sau đuôi xe", () => {
    // Phố không gắn lượt chơi (không có xe tình huống chiếm chỗ)
    const w = createRideWorld(24, RIDE_SEED);
    const pv = w.player.vehicle;
    const place = (front: number) => {
      const c = w.sim.placeVehicle({ type: "container", laneId: "Bv2", s: pv.s + front, v: 0, clearFront: 0, clearBack: 0, evict: true });
      expect(c, `đặt xe container ở ${front} m`).not.toBeNull();
      return c;
    };
    const side = place(TRUCK.length / 2 + 0.5); // ngang giữa thân xe lớn
    expect(side && alongside(pv, side)).toBe(true);
    const ahead = place(40);
    expect(ahead && alongside(pv, ahead)).toBe(false);
    const behind = place(-25);
    expect(behind && alongside(pv, behind)).toBe(false);
  });

  it("cổng trường ở bên phải làn ra khi rẽ phải, đúng chỗ kết thúc chặng", () => {
    const { w } = setup(RIDE_SEED);
    const approach = w.net.byId.get("Nv3")!;
    const out = exitLane(approach, "right")!;
    expect(out).not.toBeNull();
    // Rẽ phải: hướng làn ra quay theo chiều kim đồng hồ so với hướng làn vào
    const a = approach.points[approach.points.length - 1];
    const a0 = approach.points[approach.points.length - 2];
    const b0 = out.points[0];
    const b1 = out.points[1];
    const cross = (a.x - a0.x) * (b1.y - b0.y) - (a.y - a0.y) * (b1.x - b0.x);
    expect(cross).toBeLessThan(0);
    const g = gateOnLane(out);
    const at = projectToLane(out, g.x, g.y);
    expect(at.s).toBeCloseTo(LEG_EXIT, 1);
    expect(at.u).toBeGreaterThan(out.width / 2 + 1);
  });
});

// GĐ5 vùng mù hình học: màn chọn được cả 6 loại xe lớn – xe lớn trong dòng xe là xe đang chọn (heavy.ts).
describe("cả 6 loại xe lớn", () => {
  afterAll(() => setHeavy(DEFAULT_HEAVY));
  for (const id of LEVEL_HEAVY_IDS)
    it(`${id}: lái cẩn thận tới trường đủ 100 điểm; chạy theo dòng xe bị trừ điểm vì vùng mù / chạy song song`, () => {
      setHeavy(id);
      const careful = play(RIDE_SEED, "careful");
      expect(careful.tracker.arrived).toBe(true);
      expect(careful.score.score, JSON.stringify(careful.score.deductions)).toBe(100);
      const pilot = play(RIDE_SEED, "pilot");
      expect(pilot.score.score, JSON.stringify(pilot.score.deductions)).toBeLessThan(100);
    }, 120_000);
});
