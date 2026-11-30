import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { OsmData } from "./osm";
import { assembleWindow, decodeTile, tilesAround, type RawTile, type TileIndex } from "./tiles";
import { FINAL_PLAY, FF_MAX, JourneyWorld, SHIFT_AT, WIN_R } from "./session";
import { HOME_RANGE, projectRoute } from "./route";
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
    // nhà OSM giữ nguyên; nhà Overture ghép thêm (overture_merge.py) mang id âm
    // road_clearance.py bỏ nhà OSM nằm hẳn trên đường game vẽ (vd. công trình trên cao) → chỉ còn tập con, giữ phần lớn
    const coreIds = new Set(core.buildings.map((b) => b.id));
    const osm = w.buildings.filter((b) => b.id > 0);
    expect(osm.every((b) => coreIds.has(b.id))).toBe(true);
    expect(osm.length).toBeGreaterThan(core.buildings.length * 0.85);
    expect(w.buildings.filter((b) => b.id < 0).length).toBeGreaterThan(50);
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
    for (const seed of [1, 2, 3]) {
      const st = await world.startRun({ kind: "walk" }, seed);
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

  it("nhà ngẫu nhiên trong vòng 10 km: tuyến tới trường, giờ xuất phát theo quãng đường, tua nhanh dừng trước trường", async () => {
    const { world } = await JourneyWorld.open("/journey/tdn");
    for (const [mode, seed] of [
      ["bike", 21],
      ["bike", 22],
      ["walk", 23],
    ] as const) {
      const { run, win } = await world.startRun({ kind: mode }, seed);
      const t = run.trip!;
      const home = t.route.pts[0];
      const crow = Math.hypot(home.x - world.gate.x, home.y - world.gate.y);
      expect(crow).toBeGreaterThan(HOME_RANGE[mode][0] - 260);
      expect(crow).toBeLessThan(HOME_RANGE[mode][1] + 260);
      expect(t.route.length).toBeGreaterThanOrEqual(crow * 0.9);
      // học sinh xuất phát gần nhà, đúng chỗ (vỉa hè khi đi bộ)
      expect(Math.hypot(run.player.x + run.origin.x - home.x, run.player.y + run.origin.y - home.y)).toBeLessThan(60);
      if (mode === "walk") expect(win.map.where.roadAt(run.player)).toBeNull();
      expect(t.startMin).toBeLessThanOrEqual(6 * 60 + 52);
      expect(t.startMin).toBeGreaterThan(5 * 60);
      // tua nhanh: tiến dọc tuyến, cộng giờ, không vượt đoạn cuối
      let r = run;
      let hops = 0;
      while (world.fastForwardTarget(r) !== null && hops < 12) {
        const before = r.trip!.progress;
        const time0 = r.time;
        const res = (await world.fastForward(r))!;
        r = res.run;
        hops++;
        expect(r.trip!.progress - before).toBeLessThanOrEqual(FF_MAX + 1);
        expect(r.time).toBeGreaterThan(time0);
        const pr = projectRoute(r.trip!.route, { x: r.player.x + r.origin.x, y: r.player.y + r.origin.y }, r.trip!.progress);
        expect(pr.d).toBeLessThan(40);
      }
      expect(r.trip!.route.length - r.trip!.progress).toBeGreaterThanOrEqual(FINAL_PLAY - 1);
      expect(r.mistakes).toBe(run.mistakes);
    }
  }, 180000);
});

describe("Nhà không đè lên lòng đường (road_clearance.py)", () => {
  it("cửa sổ quanh trường: không nhà nào có tâm nằm trong lòng đường game vẽ", () => {
    const d = load(0, 0, 420);
    const m = buildJourneyMap(d);
    let bad = 0;
    for (const b of d.buildings) {
      if (b.pts.length < 3) continue;
      const c = { x: b.pts.reduce((s, p) => s + p[0], 0) / b.pts.length, y: b.pts.reduce((s, p) => s + p[1], 0) / b.pts.length };
      if (Math.hypot(c.x, c.y) < 300 && m.where.roadAt(c)) bad++;
    }
    expect(bad).toBe(0);
  });
});
