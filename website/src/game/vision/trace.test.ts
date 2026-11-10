// GĐ2 – kiểm chứng lõi tính tầm nhìn (đặc tả mục 8, test 1–4).
import { describe, expect, it } from "vitest";
import { add, buildScene, dot, mirrorPoint, mul, norm, rayBox, reflect, sub, type V3 } from "./scene";
import { blindArea, classify, directSees, STATE, traceVision } from "./trace";
import { VISION_VEHICLES, type MirrorSpec, type P, type VehicleSpec } from "./specs";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const p = (v: number): P => ({ v, s: "gd-cabin" });

describe("1. hình học có đáp án giải tích", () => {
  it("gương phẳng: góc tới = góc phản xạ; ảnh ảo đối xứng qua mặt gương, thẳng hàng mắt – điểm gương – vật", () => {
    const n: V3 = norm([1, 0.3, -0.2]);
    const d: V3 = norm([-0.7, 0.5, 0.4]);
    const r = reflect(d, n);
    expect(dot(r, n)).toBeCloseTo(-dot(d, n), 12);
    expect(Math.hypot(...r)).toBeCloseTo(1, 12);
    // mắt E nhìn điểm M trên gương; vật Q nằm trên tia phản xạ; ảnh ảo Q' (đối xứng Q qua mặt gương) nằm trên tia E→M kéo dài
    const M: V3 = [0, 0, 0];
    const E = sub(M, mul(d, 2));
    const Q = add(M, mul(r, 3));
    const Qimg = sub(Q, mul(n, 2 * dot(sub(Q, M), n)));
    const a = norm(sub(M, E));
    const b = norm(sub(Qimg, E));
    expect(dot(a, b)).toBeCloseTo(1, 10);
  });

  it("che khuất: tấm chắn mỏng chặn đúng tia đi qua nó, không chặn tia đi bên cạnh", () => {
    const plate = { name: "tam", min: [-0.5, 1, 0] as V3, max: [0.5, 1.02, 1] as V3 };
    expect(rayBox([0, 0, 0.5], [0, 1, 0], plate)).not.toBeNull();
    expect(rayBox([0.8, 0, 0.5], [0, 1, 0], plate)).toBeNull();
    expect(rayBox([0, 0, 1.2], [0, 1, 0], plate)).toBeNull();
    const h = rayBox([0, 0, 0.5], [0, 1, 0], plate)!;
    expect(h[0]).toBeCloseTo(1, 9);
  });

  it("gương cầu lồi cho trường nhìn rộng hơn gương phẳng cùng kích thước", () => {
    const spec = clone(VISION_VEHICLES.container);
    const sc = buildScene(spec, { eyeCenterOnly: true });
    const mir = sc.mirrors.find((m) => m.id === "right-wide")!;
    const flat = { ...mir, sphere: undefined };
    const spread = (m: typeof mir) => {
      const dirs = [-1, 1].flatMap((s) => [-1, 1].map((t) => mirrorPoint(m, s, t)));
      const rs = dirs.map(({ p: pt, n }) => reflect(norm(sub(pt, sc.eyeCenter)), n));
      let worst = 1;
      for (const a of rs) for (const b of rs) worst = Math.min(worst, dot(a, b));
      return Math.acos(worst);
    };
    expect(spread(mir)).toBeGreaterThan(spread(flat) * 3);
  });
});

/** Xe giả định đối xứng: tài xế ngồi giữa, bệ cửa hai bên bằng nhau, gương trái = gương phải lật qua trục giữa. */
function symmetricSpec(): VehicleSpec {
  const s = clone(VISION_VEHICLES["xe-tai"]);
  s.eye.center[0] = p(0);
  s.cab.sideWindow.sillRight = clone(s.cab.sideWindow.sillLeft);
  const left = s.mirrors.filter((m) => m.side === "left");
  const mirrorOf = (m: MirrorSpec): MirrorSpec => ({
    ...clone(m),
    id: m.id.replace("left", "right"),
    side: "right",
    center: [p(-m.center[0].v), clone(m.center[1]), clone(m.center[2])],
    aim: [-m.aim[0], m.aim[1], m.aim[2]],
  });
  s.mirrors = [...left, ...left.map(mirrorOf)];
  s.camera.pos[0] = p(0);
  s.camera.dir = [0, -1, -0.9];
  return s;
}

