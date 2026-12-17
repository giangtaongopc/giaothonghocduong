import { describe, expect, it } from "vitest";
import BM002 from "../../data/diem-mu/scenes/BM002.json";
import { chonHuongMay, doChe } from "./camera";
import type { Scene } from "./types";

const scene = BM002 as unknown as Scene;
const dat = { lui: 20, cao: 26 };

describe("chọn hướng máy Toàn cảnh", () => {
  it("BM002: sau lưng người đi bộ (trên dãy nhà phía nam) bị che, hướng được chọn che ít hơn hẳn", () => {
    const sauLung = Math.PI / 2; // người qua đường đi về phía bắc → máy đặt phía nam
    const cheCu = doChe(scene, 0, -3, sauLung, dat);
    const yaw = chonHuongMay(scene, [{ x: 0, y: -3, dat }], sauLung);
    const cheMoi = doChe(scene, 0, -3, yaw, dat);
    const t0 = performance.now();
    for (let i = 0; i < 5; i++) chonHuongMay(scene, [{ x: 0, y: -3, dat }], sauLung);
    expect((performance.now() - t0) / 5).toBeLessThan(60);
    expect(cheCu).toBeGreaterThan(0.1);
    expect(cheMoi).toBeLessThan(cheCu / 2);
  });
  it("không có nhà thì giữ hướng ưu tiên", () => {
    const trong = { ...scene, objects: [] } as Scene;
    expect(chonHuongMay(trong, [{ x: 0, y: 0, dat }], 1.2)).toBeCloseTo(1.2);
  });
});
