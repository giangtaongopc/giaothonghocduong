// Việc 6 – tiêu chí nghiệm thu: chế độ "Dễ hiểu" (cảnh 3D, đa giác data/zones.json qua BIG_VEHICLES) và chế độ "Chi tiết"
// (bản vẽ viền chính xác theo ô của data/<xe>.json) ra CÙNG vùng mù tại 1.000 điểm ngẫu nhiên mỗi xe (người đi xe đạp,
// 2 gương chính). Chỉ chấp nhận khác nhau ở sát đường viền: điểm lệch phải cách ô có kết quả ngược lại ≤ 0,5 m (do
// làm mượt viền, bỏ bóng cột kính một ô và mảnh vụn < 0,5 m² – xem visionData.ts zonesForFile).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BIG_VEHICLES, zonesAtLocal } from "../logic/bigVehicles";
import { VISION_VEHICLES, type VisionVehicleId } from "./specs";
import { STANDARD_SETUP, TOPIC_PERSON, VisionTable, type VisionDataFile } from "./visionData";

const DATA = join(__dirname, "data");
const IDS = Object.keys(VISION_VEHICLES) as VisionVehicleId[];

/** Bộ sinh số giả ngẫu nhiên có hạt giống (lặp lại được). */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

describe("hai chế độ cùng vùng mù tại 1.000 điểm ngẫu nhiên", () => {
  for (const id of IDS)
    it(id, () => {
      const t = new VisionTable(JSON.parse(readFileSync(join(DATA, `${id}.json`), "utf8")) as VisionDataFile);
      const g = t.grid;
      const v = BIG_VEHICLES[id];
      const rnd = rng(20261111);
      const detail = (u: number, w: number) => t.blindZonesAt(TOPIC_PERSON, u, w, STANDARD_SETUP)[0] ?? null;
      let same = 0;
      let edge = 0;
      const far: string[] = [];
      for (let k = 0; k < 1000; k++) {
        const u = g.u0 + rnd() * g.nu * g.cell;
        const w = g.v0 + rnd() * g.nv * g.cell;
        const a = detail(u, w);
        const b = zonesAtLocal({ u, v: w }, v)[0] ?? null;
        if (a === b) {
          same++;
          continue;
        }
        // lệch: có ô (trong bán kính 0,5 m) mà bản chi tiết cho đúng kết quả của bản dễ hiểu không?
        let near = false;
        for (let du = -0.5; du <= 0.5 && !near; du += g.cell)
          for (let dv = -0.5; dv <= 0.5 && !near; dv += g.cell) if (detail(u + du, w + dv) === b) near = true;
        if (near) edge++;
        else far.push(`(${u.toFixed(2)}, ${w.toFixed(2)}): chi tiết ${a ?? "thấy"}, dễ hiểu ${b ?? "thấy"}`);
      }
      console.log(`${id}: trùng ${same}/1000, lệch sát viền ${edge}, lệch xa ${far.length}`);
      expect(far).toEqual([]);
      expect(same).toBeGreaterThanOrEqual(950);
    });
});
