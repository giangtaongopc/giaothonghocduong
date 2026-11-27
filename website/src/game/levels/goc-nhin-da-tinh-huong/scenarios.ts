// Các tình huống ĐỘNG của màn "Góc nhìn đa tình huống" – chế độ "Ít xe": chỉ những người đi đường thuộc tình huống.
// Chỗ dừng của người đi đường đặt theo đúng phép tính tầm nhìn từ ghế lái (drive/driverView.ts) – test
// (scripts/check_goc_nhin.ts) kiểm tra: lúc đứng chờ, người "khuất" thật sự không thể thấy; bấm đi sớm thì va chạm,
// chờ người đi đường đi qua rồi mới đi thì an toàn.
// Toạ độ: x hướng Đông, y hướng Bắc, tâm ngã tư (0, 0) – cùng thế giới World.tsx / logic/world.ts.
// Tốc độ, thời gian đèn là thông số trò chơi để tình huống dễ quan sát, không phải số liệu quy định.

import type { LawKey } from "@/content/law36";
import { NORTH, WEST } from "../../logic/geometry";
import { HEAVY } from "../../logic/heavy";
import { arc, laneChange, straight } from "../../logic/truck";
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
  /** Vật đứng yên chỉ để vẽ (cọc tiêu công trường…). */
  props?: readonly { kind: "cone"; x: number; y: number }[];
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
  heavy: "xe-tai",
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
    kind: "drive",
    verb: "rẽ",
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
const REAR_Y = REV_FRONT.y - HEAVY["xe-tai"].dims.length;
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
  heavy: "xe-tai",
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
  move: { kind: "reverse", verb: "lùi", front: REV_FRONT, length: 9, vmax: 1.3, accel: 0.6 },
  why: {
    "em-nho": "Em nhỏ cúi nhặt đồ ngay sau đuôi thùng: thân xe che kín, không gương nào thấy. Em thấp nên càng khuất.",
    "xe-may": "Xe máy chạy ở làn bên trái: thấy được trong gương trái rồi qua kính chắn gió, sau đó dừng chờ đèn đỏ ở ngã tư phía trước.",
  },
  laws: ["D16_K1", "D16_K2"],
  advice: "Thấy xe lớn đang lùi (đèn lùi, còi báo lùi): tránh xa phía sau đuôi xe – tài xế không thể thấy em ở đó.",
  takeaway: "Ngay sau đuôi xe là chỗ không gương nào thấy – trước khi lùi phải xuống xe kiểm tra hoặc nhờ người hướng dẫn.",
};

/** Góc rẽ phải ở ngã tư dùng chung (trục sau đầu kéo, bán kính 14,75 m – đã thử không leo lề với container). */
const TURN_RIGHT_PATH = [straight(NB_TURN_FROM_Y - WAIT_FRONT.y), arc("right", 14.75, 90), straight(10)];
const TURN_RIGHT_LEN = NB_TURN_FROM_Y - WAIT_FRONT.y + (14.75 * Math.PI) / 2 + 10;

// --- Tình huống 3: xe buýt rời trạm, bạn học sinh băng qua trước đầu xe ----------------------------------------------
// Bạn vừa xuống xe, vòng lên trước đầu xe buýt để qua đường (thấy rõ qua kính chắn gió), rồi đứng chờ xe chiều ngược lại
// ở giữa làn bên trái – đúng dải bị CỘT KÍNH TRÁI che (quét mịn 0,1 m: dải rộng ~0,8–1 m cách mũi xe 4–5 m). Tài xế
// nhìn gương trái thấy trống → cho xe ra làn là cuốn vào bạn.
const BUS_FRONT = { x: NORTHBOUND.bikeLaneX, y: -40, theta: NORTH };
const BUS_KID_WAIT = { x: BUS_FRONT.x - 3.85, y: BUS_FRONT.y + 4.6 };
const BUS_KID_PATH = [{ x: 7.8, y: BUS_FRONT.y - 5 }, { x: 7.8, y: BUS_KID_WAIT.y }, BUS_KID_WAIT, { x: -9.6, y: BUS_KID_WAIT.y }];
const BUS_MOTO_NB = [
  { x: NORTHBOUND.carLaneX, y: -88 },
  { x: NORTHBOUND.carLaneX, y: 40 },
];
const BUS_MOTO_SB = [
  { x: -NORTHBOUND.carLaneX, y: -4 },
  { x: -NORTHBOUND.carLaneX, y: -90 },
];

