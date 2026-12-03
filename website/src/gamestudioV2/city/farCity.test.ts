import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { decodeTile, type RawTile, type TileIndex } from "@/journey/tiles";
import type { NguyenHueMap, P2 } from "../world/mapData";
import { CORE_BOX, STREAM_DESKTOP, inCore, journeyToLocal, localToJourney, planFarTile, planStream, type MapFrame } from "./farCity";
import { buildFarTileGeometry } from "./farCityGeometry";

const pub = (p: string) => path.resolve(__dirname, "../../../public", p);
const map = JSON.parse(fs.readFileSync(pub("gs2/maps/nguyen-hue.json"), "utf8")) as NguyenHueMap & { frame: MapFrame & { schoolLocal: P2 } };
const index = JSON.parse(fs.readFileSync(pub("journey/tdn/index.json"), "utf8")) as TileIndex;
const tile = (k: string) => decodeTile(JSON.parse(fs.readFileSync(pub(`journey/tdn/${k}.json`), "utf8")) as RawTile, index.unit);
const toLocal = journeyToLocal(map.frame);

describe("THÀNH PHỐ GĐ3 – vùng xa R 10 km theo ô", () => {
  it("không lật gương: (đông, bắc, lên) → (x, z, y) của three.js giữ hệ tay phải (định thức +1)", () => {
    // ảnh của véc-tơ đông, bắc trong mặt phẳng cảnh (x, z); trục lên → +Y
    const o = toLocal([0, 0]);
    const e = toLocal([1, 0]);
    const n = toLocal([0, 1]);
    const [ex, ez] = [e[0] - o[0], e[1] - o[1]];
    const [nx, nz] = [n[0] - o[0], n[1] - o[1]];
    // det [[ex, nx, 0], [0, 0, 1], [ez, nz, 0]] = nx·ez − ex·nz
    expect(nx * ez - ex * nz).toBeCloseTo(1, 6);
  });

  it("đổi hệ toạ độ khớp bản đồ lõi (trường, một điểm đường Nguyễn Huệ) và nghịch đảo đúng", () => {
    const s = toLocal([0, 0]);
    expect(s[0]).toBeCloseTo(map.frame.schoolLocal[0], 1);
    expect(s[1]).toBeCloseTo(map.frame.schoolLocal[1], 1);
    const back = localToJourney(map.frame)(toLocal([1234.5, -678.9]));
    expect(back[0]).toBeCloseTo(1234.5, 6);
    expect(back[1]).toBeCloseTo(-678.9, 6);
    // cùng một con đường trong ô Hành trình và trong bản đồ lõi
    const road = map.roads.find((r) => r.name === "Nguyễn Huệ")!;
    let found = false;
    for (const [i, j] of index.tiles) {
      if (i * index.tile > CORE_BOX.x1 || (i + 1) * index.tile < CORE_BOX.x0 || j * index.tile > CORE_BOX.y1 || (j + 1) * index.tile < CORE_BOX.y0) continue;
      const r = tile(`${i}_${j}`).roads.find((x) => x.id === road.id);
      if (!r) continue;
      const p = toLocal(r.pts[0] as P2);
      expect(p[0]).toBeCloseTo(road.pts[0][0], 1);
      expect(p[1]).toBeCloseTo(road.pts[0][1], 1);
      found = true;
      break;
    }
    expect(found).toBe(true);
  });

  it("chọn ô theo vị trí: gần trước, bỏ ô nằm trọn trong lõi, LOD theo khoảng cách, có trễ khi đổi LOD và khi giải phóng", () => {
    const at: P2 = [2000, 1500];
    const p = planStream(index, at, STREAM_DESKTOP, new Map());
    expect(p.want.length).toBeGreaterThan(40);
    for (let k = 1; k < p.want.length; k++) expect(p.want[k].dist).toBeGreaterThanOrEqual(p.want[k - 1].dist);
    for (const w of p.want) {
      expect(w.dist).toBeLessThanOrEqual(STREAM_DESKTOP.load);
      expect(w.lod).toBe(w.dist <= STREAM_DESKTOP.near ? 0 : 1);
    }
    // ô trong lõi không được tải từ vị trí trường
    const atCore = planStream(index, [100, -400], STREAM_DESKTOP, new Map());
    expect(atCore.want.some((w) => w.key === "0_-1")).toBe(false);
    // trễ LOD: ô đang LOD 0 hơi quá ngưỡng near vẫn giữ 0
    const edge = p.want.find((w) => w.dist > STREAM_DESKTOP.near && w.dist < STREAM_DESKTOP.near + 200)!;
    const p2 = planStream(index, at, STREAM_DESKTOP, new Map([[edge.key, 0]]));
    expect(p2.want.find((w) => w.key === edge.key)!.lod).toBe(0);
    // giải phóng: ô ở xa 2 km vẫn giữ (≤ unload), ô xa 5 km bị bỏ
    const far = planStream(index, [-8000, 0], STREAM_DESKTOP, new Map<string, 0 | 1>([[p.want[0].key, 1]]));
    expect(far.drop).toContain(p.want[0].key);
  });

  it("ô Landmark 81 (5_4): toà biểu tượng tách riêng, nhà không chạm lõi, LOD 1 ít nhà hơn LOD 0", () => {
    const t = tile("5_4");
    const ids = new Set([622296615]);
    const p0 = planFarTile(t, toLocal, 0, 3.4, ids);
    const p1 = planFarTile(t, toLocal, 1, 3.4, ids);
    expect(p0.landmarks.map((l) => l.osmId)).toEqual([622296615]);
    expect(p1.buildings.length).toBeLessThan(p0.buildings.length);
    expect(p0.roads.length).toBeGreaterThanOrEqual(p1.roads.length);
    // Vinhomes Central Park giữ chiều cao OSM 175 m
    expect(p0.buildings.some((b) => Math.abs(b.height - 175) < 0.01 && !b.inferred)).toBe(true);
    // ô lõi: mọi nhà chạm khung lõi bị bỏ
    const pc = planFarTile(tile("0_-1"), toLocal, 0);
    const back = localToJourney(map.frame);
    for (const b of pc.buildings) expect(b.ring.some((q) => inCore(back(q)))).toBe(false);
  });

  it("hình học: tường quay ra ngoài, mái và đường quay lên", () => {
    const ring: P2[] = [
      [0, 0],
      [0, 10],
      [10, 10],
      [10, 0],
    ];
    const g = buildFarTileGeometry({
      buildings: [{ id: 1, ring, height: 12, inferred: false, color: "#ffffff" }],
      roads: [
        {
          pts: [
            [-20, -5],
            [30, -5],
          ],
          width: 7,
          major: true,
        },
      ],
      areas: [],
      landmarks: [],
    });
    const pos = g.buildings!.getAttribute("position");
    const nor = g.buildings!.getAttribute("normal");
    let walls = 0;
    for (let i = 0; i < pos.count; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(pos, i);
      const b = new THREE.Vector3().fromBufferAttribute(pos, i + 1);
      const c = new THREE.Vector3().fromBufferAttribute(pos, i + 2);
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      const stored = new THREE.Vector3().fromBufferAttribute(nor, i);
      expect(n.dot(stored)).toBeGreaterThan(0.99); // thứ tự đỉnh khớp pháp tuyến (mặt trước)
      if (Math.abs(n.y) < 0.1) {
        walls++;
        const mid = a.clone().add(b).add(c).divideScalar(3);
        expect(n.x * (mid.x - 5) + n.z * (mid.z - 5)).toBeGreaterThan(0); // hướng ra ngoài tâm nhà
      } else expect(n.y).toBeGreaterThan(0.99);
    }
    expect(walls).toBe(8);
    const gp = g.ground!.getAttribute("position");
    for (let i = 0; i < gp.count; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(gp, i);
      const b = new THREE.Vector3().fromBufferAttribute(gp, i + 1);
      const c = new THREE.Vector3().fromBufferAttribute(gp, i + 2);
      expect(b.sub(a).cross(c.sub(a)).y).toBeGreaterThan(0);
    }
  });
});
