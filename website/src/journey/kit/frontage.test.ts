import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { OsmData } from "../osm";
import { buildRoadNet } from "../roadnet";
import { buildWalkNet, buildWhereIndex } from "../walknet";
import { buildStreetKit, FLOOR_H, rampHeightAt } from "./frontage";

const data = JSON.parse(readFileSync("public/journey/tdn-core.json", "utf8")) as OsmData;
const rn = buildRoadNet(data, { radius: 330 });
const where = buildWhereIndex(rn, buildWalkNet(data, rn, 370));

describe("bộ đồ họa phố Việt – phần dữ liệu", () => {
  const kit = buildStreetKit(data, rn);

  it("sinh dãy nhà ống mặt phố, cửa hàng, cột đèn chiếu sáng", () => {
    expect(kit.lots.length).toBeGreaterThan(300);
    expect(kit.lots.filter((l) => l.shop >= 0).length).toBeGreaterThan(50);
    expect(kit.poles.length).toBeGreaterThan(100);
  });

  it("thành phố trung tâm: lưới điện ngầm – không có dây điện nổi (OSM không ghi cột / đường dây điện quanh trường)", () => {
    expect(kit.power).toBe("underground");
    expect(kit.wires.length).toBe(0);
    expect(kit.poles.every((p) => p.lamp)).toBe(true);
    // bản đồ nông thôn / miền núi bật lưới điện nổi
    const rural = buildStreetKit(data, rn, { power: "overhead" });
    expect(rural.wires.length).toBeGreaterThan(rural.poles.length);
  });

  it("kích thước căn nhà hợp lý", () => {
    for (const l of kit.lots) {
      expect(l.width).toBeGreaterThan(2.5);
      expect(l.width).toBeLessThan(7);
      expect(l.floors * FLOOR_H).toBeLessThanOrEqual(120);
    }
  });

  it("công trình có thật vẽ theo dữ liệu OSM: Vincom Center Đồng Khởi – đế đá granite 12 m, hai tháp kính 115 m, nhãn tên", () => {
    const towers = kit.bigs.filter((b) => b.material === "glass" && b.h >= 100);
    expect(towers.length).toBeGreaterThanOrEqual(2);
    expect(towers.every((b) => b.color === "#42a9c5")).toBe(true);
    expect(kit.bigs.some((b) => b.material === "stone" && Math.abs(b.h - 12) < 0.01 && b.color === "#9c8677")).toBe(true);
    expect(kit.landmarks.some((l) => l.name === "Vincom Center Đồng Khởi")).toBe(true);
  });

  it("Vincom: lối vào đúng điểm cửa OSM (3 cửa có bảng chữ), dốc hầm bên trái cửa đi xuống dưới mặt đất", () => {
    const e = kit.entrances.find((x) => x.signs.length === 3);
    expect(e).toBeDefined();
    expect(Math.hypot(e!.x - 94.37, e!.y + 98.38)).toBeLessThan(5);
    expect(kit.ramps.length).toBe(1);
    const r = kit.ramps[0];
    // đầu dốc ngang mặt đất, cuối dốc sâu 3,6 m
    expect(rampHeightAt(kit, r.a)).toBeCloseTo(0, 5);
    expect(rampHeightAt(kit, r.b)).toBeCloseTo(-3.6, 5);
    expect(rampHeightAt(kit, { x: 0, y: 0 })).toBeNull();
  });

  it("tất định: cùng dữ liệu, cùng hạt giống → giống hệt", () => {
    const again = buildStreetKit(data, rn);
    expect(again.lots.map((l) => [l.x, l.floors, l.shop])).toEqual(kit.lots.map((l) => [l.x, l.floors, l.shop]));
  });

  it("cột đèn không đứng giữa lòng đường", () => {
    const onRoad = kit.poles.filter((p) => {
      const r = where.roadAt(p);
      return r !== null && r.junction === null;
    });
    expect(onRoad.length).toBe(0);
  });
});
