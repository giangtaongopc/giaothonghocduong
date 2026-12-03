import { describe, expect, it } from "vitest";
import { avoidCamera, isBlocked, type Obstacle } from "./cameraAvoid";
import type { P2 } from "./mapData";

const target: P2 = [0, 0];
const cam: P2 = [0, -5]; // camera sau lưng 5 m

describe("camera tránh vật chắn", () => {
  it("cột giữa nhân vật và camera bị phát hiện; cột lệch ngang hoặc sau camera thì không", () => {
    expect(isBlocked(target, cam, [{ x: 0.1, z: -2.5, r: 0.35 }])).toBe(true);
    expect(isBlocked(target, cam, [{ x: 1.5, z: -2.5, r: 0.35 }])).toBe(false);
    expect(isBlocked(target, cam, [{ x: 0, z: -7, r: 0.35 }])).toBe(false);
    // sát ống kính (lệch ngang 0,9 m) cũng tính là che
    expect(isBlocked(target, cam, [{ x: 0.9, z: -5, r: 0.35 }])).toBe(true);
    // gần ống kính (1,8 m) lệch 25° khỏi giữa khung → che; lệch 70° thì không
    expect(isBlocked(target, cam, [{ x: 1.8 * Math.sin((25 * Math.PI) / 180), z: -5 + 1.8 * Math.cos((25 * Math.PI) / 180), r: 0.2 }])).toBe(true);
    expect(isBlocked(target, cam, [{ x: 1.8 * Math.sin((70 * Math.PI) / 180), z: -5 + 1.8 * Math.cos((70 * Math.PI) / 180), r: 0.2 }])).toBe(false);
    // sát nhân vật (≤ 0,6 m) không tính
    expect(isBlocked(target, cam, [{ x: 0, z: -0.3, r: 0.2 }])).toBe(false);
  });

  it("xe (viên thuốc dọc trục Z) chắn ngang đường nhìn", () => {
    const bus: Obstacle = { x: 0, z: -3, r: 1.5, len: 10 };
    expect(isBlocked([3, -3], [-3, -3], [bus])).toBe(true);
  });

  it("bị che → xoay camera quanh nhân vật tới góc thông gần nhất, giữ khoảng cách", () => {
    const pole: Obstacle = { x: 0, z: -2.5, r: 0.35 };
    const r = avoidCamera(target, cam, [pole]);
    expect(r.angle).not.toBe(0);
    expect(Math.abs(r.angle)).toBeLessThanOrEqual((24 * Math.PI) / 180 + 1e-9);
    expect(Math.hypot(r.pos[0], r.pos[1])).toBeCloseTo(5, 6);
    expect(isBlocked(target, r.pos, [pole])).toBe(false);
  });

  it("giữ phía đã chọn ở khung trước (không lắc qua lại)", () => {
    const pole: Obstacle = { x: 0, z: -2.5, r: 0.35 };
    const left = avoidCamera(target, cam, [pole], -0.2);
    expect(left.angle).toBeLessThan(0);
    const right = avoidCamera(target, cam, [pole], 0.2);
    expect(right.angle).toBeGreaterThan(0);
  });

  it("không bị che → giữ nguyên vị trí, góc 0", () => {
    const r = avoidCamera(target, cam, [{ x: 4, z: 4, r: 0.35 }], 0.4);
    expect(r).toEqual({ pos: cam, angle: 0 });
  });
});
