import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CITY_BUILDINGS, WALL_PALETTE, pickBuilding } from "./buildingLibrary";

function glbJson(url: string): { nodes?: { name?: string }[]; extensionsUsed?: string[] } {
  const buf = fs.readFileSync(path.resolve(__dirname, "../../../public", url.replace(/^\//, "")));
  expect(buf.toString("ascii", 0, 4)).toBe("glTF");
  return JSON.parse(buf.toString("utf8", 20, 20 + buf.readUInt32LE(12)));
}

describe("thư viện nhà phố GĐ1 (CITY-BLD-QUAT-001)", () => {
  it("GLB có đủ node như tệp mô tả, nén Draco, không còn mẫu biển hiệu", () => {
    const j = glbJson(CITY_BUILDINGS.url);
    const names = new Set((j.nodes ?? []).map((n) => n.name));
    for (const m of CITY_BUILDINGS.models) expect(names.has(m.name)).toBe(true);
    expect(j.extensionsUsed).toContain("KHR_draco_mesh_compression");
    expect(CITY_BUILDINGS.models.some((m) => /Sign/.test(m.name))).toBe(false);
    expect(CITY_BUILDINGS.models.length).toBe(24);
    expect(CITY_BUILDINGS.license).toBe("CC0 1.0");
  });
  it("tỉ lệ thật: mỗi tầng ≈ 3,3 m, nhà phố rộng 2,5–18 m", () => {
    for (const m of CITY_BUILDINGS.models) {
      // chiều cao gồm mái/tầng tum: 0,85–1,9 lần số tầng × 3,3 m (nhà 1 tầng mái vòm/mái dốc cao ≈ 1,8)
      expect(m.height / (m.floors * CITY_BUILDINGS.floorM)).toBeGreaterThan(0.85);
      expect(m.height / (m.floors * CITY_BUILDINGS.floorM)).toBeLessThan(1.9);
      expect(m.width).toBeGreaterThan(2.5);
      expect(m.width).toBeLessThan(18);
      expect(m.tris).toBeLessThan(11000);
    }
  });
  it("chọn mẫu: đúng số tầng, vừa mặt bằng, tất định theo seed", () => {
    const a = pickBuilding(4.5, 15, 4, 7);
    expect(a.model.floors).toBe(4);
    expect(pickBuilding(4.5, 15, 4, 7)).toEqual(a);
    expect(a.sx).toBeGreaterThanOrEqual(0.75);
    expect(a.sz).toBeLessThanOrEqual(1.35);
    expect(WALL_PALETTE).toContain(a.color);
    expect(pickBuilding(17, 6, 2, 1).model.width).toBeGreaterThan(9); // mặt tiền rộng → mẫu nhà rộng
    expect(pickBuilding(3, 6, 2, 1).model.name).toMatch(/Slim|Small/); // nhà hẹp → mẫu nhà ống
  });
});
