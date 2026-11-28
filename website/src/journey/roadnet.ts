// Chuyển đường OSM thật thành mạng làn cho bộ mô phỏng giao thông có sẵn (src/game/traffic). Thuần TypeScript.
//
// Các bước:
//  1. Lọc đường cho xe chạy, chuẩn hoá một chiều (oneway=-1 → đảo chiều; vòng xoay = một chiều).
//  2. Cắt đường tại nút dùng chung → cạnh; nối các cạnh qua nút chỉ có 2 cạnh cùng kiểu (chỗ OSM tách đường).
//  3. Cắt theo vòng tròn bán kính R: đầu nằm ngoài → đầu biên (xe sinh ra / ra khỏi bản đồ ở đó).
//  4. Gom nút giao gần nhau (đường đôi, nút lệch) thành một cụm; đoạn nối quá ngắn sau khi chừa vùng nút → gom tiếp.
//  5. Mỗi cụm là một nút giao hình vuông nửa cạnh `half` (ô giữ chỗ của bộ mô phỏng): cắt đầu đường ra ngoài hình vuông,
//     dựng làn theo loại đường (OSM thiếu số làn → suy theo loại), nối làn trong nút bằng đường cong Bezier.
//  6. Nút có đèn trong OSM → đèn 2 pha theo hai trục; nút không đèn → luôn xanh, xe tự nhường nhau bằng ô giữ chỗ.
//
// Số làn, bề rộng làn, tốc độ, thời lượng đèn là THÔNG SỐ TRÒ CHƠI suy theo loại đường – không phải số đo thực địa
// hay trích dẫn quy định. Làn khai báo riêng từng làn (không qua RoadConfig) vì đường cong thật làm các làn song song
// dài khác nhau – bản thử GĐ1 chưa cho xe chuyển làn.

import { angleDiff, type Vec2 } from "@/game/logic/geometry";
import { offsetPolyline, type JunctionConfig, type LaneConfig, type NetworkConfig } from "@/game/traffic/network";
import type { Intent, VehicleType } from "@/game/traffic/types";
import { bezierJoin, dedupe, dist, pointAt, polylineLength, simplify, slice } from "./geom";
import type { OsmData, OsmRoad } from "./osm";

const kmh = (x: number) => x / 3.6;

interface ClassInfo {
  speed: number;
  /** Số làn mỗi chiều khi OSM không ghi (đường hai chiều / một chiều). */
  twoWay: number;
  oneWay: number;
  /** Cho xe tải, xe buýt chạy. */
  heavy: boolean;
  rank: number;
}

const BASE: Record<string, ClassInfo> = {
  trunk: { speed: kmh(45), twoWay: 3, oneWay: 3, heavy: true, rank: 6 },
  primary: { speed: kmh(40), twoWay: 2, oneWay: 3, heavy: true, rank: 5 },
  secondary: { speed: kmh(40), twoWay: 2, oneWay: 3, heavy: true, rank: 4 },
  tertiary: { speed: kmh(35), twoWay: 1, oneWay: 2, heavy: true, rank: 3 },
  unclassified: { speed: kmh(30), twoWay: 1, oneWay: 2, heavy: false, rank: 2 },
  residential: { speed: kmh(30), twoWay: 1, oneWay: 2, heavy: false, rank: 2 },
  living_street: { speed: kmh(20), twoWay: 1, oneWay: 1, heavy: false, rank: 1 },
};

/** Loại đường cho xe chạy trong mô phỏng (đường nội bộ "service" chỉ vẽ, không có xe). */
export function classInfo(highway: string): ClassInfo | null {
  if (BASE[highway]) return BASE[highway];
  if (highway.endsWith("_link") && BASE[highway.slice(0, -5)]) return { ...BASE[highway.slice(0, -5)], twoWay: 1, oneWay: 1 };
  return null;
}

