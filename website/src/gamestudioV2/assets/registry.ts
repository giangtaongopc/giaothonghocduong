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

export const CHARACTER_CLIPS = ["Idle", "IdleBreathing", "Walk", "Run", "LookLeft", "LookRight", "LookBehind", "TurnLeft", "TurnRight", "Wave"] as const;
export type CharacterClip = (typeof CHARACTER_CLIPS)[number];

const SOCKETS = ["socket_head", "socket_back", "socket_hand_L", "socket_hand_R", "socket_foot_L", "socket_foot_R"] as const;
const SOURCE = "website/art-src/characters/build_students.py (Blender 4.5.17 LTS)";
const LICENSE = "Tự dựng cho dự án Giao thông học đường – không dùng mô hình bên thứ ba";

export const CHARACTER_ASSETS = {
  male: {
    id: "CHAR-STUDENT-MALE-001",
    name: "Nam sinh – áo sơ mi trắng, quần xanh than, khăn quàng đỏ, balo",
    kind: "character",
    version: "0.1.0",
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
    version: "0.1.0",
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
