import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lanePoint } from "@/game/traffic/network";
import type { OsmData } from "./osm";
import { BLIND_FAIL_S, buildJourneyMap, JourneyRun, START_RANGE } from "./world";
import { dist } from "./geom";

const data = JSON.parse(readFileSync("public/journey/tdn-core.json", "utf8")) as OsmData;
const map = buildJourneyMap(data);

describe("Hành trình đến trường – thế giới bản thử", () => {
  it("có cổng trường Trần Đại Nghĩa và nhà xuất phát trong khoảng quy định", () => {
    expect(map.school?.name).toContain("Trần Đại Nghĩa");
    const run = new JourneyRun(map, { seed: 3, mode: "walk" });
    const d = dist(run.start, map.school!.gate);
    expect(d).toBeGreaterThanOrEqual(START_RANGE[0] - 1);
    expect(d).toBeLessThanOrEqual(START_RANGE[1] + 1);
    // không bắt đầu ở lòng đường
    expect(map.where.roadAt(run.start)).toBeNull();
  });

  it("cùng hạt giống → giống hệt nhau (tất định)", () => {
    const a = new JourneyRun(map, { seed: 11, mode: "bike" });
    const b = new JourneyRun(map, { seed: 11, mode: "bike" });
    for (let i = 0; i < 300; i++) {
      a.step({ fwd: 1, turn: 0.1 });
      b.step({ fwd: 1, turn: 0.1 });
    }
    expect(a.player.x).toBeCloseTo(b.player.x, 9);
    expect(a.sim.vehicles.map((v) => v.id)).toEqual(b.sim.vehicles.map((v) => v.id));
    expect(a.peds.peds.map((p) => p.x)).toEqual(b.peds.peds.map((p) => p.x));
  });

  it("đi bộ dưới lòng đường (không phải vạch qua đường) → ghi lỗi", () => {
    const run = new JourneyRun(map, { seed: 5, mode: "walk" });
    // đứng giữa một làn đường dài, xa vạch qua đường
    const lane = map.net.lanes.find((l) => !l.junction && l.length > 60 && !map.where.crossingAt(lanePoint(l, l.length / 2), 6))!;
    const lp = lanePoint(lane, lane.length / 2);
    run.player.x = lp.x;
    run.player.y = lp.y;
    for (let i = 0; i < 120; i++) run.step({ fwd: 0, turn: 0 });
    expect(run.mistakes.some((m) => m.code === "di-duoi-long-duong")).toBe(true);
  });

  it("xe phanh khi người chơi đứng chắn phía trước trong làn", () => {
    const run = new JourneyRun(map, { seed: 8, mode: "walk" });
    // chọn một xe con đang chạy, đặt người chơi trước mũi xe 12 m
    const v = run.sim.vehicles.find((x) => x.type === "car" && x.v > 4 && !x.lane.junction && x.lane.length - x.s > 20);
    expect(v).toBeDefined();
    const car = v!;
    const ahead = lanePoint(car.lane, car.s + 12);
    run.player.x = ahead.x;
    run.player.y = ahead.y;
    for (let i = 0; i < 240; i++) run.step({ fwd: 0, turn: 0 });
    expect(car.v).toBeLessThan(0.3);
    expect(run.mistakes.some((m) => m.code === "va-cham")).toBe(false);
  });

  it("người đi bộ có qua đường ở vạch kẻ", () => {
    const run = new JourneyRun(map, { seed: 2, mode: "walk" });
    let crossed = 0;
    for (let i = 0; i < 60 * 60; i++) {
      run.step({ fwd: 0, turn: 0 });
      if (i % 30 === 0) crossed += run.peds.peds.filter((p) => p.onRoad).length;
    }
    expect(crossed).toBeGreaterThan(0);
  });
});

