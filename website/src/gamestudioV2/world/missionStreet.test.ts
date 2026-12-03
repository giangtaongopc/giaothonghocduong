import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { decodeGraph, type RawGraph } from "@/journey/route";
import { StreetModel, edgePoints, signalAxis, signalLight } from "./missionStreet";
import { createMissionTraffic, stepMissionTraffic } from "./missionTraffic";
import { createRules, stepRules } from "./missionRules";

const g = decodeGraph(JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../public/journey/tdn/graph.json"), "utf8")) as RawGraph);
const street = new StreetModel(g);

/** cạnh một chiều dài ≥ 60 m gần trường (khu Quận 1 nhiều đường một chiều) */
const oneway = (() => {
  for (let e = 0; e < g.eu.length; e++) {
    if (!g.eoneway[e] || g.elen[e] < 60) continue;
    const a = { x: g.xs[g.eu[e]], y: g.ys[g.eu[e]] };
    if (Math.hypot(a.x, a.y) < 1500 && g.egeo[e].length === 0) return e;
  }
  return -1;
})();
const mid = (e: number) => {
  const p = edgePoints(g, e);
  return { x: (p[0].x + p[p.length - 1].x) / 2, y: (p[0].y + p[p.length - 1].y) / 2, h: Math.atan2(p[p.length - 1].y - p[0].y, p[p.length - 1].x - p[0].x) };
};

describe("mô hình đường phố (M2)", () => {
  it("tim đường là lòng đường; lệch ra ngoài mép là vỉa hè", () => {
    expect(oneway).toBeGreaterThanOrEqual(0);
    const m = mid(oneway);
    expect(street.zone(m)).toBe("road");
    const hit = street.nearest(m)!;
    const off = hit.seg.half + 1.5;
    expect(street.zone({ x: m.x - Math.sin(m.h) * off, y: m.y + Math.cos(m.h) * off })).not.toBe("road");
  });

  it("đèn: hướng trục chính và hướng vuông góc không cùng xanh; có lúc cả hai cùng đỏ", () => {
    const n = street.signalsNear({ x: 0, y: 0 }, 1500)[0];
    expect(n).toBeGreaterThanOrEqual(0);
    const a = signalAxis(g, n);
    let allRed = false;
    for (let t = 0; t < 60; t += 0.5) {
      const l1 = signalLight(g, n, a, t);
      const l2 = signalLight(g, n, a + Math.PI / 2, t);
      expect(l1 === "green" && l2 === "green").toBe(false);
      if (l1 === "red" && l2 === "red") allRed = true;
    }
    expect(allRed).toBe(true);
  });
});

describe("dòng xe trên đường thật (M2)", () => {
  it("giữ ~16 xe quanh người chơi, xe đi đúng chiều đường một chiều", () => {
    const tr = createMissionTraffic(7);
    const p = { x: 0, y: 0, h: 0 };
    for (let i = 0; i < 400; i++) stepMissionTraffic(tr, g, p, 0.1);
    expect(tr.vehicles.length).toBeGreaterThan(10);
    for (const v of tr.vehicles) if (g.eoneway[v.e]) expect(v.fwd).toBe(true);
  });

  it("xe dừng khi người chơi đứng ngay phía trước", () => {
    const tr = createMissionTraffic(3);
    const p = { x: 0, y: 0, h: 0 };
    for (let i = 0; i < 100; i++) stepMissionTraffic(tr, g, p, 0.1);
    const v = tr.vehicles[0];
    const blocker = { x: v.x + Math.cos(v.h) * 5, y: v.y + Math.sin(v.h) * 5, h: 0 };
    for (let i = 0; i < 40; i++) stepMissionTraffic(tr, g, blocker, 0.1);
    const still = tr.vehicles.find((x) => x.id === v.id)!;
    expect(still.speed).toBeLessThan(0.5);
  });
});

describe("chấm lỗi trên đường thật (M2)", () => {
  it("đi xe ngược chiều đường một chiều → lỗi (Điều 10 khoản 1); đi đúng chiều → không", () => {
    const m = mid(oneway);
    const tr = createMissionTraffic(1);
    const wrong = createRules("bike");
    for (let i = 0; i < 10; i++) stepRules(wrong, { g, street, traffic: tr, p: m, h: m.h + Math.PI, speed: 4 }, 0.2);
    expect(wrong.faults).toContain("wrong_way");
    const right = createRules("bike");
    for (let i = 0; i < 10; i++) stepRules(right, { g, street, traffic: tr, p: m, h: m.h, speed: 4 }, 0.2);
    expect(right.faults).not.toContain("wrong_way");
  });

  it("đi xe trên vỉa hè → lỗi dẫn Điều 33 khoản 3 điểm b; đi bộ trên vỉa hè → không lỗi", () => {
    const m = mid(oneway);
    const hit = street.nearest(m)!;
    const off = hit.seg.half + 2;
    const p = { x: m.x - Math.sin(m.h) * off, y: m.y + Math.cos(m.h) * off };
    if (street.zone(p) !== "sidewalk") return; // nhà / đường khác sát bên – bỏ qua mẫu này
    const tr = createMissionTraffic(1);
    const ride = createRules("moto");
    let txt = "";
    for (let i = 0; i < 12; i++) for (const e of stepRules(ride, { g, street, traffic: tr, p, h: m.h, speed: 5 }, 0.2)) txt += e.text;
    expect(ride.faults).toContain("sidewalk_ride");
    expect(txt).toMatch(/Điều 33 khoản 3, điểm b/);
    const walk = createRules("walk");
    for (let i = 0; i < 12; i++) stepRules(walk, { g, street, traffic: tr, p, h: m.h, speed: 1.4 }, 0.2);
    expect(walk.faults).toEqual([]);
  });
});

describe("ra / vào cửa nhà qua vỉa hè (M2)", () => {
  it("đi xe trên vỉa hè trong 15 m quanh cửa nhà → không chấm lỗi", () => {
    const m = mid(oneway);
    const hit = street.nearest(m)!;
    const off = hit.seg.half + 2;
    const p = { x: m.x - Math.sin(m.h) * off, y: m.y + Math.cos(m.h) * off };
    if (street.zone(p) !== "sidewalk") return;
    const tr = createMissionTraffic(1);
    const st = createRules("bike");
    for (let i = 0; i < 12; i++) stepRules(st, { g, street, traffic: tr, p, h: m.h, speed: 4, exempt: [{ x: p.x + 5, y: p.y }] }, 0.2);
    expect(st.faults).not.toContain("sidewalk_ride");
  });
});
