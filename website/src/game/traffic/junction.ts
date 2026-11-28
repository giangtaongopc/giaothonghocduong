// Nút giao có đèn tín hiệu và "ô giữ chỗ" (reservation) – đặc tả 6.5. Thuần TypeScript.
//
// Vùng nút giao (giữa các vạch dừng, cộng một đoạn đầu các làn đi ra) chia thành lưới ô vuông.
// Mỗi đường đi qua nút (làn nối thẳng / rẽ) × loại xe × làn con biết nó QUÉT qua những ô nào:
// tính sẵn bằng cách cho một xe "ảo" chạy hết đường đi với đúng hình học thân xe của mô phỏng
// (kể cả rơ-moóc cắt vào trong cua), nới rộng thêm SWEEP_MARGIN cho an toàn.
//
// Luật cấp ô:
//  - Muốn qua vạch dừng phải giữ TẤT CẢ ô trên đường đi (giữ cả hoặc không giữ gì – không bao giờ
//    "giữ một phần rồi chờ phần còn lại", nên các xe không thể chờ nhau thành vòng tròn).
//  - Ô đang có xe khác giữ → dừng chờ trước vạch. Ngoại lệ: xe kia đi CÙNG làn nối (nối đuôi nhau
//    thành đoàn – khoảng cách giữa hai xe cùng làn đã có IDM lo).
//  - Ô được trả dần khi thân xe đã đi qua hẳn.
//  - Chỉ xin ô khi đèn xanh, hoặc đèn vàng mà không kịp dừng êm và kịp qua trước khi hết vàng.
//  - Rẽ trái nhường xe đi thẳng / rẽ phải ngược chiều; rẽ phải từ làn ô tô nhường xe ở làn bên phải
//    (xe máy đi thẳng / rẽ phải ở làn sát lề).
//  - Chỉ xe đầu hàng mới được xin ô; xe đã có ô mà bị xe chưa có ô chen lên trước thì trả ô.
//  - Chống đói: chờ ở vạch quá MAX_WAIT giây khi đèn xanh → được ưu tiên: không xe nào khác được cấp
//    ô trùng với đường đi của xe ưu tiên (trừ xe cùng làn nối) cho tới khi xe đó được cấp.
//
// Xe người chơi (GĐ3) xin ô theo đúng luật trên. Nhưng người chơi có thể không dừng (vượt đèn đỏ, cố đi khi
// ô đang bận): khi đó lúc qua vạch xe người chơi GIỮ CƯỠNG BỨC các ô trên đường đi (claim) – không xe máy
// tính nào được cấp ô trùng nữa, xe đã có ô mà chưa qua vạch thì trả ô và dừng lại nếu còn phanh kịp.

import { lanePoint, type JunctionConfig, type Lane, type Network } from "./network";
import { obbOverlap, setObb, makeObb, type Obb } from "./obb";
import type { Occupancy } from "./occupancy";
import { SignalPlan, type LightState } from "./signals";
import { articulatedAt, CONTAINER_KINEMATICS } from "./articulated";
import { CONTAINER_PLAYER } from "./player";
import { VEHICLE_SPECS } from "./specs";
import { alignTruck, driveTruck, setTruckGeometry, syncTruckLane } from "./truckDrive";
import { VEHICLE_TYPES, type VehicleType } from "./types";
import { pruneTrail, updateGeometry, Vehicle } from "./vehicle";

/** Nới rộng thân xe khi tính ô quét (m). */
export const SWEEP_MARGIN = 0.25;
/** Xe lái bằng pure pursuit (container người chơi): nới thêm cho sai lệch lúc vừa vào cua / tốc độ khác. */
const PURSUIT_MARGIN = 0.1;
/** Các tốc độ (tỉ lệ so với tốc độ cho phép của làn nối) dùng để quét đường đi của xe lái bằng pure pursuit. */
const PURSUIT_SPEEDS = [1, 0.6, 0.3];

export type Follower = Vehicle["follower"];
const SWEEP_STEP = 0.1;
/** Trả ô khi đã đi quá điểm rời ô thêm chừng này (m) – phòng rơ-moóc lệch chút ít so với lúc tính sẵn. */
const RELEASE_SLACK = 0.5;
/** Chờ ở vạch khi đèn xanh quá lâu (s) → được ưu tiên. */
export const MAX_WAIT = 8;
/** Đèn vàng mà không kịp qua vạch: dừng lại nếu phanh đều không quá mức này (m/s²). */
const B_STOP = 4.5;
/** Nhường: xe đi thẳng ngược chiều còn cách vạch dưới YIELD_D0 + v·YIELD_T thì chưa rẽ. */
const YIELD_T = 3.5;
const YIELD_D0 = 4;
/** Xe đứng chờ ở vạch: cách vạch dưới chừng này (m) và gần như đứng yên. */
const AT_LINE = 6;
/** Bị từ chối thì sau chừng này (s) mới xin lại (xe đang được ưu tiên vẫn xin mỗi bước). */
const RETRY = 0.1;

