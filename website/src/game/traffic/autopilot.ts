// Lái hộ xe người chơi theo đúng luật như xe máy tính (IDM, dừng đèn đỏ, chờ ô ở nút giao, chỉ lượn khi
// đủ khoảng trống và đã bật xi nhan ≥ 1 s). Thuần TypeScript – dùng cho test (xe người chơi đi đúng luật
// thì không bao giờ có va chạm) và có thể dùng cho chế độ "tự lái" sau này.
//
// Lái hộ chỉ GHI lệnh vào PlayerCommand như bàn phím / nút cảm ứng – không đụng vào trạng thái xe.

import type { Rng } from "../logic/random";
import type { TrafficSim } from "./sim";

export interface AutopilotOptions {
  /** Thỉnh thoảng đổi làn con (bật xi nhan trước, chỉ lượn khi an toàn). */
  laneChanges: boolean;
  /** Xác suất rẽ phải ở mỗi nút giao (0–1). */
  turnRight: number;
  /**
   * Hướng đi do lớp khác quyết định (vd. lộ trình của lượt chơi – GĐ5): trả "right" / "straight" cho làn vào
   * nút đang đi, hoặc null để chọn ngẫu nhiên theo turnRight.
   */
  turnFor?: (laneId: string) => "right" | "straight" | null;
}

/** Quyết định hướng đi khi còn cách vạch dừng chừng này (m) – trước khi bắt đầu xin ô. */
const DECIDE_DIST = 70;
/** Không đổi làn con khi còn cách vạch dừng dưới chừng này (m). */
const NO_CHANGE_DIST = 90;
const SIGNAL_LEAD = 1.3;
const GIVE_UP = 5;

export class Autopilot {
  private readonly sim: TrafficSim;
  private readonly rng: Rng;
  private readonly opts: AutopilotOptions;
  /** Làn vào nút đã quyết định hướng đi (để chỉ quyết một lần mỗi nút). */
  private decidedOn: string | null = null;
  private wantDir: "left" | "right" | null = null;
  private wantSince = 0;
  private nextIdea = 3;

  constructor(sim: TrafficSim, rng: Rng, opts: AutopilotOptions) {
    this.sim = sim;
    this.rng = rng;
    this.opts = opts;
  }

  /** Gọi trước mỗi sim.step(): ghi lệnh ga / phanh / xi nhan / chuyển làn cho bước kế tiếp. */
  update(): void {
    const sim = this.sim;
    const p = sim.player;
    if (!p) return;
    const v = p.vehicle;
    const cmd = p.cmd;
    const set = p.settings;
    const t = sim.time;

    // Dọc: làm đúng gia tốc mà logic xe máy tính chọn
    const a = sim.advice(v);
    if (a < 0) {
      cmd.throttle = 0;
      cmd.brake = Math.min(1, -a / set.brake);
    } else {
      const room = set.accel * (1 - Math.pow(v.v / set.maxSpeed, 4));
      cmd.brake = 0;
      cmd.throttle = room > 1e-3 ? Math.min(1, a / room) : 0;
    }

    const toLine = v.nextLane?.junction ? v.lane.length - v.s : Infinity;
    // Hướng đi ở nút giao: quyết một lần khi tới gần, bật xi nhan nếu rẽ
    if (toLine < DECIDE_DIST && this.decidedOn !== v.lane.id) {
      this.decidedOn = v.lane.id;
      this.wantDir = null;
      const planned = this.opts.turnFor?.(v.lane.id) ?? null;
      const right = planned ? planned === "right" : this.rng.next() < this.opts.turnRight;
      const want = right ? "right" : "none";
      if (v.signal !== want) cmd.blinker = right ? "right" : (v.signal as "left" | "right");
      return;
    }
    if (!this.opts.laneChanges || v.lane.junction || v.res || toLine < NO_CHANGE_DIST) {
      // Đang có ý định đổi làn mà hết chỗ đổi → tắt xi nhan
      if (this.wantDir && v.signal === this.wantDir && !(toLine < DECIDE_DIST)) cmd.blinker = this.wantDir;
      this.wantDir = null;
      return;
    }
    if (v.lc) return;
    if (this.wantDir) {
      if (v.signal !== this.wantDir) {
        this.wantDir = null;
        return;
      }
      if (t - this.wantSince < SIGNAL_LEAD) return;
      const safe = sim.laneChangeSafe(v, this.wantDir);
      if (safe) {
        cmd.lane = this.wantDir;
        this.wantDir = null;
        this.nextIdea = t + this.rng.range(4, 9);
      } else if (safe === null || t - this.wantSince > GIVE_UP) {
        cmd.blinker = this.wantDir; // tắt xi nhan, thôi đổi
        this.wantDir = null;
        this.nextIdea = t + this.rng.range(2, 5);
      }
      return;
    }
    if (t < this.nextIdea || v.v < 2) return;
    // Chọn làn con còn lại (xe máy có 2 làn con)
    const dir = v.u > 0 ? "left" : "right";
    if (sim.laneChangeSafe(v, dir) === null) {
      this.nextIdea = t + 3;
      return;
    }
    this.wantDir = dir;
    this.wantSince = t;
    if (v.signal !== dir) cmd.blinker = dir;
  }
}
