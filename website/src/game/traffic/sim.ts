// Mô phỏng giao thông nền: xe bám làn (IDM), chuyển làn khi an toàn (MOBIL), sinh/huỷ xe có tái sử dụng.
// Thuần TypeScript – không phụ thuộc React/three/DOM, không dùng Math.random → cùng seed cho cùng kết quả.
//
// Bước mô phỏng CỐ ĐỊNH DT = 1/60 s, tách khỏi tốc độ khung hình bằng bộ tích luỹ (advance):
// máy 30 FPS hay 144 FPS đều cho cùng một chuỗi trạng thái; khi vẽ thì nội suy giữa hai bước (alpha).

import { Rng } from "../logic/random";
import { idmAccel, integrateMotion, safeEntrySpeed, type Motion } from "./idm";
import { junctionGeoms, pathProgress, JunctionState } from "./junction";
import { effectiveV0, evaluateTarget, laneTargets, lateralProfile, lateralRate } from "./laneChange";
import type { Lane, Network } from "./network";
import { obbOverlap } from "./obb";
import { emptyScan, Occupancy } from "./occupancy";
import { articulatedAt, CONTAINER_KINEMATICS } from "./articulated";
import { alignTruck, driveTruck, setTruckGeometry, syncTruckLane } from "./truckDrive";
import {
  CONTAINER_PLAYER,
  emptyCommand,
  MOTORBIKE_PLAYER,
  playerAccel,
  playerRoute,
  type LaneBlockReason,
  type PlayerSettings,
  type PlayerState,
} from "./player";
import { B_MAX, DEFAULT_MIX, VEHICLE_SPECS } from "./specs";
import { VEHICLE_TYPES, type Controller, type DriveState, type Intent, type Signal, type VehicleType } from "./types";
import { copyPose, pruneTrail, updateGeometry, Vehicle } from "./vehicle";

export const DT = 1 / 60;
/** Mỗi xe cân nhắc chuyển làn mỗi 0,5 s (lệch pha ngẫu nhiên giữa các xe). */
const DECISION_INTERVAL = 0.5;
/** Xi nhan phải bật ít nhất 1 s trước khi bắt đầu lượn (đặc tả 6.4). */
export const MIN_SIGNAL = 1.0;
/** Chờ khoảng trống quá lâu thì tắt xi nhan, thôi chuyển làn. */
const MAX_SIGNAL_WAIT = 6;
const MIN_CHANGE_SPEED = 2;
/**
 * Độ dốc lượn ngang tối đa (tốc độ ngang / tốc độ dọc ≈ tan góc chéo của thân xe). Đi chậm thì lượn lâu hơn –
 * xe dài bò chậm trong hàng chờ mà lượn nhanh sẽ phải xoay chéo, mũi xe chĩa sang tận làn bên kia.
 */
const MAX_LC_SLOPE = 0.2;
/** Lưới an toàn: không bao giờ tiến sát xe phía trước hơn mức này (m). */
const CLAMP_GAP = 0.3;
const LOOKAHEAD = 150;
const SPAWN_INTERVAL = 0.1;
/** Xe đặt theo kịch bản phải cách mọi xe khác ít nhất chừng này (m). */
const PLACE_MARGIN = 0.25;
/** Khoảng cách sinh xe = khoảng cách cân bằng × hệ số này (< 1: hơi dày để số xe luôn chạm mức đặt). */
const SPAWN_SPACING_FACTOR = 0.6;
/** Bật xi nhan rẽ khi còn cách vạch dừng chừng này (m). */
const TURN_SIGNAL_DIST = 50;
/** Xe người chơi tự hãm trước khúc cua khi cần giảm tốc mạnh hơn mức này (m/s²). */
const CURVE_ASSIST = 1.2;
/** Đặt lại xe người chơi: cần trống chừng này phía trước / phía sau (m). */
const PLACE_FRONT = 12;
const PLACE_BACK = 18;

/** Chiều dài đường đi từ một làn đầu vào tới hết mạng (theo làn nối tiếp đầu tiên). */
function routeLength(entry: Lane): number {
  let len = 0;
  const seen = new Set<Lane>();
  for (let l: Lane | undefined = entry; l && !seen.has(l); l = l.next[0]) {
    seen.add(l);
    len += l.length;
  }
  return len;
}

export interface SimOptions {
  seed: number;
  /** Số xe máy tính muốn duy trì. */
  targetCount: number;
  /** Tỉ lệ loại xe (không cần cộng đủ 1). */
  mix?: Partial<Record<VehicleType, number>>;
  /** Kiểm tra chồng xe (OBB) sau mỗi bước – cho test và trang demo. */
  checkInvariants?: boolean;
}

export interface SimStats {
  spawned: number;
  despawned: number;
  laneChanges: number;
  /** Số lần lượn khi xi nhan chưa đủ 1 s (phải luôn bằng 0). */
  signalTooShort: number;
  /** Số lần lưới an toàn phải can thiệp vì IDM phanh không kịp (mong muốn bằng 0). */
  emergencyBrakes: number;
  /** Số lần lượn bị kết thúc ép buộc vì hết làn (mong muốn bằng 0). */
  forcedManeuverEnd: number;
  /** Số cặp xe có thân chồng nhau đã phát hiện (chỉ khi checkInvariants; phải bằng 0). */
  overlaps: number;
  /** Khoảng cách đầu–đuôi nhỏ nhất giữa hai xe cùng hàng đã gặp (m). */
  minGap: number;
  /** Thời gian đứng yên liên tục lâu nhất của một xe (s). */
  maxStopped: number;
  /** Như trên nhưng chỉ tính lúc đèn của làn đang xanh hoặc làn không có đèn (s) – phát hiện kẹt cứng. */
  maxStoppedGreen: number;
  /** Số lần xe máy tính qua vạch dừng khi đèn đỏ (phải bằng 0). */
  redLightRuns: number;
  /** Số lần xe vào nút giao mà không giữ ô (phải bằng 0). */
  unreservedEntries: number;
}

export type SimEventKind =
  | "spawn"
  | "despawn"
  | "signal"
  | "cancel"
  | "laneChangeStart"
  | "laneChangeEnd"
  | "overlap"
  /** Cản trước qua vạch dừng, vào làn nối trong nút giao. */
  | "enterJunction"
  /** Xe người chơi qua vạch dừng khi đèn đỏ. */
  | "redLight"
  /** Xe người chơi qua vạch dừng khi đèn vàng (lớp chấm điểm xét còn kịp dừng êm hay không). */
  | "yellowLight"
  /** Xe người chơi bắt đầu chạm một xe khác. */
  | "collision"
  /** Lệnh chuyển làn của người chơi bị bỏ qua (reason cho biết vì sao). */
  | "laneChangeBlocked"
  /** Người chơi bật / tắt xi nhan (dir: hướng đang bật, không có = tắt). */
  | "blinker";