/** Khoảng cách tới vạch dừng (m) mà xe bắt đầu xin ô: đủ để phanh êm nếu bị từ chối. */
export function requestDistance(v: Vehicle): number {
  return (v.v * v.v) / (2 * v.spec.idm.b) + v.v + 10;
}

export interface SweepPath {
  conn: Lane;
  approach: Lane;
  exit: Lane;
  type: VehicleType;
  u: number;
  /** Các ô trên đường đi, sắp theo thứ tự được trả. */
  cells: Int32Array;
  /** Quãng đi được (tính từ vạch dừng, m) mà sau đó thân xe không còn chạm ô tương ứng. */
  release: Float64Array;
}

export interface Reservation {
  jn: JunctionState;
  path: SweepPath;
  /** Các ô path.cells[0..next) đã trả. */
  next: number;
  /** Được cấp lúc đèn xanh (đèn chuyển vàng mà còn dừng kịp thì trả lại). */
  atGreen: boolean;
  /** Giữ cưỡng bức (xe người chơi qua vạch khi chưa được cấp ô). */
  forced: boolean;
}

/** Quãng đường của cản trước tính từ vạch dừng dọc theo đường đi qua nút (âm: chưa tới vạch). */
export function pathProgress(v: Vehicle, p: SweepPath): number {
  if (v.lane === p.approach) return v.s - p.approach.length;
  if (v.lane === p.conn) return v.s;
  if (v.lane === p.exit) return p.conn.length + v.s;
  return Infinity;
}

const SIZE_ORDER: VehicleType[] = ["container", "bus", "truck", "car", "motorbike"];

/** Phần tĩnh của nút giao (hình học, lưới, ô quét tính sẵn) – dùng chung cho mọi mô phỏng trên cùng mạng đường. */
export class JunctionGeom {
  readonly cfg: JunctionConfig;
  readonly id: string;
  readonly plan: SignalPlan;
  readonly cell: number;
  /** Góc dưới-trái của lưới và số ô mỗi chiều. */
  readonly x0: number;
  readonly y0: number;
  readonly n: number;
  /** Ô thuộc vùng nút giao (1) hay không (0). */
  readonly active: Uint8Array;
  readonly approaches: Lane[];
  readonly connectors: Lane[];
  /** Dải đầu các làn đi ra nằm trong lưới. */
  readonly aprons: Obb[];
  private readonly groupByLane = new Map<Lane, string>();
  private readonly sweeps = new Map<number, SweepPath>();
  private yieldCache: Map<Lane, Lane[]> | null = null;
  private readonly cellObb = makeObb();

  constructor(cfg: JunctionConfig, net: Network) {
    this.cfg = cfg;
    this.id = cfg.id;
    this.plan = new SignalPlan(cfg.signal);
    this.cell = cfg.cell;
    this.connectors = net.lanes.filter((l) => l.junction === cfg.id);
    this.approaches = Object.keys(cfg.approaches).map((id) => net.byId.get(id) as Lane);
    for (const l of this.approaches) {
      const g = cfg.approaches[l.id];
      if (!this.plan.groups.includes(g)) throw new Error(`Nút giao ${cfg.id}: nhóm đèn ${g} không có trong chu kỳ`);
      this.groupByLane.set(l, g);
    }
    const ext = cfg.half + cfg.exitApron;
    // Số ô chẵn → ranh giới ô nằm ở tâm + k·cell: trùng vạch chia làn khi bề rộng làn là bội của cạnh ô
    this.n = 2 * Math.ceil(ext / cfg.cell);
    this.x0 = cfg.center.x - (this.n * cfg.cell) / 2;
    this.y0 = cfg.center.y - (this.n * cfg.cell) / 2;
    const exits = [...new Set(this.connectors.map((c) => c.next[0]))];
    this.aprons = exits.map((e) => {
      const p = lanePoint(e, cfg.exitApron / 2);
      return setObb(makeObb(), p.x, p.y, Math.atan2(p.ty, p.tx), cfg.exitApron / 2, e.width / 2);
    });
    this.active = new Uint8Array(this.n * this.n);
    for (let j = 0; j < this.n; j++) {
      for (let i = 0; i < this.n; i++) {
        const x = this.x0 + (i + 0.5) * cfg.cell;
        const y = this.y0 + (j + 0.5) * cfg.cell;
        if (this.inDomain(x, y)) this.active[j * this.n + i] = 1;
      }
    }
  }

