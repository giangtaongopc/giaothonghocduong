// Một lượt chơi của chế độ lái (GĐ5): chặng đường, tình huống điểm mù, ghi lỗi, ghi hình để phát lại.
// Thuần TypeScript (chỉ dùng phần toán của three.js qua driverView) – chạy được trong Vitest, không cần trình duyệt.
//
// Lắp vào mô phỏng bằng 2 móc: sim.onEvent (sự kiện của xe người chơi) và sim.onAfterStep (mỗi bước cố định
// 1/60 s). Vì vậy cùng seed + cùng chuỗi lệnh luôn cho cùng kết quả, không phụ thuộc số khung hình/giây.
//
//  - Chặng: người chơi đi qua ngã tư rồi chạy thêm LEG_EXIT mét → hết chặng; giao diện làm mờ màn hình rồi gọi
//    nextLeg(): xe người chơi sang đầu nhánh đường kế tiếp, xe của tình huống mới được đặt khi màn hình đang mờ.
//  - Tình huống (missions.ts): xe máy tính bình thường, chỉ được chỉnh tốc độ mong muốn để giữ vị trí so với
//    người chơi → vẫn tuân thủ làn, IDM, đèn và ô giữ chỗ.
//  - Lỗi / điểm cộng ghi theo mã (logic/scoring.ts) kèm thời điểm t (giây kể từ khi bắt đầu lượt).
//  - Mỗi 0,1 s: tính "mức nguy hiểm" của khoảnh khắc đó và ghi trạng thái vào bộ ghi (replay/recorder.ts).

import { motorbikesNear, type BikeNear, type BikeVisibility } from "../drive/driverView";
import { TRAILER_RECT } from "../logic/truck";
import { BLIND_GRACE, scoreDriveRun, type DriveCode, type DriveEvent, type DriveRole, type DriveScore } from "../logic/scoring";
import { ReplayRecorder, type ReplayClip, type ReplayVehicle } from "../replay/recorder";
import { DT, MIN_SIGNAL, type SimEvent } from "../traffic/sim";
import type { Vehicle } from "../traffic/vehicle";
import { MISSIONS, scenarioById, type LegDef, type MissionDef, type ScenarioDef } from "./missions";
import { boostContainerArm, boostMotorbikeArm, WRAP, type DriveWorld } from "./worlds";

/** Hết chặng khi đã qua ngã tư và chạy thêm chừng này mét ở nhánh ra. */
export const LEG_EXIT = 32;
/** Lấy mẫu (chấm vùng mù, ghi hình) mỗi chừng này bước = 10 lần/giây. */
const SAMPLE_EVERY = 6;
const SAMPLE_DT = SAMPLE_EVERY * DT;
/** Giữ vị trí: tốc độ mong muốn = tốc độ người chơi + hệ số × sai lệch, giới hạn tiến / lùi tương đối (m/s). */
const PACE_GAIN = 0.6;
const PACE_MAX_GAIN = 2.5;
const PACE_MAX_DROP = 3;
/** Tốc độ mong muốn đổi không nhanh hơn chừng này (m/s mỗi giây) – xe kịch bản không giật cục. */
const PACE_RATE = 3;
const MIN_V0 = 0.05;
/** Xe tình huống đã vào đúng vị trí (sai lệch dưới REACHED m) mà sau đó cách vị trí quá ESCAPE m → người chơi đã tránh: thả. */
const REACHED = 1.5;
const ESCAPE = 5;
/** Xe tình huống tới gần người chơi dưới chừng này (m) → tình huống đã diễn ra. */
const PRESENT_DIST = 25;
/** Xe tình huống ở xa quá chừng này (m) → kết thúc tình huống. */
const DONE_DIST = 150;
/** Tự lái: xe máy tình huống ở sát xe ít nhất chừng này giây mà chưa bấm "CÓ XE!" → bỏ sót. */
const MISS_NEAR = 1.5;
/**
 * Vào cua quá nhanh (HARSH_STEERING): xe phải tự phanh hộ ít nhất chừng này (m/s²) liên tục chừng này giây khi
 * đang rẽ / sắp rẽ. Đo bằng gia tốc ngang không phân biệt được vì xe đã tự giảm tốc trước khúc cua (GĐ4).
 */
