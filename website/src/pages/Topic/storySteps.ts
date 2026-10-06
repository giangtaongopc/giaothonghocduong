// Kịch bản câu chuyện 3D "Điểm mù là gì?" cho từng loại xe: mỗi bước có camera (màn ngang / màn dọc), vùng mù
// được bật, các bạn học sinh minh hoạ và tình huống chuyển động. Dữ liệu thuần (không three.js) để test được:
// bạn nào gắn nhãn "không thấy" phải nằm TRONG vùng mù tương ứng, bạn "an toàn" phải nằm ngoài mọi vùng.
//
// 7 bước cho mọi xe: giới thiệu · phía trước · bên phải · bên trái · phía sau · tình huống đặc trưng · tổng kết.

import { BIG_VEHICLES, zoneBounds, type BigVehicleId } from "@/game/logic/bigVehicles";
import type { ZoneId } from "@/game/logic/blindZone";
import { NORTH, type Pose } from "@/game/logic/geometry";
import { NORTHBOUND } from "@/game/logic/world";
import type { CameraPose } from "@/game/components/CameraRig";
import type { LightState } from "@/game/components/World";

export type SceneKind = "static" | "turn" | "reverse-gate" | "move-off" | "bus-stop";

export interface StoryRider {
  /** Theo khung xe ở tư thế gốc của bước (u sang phải, v về phía trước tính từ cản trước) hoặc toạ độ thế giới. */
  at: { u: number; v: number } | { x: number; y: number };
  /** Hướng mặt (rad, Bắc = π/2). Mặc định cùng hướng xe. */
  heading?: number;
  /** Xe đạp điện (mặc định), đi bộ, hoặc đang cúi nhặt đồ. */
  kind?: "bike" | "walk" | "crouch";
  safe: boolean;
  label: string;
  /**
   * Ai không thấy bạn: tài xế xe lớn (mặc định – test kiểm tra bạn nằm trong vùng mù) hay xe khác phía sau
   * (xe buýt đang dừng che khuất – không kiểm tra theo vùng mù).
   */
  hiddenFrom?: "driver" | "others";
}

export interface StoryStep {
  zones: ZoneId[] | "all";
  camera: CameraPose;
  cameraPortrait: CameraPose;
  riders?: StoryRider[];
  /** Đèn tín hiệu hướng Bắc (mặc định đỏ: xe đang chờ đèn). Tình huống "move-off" tự đổi đỏ → xanh. */
  light?: LightState;
  scene?: SceneKind;
}

/** Tư thế gốc: mũi xe sát vạch dừng, làn ô tô hướng Bắc. */
export const STORY_FRONT: Pose = { x: NORTHBOUND.carLaneX, y: -11.5, theta: NORTH };
/** Mũi xe ở đâu trong cảnh three.js (z = −y). */
const Z0 = -STORY_FRONT.y;

/** Xe tải lùi vào cổng trường (góc Đông Bắc ngã tư): đầu xe quay ra đường (hướng Nam), lùi về hướng Bắc. */
export const GATE_FRONT: Pose = { x: 30, y: 1.6, theta: -Math.PI / 2 };
/** Quãng lùi (m). */
export const GATE_REVERSE = 2.2;

/** Xe buýt dừng ở trạm phía Nam ngã tư, sát lề phải. */
export const BUS_STOP_FRONT: Pose = { x: 5.55, y: -30, theta: NORTH };
export const BUS_SHELTER = { x: 9.3, y: -33.5 };
export const BUS_SIGN = { x: 7.5, y: -30.6 };
/** Ô tô con phía sau xe buýt, ở làn bên trái (mũi xe). */
export const BUS_STOP_CAR: Pose = { x: NORTHBOUND.carLaneX, y: -39.5, theta: NORTH };
/** Bạn vừa xuống xe, băng qua đường ngay trước đầu xe buýt (xe buýt che tầm nhìn của ô tô phía sau). */
export const BUS_STOP_KID = { x: 5.3, y: -29.35 };

