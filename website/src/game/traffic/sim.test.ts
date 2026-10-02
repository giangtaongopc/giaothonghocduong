import { describe, expect, it } from "vitest";
import { buildNetwork } from "./network";
import { STRAIGHT_ROAD } from "./maps/straightRoad";
import { DT, TrafficSim } from "./sim";
import { findOverlaps } from "./invariants";
import type { Vehicle } from "./vehicle";

const net = buildNetwork(STRAIGHT_ROAD);

describe("mô phỏng – tất định và bước cố định", () => {
  it("cùng seed → kết quả giống hệt nhau; khác seed → khác", { timeout: 30_000 }, () => {
    const run = (seed: number) => {
      const sim = new TrafficSim(net, { seed, targetCount: 30 });
      const checkpoints = [];
      for (let k = 0; k < 6; k++) {
        for (let i = 0; i < 30 / DT; i++) sim.step();
        checkpoints.push(sim.snapshot());
      }
      return { checkpoints, stats: { ...sim.stats } };
    };
    const a = run(42);
    const b = run(42);
    expect(b).toEqual(a);
    expect(a.checkpoints[5].length).toBeGreaterThan(20);
    expect(run(43).checkpoints[5]).not.toEqual(a.checkpoints[5]);
  });

  it("tốc độ khung hình không ảnh hưởng kết quả (30 FPS hay 144 FPS như nhau)", { timeout: 30_000 }, () => {
    const at = (frameDt: number) => {
      const sim = new TrafficSim(net, { seed: 7, targetCount: 30 });
      while (sim.tick < 3600) sim.advance(Math.min(frameDt, (3600 - sim.tick) * DT), 1000);
      return { tick: sim.tick, snap: sim.snapshot() };
    };
    const slow = at(1 / 30);
    const fast = at(1 / 144);
    expect(slow.tick).toBe(3600);
    expect(fast.tick).toBe(3600);
    expect(fast.snap).toEqual(slow.snap);
  });

  it("advance giới hạn số bước mỗi khung hình (máy chậm không bị treo)", () => {
    const sim = new TrafficSim(net, { seed: 1, targetCount: 10 });
    sim.advance(5, 8);
    expect(sim.tick).toBe(8);
    expect(sim.alpha).toBeGreaterThanOrEqual(0);
    expect(sim.alpha).toBeLessThanOrEqual(1);
  });
});