export interface SimEvent {
  t: number;
  kind: SimEventKind;
  id: number;
  /** Với laneChangeStart: xi nhan đã bật bao lâu (s). */
  signalFor?: number;
  dir?: "left" | "right";
  other?: number;
  /** laneChangeStart của người chơi: làn đích lúc đó không đủ khoảng trống an toàn. */
  unsafe?: boolean;
  reason?: LaneBlockReason;
}

export interface AddVehicleOptions {
  type: VehicleType;
  laneId: string;
  /** Vị trí cản trước dọc theo làn (m). */
  s: number;
  /** Độ lệch ngang so với tim làn (m, dương = bên phải). */
  u?: number;
  /** Tốc độ ban đầu (m/s). */
  v?: number;
  /** Tốc độ mong muốn (m/s) – mặc định theo loại xe và giới hạn của làn. */
  v0?: number;
  controller?: Controller;
  politeness?: number;
  variant?: number;
}

export interface PlaceOptions extends AddVehicleOptions {
  /** Cần trống chừng này phía trước cản trước / phía sau đuôi xe (m). */
  clearFront: number;
  clearBack: number;
  /** Gỡ xe máy tính thường đang chiếm đoạn đó (chỉ khi màn hình đang mờ). */
  evict?: boolean;
}

export interface AddPlayerOptions {
  type?: VehicleType;
  laneId: string;
  s: number;
  u?: number;
  v?: number;
  settings?: PlayerSettings;
}

export interface VehicleSnapshot {
  id: number;
  type: VehicleType;
  laneId: string;
  s: number;
  u: number;
  v: number;
  a: number;
  signal: Signal;
  state: DriveState;
}

function newStats(): SimStats {
  return {
    spawned: 0,
    despawned: 0,
    laneChanges: 0,
    signalTooShort: 0,
    emergencyBrakes: 0,
    forcedManeuverEnd: 0,
    overlaps: 0,
    minGap: Infinity,
    maxStopped: 0,
    maxStoppedGreen: 0,
    redLightRuns: 0,
    unreservedEntries: 0,
  };
}

/** Hai xe có thân (đầu kéo / rơ-moóc) chồng nhau không. margin > 0: yêu cầu cách nhau ít nhất chừng đó. */
export function vehiclesOverlap(a: Vehicle, b: Vehicle, margin = 0): boolean {
  for (let i = 0; i < a.obbCount; i++) {
    for (let j = 0; j < b.obbCount; j++) if (obbOverlap(a.obbs[i], b.obbs[j], margin)) return true;
  }
  return false;
}

export class TrafficSim {
  readonly net: Network;
  /** Xe đang chạy, luôn theo thứ tự id tăng dần (để mô phỏng tất định). */
  readonly vehicles: Vehicle[] = [];
  readonly stats: SimStats = newStats();
  /** Các nút giao (đèn tín hiệu + ô giữ chỗ). */
  readonly junctions: JunctionState[];
  tick = 0;
  /** Tỉ lệ nội suy giữa bước trước và bước hiện tại khi vẽ (0..1). */
  alpha = 1;
  targetCount: number;
  checkInvariants: boolean;
  onEvent: ((e: SimEvent) => void) | null = null;
  /** Xe người chơi (null nếu mô phỏng chỉ có xe máy tính). */
  player: PlayerState | null = null;
  /** Gọi đầu mỗi bước cố định – chế độ tự lái ghi lệnh ở đây để lái theo đúng từng bước (như trong test). */
  onBeforeStep: (() => void) | null = null;
  /** Gọi cuối mỗi bước cố định – lớp kịch bản / chấm điểm đọc trạng thái mới ở đây (GĐ5). */
  onAfterStep: (() => void) | null = null;
  /**
   * Vật cản ngoài mô phỏng (người đi bộ, người chơi đi bộ / đạp xe – game Hành trình đến trường): trả về khoảng cách
   * (m) từ cản trước tới vật cản đứng yên phía trước mà tài xế thấy, Infinity nếu không có. null: không dùng (mặc định).
   */
  obstacleGap: ((v: Vehicle) => number) | null = null;

  private readonly rng: Rng;
  private readonly occ: Occupancy;
  /** Theo chỉ số làn: nút giao mà làn này đi vào (null nếu không phải làn vào nút). */
  private readonly approachJn: (JunctionState | null)[];
  private readonly pool: Vehicle[] = [];
  private readonly mixItems: [VehicleType, number][];
  private readonly entryWait: number[];
  private readonly motion: Motion = { ds: 0, v: 0 };
  private readonly scanRes = emptyScan();
  /** Theo chỉ số làn đầu vào: tỉ lệ số xe dự kiến, chiều dài đường đi, tỉ lệ loại xe, hệ số giãn cách ngẫu nhiên. */
  private readonly entryShare: number[];
  private readonly entryRoute: number[];
  private readonly entryMix: [VehicleType, number][][];
  private readonly entryJitter: number[];
  /** Theo chỉ số làn đầu vào: hệ số tăng mật độ sinh xe (1 = bình thường). */
  private readonly entryBoost: number[];
  private rr = 0;
  private nextId = 1;
  private acc = 0;
  private spawnWait = 0;
  private cur: Vehicle | null = null;

  constructor(net: Network, opts: SimOptions) {
    this.net = net;
    this.rng = new Rng(opts.seed);
    this.targetCount = opts.targetCount;
    this.checkInvariants = opts.checkInvariants ?? false;
    this.occ = new Occupancy(net);
    this.junctions = junctionGeoms(net).map((g) => new JunctionState(g));
    this.approachJn = net.lanes.map(() => null);
    for (const jn of this.junctions) for (const a of jn.g.approaches) this.approachJn[a.index] = jn;
    for (const jn of this.junctions) jn.updateLights(0);
    this.entryWait = net.lanes.map(() => 0);
    const mix = { ...DEFAULT_MIX, ...opts.mix };
    // Chỉ giữ loại xe có làn đầu vào cho phép
    this.mixItems = VEHICLE_TYPES.filter((t) => (mix[t] ?? 0) > 0 && net.entries.some((l) => l.allowed.has(t))).map(
      (t) => [t, mix[t] ?? 0] as [VehicleType, number],
    );
    // Mỗi loại xe chia đều cho các làn đầu vào cho phép nó → tỉ lệ xe của từng làn đầu vào
    this.entryShare = net.lanes.map(() => 0);
    this.entryMix = net.lanes.map(() => []);
    const total = this.mixItems.reduce((a, [, w]) => a + w, 0) || 1;
    for (const [t, w] of this.mixItems) {
      const lanes = net.entries.filter((l) => l.allowed.has(t));
      for (const l of lanes) {
        this.entryShare[l.index] += w / lanes.length / total;
        this.entryMix[l.index].push([t, w / lanes.length]);
      }
    }
    this.entryRoute = net.lanes.map((l) => routeLength(l));
    this.entryJitter = net.lanes.map(() => 1);
    this.entryBoost = net.lanes.map(() => 1);
  }

