// BÀN PHÍM – "tư thế gõ 10 ngón" (đặc tả mục 2.2). Ngón trỏ trái GIỮ F = tay trái nắm, ngón trỏ phải GIỮ J =
// tay phải nắm. Mọi thao tác khác bấm bằng các ngón còn lại – không phải buông F / J.
// Dùng KeyboardEvent.code (vị trí phím) nên không phụ thuộc kiểu bàn phím / ngôn ngữ.
import type { ControlCommand, Look, Signal } from "./commands";
import { CONTROL } from "./config";
import { approach, clamp } from "./fmath";

export const KEYMAP = {
  leftGrip: "KeyF",
  rightGrip: "KeyJ",
  steerLeft: "KeyA",
  steerRight: "KeyD",
  signalLeft: "KeyW",
  signalRight: "KeyE",
  signalOff: "KeyS",
  horn: "Space",
  rearBrake: "ShiftLeft",
  throttle: "KeyK",
  frontBrake: "KeyL",
  lookLeft: "KeyI",
  lookRight: "KeyO",
} as const;
export type KeyAction = keyof typeof KEYMAP;

/** Nhãn hiển thị cho bàn phím ảo / hướng dẫn. */
export const KEY_LABELS: Record<KeyAction, { key: string; text: string; hand: "left" | "right" }> = {
  leftGrip: { key: "F", text: "Giữ = tay trái nắm", hand: "left" },
  steerLeft: { key: "A", text: "Lái trái", hand: "left" },
  steerRight: { key: "D", text: "Lái phải", hand: "left" },
  signalLeft: { key: "W", text: "Xi nhan trái", hand: "left" },
  signalRight: { key: "E", text: "Xi nhan phải", hand: "left" },
  signalOff: { key: "S", text: "Tắt xi nhan", hand: "left" },
  horn: { key: "Cách", text: "Còi (ngón cái)", hand: "left" },
  rearBrake: { key: "Shift trái", text: "Phanh sau", hand: "left" },
  rightGrip: { key: "J", text: "Giữ = tay phải nắm", hand: "right" },
  throttle: { key: "K", text: "Giữ = ga (giữ lâu ga tăng dần)", hand: "right" },
  frontBrake: { key: "L", text: "Phanh trước", hand: "right" },
  lookLeft: { key: "I", text: "Ngoái đầu trái", hand: "right" },
  lookRight: { key: "O", text: "Ngoái đầu phải", hand: "right" },
};

export const GAME_CODES = new Set<string>(Object.values(KEYMAP));

/**
 * Bộ gõ tiếng Việt (Unikey / EVKey…) ở chế độ gõ dấu có thể "nuốt" hoặc biến đổi phím W, S, A, D… → phím báo sai.
 * Dấu hiệu: e.code rỗng, key = "Process" / "Unidentified", hoặc đang soạn chữ (isComposing).
 */
export function looksLikeImeKey(e: { code: string; key: string; isComposing?: boolean }): boolean {
  return e.code === "" || e.key === "Process" || e.key === "Unidentified" || e.isComposing === true;
}

/** Trạng thái bàn phím → lệnh điều khiển, lấy mẫu theo bước mô phỏng (góc lái và ga tăng dần, không giật). */
export class KeyboardAdapter {
  readonly down = new Set<string>();
  private steer = 0;
  private throttleHeld = 0;
  private front = 0;
  private rear = 0;
  private signal: Signal = "off";
  private pending: Signal | null = null;

  keyDown(code: string, repeat = false): void {
    if (!repeat) {
      if (code === KEYMAP.signalLeft) this.pending = "left";
      else if (code === KEYMAP.signalRight) this.pending = "right";
      else if (code === KEYMAP.signalOff) this.pending = "off";
    }
    this.down.add(code);
  }

  keyUp(code: string): void {
    this.down.delete(code);
  }

