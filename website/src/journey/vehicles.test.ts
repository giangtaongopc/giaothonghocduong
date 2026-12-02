import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { registerVisionTable, type VisionDataFile } from "@/game/vision/visionData";
import { PERSONS } from "@/game/vision/specs";
import { BIKE, EBIKE, MOTO50, WALK, brakeDistance } from "./player";
import { parseShells } from "./shells";
import { blindAreas, bodyPoints, collisionBody, MODE_SPECS, SELF_MODES, specLine, stopDistance } from "./vehicles";

const truck = registerVisionTable(JSON.parse(readFileSync("src/game/vision/data/xe-tai.json", "utf8")) as VisionDataFile);

describe("bảng thông số phương tiện (vehicles.ts)", () => {
  it("tốc độ / phanh lấy đúng từ player.ts – không nhân đôi số", () => {
    expect(MODE_SPECS.walk).toMatchObject({ vmax: WALK.run, cruise: WALK.speed });
    expect(MODE_SPECS.bike).toMatchObject({ vmax: BIKE.vmax, brake: BIKE.brake });
    expect(MODE_SPECS.ebike).toMatchObject({ vmax: EBIKE.vmax, brake: EBIKE.brake });
    expect(MODE_SPECS.moto).toMatchObject({ vmax: MOTO50.vmax, brake: MOTO50.brake });
    for (const m of ["bike", "ebike", "moto"] as const) expect(stopDistance(MODE_SPECS[m])).toBeCloseTo(brakeDistance(m, MODE_SPECS[m].vmax), 9);
    // xe đạp điện: 25 km/h (Luật 36/2024 Điều 34 khoản 2 điểm b)
    expect(MODE_SPECS.ebike.vmax * 3.6).toBeCloseTo(25, 6);
    expect(specLine("ebike")).toContain("25 km/h");
  });

  it("chiều cao người theo chuyên đề Điểm mù, tầm mắt thấp hơn đỉnh đầu 0,12 m", () => {
    for (const m of SELF_MODES) {
      const s = MODE_SPECS[m];
      expect(s.height).toBe(PERSONS[s.person].hMax.v);
      expect(s.eye).toBeCloseTo(s.height - 0.12, 6);
    }
  });

  it("trẻ đi bộ thấp hơn → vùng mù quanh xe tải rộng hơn người đi xe đạp (tra bảng tính sẵn)", () => {
    const a = blindAreas(truck);
    expect(a.walk).toBeGreaterThan(a.bike);
    expect(a.bike).toBe(a.ebike);
    expect(a.walk).toBeGreaterThan(0);
  });

  it("xe hai bánh kiểm tra cả đầu và đuôi xe; đi bộ chỉ một điểm", () => {
    expect(bodyPoints("walk", { x: 0, y: 0, h: 0 })).toHaveLength(1);
    const pts = bodyPoints("moto", { x: 0, y: 0, h: 0 });
    expect(pts).toHaveLength(3);
    expect(pts[1].x - pts[2].x).toBeCloseTo(MODE_SPECS.moto.length, 6);
  });

  // Codex — bắt đầu: hình va chạm phải phủ từ đuôi tới đầu xe hai bánh.
  it("thân va chạm xe máy phủ đủ chiều dài bằng các vòng tròn liên tục", () => {
    const body = collisionBody("moto", { x: 0, y: 0, h: 0 });
    expect(body.points).toHaveLength(5);
    expect(body.points[0].x).toBeCloseTo(-MODE_SPECS.moto.length / 2, 6);
    expect(body.points[4].x).toBeCloseTo(MODE_SPECS.moto.length / 2, 6);
    for (let i = 1; i < body.points.length; i++) expect(body.points[i].x - body.points[i - 1].x).toBeLessThan(body.radius * 2);
  });
  // Codex — kết thúc: hồi quy thân va chạm xe hai bánh.
});

describe("vỏ .glb (models.json)", () => {
  const ok = { file: "xe-dap.glb", name: "Xe đạp", author: "Nhóm dự án", license: "CC0 1.0", source: "Tự dựng bằng Blender" };
  it("nhận mục đủ nguồn + giấy phép hợp lệ", () => {
    const { shells, skipped } = parseShells({ shells: { bike: ok, moto: { ...ok, file: "xe-may.glb", yaw: 90, length: 1.9 } } });
    expect(skipped).toEqual([]);
    expect(shells.bike).toMatchObject({ url: "/journey/models/xe-dap.glb", yaw: 0 });
    expect(shells.moto).toMatchObject({ url: "/journey/models/xe-may.glb", yaw: 90, length: 1.9 });
  });
  it("bỏ mục sai: tên tệp lạ / đường dẫn ra ngoài, thiếu tác giả, giấy phép không phù hợp, cách đi lạ", () => {
    const { shells, skipped } = parseShells({
      shells: {
        bike: { ...ok, file: "../secret.glb" },
        ebike: { ...ok, author: "" },
        moto: { ...ok, license: "CC BY-NC 4.0" },
        walk: ok,
      },
    });
    expect(shells).toEqual({});
    expect(skipped).toHaveLength(4);
  });
  it("tệp rỗng / sai định dạng → không có vỏ", () => {
    expect(parseShells(null).shells).toEqual({});
    expect(parseShells({ version: 1, shells: {} }).shells).toEqual({});
  });
});
