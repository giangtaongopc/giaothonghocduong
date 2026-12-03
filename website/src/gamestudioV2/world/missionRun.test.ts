import { describe, expect, it } from "vitest";
import { makeRoute } from "@/journey/route";
import type { MissionPlan } from "./missionPlan";
import { createMissionRun, fastForwardTarget, guidance, stepMissionRun } from "./missionRun";

// tuyến chữ L: đi đông 300 m rồi rẽ trái (bắc) 200 m; có đèn ở quãng 150
const route = makeRoute(
  [
    { x: 0, y: 0 },
    { x: 300, y: 0 },
    { x: 300, y: 200 },
  ],
  [{ x: 150, y: 0 }],
);
const plan = (legs = 1): MissionPlan => ({
  kind: legs === 2 ? "shop" : "school",
  seed: 1,
  mode: "bike",
  home: { x: 0, y: 0, name: "Nhà em" },
  dest: { x: 300, y: 200, name: "Cửa hàng tiện lợi" },
  legs:
    legs === 2
      ? [
          { from: { x: 0, y: 0, name: "Nhà em" }, to: { x: 300, y: 200, name: "Cửa hàng tiện lợi" }, route },
          { from: { x: 300, y: 200, name: "Cửa hàng tiện lợi" }, to: { x: 0, y: 0, name: "Nhà em" }, route: makeRoute([...route.pts].reverse()) },
        ]
      : [{ from: { x: 0, y: 0, name: "Nhà em" }, to: { x: 300, y: 200, name: "Cổng trường" }, route }],
});

describe("chạy nhiệm vụ (M1)", () => {
  it("chỉ đường: rẽ trái sau ~ quãng còn lại tới góc; tiến độ theo vị trí", () => {
    const r = createMissionRun(plan());
    stepMissionRun(r, { x: 100, y: 1 }, 0.1);
    expect(r.s).toBeCloseTo(100, 0);
    const g = guidance(r);
    expect(g.m.turn).toBe("left");
    expect(g.text).toMatch(/^Rẽ trái sau 200 m$/);
    expect(g.left).toBeCloseTo(400, 0);
  });

  it("tua nhanh dừng trước nút có đèn / chỗ rẽ kế tiếp 22 m", () => {
    const r = createMissionRun(plan());
    const t = fastForwardTarget(r)!;
    expect(t.s).toBeCloseTo(128, 0);
    r.s = t.s;
    const t2 = fastForwardTarget(r)!;
    expect(t2.s).toBeCloseTo(278, 0);
  });

  it("tới nơi → hoàn thành; đi mua đồ: tới cửa hàng rồi về nhà", () => {
    const r = createMissionRun(plan(2));
    const ev = stepMissionRun(r, { x: 300, y: 196 }, 0.1);
    expect(ev[0].kind).toBe("leg");
    expect(r.leg).toBe(1);
    expect(r.done).toBe(false);
    const ev2 = stepMissionRun(r, { x: 2, y: 1 }, 0.1);
    expect(ev2[0].kind).toBe("done");
    expect(r.done).toBe(true);
  });

  it("quãng đã đi không tính lần dịch chuyển xa (tua nhanh)", () => {
    const r = createMissionRun(plan());
    stepMissionRun(r, { x: 0, y: 0 }, 0.1);
    stepMissionRun(r, { x: 10, y: 0 }, 0.1);
    stepMissionRun(r, { x: 150, y: 0 }, 0.1);
    expect(r.travelled).toBeCloseTo(10, 5);
  });
});
