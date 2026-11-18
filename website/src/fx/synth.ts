// Tiếng TỰ TẠO bằng WebAudio (không tệp, không bản quyền) cho các mã "synth:<mã>" trong catalog.ts.
// Mỗi hàm phát một lần rồi tự dọn nút âm thanh; `out` là nút âm lượng chung của bộ âm thanh.
import type { SynthId } from "./catalog";

type Ctx = AudioContext;

function env(ctx: Ctx, out: AudioNode, at: number, peak: number, attack: number, decay: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  g.connect(out);
  return g;
}

function tone(ctx: Ctx, out: AudioNode, f: number, at: number, dur: number, peak: number, type: OscillatorType = "sine", f2?: number) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur);
  o.connect(env(ctx, out, at, peak, 0.008, dur));
  o.start(at);
  o.stop(at + dur + 0.05);
}

let noiseBuf: AudioBuffer | null = null;
function noise(ctx: Ctx): AudioBuffer {
  if (noiseBuf && noiseBuf.sampleRate === ctx.sampleRate) return noiseBuf;
  const len = Math.floor(ctx.sampleRate * 1.5);
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  // nhiễu cố định (không Math.random – nghe giống nhau mọi lần, dễ kiểm)
  let s = 12345;
  for (let i = 0; i < len; i++) {
    s = (s * 1103515245 + 12345) >>> 0;
    d[i] = (s / 0xffffffff) * 2 - 1;
  }
  noiseBuf = b;
  return b;
}

function noiseBurst(ctx: Ctx, out: AudioNode, at: number, dur: number, peak: number, filter: BiquadFilterType, f: number, f2?: number, q = 1) {
  const src = ctx.createBufferSource();
  src.buffer = noise(ctx);
  const bq = ctx.createBiquadFilter();
  bq.type = filter;
  bq.Q.value = q;
  bq.frequency.setValueAtTime(f, at);
  if (f2) bq.frequency.exponentialRampToValueAtTime(f2, at + dur);
  src.connect(bq).connect(env(ctx, out, at, peak, 0.01, dur));
  src.start(at);
  src.stop(at + dur + 0.05);
}

/** Phanh rít: dải nhiễu hẹp cộng hai âm rít hơi lệch nhau, cao độ trượt xuống. */
function brake(ctx: Ctx, out: AudioNode, at: number, dur: number, peak: number) {
  noiseBurst(ctx, out, at, dur, peak * 0.5, "bandpass", 3200, 2200, 9);
  for (const f of [2350, 2480]) {
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(f, at);
    o.frequency.linearRampToValueAtTime(f * 0.82, at + dur);
    const vib = ctx.createOscillator();
    vib.frequency.value = 23;
    const vg = ctx.createGain();
    vg.gain.value = 40;
    vib.connect(vg).connect(o.frequency);
    o.connect(env(ctx, out, at, peak * 0.12, 0.04, dur));
    o.start(at);
    vib.start(at);
    o.stop(at + dur + 0.05);
    vib.stop(at + dur + 0.05);
  }
}