export const XE_BUYT: ScenarioInfo = {
  id: "xe-buyt-don-hoc-sinh",
  title: "Xe buýt rời trạm – bạn học sinh băng qua trước đầu xe",
  short: "Xe buýt",
  blurb: "Xe buýt đón trả học sinh xong, chuẩn bị ra làn. Một bạn vòng lên trước đầu xe để qua đường – rồi đứng ở đâu?",
  prompt:
    "Bạn lái xe buýt vừa đón trả học sinh ở trạm, bật xi nhan trái để ra làn. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Tự quyết định lúc nào cho xe ra làn.",
  goLabel: "Cho xe ra làn",
  heavy: "xe-buyt",
  signal: "left",
  light: { red: 20, green: 15, yellow: 3, offset: 4 },
  requireGreen: false,
  watchMax: 50,
  checkBehind: false,
  actors: [
    {
      id: "hoc-sinh",
      kind: "di-bo",
      label: "Bạn học sinh vừa xuống xe",
      color: "#3A7BD5",
      helmet: "#2B3140",
      path: BUS_KID_PATH,
      v0: 1.1,
      t0: 1,
      dwell: { s: sAt(BUS_KID_PATH, 2), sec: 9 },
    },
    {
      id: "xe-may",
      kind: "xe-may",
      label: "Xe máy làn bên trái",
      color: "#2BA84A",
      helmet: "#FFC20E",
      path: BUS_MOTO_NB,
      v0: 8,
      stopS: STOP_Y + 88,
      react: 0.8,
    },
    {
      id: "xe-may-nguoc",
      kind: "xe-may",
      label: "Xe máy chiều ngược lại",
      color: "#E5383B",
      helmet: "#FFFFFF",
      path: BUS_MOTO_SB,
      v0: 7,
      t0: 17,
    },
  ],
  move: { kind: "drive", verb: "ra làn", front: BUS_FRONT, path: [...laneChange("left", 3.5, 14), straight(14)], length: 26, vmax: 3.0, accel: 1.0 },
  why: {
    "hoc-sinh":
      "Bạn đứng chờ xe chiều ngược lại ở giữa làn bên trái, cách mũi xe khoảng 4,5 m – đúng dải bị cột kính trái che. Lúc đi ngang trước đầu xe thì thấy rõ, đứng lại là “biến mất”.",
    "xe-may": "Xe máy chạy ở làn bên trái: thấy trong gương trái rồi qua kính chắn gió.",
    "xe-may-nguoc": "Xe máy chiều ngược lại: thấy qua kính chắn gió.",
  },
  laws: ["D12_K3_I", "D13_K2", "D30_K1_B"],
  advice: "Xuống xe buýt: đợi xe chạy đi hẳn rồi mới qua đường, đi ở chỗ có vạch – không vòng lên trước đầu xe, không đứng chờ giữa làn.",
  takeaway: "Cột kính chắn gió che được cả một bạn học sinh đứng cách mũi xe vài mét. Trước khi cho xe chạy, nghiêng người nhìn quanh cột kính.",
};