/** Xe trộn bê tông lăn bánh khi đèn xanh: chờ đèn đỏ `red` giây, nhích lên `distance` mét, đứng `hold` giây rồi lặp. */
export const MOVE_OFF = { red: 1.8, distance: 0.6, hold: 1.8 };

/** Tư thế xe (khung cản trước) mà toạ độ (u, v) của các bạn trong một bước bám theo. */
export function stepBasePose(step: StoryStep): Pose {
  if (step.scene === "reverse-gate") return GATE_FRONT;
  if (step.scene === "bus-stop") return BUS_STOP_FRONT;
  return STORY_FRONT;
}

// ---------------------------------------------------------------------------
// Xe container – giữ nguyên các bước đã có (đã căn camera tránh dãy nhà)
// ---------------------------------------------------------------------------
const CONTAINER_STEPS: StoryStep[] = [
  {
    zones: [],
    camera: { position: [-13, 11, 4], target: [1.75, 1.5, 18] },
    cameraPortrait: { position: [17, 22, 48], target: [2, 0, 19] },
  },
  {
    zones: ["FRONT"],
    camera: { position: [-5, 6.5, 2], target: [1.75, 0.6, 12] },
    cameraPortrait: { position: [7, 10, -3], target: [1.75, 0.5, 13] },
    riders: [{ at: { u: 0.2, v: 1.2 }, safe: false, label: "Tài xế không thấy bạn!" }],
  },
  {
    zones: ["RIGHT"],
    // Camera phải nằm trên vỉa hè (x < 13), dãy nhà bên phải bắt đầu từ x ≈ 13 sẽ che mất xe
    camera: { position: [10.5, 17, 40], target: [3.5, 0.5, 17] },
    cameraPortrait: { position: [9.5, 19, 42], target: [4, 0.5, 16] },
    riders: [{ at: { u: 3.2, v: -1.5 }, safe: false, label: "Tài xế không thấy bạn!" }],
  },
  {
    zones: ["LEFT"],
    camera: { position: [-13, 8, 13], target: [0, 0.5, 18] },
    cameraPortrait: { position: [-9, 12, 38], target: [0, 0.5, 17] },
    riders: [{ at: { u: -1.9, v: -6.5 }, safe: false, label: "Gương trái không thấy!" }],
  },
  {
    zones: ["REAR"],
    camera: { position: [5, 8, 45], target: [1.75, 0.5, 30] },
    cameraPortrait: { position: [5, 11, 50], target: [1.75, 0.5, 31] },
    riders: [{ at: { u: 0, v: -18 }, safe: false, label: "Thùng xe che kín!" }],
  },
  {
    zones: [],
    scene: "turn",
    // Xe chỉ rẽ khi đèn xanh (đèn đỏ là cấm đi – Luật 36/2024/QH15, Điều 11)
    light: "green",
    camera: { position: [22, 38, 36], target: [7, 0, 16] },
    cameraPortrait: { position: [13, 58, 44], target: [6, 0, 22] },
    riders: [{ at: { u: 3.5, v: -21 }, safe: true, label: "Chờ ở đây – an toàn" }],
  },
  {
    zones: "all",
    camera: { position: [2.4, 46, 24.5], target: [2.4, 0, 22.5] },
    cameraPortrait: { position: [2.4, 66, 25], target: [2.4, 0, 23] },
    riders: [{ at: { u: 3.5, v: -21 }, safe: true, label: "Tài xế thấy bạn trong gương" }],
  },
];

// ---------------------------------------------------------------------------
// Xe thân liền: camera và vị trí các bạn suy ra từ kích thước xe + hình vùng mù
// ---------------------------------------------------------------------------
type V3 = [number, number, number];
const add = (a: V3, b: V3, s = 1): V3 => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

const REAR_LABEL: Record<Exclude<BigVehicleId, "container">, string> = {
  "xe-tai": "Thùng xe che kín!",
  "xe-tron-be-tong": "Thùng trộn che kín!",
  "xe-bon-xang-dau": "Bồn chứa che kín!",
  "xe-buyt": "Tài xế không thấy bạn!",
  "xe-giuong-nam": "Tài xế không thấy bạn!",
};

