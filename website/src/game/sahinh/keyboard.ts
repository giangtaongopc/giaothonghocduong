// BÀN PHÍM kiểu game đua xe (người dùng chốt 19/10). GA GIỮ / BUÔNG (người dùng góp ý 21/10: buông ga mà xe vẫn chạy
// là sai – bỏ ga theo nấc): ↑ / W giữ = vặn ga, buông = xe bò chậm   ↓ / S giữ = phanh   ← → / A D: lái (đứng yên =
// ngoái đầu)   Q / E: xi nhan trái / phải (bấm lại để tắt)   Phím cách: còi
// Nút cảm ứng: GA (giữ), PHANH (giữ) – dùng chung HoldAdapter.
// Dùng KeyboardEvent.code (vị trí phím) nên không phụ thuộc kiểu bàn phím / ngôn ngữ.
import { type ControlCommand, GEAR_AUTO, type Look, type Signal } from "./commands";
import { CONTROL, PHYSICS } from "./config";
import { approach, clamp } from "./fmath";

export type KeyAction = "gas" | "brake" | "shiftUp" | "shiftDown" | "steerLeft" | "steerRight" | "signalLeft" | "signalRight" | "horn" | "engine";

export const KEYS: Partial<Record<KeyAction, string[]>> = {
  gas: ["ArrowUp", "KeyW"],
  brake: ["ArrowDown", "KeyS"],
  steerLeft: ["ArrowLeft", "KeyA"],
  steerRight: ["ArrowRight", "KeyD"],
  signalLeft: ["KeyQ"],
  signalRight: ["KeyE"],
  horn: ["Space"],
  engine: ["KeyN"],
  shiftUp: ["KeyX"],
  shiftDown: ["KeyZ"],
};