export const HARSH_ASSIST = 0.8;
const HARSH_HOLD = 0.3;
/** Vai xe máy: xe máy cách thân xe container không quá chừng này (m) là "sát xe" – phủ cả làn con ngoài. */
const BIKE_NEAR = 3.5;
/** Chỉ ghi hình các xe trong bán kính này quanh người chơi (m). */
const REPLAY_RADIUS = 70;

/** Mức nguy hiểm của từng loại khoảnh khắc (chọn đoạn phát lại). */
export const DANGER = {
  collision: 100,
  turn_bike: 90,
  unsafe_lane: 70,
  red_light: 65,
  yellow_light: 55,
  hidden: 60,
  harsh: 50,
  convex: 40,
  near: 15,
  actor: 15,
  /** Cộng thêm khi xe container đang bật xi nhan phải / đang rẽ phải. */
  turning: 25,
} as const;

export type DangerReason = keyof typeof DANGER | "";

export interface Situation {
  def: ScenarioDef;
  leg: number;
  /** Xe của tình huống (null nếu không đặt được). */
  vehicle: Vehicle | null;
  actorId: number;
  phase: "hold" | "pace" | "free" | "done";
  since: number;
  /** Đã vào đúng vị trí giữ (để biết người chơi chủ động tránh). */
  reached: boolean;
  gone: boolean;
  /** Xe tình huống đã tới gần người chơi (tình huống đã diễn ra). */
  presented: boolean;
  /** Người chơi và xe tình huống đã ở sát nhau (trong vùng "sát xe" của xe container). */
  engaged: boolean;
  nearTime: number;
  hiddenTime: number;
  convexTime: number;
  firstNearT: number | null;
  spotted: boolean;
  missed: boolean;
  turnedWithBike: boolean;
  collided: boolean;
  /** Người chơi đã ở hẳn phía sau đuôi xe tình huống liên tục bao lâu (s) – xem DriveRunOptions.yieldRelease. */
  yieldT: number;
}

export interface DriveRunOptions {
  role: DriveRole;
  mission?: MissionDef;
  /** Vai container: chế độ tự lái (chấm việc phát hiện xe máy thay vì lỗi lái). */
  autopilot?: boolean;
  /**
   * Tốc độ mong muốn thấp nhất của xe tình huống lúc giữ vị trí (m/s). Mặc định gần 0: xe tình huống chờ người chơi.
   * Đặt lớn hơn (vd. màn "Đến trường an toàn"): người chơi chậm lại / dừng để nhường thì xe lớn vẫn đi tiếp, không
   * đứng chờ bên cạnh – người chơi nhường đúng thì thoát được tình huống.
   */
  minPace?: number;
  /**
   * Người chơi chủ động nhường (đầu xe ở sau đuôi xe tình huống ít nhất `gap` m liên tục `time` giây) → thả xe tình
   * huống chạy như xe thường, không giữ nó chạy chậm cạnh người chơi nữa. Mặc định tắt.
   */
  yieldRelease?: { gap: number; time: number };
}

export interface DriveRunResult {
  role: DriveRole;
  autopilot: boolean;
  events: DriveEvent[];
  score: DriveScore;
  clip: ReplayClip | null;
  situations: Situation[];
  laneChanges: number;
  signaledChanges: number;
  /** Thời gian chơi (s, thời gian mô phỏng). */
  duration: number;
}

const VIS_RANK: Record<BikeVisibility, number> = { seen: 0, convex: 1, hidden: 2 };