describe("2. đối xứng", () => {
  it("xe đối xứng + tài xế ngồi giữa → vùng mù đối xứng trái / phải", () => {
    const s = symmetricSpec();
    const m = traceVision(s, "xe-may", { cell: 0.25, mirrorSamples: 96 });
    const st = classify(m, "b");
    const g = m.grid;
    let left = 0;
    let right = 0;
    let diff = 0;
    for (let j = 0; j < g.nv; j++)
      for (let i = 0; i < g.nu; i++) {
        const a = st[j * g.nu + i] === STATE.BLIND;
        const b = st[j * g.nu + (g.nu - 1 - i)] === STATE.BLIND;
        if (i < g.nu / 2 && a) left++;
        if (i >= g.nu / 2 && a) right++;
        if (a !== b) diff++;
      }
    expect(Math.abs(left - right) / Math.max(left, right)).toBeLessThan(0.02);
    expect(diff / (left + right)).toBeLessThan(0.04);
  }, 60_000);
});

describe("3–4. hội tụ, đơn điệu (xe container)", () => {
  const coarse = traceVision(VISION_VEHICLES.container, "xe-may", { cell: 0.25, mirrorSamples: 128 });
  const fine = traceVision(VISION_VEHICLES.container, "xe-may", { cell: 0.25, mirrorSamples: 256 });

  // Chuẩn của đặc tả (< 2% khi gấp đôi, ở mật độ mặc định 256 → 512) kiểm trong script tính sẵn (npm run vision:compute)
  // vì chạy 512 tia mất vài chục giây; ở đây kiểm nhanh 128 → 256.
  it("tăng gấp đôi mật độ tia (128 → 256): diện tích vùng mù đổi < 5% ở cả 4 cấu hình", () => {
    for (const s of ["a", "b", "c", "d"] as const) {
      const a = blindArea(classify(coarse, s), coarse.grid);
      const b = blindArea(classify(fine, s), fine.grid);
      expect(Math.abs(a - b) / b, `cấu hình ${s}: ${a} → ${b}`).toBeLessThan(0.05);
    }
  });

  it("thêm gương / camera: vùng mù không bao giờ lớn hơn (từng ô)", () => {
    const st = (["a", "b", "c", "d"] as const).map((s) => classify(fine, s));
    for (let k = 1; k < st.length; k++) for (let i = 0; i < st[k].length; i++) if (st[k][i] === STATE.BLIND) expect(st[k - 1][i]).toBe(STATE.BLIND);
  });

  it("người thấp hơn → vùng mù phía trước mũi xe không nhỏ hơn", () => {
    const kid = traceVision(VISION_VEHICLES.container, "di-bo", { cell: 0.25, mirrorSamples: 128 });
    const front = (m: typeof kid) => {
      const st = classify(m, "d");
      let n = 0;
      for (let j = 0; j < m.grid.nv; j++) {
        const v = m.grid.v0 + (j + 0.5) * m.grid.cell;
        if (v <= 0) continue;
        for (let i = 0; i < m.grid.nu; i++) if (st[j * m.grid.nu + i] === STATE.BLIND) n++;
      }
      return n;
    };
    expect(front(kid)).toBeGreaterThanOrEqual(front(coarse));
    expect(front(kid)).toBeGreaterThan(0); // sát mũi xe container luôn có vùng mù
  });

  it("đặc điểm chính thống: sát mũi xe mù; ngay sát cửa phải mù, ngay sát cửa trái tài xế thấy được", () => {
    const sc = buildScene(VISION_VEHICLES.container);
    const seen = (P: V3) => sc.eyes.some((e) => directSees(sc, e, P));
    expect(seen([0.5, 0.5, 1.0])).toBe(false); // trước mũi xe 0,5 m, cao 1 m
    expect(seen([1.6, -1.5, 1.0])).toBe(false); // sát cửa phụ bên phải
    expect(seen([-2.5, -1.2, 1.3])).toBe(true); // ngoài cửa sổ trái tài xế
  });
}, 120_000);