  /** Thời gian mô phỏng (s), tính từ số bước nên không bị cộng dồn sai số. */
  get time(): number {
    return this.tick * DT;
  }

  setTargetCount(n: number): void {
    this.targetCount = Math.max(0, Math.round(n));
  }

  /**
   * Sinh xe dày hơn ở một số làn đầu vào (id làn → hệ số, vd. nhánh đường người chơi đang đi, để luôn có xe
   * phía sau hiện trong gương); các làn khác về bình thường. Đối tượng rỗng: tắt.
   */
  setSpawnBoost(boosts: Readonly<Record<string, number>>): void {
    this.entryBoost.fill(1);
    for (const [id, factor] of Object.entries(boosts)) {
      const l = this.net.byId.get(id);
      if (l) this.entryBoost[l.index] = Math.max(factor, 0.1);
    }
  }

  /**
   * Tiến mô phỏng theo thời gian thực của khung hình (bộ tích luỹ). Trả về alpha để nội suy khi vẽ.
   * maxSteps chặn số bước mỗi khung hình (máy quá chậm thì bỏ bớt thay vì treo trang).
   */
  advance(dtReal: number, maxSteps = 8): number {
    this.acc += Math.max(0, dtReal);
    let n = 0;
    while (this.acc >= DT - 1e-9 && n < maxSteps) {
      this.step();
      this.acc -= DT;
      n++;
    }
    if (this.acc >= DT) this.acc = 0;
    this.alpha = Math.min(1, Math.max(0, this.acc / DT));
    return this.alpha;
  }

  /** Chạy nhanh (không vẽ) – để đường có sẵn xe khi mở trang. */
  warmup(seconds: number): void {
    const n = Math.round(seconds / DT);
    for (let i = 0; i < n; i++) this.step();
    for (const v of this.vehicles) copyPose(v.prev, v.pose);
    this.alpha = 1;
  }

  /** Một bước mô phỏng cố định. */
  step(): void {
    if (this.onBeforeStep) this.onBeforeStep();
    const vs = this.vehicles;
    // 1. Đăng ký chiếm chỗ theo hình học hiện tại
    this.occ.reset(vs);
    for (const v of vs) this.occ.register(v);
    // 1a. Xe người chơi: đọc lệnh (xi nhan, chuyển làn, hướng đi ở nút giao) trên cùng ảnh chiếm chỗ mà
    //     xe máy tính sắp dùng – xe máy tính trong bước này đã thấy ngay xe người chơi bắt đầu lượn
    if (this.player) this.playerControl(this.player);
    // 1b. Nút giao: màu đèn, trả ô đã đi qua, cấp ô cho xe đang chờ
    const pv = this.player ? this.player.vehicle : null;
    for (const jn of this.junctions) jn.step({ time: this.time, dt: DT, vehicles: vs, occ: this.occ, player: pv });
    // 2. Gia tốc dọc (IDM) – tính hết rồi mới tích phân (cập nhật đồng bộ)
    for (const v of vs) if (v.controller === "ai") this.computeAccel(v);
    // 3. Chuyển làn – xét tuần tự; xe bắt đầu lượn được đăng ký lại ngay để xe sau thấy
    for (const v of vs) if (v.controller === "ai") this.laneChangeLogic(v);
    for (const v of vs) if (v.controller === "ai") this.turnSignal(v);
    // 4. Tích phân + chuyển sang làn nối tiếp + hình học mới
    for (const v of vs) {
      copyPose(v.prev, v.pose);
      const ds = v.controller === "ai" ? this.integrate(v) : v === pv ? this.integratePlayer(this.player as PlayerState) : 0;
      this.advanceLane(v);
      const truck = v === pv ? (this.player as PlayerState).truck : null;
      if (truck) setTruckGeometry(v, truck, (this.player as PlayerState).kin ?? CONTAINER_KINEMATICS);
      else updateGeometry(v, ds);
    }
    this.tick++;
    if (this.player) this.detectContacts(this.player);
    // 5. Huỷ xe đã chạy hết mạng đường (đưa về pool)
    for (let i = vs.length - 1; i >= 0; i--) {
      const v = vs[i];
      if (v.controller === "ai" && v.lane.next.length === 0 && v.s - v.length >= v.lane.length) {
        this.dropReservation(v);
        vs.splice(i, 1);
        this.pool.push(v);
        this.stats.despawned++;
        this.emit("despawn", v.id);
      }
    }
    // 6. Sinh xe ở đầu làn
    this.spawnStep();
    // 7. Bất biến
    if (this.checkInvariants) this.checkOverlaps();
    if (this.onAfterStep) this.onAfterStep();
  }

  /**
   * Đặt một xe vào vị trí cho trước (kịch bản, xe người chơi, vật cản…).
   * Trả về null nếu chỗ đó đang có xe khác – xe kịch bản không bao giờ được xuyên qua xe khác.
   * controller = "player": mô phỏng không tự di chuyển xe này, nhưng xe máy tính vẫn coi nó là
   * "xe phía trước" và tự phanh khi bị chắn (đặc tả 6.7).
   */
  addVehicle(o: AddVehicleOptions): Vehicle | null {
    const lane = this.net.byId.get(o.laneId);
    if (!lane) throw new Error(`Không có làn ${o.laneId}`);
    const spec = VEHICLE_SPECS[o.type];
    const v = this.pool.pop() ?? new Vehicle();
    this.resetVehicle(v, o.type, lane, o.u ?? 0, o.v ?? 0, o.v0 ?? Math.min(spec.idm.v0, lane.speedLimit));
    v.controller = o.controller ?? "ai";
    v.s = o.s;
    v.politeness = o.politeness ?? (spec.laneChange.politeness[0] + spec.laneChange.politeness[1]) / 2;
    v.variant = o.variant ?? 0;
    v.nextDecision = this.time;
    v.cooldown = 0;
    updateGeometry(v, 0, true);
    copyPose(v.prev, v.pose);
    for (const other of this.vehicles) {
      if (vehiclesOverlap(v, other, PLACE_MARGIN)) {
        this.pool.push(v);
        return null;
      }
    }
    this.vehicles.push(v);
    this.stats.spawned++;
    this.emit("spawn", v.id);
    return v;
  }

