// Bản đồ 10 km chơi theo "cửa sổ": chỉ dựng mạng làn / vỉa hè / nhà trong vòng WIN_R quanh một tâm; học sinh đi xa tâm
// quá SHIFT_AT thì dựng cửa sổ mới phía trước và chuyển người chơi + đồng hồ + sổ lỗi sang (xe cộ chạy sẵn lại).
// Thuần TypeScript. Toạ độ "toàn cục" = mét so với trường (tâm vùng dữ liệu).

import type { Vec2 } from "@/game/logic/geometry";
import { buildStreetKit, type StreetKit } from "./kit/frontage";
import { buildLayout, type MapLayout } from "./layout";
import type { OsmData } from "./osm";
import type { BusStop } from "./busstops";
import type { TravelMode } from "./player";
import {
  busRoad,
  curbHeading,
  decodeGraph,
  makeRoute,
  nearestNode,
  findRoute,
  pickHome,
  pickHomeSpot,
  projectRoute,
  routeBetween,
  routePoint,
  type RawGraph,
  type RoadGraph,
  type Route,
  type RouteMode,
} from "./route";
import { TileStore } from "./tiles";
import { pickHomeDoor } from "./home";
import {
  buildJourneyMap,
  JourneyRun,
  laneSpot,
  NET_RADIUS,
  placePlayer,
  tripRemaining,
  type Carrier,
  type CarrierType,
  type JourneyMap,
  type Leg,
  type Trip,
  type TripKind,
} from "./world";

/** Bán kính dữ liệu một cửa sổ (m) – mạng làn NET_RADIUS nằm trong, phần còn lại để nhà / đường ở mép vẫn trọn. */
export const WIN_R = 420;
/** Học sinh cách tâm cửa sổ quá mức này (m) thì chuyển cửa sổ. */
export const SHIFT_AT = 170;
/** Bắt đầu tải trước các ô của cửa sổ kế tiếp khi cách tâm quá mức này (m). */
export const PREFETCH_AT = 110;
/** Tâm cửa sổ mới đặt trước mặt học sinh một đoạn (m) để thấy nhiều đường phía trước hơn. */
export const AHEAD = 100;
/** Giây xe chạy sẵn khi chuyển cửa sổ (ngắn hơn lúc bắt đầu cho đỡ chờ). */
export const SHIFT_PREWARM = 18;

/** Giờ vào lớp (phút tính từ 0 giờ). */
export const BELL_MIN = 7 * 60;
/** Tốc độ trung bình tính giờ xuất phát và thời gian tua nhanh (m/s, có tính chờ đèn) – thông số trò chơi. */
export const TRIP_SPEED: Record<Exclude<TravelMode, "ride"> | CarrierType, number> = {
  walk: 1.25,
  bike: 3.6,
  ebike: 5,
  moto: 7,
  motorbike: 6.5,
  car: 6,
  bus: 4.5,
};
/** Khoảng cách nhà – trường (đường chim bay, m) theo cách đi. */
export const KIND_RANGE: Record<TripKind, [number, number]> = {
  walk: [400, 2000],
  bike: [1000, 10000],
  ebike: [1000, 10000],
  moto: [1000, 10000],
  parent: [1000, 10000],
  ride: [1500, 10000],
  bus: [1500, 9500],
};
/** Xe buýt: trạm lên cách nhà tối đa (m), trạm xuống cách cổng trường tối đa (m). */
const BUS_HOME_STOP = 550;
const BUS_SCHOOL_STOP = 650;
/** Chỗ người thân / xe công nghệ dừng cho xuống cách tâm nút giao cuối tuyến ít nhất (m). */
const DROP_CLEAR = 25;

