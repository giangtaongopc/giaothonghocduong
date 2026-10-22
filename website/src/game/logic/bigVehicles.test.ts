import { describe, expect, it } from "vitest";
import {
  BIG_VEHICLE_IDS,
  BIG_VEHICLES,
  frontHiddenDistance,
  groundHiddenDistance,
  isBigVehicleId,
  rigidFromFront,
  rigidFront,
  vehicleZonesAt,
  zoneArea,
  zoneBounds,
  zonesAtLocal,
} from "./bigVehicles";
import { BLIND_ZONE_PARTS, ZONE_IDS, zonesAt } from "./blindZone";
import { NORTH, toWorld, type Pose } from "./geometry";
import { truckFromFront } from "./truck";
import { setHeavy } from "./heavy";

// Các test này kiểm mô hình XE CONTAINER (vẫn là một lựa chọn; màn chơi mặc định xe tải – heavy.test.ts)
setHeavy("container");

const FRONT: Pose = { x: 1.75, y: -11.5, theta: NORTH };

describe("6 loại xe lớn", () => {
  it("đủ 6 loại, id dùng được làm đường dẫn", () => {
    expect(BIG_VEHICLE_IDS).toHaveLength(6);
    for (const id of BIG_VEHICLE_IDS) {
      expect(BIG_VEHICLES[id].id).toBe(id);
      expect(id).toMatch(/^[a-z-]+$/);
      expect(isBigVehicleId(id)).toBe(true);
    }
    expect(isBigVehicleId("xe-dap")).toBe(false);
    expect(isBigVehicleId(undefined)).toBe(false);
  });

  it("xe nào cũng có đủ 4 vùng mù, vùng bên phải rộng hơn bên trái (tài xế ngồi bên trái)", () => {
    for (const id of BIG_VEHICLE_IDS) {
      const v = BIG_VEHICLES[id];
      for (const z of ZONE_IDS) expect(zoneArea(v, z), `${id} ${z}`).toBeGreaterThan(0.3);
      expect(zoneArea(v, "RIGHT"), id).toBeGreaterThan(zoneArea(v, "LEFT") * 1.5);
    }
  });

  it("vùng mù nằm quanh thân xe, không nằm dưới gầm", () => {
    for (const id of BIG_VEHICLE_IDS) {
      const v = BIG_VEHICLES[id];
      const hw = v.width / 2;
      // Các điểm giữa thân xe không thuộc vùng nào
      for (const vv of [-0.5, -v.length / 2, -v.length + 0.5]) expect(zonesAtLocal({ u: 0, v: vv }, v), `${id} v=${vv}`).toEqual([]);
      expect(zoneBounds(v, "FRONT").vMin).toBeCloseTo(0);
      expect(zoneBounds(v, "REAR").vMax).toBeCloseTo(-v.length);
      expect(zoneBounds(v, "RIGHT").uMin).toBeCloseTo(hw, 1);
      expect(zoneBounds(v, "LEFT").uMax).toBeCloseTo(-hw, 1);
    }
  });

  it("xe container dùng đúng đa giác của màn Đặt đúng vị trí (blindZone.ts)", () => {
    const v = BIG_VEHICLES.container;
    expect(v.zones).toHaveLength(BLIND_ZONE_PARTS.length);
    const truck = truckFromFront(FRONT);
    // Cùng một điểm → cùng vùng theo cả hai cách tính (xe thẳng hàng)
    for (const [u, vv] of [
      [0.2, 1.2],
      [3.2, -1.5],
      [3.0, -10],
      [-1.9, -6.5],
      [0, -18],
      [6, -5],
      [0, 5],
    ]) {
      const p = toWorld({ u, v: vv }, FRONT);
      expect(vehicleZonesAt(p, FRONT, v), `(${u}, ${vv})`).toEqual(zonesAt(p, truck));
    }
  });

  it("cabin càng cao, vùng mù phía trước càng dài (cả trên sơ đồ lẫn phép tính tam giác đồng dạng)", () => {
    const d = (id: (typeof BIG_VEHICLE_IDS)[number]) => frontHiddenDistance(BIG_VEHICLES[id], 1.5);
    // Xe trộn bê tông (cabin công trình) > container > xe bồn > xe đầu bằng / xe tải nhẹ
    expect(d("xe-tron-be-tong")).toBeGreaterThan(d("container"));
    expect(d("container")).toBeGreaterThan(d("xe-bon-xang-dau"));
    expect(d("xe-bon-xang-dau")).toBeGreaterThan(d("xe-tai"));
    expect(d("xe-buyt")).toBe(0);
    const front = (id: (typeof BIG_VEHICLE_IDS)[number]) => zoneBounds(BIG_VEHICLES[id], "FRONT").vMax;
    expect(front("xe-tron-be-tong")).toBeGreaterThan(front("container"));
    expect(front("container")).toBeGreaterThan(front("xe-bon-xang-dau"));
    expect(front("xe-bon-xang-dau")).toBeGreaterThan(front("xe-giuong-nam"));
    expect(front("xe-giuong-nam")).toBeGreaterThan(front("xe-buyt"));
  });

  it("phép tính vùng khuất phía trước của xe container khớp chế độ lái (mặt đường khuất tới ~9,5 m)", () => {
    const v = BIG_VEHICLES.container;
    expect(groundHiddenDistance(v)).toBeCloseTo(9.54, 1);
    // Đỉnh mũ bảo hiểm 1,72 m: hiện ra từ ~1,7 m trước đầu xe (driverView.test.ts)
    expect(frontHiddenDistance(v, 1.72)).toBeCloseTo(1.66, 1);
    // Người càng thấp, khuất càng xa; cao hơn mắt tài xế thì không khuất
    expect(frontHiddenDistance(v, 1.0)).toBeGreaterThan(frontHiddenDistance(v, 1.5));
    expect(frontHiddenDistance(v, 2.5)).toBe(0);
  });

  it("đổi qua lại khung cản trước ↔ trục sau của xe thân liền", () => {
    const v = BIG_VEHICLES["xe-giuong-nam"];
    const s = rigidFromFront(FRONT, v.rearAxle);
    expect(s.y).toBeCloseTo(FRONT.y + v.rearAxle);
    const back = rigidFront(s, v.rearAxle);
    expect(back.x).toBeCloseTo(FRONT.x);
    expect(back.y).toBeCloseTo(FRONT.y);
    expect(back.theta).toBeCloseTo(FRONT.theta);
  });
});
