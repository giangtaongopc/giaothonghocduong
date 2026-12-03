/**
 * THÀNH PHỐ GĐ3 – mở rộng bán kính 10 km quanh trường Trần Đại Nghĩa (thuần TypeScript, tất định).
 *
 * Nguồn: ô bản đồ 400 m của Hành trình đến trường (public/journey/tdn, © OpenStreetMap contributors – ODbL; nhà bổ sung
 * Overture Maps) – toạ độ đông/bắc tính từ trường. Vùng lõi Nguyễn Huệ → TĐN (public/gs2/maps/nguyen-hue.json) đã dựng chi tiết
 * nên vùng xa bỏ mọi đối tượng chạm khung lõi (CORE_BOX, cùng khung với scripts/gamestudioV2/extract_nguyen_hue.mjs).
 *
 * Mô-đun này: đổi hệ toạ độ, chọn ô cần tải/giải phóng theo vị trí camera (có trễ để không tải đi tải lại), và lập kế hoạch
 * dựng một ô theo mức chi tiết (LOD 0 gần: đủ nhà + mọi đường; LOD 1 xa: bỏ nhà nhỏ thấp, bỏ hẻm). Lớp vẽ: FarCityLayer.tsx.
 */
import type { Tile, TileIndex } from "@/journey/tiles";
import { WALL_PALETTE } from "./buildingLibrary";
import { buildingHeight, polygonArea, roadWidth, type MapBuilding, type P2 } from "../world/mapData";

export interface MapFrame {
  originFromSchool: P2;
  axisEastNorth: P2;
}

/** Khung dữ liệu lõi (toạ độ đông/bắc từ trường) – trùng BOX của extract_nguyen_hue.mjs v2. */
export const CORE_BOX = { x0: -260, x1: 520, y0: -820, y1: 150 };
export const inCore = ([x, y]: P2) => x >= CORE_BOX.x0 && x <= CORE_BOX.x1 && y >= CORE_BOX.y0 && y <= CORE_BOX.y1;

/** trục lưu 5 chữ số thập phân – chuẩn hoá lại để phép đổi trực giao (sai số còn ~1e-5 × khoảng cách) */
const unit = ([x, y]: P2): P2 => {
  const L = Math.hypot(x, y) || 1;
  return [x / L, y / L];
};

/** Đông/bắc (từ trường) → toạ độ cảnh (x TRÁI khi nhìn về UBND – hệ tay phải three.js, z về UBND; cùng khung extract v3). */
export function journeyToLocal(f: MapFrame): (p: P2) => P2 {
  const [cx, cy] = f.originFromSchool;
  const [dx, dy] = unit(f.axisEastNorth);
  return ([x, y]) => {
    const ex = x - cx;
    const ny = y - cy;
    return [ny * dx - ex * dy, ex * dx + ny * dy];
  };
}

/** Toạ độ cảnh → đông/bắc (nghịch đảo của journeyToLocal). */
export function localToJourney(f: MapFrame): (p: P2) => P2 {
  const [cx, cy] = f.originFromSchool;
  const [dx, dy] = unit(f.axisEastNorth);
  return ([lx, lz]) => [cx - lx * dy + lz * dx, cy + lx * dx + lz * dy];
}

export interface StreamConfig {
  /** bán kính tải (m) */
  load: number;
  /** bán kính giải phóng (m) – lớn hơn load để không tải lại khi camera nhích qua lại */
  unload: number;
  /** ô có góc gần nhất trong khoảng này → LOD 0 (chi tiết) */
  near: number;
}
export const STREAM_DESKTOP: StreamConfig = { load: 1800, unload: 2300, near: 850 };
export const STREAM_PHONE: StreamConfig = { load: 1100, unload: 1450, near: 600 };

/** Khoảng cách từ điểm tới ô (0 nếu nằm trong ô). */
export function tileDistance(T: number, i: number, j: number, p: P2): number {
  const nx = Math.max(i * T, Math.min(p[0], (i + 1) * T));
  const ny = Math.max(j * T, Math.min(p[1], (j + 1) * T));
  return Math.hypot(nx - p[0], ny - p[1]);
}

const coreTile = (T: number, i: number, j: number) => i * T >= CORE_BOX.x0 && (i + 1) * T <= CORE_BOX.x1 && j * T >= CORE_BOX.y0 && (j + 1) * T <= CORE_BOX.y1;

export interface StreamPlan {
  /** ô cần có, gần trước: key → LOD mong muốn */
  want: { key: string; lod: 0 | 1; dist: number }[];
  /** ô đang có nhưng đã ra ngoài bán kính giải phóng */
  drop: string[];
}

/**
 * Chọn ô theo vị trí (đông/bắc). `loaded`: ô đang dựng (key → LOD hiện tại). Ô đã có giữ nguyên LOD nếu còn trong vùng trễ
 * (đổi 0 → 1 chỉ khi ra xa hơn near + 250 m) để không dựng lại liên tục.
 */
