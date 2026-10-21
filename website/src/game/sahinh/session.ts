// MỘT LƯỢT CHẠY (thuần TypeScript): bước cố định, lệnh đã lượng tử hoá, ghi chuỗi lệnh, phát hiện "lái một tay",
// chạm vạch, ngoái đầu, xi nhan, còi; gom số liệu buổi thử (ẩn danh). Không phụ thuộc React / DOM.
import { CommandRecorder, type ControlCommand, GEAR_AUTO, type DeviceKind, type Look, quantize, type Signal } from "./commands";
import { ASSIST, AUTO_THROTTLE, type AssistLevel, CONTROL, PENALTY, PHYSICS, type PhysicsParams, SA_ENGINE_VERSION, STEP_DT } from "./config";
import { type Course, type DrillId, RouteTracker, inFinish, inStart, onObstacle, sectionAt, wheelOnLine } from "./course";
import { FAULTS, type Fault, type FaultCode } from "./faults";
import { type PreStart, SKIPPED_PRESTART } from "./procedure";
import { clamp, fatan2, fsin, wrapAngle } from "./fmath";
import { type BikeState, frontWheel, maxLeanAt, newBike, standUp, stepBike } from "./physics";

/** Lý do trượt: dưới 80 điểm, hoặc mã lỗi đình chỉ (faults.ts) */
export type FailReason = "DUOI_80_DIEM" | FaultCode;

/** Theo dõi lỗi "lái một tay" (mục 2.4): xe đang chạy mà nhả một tay nắm > 0,5 s → cảnh báo; > 1,5 s → lỗi. */
export class OneHandMonitor {
  released = 0;
  warned = false;
  faulted = false;

  constructor(
    private readonly warnSec: number = CONTROL.oneHandWarnSec,
    private readonly faultSec: number = CONTROL.oneHandFaultSec,
  ) {}

  update(bothHands: boolean, moving: boolean, dt: number): "warn" | "fault" | "clear" | null {
    if (bothHands || !moving) {
      const wasWarned = this.warned;
      this.released = 0;
      this.warned = false;
      this.faulted = false;
      return wasWarned ? "clear" : null;
    }
    this.released += dt;
    if (!this.faulted && this.released > this.faultSec) {
      this.faulted = true;
      return "fault";
    }
    if (!this.warned && this.released > this.warnSec) {
      this.warned = true;
      return "warn";
    }
    return null;
  }
}

export type SessionEvent =
  | { kind: "oneHandWarn" | "oneHandClear" | "oneHandFault" | "fall" | "standUp" | "horn" }
  | { kind: "footDown"; reason: "balance" | "stop" }
  | { kind: "lineTouch"; wheel: "front" | "rear"; points: number }
  | { kind: "bumps"; on: boolean }
  | { kind: "look"; side: "left" | "right" }
  | { kind: "signal"; signal: Signal }
  | { kind: "section"; id: 1 | 2 | 3 | 4 | null; name: string | null }
  | { kind: "finish"; sec: number }
  | { kind: "fail"; sec: number; score: number; reason: FailReason }
  | { kind: "fault"; fault: Fault }
  | { kind: "stall" }
  | { kind: "engine"; on: boolean };

/** Số liệu buổi thử (đặc tả GĐ1) – ẩn danh, không có tên / tài khoản. Bàn phím / nút bấm: không có lỗi "một tay". */
export interface TrialStats {
  engine: number;
  device: DeviceKind;
  durationSec: number;
  movingSec: number;
  distanceM: number;
  maxSpeedKmh: number;
  oneHandWarnings: number;
  oneHandFaults: number;
  footDowns: number;
  falls: number;
  lineTouches: number;
  /** Điểm bị trừ (hiện chỉ có: chạm vạch, 5 điểm / lần) và điểm còn lại (100 – trừ) */
  penaltyPoints: number;
  score: number;
  /** Trượt (kết thúc lượt) và lý do */
  failed: boolean;
  failReason: FailReason | null;
  horns: number;
  signals: number;
  looks: number;
  /** Thời gian làm quen: từ lúc bắt đầu chạy tới đầu đoạn chạy "sạch" familiarCleanSec giây đầu tiên. null = chưa đạt */
  familiarSec: number | null;
  /** Mức hỗ trợ + bài tập của lượt (đặc tả nâng cấp mục 4, 10) */
  assist: AssistLevel;
  drill: DrillId;
  /** Độ lệch trung bình khỏi đường lý tưởng khi đang chạy (cm) */
  routeDevCm: number;
  /** Về đích (bài tập / cả bài) */
  completed: boolean;
}

