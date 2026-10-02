import { describe, expect, it } from "vitest";
import { buildNetwork } from "./network";
import { STRAIGHT_ROAD } from "./maps/straightRoad";
import { DT, MIN_SIGNAL, TrafficSim, type SimEvent } from "./sim";
import { laneChangeCheck } from "./invariants";
import { lateralProfile, lateralRate, laneTargets } from "./laneChange";

const net = buildNetwork(STRAIGHT_ROAD);

/** Mô phỏng không tự sinh xe – chỉ có các xe do test đặt vào. */
function scenario(seed = 1) {
  const sim = new TrafficSim(net, { seed, targetCount: 0 });
  const events: SimEvent[] = [];
  sim.onEvent = (e) => events.push(e);
  return { sim, events };
}

const find = (events: SimEvent[], id: number, kind: SimEvent["kind"]) => events.find((e) => e.id === id && e.kind === kind);

describe("chuyển làn (MOBIL + IDM)", () => {
  it("ô tô sau xe tải chậm: bật xi nhan ≥ 1 s rồi mới lượn sang trái, lượn mượt, xong về giữa làn", () => {
    const { sim, events } = scenario();
    const truck = sim.addVehicle({ type: "truck", laneId: "B2", s: 140, v: 6, v0: 6 });
    const car = sim.addVehicle({ type: "car", laneId: "B2", s: 80, v: 12 });
    expect(truck && car).toBeTruthy();
    const track: { t: number; cx: number }[] = [];
    for (let i = 0; i < 25 / DT; i++) {
      sim.step();
      track.push({ t: sim.time, cx: car!.obbs[0].cx });
    }
    const sig = find(events, car!.id, "signal");
    const start = find(events, car!.id, "laneChangeStart");
    const end = find(events, car!.id, "laneChangeEnd");
    expect(sig?.dir).toBe("left");
    expect(start).toBeDefined();
    expect(start!.t - sig!.t).toBeGreaterThanOrEqual(MIN_SIGNAL - 1e-9);
    expect(end).toBeDefined();
    // Xe tải chậm không tạt sang trái để "nhường" – nó giữ làn
    expect(truck!.lane.id).toBe("B2");
    // Lượn mượt: tâm xe chỉ dịch dần sang trái, mỗi bước không quá vận tốc ngang tối đa
    const during = track.filter((p) => p.t > start!.t - 1e-9 && p.t <= end!.t + 1e-9);
    const maxStep = (3.5 / car!.spec.laneChange.duration) * (Math.PI / 2) * DT + 1e-6;
    for (let i = 1; i < during.length; i++) {
      expect(Math.abs(during[i].cx - during[i - 1].cx)).toBeLessThanOrEqual(maxStep);
      expect(during[i].cx).toBeLessThanOrEqual(during[i - 1].cx + 1e-9);
    }
    expect(track[0].cx).toBeCloseTo(5.25);
    expect(during[during.length - 1].cx).toBeCloseTo(1.75);
    // Trước khi xi nhan đủ 1 s, xe chưa hề dịch ngang
    for (const p of track.filter((q) => q.t < start!.t - 1e-9)) expect(p.cx).toBeCloseTo(5.25, 9);
    expect(car!.s).toBeGreaterThan(truck!.s); // đã vượt
  });

  it("không lượn khi làn đích có xe chạy song song; xe kia đi rồi mới lượn", () => {
    const { sim, events } = scenario();
    sim.addVehicle({ type: "truck", laneId: "B2", s: 140, v: 6, v0: 6 });
    const car = sim.addVehicle({ type: "car", laneId: "B2", s: 80, v: 10 })!;
    const side = sim.addVehicle({ type: "car", laneId: "B1", s: 80, v: 10, controller: "player" })!;
    for (let i = 0; i < 12 / DT; i++) {
      side.s = car.s; // luôn chạy song song
      side.v = car.v;
      sim.step();
    }
    expect(find(events, car.id, "laneChangeStart")).toBeUndefined();
    sim.removeVehicle(side);
    for (let i = 0; i < 10 / DT; i++) sim.step();
    const start = find(events, car.id, "laneChangeStart");
    expect(start).toBeDefined();
    expect(start!.signalFor).toBeGreaterThanOrEqual(MIN_SIGNAL - 1e-9);
  });

  it("không cắt đầu xe đang lao tới ở làn đích (xe sau không phải phanh gắt hơn b_safe)", () => {
    const { sim, events } = scenario();
    sim.addVehicle({ type: "container", laneId: "B2", s: 150, v: 5, v0: 5 });
    const car = sim.addVehicle({ type: "car", laneId: "B2", s: 120, v: 6 })!;
    const fast = sim.addVehicle({ type: "car", laneId: "B1", s: 95, v: 13.5 })!;
    let checked = 0;
    sim.onEvent = (e) => {
      events.push(e);
      if (e.kind === "laneChangeStart" && e.id === car.id) {
        const k = laneChangeCheck(sim.vehicles, car);
        expect(k.gapBack).toBeGreaterThanOrEqual(1);
        expect(k.followerAccel).toBeGreaterThanOrEqual(-car.spec.laneChange.bSafe);
        checked++;
      }
    };
    for (let i = 0; i < 20 / DT; i++) sim.step();
    const start = find(events, car.id, "laneChangeStart");
    expect(start).toBeDefined();
    expect(checked).toBeGreaterThan(0);
    // Chỉ lượn sau khi xe nhanh đã vượt lên
    expect(fast.s).toBeGreaterThan(car.s);
  });

  it("xe máy vượt xe máy chậm bằng làn con, có xi nhan", () => {
    const { sim, events } = scenario();
    const slow = sim.addVehicle({ type: "motorbike", laneId: "B3", s: 120, u: -0.85, v: 5, v0: 5 })!;
    const fast = sim.addVehicle({ type: "motorbike", laneId: "B3", s: 80, u: -0.85, v: 10 })!;
    for (let i = 0; i < 15 / DT; i++) sim.step();
    const sig = find(events, fast.id, "signal");
    const start = find(events, fast.id, "laneChangeStart");
    expect(sig?.dir).toBe("right");
    expect(start!.t - sig!.t).toBeGreaterThanOrEqual(MIN_SIGNAL - 1e-9);
    expect(fast.lane.id).toBe("B3");
    expect(fast.u).toBeCloseTo(0.85);
    expect(fast.s).toBeGreaterThan(slow.s);
  });

  it("chỉ đưa ra lựa chọn hợp luật: ô tô không vào làn xe máy, xe máy không vào làn ô tô", () => {
    const { sim } = scenario();
    const car = sim.addVehicle({ type: "car", laneId: "B2", s: 50, v: 10 })!;
    const bike = sim.addVehicle({ type: "motorbike", laneId: "B3", s: 50, u: 0.85, v: 8 })!;
    expect(laneTargets(car).map((t) => t.lane.id)).toEqual(["B1"]);
    expect(laneTargets(bike).map((t) => [t.lane.id, t.u])).toEqual([["B3", -0.85]]);
  });

  it("hồ sơ lượn ngang: bắt đầu và kết thúc êm (vận tốc ngang = 0 ở hai đầu)", () => {
    expect(lateralProfile(0)).toBe(0);
    expect(lateralProfile(1)).toBe(1);
    expect(lateralProfile(0.5)).toBeCloseTo(0.5);
    expect(lateralRate(0)).toBe(0);
    expect(lateralRate(1)).toBe(0);
    let prev = 0;
    for (let p = 0.01; p <= 1; p += 0.01) {
      expect(lateralProfile(p)).toBeGreaterThanOrEqual(prev);
      prev = lateralProfile(p);
    }
  });
});
