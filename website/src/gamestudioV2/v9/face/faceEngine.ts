import { ARKIT_52, EXPRESSIONS, MOOD_BASELINE, VISEME_MIX, type ArkitShape, type FaceValues, type Mood, type Viseme } from "./arkit";
import { textToVisemes, type VisemeTrack } from "./lipsyncVi";
import { EXPRESSION_PRESETS, FACE_STATES, type ExpressionId, type FaceStateId, type GazeMode } from "./faceStates";

/**
 * Shared Facial Animation Engine (GameStudio V9.1) – TypeScript thuần, không Three.js, không tự chạy vòng lặp:
 * game gọi `update(dt, gaze)` mỗi khung SAU AnimationMixer + IK → nhận giá trị 52 blendshape + góc đầu cộng thêm.
 * Không đụng tới xương thân / tay / chân → không xung đột với Hand IK, Foot IK, Character Controller.
 *
 * Cơ chế theo TalkingHead (MIT, Mika Suominen): baseline tâm trạng, mẫu chớp mắt (85 % chớp đơn, còn lại chớp đôi; khoảng
 * 1–8 s), đảo mắt nhàn rỗi mỗi 0,2–5 s (ngang ±0,6, dọc −0,2…0,6), giao tiếp mắt khi nói, viseme có lên – giữ – xuống.
 * Ngẫu nhiên dùng seed (mulberry32) → tái lập được trong test.
 */

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Hướng nhìn mong muốn trong hệ nhân vật: yaw (+ = sang trái nhân vật), pitch (+ = lên), rad. */
export interface Gaze {
  yaw: number;
  pitch: number;
}

export interface FaceFrame {
  values: Record<ArkitShape, number>;
  /** Góc đầu cộng thêm (rad) quanh trục ngang (x, + = cúi), dọc (y, + = quay trái), trước-sau (z, nghiêng). */
  head: { x: number; y: number; z: number };
  /** Góc nhãn cầu thật (rad) cho gaze controller xoay xương eye_l / eye_r: yaw + = trái nhân vật, pitch + = lên. */
  eyes: Gaze;
  viseme: Viseme;
  speaking: boolean;
}

export interface FaceOptions {
  seed?: number;
  autoBlink?: boolean;
  /** Đảo mắt nhàn rỗi. */
  idleEyes?: boolean;
  /** Nhìn vào `gaze` (thường là camera / người đối diện) khi có. */
  eyeContact?: boolean;
  headMove?: boolean;
  /** Góc mắt tối đa (rad) – xương mắt xoay thật; blendshape eyeLook* = góc / max (chỉ kéo mí theo hướng nhìn). */
  eyeYawMax?: number;
  eyePitchMax?: number;
}

const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const damp = (cur: number, target: number, rate: number, dt: number) => target + (cur - target) * Math.exp(-rate * dt);

export class FaceEngine {
  opt: Required<FaceOptions>;
  private rnd: () => number;
  private t = 0;
  private mood: Mood = "neutral";
  private baseline: Record<string, number> = {};
  private manual: FaceValues = {};
  // chớp mắt
  private nextBlink = 1.5;
  private blinkPlan: { start: number; close: number; hold: number; open: number }[] = [];
  // mắt
  private idleGaze: Gaze = { yaw: 0, pitch: 0 };
  private eyeNow: Gaze = { yaw: 0, pitch: 0 };
  private nextSaccade = 0.5;
  private headNow = { x: 0, y: 0, z: 0 };
  private headNoise = { x: 0, y: 0, z: 0 };
  private nextHead = 0;
  // biểu cảm nhanh
  private expr: { values: FaceValues; start: number; hold: number; head?: "yes" | "no"; wink?: boolean } | null = null;
  // biểu cảm chính + trạng thái gameplay
  private exprId: ExpressionId = "neutral";
  private exprWeight = 1;
  private exprNow: Record<string, number> = {};
  private exprHead = { x: 0, y: 0, z: 0 };
  private stateId: FaceStateId | null = null;
  private stateStart = 0;
  private hazard: Gaze = { yaw: 0, pitch: 0 };
  private glance = { until: 0, next: 3, gaze: { yaw: 0, pitch: 0 } as Gaze };
  // lời nói
  private track: VisemeTrack | null = null;
  private trackStart = 0;