  /**
   * Đặt xe kịch bản an toàn (GĐ5): như addVehicle nhưng đòi đoạn làn [đuôi − clearBack, cản trước + clearFront]
   * phải trống, xe phía sau không phải phanh gắt hơn mức thoải mái, và tốc độ vào không lớn hơn mức IDM
   * dừng kịp sau xe phía trước. evict: gỡ xe máy tính thường (không phải người chơi / xe kịch bản) đang chiếm
   * đoạn đó – chỉ dùng khi màn hình đang mờ lúc đổi chặng, người chơi không thấy xe biến mất.
   * Trả về null nếu không đặt được.
   */
  placeVehicle(o: PlaceOptions): Vehicle | null {
    const lane = this.net.byId.get(o.laneId);
    if (!lane) throw new Error(`Không có làn ${o.laneId}`);
    const spec = VEHICLE_SPECS[o.type];
    const u = o.u ?? 0;
    const hw = spec.width / 2 + 0.3;
    const sMin = o.s - spec.length - o.clearBack;
    const sMax = o.s + o.clearFront;
    const refresh = () => {
      this.occ.reset(this.vehicles);
      for (const x of this.vehicles) this.occ.register(x);
    };
    refresh();
    if (o.evict) {
      const victims = new Set<Vehicle>();
      for (const e of this.occ.lists[lane.index]) {
        if (e.veh.controller === "ai" && !e.veh.scripted && e.uL < u + hw && e.uR > u - hw && e.sR < sMax && e.sF > sMin) victims.add(e.veh);
      }
      if (victims.size > 0) {
        for (const x of victims) this.removeVehicle(x);
        refresh();
      }
    }
    if (!this.occ.isClear(lane, sMin, sMax, u - hw, u + hw)) return null;
    const v0 = o.v0 ?? Math.min(spec.idm.v0, lane.speedLimit);
    let speed = Math.min(o.v ?? 0, v0);
    const single = (l: Lane) => (l.next.length === 1 ? l.next[0] : null);
    const lead = this.occ.leader(lane, null, o.s, o.s - spec.length, u - hw, u + hw, 200, single, this.scanRes);
    if (lead.lead) speed = Math.min(speed, safeEntrySpeed(lead.leadGap, lead.leadV, v0, spec.idm, spec.idm.b * 0.5));
    const back = this.occ.follower(lane, null, o.s, o.s - spec.length, u - hw, u + hw, 80, this.scanRes);
    const f = back.follow;
    if (f && f.controller === "ai") {
      const fa = idmAccel(f.v, effectiveV0(f, f.lane), back.followGap, f.v - speed, f.spec.idm);
      if (fa < -f.spec.idm.b) return null;
    }
    return this.addVehicle({ ...o, v: speed, v0 });
  }

  /**
   * Định hướng đi ở nút giao cho một xe máy tính (xe kịch bản). Chỉ đổi khi xe chưa qua vạch dừng; nếu đã xin
   * ô cho hướng cũ thì trả ô.
   */
  routeVehicle(v: Vehicle, turn: Intent): void {
    v.wantTurn = turn;
    if (v.lane.junction !== null || !v.nextLane?.junction) return;
    const nxt = this.chooseNext(v, v.lane);
    if (nxt && nxt !== v.nextLane) {
      if (v.res && pathProgress(v, v.res.path) < 0) this.dropReservation(v);
      v.nextLane = nxt;
    }
  }

  /** Gỡ một xe khỏi mô phỏng (đưa về pool). */
  removeVehicle(v: Vehicle): void {
    const i = this.vehicles.indexOf(v);
    if (i < 0) return;
    if (this.player && this.player.vehicle === v) this.player = null;
    this.dropReservation(v);
    this.vehicles.splice(i, 1);
    this.pool.push(v);
    this.stats.despawned++;
    this.emit("despawn", v.id);
  }

  /**
   * Thêm xe người chơi (mỗi mô phỏng tối đa một xe). Trả về null nếu chỗ đó đang có xe.
   * Xe người chơi là một Vehicle bình thường (controller "player"): xe máy tính thấy nó qua bảng chiếm chỗ,
   * nút giao xét cấp ô cho nó như xe khác; chỉ có ga / phanh / chuyển làn là theo lệnh người chơi.
   */
  addPlayer(o: AddPlayerOptions): PlayerState | null {
    if (this.player) throw new Error("Mô phỏng đã có xe người chơi");
    const type = o.type ?? "motorbike";
    const v = this.addVehicle({ type, laneId: o.laneId, s: o.s, u: o.u ?? 0, v: o.v ?? 0, controller: "player" });
    if (!v) return null;
    const isTruck = type === "container";
    const settings = o.settings ?? (isTruck ? CONTAINER_PLAYER : MOTORBIKE_PLAYER);
    v.v0 = settings.maxSpeed;
    v.nextLane = playerRoute(v.lane, v.signal, v.type);
    const p: PlayerState = { vehicle: v, settings, cmd: emptyCommand(), blinkerSince: 0, contacts: [], truck: null, kin: null, assist: 0 };
    if (isTruck) {
      // Container: đầu kéo lái bằng động học thật (pure pursuit giữ làn), rơ-moóc theo khớp nối
      p.kin = CONTAINER_KINEMATICS;
      p.truck = articulatedAt(0, 0, 0);
      v.follower = "pursuit";
      alignTruck(v, p.truck, p.kin);
      setTruckGeometry(v, p.truck, p.kin);
      copyPose(v.prev, v.pose);
    }
    this.player = p;
    return p;
  }

  /**
   * Đặt lại xe người chơi ở chỗ khác (vd. hết đường → sang nhánh đường khác). Thử lần lượt các vị trí s
   * trong `sList` và các làn con; chỉ đặt ở chỗ đủ trống phía trước và phía sau. Trả về false nếu không có chỗ.
   */
  movePlayer(laneId: string, sList: readonly number[], speed: number): boolean {
    const p = this.player;
    if (!p) return false;
    const lane = this.net.byId.get(laneId);
    if (!lane) throw new Error(`Không có làn ${laneId}`);
    const v = p.vehicle;
    const slots = v.type === "motorbike" && lane.subLanes.length > 0 ? [...lane.subLanes].reverse() : [0];
    const hw = v.width / 2 + 0.3;
    for (const s of sList) {
      for (const u of slots) {
        if (!this.occ.isClear(lane, s - v.length - PLACE_BACK, s + PLACE_FRONT, u - hw, u + hw)) continue;
        this.dropReservation(v);
        v.lane = lane;
        v.trail.length = 0;
        v.s = s;
        v.u = u;
        v.uRate = 0;
        v.lc = null;
        v.state = "drive";
        if (v.signal !== "none") this.setBlinker(p, "none");
        v.waitT = 0;
        v.resRetry = 0;
        v.nextLane = playerRoute(lane, "none", v.type);
        if (p.truck && p.kin) {
          alignTruck(v, p.truck, p.kin);
          setTruckGeometry(v, p.truck, p.kin);
        } else updateGeometry(v, 0, true);
        copyPose(v.prev, v.pose);
        const r = this.occ.leader(lane, v, s, s - v.length, u - hw, u + hw, 200, (l) => (l.next.length === 1 ? l.next[0] : null), this.scanRes);
        v.v = r.lead ? Math.min(speed, safeEntrySpeed(r.leadGap, r.leadV, p.settings.maxSpeed, v.spec.idm, 2)) : speed;
        v.a = 0;
        p.contacts.length = 0;
        this.occ.unregister(v);
        this.occ.register(v);
        return true;
      }
    }
    return false;
  }

