// Vùng mù của màn chơi (GĐ5 vùng mù hình học): đa giác heavy.ts lấy từ phép dò tia – phải khớp bảng tra tính sẵn
// (src/game/vision/data) cho cả 6 xe, gập theo rơ-moóc với container, và trừ đúng lỗ thủng.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { NORTH, toWorld } from "./geometry";
import { zonesAt } from "./blindZone";
import { truckFromFront } from "./truck";
import { DEFAULT_HEAVY, LEVEL_HEAVY_IDS, setHeavy } from "./heavy";
import { TOPIC_PERSON, VisionTable, zoneOf, type VisionDataFile } from "../vision/visionData";

const front = { x: 0, y: 0, theta: NORTH };
afterAll(() => setHeavy(DEFAULT_HEAVY));

describe("vùng mù màn chơi = phép dò tia (cả 6 xe)", () => {
  for (const id of LEVEL_HEAVY_IDS)
    it(`${id}: ≥ 95% điểm mẫu quanh xe có cùng kết quả với bảng tra (đa giác vẽ đã làm mượt – xem visionData.zonesForFile)`, () => {
      setHeavy(id);
      const t = new VisionTable(JSON.parse(readFileSync(join(__dirname, "../vision/data", `${id}.json`), "utf8")) as VisionDataFile);
      const truck = truckFromFront(front);
      const g = t.grid;
      let n = 0;
      let ok = 0;
      for (let j = 1; j < g.nv; j += 3)
        for (let i = 1; i < g.nu; i += 3) {
          const u = g.u0 + (i + 0.5) * g.cell;
          const v = g.v0 + (j + 0.5) * g.cell;
          const st = t.stateAt(TOPIC_PERSON, u, v);
          if (st === null || st === 0) continue; // ngoài lưới / thân xe
          const want = t.isBlind(TOPIC_PERSON, u, v) ? [zoneOf(id, u, v)] : [];
          n++;
          if (JSON.stringify(zonesAt(toWorld({ u, v }, front), truck)) === JSON.stringify(want)) ok++;
        }
      expect(ok / n).toBeGreaterThan(0.95);
    });
});

describe("container: vùng mù gắn rơ-moóc gập theo rơ-moóc", () => {
  it("điểm ngay sau đuôi rơ-moóc vẫn là vùng mù phía sau khi rơ-moóc gập (đi theo thùng, không theo đầu kéo)", () => {
    setHeavy("container");
    const straight = truckFromFront(front);
    const bent = { ...straight, t2: straight.t2 + 0.35 };
    // điểm phía sau đuôi rơ-moóc, tính theo khung rơ-moóc của từng tư thế
    const behind = (s: typeof straight) => {
      const dx = Math.cos(s.t2);
      const dy = Math.sin(s.t2);
      return { x: s.x - dx * 12, y: s.y - dy * 12 };
    };
    expect(zonesAt(behind(straight), straight)).toContain("REAR");
    expect(zonesAt(behind(bent), bent)).toContain("REAR");
  });
});