  /** Điểm (x, y) có nằm trong vùng nút giao (giữa các vạch dừng hoặc dải đầu làn ra) không. */
  inDomain(x: number, y: number): boolean {
    const h = this.cfg.half;
    if (Math.abs(x - this.cfg.center.x) <= h && Math.abs(y - this.cfg.center.y) <= h) return true;
    for (const a of this.aprons) {
      const dx = x - a.cx;
      const dy = y - a.cy;
      if (Math.abs(dx * a.fx + dy * a.fy) <= a.hl && Math.abs(dx * a.fy - dy * a.fx) <= a.hw) return true;
    }
    return false;
  }

  groupOf(approach: Lane): string {
    return this.groupByLane.get(approach) as string;
  }

  /** Gọi cb(c) cho mọi ô thuộc vùng nút giao mà hộp o (nới rộng margin) chạm vào. */
  forCells(o: Obb, margin: number, cb: (c: number) => void): void {
    const ex = Math.abs(o.fx) * o.hl + Math.abs(o.fy) * o.hw + margin;
    const ey = Math.abs(o.fy) * o.hl + Math.abs(o.fx) * o.hw + margin;
    const i0 = Math.max(0, Math.floor((o.cx - ex - this.x0) / this.cell));
    const i1 = Math.min(this.n - 1, Math.floor((o.cx + ex - this.x0) / this.cell));
    const j0 = Math.max(0, Math.floor((o.cy - ey - this.y0) / this.cell));
    const j1 = Math.min(this.n - 1, Math.floor((o.cy + ey - this.y0) / this.cell));
    const h = this.cell / 2;
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const c = j * this.n + i;
        if (!this.active[c]) continue;
        setObb(this.cellObb, this.x0 + (i + 0.5) * this.cell, this.y0 + (j + 0.5) * this.cell, 0, h, h);
        if (obbOverlap(o, this.cellObb, margin)) cb(c);
      }
    }
  }

  /**
   * Ô quét của một đường đi (tính một lần rồi dùng lại). u: độ lệch ngang (làn con của xe máy).
   * follower: cách xe bám đường – xe lái bằng pure pursuit có vệt quét riêng (xem walkPursuit).
   */
  path(conn: Lane, type: VehicleType, u: number, follower: Follower = "lane"): SweepPath {
    const uk = Math.round(u * 100);
    const key = ((conn.index * 8 + VEHICLE_TYPES.indexOf(type)) * 10000 + uk + 5000) * 2 + (follower === "pursuit" ? 1 : 0);
    let p = this.sweeps.get(key);
    if (!p) {
      p = this.computeSweep(conn, type, uk / 100, follower);
      this.sweeps.set(key, p);
    }
    return p;
  }

  /** Các vị trí ngang hợp lệ khi qua nút của một loại xe trên làn nối (xe máy: từng làn con). */
  slots(conn: Lane, type: VehicleType): number[] {
    const a = conn.prev[0];
    return type === "motorbike" && a.subLanes.length > 0 ? a.subLanes : [0];
  }

  /** Vị trí ngang hợp lệ gần u nhất. */
  slotNear(conn: Lane, type: VehicleType, u: number): number {
    let best = 0;
    let d = Infinity;
    for (const x of this.slots(conn, type)) {
      if (Math.abs(x - u) < d) {
        d = Math.abs(x - u);
        best = x;
      }
    }
    return best;
  }

  /**
   * Cho một xe ảo chạy hết đường đi qua nút (walkPath); ghi lại mọi ô thân xe (nới rộng SWEEP_MARGIN)
   * chạm vào và quãng đi được lớn nhất lúc còn chạm ô đó.
   */
  private computeSweep(conn: Lane, type: VehicleType, u: number, follower: Follower = "lane"): SweepPath {
    const release = new Map<number, number>();
    const margin = follower === "pursuit" ? SWEEP_MARGIN + PURSUIT_MARGIN : SWEEP_MARGIN;
    const visit = () => {
      let leftAt = -1;
      // Chỉ tính "đã ra khỏi lưới" sau khi đã vào lưới: vạch dừng có thể nằm trước mép vùng nút vài mét (đường xiên
      // trên bản đồ thật) – bản đồ vẽ tay có vạch dừng trùng mép vùng nên không đổi gì.
      let entered = false;
      return (v: Vehicle, progress: number) => {
        if (progress < 0) return true;
        let touched = false;
        for (let i = 0; i < v.obbCount; i++) {
          this.forCells(v.obbs[i], margin, (c) => {
            touched = true;
            // Chạy nhiều lượt (pure pursuit ở nhiều tốc độ): giữ ô tới lúc trễ nhất
            release.set(c, Math.max(progress, release.get(c) ?? -Infinity));
          });
        }
        if (touched) {
          entered = true;
          leftAt = -1;
        } else if (entered && leftAt < 0) leftAt = progress;
        // Đã ra khỏi lưới được một quãng dài hơn thân xe → xong
        return !(leftAt >= 0 && progress - leftAt > v.length + 2);
      };
    };
    if (follower === "pursuit") {
      const vMax = Math.min(conn.speedLimit, CONTAINER_PLAYER.maxSpeed);
      for (const k of PURSUIT_SPEEDS) walkPursuit(conn, type, Math.max(vMax * k, 1.5), SWEEP_STEP, visit());
    } else walkPath(conn, type, u, SWEEP_STEP, visit());
    const cells = [...release.keys()].sort((a, b) => release.get(a)! - release.get(b)! || a - b);
    return {
      conn,
      approach: conn.prev[0],
      exit: conn.next[0],
      type,
      u,
      cells: Int32Array.from(cells),
      release: Float64Array.from(cells.map((c) => release.get(c)!)),
    };
  }

  /** Hai đường đi có chung ô nào không. */
  static overlap(a: SweepPath, b: SweepPath): boolean {
    const set = new Set(a.cells);
    for (const c of b.cells) if (set.has(c)) return true;
    return false;
  }

  /** Ô quét "lớn nhất" của một làn nối (loại xe to nhất được phép, mọi làn con) – để xét xung đột giữa các hướng. */
  widestPaths(conn: Lane): SweepPath[] {
    const type = SIZE_ORDER.find((t) => conn.allowed.has(t)) ?? VEHICLE_TYPES[0];
    return this.slots(conn, type).map((u) => this.path(conn, type, u));
  }

  /**
   * Các làn nối mà xe trên `conn` phải nhường (chỉ với làn rẽ):
   *  - rẽ trái nhường xe đi thẳng và rẽ phải của hướng khác cùng pha đèn (ngược chiều) có đường đi cắt nhau;
   *  - rẽ phải nhường xe đi thẳng / rẽ phải ở làn bên phải cùng chiều (xe máy ở làn sát lề).
   */
  yieldTo(conn: Lane): Lane[] {
    if (!this.yieldCache) {
      this.yieldCache = new Map();
      for (const x of this.connectors) {
        const list: Lane[] = [];
        if (x.turn !== "straight") {
          const ax = x.prev[0];
          for (const y of this.connectors) {
            const ay = y.prev[0];
            if (y === x || ay === ax || this.groupOf(ay) !== this.groupOf(ax)) continue;
            let rel = false;
            if (x.turn === "left") rel = ay.road !== ax.road && (y.turn === "straight" || y.turn === "right");
            else rel = ay.road === ax.road && isRightOf(ay, ax) && y.turn !== "left";
            if (!rel) continue;
            const px = this.widestPaths(x);
            const py = this.widestPaths(y);
            if (px.some((a) => py.some((b) => JunctionGeom.overlap(a, b)))) list.push(y);
          }
        }
        this.yieldCache.set(x, list);
      }
    }
    return this.yieldCache.get(conn) ?? [];
  }
}

