import { describe, expect, it } from "vitest";
import { desiredGap, idmAccel, integrateMotion, safeEntrySpeed } from "./idm";
import { VEHICLE_SPECS } from "./specs";

const DT = 1 / 60;
const car = VEHICLE_SPECS.car.idm;

describe("IDM", () => {
  it("đường trống: tăng tốc dần tới v0, không vượt quá", () => {
    let v = 0;
    let maxV = 0;
    for (let i = 0; i < 60 * 90; i++) {
      v = integrateMotion(v, idmAccel(v, car.v0, Infinity, 0, car), DT).v;
      maxV = Math.max(maxV, v);
    }
    expect(v).toBeGreaterThan(car.v0 * 0.98);
    expect(maxV).toBeLessThanOrEqual(car.v0 + 1e-9);
  });

  it("tiến tới xe đứng yên: phanh êm, dừng cách đuôi xe khoảng s0, không bao giờ chạm", () => {
    const leaderRear = 200;
    let s = 0;
    let v = car.v0;
    let minGap = Infinity;
    let maxBrake = 0;
    for (let i = 0; i < 60 * 120; i++) {
      const a = idmAccel(v, car.v0, leaderRear - s, v, car);
      maxBrake = Math.max(maxBrake, -a);
      const m = integrateMotion(v, a, DT);
      s += m.ds;
      v = m.v;
      minGap = Math.min(minGap, leaderRear - s);
    }
    expect(v).toBeLessThan(0.05);
    expect(minGap).toBeGreaterThan(car.s0 * 0.9);
    expect(leaderRear - s).toBeLessThan(car.s0 + 1);
    // Thấy từ xa nên phanh không gắt hơn mức thoải mái quá nhiều
    expect(maxBrake).toBeLessThan(car.b * 1.5);
  });

  it("bám xe trước chạy đều: giữ khoảng cách ≈ s0 + v·T", () => {
    const vLead = 8;
    let gap = 60;
    let v = 8;
    for (let i = 0; i < 60 * 120; i++) {
      const m = integrateMotion(v, idmAccel(v, car.v0, gap, v - vLead, car), DT);
      gap += vLead * DT - m.ds;
      v = m.v;
    }
    expect(v).toBeCloseTo(vLead, 2);
    const s = car.s0 + vLead * car.T;
    // Cân bằng IDM: gap = s* / sqrt(1 − (v/v0)^4) – lớn hơn s0 + vT một chút
    expect(gap).toBeGreaterThan(s);
    expect(gap).toBeCloseTo(s / Math.sqrt(1 - (vLead / car.v0) ** 4), 1);
  });

  it("v không bao giờ âm: dừng hẳn giữa bước thì dừng đúng quãng phanh", () => {
    // 1 m/s, phanh 120 m/s² → dừng sau 1/120 s (ngắn hơn một bước 1/60 s), quãng phanh v²/2a
    const m = integrateMotion(1, -120, DT);
    expect(m.v).toBe(0);
    expect(m.ds).toBeCloseTo(1 / 240, 10);
    expect(integrateMotion(0, -5, DT)).toEqual({ ds: 0, v: 0 });
  });

  it("s* không nhỏ hơn s0 kể cả khi xe trước chạy nhanh hơn", () => {
    expect(desiredGap(10, -20, car)).toBe(car.s0);
    expect(desiredGap(10, 0, car)).toBeCloseTo(car.s0 + 10 * car.T);
  });

  it("tốc độ vào làn an toàn: không phải phanh gắt hơn mức cho phép", () => {
    const v = safeEntrySpeed(20, 0, car.v0, car, 1);
    expect(v).toBeGreaterThan(0);
    expect(v).toBeLessThan(car.v0);
    expect(idmAccel(v, car.v0, 20, v, car)).toBeGreaterThanOrEqual(-1 - 1e-6);
    expect(safeEntrySpeed(Infinity, 0, car.v0, car, 1)).toBe(car.v0);
    expect(safeEntrySpeed(0.5, 0, car.v0, car, 1)).toBe(0);
  });

  it("tham số theo loại xe: xe máy s0, T nhỏ hơn ô tô; container a_max, b nhỏ nhất", () => {
    const m = VEHICLE_SPECS.motorbike.idm;
    const c = VEHICLE_SPECS.container.idm;
    expect(m.s0).toBeLessThan(car.s0);
    expect(m.T).toBeLessThan(car.T);
    for (const t of ["motorbike", "car", "bus", "truck"] as const) {
      expect(c.aMax).toBeLessThan(VEHICLE_SPECS[t].idm.aMax);
      expect(c.b).toBeLessThan(VEHICLE_SPECS[t].idm.b);
    }
  });
});
