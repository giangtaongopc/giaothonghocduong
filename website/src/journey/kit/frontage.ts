// "Bộ đồ họa phố Việt" – phần dữ liệu (thuần TypeScript, có hạt giống): từ đường viền nhà OSM sinh dãy nhà ống mặt
// phố (mỗi căn 4–5,5 m, 2–6 tầng, màu, cửa hàng, ban công), nhà lớn (văn phòng, trường…), cột đèn chiếu sáng (hoặc cột
// điện + dây ở bản đồ có lưới điện nổi), băng rôn. Không đặt xe dựng trên vỉa hè (người dùng bỏ 28/11/2026). Mọi thông số là GIẢ ĐỊNH để dựng cảnh (OSM không có chiều cao, mặt tiền).

import type { Vec2 } from "@/game/logic/geometry";
import { Rng } from "@/game/logic/random";
import { dist, insidePolygon, pointAt, polylineLength, projectPolyline } from "../geom";
import type { OsmData } from "../osm";
import type { RoadNet } from "../roadnet";
import { LANDMARK_OVERRIDES } from "./overrides";

export const FLOOR_H = 3.4;
/** Biển hiệu cửa hàng (tên chung – không dùng thương hiệu thật). */
export const SHOP_SIGNS = ["PHỞ", "CÀ PHÊ", "TẠP HÓA", "BÁNH MÌ", "NHÀ THUỐC", "SỬA XE", "VĂN PHÒNG PHẨM", "TIỆM TÓC", "CƠM TẤM", "ĐIỆN THOẠI"] as const;
export const FACADE_COLORS = ["#F2C14E", "#F4D58D", "#EBC77A", "#F3E6C9", "#CFE5D3", "#F5C2A0", "#BBD7EE", "#F0D9A8", "#E8B4B8", "#FFFFFF"];
export const SHUTTER_COLORS = ["#2F7D5B", "#3E6C8F", "#7A4E2D", "#2F5F4A", "#5B7F2A"];
export const AWNING_COLORS = ["#C8102E", "#1F6FB2", "#2E8B57", "#E07A1F", "#7A3E9D", "#D4A017"];
export const BIG_COLORS = ["#D9D4CA", "#C9D3DA", "#E4DCCD", "#BFC8C2", "#D8CBB8"];

export interface Lot {
  /** Tâm cạnh mặt tiền (trên đường viền nhà). */
  x: number;
  y: number;
  /** Hướng pháp tuyến mặt tiền nhìn ra đường (rad). */
  n: number;
  width: number;
  depth: number;
  floors: number;
  color: number;
  shutter: number;
  /** Chỉ số biển hiệu (−1: nhà ở, không mở cửa hàng). */
  shop: number;
  awning: number;
  /** Các tầng có ban công (bit). */
  balconies: number;
  /** Có bồn nước inox trên mái. */
  tank: boolean;
  /** Cục nóng máy lạnh ở tầng nào (−1: không). */
  ac: number;
}

export type WallMaterial = "glass" | "stone" | "plaster";

export interface BigBuilding {
  pts: Vec2[];
  /** Độ cao đỉnh và đáy khối (m) – đáy > 0 cho khối 3D nằm trên phần đế (building:part). */
  h: number;
  minH: number;
  /** Màu tường: theo building:colour của OSM nếu có, không thì bảng màu minh hoạ. Chuỗi màu CSS. */
  color: string;
  /** Vật liệu: theo building:material của OSM (kính / đá); không ghi → tường trát có cửa sổ (minh hoạ). */
  material: WallMaterial;
  /** Màu mặt mái (sân thượng bê tông / roof:colour) – không ghi thì cùng màu tường. */
  roof?: string;
}

/** Đồ trên sân thượng nhà mái bằng kiểu nhà phố TP.HCM (minh họa): tum cầu thang, bồn nước inox. */
export interface Rooftop {
  x: number;
  y: number;
  /** Hướng cạnh dài của nhà (rad). */
  a: number;
  /** Độ cao mặt sân thượng (m). */
  z: number;
  kind: "tum" | "tank";
  color: string;
}

