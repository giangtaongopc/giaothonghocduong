import { describe, expect, it } from "vitest";
import { NORTH, angleDiff, toWorld } from "./geometry";
import { ACTIVE, HEAVY, HEAVY_IDS, setHeavy } from "./heavy";
import { TRACTOR_RECT, TRAILER_RECT, TRUCK, arc, simulate, straight, tractorFrame, trailerFrame, truckFromFront } from "./truck";
import { zonesAt } from "./blindZone";
import { motorbikeVisibility } from "../drive/driverView";
import { TRUCK_CABIN } from "../drive/truckCabin";
import type { VehiclePose } from "../traffic/vehicle";

/** Xe đứng ở gốc, hướng Bắc (cản trước tại (0, 0)). */
function pose(): VehiclePose {
  return { x: 0, y: 0, h: NORTH, kx: 0, ky: TRUCK.tractor.rearAxle, th: NORTH };
}

describe("xe lớn của màn chơi (heavy.ts)", () => {
  it("mặc định là XE TẢI thân liền; container để cuối danh sách", () => {
    expect(ACTIVE.id).toBe("xe-tai");
    expect(ACTIVE.articulated).toBe(false);
    expect(HEAVY_IDS[0]).toBe("xe-tai");
    expect(HEAVY_IDS[HEAVY_IDS.length - 1]).toBe("container");
  });

  it("đổi xe sửa tại chỗ: nơi đã import thấy kích thước mới, đổi lại được", () => {
    setHeavy("container");
    expect(TRUCK.length).toBe(16);
    expect(TRAILER_RECT.vMin).toBeCloseTo(-11);
    expect(TRUCK_CABIN.eye[1]).toBeCloseTo(2.4);
    setHeavy("xe-tai");
    expect(TRUCK.length).toBeCloseTo(8.6);
    expect(TRACTOR_RECT.vMin).toBeCloseTo(HEAVY["xe-tai"].dims.tractor.rear);
    expect(TRUCK_CABIN.eye[1]).toBeCloseTo(2.3);
  });
});

describe("xe tải thân liền", () => {
  setHeavy("xe-tai");

  it("thùng hàng gắn liền: rẽ phải 90° thùng luôn cùng hướng cabin", () => {
    const sim = simulate(truckFromFront({ x: 0, y: 0, theta: NORTH }), [straight(3), arc("right", 9, 90), straight(4)]);
    for (const s of sim.states) expect(Math.abs(angleDiff(s.t1, s.t2))).toBeLessThan(1e-9);
    const end = sim.states[sim.states.length - 1];
    expect(Math.abs(angleDiff(end.t1, 0))).toBeLessThan(0.01); // quay sang hướng Đông
  });

  it("vẫn cắt cua: góc sau – trong của thùng đi phía trong vệt bánh trước khi rẽ phải", () => {
    const sim = simulate(truckFromFront({ x: 0, y: 0, theta: NORTH }), [straight(2), arc("right", 9, 90)]);
    const mid = sim.states[Math.floor(sim.states.length * 0.7)];
    const front = toWorld({ u: TRACTOR_RECT.uMax, v: 0 }, tractorFrame(mid));
    const rearInner = toWorld({ u: TRAILER_RECT.uMax, v: TRAILER_RECT.vMin }, trailerFrame(mid));
    // tâm cua bên phải (Đông) – góc sau trong gần tâm cua hơn góc trước
    const center = { x: 9, y: TRUCK.tractor.rearAxle + 2 }; // trục sau xuất phát sau cản trước, đi thẳng 2 m rồi vào cua
    expect(Math.hypot(rearInner.x - center.x, rearInner.y - center.y)).toBeLessThan(Math.hypot(front.x - center.x, front.y - center.y));
  });

  it("vùng mù: sát hông phải, sát đuôi xe, sát mũi xe; bên phải lớn hơn bên trái", () => {
    const st = truckFromFront({ x: 0, y: 0, theta: NORTH });
    // gương chính đạt QCVN 33:2024 Phụ lục A thấy dải sát thân xe; vùng mù bên phải bắt đầu xa hơn một chút
    expect(zonesAt({ x: 3.5, y: -4 }, st)).toContain("RIGHT");
    expect(zonesAt({ x: 0, y: -10 }, st)).toContain("REAR");
    expect(zonesAt({ x: 0, y: 1 }, st)).toContain("FRONT");
    expect(zonesAt({ x: 3.8, y: -3 }, st)).toContain("RIGHT");
    expect(zonesAt({ x: -3.8, y: -3 }, st)).not.toContain("LEFT");
  });

  it("ghế tài xế xe tải: bạn chen sát mũi xe và bám sát đuôi KHÔNG thấy; sát cửa phụ chỉ thấy qua gương cầu lồi", () => {
    const p = pose();
    expect(motorbikeVisibility(0.2, 0.95, NORTH, p)).toBe("hidden"); // chen sát mũi xe
    expect(motorbikeVisibility(0, TRUCK.trailer.rear - 2.7, NORTH, p)).toBe("hidden"); // bám sát đuôi
    expect(motorbikeVisibility(0, 9, NORTH, p)).toBe("seen"); // xa phía trước – qua kính
    // làn bên phải, ngang đuôi: thấy qua gương (GĐ4 hình học: gương cầu lồi phải bao vùng này, gương phẳng phải hẹp hơn)
    expect(motorbikeVisibility(3.2, -8, NORTH, p)).not.toBe("hidden");
  });
});
