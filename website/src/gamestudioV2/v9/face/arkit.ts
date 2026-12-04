/**
 * Từ vựng khuôn mặt dùng chung GameStudio (V9.1): 52 blendshape ARKit + 15 viseme Oculus, tâm trạng, biểu cảm.
 *
 * Phần tâm trạng (baseline), khoảng chớp mắt / đảo mắt và bảng biểu cảm được chuyển từ TalkingHead
 * (https://github.com/met4citizen/TalkingHead – modules/talkinghead.mjs):
 *   MIT License – Copyright (c) 2023-2024 Mika Suominen. Toàn văn giấy phép: website/src/gamestudioV2/v9/face/LICENSE-TalkingHead.txt
 * Bảng viseme → ARKit là của dự án (avatar V9 không có morph viseme riêng – trộn từ ARKit để giảm dung lượng GLB).
 */

export const ARKIT_52 = [
  "eyeBlinkLeft",
  "eyeLookDownLeft",
  "eyeLookInLeft",
  "eyeLookOutLeft",
  "eyeLookUpLeft",
  "eyeSquintLeft",
  "eyeWideLeft",
  "eyeBlinkRight",
  "eyeLookDownRight",
  "eyeLookInRight",
  "eyeLookOutRight",
  "eyeLookUpRight",
  "eyeSquintRight",
  "eyeWideRight",
  "jawForward",
  "jawLeft",
  "jawRight",
  "jawOpen",
  "mouthClose",
  "mouthFunnel",
  "mouthPucker",
  "mouthLeft",
  "mouthRight",
  "mouthSmileLeft",
  "mouthSmileRight",
  "mouthFrownLeft",
  "mouthFrownRight",
  "mouthDimpleLeft",
  "mouthDimpleRight",
  "mouthStretchLeft",
  "mouthStretchRight",
  "mouthRollLower",
  "mouthRollUpper",
  "mouthShrugLower",
  "mouthShrugUpper",
  "mouthPressLeft",
  "mouthPressRight",
  "mouthLowerDownLeft",
  "mouthLowerDownRight",
  "mouthUpperUpLeft",
  "mouthUpperUpRight",
  "browDownLeft",
  "browDownRight",
  "browInnerUp",
  "browOuterUpLeft",
  "browOuterUpRight",
  "cheekPuff",
  "cheekSquintLeft",
  "cheekSquintRight",
  "noseSneerLeft",
  "noseSneerRight",
  "tongueOut",
] as const;
export type ArkitShape = (typeof ARKIT_52)[number];
export type FaceValues = Partial<Record<ArkitShape, number>>;

/** 15 viseme Oculus LipSync (cùng tên TalkingHead). */
export const VISEMES = ["sil", "PP", "FF", "TH", "DD", "kk", "CH", "SS", "nn", "RR", "aa", "E", "I", "O", "U"] as const;
export type Viseme = (typeof VISEMES)[number];

const both = (l: ArkitShape, r: ArkitShape, v: number): FaceValues => ({ [l]: v, [r]: v });

/** Viseme → tổ hợp blendshape ARKit (adapter cho avatar không có morph `viseme_*`). */
export const VISEME_MIX: Readonly<Record<Viseme, FaceValues>> = {
  sil: {},
  PP: { ...both("mouthPressLeft", "mouthPressRight", 0.5), mouthRollLower: 0.3, mouthRollUpper: 0.3, mouthClose: 0.1 },
  FF: { mouthRollLower: 0.7, ...both("mouthUpperUpLeft", "mouthUpperUpRight", 0.3), jawOpen: 0.08 },
  TH: { jawOpen: 0.18, tongueOut: 0.45 },
  DD: { jawOpen: 0.22, ...both("mouthStretchLeft", "mouthStretchRight", 0.2) },
  kk: { jawOpen: 0.26, ...both("mouthStretchLeft", "mouthStretchRight", 0.15) },
  CH: { jawOpen: 0.15, mouthFunnel: 0.5, mouthPucker: 0.2 },
  SS: { jawOpen: 0.08, ...both("mouthStretchLeft", "mouthStretchRight", 0.4), ...both("mouthSmileLeft", "mouthSmileRight", 0.15) },
  nn: { jawOpen: 0.15, mouthClose: 0.1, ...both("mouthStretchLeft", "mouthStretchRight", 0.1) },
  RR: { jawOpen: 0.16, mouthFunnel: 0.35 },
  aa: { jawOpen: 0.62, ...both("mouthLowerDownLeft", "mouthLowerDownRight", 0.2) },
  E: { jawOpen: 0.36, ...both("mouthStretchLeft", "mouthStretchRight", 0.45), ...both("mouthSmileLeft", "mouthSmileRight", 0.15) },
  I: { jawOpen: 0.2, ...both("mouthStretchLeft", "mouthStretchRight", 0.55), ...both("mouthSmileLeft", "mouthSmileRight", 0.25) },
  O: { jawOpen: 0.36, mouthFunnel: 0.8 },
  U: { jawOpen: 0.15, mouthPucker: 0.85 },
};