/** Mái dốc – CHỈ khi dữ liệu ghi roof:shape (gabled / hipped / pyramidal…): khung chữ nhật xoay theo nhà. */
export interface PitchedRoof {
  cx: number;
  cy: number;
  a: number;
  len: number;
  wid: number;
  /** Độ cao chân mái. */
  z: number;
  shape: "gabled" | "hipped" | "pyramidal";
  color: string;
}

/** Mặt tiền tòa nhà thương mại ốp đá / kính: trụ đá chia ô, mỗi ô có kính trưng bày tầng trệt và hộp kính tầng trên. */
export interface PodiumBay {
  x: number;
  y: number;
  /** Pháp tuyến mặt tiền nhìn ra ngoài (rad). */
  n: number;
  width: number;
  /** Độ cao phần đế (m). */
  h: number;
  color: string;
}

export interface PodiumPillar {
  x: number;
  y: number;
  n: number;
  h: number;
  color: string;
}

/** Lối vào chính (vị trí cửa theo OSM entrance=*): mái che, bậc tam cấp, cửa kính, chậu cây. */
export interface EntranceSpot {
  x: number;
  y: number;
  n: number;
  width: number;
  signs: string[];
  color: string;
}

/** Dốc xuống hầm xe (bổ sung từ người dùng – xem overrides.ts): trục a → b đi xuống, sâu dần tới depth ở b. */
export interface Ramp {
  a: Vec2;
  b: Vec2;
  width: number;
  depth: number;
  /** Phía tòa nhà (pháp tuyến hướng VÀO tòa nhà, rad) – miệng hầm ở cuối dốc quay vào tòa nhà. */
  inward: number;
  color: string;
}

/** Nhãn tên công trình (tên lấy từ OSM) để học sinh nhận ra chỗ quen. */
export interface Landmark {
  x: number;
  y: number;
  z: number;
  name: string;
}

export interface Pole {
  x: number;
  y: number;
  /** Hướng ra lòng đường (để gắn cần đèn). */
  toRoad: number;
  lamp: boolean;
}

export interface Wire {
  a: { x: number; y: number; z: number };
  b: { x: number; y: number; z: number };
  sag: number;
}

export interface Banner {
  a: Vec2;
  b: Vec2;
  text: string;
}

export interface StreetKit {
  lots: Lot[];
  /** Khối nhà phía sau dãy mặt tiền (đường viền OSM, thấp hơn mặt tiền). */
  backs: BigBuilding[];
  bigs: BigBuilding[];
  /**
   * "underground": lưới điện đã ngầm hoá (trung tâm thành phố, vd. Quận 1) – chỉ có cột đèn chiếu sáng đứng riêng, không dây;
   * "overhead": cột điện + dây điện nổi (bản đồ nông thôn / miền núi, hoặc nơi OSM có ghi đường dây).
   */
  power: "underground" | "overhead";
  /** Cột đèn chiếu sáng (underground) hoặc cột điện (overhead). Vị trí là ƯỚC LƯỢNG ~30 m một cột – OSM gần như không ghi. */
  poles: Pole[];
  wires: Wire[];
  banners: Banner[];
  landmarks: Landmark[];
  bays: PodiumBay[];
  pillars: PodiumPillar[];
  entrances: EntranceSpot[];
  ramps: Ramp[];
  rooftops: Rooftop[];
  pitched: PitchedRoof[];
}

/** Màu sân thượng bê tông (minh họa) và mái ngói. */
const ROOF_CONCRETE = ["#CBC6BC", "#D6D0C4", "#BFBAB0", "#C9C1B2", "#D2CEC6"];
const ROOF_TILE = "#B5543C";
const CSS_ROOF: Record<string, string> = { orange: "#D9783F", brown: "#8A5A3C", red: "#B5543C", grey: "#9A9A9A", gray: "#9A9A9A", blue: "#4F6D8C" };

/**
 * Số tầng GIẢ ĐỊNH theo diện tích nền khi dữ liệu không ghi chiều cao / số tầng (gần như mọi nhà ở TP.HCM trong OSM / Overture):
 * nhà rất nhỏ 1–2 tầng, nhà phố 2–5, nhà lớn 3–7, khối rất lớn 4–9. Không phải số đo.
 */