  /**
   * Sau va chạm: gỡ các xe máy tính đang chạm xe người chơi, xe người chơi dừng hẳn và thôi lượn
   * (về làn con gần nhất). Lớp trò chơi gọi khi hết hiệu ứng va chạm.
   */
  clearPlayerContacts(): void {
    const p = this.player;
    if (!p) return;
    const v = p.vehicle;
    const lc = v.lc;
    if (lc) {
      // Kết thúc lượn ở làn con gần hơn (làn con trong cùng làn nên chỉ cần đổi u)
      const back = Math.abs(v.u - lc.u0) < Math.abs(v.u - lc.u1) && lc.from === v.lane;
      if (back) lc.u1 = lc.u0;
      this.endPlayerManeuver(v);
    }
    v.v = 0;
    v.a = 0;
    if (p.truck && p.kin) setTruckGeometry(v, p.truck, p.kin);
    else updateGeometry(v, 0);
    copyPose(v.prev, v.pose);
    for (let i = this.vehicles.length - 1; i >= 0; i--) {
      const o = this.vehicles[i];
      if (o !== v && o.controller === "ai" && vehiclesOverlap(v, o, 0.3)) this.removeVehicle(o);
    }
    p.contacts.length = 0;
  }

  /**
   * Gia tốc mà logic xe máy tính sẽ chọn cho xe v ở trạng thái hiện tại (IDM + vạch dừng + khúc cua).
   * Dùng cho chế độ lái hộ (test, trang demo): lái xe người chơi đúng luật như xe máy tính.
   */
  advice(v: Vehicle): number {
    const minGap = this.stats.minGap;
    const a = v.a;
    const gapLimit = v.gapLimit;
    const leaderV = v.leaderV;
    this.computeAccel(v);
    const out = v.a;
    v.a = a;
    v.gapLimit = gapLimit;
    v.leaderV = leaderV;
    this.stats.minGap = minGap;
    return out;
  }

  /** Lượn sang làn con hướng dir lúc này có đủ khoảng trống an toàn không (null: không có làn để sang). */
  laneChangeSafe(v: Vehicle, dir: "left" | "right"): boolean | null {
    const t = laneTargets(v).find((x) => x.dir === dir);
    if (!t) return null;
    // Đăng ký lại chỗ chiếm theo vị trí hiện tại – đúng ảnh mà bước kế tiếp dùng khi xử lý lệnh lượn
    this.occ.reset(this.vehicles);
    for (const o of this.vehicles) this.occ.register(o);
    this.cur = v;
    const ev = evaluateTarget(this.occ, v, t, this.nextOfCur);
    return ev.safe || ev.reason === "lane_end";
  }

  snapshot(): VehicleSnapshot[] {
    return this.vehicles.map((v) => ({
      id: v.id,
      type: v.type,
      laneId: v.lane.id,
      s: v.s,
      u: v.u,
      v: v.v,
      a: v.a,
      signal: v.signal,
      state: v.state,
    }));
  }

  countByType(): Record<VehicleType, number> {
    const out = { motorbike: 0, car: 0, bus: 0, truck: 0, container: 0 };
    for (const v of this.vehicles) out[v.type]++;
    return out;
  }

  // -------------------------------------------------------------------------

  private emit(kind: SimEventKind, id: number, extra?: Partial<SimEvent>): void {
    if (this.onEvent) this.onEvent({ t: this.time, kind, id, ...extra });
  }

  /** Làn đi tiếp: làn hiện tại của xe đang xét → theo route; làn khác → nếu chỉ có một làn nối tiếp. */
  private readonly nextOfCur = (lane: Lane): Lane | null => {
    if (this.cur && lane === this.cur.lane) return this.cur.nextLane;
    return lane.next.length === 1 ? lane.next[0] : null;
  };

  private chooseNext(v: Vehicle, lane: Lane): Lane | null {
    const ok = lane.next.filter((n) => n.allowed.has(v.type));
    if (ok.length === 0) return lane.next[0] ?? null;
    if (v.wantTurn) {
      const want = ok.find((n) => n.turn === v.wantTurn);
      if (want) return want;
    }
    return ok.length === 1 ? ok[0] : this.rng.weighted(ok.map((n) => [n, n.weight] as const));
  }

  private dropReservation(v: Vehicle): void {
    if (v.res) v.res.jn.drop(v);
  }

  /** Xe đang ở làn vào nút giao có đèn xanh không (làn không có đèn: coi như xanh). */
  private greenFor(v: Vehicle): boolean {
    const jn = this.approachJn[v.lane.index];
    return !jn || jn.light(v.lane).color === "green";
  }

  private computeAccel(v: Vehicle): void {
    this.cur = v;
    const p = v.spec.idm;
    const v0 = effectiveV0(v, v.lane);
    let a = idmAccel(v.v, v0, Infinity, 0, p);
    let gapMin = Infinity;
    let leadV = 0;
    for (const e of v.entries) {
      if (e.kind === "tail") continue;
      const r = this.occ.leader(e.lane, v, e.sF, e.sR, e.uL, e.uR, e.kind === "main" ? LOOKAHEAD : 0, this.nextOfCur, this.scanRes);
      if (!r.lead) continue;
      const ai = idmAccel(v.v, v0, r.leadGap, v.v - r.leadV, p);
      if (ai < a) a = ai;
      if (r.leadGap < gapMin) {
        gapMin = r.leadGap;
        leadV = r.leadV;
      }
    }
    if (gapMin < this.stats.minGap) this.stats.minGap = gapMin;
    // Vật cản ngoài mô phỏng (người đi bộ…) – coi như một xe đứng yên phía trước
    if (this.obstacleGap) {
      const g = this.obstacleGap(v);
      if (g < Infinity) {
        a = Math.min(a, idmAccel(v.v, v0, Math.max(g, 0.01), v.v, p));
        if (g < gapMin) {
          gapMin = g;
          leadV = 0;
        }
      }
    }
    // Vạch dừng: chưa được cấp ô qua nút giao → coi vạch như một xe đứng yên
    const jn = this.approachJn[v.lane.index];
    if (jn && jn.mustStop(v)) {
      const gap = v.lane.length - v.s;
      a = Math.min(a, idmAccel(v.v, v0, Math.max(gap, 0.01), v.v, p));
      if (gap < gapMin) {
        gapMin = gap;
        leadV = 0;
      }
    }
    // Giảm tốc từ trước khi vào làn chậm hơn phía trước (khúc cua trong nút giao)
    const nxt = v.nextLane;
    if (nxt && nxt.speedLimit < v.v) {
      const dist = Math.max(v.lane.length - v.s, 1);
      a = Math.min(a, (nxt.speedLimit * nxt.speedLimit - v.v * v.v) / (2 * dist));
    }
    v.a = Math.max(a, -B_MAX);
    v.gapLimit = gapMin;
    v.leaderV = leadV;
  }