// --- Tình huống 4: container vào cua – thân rơ-moóc quét vào phía trong ----------------------------------------------
// Bạn đi xe đạp điện len lên bên phải xe container lúc đèn vừa xanh (thấy được trong gương phải). Đầu kéo rẽ trước, rơ-moóc
// đi sau cắt vào phía trong cua (chênh lệch bánh xe) – khoảng trống bên phải tưởng rộng, hoá ra thân xe quét qua.
const EBIKE_PATH = [
  { x: NORTHBOUND.bikeLaneX + 0.4, y: -95 },
  { x: NORTHBOUND.bikeLaneX + 0.4, y: 40 },
];
const CT_MOTO_STOP = { x: NORTHBOUND.bikeLaneX - 0.3, y: STOP_Y };
const CT_MOTO_PATH = [{ x: NORTHBOUND.bikeLaneX - 0.3, y: -60 }, CT_MOTO_STOP, { x: CT_MOTO_STOP.x, y: 40 }];

export const CONTAINER_VAO_CUA: ScenarioInfo = {
  id: "container-vao-cua",
  title: "Container rẽ phải – thân rơ-moóc quét vào phía trong",
  short: "Container vào cua",
  blurb: "Xe container chờ rẽ phải. Đèn xanh, một bạn đi xe đạp điện len lên bên phải – đầu xe qua rồi, thân xe thì sao?",
  prompt:
    "Xe container của bạn chờ đèn đỏ, bật xi nhan phải. Rơ-moóc dài sẽ cắt vào phía trong cua khi rẽ. Theo dõi kính và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.",
  goLabel: "Cho xe rẽ phải",
  heavy: "container",
  signal: "right",
  light: { red: 20, green: 18, yellow: 3, offset: 6 },
  requireGreen: true,
  watchMax: 60,
  checkBehind: false,
  actors: [
    {
      id: "xe-dap-dien",
      kind: "xe-dap-dien",
      label: "Bạn đi xe đạp điện",
      color: "#8E44AD",
      helmet: "#FFC20E",
      path: EBIKE_PATH,
      v0: 5,
      t0: 4,
    },
    {
      id: "xe-may",
      kind: "xe-may",
      label: "Xe máy chờ đèn phía trước",
      color: "#E5383B",
      helmet: "#FFFFFF",
      path: CT_MOTO_PATH,
      v0: 7,
      stopS: sAt(CT_MOTO_PATH, 1),
      react: 0.8,
    },
  ],
  move: { kind: "drive", verb: "rẽ", front: WAIT_FRONT, path: TURN_RIGHT_PATH, length: TURN_RIGHT_LEN, vmax: 3.0, accel: 0.9 },
  why: {
    "xe-dap-dien":
      "Bạn len lên sát bên phải lúc đèn xanh – thấy được trong gương phải. Nhưng khi đầu kéo đã rẽ, rơ-moóc đi sau cắt vào phía trong cua: khoảng trống bên phải hẹp dần lại.",
    "xe-may": "Xe máy chờ đèn phía trước bên phải: thấy qua kính chắn gió, đèn xanh thì đi thẳng.",
  },
  laws: ["D15_K2", "D12_K3_C"],
  advice:
    "Đi xe đạp, xe máy: không len lên bên phải xe dài đang bật xi nhan rẽ phải – thân xe phía sau sẽ quét vào phía trong cua. Dừng lại phía sau chờ xe rẽ xong.",
  takeaway: "Xe càng dài, thân xe càng cắt sâu vào phía trong cua. Thấy người trong gương phải thì chờ họ đi qua hẳn rồi mới rẽ.",
};

