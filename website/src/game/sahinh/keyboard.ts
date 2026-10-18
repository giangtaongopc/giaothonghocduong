// BÀN PHÍM kiểu game đua xe (người dùng chốt 19/10 – thay bản "giữ F/J" khó dùng):
//   ↑ / W: ga (giữ lâu ga tăng dần)   ↓ / S: phanh   ← → / A D: lái (đang đứng yên = ngoái đầu quan sát)
//   Q / E: xi nhan trái / phải (bấm lại để tắt)   Phím cách: còi
// Dùng KeyboardEvent.code (vị trí phím) nên không phụ thuộc kiểu bàn phím / ngôn ngữ.
import type { ControlCommand, Look, Signal } from "./commands";
import { CONTROL } from "./config";
import { approach, clamp } from "./fmath";

export type KeyAction = "throttle" | "brake" | "steerLeft" | "steerRight" | "signalLeft" | "signalRight" | "horn";

export const KEYS: Record<KeyAction, string[]> = {
  throttle: ["ArrowUp", "KeyW"],
  brake: ["ArrowDown", "KeyS"],
  steerLeft: ["ArrowLeft", "KeyA"],
  steerRight: ["ArrowRight", "KeyD"],
  signalLeft: ["KeyQ"],
  signalRight: ["KeyE"],
  horn: ["Space"],
};

export const KEY_LABELS: Record<KeyAction, { key: string; text: string }> = {
  throttle: { key: "↑", text: "Ga (giữ lâu ga tăng dần)" },
  brake: { key: "↓", text: "Phanh" },
  steerLeft: { key: "←", text: "Lái trái · đứng yên: ngoái trái" },
  steerRight: { key: "→", text: "Lái phải · đứng yên: ngoái phải" },
  signalLeft: { key: "Q", text: "Xi nhan trái (bấm lại để tắt)" },
  signalRight: { key: "E", text: "Xi nhan phải (bấm lại để tắt)" },
  horn: { key: "Cách", text: "Còi" },
};

export const GAME_CODES = new Set<string>(Object.values(KEYS).flat());

/**
 * Bộ gõ tiếng Việt (Unikey / EVKey…) ở chế độ gõ dấu có thể "nuốt" hoặc biến đổi phím W, S, A, D… → phím báo sai.
 * Dấu hiệu: e.code rỗng, key = "Process" / "Unidentified", hoặc đang soạn chữ (isComposing).
 */
export function looksLikeImeKey(e: { code: string; key: string; isComposing?: boolean }): boolean {
  return e.code === "" || e.key === "Process" || e.key === "Unidentified" || e.isComposing === true;
}

/** Gạt xi nhan bằng một phím / nút: bật bên đó; đang bật bên đó thì tắt. */
export function toggleSignal(cur: Signal, side: "left" | "right"): Signal {
  return cur === side ? "off" : side;
}

/** Trạng thái phím / nút giữ → lệnh điều khiển (góc lái và ga tăng dần, không giật). Dùng chung cho nút cảm ứng. */
export class HoldAdapter {
  readonly down = new Set<KeyAction>();
  private readonly sources = new Map<string, KeyAction>();
  private steer = 0;
  private throttleHeld = 0;
  private brake = 0;
  private signal: Signal = "off";
  /** Bộ lái bằng nghiêng (tuỳ chọn trên điện thoại): khác null thì thay cho ← → */
  tiltSteer: number | null = null;

  /** source: mã phím hoặc id ngón tay – nhả đúng nguồn đó mới thôi giữ. */
  press(action: KeyAction, source: string, repeat = false): void {
    if (!repeat && (action === "signalLeft" || action === "signalRight") && !this.sources.has(source))
      this.signal = toggleSignal(this.signal, action === "signalLeft" ? "left" : "right");
    this.sources.set(source, action);
    this.refresh();
  }

  release(source: string): void {
    this.sources.delete(source);
    this.refresh();
  }