  /** Xi nhan khi sắp rẽ ở nút giao (bật từ trước vạch, tắt khi ra khỏi nút). */
  private turnSignal(v: Vehicle): void {
    const conn = v.lane.junction ? v.lane : v.nextLane?.junction ? v.nextLane : null;
    v.intent = conn ? conn.turn : "straight";
    if (v.state !== "drive") return;
    const near = v.lane.junction !== null || v.lane.length - v.s < v.signalDist;
    v.signal = conn && near && conn.turn !== "straight" ? conn.turn : "none";
  }

  private laneChangeLogic(v: Vehicle): void {
    if (v.state === "change") return;
    // Xe kịch bản giữ nguyên làn (lớp kịch bản lo vị trí của nó)
    if (v.scripted) {
      if (v.state === "signal") this.cancelSignal(v);
      return;
    }
    // Đang giữ ô ở nút giao (sắp qua / đang qua / vừa ra khỏi nút): không đổi làn
    if (v.res) {
      if (v.state === "signal") this.cancelSignal(v);
      return;
    }
    if (v.cooldown > 0) v.cooldown -= DT;
    this.cur = v;
    if (v.state === "signal") {
      v.signalT += DT;
      if (v.signalT < v.signalLead || !v.target) return;
      const ev = evaluateTarget(this.occ, v, v.target, this.nextOfCur);
      if (ev.safe) {
        if (ev.gain > -0.1) this.startManeuver(v);
        else this.cancelSignal(v);
      } else if (v.signalT > MAX_SIGNAL_WAIT) this.cancelSignal(v);
      return;
    }
    if (v.cooldown > 0 || this.time < v.nextDecision) return;
    v.nextDecision = this.time + DECISION_INTERVAL;
    if (v.v < MIN_CHANGE_SPEED || v.trail.length > 0 || v.lane.junction) return;
    let best = null;
    let bestGain = 0;
    for (const t of laneTargets(v)) {
      const ev = evaluateTarget(this.occ, v, t, this.nextOfCur);
      if (ev.safe && ev.gain > bestGain) {
        best = t;
        bestGain = ev.gain;
      }
    }
    if (best) {
      v.state = "signal";
      v.signal = best.dir;
      v.target = best;
      v.signalT = 0;
      v.signalLead = this.rng.range(MIN_SIGNAL, 1.6);
      this.emit("signal", v.id, { dir: best.dir });
    }
  }

  private startManeuver(v: Vehicle): void {
    const t = v.target;
    if (!t) return;
    const u0 = v.u - t.shift;
    const slow = (Math.abs(t.u - u0) * Math.PI) / 2 / (Math.max(v.v, MIN_CHANGE_SPEED) * MAX_LC_SLOPE);
    v.lc = { from: v.lane, u0, u1: t.u, p: 0, duration: Math.max(v.spec.laneChange.duration, slow), dir: t.dir };
    if (t.lane !== v.lane) {
      v.lane = t.lane;
      v.nextLane = this.chooseNext(v, t.lane);
    }
    v.u = u0;
    v.state = "change";
    v.target = null;
    this.stats.laneChanges++;
    if (v.signalT < MIN_SIGNAL - 1e-9) this.stats.signalTooShort++;
    this.emit("laneChangeStart", v.id, { signalFor: v.signalT, dir: t.dir });
    // Cùng vị trí vật lý, chỉ đổi khung toạ độ → đăng ký lại ngay (chiếm cả dải đích)
    this.occ.unregister(v);
    this.occ.register(v);
  }

  private cancelSignal(v: Vehicle): void {
    v.state = "drive";
    v.signal = "none";
    v.target = null;
    v.cooldown = this.rng.range(2, 4);
    this.emit("cancel", v.id);
  }

  private endManeuver(v: Vehicle): void {
    const lc = v.lc;
    if (lc) v.u = lc.u1;
    v.uRate = 0;
    v.lc = null;
    v.state = "drive";
    v.signal = "none";
    v.cooldown = this.rng.range(4, 8);
    this.emit("laneChangeEnd", v.id);
  }

  private integrate(v: Vehicle): number {
    const m = integrateMotion(v.v, v.a, DT, this.motion);
    let ds = m.ds;
    let vNew = m.v;
    // Lưới an toàn (không phải đường đi chính): IDM đã phanh đủ thì không bao giờ chạm tới đây
    const limit = v.gapLimit - CLAMP_GAP;
    if (ds > limit) {
      this.stats.emergencyBrakes++;
      ds = Math.max(0, limit);
      vNew = Math.min(vNew, v.leaderV);
    }
    v.s += ds;
    v.v = vNew;
    const lc = v.lc;
    if (lc) {
      lc.p = Math.min(1, lc.p + DT / lc.duration);
      v.u = lc.u0 + (lc.u1 - lc.u0) * lateralProfile(lc.p);
      v.uRate = ((lc.u1 - lc.u0) / lc.duration) * lateralRate(lc.p);
      if (lc.p >= 1) this.endManeuver(v);
    }
    v.stopped = v.v < 0.1 ? v.stopped + DT : 0;
    if (v.stopped > this.stats.maxStopped) this.stats.maxStopped = v.stopped;
    // Kẹt cứng = đứng yên liên tục mà đèn vẫn xanh (đứng chờ đèn đỏ không tính, nhưng cũng không xoá)
    if (v.v >= 0.1) v.stoppedGreen = 0;
    else if (this.greenFor(v)) v.stoppedGreen += DT;
    if (v.stoppedGreen > this.stats.maxStoppedGreen) this.stats.maxStoppedGreen = v.stoppedGreen;
    return ds;
  }