// --- Tình huống 5: xe bồn chuyển làn – xe máy chạy song song bên hông trái -------------------------------------------
// Xe bồn chạy chậm ở làn phải, phía trước đang sửa đường nên phải chuyển sang làn trái. Xe máy chạy tới (thấy trong gương
// trái) rồi chạy song song ngay bên hông trái, ngang giữa bồn – quá xa phía sau để nhìn qua kính, ra ngoài tầm gương
// trái (quét: làn bên trái, cách mũi xe 4,5–6,5 m về phía sau). Xe bồn không chuyển làn thì tự phanh dừng trước đoạn sửa.
const TANK_FRONT = { x: NORTHBOUND.bikeLaneX, y: -80, theta: NORTH };
const TANK_STOP_S = 32;
const TANK_MOTO_PATH = [
  { x: NORTHBOUND.carLaneX, y: -90 },
  { x: NORTHBOUND.carLaneX, y: 40 },
];
const TANK_BIKE_PATH = [
  { x: NORTHBOUND.carLaneX - 0.3, y: -88 },
  { x: NORTHBOUND.carLaneX - 0.3, y: 40 },
];
/** Chuyển làn: hai cung bán kính 12 m lệch ngang 3,5 m rồi đi thẳng 6 m – dừng xa trước vạch dừng. */
const TANK_LC_LEN = 2 * 12 * Math.acos(1 - 3.5 / 24) + 6;

export const XE_BON_CHUYEN_LAN: ScenarioInfo = {
  id: "xe-bon-chuyen-lan",
  title: "Xe bồn chuyển làn – xe máy chạy song song bên trái",
  short: "Chuyển làn",
  blurb: "Phía trước đang sửa đường, xe bồn phải chuyển sang làn trái. Xe máy vừa thấy trong gương trái – giờ đang ở đâu?",
  prompt:
    "Xe bồn của bạn chạy chậm ở làn phải, phía trước đang sửa đường. Bật xi nhan trái, theo dõi gương trái và kính, chạm vào người bạn thấy. Tự quyết định lúc nào chuyển làn – chưa chuyển thì xe tự dừng trước đoạn sửa đường.",
  goLabel: "Chuyển sang làn trái",
  heavy: "xe-bon-xang-dau",
  signal: "left",
  light: { red: 20, green: 15, yellow: 3, offset: 12 },
  requireGreen: false,
  watchMax: 50,
  checkBehind: false,
  actors: [
    {
      id: "xe-dap",
      kind: "xe-dap",
      label: "Bạn đi xe đạp",
      color: "#21A0C9",
      helmet: "#FFC20E",
      path: TANK_BIKE_PATH,
      v0: 4.5,
      stopS: STOP_Y + 88,
      react: 1.2,
    },
    {
      id: "xe-may",
      kind: "xe-may",
      label: "Xe máy chạy song song",
      color: "#E5383B",
      helmet: "#FFFFFF",
      path: TANK_MOTO_PATH,
      v0: 3.2,
      t0: 1,
      alongside: -5.6,
      stopS: STOP_Y + 90,
      react: 0.8,
    },
  ],
  move: {
    kind: "drive",
    verb: "chuyển làn",
    front: TANK_FRONT,
    cruise: { v: 2.2, stopS: TANK_STOP_S },
    path: [...laneChange("left", 3.5, 12), straight(6)],
    length: TANK_LC_LEN,
    vmax: 3.0,
    accel: 0.9,
  },
  why: {
    "xe-may":
      "Xe máy chạy song song ngay bên hông trái, ngang giữa bồn: quá xa phía sau để nhìn qua kính, ra ngoài tầm gương trái. Lúc chạy tới thì hiện trong gương – chạy ngang hông là biến mất.",
    "xe-dap": "Bạn đi xe đạp vượt lên ở làn trái: thấy trong gương trái rồi qua kính chắn gió.",
  },
  laws: ["D13_K2", "D12_K3_B"],
  advice: "Đi xe máy: không chạy song song sát hông xe lớn – vượt qua dứt khoát hoặc lùi lại phía sau, nơi bạn thấy được gương của tài xế.",
  takeaway: "Hai bên hông xe dài có chỗ gương không với tới. Trước khi chuyển làn: xi nhan sớm, nhìn gương nhiều lần, cho xe nhích từ từ.",
  props: [0, 1, 2, 3, 4, 5].map((i) => ({ kind: "cone" as const, x: NORTHBOUND.bikeLaneX - 1.2 + i * 0.25, y: TANK_FRONT.y + TANK_STOP_S + 6 + i * 1.6 })),
};