export function planStream(index: Pick<TileIndex, "tile" | "tiles">, at: P2, cfg: StreamConfig, loaded: ReadonlyMap<string, 0 | 1>): StreamPlan {
  const T = index.tile;
  const want: StreamPlan["want"] = [];
  const keep = new Set<string>();
  for (const [i, j] of index.tiles) {
    if (coreTile(T, i, j)) continue; // nằm trọn trong lõi – lõi đã vẽ chi tiết
    const d = tileDistance(T, i, j, at);
    const key = `${i}_${j}`;
    const cur = loaded.get(key);
    if (d <= cfg.load) {
      let lod: 0 | 1 = d <= cfg.near ? 0 : 1;
      if (cur !== undefined && cur !== lod) {
        // vùng trễ quanh ngưỡng near
        if (cur === 0 && d <= cfg.near + 250) lod = 0;
        if (cur === 1 && d > cfg.near - 150) lod = 1;
      }
      want.push({ key, lod, dist: d });
      keep.add(key);
    } else if (cur !== undefined && d <= cfg.unload) keep.add(key);
  }
  want.sort((a, b) => a.dist - b.dist);
  const drop = [...loaded.keys()].filter((k) => !keep.has(k));
  return { want, drop };
}

/* ---------------------------------------------------------------------------------- kế hoạch dựng một ô */

export interface FarBuilding {
  id: number;
  /** vòng mặt bằng (toạ độ cảnh, không lặp điểm đầu) */
  ring: P2[];
  height: number;
  inferred: boolean;
  color: string;
}
export interface FarRoad {
  pts: P2[];
  width: number;
  major: boolean;
}
export interface FarArea {
  id: number;
  kind: "park" | "water";
  ring: P2[];
  holes: P2[][];
}
export interface FarTilePlan {
  buildings: FarBuilding[];
  roads: FarRoad[];
  areas: FarArea[];
  /** mặt bằng OSM của toà biểu tượng có mô hình riêng (Landmark 81) */
  landmarks: { osmId: number; ring: P2[] }[];
}

const MAJOR = new Set([
  "motorway",
  "trunk",
  "primary",
  "secondary",
  "tertiary",
  "motorway_link",
  "trunk_link",
  "primary_link",
  "secondary_link",
  "tertiary_link",
]);
const MINOR = new Set(["residential", "unclassified", "living_street", "service", "road"]);
const PARK = new Set(["park", "grass", "garden", "recreation_ground", "forest", "wood", "farmland", "meadow", "cemetery", "golf_course", "pitch"]);
const WATER = new Set(["water", "river", "riverbank", "reservoir", "basin", "wetland"]);

function hash(n: number): number {
  let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

const openRing = (pts: P2[]): P2[] => (pts.length > 1 && pts[0][0] === pts[pts.length - 1][0] && pts[0][1] === pts[pts.length - 1][1] ? pts.slice(0, -1) : pts);

/** Ngưỡng bỏ nhà ở LOD 1 (xa): nhỏ hơn diện tích này VÀ thấp hơn độ cao này thì bỏ. */
export const FAR_MIN_AREA = 150;
export const FAR_MIN_HEIGHT = 14;
/** Ngưỡng bỏ vùng cây/nước nhỏ ở mọi LOD (m²). */
export const AREA_MIN = 1500;

export function planFarTile(tile: Tile, toLocal: (p: P2) => P2, lod: 0 | 1, levelH = 3.4, landmarkIds: ReadonlySet<number> = new Set()): FarTilePlan {
  const out: FarTilePlan = { buildings: [], roads: [], areas: [], landmarks: [] };
  const conv = (pts: readonly P2[]) => openRing(pts.map((p) => toLocal(p as P2)));
  for (const b of tile.buildings) {
    if (b.pts.length < 4 || b.pts.some((p) => inCore(p as P2))) continue;
    if (landmarkIds.has(b.id)) {
      out.landmarks.push({ osmId: b.id, ring: conv(b.pts as P2[]) });
      continue;
    }
    const area = polygonArea(b.pts as P2[]);
    if (area < 12) continue;
    const { h, inferred } = buildingHeight(b as unknown as MapBuilding, levelH);
    if (lod === 1 && area < FAR_MIN_AREA && h < FAR_MIN_HEIGHT) continue;
    const ring = conv(b.pts as P2[]);
    if (ring.length < 3) continue;
    out.buildings.push({ id: b.id, ring, height: h, inferred, color: WALL_PALETTE[hash(b.id) % WALL_PALETTE.length] });
  }
  for (const r of tile.roads) {
    const hw = r.highway ?? "";
    const major = MAJOR.has(hw);
    if (!major && !(lod === 0 && MINOR.has(hw)) && !(lod === 1 && hw === "residential")) continue;
    if (r.pts.length < 2 || r.pts.some((p) => inCore(p as P2))) continue;
    out.roads.push({ pts: r.pts.map((p) => toLocal(p as P2)), width: roadWidth(r as never), major });
  }
  for (const a of tile.areas) {
    const k = String(a.kind ?? "");
    const kind = PARK.has(k) ? "park" : WATER.has(k) ? "water" : null;
    if (!kind || a.pts.length < 4) continue;
    if (polygonArea(a.pts as P2[]) < AREA_MIN) continue;
    out.areas.push({ id: a.id, kind, ring: conv(a.pts as P2[]), holes: (a.holes ?? []).map((h) => conv(h as P2[])) });
  }
  return out;
}
