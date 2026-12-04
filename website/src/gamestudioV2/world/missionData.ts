/**
 * Nạp dữ liệu cho nhiệm vụ từ nhà (trình duyệt, chỉ khi bắt đầu nhiệm vụ – không làm chậm phần mở đầu):
 *  - mạng đường graph.json (~2 MB, tải một lần, giữ trong bộ nhớ);
 *  - ô bản đồ 400 m theo nhu cầu (TileStore của Hành trình có bộ nhớ đệm);
 *  - khung toạ độ + cổng trường TĐN từ bản đồ lõi Nguyễn Huệ (dùng chung với cảnh).
 */
import type { Vec2 } from "@/game/logic/geometry";
import { decodeGraph, type RawGraph, type RoadGraph } from "@/journey/route";
import { TileStore, tilesAround } from "@/journey/tiles";
import { fetchNguyenHueJson } from "../intro/sharedData";
import { schoolLayout } from "../city/landmarks";
import { localToJourney, type MapFrame } from "../city/farCity";
import type { NguyenHueMap } from "./mapData";
import type { AreaData } from "./missionPlan";
import { StreetModel } from "./missionStreet";

const BASE = "/journey/tdn";

export interface MissionData {
  graph: RoadGraph;
  store: TileStore;
  frame: MapFrame;
  /** cổng trường (đông/bắc từ trường) */
  gate: Vec2;
  regionRadius: number;
  areaAt: (p: Vec2, r: number) => Promise<AreaData>;
}

let cached: Promise<MissionData> | null = null;

export function loadMissionData(): Promise<MissionData> {
  cached ??= (async () => {
    const [raw, store, map] = await Promise.all([
      fetch(`${BASE}/graph.json`).then((r) => {
        if (!r.ok) throw new Error(`Không tải được mạng đường (${r.status})`);
        return r.json() as Promise<RawGraph>;
      }),
      TileStore.open(BASE),
      fetchNguyenHueJson() as Promise<NguyenHueMap & { frame: MapFrame }>,
    ]);
    const graph = decodeGraph(raw);
    // dựng sẵn chỉ mục đoạn đường (lưới 40 m) trong lúc hiện "Đang tìm nhà…" – không khựng khi bắt đầu chạy
    new StreetModel(graph);
    const s = schoolLayout(map);
    const [gx, gy] = s ? localToJourney(map.frame)([s.gate.x, s.gate.z]) : [0, 0];
    const areaAt = async (p: Vec2, r: number): Promise<AreaData> => {
      const tiles = await Promise.all(tilesAround(store.index, p.x, p.y, r).map((k) => store.get(k)));
      return { buildings: tiles.flatMap((t) => t.buildings), roads: tiles.flatMap((t) => t.roads), nodes: tiles.flatMap((t) => t.nodes) };
    };
    return { graph, store, frame: map.frame, gate: { x: gx, y: gy }, regionRadius: (store.index as { radius?: number }).radius ?? 10000, areaAt };
  })();
  cached.catch(() => (cached = null));
  return cached;
}