describe("mô phỏng – sinh, huỷ, tái sử dụng xe", () => {
  it("chỉ sinh xe ở đầu làn khi đoạn đầu làn trống đủ chiều dài xe + khoảng an toàn", { timeout: 30_000 }, () => {
    const sim = new TrafficSim(net, { seed: 3, targetCount: 40 });
    let checked = 0;
    sim.onEvent = (e) => {
      if (e.kind !== "spawn") return;
      const v = sim.vehicles.find((x) => x.id === e.id)!;
      expect(v.s).toBe(0);
      for (const o of sim.vehicles) {
        if (o === v || o.lane !== v.lane || Math.abs(o.u - v.u) >= (o.width + v.width) / 2) continue;
        expect(o.s - o.length).toBeGreaterThanOrEqual(v.length + v.spec.idm.s0 + 2 - 1e-9);
      }
      checked++;
    };
    for (let i = 0; i < 180 / DT; i++) sim.step();
    expect(checked).toBeGreaterThan(50);
  });

  it("giữ số xe quanh mức đặt; giảm mật độ thì số xe giảm theo", { timeout: 30_000 }, () => {
    const sim = new TrafficSim(net, { seed: 4, targetCount: 30 });
    sim.warmup(60);
    let max = 0;
    for (let i = 0; i < 60 / DT; i++) {
      sim.step();
      max = Math.max(max, sim.vehicles.length);
    }
    expect(max).toBeLessThanOrEqual(30);
    expect(sim.vehicles.length).toBeGreaterThanOrEqual(26);
    sim.setTargetCount(10);
    for (let i = 0; i < 90 / DT; i++) sim.step();
    expect(sim.vehicles.length).toBeLessThanOrEqual(10);
  });

  it("xe trải đều dọc đường, không dồn thành từng đợt", { timeout: 30_000 }, () => {
    const sim = new TrafficSim(net, { seed: 8, targetCount: 30 });
    sim.warmup(60);
    const quarters = [0, 0, 0, 0];
    let total = 0;
    for (let k = 0; k < 60; k++) {
      for (let i = 0; i < 5 / DT; i++) sim.step();
      for (const v of sim.vehicles) {
        quarters[Math.min(3, Math.max(0, Math.floor((4 * v.s) / v.lane.length)))]++;
        total++;
      }
    }
    // Mỗi phần tư đường chứa 15–35% số xe (đều tuyệt đối là 25%)
    for (const q of quarters) {
      expect(q / total).toBeGreaterThan(0.15);
      expect(q / total).toBeLessThan(0.35);
    }
  });

  it("hết làn (không có làn nối tiếp) thì huỷ xe và tái sử dụng đối tượng (object pooling)", { timeout: 30_000 }, () => {
    const sim = new TrafficSim(net, { seed: 5, targetCount: 30 });
    const objects = new Set<Vehicle>();
    sim.onEvent = (e) => {
      if (e.kind === "spawn") objects.add(sim.vehicles.find((x) => x.id === e.id)!);
    };
    let worst = -Infinity; // đuôi xe vượt quá cuối làn bao nhiêu mà vẫn chưa bị huỷ
    for (let i = 0; i < 300 / DT; i++) {
      sim.step();
      for (const v of sim.vehicles) worst = Math.max(worst, v.s - v.length - v.lane.length);
    }
    expect(worst).toBeLessThan(0);
    expect(sim.stats.despawned).toBeGreaterThan(100);
    expect(sim.stats.spawned).toBeGreaterThan(130);
    // Số đối tượng thật sự tạo ra chỉ xấp xỉ số xe tối đa cùng lúc
    expect(objects.size).toBeLessThanOrEqual(32);
  });

  it("đặt xe kịch bản: từ chối chỗ đã có xe (không xuyên qua xe khác)", () => {
    const sim = new TrafficSim(net, { seed: 1, targetCount: 0 });
    expect(sim.addVehicle({ type: "car", laneId: "B2", s: 100 })).not.toBeNull();
    expect(sim.addVehicle({ type: "car", laneId: "B2", s: 102 })).toBeNull();
    expect(sim.addVehicle({ type: "car", laneId: "B1", s: 100 })).not.toBeNull();
    expect(sim.addVehicle({ type: "motorbike", laneId: "B3", s: 100, u: -0.85 })).not.toBeNull();
    expect(sim.addVehicle({ type: "motorbike", laneId: "B3", s: 100, u: 0.85 })).not.toBeNull();
    expect(sim.addVehicle({ type: "motorbike", laneId: "B3", s: 99, u: 0 })).toBeNull();
  });
});

describe("xe người chơi / vật cản (controller = player)", () => {
  it("xe máy tính coi xe người chơi là xe phía trước: dừng sau, không chồng, đi tiếp khi đường thông", { timeout: 30_000 }, () => {
    const sim = new TrafficSim(net, { seed: 9, targetCount: 40 });
    sim.warmup(60);
    // Một ô tô đứng giữa làn xe máy chắn cả 2 làn con → xe máy phía sau buộc phải dừng chờ
    let blocker: Vehicle | null = null;
    for (let s = 300; !blocker && s > 100; s -= 5) blocker = sim.addVehicle({ type: "car", laneId: "B3", s, u: 0, v: 0, controller: "player" });
    expect(blocker).not.toBeNull();
    let stoppedBehind = 0;
    for (let i = 0; i < 40 / DT; i++) {
      sim.step();
      expect(findOverlaps(sim.vehicles)).toEqual([]);
    }
    for (const v of sim.vehicles) if (v !== blocker && v.lane === blocker!.lane && v.s < blocker!.s && v.v < 0.1) stoppedBehind++;
    expect(stoppedBehind).toBeGreaterThan(0);
    sim.removeVehicle(blocker!);
    for (let i = 0; i < 60 / DT; i++) {
      sim.step();
      expect(findOverlaps(sim.vehicles)).toEqual([]);
    }
    expect(sim.stats.emergencyBrakes).toBe(0);
    // Hàng xe giải toả: không xe nào đứng yên quá 60 s
    expect(sim.stats.maxStopped).toBeLessThan(60);
    for (const v of sim.vehicles) expect(v.stopped).toBe(0);
  });
});