/** Mã được ghi ở từng vai / cách chơi. */
function allowedCodes(role: DriveRole, autopilot: boolean): ReadonlySet<DriveCode> {
  if (role === "motorbike") return new Set<DriveCode>(["IN_BLIND_ZONE", "LANE_CHANGE_NO_SIGNAL", "LANE_CHANGE_UNSAFE", "COLLISION", "RED_LIGHT", "YELLOW_LIGHT"]);
  if (autopilot) return new Set<DriveCode>(["MOTORBIKE_SPOTTED", "MOTORBIKE_MISSED"]);
  return new Set<DriveCode>(["TURN_WITH_BIKE_RIGHT", "HARSH_STEERING", "COLLISION", "RED_LIGHT", "YELLOW_LIGHT", "LANE_CHANGE_NO_SIGNAL", "LANE_CHANGE_UNSAFE"]);
}

function bodyCenter(v: Vehicle): { x: number; y: number } {
  if (v.obbCount === 2) return { x: (v.obbs[0].cx + v.obbs[1].cx) / 2, y: (v.obbs[0].cy + v.obbs[1].cy) / 2 };
  return { x: v.obbs[0].cx, y: v.obbs[0].cy };
}

const round1 = (x: number) => Math.round(x * 10) / 10;

/**
 * Đèn vàng: còn dừng được trước vạch bằng mức phanh êm `bComfort` không (cùng công thức junction.ts dùng cho xe máy
 * tính: gia tốc cần để dừng cách vạch 0,5 m không vượt mức phanh thoải mái của loại xe).
 */
export function yellowStoppable(dist: number, v: number, bComfort: number): boolean {
  const d = dist - 0.5;
  if (d <= 0) return false;
  return (v * v) / (2 * d) <= bComfort;
}
const clamp = (x: number, lo: number, hi: number) => (x < lo ? lo : x > hi ? hi : x);

export class DriveRun {
  readonly world: DriveWorld;
  readonly role: DriveRole;
  readonly mission: MissionDef;
  readonly events: DriveEvent[] = [];
  readonly recorder = new ReplayRecorder();
  readonly situations: Situation[] = [];
  phase: "ready" | "running" | "legDone" | "finished" = "ready";
  /** Chặng hiện tại (0…). */
  leg = 0;
  t0 = 0;
  /** Vai xe máy: tài xế xe container gần nhất thấy bạn tới mức nào (null: không ở sát xe container nào). */
  blindNow: BikeVisibility | null = null;
  laneChanges = 0;
  signaledChanges = 0;
  /** Nhận lại mọi sự kiện mô phỏng (giao diện: va chạm, lệnh chuyển làn bị bỏ qua…). */
  listener: ((e: SimEvent) => void) | null = null;
  /** Hết một chặng (chưa phải chặng cuối): giao diện làm mờ màn hình rồi gọi nextLeg(). */
  onLegDone: (() => void) | null = null;
  onFinish: (() => void) | null = null;

  private allowed: ReadonlySet<DriveCode>;
  private auto: boolean;
  private readonly minPace: number;
  private readonly yieldRule: { gap: number; time: number } | null;
  private steps = 0;
  private legStage: "approach" | "junction" | "exit" = "approach";
  private blindStart: number | null = null;
  private blindDur = 0;
  private spike = 0;
  private spikeReason: DangerReason = "";
  private pendingTurnCheck = false;
  /** Lúc người chơi thấy đèn chuyển vàng ở làn vào nút: khoảng cách tới vạch và tốc độ khi đó. */
  private yellowSeen: { lane: string; dist: number; v: number } | null = null;
  private harshT = 0;
  private harshArmed = true;
  private readonly spottedIds = new Set<number>();
  private readonly actorIds = new Set<number>();

  constructor(world: DriveWorld, opts: DriveRunOptions) {
    this.world = world;
    this.role = opts.role;
    this.mission = opts.mission ?? MISSIONS[opts.role];
    this.auto = opts.autopilot ?? false;
    this.allowed = allowedCodes(this.role, this.auto);
    this.minPace = Math.max(MIN_V0, opts.minPace ?? MIN_V0);
    this.yieldRule = opts.yieldRelease ?? null;
  }

