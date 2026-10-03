// GĐ2 – Ngã tư có đèn + ô giữ chỗ: kiểm tra từng phần (đèn, hình học làn nối, ô quét, luật cấp ô).
// Bất biến 10 phút nhiều seed nằm ở intersection.test.ts / intersection.stress.test.ts.

import { describe, expect, it } from "vitest";
import { buildNetwork, lanePoint, type Lane } from "./network";
import { INTERSECTION, IX_HALF } from "./maps/intersection";
import { SignalPlan } from "./signals";
import { JunctionGeom, junctionGeoms, walkPath } from "./junction";
import { makeObb, obbOverlap, setObb, type Obb } from "./obb";
import { DT, TrafficSim } from "./sim";
import { findOverlaps, fingerprint } from "./invariants";
import { VEHICLE_TYPES } from "./types";
import type { Vehicle } from "./vehicle";

const net = buildNetwork(INTERSECTION);
const g = junctionGeoms(net)[0];
const lane = (id: string): Lane => {
  const l = net.byId.get(id);
  if (!l) throw new Error(id);
  return l;
};

describe("đèn tín hiệu theo chu kỳ", () => {
  const plan = new SignalPlan({
    phases: [
      { groups: ["BN"], green: 25, yellow: 3, allRed: 2 },
      { groups: ["DT"], green: 25, yellow: 3, allRed: 2 },
    ],
  });

  it("chu kỳ 60 s: xanh → vàng → đỏ, hai trục không bao giờ cùng được đi", () => {
    expect(plan.cycle).toBe(60);
    expect(plan.state("BN", 0).color).toBe("green");
    expect(plan.state("BN", 24.9).color).toBe("green");
    expect(plan.state("BN", 25).color).toBe("yellow");
    expect(plan.state("BN", 28).color).toBe("red");
    expect(plan.state("DT", 29.9).color).toBe("red");
    expect(plan.state("DT", 30).color).toBe("green");
    expect(plan.state("DT", 55.5).color).toBe("yellow");
    expect(plan.state("BN", 60).color).toBe("green");
    let allRed = 0;
    for (let t = 0; t < 600; t += 0.05) {
      const a = plan.state("BN", t).color;
      const b = plan.state("DT", t).color;
      expect(a !== "red" && b !== "red", `t=${t}`).toBe(false);
      if (a === "red" && b === "red") allRed += 0.05;
    }
    // Đỏ toàn phần 2 s mỗi pha → 4 s mỗi chu kỳ
    expect(allRed).toBeCloseTo(40, 0);
  });

  it("thời gian còn lại đếm ngược đúng", () => {
    expect(plan.state("BN", 10).remaining).toBeCloseTo(15);
    expect(plan.state("BN", 26).remaining).toBeCloseTo(2);
    expect(plan.state("BN", 40).remaining).toBeCloseTo(20);
    expect(plan.state("DT", 0).remaining).toBeCloseTo(30);
  });
});

describe("mạng làn ngã tư", () => {
  const conns = net.lanes.filter((l) => l.junction !== null);

  it("4 nhánh × (3 làn vào + 3 làn ra) + 24 làn nối; sinh xe ở 12 làn vào", () => {
    expect(net.lanes.length).toBe(48);
    expect(conns.length).toBe(24);
    expect(net.entries.length).toBe(12);
    for (const e of net.entries) expect(e.id).toMatch(/^[BNDT]v[123]$/);
    // Mỗi hướng: làn 1 thẳng + trái, làn 2 thẳng + phải, làn 3 (xe máy) thẳng + phải
    for (const d of ["B", "N", "D", "T"]) {
      expect(lane(`${d}v1`).next.map((n) => n.turn).sort()).toEqual(["left", "straight"]);
      expect(lane(`${d}v2`).next.map((n) => n.turn).sort()).toEqual(["right", "straight"]);
      expect(lane(`${d}v3`).next.map((n) => n.turn).sort()).toEqual(["right", "straight"]);
      expect([...lane(`${d}v3`).next[0].allowed]).toEqual(["motorbike"]);
    }
  });

  it("làn nối liền mạch và tiếp tuyến với làn vào / làn ra (xe không giật hướng)", () => {
    for (const c of conns) {
      const a = c.prev[0];
      const e = c.next[0];
      const pa = lanePoint(a, a.length);
      const pc0 = lanePoint(c, 0);
      const pc1 = lanePoint(c, c.length);
      const pe = lanePoint(e, 0);
      expect(Math.hypot(pa.x - pc0.x, pa.y - pc0.y), c.id).toBeLessThan(1e-9);
      expect(Math.hypot(pc1.x - pe.x, pc1.y - pe.y), c.id).toBeLessThan(1e-9);
      expect(pa.tx * pc0.tx + pa.ty * pc0.ty, c.id).toBeCloseTo(1, 9);
      expect(pc1.tx * pe.tx + pc1.ty * pe.ty, c.id).toBeCloseTo(1, 9);
    }
  });

  it("làn rẽ chậm hơn làn thẳng (tốc độ qua cua theo bán kính)", () => {
    for (const c of conns) {
      if (c.turn === "straight") expect(c.speedLimit).toBe(c.prev[0].speedLimit);
      else expect(c.speedLimit).toBeLessThan(c.prev[0].speedLimit * 0.6);
    }
    // Rẽ trái vòng rộng hơn rẽ phải nên được đi nhanh hơn
    expect(lane("Bv1-Tr1").speedLimit).toBeGreaterThan(lane("Bv2-Dr2").speedLimit);
  });

  it("vạch liền trước vạch dừng và ngay sau nút: không đổi làn ở đó", () => {
    expect(lane("Bv2").solidEnd).toBe(30);
    expect(lane("Br2").solidStart).toBe(20);
  });
});

