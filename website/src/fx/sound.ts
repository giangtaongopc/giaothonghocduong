// Bộ phát ÂM THANH dùng chung (trình duyệt). Chỉ tạo AudioContext khi tiếng được bật lần đầu (máy yếu không tốn gì);
// tệp chỉ tải khi cần phát lần đầu rồi giữ trong bộ nhớ. Tắt tiếng → không phát gì, nhạc nền dừng.
import { useEffect } from "react";
import { builtinById, type MusicSlotId, type SoundEventId, type SoundSource, type SynthId } from "./catalog";
import { assetUrl, ensureFxLoaded, getFxSettings, getMusic, getSound, isSoundOn, onSoundEnabled, useFxVersion, useSoundOn } from "./store";
import { playSynth } from "./synth";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<string, Promise<AudioBuffer | null>>();

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
    } catch {
      return null;
    }
    master = ctx.createGain();
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  master!.gain.value = getFxSettings().master;
  return ctx;
}

// bật tiếng (luôn trong thao tác chạm) → mở / đánh thức AudioContext ngay lúc đó
onSoundEnabled(() => void audio());

/**
 * Tiếng bật sẵn khi mới vào web, nhưng trình duyệt chặn phát trước thao tác đầu tiên của người dùng: nhạc bị chặn được giữ lại
 * và phát ngay ở lần chạm / bấm / gõ phím kế tiếp (đồng thời đánh thức AudioContext).
 */
const blocked = new Set<HTMLAudioElement>();
function unlockAudio() {
  if (!isSoundOn()) return;
  audio();
  for (const el of [...blocked]) {
    if (!el.src) {
      blocked.delete(el);
      continue;
    }
    void el.play().then(
      () => blocked.delete(el),
      () => undefined,
    );
  }
}
if (typeof window !== "undefined") {
  for (const ev of ["pointerdown", "keydown", "touchend"]) window.addEventListener(ev, unlockAudio, { capture: true, passive: true });
}

/** Phát thẻ audio; trình duyệt chặn (chưa có thao tác) thì tự phát ở lần chạm / bấm đầu tiên. */
export function playWhenAllowed(el: HTMLAudioElement): Promise<boolean> {
  return el.play().then(
    () => true,
    () => {
      blocked.add(el);
      return false;
    },
  );
}

/** Thôi chờ phát (rời trang / tắt tiếng). */
export function forgetBlocked(el: HTMLAudioElement): void {
  blocked.delete(el);
}

/** Đường dẫn tệp của một nguồn "file:" / "asset:" (null: tiếng tổng hợp / im lặng / tệp đã bị gỡ). */
export function sourceUrl(src: SoundSource): string | null {
  if (src.startsWith("file:")) return builtinById(src.slice(5))?.file ?? null;
  if (src.startsWith("asset:")) return assetUrl(src.slice(6));
  return null;
}

function loadBuffer(c: AudioContext, url: string): Promise<AudioBuffer | null> {
  let p = buffers.get(url);
  if (!p) {
    p = fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => c.decodeAudioData(b))
      .catch(() => {
        buffers.delete(url);
        return null;
      });
    buffers.set(url, p);
  }
  return p;
}

/** AudioContext + nút âm lượng chung (tiếng đường phố GĐ4 nối vào đây); null nếu trình duyệt không hỗ trợ. */
export function audioOut(): { ctx: AudioContext; out: GainNode } | null {
  const c = audio();
  return c && master ? { ctx: c, out: master } : null;
}

/** Tải (một lần) tệp của nguồn "file:" / "asset:" thành AudioBuffer. */
export function sourceBuffer(src: SoundSource): Promise<AudioBuffer | null> {
  const c = audio();
  const url = sourceUrl(src);
  return c && url ? loadBuffer(c, url) : Promise.resolve(null);
}

/** Phát một nguồn bất kỳ (trang quản trị nghe thử dùng `force` để phát cả khi đang tắt tiếng). */
export function playSource(src: SoundSource, vol: number, force = false): void {
  if (!force && !isSoundOn()) return;
  const c = audio();
  if (!c || !master || src === "none") return;
  if (src.startsWith("synth:")) {
    playSynth(c, master, src.slice(6) as SynthId, vol);
    return;
  }
  const url = sourceUrl(src);
  if (!url) return;
  void loadBuffer(c, url).then((buf) => {
    if (!buf || (!force && !isSoundOn())) return;
    const s = c.createBufferSource();
    s.buffer = buf;
    const g = c.createGain();
    g.gain.value = Math.max(0, Math.min(1, vol));
    s.connect(g).connect(master!);
    s.start();
  });
}

/** Phát tiếng của một sự kiện (đúng / sai / va chạm …) theo cài đặt quản trị. Tắt tiếng → không làm gì. */
export function playSound(id: SoundEventId): void {
  if (!isSoundOn()) return;
  const s = getSound(id);
  if (s.on) playSource(s.src, s.vol);
}

/** Tải trước tệp của vài sự kiện (gọi khi vào màn chơi, để tiếng va chạm không trễ). */
export function preloadSounds(ids: readonly SoundEventId[]): void {
  if (!isSoundOn()) return;
  const c = audio();
  if (!c) return;
  for (const id of ids) {
    const url = sourceUrl(getSound(id).src);
    if (url) void loadBuffer(c, url);
  }
}

/** Rung điện thoại (nếu quản trị cho phép và máy hỗ trợ). */
export function fxVibrate(pattern: number | number[]): void {
  if (!getFxSettings().vibrate) return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* không hỗ trợ rung */
  }
}

/**
 * Nhạc nền của một nơi (trang chủ, sảnh chờ …): phát khi tiếng bật + quản trị đã chọn bài, dừng khi rời trang / tắt
 * tiếng. KHÔNG dùng trong lúc đang lái / đang làm bài.
 */
export function useMusic(slot: MusicSlotId, active = true): void {
  const on = useSoundOn();
  useFxVersion();
  // chỉ tải cài đặt từ máy chủ khi tiếng đã bật (mở trang chủ không phải tải Supabase sớm)
  useEffect(() => {
    if (on && active) ensureFxLoaded();
  }, [on, active]);
  const fx = getFxSettings();
  const m = getMusic(slot);
  const url = m.on && active ? sourceUrl(m.src) : null;
  const volume = Math.max(0, Math.min(1, fx.master * fx.music * m.vol));
  useEffect(() => {
    if (!on || !url) return;
    const el = new Audio(url);
    el.loop = m.loop;
    el.volume = volume;
    el.preload = "auto";
    void playWhenAllowed(el);
    return () => {
      forgetBlocked(el);
      el.pause();
      el.src = "";
    };
  }, [on, url, m.loop, volume]);
}
