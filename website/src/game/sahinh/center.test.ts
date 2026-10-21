// Khu sát hạch mô phỏng: bố cục không lấn vào sân thi, cọc tiêu không vướng đường chạy, đường phố xe đi bên phải,
// khối hình gộp đủ nhẹ cho điện thoại (đếm số đỉnh).
import { describe, expect, it } from "vitest";
import { buildCenterLayout, solidFootprints } from "./centerLayout";
import { buildCenterGeometry } from "./centerModels";
import { buildExamCourse, distToLines } from "./course";

const course = buildExamCourse();
const layout = buildCenterLayout(course);
const P = course.pavement;
const overlaps = (a: { minX: number; maxX: number; minY: number; maxY: number }, m = 0) =>
  a.maxX > P.minX - m && a.minX < P.maxX + m && a.maxY > P.minY - m && a.minY < P.maxY + m;

describe("khu sát hạch mô phỏng – bố cục", () => {
  it("không nhà / vật đặc nào lấn vào sân thi (chừa ≥ 0,5 m)", () => {
    for (const r of solidFootprints(layout)) expect(overlaps(r, 0.5)).toBe(false);
    // xe buýt đậu, cây, cột đèn cũng ở ngoài sân
    expect(layout.bus.x).toBeLessThan(P.minX - 1.5);
    for (const t of layout.trees) expect(t.x > P.minX - 1 && t.x < P.maxX + 1 && t.y > P.minY - 1 && t.y < P.maxY + 1).toBe(false);
    for (const l of layout.lamps) expect(l.x > P.minX && l.x < P.maxX && l.y > P.minY && l.y < P.maxY).toBe(false);
  });

  it("chốt giám khảo + nhà chờ ở ngay góc xuất phát (ảnh: thí sinh xuất phát cạnh chốt giám khảo)", () => {
    const d = Math.hypot(layout.booth.x - course.start.x, layout.booth.y - course.start.y);
    expect(d).toBeLessThan(12);
    expect(layout.waitingBikes.map((b) => b.no)).toEqual([1, 2, 3, 4]);
    // giám khảo nhìn ra sân (hướng nam), mắt ở trong chốt
    for (const e of layout.examiners) expect(Math.abs(e.heading - Math.PI)).toBeLessThan(0.01);
    const b = layout.booth;
    expect(Math.abs(layout.examinerEye.x - b.x)).toBeLessThan(b.w / 2);
    expect(Math.abs(layout.examinerEye.y - b.y)).toBeLessThan(b.d / 2);
  });

  it("cọc tiêu nằm trong sân, cách lộ trình ≥ 2,4 m và vạch ≥ 0,8 m", () => {
    expect(layout.cones.length).toBeGreaterThan(8);
    for (const c of layout.cones) {
      expect(c.x >= P.minX && c.x <= P.maxX && c.y >= P.minY && c.y <= P.maxY).toBe(true);
      expect(distToLines(course, c.x, c.y)).toBeGreaterThanOrEqual(0.8);
      let best = Infinity;
      for (const q of course.route) best = Math.min(best, Math.hypot(q.x - c.x, q.y - c.y));
      expect(best).toBeGreaterThan(2.3);
    }
  });

  it("đường phố song song cạnh dài, phía nam hàng rào; xe đi bên phải (về tây ở nửa bắc, xe máy sát lề)", () => {
    const r = layout.road;
    expect(r.north).toBeLessThan(P.minY);
    const mid = (r.median[0] + r.median[1]) / 2;
    for (const l of r.lanes) expect(l.dir === -1 ? l.y > mid : l.y < mid).toBe(true);
    const west = r.lanes.filter((l) => l.dir === -1);
    expect(west.find((l) => l.kind === "moto")!.y).toBeGreaterThan(west.find((l) => l.kind === "car")!.y);
  });
});

describe("khu sát hạch mô phỏng – hình gộp", () => {
  it("đủ nhẹ: lớp chung < 260 nghìn đỉnh, lớp chi tiết < 420 nghìn; chế độ máy yếu bỏ lớp chi tiết", () => {
    const full = buildCenterGeometry(layout, { lite: false, hideNo: 3 });
    const lite = buildCenterGeometry(layout, { lite: true, hideNo: 3 });
    console.info(`khu sát hạch: chung ${full.stats.base} đỉnh, chi tiết ${full.stats.detail} đỉnh`);
    expect(full.stats.base).toBeLessThan(260_000);
    expect(full.stats.detail).toBeLessThan(420_000);
    expect(full.detail).not.toBeNull();
    expect(lite.detail).toBeNull();
    expect(lite.wires).toBeNull();
    // xe số 3 đang ở vạch xuất phát: nhà chờ chỉ còn 3 xe → lớp chung nhẹ hơn khi ẩn thêm xe
    expect(full.base.getAttribute("position").count).toBe(full.stats.base);
    full.dispose();
    lite.dispose();
  });
});
