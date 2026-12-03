import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { elbowPosition } from "./armIk";

describe("dắt xe nặng bằng hai tay (IK hai đoạn)", () => {
  it("khuỷu tay giữ đúng chiều dài hai đoạn và cong về phía chỉ định", () => {
    const s = new THREE.Vector3(0, 1, 0);
    const t = new THREE.Vector3(0.3, 0.7, 0.3);
    const e = elbowPosition(s, t, 0.3, 0.3, new THREE.Vector3(0, -1, 0), new THREE.Vector3());
    expect(e.distanceTo(s)).toBeCloseTo(0.3, 5);
    expect(e.distanceTo(t)).toBeCloseTo(0.3, 5);
    expect(e.y).toBeLessThan((s.y + t.y) / 2);
  });

  it("đích quá xa: duỗi thẳng về phía đích, không vỡ", () => {
    const e = elbowPosition(new THREE.Vector3(), new THREE.Vector3(2, 0, 0), 0.3, 0.3, new THREE.Vector3(0, -1, 0), new THREE.Vector3());
    expect(e.x).toBeCloseTo(0.3, 3);
    expect(Math.abs(e.y)).toBeLessThan(0.01);
  });
});
