import { FINGERS, type FingerName } from "./skeletonV2";

/**
 * Hero Hand System (GameStudio V9.0) – thư viện tư thế bàn tay dùng chung H01–H20. Dữ liệu thuần, không phụ thuộc Three.js:
 * mỗi ngón có 3 góc gập (rad, dương = gập về phía lòng bàn tay) cho đốt 1, 2, 3 và một góc xoè (rad, dương = xa ngón giữa;
 * với ngón cái là đưa ra khỏi lòng bàn tay). Trục gập từng đốt do handRig.ts tính từ tư thế nghỉ của bộ xương, nên cùng một
 * bảng số dùng được cho tay trái lẫn tay phải và cho mọi nhân vật dùng Human Skeleton V2.
 * Xem GameStudio-V2/V9.0-art-direction/HERO-HAND-SYSTEM.md.
 */

export interface FingerPose {
  curl: readonly [number, number, number];
  spread: number;
}
export type HandPose = Readonly<Record<FingerName, FingerPose>>;

export const HAND_POSE_IDS = [
  "H01",
  "H02",
  "H03",
  "H04",
  "H05",
  "H06",
  "H07",
  "H08",
  "H09",
  "H10",
  "H11",
  "H12",
  "H13",
  "H14",
  "H15",
  "H16",
  "H17",
  "H18",
  "H19",
  "H20",
] as const;
export type HandPoseId = (typeof HAND_POSE_IDS)[number];

/** Giới hạn khớp (rad) – không cho ngón gập ngược hay gập quá mức (tiêu chí "không gập sai hướng"). */
export const JOINT_LIMITS = {
  finger: {
    curl: [
      [-0.3, 1.65],
      [0, 1.9],
      [0, 1.4],
    ],
    spread: [-0.35, 0.35],
  },
  thumb: {
    curl: [
      [-0.35, 1.0],
      [-0.2, 1.0],
      [-0.25, 1.3],
    ],
    spread: [-0.3, 0.7],
  },
} as const;

const f = (a: number, b: number, c: number, spread = 0): FingerPose => ({ curl: [a, b, c], spread });
/** Bốn ngón cùng độ gập, ngón áp út / út gập thêm chút cho tự nhiên. */
const four = (a: number, b: number, c: number, extra = 0.06, spread = 0) => ({
  index: f(a, b, c, spread),
  middle: f(a + extra * 0.5, b + extra * 0.5, c, 0),
  ring: f(a + extra, b + extra, c + extra * 0.5, -spread * 0.6),
  pinky: f(a + extra * 1.5, b + extra * 1.2, c + extra * 0.6, -spread),
});

export const HAND_POSES: Readonly<Record<HandPoseId, { name: string; pose: HandPose }>> = {
  H01: { name: "Bàn tay mở", pose: { thumb: f(0, 0, 0, 0.3), ...four(0, 0.02, 0.02, 0, 0.12) } },
  H02: { name: "Thả lỏng", pose: { thumb: f(0.2, 0.2, 0.18, 0.15), ...four(0.25, 0.38, 0.28, 0.1, 0.04) } },
  H03: { name: "Nắm chặt", pose: { thumb: f(0.5, 0.4, 0.6, -0.05), ...four(1.45, 1.62, 1.1, 0.05) } },
  H04: { name: "Nắm tay lái", pose: { thumb: f(0.38, 0.28, 0.4, -0.05), ...four(1.15, 1.25, 0.85, 0.06) } },
  H05: { name: "Nắm tay ga", pose: { thumb: f(0.36, 0.26, 0.38, -0.05), ...four(1.08, 1.2, 0.82, 0.08) } },
  H06: {
    name: "Đặt ngón lên cần phanh",
    pose: {
      thumb: f(0.38, 0.28, 0.4, -0.05),
      index: f(0.32, 0.42, 0.3, 0.02),
      middle: f(0.36, 0.46, 0.32),
      ring: f(1.18, 1.28, 0.88, -0.02),
      pinky: f(1.25, 1.3, 0.9, -0.05),
    },
  },
  H07: { name: "Cầm điện thoại", pose: { thumb: f(0.12, 0.08, 0.1, 0.38), ...four(0.42, 0.55, 0.42, 0.1, 0.02) } },
  H08: {
    name: "Chạm màn hình",
    pose: { thumb: f(0.55, 0.4, 0.4, 0.05), index: f(0.12, 0.12, 0.08, 0.05), ...pick(four(1.3, 1.45, 1.0, 0.05), ["middle", "ring", "pinky"]) },
  },
  H09: {
    name: "Vuốt màn hình",
    pose: { thumb: f(0.45, 0.3, 0.3, 0.1), index: f(0.3, 0.25, 0.15, 0.05), ...pick(four(1.1, 1.2, 0.85, 0.06), ["middle", "ring", "pinky"]) },
  },
  H10: {
    name: "Chỉ tay",
    pose: { thumb: f(0.5, 0.38, 0.5, -0.05), index: f(0, 0, 0, 0.02), ...pick(four(1.45, 1.6, 1.1, 0.04), ["middle", "ring", "pinky"]) },
  },
  H11: { name: "Bấm còi (ngón cái)", pose: { thumb: f(0.25, -0.05, 0.05, 0.2), ...four(1.15, 1.25, 0.85, 0.06) } },
  H12: { name: "Gạt xi nhan (ngón cái)", pose: { thumb: f(0.35, 0.1, 0.25, 0.32), ...four(1.15, 1.25, 0.85, 0.06) } },
  H13: {
    name: "Cầm chìa khoá",
    pose: { thumb: f(0.5, 0.25, 0.25, 0.05), index: f(0.95, 0.85, 0.45, 0.02), ...pick(four(1.25, 1.35, 0.95, 0.05), ["middle", "ring", "pinky"]) },
  },
  H14: { name: "Cầm mũ bảo hiểm", pose: { thumb: f(0.25, 0.15, 0.15, 0.55), ...four(0.5, 0.5, 0.35, 0.05, 0.2) } },
  H15: {
    name: "Cài quai mũ",
    pose: { thumb: f(0.45, 0.3, 0.35, 0.15), index: f(0.75, 0.7, 0.45, 0), ...pick(four(0.6, 0.7, 0.5, 0.1), ["middle", "ring", "pinky"]) },
  },
  H16: { name: "Nắm quai ba lô", pose: { thumb: f(0.45, 0.35, 0.45, -0.02), ...four(1.3, 1.4, 1.0, 0.05) } },
  H17: { name: "Nắm tay nắm cửa", pose: { thumb: f(0.55, 0.3, 0.4, 0), ...four(1.0, 1.1, 0.8, 0.08) } },
  H18: { name: "Nắm vô lăng", pose: { thumb: f(0.45, 0.2, 0.3, 0.05), ...four(0.9, 1.0, 0.72, 0.08) } },
  H19: { name: "Vịn tay vịn xe buýt", pose: { thumb: f(0.45, 0.35, 0.5, -0.05), ...four(1.32, 1.42, 1.0, 0.05) } },
  H20: { name: "Đỡ hộp hàng", pose: { thumb: f(0.1, 0.05, 0.05, 0.45), ...four(0.2, 0.28, 0.22, 0.06, 0.08) } },
};