  /** Mất tiêu điểm cửa sổ: coi như nhả hết phím (tránh xe chạy mãi vì mất sự kiện nhả phím). */
  releaseAll(): void {
    this.down.clear();
  }

  private is(a: KeyAction): boolean {
    return this.down.has(KEYMAP[a]);
  }

  sample(dt: number, c = CONTROL): ControlCommand {
    const target = (this.is("steerRight") ? 1 : 0) - (this.is("steerLeft") ? 1 : 0);
    this.steer = approach(this.steer, target, (target === 0 ? c.keySteerReturn : c.keySteerRate) * dt);

    this.throttleHeld = this.is("throttle") ? this.throttleHeld + dt : 0;
    const x = clamp(this.throttleHeld / c.keyThrottleFullSec, 0, 1);
    const throttle = x * Math.sqrt(x); // đường cong x^1.5: nhích nhẹ lúc đầu, giữ lâu mới hết ga

    const ramp = dt / c.keyBrakeRampSec;
    this.front = this.is("frontBrake") ? Math.min(1, this.front + ramp) : 0;
    this.rear = this.is("rearBrake") ? Math.min(1, this.rear + ramp) : 0;

    if (this.pending) {
      this.signal = this.pending;
      this.pending = null;
    }
    let look: Look = null;
    if (this.is("lookLeft")) look = "left";
    else if (this.is("lookRight")) look = "right";

    return {
      steer: this.steer,
      throttle,
      frontBrake: this.front,
      rearBrake: this.rear,
      signal: this.signal,
      horn: this.is("horn"),
      look,
      leftGrip: this.is("leftGrip"),
      rightGrip: this.is("rightGrip"),
    };
  }
}

// ---------------------------------------------------------------------------
// Màn KIỂM TRA BÀN PHÍM: các tổ hợp sẽ phải giữ cùng lúc khi chạy
// ---------------------------------------------------------------------------
export interface KeyCombo {
  id: string;
  label: string;
  actions: KeyAction[];
}

export const KEY_COMBOS: KeyCombo[] = [
  { id: "grip-gas", label: "Hai tay nắm + ga", actions: ["leftGrip", "rightGrip", "throttle"] },
  { id: "gas-left-horn", label: "Ga + lái trái + còi", actions: ["leftGrip", "rightGrip", "throttle", "steerLeft", "horn"] },
  { id: "gas-right-sigL", label: "Ga + lái phải + xi nhan trái", actions: ["leftGrip", "rightGrip", "throttle", "steerRight", "signalLeft"] },
  { id: "gas-left-sigR", label: "Ga + lái trái + xi nhan phải", actions: ["leftGrip", "rightGrip", "throttle", "steerLeft", "signalRight"] },
  { id: "brakes-left", label: "Hai phanh + lái trái", actions: ["leftGrip", "rightGrip", "frontBrake", "rearBrake", "steerLeft"] },
  { id: "brakes-right", label: "Hai phanh + lái phải", actions: ["leftGrip", "rightGrip", "frontBrake", "rearBrake", "steerRight"] },
  { id: "gas-look-left", label: "Ga + lái trái + ngoái trái", actions: ["leftGrip", "rightGrip", "throttle", "steerLeft", "lookLeft"] },
  { id: "gas-look-right", label: "Ga + lái phải + ngoái phải", actions: ["leftGrip", "rightGrip", "throttle", "steerRight", "lookRight"] },
];

export const comboCodes = (c: KeyCombo) => c.actions.map((a) => KEYMAP[a]);

/**
 * Kết quả một tổ hợp từ các phím đang nhận được: đủ hết = đạt; thiếu đúng phím mà người dùng xác nhận đang giữ = kẹt
 * phím (ghosting). Trả về các phím của tổ hợp CHƯA nhận được.
 */
export function comboMissing(combo: KeyCombo, down: ReadonlySet<string>): string[] {
  return comboCodes(combo).filter((c) => !down.has(c));
}