/** Khoá phụ kiểu Ready Player Me (TalkingHead `mtExtras`) → ARKit. */
export function expandExtras(v: Record<string, number>): FaceValues {
  const out: Record<string, number> = {};
  const put = (k: string, x: number) => (out[k] = Math.max(out[k] ?? 0, x));
  for (const [k, x] of Object.entries(v)) {
    if (k === "mouthSmile") (put("mouthSmileLeft", x * 0.8), put("mouthSmileRight", x * 0.8));
    else if (k === "mouthOpen") put("jawOpen", x * 0.5);
    else if (k === "eyesClosed") (put("eyeBlinkLeft", x), put("eyeBlinkRight", x));
    else if (k === "eyesLookUp") (put("eyeLookUpLeft", x), put("eyeLookUpRight", x));
    else if (k === "eyesLookDown") (put("eyeLookDownLeft", x), put("eyeLookDownRight", x));
    else if ((ARKIT_52 as readonly string[]).includes(k)) put(k, x);
  }
  return out as FaceValues;
}

export const MOODS = ["neutral", "happy", "sad", "angry", "fear", "disgust", "love", "sleep"] as const;
export type Mood = (typeof MOODS)[number];
export const MOOD_LABEL: Readonly<Record<Mood, string>> = {
  neutral: "Bình thường",
  happy: "Vui",
  sad: "Buồn",
  angry: "Giận",
  fear: "Sợ",
  disgust: "Khó chịu",
  love: "Trìu mến",
  sleep: "Buồn ngủ",
};

/** Giá trị nền mỗi tâm trạng – theo TalkingHead `animMoods[*].baseline` (bỏ khoá thân/tay không thuộc khuôn mặt). */
export const MOOD_BASELINE: Readonly<Record<Mood, FaceValues>> = {
  neutral: expandExtras({ eyesLookDown: 0.1 }),
  happy: expandExtras({ mouthSmile: 0.2, eyesLookDown: 0.1 }),
  angry: expandExtras({
    eyesLookDown: 0.1,
    browDownLeft: 0.6,
    browDownRight: 0.6,
    jawForward: 0.3,
    mouthFrownLeft: 0.7,
    mouthFrownRight: 0.7,
    mouthRollLower: 0.2,
    mouthShrugLower: 0.3,
  }),
  sad: expandExtras({
    eyesLookDown: 0.2,
    browDownRight: 0.1,
    browInnerUp: 0.6,
    browOuterUpRight: 0.2,
    eyeSquintLeft: 0.7,
    eyeSquintRight: 0.7,
    mouthFrownLeft: 0.8,
    mouthFrownRight: 0.8,
    mouthLeft: 0.2,
    mouthPucker: 0.5,
    mouthRollLower: 0.2,
    mouthRollUpper: 0.2,
    mouthShrugLower: 0.2,
    mouthShrugUpper: 0.2,
    mouthStretchLeft: 0.4,
  }),
  fear: expandExtras({
    browInnerUp: 0.7,
    eyeSquintLeft: 0.5,
    eyeSquintRight: 0.5,
    eyeWideLeft: 0.6,
    eyeWideRight: 0.6,
    mouthClose: 0.1,
    mouthFunnel: 0.3,
    mouthShrugLower: 0.5,
    mouthShrugUpper: 0.5,
  }),
  disgust: expandExtras({
    browDownLeft: 0.7,
    browDownRight: 0.1,
    browInnerUp: 0.3,
    eyeSquintLeft: 1,
    eyeSquintRight: 1,
    eyeWideLeft: 0.5,
    eyeWideRight: 0.5,
    mouthLeft: 0.4,
    mouthPressLeft: 0.3,
    mouthRollLower: 0.3,
    mouthShrugLower: 0.3,
    mouthShrugUpper: 0.8,
    mouthUpperUpLeft: 0.3,
    noseSneerLeft: 1,
    noseSneerRight: 0.7,
  }),
  love: expandExtras({
    browInnerUp: 0.4,
    browOuterUpLeft: 0.2,
    browOuterUpRight: 0.2,
    mouthSmile: 0.2,
    eyeBlinkLeft: 0.6,
    eyeBlinkRight: 0.6,
    eyeWideLeft: 0.7,
    eyeWideRight: 0.7,
    mouthDimpleLeft: 0.1,
    mouthDimpleRight: 0.1,
    mouthPressLeft: 0.2,
    mouthShrugUpper: 0.2,
    mouthUpperUpLeft: 0.1,
    mouthUpperUpRight: 0.1,
  }),
  sleep: expandExtras({ eyeBlinkLeft: 1, eyeBlinkRight: 1, eyesClosed: 0.6 }),
};

