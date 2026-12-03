/**
 * NHIỆM VỤ TỪ NHÀ – M1 (04/12/2026, chủ dự án chốt: nhà cách trường 0,5–2 km; ba nhiệm vụ đi học / đi mua đồ / giao đồ; lái
 * tự do trên đường thật; phố đi bộ Nguyễn Huệ là sảnh tập trung). Thuần TypeScript, tất định theo hạt giống – test missionPlan.test.ts.
 *
 * Dữ liệu: mạng đường + ô bản đồ 400 m của Hành trình đến trường (public/journey/tdn – © OpenStreetMap contributors, ODbL;
 * nhà bổ sung Overture Maps). Toạ độ ĐÔNG/BẮC (m) tính từ trường – hệ của @/journey/route.
 *  - Nhà: căn nhà ở ngẫu nhiên (không phải nhà thật của học sinh) gần một nút đường khu dân cư trong vành 0,5–2 km quanh cổng
 *    trường; học sinh xuất phát ngay trước cửa (pickHomeDoor của Hành trình).
 *  - Đi học: tới cổng trường TĐN (cổng đặt trên cạnh giáp đường Lý Tự Trọng – vị trí trên cạnh là minh họa).
 *  - Đi mua đồ: một cửa hàng / chợ / nhà thuốc CÓ THẬT trên OSM cách nhà 200–800 m, mua xong quay về nhà (2 chặng).
 *  - Giao đồ: nhà người nhận – một căn nhà ngẫu nhiên khác cách nhà 400–1500 m.
 * Tuyến: tìm đường theo cách đi (đi bộ không cần theo chiều đường; xe đạp / xe đạp điện / xe gắn máy đi đúng chiều đường một chiều).
 */
import type { Vec2 } from "@/game/logic/geometry";
import { Rng } from "@/game/logic/random";
import { findRoute, nearestNode, pickHome, routeBetween, type RoadGraph, type Route, type RouteMode } from "@/journey/route";
import { pickHomeDoor, type HomeWorld } from "@/journey/home";
import type { OsmBuilding, OsmNode, OsmRoad } from "@/journey/osm";

export type MissionKind = "school" | "shop" | "delivery";

export const MISSIONS: readonly { kind: MissionKind; name: string; note: string }[] = [
  { kind: "school", name: "Đi học", note: "Từ nhà tới cổng trường Trần Đại Nghĩa" },
  { kind: "shop", name: "Đi mua đồ", note: "Từ nhà tới cửa hàng gần nhà rồi về" },
  { kind: "delivery", name: "Giao đồ", note: "Mang gói đồ tới nhà người nhận" },
];

/** Khoảng cách nhà – cổng trường (đường chim bay, m) – chủ dự án chốt 0,5–2 km. */
export const HOME_RANGE: [number, number] = [500, 2000];
export const SHOP_RANGE: [number, number] = [200, 800];
export const DELIVERY_RANGE: [number, number] = [400, 1500];
/** Tới điểm đến khi cách ≤ (m). */
export const ARRIVE_RADIUS = 9;

export type TravelOption = "walk" | "bike" | "ebike" | "moto";
export const routeModeOf = (o: TravelOption): RouteMode => (o === "walk" ? "walk" : o === "moto" ? "drive" : "bike");

export interface Place extends Vec2 {
  name: string;
  /** hướng mặt (rad, hệ đông/bắc: atan2(bắc, đông)) – chỗ đứng trước cửa nhìn ra đường */
  h?: number;
}

export interface MissionLeg {
  from: Place;
  to: Place;
  route: Route;
}

export interface MissionPlan {
  kind: MissionKind;
  seed: number;
  mode: RouteMode;
  home: Place;
  dest: Place;
  /** đi học / giao đồ: 1 chặng; đi mua đồ: tới cửa hàng rồi về nhà (2 chặng) */
  legs: MissionLeg[];
}

/** Dữ liệu ô quanh nhà (đông/bắc từ trường) – để chọn cửa nhà, cửa hàng. */
export interface AreaData {
  buildings: readonly OsmBuilding[];
  roads: readonly OsmRoad[];
  nodes: readonly OsmNode[];
}

const SHOP_NAMES: Record<string, string> = {
  convenience: "Cửa hàng tiện lợi",
  supermarket: "Siêu thị",
  bakery: "Tiệm bánh",
  books: "Nhà sách",
  stationery: "Văn phòng phẩm",
  clothes: "Cửa hàng quần áo",
  mobile_phone: "Cửa hàng điện thoại",
  electronics: "Cửa hàng điện máy",
  bicycle: "Cửa hàng xe đạp",
  pharmacy: "Nhà thuốc",
  marketplace: "Chợ",
  cafe: "Quán cà phê",
  fast_food: "Quán ăn nhanh",
  restaurant: "Quán ăn",
};
const SHOP_AMENITIES = new Set(["pharmacy", "marketplace", "cafe", "fast_food", "restaurant"]);

const centroid = (pts: readonly (readonly [number, number])[]): Vec2 => {
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p[0];
    y += p[1];
  }
  return { x: x / pts.length, y: y / pts.length };
};