export class SaSession {
  readonly bike: BikeState;
  readonly recorder = new CommandRecorder();
  readonly oneHand = new OneHandMonitor();
  readonly events: SessionEvent[] = [];
  readonly stats: TrialStats;
  t = 0;
  steps = 0;
  signal: Signal = "off";
  horn = false;
  look: { side: "left" | "right"; until: number } | null = null;
  /** Bài đang chạy (1–4) theo vị trí xe; null = ngoài các bài */
  section: 1 | 2 | 3 | 4 | null = null;
  /** Giây lúc qua vạch đích (null = chưa về đích) */
  finishedAt: number | null = null;
  private lastPenaltyAt = -Infinity;
  private overtimeCount = 0;
  /** Chết máy: máy tắt cho tới khi người chơi tắt khoá rồi nổ lại; giây đã "ì máy" (số cao, chậm) */
  stalled = false;
  private lugFor = 0;
  /** Đã chạy nhanh hơn 1 m/s kể từ lần dừng hẳn trước (để tính chết máy khi chậm lại ở số cao) */
  private rolling = false;
  /** Các lỗi đã phạm trong lượt (mã, thời điểm, vị trí) – phiếu kết quả */
  readonly faults: Fault[] = [];
  private offRouteFor = 0;
  /** Lệnh vừa dùng ở bước trước (đã lượng tử hoá) */
  last: ControlCommand | null = null;
  /** Máy đang nổ (theo lệnh) */
  engineOn = false;
  /** Tư thế xe TRƯỚC bước mô phỏng cuối – để vẽ nội suy mượt giữa hai bước (không thuộc mô phỏng) */
  readonly prevPose = { x: 0, y: 0, heading: 0, lean: 0 };
  /** Tỉ lệ 0..1 của khung hình hiện tại giữa bước trước và bước cuối – trang đặt mỗi khung hình */
  renderAlpha = 1;
  /** Khe hở tới vạch – trang tính một lần mỗi khung hình, cảnh 3D đọc lại (không thuộc mô phỏng) */
  clearance: { left: number; right: number; leftAt: { x: number; y: number } | null; rightAt: { x: number; y: number } | null } | null = null;
  private prevLookCmd: Look = null;
  private readonly touching = { front: false, rear: false };
  private readonly touchEnd = { front: -Infinity, rear: -Infinity };
  private fallenAt = -Infinity;
  private firstMoveAt: number | null = null;
  private lastIncidentAt: number | null = null;
  private cleanMoving = 0;
  private devSum = 0;
  private devSec = 0;
  /** Tiến độ trên lộ trình chuẩn (đường lý tưởng) */
  readonly tracker: RouteTracker;
  readonly assist: AssistLevel;
  readonly params: PhysicsParams;
  /** Kết quả các bước trước hiệu lệnh (quy trình thi) – trang đặt lúc có hiệu lệnh; chấm lúc xe lăn bánh */
  preStart: PreStart;
  private readonly lookedBeforeMove = { left: false, right: false };
  private signaledBeforeMove = false;
  /** Đã lăn bánh, xi nhan trái còn bật: phải tắt trước khi ra khỏi ô xuất phát */
  private signalOffPending = false;
  /** Ngoái đầu lúc chờ hiệu lệnh (mô phỏng chưa chạy) – chỉ để vẽ góc nhìn, trang đặt */
  previewLook: "left" | "right" | null = null;
  /** Xi nhan lúc chờ hiệu lệnh – chỉ để hiển thị (đèn trên đồng hồ / nút), trang đặt */
  previewSignal: Signal = "off";

