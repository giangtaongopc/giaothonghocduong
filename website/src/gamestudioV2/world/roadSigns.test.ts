import { describe, expect, it } from "vitest";
import { QCVN41 } from "@/signs/qcvn41";
import map from "../../../public/gs2/maps/nguyen-hue.json";
import { RIDE, ROAD_HALF_WIDTH, WEST_ROAD_CENTER, xFromU } from "./slice";
import { V2_ROAD_SIGNS, signAheadOf } from "./roadSigns";

type Road = { id: number; oneway?: string; pts: [number, number][] };
type Node = { id: number; kind: string; pts: [number, number][] };
const roads = (map as unknown as { roads: Road[] }).roads;
const nodes = (map as unknown as { nodes: Node[] }).nodes;

describe("biển báo QCVN 41 trên đoạn chơi Nguyễn Huệ", () => {
  it("mọi biển có trong danh mục QCVN 41:2024 của web; tối đa 3 biển / cột; có ghi căn cứ", () => {
    for (const s of V2_ROAD_SIGNS) {
      expect(s.codes.length).toBeGreaterThan(0);
      expect(s.codes.length).toBeLessThanOrEqual(3);
      for (const c of s.codes) expect(Object.hasOwn(QCVN41, c), c).toBe(true);
      expect(s.basis.length).toBeGreaterThan(10);
    }
  });

  it("biển trên làn phía Tây: bên phải chiều đi (−Z), ngoài mặt đường 0,5–1,7 m, quay mặt đón xe", () => {
    for (const s of V2_ROAD_SIGNS.filter((x) => x.id.startsWith("west"))) {
      const fromEdge = Math.abs(s.x - WEST_ROAD_CENTER) - ROAD_HALF_WIDTH;
      expect(fromEdge, s.id).toBeGreaterThanOrEqual(0.5);
      expect(fromEdge, s.id).toBeLessThanOrEqual(1.7);
      expect(Math.cos(s.rotY), s.id).toBeCloseTo(1, 6);
    }
  });

  it("căn cứ dữ liệu OSM: đoạn một chiều + các lối qua đường có thật", () => {
    expect(roads.find((r) => r.id === 341504312)?.oneway).toBe("yes");
    for (const id of [7500135744, 6534620924])
      expect(
        nodes.some((n) => n.id === id && n.kind === "crossing"),
        String(id),
      ).toBe(true);
  });

  it("chạy xe trên làn thì gặp biển báo trước lối qua đường rồi biển vị trí lối qua đường", () => {
    const x = xFromU(RIDE.start.u);
    const seen: string[] = [];
    for (let z = RIDE.start.z; z > RIDE.destination.z; z -= 1) {
      const s = signAheadOf({ x, z, heading: Math.PI });
      if (s && seen[seen.length - 1] !== s.id) seen.push(s.id);
    }
    expect(seen).toEqual(["west-oneway", "west-crossing-ahead-116", "west-crossing-116"]);
  });

  it("đi theo chiều ngược lại (thấy mặt sau biển) thì không hiện thẻ", () => {
    const x = xFromU(RIDE.start.u);
    expect(signAheadOf({ x, z: 140, heading: 0 })).toBeNull();
  });
});
