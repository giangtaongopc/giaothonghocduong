import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { OsmData } from "../osm";
import { buildRoadNet } from "../roadnet";
import { buildWalkNet, buildWhereIndex } from "../walknet";
import { buildStreetKit, FLOOR_H } from "./frontage";

const data = JSON.parse(readFileSync("public/journey/tdn-core.json", "utf8")) as OsmData;
const rn = buildRoadNet(data, { radius: 330 });
const where = buildWhereIndex(rn, buildWalkNet(data, rn, 370));

describe("bộ đồ họa phố Việt – phần dữ liệu", () => {
  const kit = buildStreetKit(data, rn);

  it("sinh dãy nhà ống mặt phố, cửa hàng, cột điện, dây điện", () => {
    expect(kit.lots.length).toBeGreaterThan(300);
    expect(kit.lots.filter((l) => l.shop >= 0).length).toBeGreaterThan(50);
    expect(kit.poles.length).toBeGreaterThan(100);
    expect(kit.wires.length).toBeGreaterThan(kit.poles.length);
    for (const l of kit.lots) {
      expect(l.width).toBeGreaterThan(2.5);
      expect(l.width).toBeLessThan(7);
      expect(l.floors * FLOOR_H).toBeLessThanOrEqual(120);
    }
  });

  it("tất định: cùng dữ liệu, cùng hạt giống → giống hệt", () => {
    const again = buildStreetKit(data, rn);
    expect(again.lots.map((l) => [l.x, l.floors, l.shop])).toEqual(kit.lots.map((l) => [l.x, l.floors, l.shop]));
  });

  it("xe máy dựng không nằm dưới lòng đường, cột điện không đứng giữa lòng đường", () => {
    for (const b of kit.bikes) expect(where.roadAt(b)).toBeNull();
    const onRoad = kit.poles.filter((p) => {
      const r = where.roadAt(p);
      return r !== null && r.junction === null;
    });
    expect(onRoad.length).toBe(0);
  });
});
