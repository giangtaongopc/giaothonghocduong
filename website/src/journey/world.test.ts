import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lanePoint } from "@/game/traffic/network";
import type { OsmData } from "./osm";
import { BLIND_FAIL_S, buildJourneyMap, JourneyRun, START_RANGE } from "./world";
import { dist } from "./geom";
import { MODE_SPECS } from "./vehicles";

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

  // Codex — bắt đầu: đầu xe hai bánh chạm ô tô đứng yên vẫn phải được nhận diện và cảnh báo.
  it("cảnh báo khi đầu xe máy chạm ô tô đứng yên dù tâm hai xe chưa chạm", () => {
    const run = new JourneyRun(map, { seed: 28, mode: "moto" });
    const car = run.sim.vehicles.find((v) => v.type === "car")!;
    const o = car.obbs[0];
    const motoHalfLength = MODE_SPECS.moto.length / 2;
    const rearX = o.cx - o.fx * o.hl;
    const rearY = o.cy - o.fy * o.hl;
    car.v = 0;
    run.player.x = rearX - o.fx * (motoHalfLength + 0.1);
    run.player.y = rearY - o.fy * (motoHalfLength + 0.1);
    run.player.h = Math.atan2(o.fy, o.fx);
    run.player.v = 0;

    run.step({ fwd: 0, turn: 0 });

    expect(run.mistakes.some((m) => m.code === "va-cham" && m.vehicle === car.id)).toBe(true);
    expect(run.failed).toBeNull();
  });
  // Codex — kết thúc: hồi quy va chạm với xe đứng yên.

  // Codex — bắt đầu: bánh trước phải chạm mặt tiền trước khi tâm xe lọt vào tòa nhà.
  it("đầu xe hai bánh chạm tòa nhà thì bật lùi và hạ chân", () => {
    const run = new JourneyRun(map, { seed: 29, mode: "bike", traffic: 0 });
    let edge: { mx: number; my: number; nx: number; ny: number } | null = null;
    for (const poly of map.buildings) {
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const a = poly[j];
        const b = poly[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const length = Math.hypot(dx, dy);
        if (length < 5) continue;
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        let nx = -dy / length;
        let ny = dx / length;
        if (!map.colliders.inside({ x: mx + nx * 0.3, y: my + ny * 0.3 })) {
          nx = -nx;
          ny = -ny;
        }
        if (!map.colliders.inside({ x: mx + nx * 0.3, y: my + ny * 0.3 })) continue;
        edge = { mx, my, nx: -nx, ny: -ny };
        break;
      }
      if (edge) break;
    }
    expect(edge).not.toBeNull();
    const e = edge!;
    const half = MODE_SPECS.bike.length / 2;
    run.player.x = e.mx + e.nx * (half + 0.1);
    run.player.y = e.my + e.ny * (half + 0.1);
    run.player.h = Math.atan2(-e.ny, -e.nx);
    run.player.v = 2;
    run.player.support = 0;

    run.step({ fwd: 0, turn: 0 });

    expect(run.player.v).toBeLessThan(0);
    expect(run.player.support).toBe(1);
  });
  // Codex — kết thúc: hồi quy phản lực khi chạm mặt tiền.

  // Codex — bắt đầu: xe người chơi phải chịu pha đèn như dòng xe mô phỏng.
  it("xe đạp dừng trước vạch khi đèn đỏ và chỉ được qua khi xanh", () => {
    const run = new JourneyRun(map, { seed: 18, mode: "bike", traffic: 0 });
    const junction = map.rn.junctions.find((j) => j.signalized && j.arms.some((a) => a.group && a.inWidth > 0))!;
    const arm = junction.arms.find((a) => a.group && a.inWidth > 0)!;
    const state = run.sim.junctions.find((j) => j.g.id === junction.id)!;
    while (state.lightOfGroup(arm.group!).color !== "red" || state.lightOfGroup(arm.group!).remaining < 3) run.step({ fwd: 0, turn: 0 });
    const dx = junction.center.x - arm.at.x;
    const dy = junction.center.y - arm.at.y;
    const length = Math.hypot(dx, dy);
    const ux = dx / length;
    const uy = dy / length;
    // Codex — bắt đầu: dải chỉ dẫn nhìn thấy đèn trong toàn bộ tầm vẽ, không đợi tới sát vạch.
    run.player.x = arm.at.x - ux * 110;
    run.player.y = arm.at.y - uy * 110;
    run.player.h = Math.atan2(uy, ux);
    expect(run.signalStop()?.color).toBe("red");
    expect(run.signalStop()?.distance).toBeGreaterThan(100);
    // Codex — kết thúc: nhận pha đèn từ xa.
    run.player.x = arm.at.x - ux * 1.05;
    run.player.y = arm.at.y - uy * 1.05;
    run.player.h = Math.atan2(uy, ux);
    run.player.v = 5;
    for (let i = 0; i < 12; i++) run.step({ fwd: 1, turn: 0 });
    const redAlong = (run.player.x - arm.at.x) * ux + (run.player.y - arm.at.y) * uy;
    expect(redAlong).toBeLessThanOrEqual(-0.9);
    expect(run.player.v).toBeLessThan(0.3);
    while (state.lightOfGroup(arm.group!).color !== "green") run.step({ fwd: 0, turn: 0 });
    for (let i = 0; i < 120; i++) run.step({ fwd: 1, turn: 0 });
    const greenAlong = (run.player.x - arm.at.x) * ux + (run.player.y - arm.at.y) * uy;
    expect(greenAlong).toBeGreaterThan(0);
  });
  // Codex — kết thúc: hồi quy dừng đèn đỏ cho xe người chơi.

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
    for (let i = 0; i < 300 && !run.failed; i++) {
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
