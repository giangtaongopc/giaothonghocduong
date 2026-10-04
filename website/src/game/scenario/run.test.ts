// GĐ5 – Nghiệm thu kịch bản điểm mù: chạy CẢ LƯỢT CHƠI không cần trình duyệt (xe người chơi do lái hộ hoặc
// "người chơi ẩu" điều khiển, ghi lệnh qua PlayerCommand như bàn phím / nút cảm ứng).
//  - Mỗi lượt có ≥ 2 tình huống điểm mù thật sự diễn ra (xe tình huống tới sát người chơi).
//  - Xe tình huống vẫn tuân thủ luật làn, đèn, ô giữ chỗ; không chồng xe.
//  - Đoạn phát lại chứa đúng khoảnh khắc nguy hiểm nhất của cả lượt.
//  - Chấm đúng: lái cẩn thận không bị lỗi lái; lái ẩu bị ghi lỗi; tự lái bấm "CÓ XE!" đúng lúc thì không bỏ sót.

import { describe, expect, it } from "vitest";
import { Rng } from "../logic/random";
import type { DriveRole } from "../logic/scoring";
import type { ReplayFrame } from "../replay/recorder";
import { Autopilot } from "../traffic/autopilot";
import { DT } from "../traffic/sim";
import { DriveRun, type DriveRunResult } from "./run";
import { MISSIONS } from "./missions";
import { createContainerWorld, createMotorbikeWorld } from "./worlds";

type Driver = "pilot" | "careless";

interface Played {
  seed: number;
  run: DriveRun;
  result: DriveRunResult;
  frames: ReplayFrame[];
  overlaps: number;
  redLightRuns: number;
  unreservedEntries: number;
}

/** Chơi hết một lượt. spotter: bấm "CÓ XE!" mỗi 0,25 s (người quan sát chăm chú). */
function play(role: DriveRole, seed: number, opts: { driver?: Driver; autopilot?: boolean; spotter?: boolean } = {}): Played {
  const driver = opts.driver ?? "pilot";
  const w = role === "motorbike" ? createMotorbikeWorld(30, seed) : createContainerWorld(30, seed);
  w.sim.checkInvariants = true;
  const run = new DriveRun(w, { role, autopilot: opts.autopilot ?? false });
  run.install();
  const frames: ReplayFrame[] = [];
  const record = run.recorder.record.bind(run.recorder);
  run.recorder.record = (f) => {
    frames.push(f);
    record(f);
  };
  const p = w.player;
  if (driver === "pilot") {
    const pilot = new Autopilot(w.sim, new Rng(seed), { laneChanges: role === "motorbike", turnRight: 0, turnFor: run.plannedTurn });
    w.sim.onBeforeStep = () => pilot.update();
  } else {
    // Người chơi ẩu: luôn giữ ga, bật xi nhan phải ngay khi vào làn sắp tới ngã tư nếu chặng này phải rẽ phải
    let signaled = "";
    w.sim.onBeforeStep = () => {
      p.cmd.throttle = 1;
      p.cmd.brake = 0;
      const v = p.vehicle;
      if (v.nextLane?.junction && run.legDef.turn === "right" && v.signal !== "right" && signaled !== v.lane.id) {
        p.cmd.blinker = "right";
        signaled = v.lane.id;
      }
    };
  }
  run.begin();
  const limit = Math.round((run.mission.maxSeconds + 5) / DT);
  for (let n = 0; n < limit && run.phase !== "finished"; n++) {
    w.sim.step();
    if (opts.spotter && n % 15 === 0) run.spot();
    if (run.phase === "legDone") run.nextLeg();
  }
  return {
    seed,
    run,
    result: run.result(),
    frames,
    overlaps: w.sim.stats.overlaps,
    redLightRuns: w.sim.stats.redLightRuns,
    unreservedEntries: w.sim.stats.unreservedEntries,
  };
}

const SEEDS = [1, 2, 3];
const situationsHappened = (r: DriveRunResult) => r.situations.filter((s) => s.presented && s.engaged).length;

/** Đoạn phát lại có đỉnh = khung nguy hiểm nhất (sớm nhất) trong TOÀN BỘ các khung đã ghi của lượt. */
function expectPeak(g: Played): void {
  const max = Math.max(...g.frames.map((f) => f.danger));
  expect(max, `seed ${g.seed}`).toBeGreaterThan(0);
  const first = g.frames.find((f) => f.danger === max) as ReplayFrame;
  const clip = g.result.clip;
  expect(clip, `seed ${g.seed}`).not.toBeNull();
  if (!clip) return;
  expect(clip.danger).toBe(max);
  expect(clip.peakT).toBe(first.t);
  expect(clip.frames[clip.peak]).toBe(first);
  expect(clip.frames[0].t).toBeGreaterThanOrEqual(first.t - 6 - 1e-9);
  expect(clip.frames[clip.frames.length - 1].t).toBeLessThanOrEqual(first.t + 4 + 1e-9);
  // Có đủ 6 giây trước đỉnh (trừ khi đỉnh nằm ngay đầu lượt)
  expect(clip.frames[0].t).toBeLessThanOrEqual(Math.max(g.frames[0].t, first.t - 5.9));
}

