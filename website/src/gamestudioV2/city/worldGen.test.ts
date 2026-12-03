import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { MapBuilding, MapRoad, NguyenHueMap, P2 } from "../world/mapData";
import { CITY_BUILDINGS } from "./buildingLibrary";
import { RoadIndex, isTrafficIsland, minAreaRect, planBuilding, planCity, streetLampSpots, streetTreeSpots } from "./worldGen";

const rectPts = (x0: number, z0: number, x1: number, z1: number): P2[] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
  [x0, z0],
];
// đường chạy dọc trục X tại z = 0, rộng 7 m (tertiary)
const road: MapRoad = {
  id: 1,
  highway: "tertiary",
  pts: [
    [-100, 0],
    [100, 0],
  ],
};
const idx = new RoadIndex([road]);

describe("THÀNH PHỐ GĐ2 – bộ sinh thế giới", () => {
  it("hình chữ nhật bao nhỏ nhất của mặt bằng xoay 30°", () => {
    const a = Math.PI / 6;
    const rot = ([x, z]: P2): P2 => [x * Math.cos(a) - z * Math.sin(a), x * Math.sin(a) + z * Math.cos(a)];
    const r = minAreaRect(rectPts(-5, -2, 5, 2).map(rot));
    expect([r.hu, r.hv].sort((p, q) => p - q)).toEqual([expect.closeTo(2, 5), expect.closeTo(5, 5)]);
  });

  it("dãy nhà phố: mặt tiền quay ra đường, chia ~5 m/căn, sát mép trước, phần sâu lấp khối sau", () => {
    // mặt bằng 15,6 m mặt tiền × 18 m sâu, cách tim đường 6 m (mép đường 3,5 m)
    const b: MapBuilding = { id: 42, pts: rectPts(-7.8, 6, 7.8, 24), building_levels: "3" };
    const p = planBuilding(b, idx, 3.4);
    expect(p.role).toBe("rowhouse");
    expect(p.houses.length).toBe(3);
    for (const h of p.houses) {
      // mặt tiền mẫu (+Z cục bộ) quay về đường (−Z thế giới): rotY = π
      expect(Math.abs(Math.abs(h.rotY) - Math.PI)).toBeLessThan(1e-6);
      const m = CITY_BUILDINGS.models.find((x) => x.name === h.model)!;
      expect(m.floors).toBe(3);
      // mép trước của mẫu nằm trên mép mặt bằng z = 6
      expect(h.z - m.frontDepth * h.sz).toBeCloseTo(6, 5);
    }
    expect(p.backs.length).toBe(3);
    for (const k of p.backs) expect(k.z).toBeGreaterThan(10);
  });

  it("nhà > 6 tầng hoặc méo → khối tự sinh; địa danh → để GĐ4", () => {
    expect(planBuilding({ id: 1, pts: rectPts(-10, 6, 10, 30), building_levels: "12" }, idx, 3.4).role).toBe("block");
    const lShape: P2[] = [
      [0, 6],
      [30, 6],
      [30, 8],
      [2, 8],
      [2, 40],
      [0, 40],
      [0, 6],
    ];
    expect(planBuilding({ id: 2, pts: lShape, building_levels: "3" }, idx, 3.4).role).toBe("block");
    expect(planBuilding({ id: 3, name: "Nhà hát Thành phố", pts: rectPts(-10, 6, 10, 30) }, idx, 3.4).role).toBe("landmark");
  });

  it("cây vỉa hè hai bên đường, tránh nền nhà và đầu mút đường", () => {
    const spots = streetTreeSpots([road], ([x]) => x > 50);
    expect(spots.length).toBeGreaterThan(8);
    for (const [x, z] of spots) {
      expect(Math.abs(Math.abs(z) - 5.1)).toBeLessThan(1e-6); // 3,5 + 1,6 m
      expect(x).toBeLessThanOrEqual(50);
      expect(Math.abs(x)).toBeLessThan(91);
    }
  });

  it("đảo giữa đường (mép sát đường xe) và vòng xuyến theo tên không trồng cây; công viên trong khối nhà thì có", () => {
    // dải phân cách 6 m × 60 m giữa hai làn: z ∈ [4,10], hai đường ở z = 0 và z = 14
    const road2: MapRoad = {
      id: 2,
      highway: "tertiary",
      pts: [
        [-100, 14],
        [100, 14],
      ],
    };
    expect(isTrafficIsland(rectPts(-30, 4, 30, 10), [road, road2])).toBe(true);
    // công viên lùi sâu 30 m khỏi đường
    expect(isTrafficIsland(rectPts(-30, 40, 30, 90), [road])).toBe(false);
    expect(isTrafficIsland(rectPts(-30, 40, 30, 90), [road], "Công trường Mê Linh")).toBe(true);
  });

  it("cột đèn so le hai bên sát mép đường, cần đèn quay vào lòng đường", () => {
    const spots = streetLampSpots([road], () => false);
    expect(spots.length).toBeGreaterThan(3);
    const sides = new Set<number>();
    for (const [x, z, rotY] of spots) {
      expect(Math.abs(Math.abs(z) - 4.1)).toBeLessThan(1e-6); // 3,5 + 0,6 m
      expect(Math.abs(x)).toBeLessThan(89);
      // trục +X cục bộ sau khi xoay rotY: (cos, −sin) – phải chỉ về tim đường z = 0
      expect(Math.sign(-Math.sin(rotY))).toBe(-Math.sign(z));
      sides.add(Math.sign(z));
    }
    expect(sides.size).toBe(2);
  });

  it("bản đồ thật Nguyễn Huệ + Trần Đại Nghĩa: đa số nhà là dãy nhà phố, tất định", () => {
    const map = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../public/gs2/maps/nguyen-hue.json"), "utf8")) as NguyenHueMap & {
      frame: { schoolLocal: P2 };
    };
    const a = planCity(map.buildings, map.roads, map.levelHeightInferred);
    const b = planCity(map.buildings, map.roads, map.levelHeightInferred);
    expect(b.houses).toEqual(a.houses);
    expect(a.stats.rowhouse).toBeGreaterThan(a.stats.buildings * 0.4);
    expect(a.stats.landmark).toBeGreaterThan(0);
    expect(map.frame.schoolLocal[1]).toBeGreaterThan(500); // trường nằm phía UBND, ngoài đoạn phố đi bộ
    console.log("planCity", JSON.stringify(a.stats));
  });
});
