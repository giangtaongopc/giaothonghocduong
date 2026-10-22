import { describe, expect, it } from "vitest";
import { frontHiddenDistance } from "../../logic/bigVehicles";
import { TRUCK_CABIN } from "../../drive/truckCabin";
import { preparedScenarios } from "./logic";
import { seatView } from "./seatView";
import { frontSightLine, HELMET_TOP, rayHeight } from "./sightLine";

describe("tia nhìn của tài xế sát mép kính chắn gió", () => {
  const prepared = preparedScenarios();

  it("đi từ mắt tài xế (xe tải: 2,3 m), lướt mép táp-lô (2,05 m), chạm đất đúng chỗ phần “Thử tính” tính ra", () => {
    const v = { eye: { h: TRUCK_CABIN.eye[1], back: TRUCK_CABIN.eye[2] }, glass: { h: TRUCK_CABIN.dashY, back: TRUCK_CABIN.cab.front } };
    expect(v.eye.h).toBeCloseTo(2.3);
    expect(rayHeight(-v.eye.back)).toBeCloseTo(v.eye.h);
    expect(rayHeight(-v.glass.back)).toBeCloseTo(v.glass.h);
    expect(rayHeight(frontHiddenDistance(v, 0))).toBeCloseTo(0);
    // Đỉnh mũ bảo hiểm (1,87 m – đúng hình đang vẽ) hiện ra từ đúng chỗ phép tính phần "Thử tính" chỉ ra
    expect(rayHeight(frontHiddenDistance(v, HELMET_TOP))).toBeCloseTo(HELMET_TOP);
  });

  it("chỉ vẽ cho ô phía trước mũi xe", () => {
    const p = prepared.find((x) => x.scenario.id === "re-phai")!;
    expect(frontSightLine(p, "truoc-mui")).not.toBeNull();
    for (const id of ["phia-sau", "cho-noi"]) expect(frontSightLine(p, id), id).toBeNull();
  });

  it("tia đi trên đầu bạn chen sát mũi xe (khuất); bạn đứng xa phía trước thì cao hơn tia (thấy) – khớp ghế tài xế", () => {
    for (const p of prepared) {
      for (const slot of p.scenario.slots) {
        const line = frontSightLine(p, slot.id);
        if (!line) continue;
        const hidden = line.rayAtRider > HELMET_TOP;
        expect(hidden, `${p.scenario.id} ${slot.id}`).toBe(seatView(p, slot.id) === "hidden");
      }
    }
  });
});
