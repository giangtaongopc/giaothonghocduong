import { describe, expect, it } from "vitest";
import { buildNetwork, lanePoint, laneToWorld, offsetPolyline, projectToLane, type LaneConfig, type NetworkConfig } from "./network";
import { LANE_WIDTH, ROAD_LENGTH, STRAIGHT_ROAD } from "./maps/straightRoad";
import type { VehicleType } from "./types";
import { Rng } from "../logic/random";

const net = buildNetwork(STRAIGHT_ROAD);
const lane = (id: string) => {
  const l = net.byId.get(id);
  if (!l) throw new Error(id);
  return l;
};

const bent: NetworkConfig = {
  id: "gap-khuc",
  lanes: [
    {
      id: "L",
      points: [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
      ],
      width: 3,
      speedLimit: 10,
      allowed: ["car"],
    },
  ],
};

describe("mạng làn – đường thẳng 3 làn mỗi chiều", () => {
  it("6 làn, cùng độ dài, tim làn đúng vị trí (lưu thông bên phải)", () => {
    expect(net.lanes.map((l) => l.id)).toEqual(["B1", "B2", "B3", "N1", "N2", "N3"]);
    for (const l of net.lanes) expect(l.length).toBeCloseTo(ROAD_LENGTH, 6);
    // Chiều Bắc nằm phía Đông (x > 0), chiều Nam nằm phía Tây (x < 0)
    expect(lane("B1").points[0].x).toBeCloseTo(LANE_WIDTH / 2);
    expect(lane("B2").points[0].x).toBeCloseTo(LANE_WIDTH * 1.5);
    expect(lane("B3").points[0].x).toBeCloseTo(LANE_WIDTH * 2.5);
    expect(lane("N3").points[0].x).toBeCloseTo(-LANE_WIDTH * 2.5);
    expect(lanePoint(lane("B1"), 0).ty).toBeCloseTo(1);
    expect(lanePoint(lane("N1"), 0).ty).toBeCloseTo(-1);
  });

  it("làn kề trái/phải đối xứng, cách nhau đúng một bề rộng làn, vạch đứt cho phép chuyển", () => {
    for (const l of net.lanes) {
      if (l.right) {
        expect(l.right.lane.left?.lane).toBe(l);
        expect(l.right.dist).toBeCloseTo(LANE_WIDTH);
        expect(l.right.canChange).toBe(true);
      }
    }
    expect(lane("B1").left).toBeNull();
    expect(lane("B3").right).toBeNull();
    expect(lane("B1").right?.lane.id).toBe("B2");
  });

  it("làn sát lề chỉ cho xe máy và chia 2 làn con nằm trong bề rộng làn", () => {
    const b3 = lane("B3");
    expect([...b3.allowed]).toEqual(["motorbike"]);
    expect(b3.subLanes).toEqual([-0.85, 0.85]);
    expect(lane("B2").allowed.has("motorbike")).toBe(false);
    expect(lane("B2").allowed.has("container")).toBe(true);
  });

  it("không có làn nối tiếp → mọi làn đều là làn đầu vào", () => {
    expect(net.entries.length).toBe(6);
    for (const l of net.lanes) expect(l.next).toEqual([]);
  });

  it("u dương là bên PHẢI theo chiều xe chạy", () => {
    expect(laneToWorld(lane("B1"), 10, 1).x).toBeGreaterThan(lane("B1").points[0].x); // đi lên Bắc: phải = Đông
    expect(laneToWorld(lane("N1"), 10, 1).x).toBeLessThan(lane("N1").points[0].x); // đi xuống Nam: phải = Tây
  });
});

describe("tham số hoá theo độ dài cung", () => {
  const L = buildNetwork(bent).lanes[0];

  it("độ dài và điểm trên polyline gấp khúc", () => {
    expect(L.length).toBeCloseTo(20);
    expect(lanePoint(L, 5)).toMatchObject({ x: 5, y: 0, tx: 1, ty: 0 });
    const p = lanePoint(L, 15);
    expect(p.x).toBeCloseTo(10);
    expect(p.y).toBeCloseTo(5);
    expect(p.ty).toBeCloseTo(1);
  });

  it("ngoại suy thẳng trước đầu làn và sau cuối làn", () => {
    expect(lanePoint(L, -2)).toMatchObject({ x: -2, y: 0 });
    const q = lanePoint(L, 22);
    expect(q.x).toBeCloseTo(10);
    expect(q.y).toBeCloseTo(12);
  });

  it("chiếu điểm lên làn rồi đổi ngược lại khớp nhau", () => {
    const rng = new Rng(3);
    const b2 = lane("B2");
    for (let i = 0; i < 200; i++) {
      const s = rng.range(-20, ROAD_LENGTH + 20);
      const u = rng.range(-3, 3);
      const w = laneToWorld(b2, s, u);
      const c = projectToLane(b2, w.x, w.y);
      expect(c.s).toBeCloseTo(s, 6);
      expect(c.u).toBeCloseTo(u, 6);
    }
    // Trên polyline gấp khúc (xa góc gấp)
    for (const [s, u] of [
      [3, 1],
      [3, -1],
      [16, 1.2],
      [16, -1.2],
    ]) {
      const w = laneToWorld(L, s, u);
      const c = projectToLane(L, w.x, w.y);
      expect(c.s).toBeCloseTo(s, 6);
      expect(c.u).toBeCloseTo(u, 6);
    }
  });

  it("đường song song giữ đúng khoảng cách, kể cả ở góc gấp", () => {
    const pts = offsetPolyline(bent.lanes![0].points, 2);
    expect(pts[0]).toMatchObject({ x: 0, y: -2 });
    expect(pts[1].x).toBeCloseTo(12);
    expect(pts[1].y).toBeCloseTo(-2);
    expect(pts[2]).toMatchObject({ x: 12, y: 10 });
  });
});

describe("liên kết làn và kiểm tra cấu hình", () => {
  const base = (extra: Partial<LaneConfig> = {}) => ({
    width: 3.5,
    speedLimit: 10,
    allowed: ["car"] as VehicleType[],
    ...extra,
  });

  it("làn nối tiếp và làn phía trước được nối hai chiều", () => {
    const n = buildNetwork({
      id: "noi",
      lanes: [
        { id: "A", points: [{ x: 0, y: 0 }, { x: 0, y: 50 }], next: ["B"], ...base() },
        { id: "B", points: [{ x: 0, y: 50 }, { x: 0, y: 90 }], ...base() },
      ],
    });
    const [a, b] = n.lanes;
    expect(a.next).toEqual([b]);
    expect(b.prev).toEqual([a]);
    expect(n.entries).toEqual([a]);
  });

  it("báo lỗi khi cấu hình sai", () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 0, y: 10 },
    ];
    expect(() => buildNetwork({ id: "x", lanes: [{ id: "A", points: pts, ...base() }, { id: "A", points: pts, ...base() }] })).toThrow(/Trùng/);
    expect(() => buildNetwork({ id: "x", lanes: [{ id: "A", points: pts, next: ["Z"], ...base() }] })).toThrow(/không tồn tại/);
    expect(() => buildNetwork({ id: "x", lanes: [{ id: "A", points: pts, ...base({ subLanes: [1.6] }) }] })).toThrow(/làn con/);
    expect(() => buildNetwork({ id: "x", lanes: [{ id: "A", points: pts, ...base({ allowed: [] }) }] })).toThrow(/loại xe/);
    expect(() =>
      buildNetwork({ id: "x", roads: [{ id: "r", points: pts, lanes: [{ id: "A", ...base() }], markings: ["solid"] }] }),
    ).toThrow(/vạch/);
  });
});