  private advanceLane(v: Vehicle): void {
    while (v.s >= v.lane.length && v.lane.next.length > 0) {
      if (v.lc) {
        if (this.player && v === this.player.vehicle) this.endPlayerManeuver(v);
        else {
          // Không xảy ra khi đã kiểm tra LANE_END_MARGIN; nếu có thì kết thúc lượn ngay và ghi nhận
          this.stats.forcedManeuverEnd++;
          this.endManeuver(v);
        }
      }
      const nxt = v.nextLane ?? v.lane.next[0];
      const isPlayer = this.player !== null && v === this.player.vehicle;
      if (nxt.junction !== null && v.controller === "ai") {
        const jn = this.approachJn[v.lane.index];
        if (jn && jn.light(v.lane).color === "red") this.stats.redLightRuns++;
        if (!v.res || v.res.path.conn !== nxt) this.stats.unreservedEntries++;
        this.emit("enterJunction", v.id);
      } else if (nxt.junction !== null && isPlayer) {
        const jn = this.approachJn[v.lane.index];
        if (jn) {
          const color = jn.light(v.lane).color;
          if (color === "red") this.emit("redLight", v.id);
          else if (color === "yellow") this.emit("yellowLight", v.id);
          // Chưa được cấp ô mà vẫn đi → giữ cưỡng bức để xe máy tính không lao vào
          if (!v.res || v.res.path.conn !== nxt) jn.claim(v, nxt);
        }
        this.emit("enterJunction", v.id);
      }
      // Rẽ xong (ra khỏi làn nối rẽ): xi nhan tự tắt
      if (isPlayer && v.lane.junction !== null && v.lane.turn !== "straight" && v.signal === v.lane.turn) {
        this.setBlinker(this.player as PlayerState, "none");
      }
      v.s -= v.lane.length;
      v.trail.unshift(v.lane);
      v.lane = nxt;
      v.nextLane = isPlayer ? playerRoute(nxt, v.signal, v.type) : this.chooseNext(v, nxt);
    }
    pruneTrail(v);
  }

  // ---- Xe người chơi --------------------------------------------------------

  private setBlinker(p: PlayerState, dir: "left" | "right" | "none"): void {
    const v = p.vehicle;
    if (v.signal === dir) return;
    v.signal = dir;
    p.blinkerSince = this.time;
    this.emit("blinker", v.id, dir === "none" ? {} : { dir });
  }

  /** Đọc lệnh của người chơi (mỗi bước một lần, trước khi tích phân). */
  private playerControl(p: PlayerState): void {
    const v = p.vehicle;
    const cmd = p.cmd;
    if (cmd.blinker) {
      this.setBlinker(p, v.signal === cmd.blinker ? "none" : cmd.blinker);
      cmd.blinker = null;
    }
    if (cmd.lane) {
      this.playerLaneChange(p, cmd.lane);
      cmd.lane = null;
    }
    // Hướng đi ở nút giao theo xi nhan – đổi ý trước vạch thì trả ô đã xin cho hướng cũ
    if (v.lane.next.length > 1) {
      const route = playerRoute(v.lane, v.signal, v.type);
      if (route !== v.nextLane) {
        if (v.res && pathProgress(v, v.res.path) < 0) this.dropReservation(v);
        v.nextLane = route;
      }
    }
    v.intent = v.nextLane?.junction ? v.nextLane.turn : v.lane.junction ? v.lane.turn : "straight";
  }

  private playerLaneChange(p: PlayerState, dir: "left" | "right"): void {
    const v = p.vehicle;
    const block = (reason: LaneBlockReason) => this.emit("laneChangeBlocked", v.id, { dir, reason });
    if (v.lc) return block("maneuvering");
    if (v.lane.junction !== null || (v.res && pathProgress(v, v.res.path) >= 0)) return block("junction");
    const t = laneTargets(v).find((x) => x.dir === dir);
    if (!t) return block("no_lane");
    const dur = p.settings.laneChangeDuration;
    // Sang làn khác (không phải làn con) thì không được cắt qua đoạn kẻ vạch liền ở đầu / cuối đường
    if (t.lane !== v.lane && (v.s < v.lane.solidStart || v.s > v.lane.length - v.lane.solidEnd)) return block("solid_line");
    // Phải lượn xong trước vạch dừng – không lượn vắt qua nút giao
    if (v.nextLane?.junction && t.lane.length - v.s < v.v * dur + 2) return block("too_close");
    if (v.res) this.dropReservation(v);
    this.cur = v;
    const ev = evaluateTarget(this.occ, v, t, this.nextOfCur);
    const unsafe = !ev.safe && ev.reason !== "lane_end";
    const signalFor = v.signal === dir ? this.time - p.blinkerSince : 0;
    const u0 = v.u - t.shift;
    v.lc = { from: v.lane, u0, u1: t.u, p: 0, duration: dur, dir };
    if (t.lane !== v.lane) {
      v.lane = t.lane;
      v.nextLane = playerRoute(t.lane, v.signal, v.type);
    }
    v.u = u0;
    v.state = "change";
    this.emit("laneChangeStart", v.id, { signalFor, dir, unsafe });
    this.occ.unregister(v);
    this.occ.register(v);
  }

  private endPlayerManeuver(v: Vehicle): void {
    const lc = v.lc;
    if (lc) {
      v.u = lc.u1;
      if (v.signal === lc.dir && this.player) this.setBlinker(this.player, "none");
    }
    v.uRate = 0;
    v.lc = null;
    v.state = "drive";
    this.emit("laneChangeEnd", v.id);
  }

  private integratePlayer(p: PlayerState): number {
    const v = p.vehicle;
    const set = p.settings;
    const own = playerAccel(v.v, p.cmd, set);
    let a = own;
    // Tự giảm tốc khi nhanh hơn giới hạn của làn (khúc cua trong nút giao), và trước khúc cua – chỉ khi đã
    // cần phanh rõ rệt (không hãm từ xa làm người chơi tưởng ga không ăn)
    const limit = Math.min(set.maxSpeed, v.lane.speedLimit);
    if (v.v > limit + 0.05) a = Math.min(a, Math.max(-set.curveBrake, (limit - v.v) / 0.5));
    const nxt = v.nextLane;
    if (nxt && nxt.speedLimit < v.v) {
      const dist = Math.max(v.lane.length - v.s, 1);
      const need = (v.v * v.v - nxt.speedLimit * nxt.speedLimit) / (2 * dist);
      if (need > CURVE_ASSIST) a = Math.min(a, -Math.min(need, set.curveBrake));
    }
    p.assist = own - a;
    v.a = a;
    const m = integrateMotion(v.v, a, DT, this.motion);
    const lc = v.lc;
    if (p.truck && p.kin) {
      // Container: lái theo động học (góc lái giới hạn), toạ độ làn suy từ tư thế thật
      driveTruck(v, p.truck, p.kin, m.ds, DT);
      v.v = m.v;
      syncTruckLane(v, p.truck, p.kin);
      if (lc) {
        lc.p = Math.min(1, lc.p + DT / lc.duration);
        if (lc.p >= 1) this.endPlayerManeuver(v);
      }
    } else {
      v.s += m.ds;
      v.v = m.v;
      if (lc) {
        lc.p = Math.min(1, lc.p + DT / lc.duration);
        v.u = lc.u0 + (lc.u1 - lc.u0) * lateralProfile(lc.p);
        v.uRate = ((lc.u1 - lc.u0) / lc.duration) * lateralRate(lc.p);
        if (lc.p >= 1) this.endPlayerManeuver(v);
      }
    }
    v.stopped = v.v < 0.1 ? v.stopped + DT : 0;
    return m.ds;
  }