function specialStep(id: Exclude<BigVehicleId, "container">): StoryStep {
  const v = BIG_VEHICLES[id];
  const hw = v.width / 2;
  const L = v.length;
  const right = zoneBounds(v, "RIGHT");
  switch (id) {
    case "xe-tai":
      return {
        zones: ["REAR"],
        scene: "reverse-gate",
        camera: { position: [39.5, 16, 1], target: [30.8, 0.5, -9.5] },
        cameraPortrait: { position: [40, 24, 6], target: [30.8, 0, -9] },
        riders: [
          { at: { x: 30.2, y: 11.9 }, heading: -Math.PI / 2, kind: "walk", safe: false, label: "Tài xế không thấy bạn!" },
          { at: { x: 34.2, y: 8.6 }, heading: Math.PI, kind: "walk", safe: true, label: "Đứng ở chỗ tài xế thấy bạn" },
        ],
      };
    case "xe-tron-be-tong":
      return {
        zones: ["FRONT"],
        scene: "move-off",
        camera: { position: [-7, 5.5, Z0 - 8], target: [1.9, 1.2, Z0 - 0.5] },
        cameraPortrait: { position: [-5, 9, Z0 - 11], target: [2, 0.8, Z0 - 0.5] },
        riders: [{ at: { u: 0.15, v: 2.2 }, safe: false, label: "Tài xế không thấy bạn!" }],
      };
    case "xe-bon-xang-dau":
      return {
        zones: "all",
        camera: { position: [-6, 15, Z0 + L + 21], target: [4.5, 0.5, Z0 + L + 1.5] },
        cameraPortrait: { position: [-4, 24, Z0 + L + 27], target: [4, 0, Z0 + L + 3] },
        riders: [
          { at: { u: hw + 1.5, v: right.vMax - 1.6 }, safe: false, label: "Đi sát xe bồn – nguy hiểm!" },
          { at: { u: hw + 2.25, v: -L - 9.5 }, safe: true, label: "Giữ khoảng cách – an toàn" },
        ],
      };
    case "xe-buyt":
      return {
        zones: ["FRONT", "REAR"],
        scene: "bus-stop",
        // Nhìn từ phía Tây Bắc xuống: thấy bạn đang băng qua đầu xe, xe buýt che tầm nhìn của ô tô phía sau
        camera: { position: [-7, 15, 17], target: [5, 0.5, 33] },
        // Màn dọc: nhìn dọc con đường từ phía Bắc – bạn, xe buýt, ô tô xếp từ dưới lên, nằm trên khung chữ
        cameraPortrait: { position: [4.5, 27, 17], target: [6.2, 0, 32] },
        riders: [
          { at: BUS_STOP_KID, heading: Math.PI, kind: "walk", safe: false, label: "Băng qua đầu xe – nguy hiểm!", hiddenFrom: "others" },
          { at: { x: 8.8, y: -31.4 }, heading: Math.PI, kind: "walk", safe: true, label: "Chờ xe đi rồi mới qua đường" },
        ],
      };
    case "xe-giuong-nam":
      return {
        zones: ["RIGHT"],
        scene: "turn",
        light: "green",
        camera: { position: [22, 38, 36], target: [7, 0, 16] },
        cameraPortrait: { position: [13, 58, 44], target: [6, 0, 22] },
        riders: [{ at: { u: hw + 2.25, v: -L - 4.5 }, safe: true, label: "Chờ ở đây – an toàn" }],
      };
  }
}

