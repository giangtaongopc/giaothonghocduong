// Kịch bản câu chuyện 3D "Điểm mù là gì?" cho từng loại xe: mỗi bước có camera (màn ngang / màn dọc), vùng mù
// được bật, các bạn học sinh minh hoạ và tình huống chuyển động. Dữ liệu thuần (không three.js) để test được:
// bạn nào gắn nhãn "không thấy" phải nằm TRONG vùng mù tương ứng, bạn "an toàn" phải nằm ngoài mọi vùng.
//
// 7 bước cho mọi xe: giới thiệu · phía trước · bên phải · bên trái · phía sau · tình huống đặc trưng · tổng kết.

import { BIG_VEHICLES, frontHiddenDistance, zoneBounds, type BigVehicle, type BigVehicleId } from "@/game/logic/bigVehicles";
import type { ZoneId } from "@/game/logic/blindZone";
import { NORTH, pointInPolygon, type Pose } from "@/game/logic/geometry";
import { BIKE_LENGTH, NB_WAIT, NORTHBOUND } from "@/game/logic/world";
import { RIDER_TOP } from "@/game/drive/rider";
import type { CameraPose } from "@/game/components/CameraRig";
import type { LightState } from "@/game/components/World";

export type SceneKind = "static" | "turn" | "reverse-gate" | "move-off" | "bus-stop";