  constructor(opt: FaceOptions = {}) {
    this.opt = { seed: 1, autoBlink: true, idleEyes: true, eyeContact: true, headMove: true, eyeYawMax: 0.42, eyePitchMax: 0.3, ...opt };
    this.rnd = mulberry32(this.opt.seed);
    this.setMood("neutral", true);
  }

  private range(a: number, b: number) {
    return a + (b - a) * this.rnd();
  }

  setMood(m: Mood, instant = false) {
    this.mood = m;
    if (instant) this.baseline = { ...MOOD_BASELINE[m] } as Record<string, number>;
  }
  get currentMood() {
    return this.mood;
  }

  /** Ghi đè tay một blendshape (Face Lab). null = bỏ ghi đè. */
  setManual(name: ArkitShape, v: number | null) {
    if (v === null) delete this.manual[name];
    else this.manual[name] = v;
  }
  clearManual() {
    this.manual = {};
  }

  /** Biểu cảm chính giữ lâu (Neutral, Smile, Happy, Focused, Worried, Surprised, Scared, Sad, Curious, Confident) – trộn mượt. */
  setExpression(id: ExpressionId, weight = 1) {
    this.stateId = null;
    this.exprId = id;
    this.exprWeight = weight;
  }
  get currentExpression() {
    return this.exprId;
  }

  /** Gắn khuôn mặt theo trạng thái gameplay (biểu cảm + kiểu nhìn + tần suất chớp mắt). `hazard`: hướng mối nguy. */
  setState(id: FaceStateId, opts: { hazard?: Gaze } = {}) {
    if (id !== this.stateId) {
      this.stateId = id;
      this.stateStart = this.t;
      const g = FACE_STATES[id].gesture;
      if (g) this.expression(g);
      if (FACE_STATES[id].blink === 0) this.blinkPlan = [];
    }
    if (opts.hazard) this.hazard = opts.hazard;
  }
  get currentState() {
    return this.stateId;
  }

  private stateExpression(): { id: ExpressionId; weight: number } {
    if (!this.stateId) return { id: this.exprId, weight: this.exprWeight };
    const seq = FACE_STATES[this.stateId].sequence;
    let t = this.t - this.stateStart;
    for (const step of seq) {
      if (step.dur === undefined || t < step.dur) return { id: step.expression, weight: step.weight };
      t -= step.dur;
    }
    const last = seq[seq.length - 1];
    return { id: last.expression, weight: last.weight };
  }

  /** Hướng nhìn theo kiểu nhìn của trạng thái (null = dùng mặc định / giao tiếp mắt). */
  private modeGaze(mode: GazeMode): Gaze | null {
    const t = this.t - this.stateStart;
    if (mode === "forward") return { yaw: this.idleGaze.yaw * 0.15, pitch: -0.06 };
    if (mode === "hazard") return this.hazard;
    if (mode === "scan") {
      // quan sát trái – phải – trái rồi nhìn thẳng (quy tắc qua đường), lặp mỗi 3,6 s
      const k = Math.floor((t % 3.6) / 0.75);
      return (
        [
          { yaw: 0.75, pitch: 0 },
          { yaw: -0.75, pitch: 0 },
          { yaw: 0.75, pitch: 0 },
          { yaw: 0, pitch: -0.04 },
          { yaw: 0, pitch: -0.04 },
        ][k] ?? { yaw: 0, pitch: 0 }
      );
    }
    if (mode === "mirror") {
      // nhìn đường phía trước, thỉnh thoảng liếc gương chiếu hậu trái / phải 0,6 s
      if (this.t >= this.glance.next) {
        this.glance.until = this.t + 0.6;
        this.glance.next = this.t + this.range(3, 6);
        this.glance.gaze = { yaw: this.rnd() < 0.55 ? 0.62 : -0.62, pitch: -0.22 };
      }
      return this.t < this.glance.until ? this.glance.gaze : { yaw: 0, pitch: -0.08 };
    }
    return null;
  }