  get autopilot(): boolean {
    return this.auto;
  }

  /** Đổi cách chơi (chỉ trước khi bắt đầu lượt). */
  setAutopilot(on: boolean): void {
    if (this.phase !== "ready") return;
    this.auto = on;
    this.allowed = allowedCodes(this.role, on);
  }

  /** Giây kể từ khi bắt đầu lượt (thời gian mô phỏng – không tính lúc tạm dừng). */
  get t(): number {
    return this.phase === "ready" ? 0 : this.world.sim.time - this.t0;
  }

  get legDef(): LegDef {
    return this.mission.legs[Math.min(this.leg, this.mission.legs.length - 1)];
  }

  /** Hướng đi được giao ở ngã tư phía trước cho làn vào nút laneId (cho chế độ tự lái). */
  readonly plannedTurn = (laneId: string): "right" | "straight" | null => {
    const v = this.world.player.vehicle;
    return laneId === v.lane.id ? this.legDef.turn : null;
  };

  /** Gắn vào mô phỏng và đặt xe tình huống của chặng đầu. */
  install(): void {
    const sim = this.world.sim;
    sim.onEvent = (e) => {
      this.onSimEvent(e);
      this.listener?.(e);
    };
    sim.onAfterStep = () => this.afterStep();
    this.setupLeg(0);
  }

  dispose(): void {
    const sim = this.world.sim;
    sim.onEvent = null;
    sim.onAfterStep = null;
    this.listener = null;
    this.onLegDone = null;
    this.onFinish = null;
  }

  begin(): void {
    if (this.phase !== "ready") return;
    this.t0 = this.world.sim.time;
    this.phase = "running";
  }

  /** Sang chặng kế tiếp (gọi khi màn hình đã mờ). Trả về false nếu không đặt lại được xe người chơi. */
  nextLeg(): boolean {
    if (this.phase !== "legDone") return false;
    const sim = this.world.sim;
    const v = this.world.player.vehicle;
    const k = WRAP.indexOf(v.lane.id[0] as (typeof WRAP)[number]);
    let moved = false;
    for (let i = 1; i <= WRAP.length && !moved; i++) {
      const dir = WRAP[(k + i) % WRAP.length];
      const lane = this.role === "motorbike" ? `${dir}v3` : `${dir}v2`;
      if (sim.movePlayer(lane, this.role === "motorbike" ? [40, 55, 70, 85, 100, 25] : [115, 130, 100, 145, 85, 70], v.v)) {
        if (this.role === "motorbike") boostMotorbikeArm(sim, dir);
        else boostContainerArm(sim, dir);
        moved = true;
      }
    }
    if (!moved) {
      this.finish();
      return false;
    }
    this.leg++;
    this.legStage = "approach";
    this.phase = "running";
    this.setupLeg(this.leg);
    return true;
  }

  /**
   * Nút "CÓ XE!" (tự lái): các xe máy đang ở sát xe container mà chưa bấm lần nào được tính là đã phát hiện.
   */
  spot(): { kind: "none" | "again" | "new"; hidden: boolean } {
    if (this.phase !== "running" && this.phase !== "legDone") return { kind: "none", hidden: false };
    const near = motorbikesNear(this.world.sim.vehicles, this.world.player.vehicle);
    if (near.length === 0) return { kind: "none", hidden: false };
    const fresh = near.filter((n) => !this.spottedIds.has(n.v.id));
    if (fresh.length === 0) return { kind: "again", hidden: false };
    for (const n of fresh) {
      this.spottedIds.add(n.v.id);
      this.add("MOTORBIKE_SPOTTED");
      const s = this.situationOf(n.v);
      if (s) s.spotted = true;
    }
    return { kind: "new", hidden: fresh.some((n) => n.hidden) };
  }