export interface StoryRider {
  /** Theo khung xe ở tư thế gốc của bước (u sang phải, v về phía trước tính từ cản trước) hoặc toạ độ thế giới. */
  at: { u: number; v: number } | { x: number; y: number };
  /** Hướng mặt (rad, Bắc = π/2). Mặc định cùng hướng xe. */
  heading?: number;
  /** Xe đạp điện (mặc định) hoặc đi bộ. */
  kind?: "bike" | "walk";
  safe: boolean;
  label: string;
  /**
   * Ai không thấy bạn: tài xế xe lớn (mặc định – test kiểm tra bạn nằm trong vùng mù) hay xe khác phía sau
   * (xe buýt đang dừng che khuất – không kiểm tra theo vùng mù).
   */
  hiddenFrom?: "driver" | "others";
  /**
   * Chỉ LỘ MỘT PHẦN (đỉnh mũ) trước mũi xe: phép dò tia xếp vào chỗ thấy được (tiêu chí mặc định – thấy đỉnh đầu), nhưng
   * hình rất nhỏ ở mép kính nên "khó thấy" – không nằm trong vùng mù tô đỏ.
   */
  partial?: boolean;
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

/**
 * Tư thế gốc: xe lớn ở làn ô tô hướng Bắc, dừng chờ đèn PHÍA SAU chỗ xe đạp điện dừng ở vạch dừng, cách đủ xa để tài
 * xế nhìn thấy xe đạp điện – vạch dừng dành cho xe nhỏ dừng trước, xe lớn không dừng sát vạch (world.ts NB_WAIT).
 */
export const STORY_FRONT: Pose = { x: NORTHBOUND.carLaneX, y: NB_WAIT.bigFrontY, theta: NORTH };
/** Mũi xe ở đâu trong cảnh three.js (z = −y). */
const Z0 = -STORY_FRONT.y;

/** Bạn đi xe đạp điện dừng chờ đèn ở vạch dừng, phía trước mũi xe lớn (khung cản trước ở tư thế gốc). */
export const FRONT_BIKE = { u: 0.2, v: NB_WAIT.bikeY - STORY_FRONT.y };
/** Bạn đi xe đạp điện chen vào khoảng trống ngay sát mũi xe lớn – đuôi xe đạp điện cách cản trước 0,6 m. */
export const SQUEEZED_BIKE = { u: 0.2, v: 1.5 };

/** Đỉnh mũ bảo hiểm của bạn ngồi trên xe đạp điện (m) – đúng hình đang vẽ và bảng thông số vùng mù (drive/rider.ts). */
export const BIKE_HELMET_TOP = RIDER_TOP;
/** Ngang mặt bạn ngồi trên xe (m): tia nhìn của tài xế cao hơn mức này thì chỉ thấy được đỉnh mũ bảo hiểm. */
export const BIKE_FACE = 1.5;
/** Người lái ngồi lùi sau tâm xe đạp điện khoảng 0,12 m (mô hình Scooter). */
const RIDER_BACK = 0.12;

export type FrontView = "hidden" | "helmet" | "seen";

/**
 * Tài xế thấy bạn ngồi trên xe đạp điện dừng trước mũi xe (tâm xe đạp điện cách cản trước `ahead` m) tới đâu:
 *  - "hidden": nằm trong vùng mù phía trước TÔ ĐỎ (phép dò tia – cả vùng mắt tài xế, đúng sơ đồ);
 *  - "helmet": ngoài vùng đỏ nhưng phép tính tam giác đồng dạng của phần "Thử tính" (từ tâm mắt) cho thấy mặt bạn khuất
 *    dưới mép kính → tài xế chỉ có thể thấy đỉnh mũ: khó thấy;
 *  - "seen": tài xế thấy đầu bạn.
 */
export function frontBikeView(v: BigVehicle, ahead: number): FrontView {
  const head = ahead - RIDER_BACK;
  if (insideZone(v, "FRONT", { u: 0.2, v: ahead })) return "hidden";
  if (frontHiddenDistance(v, BIKE_FACE) >= head || frontHiddenDistance(v, BIKE_HELMET_TOP) >= head) return "helmet";
  return "seen";
}

function insideZone(v: BigVehicle, zone: ZoneId, p: { u: number; v: number }): boolean {
  return v.zones.some((z) => z.zone === zone && pointInPolygon(p, z.polygon)) && !v.holes.some((h) => pointInPolygon(p, h.polygon));
}

/**
 * Chỗ đặt một bạn đi xe đạp điện (dài BIKE_LENGTH, rộng 0,7 m, đi dọc theo xe) nằm TRỌN trong vùng mù `zone`, gần chỗ
 * mong muốn nhất. Vùng mù sinh từ phép dò tia nên hình dạng khác nhau theo xe – không đặt cứng toạ độ.
 */
export function zoneSpot(v: BigVehicle, zone: ZoneId, prefer: { u: number; v: number }): { u: number; v: number } {
  const fits = (p: { u: number; v: number }) =>
    [p, ...[-1, 1].flatMap((a) => [-1, 1].map((b) => ({ u: p.u + a * 0.35, v: p.v + (b * BIKE_LENGTH) / 2 })))].every((q) => insideZone(v, zone, q));
  for (let r = 0; r <= 10; r += 0.25) {
    const n = Math.max(1, Math.ceil((2 * Math.PI * r) / 0.25));
    for (let k = 0; k < n; k++) {
      const a = (2 * Math.PI * k) / n;
      const p = { u: Math.round((prefer.u + r * Math.cos(a)) * 100) / 100, v: Math.round((prefer.v + r * Math.sin(a)) * 100) / 100 };
      if (fits(p)) return p;
    }
  }
  return prefer;
}

const FRONT_LABEL: Record<FrontView, string> = {
  hidden: "Tài xế không thấy bạn!",
  helmet: "Tài xế khó thấy bạn!",
  seen: "Tài xế thấy bạn",
};

function bikeRider(v: BigVehicle, at: { u: number; v: number }): StoryRider {
  const view = frontBikeView(v, at.v);
  return { at, safe: view === "seen", label: FRONT_LABEL[view], ...(view === "helmet" ? { partial: true } : {}) };
}

/**
 * Bước "Vùng mù phía trước": bạn dừng ở vạch – xe lớn dừng cách xa nên tài xế thấy bạn. Xe cabin cao có thêm một bạn
 * chen vào sát mũi xe, nằm trong vùng mù; xe cabin thấp thì tài xế vẫn thấy bạn đó nên không vẽ.
 */
function frontRiders(id: BigVehicleId): StoryRider[] {
  const v = BIG_VEHICLES[id];
  const riders = [bikeRider(v, FRONT_BIKE)];
  if (frontBikeView(v, SQUEEZED_BIKE.v) !== "seen") riders.push(bikeRider(v, SQUEEZED_BIKE));
  return riders;
}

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

/**
 * Xe trộn bê tông lăn bánh khi đèn xanh: chờ đèn đỏ `red` giây, nhích lên `distance` mét, đứng `hold` giây rồi lặp.
 * Nhích lên tới sát đuôi xe đạp điện đang chen sát mũi xe (khoảng hở lúc chờ 0,6 m) – suýt chạm.
 */
export const MOVE_OFF = { red: 1.8, distance: 0.5, hold: 1.8 };

/** Tư thế xe (khung cản trước) mà toạ độ (u, v) của các bạn trong một bước bám theo. */
export function stepBasePose(step: StoryStep): Pose {
  if (step.scene === "reverse-gate") return GATE_FRONT;
  if (step.scene === "bus-stop") return BUS_STOP_FRONT;
  return STORY_FRONT;
}

/** Camera bước xe rẽ phải (container, giường nằm): nhìn xuống góc cua và chỗ bạn chờ phía sau xe – dời theo mũi xe. */
const TURN_CAMERAS: Pick<StoryStep, "camera" | "cameraPortrait"> = {
  camera: { position: [22, 38, Z0 + 22.375], target: [7, 0, Z0 + 2.375] },
  cameraPortrait: { position: [13, 58, Z0 + 30.375], target: [6, 0, Z0 + 8.375] },
};

// ---------------------------------------------------------------------------
// Xe container – camera đã căn tránh dãy nhà, tính theo mũi xe (Z0)
// ---------------------------------------------------------------------------
const CONTAINER_STEPS: StoryStep[] = [
  {
    zones: [],
    camera: { position: [-13, 11, Z0 - 7.5], target: [1.75, 1.5, Z0 + 6.5] },
    cameraPortrait: { position: [17, 22, Z0 + 36.5], target: [2, 0, Z0 + 7.5] },
  },
  {
    zones: ["FRONT"],
    camera: { position: [-5, 6.5, Z0 - 9.5], target: [1.75, 0.6, Z0 + 0.5] },
    cameraPortrait: { position: [7, 10, Z0 - 14.5], target: [1.75, 0.5, Z0 + 1.5] },
    riders: frontRiders("container"),
  },
  {
    zones: ["RIGHT"],
    // Camera phải nằm trên vỉa hè (x < 13), dãy nhà bên phải bắt đầu từ x ≈ 13 sẽ che mất xe
    camera: { position: [10.5, 17, Z0 + 28.5], target: [3.5, 0.5, Z0 + 5.5] },
    cameraPortrait: { position: [9.5, 19, Z0 + 30.5], target: [4, 0.5, Z0 + 4.5] },
    riders: [{ at: zoneSpot(BIG_VEHICLES.container, "RIGHT", { u: 3.2, v: -1.5 }), safe: false, label: "Tài xế không thấy bạn!" }],
  },
  {
    zones: ["LEFT"],
    camera: { position: [-13, 8, Z0 + 1.5], target: [0, 0.5, Z0 + 6.5] },
    cameraPortrait: { position: [-9, 12, Z0 + 26.5], target: [0, 0.5, Z0 + 5.5] },
    riders: [{ at: zoneSpot(BIG_VEHICLES.container, "LEFT", { u: -1.9, v: -6.5 }), safe: false, label: "Gương trái không thấy!" }],
  },
  {
    zones: ["REAR"],
    camera: { position: [5, 8, Z0 + 33.5], target: [1.75, 0.5, Z0 + 18.5] },
    cameraPortrait: { position: [5, 11, Z0 + 38.5], target: [1.75, 0.5, Z0 + 19.5] },
    riders: [{ at: zoneSpot(BIG_VEHICLES.container, "REAR", { u: 0, v: -18 }), safe: false, label: "Thùng xe che kín!" }],
  },
  {
    zones: [],
    scene: "turn",
    // Xe chỉ rẽ khi đèn xanh (đèn đỏ là cấm đi – Luật 36/2024/QH15, Điều 11). Khúc cua cố định ở góc ngã tư.
    light: "green",
    ...TURN_CAMERAS,
    riders: [{ at: { u: 3.5, v: -21 }, safe: true, label: "Chờ ở đây – an toàn" }],
  },
  {
    zones: "all",
    camera: { position: [2.4, 46, Z0 + 13], target: [2.4, 0, Z0 + 11] },
    cameraPortrait: { position: [2.4, 66, Z0 + 13.5], target: [2.4, 0, Z0 + 11.5] },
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
          // sau đuôi xe CẢ KHI xe đã lùi hết GATE_REVERSE (đuôi xe không đè lên bạn)
          { at: { x: 30.2, y: GATE_FRONT.y + L + GATE_REVERSE + 1.2 }, heading: -Math.PI / 2, kind: "walk", safe: false, label: "Tài xế không thấy bạn!" },
          // cạnh cabin phía ghế lái, cách xa: tài xế nhìn thẳng qua kính cửa thấy bạn suốt lúc lùi (phép dò tia)
          { at: { x: 35.6, y: 4.2 }, heading: Math.PI, kind: "walk", safe: true, label: "Đứng ở chỗ tài xế thấy bạn" },
        ],
      };
    case "xe-tron-be-tong":
      // Bạn chen vào sát mũi xe như bước "phía trước"; đèn xanh, xe trộn bê tông nhích lên sát đuôi xe bạn
      return {
        zones: ["FRONT"],
        scene: "move-off",
        camera: { position: [-7, 5.5, Z0 - 8], target: [1.9, 1.2, Z0 - 0.5] },
        cameraPortrait: { position: [-5, 9, Z0 - 11], target: [2, 0.8, Z0 - 0.5] },
        riders: [bikeRider(BIG_VEHICLES[id], SQUEEZED_BIKE)],
      };
    case "xe-bon-xang-dau":
      return {
        zones: "all",
        camera: { position: [-6, 15, Z0 + L + 21], target: [4.5, 0.5, Z0 + L + 1.5] },
        cameraPortrait: { position: [-4, 24, Z0 + L + 27], target: [4, 0, Z0 + L + 3] },
        riders: [
          { at: zoneSpot(v, "RIGHT", { u: hw + 1.5, v: right.vMax - 1.6 }), safe: false, label: "Đi sát xe bồn – nguy hiểm!" },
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
        ...TURN_CAMERAS,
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
      riders: frontRiders(id),
    },
    {
      zones: ["RIGHT"],
      camera: { position: [10.5, 6 + 11 * s, tRight[2] + 23 * s], target: tRight },
      cameraPortrait: { position: [9.5, 7 + 12 * s, tRight[2] + 26 * s], target: [tRight[0] + 0.5, 0.5, tRight[2] - 1] },
      riders: [{ at: zoneSpot(v, "RIGHT", { u: hw + 1.5, v: rightV }), safe: false, label: "Tài xế không thấy bạn!" }],
    },
    {
      zones: ["LEFT"],
      camera: { position: add(tLeft, [-13, 7.5, -5], s), target: tLeft },
      cameraPortrait: { position: add(tLeft, [-9, 11.5, 21], s), target: [0, 0.5, tLeft[2] - 1] },
      riders: [{ at: zoneSpot(v, "LEFT", { u: -hw - 0.7, v: leftV }), safe: false, label: "Gương trái không thấy!" }],
    },
    {
      zones: ["REAR"],
      camera: { position: add(tRear, [3.25, 7.5, 15], s), target: tRear },
      cameraPortrait: { position: add([1.75, 0.5, tRear[2] + 1], [3.25, 10.5, 19], s), target: [1.75, 0.5, tRear[2] + 1] },
      riders: [{ at: zoneSpot(v, "REAR", { u: 0, v: -L - 3 }), safe: false, label: REAR_LABEL[id] }],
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
