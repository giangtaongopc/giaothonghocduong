import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { OsmData } from "./osm";
import { assembleWindow, decodeTile, tilesAround, type RawTile, type TileIndex } from "./tiles";
import { JourneyWorld, SHIFT_AT, WIN_R } from "./session";
import { buildJourneyMap, JourneyRun } from "./world";

const index = JSON.parse(readFileSync("public/journey/tdn/index.json", "utf8")) as TileIndex;
const load = (cx: number, cy: number, r: number) =>
  assembleWindow(
    index,
    tilesAround(index, cx, cy, r).map((k) => decodeTile(JSON.parse(readFileSync(`public/journey/tdn/${k}.json`, "utf8")) as RawTile, index.unit)),
    cx,
    cy,
    r,
  );

beforeAll(() => {
  // tải ô từ thư mục public thay cho mạng
  globalThis.fetch = (async (url: string) => {
    const body = readFileSync(`public${url}`, "utf8");
    return { ok: true, status: 200, json: async () => JSON.parse(body) };
  }) as unknown as typeof fetch;
});

describe("Bản đồ 10 km chia ô", () => {
  it("chỉ mục phủ vòng 10 km quanh trường", () => {
    expect(index.radius).toBe(10000);
    expect(index.tiles.length).toBeGreaterThan(2000);
  });

  it("ghép ô quanh trường khớp đúng dữ liệu bản thử cũ (cùng id đường, nhà, điểm)", () => {
    const core = JSON.parse(readFileSync("public/journey/tdn-core.json", "utf8")) as OsmData;
    const w = load(0, 0, 420);
    const ids = (a: { id: number }[]) => a.map((x) => x.id).sort((x, y) => x - y);
    expect(ids(w.roads)).toEqual(ids(core.roads));
    expect(ids(w.buildings)).toEqual(ids(core.buildings));
    expect(ids(w.nodes)).toEqual(ids(core.nodes));
    // toạ độ giải mã sai lệch không quá 0,1 m
    const a = core.roads[0].pts[3];
    const b = w.roads.find((r) => r.id === core.roads[0].id)!.pts[3];
    expect(Math.abs(a[0] - b[0])).toBeLessThan(0.1);
  });

  it("cửa sổ dời gốc về tâm: khu nhiều hẻm vẫn dựng đủ mạng làn (không gộp cả khu thành một nút)", () => {
    for (const [cx, cy] of [
      [-2500, 1500],
      [-1000, -1500],
    ]) {
      const d = load(cx, cy, WIN_R);
      for (const r of d.roads) expect(r.pts.some((p) => Math.hypot(p[0], p[1]) <= WIN_R + 1)).toBe(true);
      const m = buildJourneyMap(d);
      expect(m.rn.edges.length).toBeGreaterThan(30);
      expect(m.rn.junctions.length).toBeGreaterThan(15);
    }
  });

  it("đi xa tâm → cửa sổ mới phía trước; người chơi, giờ và sổ lỗi giữ nguyên ở toạ độ toàn cục", async () => {
    const { world, first } = await JourneyWorld.open("/journey/tdn");
    expect(Math.hypot(world.gate.x, world.gate.y)).toBeLessThan(120);
    // nhà xa tâm → cửa sổ đầu dựng quanh nhà, chưa cần chuyển ngay
    for (const seed of [1, 2, 3, 4, 5]) {
      const st = await world.startRun(first, "walk", seed);
      expect(world.nextOrigin(st.run)).toBeNull();
      expect(st.win.map.where.roadAt(st.run.player)).toBeNull();
    }
    const run = new JourneyRun(first.map, { seed: 4, mode: "walk", origin: first.origin, gate: world.gateLocal(first.origin), prewarm: 2 });
    run.player.x = SHIFT_AT + 20;
    run.player.y = 0;
    run.player.h = 0;
    run.time = 33;
    run.mistakes.push({ code: "di-duoi-long-duong", t: 1, x: 5, y: 6 });
    const o = world.nextOrigin(run)!;
    expect(o.x).toBeGreaterThan(SHIFT_AT);
    const globalBefore = { x: run.player.x + run.origin.x, y: run.player.y + run.origin.y };
    const w = await world.buildWindow(o);
    const r2 = world.continueRun(run, w);
    expect(r2.player.x + r2.origin.x).toBeCloseTo(globalBefore.x, 6);
    expect(r2.player.y + r2.origin.y).toBeCloseTo(globalBefore.y, 6);
    expect(r2.time).toBe(33);
    expect(r2.mistakes).toHaveLength(1);
    // cổng trường giữ đúng chỗ (toàn cục)
    expect(r2.gate!.x + r2.origin.x).toBeCloseTo(world.gate.x, 6);
    expect(w.map.net.lanes.length).toBeGreaterThan(50);
  }, 60000);
});