  private refresh(): void {
    this.down.clear();
    for (const a of this.sources.values()) this.down.add(a);
  }

  /** Mất tiêu điểm cửa sổ / nhấc hết ngón: coi như nhả hết. */
  releaseAll(): void {
    this.sources.clear();
    this.down.clear();
  }

  /** speed: tốc độ hiện tại (m/s) – đứng yên thì ← → là ngoái đầu, không phải lái. */
  sample(dt: number, speed: number, c = CONTROL): ControlCommand {
    const lr = (this.down.has("steerRight") ? 1 : 0) - (this.down.has("steerLeft") ? 1 : 0);
    const still = speed < c.lookWhenBelow && !this.down.has("throttle");
    let look: Look = null;
    let target = lr;
    if (still && lr !== 0) {
      look = lr < 0 ? "left" : "right";
      target = 0;
    }
    if (this.tiltSteer !== null) this.steer = clamp(this.tiltSteer, -1, 1);
    else this.steer = approach(this.steer, target, (target === 0 ? c.keySteerReturn : c.keySteerRate) * dt);

    this.throttleHeld = this.down.has("throttle") ? this.throttleHeld + dt : 0;
    const x = clamp(this.throttleHeld / c.keyThrottleFullSec, 0, 1);
    const throttle = x * Math.sqrt(x); // đường cong x^1.5: nhích nhẹ lúc đầu, giữ lâu mới hết ga
    this.brake = this.down.has("brake") ? Math.min(1, this.brake + dt / c.keyBrakeRampSec) : 0;

    return {
      steer: this.steer,
      throttle,
      frontBrake: this.brake,
      rearBrake: this.brake,
      signal: this.signal,
      horn: this.down.has("horn"),
      look,
      // SECURITY / công bằng: bàn phím và nút bấm không có "tay nắm" – coi như hai tay luôn trên tay lái
      leftGrip: true,
      rightGrip: true,
    };
  }
}

/** Mã phím → hành động. */
export function actionOfCode(code: string): KeyAction | null {
  for (const [a, codes] of Object.entries(KEYS) as [KeyAction, string[]][]) if (codes.includes(code)) return a;
  return null;
}

// ---------------------------------------------------------------------------
// Màn KIỂM TRA BÀN PHÍM: các tổ hợp sẽ phải giữ cùng lúc khi chạy
// ---------------------------------------------------------------------------
export interface KeyCombo {
  id: string;
  label: string;
  codes: string[];
}

export const KEY_COMBOS: KeyCombo[] = [
  { id: "gas-left", label: "Ga + lái trái", codes: ["ArrowUp", "ArrowLeft"] },
  { id: "gas-right", label: "Ga + lái phải", codes: ["ArrowUp", "ArrowRight"] },
  { id: "gas-left-horn", label: "Ga + lái trái + còi", codes: ["ArrowUp", "ArrowLeft", "Space"] },
  { id: "gas-right-horn", label: "Ga + lái phải + còi", codes: ["ArrowUp", "ArrowRight", "Space"] },
  { id: "gas-left-sigq", label: "Ga + lái trái + xi nhan trái", codes: ["ArrowUp", "ArrowLeft", "KeyQ"] },
  { id: "gas-right-sige", label: "Ga + lái phải + xi nhan phải", codes: ["ArrowUp", "ArrowRight", "KeyE"] },
  { id: "brake-left", label: "Phanh + lái trái", codes: ["ArrowDown", "ArrowLeft"] },
  { id: "brake-right", label: "Phanh + lái phải", codes: ["ArrowDown", "ArrowRight"] },
];

export const CODE_LABEL: Record<string, string> = {
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  KeyQ: "Q",
  KeyE: "E",
  Space: "Cách",
};

/** Các phím của tổ hợp CHƯA nhận được. */
export function comboMissing(combo: KeyCombo, down: ReadonlySet<string>): string[] {
  return combo.codes.filter((c) => !down.has(c));
}