/** Biểu cảm nhanh (giữ `hold` giây rồi nhả) – giá trị theo bảng emoji của TalkingHead; head = gật / lắc đầu. */
export interface Expression {
  label: string;
  values: FaceValues;
  hold: number;
  head?: "yes" | "no";
  wink?: boolean;
}
export const EXPRESSIONS: Readonly<Record<string, Expression>> = {
  smile: { label: "🙂 Mỉm cười", values: expandExtras({ mouthSmile: 0.5 }), hold: 2 },
  grin: {
    label: "😄 Cười tươi",
    values: expandExtras({
      browInnerUp: 0.3,
      eyeSquintLeft: 1,
      eyeSquintRight: 1,
      jawOpen: 0.2,
      mouthDimpleLeft: 0.2,
      mouthDimpleRight: 0.2,
      mouthOpen: 0.3,
      mouthPressLeft: 0.3,
      mouthPressRight: 0.3,
      mouthRollLower: 0.4,
      mouthShrugUpper: 0.4,
      mouthSmile: 0.7,
      mouthUpperUpLeft: 0.3,
      mouthUpperUpRight: 0.3,
      noseSneerLeft: 0.4,
      noseSneerRight: 0.4,
      cheekSquintLeft: 0.6,
      cheekSquintRight: 0.6,
    }),
    hold: 2,
  },
  wink: {
    label: "😉 Nháy mắt",
    values: expandExtras({ mouthSmile: 0.5, mouthSmileLeft: 0.5, cheekSquintLeft: 0.7, browDownLeft: 0.7 }),
    hold: 0.9,
    wink: true,
  },
  surprise: {
    label: "😮 Ngạc nhiên",
    values: { browInnerUp: 1, browOuterUpLeft: 0.9, browOuterUpRight: 0.9, eyeWideLeft: 1, eyeWideRight: 1, jawOpen: 0.35, mouthFunnel: 0.4 },
    hold: 1.6,
  },
  think: {
    label: "🤔 Suy nghĩ",
    values: {
      browDownLeft: 0.5,
      browOuterUpRight: 0.6,
      eyeLookUpLeft: 0.5,
      eyeLookUpRight: 0.5,
      eyeLookOutLeft: 0.4,
      eyeLookInRight: 0.4,
      mouthLeft: 0.4,
      mouthPressLeft: 0.4,
    },
    hold: 2.2,
  },
  worried: {
    label: "😟 Lo lắng",
    values: expandExtras({
      browInnerUp: 1,
      eyeWideLeft: 0.5,
      eyeWideRight: 0.5,
      mouthFrownLeft: 0.6,
      mouthFrownRight: 0.6,
      mouthPressLeft: 0.4,
      mouthPressRight: 0.4,
      mouthRollLower: 0.3,
    }),
    hold: 2,
  },
  frown: {
    label: "😠 Không đồng ý",
    values: { browDownLeft: 1, browDownRight: 1, eyeSquintLeft: 0.4, eyeSquintRight: 0.4, jawForward: 0.3, mouthFrownLeft: 1, mouthFrownRight: 1 },
    hold: 1.8,
  },
  yes: { label: "👍 Gật đầu", values: expandExtras({ mouthSmile: 0.3 }), hold: 1.4, head: "yes" },
  no: { label: "👎 Lắc đầu", values: { browDownLeft: 0.4, browDownRight: 0.4, mouthPressLeft: 0.4, mouthPressRight: 0.4 }, hold: 1.6, head: "no" },
};
