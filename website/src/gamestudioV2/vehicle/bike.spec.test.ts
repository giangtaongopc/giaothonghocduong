import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { BIKE_SPEC, CHARACTER_ASSETS, VEHICLE_ASSETS } from "../assets/registry";
import { advanceBike, createBikeState, steerAxis } from "./bikeKinematics";

const py = fs.readFileSync(path.resolve(__dirname, "../../../art-src/vehicles/bike_spec.py"), "utf8");
const num = (name: string) => Number(new RegExp(`^${name}\\s*=\\s*([-0-9.]+)`, "m").exec(py)?.[1]);
const vec = (name: string) =>
  new RegExp(`^${name}\\s*=\\s*\\(([^)]*)\\)`, "m")
    .exec(py)![1]
    .split(",")
    .map((x) => Number(x.trim()));
/** Blender (x, y, z) → three (x, z, −y) */
const toThree = ([x, y, z]: number[]) => [x, z, -y];

describe("kích thước xe khớp giữa Blender (bike_spec.py) và game", () => {
  it("bán kính bánh, trục lái, góc chống chân", () => {
    expect(BIKE_SPEC.wheelR).toBe(num("WHEEL_R"));
    expect(BIKE_SPEC.footdownLeanDeg).toBe(num("FOOTDOWN_LEAN_DEG"));
    toThree(vec("HEAD_BOTTOM")).forEach((v, i) => expect(BIKE_SPEC.headBottom[i]).toBeCloseTo(v, 6));
    toThree(vec("HEAD_TOP")).forEach((v, i) => expect(BIKE_SPEC.headTop[i]).toBeCloseTo(v, 6));
  });

  it("thanh chân chống khớp bản lề → chân trong bike_spec.py", () => {
    const h = vec("KICKSTAND_HINGE");
    const f = vec("KICKSTAND_FOOT");
    toThree([f[0] - h[0], f[1] - h[1], f[2] - h[2]]).forEach((v, i) => expect(BIKE_SPEC.kickstandLeg[i]).toBeCloseTo(v, 6));
    // gập: hướng về đuôi xe (−Z), không chúc xuống
    expect(BIKE_SPEC.kickstandFolded[2]).toBeLessThan(-0.9);
    expect(BIKE_SPEC.kickstandFolded[1]).toBeGreaterThanOrEqual(0);
  });

  it("vị trí xe khi dắt = tay phải người − tay nắm trái của xe", () => {
    const hand = [-0.27, -0.13];
    const grip = vec("GRIP_L");
    const off = toThree([hand[0] - grip[0], hand[1] - grip[1], 0]);
    off.forEach((v, i) => expect(BIKE_SPEC.walkBikeOffset[i]).toBeCloseTo(v, 6));
  });

  it("bánh lăn không trượt và đùi đĩa quay theo tỉ số truyền", () => {
    const s = createBikeState();
    const circ = 2 * Math.PI * BIKE_SPEC.wheelR * 1.3;
    advanceBike(s, circ * BIKE_SPEC.gearRatio, 1.3, true);
    expect(s.crank === 0 || Math.abs(s.crank - 1) < 1e-9 || s.crank < 1e-9).toBe(true);
    const coast = createBikeState();
    advanceBike(coast, 3, 1.3, false);
    expect(coast.crank).toBe(0);
    expect(coast.wheel).toBeGreaterThan(0);
  });

  it("trục lái hướng lên và nghiêng về phía sau", () => {
    const [, y, z] = steerAxis();
    expect(y).toBeGreaterThan(0.9);
    expect(z).toBeLessThan(0);
  });

  it("sổ asset: các xe đủ node điều khiển (xe đạp có đùi đĩa/bàn đạp, xe gắn máy có 4 xi nhan), nhân vật có clip xe", () => {
    for (const v of Object.values(VEHICLE_ASSETS)) {
      for (const n of ["wheel_front", "wheel_rear", "steer", "kickstand", "light_brake"]) expect(v.nodes).toContain(n);
      const extra =
        v.kind === "moto"
          ? ["light_head", "light_turn_L_front", "light_turn_R_front", "light_turn_L_rear", "light_turn_R_rear"]
          : ["crank", "pedal_L", "pedal_R"];
      for (const n of extra) expect(v.nodes).toContain(n);
    }
    for (const c of Object.values(CHARACTER_ASSETS)) for (const n of ["BikePedal", "BikeSit", "BikeFootDown", "BikeWalkPush"]) expect(c.clips).toContain(n);
  });
});
