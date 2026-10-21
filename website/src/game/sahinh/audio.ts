// Âm thanh TỰ TẠO bằng WebAudio (không dùng tệp âm thanh bên ngoài – không cần giấy phép; ghi trong CREDITS):
// tiếng máy theo tay ga, còi, tiếng "tít" khi phạm lỗi, tiếng tạch xi nhan.
export class SaAudio {
  private ctx: AudioContext | null = null;
  private engine: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private hornNodes: { osc: OscillatorNode[]; gain: GainNode } | null = null;
  muted = false;

  /** Gọi trong thao tác người dùng (chạm / bấm) để trình duyệt cho phát âm thanh. */
  start(): void {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    osc.type = "sawtooth";
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 500;
    const g = ctx.createGain();
    g.gain.value = 0;
    osc.connect(lp).connect(g).connect(ctx.destination);
    osc.start();
    this.ctx = ctx;
    this.engine = osc;
    this.engineGain = g;
  }

  /** Tiếng động cơ: CHỈ khi máy đang nổ (đặc tả nâng cấp mục 6) – nổ máy thì nổ ga-ran-ti, chạy thì theo ga + tốc độ. */
  setEngine(throttle: number, speed: number, on: boolean): void {
    if (!this.ctx || !this.engine || !this.engineGain) return;
    const now = this.ctx.currentTime;
    this.engine.frequency.setTargetAtTime(on ? 38 + 110 * throttle + 9 * speed : 20, now, 0.08);
    this.engineGain.gain.setTargetAtTime(this.muted || !on ? 0 : 0.03 + 0.05 * throttle, now, on ? 0.1 : 0.25);
  }

  /** Tiếng đề nổ máy (xè xè rồi nổ) */
  crank(): void {
    this.blip(140, 0.12, 0.12, "sawtooth");
    window.setTimeout(() => this.blip(160, 0.12, 0.12, "sawtooth"), 130);
    window.setTimeout(() => this.blip(70, 0.35, 0.2, "sawtooth"), 280);
  }

  horn(on: boolean): void {
    if (!this.ctx) return;
    if (on && !this.hornNodes && !this.muted) {
      const gain = this.ctx.createGain();
      gain.gain.value = 0.08;
      gain.connect(this.ctx.destination);
      const osc = [415, 520].map((f) => {
        const o = this.ctx!.createOscillator();
        o.type = "square";
        o.frequency.value = f;
        o.connect(gain);
        o.start();
        return o;
      });
      this.hornNodes = { osc, gain };
    } else if (!on && this.hornNodes) {
      for (const o of this.hornNodes.osc) o.stop();
      this.hornNodes.gain.disconnect();
      this.hornNodes = null;
    }
  }

  private blip(freq: number, dur: number, vol: number, type: OscillatorType = "sine"): void {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination);
    o.start(t);
    o.stop(t + dur);
  }

  /** "Tít" khi phạm lỗi / chạm vạch */
  beep(): void {
    this.blip(1250, 0.14, 0.12, "square");
  }

  /** Đếm ngược hiệu lệnh xuất phát: bíp ngắn; tiếng cuối dài và cao hơn */
  countdown(final: boolean): void {
    if (final) this.blip(1320, 0.6, 0.18, "square");
    else this.blip(880, 0.18, 0.15, "square");
  }

  /** Chuông hiệu lệnh xuất phát (hai tiếng "kính coong") */
  bell(): void {
    this.blip(988, 0.5, 0.16, "sine");
    window.setTimeout(() => this.blip(784, 0.7, 0.16, "sine"), 280);
  }

  tick(): void {
    this.blip(2200, 0.03, 0.05, "square");
  }

  thud(): void {
    this.blip(90, 0.25, 0.25, "triangle");
  }

  pause(): void {
    this.horn(false);
    this.engineGain?.gain.setTargetAtTime(0, this.ctx?.currentTime ?? 0, 0.05);
  }

  close(): void {
    this.horn(false);
    void this.ctx?.close();
    this.ctx = null;
  }
}