/**
 * Cho một xe ảo (đúng hình học thân xe của mô phỏng, kể cả rơ-moóc) chạy từ trước vạch dừng của làn vào,
 * qua làn nối, sang làn ra, mỗi lần tiến `step` mét. cb(xe, quãng đi tính từ vạch dừng) trả false để dừng.
 */
export function walkPath(conn: Lane, type: VehicleType, u: number, step: number, cb: (v: Vehicle, progress: number) => boolean | void): void {
  const approach = conn.prev[0];
  const exit = conn.next[0];
  const v = new Vehicle();
  v.type = type;
  v.spec = VEHICLE_SPECS[type];
  v.lane = approach;
  v.nextLane = conn;
  v.u = u;
  v.v = 5;
  // Bắt đầu khi cả thân xe (kể cả rơ-moóc) còn ở làn vào, thẳng hàng; cản trước cách vạch 1 m
  v.s = approach.length - 1;
  updateGeometry(v, 0, true);
  for (;;) {
    v.s += step;
    // Dừng ở làn ra: làn ra có thể nối tiếp vào nút giao khác (bản đồ đường phố thật) – không quấn vòng mãi
    while (v.s >= v.lane.length && v.lane !== exit && v.lane.next.length > 0) {
      v.s -= v.lane.length;
      v.trail.unshift(v.lane);
      v.lane = v.lane === approach ? conn : exit;
      v.nextLane = v.lane === conn ? exit : null;
    }
    pruneTrail(v);
    updateGeometry(v, step);
    const progress = v.lane === approach ? v.s - approach.length : v.lane === conn ? v.s : conn.length + v.s;
    if (cb(v, progress) === false || (v.lane === exit && v.s > exit.length)) return;
  }
}

