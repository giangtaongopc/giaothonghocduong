/**
 * Nhạc nền tự tổng hợp cho màn mở đầu (WebAudio – không dùng tệp nhạc có bản quyền). Mặc định TẮT; chỉ bật khi người chơi bấm
 * (trình duyệt chặn tự phát âm thanh, và quy ước của web là mới vào thì tắt tiếng).
 */
export interface IntroAudio {
  setVolume(v: number): void;
  /** tiếng gió vút khi camera lao xuống (giây kể từ bây giờ) */
  whoosh(delay?: number): void;
  stop(): void;
}

export function startIntroAudio(volume: number): IntroAudio | null {
  const AC = (window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext) as typeof AudioContext | undefined;
  if (!AC) return null;
  const ctx = new AC();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(volume * 0.5, ctx.currentTime + 1.5);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 900;
  lp.connect(master);
  master.connect(ctx.destination);
  // hợp âm nền chậm (Rê trưởng thêm 9): rê – la – fa# – mi
  const oscs = [146.83, 220, 293.66, 369.99, 329.63].map((f, i) => {
    const o = ctx.createOscillator();
    o.type = i % 2 ? "triangle" : "sine";
    o.frequency.value = f;
    o.detune.value = (i - 2) * 4;
    const g = ctx.createGain();
    g.gain.value = 0.12 / (1 + i * 0.35);
    o.connect(g).connect(lp);
    o.start();
    return o;
  });
  // lọc mở dần theo cảnh
  lp.frequency.linearRampToValueAtTime(2600, ctx.currentTime + 11);
  const noise = (() => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
    const d = b.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < d.length; i++) d[i] = ((s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 2147483648 - 1) * 0.6;
    return b;
  })();
  return {
    setVolume(v) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(v * 0.5, ctx.currentTime + 0.2);
    },
    whoosh(delay = 0) {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 0.8;
      const g = ctx.createGain();
      const t0 = ctx.currentTime + delay;
      bp.frequency.setValueAtTime(300, t0);
      bp.frequency.exponentialRampToValueAtTime(2400, t0 + 1.3);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(0.35, t0 + 0.6);
      g.gain.linearRampToValueAtTime(0, t0 + 1.45);
      src.connect(bp).connect(g).connect(master);
      src.start(t0);
    },
    stop() {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
      window.setTimeout(() => {
        oscs.forEach((o) => o.stop());
        void ctx.close();
      }, 900);
    },
  };
}

/**
 * Nhạc do admin chọn cho nơi phát "game3d.intro" (Âm thanh & hiệu ứng, migration 074). Tải lười kho âm thanh của web (không kéo
 * vào gói màn mở đầu). Chưa chọn bài / lỗi / trình duyệt chặn → null (dùng nhạc tự tổng hợp).
 */
export async function startAdminMusic(volume: number): Promise<IntroAudio | null> {
  try {
    const [store, snd] = await Promise.all([import("@/fx/store"), import("@/fx/sound")]);
    await store.reloadFx();
    const m = store.getMusic("game3d.intro");
    const url = m.on ? snd.sourceUrl(m.src) : null;
    if (!url) return null;
    const clamp = (v: number) => Math.max(0, Math.min(1, v * m.vol));
    const el = new Audio(url);
    el.loop = m.loop;
    el.volume = clamp(volume);
    await el.play();
    return {
      setVolume(v) {
        el.volume = clamp(v);
      },
      whoosh() {},
      stop() {
        const v0 = el.volume;
        let k = 0;
        const id = window.setInterval(() => {
          k += 1;
          el.volume = Math.max(0, v0 * (1 - k / 8));
          if (k >= 8) {
            window.clearInterval(id);
            el.pause();
            el.src = "";
          }
        }, 100);
      },
    };
  } catch {
    return null;
  }
}
