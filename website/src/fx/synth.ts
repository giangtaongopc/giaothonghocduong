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
  }
}