  constructor(
    readonly course: Course,
    device: DeviceKind,
    opts: { assist?: AssistLevel; params?: PhysicsParams; preStart?: PreStart } = {},
  ) {
    this.preStart = opts.preStart ?? SKIPPED_PRESTART;
    this.assist = opts.assist ?? "thi";
    this.params = opts.params ?? PHYSICS;
    this.bike = newBike(course);
    this.tracker = new RouteTracker(course.route);
    Object.assign(this.prevPose, { x: this.bike.x, y: this.bike.y, heading: this.bike.heading, lean: 0 });
    this.stats = {
      engine: SA_ENGINE_VERSION,
      device,
      durationSec: 0,
      movingSec: 0,
      distanceM: 0,
      maxSpeedKmh: 0,
      oneHandWarnings: 0,
      oneHandFaults: 0,
      footDowns: 0,
      falls: 0,
      lineTouches: 0,
      penaltyPoints: 0,
      score: PENALTY.startScore,
      failed: false,
      failReason: null,
      horns: 0,
      signals: 0,
      looks: 0,
      familiarSec: null,
      assist: this.assist,
      drill: course.drill,
      routeDevCm: 0,
      completed: false,
    };
  }

  /** Ga tự động (mức Làm quen): giữ tốc độ theo đoạn; đứng trong ô đích thì về 0. */
  private autoThrottle(): number {
    if (this.finishedAt !== null) return 0;
    const sec = this.section;
    return sec === 1 || sec === 3 || this.course.drill === "tron" || this.course.drill === "so8" ? AUTO_THROTTLE.curve : AUTO_THROTTLE.straight;
  }

  /** Hỗ trợ lái: lệnh lái để bám lộ trình (pure pursuit) trộn với lệnh người lái; người lái bẻ mạnh thì hỗ trợ yếu đi. */
  private assistSteer(raw: number, a: number): number {
    const b = this.bike;
    const r = this.course.route;
    if (b.v < 0.3 || b.fallen || this.finishedAt !== null || this.tracker.dev > 2.5 || r.length < 2) return raw;
    const ahead = 1.4 + 0.3 * b.v;
    let k = this.tracker.idx;
    const dist = (i: number) => Math.sqrt((r[i].x - b.x) * (r[i].x - b.x) + (r[i].y - b.y) * (r[i].y - b.y));
    while (k < r.length - 1 && dist(k) < ahead) k++;
    const ld = Math.max(0.6, dist(k));
    const alpha = wrapAngle(fatan2(r[k].x - b.x, r[k].y - b.y) - b.heading);
    const want = clamp((2 * fsin(alpha)) / ld / this.params.turnGain / maxLeanAt(Math.max(b.v, 0.5), this.params), -1, 1);
    const w = a * (1 - 0.5 * Math.abs(raw));
    return clamp(raw + w * (want - raw), -1, 1);
  }

  get looking(): "left" | "right" | null {
    if (this.previewLook) return this.previewLook;
    return this.look && this.t < this.look.until ? this.look.side : null;
  }

  private emit(e: SessionEvent): void {
    this.events.push(e);
    if (this.events.length > 200) this.events.splice(0, this.events.length - 200);
  }

  /** Ghi một lỗi theo bảng lỗi: trừ điểm (dưới passScore là trượt) hoặc đình chỉ. Sau khi về đích / trượt thì thôi chấm. */
  addFault(code: FaultCode): void {
    if (this.finishedAt !== null || this.stats.failed) return;
    const d = FAULTS[code];
    const f: Fault = { code, t: this.t, x: this.bike.x, y: this.bike.y, points: d.points };
    this.faults.push(f);
    this.emit({ kind: "fault", fault: f });
    if (d.points === null) return this.fail(code);
    this.stats.penaltyPoints += d.points;
    this.stats.score = Math.max(0, PENALTY.startScore - this.stats.penaltyPoints);
    if (this.stats.score < PENALTY.passScore) this.fail("DUOI_80_DIEM");
  }