  expression(id: keyof typeof EXPRESSIONS) {
    const e = EXPRESSIONS[id];
    this.expr = { values: e.values, start: this.t, hold: e.hold, head: e.head, wink: e.wink };
  }

  /** Bắt đầu nói `text` (tiếng Việt) từ bây giờ. Trả về dòng viseme để đồng bộ giọng đọc. */
  speak(text: string, rate = 1): VisemeTrack {
    this.track = textToVisemes(text, rate);
    this.trackStart = this.t;
    return this.track;
  }
  /** Đồng bộ lại khi giọng đọc báo bắt đầu một từ (SpeechSynthesis boundary): kéo đồng hồ khẩu hình về đúng từ đó. */
  syncWord(charIndex: number) {
    if (!this.track) return;
    let w = this.track.words[0];
    for (const x of this.track.words) if (x.char <= charIndex) w = x;
    if (w) this.trackStart = this.t - w.time;
  }
  stopSpeaking() {
    this.track = null;
  }
  get speaking() {
    return !!this.track && this.t - this.trackStart < this.track.total + 0.15;
  }

  private planBlink() {
    const start = this.t;
    if (this.rnd() < 0.85) this.blinkPlan = [{ start, close: 0.05, hold: this.range(0.1, 0.3) * 0.5, open: 0.1 }];
    else {
      const gap = this.range(0.01, 0.4);
      this.blinkPlan = [
        { start, close: 0.05, hold: this.range(0.1, 0.2) * 0.5, open: 0.1 },
        { start: start + 0.25 + gap, close: 0.05, hold: this.range(0.1, 0.2) * 0.5, open: 0.1 },
      ];
    }
    // khoảng cách lệch về phía ngắn (TalkingHead: [1000, 8000, 1, 2])
    const r = this.rnd() * this.rnd();
    const rate = this.stateId ? FACE_STATES[this.stateId].blink : 1;
    this.nextBlink = this.t + (1 + 7 * r + 0.5) / Math.max(0.05, rate);
  }

  private blinkValue(): number {
    let v = 0;
    for (const b of this.blinkPlan) {
      const x = this.t - b.start;
      if (x < 0) continue;
      if (x < b.close) v = Math.max(v, ease(x / b.close));
      else if (x < b.close + b.hold) v = 1;
      else if (x < b.close + b.hold + b.open) v = Math.max(v, 1 - ease((x - b.close - b.hold) / b.open));
    }
    return v;
  }

  private visemeWeights(): { w: Partial<Record<Viseme, number>>; cur: Viseme } {
    const out: Partial<Record<Viseme, number>> = {};
    let cur: Viseme = "sil";
    const tr = this.track;
    if (!tr) return { w: out, cur };
    const x = this.t - this.trackStart;
    if (x > tr.total + 0.2) {
      this.track = null;
      return { w: out, cur };
    }
    let best = 0;
    for (let i = 0; i < tr.visemes.length; i++) {
      const a = tr.times[i];
      const d = tr.durations[i];
      if (x < a - 0.08 || x > a + d + 0.1) continue;
      // lên 0,08 s trước, giữ trong thời lượng, xuống 0,1 s sau (gối nhau → miệng liền mạch)
      const up = ease((x - a + 0.08) / 0.08);
      const down = x > a + d ? 1 - ease((x - a - d) / 0.1) : 1;
      const peak = ["aa", "E", "I", "O", "U"].includes(tr.visemes[i]) ? 1 : 0.85;
      const v = Math.min(up, down) * peak;
      const k = tr.visemes[i];
      out[k] = Math.max(out[k] ?? 0, v);
      if (v > best) ((best = v), (cur = k));
    }
    return { w: out, cur };
  }