/** Bề rộng làn (m) – thông số trò chơi. */
export const LANE_W = { car: 3.25, moto: 3.0, single: 3.5 };
/** Khoảng lùi từ mép đường cắt ngang tới vạch dừng (chỗ cho vạch người đi bộ). */
const SETBACK = 3.5;
/** Gom các nút giao cách nhau dưới mức này. */
const CLUSTER_R = 12;
/** Đoạn đường còn lại tối thiểu giữa hai nút giao (m): ngắn hơn thì gộp hai nút – tránh xe xếp hàng tràn ngược vào nút trước gây kẹt chéo. */
const MIN_EDGE = 24;
/** Nửa cạnh tối đa của một cụm nút giao sau khi gộp (m) – chặn gộp dây chuyền ở khu nhiều hẻm (cả khu thành một nút). */
const MAX_CLUSTER_HALF = 30;
const TURN_SPEED_A = 1.8;

export const SIGNAL_TIMING = { green: 20, yellow: 3, allRed: 2 };

export interface RoadEdge {
  id: string;
  name?: string;
  highway: string;
  /** Tim đường đã cắt khỏi vùng nút giao (hướng a → b). */
  pts: Vec2[];
  /** Bề rộng mặt đường bên trái / bên phải tim (theo hướng a → b). */
  left: number;
  right: number;
  oneway: boolean;
  lanesF: number;
  lanesB: number;
  /** Nút giao ở hai đầu (null: đầu biên bản đồ hoặc đường cụt). */
  endA: string | null;
  endB: string | null;
  laneIds: string[];
}

export interface JunctionArm {
  edge: string;
  end: "a" | "b";
  /** Hướng từ nút đi ra theo đường (rad). */
  out: number;
  /** Điểm tim đường ở chỗ cắt và hai mép (trái / phải nhìn theo hướng `out`). */
  at: Vec2;
  edgeL: Vec2;
  edgeR: Vec2;
  /** Nhóm đèn của các làn đi vào từ nhánh này (null: nhánh chỉ có làn đi ra). */
  group: string | null;
  inLanes: string[];
  /** Trục đèn của nhánh (nút có đèn): người đi bộ qua nhánh này được đi khi trục đó đỏ. */
  axis: "A" | "B" | null;
  /** Bề rộng phần làn đi vào (tính từ tim sang phải theo chiều xe vào). */
  inWidth: number;
}

export interface RoadJunction {
  id: string;
  center: Vec2;
  half: number;
  signalized: boolean;
  arms: JunctionArm[];
  /** Mặt đường nút giao (lồi, ngược chiều kim đồng hồ). */
  polygon: Vec2[];
}

export interface SignalPole {
  junction: string;
  group: string;
  x: number;
  y: number;
  hx: number;
  hy: number;
  rot: number;
}

export interface RoadNet {
  config: NetworkConfig;
  edges: RoadEdge[];
  junctions: RoadJunction[];
  /** Hẻm / đường nội bộ: chỉ vẽ mặt đường, không có xe. */
  alleys: { pts: Vec2[]; width: number }[];
  signals: SignalPole[];
  radius: number;
}

interface Raw {
  id: number;
  a: number | null;
  b: number | null;
  pts: Vec2[];
  oneway: boolean;
  highway: string;
  lanesF: number;
  lanesB: number;
  name?: string;
  dead: boolean;
}

const toV = (p: [number, number]): Vec2 => ({ x: p[0], y: p[1] });
const isYes = (v?: string) => v === "yes" || v === "true" || v === "1";
const clampInt = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(n)));

function laneCounts(w: OsmRoad, ci: ClassInfo, oneway: boolean): [number, number] {
  const total = Number.parseInt(w.lanes ?? "", 10);
  if (oneway) return [clampInt(Number.isFinite(total) ? total : ci.oneWay, 1, 4), 0];
  const f = Number.parseInt(w.lanes_forward ?? "", 10);
  const b = Number.parseInt(w.lanes_backward ?? "", 10);
  if (Number.isFinite(f) && Number.isFinite(b)) return [clampInt(f, 1, 3), clampInt(b, 1, 3)];
  if (Number.isFinite(total)) return [clampInt(Math.ceil(total / 2), 1, 3), clampInt(Math.floor(total / 2), 1, 3)];
  return [ci.twoWay, ci.twoWay];
}

