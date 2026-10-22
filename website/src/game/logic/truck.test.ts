import { describe, expect, it } from "vitest";
import { NORTH, EAST, angleDiff } from "./geometry";
import {
  arc,
  cornerTrace,
  distanceAtTime,
  laneChange,
  profileDuration,
  simulate,
  straight,
  tractorFrame,
  truckFromFront,
  turnCorners,
} from "./truck";
import { setHeavy } from "./heavy";

// Các test này kiểm mô hình XE CONTAINER (vẫn là một lựa chọn; màn chơi mặc định xe tải – heavy.test.ts)
setHeavy("container");

const front = { x: 1.75, y: -11.5, theta: NORTH };
const last = <T,>(arr: T[]): T => arr[arr.length - 1];

describe("truck kinematics", () => {
  it("truckFromFront đặt trục sau sau cản trước 5 m", () => {
    const s = truckFromFront(front);
    expect(s.x).toBeCloseTo(1.75);
    expect(s.y).toBeCloseTo(-16.5);
    expect(tractorFrame(s).y).toBeCloseTo(-11.5);
  });

  it("đi thẳng: rơ-moóc giữ nguyên hướng", () => {
    const sim = simulate(truckFromFront(front), [straight(20)]);
    expect(sim.total).toBeCloseTo(20, 1);
    expect(last(sim.states).y).toBeCloseTo(3.5, 1);
    expect(last(sim.states).t2).toBeCloseTo(NORTH);
  });

  it("rẽ phải 90°: đầu kéo quay sang hướng Đông, rơ-moóc quay chậm hơn", () => {
    const sim = simulate(truckFromFront(front), [arc("right", 14.75, 90)]);
    expect(angleDiff(last(sim.states).t1, EAST)).toBeCloseTo(0, 2);
    expect(angleDiff(last(sim.states).t2, EAST)).toBeGreaterThan(0.1);
  });

  it("chênh lệch bánh xe: góc sau-trong của thùng cắt vào trong cua", () => {
    const sim = simulate(truckFromFront(front), [arc("right", 14.75, 90), straight(8)]);
    const c = turnCorners("right");
    const inner = cornerTrace(sim, "trailer", c.trailerInnerRear, 1);
    const outer = cornerTrace(sim, "tractor", c.tractorOuterFront, 1);
    const center = { x: 1.75 + 14.75, y: -16.5 }; // tâm cung tròn của trục sau
    const rInner = Math.min(...inner.map((p) => Math.hypot(p.x - center.x, p.y - center.y)));
    const rOuter = Math.max(...outer.map((p) => Math.hypot(p.x - center.x, p.y - center.y)));
    expect(rInner).toBeLessThan(14.75 - 1.25 - 1); // cắt vào trong hơn 1 m so với thân đầu kéo
    expect(rOuter).toBeGreaterThan(14.75);
  });

  it("chuyển làn sang phải dịch ngang đúng khoảng", () => {
    const sim = simulate(truckFromFront(front), laneChange("right", 3.5, 20));
    expect(last(sim.states).x - 1.75).toBeCloseTo(3.5, 1);
    expect(angleDiff(last(sim.states).t1, NORTH)).toBeCloseTo(0, 3);
  });

  it("lùi xe: quãng đường dương, vị trí lùi về phía Nam", () => {
    const sim = simulate(truckFromFront(front), [straight(-8)]);
    expect(sim.total).toBeCloseTo(8, 1);
    expect(last(sim.states).y).toBeCloseTo(-24.5, 1);
  });

  it("hồ sơ tốc độ: bắt đầu 0, kết thúc đúng tổng quãng đường, không giảm", () => {
    const total = 30;
    const T = profileDuration(total);
    expect(distanceAtTime(0, total)).toBe(0);
    expect(distanceAtTime(T, total)).toBeCloseTo(total);
    let prev = 0;
    for (let t = 0; t <= T; t += T / 50) {
      const d = distanceAtTime(t, total);
      expect(d).toBeGreaterThanOrEqual(prev - 1e-9);
      prev = d;
    }
    expect(distanceAtTime(profileDuration(2), 2)).toBeCloseTo(2);
  });
});
