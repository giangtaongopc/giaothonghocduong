/**
 * Sổ đăng ký asset mỹ thuật GameStudio V2 (V8.8 Central Asset Library – bản trong code).
 * Nguồn tái lập: website/art-src/ (script Blender). Bản ghi đầy đủ: GameStudio-V2/V8.8-art-direction/ART-ASSET-REGISTRY.md.
 * Trạng thái "CANDIDATE" = đã xuất GLB thật, chờ chủ dự án duyệt; agent không tự đặt "APPROVED".
 */
export type AssetStatus = "PLACEHOLDER" | "IN_PROGRESS" | "CANDIDATE" | "APPROVED";

export interface CharacterAsset {
  id: string;
  name: string;
  kind: "character";
  version: string;
  url: string;
  source: string;
  tris: number;
  clips: readonly string[];
  sockets: readonly string[];
  /** Node phụ kiện có thể bật/tắt (mũ, quai). */
  accessories: readonly string[];
  /** Chiều cao mô hình gốc (m). */
  height: number;
  license: string;
  status: AssetStatus;
}

export const CHARACTER_CLIPS = [
  "Idle",
  "IdleBreathing",
  "Walk",
  "Run",
  "LookLeft",
  "LookRight",
  "LookBehind",
  "TurnLeft",
  "TurnRight",
  "Wave",
  "BikePedal",
  "BikeSit",
  "BikeFootDown",
  "BikeWalkPush",
  // thư viện KayKit Character Animations 1.1 (CC0, Kay Lousberg) retarget bằng art-src/characters/retarget_library.py
  "WalkBack",
  "Crouch",
  "DodgeBack",
  "IdleAlt",
  "PickUp",
  "Interact",
  "UseItem",
  "SitDown",
  "SitIdle",
  "StandUp",
  "Cheer",
  "Hold",
  // Quaternius Universal Animation Library Standard (CC0) – retarget cùng script
  "DriveCar",
  "SitTalk",
  "TalkIdle",
  "KneelCheck",
  "CrouchIdle",
  "Jog",
] as const;
export type CharacterClip = (typeof CHARACTER_CLIPS)[number];

/** Clip phát một lần rồi giữ khung cuối (không lặp). */
export const ONCE_CLIPS: ReadonlySet<CharacterClip> = new Set<CharacterClip>([
  "LookLeft",
  "LookRight",
  "LookBehind",
  "TurnLeft",
  "TurnRight",
  "DodgeBack",
  "PickUp",
  "Interact",
  "UseItem",
  "SitDown",
  "StandUp",
  "Cheer",
]);

/** Nguồn từng nhóm clip (Central Asset Library) – lưới/nhân vật vẫn 100% tự dựng. */
export const CLIP_SOURCES = {
  own: { clips: CHARACTER_CLIPS.slice(0, 14), source: "build_students.py (FK + IK Blender bake)", license: "Tự dựng cho dự án" },
  kaykit: {
    clips: CHARACTER_CLIPS.slice(14, 26),
    source: "KayKit Character Animations 1.1 – Kay Lousberg; bản GLB từ github.com/NoLimitNexus/game-models@d188ebf (library/animations)",
    license: "CC0 1.0 – xem website/art-src/vendor/kaykit/SOURCE.md",
  },
  quaternius: {
    clips: CHARACTER_CLIPS.slice(26),
    source: "Quaternius Universal Animation Library (Standard) – quaternius.itch.io/universal-animation-library",
    license: "CC0 1.0 – xem website/art-src/vendor/quaternius/SOURCE.md",
  },
} as const;

const SOCKETS = ["socket_head", "socket_back", "socket_hand_L", "socket_hand_R", "socket_foot_L", "socket_foot_R"] as const;
const SOURCE = "website/art-src/characters/build_students.py (Blender 4.5.17 LTS)";
const LICENSE = "Lưới + rig tự dựng cho dự án Giao thông học đường; 18 clip retarget từ KayKit + Quaternius (CC0) – xem CLIP_SOURCES";

/**
 * Nhân vật mặc định ở sảnh (AVATARS[0] – Nam sinh). Chỉ tệp này tải trước trong lúc chiếu phần mở đầu; nhân vật còn lại
 * (~1,2 MB) tải sau khi vào sảnh (ART-06: mạng chậm 1,6 Mbps tiết kiệm ~6 giây chờ).
 */
export const DEFAULT_CHARACTER = "male" as const;

export const CHARACTER_ASSETS = {
  male: {
    id: "CHAR-STUDENT-MALE-001",
    name: "Nam sinh – áo sơ mi trắng, quần xanh than, khăn quàng đỏ, balo",
    kind: "character",
    version: "0.4.0",
    url: "/gs2/assets/CHAR-STUDENT-MALE-001.glb",
    source: SOURCE,
    tris: 10338,
    clips: CHARACTER_CLIPS,
    sockets: SOCKETS,
    accessories: ["acc_helmet", "acc_helmet_strap"],
    height: 1.29,
    license: LICENSE,
    status: "CANDIDATE",
  },
  female: {
    id: "CHAR-STUDENT-FEMALE-001",
    name: "Nữ sinh – áo sơ mi trắng có nơ, váy xếp ly xanh than, tóc búi, balo",
    kind: "character",
    version: "0.4.0",
    url: "/gs2/assets/CHAR-STUDENT-FEMALE-001.glb",
    source: SOURCE,
    tris: 11160,
    clips: CHARACTER_CLIPS,
    sockets: SOCKETS,
    accessories: ["acc_helmet", "acc_helmet_strap"],
    height: 1.3,
    license: LICENSE,
    status: "CANDIDATE",
  },
} as const satisfies Record<string, CharacterAsset>;

