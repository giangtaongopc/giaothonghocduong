// TAY CẦM GAME (Gamepad API) – đặc tả mục 2.3. Tay cầm coi như hai tay luôn nắm.
//   Bố cục "standard" (Xbox / XInput): cần trái lái · cò phải ga · vai phải phanh trước · cò trái phanh sau ·
//   mũi tên trái / phải / xuống xi nhan trái / phải / tắt · vai trái còi · cần phải ngoái đầu · Start nổ máy · Y / X số.
//   Tay cầm KHÔNG chuẩn (DirectInput, tay cầm rẻ có dây: cò là trục, mũi tên là "hat" ở một trục): người chơi "cài nút"
//   một lần (PadSetup) → bảng gán PadMap lưu theo tên tay cầm; adapter đọc theo bảng gán đó.
import { type ControlCommand, GEAR_AUTO, type Look, type Signal } from "./commands";
import { PHYSICS } from "./config";
import { clamp } from "./fmath";

export interface PadLike {
  axes: readonly number[];
  buttons: readonly { pressed: boolean; value: number }[];
  mapping?: string;
  id?: string;
}

/** Một điều khiển gán vào: nút (giá trị 0…1), trục (rest → full), hoặc một vị trí của "hat" (mũi tên trên một trục). */
export type Binding = { k: "btn"; i: number } | { k: "axis"; i: number; rest: number; full: number } | { k: "hat"; i: number; v: number };

export type PadAction =
  "steer" | "throttle" | "frontBrake" | "rearBrake" | "sigLeft" | "sigRight" | "sigOff" | "horn" | "engine" | "gearUp" | "gearDown" | "look";

export type PadMap = Partial<Record<PadAction, Binding>>;

/** Bố cục "standard" của Gamepad API (W3C) – tay cầm Xbox / XInput. */
export const STANDARD_MAP: PadMap = {
  steer: { k: "axis", i: 0, rest: 0, full: 1 },
  throttle: { k: "btn", i: 7 },
  frontBrake: { k: "btn", i: 5 },
  rearBrake: { k: "btn", i: 6 },
  sigLeft: { k: "btn", i: 14 },
  sigRight: { k: "btn", i: 15 },
  sigOff: { k: "btn", i: 13 },
  horn: { k: "btn", i: 4 },
  engine: { k: "btn", i: 9 },
  gearUp: { k: "btn", i: 3 },
  gearDown: { k: "btn", i: 2 },
  look: { k: "axis", i: 2, rest: 0, full: 1 },
};

/** Thứ tự + lời nhắc của bước cài nút (bipolar: trục hai chiều – ghi chiều PHẢI). */
export const SETUP_STEPS: readonly { action: PadAction; prompt: string; bipolar?: boolean; optional?: boolean }[] = [
  { action: "steer", prompt: "Đẩy CẦN LÁI (cần trái) hết sang PHẢI rồi giữ", bipolar: true },
  { action: "throttle", prompt: "Bóp hết nút GA (thường là cò phải – RT / R2)" },
  { action: "frontBrake", prompt: "Bấm nút PHANH TRƯỚC (thường là vai phải – RB / R1)" },
  { action: "rearBrake", prompt: "Bóp nút PHANH SAU (thường là cò trái – LT / L2)" },
  { action: "sigLeft", prompt: "Bấm nút XI NHAN TRÁI (thường là mũi tên ◀)" },
  { action: "sigRight", prompt: "Bấm nút XI NHAN PHẢI (thường là mũi tên ▶)" },
  { action: "sigOff", prompt: "Bấm nút TẮT XI NHAN (thường là mũi tên ▼)" },
  { action: "horn", prompt: "Bấm nút CÒI (thường là vai trái – LB / L1)" },
  { action: "engine", prompt: "Bấm nút NỔ / TẮT MÁY (thường là nút ≡ Start / Menu)" },
  { action: "gearUp", prompt: "Bấm nút TĂNG SỐ (thường là Y)", optional: true },
  { action: "gearDown", prompt: "Bấm nút GIẢM SỐ (thường là X)", optional: true },
  { action: "look", prompt: "Đẩy cần phải hết sang PHẢI (ngoái đầu) rồi giữ", bipolar: true, optional: true },
];

const DEAD = 0.12;
/** Trục "hat" (mũi tên của tay cầm DirectInput trên Chrome / Windows): lúc thả có giá trị ngoài [−1, 1] (≈ 1,29). */
const isHatRest = (v: number) => Math.abs(v) > 1.01;

/** Giá trị 0…1 (trục hai chiều: −1…1) của một điều khiển gán. */
export function readBinding(p: PadLike, b: Binding | undefined, bipolar = false): number {
  if (!b) return 0;
  if (b.k === "btn") {
    const x = p.buttons[b.i];
    // cò analog: dùng giá trị (bóp 80% = 0,8); nút thường không có giá trị analog → nhấn = 1
    return x ? (x.value > 0 ? x.value : x.pressed ? 1 : 0) : 0;
  }
  const v = p.axes[b.i] ?? 0;
  if (b.k === "hat") return Math.abs(v - b.v) < 0.1 ? 1 : 0;
  const span = b.full - b.rest;
  if (Math.abs(span) < 1e-3) return 0;
  const x = (v - b.rest) / span;
  if (bipolar) return Math.abs(x) < DEAD ? 0 : clamp((x - Math.sign(x) * DEAD) / (1 - DEAD), -1, 1);
  return x < 0.05 ? 0 : clamp(x, 0, 1);
}