/**
 * Như walkPath nhưng xe container lái bằng động học thật (pure pursuit giữ làn – truckDrive.ts) ở tốc độ
 * không đổi `speed`: đường đi của đầu kéo và rơ-moóc giống hệt lúc người chơi lái trong mô phỏng.
 */
export function walkPursuit(conn: Lane, type: VehicleType, speed: number, step: number, cb: (v: Vehicle, progress: number) => boolean | void): void {
  const approach = conn.prev[0];
  const exit = conn.next[0];
  const v = new Vehicle();
  v.type = type;
  v.spec = VEHICLE_SPECS[type];
  v.follower = "pursuit";
  v.lane = approach;
  v.nextLane = conn;
  v.v = speed;
  // Bắt đầu thẳng hàng trên làn vào, cản trước cách vạch một thân xe (để lúc qua vạch xe đã ổn định)
  v.s = approach.length - v.spec.length;
  const kp = CONTAINER_KINEMATICS;
  const k = articulatedAt(0, 0, 0);
  alignTruck(v, k, kp);
  setTruckGeometry(v, k, kp);
  const dt = step / speed;
  for (;;) {
    driveTruck(v, k, kp, step, dt);
    syncTruckLane(v, k, kp);
    // Dừng ở làn ra: làn ra có thể nối tiếp vào nút giao khác (bản đồ đường phố thật) – không quấn vòng mãi
    while (v.s >= v.lane.length && v.lane !== exit && v.lane.next.length > 0) {
      v.s -= v.lane.length;
      v.trail.unshift(v.lane);
      v.lane = v.lane === approach ? conn : exit;
      v.nextLane = v.lane === conn ? exit : null;
    }
    pruneTrail(v);
    setTruckGeometry(v, k, kp);
    const progress = v.lane === approach ? v.s - approach.length : v.lane === conn ? v.s : conn.length + v.s;
    if (cb(v, progress) === false || (v.lane === exit && v.s > exit.length)) return;
  }
}

function isRightOf(a: Lane, b: Lane): boolean {
  for (let l = b.right?.lane; l; l = l.right?.lane) if (l === a) return true;
  return false;
}

const GEOMS = new WeakMap<Network, JunctionGeom[]>();

/** Phần tĩnh của các nút giao trong mạng đường (dựng một lần, lưu theo mạng). */
export function junctionGeoms(net: Network): JunctionGeom[] {
  let g = GEOMS.get(net);
  if (!g) {
    g = net.junctions.map((cfg) => new JunctionGeom(cfg, net));
    GEOMS.set(net, g);
  }
  return g;
}

export interface JunctionStats {
  grants: number;
  /** Lần cấp ô cho xe đã chờ quá MAX_WAIT (được ưu tiên). */
  priorityGrants: number;
  /** Trả ô trước khi qua vạch (đèn vàng dừng kịp / bị xe chưa có ô chen lên trước). */
  cancels: number;
  /** Lần chờ ở vạch lâu nhất khi đèn xanh (s). */
  maxWait: number;
  /** Lần xe người chơi qua vạch khi chưa được cấp ô (giữ cưỡng bức). */
  forcedClaims: number;
}

/** Bối cảnh mô phỏng mà nút giao cần đọc mỗi bước. */
export interface JunctionContext {
  time: number;
  dt: number;
  vehicles: readonly Vehicle[];
  occ: Occupancy;
  /** Xe người chơi (xin ô như xe máy tính) – null nếu không có. */
  player: Vehicle | null;
}

interface Candidate {
  v: Vehicle;
  gap: number;
  rank: number;
}

const TURN_ORDER = { straight: 0, right: 1, left: 2 } as const;

