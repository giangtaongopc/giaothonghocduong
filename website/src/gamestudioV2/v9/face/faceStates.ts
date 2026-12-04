import { expandExtras, type FaceValues } from "./arkit";

/**
 * Biểu cảm chính (V9.2) + gắn biểu cảm theo trạng thái gameplay. Dữ liệu thuần – FaceEngine.setExpression / setState dùng.
 * Giá trị là blendshape ARKit (0…1); `head` = góc đầu cộng thêm (rad: x cúi +, y quay trái +, z nghiêng).
 */
export const EXPRESSION_IDS = ["neutral", "smile", "happy", "focused", "worried", "surprised", "scared", "sad", "curious", "confident"] as const;
export type ExpressionId = (typeof EXPRESSION_IDS)[number];

export interface ExpressionPreset {
  label: string;
  values: FaceValues;
  head?: { x?: number; y?: number; z?: number };
}

const both = (l: string, r: string, v: number) => ({ [l]: v, [r]: v });

export const EXPRESSION_PRESETS: Readonly<Record<ExpressionId, ExpressionPreset>> = {
  neutral: { label: "Bình thường", values: {} },
  smile: {
    label: "Mỉm cười",
    values: expandExtras({ mouthSmile: 0.55, ...both("cheekSquintLeft", "cheekSquintRight", 0.25), ...both("eyeSquintLeft", "eyeSquintRight", 0.12) }),
  },
  happy: {
    label: "Vui",
    values: expandExtras({
      ...both("mouthSmileLeft", "mouthSmileRight", 0.8),
      ...both("cheekSquintLeft", "cheekSquintRight", 0.6),
      ...both("eyeSquintLeft", "eyeSquintRight", 0.3),
      jawOpen: 0.16,
      ...both("mouthUpperUpLeft", "mouthUpperUpRight", 0.25),
      browInnerUp: 0.15,
      ...both("browOuterUpLeft", "browOuterUpRight", 0.25),
    }),
    head: { x: -0.04 },
  },
  focused: {
    label: "Tập trung",
    values: {
      ...both("browDownLeft", "browDownRight", 0.35),
      ...both("eyeSquintLeft", "eyeSquintRight", 0.3),
      ...both("mouthPressLeft", "mouthPressRight", 0.3),
      mouthRollLower: 0.15,
    },
    head: { x: 0.03 },
  },
  worried: {
    label: "Lo lắng",
    values: {
      browInnerUp: 0.85,
      ...both("mouthFrownLeft", "mouthFrownRight", 0.35),
      ...both("mouthStretchLeft", "mouthStretchRight", 0.25),
      ...both("eyeWideLeft", "eyeWideRight", 0.2),
      ...both("mouthPressLeft", "mouthPressRight", 0.2),
    },
    head: { x: 0.04 },
  },
  surprised: {
    label: "Ngạc nhiên",
    values: {
      browInnerUp: 0.9,
      ...both("browOuterUpLeft", "browOuterUpRight", 0.85),
      ...both("eyeWideLeft", "eyeWideRight", 0.9),
      jawOpen: 0.35,
      mouthFunnel: 0.3,
    },
    head: { x: -0.06 },
  },
  scared: {
    label: "Sợ hãi",
    values: {
      browInnerUp: 1,
      ...both("browOuterUpLeft", "browOuterUpRight", 0.4),
      ...both("eyeWideLeft", "eyeWideRight", 1),
      ...both("mouthStretchLeft", "mouthStretchRight", 0.6),
      jawOpen: 0.18,
      ...both("mouthFrownLeft", "mouthFrownRight", 0.3),
    },
    head: { x: -0.08 },
  },
  sad: {
    label: "Buồn",
    values: {
      browInnerUp: 0.8,
      ...both("mouthFrownLeft", "mouthFrownRight", 0.65),
      ...both("eyeSquintLeft", "eyeSquintRight", 0.25),
      mouthShrugLower: 0.35,
      ...both("eyeLookDownLeft", "eyeLookDownRight", 0.25),
      ...both("mouthPressLeft", "mouthPressRight", 0.2),
    },
    head: { x: 0.1 },
  },
  curious: {
    label: "Tò mò",
    values: { browOuterUpLeft: 0.65, browInnerUp: 0.3, ...both("eyeWideLeft", "eyeWideRight", 0.25), mouthLeft: 0.2, mouthSmileLeft: 0.25, mouthPucker: 0.15 },
    head: { z: 0.09, y: 0.05 },
  },
  confident: {
    label: "Tự tin",
    values: {
      mouthSmileLeft: 0.5,
      mouthSmileRight: 0.28,
      ...both("browDownLeft", "browDownRight", 0.12),
      ...both("eyeSquintLeft", "eyeSquintRight", 0.2),
      jawForward: 0.08,
    },
    head: { x: -0.06 },
  },
};

/** Kiểu nhìn: tự do / nhìn đường phía trước / quan sát trái – phải – trái / nhìn thẳng mối nguy / liếc gương. */
export type GazeMode = "idle" | "forward" | "scan" | "hazard" | "mirror";

export const FACE_STATE_IDS = ["idle", "walking", "riding", "watchingTraffic", "dangerDetected", "hardBrake", "missionCompleted"] as const;
export type FaceStateId = (typeof FACE_STATE_IDS)[number];

export interface FaceState {
  label: string;
  /** Chuỗi biểu cảm: phần tử cuối giữ nguyên; các phần tử trước chạy `dur` giây (vd. phanh gấp: giật mình → lo lắng). */
  sequence: { expression: ExpressionId; weight: number; dur?: number }[];
  gaze: GazeMode;
  /** Hệ số tần suất chớp mắt (0 = nén chớp mắt khi căng thẳng nhìn mối nguy). */
  blink: number;
  /** Cử chỉ đầu một lần khi vào trạng thái. */
  gesture?: "yes" | "no";
}

export const FACE_STATES: Readonly<Record<FaceStateId, FaceState>> = {
  idle: { label: "Đứng chờ", sequence: [{ expression: "neutral", weight: 1 }], gaze: "idle", blink: 1 },
  walking: { label: "Đi bộ", sequence: [{ expression: "smile", weight: 0.45 }], gaze: "forward", blink: 1 },
  riding: { label: "Đang lái xe", sequence: [{ expression: "focused", weight: 0.7 }], gaze: "mirror", blink: 0.8 },
  watchingTraffic: { label: "Quan sát giao thông", sequence: [{ expression: "focused", weight: 0.55 }], gaze: "scan", blink: 0.6 },
  dangerDetected: { label: "Phát hiện nguy hiểm", sequence: [{ expression: "scared", weight: 0.9 }], gaze: "hazard", blink: 0 },
  hardBrake: {
    label: "Phanh gấp",
    sequence: [
      { expression: "surprised", weight: 1, dur: 0.7 },
      { expression: "worried", weight: 0.8 },
    ],
    gaze: "forward",
    blink: 0.3,
  },
  missionCompleted: { label: "Hoàn thành nhiệm vụ", sequence: [{ expression: "happy", weight: 1 }], gaze: "idle", blink: 1, gesture: "yes" },
};