export function playSynth(ctx: Ctx, out: AudioNode, id: SynthId, vol: number): void {
  const t = ctx.currentTime + 0.01;
  const v = Math.max(0, Math.min(1, vol));
  switch (id) {
    case "correct":
      tone(ctx, out, 880, t, 0.12, 0.35 * v);
      tone(ctx, out, 1318.5, t + 0.09, 0.35, 0.35 * v);
      return;
    case "wrong":
      tone(ctx, out, 220, t, 0.28, 0.45 * v, "square", 140);
      return;
    case "tick":
      tone(ctx, out, 1000, t, 0.09, 0.3 * v, "square");
      return;
    case "go":
      tone(ctx, out, 1500, t, 0.45, 0.32 * v, "square");
      return;
    case "complete":
      [523.25, 659.25, 783.99].forEach((f, i) => tone(ctx, out, f, t + i * 0.11, 0.3, 0.3 * v, "triangle"));
      return;
    case "badge":
      [1568, 2093, 2637, 3136].forEach((f, i) => tone(ctx, out, f, t + i * 0.07, 0.4, 0.18 * v));
      return;
    case "rankup":
      [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(ctx, out, f, t + i * 0.09, i === 4 ? 0.6 : 0.16, 0.25 * v, "sawtooth"));
      return;
    case "brake":
      brake(ctx, out, t, 0.7, v);
      return;
    case "crash":
      brake(ctx, out, t, 0.32, v * 0.8);
      // tiếng rầm: nhiễu trầm + âm đập thấp + mảnh vỡ leng keng
      noiseBurst(ctx, out, t + 0.3, 0.55, 0.9 * v, "lowpass", 1800, 200);
      tone(ctx, out, 90, t + 0.3, 0.45, 0.8 * v, "sine", 40);
      [3520, 4186, 3951].forEach((f, i) => tone(ctx, out, f, t + 0.38 + i * 0.06, 0.18, 0.06 * v, "triangle"));
      return;
    case "near":
      tone(ctx, out, 880, t, 0.16, 0.32 * v, "square");
      tone(ctx, out, 880, t + 0.22, 0.16, 0.32 * v, "square");
      return;
    case "horn":
      tone(ctx, out, 415, t, 0.5, 0.18 * v, "square");
      tone(ctx, out, 520, t, 0.5, 0.18 * v, "square");
      return;
    case "bell":
      [0, 0.18].forEach((d) => {
        tone(ctx, out, 2700, t + d, 0.5, 0.2 * v);
        tone(ctx, out, 4050, t + d, 0.3, 0.08 * v);
      });
      return;
    case "tap":
      tone(ctx, out, 600, t, 0.05, 0.15 * v, "triangle");
      return;
    default: {
      // tiếng lặp: nghe thử 1,5 giây (ở tốc độ ~ 30 km/h)
      const loop = createLoop(ctx, out, (id === "engine-auto" ? "engine-moto" : id) as LoopId);
      loop.set(8, v * 1.6, 0);
      window.setTimeout(() => loop.stop(), 1500);
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// TIẾNG LẶP (GĐ4 – tiếng đường phố trong cảnh 3D): máy xe / phố nền / còi xe ưu tiên. Mỗi tiếng là một "giọng" phát liên
// tục; mỗi khung cập nhật tốc độ (cao độ máy), độ to, lệch trái / phải. Dừng thì nhỏ dần rồi dọn nút.
// ---------------------------------------------------------------------------------------------------------------------
export type LoopId = "amb-city" | "engine-electric" | "engine-moto" | "engine-car" | "engine-truck" | "siren";

export interface LoopVoice {
  /** speed (m/s) – cao độ máy; gain 0–1 – độ to (đã nhân khoảng cách); pan −1…1. */
  set(speed: number, gain: number, pan: number): void;
  stop(): void;
}

function panner(ctx: Ctx, out: AudioNode): { input: AudioNode; pan: (p: number) => void } {
  const sp = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
  if (!sp) return { input: out, pan: () => undefined };
  sp.connect(out);
  return { input: sp, pan: (p) => sp.pan.setTargetAtTime(p, ctx.currentTime, 0.08) };
}

/** Giọng lặp tạo bằng code. */
export function createLoop(ctx: Ctx, out: AudioNode, id: LoopId): LoopVoice {
  const pn = panner(ctx, out);
  const level = ctx.createGain();
  level.gain.value = 0;
  level.connect(pn.input);
  const nodes: AudioScheduledSourceNode[] = [];
  const start = (n: AudioScheduledSourceNode) => {
    nodes.push(n);
    n.start();
  };
  const osc = (type: OscillatorType, f: number, gain: number, dest: AudioNode) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.value = gain;
    o.connect(g).connect(dest);
    start(o);
    return o;
  };
  const noiseInto = (type: BiquadFilterType, f: number, gain: number, q = 0.7) => {
    const n = ctx.createBufferSource();
    n.buffer = noise(ctx);
    n.loop = true;
    const bq = ctx.createBiquadFilter();
    bq.type = type;
    bq.frequency.value = f;
    bq.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = gain;
    n.connect(bq).connect(g).connect(level);
    start(n);
  };
  let pitch: (v: number) => void = () => undefined;
  let loud = (v: number) => 0.6 + 0.02 * v;

  if (id === "amb-city") {
    noiseInto("lowpass", 420, 0.5);
    noiseInto("bandpass", 1100, 0.12, 0.6);
    loud = () => 1;
  } else if (id === "siren") {
    const o = osc("triangle", 700, 0.5, level);
    const lfo = ctx.createOscillator();
    lfo.type = "square";
    lfo.frequency.value = 0.8;
    const depth = ctx.createGain();
    depth.gain.value = 180;
    lfo.connect(depth).connect(o.frequency);
    start(lfo);
    loud = () => 1;
  } else {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.connect(level);
    const spec = {
      "engine-electric": { type: "sine" as OscillatorType, f0: 170, k: 26, cut: 2400, cutK: 0, sub: 0.25 },
      "engine-moto": { type: "sawtooth" as OscillatorType, f0: 34, k: 7, cut: 650, cutK: 35, sub: 0.5 },
      "engine-car": { type: "sawtooth" as OscillatorType, f0: 27, k: 4, cut: 420, cutK: 18, sub: 0.4 },
      "engine-truck": { type: "sawtooth" as OscillatorType, f0: 19, k: 2.6, cut: 300, cutK: 10, sub: 0.7 },
    }[id];
    lp.frequency.value = spec.cut;
    const main = osc(spec.type, spec.f0, 0.5, lp);
    const sub = osc(id === "engine-electric" ? "triangle" : "square", spec.f0 / 2, spec.sub * 0.4, lp);
    if (id === "engine-truck") noiseInto("lowpass", 160, 0.35);
    if (id === "engine-moto") noiseInto("lowpass", 380, 0.08);
    pitch = (v) => {
      const now = ctx.currentTime;
      const f = id === "engine-electric" ? spec.f0 + spec.k * v : spec.f0 + spec.k * Math.min(v, 14);
      main.frequency.setTargetAtTime(f, now, 0.12);
      sub.frequency.setTargetAtTime(f / 2, now, 0.12);
      lp.frequency.setTargetAtTime(spec.cut + spec.cutK * v, now, 0.15);
    };
    loud = id === "engine-electric" ? (v) => Math.min(1, 0.15 + 0.08 * v) : (v) => 0.55 + 0.03 * Math.min(v, 15);
  }

  let stopped = false;
  return {
    set(speed, gain, pan) {
      if (stopped) return;
      pitch(speed);
      level.gain.setTargetAtTime(Math.max(0, Math.min(1, gain * loud(speed))) * 0.5, ctx.currentTime, 0.1);
      pn.pan(pan);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      level.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      window.setTimeout(() => {
        for (const n of nodes) {
          try {
            n.stop();
          } catch {
            /* đã dừng */
          }
        }
        level.disconnect();
      }, 600);
    },
  };
}

/** Giọng lặp từ một tệp (CC0 / quản trị tải lên); `rate` theo tốc độ cho tiếng máy. */
export function createBufferLoop(ctx: Ctx, out: AudioNode, buf: AudioBuffer, engine: boolean): LoopVoice {
  const pn = panner(ctx, out);
  const level = ctx.createGain();
  level.gain.value = 0;
  level.connect(pn.input);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(level);
  src.start();
  let stopped = false;
  return {
    set(speed, gain, pan) {
      if (stopped) return;
      if (engine) src.playbackRate.setTargetAtTime(Math.min(2, Math.max(0.6, 0.8 + 0.035 * speed)), ctx.currentTime, 0.15);
      level.gain.setTargetAtTime(Math.max(0, Math.min(1, gain)) * 0.6, ctx.currentTime, 0.1);
      pn.pan(pan);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      level.gain.setTargetAtTime(0, ctx.currentTime, 0.12);
      window.setTimeout(() => {
        try {
          src.stop();
        } catch {
          /* đã dừng */
        }
        level.disconnect();
      }, 600);
    },
  };
}
