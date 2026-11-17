// Lớp điều khiển (input) của chế độ lái – tách khỏi mô phỏng. Bàn phím và nút cảm ứng (sau này tay cầm
// WebXR) cùng ghi vào một DriveInput; mỗi khung hình DriveInput chép sang PlayerCommand của mô phỏng.
//
// Bàn phím (đặc tả mục 3): W/↑ ga, S/↓ phanh, A/← và D/→ chuyển làn, Q/E xi nhan trái/phải, giữ R ngoái lại nhìn sau.

import { useEffect } from "react";
import type { PlayerCommand } from "../traffic/player";

export type Hold = "throttle" | "brake" | "look";
type Dir = "left" | "right";

export class DriveInput {
  /** Nguồn đang giữ từng nút (mã phím / id ngón tay) – nhả hết mới thôi ga / phanh. */
  private readonly held: Record<Hold, Set<string>> = { throttle: new Set(), brake: new Set(), look: new Set() };
  private lane: Dir | null = null;
  private blinker: Dir | null = null;
  /** Gọi khi có lệnh một lần (để giao diện phản hồi, vd. nháy nút). */
  onCommand: ((kind: "lane" | "blinker", dir: Dir) => void) | null = null;

  press(what: Hold, source: string): void {
    this.held[what].add(source);
  }

  release(what: Hold, source: string): void {
    this.held[what].delete(source);
  }

  isHeld(what: Hold): boolean {
    return this.held[what].size > 0;
  }

  changeLane(dir: Dir): void {
    this.lane = dir;
    this.onCommand?.("lane", dir);
  }

  toggleBlinker(dir: Dir): void {
    this.blinker = dir;
    this.onCommand?.("blinker", dir);
  }

  /** Nhả mọi nút (rời tab, tạm dừng) – tránh xe tự chạy mãi vì sự kiện nhả phím bị mất. */
  releaseAll(): void {
    this.held.throttle.clear();
    this.held.brake.clear();
    this.held.look.clear();
    this.lane = null;
    this.blinker = null;
  }

  /** Chép trạng thái sang lệnh của mô phỏng; lệnh một lần chỉ giao một lần. */
  apply(cmd: PlayerCommand): void {
    cmd.throttle = this.held.throttle.size > 0 ? 1 : 0;
    cmd.brake = this.held.brake.size > 0 ? 1 : 0;
    if (this.lane) {
      cmd.lane = this.lane;
      this.lane = null;
    }
    if (this.blinker) {
      cmd.blinker = this.blinker;
      this.blinker = null;
    }
  }
}

const HOLD_KEYS: Record<string, Hold> = { KeyW: "throttle", ArrowUp: "throttle", KeyS: "brake", ArrowDown: "brake", KeyR: "look" };
const LANE_KEYS: Record<string, Dir> = { KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right" };
const BLINK_KEYS: Record<string, Dir> = { KeyQ: "left", KeyE: "right" };

/** Gắn bàn phím vào DriveInput khi `enabled`. onPause: phím Esc / P. */
export function useKeyboardDrive(input: DriveInput, enabled: boolean, onPause: () => void): void {
  useEffect(() => {
    if (!enabled) return;
    const down = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const hold = HOLD_KEYS[e.code];
      if (hold) {
        input.press(hold, e.code);
        e.preventDefault();
        return;
      }
      if (e.code === "Escape" || e.code === "KeyP") {
        if (!e.repeat) onPause();
        e.preventDefault();
        return;
      }
      if (e.repeat) return;
      const lane = LANE_KEYS[e.code];
      if (lane) {
        input.changeLane(lane);
        e.preventDefault();
        return;
      }
      const blink = BLINK_KEYS[e.code];
      if (blink) {
        input.toggleBlinker(blink);
        e.preventDefault();
      }
    };
    const up = (e: KeyboardEvent) => {
      const hold = HOLD_KEYS[e.code];
      if (hold) input.release(hold, e.code);
    };
    const blur = () => input.releaseAll();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      input.releaseAll();
    };
  }, [input, enabled, onPause]);
}