  /** Kết thúc lượt (hết chặng cuối / hết giờ / gọi từ ngoài). */
  finish(): void {
    if (this.phase === "finished" || this.phase === "ready") return;
    this.closeBlind();
    for (const s of this.situations) if (s.phase !== "done") this.close(s);
    this.recorder.finish();
    this.phase = "finished";
    this.blindNow = null;
    this.onFinish?.();
  }

  result(): DriveRunResult {
    const events = [...this.events].sort((a, b) => a.t - b.t);
    return {
      role: this.role,
      autopilot: this.auto,
      events,
      score: scoreDriveRun(events),
      clip: this.recorder.clip,
      situations: this.situations,
      laneChanges: this.laneChanges,
      signaledChanges: this.signaledChanges,
      duration: this.t,
    };
  }

  // ---------------------------------------------------------------------------------------------------------

  private add(code: DriveCode, extra?: { dur?: number; t?: number }): void {
    if (!this.allowed.has(code)) return;
    this.events.push({ code, t: round1(extra?.t ?? this.t), ...(extra?.dur !== undefined ? { dur: round1(extra.dur) } : {}) });
  }

  private bump(d: number, reason: DangerReason): void {
    if (d > this.spike) {
      this.spike = d;
      this.spikeReason = reason;
    }
  }

  private situationOf(v: Vehicle): Situation | null {
    if (!this.actorIds.has(v.id)) return null;
    for (const s of this.situations) if (s.vehicle === v && !s.gone && s.actorId === v.id) return s;
    return null;
  }

  private onSimEvent(e: SimEvent): void {
    if (e.kind === "despawn") {
      for (const s of this.situations) if (s.actorId === e.id) s.gone = true;
      return;
    }
    if (this.phase !== "running" && this.phase !== "legDone") return;
    const pv = this.world.player.vehicle;
    if (e.id !== pv.id) return;
    switch (e.kind) {
      case "laneChangeStart":
        this.laneChanges++;
        if ((e.signalFor ?? 0) >= MIN_SIGNAL - 1e-9) this.signaledChanges++;
        else this.add("LANE_CHANGE_NO_SIGNAL");
        if (e.unsafe) {
          this.add("LANE_CHANGE_UNSAFE");
          this.bump(DANGER.unsafe_lane, "unsafe_lane");
        }
        break;
      case "redLight":
        this.add("RED_LIGHT");
        this.bump(DANGER.red_light, "red_light");
        break;
      case "yellowLight": {
        // Điều 11 khoản 4 điểm b: đèn vàng phải dừng trước vạch dừng. Chỉ tính lỗi khi lúc đèn chuyển vàng người chơi
        // còn dừng được bằng phanh êm – đúng ngưỡng xe máy tính dùng để quyết định dừng (junction.ts)
        const y = this.yellowSeen;
        if (y && y.lane === pv.lane.id && yellowStoppable(y.dist, y.v, pv.spec.idm.b)) {
          this.add("YELLOW_LIGHT");
          this.bump(DANGER.yellow_light, "yellow_light");
        }
        break;
      }
      case "collision": {
        this.add("COLLISION");
        this.bump(DANGER.collision, "collision");
        for (const s of this.situations) if (s.actorId === e.other && !s.gone) s.collided = true;
        break;
      }
      case "enterJunction":
        if (this.role === "container" && pv.nextLane?.turn === "right") this.pendingTurnCheck = true;
        break;
      default:
        break;
    }
  }