// --- Tình huống 6: cổng trường giờ tan học – em nhỏ bị cột kính phải che -------------------------------------------
// Xe tải đi hướng Tây (nhánh Đông, cạnh cổng trường) chờ đèn đỏ. Các bạn qua vạch đi bộ phía trước – thấy rõ. Một em
// chạy từ phía cổng trường chéo ra đường đúng theo tia nhìn bị cột kính phải che (khuất suốt quãng chạy), rồi băng qua
// ngay trước mũi xe lúc đèn vừa xanh.
const SCH_FRONT = { x: -NB_WAIT.bigFrontY, y: NORTHBOUND.carLaneX, theta: WEST };
const SCH_KIDS_PATH = [
  { x: 9.2, y: 12 },
  { x: 9.2, y: -12 },
];
const SCH_KID2_PATH = [
  { x: 8.6, y: 13.5 },
  { x: 8.6, y: -12 },
];
const SCH_LATE_PATH = [
  { x: 15.0, y: 12.0 },
  { x: 9.6, y: 11.2 },
  { x: 12.4, y: 8.0 },
  { x: 12.4, y: -9.5 },
];

export const CONG_TRUONG: ScenarioInfo = {
  id: "cong-truong-tan-hoc",
  title: "Cổng trường giờ tan học – em nhỏ chạy ra trước mũi xe",
  short: "Cổng trường",
  blurb: "Giờ tan học, các bạn qua vạch đi bộ trước xe tải. Đèn sắp xanh – còn em nào từ phía cổng trường chạy ra không?",
  prompt:
    "Xe tải của bạn chờ đèn đỏ cạnh cổng trường giờ tan học. Các bạn đang qua vạch đi bộ phía trước. Theo dõi kính, cột kính hai bên và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào đi.",
  goLabel: "Cho xe đi thẳng",
  heavy: "xe-tai",
  signal: "none",
  light: { red: 20, green: 15, yellow: 3, offset: 20 },
  axis: "ew",
  requireGreen: true,
  watchMax: 60,
  checkBehind: false,
  actors: [
    {
      id: "ban-1",
      kind: "di-bo",
      label: "Bạn qua vạch đi bộ",
      color: "#3A7BD5",
      helmet: "#2B3140",
      path: SCH_KIDS_PATH,
      v0: 1.1,
      axis: "ns",
      stopS: 12 - 7.4,
      react: 0.5,
    },
    {
      id: "ban-2",
      kind: "di-bo",
      label: "Bạn đi sau",
      color: "#2BA84A",
      helmet: "#2B3140",
      path: SCH_KID2_PATH,
      v0: 1.0,
      axis: "ns",
      stopS: 13.5 - 7.4,
      react: 1.2,
    },
    {
      id: "em-nho",
      kind: "di-bo",
      label: "Em nhỏ chạy từ phía cổng trường",
      color: "#F28C28",
      helmet: "#2B3140",
      path: SCH_LATE_PATH,
      v0: 1.9,
      t0: 13,
    },
  ],
  move: { kind: "drive", verb: "đi", front: SCH_FRONT, path: [straight(36)], length: 36, vmax: 3.5, accel: 1.0 },
  why: {
    "em-nho":
      "Em chạy chéo ra đường đúng theo tia nhìn bị cột kính phải che – suốt quãng chạy, cột kính che kín em. Tới mép đường em băng thẳng qua, ngay trước mũi xe.",
    "ban-1": "Bạn qua vạch đi bộ phía trước: thấy rõ qua kính chắn gió.",
    "ban-2": "Bạn đi sau: thấy rõ qua kính chắn gió.",
  },
  laws: ["D12_K3_E", "D12_K3_A", "D11_K4_C"],
  advice: "Đi bộ: chỉ qua đường ở vạch kẻ, không chạy băng ra trước mũi xe lớn – nếu bạn không thấy mắt tài xế, tài xế cũng không thấy bạn.",
  takeaway:
    "Cột kính chắn gió có thể che kín một em nhỏ đang chạy về phía xe. Gần trường học: đèn xanh rồi vẫn nhìn lại hai bên, nghiêng người nhìn quanh cột kính rồi mới đi.",
};

