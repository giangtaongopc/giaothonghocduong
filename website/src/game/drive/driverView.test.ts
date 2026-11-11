// GĐ4 – Nghiệm thu: xe máy sát đầu xe khuất khỏi tầm nhìn tài xế (isVisibleToDriver trả false) mà không
// vẽ tay vùng mù; còn xe ở xa phía trước, hay phía sau trong gương thì thấy.
// Xe container đứng ở gốc toạ độ, đầu xe hướng Bắc (y tăng), bên phải là hướng Đông (x tăng).

import { describe, expect, it } from "vitest";
import type { VehiclePose } from "../traffic/vehicle";
import { blindZoneCells, isVisibleToDriver, motorbikePoints, motorbikeVisible } from "./driverView";
import { TRUCK_CABIN } from "./truckCabin";
import { setHeavy } from "../logic/heavy";

// Các test này kiểm mô hình XE CONTAINER (vẫn là một lựa chọn; màn chơi mặc định xe tải – heavy.test.ts)
setHeavy("container");

const NORTH = Math.PI / 2;
/** Cản trước tại (0, 0), chốt kéo lùi 5 m, rơ-moóc thẳng hàng. */
const pose: VehiclePose = { x: 0, y: 0, h: NORTH, kx: 0, ky: -5, th: NORTH };

describe("isVisibleToDriver – vùng tài xế container không thấy tự suy ra từ hình học", () => {
  it("xe máy dừng sát trước đầu xe: khuất hoàn toàn dưới mép táp-lô (nắp đầu xe)", () => {
    // Đuôi xe máy cách cản trước 0,4 m, đứng giữa và lệch phải
    for (const x of [0, -0.7, 0.8]) {
      for (const pt of motorbikePoints(x, 1.35, NORTH)) {
        expect(isVisibleToDriver(pt, pose).visible, `x=${x} (${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}, ${pt.z})`).toBe(false);
      }
    }
  });

  it("xe máy nép sát góc trước bên phải (phía xa tài xế): cột A phải và táp-lô che; sát cabin chỉ đỉnh mũ lọt qua mép kính cửa phụ", () => {
    // GĐ4 vùng mù hình học: tài xế quay đầu nhìn qua kính cửa phụ (bệ kính 1,9 m – giả định) thấy được đỉnh mũ, thân xe máy vẫn khuất
    for (const y of [1.6, 1.0]) expect(motorbikeVisible(1.95, y, NORTH, pose), `y=${y}`).toBe(false);
    const seen = motorbikePoints(1.95, 0.5, NORTH).filter((pt) => isVisibleToDriver(pt, pose).visible);
    expect(seen.every((pt) => pt.z >= 1.7)).toBe(true);
  });

  it("cùng chỗ đó nhưng ở góc trước bên TRÁI (phía tài xế ngồi): thấy qua cửa kính trái", () => {
    expect(motorbikeVisible(-1.95, 1.0, NORTH, pose)).toBe(true);
  });

  it("xe máy chạy song song ngang cửa phụ bên phải: phần dưới vai chỉ hiện trong gương cầu lồi nhỏ (dễ bỏ sót)", () => {
    // đầu, vai người lái (≥ 1,45 m) có thể lọt qua kính cửa phụ khi tài xế quay đầu – GĐ4 hình học; thân xe + người phía dưới thì không
    const vis = motorbikePoints(2.65, -1.2, NORTH)
      .filter((pt) => pt.z <= 1.2)
      .map((pt) => isVisibleToDriver(pt, pose));
    expect(vis.some((v) => v.via === "direct" || v.via === "right" || v.via === "left")).toBe(false);
    expect(vis.some((v) => v.via === "convex")).toBe(true);
  });

  it("xe máy cách 15 m phía trước: thấy trực tiếp qua kính chắn gió", () => {
    const vis = motorbikePoints(0, 15, NORTH).map((pt) => isVisibleToDriver(pt, pose));
    expect(vis.some((v) => v.visible && v.via === "direct")).toBe(true);
  });

  it("xe phía sau bên trái: thấy qua gương trái", () => {
    const vis = motorbikePoints(-3.5, -25, NORTH).map((pt) => isVisibleToDriver(pt, pose));
    expect(vis.some((v) => v.via === "left")).toBe(true);
  });

  it("xe máy phía sau bên phải: thấy qua gương phải hoặc gương cầu lồi", () => {
    const vis = motorbikePoints(2.65, -22, NORTH).map((pt) => isVisibleToDriver(pt, pose));
    expect(vis.some((v) => v.via === "right" || v.via === "convex")).toBe(true);
  });

  it("ngay sau đuôi rơ-moóc, thẳng hàng: bị chính thùng xe che, không gương nào thấy", () => {
    for (const z of [0.4, 1, 1.6]) expect(isVisibleToDriver({ x: 0, y: -19, z }, pose).visible).toBe(false);
  });

  it("cột A che: điểm nằm đúng sau cột A trái không thấy, lệch ra một chút thì thấy", () => {
    // Hướng từ mắt tới giữa cột A trái, kéo dài ra 8 m
    const [ex, ey, ez] = TRUCK_CABIN.eye;
    const px = -TRUCK_CABIN.cab.halfWidth + TRUCK_CABIN.pillar.width / 2;
    const pz = TRUCK_CABIN.cab.front;
    const k = 8 / Math.hypot(px - ex, pz - ez);
    const hiddenX = ex + (px - ex) * k;
    const hiddenZ = ez + (pz - ez) * k; // khung xe: −Z phía trước
    const h = ey; // ngang tầm mắt
    const at = (x: number, z: number) => ({ x, y: -z, z: h });
    expect(isVisibleToDriver(at(hiddenX, hiddenZ), pose).visible).toBe(false);
    expect(isVisibleToDriver(at(hiddenX + 1.2, hiddenZ), pose).visible).toBe(true);
  });

  it("khi rơ-moóc gập (đang rẽ phải), vùng che phía sau dịch theo thùng xe", () => {
    // Rơ-moóc lệch 25° sang phải so với đầu kéo
    const th = NORTH + (25 * Math.PI) / 180;
    const bent: VehiclePose = { ...pose, th };
    // Điểm ở đúng sau đuôi rơ-moóc đang gập
    const tail = { x: -Math.cos(th) * 13, y: -5 - Math.sin(th) * 13, z: 1 };
    expect(isVisibleToDriver(tail, bent).visible).toBe(false);
  });
});