export type CharacterModel = keyof typeof CHARACTER_ASSETS;

/* ------------------------------------------------------------------ phương tiện (V8.8 ART-03) */
export interface VehicleAsset {
  id: string;
  name: string;
  kind: "bicycle" | "ebike" | "moto";
  version: string;
  url: string;
  source: string;
  tris: number;
  /** Node điều khiển được trong GLB. */
  nodes: readonly string[];
  license: string;
  status: AssetStatus;
}

const VEH_NODES = ["frame", "wheel_front", "wheel_rear", "steer", "crank", "pedal_L", "pedal_R", "kickstand", "light_head", "light_brake"] as const;
/** Xe gắn máy: không có đùi đĩa / bàn đạp; thêm 4 xi nhan (trước – con của cụm lái, sau – gắn thân). */
const MOTO_NODES = [
  "frame",
  "wheel_front",
  "wheel_rear",
  "steer",
  "kickstand",
  "light_head",
  "light_brake",
  "light_turn_L_front",
  "light_turn_R_front",
  "light_turn_L_rear",
  "light_turn_R_rear",
] as const;
const VEH_SOURCE = "website/art-src/vehicles/build_vehicles.py (Blender 4.5.17 LTS) + bike_spec.py";

export const VEHICLE_ASSETS = {
  bike: {
    id: "VEH-BICYCLE-001",
    name: "Xe đạp học sinh – khung xanh, chắn bùn, chuông, phản quang",
    kind: "bicycle",
    version: "0.1.0",
    url: "/gs2/assets/VEH-BICYCLE-001.glb",
    source: VEH_SOURCE,
    tris: 4876,
    nodes: VEH_NODES,
    license: LICENSE,
    status: "CANDIDATE",
  },
  ebike: {
    id: "VEH-EBIKE-001",
    name: "Xe đạp điện – khung bước qua, giỏ trước, đèn pha, pin dưới yên, baga, đèn hậu",
    kind: "ebike",
    version: "0.1.0",
    url: "/gs2/assets/VEH-EBIKE-001.glb",
    source: VEH_SOURCE,
    tris: 6116,
    nodes: VEH_NODES,
    license: LICENSE,
    status: "CANDIDATE",
  },
  moto: {
    id: "VEH-MOTO-001",
    name: "Xe gắn máy tay ga 50 cm³ – sàn để chân, gương hai bên, đèn pha, đèn phanh, 4 xi nhan, chân chống nghiêng",
    kind: "moto",
    version: "0.1.0",
    url: "/gs2/assets/VEH-MOTO-001.glb",
    source: VEH_SOURCE,
    tris: 5992,
    nodes: MOTO_NODES,
    license: LICENSE,
    status: "CANDIDATE",
  },
} as const satisfies Record<string, VehicleAsset>;

export type VehicleModel = keyof typeof VEHICLE_ASSETS;

/**
 * Bản sao các kích thước trong website/art-src/vehicles/bike_spec.py, đổi sang hệ toạ độ three (x, z_blender, −y_blender),
 * trong không gian mô hình (chưa nhân tỉ lệ hiển thị). Test bike.spec.test.ts đối chiếu với tệp Python.
 */
export const BIKE_SPEC = {
  wheelR: 0.22,
  /** Trục lái (từ dưới lên) – dùng để xoay cụm "steer". */
  headBottom: [0, 0.43, 0.31] as const,
  headTop: [0, 0.585, 0.265] as const,
  footdownLeanDeg: 10,
  /** Gốc xe so với gốc nhân vật khi dắt xe (xe bên phải người). */
  walkBikeOffset: [-0.46, 0, -0.06] as const,
  /**
   * Dắt XE NẶNG (xe gắn máy, xe đạp điện): người đứng sát bên TRÁI xe, HAI tay trên ghi-đông – tay trái nắm tay nắm trái, tay
   * phải giữ ghi-đông phía trong gần cổ lái (tay nhân vật hoạt hình ngắn ~0,3, không với tới tay nắm phải cách 0,44).
   * Gốc xe so với gốc nhân vật (thiết kế, chưa nhân tỉ lệ hiển thị).
   */
  walkHeavyOffset: [-0.26, 0, 0] as const,
  /** Tay nắm trái của xe (toạ độ three, khớp GRIP_L trong bike_spec.py; giữa ống tay nắm). */
  gripL: [0.22, 0.675, 0.19] as const,
  /** Điểm trên ghi-đông phía trong, bên phải cổ lái – chỗ tay phải giữ khi dắt xe nặng (thiết kế). */
  barInnerR: [-0.09, 0.65, 0.2] as const,
  /** Thanh chân chống khi hạ (chân − bản lề, toạ độ three) – khớp KICKSTAND_HINGE/KICKSTAND_FOOT trong bike_spec.py. */
  kickstandLeg: [0.075, -0.186, -0.08] as const,
  /** Hướng thanh chống khi gập: dọc càng sau về phía đuôi xe, hơi chếch lên (thiết kế). */
  kickstandFolded: [0.01, 0.15, -0.98] as const,
  /** Tỉ số truyền đĩa/líp (thiết kế) – 1 vòng đùi đĩa = 2,25 vòng bánh. */
  gearRatio: 2.25,
} as const;
