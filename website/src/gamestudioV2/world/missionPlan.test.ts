import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { decodeGraph, type RawGraph } from "@/journey/route";
import { decodeTile, tilesAround, type TileIndex } from "@/journey/tiles";
import nh from "../../../public/gs2/maps/nguyen-hue.json";
import { schoolLayout } from "../city/landmarks";
import { localToJourney, type MapFrame } from "../city/farCity";
import type { NguyenHueMap } from "./mapData";
import { HOME_RANGE, DELIVERY_RANGE, SHOP_RANGE, SHOP_FALLBACK, planMission, shopsIn, type AreaData } from "./missionPlan";

const DIR = path.resolve(__dirname, "../../../public/journey/tdn");
const index = JSON.parse(fs.readFileSync(path.join(DIR, "index.json"), "utf8")) as TileIndex & { radius: number };
const graph = decodeGraph(JSON.parse(fs.readFileSync(path.join(DIR, "graph.json"), "utf8")) as RawGraph);
const tileCache = new Map<string, ReturnType<typeof decodeTile>>();
const areaSync = (p: { x: number; y: number }, r: number): AreaData => {
  const out: AreaData = { buildings: [], roads: [], nodes: [] };
  for (const k of tilesAround(index, p.x, p.y, r)) {
    let t = tileCache.get(k);
    if (!t) tileCache.set(k, (t = decodeTile(JSON.parse(fs.readFileSync(path.join(DIR, `${k}.json`), "utf8")), index.unit)));
    (out.buildings as unknown[]).push(...t.buildings);
    (out.roads as unknown[]).push(...t.roads);
    (out.nodes as unknown[]).push(...t.nodes);
  }
  return out;
};
const areaAt = async (p: { x: number; y: number }, r: number) => areaSync(p, r);
const map = nh as unknown as NguyenHueMap & { frame: MapFrame };
const s = schoolLayout(map)!;
const [gx, gy] = localToJourney(map.frame)([s.gate.x, s.gate.z]);
const gate = { x: gx, y: gy };

describe("nhiệm vụ từ nhà (M1)", () => {
  it("cổng trường TĐN gần tâm dữ liệu (trường) – đổi hệ toạ độ đúng", () => {
    expect(Math.hypot(gate.x, gate.y)).toBeLessThan(120);
  });

  it("đi học: nhà cách cổng trường 0,5–2 km, tuyến nối nhà → cổng, tất định theo hạt giống", async () => {
    for (const seed of [1, 2, 3]) {
      const p = await planMission(graph, gate, "school", "bike", seed, index.radius, areaAt);
      expect(p, `seed ${seed}`).not.toBeNull();
      const d = Math.hypot(p!.home.x - gate.x, p!.home.y - gate.y);
      expect(d).toBeGreaterThan(HOME_RANGE[0] * 0.8);
      expect(d).toBeLessThan(HOME_RANGE[1] + 300);
      const r = p!.legs[0].route;
      expect(Math.hypot(r.pts[0].x - p!.home.x, r.pts[0].y - p!.home.y)).toBeLessThan(1);
      expect(Math.hypot(r.pts.at(-1)!.x - gate.x, r.pts.at(-1)!.y - gate.y)).toBeLessThan(1);
      expect(r.length).toBeGreaterThan(d * 0.9);
    }
    const a = await planMission(graph, gate, "school", "walk", 42, index.radius, areaAt);
    const b = await planMission(graph, gate, "school", "walk", 42, index.radius, areaAt);
    expect(a!.home).toEqual(b!.home);
  });

  it("đi mua đồ: cửa hàng có thật trên OSM cách nhà 200–800 m (không có thì tới 1 300 m), đi rồi về nhà (2 chặng)", async () => {
    let ok = 0;
    for (const seed of [5, 6, 7, 8]) {
      const p = await planMission(graph, gate, "shop", "walk", seed, index.radius, areaAt);
      if (!p) continue;
      ok++;
      const d = Math.hypot(p.dest.x - p.home.x, p.dest.y - p.home.y);
      expect(d).toBeGreaterThanOrEqual(SHOP_RANGE[0]);
      expect(d).toBeLessThanOrEqual(SHOP_FALLBACK + 40);
      expect(p.legs).toHaveLength(2);
      expect(p.legs[1].to).toEqual(p.home);
      expect(p.dest.name.length).toBeGreaterThan(2);
      // điểm đến ở trước mặt tiền – không nằm trong nhà
      const area = areaSync(p.dest, 80);
      const inside = area.buildings.some((b) => {
        let ins = false;
        for (let i = 0, j = b.pts.length - 1; i < b.pts.length; j = i++) {
          const [xi, yi] = b.pts[i];
          const [xj, yj] = b.pts[j];
          if (yi > p.dest.y !== yj > p.dest.y && p.dest.x < ((xj - xi) * (p.dest.y - yi)) / (yj - yi) + xi) ins = !ins;
        }
        return ins;
      });
      expect(inside).toBe(false);
    }
    expect(ok).toBeGreaterThan(0);
  });

  it("giao đồ: nhà người nhận cách nhà 400–1500 m (đường chim bay, có sai số do bám nút đường)", async () => {
    const p = await planMission(graph, gate, "delivery", "moto", 11, index.radius, areaAt);
    expect(p).not.toBeNull();
    const d = Math.hypot(p!.dest.x - p!.home.x, p!.dest.y - p!.home.y);
    expect(d).toBeGreaterThan(DELIVERY_RANGE[0] * 0.7);
    expect(d).toBeLessThan(DELIVERY_RANGE[1] + 300);
    expect(p!.dest.name).toBe("Nhà người nhận");
  });

  it("quanh trường có cửa hàng thật để chọn", () => {
    expect(shopsIn(areaSync(gate, 1500)).length).toBeGreaterThan(5);
  });
});
