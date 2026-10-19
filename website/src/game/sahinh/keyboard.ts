// BÀN PHÍM kiểu game đua xe (người dùng chốt 19/10), GA THEO NẤC (đặc tả nâng cấp mục 2):
//   ↑ / W: tăng một nấc ga   ↓ / S: giảm một nấc (đang ở nấc 0 mà giữ = phanh)   ← → / A D: lái (đứng yên = ngoái đầu)
//   Q / E: xi nhan trái / phải (bấm lại để tắt)   Phím cách: còi
// Nút cảm ứng: GA (+1 nấc), − (−1 nấc), PHANH (giữ = phanh ngay, ga về 0) – dùng chung HoldAdapter.
// Dùng KeyboardEvent.code (vị trí phím) nên không phụ thuộc kiểu bàn phím / ngôn ngữ.
import type { ControlCommand, Look, Signal } from "./commands";
import { CONTROL, PHYSICS } from "./config";
import { approach, clamp } from "./fmath";

export type KeyAction = "gearUp" | "gearDown" | "brake" | "steerLeft" | "steerRight" | "signalLeft" | "signalRight" | "horn" | "engine";

export const KEYS: Partial<Record<KeyAction, string[]>> = {
  gearUp: ["ArrowUp", "KeyW"],
  gearDown: ["ArrowDown", "KeyS"],
  steerLeft: ["ArrowLeft", "KeyA"],
  steerRight: ["ArrowRight", "KeyD"],
  signalLeft: ["KeyQ"],
  signalRight: ["KeyE"],
  horn: ["Space"],
  engine: ["KeyN"],
};

export const KEY_LABELS: Partial<Record<KeyAction, { key: string; text: string }>> = {
  gearUp: { key: "↑", text: "Tăng một nấc ga (xe giữ tốc độ, không cần đè phím)" },
  gearDown: { key: "↓", text: "Giảm một nấc ga · ở nấc 0 giữ ↓ = phanh" },
  steerLeft: { key: "←", text: "Lái trái · đứng yên: ngoái trái" },
  steerRight: { key: "→", text: "Lái phải · đứng yên: ngoái phải" },
  signalLeft: { key: "Q", text: "Xi nhan trái (bấm lại để tắt)" },
  signalRight: { key: "E", text: "Xi nhan phải (bấm lại để tắt)" },
  horn: { key: "Cách", text: "Còi" },
  engine: { key: "N", text: "Nổ máy / tắt máy (chỉ khi xe đứng yên)" },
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

/** Trạng thái phím / nút → lệnh điều khiển (lái mượt, ga theo nấc). Dùng chung bàn phím và nút cảm ứng. */
export class HoldAdapter {
  readonly down = new Set<KeyAction>();
  private readonly sources = new Map<string, KeyAction>();
  private steer = 0;
  /** Nấc ga hiện tại 0..steps */
  gear = 0;
  private brake = 0;
  /** ↓ bấm khi đang ở nấc 0 (giữ = phanh ngay); giây đã giữ ↓ sau khi về nấc 0 */
  private brakeArmed = false;
  private downHeld0 = 0;
  private signal: Signal = "off";
  /** Máy đang nổ; yêu cầu bật / tắt chờ áp dụng khi xe đứng yên */
  engine = false;
  private engineToggle = false;
  /** Bộ lái bằng nghiêng (tuỳ chọn trên điện thoại): khác null thì thay cho ← → */
  tiltSteer: number | null = null;
  readonly steps: number;

  constructor(steps: number = PHYSICS.gearSteps) {
    this.steps = steps;
  }

  /** source: mã phím hoặc id ngón tay – nhả đúng nguồn đó mới thôi giữ. repeat = sự kiện lặp khi đè phím (bỏ qua). */
  press(action: KeyAction, source: string, repeat = false): void {
    const fresh = !repeat && !this.sources.has(source);
    if (fresh) {
      if (action === "signalLeft" || action === "signalRight") this.signal = toggleSignal(this.signal, action === "signalLeft" ? "left" : "right");
      else if (action === "gearUp") this.gear = Math.min(this.steps, this.gear + 1);
      else if (action === "gearDown") {
        this.brakeArmed = this.gear === 0;
        this.gear = Math.max(0, this.gear - 1);
        this.downHeld0 = 0;
      } else if (action === "brake") this.gear = 0;
      else if (action === "engine") this.engineToggle = true;
    }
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
    if (!this.down.has("gearDown")) this.brakeArmed = false;
  }

  /** Mất tiêu điểm cửa sổ / nhấc hết ngón: coi như nhả hết (nấc ga giữ nguyên). */
  releaseAll(): void {
    this.sources.clear();
    this.down.clear();
    this.brakeArmed = false;
  }

  /** speed: tốc độ hiện tại (m/s) – đứng yên (nấc 0) thì ← → là ngoái đầu, không phải lái. */
  sample(dt: number, speed: number, c = CONTROL): ControlCommand {
    // nổ / tắt máy chỉ khi xe đứng yên (tắt máy lúc đang chạy là nguy hiểm); tắt máy thì ga về 0
    if (this.engineToggle) {
      this.engineToggle = false;
      if (speed < c.lookWhenBelow) {
        this.engine = !this.engine;
        this.gear = 0;
      }
    }
    if (!this.engine) this.gear = 0;
    const lr = (this.down.has("steerRight") ? 1 : 0) - (this.down.has("steerLeft") ? 1 : 0);
    const still = speed < c.lookWhenBelow && this.gear === 0;
    let look: Look = null;
    let target = lr;
    if (still && lr !== 0) {
      look = lr < 0 ? "left" : "right";
      target = 0;
    }
    if (this.tiltSteer !== null) this.steer = clamp(this.tiltSteer, -1, 1);
    else this.steer = approach(this.steer, target, (target === 0 ? c.keySteerReturn : c.keySteerRate) * dt);

    // phanh: giữ nút PHANH; hoặc ↓ ở nấc 0 (bấm lúc đã ở 0, hoặc giữ tiếp sau khi về 0)
    if (this.down.has("gearDown") && this.gear === 0) this.downHeld0 += dt;
    else this.downHeld0 = 0;
    const braking = this.down.has("brake") || (this.down.has("gearDown") && this.gear === 0 && (this.brakeArmed || this.downHeld0 >= c.brakeHoldSec));
    this.brake = braking ? Math.min(1, this.brake + dt / c.keyBrakeRampSec) : 0;

    return {
      steer: this.steer,
      throttle: this.gear / this.steps,
      frontBrake: this.brake,
      rearBrake: this.brake,
      signal: this.signal,
      horn: this.down.has("horn"),
      look,
      // bàn phím và nút bấm không có "tay nắm" – coi như hai tay luôn trên tay lái
      leftGrip: true,
      rightGrip: true,
      engine: this.engine,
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
