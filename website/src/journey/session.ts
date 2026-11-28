// Bản đồ 10 km chơi theo "cửa sổ": chỉ dựng mạng làn / vỉa hè / nhà trong vòng WIN_R quanh một tâm; học sinh đi xa tâm
// quá SHIFT_AT thì dựng cửa sổ mới phía trước và chuyển người chơi + đồng hồ + sổ lỗi sang (xe cộ chạy sẵn lại).
// Thuần TypeScript. Toạ độ "toàn cục" = mét so với trường (tâm vùng dữ liệu).

import type { Vec2 } from "@/game/logic/geometry";
import { buildStreetKit, type StreetKit } from "./kit/frontage";
import { buildLayout, type MapLayout } from "./layout";
import type { OsmData } from "./osm";
import type { TravelMode } from "./player";
import { TileStore } from "./tiles";
import { buildJourneyMap, JourneyRun, NET_RADIUS, type JourneyMap } from "./world";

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

  /**
   * Bắt đầu lượt: chọn nhà trong cửa sổ quanh trường; nhà xa tâm thì dựng cửa sổ quanh nhà (lệch về phía trường) để học sinh
   * không phải chuyển cửa sổ ngay khi vừa xuất phát.
   */
  async startRun(home: MapWindow, mode: TravelMode, seed: number): Promise<{ run: JourneyRun; win: MapWindow }> {
    const pick = new JourneyRun(home.map, { seed, mode, origin: home.origin, gate: this.gateLocal(home.origin), prewarm: 0 });
    const p = pick.player;
    if (Math.hypot(p.x, p.y) < SHIFT_AT - 40) {
      return { run: new JourneyRun(home.map, { seed, mode, origin: home.origin, gate: this.gateLocal(home.origin) }), win: home };
    }
    const g = this.gateLocal(home.origin);
    const d = Math.hypot(g.x - p.x, g.y - p.y) || 1;
    const k = Math.min(AHEAD, d / 2) / d;
    const origin = { x: home.origin.x + p.x + (g.x - p.x) * k, y: home.origin.y + p.y + (g.y - p.y) * k };
    const win = await this.buildWindow(origin);
    p.x += home.origin.x - origin.x;
    p.y += home.origin.y - origin.y;
    const run = new JourneyRun(win.map, { seed, mode, origin, gate: this.gateLocal(origin), carry: { player: p, time: 0, mistakes: [] } });
    return { run, win };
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
      carry: { player: p, time: prev.time, mistakes: prev.mistakes },
      prewarm: SHIFT_PREWARM,
    });
  }
}
