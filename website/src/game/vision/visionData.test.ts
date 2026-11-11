// GĐ5 – dữ liệu tính sẵn: nén / giải nén đúng, đường viền đúng diện tích, tệp dữ liệu khớp phiên bản thông số + thuật
// toán, đa giác vẽ (zones.json) khớp bảng tra.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pointInPolygon } from "../logic/geometry";
import { BIG_VEHICLES, TOPIC_PERSON, zonesFor } from "../logic/bigVehicles";
import { PERSON_IDS, SPEC_VERSION, VISION_VEHICLES, type VisionVehicleId } from "./specs";
import { ALGO_VERSION, STATE, type GridSpec } from "./trace";
import {
  decodeStates,
  encodeStates,
  signedArea,
  simplifyLoop,
  STANDARD_SETUP,
  traceLoops,
  VisionTable,
  zoneOf,
  type VisionDataFile,
  type ZonesFile,
} from "./visionData";

const DATA = join(__dirname, "data");
const IDS = Object.keys(VISION_VEHICLES) as VisionVehicleId[];
const table = (id: VisionVehicleId) => new VisionTable(JSON.parse(readFileSync(join(DATA, `${id}.json`), "utf8")) as VisionDataFile);

describe("nén dải", () => {
  it("giải nén lại đúng từng ô", () => {
    const st = new Uint8Array(1000);
    for (let i = 0; i < st.length; i++) st[i] = (i * 7) % 13 < 5 ? 4 : i % 300 < 150 ? 1 : 2;
    expect(decodeStates(encodeStates(st), st.length)).toEqual(st);
  });
  it("sai số ô → báo lỗi, không im lặng", () => {
    expect(() => decodeStates(encodeStates(new Uint8Array(10)), 11)).toThrow();
  });
});

describe("đường viền ô lưới", () => {
  const g: GridSpec = { u0: 0, v0: 0, nu: 6, nv: 5, cell: 0.5 };
  it("chữ U có lỗ + ô chéo: tổng diện tích có dấu = diện tích các ô; ô chéo tách thành 2 vòng", () => {
    // hình vuông 3×3 khoét giữa (lỗ) + 2 ô chéo nhau ở góc
    const cells = new Set(["0,0", "1,0", "2,0", "0,1", "2,1", "0,2", "1,2", "2,2", "4,3", "5,4"]);
    const loops = traceLoops(g, (i, j) => cells.has(`${i},${j}`));
    const total = loops.reduce((s, l) => s + signedArea(l), 0);
    expect(total).toBeCloseTo(cells.size * 0.25, 9);
    expect(loops.filter((l) => signedArea(l) < 0)).toHaveLength(1); // đúng 1 lỗ
    expect(loops).toHaveLength(4); // vòng ngoài vuông, lỗ, 2 ô chéo riêng
  });
  it("rút gọn: không đỉnh nào lệch quá sai số", () => {
    const loop = traceLoops({ u0: 0, v0: 0, nu: 40, nv: 40, cell: 0.25 }, (i, j) => (i - 20) ** 2 + (j - 20) ** 2 < 150)[0];
    const s = simplifyLoop(loop, 0.12);
    expect(s.length).toBeLessThan(loop.length);
    expect(Math.abs(signedArea(s) - signedArea(loop)) / signedArea(loop)).toBeLessThan(0.03);
  });
});

describe("tệp dữ liệu từng xe", () => {
  for (const id of IDS)
    it(`${id}: đúng phiên bản thông số + thuật toán, đủ 3 người × 4 cấu hình, diện tích khớp số ô`, () => {
      const t = table(id);
      expect(t.file.specVersion, "thông số đổi → npm run vision:export").toBe(SPEC_VERSION);
      expect(t.file.algoVersion, "thuật toán đổi → npm run vision:export").toBe(ALGO_VERSION);
      for (const p of PERSON_IDS)
        for (const s of ["a", "b", "c", "d"] as const) {
          const st = t.states(p, s);
          const n = st.reduce((k, x) => k + (x === STATE.BLIND ? 1 : 0), 0);
          expect(n * t.grid.cell ** 2).toBeCloseTo(t.area(p, s), 0);
        }
      // thêm gương không bao giờ làm vùng mù rộng ra
      for (const p of PERSON_IDS) expect(t.area(p, "b")).toBeLessThanOrEqual(t.area(p, "a"));
    });
});

describe("đa giác vẽ (zones.json) khớp bảng tra", () => {
  const zones = JSON.parse(readFileSync(join(DATA, "zones.json"), "utf8")) as ZonesFile;
  it("zones.json dựng theo đúng cấu hình chuẩn hiện hành (đổi STANDARD_SETUP → npm run vision:export -- zones)", () => {
    expect(zones.setup).toBe(STANDARD_SETUP);
    expect(zones.person).toBe(TOPIC_PERSON);
  });
  for (const id of IDS)
    it(`${id}: ≥ 95% ô khớp đa giác vẽ (đã bỏ bóng cột kính một ô, bo viền dưới nửa ô)`, () => {
      const t = table(id);
      const { zones: polys, holes } = zonesFor(id);
      const st = t.states(TOPIC_PERSON);
      const g = t.grid;
      let ok = 0;
      let n = 0;
      for (let j = 0; j < g.nv; j += 2)
        for (let i = 0; i < g.nu; i += 2) {
          const s = st[j * g.nu + i];
          if (s === STATE.BODY) continue;
          const p = { u: g.u0 + (i + 0.5) * g.cell, v: g.v0 + (j + 0.5) * g.cell };
          const inZone = polys.some((z) => pointInPolygon(p, z.polygon)) && !holes.some((h) => pointInPolygon(p, h.polygon));
          const blind = s === STATE.BLIND;
          n++;
          if (inZone === blind && (!blind || polys.some((z) => z.zone === zoneOf(id, p.u, p.v) && pointInPolygon(p, z.polygon)))) ok++;
        }
      expect(ok / n).toBeGreaterThan(0.95);
    });

  it("BIG_VEHICLES lấy kích thước từ bảng thông số hình học (một nguồn)", () => {
    for (const id of IDS) {
      expect(BIG_VEHICLES[id].length).toBe(VISION_VEHICLES[id].dims.length.v);
      expect(BIG_VEHICLES[id].width).toBe(VISION_VEHICLES[id].dims.width.v);
      expect(BIG_VEHICLES[id].eye.h).toBe(VISION_VEHICLES[id].eye.center[2].v);
    }
  });
});
