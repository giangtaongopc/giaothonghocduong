import { describe, expect, it } from "vitest";
import { carLightAt, createStreetTraffic, crosswalkThreat, stepStreetTraffic, streetSafety } from "./streetTraffic";
import { OUTWARD, ROAD_HALF_WIDTH, SLICE, WEST_ROAD_CENTER, crossingPath, crosswalkPoint, insideBounds } from "./slice";
import { pedestrianSignalAt } from "../signalSim";

const run = (seed: number, seconds: number) => {
  const s = createStreetTraffic(seed);
  for (let i = 0; i < seconds * 60; i++) stepStreetTraffic(s, 1 / 60);
  return s;
};

describe("dòng xe làn phía Tây Nguyễn Huệ", () => {
  it("cùng seed cho cùng dòng xe (tái lập được)", () => expect(run(20261202, 30)).toEqual(run(20261202, 30)));

  it("đèn xe đỏ suốt pha người đi bộ xanh", () => {
    for (let t = 0; t < 36; t += 0.25) if (pedestrianSignalAt(t).pedestrian === "walk") expect(carLightAt(t)).toBe("red");
  });

  it("khi người đi bộ xanh, không xe nào đang lăn bánh trên lối qua đường", () => {
    const s = createStreetTraffic(7);
    for (let i = 0; i < 120 * 60; i++) {
      stepStreetTraffic(s, 1 / 60);
      if (pedestrianSignalAt(s.time).pedestrian === "walk" && pedestrianSignalAt(s.time).phaseSeconds > 1.5) expect(crosswalkThreat(s.vehicles)).toBeNull();
    }
  });

  it("xe không chồng lên nhau trong cùng làn", () => {
    const s = run(99, 60);
    for (let lane = 0; lane < 3; lane++) {
      const l = s.vehicles.filter((v) => v.lane === lane).sort((a, b) => a.z - b.z);
      for (let i = 1; i < l.length; i++) expect(l[i].z - l[i].length / 2).toBeGreaterThanOrEqual(l[i - 1].z + l[i - 1].length / 2 - 0.01);
    }
  });

  it("đứng trên phố đi bộ thì không có nguy cơ, đứng giữa làn trước xe thì có", () => {
    const s = run(3, 5);
    expect(streetSafety(SLICE.start.x, SLICE.start.z, s.vehicles)).toBeNull();
    const v = s.vehicles.find((x) => x.speed > 1)!;
    expect(streetSafety(v.x, v.z - v.length / 2 - 1, s.vehicles)).not.toBeNull();
  });

  it("bố cục slice nhất quán: điểm xuất phát và điểm quan sát nằm trong phố đi bộ, lối qua đường cắt ngang làn xe", () => {
    expect(insideBounds(SLICE.bounds, SLICE.start.x, SLICE.start.z)).toBe(true);
    expect(insideBounds(SLICE.bounds, SLICE.observation.x, SLICE.observation.z)).toBe(true);
    const end = crosswalkPoint(1);
    // đầu kia lối qua đường nằm ngoài mép ngoài làn xe (phía vỉa hè)
    expect((end.x - SLICE.westLanes[0]) * OUTWARD).toBeGreaterThan(1.6);
    expect(SLICE.stopLineZ).toBeGreaterThan(SLICE.crosswalk.from.z + SLICE.crosswalk.width / 2);
  });

  it("chỗ đứng chờ lùi sau mép đường; đường qua vạch đi từ chỗ đứng tới mép vạch rồi sang bên kia trong bề rộng vạch", () => {
    const curb = WEST_ROAD_CENTER - OUTWARD * ROAD_HALF_WIDTH;
    expect(Math.abs(curb - SLICE.observation.x)).toBeGreaterThan(1.4);
    const path = crossingPath({ x: SLICE.observation.x - 0.8, z: 195.2 });
    const end = path.at(path.length);
    expect(end.x).toBeCloseTo(SLICE.crosswalk.to.x, 6);
    for (let s = 0; s <= path.length; s += 0.25) {
      const p = path.at(s);
      if (Math.abs(p.x - SLICE.crosswalk.from.x) > 0.01 && (p.x - SLICE.crosswalk.from.x) * OUTWARD > 0)
        expect(Math.abs(p.z - SLICE.crosswalk.from.z)).toBeLessThanOrEqual(SLICE.crosswalk.width / 2);
    }
  });
});