export const KEY_LABELS: Partial<Record<KeyAction, { key: string; text: string }>> = {
  gas: { key: "↑", text: "Giữ = vặn ga · buông ra xe bò chậm đều" },
  brake: { key: "↓", text: "Giữ = phanh" },
  steerLeft: { key: "←", text: "Lái trái · đứng yên: ngoái trái" },
  steerRight: { key: "→", text: "Lái phải · đứng yên: ngoái phải" },
  signalLeft: { key: "Q", text: "Xi nhan trái (bấm lại để tắt)" },
  signalRight: { key: "E", text: "Xi nhan phải (bấm lại để tắt)" },
  horn: { key: "Cách", text: "Còi" },
  engine: { key: "N", text: "Nổ máy (xe đứng yên) / tắt máy – tắt khi đang chạy là trượt" },
  shiftUp: { key: "X", text: "Tăng số (N → 1 → 4) – nổ máy rồi mới vào số" },
  shiftDown: { key: "Z", text: "Giảm số · thi sa hình chạy số 3; số 4 đi chậm mà rồ ga là chết máy" },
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

/** Trạng thái phím / nút → lệnh điều khiển (lái mượt, ga giữ / buông). Dùng chung bàn phím và nút cảm ứng. */
export class HoldAdapter {
  readonly down = new Set<KeyAction>();
  private readonly sources = new Map<string, KeyAction>();
  private steer = 0;
  /** Độ mở ga hiện tại 0..1: giữ GA thì tăng dần, buông ra thì về 0 (xe chậm dần) */
  throttle = 0;
  private brake = 0;
  private signal: Signal = "off";
  /** Máy đang nổ; yêu cầu bật / tắt chờ áp dụng khi xe đứng yên */
  engine = false;
  private engineToggle = false;
  /** Bộ lái bằng nghiêng (tuỳ chọn trên điện thoại): khác null thì thay cho ← → */
  tiltSteer: number | null = null;
  /** Số lần bấm sang số khi máy chưa nổ (trang báo "nổ máy trước rồi mới vào số") */
  shiftBlocked = 0;
  /** Số đang cài (xe số): 0 = N, 1..4; GEAR_AUTO = tay ga. Máy tắt thì luôn ở N – nổ máy rồi mới vào số */
  gear = PHYSICS.vehicle === "xe_so" ? 0 : GEAR_AUTO;

  /** source: mã phím hoặc id ngón tay – nhả đúng nguồn đó mới thôi giữ. repeat = sự kiện lặp khi đè phím (bỏ qua). */
  press(action: KeyAction, source: string, repeat = false): void {
    const fresh = !repeat && !this.sources.has(source);
    if (fresh) {
      if (action === "signalLeft" || action === "signalRight") this.signal = toggleSignal(this.signal, action === "signalLeft" ? "left" : "right");
      else if (action === "engine") this.engineToggle = true;
      else if (this.engine && this.gear !== GEAR_AUTO && action === "shiftUp") this.gear = Math.min(4, this.gear + 1);
      else if (this.engine && this.gear !== GEAR_AUTO && action === "shiftDown") this.gear = Math.max(0, this.gear - 1);
      else if (!this.engine && this.gear !== GEAR_AUTO && (action === "shiftUp" || action === "shiftDown")) this.shiftBlocked += 1;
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
  }

  /** Mất tiêu điểm cửa sổ / nhấc hết ngón: coi như nhả hết (buông ga). */
  releaseAll(): void {
    this.sources.clear();
    this.down.clear();
  }

  /** speed: tốc độ hiện tại (m/s) – đứng yên (không ga) thì ← → là ngoái đầu, không phải lái. */
  sample(dt: number, speed: number, c = CONTROL): ControlCommand {
    // nổ máy khi xe đứng yên; TẮT MÁY lúc đang chạy vẫn tắt được nhưng là lỗi TRƯỢT (session chấm); tắt máy thì ga về 0
    if (this.engineToggle) {
      this.engineToggle = false;
      if (speed < c.lookWhenBelow || this.engine) {
        this.engine = !this.engine;
        this.throttle = 0;
      }
    }
    // máy tắt (tắt khoá / chết máy) thì về số N
    if (!this.engine && this.gear !== GEAR_AUTO) this.gear = 0;
    // phanh: giữ PHANH / ↓ – đang phanh thì không ăn ga
    const braking = this.down.has("brake");
    this.brake = braking ? Math.min(1, this.brake + dt / c.keyBrakeRampSec) : 0;
    // ga: GIỮ GA / ↑ thì vặn ga dần lên; BUÔNG ra mà xe đang chạy thì về mức ga không tải → xe bò đều (như xe số nhả
    // ga), dễ ôm cua; đang phanh hoặc đã dừng hẳn thì không có ga
    const gas = this.engine && !braking && this.down.has("gas");
    const idleFrac = this.gear === GEAR_AUTO ? c.idleThrottle : this.gear === 0 ? 0 : PHYSICS.gearIdle[this.gear] / PHYSICS.gearMax[this.gear];
    const idle = this.engine && !braking && speed > c.creepFrom ? idleFrac : 0;
    const want = gas ? 1 : idle;
    this.throttle = this.engine ? (braking ? 0 : approach(this.throttle, want, (want > this.throttle ? c.throttleRise : c.throttleFall) * dt)) : 0;

    const lr = (this.down.has("steerRight") ? 1 : 0) - (this.down.has("steerLeft") ? 1 : 0);
    const still = speed < c.lookWhenBelow && !gas;
    let look: Look = null;
    let target = lr;
    if (still && lr !== 0) {
      look = lr < 0 ? "left" : "right";
      target = 0;
    }
    if (this.tiltSteer !== null) this.steer = clamp(this.tiltSteer, -1, 1);
    else this.steer = approach(this.steer, target, (target === 0 ? c.keySteerReturn : c.keySteerRate) * dt);

    return {
      steer: this.steer,
      throttle: this.throttle,
      frontBrake: this.brake,
      rearBrake: this.brake,
      signal: this.signal,
      horn: this.down.has("horn"),
      look,
      // bàn phím và nút bấm không có "tay nắm" – coi như hai tay luôn trên tay lái
      leftGrip: true,
      rightGrip: true,
      engine: this.engine,
      gear: this.gear,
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
