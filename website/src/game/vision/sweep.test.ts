// GĐ3 – vùng quét khi rẽ (đặc tả mục 5).
import { describe, expect, it } from "vitest";
import { minTurnRadius, sweep } from "./sweep";
import { VISION_VEHICLE_IDS, VISION_VEHICLES } from "./specs";

describe("vùng quét khi rẽ", () => {
  const right = Object.fromEntries(VISION_VEHICLE_IDS.map((id) => [id, sweep(VISION_VEHICLES[id], "re-phai", { cell: 0.2 })]));

  it("bán kính quay nhỏ nhất = chiều dài cơ sở / tan(góc lái tối đa)", () => {
    const s = VISION_VEHICLES["xe-tai"];
    expect(minTurnRadius(s)).toBeCloseTo(s.kinematics.wheelbase.v / Math.tan((s.kinematics.maxSteerDeg.v * Math.PI) / 180), 9);
  });

  it.each(VISION_VEHICLE_IDS)("%s: rẽ phải – thân xe cắt vào phía trong cua nhiều hơn văng ra phía ngoài", (id) => {
    const r = right[id];
    expect(r.inner).toBeGreaterThan(0);
    expect(r.inner).toBeGreaterThan(r.outer);
  });

  it("rơ moóc container cắt vào trong cua nhiều hơn mọi xe thân liền", () => {
    for (const id of VISION_VEHICLE_IDS) if (id !== "container") expect(right.container.inner).toBeGreaterThan(right[id].inner);
  });

  it("bán kính quay lớn hơn → thân xe cắt vào trong cua NÔNG hơn (cùng xe)", () => {
    const s = VISION_VEHICLES["xe-tai"];
    const tight = sweep(s, "re-phai", { cell: 0.2 });
    const wide = sweep(s, "re-phai", { cell: 0.2, radius: minTurnRadius(s) * 2 });
    expect(wide.innerDepth).toBeLessThan(tight.innerDepth);
  });

  it("quay đầu (180°) quét phía trong nhiều hơn rẽ phải 90°", () => {
    const u = sweep(VISION_VEHICLES["xe-tai"], "quay-dau", { cell: 0.2 });
    expect(u.inner).toBeGreaterThan(right["xe-tai"].inner);
  });
});
