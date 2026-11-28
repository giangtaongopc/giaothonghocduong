// Bản đồ 10 km chơi theo "cửa sổ": chỉ dựng mạng làn / vỉa hè / nhà trong vòng WIN_R quanh một tâm; học sinh đi xa tâm
// quá SHIFT_AT thì dựng cửa sổ mới phía trước và chuyển người chơi + đồng hồ + sổ lỗi sang (xe cộ chạy sẵn lại).
// Thuần TypeScript. Toạ độ "toàn cục" = mét so với trường (tâm vùng dữ liệu).

import type { Vec2 } from "@/game/logic/geometry";
import { buildStreetKit, type StreetKit } from "./kit/frontage";
import { buildLayout, type MapLayout } from "./layout";
import type { OsmData } from "./osm";
import type { TravelMode } from "./player";
import { decodeGraph, findRoute, nearestNode, pickHome, projectRoute, routePoint, type RawGraph, type RoadGraph } from "./route";
import { TileStore } from "./tiles";
import { buildJourneyMap, JourneyRun, NET_RADIUS, placePlayer, type JourneyMap, type Trip } from "./world";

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
/** Tốc độ trung bình tính giờ xuất phát và thời gian tua nhanh (m/s, có tính chờ đèn). */
export const TRIP_SPEED: Record<TravelMode, number> = { walk: 1.25, bike: 3.6 };
/** Đoạn cuối luôn phải tự đi (không tua nhanh) – quanh cổng trường (m). */
export const FINAL_PLAY = 350;
/** Mỗi lần tua nhanh tối đa (m) và tối thiểu phải còn để tua (m). */
export const FF_MAX = 1500;
export const FF_MIN = 250;
/** Lệch tuyến quá mức này (m) thì tìm lại đường từ chỗ đang đứng. */
const REROUTE_AT = 90;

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
  private graph: Promise<RoadGraph> | null = null;

  private constructor(store: TileStore, gate: Vec2, schoolName: string) {
    this.store = store;
    this.gate = gate;
    this.schoolName = schoolName;
  }

  /** Mở dữ liệu và dựng cửa sổ đầu tiên quanh trường. */
  static async open(base: string): Promise<{ world: JourneyWorld; first: MapWindow }> {
    const store = await TileStore.open(base);
    const origin = { x: 0, y: 0 };
    const data = await store.window(0, 0, WIN_R, SCHOOL_NAME);
    const map = buildJourneyMap(data, NET_RADIUS);
    const world = new JourneyWorld(store, map.school?.gate ?? { x: 0, y: 0 }, map.school?.name ?? SCHOOL_NAME);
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
  loadGraph(): Promise<RoadGraph> {
    if (!this.graph) {
      const base = this.store.base;
      this.graph = fetch(`${base}/graph.json`)
        .then((r) => {
          if (!r.ok) throw new Error(`Không tải được mạng đường (${r.status})`);
          return r.json() as Promise<RawGraph>;
        })
        .then(decodeGraph);
      this.graph.catch(() => (this.graph = null));
    }
    return this.graph;
  }

  /**
   * Bắt đầu lượt: nhà ngẫu nhiên theo hạt giống trong vành khăn quanh trường (đi bộ 0,4–2 km, xe đạp 1–10 km), tìm tuyến tới
   * trường, dựng cửa sổ quanh nhà (lệch về phía tuyến) và đặt học sinh trên vỉa hè / mép làn. Giờ xuất phát tính theo độ dài tuyến.
   */
  async startRun(mode: TravelMode, seed: number): Promise<{ run: JourneyRun; win: MapWindow }> {
    const g = await this.loadGraph();
    const picked = pickHome(g, this.gate, mode, seed, this.radius);
    if (!picked) throw new Error("Không tìm được nhà và đường tới trường");
    const { route } = picked;
    const origin = routePoint(route, Math.min(AHEAD, route.length / 2));
    const win = await this.buildWindow({ x: origin.x, y: origin.y });
    const h0 = routePoint(route, 1).h;
    const at = placePlayer(win.map, mode, { x: route.pts[0].x - origin.x, y: route.pts[0].y - origin.y }, h0);
    const travel = route.length / TRIP_SPEED[mode] / 60;
    const trip: Trip = { route, startMin: Math.min(6 * 60 + 52, Math.floor(BELL_MIN - travel - 3)), progress: 0, skipped: 0, total: route.length };
    const run = new JourneyRun(win.map, { seed, mode, origin: win.origin, gate: this.gateLocal(win.origin), trip });
    run.player.x = at.x;
    run.player.y = at.y;
    run.player.h = at.h;
    return { run, win };
  }

  /** Cập nhật tiến độ dọc tuyến; lệch tuyến xa thì tìm lại đường từ chỗ đang đứng (trả true nếu đã tìm lại). */
  async updateProgress(run: JourneyRun): Promise<boolean> {
    const t = run.trip;
    if (!t) return false;
    const p = { x: run.player.x + run.origin.x, y: run.player.y + run.origin.y };
    const pr = projectRoute(t.route, p, t.progress);
    if (pr.d < REROUTE_AT) {
      // cho lùi một chút (đi vòng lại) nhưng không nhảy xa
      t.progress = Math.max(t.progress - 30, pr.s);
      return false;
    }
    const g = await this.loadGraph();
    const a = nearestNode(g, p);
    const b = nearestNode(g, this.gate);
    const r = a >= 0 && b >= 0 ? findRoute(g, a, b, run.player.mode) : null;
    if (!r) return false;
    t.route = r;
    t.progress = 0;
    return true;
  }

  /** Quãng còn lại tới trường dọc tuyến (m). */
  remaining(run: JourneyRun): number {
    return run.trip ? Math.max(0, run.trip.route.length - run.trip.progress) : 0;
  }

  /**
   * Chỗ dừng nếu tua nhanh bây giờ: trước nút giao có đèn kế tiếp (≥ FF_MIN phía trước) hoặc tối đa FF_MAX; luôn chừa
   * FINAL_PLAY cuối tuyến. null: không tua được (gần trường / đoạn còn lại quá ngắn).
   */
  fastForwardTarget(run: JourneyRun): number | null {
    const t = run.trip;
    if (!t) return null;
    const end = t.route.length - FINAL_PLAY;
    const from = t.progress;
    if (end - from < FF_MIN) return null;
    let target = Math.min(end, from + FF_MAX);
    const sig = t.route.signals.find((x) => x - 40 >= from + FF_MIN && x - 40 <= target);
    if (sig !== undefined) target = sig - 40;
    return target;
  }

  /** Tua nhanh tới chỗ dừng: dựng cửa sổ ở đó, đặt học sinh trên vỉa hè / mép làn, cộng giờ theo quãng đã tua. */
  async fastForward(run: JourneyRun): Promise<{ run: JourneyRun; win: MapWindow } | null> {
    const t = run.trip;
    const target = this.fastForwardTarget(run);
    if (!t || target === null) return null;
    const dest = routePoint(t.route, target);
    const c = routePoint(t.route, Math.min(t.route.length, target + AHEAD * 0.8));
    const win = await this.buildWindow({ x: c.x, y: c.y });
    const at = placePlayer(win.map, run.player.mode, { x: dest.x - c.x, y: dest.y - c.y }, dest.h);
    const p = run.player;
    p.x = at.x;
    p.y = at.y;
    p.h = at.h;
    p.v = 0;
    const jumped = target - t.progress;
    t.skipped += jumped;
    t.progress = target;
    const next = new JourneyRun(win.map, {
      seed: (run.seed * 1664525 + 1013904223) >>> 0 || 1,
      mode: p.mode,
      origin: win.origin,
      gate: this.gateLocal(win.origin),
      carry: { player: p, time: run.time + jumped / TRIP_SPEED[p.mode], mistakes: run.mistakes, trip: t },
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
      carry: { player: p, time: prev.time, mistakes: prev.mistakes, trip: prev.trip },
      prewarm: SHIFT_PREWARM,
    });
  }
}
