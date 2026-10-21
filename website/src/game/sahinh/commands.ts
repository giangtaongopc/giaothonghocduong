// LỆNH ĐIỀU KHIỂN CHUNG (đặc tả mục 2): cảm ứng, bàn phím, tay cầm đều dịch thao tác thành cùng một bộ lệnh này.
// Vật lý, lỗi "lái một tay", chấm điểm chỉ nhìn bộ lệnh – không biết người chơi dùng thiết bị gì.
// Lệnh được LƯỢNG TỬ HOÁ trước khi đưa vào mô phỏng: chuỗi lệnh ghi lại = đúng thứ mô phỏng đã chạy → phát lại /
// server chạy lại cho cùng kết quả (mục 9).

export type Signal = "left" | "right" | "off";
export type Look = "left" | "right" | null;
export type DeviceKind = "touch" | "keyboard" | "gamepad";

export interface ControlCommand {
  /** −1 (trái) … 1 (phải) */
  steer: number;
  /** 0 … 1 */
  throttle: number;
  frontBrake: number;
  rearBrake: number;
  signal: Signal;
  horn: boolean;
  look: Look;
  leftGrip: boolean;
  rightGrip: boolean;
  /** Máy đang nổ (bấm N / nút NỔ MÁY). Máy tắt: không có ga (đặc tả nâng cấp mục 6 – nổ máy mới có tiếng động cơ). */
  engine: boolean;
  /** Số đang cài (xe số): 0 = số N (không truyền lực), 1..4; GEAR_AUTO hoặc không có = không mô phỏng số (tay ga / ga tự động) */
  gear?: number;
}

/** Không mô phỏng số (tay ga, mức Làm quen ga tự động) */
export const GEAR_AUTO = 7;

export const NEUTRAL: Readonly<ControlCommand> = Object.freeze({
  steer: 0,
  throttle: 0,
  frontBrake: 0,
  rearBrake: 0,
  signal: "off",
  horn: false,
  look: null,
  leftGrip: false,
  rightGrip: false,
  engine: false,
  gear: GEAR_AUTO,
});

const q127 = (v: number) => Math.round(Math.max(-1, Math.min(1, v)) * 127);
const q255 = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255);
const SIG: Signal[] = ["off", "left", "right"];
const LOOK: Look[] = [null, "left", "right"];

/** Bộ số nguyên gọn của một lệnh: [steer, throttle, front, rear, signal, horn, look, cờ (tay trái 1 | tay phải 2 | máy nổ 4 | số × 8)]. */
export type PackedCommand = [number, number, number, number, number, number, number, number];

export function pack(c: ControlCommand): PackedCommand {
  return [
    q127(c.steer),
    q255(c.throttle),
    q255(c.frontBrake),
    q255(c.rearBrake),
    SIG.indexOf(c.signal),
    c.horn ? 1 : 0,
    LOOK.indexOf(c.look),
    (c.leftGrip ? 1 : 0) | (c.rightGrip ? 2 : 0) | (c.engine ? 4 : 0) | (Math.max(0, Math.min(GEAR_AUTO, Math.round(c.gear ?? GEAR_AUTO))) << 3),
  ];
}

export function unpack(p: PackedCommand): ControlCommand {
  return {
    steer: p[0] / 127,
    throttle: p[1] / 255,
    frontBrake: p[2] / 255,
    rearBrake: p[3] / 255,
    signal: SIG[p[4]] ?? "off",
    horn: p[5] === 1,
    look: LOOK[p[6]] ?? null,
    leftGrip: (p[7] & 1) === 1,
    rightGrip: (p[7] & 2) === 2,
    engine: (p[7] & 4) === 4,
    gear: (p[7] >> 3) & 7,
  };
}

/** Lệnh mô phỏng thật sự dùng (đã lượng tử hoá) – máy học sinh và server cùng đi qua hàm này. */
export const quantize = (c: ControlCommand): ControlCommand => unpack(pack(c));

const samePacked = (a: PackedCommand, b: PackedCommand) => a.every((v, i) => v === b[i]);

/** Ghi chuỗi lệnh theo từng bước mô phỏng, nén các bước giống nhau liên tiếp: [số bước, ...lệnh]. */
export class CommandRecorder {
  readonly runs: [number, ...PackedCommand][] = [];

  push(c: ControlCommand): void {
    const p = pack(c);
    const last = this.runs[this.runs.length - 1];
    if (last && samePacked(last.slice(1) as PackedCommand, p)) last[0] += 1;
    else this.runs.push([1, ...p]);
  }

  get steps(): number {
    return this.runs.reduce((s, r) => s + r[0], 0);
  }
}

/** Giải nén chuỗi lệnh đã ghi thành từng lệnh theo bước. */
export function* expandRuns(runs: readonly (readonly number[])[]): Generator<ControlCommand> {
  for (const r of runs) {
    const c = unpack(r.slice(1) as PackedCommand);
    for (let i = 0; i < r[0]; i++) yield c;
  }
}