  private afterStep(): void {
    if (this.phase !== "running" && this.phase !== "legDone") return;
    this.steps++;
    const p = this.world.player;
    const v = p.vehicle;
    this.trackLeg(v);
    if (this.finished) return;
    this.trackYellow(v);
    for (const s of this.situations) if (s.phase !== "done") this.direct(s);
    if (this.role === "container") {
      this.checkHarsh();
      if (this.pendingTurnCheck) {
        this.pendingTurnCheck = false;
        const right = motorbikesNear(this.world.sim.vehicles, v).filter((b) => b.lat > 0.3);
        if (right.length > 0) {
          this.add("TURN_WITH_BIKE_RIGHT");
          this.bump(DANGER.turn_bike, "turn_bike");
          for (const b of right) {
            const s = this.situationOf(b.v);
            if (s) s.turnedWithBike = true;
          }
        }
      }
    }
    if (this.steps % SAMPLE_EVERY === 0) this.sample();
    if (this.t >= this.mission.maxSeconds) this.finish();
  }

  private get finished(): boolean {
    return this.phase === "finished";
  }

  private trackLeg(v: Vehicle): void {
    if (v.lane.junction !== null) this.legStage = "junction";
    else if (this.legStage === "junction") this.legStage = "exit";
    if (this.legStage === "exit" && v.s >= LEG_EXIT && this.phase === "running") {
      if (this.leg >= this.mission.legs.length - 1) this.finish();
      else {
        this.phase = "legDone";
        this.onLegDone?.();
      }
    }
  }

  private setupLeg(i: number): void {
    const def = scenarioById(this.mission.legs[i].scenario);
    const sim = this.world.sim;
    const pv = this.world.player.vehicle;
    const laneId = `${pv.lane.id[0]}v${def.actor.lane}`;
    let placed: Vehicle | null = null;
    for (const off of def.actor.offsets) {
      placed = sim.placeVehicle({
        type: def.actor.type,
        laneId,
        s: pv.s + off,
        u: def.actor.u ?? 0,
        v: pv.v,
        clearFront: 6 + pv.v * 0.8,
        clearBack: 8 + pv.v,
        evict: true,
      });
      if (placed) break;
    }
    const sit: Situation = {
      def,
      leg: i,
      vehicle: placed,
      actorId: placed ? placed.id : -1,
      phase: placed ? (def.hold ? "hold" : "pace") : "done",
      since: sim.time,
      reached: false,
      gone: !placed,
      presented: false,
      engaged: false,
      nearTime: 0,
      hiddenTime: 0,
      convexTime: 0,
      firstNearT: null,
      spotted: false,
      missed: false,
      turnedWithBike: false,
      collided: false,
      yieldT: 0,
    };
    if (placed) {
      placed.scripted = true;
      if (def.actor.signalDist !== undefined) placed.signalDist = def.actor.signalDist;
      sim.routeVehicle(placed, def.actor.turn);
      this.actorIds.add(placed.id);
    }
    this.situations.push(sit);
  }