describe("lưới ô giữ chỗ và ô quét", () => {
  it("lưới ô 0,5 m, ranh giới ô trùng vạch chia làn", () => {
    expect(g.cell).toBe(0.5);
    for (const x of [0, 3.5, 7, 10.5]) expect(((x - g.x0) / g.cell) % 1).toBeCloseTo(0, 9);
  });

  it("vùng nút giao = giữa các vạch dừng + đầu các làn ra", () => {
    expect(g.inDomain(0, 0)).toBe(true);
    expect(g.inDomain(5, -IX_HALF + 0.1)).toBe(true);
    // Làn vào (trước vạch dừng) không thuộc vùng nút
    expect(g.inDomain(5, -IX_HALF - 0.1)).toBe(false);
    // Đầu làn ra (sau vạch dừng phía Bắc, chiều đi lên) thuộc vùng nút trong 10 m đầu
    expect(g.inDomain(5, IX_HALF + 5)).toBe(true);
    expect(g.inDomain(5, IX_HALF + 11)).toBe(false);
    // Làn vào ở cùng nhánh đó thì không
    expect(g.inDomain(-5, IX_HALF + 5)).toBe(false);
  });

  it("ô quét: mọi ô thuộc vùng nút, sắp theo thứ tự được trả", () => {
    for (const c of net.lanes.filter((l) => l.junction)) {
      for (const type of VEHICLE_TYPES) {
        if (!c.allowed.has(type)) continue;
        for (const u of g.slots(c, type)) {
          const p = g.path(c, type, u);
          expect(p.cells.length).toBeGreaterThan(20);
          for (let k = 0; k < p.cells.length; k++) {
            expect(g.active[p.cells[k]]).toBe(1);
            if (k > 0) expect(p.release[k]).toBeGreaterThanOrEqual(p.release[k - 1]);
          }
        }
      }
    }
  });

  it("xe lớn đi thẳng ở làn 2 và xe máy đi thẳng ở làn 3 đi song song được (không chung ô)", () => {
    for (const t of ["container", "bus", "truck", "car"] as const) {
      for (const u of [-0.85, 0.85]) {
        expect(JunctionGeom.overlap(g.path(lane("Bv2-Br2"), t, 0), g.path(lane("Bv3-Br3"), "motorbike", u)), `${t} / ${u}`).toBe(false);
      }
    }
  });

  it("đường đi cắt nhau thì chung ô; hai hướng rẽ trái đối diện không cắt nhau", () => {
    const car = (id: string) => g.path(lane(id), "car", 0);
    expect(JunctionGeom.overlap(car("Bv2-Br2"), car("Dv2-Dr2"))).toBe(true); // hai trục đi thẳng
    expect(JunctionGeom.overlap(car("Bv1-Tr1"), car("Nv2-Nr2"))).toBe(true); // rẽ trái cắt đi thẳng ngược chiều
    expect(JunctionGeom.overlap(car("Bv1-Tr1"), car("Nv1-Dr1"))).toBe(false); // hai xe rẽ trái đối diện
  });

  it("container rẽ phải: đuôi rơ-moóc quét vào làn xe máy (ô quét rộng hơn ô tô)", () => {
    const truck = g.path(lane("Bv2-Dr2"), "container", 0);
    const car = g.path(lane("Bv2-Dr2"), "car", 0);
    const moto = g.path(lane("Bv3-Dr3"), "motorbike", -0.85);
    expect(truck.cells.length).toBeGreaterThan(car.cells.length * 1.3);
    expect(JunctionGeom.overlap(truck, moto)).toBe(true);
  });

  it("luật nhường: rẽ trái nhường xe ngược chiều, rẽ phải từ làn ô tô nhường làn xe máy", () => {
    const ids = (c: string) => g.yieldTo(lane(c)).map((l) => l.id).sort();
    expect(ids("Bv1-Tr1")).toEqual(expect.arrayContaining(["Nv1-Nr1", "Nv2-Nr2", "Nv3-Nr3"]));
    expect(ids("Bv2-Dr2")).toEqual(["Bv3-Br3", "Bv3-Dr3"]);
    expect(ids("Bv2-Br2")).toEqual([]);
    expect(ids("Bv3-Dr3")).toEqual([]);
  });
});

