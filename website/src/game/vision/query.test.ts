// GĐ4 – truy vấn từng điểm (thời gian thực) + đồng nhất 2D–3D (đặc tả 8.7): bản đồ tính sẵn và hàm truy vấn phải cho
// cùng kết quả ở 1.000 điểm ngẫu nhiên, chỉ được lệch ở ô biên.
import { describe, expect, it } from "vitest";
import { buildScene, dot, norm, reflect, setTrailerYaw, sub, type V3 } from "./scene";
import { mirrorReflectPoint, pointChannels, pointVisibility } from "./query";
import { classify, FEATURE_TOL, meets, personHeights, STATE, traceVision } from "./trace";
import { MIRROR_SETUPS, VISION_VEHICLES, type MirrorClass, type VisionVehicleId } from "./specs";

/** Số giả ngẫu nhiên có hạt giống (kết quả test cố định). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe("phản xạ ngược khớp phản xạ thuận", () => {
  it.each(["right-main", "right-wide", "left-main", "left-wide"])("%s: điểm tìm được thoả định luật phản xạ (góc tới = góc phản xạ)", (id) => {
    const sc = buildScene(VISION_VEHICLES.container, { eyeCenterOnly: true });
    const m = sc.mirrors.find((x) => x.id === id)!;
    const e = sc.eyeCenter;
    // vật nằm trên tia phản xạ tại tâm gương, cách 6 m
    const d0 = norm(sub(m.center, e));
    const n0 = m.sphere ? norm(sub(m.center, m.sphere.c)) : m.normal;
    const r = reflect(d0, n0);
    const P: V3 = [m.center[0] + r[0] * 6, m.center[1] + r[1] * 6, m.center[2] + r[2] * 6];
    const pt = mirrorReflectPoint(m, e, P)!;
    expect(pt).not.toBeNull();
    expect(Math.hypot(...sub(pt, m.center))).toBeLessThan(1e-6);
    const n = m.sphere ? norm(sub(pt, m.sphere.c)) : m.normal;
    expect(dot(norm(sub(e, pt)), n)).toBeCloseTo(dot(norm(sub(P, pt)), n), 9);
  });
});

describe("rơ moóc gập", () => {
  it("rơ moóc gập sang phải che khuất phía phải mà lúc thẳng hàng gương phải vẫn thấy", () => {
    const sc = buildScene(VISION_VEHICLES.container);
    const P: V3 = [3.4, -14, 1.5]; // ngoài đuôi rơ moóc bên phải
    const straight = pointChannels(sc, P, { mirrors: ["right-main"] });
    setTrailerYaw(sc, 0.3); // góc dương: rơ moóc quay ngược chiều kim đồng hồ quanh chốt kéo → đuôi văng sang PHẢI (xe đang rẽ trái)
    const bent = pointChannels(sc, P, { mirrors: ["right-main"] });
    setTrailerYaw(sc, 0);
    expect(straight).toContain("right-main");
    expect(bent).not.toContain("right-main");
  });
});

/** Trạng thái một ô theo HÀM TRUY VẤN, dùng cùng tiêu chí + cùng độ dày điểm đặc trưng như bản đồ. */
function queryState(id: VisionVehicleId, u: number, v: number, setup: "a" | "b" | "c" | "d") {
  const sc = buildScene(VISION_VEHICLES[id]);
  const heights = personHeights("xe-may");
  const cls = MIRROR_SETUPS[setup].classes as MirrorClass[];
  const ids = sc.mirrors.filter((m) => cls.includes(m.cls)).map((m) => m.id);
  let direct = 0;
  let all = 0;
  heights.forEach((z, k) => {
    for (const dz of [0, FEATURE_TOL, -FEATURE_TOL]) {
      const ch = pointChannels(sc, [u, v, z + dz], { mirrors: ids, camera: MIRROR_SETUPS[setup].camera });
      if (ch.includes("direct")) direct |= 1 << k;
      if (ch.length) all |= 1 << k;
    }
  });
  if (meets(direct, heights.length, "macDinh")) return STATE.DIRECT;
  if (meets(all, heights.length, "macDinh")) return STATE.MIRROR;
  return STATE.BLIND;
}

describe("8.7 đồng nhất 2D–3D: 1.000 điểm ngẫu nhiên", () => {
  for (const id of ["container", "xe-buyt"] as VisionVehicleId[]) {
    it(`${id}: bản đồ tính sẵn = hàm truy vấn (trừ ô biên)`, () => {
      const map = traceVision(VISION_VEHICLES[id], "xe-may", { cell: 0.25, mirrorSamples: 256 });
      const st = classify(map, "b");
      const g = map.grid;
      const rand = rng(id === "container" ? 7 : 11);
      let tested = 0;
      let boundary = 0;
      let bad = 0;
      const vis = (s: number) => (s === STATE.BLIND ? 0 : 1);
      while (tested + boundary < 1000) {
        const i = 1 + Math.floor(rand() * (g.nu - 2));
        const j = 1 + Math.floor(rand() * (g.nv - 2));
        const s = st[j * g.nu + i];
        if (s === STATE.BODY) continue;
        let edge = false;
        for (let dj = -1; dj <= 1 && !edge; dj++) for (let di = -1; di <= 1; di++) if (vis(st[(j + dj) * g.nu + i + di]) !== vis(s) || st[(j + dj) * g.nu + i + di] === STATE.BODY) edge = true;
        if (edge) {
          boundary++;
          continue;
        }
        tested++;
        const q = queryState(id, g.u0 + (i + 0.5) * g.cell, g.v0 + (j + 0.5) * g.cell, "b");
        if (vis(q) !== vis(s)) bad++;
      }
      // ô trong (không ở biên vùng mù): phải trùng gần như tuyệt đối
      expect(bad / tested, `${bad}/${tested} ô trong lệch (${boundary} ô biên bỏ qua)`).toBeLessThan(0.01);
    }, 240_000);
  }

  it("truy vấn nhanh (chỉ tâm vùng mắt) dùng được thời gian thực: < 0,2 ms / điểm", () => {
    const sc = buildScene(VISION_VEHICLES.container);
    const t = performance.now();
    for (let i = 0; i < 2000; i++) pointVisibility(sc, [((i % 40) - 20) * 0.4, -((i / 40) | 0) * 0.4, 1.4], { eyeCenterOnly: true });
    expect((performance.now() - t) / 2000).toBeLessThan(0.2);
  });
});