function guessFloors(A: number, rng: Rng): number {
  if (A < 35) return 1 + rng.int(2);
  if (A < 130)
    return rng.weighted([
      [2, 2],
      [3, 3.5],
      [4, 3],
      [5, 1.5],
    ] as const);
  if (A < 450) return 3 + rng.int(5);
  return 4 + rng.int(6);
}

/** Khung chữ nhật nhỏ nhất bao đa giác (thử theo hướng từng cạnh): tâm, hướng cạnh dài, dài, rộng. */
function orientedBox(poly: readonly Vec2[]) {
  let best = { area: Infinity, cx: 0, cy: 0, a: 0, len: 0, wid: 0 };
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i];
    const q = poly[(i + 1) % poly.length];
    const ang = Math.atan2(q.y - p.y, q.x - p.x);
    const c = Math.cos(ang);
    const sn = Math.sin(ang);
    let u0 = Infinity;
    let u1 = -Infinity;
    let v0 = Infinity;
    let v1 = -Infinity;
    for (const r of poly) {
      const u = r.x * c + r.y * sn;
      const v = -r.x * sn + r.y * c;
      u0 = Math.min(u0, u);
      u1 = Math.max(u1, u);
      v0 = Math.min(v0, v);
      v1 = Math.max(v1, v);
    }
    const area = (u1 - u0) * (v1 - v0);
    if (area < best.area) {
      const um = (u0 + u1) / 2;
      const vm = (v0 + v1) / 2;
      const long = u1 - u0 >= v1 - v0;
      best = {
        area,
        cx: um * c - vm * sn,
        cy: um * sn + vm * c,
        a: long ? ang : ang + Math.PI / 2,
        len: Math.max(u1 - u0, v1 - v0),
        wid: Math.min(u1 - u0, v1 - v0),
      };
    }
  }
  return best;
}

const BIG_TAGS = new Set([
  "office",
  "commercial",
  "school",
  "church",
  "cathedral",
  "government",
  "hotel",
  "hospital",
  "public",
  "civic",
  "university",
  "apartments",
  "retail",
  "train_station",
]);

function materialOf(m?: string): WallMaterial {
  if (m === "glass") return "glass";
  if (m && ["granite", "stone", "marble", "sandstone", "limestone"].includes(m)) return "stone";
  return "plaster";
}

function centroid(poly: readonly Vec2[]): Vec2 {
  return { x: poly.reduce((s, p) => s + p.x, 0) / poly.length, y: poly.reduce((s, p) => s + p.y, 0) / poly.length };
}

function area(poly: readonly Vec2[]): number {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    s += a.x * b.y - b.x * a.y;
  }
  return s / 2;
}

/** Lưới tìm đường gần (m): cạnh ô, và khoảng tìm tối đa tính từ mép đường (nơi dùng chỉ cần ≤ 16 m). */
const NEAR_CELL = 24;
const NEAR_MAX = 20;

/** Khung bao [x0, y0, x1, y1] của các điểm, nới thêm m mét. */
function bbox(pts: readonly Vec2[], m: number): number[] {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of pts) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  return [x0 - m, y0 - m, x1 + m, y1 + m];
}

export interface KitOptions {
  seed?: number;
  /** Mặc định "underground" (bản đồ thành phố trung tâm – OSM không có cột / đường dây điện nổi quanh trường). */
  power?: "underground" | "overhead";
}