/** Bề rộng các làn một chiều (trái → phải). */
function widthsOf(n: number): number[] {
  if (n <= 1) return [LANE_W.single];
  return [...Array(n - 1).fill(LANE_W.car), LANE_W.moto];
}

function laneSpec(n: number, k: number, heavy: boolean): { allowed: VehicleType[]; subLanes?: number[] } {
  const four: VehicleType[] = heavy ? ["car", "bus", "truck"] : ["car"];
  if (n <= 1) return { allowed: [...four, "motorbike"], subLanes: [-0.85, 0.85] };
  if (k === n - 1) return { allowed: ["motorbike"], subLanes: [-0.75, 0.75] };
  return { allowed: [...four, "motorbike"] };
}

const cheb = (p: Vec2, c: Vec2) => Math.max(Math.abs(p.x - c.x), Math.abs(p.y - c.y));
/** Hiệu hai trục (không phân biệt chiều), 0…π/2. */
const axisDiff = (a: number, b: number) => Math.abs(angleDiff(2 * a, 2 * b)) / 2;

export interface BuildOptions {
  /** Bán kính mạng làn quanh tâm (m) – nhỏ hơn bán kính dữ liệu để đường ở mép vẫn trọn. */
  radius: number;
}

export function buildRoadNet(data: OsmData, opts: BuildOptions): RoadNet {
  const R = opts.radius;
  // ---- 1–2. Cạnh từ đường OSM ----
  const ways = data.roads.filter((w) => classInfo(w.highway) && w.area !== "yes" && w.nodes.length >= 2);
  const use = new Map<number, number>();
  const ends = new Set<number>();
  const pos = new Map<number, Vec2>();
  for (const w of ways) {
    w.nodes.forEach((n, i) => {
      use.set(n, (use.get(n) ?? 0) + 1);
      pos.set(n, toV(w.pts[i]));
    });
    ends.add(w.nodes[0]);
    ends.add(w.nodes[w.nodes.length - 1]);
  }
  const isVertex = (n: number) => ends.has(n) || (use.get(n) ?? 0) >= 2;
  let synth = 0;
  let raws: Raw[] = [];
  let rid = 0;
  for (const w of ways) {
    const ci = classInfo(w.highway) as ClassInfo;
    const rev = w.oneway === "-1";
    const oneway = rev || isYes(w.oneway) || w.junction === "roundabout" || w.junction === "circular";
    const nodes = rev ? [...w.nodes].reverse() : [...w.nodes];
    const pts = (rev ? [...w.pts].reverse() : w.pts).map(toV);
    const [lf, lb] = laneCounts(w, ci, oneway);
    let start = 0;
    for (let i = 1; i < nodes.length; i++) {
      if (!isVertex(nodes[i]) && i < nodes.length - 1) continue;
      let segN = nodes.slice(start, i + 1);
      let segP = pts.slice(start, i + 1);
      const push = (n: number[], p: Vec2[]) => {
        const dp = dedupe(p);
        if (dp.length >= 2)
          raws.push({ id: rid++, a: n[0], b: n[n.length - 1], pts: dp, oneway, highway: w.highway, lanesF: lf, lanesB: lb, name: w.name, dead: false });
      };
      if (segN[0] === segN[segN.length - 1]) {
        // Vòng kín chỉ có một nút: tách đôi bằng một nút phụ ở giữa
        if (segP.length < 3) {
          start = i;
          continue;
        }
        const m = Math.floor(segP.length / 2);
        const sid = -++synth;
        pos.set(sid, segP[m]);
        const n2 = [...segN];
        n2[m] = sid;
        push(n2.slice(0, m + 1), segP.slice(0, m + 1));
        segN = n2.slice(m);
        segP = segP.slice(m);
      }
      push(segN, segP);
      start = i;
    }
  }

  // Nối cạnh qua nút chỉ có 2 cạnh cùng kiểu
  const reverse = (e: Raw) => {
    e.pts.reverse();
    [e.a, e.b] = [e.b, e.a];
    [e.lanesF, e.lanesB] = [e.lanesB, e.lanesF];
  };
  for (let changed = true; changed;) {
    changed = false;
    const adj = new Map<number, Raw[]>();
    for (const e of raws) {
      if (e.dead || e.a === e.b) continue;
      for (const v of [e.a, e.b]) if (v !== null) (adj.get(v) ?? adj.set(v, []).get(v)!).push(e);
    }
    for (const [v, list] of adj) {
      if (list.length !== 2) continue;
      let [e1, e2] = list;
      if (e1 === e2 || e1.dead || e2.dead || e1.oneway !== e2.oneway) continue;
      if (e1.oneway) {
        if (e1.a === v && e2.b === v) [e1, e2] = [e2, e1];
        if (!(e1.b === v && e2.a === v)) continue;
      } else {
        if (e1.b !== v) reverse(e1);
        if (e2.a !== v) reverse(e2);
      }
      if (e1.a === e2.b) continue; // thành vòng kín – giữ nguyên
      const L1 = polylineLength(e1.pts);
      const L2 = polylineLength(e2.pts);
      const main = L1 >= L2 ? e1 : e2;
      e1.pts = [...e1.pts, ...e2.pts.slice(1)];
      e1.b = e2.b;
      e1.lanesF = main.lanesF;
      e1.lanesB = main.lanesB;
      e1.name = main.name;
      e1.highway = (classInfo(e1.highway)?.rank ?? 0) >= (classInfo(e2.highway)?.rank ?? 0) ? e1.highway : e2.highway;
      e2.dead = true;
      changed = true;
      break;
    }
    raws = raws.filter((e) => !e.dead);
  }

  // ---- 3. Cắt theo vòng tròn ----
  const inside = (p: Vec2) => Math.hypot(p.x, p.y) <= R;
  const clipped: Raw[] = [];
  for (const e of raws) {
    const ia = inside(e.pts[0]);
    const ib = inside(e.pts[e.pts.length - 1]);
    if (!ia && !ib) continue;
    if (ia && ib) {
      clipped.push(e);
      continue;
    }
    // Đi từ đầu nằm trong vòng ra tới chỗ cắt vòng tròn. KHÔNG đảo chiều cạnh (đường một chiều sẽ bị chạy ngược).
    const src = ia ? e.pts : [...e.pts].reverse();
    const out: Vec2[] = [src[0]];
    for (let i = 1; i < src.length; i++) {
      const p = src[i];
      if (inside(p)) {
        out.push(p);
        continue;
      }
      const q = src[i - 1];
      // giao đoạn q→p với vòng tròn
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const A = dx * dx + dy * dy;
      const B = 2 * (q.x * dx + q.y * dy);
      const C = q.x * q.x + q.y * q.y - R * R;
      const t = (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A);
      out.push({ x: q.x + dx * t, y: q.y + dy * t });
      break;
    }
    const pts = dedupe(ia ? out : out.reverse());
    if (pts.length < 2 || polylineLength(pts) < 2) continue;
    e.pts = pts;
    if (ia) e.b = null;
    else e.a = null;
    clipped.push(e);
  }
  raws = clipped;

  // ---- 4. Nút giao và gom cụm ----
  const deg = new Map<number, number>();
  for (const e of raws) for (const v of [e.a, e.b]) if (v !== null) deg.set(v, (deg.get(v) ?? 0) + 1);
  const jverts = [...deg].filter(([, d]) => d >= 2).map(([v]) => v);
  const parent = new Map<number, number>(jverts.map((v) => [v, v]));
  const find = (v: number): number => {
    let r = v;
    while (parent.get(r) !== r) r = parent.get(r)!;
    parent.set(v, r);
    return r;
  };
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(Math.max(ra, rb), Math.min(ra, rb));
  };
  for (let i = 0; i < jverts.length; i++)
    for (let k = i + 1; k < jverts.length; k++) if (dist(pos.get(jverts[i])!, pos.get(jverts[k])!) < CLUSTER_R) union(jverts[i], jverts[k]);

  const roadHalf = (e: Raw) => (widthsOf(e.lanesF).reduce((s, x) => s + x, 0) + (e.oneway ? 0 : widthsOf(e.lanesB).reduce((s, x) => s + x, 0))) / 2;
  /** Quãng cần cắt ở đầu đường (đã quay về phía nút): tới khi cả hai mép ra khỏi hình vuông nút giao. */
  const trimFrom = (pts: Vec2[], c: Vec2, half: number, hw: number): number => {
    const L = polylineLength(pts);
    for (let s = 0; s <= L; s += 0.5) {
      const { p, h } = pointAt(pts, s);
      const nx = Math.sin(h) * hw;
      const ny = -Math.cos(h) * hw;
      if (cheb({ x: p.x + nx, y: p.y + ny }, c) > half + 0.3 && cheb({ x: p.x - nx, y: p.y - ny }, c) > half + 0.3) return s;
    }
    return L;
  };

  let clusters = new Map<number, { members: number[]; center: Vec2; half: number }>();
  /** Nửa cạnh (theo các đỉnh) nếu gộp hai cụm. */
  const mergedHalf = (a: { members: number[] }, b: { members: number[] }): number => {
    if (a === b) return 0;
    const m = [...a.members, ...b.members].map((v) => pos.get(v)!);
    const c = { x: m.reduce((t, p) => t + p.x, 0) / m.length, y: m.reduce((t, p) => t + p.y, 0) / m.length };
    return Math.max(...m.map((p) => cheb(p, c)));
  };
  const trims = new Map<Raw, [number, number]>();
  const dropped = new Set<Raw>();
  for (let iter = 0; iter < 16; iter++) {
    clusters = new Map();
    for (const v of jverts) {
      const r = find(v);
      (clusters.get(r) ?? clusters.set(r, { members: [], center: { x: 0, y: 0 }, half: 0 }).get(r)!).members.push(v);
    }
    for (const c of clusters.values()) {
      c.center = {
        x: c.members.reduce((s, v) => s + pos.get(v)!.x, 0) / c.members.length,
        y: c.members.reduce((s, v) => s + pos.get(v)!.y, 0) / c.members.length,
      };
      const spread = Math.max(0, ...c.members.map((v) => cheb(pos.get(v)!, c.center)));
      let half = 6;
      for (const e of raws) {
        if (dropped.has(e)) continue;
        const ca = e.a !== null && parent.has(e.a) ? find(e.a) : null;
        const cb = e.b !== null && parent.has(e.b) ? find(e.b) : null;
        const here = clusters.get(ca ?? NaN) === c || clusters.get(cb ?? NaN) === c;
        if (here && ca !== cb) half = Math.max(half, roadHalf(e) + SETBACK);
      }
      c.half = Math.max(half, spread + 4);
    }
    let changed = false;
    trims.clear();
    for (const e of raws) {
      if (dropped.has(e)) continue;
      const ca = e.a !== null && parent.has(e.a) ? find(e.a) : null;
      const cb = e.b !== null && parent.has(e.b) ? find(e.b) : null;
      if (ca !== null && ca === cb) continue; // cạnh nằm trong cụm
      const L = polylineLength(e.pts);
      const hw = roadHalf(e);
      const ta = ca !== null ? trimFrom(e.pts, clusters.get(ca)!.center, clusters.get(ca)!.half, hw) : 0;
      const tb = cb !== null ? trimFrom([...e.pts].reverse(), clusters.get(cb)!.center, clusters.get(cb)!.half, hw) : 0;
      if (L - ta - tb < MIN_EDGE) {
        if (ca !== null && cb !== null && mergedHalf(clusters.get(ca)!, clusters.get(cb)!) <= MAX_CLUSTER_HALF) {
          union(ca, cb);
          changed = true;
        } else if (ca !== null && cb !== null && (classInfo(e.highway)?.rank ?? 0) > 2 && L - ta - tb >= 6) {
          // đường lớn giữa hai cụm đã to: giữ đoạn ngắn thay vì gộp cả khu
          trims.set(e, [ta, tb]);
        } else dropped.add(e);
        continue;
      }
      trims.set(e, [ta, tb]);
    }
    if (!changed) break;
  }

  // ---- 5. Làn ----
  const jid = (root: number) => `j${root < 0 ? "n" + -root : root}`;
  const edges: RoadEdge[] = [];
  const lanes: LaneConfig[] = [];
  type LaneRef = { cfg: LaneConfig; edge: RoadEdge; dir: "f" | "b"; k: number; n: number };
  const laneRefs = new Map<string, LaneRef>();
  let eid = 0;
  for (const e of raws) {
    const tr = trims.get(e);
    if (!tr) continue;
    const L = polylineLength(e.pts);
    const pts = simplify(slice(e.pts, tr[0], L - tr[1]), 0.25);
    if (pts.length < 2 || polylineLength(pts) < 2) continue;
    const ci = classInfo(e.highway) as ClassInfo;
    const ca = e.a !== null && parent.has(e.a) ? jid(find(e.a)) : null;
    const cb = e.b !== null && parent.has(e.b) ? jid(find(e.b)) : null;
    const wf = widthsOf(e.lanesF);
    const wb = e.oneway ? [] : widthsOf(e.lanesB);
    const WF = wf.reduce((s, x) => s + x, 0);
    const WB = wb.reduce((s, x) => s + x, 0);
    const edge: RoadEdge = {
      id: `e${eid++}`,
      name: e.name,
      highway: e.highway,
      pts,
      left: e.oneway ? WF / 2 : WB,
      right: e.oneway ? WF / 2 : WF,
      oneway: e.oneway,
      lanesF: e.lanesF,
      lanesB: e.oneway ? 0 : e.lanesB,
      endA: ca,
      endB: cb,
      laneIds: [],
    };
    const mk = (dir: "f" | "b", widths: number[], base: Vec2[], offset0: number, startJn: string | null) => {
      let off = offset0;
      widths.forEach((w, k) => {
        const spec = laneSpec(widths.length, k, ci.heavy);
        const id = `${edge.id}${dir}${k}`;
        const cfg: LaneConfig = {
          id,
          points: dedupe(offsetPolyline(base, off + w / 2), 0.1),
          width: w,
          speedLimit: ci.speed,
          allowed: spec.allowed,
          subLanes: spec.subLanes,
          spawn: startJn === null,
          next: [],
        };
        off += w;
        if (cfg.points.length < 2) return;
        lanes.push(cfg);
        laneRefs.set(id, { cfg, edge, dir, k, n: widths.length });
        edge.laneIds.push(id);
      });
    };
    mk("f", wf, pts, e.oneway ? -WF / 2 : 0, ca);
    if (!e.oneway) mk("b", wb, [...pts].reverse(), 0, cb);
    edges.push(edge);
  }

  // ---- 6. Nút giao: nhánh, làn nối, đèn ----
  const signalNodes = data.nodes.filter((n) => n.kind === "traffic_signals").map((n) => toV(n.p));
  const junctions: RoadJunction[] = [];
  const jconfigs: JunctionConfig[] = [];
  const signals: SignalPole[] = [];
  let jIndex = 0;
  for (const [root, c] of clusters) {
    const id = jid(root);
    const arms: (JunctionArm & { outLanes: string[]; inH: number })[] = [];
    for (const edge of edges) {
      for (const end of ["a", "b"] as const) {
        if ((end === "a" ? edge.endA : edge.endB) !== id) continue;
        const L = polylineLength(edge.pts);
        const at = pointAt(edge.pts, end === "a" ? 0 : L);
        const out = end === "a" ? at.h : at.h + Math.PI;
        // mép trái / phải nhìn theo hướng đi ra
        const wl = end === "a" ? edge.left : edge.right;
        const wr = end === "a" ? edge.right : edge.left;
        const edgeL = { x: at.p.x - Math.sin(out) * wl, y: at.p.y + Math.cos(out) * wl };
        const edgeR = { x: at.p.x + Math.sin(out) * wr, y: at.p.y - Math.cos(out) * wr };
        const inLanes = edge.laneIds.filter((l) => laneRefs.get(l)!.dir === (end === "b" ? "f" : "b")).sort((x, y) => laneRefs.get(x)!.k - laneRefs.get(y)!.k);
        const outLanes = edge.laneIds.filter((l) => laneRefs.get(l)!.dir === (end === "a" ? "f" : "b")).sort((x, y) => laneRefs.get(x)!.k - laneRefs.get(y)!.k);
        const inWidth = inLanes.reduce((s, l) => s + laneRefs.get(l)!.cfg.width, 0);
        arms.push({ edge: edge.id, end, out, at: at.p, edgeL, edgeR, group: null, axis: null, inLanes, inWidth, outLanes, inH: out + Math.PI });
      }
    }
    if (arms.length === 0) continue;
    // Làn nối
    const connectors: LaneConfig[] = [];
    for (const A of arms) {
      for (const B of arms) {
        if (A === B || A.inLanes.length === 0 || B.outLanes.length === 0) continue;
        const delta = angleDiff(B.out, A.inH);
        if (Math.abs(delta) > 2.6) continue; // quay đầu
        const turn: Intent = Math.abs(delta) < 0.7 ? "straight" : delta > 0 ? "left" : "right";
        const n = A.inLanes.length;
        const m = B.outLanes.length;
        const pairs: [number, number][] = [];
        if (turn === "straight") for (let i = 0; i < n; i++) pairs.push([i, Math.max(0, Math.min(m - 1, i + (m - n)))]);
        else if (turn === "right") {
          pairs.push([n - 1, m - 1]);
          if (n >= 2) pairs.push([n - 2, Math.max(0, m - 2)]);
        } else pairs.push([0, 0]);
        for (const [i, j] of pairs) {
          const inL = laneRefs.get(A.inLanes[i])!.cfg;
          const outL = laneRefs.get(B.outLanes[j])!.cfg;
          const allowed = inL.allowed.filter((t) => outL.allowed.includes(t));
          if (allowed.length === 0) continue;
          const p0 = inL.points[inL.points.length - 1];
          const p1 = outL.points[0];
          const h0 = pointAt(inL.points, polylineLength(inL.points)).h;
          const h1 = pointAt(outL.points, 0).h;
          const d = dist(p0, p1);
          const pts = bezierJoin(p0, h0, p1, h1, Math.max(4, Math.min(24, Math.ceil(d / 1.2))));
          if (pts.length < 2) continue;
          const absd = Math.abs(angleDiff(h1, h0));
          const radius = absd > 0.15 ? d / (2 * Math.sin(absd / 2)) : Infinity;
          const speed = turn === "straight" ? Math.min(inL.speedLimit, kmh(30)) : Math.max(3, Math.min(7, Math.sqrt(TURN_SPEED_A * radius)));
          const width = Math.min(inL.width, outL.width);
          const sub = inL.subLanes && inL.subLanes.every((u) => Math.abs(u) + 0.4 <= width / 2) ? inL.subLanes : undefined;
          const cfg: LaneConfig = {
            id: `${inL.id}>${outL.id}`,
            points: pts,
            width,
            speedLimit: speed,
            allowed,
            subLanes: sub,
            next: [outL.id],
            junction: id,
            turn,
            weight: turn === "straight" ? 2.4 : 1,
          };
          if (connectors.some((x) => x.id === cfg.id)) continue;
          connectors.push(cfg);
          inL.next = [...(inL.next ?? []), cfg.id];
        }
      }
    }
    // Đèn
    const approaches = arms.filter((a) => a.inLanes.some((l) => (laneRefs.get(l)!.cfg.next ?? []).length > 0));
    const nearSignal = signalNodes.some((p) => cheb(p, c.center) < c.half + 12);
    const ref = [...approaches].sort((x, y) => y.inWidth - x.inWidth)[0];
    let signalized = false;
    if (ref) {
      for (const a of approaches) a.group = nearSignal ? (axisDiff(a.inH, ref.inH) < Math.PI / 4 ? "A" : "B") : "X";
      signalized = nearSignal && approaches.some((a) => a.group === "B");
      if (nearSignal && !signalized) for (const a of approaches) a.group = "X";
      if (signalized) for (const a of arms) a.axis = axisDiff(a.out, ref.inH) < Math.PI / 4 ? "A" : "B";
    }
    const record: Record<string, string> = {};
    for (const a of approaches) for (const l of a.inLanes) if ((laneRefs.get(l)!.cfg.next ?? []).length > 0) record[l] = a.group as string;
    if (connectors.length > 0) {
      lanes.push(...connectors);
      const T = SIGNAL_TIMING;
      jconfigs.push({
        id,
        center: c.center,
        half: c.half,
        cell: 0.5,
        exitApron: 6,
        approaches: record,
        signal: signalized
          ? {
              phases: [
                { groups: ["A"], green: T.green, yellow: T.yellow, allRed: T.allRed },
                { groups: ["B"], green: T.green, yellow: T.yellow, allRed: T.allRed },
              ],
              offset: (jIndex * 11) % (2 * (T.green + T.yellow + T.allRed)),
            }
          : { phases: [{ groups: ["X"], green: 3600, yellow: 0, allRed: 0 }] },
      });
      jIndex++;
    }
    // Mặt đường nút giao: các góc mép đường xếp theo góc quanh tâm
    const corners = arms.flatMap((a) => [a.edgeL, a.edgeR]);
    corners.sort((p, q) => Math.atan2(p.y - c.center.y, p.x - c.center.x) - Math.atan2(q.y - c.center.y, q.x - c.center.x));
    junctions.push({ id, center: c.center, half: c.half, signalized, arms: arms.map(({ outLanes: _o, inH: _h, ...rest }) => rest), polygon: corners });
    if (signalized) {
      for (const a of approaches) {
        const g = a.inH;
        const rx = Math.sin(g);
        const ry = -Math.cos(g);
        // làn đi vào nằm bên phải tim (theo chiều xe vào); một chiều: tim ở giữa
        const edge = edges.find((e) => e.id === a.edge)!;
        const offR = edge.oneway ? a.inWidth / 2 : a.inWidth;
        signals.push({
          junction: id,
          group: a.group as string,
          x: a.at.x + Math.cos(g) * 0.8 + rx * (offR + 1.2),
          y: a.at.y + Math.sin(g) * 0.8 + ry * (offR + 1.2),
          hx: a.at.x + Math.cos(g) * 0.8 + rx * (offR * 0.45),
          hy: a.at.y + Math.sin(g) * 0.8 + ry * (offR * 0.45),
          rot: g,
        });
      }
    }
  }
  // Làn đi vào nút mà không có làn nối nào: xe ra khỏi bản đồ ở đó (không được là làn vào nút)
  const alleys = data.roads
    .filter((w) => w.highway === "service" && w.area !== "yes" && w.pts.length >= 2)
    .map((w) => ({ pts: dedupe(w.pts.map(toV)), width: w.service === "alley" ? 3 : 4 }))
    .filter((a) => a.pts.length >= 2);

  return { config: { id: "journey", lanes, junctions: jconfigs }, edges, junctions, alleys, signals, radius: R };
}
