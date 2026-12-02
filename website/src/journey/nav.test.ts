import { describe, expect, it } from "vitest";
import { maneuverText, nextManeuver, guidePath } from "./nav";
import { makeRoute } from "./route";
import { pickHomeDoor } from "./home";
import type { OsmBuilding } from "./osm";

// tuyến chữ L: đi về phía Đông 200 m rồi rẽ lên phía Bắc 150 m (y Bắc, góc ngược chiều kim đồng hồ → rẽ TRÁI)
const L = makeRoute([
  { x: 0, y: 0 },
  { x: 200, y: 0 },
  { x: 200, y: 150 },
]);

describe("chỉ đường (nav.ts)", () => {
  it("rẽ trái ở đỉnh chữ L, báo khoảng cách còn lại", () => {
    expect(nextManeuver(L, 0)).toEqual({ turn: "left", dist: 200 });
    expect(maneuverText(nextManeuver(L, 120))).toBe("Rẽ trái sau 80 m");
    expect(maneuverText(nextManeuver(L, 195))).toBe("Rẽ trái ngay đây");
  });
  it("qua chỗ rẽ → còn đi thẳng tới cổng trường", () => {
    const m = nextManeuver(L, 230);
    expect(m.turn).toBe("arrive");
    expect(m.dist).toBeCloseTo(120, 6);
    expect(maneuverText(m)).toBe("Cổng trường phía trước 120 m");
  });
  it("chiều ngược lại (Bắc → Đông) là rẽ phải; khúc cong nhẹ không tính là rẽ", () => {
    const R = makeRoute([
      { x: 0, y: 0 },
      { x: 0, y: 300 },
      { x: 300, y: 300 },
      { x: 1000, y: 330 },
    ]);
    expect(nextManeuver(R, 0).turn).toBe("right");
    expect(nextManeuver(R, 320).turn).not.toBe("right");
  });
  it("đoạn ngắn từ cửa nhà ra đường không bị báo là rẽ", () => {
    const D = makeRoute([
      { x: 0, y: 8 },
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 900, y: 0 },
    ]);
    expect(nextManeuver(D, 0).turn).toBe("straight");
  });
  it("vạch chỉ dẫn sát lề phải: xe cách mép 1,2 m, đi bộ lên vỉa hè", () => {
    // lòng đường rộng 8 m quanh tim y = 0; đi về phía Đông → bên phải là phía Nam (y âm)
    const road = { onRoad: (p: { x: number; y: number }) => Math.abs(p.y) < 4, blocked: () => false };
    const straight = makeRoute([
      { x: 0, y: 0 },
      { x: 300, y: 0 },
    ]);
    const bike = guidePath(straight, { x: 0, y: 0 }, 50, false, road);
    const walk = guidePath(straight, { x: 0, y: 0 }, 50, true, road);
    // mép đường dò từng 0,5 m → vạch cách mép 1,2 – 1,7 m
    for (const p of bike.slice(3, -3)) {
      expect(p.y).toBeLessThanOrEqual(-2.3);
      expect(p.y).toBeGreaterThanOrEqual(-2.9);
    }
    for (const p of walk.slice(3, -3)) {
      expect(p.y).toBeLessThan(-4);
      expect(road.onRoad(p)).toBe(false);
    }
  });
});

describe("nhà xuất phát (home.ts)", () => {
  const sq = (x: number, y: number, w: number, h: number, extra: Partial<OsmBuilding> = {}): OsmBuilding => ({
    id: Math.round(x * 1000 + y),
    pts: [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
    building: "yes",
    ...extra,
  });
  const w = (buildings: OsmBuilding[]) => ({
    buildings,
    onRoad: (p: { x: number; y: number }) => Math.abs(p.y) < 4,
    blocked: (p: { x: number; y: number }) => buildings.some((b) => p.x > b.pts[0][0] && p.x < b.pts[1][0] && p.y > b.pts[0][1] && p.y < b.pts[2][1]),
  });
  it("chọn nhà phố gần điểm nhà, đứng trước cửa quay ra đường", () => {
    // nhà 5 x 15 m phía Bắc đường, mặt tiền y = 6 (vỉa hè 4–6)
    const d = pickHomeDoor(w([sq(10, 6, 5, 15)]), { x: 12, y: 0 });
    expect(d).not.toBeNull();
    expect(d!.door.y).toBeCloseTo(6, 6);
    expect(d!.at.y).toBeCloseTo(4.9, 6);
    expect(Math.sin(d!.at.h)).toBeCloseTo(-1, 6); // quay mặt về phía Nam (ra đường)
  });
  it("bỏ cửa hàng, công trình có tên, nhà quá to; không có nhà phù hợp → null", () => {
    const shops = [sq(10, 6, 5, 15, { shop: "convenience" }), sq(20, 6, 5, 15, { name: "Nhà văn hoá" }), sq(30, 6, 40, 40)];
    expect(pickHomeDoor(w(shops), { x: 12, y: 0 })).toBeNull();
  });
  // Codex — bắt đầu: hồi quy nhà bị công trình khác chắn lối ra đường.
  it("không chọn nhà có đoạn nối ra đường bị chắn", () => {
    const buildings = [sq(10, 12, 5, 15), sq(9, 5, 7, 4, { shop: "convenience" })];
    expect(pickHomeDoor(w(buildings), { x: 12, y: 0 })).toBeNull();
  });
  // Codex — kết thúc: hồi quy nhà bị công trình khác chắn lối ra đường.
  // Codex — bắt đầu: hồi quy đường tâm trống nhưng hẻm hai bên quá hẹp cho xe và camera.
  it("không chọn nhà cho xe hai bánh nếu lối ra bị kẹp giữa hai dãy nhà", () => {
    const buildings = [
      sq(10, 12, 5, 15),
      sq(7.5, 3, 3, 7, { shop: "left" }),
      sq(13.5, 3, 3, 7, { shop: "right" }),
    ];
    expect(pickHomeDoor(w(buildings), { x: 12, y: 0 }, -Math.PI / 2, 2.2)).toBeNull();
  });
  // Codex — kết thúc: không sinh xe trong khe nhà dù đường nối ở giữa chưa đâm vật cản.
  // Codex — bắt đầu: không đặt học sinh ngay trên lòng đường và không nối nhà quá xa tuyến.
  it("không chọn cửa nhà nằm trên lòng đường hoặc cách tuyến quá xa", () => {
    const roadDoor = w([sq(10, 2, 5, 15)]);
    expect(pickHomeDoor(roadDoor, { x: 12, y: 0 })).toBeNull();
    expect(pickHomeDoor(w([sq(10, 20, 5, 15)]), { x: 12, y: 0 })).toBeNull();
  });
  // Codex — kết thúc: hồi quy vị trí xuất phát hợp lệ.
});