/** Phần động của nút giao trong MỘT mô phỏng: màu đèn hiện tại, ô đang bị giữ. */
export class JunctionState {
  readonly g: JunctionGeom;
  /** Làn nối của các xe đang giữ ô (chỉ số làn, −1: ô trống). */
  readonly holderConn: Int32Array;
  /** Số xe đang giữ ô. */
  readonly holders: Int32Array;
  readonly stats: JunctionStats = { grants: 0, priorityGrants: 0, cancels: 0, maxWait: 0, forcedClaims: 0 };
  /** Số lượt giữ cưỡng bức trên từng ô (xe người chơi đi vào khi chưa được cấp). */
  readonly forced: Int32Array;
  private forcedCells = 0;
  private readonly lights = new Map<string, LightState>();
  /** Đánh dấu ô thuộc đường đi của xe ưu tiên trong bước hiện tại (bước nào, làn nối nào). */
  private readonly prioStamp: Int32Array;
  private readonly prioConn: Int32Array;
  private stamp = 0;
  private readonly cands: Candidate[] = [];

  constructor(g: JunctionGeom) {
    this.g = g;
    const n = g.n * g.n;
    this.holderConn = new Int32Array(n).fill(-1);
    this.holders = new Int32Array(n);
    this.forced = new Int32Array(n);
    this.prioStamp = new Int32Array(n);
    this.prioConn = new Int32Array(n);
    for (const grp of g.plan.groups) this.lights.set(grp, { color: "red", remaining: 0 });
  }

  light(approach: Lane): LightState {
    return this.lights.get(this.g.groupOf(approach)) as LightState;
  }

  lightOfGroup(group: string): LightState {
    return this.lights.get(group) as LightState;
  }

  /** Cập nhật màu đèn theo thời gian mô phỏng. */
  updateLights(t: number): void {
    for (const [grp, st] of this.lights) this.g.plan.state(grp, t, st);
  }

  /** Xe đang chờ ở làn vào nút này cần dừng trước vạch không (chưa có ô và: đèn không xanh, hoặc đã tới gần mà chưa được cấp). */
  mustStop(v: Vehicle): boolean {
    const conn = v.nextLane;
    if (!conn || conn.junction !== this.g.id) return false;
    if (v.res && v.res.path.conn === conn) return false;
    if (this.light(v.lane).color !== "green") return true;
    return v.lane.length - v.s <= requestDistance(v);
  }

  /** Một bước: trả ô đã đi qua, huỷ ô của xe phải dừng, cấp ô cho xe đang xin. */
  step(ctx: JunctionContext): void {
    this.updateLights(ctx.time);
    this.stamp++;
    // 1. Trả dần ô; huỷ ô của xe chưa qua vạch mà nay phải dừng
    for (const v of ctx.vehicles) {
      const r = v.res;
      if (!r || r.jn !== this) continue;
      const prog = pathProgress(v, r.path);
      if (prog >= 0) v.waitT = 0; // đã qua vạch
      else if (this.shouldCancel(v, r, ctx)) {
        this.release(v, r.path.cells.length);
        this.stats.cancels++;
        continue;
      }
      let k = r.next;
      while (k < r.path.cells.length && r.path.release[k] + RELEASE_SLACK < prog) k++;
      // Đường đi không chạm ô nào (rẽ ôm sát góc nằm ngoài lưới – bản đồ thật): qua vạch là trả, không giữ mãi
      if (k > r.next || (r.path.cells.length === 0 && prog >= 0)) this.release(v, k);
    }
    // 2. Gom xe đang xin ô
    const cands = this.cands;
    cands.length = 0;
    for (const v of ctx.vehicles) {
      if ((v.controller !== "ai" && v !== ctx.player) || v.res || v.lc) continue;
      const conn = v.nextLane;
      if (!conn || conn.junction !== this.g.id || v.lane !== conn.prev[0]) continue;
      const gap = v.lane.length - v.s;
      if (gap > requestDistance(v)) continue;
      const lt = this.light(v.lane);
      if (lt.color === "red") continue;
      if (!this.isFrontOfQueue(v, ctx.occ)) {
        v.waitT = 0;
        continue;
      }
      if (lt.color === "green" && gap < AT_LINE && v.v < 0.5) v.waitT += ctx.dt;
      if (v.waitT > this.stats.maxWait) this.stats.maxWait = v.waitT;
      if (!this.lightPermits(v, gap)) continue;
      const rank = v.waitT > MAX_WAIT ? v.waitT : 0;
      if (rank === 0 && ctx.time < v.resRetry) continue;
      cands.push({ v, gap, rank });
    }
    // Ưu tiên trước (chờ lâu nhất trước), rồi đi thẳng → rẽ phải → rẽ trái, gần vạch trước, id nhỏ trước
    cands.sort(
      (a, b) =>
        b.rank - a.rank ||
        TURN_ORDER[a.v.nextLane!.turn] - TURN_ORDER[b.v.nextLane!.turn] ||
        a.gap - b.gap ||
        a.v.id - b.v.id,
    );
    // 3. Cấp ô
    for (const c of cands) {
      const v = c.v;
      const conn = v.nextLane as Lane;
      const path = this.g.path(conn, v.type, this.g.slotNear(conn, v.type, v.u), v.follower);
      const priority = c.rank > 0;
      const ok =
        this.exitHasSpace(v, path, ctx.occ) && (priority || !this.mustYield(v, conn, ctx.occ)) && this.cellsFree(path) && !this.blockedByPriority(path);
      if (ok) {
        this.grant(v, path);
        if (priority) this.stats.priorityGrants++;
      } else if (!priority) {
        v.resRetry = ctx.time + RETRY;
      } else {
        // Giữ chỗ "trên giấy" cho xe ưu tiên: xe hạng thấp hơn không được cấp ô trùng đường đi
        for (const cell of path.cells) {
          if (this.prioStamp[cell] !== this.stamp) {
            this.prioStamp[cell] = this.stamp;
            this.prioConn[cell] = conn.index;
          }
        }
      }
    }
  }

