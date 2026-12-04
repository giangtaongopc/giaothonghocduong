/**
 * Thư viện tài nguyên GameStudio V9.0 (POLISHED STYLIZED REALISM). Tách riêng khỏi assets/registry.ts để bản V8.8 vẫn chạy
 * nguyên trong /game-3d cho tới khi V9 được nghiệm thu (rollback = không trỏ game chính sang V9).
 * Ghi chép: GameStudio-V2/V9.0-art-direction/ASSET-MIGRATION-PLAN.md + V8.8-art-direction/ART-ASSET-REGISTRY.md.
 */
export const V9_CHARACTERS = {
  male: {
    id: "CHAR-STUDENT-MALE-V9-001",
    label: "Nam sinh THPT (V9)",
    version: "0.1.0",
    url: "/gs2/assets/v9/CHAR-STUDENT-MALE-V9-001.glb",
    source: "website/art-src/characters/build_v9_student.py (Blender 4.5.17 LTS)",
    skeleton: "Human Skeleton V2 – 65 xương (Quaternius UAL, CC0); 15 xương ngón mỗi tay",
    license: "Lưới tự dựng cho dự án; bộ xương + 13 clip Quaternius UAL Standard (CC0); 10 clip tự làm retarget từ CHAR-STUDENT-MALE-001",
    height: 1.68,
    tier: "HERO",
    status: "NOP_THU",
    replaces: "CHAR-STUDENT-MALE-001 (V8.8, giữ nguyên để rollback)",
  },
} as const;
export type V9CharacterId = keyof typeof V9_CHARACTERS;

export const V9_CLIPS = [
  "Idle",
  "TalkIdle",
  "Walk",
  "Jog",
  "Run",
  "DriveCar",
  "SitDown",
  "SitIdle",
  "StandUp",
  "Interact",
  "PickUp",
  "CrouchIdle",
  "Push",
  "BikePedal",
  "BikeSit",
  "BikeFootDown",
  "BikeWalkPush",
  "LookLeft",
  "LookRight",
  "LookBehind",
  "TurnLeft",
  "TurnRight",
  "Wave",
] as const;