  /** Các xe đang chạm thân xe người chơi; phát sự kiện "collision" khi bắt đầu chạm. */
  private detectContacts(p: PlayerState): void {
    const v = p.vehicle;
    const was = p.contacts.length > 0;
    p.contacts.length = 0;
    for (const o of this.vehicles) {
      if (o === v) continue;
      if (Math.abs(o.pose.x - v.pose.x) > 30 || Math.abs(o.pose.y - v.pose.y) > 30) continue;
      if (vehiclesOverlap(v, o)) p.contacts.push(o);
    }
    if (!was && p.contacts.length > 0) this.emit("collision", v.id, { other: p.contacts[0].id });
  }

  /**
   * Sinh xe theo KHOẢNG CÁCH: một làn đầu vào chỉ nhận xe mới khi xe vào trước đã đi xa đủ
   * (khoảng cách tính từ số xe mong muốn và tỉ lệ loại xe của làn) → xe trải đều dọc đường,
   * không dồn thành từng đợt. Luôn kèm điều kiện đặc tả 6.6: đầu làn trống đủ chiều dài xe + khoảng an toàn.
   */
  private spawnStep(): void {
    for (let i = 0; i < this.entryWait.length; i++) this.entryWait[i] -= DT;
    this.spawnWait -= DT;
    if (this.spawnWait > 0) return;
    this.spawnWait = SPAWN_INTERVAL;
    let ai = 0;
    for (const v of this.vehicles) if (v.controller === "ai") ai++;
    if (ai >= this.targetCount || this.mixItems.length === 0) return;
    const entries = this.net.entries;
    for (let k = 0; k < entries.length; k++) {
      const lane = entries[(this.rr + k) % entries.length];
      const share = this.entryShare[lane.index];
      if (share <= 0 || this.entryWait[lane.index] > 0) continue;
      const spacing =
        ((this.entryRoute[lane.index] / (share * this.targetCount)) * SPAWN_SPACING_FACTOR * this.entryJitter[lane.index]) / this.entryBoost[lane.index];
      if (this.nearestRear(lane) < spacing) continue;
      if (this.trySpawn(lane)) {
        this.rr = (this.rr + k + 1) % entries.length; // xoay vòng cho công bằng giữa các làn
        return;
      }
    }
  }

  /** Vị trí đuôi của xe gần đầu làn nhất (Infinity nếu làn trống). */
  private nearestRear(lane: Lane): number {
    let min = Infinity;
    for (const o of this.occ.lists[lane.index]) if (o.sR < min) min = o.sR;
    return min;
  }

  private trySpawn(lane: Lane): boolean {
    const type = this.rng.weighted(this.entryMix[lane.index]);
    const spec = VEHICLE_SPECS[type];
    const u = type === "motorbike" && lane.subLanes.length ? this.rng.pick(lane.subLanes) : 0;
    const hw = spec.width / 2;
    // Đầu làn phải trống đủ chiều dài xe + khoảng cách an toàn (xe mới vào với cản trước tại s = 0)
    const need = spec.length + spec.idm.s0 + 2;
    if (!this.occ.isClear(lane, -spec.length - 1, need, u - hw, u + hw)) {
      this.entryWait[lane.index] = 0.3;
      return false;
    }
    const v0 = Math.min(spec.idm.v0 * this.rng.range(spec.v0Factor[0], spec.v0Factor[1]), lane.speedLimit);
    const r = this.occ.leader(lane, null, 0, -spec.length, u - hw, u + hw, 200, (l) => (l.next.length === 1 ? l.next[0] : null), this.scanRes);
    const vIn = r.lead ? Math.min(0.9 * v0, safeEntrySpeed(r.leadGap, r.leadV, v0, spec.idm, spec.idm.b * 0.5)) : 0.9 * v0;

    const v = this.pool.pop() ?? new Vehicle();
    this.resetVehicle(v, type, lane, u, vIn, v0);
    v.politeness = this.rng.range(spec.laneChange.politeness[0], spec.laneChange.politeness[1]);
    v.variant = this.rng.int(1 << 16);
    v.nextDecision = this.time + this.rng.range(0, DECISION_INTERVAL);
    updateGeometry(v, 0, true);
    copyPose(v.prev, v.pose);
    this.vehicles.push(v);
    this.occ.register(v);
    this.entryWait[lane.index] = 0.5;
    this.entryJitter[lane.index] = this.rng.range(0.6, 1.4);
    this.stats.spawned++;
    this.emit("spawn", v.id);
    return true;
  }

  private resetVehicle(v: Vehicle, type: VehicleType, lane: Lane, u: number, speed: number, v0: number): void {
    v.id = this.nextId++;
    v.type = type;
    v.spec = VEHICLE_SPECS[type];
    v.controller = "ai";
    v.lane = lane;
    v.trail.length = 0;
    v.nextLane = this.chooseNext(v, lane);
    v.s = 0;
    v.u = u;
    v.uRate = 0;
    v.v = speed;
    v.a = 0;
    v.v0 = v0;
    v.politeness = 0.3;
    v.variant = 0;
    v.intent = "straight";
    v.signal = "none";
    v.state = "drive";
    v.target = null;
    v.lc = null;
    v.signalT = 0;
    v.signalLead = MIN_SIGNAL;
    v.cooldown = 2;
    v.nextDecision = this.time;
    v.stopped = 0;
    v.stoppedGreen = 0;
    v.res = null;
    v.waitT = 0;
    v.resRetry = 0;
    v.follower = "lane";
    v.scripted = false;
    v.wantTurn = null;
    v.signalDist = TURN_SIGNAL_DIST;
    v.gapLimit = Infinity;
    v.leaderV = 0;
    v.entries.length = 0;
  }

  private checkOverlaps(): void {
    const vs = this.vehicles;
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i];
      for (let j = i + 1; j < vs.length; j++) {
        const b = vs[j];
        // Lọc nhanh: cản trước cách nhau quá 40 m thì không thể chạm (xe dài nhất 16 m)
        if (Math.abs(a.pose.x - b.pose.x) > 40 || Math.abs(a.pose.y - b.pose.y) > 40) continue;
        if (vehiclesOverlap(a, b)) {
          this.stats.overlaps++;
          this.emit("overlap", a.id, { other: b.id });
        }
      }
    }
  }
}