  /** Điều xe tình huống: giữ vị trí so với người chơi, rồi thả cho chạy như xe thường. */
  private direct(s: Situation): void {
    const a = s.vehicle;
    const pv = this.world.player.vehicle;
    if (!a || s.gone || a.id !== s.actorId) return this.close(s);
    const ca = bodyCenter(a);
    const cp = bodyCenter(pv);
    if (Math.hypot(ca.x - cp.x, ca.y - cp.y) > DONE_DIST) return this.close(s);
    if (s.phase === "free") return;
    const def = s.def;
    const sameRoad = a.lane.road !== null && a.lane.road === pv.lane.road && a.lane.junction === null && pv.lane.junction === null;
    if (!sameRoad) return this.release(s);
    const toLine = pv.nextLane?.junction ? pv.lane.length - pv.s : Infinity;
    const sim = this.world.sim;
    if (s.phase === "hold" && def.hold && toLine <= def.hold.toLine) {
      s.phase = "pace";
      s.since = sim.time;
    }
    if (s.phase === "pace" && (toLine < def.pace.releaseToLine || (def.pace.maxTime !== undefined && sim.time - s.since > def.pace.maxTime))) {
      return this.release(s);
    }
    if (this.yieldRule && s.phase === "pace") {
      // Người chơi đã nhường: đầu xe người chơi ở sau đuôi xe tình huống ít nhất gap m
      const fx = Math.cos(a.pose.th);
      const fy = Math.sin(a.pose.th);
      const rearX = a.type === "container" ? a.pose.kx + fx * TRAILER_RECT.vMin : a.pose.x - fx * a.spec.length;
      const rearY = a.type === "container" ? a.pose.ky + fy * TRAILER_RECT.vMin : a.pose.y - fy * a.spec.length;
      const behind = (rearX - pv.pose.x) * fx + (rearY - pv.pose.y) * fy;
      s.yieldT = behind >= this.yieldRule.gap ? s.yieldT + DT : 0;
      if (s.yieldT >= this.yieldRule.time) return this.release(s);
    }
    const target = s.phase === "hold" && def.hold ? def.hold.offset : def.pace.offset;
    const err = target - (a.s - pv.s);
    if (s.phase === "pace") {
      if (Math.abs(err) < REACHED) s.reached = true;
      else if (s.reached && Math.abs(err) > ESCAPE) return this.release(s);
    }
    // Lúc giữ vị trí được chạy tới tốc độ giới hạn của làn (container trong game thường chậm hơn xe máy)
    const max = a.lane.speedLimit;
    const goal = clamp(pv.v + clamp(PACE_GAIN * err, -PACE_MAX_DROP, PACE_MAX_GAIN), Math.min(this.minPace, max), max);
    a.v0 += clamp(goal - a.v0, -PACE_RATE * DT, PACE_RATE * DT);
  }

  /** Ghi lại khoảng cách / tốc độ lúc người chơi thấy đèn của làn mình chuyển vàng (lần đầu trong pha vàng đó). */
  private trackYellow(v: Vehicle): void {
    const conn = v.nextLane;
    const jn = conn?.junction && v.lane.junction === null ? this.world.sim.junctions.find((j) => j.g.id === conn.junction) : undefined;
    if (!jn || jn.light(v.lane).color !== "yellow") {
      this.yellowSeen = null;
      return;
    }
    if (!this.yellowSeen || this.yellowSeen.lane !== v.lane.id) this.yellowSeen = { lane: v.lane.id, dist: v.lane.length - v.s, v: v.v };
  }

  private release(s: Situation): void {
    s.phase = "free";
    const a = s.vehicle;
    if (a) a.v0 = Math.min(a.spec.idm.v0, a.lane.speedLimit);
  }

  private close(s: Situation): void {
    if (s.phase === "done") return;
    s.phase = "done";
    if (this.role === "container" && this.auto && s.engaged && !s.spotted && s.nearTime >= MISS_NEAR - 1e-9) {
      s.missed = true;
      this.add("MOTORBIKE_MISSED", { t: s.firstNearT ?? this.t });
    }
  }

  private closeBlind(): void {
    if (this.blindStart === null) return;
    if (this.blindDur > BLIND_GRACE) this.add("IN_BLIND_ZONE", { t: this.blindStart, dur: this.blindDur });
    this.blindStart = null;
    this.blindDur = 0;
  }

  private checkHarsh(): void {
    const p = this.world.player;
    if (!p.truck || this.auto) return;
    const v = p.vehicle;
    const turning = (v.lane.junction !== null && v.lane.turn !== "straight") || (v.nextLane?.junction != null && v.nextLane.turn !== "straight");
    if (turning && p.assist >= HARSH_ASSIST) {
      this.harshT += DT;
      if (this.harshT >= HARSH_HOLD && this.harshArmed) {
        this.harshArmed = false;
        this.add("HARSH_STEERING");
        this.bump(DANGER.harsh, "harsh");
      }
    } else {
      this.harshT = 0;
      // Hết cua (về làn thường) mới được tính lần tiếp theo
      if (!turning) this.harshArmed = true;
    }
  }

