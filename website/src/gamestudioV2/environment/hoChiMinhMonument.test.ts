import { describe, expect, it } from "vitest";
import * as THREE from "three";
import map from "../../../public/gs2/maps/nguyen-hue.json";
import { HCM_MONUMENT, buildHoChiMinhMonument, monumentPlacement } from "./hoChiMinhMonument";
import { elbowPosition } from "../character/armIk";

describe("tượng đài Chủ tịch Hồ Chí Minh trước Trụ sở HĐND – UBND TP.HCM", () => {
  it("đặt đúng mặt bằng OSM, giữa trục phố đi bộ, trước Trụ sở UBND", () => {
    const b = (map as unknown as { buildings: { id: number; pts: [number, number][] }[] }).buildings.find((x) => x.id === HCM_MONUMENT.osmId)!;
    expect(b).toBeTruthy();
    const pl = monumentPlacement(b.pts);
    expect(Math.abs(pl.x)).toBeLessThan(5);
    expect(pl.z).toBeGreaterThan(290);
    expect(pl.z).toBeLessThan(380); // mặt tiền Trụ sở UBND bắt đầu từ z ≈ 382
  });

  it("cao theo thông số công bố: bệ 2,7 m + tượng 4,5 m = 7,2 m; có dòng chữ và năm sinh – năm mất", () => {
    const { group, dispose } = buildHoChiMinhMonument();
    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    expect(box.max.y).toBeGreaterThan(HCM_MONUMENT.totalHeight - 0.35);
    expect(box.max.y).toBeLessThan(HCM_MONUMENT.totalHeight + 0.35);
    expect(HCM_MONUMENT.pedestalHeight + HCM_MONUMENT.statueHeight).toBeCloseTo(HCM_MONUMENT.totalHeight, 6);
    expect(HCM_MONUMENT.inscription.join(" ")).toBe("CHỦ TỊCH HỒ CHÍ MINH (1890 - 1969)");
    dispose();
  });
});

describe("dắt xe nặng bằng hai tay (IK hai đoạn)", () => {
  it("khuỷu tay giữ đúng chiều dài hai đoạn và cong về phía chỉ định", () => {
    const s = new THREE.Vector3(0, 1, 0);
    const t = new THREE.Vector3(0.3, 0.7, 0.3);
    const e = elbowPosition(s, t, 0.3, 0.3, new THREE.Vector3(0, -1, 0), new THREE.Vector3());
    expect(e.distanceTo(s)).toBeCloseTo(0.3, 5);
    expect(e.distanceTo(t)).toBeCloseTo(0.3, 5);
    expect(e.y).toBeLessThan((s.y + t.y) / 2);
  });

  it("đích quá xa: duỗi thẳng về phía đích, không vỡ", () => {
    const e = elbowPosition(new THREE.Vector3(), new THREE.Vector3(2, 0, 0), 0.3, 0.3, new THREE.Vector3(0, -1, 0), new THREE.Vector3());
    expect(e.x).toBeCloseTo(0.3, 3);
    expect(Math.abs(e.y)).toBeLessThan(0.01);
  });
});