  update(dt: number, gaze: Gaze | null = null): FaceFrame {
    this.t += dt;
    // tâm trạng: trộn mượt về baseline mới (~0,4 s)
    const target = MOOD_BASELINE[this.mood] as Record<string, number>;
    const keys = new Set([...Object.keys(this.baseline), ...Object.keys(target)]);
    for (const k of keys) this.baseline[k] = damp(this.baseline[k] ?? 0, target[k] ?? 0, 6, dt);

    const v = {} as Record<ArkitShape, number>;
    for (const k of ARKIT_52) v[k] = this.baseline[k] ?? 0;
    const speaking = this.speaking;

    // biểu cảm nhanh: lên 0,25 s – giữ – xuống 0,4 s
    const headExtra = { x: 0, y: 0, z: 0 };
    if (this.expr) {
      const x = this.t - this.expr.start;
      const k = x < 0.25 ? ease(x / 0.25) : x < 0.25 + this.expr.hold ? 1 : 1 - ease((x - 0.25 - this.expr.hold) / 0.4);
      if (x > 0.65 + this.expr.hold) this.expr = null;
      else {
        for (const [n, val] of Object.entries(this.expr.values)) v[n as ArkitShape] = Math.max(v[n as ArkitShape], val! * k);
        if (this.expr.wink) v.eyeBlinkLeft = Math.max(v.eyeBlinkLeft, k);
        if (this.expr.head === "yes") headExtra.x = Math.sin(x * 11) * 0.12 * k;
        if (this.expr.head === "no") headExtra.y = Math.sin(x * 10) * 0.16 * k;
      }
    }

    // biểu cảm chính / theo trạng thái: trộn mượt (~0,15 s)
    const se = this.stateExpression();
    const preset = EXPRESSION_PRESETS[se.id];
    const tv = preset.values as Record<string, number>;
    for (const k of new Set([...Object.keys(this.exprNow), ...Object.keys(tv)])) this.exprNow[k] = damp(this.exprNow[k] ?? 0, (tv[k] ?? 0) * se.weight, 7, dt);
    for (const [n, val] of Object.entries(this.exprNow)) v[n as ArkitShape] = Math.max(v[n as ArkitShape], val);
    this.exprHead.x = damp(this.exprHead.x, (preset.head?.x ?? 0) * se.weight, 5, dt);
    this.exprHead.y = damp(this.exprHead.y, (preset.head?.y ?? 0) * se.weight, 5, dt);
    this.exprHead.z = damp(this.exprHead.z, (preset.head?.z ?? 0) * se.weight, 5, dt);
    headExtra.x += this.exprHead.x;
    headExtra.y += this.exprHead.y;
    headExtra.z += this.exprHead.z;

    // khẩu hình
    const { w, cur } = this.visemeWeights();
    for (const [vis, wt] of Object.entries(w) as [Viseme, number][]) {
      for (const [n, val] of Object.entries(VISEME_MIX[vis]) as [ArkitShape, number][]) v[n] = Math.min(1, Math.max(v[n], val * wt));
    }

    // chớp mắt
    const blinkRate = this.stateId ? FACE_STATES[this.stateId].blink : 1;
    if (this.opt.autoBlink && this.mood !== "sleep" && blinkRate > 0) {
      if (this.t >= this.nextBlink) this.planBlink();
      const b = this.blinkValue();
      v.eyeBlinkLeft = Math.max(v.eyeBlinkLeft, b);
      v.eyeBlinkRight = Math.max(v.eyeBlinkRight, b);
    }

    // ánh mắt: giao tiếp mắt (khi có đích, và luôn khi đang nói) hoặc đảo mắt nhàn rỗi
    if (this.t >= this.nextSaccade) {
      this.nextSaccade = this.t + this.range(0.2, speaking ? 2.5 : 5);
      this.idleGaze = { yaw: this.range(-0.6, 0.6) * this.opt.eyeYawMax, pitch: this.range(-0.2, 0.6) * this.opt.eyePitchMax * 0.6 };
    }
    let want: Gaze = this.opt.idleEyes ? this.idleGaze : { yaw: 0, pitch: 0 };
    const mg = this.stateId ? this.modeGaze(FACE_STATES[this.stateId].gaze) : null;
    if (mg) want = mg;
    else if (gaze && this.opt.eyeContact) want = gaze;
    // đầu gánh một phần hướng nhìn (≤ 0,5 rad), mắt gánh phần còn lại
    const headYaw = this.opt.headMove ? Math.max(-0.5, Math.min(0.5, want.yaw * 0.45)) : 0;
    const headPitch = this.opt.headMove ? Math.max(-0.3, Math.min(0.3, want.pitch * 0.4)) : 0;
    const eyeYaw = Math.max(-this.opt.eyeYawMax, Math.min(this.opt.eyeYawMax, want.yaw - headYaw));
    const eyePitch = Math.max(-this.opt.eyePitchMax, Math.min(this.opt.eyePitchMax, want.pitch - headPitch));
    // mắt giật nhanh (saccade ~ 25 rad/s → hằng số 30), đầu chậm
    this.eyeNow.yaw = damp(this.eyeNow.yaw, eyeYaw, 30, dt);
    this.eyeNow.pitch = damp(this.eyeNow.pitch, eyePitch, 30, dt);
    const ny = this.eyeNow.yaw / this.opt.eyeYawMax;
    const np = this.eyeNow.pitch / this.opt.eyePitchMax;
    // trái nhân vật: mắt trái nhìn RA ngoài, mắt phải nhìn VÀO trong
    if (ny > 0) ((v.eyeLookOutLeft = Math.max(v.eyeLookOutLeft, ny)), (v.eyeLookInRight = Math.max(v.eyeLookInRight, ny)));
    else ((v.eyeLookInLeft = Math.max(v.eyeLookInLeft, -ny)), (v.eyeLookOutRight = Math.max(v.eyeLookOutRight, -ny)));
    if (np > 0) ((v.eyeLookUpLeft = Math.max(v.eyeLookUpLeft, np)), (v.eyeLookUpRight = Math.max(v.eyeLookUpRight, np)));
    else ((v.eyeLookDownLeft = Math.max(v.eyeLookDownLeft, -np)), (v.eyeLookDownRight = Math.max(v.eyeLookDownRight, -np)));

    // đầu: dao động nhỏ tự nhiên (nhàn rỗi rộng hơn, khi nói gật nhẹ theo nhịp)
    if (this.opt.headMove && this.t >= this.nextHead) {
      this.nextHead = this.t + this.range(speaking ? 0.4 : 1.5, speaking ? 1.2 : 5);
      this.headNoise = speaking
        ? { x: this.range(-0.03, 0.08), y: this.range(-0.06, 0.06), z: this.range(-0.04, 0.04) }
        : { x: this.range(-0.03, 0.06), y: this.range(-0.1, 0.1), z: this.range(-0.04, 0.04) };
    }
    const hn = this.opt.headMove ? this.headNoise : { x: 0, y: 0, z: 0 };
    this.headNow.x = damp(this.headNow.x, hn.x - headPitch, 3, dt);
    this.headNow.y = damp(this.headNow.y, hn.y + headYaw, 3, dt);
    this.headNow.z = damp(this.headNow.z, hn.z, 3, dt);

    for (const [n, val] of Object.entries(this.manual) as [ArkitShape, number][]) v[n] = val;
    for (const k of ARKIT_52) v[k] = Math.min(1, Math.max(0, v[k]));
    return {
      values: v,
      head: { x: this.headNow.x + headExtra.x, y: this.headNow.y + headExtra.y, z: this.headNow.z + headExtra.z },
      eyes: { yaw: this.eyeNow.yaw, pitch: this.eyeNow.pitch },
      viseme: cur,
      speaking,
    };
  }
}
