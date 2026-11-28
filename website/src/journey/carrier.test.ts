// Cách đi có xe chở: người thân chở (xe máy / ô tô), xe buýt. Chạy trọn hành trình trên bản đồ 10 km (ô tĩnh trong public/).

import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { JourneyWorld, type TripChoice } from "./session";
import { routePoint } from "./route";
import type { JourneyRun } from "./world";

beforeAll(() => {
  globalThis.fetch = (async (url: string) => {
    const body = readFileSync(`public${url}`, "utf8");
    return { ok: true, status: 200, json: async () => JSON.parse(body) };
  }) as unknown as typeof fetch;
});

const still = { fwd: 0, turn: 0 };

/** Chạy mô phỏng tới khi điều kiện đúng (tối đa sec giây trong game); đi xa tâm thì chuyển cửa sổ như trên web. */
async function runUntil(world: JourneyWorld, run: JourneyRun, sec: number, done: (r: JourneyRun) => boolean): Promise<JourneyRun> {
  let r = run;
  for (let t = 0; t < sec; t++) {
    for (let i = 0; i < 60; i++) r.step(still);
    await world.updateProgress(r);
    if (done(r)) return r;
    if (world.shouldRecover(r)) {
      r = (await world.recover(r))!.run;
      continue;
    }
    const o = world.nextOrigin(r);
    if (o) r = world.continueRun(r, await world.buildWindow(o));
  }
  return r;
}

/** Tua nhanh hết mức cho phép. */
async function skip(world: JourneyWorld, run: JourneyRun): Promise<JourneyRun> {
  let r = run;
  for (let k = 0; k < 14 && world.fastForwardTarget(r) !== null; k++) r = (await world.fastForward(r))!.run;
  return r;
}

describe("Hành trình có xe chở", () => {
  for (const [choice, seed] of [
    [{ kind: "parent", vehicle: "car", driver: "Mẹ" }, 31],
    [{ kind: "parent", vehicle: "motorbike", driver: "Bố", helmet: "loose" }, 32],
  ] as [TripChoice, number][]) {
    it(`người thân chở bằng ${choice.vehicle === "car" ? "ô tô" : "xe máy"}: xe chạy theo tuyến, dừng sát lề gần trường, học sinh xuống đi bộ`, async () => {
      const { world } = await JourneyWorld.open("/journey/tdn");
      const { run } = await world.startRun(choice, seed);
      const t = run.trip!;
      expect(t.legs.map((l) => l.mode)).toEqual(["ride", "walk"]);
      expect(run.player.mode).toBe("ride");
      expect(run.carrierVehicle()?.type).toBe(choice.vehicle);
      if (choice.helmet === "loose") expect(run.mistakes.map((m) => m.code)).toEqual(["khong-cai-quai"]);
      else expect(run.mistakes).toHaveLength(0);
      // xe tự chạy, học sinh đi theo xe
      const g0 = { x: run.player.x + run.origin.x, y: run.player.y + run.origin.y };
      let r = await runUntil(world, run, 25, () => false);
      expect(Math.hypot(r.player.x + r.origin.x - g0.x, r.player.y + r.origin.y - g0.y)).toBeGreaterThan(20);
      r = await skip(world, r);
      // đoạn cuối: xe dừng cho học sinh xuống
      r = await runUntil(world, r, 240, (x) => x.carrierAction === "alight");
      expect(r.carrierAction).toBe("alight");
      const drop = r.trip!.legs[0].to;
      expect(Math.hypot(r.player.x + r.origin.x - drop.x, r.player.y + r.origin.y - drop.y)).toBeLessThan(15);
      expect(r.alight()).not.toBeNull();
      expect(r.player.mode).toBe("walk");
      expect(r.trip!.leg).toBe(1);
      expect(r.map.where.roadAt(r.player)).toBeNull();
      expect(r.mistakes.filter((m) => m.code === "va-cham")).toHaveLength(0);
    }, 240000);
  }

  it.each([41, 42, 43])(
    "xe buýt (hạt giống %i): đi bộ ra trạm, xe buýt tới đón, chở tới trạm gần trường, xuống đi bộ",
    async (seed) => {
      const { world } = await JourneyWorld.open("/journey/tdn");
      const { run } = await world.startRun({ kind: "bus" }, seed);
      const t = run.trip!;
      expect(t.legs.map((l) => l.mode)).toEqual(["walk", "ride", "walk"]);
      expect(t.legs[0].stopId).toBeDefined();
      expect(run.player.mode).toBe("walk");
      let r = await skip(world, run);
      // đặt học sinh đứng ở trạm (như đã tự đi tới)
      const end = routePoint(r.trip!.route, r.trip!.route.length);
      let w = await world.buildWindow({ x: end.x, y: end.y });
      r = world.continueRun(r, w);
      r.player.x = end.x - r.origin.x;
      r.player.y = end.y - r.origin.y;
      w = await world.buildWindow({ x: end.x, y: end.y });
      r = world.continueRun(r, w);
      const stop = w.map.busStops.find((b) => b.id === r.trip!.legs[0].stopId);
      if (stop) {
        r.player.x = stop.px;
        r.player.y = stop.py;
      }
      r = await runUntil(world, r, 90, (x) => x.carrierAction === "board");
      expect(r.carrierAction).toBe("board");
      expect(r.board()).toBe(true);
      expect(r.player.mode).toBe("ride");
      expect(r.trip!.leg).toBe(1);
      r = await runUntil(world, r, 15, () => false);
      r = await skip(world, r);
      r = await runUntil(world, r, 300, (x) => x.carrierAction === "alight");
      expect(r.carrierAction).toBe("alight");
      expect(r.alight()).not.toBeNull();
      expect(r.trip!.leg).toBe(2);
      expect(r.player.mode).toBe("walk");
    },
    300000,
  );
});
