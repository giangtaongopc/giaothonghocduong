import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { buildingHeight, centroid, facadeVariant, isClosed, nearestSegment, polygonArea, roadWidth, type NguyenHueMap } from "./mapData";
import { SLICE } from "./slice";

const map = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../public/gs2/maps/nguyen-hue.json"), "utf8")) as NguyenHueMap;

describe("dữ liệu bản đồ Nguyễn Huệ (OSM)", () => {
  it("ghi nguồn ODbL và có các địa danh chính", () => {
    expect(map.source).toMatch(/OpenStreetMap/);
    const names = map.buildings.map((b) => b.name ?? "");
    expect(names.some((n) => /Trụ sở Ủy ban nhân dân Thành phố Hồ Chí Minh/.test(n))).toBe(true);
    expect(names.some((n) => /Rex/.test(n))).toBe(true);
    expect(map.areas.some((a) => a.name === "Bùng binh Cây Liễu")).toBe(true);
  });

  it("làn xe phía Tây Nguyễn Huệ trong dữ liệu khớp toạ độ dùng cho slice", () => {
    const west = map.roads.filter((r) => r.name === "Nguyễn Huệ" && r.pts.some(([x, z]) => x < 0 && z > 150 && z < 245));
    expect(west.length).toBeGreaterThan(0);
    const near = Math.min(...west.map((r) => nearestSegment([SLICE.westLanes[1], 198], r.pts).d));
    expect(near).toBeLessThan(1.5);
    // lối đi bộ thật cắt ngang ở z ≈ 198
    expect(map.nodes.some((n) => n.kind === "crossing" && Math.abs(n.pts[0][1] - 198.6) < 1.5 && Math.abs(n.pts[0][0] + 16.8) < 1.5)).toBe(true);
  });

  it("hàm hình học cơ bản", () => {
    const sq: [number, number][] = [
      [0, 0],
      [10, 0],
      [10, 10],
      [0, 10],
      [0, 0],
    ];
    expect(polygonArea(sq.slice(0, 4))).toBeCloseTo(100);
    expect(centroid(sq.slice(0, 4))).toEqual([5, 5]);
    expect(isClosed(sq)).toBe(true);
    expect(roadWidth({ highway: "tertiary", lanes: "3" })).toBeCloseTo(9.9);
    expect(roadWidth({ highway: "residential" })).toBe(6);
  });

  it("độ cao nhà: dùng số tầng OSM khi có, ngược lại suy đoán và gắn cờ inferred, tất định theo id", () => {
    expect(buildingHeight({ id: 1, pts: [], building_levels: "3" })).toEqual({ h: 3 * 3.4 + 1.2, inferred: false });
    const b = {
      id: 42,
      pts: [
        [0, 0],
        [30, 0],
        [30, 30],
        [0, 30],
      ] as [number, number][],
    };
    expect(buildingHeight(b)).toEqual(buildingHeight(b));
    expect(buildingHeight(b).inferred).toBe(true);
    expect(facadeVariant(5)).toBe(facadeVariant(5));
  });
});