  /** Gỡ toàn bộ ô của xe (xe bị gỡ khỏi mô phỏng, hoặc người chơi đổi ý trước vạch). */
  drop(v: Vehicle): void {
    if (v.res && v.res.jn === this) this.release(v, v.res.path.cells.length);
  }

  /**
   * Xe người chơi qua vạch vào làn nối `conn` mà chưa được cấp ô của làn nối đó: giữ cưỡng bức mọi ô trên
   * đường đi. Ô giữ cưỡng bức chặn mọi lần cấp ô khác; trả dần như ô thường khi thân xe đã đi qua.
   */
  claim(v: Vehicle, conn: Lane): void {
    if (v.res) this.drop(v);
    const path = this.g.path(conn, v.type, this.g.slotNear(conn, v.type, v.u), v.follower);
    for (const c of path.cells) {
      if (this.forced[c]++ === 0) this.forcedCells++;
    }
    v.res = { jn: this, path, next: 0, atGreen: false, forced: true };
    this.stats.forcedClaims++;
  }

  // -------------------------------------------------------------------------

  private grant(v: Vehicle, path: SweepPath): void {
    const ci = path.conn.index;
    for (const c of path.cells) {
      this.holders[c]++;
      this.holderConn[c] = ci;
    }
    v.res = { jn: this, path, next: 0, atGreen: this.light(path.approach).color === "green", forced: false };
    this.stats.grants++;
  }

  /** Trả các ô path.cells[res.next..k). Trả hết thì xe không còn giữ ô. */
  private release(v: Vehicle, k: number): void {
    const r = v.res as Reservation;
    for (let i = r.next; i < k; i++) {
      const c = r.path.cells[i];
      if (r.forced) {
        if (--this.forced[c] === 0) this.forcedCells--;
      } else if (--this.holders[c] === 0) this.holderConn[c] = -1;
    }
    r.next = k;
    if (k >= r.path.cells.length) v.res = null;
  }

  private cellsFree(path: SweepPath): boolean {
    const ci = path.conn.index;
    for (const c of path.cells) if (this.holders[c] > 0 && this.holderConn[c] !== ci) return false;
    if (this.forcedCells > 0) for (const c of path.cells) if (this.forced[c] > 0) return false;
    return true;
  }

  /** Phần đường đi chưa qua của r có trùng ô đang bị giữ cưỡng bức không. */
  private hitsForced(r: Reservation): boolean {
    if (this.forcedCells === 0 || r.forced) return false;
    for (let k = r.next; k < r.path.cells.length; k++) if (this.forced[r.path.cells[k]] > 0) return true;
    return false;
  }

  private blockedByPriority(path: SweepPath): boolean {
    const ci = path.conn.index;
    for (const c of path.cells) if (this.prioStamp[c] === this.stamp && this.prioConn[c] !== ci) return true;
    return false;
  }

  /** Không có xe nào chưa được cấp ô đứng trước mình trong cùng hàng (cùng làn, dải ngang chồng nhau). */
  private isFrontOfQueue(v: Vehicle, occ: Occupancy): boolean {
    const me = v.entries[0];
    if (!me) return true;
    for (const o of occ.lists[v.lane.index]) {
      if (o.veh === v || o.mid <= me.mid) continue;
      if (o.uL >= me.uR + 0.2 || o.uR <= me.uL - 0.2) continue;
      if (!o.veh.res || o.veh.res.jn !== this) return false;
    }
    return true;
  }

