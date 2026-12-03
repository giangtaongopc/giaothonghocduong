/**
 * ART-02 phần 2 – cử chỉ người đi xe (thuần TypeScript, test riderGestures.test.ts):
 *  - xi nhan bằng tay: giơ thẳng tay trái/phải sang ngang trong SIGNAL_SECONDS rồi tự hạ (bấm lại để hạ sớm);
 *  - phanh: ngả người ra sau nhẹ khi bóp phanh;
 *  - lên/xuống xe: chuyển tiếp MOUNT_SECONDS – xe trượt từ bên cạnh vào dưới yên (hoặc ngược lại), tạm dừng di chuyển.
 * Lớp vẽ (StudentCharacter) đọc trạng thái này và xoay xương tay/thân SAU khi AnimationMixer cập nhật.
 */
export type SignalSide = "left" | "right";

export const SIGNAL_SECONDS = 3;
export const SIGNAL_BLEND_SECONDS = 0.25;
export const MOUNT_SECONDS = 0.5;
/** Ngả lưng tối đa khi phanh (độ). */
export const BRAKE_LEAN_DEG = 7;

export interface RiderGestures {
  signal: SignalSide | null;
  /** thời gian còn lại của tín hiệu tay (s) */
  signalLeft: number;
  /** trọng số pha trộn tay báo hiệu 0…1 (để tay đưa ra/thu về mượt) */
  signalWeight: number;
  /** bên tay đang có trọng số (giữ trong lúc thu tay về) */
  armSide: SignalSide | null;
  /** đang bóp phanh (đầu vào) */
  braking: boolean;
  /** trọng số ngả người khi phanh 0…1 */
  brakeWeight: number;
}

export function createGestures(): RiderGestures {
  return { signal: null, signalLeft: 0, signalWeight: 0, armSide: null, braking: false, brakeWeight: 0 };
}

/** Bấm nút báo rẽ: bật bên đó (hoặc đổi bên); bấm lại cùng bên thì hạ tay. */
export function toggleSignal(g: RiderGestures, side: SignalSide): void {
  if (g.signal === side) {
    g.signal = null;
    g.signalLeft = 0;
    return;
  }
  g.signal = side;
  g.signalLeft = SIGNAL_SECONDS;
  if (g.armSide !== side) g.signalWeight = g.armSide ? 0 : g.signalWeight;
  g.armSide = side;
}

/**
 * Giữ tay báo rẽ LIÊN TỤC theo `side` (xe thô sơ trên làn xe: "tín hiệu bằng tay phải sử dụng liên tục trong quá trình chuyển
 * hướng" – Luật TTATGTĐB 2024 Điều 15 khoản 2); null = hạ tay. Gọi mỗi khung hình.
 */
export function holdSignal(g: RiderGestures, side: SignalSide | null): void {
  if (!side) {
    if (g.signal) {
      g.signal = null;
      g.signalLeft = 0;
    }
    return;
  }
  if (g.signal !== side) {
    if (g.armSide !== side) g.signalWeight = g.armSide ? 0 : g.signalWeight;
    g.signal = side;
    g.armSide = side;
  }
  g.signalLeft = Number.POSITIVE_INFINITY;
}

/** Tiến dần tới đích với bước tối đa `step` (không vượt, đứng yên khi đã tới). */
const approach = (v: number, target: number, step: number) => (v < target ? Math.min(target, v + step) : Math.max(target, v - step));

export function stepGestures(g: RiderGestures, dt: number, riding: boolean): void {
  const d = Math.min(Math.max(dt, 0), 0.1);
  if (!riding) {
    g.signal = null;
    g.signalLeft = 0;
    g.braking = false;
  }
  if (g.signal) {
    g.signalLeft -= d;
    if (g.signalLeft <= 0) {
      g.signal = null;
      g.signalLeft = 0;
    }
  }
  const target = g.signal ? 1 : 0;
  const rate = d / SIGNAL_BLEND_SECONDS;
  g.signalWeight = approach(g.signalWeight, target, rate);
  if (g.signalWeight === 0 && !g.signal) g.armSide = null;
  const bt = g.braking ? 1 : 0;
  const brate = d / 0.2;
  g.brakeWeight = approach(g.brakeWeight, bt, brate);
}

/**
 * Hướng tay báo hiệu trong toạ độ thế giới. Nhân vật nhìn theo (sin heading, cos heading); tay trái nằm phía +X cục bộ
 * (quy ước rig: xương _L ở +X Blender = +X three, nhân vật nhìn +Z). Tay chếch xuống 5° cho tự nhiên.
 */
export function signalArmDirection(heading: number, side: SignalSide): [number, number, number] {
  const s = side === "left" ? 1 : -1;
  const drop = Math.sin((5 * Math.PI) / 180);
  const h = Math.cos((5 * Math.PI) / 180);
  // +X cục bộ xoay quanh Y một góc heading: (cos h, 0, −sin h)
  return [s * h * Math.cos(heading), -drop, -s * h * Math.sin(heading)];
}

/** Tiến độ chuyển tiếp lên/xuống xe 0…1 (mượt hai đầu). */
export function mountProgress(elapsed: number): number {
  const t = Math.max(0, Math.min(1, elapsed / MOUNT_SECONDS));
  return t * t * (3 - 2 * t);
}

/** Độ lệch xe so với người trong lúc chuyển: từ `from` tới `to` theo tiến độ. */
export function lerpOffset(from: readonly [number, number, number], to: readonly [number, number, number], k: number): [number, number, number] {
  return [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, from[2] + (to[2] - from[2]) * k];
}