/** Cửa hàng / chợ / nhà thuốc có thật trên OSM (nhà có thẻ shop / amenity phù hợp, nút marketplace). */
export function shopsIn(area: AreaData): Place[] {
  const out: Place[] = [];
  for (const b of area.buildings) {
    if (b.pts.length < 3) continue;
    const kind = b.shop ?? (b.amenity && SHOP_AMENITIES.has(b.amenity) ? b.amenity : undefined);
    if (!kind) continue;
    const label = SHOP_NAMES[kind] ?? "Cửa hàng";
    out.push({ ...centroid(b.pts), name: b.name ? `${label} ${b.name}` : label });
  }
  for (const n of area.nodes) if (n.kind === "marketplace") out.push({ x: n.p[0], y: n.p[1], name: n.name ? `Chợ ${n.name}` : "Chợ" });
  return out;
}

const inPoly = (p: Vec2, pts: readonly (readonly [number, number])[]) => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
const distSeg = (p: Vec2, a: readonly [number, number], b: readonly [number, number]) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / L2));
  return Math.hypot(a[0] + dx * t - p.x, a[1] + dy * t - p.y);
};
const ROAD_HALF: Record<string, number> = {
  trunk: 7,
  primary: 6,
  secondary: 5,
  tertiary: 4.5,
  residential: 3,
  unclassified: 3,
  service: 2.2,
  living_street: 2.5,
};

/** Thế giới tối thiểu cho pickHomeDoor: nhà chặn, lòng đường theo bề rộng ước lượng theo loại đường (minh họa). */
export function homeWorldOf(area: AreaData): HomeWorld {
  return {
    buildings: area.buildings as OsmBuilding[],
    blocked: (p) => area.buildings.some((b) => b.pts.length > 2 && inPoly(p, b.pts)),
    onRoad: (p) =>
      area.roads.some((r) => {
        const half = ROAD_HALF[r.highway ?? ""];
        if (!half) return false;
        for (let i = 1; i < r.pts.length; i++) if (distSeg(p, r.pts[i - 1], r.pts[i]) <= half) return true;
        return false;
      }),
  };
}

const nodeAt = (g: RoadGraph, n: number): Vec2 => ({ x: g.xs[n], y: g.ys[n] });

/**
 * Lập nhiệm vụ. `areaAt(p, r)` trả (bất đồng bộ) dữ liệu ô quanh p (đông/bắc) bán kính r – chỉ tải các ô cần (TileStore
 * của Hành trình). Trả null nếu không tìm được nhà / điểm đến hợp lệ với hạt giống này (gọi lại với hạt giống khác).
 */
export async function planMission(
  g: RoadGraph,
  gate: Vec2,
  kind: MissionKind,
  option: TravelOption,
  seed: number,
  regionRadius: number,
  areaAt: (p: Vec2, r: number) => Promise<AreaData>,
): Promise<MissionPlan | null> {
  const mode = routeModeOf(option);
  const rng = new Rng(seed ^ 0x9e3779b9);
  const picked = pickHome(g, gate, mode, seed, regionRadius, HOME_RANGE);
  if (!picked) return null;
  const node = nodeAt(g, picked.home);
  const area = await areaAt(node, 260);
  const door = pickHomeDoor(homeWorldOf(area), node);
  const home: Place = door ? { x: door.at.x, y: door.at.y, h: door.at.h, name: "Nhà em" } : { ...node, name: "Nhà em" };
  const leg = (from: Place, to: Place): MissionLeg | null => {
    const route = routeBetween(g, from, to, mode);
    return route ? { from, to, route } : null;
  };
  if (kind === "school") {
    const dest: Place = { ...gate, name: "Cổng trường THPT chuyên Trần Đại Nghĩa" };
    const l = leg(home, dest);
    return l ? { kind, seed, mode, home, dest, legs: [l] } : null;
  }
  if (kind === "shop") {
    const shops = shopsIn(await areaAt(home, SHOP_RANGE[1] + 100)).filter((s) => {
      const d = Math.hypot(s.x - home.x, s.y - home.y);
      return d >= SHOP_RANGE[0] && d <= SHOP_RANGE[1];
    });
    for (let tries = 0; tries < 8 && shops.length; tries++) {
      const shop = shops[rng.int(shops.length)];
      const a = leg(home, shop);
      const b = a && leg(shop, home);
      if (a && b) return { kind, seed, mode, home, dest: shop, legs: [a, b] };
    }
    return null;
  }
  // giao đồ: nhà người nhận – một căn nhà khác cách nhà 400–1500 m
  const other = pickHome(g, home, mode, seed + 7919, regionRadius, DELIVERY_RANGE);
  if (!other) return null;
  const otherNode = nodeAt(g, other.home);
  const otherDoor = pickHomeDoor(homeWorldOf(await areaAt(otherNode, 260)), otherNode);
  const dest: Place = otherDoor
    ? { x: otherDoor.at.x, y: otherDoor.at.y, h: otherDoor.at.h, name: "Nhà người nhận" }
    : { ...otherNode, name: "Nhà người nhận" };
  const l = leg(home, dest);
  return l ? { kind, seed, mode, home, dest, legs: [l] } : null;
}

/** Có đường đi giữa hai nút (kiểm tra nhanh trong test). */
export function connected(g: RoadGraph, a: Vec2, b: Vec2, mode: RouteMode): boolean {
  return !!findRoute(g, nearestNode(g, a), nearestNode(g, b), mode);
}