  /** Xe vừa lăn bánh: chấm các bước trước xuất phát (quy trình thi). */
  private checkPreStart(cmd: ControlCommand): void {
    const p = this.preStart;
    if (!p.enforce) return;
    if (!p.mirrors) this.addFault("KHONG_CHINH_GUONG");
    // xi nhan: phải bật trái trước khi xuất phát; tắt trước khi ra khỏi ô xuất phát (kiểm ở bước sau – tắt chậm một chút
    // lúc vừa lăn bánh vẫn được; trong các hình không chấm xi nhan)
    const signaled = p.signalAtGo === "left" || this.signaledBeforeMove;
    if (!signaled) this.addFault("XI_NHAN_SAI_VI_TRI");
    else this.signalOffPending = cmd.signal === "left";
    if (!(p.lookedLeft || this.lookedBeforeMove.left) || !(p.lookedRight || this.lookedBeforeMove.right)) this.addFault("KHONG_NGOAI_DAU");
  }

  /** Trượt: kết thúc lượt (giao diện hiện phiếu kết quả). */
  private fail(reason: FailReason): void {
    if (this.finishedAt !== null || this.stats.failed) return;
    this.stats.failed = true;
    this.stats.failReason = reason;
    this.emit({ kind: "fail", sec: this.t, score: this.stats.score, reason });
  }

  private incident(): void {
    this.lastIncidentAt = this.t;
    this.cleanMoving = 0;
  }

