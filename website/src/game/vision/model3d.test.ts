// GĐ4 – mô hình 3D phải là HÌNH của đúng cảnh dò tia: gương, ô kính, vật che trùng số với scene.ts (một nguồn sự thật).
import { describe, expect, it } from "vitest";
import { buildScene, mirrorPoint, rayBox, setTrailerYaw, sub, type V3 } from "./scene";
import { directSees } from "./trace";
import { toThree, visionModel, type BoxPart, type MirrorPart } from "./model3d";
import { VISION_VEHICLES, type VisionVehicleId } from "./specs";

const IDS = Object.keys(VISION_VEHICLES) as VisionVehicleId[];
const close = (a: V3, b: V3, eps = 1e-9) => Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps && Math.abs(a[2] - b[2]) < eps;

for (const id of IDS)
  describe(id, () => {
    const sc = buildScene(VISION_VEHICLES[id]);
    const model = visionModel(sc);
    const mirrors = model.parts.filter((p): p is MirrorPart => p.kind === "mirror");
    const boxes = model.parts.filter((p): p is BoxPart => p.kind === "box");

    it("đủ mọi gương trong thông số, mỗi gương một lần", () => {
      expect(mirrors.map((m) => m.id).sort()).toEqual(VISION_VEHICLES[id].mirrors.map((m) => m.id).sort());
    });

    it("mặt gương 3D trùng từng điểm với mặt gương phép dò tia dùng (mirrorPoint), cả gương cầu lồi", () => {
      for (const mp of mirrors) {
        const m = sc.mirrors.find((x) => x.id === mp.id)!;
        expect(mp.convex).toBe(!!m.sphere);
        for (let j = 0; j <= mp.n; j++)
          for (let i = 0; i <= mp.n; i++) {
            const q = mirrorPoint(m, -1 + (2 * i) / mp.n, -1 + (2 * j) / mp.n);
            expect(close(mp.positions[j * (mp.n + 1) + i], toThree(q.p))).toBe(true);
            expect(close(mp.normals[j * (mp.n + 1) + i], toThree(q.n))).toBe(true);
          }
        // tâm lưới = tâm gương, pháp tuyến tâm = pháp tuyến đã giải ở cảnh
        expect(close(mp.positions[(mp.n / 2) * (mp.n + 1) + mp.n / 2], toThree(m.center))).toBe(true);
        expect(close(mp.normal, toThree(m.normal))).toBe(true);
      }
    });

    it("ô kính 3D đúng bằng ô kính của cảnh (kính chắn gió + 2 kính cửa)", () => {
      const glass = boxes.filter((b) => b.role === "kinh");
      expect(glass.map((g) => g.name).sort()).toEqual(sc.windows.map((w) => w.name).sort());
      for (const w of sc.windows) {
        const g = glass.find((x) => x.name === w.name)!;
        // trong khung three: kính chắn gió rộng theo x, cao theo y; kính cửa sâu theo z
        const along = w.axis === 1 ? g.size[0] : g.size[2];
        expect(along).toBeCloseTo(w.a[1] - w.a[0], 9);
        expect(g.size[1]).toBeCloseTo(w.z[1] - w.z[0], 9);
        expect(g.center[1]).toBeCloseTo((w.z[0] + w.z[1]) / 2, 9);
      }
    });

    it("thân sau / rơ moóc / khung gầm trùng hộp vật che của cảnh", () => {
      for (const b of sc.occluders) {
        if (b === sc.cab) continue;
        const p = boxes.find((x) => x.name === b.name)!;
        expect(p, b.name).toBeDefined();
        const a = toThree(b.min);
        const c = toThree(b.max);
        expect(p.size[0]).toBeCloseTo(Math.abs(c[0] - a[0]), 9);
        expect(p.size[1]).toBeCloseTo(Math.abs(c[1] - a[1]), 9);
        expect(p.size[2]).toBeCloseTo(Math.abs(c[2] - a[2]), 9);
      }
    });

    it("vỏ cabin không che ô kính: không tấm đục nào giao vùng trong ô kính", () => {
      const opaque = boxes.filter((b) => b.role === "cabin" || b.role === "cot-a");
      for (const g of boxes.filter((b) => b.role === "kinh")) {
        for (const o of opaque) {
          const overlap = [0, 1, 2].every((k) => Math.abs(o.center[k] - g.center[k]) < (o.size[k] + g.size[k]) / 2 - 1e-6);
          expect(overlap, `${o.name} chồng lên ${g.name}`).toBe(false);
        }
      }
    });
  });

describe("rơ moóc gập trong mô hình 3D", () => {
  it("container: góc gập của cảnh được chép sang hộp rơ moóc + bánh rơ moóc", () => {
    const sc = buildScene(VISION_VEHICLES.container);
    setTrailerYaw(sc, 0.3);
    const model = visionModel(sc);
    const trailer = model.parts.find((p) => p.kind === "box" && p.name === "ro-mooc") as BoxPart;
    expect(trailer.yaw).toBe(0.3);
    const k = VISION_VEHICLES.container.kinematics.kingpinBack!.v;
    expect(trailer.pivot).toEqual([0, k]);
    const wheels = model.parts.filter((p) => p.kind === "wheel" && p.name.startsWith("truc-ro-mooc"));
    expect(wheels).toHaveLength(2);
    for (const w of wheels) expect(w.kind === "wheel" && w.yaw).toBe(0.3);
  });
});

describe("phần chỉ để nhìn (gầm cabin, cản trước) không làm sai phép tính", () => {
  for (const id of IDS)
    it(`${id}: không chặn tia nhìn trực tiếp nào phép dò tia coi là thấy`, () => {
      const sc = buildScene(VISION_VEHICLES[id], { eyeCenterOnly: true });
      const vis = visionModel(sc).parts.filter((p): p is BoxPart => p.kind === "box" && !!p.visualOnly && (p.name === "gam-cabin" || p.name === "can-truoc"));
      expect(vis).toHaveLength(2);
      // khung three → [u, v, z]
      const boxes = vis.map((b) => ({
        name: b.name,
        min: [b.center[0] - b.size[0] / 2, -(b.center[2] + b.size[2] / 2), b.center[1] - b.size[1] / 2] as V3,
        max: [b.center[0] + b.size[0] / 2, -(b.center[2] - b.size[2] / 2), b.center[1] + b.size[1] / 2] as V3,
      }));
      const e = sc.eyeCenter;
      let seen = 0;
      for (let u = -6; u <= 6; u += 0.5)
        for (let v = -8; v <= 6; v += 0.5)
          for (const z of [0.3, 1.0, 1.6]) {
            const P: V3 = [u, v, z];
            if (!directSees(sc, e, P)) continue;
            seen++;
            const D = sub(P, e);
            const L = Math.hypot(...D);
            for (const b of boxes) {
              const h = rayBox(e, [D[0] / L, D[1] / L, D[2] / L], b);
              expect(!!h && h[1] > 1e-6 && h[0] < L - 1e-6, `${b.name} chặn tia tới ${P}`).toBe(false);
            }
          }
      expect(seen).toBeGreaterThan(100);
    });
});
