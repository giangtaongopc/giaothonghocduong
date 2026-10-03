// Đèn tín hiệu theo chu kỳ cố định – hàm thuần của thời gian mô phỏng (cùng thời điểm → cùng màu đèn).
// Mỗi pha có các nhóm đèn được xanh cùng lúc, sau đó vàng rồi đỏ toàn phần (mọi hướng đều đỏ
// để xe còn trong nút kịp ra). Thời lượng là THÔNG SỐ TRÒ CHƠI, không phải trích dẫn quy định.

import type { SignalPhaseConfig } from "./network";

export type LightColor = "green" | "yellow" | "red";

export interface LightState {
  color: LightColor;
  /** Còn bao lâu nữa thì đổi màu (s). */
  remaining: number;
}

interface Phase {
  groups: ReadonlySet<string>;
  start: number;
  green: number;
  yellow: number;
}

export class SignalPlan {
  readonly cycle: number;
  readonly groups: readonly string[];
  readonly offset: number;
  private readonly phases: Phase[];

  constructor(cfg: { phases: SignalPhaseConfig[]; offset?: number }) {
    if (cfg.phases.length === 0) throw new Error("Đèn tín hiệu: cần ít nhất một pha");
    let t = 0;
    const groups = new Set<string>();
    this.phases = cfg.phases.map((p) => {
      if (!(p.green > 0) || p.yellow < 0 || p.allRed < 0) throw new Error("Đèn tín hiệu: thời lượng pha không hợp lệ");
      const ph = { groups: new Set(p.groups), start: t, green: p.green, yellow: p.yellow };
      for (const g of p.groups) groups.add(g);
      t += p.green + p.yellow + p.allRed;
      return ph;
    });
    this.cycle = t;
    this.groups = [...groups];
    this.offset = cfg.offset ?? 0;
  }

  /** Thời điểm trong chu kỳ [0, cycle). */
  phaseTime(t: number): number {
    const x = (t - this.offset) % this.cycle;
    return x < 0 ? x + this.cycle : x;
  }

  state(group: string, t: number, out: LightState = { color: "red", remaining: 0 }): LightState {
    const tc = this.phaseTime(t);
    let nextGreen = Infinity;
    for (const p of this.phases) {
      if (!p.groups.has(group)) continue;
      const d = tc - p.start;
      if (d >= 0 && d < p.green) {
        out.color = "green";
        out.remaining = p.green - d;
        return out;
      }
      if (d >= p.green && d < p.green + p.yellow) {
        out.color = "yellow";
        out.remaining = p.green + p.yellow - d;
        return out;
      }
      const wait = d < 0 ? -d : this.cycle - d;
      if (wait < nextGreen) nextGreen = wait;
    }
    out.color = "red";
    out.remaining = nextGreen;
    return out;
  }
}
