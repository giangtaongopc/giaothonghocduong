// Các tình huống ĐỘNG của màn "Góc nhìn đa tình huống" – chế độ "Ít xe": chỉ những người đi đường thuộc tình huống.
// Chỗ dừng của người đi đường đặt theo đúng phép tính tầm nhìn từ ghế lái (drive/driverView.ts) – test
// (scripts/check_goc_nhin.ts) kiểm tra: lúc đứng chờ, người "khuất" thật sự không thể thấy; bấm đi sớm thì va chạm,
// chờ người đi đường đi qua rồi mới đi thì an toàn.
// Toạ độ: x hướng Đông, y hướng Bắc, tâm ngã tư (0, 0) – cùng thế giới World.tsx / logic/world.ts.
// Tốc độ, thời gian đèn là thông số trò chơi để tình huống dễ quan sát, không phải số liệu quy định.

import type { LawKey } from "@/content/law36";
import { NORTH } from "../../logic/geometry";
import { arc, straight, TRUCK } from "../../logic/truck";
import { NB_TURN_FROM_Y, NB_WAIT, NORTHBOUND, STOP_LINE } from "../../logic/world";
import type { Scenario } from "./sim";

/** Thêm phần chữ cho từng tình huống (lời nhắc, căn cứ, bài học). */
export interface ScenarioInfo extends Scenario {
  /** Tiêu đề ngắn trên thanh tiến độ. */
  short: string;
  /** Mô tả 1–2 câu trên thẻ ở danh sách chọn tình huống. */
  blurb: string;
  /** Chữ trên nút "đi". */
  goLabel: string;
  /** Có nút "Xuống xe kiểm tra phía sau" (khi lùi – Luật 36 Điều 16 khoản 1: quan sát phía sau). */
  checkBehind: boolean;
  /** Vì sao từng người đi đường bị khuất (hiện khi xem lại). */
  why: Record<string, string>;
  /** Đoạn trích Luật 36/2024/QH15 làm căn cứ (nguyên văn ở content/law36.ts). */
  laws: readonly LawKey[];
  /** Câu khuyên kỹ năng an toàn (không phải câu chữ của luật). */
  advice: string;
  takeaway: string;
}

const WAIT_FRONT = { x: NORTHBOUND.carLaneX, y: NB_WAIT.bigFrontY, theta: NORTH };
/** Tâm xe máy / xe đạp dừng chờ ngay trước vạch dừng (vạch dày 0,45 m cách tâm ngã tư 11 m). */
const STOP_Y = -STOP_LINE - 0.225 - 1.0;

/** Quãng đường dọc đường gấp khúc tới điểm thứ k. */
function sAt(pts: readonly { x: number; y: number }[], k: number): number {
  let s = 0;
  for (let i = 1; i <= k; i++) s += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return s;
}

// --- Tình huống 1: rẽ phải ở ngã tư, xe đạp dừng sát góc trước bên phải -------------------------------------------
// Bạn đi xe đạp dừng chờ đèn chéo phía trước bên phải, cách cản trước ~1,5 m: theo phép tính (quét mịn 0,1 m), dải này
// nằm thấp dưới mép kính, khuất sau táp-lô và cột kính phải, cả 3 gương đều không với tới. Lúc chạy lên từ phía sau thì
// bạn hiện trong gương – dừng lại là biến mất.
const BIKE_HIDE = { x: 3.8, y: WAIT_FRONT.y + 1.55 };
const BIKE_PATH = [
  { x: NORTHBOUND.bikeLaneX, y: -46 },
  { x: NORTHBOUND.bikeLaneX - 0.3, y: -27 },
  { x: BIKE_HIDE.x, y: WAIT_FRONT.y - 4.5 },
  BIKE_HIDE,
  { x: BIKE_HIDE.x, y: 40 },
];
const MOTO_STOP = { x: 4.6, y: WAIT_FRONT.y - 6.2 };
const MOTO_PATH = [{ x: NORTHBOUND.bikeLaneX, y: -66 }, { x: MOTO_STOP.x, y: -34 }, MOTO_STOP, { x: MOTO_STOP.x, y: 40 }];