describe("vùng mù xe lớn", () => {
  it("đứng sát hông phải xe tải đang rẽ → ghi lỗi vùng mù, xe không dừng vì tài xế không thấy", () => {
    const run = new JourneyRun(map, { seed: 21, mode: "walk", traffic: 70 });
    // cho một xe lớn đang tới nút giao rẽ phải (như bộ đạo diễn tình huống), chạy tới khi xe vào làn rẽ
    let v = run.sim.vehicles.find(
      (x) => (x.type === "truck" || x.type === "bus") && !x.lane.junction && x.lane.next.some((c) => c.turn === "right" && c.allowed.has(x.type)),
    );
    for (let i = 0; i < 60 * 240 && !v; i++) {
      run.step({ fwd: 0, turn: 0 });
      v = run.sim.vehicles.find(
        (x) =>
          (x.type === "truck" || x.type === "bus") &&
          !x.lane.junction &&
          x.lane.length - x.s > 15 &&
          x.lane.next.some((c) => c.turn === "right" && c.allowed.has(x.type)),
      );
    }
    if (v) {
      const conn = v.lane.next.find((c) => c.turn === "right" && c.allowed.has(v!.type))!;
      v.wantTurn = "right";
      v.nextLane = conn;
      for (let i = 0; i < 60 * 90 && !(v.lane === conn && v.s > 2); i++) run.step({ fwd: 0, turn: 0 });
    }
    expect(v).toBeDefined();
    const truck = v!;
    // điểm bên phải thân xe, ngang giữa thân (vùng mù bên phải)
    const h = truck.pose.h;
    // vùng mù bên phải (heavy.ts / vision): cách hông xe khoảng 2 m, ngang 60 % thân xe tính từ đầu xe
    const U = truck.spec.width / 2 + 2.0;
    const V = truck.spec.length * 0.6;
    const side = { x: truck.pose.x + Math.sin(h) * U - Math.cos(h) * V, y: truck.pose.y - Math.cos(h) * U - Math.sin(h) * V };
    run.player.x = side.x;
    run.player.y = side.y;
    run.step({ fwd: 0, turn: 0 });
    expect(run.mistakes.some((m) => m.code === "vung-mu-xe-lon" && m.vehicle === truck.id)).toBe(true);
    expect(run.blind).toMatchObject({ vid: truck.id, danger: true });
    expect(run.failed).toBeNull();
    // cứ đứng bám hông xe đang rẽ quá BLIND_FAIL_S giây → thua lượt, học sinh dừng lại
    for (let i = 0; i < 120 && !run.failed; i++) {
      const hh = truck.pose.h;
      run.player.x = truck.pose.x + Math.sin(hh) * U - Math.cos(hh) * V;
      run.player.y = truck.pose.y - Math.cos(hh) * U - Math.sin(hh) * V;
      run.step({ fwd: 0, turn: 0 });
    }
    expect(run.failed).toMatchObject({ reason: "vung-mu", vehicleType: truck.type });
    expect(run.time).toBeGreaterThan(BLIND_FAIL_S);
    expect(run.blindTotal).toBeGreaterThanOrEqual(BLIND_FAIL_S - 0.05);
  });

  it("trạm xe buýt theo OSM: đủ trạm, đặt trên vỉa hè, phần lớn gắn được vào làn xe buýt", () => {
    const osmStops = data.nodes.filter((n) => n.kind === "bus_stop");
    expect(map.busStops.length).toBe(osmStops.length);
    expect(map.busStops.length).toBeGreaterThan(10);
    const attached = map.busStops.filter((b) => b.laneId);
    expect(attached.length).toBeGreaterThanOrEqual(map.busStops.length * 0.6);
    for (const b of attached) expect(map.where.roadAt({ x: b.px, y: b.py })).toBeNull();
    // mái che chỉ có ở trạm OSM ghi shelter=yes
    for (const b of map.busStops) expect(b.shelter).toBe(osmStops.find((n) => n.id === b.id)!.shelter === "yes");
    expect(map.busStops.some((b) => b.name.includes("Vincom"))).toBe(true);
  });

  it("xe buýt dừng đón ở trạm rồi chạy tiếp", () => {
    const run = new JourneyRun(map, { seed: 9, mode: "walk" });
    const seen = new Set<number>();
    const left = new Set<number>();
    for (let i = 0; i < 60 * 240; i++) {
      run.step({ fwd: 0, turn: 0 });
      if (i % 30) continue;
      for (const v of run.sim.vehicles) {
        if (v.type !== "bus") continue;
        if (run.isDwelling(v)) {
          seen.add(v.id);
          expect(v.v).toBeLessThan(0.7);
        } else if (seen.has(v.id) && v.v > 2) left.add(v.id);
      }
    }
    expect(seen.size).toBeGreaterThan(0);
    expect(left.size).toBeGreaterThan(0);
    // 4 phút mô phỏng: chạy song song với các test hành trình nặng có thể quá 5 s mặc định
  }, 30000);
});
