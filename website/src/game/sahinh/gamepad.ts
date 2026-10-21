// TAY CẦM GAME (Gamepad API, bố cục "standard") – đặc tả mục 2.3. Tay cầm coi như hai tay luôn nắm.
//   Cần trái: lái · Cò phải: ga · Vai phải: phanh trước · Cò trái: phanh sau
//   Mũi tên trái / phải / xuống: xi nhan trái / phải / tắt · Vai trái: còi · Cần phải sang trái / phải: ngoái đầu
import { type ControlCommand, GEAR_AUTO, type Look, type Signal } from "./commands";
import { PHYSICS } from "./config";
import { clamp } from "./fmath";

export interface PadLike {
  axes: readonly number[];
  buttons: readonly { pressed: boolean; value: number }[];
}

const DEAD = 0.12;
const btn = (p: PadLike, i: number) => p.buttons[i] ?? { pressed: false, value: 0 };
const axis = (p: PadLike, i: number) => {
  const v = p.axes[i] ?? 0;
  return Math.abs(v) < DEAD ? 0 : clamp((v - Math.sign(v) * DEAD) / (1 - DEAD), -1, 1);
};

export class GamepadAdapter {
  private signal: Signal = "off";
  private prev = { left: false, right: false, down: false, start: false, up: false, dn: false };
  engine = false;
  gear = PHYSICS.vehicle === "xe_so" ? 0 : GEAR_AUTO;

  sample(p: PadLike | null): ControlCommand {
    if (!p) {
      return { steer: 0, throttle: 0, frontBrake: 0, rearBrake: 0, signal: this.signal, horn: false, look: null, leftGrip: false, rightGrip: false, engine: this.engine, gear: this.gear };
    }
    const now = { left: btn(p, 14).pressed, right: btn(p, 15).pressed, down: btn(p, 13).pressed, start: btn(p, 9).pressed, up: btn(p, 3).pressed, dn: btn(p, 2).pressed };
    if (!this.engine && this.gear !== GEAR_AUTO) this.gear = 0; // máy tắt: về N
    if (this.engine && this.gear !== GEAR_AUTO && now.up && !this.prev.up) this.gear = Math.min(4, this.gear + 1);
    if (this.engine && this.gear !== GEAR_AUTO && now.dn && !this.prev.dn) this.gear = Math.max(0, this.gear - 1);
    if (now.start && !this.prev.start) this.engine = !this.engine; // nút Start: nổ / tắt máy
    if (now.left && !this.prev.left) this.signal = "left";
    if (now.right && !this.prev.right) this.signal = "right";
    if (now.down && !this.prev.down) this.signal = "off";
    this.prev = now;
    const rx = axis(p, 2);
    const look: Look = rx < -0.6 ? "left" : rx > 0.6 ? "right" : null;
    return {
      steer: axis(p, 0),
      throttle: clamp(btn(p, 7).value, 0, 1),
      frontBrake: btn(p, 5).pressed ? 1 : clamp(btn(p, 5).value, 0, 1),
      rearBrake: clamp(btn(p, 6).value, 0, 1),
      signal: this.signal,
      horn: btn(p, 4).pressed,
      look,
      leftGrip: true,
      rightGrip: true,
      engine: this.engine,
      gear: this.gear,
    };
  }
}

export function firstGamepad(): Gamepad | null {
  if (typeof navigator === "undefined" || !navigator.getGamepads) return null;
  for (const p of navigator.getGamepads()) if (p && p.connected) return p;
  return null;
}