function pick<T extends object, K extends keyof T>(o: T, keys: readonly K[]): Pick<T, K> {
  const out = {} as Pick<T, K>;
  for (const k of keys) out[k] = o[k];
  return out;
}

export function clampFinger(finger: FingerName, p: FingerPose): FingerPose {
  const lim = finger === "thumb" ? JOINT_LIMITS.thumb : JOINT_LIMITS.finger;
  const c = (v: number, [lo, hi]: readonly [number, number]) => Math.min(hi, Math.max(lo, v));
  return { curl: [c(p.curl[0], lim.curl[0]), c(p.curl[1], lim.curl[1]), c(p.curl[2], lim.curl[2])], spread: c(p.spread, lim.spread) };
}

export function withinLimits(pose: HandPose): boolean {
  return FINGERS.every((fn) => {
    const c = clampFinger(fn, pose[fn]);
    return c.spread === pose[fn].spread && c.curl.every((v, i) => v === pose[fn].curl[i]);
  });
}

/** Trộn tuyến tính hai tư thế (t = 0 → a, 1 → b); kết quả luôn trong giới hạn khớp. */
export function blendPoses(a: HandPose, b: HandPose, t: number): HandPose {
  const k = Math.min(1, Math.max(0, t));
  const out = {} as Record<FingerName, FingerPose>;
  for (const fn of FINGERS) {
    const pa = a[fn];
    const pb = b[fn];
    out[fn] = clampFinger(fn, {
      curl: [pa.curl[0] + (pb.curl[0] - pa.curl[0]) * k, pa.curl[1] + (pb.curl[1] - pa.curl[1]) * k, pa.curl[2] + (pb.curl[2] - pa.curl[2]) * k],
      spread: pa.spread + (pb.spread - pa.spread) * k,
    });
  }
  return out;
}

/** Bóp phanh: ngón trỏ + giữa kéo cần từ H06 (đặt ngón) tới gần nắm hẳn; ngón áp út, út, cái giữ tay nắm. */
export function brakePose(amount: number): HandPose {
  const pulled: HandPose = { ...HAND_POSES.H06.pose, index: f(0.95, 0.98, 0.62, 0.02), middle: f(1.0, 1.02, 0.65) };
  return blendPoses(HAND_POSES.H06.pose, pulled, amount);
}

/** Vặn ga: ngón giữ H05; độ xoay cổ tay do HandIK lo (trả về góc rad quanh trục tay nắm, tối đa 0,55 rad ≈ 32°). */
export function throttleWristAngle(throttle: number): number {
  return -0.55 * Math.min(1, Math.max(0, throttle));
}

/**
 * Bộ chuyển tư thế mượt theo thời gian: trộn từ tư thế hiện tại sang tư thế đích với hằng số thời gian `tau` (s) –
 * không nhảy tức thời khi đổi H04 → H07 → H08.
 */
export class HandPoseBlender {
  private current: HandPose;
  private from: HandPose;
  private to: HandPose;
  private t = 1;

  constructor(
    start: HandPose = HAND_POSES.H02.pose,
    private readonly duration = 0.22,
  ) {
    this.current = start;
    this.from = start;
    this.to = start;
  }

  set(target: HandPose): void {
    if (target === this.to) return;
    this.from = this.current;
    this.to = target;
    this.t = 0;
  }

  update(dt: number): HandPose {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / this.duration);
      const e = this.t * this.t * (3 - 2 * this.t);
      this.current = blendPoses(this.from, this.to, e);
    } else this.current = this.to;
    return this.current;
  }

  get pose(): HandPose {
    return this.current;
  }
}