  /** 10 lần/giây: vùng mù, xe máy sát xe, mức nguy hiểm, ghi hình. */
  private sample(): void {
    const sim = this.world.sim;
    const pv = this.world.player.vehicle;
    const t = this.t;
    let danger = 0;
    let reason: DangerReason = "";
    const bump = (d: number, r: DangerReason) => {
      if (d > danger) {
        danger = d;
        reason = r;
      }
    };
    const score = (n: BikeNear, turning: boolean) => {
      if (n.vis === "hidden") bump(DANGER.hidden + (turning ? DANGER.turning : 0), "hidden");
      else if (n.vis === "convex") bump(DANGER.convex + (turning ? DANGER.turning * 0.6 : 0), "convex");
      else bump(DANGER.near, "near");
    };
    const track = (s: Situation | null, n: BikeNear) => {
      if (!s) return;
      s.engaged = true;
      if (s.firstNearT === null) s.firstNearT = t;
      s.nearTime += SAMPLE_DT;
      if (n.vis === "hidden") s.hiddenTime += SAMPLE_DT;
      else if (n.vis === "convex") s.convexTime += SAMPLE_DT;
    };

    if (this.role === "motorbike") {
      let worst: BikeVisibility | null = null;
      for (const c of sim.vehicles) {
        if (c.type !== "container" || c === pv) continue;
        if (Math.abs(c.pose.x - pv.pose.x) > 35 || Math.abs(c.pose.y - pv.pose.y) > 35) continue;
        const near = motorbikesNear([pv], c, BIKE_NEAR);
        if (near.length === 0) continue;
        const n = near[0];
        const turning = c.signal === "right" || (c.lane.junction !== null && c.lane.turn === "right");
        score(n, turning);
        track(this.situationOf(c), n);
        if (worst === null || VIS_RANK[n.vis] > VIS_RANK[worst]) worst = n.vis;
      }
      this.blindNow = worst;
      if (worst === "hidden") {
        if (this.blindStart === null) this.blindStart = t;
        this.blindDur += SAMPLE_DT;
      } else this.closeBlind();
    } else {
      const turning = pv.signal === "right" || (pv.lane.junction !== null && pv.lane.turn === "right");
      for (const n of motorbikesNear(sim.vehicles, pv)) {
        track(this.situationOf(n.v), n);
        if (n.lat > -0.5) score(n, turning);
      }
    }
    // Xe tình huống ở gần (để luôn có đoạn phát lại cho tình huống, kể cả khi người chơi giữ khoảng cách tốt)
    const cp = bodyCenter(pv);
    for (const s of this.situations) {
      if (!s.vehicle || s.gone || s.phase === "done") continue;
      const ca = bodyCenter(s.vehicle);
      const d = Math.hypot(ca.x - cp.x, ca.y - cp.y);
      if (d < PRESENT_DIST) s.presented = true;
      bump(DANGER.actor * Math.max(0, 1 - d / 20), "actor");
    }
    if (this.spike > danger) {
      danger = this.spike;
      reason = this.spikeReason;
    }
    this.spike = 0;
    this.spikeReason = "";
    this.recorder.record({ t: round1(t), simTime: sim.time, danger: Math.round(danger * 10) / 10, reason, vehicles: this.snapshot(pv) });
  }

  private snapshot(pv: Vehicle): ReplayVehicle[] {
    const out: ReplayVehicle[] = [];
    for (const v of this.world.sim.vehicles) {
      if (v !== pv && Math.hypot(v.pose.x - pv.pose.x, v.pose.y - pv.pose.y) > REPLAY_RADIUS) continue;
      const p = v.pose;
      out.push({
        id: v.id,
        type: v.type,
        x: p.x,
        y: p.y,
        h: p.h,
        kx: p.kx,
        ky: p.ky,
        th: p.th,
        signal: v.signal,
        player: v === pv,
        actor: this.actorIds.has(v.id),
      });
    }
    return out;
  }
}
