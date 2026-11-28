import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildNetwork } from "@/game/traffic/network";
import { TrafficSim } from "@/game/traffic/sim";
import type { OsmData } from "./osm";
import { buildRoadNet } from "./roadnet";

const data = JSON.parse(readFileSync("public/journey/tdn-core.json", "utf8")) as OsmData;

describe("mạng làn từ OSM quanh Trường Trần Đại Nghĩa", () => {
  const rn = buildRoadNet(data, { radius: 330 });
  const net = buildNetwork(rn.config);

  it("dựng được mạng làn hợp lệ, có nút giao có đèn", () => {
    expect(rn.edges.length).toBeGreaterThan(20);
    expect(rn.junctions.filter((j) => j.signalized).length).toBeGreaterThanOrEqual(3);
    expect(net.entries.length).toBeGreaterThan(5);
    // mọi làn nối nằm trong một nút giao đã khai báo
    for (const l of net.lanes) if (l.junction) expect(rn.config.junctions!.some((j) => j.id === l.junction)).toBe(true);
  });

  it("xe chạy 3 phút: không chồng xe, không vượt đèn đỏ, không kẹt cứng", () => {
    const sim = new TrafficSim(net, { seed: 7, targetCount: 70, checkInvariants: true });
    sim.warmup(180);
    const s = sim.stats;
    expect(s.overlaps).toBe(0);
    expect(s.redLightRuns).toBe(0);
    expect(s.despawned).toBeGreaterThan(30);
    expect(s.maxStoppedGreen).toBeLessThan(90);
    expect(sim.vehicles.length).toBeGreaterThan(20);
  }, 30000);
});
