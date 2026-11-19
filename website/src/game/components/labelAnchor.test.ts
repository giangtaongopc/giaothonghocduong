// Nhãn trên cảnh 3D không lẹm mép màn hình: xe sát mép → nhãn trượt vào trong nhưng vẫn chạm vào xe.
import { describe, expect, it } from "vitest";
import { labelAnchorX, labelPlacement } from "./Sprites";

describe("labelAnchorX – nhãn nằm trọn trong màn hình", () => {
  it("xe ở giữa → nhãn căn giữa như cũ", () => {
    expect(labelAnchorX(0, 0.4)).toBe(0.5);
  });

  it("xe sát mép trái → nhãn dời sang phải, mép trái nhãn vẫn trong màn hình", () => {
    const x = -0.9;
    const w = 0.4;
    const c = labelAnchorX(x, w);
    expect(c).toBeLessThan(0.5);
    expect(x - c * w).toBeGreaterThanOrEqual(-1);
  });

  it("xe sát mép phải → nhãn dời sang trái, mép phải nhãn vẫn trong màn hình", () => {
    const x = 0.92;
    const w = 0.4;
    const c = labelAnchorX(x, w);
    expect(c).toBeGreaterThan(0.5);
    expect(x + (1 - c) * w).toBeLessThanOrEqual(1);
  });

  it("xe đã ra ngoài màn hình → chỉ dời tới mức nhãn còn chạm xe (0…1)", () => {
    expect(labelAnchorX(-1.5, 0.4)).toBe(0);
    expect(labelAnchorX(1.5, 0.4)).toBe(1);
  });
});

describe("labelPlacement – xe ra ngoài khung thì nhãn ghim ở mép kèm mũi tên", () => {
  const w = () => 0.4;
  it("xe trong khung → bản không mũi tên", () => {
    expect(labelPlacement(0.2, w)).toEqual({ side: 0, c: 0.5 });
  });
  it("xe ra ngoài mép trái → mũi tên ◀, mép trái nhãn sát mép màn hình", () => {
    const x = -1.6;
    const p = labelPlacement(x, w);
    expect(p.side).toBe(-1);
    expect(x - p.c * 0.4).toBeCloseTo(-1 + 0.03);
  });
  it("xe ra ngoài mép phải → mũi tên ▶, mép phải nhãn sát mép màn hình", () => {
    const x = 1.3;
    const p = labelPlacement(x, w);
    expect(p.side).toBe(1);
    expect(x + (1 - p.c) * 0.4).toBeCloseTo(1 - 0.03);
  });
  it("xe ở quá xa ngoài khung → không ghim", () => {
    expect(labelPlacement(-25, w).side).toBe(0);
  });
});