/**
 * Phần thân xe nằm NGOÀI vùng ô giữ chỗ (đuôi rơ-moóc văng ra khi rẽ, rơ-moóc cắt cua ở đầu làn ra)
 * không được chạm chỗ xe ở làn khác có thể đang đứng: 10 m cuối làn vào (trừ 1 m sát vạch – xe dừng cách
 * vạch ít nhất s0 ≥ 1,2 m) và 15 m đầu làn ra sau dải lưới. Dải chiếm chỗ = tim làn ± 1,25 m (xe rộng nhất
 * 2,5 m; xe máy hai làn con cũng nằm trong ± 1,25 m).
 */
describe("hình học ngã tư đủ rộng cho xe container", () => {
  const bands: { lane: Lane; box: Obb }[] = [];
  const bandBox = (l: Lane, s0: number, s1: number): Obb => {
    const p = lanePoint(l, (s0 + s1) / 2);
    return setObb(makeObb(), p.x, p.y, Math.atan2(p.ty, p.tx), (s1 - s0) / 2, 1.25);
  };
  for (const a of g.approaches) bands.push({ lane: a, box: bandBox(a, a.length - 10, a.length - 1) });
  for (const e of new Set(g.connectors.map((c) => c.next[0]))) bands.push({ lane: e, box: bandBox(e, g.cfg.exitApron, g.cfg.exitApron + 15) });

  it("mọi hướng đi × loại xe × làn con: không quệt vào dải chiếm chỗ của làn khác (cách ≥ 0,1 m)", { timeout: 60_000 }, () => {
    let checked = 0;
    const hits: string[] = [];
    for (const c of g.connectors) {
      for (const type of VEHICLE_TYPES) {
        if (!c.allowed.has(type)) continue;
        for (const u of g.slots(c, type)) {
          walkPath(c, type, u, 0.2, (v, progress) => {
            if (progress < -2) return true;
            for (const b of bands) {
              if (b.lane === c.prev[0] || b.lane === c.next[0]) continue;
              for (let i = 0; i < v.obbCount; i++) {
                if (obbOverlap(v.obbs[i], b.box, 0.1)) hits.push(`${c.id} ${type} u=${u} quệt ${b.lane.id} ở quãng ${progress.toFixed(1)}`);
              }
            }
            checked++;
            return progress < c.length + g.cfg.exitApron + 30;
          });
        }
      }
    }
    expect(hits.slice(0, 5)).toEqual([]);
    expect(checked).toBeGreaterThan(5000);
  });
});

function heldBy(sim: TrafficSim): Map<number, Set<string>> {
  const m = new Map<number, Set<string>>();
  for (const v of sim.vehicles) {
    const r = v.res;
    if (!r) continue;
    for (let k = r.next; k < r.path.cells.length; k++) {
      const c = r.path.cells[k];
      let s = m.get(c);
      if (!s) m.set(c, (s = new Set()));
      s.add(r.path.conn.id);
    }
  }
  return m;
}