// --- Tình huống 7: khởi hành sau đèn đỏ – người đi bộ sát mũi xe -------------------------------------------------------
// Xe trộn bê tông có vùng khuất phía trước dài nhất (~3,5 m). Em nhỏ băng ngang ngay trước mũi xe lúc đèn đỏ (thấy được
// lúc còn ở bên phải), đánh rơi đồ và cúi nhặt ngay trước cản xe đúng lúc đèn chuyển xanh.
const MIX_KID_Y = WAIT_FRONT.y + 1.5;
const MIX_KID_PATH = [
  { x: 9.4, y: MIX_KID_Y },
  { x: 1.8, y: MIX_KID_Y },
  { x: -9.4, y: MIX_KID_Y },
];
const MIX_EBIKE_STOP = { x: NORTHBOUND.bikeLaneX, y: NB_WAIT.bikeY };
const MIX_EBIKE_PATH = [{ x: NORTHBOUND.bikeLaneX, y: -70 }, MIX_EBIKE_STOP, { x: NORTHBOUND.bikeLaneX, y: 40 }];

export const KHOI_HANH: ScenarioInfo = {
  id: "khoi-hanh-den-do",
  title: "Khởi hành sau đèn đỏ – em nhỏ sát mũi xe",
  short: "Khởi hành",
  blurb: "Xe trộn bê tông chờ đèn đỏ. Một em băng ngang ngay trước mũi xe rồi không thấy đâu nữa. Đèn xanh – đi được chưa?",
  prompt:
    "Xe trộn bê tông của bạn chờ đèn đỏ, phía trước có khoảng trống trước vạch dừng. Theo dõi kính chắn gió và các gương, chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào cho xe chạy.",
  goLabel: "Cho xe chạy",
  heavy: "xe-tron-be-tong",
  signal: "none",
  light: { red: 20, green: 15, yellow: 3, offset: 6 },
  requireGreen: true,
  watchMax: 60,
  checkBehind: false,
  actors: [
    {
      id: "em-nho",
      kind: "di-bo",
      label: "Em nhỏ băng ngang",
      color: "#F28C28",
      helmet: "#2B3140",
      path: MIX_KID_PATH,
      v0: 1.1,
      t0: 4,
      dwell: { s: sAt(MIX_KID_PATH, 1), sec: 9 },
    },
    {
      id: "xe-dap-dien",
      kind: "xe-dap-dien",
      label: "Bạn đi xe đạp điện chờ đèn",
      color: "#8E44AD",
      helmet: "#FFC20E",
      path: MIX_EBIKE_PATH,
      v0: 4.5,
      stopS: sAt(MIX_EBIKE_PATH, 1),
      react: 1.0,
    },
  ],
  move: { kind: "drive", verb: "chạy", front: WAIT_FRONT, path: [straight(32)], length: 32, vmax: 3.5, accel: 1.0 },
  why: {
    "em-nho":
      "Em cúi nhặt đồ ngay trước cản xe: thấp hơn mép dưới kính chắn gió, nằm gọn trong vùng khuất phía trước (xe trộn bê tông khuất dài nhất, ~3,5 m). Lúc đi từ bên phải vào thì thấy – dừng lại là biến mất.",
    "xe-dap-dien": "Bạn đi xe đạp điện dừng sát vạch, cách mũi xe hơn 3,5 m: thấy được qua kính chắn gió.",
  },
  laws: ["D11_K4_C", "D12_K3_A"],
  advice: "Đi bộ: không băng ngang sát mũi xe lớn đang chờ đèn, không dừng lại trước đầu xe – tài xế ngồi cao, không thấy chỗ ngay trước cản xe.",
  takeaway: "Đèn xanh không có nghĩa là phía trước trống. Người vừa đi vào trước mũi xe mà chưa thấy đi ra – họ vẫn còn ở đó.",
};

