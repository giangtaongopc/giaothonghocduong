import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { NguyenHueMap, P2 } from "../world/mapData";
import { LANDMARKS, frameFromRect, landmarkFor, landmarkPlacements, pointInPolygon, schoolLayout } from "./landmarks";
import { minAreaRect, planCity } from "./worldGen";
import { gateSignText } from "./landmarkModels";

const map = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../../public/gs2/maps/nguyen-hue.json"), "utf8")) as NguyenHueMap;
const facing = (rotY: number): P2 => [Math.round(Math.sin(rotY)) + 0, Math.round(Math.cos(rotY)) + 0];

describe("THÀNH PHỐ GĐ4 – toà biểu tượng + trường TĐN", () => {
  it("khớp tên: Bitexco Financial Tower là địa danh, toà Bitexco Building cũ thì không", () => {
    expect(landmarkFor("Bitexco Financial Tower")?.key).toBe("bitexco");
    expect(landmarkFor("Bitexco Building")).toBeNull();
    expect(landmarkFor("Nhà thờ Đức Bà Sài Gòn")?.key).toBe("cathedral");
    expect(landmarkFor(undefined)).toBeNull();
  });

  it("chọn mặt tiền theo hướng gợi ý, bề ngang/chiều sâu đổi theo cạnh", () => {
    const r = minAreaRect([
      [-10, -4],
      [10, -4],
      [10, 4],
      [-10, 4],
    ]);
    const f = frameFromRect(r, [1, 0]);
    expect(facing(f.rotY)).toEqual([1, 0]);
    expect(f.w).toBeCloseTo(8, 5);
    expect(f.d).toBeCloseTo(20, 5);
    const g = frameFromRect(r, [0, -1]);
    expect(facing(g.rotY)).toEqual([0, -1]);
    expect(g.w).toBeCloseTo(20, 5);
  });

  it("bản đồ thật: 5 toà biểu tượng đặt đúng mặt bằng, mặt tiền quay ra tuyến đường thật", () => {
    const ps = landmarkPlacements(map.buildings);
    const by = Object.fromEntries(ps.map((p) => [p.spec.key, p]));
    expect(Object.keys(by).sort()).toEqual(["bitexco", "cathedral", "museum", "opera", "postoffice"]);
    expect(facing(by.opera.rotY)).toEqual([-1, 0]); // nhìn xuống Lê Lợi
    expect(facing(by.cathedral.rotY)).toEqual([0, -1]); // nhìn ra Đồng Khởi
    expect(facing(by.museum.rotY)).toEqual([0, 1]); // nhìn ra Lý Tự Trọng
    expect(by.cathedral.d).toBeGreaterThan(by.cathedral.w); // nhà thờ dài theo trục chính
    for (const p of ps) {
      const b = map.buildings.find((x) => x.id === p.buildingId)!;
      expect(pointInPolygon([p.x, p.z], b.pts)).toBe(true);
    }
    expect(by.postoffice.buildingIds).toContain(1221511607); // sảnh nhỏ sát mặt tiền Bưu điện (tâm nằm ngoài mặt bằng chính)
    // Landmark 81 chưa có trong vùng bản đồ (Bình Thạnh) – chỉ có ở trang xem
    expect(LANDMARKS.find((l) => l.key === "landmark81")?.nameRe).toBeNull();
  });

  it("khuôn viên trường: nhà trong vùng OSM, cổng ở cạnh Lý Tự Trọng, cột cờ trên sân trống", () => {
    const s = schoolLayout(map)!;
    expect(s).not.toBeNull();
    expect(s.buildings.length).toBeGreaterThan(3);
    const zs = s.area.map((p) => p[1]);
    expect(s.gate.z).toBeLessThan(Math.min(...zs) + 3); // cạnh phía Lý Tự Trọng (z ≈ 500)
    expect(facing(s.gate.rotY)).toEqual([0, -1]);
    expect(pointInPolygon(s.flag, s.area)).toBe(true);
    for (const b of s.buildings) expect(pointInPolygon(s.flag, b.pts)).toBe(false);
    expect(gateSignText(s.name)).toBe("TRƯỜNG THCS - THPT TRẦN ĐẠI NGHĨA");
    // planCity giữ các nhà này cho mô hình riêng (không thay bằng nhà phố)
    const plan = planCity(map.buildings, map.roads, map.levelHeightInferred, () => true, new Set(s.buildings.map((b) => b.id)));
    const ids = new Set(plan.houses.length ? s.buildings.map((b) => b.id) : []);
    for (const p of plan.plans) if (ids.has(p.id)) expect(p.role).toBe("landmark");
  });
});
