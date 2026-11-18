// TIẾNG ĐƯỜNG PHỐ trong cảnh 3D (GĐ4 bản sắc giao thông): máy xe của em, xe máy / ô tô / xe tải quanh em, còi xe ưu tiên,
// tiếng phố nền – CÓ HƯỚNG (xe bên phải nghe tai phải) và to nhỏ theo khoảng cách (spatial.ts).
//   * Chạy NGOÀI vòng vẽ 3D (~16 lần / giây) – không làm nặng khung hình; chỉ 4 xe gần nhất + xe em + phố nền.
//   * Chỉ chạy khi tiếng đang bật; tắt tiếng / rời cảnh → nhỏ dần rồi dọn sạch.
//   * Tiếng của từng loại lấy theo cài đặt quản trị (fx_sounds: road.engine_* / road.siren / road.ambience).
import { useEffect, useRef } from "react";
import { LOOP_SYNTHS, type SoundEventId } from "./catalog";
import { audioOut, sourceBuffer } from "./sound";
import { nearest, spatial, type Ear } from "./spatial";
import { getSound, useSoundOn } from "./store";
import { createBufferLoop, createLoop, type LoopId, type LoopVoice } from "./synth";

export type EngineKind = "none" | "electric" | "moto" | "car" | "truck";
export type SourceKind = "electric" | "moto" | "car" | "truck" | "siren";

export interface StreetSource {
  id: string | number;
  kind: SourceKind;
  x: number;
  y: number;
  /** Tốc độ (m/s) – cao độ máy. */
  v: number;
}

export interface StreetFrame {
  /** Vị trí + hướng của em (tai nghe), tốc độ, loại máy xe em (xe đạp: "none"). */
  ear: Ear & { v: number; engine: EngineKind };
  sources: readonly StreetSource[];
  /** Có tiếng phố nền không (mặc định có). */
  ambience?: boolean;
}

export const MAX_VOICES = 4;

const EVENT: Record<SourceKind, SoundEventId> = {
  electric: "road.engine_small",
  moto: "road.engine_small",
  car: "road.engine_car",
  truck: "road.engine_truck",
  siren: "road.siren",
};
const AUTO: Record<Exclude<EngineKind, "none"> | "siren", LoopId> = {
  electric: "engine-electric",
  moto: "engine-moto",
  car: "engine-car",
  truck: "engine-truck",
  siren: "siren",
};

interface Slot {
  key: string;
  voice: LoopVoice | null;
  dead: boolean;
}

class StreetMix {
  private slots = new Map<string, Slot>();

  /** Lấy / tạo giọng cho một nguồn; null nếu tắt / im lặng / tiếng không phải dạng lặp. */
  private slot(name: string, event: SoundEventId, auto: LoopId | null, engine: boolean): Slot | null {
    const s = getSound(event);
    if (!s.on || s.src === "none") return null;
    const key = `${name}|${s.src}|${auto ?? ""}`;
    const old = this.slots.get(name);
    if (old && old.key === key) return old;
    if (old) this.kill(name);
    const io = audioOut();
    if (!io) return null;
    const slot: Slot = { key, voice: null, dead: false };
    if (s.src.startsWith("synth:")) {
      const id = s.src.slice(6);
      if (!LOOP_SYNTHS.has(id)) return null;
      const loop = id === "engine-auto" ? auto : (id as LoopId);
      if (!loop) return null;
      slot.voice = createLoop(io.ctx, io.out, loop);
    } else {
      void sourceBuffer(s.src).then((buf) => {
        if (buf && !slot.dead) slot.voice = createBufferLoop(io.ctx, io.out, buf, engine);
      });
    }
    this.slots.set(name, slot);
    return slot;
  }

  private kill(name: string) {
    const s = this.slots.get(name);
    if (!s) return;
    s.dead = true;
    s.voice?.stop();
    this.slots.delete(name);
  }

  update(f: StreetFrame | null): void {
    if (!f) {
      this.stopAll();
      return;
    }
    const used = new Set<string>();
    // phố nền
    if (f.ambience !== false) {
      const s = this.slot("amb", "road.ambience", null, false);
      if (s) {
        used.add("amb");
        s.voice?.set(0, getSound("road.ambience").vol, 0);
      }
    }
    // máy xe em
    if (f.ear.engine !== "none") {
      const s = this.slot("me", "road.engine_me", AUTO[f.ear.engine], true);
      if (s) {
        used.add("me");
        s.voice?.set(f.ear.v, getSound("road.engine_me").vol, 0);
      }
    }
    // các xe gần nhất
    for (const src of nearest(f.ear, f.sources, MAX_VOICES)) {
      const name = `v:${src.id}:${src.kind}`;
      const ev = EVENT[src.kind];
      const s = this.slot(name, ev, src.kind === "siren" ? AUTO.siren : AUTO[src.kind], src.kind !== "siren");
      if (!s) continue;
      used.add(name);
      const sp = spatial(f.ear, src.x, src.y);
      s.voice?.set(src.v, getSound(ev).vol * sp.gain, sp.pan);
    }
    for (const name of [...this.slots.keys()]) if (!used.has(name)) this.kill(name);
  }

  stopAll(): void {
    for (const name of [...this.slots.keys()]) this.kill(name);
  }
}

/**
 * Gắn tiếng đường phố vào một cảnh. `getFrame` đọc vị trí xe hiện tại (gọi ~16 lần / giây, không cần React vẽ lại);
 * `active` = cảnh đang chạy (tạm dừng / chưa bắt đầu → im).
 */
export function useStreetAudio(getFrame: () => StreetFrame | null, active: boolean): void {
  const on = useSoundOn();
  const ref = useRef(getFrame);
  ref.current = getFrame;
  useEffect(() => {
    if (!on || !active) return;
    const mix = new StreetMix();
    const tick = () => {
      try {
        mix.update(ref.current());
      } catch {
        mix.stopAll();
      }
    };
    tick();
    const id = window.setInterval(tick, 60);
    return () => {
      window.clearInterval(id);
      mix.stopAll();
    };
  }, [on, active]);
}