export function buildStreetKit(data: OsmData, rn: RoadNet, opts: KitOptions = {}): StreetKit {
  const rng = new Rng(opts.seed ?? 11);
  const power = opts.power ?? "underground";
  const kit: StreetKit = {
    lots: [],
    backs: [],
    bigs: [],
    power,
    poles: [],
    wires: [],
    banners: [],
    landmarks: [],
    bays: [],
    pillars: [],
    entrances: [],
    ramps: [],
    rooftops: [],
    pitched: [],
  };
  const roads = [
    ...rn.edges.map((e) => ({ pts: e.pts, half: Math.max(e.left, e.right), main: true })),
    ...rn.alleys.map((a) => ({ pts: a.pts, half: a.width / 2, main: false })),
  ];
  // Lưới ô NEAR_CELL m chứa từng đoạn thẳng của tim đường: mỗi lần hỏi chỉ xét các đoạn ở gần (trước đây xét mọi con
  // đường cho mỗi cạnh nhà → khu nhiều nhà dựng mất gần 1 giây, khựng khi đổi đoạn bản đồ).
  const segGrid = new Map<string, number[]>();
  const segs: { ax: number; ay: number; bx: number; by: number; half: number; main: boolean }[] = [];
  const cellOf = (x: number, y: number) => `${Math.floor(x / NEAR_CELL)},${Math.floor(y / NEAR_CELL)}`;
  for (const r of roads)
    for (let i = 1; i < r.pts.length; i++) {
      const a = r.pts[i - 1];
      const b = r.pts[i];
      const k = segs.push({ ax: a.x, ay: a.y, bx: b.x, by: b.y, half: r.half, main: r.main }) - 1;
      const m = r.half + NEAR_MAX;
      for (let cx = Math.floor((Math.min(a.x, b.x) - m) / NEAR_CELL); cx <= Math.floor((Math.max(a.x, b.x) + m) / NEAR_CELL); cx++)
        for (let cy = Math.floor((Math.min(a.y, b.y) - m) / NEAR_CELL); cy <= Math.floor((Math.max(a.y, b.y) + m) / NEAR_CELL); cy++) {
          const key = `${cx},${cy}`;
          const list = segGrid.get(key);
          if (list) list.push(k);
          else segGrid.set(key, [k]);
        }
    }
  /**
   * Cạnh đường gần nhất với điểm p: khoảng cách tới MÉP đường và hướng từ p tới tim đường. Chỉ tìm trong NEAR_MAX m quanh
   * mép đường (nơi dùng chỉ cần ≤ 16 m) – xa hơn trả d = Infinity.
   */
  const nearRoad = (p: Vec2) => {
    let best = { d: Infinity, dir: 0, main: false };
    for (const k of segGrid.get(cellOf(p.x, p.y)) ?? []) {
      const s = segs[k];
      const dx = s.bx - s.ax;
      const dy = s.by - s.ay;
      const L2 = dx * dx + dy * dy;
      const t = L2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p.x - s.ax) * dx + (p.y - s.ay) * dy) / L2));
      const qx = s.ax + dx * t;
      const qy = s.ay + dy * t;
      const d = Math.hypot(p.x - qx, p.y - qy) - s.half;
      if (d < best.d) best = { d, dir: Math.atan2(qy - p.y, qx - p.x), main: s.main };
    }
    return best;
  };

  /** Điểm nằm trong lòng đường xe chạy (cạnh đường hoặc mặt nút giao). Lọc nhanh theo khung bao trước. */
  const jBox = rn.junctions.map((j) => bbox(j.polygon, 0.5));
  const eBox = rn.edges.map((e) => bbox(e.pts, Math.max(e.left, e.right) + 0.5));
  const eLen = rn.edges.map((e) => polylineLength(e.pts));
  const inBox = (p: Vec2, b: number[]) => p.x >= b[0] && p.x <= b[2] && p.y >= b[1] && p.y <= b[3];
  const onRoadway = (p: Vec2) => {
    for (let i = 0; i < rn.junctions.length; i++) {
      const j = rn.junctions[i];
      if (j.polygon.length >= 3 && inBox(p, jBox[i]) && insidePolygon(p, j.polygon)) return true;
    }
    for (let i = 0; i < rn.edges.length; i++) {
      if (!inBox(p, eBox[i])) continue;
      const e = rn.edges[i];
      const pr = projectPolyline(e.pts, p);
      if (pr.s > 0.01 && pr.s < eLen[i] - 0.01 && pr.side >= -e.left - 0.2 && pr.side <= e.right + 0.2) return true;
    }
    return false;
  };

  const entranceNodes = data.nodes.filter((n) => n.kind === "entrance").map((n) => ({ x: n.p[0], y: n.p[1] }));
  /** Mặt tiền trung tâm thương mại: các cạnh nhìn ra đường / lối đi → trụ đá cách ~7,5 m + ô kính; cửa vào theo OSM. */
  const podium = (poly: Vec2[], h: number, color: string, osmId: number) => {
    const ov = LANDMARK_OVERRIDES[osmId];
    const ents: EntranceSpot[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const c = poly[(i + 1) % poly.length];
      const L = dist(a, c);
      if (L < 6) continue;
      const nx = (c.y - a.y) / L;
      const ny = -(c.x - a.x) / L;
      const nAng = Math.atan2(ny, nx);
      // cửa vào OSM nằm trên / sát cạnh này (điểm cửa có thể ở mép mái che, cách tường vài mét)
      for (const e of entranceNodes) {
        const pr = projectPolyline([a, c], e);
        if (pr.d < 5)
          ents.push({ x: a.x + ((c.x - a.x) * pr.s) / L, y: a.y + ((c.y - a.y) * pr.s) / L, n: nAng, width: 11, signs: ov?.entranceSigns ?? [], color });
      }
      const mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
      const nr = nearRoad({ x: mid.x + nx * 0.5, y: mid.y + ny * 0.5 });
      if (nr.d > 16 || Math.cos(nr.dir - nAng) < 0.3) continue;
      const k = Math.max(1, Math.round(L / 7.5));
      for (let j = 0; j <= k; j++) kit.pillars.push({ x: a.x + ((c.x - a.x) * j) / k, y: a.y + ((c.y - a.y) * j) / k, n: nAng, h, color });
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k;
        const bx = a.x + (c.x - a.x) * t;
        const by = a.y + (c.y - a.y) * t;
        // ô trùng lối vào thì để trống (lối vào thay thế)
        if (ents.some((e) => Math.hypot(e.x - bx, e.y - by) < 6)) continue;
        kit.bays.push({ x: bx, y: by, n: nAng, width: L / k, h, color });
      }
    }
    kit.entrances.push(...ents);
    // dốc xuống hầm (bổ sung từ người dùng): dọc mặt tiền, bắt đầu cách cửa vào `offset` m về phía đã mô tả
    const r = ov?.basementRamp;
    const e0 = ents[0];
    if (r && e0) {
      // đứng ngoài nhìn vào cửa: hướng nhìn = n + π; bên trái = hướng nhìn + π/2
      const d = r.side === "left" ? e0.n - Math.PI / 2 : e0.n + Math.PI / 2;
      const ox = Math.cos(e0.n) * (0.4 + r.width / 2);
      const oy = Math.sin(e0.n) * (0.4 + r.width / 2);
      const a = { x: e0.x + Math.cos(d) * r.offset + ox, y: e0.y + Math.sin(d) * r.offset + oy };
      const b = { x: a.x + Math.cos(d) * r.length, y: a.y + Math.sin(d) * r.length };
      kit.ramps.push({ a, b, width: r.width, depth: r.depth, inward: e0.n + Math.PI, color });
    }
  };

  for (const b of data.buildings) {
    if (b.pts.length < 3) continue;
    let poly = b.pts.map((p) => ({ x: p[0], y: p[1] }));
    let A = area(poly);
    if (A < 0) {
      poly = poly.reverse();
      A = -A;
    }
    const lv = Number.parseFloat(b.building_levels ?? "");
    const hh = Number.parseFloat(b.height ?? "");
    const tagH = Number.isFinite(hh) ? hh : Number.isFinite(lv) ? lv * FLOOR_H : NaN;
    // nhà lớn: diện tích lớn, loại công trình (văn phòng, thương mại, trường…) hoặc OSM ghi màu / vật liệu riêng
    // (công trình có thật – vẽ theo dữ liệu, không chia thành nhà ống minh hoạ)
    const big = A > 2200 || BIG_TAGS.has(b.building ?? "") || !!b.building_colour || !!b.building_material;
    const shape = b.roof_shape;
    const pitchedShape = shape === "gabled" || shape === "hipped" || shape === "pyramidal" ? shape : shape === "hipped-and-gabled" ? "hipped" : null;
    const roofCol = b.roof_colour ? (CSS_ROOF[b.roof_colour] ?? (b.roof_colour.startsWith("#") ? b.roof_colour : undefined)) : undefined;
    const addPitched = (h: number) => {
      if (!pitchedShape) return;
      const ob = orientedBox(poly);
      kit.pitched.push({ cx: ob.cx, cy: ob.cy, a: ob.a, len: ob.len, wid: ob.wid, z: h, shape: pitchedShape, color: roofCol ?? ROOF_TILE });
    };
    if (big) {
      const h = Number.isFinite(tagH) ? tagH : rng.range(12, 28);
      kit.bigs.push({
        pts: poly,
        h,
        minH: 0,
        color: b.building_colour ?? BIG_COLORS[rng.int(BIG_COLORS.length)],
        material: materialOf(b.building_material),
        ...(pitchedShape || roofCol ? { roof: roofCol ?? ROOF_TILE } : {}),
      });
      addPitched(h);
      const mat = materialOf(b.building_material);
      if ((mat === "stone" || mat === "glass") && (b.building === "commercial" || b.building === "retail"))
        podium(poly, h, b.building_colour ?? "#9c8677", b.id);
      if (b.name && (BIG_TAGS.has(b.building ?? "") || b.shop || b.tourism || b.historic)) {
        const c = centroid(poly);
        kit.landmarks.push({ x: c.x, y: c.y, z: Math.min(h, 40) + 5, name: b.name });
      }
      continue;
    }
    // Dãy nhà ống: cạnh nào nhìn ra đường (pháp tuyến ngoài hướng về đường, cách mép đường ≤ 9 m) thì chia căn
    let minFloors = 9;
    const before = kit.lots.length;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i];
      const c = poly[(i + 1) % poly.length];
      const L = dist(a, c);
      if (L < 3.5) continue;
      // đa giác ngược chiều kim đồng hồ: bên ngoài nằm bên phải cạnh
      const nx = (c.y - a.y) / L;
      const ny = -(c.x - a.x) / L;
      const mid = { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 };
      const nr = nearRoad({ x: mid.x + nx * 0.5, y: mid.y + ny * 0.5 });
      if (nr.d > 9) continue;
      const nAng = Math.atan2(ny, nx);
      if (Math.cos(nr.dir - nAng) < 0.5) continue;
      // mỗi căn rộng 4–5,5 m
      const k = Math.max(1, Math.round(L / rng.range(4.2, 5.4)), Math.ceil(L / 5.5));
      const w = L / k;
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k;
        const floors = Number.isFinite(tagH)
          ? Math.max(1, Math.round(tagH / FLOOR_H))
          : rng.weighted([
              [2, 1],
              [3, 3],
              [4, 3.5],
              [5, 2],
              [6, 1],
            ] as const);
        minFloors = Math.min(minFloors, floors);
        let balconies = 0;
        for (let f = 1; f < floors; f++) if (rng.next() < 0.55) balconies |= 1 << f;
        kit.lots.push({
          x: a.x + (c.x - a.x) * t,
          y: a.y + (c.y - a.y) * t,
          n: nAng,
          width: w,
          depth: Math.min(12, Math.max(6, Math.sqrt(A) * 0.8)),
          floors,
          color: rng.int(FACADE_COLORS.length),
          shutter: rng.int(SHUTTER_COLORS.length),
          // cửa hàng chỉ ở mặt đường chính (hẻm / đường nội bộ: nhà ở)
          shop: nr.main && nr.d < 8 && rng.next() < 0.8 ? rng.int(SHOP_SIGNS.length) : -1,
          awning: rng.int(AWNING_COLORS.length),
          balconies,
          tank: rng.next() < 0.5,
          ac: floors > 1 && rng.next() < 0.6 ? 1 + rng.int(floors - 1) : -1,
        });
      }
    }
    const hasLots = kit.lots.length > before;
    const h = hasLots ? Math.max(1, minFloors - 1) * FLOOR_H : Number.isFinite(tagH) ? tagH : guessFloors(A, rng) * FLOOR_H;
    const color = FACADE_COLORS[rng.int(6)];
    kit.backs.push({
      pts: poly,
      h,
      color,
      minH: 0,
      material: "plaster",
      roof: pitchedShape ? (roofCol ?? ROOF_TILE) : (roofCol ?? ROOF_CONCRETE[rng.int(ROOF_CONCRETE.length)]),
    });
    if (pitchedShape) addPitched(h);
    else if (h >= 2 * FLOOR_H && A > 30 && A < 700) {
      // sân thượng: tum cầu thang + bồn nước inox (minh họa) – chỉ đặt khi điểm nằm trong nền nhà
      const ob = orientedBox(poly);
      const ca = Math.cos(ob.a);
      const sa = Math.sin(ob.a);
      const tum = { x: ob.cx - ca * ob.len * 0.15, y: ob.cy - sa * ob.len * 0.15 };
      if (ob.wid > 3.2 && insidePolygon(tum, poly) && rng.next() < 0.75) kit.rooftops.push({ ...tum, a: ob.a, z: h, kind: "tum", color });
      const tank = { x: ob.cx + ca * ob.len * 0.25, y: ob.cy + sa * ob.len * 0.25 };
      if (insidePolygon(tank, poly) && rng.next() < 0.65) kit.rooftops.push({ ...tank, a: ob.a, z: h, kind: "tank", color });
    }
  }

  // Khối 3D (building:part): tháp, khối nhô – đúng độ cao, màu, vật liệu OSM ghi (vd. hai tháp kính Vincom Center 115 m)
  for (const p of data.parts ?? []) {
    if (p.pts.length < 3 || p.building_part === "roof") continue;
    const lv = Number.parseFloat(p.building_levels ?? "");
    const hh = Number.parseFloat(p.height ?? "");
    const h = Number.isFinite(hh) ? hh : Number.isFinite(lv) ? lv * FLOOR_H : NaN;
    if (!Number.isFinite(h)) continue;
    const mh = Number.parseFloat(p.min_height ?? "");
    const ml = Number.parseFloat(p.building_min_level ?? "");
    const minH = Number.isFinite(mh) ? mh : Number.isFinite(ml) ? ml * FLOOR_H : 0;
    let poly = p.pts.map((q) => ({ x: q[0], y: q[1] }));
    if (area(poly) < 0) poly = poly.reverse();
    kit.bigs.push({ pts: poly, h, minH, color: p.building_colour ?? BIG_COLORS[rng.int(BIG_COLORS.length)], material: materialOf(p.building_material) });
  }

  // Cột dọc vỉa hè hai bên đường (cách bó vỉa 0,6 m): lưới điện ngầm → cột đèn chiếu sáng, không dây;
  // lưới điện nổi → cột điện, dây võng giữa các cột, đèn cách cột
  for (const e of rn.edges) {
    const L = polylineLength(e.pts);
    if (L < 20) continue;
    for (const side of [-1, 1] as const) {
      const off = side < 0 ? -(e.left + 0.6) : e.right + 0.6;
      let prev: Pole | null = null;
      const step = rng.range(28, 36);
      for (let s = 6 + rng.range(0, 6); s < L - 4; s += step) {
        const a = pointAt(e.pts, s);
        const rx = Math.sin(a.h);
        const ry = -Math.cos(a.h);
        const pp = { x: a.p.x + rx * off, y: a.p.y + ry * off };
        // không trồng cột xuống lòng đường của đường khác / mặt nút giao (chỗ hai đường gặp nhau)
        if (onRoadway(pp)) continue;
        const pole: Pole = {
          x: a.p.x + rx * off,
          y: a.p.y + ry * off,
          toRoad: Math.atan2(-ry * side, -rx * side),
          lamp: power === "underground" || kit.poles.length % 2 === 0,
        };
        kit.poles.push(pole);
        if (prev && power === "overhead") {
          const nW = 3 + rng.int(4);
          for (let k = 0; k < nW; k++) {
            const z0 = 6.2 + k * 0.32 + rng.range(-0.1, 0.1);
            const z1 = 6.2 + k * 0.32 + rng.range(-0.1, 0.1);
            kit.wires.push({ a: { x: prev.x, y: prev.y, z: z0 }, b: { x: pole.x, y: pole.y, z: z1 }, sag: rng.range(0.35, 1.0) });
          }
        }
        prev = pole;
      }
    }
  }
  // Dây vắt ngang đường giữa các cột hai bên (chằng chịt kiểu phố Việt)
  for (let i = 0; i < kit.poles.length && power === "overhead"; i++) {
    if (rng.next() > 0.18) continue;
    const p = kit.poles[i];
    let best: Pole | null = null;
    let bd = Infinity;
    for (const q of kit.poles) {
      const d = dist(p, q);
      if (q !== p && d > 8 && d < 26 && d < bd && Math.cos(Math.atan2(q.y - p.y, q.x - p.x) - p.toRoad) > 0.7) {
        bd = d;
        best = q;
      }
    }
    if (best) kit.wires.push({ a: { x: p.x, y: p.y, z: 6.6 }, b: { x: best.x, y: best.y, z: 6.9 }, sag: rng.range(0.5, 1.2) });
  }

  // Băng rôn ngang đường gần trường (khẩu hiệu tuyên truyền an toàn giao thông)
  const SLOGANS = ["AN TOÀN GIAO THÔNG LÀ HẠNH PHÚC CỦA MỌI NHÀ", "ĐỘI MŨ BẢO HIỂM – BẢO VỆ CHÍNH MÌNH", "CHẬM LẠI – KHU VỰC TRƯỜNG HỌC"];
  const nearSchool = [...rn.edges].sort(
    (a, b) => dist(pointAt(a.pts, polylineLength(a.pts) / 2).p, { x: 0, y: 0 }) - dist(pointAt(b.pts, polylineLength(b.pts) / 2).p, { x: 0, y: 0 }),
  );
  for (const e of nearSchool.slice(0, 3)) {
    const L = polylineLength(e.pts);
    const m = pointAt(e.pts, L * 0.35);
    const rx = Math.sin(m.h);
    const ry = -Math.cos(m.h);
    kit.banners.push({
      a: { x: m.p.x - rx * (e.left + 0.6), y: m.p.y - ry * (e.left + 0.6) },
      b: { x: m.p.x + rx * (e.right + 0.6), y: m.p.y + ry * (e.right + 0.6) },
      text: SLOGANS[kit.banners.length % SLOGANS.length],
    });
  }
  return kit;
}