export const RE_PHAI: ScenarioInfo = {
  id: "re-phai-xe-dap",
  title: "Rẽ phải ở ngã tư – xe đạp sát bên phải",
  short: "Rẽ phải",
  blurb: "Xe tải chờ đèn đỏ để rẽ phải. Bạn đi xe đạp chạy lên sát bên phải rồi dừng – vừa thấy trong gương, giờ ở đâu?",
  prompt:
    "Xe tải của bạn đang chờ đèn đỏ, bật xi nhan phải. Theo dõi kính chắn gió và cả 3 gương, chạm vào người đi đường bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.",
  goLabel: "Cho xe rẽ phải",
  signal: "right",
  light: { red: 20, green: 15, yellow: 3, offset: 8 },
  requireGreen: true,
  watchMax: 60,
  checkBehind: false,
  actors: [
    {
      id: "xe-dap",
      kind: "xe-dap",
      label: "Bạn đi xe đạp",
      color: "#21A0C9",
      helmet: "#FFC20E",
      path: BIKE_PATH,
      v0: 4,
      stopS: sAt(BIKE_PATH, 3),
      react: 1.2,
    },
    {
      id: "xe-may",
      kind: "xe-may",
      label: "Xe máy phía sau",
      color: "#E5383B",
      helmet: "#FFFFFF",
      path: MOTO_PATH,
      v0: 7,
      t0: 2,
      stopS: sAt(MOTO_PATH, 2),
      react: 0.8,
    },
  ],
  move: {
    kind: "turn-right",
    front: WAIT_FRONT,
    path: [straight(NB_TURN_FROM_Y - WAIT_FRONT.y), arc("right", 14.75, 90), straight(10)],
    length: NB_TURN_FROM_Y - WAIT_FRONT.y + (14.75 * Math.PI) / 2 + 10,
    vmax: 3.2,
    accel: 1.0,
  },
  why: {
    "xe-dap":
      "Bạn đi xe đạp dừng chéo ngay trước góc phải đầu xe: thấp dưới mép kính, táp-lô và cột kính phải che, gương không với tới. Lúc chạy lên thì hiện trong gương – dừng lại là biến mất.",
    "xe-may": "Xe máy dừng sau, lệch phải: thấy được trong gương phải.",
  },
  laws: ["D15_K2", "D15_K3"],
  advice: "Đi xe đạp, xe máy: đừng dừng sát bên phải xe lớn đang bật xi nhan phải – dừng lùi lại phía sau, nơi bạn thấy được gương của tài xế.",
  takeaway: "Người đi đường hiện trong gương lúc chạy lên, rồi “biến mất” khi dừng chéo ngay trước góc phải đầu xe. Rẽ phải phải chờ họ đi qua hết.",
};

// --- Tình huống 2: lùi xe sát lề, em nhỏ ra nhặt đồ sau đuôi xe ------------------------------------------------------
const REV_FRONT = { x: NORTHBOUND.bikeLaneX, y: -40, theta: NORTH };
const REAR_Y = REV_FRONT.y - TRUCK.length;
const KID_PATH = [
  { x: 9.6, y: REAR_Y - 2.6 },
  { x: REV_FRONT.x + 0.2, y: REAR_Y - 2.6 },
  { x: 9.6, y: REAR_Y - 3.3 },
];
const MOTO2_PATH = [
  { x: NORTHBOUND.carLaneX, y: -82 },
  { x: NORTHBOUND.carLaneX, y: 40 },
];

export const LUI_XE: ScenarioInfo = {
  id: "lui-xe-em-nho",
  title: "Lùi xe sát lề – em nhỏ sau đuôi xe",
  short: "Lùi xe",
  blurb: "Xe tải đỗ sát lề cần lùi 9 m. Em nhỏ chạy ra nhặt đồ ngay sau đuôi xe – chỗ không gương nào thấy.",
  prompt:
    "Xe tải của bạn đỗ sát lề, cần lùi lại khoảng 9 m. Theo dõi gương, chạm vào người đi đường bạn thấy. Bạn có thể xuống xe kiểm tra phía sau trước khi lùi.",
  goLabel: "Bắt đầu lùi",
  signal: "reverse",
  light: { red: 20, green: 15, yellow: 3, offset: 30 },
  requireGreen: false,
  watchMax: 45,
  checkBehind: true,
  actors: [
    {
      id: "em-nho",
      kind: "di-bo",
      label: "Em nhỏ đi bộ",
      color: "#F28C28",
      helmet: "#2B3140",
      path: KID_PATH,
      v0: 1.1,
      t0: 1.5,
      dwell: { s: sAt(KID_PATH, 1), sec: 5 },
    },
    {
      id: "xe-may",
      kind: "xe-may",
      label: "Xe máy chạy qua",
      color: "#2BA84A",
      helmet: "#FFC20E",
      path: MOTO2_PATH,
      v0: 8,
      stopS: STOP_Y + 82,
      react: 0.8,
    },
  ],
  move: { kind: "reverse", front: REV_FRONT, length: 9, vmax: 1.3, accel: 0.6 },
  why: {
    "em-nho": "Em nhỏ cúi nhặt đồ ngay sau đuôi thùng: thân xe che kín, không gương nào thấy. Em thấp nên càng khuất.",
    "xe-may": "Xe máy chạy ở làn bên trái: thấy được trong gương trái rồi qua kính chắn gió, sau đó dừng chờ đèn đỏ ở ngã tư phía trước.",
  },
  laws: ["D16_K1", "D16_K2"],
  advice: "Thấy xe lớn đang lùi (đèn lùi, còi báo lùi): tránh xa phía sau đuôi xe – tài xế không thể thấy em ở đó.",
  takeaway: "Ngay sau đuôi xe là chỗ không gương nào thấy – trước khi lùi phải xuống xe kiểm tra hoặc nhờ người hướng dẫn.",
};

export const SCENARIOS_IT_XE: readonly ScenarioInfo[] = [RE_PHAI, LUI_XE];