describe("cấp ô giữ chỗ trong mô phỏng", () => {
  it("không ô nào bị hai xe khác làn nối cùng giữ; bộ đếm ô khớp với các xe đang giữ", { timeout: 60_000 }, () => {
    const sim = new TrafficSim(net, { seed: 11, targetCount: 40 });
    const jn = sim.junctions[0];
    const bad: string[] = [];
    for (let i = 1; i <= 240 / DT; i++) {
      sim.step();
      if (i % 30 !== 0) continue;
      const held = heldBy(sim);
      for (const [c, conns] of held) {
        if (conns.size !== 1 || jn.holders[c] === 0) bad.push(`ô ${c} t=${sim.time.toFixed(2)}: ${[...conns]}`);
      }
      let total = 0;
      for (let c = 0; c < jn.holders.length; c++) if (jn.holders[c] > 0) total++;
      if (total !== held.size) bad.push(`t=${sim.time.toFixed(2)}: ${total} ô bị giữ, xe giữ ${held.size} ô`);
    }
    expect(bad.slice(0, 5)).toEqual([]);
    expect(jn.stats.grants).toBeGreaterThan(80);
  });

  it("đèn đỏ: xe dừng trước vạch, đèn xanh mới qua (có giữ ô)", { timeout: 30_000 }, () => {
    const sim = new TrafficSim(net, { seed: 1, targetCount: 0 });
    const jn = sim.junctions[0];
    // Bắc–Nam xanh 0–25 s. Đặt xe lúc t = 26 s (đang vàng → sắp đỏ), cách vạch 60 m
    while (sim.time < 26) sim.step();
    const car = sim.addVehicle({ type: "car", laneId: "Bv2", s: 90, v: 10, v0: 13 })!;
    let entered = -1;
    sim.onEvent = (e) => {
      if (e.kind === "enterJunction" && e.id === car.id) entered = e.t;
    };
    let minGap = Infinity;
    while (sim.time < 70 && entered < 0) {
      sim.step();
      if (car.lane === lane("Bv2") && jn.light(car.lane).color !== "green") minGap = Math.min(minGap, car.lane.length - car.s);
    }
    expect(entered).toBeGreaterThanOrEqual(60); // chỉ qua khi pha Bắc–Nam xanh lại (t = 60 s)
    expect(minGap).toBeGreaterThan(0.3);
    expect(minGap).toBeLessThan(4);
    expect(sim.stats.redLightRuns).toBe(0);
    expect(jn.stats.grants).toBe(1);
  });

  it("rẽ trái nhường xe đi thẳng ngược chiều đang tới", { timeout: 30_000 }, () => {
    const sim = new TrafficSim(net, { seed: 2, targetCount: 0 });
    const left = sim.addVehicle({ type: "car", laneId: "Bv1", s: lane("Bv1").length - 3, v: 0 })!;
    left.nextLane = lane("Bv1-Tr1");
    const oncoming = sim.addVehicle({ type: "car", laneId: "Nv1", s: lane("Nv1").length - 45, v: 12, v0: 13 })!;
    oncoming.nextLane = lane("Nv1-Nr1");
    const order: number[] = [];
    sim.onEvent = (e) => {
      if (e.kind === "enterJunction") order.push(e.id);
    };
    for (let i = 0; i < 20 / DT; i++) {
      sim.step();
      expect(findOverlaps(sim.vehicles)).toEqual([]);
    }
    expect(order).toEqual([oncoming.id, left.id]);
  });

  it("bật xi nhan đúng hướng trước khi rẽ và tắt sau khi ra khỏi nút", { timeout: 60_000 }, () => {
    const sim = new TrafficSim(net, { seed: 5, targetCount: 30 });
    let turns = 0;
    sim.onEvent = (e) => {
      if (e.kind !== "enterJunction") return;
      const v = sim.vehicles.find((x) => x.id === e.id) as Vehicle;
      const t = (v.nextLane as Lane).turn;
      if (t !== "straight") {
        turns++;
        expect(v.signal).toBe(t);
      } else expect(v.signal).toBe("none");
    };
    for (let i = 0; i < 180 / DT; i++) sim.step();
    expect(turns).toBeGreaterThan(20);
    for (const v of sim.vehicles) if (v.lane.road?.endsWith("r") && v.trail.length === 0 && v.state === "drive") expect(v.signal).toBe("none");
  });

  it("cùng seed → kết quả giống hệt; tốc độ khung hình không ảnh hưởng", { timeout: 60_000 }, () => {
    const run = (frameDt: number) => {
      const sim = new TrafficSim(net, { seed: 9, targetCount: 30 });
      while (sim.tick < 7200) sim.advance(Math.min(frameDt, (7200 - sim.tick) * DT), 1000);
      return fingerprint(sim);
    };
    const a = run(1 / 30);
    expect(run(1 / 144)).toBe(a);
    expect(run(1 / 30)).toBe(a);
  });
});