// --- Tình huống 8: ban đêm – xe đạp không đèn, người đi bộ áo tối --------------------------------------------------
// Cùng chỗ rẽ phải nhưng trời tối: phép tính tầm nhìn giữ nguyên (gương vẫn với tới), nhưng xe đạp không đèn, người mặc áo
// tối rất khó nhận ra trong gương và qua kính.
const NIGHT_BIKE_PATH = [
  { x: NORTHBOUND.bikeLaneX + 0.3, y: -92 },
  { x: NORTHBOUND.bikeLaneX + 0.3, y: 40 },
];
const NIGHT_PED_PATH = [
  { x: 9.0, y: -11.5 },
  { x: 9.0, y: 12 },
];

export const BAN_DEM: ScenarioInfo = {
  id: "ban-dem-re-phai",
  title: "Ban đêm – xe đạp không đèn, người đi bộ áo tối",
  short: "Ban đêm",
  blurb: "Xe tải rẽ phải lúc trời tối. Xe đạp không bật đèn, người đi bộ mặc áo tối – bạn có nhận ra kịp?",
  prompt:
    "Trời tối. Xe tải của bạn chờ đèn đỏ để rẽ phải, đã bật đèn chiếu sáng. Theo dõi kính và các gương thật kỹ – người không có đèn rất khó thấy. Chạm vào người bạn thấy. Đèn xanh: tự quyết định lúc nào rẽ.",
  goLabel: "Cho xe rẽ phải",
  heavy: "xe-tai",
  signal: "right",
  light: { red: 20, green: 18, yellow: 3, offset: 6 },
  requireGreen: true,
  night: true,
  watchMax: 60,
  checkBehind: false,
  actors: [
    {
      id: "xe-dap",
      kind: "xe-dap",
      label: "Xe đạp không bật đèn",
      color: "#3B3F4A",
      helmet: "#4A4F5C",
      path: NIGHT_BIKE_PATH,
      v0: 4.5,
      t0: 2,
      lamp: false,
    },
    {
      id: "di-bo",
      kind: "di-bo",
      label: "Người đi bộ áo tối",
      color: "#2E3442",
      helmet: "#1F232C",
      path: NIGHT_PED_PATH,
      v0: 1.0,
      axis: "ns",
      stopS: 4.4,
      react: 4.5,
      lamp: false,
    },
  ],
  move: { kind: "drive", verb: "rẽ", front: WAIT_FRONT, path: TURN_RIGHT_PATH, length: TURN_RIGHT_LEN, vmax: 3.0, accel: 0.9 },
  why: {
    "xe-dap": "Xe đạp không bật đèn chạy lên bên phải: gương phải với tới, nhưng ban đêm gần như không nhìn ra.",
    "di-bo": "Người đi bộ áo tối qua vạch đi bộ ở nhánh đường bạn rẽ vào: thấy được qua kính, nhưng rất khó nhận ra trong đêm.",
  },
  laws: ["D20_K1", "D20_K2_A", "D31_K4", "D15_K2"],
  advice: "Đi xe đạp ban đêm: bật đèn trước, đèn sau, mặc áo sáng màu hoặc có phản quang. Đi bộ: qua đường ở vạch, mặc đồ sáng màu.",
  takeaway: "Ban đêm, người không có đèn gần như vô hình trong gương. Rẽ chậm hơn, nhìn gương lâu hơn – và luôn nhường người đi bộ.",
};

export const SCENARIOS_IT_XE: readonly ScenarioInfo[] = [RE_PHAI, LUI_XE, XE_BUYT, CONTAINER_VAO_CUA, XE_BON_CHUYEN_LAN, CONG_TRUONG, KHOI_HANH, BAN_DEM];