/** Ảnh chụp trạng thái tay cầm (để so với lúc thả tay khi cài nút). */
export interface PadSnap {
  axes: number[];
  buttons: number[];
}
export const snapOf = (p: PadLike): PadSnap => ({ axes: [...p.axes], buttons: p.buttons.map((b) => (b.value > 0 ? b.value : b.pressed ? 1 : 0)) });

/**
 * Cài nút: so trạng thái hiện tại với lúc thả tay (`rest`) – trả về điều khiển thay đổi mạnh nhất (nút nhấn ≥ 0,5; trục
 * lệch ≥ 0,5; hat đổi giá trị), hoặc null nếu chưa có gì. Các điều khiển đã gán cho việc khác (`used`) bị bỏ qua.
 */
export function detectBinding(rest: PadSnap, now: PadSnap, used: readonly Binding[] = []): Binding | null {
  const taken = (b: Binding) => used.some((u) => u.k === b.k && u.i === b.i && (u.k !== "hat" || b.k !== "hat" || Math.abs(u.v - b.v) < 0.1));
  let best: Binding | null = null;
  let bestD = 0.5;
  now.buttons.forEach((v, i) => {
    const d = v - (rest.buttons[i] ?? 0);
    const b: Binding = { k: "btn", i };
    if (d > bestD && !taken(b)) {
      best = b;
      bestD = d;
    }
  });
  now.axes.forEach((v, i) => {
    const r = rest.axes[i] ?? 0;
    const d = Math.abs(v - r);
    if (d <= bestD) return;
    const b: Binding = isHatRest(r) ? { k: "hat", i, v } : { k: "axis", i, rest: r, full: v };
    if (taken(b)) return;
    best = b;
    bestD = d;
  });
  return best;
}

export class GamepadAdapter {
  private signal: Signal = "off";
  private prev = { left: false, right: false, down: false, start: false, up: false, dn: false };
  engine = false;
  gear = PHYSICS.vehicle === "xe_so" ? 0 : GEAR_AUTO;
  /** Bảng gán; null → bố cục standard. */
  map: PadMap | null = null;

  sample(p: PadLike | null): ControlCommand {
    if (!p) {
      return {
        steer: 0,
        throttle: 0,
        frontBrake: 0,
        rearBrake: 0,
        signal: this.signal,
        horn: false,
        look: null,
        leftGrip: false,
        rightGrip: false,
        engine: this.engine,
        gear: this.gear,
      };
    }
    const m = this.map ?? STANDARD_MAP;
    const on = (a: PadAction) => readBinding(p, m[a]) > 0.5;
    const now = { left: on("sigLeft"), right: on("sigRight"), down: on("sigOff"), start: on("engine"), up: on("gearUp"), dn: on("gearDown") };
    if (!this.engine && this.gear !== GEAR_AUTO) this.gear = 0; // máy tắt: về N
    if (this.engine && this.gear !== GEAR_AUTO && now.up && !this.prev.up) this.gear = Math.min(4, this.gear + 1);
    if (this.engine && this.gear !== GEAR_AUTO && now.dn && !this.prev.dn) this.gear = Math.max(0, this.gear - 1);
    if (now.start && !this.prev.start) this.engine = !this.engine; // nút Start: nổ / tắt máy
    if (now.left && !this.prev.left) this.signal = "left";
    if (now.right && !this.prev.right) this.signal = "right";
    if (now.down && !this.prev.down) this.signal = "off";
    this.prev = now;
    const rx = readBinding(p, m.look, true);
    const look: Look = rx < -0.6 ? "left" : rx > 0.6 ? "right" : null;
    return {
      steer: readBinding(p, m.steer, true),
      throttle: readBinding(p, m.throttle),
      frontBrake: readBinding(p, m.frontBrake),
      rearBrake: readBinding(p, m.rearBrake),
      signal: this.signal,
      horn: on("horn"),
      look,
      leftGrip: true,
      rightGrip: true,
      engine: this.engine,
      gear: this.gear,
    };
  }
}

const lastActive = new Map<number, number>();

/**
 * Tay cầm đang dùng: ưu tiên tay cầm vừa có thao tác gần nhất (một số tay cầm DirectInput hiện thành 2 thiết bị, một
 * cái "câm"); không có thì lấy tay cầm đầu tiên.
 */
export function firstGamepad(): Gamepad | null {
  if (typeof navigator === "undefined" || !navigator.getGamepads) return null;
  let best: Gamepad | null = null;
  let bestT = -1;
  for (const p of navigator.getGamepads()) {
    if (!p || !p.connected) continue;
    const busy = p.buttons.some((b) => b.pressed) || p.axes.some((a) => Math.abs(a) > 0.5 && Math.abs(a) <= 1.01);
    if (busy) lastActive.set(p.index, p.timestamp);
    const t = lastActive.get(p.index) ?? 0;
    if (!best || t > bestT) {
      best = p;
      bestT = t;
    }
  }
  return best;
}

const KEY = "sahinh-pad-map:";
/** Bảng gán đã lưu cho tay cầm `id` (lỗi bộ nhớ → null). */
export function loadPadMap(id: string): PadMap | null {
  try {
    const s = localStorage.getItem(KEY + id);
    return s ? (JSON.parse(s) as PadMap) : null;
  } catch {
    return null;
  }
}
export function savePadMap(id: string, m: PadMap | null) {
  try {
    if (m) localStorage.setItem(KEY + id, JSON.stringify(m));
    else localStorage.removeItem(KEY + id);
  } catch {
    /* không lưu được – vẫn dùng trong lượt này */
  }
}