describe("lưới vùng tài xế không thấy (lớp hiển thị khi phát lại)", () => {
  const cells = blindZoneCells(pose);
  const at = (fwd: number, lat: number) => cells.find((c) => Math.abs(c.fwd - fwd) < 0.51 && Math.abs(c.lat - lat) < 0.51);

  it("có ô ngay trước mũi xe và góc trước bên phải; không có ô ở xa phía trước hay bên trái cabin", () => {
    expect(at(1.5, 0.5)?.vis).toBe("hidden");
    expect(at(1.5, 2.5)?.vis).toBe("hidden");
    expect(at(7.5, 0.5)).toBeUndefined();
    expect(at(0.5, -2.5)).toBeUndefined();
  });

  it("dọc rơ-moóc bên phải sát thân xe: thấy qua gương (gương chính đạt QCVN 33:2024 Phụ lục A); ngay sau đuôi rơ-moóc: không thấy", () => {
    expect(at(-4.5, 3.5)?.vis ?? "seen").not.toBe("hidden");
    expect(at(-10.5, 3.5)?.vis ?? "seen").not.toBe("hidden");
    expect(at(-18.5, 0.5)?.vis).toBe("hidden");
  });

  it("không có ô nằm dưới thân xe; kết quả không phụ thuộc vị trí, chỉ phụ thuộc hình dạng xe", () => {
    expect(cells.some((c) => Math.abs(c.lat) < 1.25 && c.fwd < 0 && c.fwd > -16)).toBe(false);
    const moved = blindZoneCells({ ...pose, x: 120, y: -40, kx: 120, ky: -45 });
    expect(moved).toEqual(cells);
  });
});

describe("lưới vùng mù chỉ trong dải sát xe (như khi chấm điểm)", () => {
  it("bỏ ô xa thân xe, giữ ô sát xe và ngay trước đầu xe", () => {
    const all = blindZoneCells(pose, { cell: 0.5 });
    const near = blindZoneCells(pose, { cell: 0.5, near: 3.5 });
    expect(near.length).toBeGreaterThan(0);
    expect(near.length).toBeLessThan(all.length);
    // Thân xe: ngang ±1,25 m; đầu kéo + rơ-moóc dài 16 m (cản trước ở fwd = 0)
    for (const c of near) {
      const dl = Math.max(Math.abs(c.lat) - 1.25, 0);
      const df = c.fwd > 0 ? c.fwd : c.fwd < -16 ? -16 - c.fwd : 0;
      const ahead = c.fwd >= 0 && c.fwd <= 6 && Math.abs(c.lat) <= 2.25;
      expect(Math.hypot(dl, df) <= 3.5 + 1e-9 || ahead, `(${c.fwd}, ${c.lat})`).toBe(true);
    }
    // Góc trước bên phải và ngay sau đuôi xe vẫn còn
    expect(near.some((c) => c.vis === "hidden" && c.fwd > 0 && c.lat > 1.5)).toBe(true);
    expect(near.some((c) => c.vis === "hidden" && c.fwd < -16)).toBe(true);
  }, 30_000);
});