/** Độ cao mặt dốc hầm tại điểm p (âm = dưới mặt đất), null nếu không nằm trên dốc nào. */
export function rampHeightAt(kit: StreetKit, p: Vec2): number | null {
  for (const r of kit.ramps) {
    const L = dist(r.a, r.b);
    const fx = (r.b.x - r.a.x) / L;
    const fy = (r.b.y - r.a.y) / L;
    const t = (p.x - r.a.x) * fx + (p.y - r.a.y) * fy;
    const u = -(p.x - r.a.x) * fy + (p.y - r.a.y) * fx;
    if (t >= -1e-6 && t <= L + 1e-6 && Math.abs(u) <= r.width / 2 + 1e-6) return (-r.depth * Math.min(L, Math.max(0, t))) / L;
  }
  return null;
}

/** Đa giác (4 góc) của dốc hầm – để khoét lỗ trên mặt đất. */
export function rampPolygon(r: Ramp): Vec2[] {
  const L = dist(r.a, r.b);
  const rx = ((r.b.y - r.a.y) / L) * (r.width / 2);
  const ry = (-(r.b.x - r.a.x) / L) * (r.width / 2);
  return [
    { x: r.a.x - rx, y: r.a.y - ry },
    { x: r.b.x - rx, y: r.b.y - ry },
    { x: r.b.x + rx, y: r.b.y + ry },
    { x: r.a.x + rx, y: r.a.y + ry },
  ];
}