  /** Gia tốc phanh đều cần để dừng trước vạch (m/s²). */
  private stopDecel(v: Vehicle, gap: number): number {
    const d = gap - 0.5;
    return d <= 0 ? (v.v > 0.1 ? Infinity : 0) : (v.v * v.v) / (2 * d);
  }

  /** Còn kịp qua vạch trước khi hết đèn vàng (giữ tốc độ hiện tại). */
  private beatsYellow(v: Vehicle, gap: number, lt: LightState): boolean {
    return lt.color === "yellow" && gap / Math.max(v.v, 0.1) <= lt.remaining - 0.1;
  }

  /**
   * Xe rẽ trái đã đứng chờ ở vạch trong pha xanh (nhường xe ngược chiều) được rẽ nốt khi đèn vàng
   * nếu tăng tốc từ chỗ đang đứng vẫn qua vạch kịp trước khi hết vàng (xe ngược chiều lúc này đã dừng).
   */
  private clearanceTurn(v: Vehicle, gap: number, lt: LightState): boolean {
    if (lt.color !== "yellow" || v.nextLane?.turn !== "left" || v.waitT <= 0 || gap >= AT_LINE) return false;
    const a = 0.8 * v.spec.idm.aMax;
    const t = (-v.v + Math.sqrt(v.v * v.v + 2 * a * Math.max(gap, 0))) / a;
    return t + 0.3 < lt.remaining;
  }

  private lightPermits(v: Vehicle, gap: number): boolean {
    const lt = this.light(v.lane);
    if (lt.color === "green") return true;
    if (lt.color === "red") return false;
    // Vàng: dừng êm được thì dừng; không thì đi tiếp nếu kịp qua vạch trước khi hết vàng
    const d = this.stopDecel(v, gap);
    if (d > v.spec.idm.b && this.beatsYellow(v, gap, lt)) return true;
    if (d > B_STOP) return true; // không thể dừng (với đèn vàng ≥ 3 s thì khi đó luôn kịp qua)
    return this.clearanceTurn(v, gap, lt);
  }

  /** Xe đã có ô nhưng chưa qua vạch: có phải trả ô để dừng lại không. */
  private shouldCancel(v: Vehicle, r: Reservation, ctx: JunctionContext): boolean {
    // Bị xe chưa có ô chen lên trước (vd. chuyển làn vào) → trả ô, chờ tới lượt
    if (!this.isFrontOfQueue(v, ctx.occ)) return true;
    // Xe người chơi đã lao vào nút trên đường đi của mình → dừng lại nếu còn phanh kịp
    if (this.hitsForced(r) && this.stopDecel(v, v.lane.length - v.s) <= B_STOP) return true;
    // Ô cấp lúc đèn vàng (đã tính kịp qua) thì giữ
    if (!r.atGreen) return false;
    const lt = this.light(v.lane);
    if (lt.color === "green") return false;
    const gap = v.lane.length - v.s;
    if (this.clearanceTurn(v, gap, lt)) return false;
    const d = this.stopDecel(v, gap);
    if (d <= v.spec.idm.b) return true; // dừng êm được → dừng
    if (this.beatsYellow(v, gap, lt)) return false; // kịp qua trước khi hết vàng
    return d <= B_STOP; // không kịp qua → phanh mạnh hơn mà dừng
  }

  /** Làn ra còn chỗ (không đứng chờ trong nút vì đầu làn ra đang ùn). */
  private exitHasSpace(v: Vehicle, path: SweepPath, occ: Occupancy): boolean {
    const need = this.g.cfg.exitApron + v.length + v.spec.idm.s0 + 2;
    for (const o of occ.lists[path.exit.index]) {
      if (o.veh !== v && o.sR < need && o.veh.v < 1) return false;
    }
    return true;
  }

  /** Có xe hướng được ưu tiên hơn sắp tới vạch không (rẽ phải nhường). */
  private mustYield(v: Vehicle, conn: Lane, occ: Occupancy): boolean {
    for (const y of this.g.yieldTo(conn)) {
      const a = y.prev[0];
      const lt = this.light(a);
      if (lt.color === "red") continue;
      for (const o of occ.lists[a.index]) {
        const w = o.veh;
        if (o.kind !== "main" || w === v || w.nextLane !== y || w.res) continue;
        const gap = a.length - w.s;
        if (gap < 0) continue;
        if (lt.color === "yellow" && this.stopDecel(w, gap) <= w.spec.idm.b) continue;
        if (gap < YIELD_D0 + w.v * YIELD_T) return true;
      }
    }
    return false;
  }
}
