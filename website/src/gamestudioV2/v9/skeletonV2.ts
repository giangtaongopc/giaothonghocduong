/**
 * Human Skeleton V2 (GameStudio V9.0) – bộ xương 65 xương kiểu UE Mannequin của Quaternius Universal Animation Library (CC0).
 * Lưới nhân vật tự dựng (art-src/characters/build_v9_student.py) gắn vào bộ xương này; mỗi bàn tay 15 xương ngón điều khiển
 * (5 ngón × 3 đốt) + 5 xương lá đầu ngón (chỉ để đo đầu ngón, không biến dạng).
 * Xem GameStudio-V2/V9.0-art-direction/HUMAN-SKELETON-V2.md.
 */

export type Side = "l" | "r";
export const FINGERS = ["thumb", "index", "middle", "ring", "pinky"] as const;
export type FingerName = (typeof FINGERS)[number];

/** Xương biến dạng thân (không tính ngón). */
export const BODY_BONES = [
  "root",
  "pelvis",
  "spine_01",
  "spine_02",
  "spine_03",
  "neck_01",
  "Head",
  "clavicle_l",
  "upperarm_l",
  "lowerarm_l",
  "hand_l",
  "clavicle_r",
  "upperarm_r",
  "lowerarm_r",
  "hand_r",
  "thigh_l",
  "calf_l",
  "foot_l",
  "ball_l",
  "thigh_r",
  "calf_r",
  "foot_r",
  "ball_r",
] as const;

/** Ba đốt điều khiển của một ngón: gốc (đốt 1) → giữa → đầu. */
export function fingerBones(finger: FingerName, side: Side): [string, string, string] {
  return [`${finger}_01_${side}`, `${finger}_02_${side}`, `${finger}_03_${side}`];
}

/** Xương lá ở đầu ngón (đầu xương = đầu ngón tay). */
export function fingerTipBone(finger: FingerName, side: Side): string {
  return `${finger}_04_leaf_${side}`;
}

export function allFingerBones(side: Side): string[] {
  return FINGERS.flatMap((f) => fingerBones(f, side));
}

/** Toàn bộ 67 tên xương (65 của UAL + 2 xương mắt V9.2). */
export const SKELETON_V2_BONES: readonly string[] = [
  ...BODY_BONES.slice(0, 11),
  ...FINGERS.flatMap((f) => [...fingerBones(f, "l"), fingerTipBone(f, "l")]),
  ...BODY_BONES.slice(11, 15),
  ...FINGERS.flatMap((f) => [...fingerBones(f, "r"), fingerTipBone(f, "r")]),
  ...BODY_BONES.slice(15),
  "ball_leaf_l",
  "ball_leaf_r",
  // V9.2: xương mắt (con của Head) cho gaze controller
  "eye_l",
  "eye_r",
];

/**
 * Bảng ghép xương nhân vật V8.8 (26 xương, build_students.py) → Human Skeleton V2. Dùng cho retarget clip cũ
 * (BikeSit, BikePedal, BikeFootDown, BikeWalkPush, Look*, Turn*, Wave) và cho code game đang gọi tên xương cũ.
 * `spine_02` không có cặp: đi theo `spine_01`. Bàn tay cũ không có ngón → ngón lấy từ thư viện tư thế (handPoses.ts).
 */
export const BONE_MAP_V1_TO_V2: Readonly<Record<string, string>> = {
  root: "root",
  hips: "pelvis",
  spine: "spine_01",
  chest: "spine_03",
  neck: "neck_01",
  head: "Head",
  shoulder_L: "clavicle_l",
  upperarm_L: "upperarm_l",
  forearm_L: "lowerarm_l",
  hand_L: "hand_l",
  shoulder_R: "clavicle_r",
  upperarm_R: "upperarm_r",
  forearm_R: "lowerarm_r",
  hand_R: "hand_r",
  thigh_L: "thigh_l",
  shin_L: "calf_l",
  foot_L: "foot_l",
  thigh_R: "thigh_r",
  shin_R: "calf_r",
  foot_R: "foot_r",
};

/** Socket gắn vật (xương cũ socket_*) → xương V2 + độ dời cục bộ (m, hệ xương sau tỉ lệ 0,92). */
export const SOCKETS_V2 = {
  socket_head: { bone: "Head", offset: [0, 0.12, 0.01] },
  socket_back: { bone: "spine_03", offset: [0, 0.05, -0.13] },
  socket_hand_L: { bone: "hand_l", offset: [0, 0.08, 0] },
  socket_hand_R: { bone: "hand_r", offset: [0, 0.08, 0] },
  socket_foot_L: { bone: "ball_l", offset: [0, 0, 0] },
  socket_foot_R: { bone: "ball_r", offset: [0, 0, 0] },
} as const;

/** Phân loại theo HUMAN-SKELETON-V2.md: xương biến dạng / xương lá (điều khiển, không biến dạng) / socket ảo. */
export function boneRole(name: string): "deform" | "leaf" | "root" {
  if (name === "root") return "root";
  if (name.includes("_leaf")) return "leaf";
  return "deform";
}
