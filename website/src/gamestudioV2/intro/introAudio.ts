/**
 * Nhạc nền tự tổng hợp cho màn mở đầu (WebAudio – không dùng tệp nhạc có bản quyền) – dùng khi không phát được bài đã chọn.
 * Tiếng theo nút 🔊 chung của web (mặc định BẬT từ 04/12); trình duyệt chặn thì phát ở lần chạm / bấm đầu tiên.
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
  if (ctx.state === "suspended") {
    // chưa có thao tác của người dùng: đánh thức ở lần chạm / bấm đầu tiên
    const wake = () => {
      for (const ev of ["pointerdown", "keydown", "touchend"]) window.removeEventListener(ev, wake, true);
      void ctx.resume().catch(() => undefined);
    };
    for (const ev of ["pointerdown", "keydown", "touchend"]) window.addEventListener(ev, wake, true);
  }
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
 * Nhạc của nơi phát "game3d.intro" (Âm thanh & hiệu ứng, migration 074/075; mặc định: đoạn 18 giây của "Age of Wonder" – Scott
 * Buckley, CC BY 4.0). Tải lười kho âm thanh của web (không kéo vào gói màn mở đầu). `offset`: số giây phần mở đầu đã chạy – bật
 * tiếng giữa chừng thì nhạc nhảy tới đúng đoạn đó để cao trào vẫn rơi vào lúc lao xuống phố. Quản trị tắt / lỗi / trình duyệt
 * chặn → null (dùng nhạc tự tổng hợp).
 */
export async function startAdminMusic(volume: number, offset: () => number = () => 0): Promise<IntroAudio | null> {
  try {
    const [store, snd] = await Promise.all([import("@/fx/store"), import("@/fx/sound")]);
    // cài đặt quản trị về chậm thì không chờ – dùng bài mặc định, nhạc phát ngay sau khi bấm
    await Promise.race([store.reloadFx(), new Promise((r) => window.setTimeout(r, 700))]);
    const m = store.getMusic("game3d.intro");
    const url = m.on ? snd.sourceUrl(m.src) : null;
    if (!url) return null;
    const clamp = (v: number) => Math.max(0, Math.min(1, v * m.vol));
    const el = new Audio(url);
    el.loop = m.loop;
    el.volume = clamp(volume);
    const seek = async () => {
      const at = offset();
      if (at <= 0.5) return;
      // chờ biết độ dài rồi mới nhảy (quá độ dài thì phát từ đầu)
      await new Promise<void>((res) => {
        if (el.readyState >= 1) res();
        else {
          el.addEventListener("loadedmetadata", () => res(), { once: true });
          el.addEventListener("error", () => res(), { once: true });
        }
      });
      if (Number.isFinite(el.duration) && at < el.duration - 2) el.currentTime = at;
    };
    await seek();
    // tiếng bật sẵn khi mới vào web: trình duyệt chặn thì phát ngay ở lần chạm / bấm đầu tiên (nhảy tới đúng đoạn lúc đó)
    if (!(await snd.playWhenAllowed(el))) {
      const go = () => {
        for (const ev of ["pointerdown", "keydown", "touchend"]) window.removeEventListener(ev, go, true);
        snd.forgetBlocked(el);
        if (el.src) void seek().then(() => el.play().catch(() => undefined));
      };
      for (const ev of ["pointerdown", "keydown", "touchend"]) window.addEventListener(ev, go, true);
    }
    return {
      setVolume(v) {
        el.volume = clamp(v);
      },
      whoosh() {},
      stop() {
        snd.forgetBlocked(el);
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