  /** Một bước mô phỏng cố định STEP_DT. */
  step(raw: ControlCommand): void {
    const dt = STEP_DT;
    const lvl = ASSIST[this.assist];
    // Làm quen: ga tự động (đang phanh thì nhả ga) – ghi vào chuỗi lệnh nên phát lại vẫn đúng
    const thr = lvl.autoThrottle ? { ...raw, throttle: raw.frontBrake > 0 || raw.rearBrake > 0 ? 0 : this.autoThrottle() } : raw;
    // Làm quen / Luyện tập: hỗ trợ lái kéo nhẹ về lộ trình chuẩn – cũng ghi vào chuỗi lệnh
    const auto = lvl.steerAssist > 0 ? { ...thr, steer: this.assistSteer(thr.steer, lvl.steerAssist) } : thr;
    // Làm quen: không mô phỏng số. Chết máy: máy tắt cho tới khi người chơi tắt khoá (lệnh engine = false) rồi nổ lại
    const geared = lvl.autoThrottle ? { ...auto, gear: GEAR_AUTO } : auto;
    if (!geared.engine) this.stalled = false;
    const live = geared.engine && !this.stalled;
    // máy tắt thì không có ga (vẫn phanh, lái được khi xe còn trôi)
    const src = live ? geared : { ...geared, throttle: 0, engine: false };
    const cmd = quantize(src);
    if (cmd.engine !== this.engineOn) {
      this.engineOn = cmd.engine;
      this.emit({ kind: "engine", on: cmd.engine });
      if (!cmd.engine && this.bike.v > this.params.stopSpeed) this.addFault("TAT_MAY_KHI_CHAY");
    }
    const pb = this.bike;
    this.prevPose.x = pb.x;
    this.prevPose.y = pb.y;
    this.prevPose.heading = pb.heading;
    this.prevPose.lean = pb.lean;
    this.recorder.push(cmd);
    this.last = cmd;
    this.steps += 1;
    this.t = this.steps * dt;
    const b = this.bike;

    // Đổ xe: dựng lại sau 2 giây (bản thử – chưa chấm đình chỉ)
    if (b.fallen && this.t - this.fallenAt >= 2) {
      standUp(b);
      this.emit({ kind: "standUp" });
    }

    // ---- Xi nhan, còi, ngoái đầu (không cần buông tay: lệnh đến từ tay đang nắm) ----
    if (cmd.signal !== this.signal) {
      this.signal = cmd.signal;
      this.stats.signals += 1;
      this.emit({ kind: "signal", signal: cmd.signal });
    }
    if (cmd.horn && !this.horn) {
      this.stats.horns += 1;
      this.emit({ kind: "horn" });
    }
    this.horn = cmd.horn;
    // trước lúc lăn bánh: ngoái đầu / xi nhan sau hiệu lệnh vẫn tính cho quy trình xuất phát
    if (this.firstMoveAt === null) {
      if (cmd.look === "left") this.lookedBeforeMove.left = true;
      if (cmd.look === "right") this.lookedBeforeMove.right = true;
      if (cmd.signal === "left") this.signaledBeforeMove = true;
    }
    if (cmd.look && cmd.look !== this.prevLookCmd) {
      this.look = { side: cmd.look, until: this.t + CONTROL.lookSec };
      this.stats.looks += 1;
      this.emit({ kind: "look", side: cmd.look });
    }
    this.prevLookCmd = cmd.look;

    // ---- Vật lý ----
    const x0 = b.x;
    const y0 = b.y;
    for (const e of stepBike(b, cmd, dt, this.course, this.params, lvl.balance)) {
      if (e.kind === "fall") {
        this.fallenAt = this.t;
        this.stats.falls += 1;
        this.incident();
        this.emit({ kind: "fall" });
      } else if (e.kind === "footDown") {
        this.stats.footDowns += 1;
        this.incident();
        this.emit(e);
        this.addFault("CHAM_CHAN");
      } else this.emit(e);
    }
    const moved = Math.sqrt((b.x - x0) * (b.x - x0) + (b.y - y0) * (b.y - y0));
    this.stats.distanceM += moved;
    const moving = b.v > this.params.movingSpeed;
    this.tracker.update(b.x, b.y);
    // chạy sai đường: lệch xa lộ trình liên tục = trượt
    this.offRouteFor = moving && this.tracker.dev > PENALTY.offRouteM ? this.offRouteFor + dt : 0;
    if (this.offRouteFor >= PENALTY.offRouteSec) this.addFault("SAI_TRINH_TU");
    // quá 03 phút (chỉ "Cả bài"): cứ mỗi 15 giây trọn vẹn trừ một lần
    if (this.course.drill === "ca-bai" && this.finishedAt === null) {
      const over = Math.floor((this.t - PENALTY.timeLimitSec) / PENALTY.overtimeStepSec);
      while (this.overtimeCount < over && !this.stats.failed) {
        this.overtimeCount += 1;
        this.addFault("QUA_THOI_GIAN");
      }
    }
    if (moving && this.finishedAt === null) {
      this.devSum += this.tracker.dev * dt;
      this.devSec += dt;
      this.stats.routeDevCm = (this.devSum / this.devSec) * 100;
    }
    if (moving) {
      this.stats.movingSec += dt;
      if (this.firstMoveAt === null) {
        this.firstMoveAt = this.t;
        this.checkPreStart(cmd);
      }
      this.cleanMoving += dt;
      if (this.stats.familiarSec === null && this.cleanMoving >= CONTROL.familiarCleanSec) {
        this.stats.familiarSec = Math.max(0, (this.lastIncidentAt ?? this.firstMoveAt) - this.firstMoveAt);
      }
    }
    this.stats.maxSpeedKmh = Math.max(this.stats.maxSpeedKmh, b.v * 3.6);

    // ---- Lái một tay ----
    const r = this.oneHand.update(cmd.leftGrip && cmd.rightGrip, b.v > CONTROL.oneHandMinSpeed, dt);
    if (r === "warn") {
      this.stats.oneHandWarnings += 1;
      this.incident();
      this.emit({ kind: "oneHandWarn" });
    } else if (r === "fault") {
      this.stats.oneHandFaults += 1;
      this.emit({ kind: "oneHandFault" });
      this.addFault("LAI_MOT_TAY");
    } else if (r === "clear") this.emit({ kind: "oneHandClear" });

    // ---- Chết máy (xe số): đang chạy ở số cao (đã nhanh hơn 1 m/s) mà để xe chậm gần dừng (dưới gearStall) – quên về số.
    //      Xuất phát từ chỗ đứng yên, đứng yên không ga: không chết máy (người dùng góp ý 21–22/10) ----
    const g = cmd.gear ?? GEAR_AUTO;
    const lugging = this.engineOn && g >= 1 && g <= 4 && this.rolling && b.v < this.params.gearStall[g];
    if (b.v > 1) this.rolling = true;
    else if (b.v < this.params.stopSpeed) this.rolling = false;
    this.lugFor = lugging ? this.lugFor + dt : 0;
    if (lugging && this.lugFor >= this.params.stallSec) {
      this.lugFor = 0;
      this.stalled = true;
      this.engineOn = false; // không phải người chơi tắt máy – không tính lỗi tắt máy khi đang chạy
      this.emit({ kind: "stall" });
      this.emit({ kind: "engine", on: false });
      this.addFault("CHET_MAY");
    }

    // ---- Quy trình: xi nhan trái phải tắt trước khi ra khỏi ô xuất phát ----
    if (this.signalOffPending) {
      if (cmd.signal !== "left") this.signalOffPending = false;
      else if (!inStart(this.course, b.x, b.y)) {
        this.signalOffPending = false;
        this.addFault("XI_NHAN_SAI_VI_TRI");
      }
    }

    // ---- Bài đang chạy, về đích ----
    const sec = sectionAt(this.course, b.x, b.y);
    if ((sec?.id ?? null) !== this.section) {
      this.section = sec?.id ?? null;
      this.emit({ kind: "section", id: this.section, name: sec?.name ?? null });
    }
    // vào ô đích (ô xanh) là về đích – không cần dừng / tắt máy; phải đi gần hết lộ trình (bài vòng tròn: ô đích trùng ô
    // xuất phát – không tính về đích ngay khi vừa lăn bánh)
    const need = this.course.drill === "tron" ? 0.9 : 0.8;
    if (this.finishedAt === null && this.stats.movingSec > 0 && this.tracker.progress > need && inFinish(this.course, b.x, b.y)) {
      this.finishedAt = this.t;
      this.stats.completed = true;
      this.emit({ kind: "finish", sec: this.t });
    }

    // ---- Bánh xe chạm vạch (cùng một lần chạm liên tục chỉ tính một lần) ----
    const fw = frontWheel(b);
    this.wheelLine("front", wheelOnLine(this.course, fw.x, fw.y), fw);
    this.wheelLine("rear", wheelOnLine(this.course, b.x, b.y), b);

    this.stats.durationSec = this.t;
  }

  private wheelLine(wheel: "front" | "rear", on: boolean, at: { x: number; y: number }): void {
    if (on && !this.touching[wheel]) {
      if (this.t - this.touchEnd[wheel] >= CONTROL.lineRetouchSec) {
        this.stats.lineTouches += 1;
        // trừ điểm (hai bánh đè cùng lúc chỉ tính một lần); dưới 80 điểm là trượt – kết thúc lượt
        let points = 0;
        const code: FaultCode = onObstacle(this.course, at.x, at.y) ? "DE_VACH_CAN" : "DE_VACH_GIOI_HAN";
        if (this.finishedAt === null && !this.stats.failed && this.t - this.lastPenaltyAt >= PENALTY.penaltyGapSec) {
          points = FAULTS[code].points ?? 0;
          this.lastPenaltyAt = this.t;
        }
        this.emit({ kind: "lineTouch", wheel, points });
        if (points) this.addFault(code);
      }
    } else if (!on && this.touching[wheel]) this.touchEnd[wheel] = this.t;
    this.touching[wheel] = on;
  }

  /** Lấy và xoá các sự kiện chưa xử lý (giao diện gọi mỗi khung hình). */
  drain(): SessionEvent[] {
    return this.events.splice(0, this.events.length);
  }
}