/** Lựa chọn của học sinh trước khi đi. */
/** Tải JSON có báo tiến trình theo byte (Content-Length; máy chủ nén không báo → nhảy 0 → 1 khi xong). */
export async function fetchJsonProgress<T>(url: string, onProgress?: (p: number) => void): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Không tải được ${url} (${r.status})`);
  const total = Number(r.headers?.get?.("content-length") || 0);
  if (!onProgress || !r.body || !total || r.headers?.get?.("content-encoding")) {
    const out = (await r.json()) as T;
    onProgress?.(1);
    return out;
  }
  const reader = r.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    onProgress(Math.min(1, got / total));
  }
  const buf = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) {
    buf.set(c, o);
    o += c.length;
  }
  onProgress(1);
  return JSON.parse(new TextDecoder().decode(buf)) as T;
}

export interface TripChoice {
  kind: TripKind;
  /** Người thân / xe công nghệ: xe máy hay ô tô. */
  vehicle?: "motorbike" | "car";
  /** Người lái hiện trên màn hình ("Bố", "Mẹ", "Tài xế"…). */
  driver?: string;
  /** Mũ của học sinh (xe đạp điện, ngồi sau xe máy). */
  helmet?: "ok" | "loose" | "none";
  /** Ô tô: thắt dây đai an toàn. */
  belt?: boolean;
  /** Xe công nghệ: đã đối chiếu biển số, tài xế với ứng dụng trước khi lên xe. */
  checked?: boolean;
  /** Nhà xuất phát đã chọn ở màn mở đầu (số nút của graph.json); không có → chọn ngẫu nhiên theo cách đi. */
  home?: number;
}

/** Nhà xuất phát (màn mở đầu): nút graph, toạ độ (m so với trường), khoảng cách đi bộ theo đường tới cổng trường. */
export interface HomeSpot {
  node: number;
  x: number;
  y: number;
  walkM: number;
}

/** Cách đi có hợp với nhà này không (lý do khi không hợp). */
export type TripOptions = Record<TripKind, { ok: boolean; reason?: string }>;

/** Tốc độ trung bình của chặng (m/s). */
function legSpeed(leg: Leg, carrier: Carrier | null): number {
  return leg.mode === "ride" ? TRIP_SPEED[carrier?.type ?? "car"] : TRIP_SPEED[leg.mode];
}
/** Đoạn cuối luôn phải tự đi (không tua nhanh) – quanh cổng trường (m). */
export const FINAL_PLAY = 350;
/** Mỗi lần tua nhanh tối đa (m) và tối thiểu phải còn để tua (m). */
export const FF_MAX = 1500;
export const FF_MIN = 250;
/** Lệch tuyến quá mức này (m) thì tìm lại đường từ chỗ đang đứng. */
const REROUTE_AT = 90;
/** Ngồi xe lệch tuyến quá mức này (m) → coi như xe đi đường vòng, tua về lại tuyến. */
const RECOVER_AT = 45;
/** Thời gian cộng thêm mỗi lần xe đi đường vòng (s). */
const DETOUR_TIME = 40;

export interface MapWindow {
  /** Tâm cửa sổ (toạ độ toàn cục). */
  origin: Vec2;
  data: OsmData;
  map: JourneyMap;
  layout: MapLayout;
  kit: StreetKit;
}

const SCHOOL_NAME = "Trường THCS – THPT Trần Đại Nghĩa";

export class JourneyWorld {
  readonly store: TileStore;
  /** Cổng trường (toạ độ toàn cục) – tìm một lần ở cửa sổ quanh trường. */
  readonly gate: Vec2;
  readonly schoolName: string;
  /** Trạm xe buýt quanh trường (toạ độ toàn cục) – trạm xuống của học sinh đi xe buýt. */
  readonly schoolStops: BusStop[];
  private graph: Promise<RoadGraph> | null = null;
  /** Số lần đã tìm lại đường (kiểm thử / đo). */
  reroutes = 0;

  private constructor(store: TileStore, gate: Vec2, schoolName: string, schoolStops: BusStop[]) {
    this.store = store;
    this.gate = gate;
    this.schoolName = schoolName;
    this.schoolStops = schoolStops;
  }

  /** Mở dữ liệu và dựng cửa sổ đầu tiên quanh trường. */
  static async open(base: string): Promise<{ world: JourneyWorld; first: MapWindow }> {
    const store = await TileStore.open(base);
    const origin = { x: 0, y: 0 };
    const data = await store.window(0, 0, WIN_R, SCHOOL_NAME);
    const map = buildJourneyMap(data, NET_RADIUS);
    const world = new JourneyWorld(store, map.school?.gate ?? { x: 0, y: 0 }, map.school?.name ?? SCHOOL_NAME, map.busStops);
    return { world, first: { origin, data, map, layout: buildLayout(data, map.rn, map.walk), kit: buildStreetKit(data, map.rn) } };
  }

  /** Bán kính vùng có dữ liệu (m). */
  get radius(): number {
    return this.store.index.radius;
  }

  gateLocal(origin: Vec2): Vec2 {
    return { x: this.gate.x - origin.x, y: this.gate.y - origin.y };
  }

  async buildWindow(origin: Vec2): Promise<MapWindow> {
    const data = await this.store.window(origin.x, origin.y, WIN_R, SCHOOL_NAME);
    const map = buildJourneyMap(data, NET_RADIUS, this.gateLocal(origin));
    return { origin, data, map, layout: buildLayout(data, map.rn, map.walk), kit: buildStreetKit(data, map.rn) };
  }

  /** Tâm cửa sổ kế tiếp nếu học sinh đã đi đủ xa (null: chưa cần). Không vượt ra ngoài vùng có dữ liệu. */
  nextOrigin(run: JourneyRun, threshold = SHIFT_AT): Vec2 | null {
    const p = run.player;
    if (Math.hypot(p.x, p.y) < threshold) return null;
    let x = run.origin.x + p.x + Math.cos(p.h) * AHEAD;
    let y = run.origin.y + p.y + Math.sin(p.h) * AHEAD;
    const lim = this.radius - WIN_R * 0.5;
    const d = Math.hypot(x, y);
    if (d > lim) {
      x *= lim / d;
      y *= lim / d;
    }
    // tâm mới phải đủ gần học sinh để học sinh nằm trong mạng làn
    const gx = run.origin.x + p.x;
    const gy = run.origin.y + p.y;
    if (Math.hypot(x - gx, y - gy) > NET_RADIUS - 60) return null;
    if (Math.hypot(x - run.origin.x, y - run.origin.y) < 40) return null;
    return { x, y };
  }

  /** Tải trước các ô khi học sinh tiến gần mép cửa sổ. */
  prefetch(run: JourneyRun): void {
    const o = this.nextOrigin(run, PREFETCH_AT);
    if (o) this.store.prefetch(o.x, o.y, WIN_R);
  }

  /** Mạng đường gọn của cả vùng (tải một lần). */
  /** Mạng đường cả vùng (tải một lần). onProgress: 0…1 theo số byte đã tải (màn tải có thanh tiến trình). */
  loadGraph(onProgress?: (p: number) => void): Promise<RoadGraph> {
    if (!this.graph) {
      const base = this.store.base;
      this.graph = fetchJsonProgress<RawGraph>(`${base}/graph.json`, onProgress).then(decodeGraph);
      this.graph.catch(() => (this.graph = null));
    }
    return this.graph;
  }

  /**
   * Lập hành trình: nhà ngẫu nhiên theo hạt giống trong vành khăn quanh trường (KIND_RANGE), các chặng và tuyến từng chặng.
   * Xe buýt: trạm lên gần nhà, trạm xuống gần trường (trạm thật theo OSM; tuyến xe buýt minh họa – đi theo đường ngắn nhất,
   * không theo lộ trình tuyến thật). Người thân / xe công nghệ: dừng sát lề phải chỗ gần cổng trường nhất rồi đi bộ vào.
   */
  async planTrip(choice: TripChoice, seed: number): Promise<{ legs: Leg[]; carrier: Carrier | null } | null> {
    const g = await this.loadGraph();
    const range = KIND_RANGE[choice.kind];
    const gate = this.gate;
    const walkLeg = (route: Route, to: Vec2, reserve = FINAL_PLAY, stopId?: number): Leg => ({ mode: "walk", route, to, routeMode: "walk", reserve, stopId });
    // nhà đã chọn ở màn mở đầu → tuyến từ nhà đó; không thì chọn nhà ngẫu nhiên theo cách đi
    const school = nearestNode(g, gate);
    const fixed = (mode: RouteMode) => {
      if (choice.home === undefined) return pickHome(g, gate, mode, seed, this.radius, range);
      const route = findRoute(g, choice.home, school, mode);
      return route ? { home: choice.home, route } : null;
    };
    if (choice.kind === "walk" || choice.kind === "bike" || choice.kind === "ebike" || choice.kind === "moto") {
      // xe gắn máy: tuyến như xe cơ giới (theo chiều đường một chiều, không đi lối dành cho xe đạp)
      const mode: RouteMode = choice.kind === "walk" ? "walk" : choice.kind === "moto" ? "drive" : "bike";
      const picked = fixed(mode);
      if (!picked) return null;
      return { legs: [{ mode: choice.kind, route: picked.route, to: gate, routeMode: mode, reserve: FINAL_PLAY }], carrier: null };
    }
    if (choice.kind === "parent" || choice.kind === "ride") {
      const picked = fixed("drive");
      if (!picked) return null;
      const r = picked.route;
      // chỗ dừng: điểm trên tuyến gần cổng trường nhất trong 150 m cuối, cách điểm cuối (thường là tâm nút giao) ít nhất
      // DROP_CLEAR – không dừng xe ở nơi đường giao nhau và trong phạm vi 5 m tính từ mép đường giao nhau
      let sBest = Math.max(0, r.length - DROP_CLEAR);
      let dBest = Infinity;
      for (let x = Math.max(0, r.length - 150); x <= r.length - DROP_CLEAR; x += 2) {
        const q = routePoint(r, x);
        const d = Math.hypot(q.x - gate.x, q.y - gate.y);
        if (d < dBest - 0.5) {
          dBest = d;
          sBest = x;
        }
      }
      const drop = routePoint(r, sBest);
      const cutPts = r.pts.filter((_, i) => r.cum[i] < sBest);
      const ride = makeRoute(
        [...cutPts, drop],
        r.signals.filter((x) => x < sBest - 5).map((x) => routePoint(r, x)),
      );
      const walk = routeBetween(g, drop, gate, "walk") ?? makeRoute([drop, gate]);
      const type: CarrierType = choice.vehicle === "car" ? "car" : "motorbike";
      return {
        legs: [
          { mode: "ride", route: ride, to: { x: drop.x, y: drop.y }, routeMode: "drive", reserve: FINAL_PLAY },
          walkLeg(walk.length < Math.hypot(drop.x - gate.x, drop.y - gate.y) * 3 ? walk : makeRoute([drop, gate]), gate),
        ],
        carrier: this.makeCarrier(type, choice, true),
      };
    }
    // xe buýt: thử vài nhà tới khi có trạm lên gần nhà và tuyến tới trạm xuống gần trường
    const dests = this.schoolStops
      .filter((b) => b.laneId && Math.hypot(b.x - gate.x, b.y - gate.y) < BUS_SCHOOL_STOP)
      .sort((a, b) => Math.hypot(a.x - gate.x, a.y - gate.y) - Math.hypot(b.x - gate.x, b.y - gate.y))
      .slice(0, 6);
    if (dests.length === 0) return null;
    for (let k = 0; k < (choice.home === undefined ? 8 : 1); k++) {
      const picked = choice.home === undefined ? pickHome(g, gate, "walk", (seed + k * 7919) >>> 0, this.radius, range) : fixed("walk");
      if (!picked) continue;
      const home = { x: g.xs[picked.home], y: g.ys[picked.home] };
      const data = await this.store.window(home.x, home.y, BUS_HOME_STOP + 50, SCHOOL_NAME);
      const stops = data.nodes
        .filter((n) => n.kind === "bus_stop")
        .map((n) => ({ id: n.id, name: n.name, x: n.p[0] + home.x, y: n.p[1] + home.y }))
        .filter((b) => Math.hypot(b.x - home.x, b.y - home.y) < BUS_HOME_STOP && Math.hypot(b.x - home.x, b.y - home.y) > 60)
        .sort((a, b) => Math.hypot(a.x - home.x, a.y - home.y) - Math.hypot(b.x - home.x, b.y - home.y))
        .slice(0, 4);
      for (const st of stops) {
        // trạm phải sát đường xe buýt chạy được (không thì xe buýt mô phỏng không tới đón)
        const curb = curbHeading(g, st, true);
        if (!curb || curb.d > 22) continue;
        // trạm sát nút giao (mạng làn gộp thành vùng nút giao, xe buýt không dừng được) → bỏ
        const jn = nearestNode(g, st, (i) => g.off[i + 1] - g.off[i] >= 3);
        if (jn >= 0 && Math.hypot(g.xs[jn] - st.x, g.ys[jn] - st.y) < 30) continue;
        const h = curb.h;
        for (const d of dests) {
          const dh = d.face - Math.PI / 2;
          const onBus = (i: number) => {
            for (let k = g.off[i]; k < g.off[i + 1]; k++) if (busRoad(g.classes[g.ecls[g.adj[k]]])) return true;
            return false;
          };
          const a = nearestNode(g, { x: st.x + Math.cos(h) * 35, y: st.y + Math.sin(h) * 35 }, onBus);
          const b = nearestNode(g, { x: d.x - Math.cos(dh) * 35, y: d.y - Math.sin(dh) * 35 }, onBus);
          const bus = routeBetween(g, st, { x: d.x, y: d.y }, "bus", a, b);
          const straight = Math.hypot(st.x - d.x, st.y - d.y);
          if (!bus || bus.length < 700 || bus.length > straight * 2.2 + 600) continue;
          const toStop = routeBetween(g, home, st, "walk");
          const fromStop = routeBetween(g, { x: d.px, y: d.py }, gate, "walk");
          if (!toStop || !fromStop) continue;
          return {
            legs: [
              { ...walkLeg(toStop, { x: st.x, y: st.y }, 40, st.id), stopH: h, stopName: st.name },
              { mode: "ride", route: bus, to: { x: d.x, y: d.y }, routeMode: "bus", reserve: 300, stopId: d.id, stopH: dh, stopName: d.name },
              walkLeg(fromStop, gate),
            ],
            carrier: this.makeCarrier("bus", choice, false),
          };
        }
      }
    }
    return null;
  }

  /** Màn mở đầu: chọn ngẫu nhiên nhà xuất phát (theo hạt giống). */
  async pickStartHome(seed: number): Promise<HomeSpot | null> {
    const g = await this.loadGraph();
    const n = pickHomeSpot(g, this.gate, seed, this.radius);
    if (n === null) return null;
    const r = findRoute(g, n, nearestNode(g, this.gate), "walk");
    return { node: n, x: g.xs[n], y: g.ys[n], walkM: r ? r.length : Math.hypot(g.xs[n] - this.gate.x, g.ys[n] - this.gate.y) };
  }

  /** Cách đi nào hợp với nhà này: đi bộ ≤ 2,4 km; xe đạp / xe đạp điện ≥ 700 m; người thân ≥ 800 m; xe công nghệ ≥ 1,2 km; xe buýt khi có trạm hợp. */
  async tripOptions(home: HomeSpot): Promise<TripOptions> {
    const d = home.walkM;
    const near = { ok: false, reason: d < 700 ? "Nhà rất gần trường – em đi bộ là đủ." : "Nhà gần trường – em đi bộ hoặc đạp xe là đủ." };
    const bus =
      d < 1300
        ? near
        : (await this.planTrip({ kind: "bus", home: home.node }, 1))
          ? { ok: true }
          : { ok: false, reason: "Gần nhà em không có trạm xe buýt đi tới trường." };
    return {
      walk: d <= 2400 ? { ok: true } : { ok: false, reason: "Nhà xa quá 2 km – đi bộ sẽ mệt và trễ giờ học." },
      bike: d >= 700 ? { ok: true } : near,
      ebike: d >= 700 ? { ok: true } : near,
      moto: d >= 700 ? { ok: true } : near,
      parent: d >= 800 ? { ok: true } : near,
      ride: d >= 1200 ? { ok: true } : near,
      bus,
    };
  }

  private makeCarrier(type: CarrierType, choice: TripChoice, aboard: boolean): Carrier {
    return {
      type,
      driver: choice.driver ?? (type === "bus" ? "" : "Tài xế"),
      helmet: type === "motorbike" ? (choice.helmet ?? "ok") : "ok",
      vid: -1,
      aboard,
      speed: 0,
      stopAt: null,
      stopped: false,
      released: false,
    };
  }

  /**
   * Bắt đầu lượt theo lựa chọn: lập hành trình, dựng cửa sổ quanh nhà (lệch về phía tuyến), đặt học sinh trên vỉa hè /
   * mép làn / trên xe. Giờ xuất phát tính theo độ dài và tốc độ từng chặng.
   */
  async startRun(choice: TripChoice, seed: number): Promise<{ run: JourneyRun; win: MapWindow }> {
    const plan = await this.planTrip(choice, seed);
    if (!plan) throw new Error("Không tìm được nhà và đường tới trường");
    const { legs, carrier } = plan;
    let route = legs[0].route;
    const origin = routePoint(route, Math.min(AHEAD, route.length / 2));
    const win = await this.buildWindow({ x: origin.x, y: origin.y });
    const h0 = routePoint(route, 1).h;
    const mode = legs[0].mode;
    let at = placePlayer(win.map, mode === "ride" ? "bike" : mode, { x: route.pts[0].x - origin.x, y: route.pts[0].y - origin.y }, h0);
    // tự đi (đi bộ, xe đạp, xe đạp điện, xe máy, đi bộ ra trạm xe buýt): xuất phát ở cửa một căn nhà ở gần điểm nhà, quay mặt ra
    // đường; tuyến nối thêm đoạn từ cửa nhà
    let home: { door: { x: number; y: number }; polygon: { x: number; y: number }[] } | undefined;
    if (mode !== "ride") {
      const o = win.origin;
      const m = win.map;
      const door = pickHomeDoor(
        {
          buildings: m.data.buildings,
          onRoad: (q) => m.where.roadAt(q) !== null,
          blocked: (q) => m.colliders.inside(q) || m.water.at(q),
        },
        { x: route.pts[0].x - o.x, y: route.pts[0].y - o.y },
        h0,
        // Codex — bắt đầu: xe hai bánh cần lối rộng cho cả thân xe và camera theo sau; đi bộ dùng khoảng hở nhỏ hơn.
        mode === "walk" ? 1.1 : 2.2,
        // Codex — kết thúc.
      );
      if (door) {
        at = door.at;
        const g = (q: { x: number; y: number }) => ({ x: q.x + o.x, y: q.y + o.y });
        // nối cửa nhà vào chỗ gần nhất trên 150 m đầu tuyến (không quay về điểm đầu tuyến nằm phía sau)
        const old = route;
        const pr = projectRoute(old, g(door.at), 0, 0, 150);
        route = makeRoute(
          [g(door.at), routePoint(old, pr.s), ...old.pts.filter((_, i) => old.cum[i] > pr.s + 0.5)],
          old.signals.filter((sg) => sg > pr.s).map((sg) => routePoint(old, sg)),
        );
        legs[0] = { ...legs[0], route };
        // bước từ cửa ra mép vỉa hè trước nhà (dừng cách lòng đường ~1 m), quay theo hướng sẽ đi dọc phố – nhà ở phía sau
        // bên cạnh, camera không bị tường nhà / nhà hàng xóm che
        const join = { x: route.pts[1].x - o.x, y: route.pts[1].y - o.y };
        const dl = Math.hypot(join.x - door.at.x, join.y - door.at.y);
        let stand = { x: door.at.x, y: door.at.y };
        for (let d = 0.5; d < dl; d += 0.5) {
          const q = { x: door.at.x + ((join.x - door.at.x) * d) / dl, y: door.at.y + ((join.y - door.at.y) * d) / dl };
          if (m.where.roadAt(q) || m.colliders.inside(q) || m.water.at(q)) break;
          if (d >= 1) stand = { x: door.at.x + ((join.x - door.at.x) * (d - 0.5)) / dl, y: door.at.y + ((join.y - door.at.y) * (d - 0.5)) / dl };
        }
        at = { ...stand, h: routePoint(route, Math.min(route.length, route.cum[1] + 3)).h };
        home = { door: g(door.door), polygon: door.polygon.map(g) };
      }
    }
    let minutes = legs.reduce((t, l) => t + l.route.length / legSpeed(l, carrier) / 60, 0);
    if (choice.kind === "bus") minutes += 5;
    const total = legs.reduce((t, l) => t + l.route.length, 0);
    const trip: Trip = {
      kind: choice.kind,
      helmet: choice.kind === "ebike" || choice.kind === "moto" ? (choice.helmet ?? "ok") : undefined,
      legs,
      leg: 0,
      route,
      startMin: Math.min(6 * 60 + 52, Math.floor(BELL_MIN - minutes - 3)),
      progress: 0,
      skipped: 0,
      total,
      ...(home ? { home } : {}),
    };
    const run = new JourneyRun(win.map, {
      seed,
      mode: mode,
      origin: win.origin,
      gate: this.gateLocal(win.origin),
      trip,
      carrier,
      start: at,
    });
    // lỗi lúc chuẩn bị (mũ bảo hiểm, dây đai, kiểm tra xe công nghệ) – ghi ngay khi xuất phát
    if (choice.kind === "ride" && choice.checked === false) run.flag("khong-kiem-tra-xe");
    if (choice.helmet && choice.helmet !== "ok" && (choice.kind === "ebike" || choice.kind === "moto" || (carrier && carrier.type === "motorbike"))) {
      run.flag(choice.helmet === "none" ? "khong-doi-mu" : "khong-cai-quai", choice.kind === "ebike" ? ["D31_K3"] : ["D33_K2"]);
    }
    if (carrier?.type === "car" && choice.belt === false) run.flag("khong-that-day");
    return { run, win };
  }

  /** Cập nhật tiến độ dọc tuyến; lệch tuyến xa thì tìm lại đường từ chỗ đang đứng (trả true nếu đã tìm lại). */
  async updateProgress(run: JourneyRun): Promise<boolean> {
    const t = run.trip;
    if (!t) return false;
    const p = { x: run.player.x + run.origin.x, y: run.player.y + run.origin.y };
    const pr = projectRoute(t.route, p, t.progress);
    if (run.player.mode === "ride") {
      // ngồi xe: mạng làn đôi khi thiếu đúng chỗ rẽ của tuyến → xe lệch xa thì tua về lại tuyến (recover), không tìm đường mới
      // đi ngược tuyến (làn ngược chiều) cũng coi là lệch tuyến
      run.back = pr.s < t.progress - 3 ? run.back + 1 : 0;
      run.offRoute = pr.d >= RECOVER_AT || run.back >= 4;
      if (!run.offRoute) t.progress = Math.max(t.progress - 15, pr.s);
      t.reach = Math.max(t.reach ?? 0, t.progress);
      return false;
    }
    if (pr.d < REROUTE_AT) {
      // cho lùi một chút (đi vòng lại) nhưng không nhảy xa
      t.progress = Math.max(t.progress - 30, pr.s);
      return false;
    }
    const g = await this.loadGraph();
    const leg = t.legs[t.leg];
    // đang đi xe: tìm lại đường từ nút giao PHÍA TRƯỚC (xe không quay đầu được), như máy chỉ đường tính lại tuyến
    const h = run.player.h;
    const ahead =
      leg.mode === "walk"
        ? undefined
        : nearestNode(g, { x: p.x + Math.cos(h) * 40, y: p.y + Math.sin(h) * 40 }, (i) => {
            const dx = g.xs[i] - p.x;
            const dy = g.ys[i] - p.y;
            const d = Math.hypot(dx, dy);
            return d > 12 && d < 300 && (dx * Math.cos(h) + dy * Math.sin(h)) / d > 0.6;
          });
    const r = routeBetween(g, p, leg.to, leg.routeMode, ahead !== undefined && ahead >= 0 ? ahead : undefined);
    if (!r) return false;
    this.reroutes++;
    t.route = r;
    t.progress = 0;
    t.reach = 0;
    return true;
  }

  /** Quãng còn lại tới trường dọc tuyến (m). */
  remaining(run: JourneyRun): number {
    return run.trip ? tripRemaining(run.trip) : 0;
  }

  /**
   * Chỗ dừng nếu tua nhanh bây giờ: trước nút giao có đèn kế tiếp (≥ FF_MIN phía trước) hoặc tối đa FF_MAX; luôn chừa
   * FINAL_PLAY cuối tuyến. null: không tua được (gần trường / đoạn còn lại quá ngắn).
   */
  fastForwardTarget(run: JourneyRun): number | null {
    const t = run.trip;
    if (!t) return null;
    const c = run.carrier;
    if (c && !c.released && (c.stopped || c.stopAt)) return null;
    const end = t.route.length - (t.legs[t.leg]?.reserve ?? FINAL_PLAY);
    const from = t.progress;
    if (end - from < FF_MIN) return null;
    let target = Math.min(end, from + FF_MAX);
    const sig = t.route.signals.find((x) => x - 40 >= from + FF_MIN && x - 40 <= target);
    if (sig !== undefined) target = sig - 40;
    return target;
  }

  /** Tua nhanh tới chỗ dừng: dựng cửa sổ ở đó, đặt học sinh trên vỉa hè / mép làn, cộng giờ theo quãng đã tua. */
  async fastForward(run: JourneyRun): Promise<{ run: JourneyRun; win: MapWindow } | null> {
    const target = this.fastForwardTarget(run);
    if (!run.trip || target === null) return null;
    return this.jumpTo(run, target, 0, true);
  }

  /** Xe chở đã lệch tuyến xa (đường vòng) – cần tua về lại tuyến. */
  shouldRecover(run: JourneyRun): boolean {
    const c = run.carrier;
    return run.player.mode === "ride" && !!c && !c.stopped && ((run.offRoute && !c.stopAt) || run.carrierLost);
  }

  /** Tua về lại tuyến phía trước chỗ đã đi được (cộng thời gian đi đường vòng). */
  async recover(run: JourneyRun): Promise<{ run: JourneyRun; win: MapWindow } | null> {
    const t = run.trip;
    if (!t) return null;
    // qua khỏi chỗ xa nhất đã tới (nút giao xe vừa rẽ sai) để không lặp lại đúng chỗ đó
    const target = Math.max(t.progress, Math.min(t.route.length - 160, Math.max(t.progress, t.reach ?? 0) + 60));
    t.detours = (t.detours ?? 0) + 1;
    return this.jumpTo(run, target, DETOUR_TIME, false);
  }

  /** Dựng cửa sổ ở quãng target dọc tuyến, đặt học sinh (và xe chở) ở đó, cộng giờ theo quãng nhảy. */
  private async jumpTo(run: JourneyRun, target0: number, extra: number, skip: boolean): Promise<{ run: JourneyRun; win: MapWindow }> {
    const t = run.trip!;
    let target = target0;
    const c = routePoint(t.route, Math.min(t.route.length, target + AHEAD * 0.8));
    const win = await this.buildWindow({ x: c.x, y: c.y });
    // ngồi xe: dò tiếp dọc tuyến tới chỗ có làn cùng chiều tuyến (mạng làn có thể khác hướng một chiều của mạng đường)
    const car = run.player.mode === "ride" ? run.carrier : null;
    if (car) {
      for (let k = 0; k <= 10; k++) {
        const s = Math.min(t.route.length - 20, target + k * 25);
        const q = routePoint(t.route, s);
        if (laneSpot(win.map.net, { x: q.x - c.x, y: q.y - c.y }, q.h, car.type, 12)) {
          target = Math.max(target, s);
          break;
        }
      }
    }
    const dest = routePoint(t.route, target);
    const at = placePlayer(win.map, run.player.mode === "ride" ? "bike" : run.player.mode, { x: dest.x - c.x, y: dest.y - c.y }, dest.h);
    const p = run.player;
    p.x = at.x;
    p.y = at.y;
    p.h = at.h;
    p.v = 0;
    const jumped = target - t.progress;
    if (skip) t.skipped += jumped;
    t.progress = target;
    t.reach = Math.max(t.reach ?? 0, target);
    run.offRoute = false;
    run.back = 0;
    const next = new JourneyRun(win.map, {
      seed: (run.seed * 1664525 + 1013904223) >>> 0 || 1,
      mode: p.mode,
      origin: win.origin,
      gate: this.gateLocal(win.origin),
      carry: {
        player: p,
        time: run.time + jumped / legSpeed(t.legs[t.leg], run.carrier) + extra,
        mistakes: run.mistakes,
        trip: t,
        carrier: run.carrier,
        blindTotal: run.blindTotal,
      },
      prewarm: SHIFT_PREWARM,
    });
    return { run: next, win };
  }

  /** Lượt chơi trong cửa sổ mới, tiếp tục từ lượt cũ (người chơi, giờ, sổ lỗi). */
  continueRun(prev: JourneyRun, win: MapWindow): JourneyRun {
    const p = prev.player;
    p.x += prev.origin.x - win.origin.x;
    p.y += prev.origin.y - win.origin.y;
    return new JourneyRun(win.map, {
      seed: (prev.seed * 1664525 + 1013904223) >>> 0 || 1,
      mode: p.mode,
      origin: win.origin,
      gate: this.gateLocal(win.origin),
      carry: { player: p, time: prev.time, mistakes: prev.mistakes, trip: prev.trip, carrier: prev.carrier, blindTotal: prev.blindTotal },
      prewarm: SHIFT_PREWARM,
    });
  }
}