function rigidSteps(id: Exclude<BigVehicleId, "container">): StoryStep[] {
  const v = BIG_VEHICLES[id];
  const hw = v.width / 2;
  const L = v.length;
  // Xe ngắn thì camera lại gần hơn (xe container: 1)
  const s = 0.55 + 0.45 * Math.min(1, L / 16);
  const front = zoneBounds(v, "FRONT");
  const right = zoneBounds(v, "RIGHT");
  const left = zoneBounds(v, "LEFT");
  const rear = zoneBounds(v, "REAR");

  const rightV = right.vMax - 1.6;
  const leftV = (left.vMax + left.vMin) / 2;
  const frontRider: StoryRider =
    front.vMax >= 2
      ? { at: { u: 0.15, v: Math.min(front.vMax * 0.5, front.vMax - 0.4) }, safe: false, label: "Tài xế không thấy bạn!" }
      : // Vùng trước ngắn: bạn nhỏ đang cúi nhặt đồ sát đầu xe
        { at: { u: 0.35, v: front.vMax * 0.55 }, heading: Math.PI, kind: "crouch", safe: false, label: "Tài xế khó thấy bạn!" };

  const tIntro: V3 = [1.75, 1.5, Z0 + L / 2 - 1.5];
  const tFront: V3 = [1.75, 0.6, Z0 + 0.5];
  const tRight: V3 = [hw + 2.25, 0.5, Z0 - rightV];
  const tLeft: V3 = [0, 0.5, Z0 - leftV];
  const tRear: V3 = [1.75, 0.5, Z0 + L + 2.5];
  const extent = front.vMax + L + (rear.vMax - rear.vMin);
  const center = Z0 + (L + (rear.vMax - rear.vMin) - front.vMax) / 2;
  const h = Math.max(26, (46 * extent) / 26.4);

  return [
    {
      zones: [],
      camera: { position: add(tIntro, [-14.75, 9.5, -14], s), target: tIntro },
      cameraPortrait: { position: add([2, 0, tIntro[2] + 1], [15, 22, 29], s), target: [2, 0, tIntro[2] + 1] },
    },
    {
      zones: ["FRONT"],
      camera: { position: add(tFront, [-6.75, 5.9, -10], 0.9), target: tFront },
      cameraPortrait: { position: add([1.75, 0.5, Z0 + 1.5], [5.25, 9.5, -16], 0.9), target: [1.75, 0.5, Z0 + 1.5] },
      riders: [frontRider],
    },
    {
      zones: ["RIGHT"],
      camera: { position: [10.5, 6 + 11 * s, tRight[2] + 23 * s], target: tRight },
      cameraPortrait: { position: [9.5, 7 + 12 * s, tRight[2] + 26 * s], target: [tRight[0] + 0.5, 0.5, tRight[2] - 1] },
      riders: [{ at: { u: hw + 1.5, v: rightV }, safe: false, label: "Tài xế không thấy bạn!" }],
    },
    {
      zones: ["LEFT"],
      camera: { position: add(tLeft, [-13, 7.5, -5], s), target: tLeft },
      cameraPortrait: { position: add(tLeft, [-9, 11.5, 21], s), target: [0, 0.5, tLeft[2] - 1] },
      riders: [{ at: { u: -hw - 0.7, v: leftV }, safe: false, label: "Gương trái không thấy!" }],
    },
    {
      zones: ["REAR"],
      camera: { position: add(tRear, [3.25, 7.5, 15], s), target: tRear },
      cameraPortrait: { position: add([1.75, 0.5, tRear[2] + 1], [3.25, 10.5, 19], s), target: [1.75, 0.5, tRear[2] + 1] },
      riders: [{ at: { u: 0, v: -L - (rear.vMax - rear.vMin) * 0.45 }, safe: false, label: REAR_LABEL[id] }],
    },
    specialStep(id),
    {
      zones: "all",
      camera: { position: [2.4, h, center + 2], target: [2.4, 0, center] },
      // Màn dọc: khung chữ che nửa dưới – lùi camera cao hơn để cả xe và 4 vùng mù nằm gọn nửa trên
      cameraPortrait: { position: [2.4, h * 1.75, center + 2.5], target: [2.4, 0, center] },
      riders: [{ at: { u: hw + 2.25, v: -L - 5 }, safe: true, label: "Tài xế thấy bạn trong gương" }],
    },
  ];
}

const CACHE = new Map<BigVehicleId, StoryStep[]>();

export function storySteps(id: BigVehicleId): StoryStep[] {
  let steps = CACHE.get(id);
  if (!steps) {
    steps = id === "container" ? CONTAINER_STEPS : rigidSteps(id);
    CACHE.set(id, steps);
  }
  return steps;
}
