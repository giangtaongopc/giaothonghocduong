// GĐ1 vùng mù hình học: kiểm thông số xe + người bị khuất (chưa tính vùng mù).
import { describe, expect, it } from "vitest";
import { checkVehicle, flattenParams, MIRROR_SETUPS, PERSON_IDS, PERSONS, SOURCES, VISION_VEHICLE_IDS, VISION_VEHICLES, type MirrorClass } from "./specs";

describe("thông số 6 loại xe", () => {
  it("đủ 6 xe, đúng thứ tự trang chuyên đề", () => {
    expect(Object.keys(VISION_VEHICLES).sort()).toEqual([...VISION_VEHICLE_IDS].sort());
  });

  it.each(VISION_VEHICLE_IDS)("%s: không vượt trần TT 12/2025, hình học cabin + động học nhất quán", (id) => {
    expect(checkVehicle(VISION_VEHICLES[id])).toEqual([]);
  });

  it("mọi con số đều có nguồn trong danh mục; nguồn giả định có lý do", () => {
    for (const id of VISION_VEHICLE_IDS) {
      const ps = flattenParams(VISION_VEHICLES[id]);
      expect(ps.length).toBeGreaterThan(40);
      for (const p of ps) {
        expect(SOURCES[p.s], `${id}.${p.path}`).toBeDefined();
        expect(Number.isFinite(p.v), `${id}.${p.path}`).toBe(true);
      }
    }
    for (const s of Object.values(SOURCES)) expect(s.detail.length).toBeGreaterThan(30);
  });

  it("mỗi xe có đủ 4 nhóm gương + camera để so 4 cấu hình (a–d)", () => {
    const need = new Set<MirrorClass>(MIRROR_SETUPS.d.classes);
    for (const id of VISION_VEHICLE_IDS) {
      const have = new Set(VISION_VEHICLES[id].mirrors.map((m) => m.cls));
      for (const c of need) expect(have.has(c), `${id} thiếu gương ${c}`).toBe(true);
      expect(VISION_VEHICLES[id].camera.hFovDeg.v).toBeGreaterThan(0);
    }
    // cấu hình sau luôn chứa cấu hình trước (để kiểm tra đơn điệu ở GĐ2)
    expect(MIRROR_SETUPS.b.classes).toEqual(expect.arrayContaining(MIRROR_SETUPS.a.classes));
    expect(MIRROR_SETUPS.c.classes).toEqual(expect.arrayContaining(MIRROR_SETUPS.b.classes));
  });

  it("chỉ container là đầu kéo + rơ moóc và có thông số rơ moóc", () => {
    for (const id of VISION_VEHICLE_IDS) {
      const s = VISION_VEHICLES[id];
      expect(s.articulated).toBe(id === "container");
      expect(!!s.kinematics.trailerLength).toBe(id === "container");
    }
  });

  it("cabin càng cao, mép táp-lô càng cao (để vùng mù phía trước dài hơn – nhận định của Loughborough 2016)", () => {
    const rows = VISION_VEHICLE_IDS.map((id) => VISION_VEHICLES[id]).map((s) => [s.eye.center[2].v, s.cab.dash.z.v] as const);
    for (const [eye, dash] of rows) expect(eye - dash).toBeGreaterThan(0.2);
  });
});

describe("người bị khuất", () => {
  it.each(PERSON_IDS)("%s: điểm đặc trưng nằm trong cột, đỉnh đầu = điểm cao nhất", (id) => {
    const p = PERSONS[id];
    const zs = p.points.map((x) => x.z.v);
    expect(Math.max(...zs)).toBe(p.hMax.v);
    expect(p.points.find((x) => x.id === "head")?.z.v).toBe(p.hMax.v);
    for (const z of zs) expect(z).toBeGreaterThanOrEqual(p.hMin.v);
  });
  it("trẻ đi bộ thấp nhất (vùng mù phía trước lớn nhất – đặc tả mục 8.4)", () => {
    // đặc tả 8.4 chỉ yêu cầu người đi bộ thấp nhất; xe đạp (tạm 1,70 m – người dùng chọn 11/11) và xe máy đều là GIẢ ĐỊNH
    expect(PERSONS["di-bo"].hMax.v).toBeLessThan(PERSONS["xe-dap"].hMax.v);
    expect(PERSONS["di-bo"].hMax.v).toBeLessThan(PERSONS["xe-may"].hMax.v);
  });
});