describe("vai xe máy – kịch bản điểm mù trong giao thông tự do", () => {
  const games = SEEDS.map((seed) => play("motorbike", seed));

  it("mỗi lượt đi hết 3 chặng, có ≥ 2 tình huống điểm mù thật sự diễn ra", () => {
    for (const g of games) {
      expect(g.run.phase, `seed ${g.seed}`).toBe("finished");
      expect(g.run.leg, `seed ${g.seed}`).toBe(MISSIONS.motorbike.legs.length - 1);
      expect(g.result.duration, `seed ${g.seed}`).toBeLessThan(MISSIONS.motorbike.maxSeconds);
      expect(situationsHappened(g.result), `seed ${g.seed}`).toBeGreaterThanOrEqual(2);
    }
  });

  it("xe tình huống vẫn theo luật: không chồng xe, không vượt đèn đỏ, không vào nút giao khi chưa giữ ô", () => {
    for (const g of games) {
      expect(g.overlaps, `seed ${g.seed}`).toBe(0);
      expect(g.redLightRuns, `seed ${g.seed}`).toBe(0);
      expect(g.unreservedEntries, `seed ${g.seed}`).toBe(0);
    }
  });

  it("lái đúng luật (lái hộ): không có lỗi xi nhan, đèn đỏ, va chạm", () => {
    for (const g of games) {
      const codes = new Set(g.result.events.map((e) => e.code));
      for (const c of ["LANE_CHANGE_NO_SIGNAL", "RED_LIGHT", "YELLOW_LIGHT", "COLLISION"] as const) expect(codes.has(c), `seed ${g.seed}: ${c}`).toBe(false);
      expect(g.result.signaledChanges).toBe(g.result.laneChanges);
    }
  });

  it("phát lại đúng khoảnh khắc nguy hiểm nhất của cả lượt", () => {
    for (const g of games) expectPeak(g);
  });
});

describe("vai tài xế container – tự lái, bấm CÓ XE!", () => {
  const watched = SEEDS.map((seed) => play("container", seed, { autopilot: true, spotter: true }));
  const ignored = play("container", SEEDS[0], { autopilot: true });

  it("mỗi lượt có ≥ 2 tình huống xe máy sát xe; xe tình huống theo luật, không chồng xe", () => {
    for (const g of watched) {
      expect(g.run.phase).toBe("finished");
      expect(situationsHappened(g.result), `seed ${g.seed}`).toBeGreaterThanOrEqual(2);
      expect(g.overlaps).toBe(0);
      expect(g.redLightRuns).toBe(0);
      expect(g.unreservedEntries).toBe(0);
    }
  });

  it("quan sát kỹ: phát hiện mọi xe máy của tình huống, không bỏ sót, được điểm tối đa", () => {
    for (const g of watched) {
      for (const s of g.result.situations.filter((x) => x.engaged)) expect(s.spotted, `seed ${g.seed} ${s.def.id}`).toBe(true);
      expect(g.result.events.some((e) => e.code === "MOTORBIKE_MISSED")).toBe(false);
      expect(g.result.events.some((e) => e.code === "MOTORBIKE_SPOTTED")).toBe(true);
      expect(g.result.score.score).toBe(100);
    }
  });

  it("không bấm lần nào: mỗi tình huống đã diễn ra bị tính bỏ sót; lỗi lái không tính cho người quan sát", () => {
    const missed = ignored.result.events.filter((e) => e.code === "MOTORBIKE_MISSED").length;
    expect(missed).toBe(ignored.result.situations.filter((s) => s.engaged && s.nearTime >= 1.5).length);
    expect(missed).toBeGreaterThanOrEqual(2);
    expect(ignored.result.events.every((e) => e.code === "MOTORBIKE_MISSED")).toBe(true);
  });

  it("phát lại đúng khoảnh khắc nguy hiểm nhất", () => {
    for (const g of watched) expectPeak(g);
  });
});

describe("vai tài xế container – tự điều khiển", () => {
  const careful = SEEDS.slice(0, 2).map((seed) => play("container", seed));
  const careless = SEEDS.slice(0, 2).map((seed) => play("container", seed, { driver: "careless" }));

  it("lái cẩn thận (đúng luật, giảm tốc trước khi rẽ): không vào cua quá nhanh, không vượt đèn đỏ, không va chạm", () => {
    for (const g of careful) {
      const codes = new Set(g.result.events.map((e) => e.code));
      for (const c of ["HARSH_STEERING", "RED_LIGHT", "YELLOW_LIGHT", "COLLISION"] as const) expect(codes.has(c), `seed ${g.seed}: ${c}`).toBe(false);
      expect(situationsHappened(g.result)).toBeGreaterThanOrEqual(2);
    }
  });

  it("lái ẩu (giữ ga, không nhìn gương): bị ghi rẽ phải khi có xe máy bên phải, vào cua quá nhanh, vượt đèn đỏ", () => {
    const codes = new Set(careless.flatMap((g) => g.result.events.map((e) => e.code)));
    for (const c of ["TURN_WITH_BIKE_RIGHT", "HARSH_STEERING", "RED_LIGHT"] as const) expect(codes.has(c), c).toBe(true);
    for (const g of careless) expect(g.result.score.score).toBeLessThan(60);
  });

  it("phát lại đúng khoảnh khắc nguy hiểm nhất", () => {
    for (const g of careless) expectPeak(g);
  });

  it("cùng seed, cùng cách lái → cùng kết quả (tất định)", () => {
    const a = play("container", 7, { driver: "careless" });
    const b = play("container", 7, { driver: "careless" });
    expect(b.result.events).toEqual(a.result.events);
    expect(b.result.clip?.peakT).toBe(a.result.clip?.peakT);
    expect(b.frames.length).toBe(a.frames.length);
  }, 60_000);
});
