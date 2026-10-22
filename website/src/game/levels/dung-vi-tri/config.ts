// Màn 2 – "Đặt đúng vị trí". Góc nhìn từ trên cao xuống ngã tư.
// Bài học: không dừng trong vùng mù và trên đường quét của xe lớn khi xe rẽ / lùi.
// id, maxScore, minDurationSec, maxDurationSec PHẢI khớp bảng public.levels.

import { NORTH, type Local, type Pose } from "../../logic/geometry";
import { TRUCK, arc, straight, type Segment } from "../../logic/truck";
import { NB_LEFT_TURN_FROM_Y, NB_TURN_FROM_Y, NB_WAIT, NORTHBOUND } from "../../logic/world";
import type { LevelConfig } from "../types";
import { DEFAULT_HEAVY, setHeavy } from "../../logic/heavy";

// Vị trí trong cấu hình tính theo XE TẢI (xe mặc định) – kể cả khi trang trước đó đang dùng xe container
setHeavy(DEFAULT_HEAVY);

export const LEVEL: LevelConfig = {
  id: "dung-vi-tri",
  order: 2,
  title: "Đặt đúng vị trí",
  tagline: "Nhìn từ trên cao xuống ngã tư",
  lesson: "Không dừng sát hông, sát mũi, sát đuôi xe lớn – nhất là khi xe rẽ hoặc lùi.",
  lessonSlug: "diem-mu-xe-lon",
  maxScore: 100,
  minDurationSec: 15,
  maxDurationSec: 600,
  status: "open",
  howTo: [
    "Đọc tình huống: xe tải sắp làm gì?",
    "Chạm vào một vị trí để dừng xe đạp điện của bạn.",
    "Bấm “Xác nhận” và xem chuyện gì xảy ra khi đèn xanh.",
  ],
  quiz: [
    {
      q: "Xe tải bật xi nhan phải ở ngã tư. Bạn đang ở ngay bên phải xe. Bạn nên làm gì?",
      options: [
        "Đi song song cùng xe để rẽ cho nhanh",
        "Dừng lại, lùi về phía sau, chờ xe rẽ xong",
        "Vượt lên trước mũi xe",
        "Bấm còi thật to rồi đi tiếp",
      ],
      answer: 1,
      explain:
        "Khi rẽ phải, thùng xe đi lệch vào phía trong so với đầu xe. Đứng bên phải xe là vừa ở vùng mù, vừa ở trên đường quét của thùng xe.",
    },
    {
      q: "Câu nào giúp bạn tự kiểm tra mình có đang ở vùng mù không?",
      options: [
        "Nếu mình nghe thấy tiếng xe thì tài xế cũng thấy mình",
        "Nếu mình không nhìn thấy tài xế qua gương, tài xế cũng không thấy mình",
        "Xe càng to thì tài xế càng nhìn rõ",
        "Ban ngày thì không có vùng mù",
      ],
      answer: 1,
      explain: "Gương là “cửa sổ” của tài xế. Không thấy mặt tài xế trong gương nghĩa là bạn đang ở ngoài tầm nhìn của họ.",
    },
  ],
  mistakeInfo: {
    IN_TRUCK_PATH: {
      title: "Đứng trên đường đi của xe",
      explain: "Thân xe hoặc thùng xe đi qua đúng chỗ bạn dừng. Khi xe rẽ, thùng xe cắt vào phía trong cua.",
    },
    IN_FRONT_BLIND_ZONE: {
      title: "Chen lên sát mũi xe",
      explain: "Cabin cao che khuất phía trước. Tài xế không thấy bạn khi xe bắt đầu chạy.",
    },
    IN_RIGHT_BLIND_ZONE: {
      title: "Dừng sát bên phải xe lớn",
      explain: "Bên phải là vùng mù lớn nhất vì tài xế ngồi bên trái.",
    },
    IN_LEFT_BLIND_ZONE: {
      title: "Dừng sát bên trái xe lớn",
      explain: "Ngay sau cửa tài xế có vùng hẹp mà gương trái không thấy hết.",
    },
    IN_REAR_BLIND_ZONE: {
      title: "Bám sát đuôi xe",
      explain: "Thùng xe che kín phía sau, tài xế không thể thấy bạn.",
    },
  },
};

export interface Slot {
  id: string;
  /** Mô tả vị trí (hiện khi xem kết quả). */
  label: string;
  /** Nhãn rất ngắn cho nút chọn trên điện thoại. */
  short: string;
  /** Vị trí so với cản trước của xe tải (u sang phải, v về phía trước). */
  at: Local;
  /** Nhận xét riêng cho vị trí này, hiện sau khi xem kết quả. */
  note: string;
}

export interface Scenario {
  id: string;
  title: string;
  prompt: string;
  signal: "left" | "right" | "reverse" | "none";
  trafficLight: boolean;
  /** Vị trí cản trước + hướng xe lúc bắt đầu. */
  front: Pose;
  path: Segment[];
  slots: Slot[];
  /** Các vị trí an toàn theo thiết kế – unit test kiểm tra khớp với logic hình học. */
  expectSafe: string[];
  takeaway: string;
}

/**
 * Xe tải dừng chờ đèn cách xa vạch dừng: xe đạp điện dừng ở vạch nằm ngoài vùng mù phía trước, tài xế nhìn thấy
 * (world.ts NB_WAIT).
 */
const WAITING: Pose = { x: NORTHBOUND.carLaneX, y: NB_WAIT.bigFrontY, theta: NORTH };
/** Xe đạp điện dừng ở vạch, phía trước mũi xe đang chờ (v tính từ cản trước). */
const AT_LINE_V = NB_WAIT.bikeY - WAITING.y;
/**
 * Chen vào khoảng trống ngay sát mũi xe – nằm trong vùng mù phía trước (v tính từ cản trước): đuôi xe đạp điện chỉ
 * cách cản trước vài phân. Xa hơn chừng 1,05 m thì đỉnh mũ bảo hiểm (1,87 m) đã ló lên trên mép táp-lô khi nhìn từ ghế
 * tài xế – test seatView kiểm tra mũ khuất hẳn.
 */
const SQUEEZE_V = 0.95;
/** Chiều dài xe đang chọn (xe tải 8,6 m / container 16 m) – các ô sau đuôi xe tính theo đuôi xe. */
const L = TRUCK.length;

/**
 * Rẽ phải: chỗ bị thân xe quét khác nhau theo loại xe (test kiểm tra). Container: rơ-moóc gập, thùng cắt vào trong cua
 * quét chỗ sát bên phải cabin. Xe tải thân liền: cabin đã chạy qua trước khi vào cua, thùng cắt vào ít – chỗ bị quét là
 * phía trước bên phải, sát đầu xe (bạn chen lên góc cua).
 */
const RIGHT_TURN_SWEPT: Slot = TRUCK.articulated
  ? {
      id: "canh-cabin",
      label: "Sát bên phải, ngang cabin",
      short: "Sát phải, ngang cabin",
      // Xe chờ cách xa góc cua nên chỉ chỗ sát thân xe mới bị thùng xe quét (test kiểm tra)
      at: { u: 2.2, v: -0.8 },
      note: "Khi xe rẽ phải, thùng xe đi lệch vào phía trong và quét qua đúng chỗ này.",
    }
  : {
      id: "truoc-phai-sat",
      label: "Chen lên phía trước bên phải, sát đầu xe",
      short: "Trước bên phải, sát đầu xe",
      at: { u: 2.0, v: 3.0 },
      note: "Đèn xanh, xe tải ôm cua sang phải – đầu xe và thùng xe đi qua đúng chỗ bạn đứng. Đây là cái bẫy “rẽ phải tử thần”.",
    };

export const SCENARIOS: Scenario[] = [
  {
    id: "re-phai",
    title: "Xe tải rẽ phải",
    prompt:
      "Đèn đỏ. Xe tải phía trước bật xi nhan phải, chuẩn bị rẽ phải. Bạn đi xe đạp điện tới sau. Bạn dừng chờ ở đâu?",
    signal: "right",
    trafficLight: true,
    front: WAITING,
    // Đi thẳng tới sát vạch dừng rồi mới đánh lái (khúc cua đã thử không leo lề)
    path: [straight(NB_TURN_FROM_Y - WAITING.y), arc("right", 14.75, 90), straight(8)],
    slots: [
      RIGHT_TURN_SWEPT,
      {
        id: "truoc-mui",
        label: "Chen vào sát trước mũi xe",
        short: "Sát trước mũi xe",
        at: { u: 0.3, v: SQUEEZE_V },
        note: "Mũi xe cao che khuất bạn. Khi đèn xanh, xe chạy tới là chạm ngay.",
      },
      {
        id: "phia-sau",
        label: "Phía sau xe, lệch phải, cách đuôi xe vài mét",
        short: "Phía sau, lệch phải",
        at: { u: 3.5, v: -(L + 5) },
        note: "Tài xế thấy bạn qua gương phải và thùng xe không quét tới. Chờ xe rẽ xong rồi hãy đi.",
      },
      {
        id: "cho-noi",
        label: TRUCK.articulated ? "Bên phải, ngang chỗ nối đầu kéo với thùng" : "Bên phải, sát đầu thùng xe",
        short: TRUCK.articulated ? "Phải, ngang chỗ nối" : "Phải, sát đầu thùng",
        at: { u: 1.8, v: -3.0 },
        note: TRUCK.articulated
          ? "Bạn đứng sát thành thùng xe: tài xế có thể thấy bạn trong gương, nhưng khi xe rẽ phải, thùng xe cắt vào phía trong và quét qua đúng chỗ này – không kịp tránh."
          : "Tài xế có thể thấy bạn trong gương phải, nhưng bạn đứng sát thành thùng: xe rẽ phải, thùng xe ôm vào phía trong ép về phía bạn – không còn đường thoát.",
      },
    ],
    expectSafe: ["phia-sau"],
    takeaway: "Xe lớn rẽ phải: dừng lại phía sau, chờ xe rẽ xong. Đừng chen lên bên phải.",
  },
  {
    id: "di-thang",
    title: "Xe tải đi thẳng",
    prompt:
      "Đèn đỏ. Xe tải phía trước không bật xi nhan – khi đèn xanh xe sẽ đi thẳng. Bạn dừng chờ ở đâu?",
    signal: "none",
    trafficLight: true,
    front: WAITING,
    // Chạy qua hết ngã tư
    path: [straight(29)],
    slots: [
      {
        id: "sat-duoi",
        label: "Sát ngay đuôi xe",
        short: "Sát đuôi xe",
        at: { u: 0, v: -(L + 1.5) },
        note: "Thùng xe che kín, tài xế không thể thấy bạn. Nếu xe lùi hay phanh gấp, bạn không kịp tránh.",
      },
      {
        id: "phia-sau-phai",
        label: "Phía sau, lệch phải, cách đuôi xe vài mét",
        short: "Phía sau, lệch phải",
        at: { u: 3.5, v: -(L + 4.5) },
        note: "Vị trí này tài xế nhìn thấy qua gương, và bạn có khoảng trống để xử lý.",
      },
      {
        id: "canh-cabin",
        label: "Sát bên phải, ngang cabin",
        short: "Sát phải, ngang cabin",
        at: { u: 3.2, v: -1.2 },
        note: "Bạn nằm trong vùng mù bên phải. Khi xe chạy, tài xế không biết có bạn bên cạnh.",
      },
      {
        id: "truoc-mui",
        label: "Chen vào sát trước mũi xe",
        short: "Sát trước mũi xe",
        at: { u: 0.2, v: SQUEEZE_V },
        note: "Đèn xanh, xe chạy tới – tài xế không thấy bạn ngay dưới mũi xe.",
      },
    ],
    expectSafe: ["phia-sau-phai"],
    takeaway: "Không chen lên trước mũi xe lớn, không bám sát đuôi. Chờ ở nơi tài xế thấy bạn trong gương.",
  },
  {
    id: "re-trai",
    title: "Xe tải rẽ trái",
    prompt:
      "Xe tải dừng cách vạch một đoạn, bật xi nhan trái để rẽ trái. Bạn muốn đi thẳng. Bạn dừng chờ ở đâu?",
    signal: "left",
    trafficLight: true,
    front: WAITING,
    // Đi thẳng vào giữa ngã tư rồi mới đánh lái (khúc cua đã thử không leo lề)
    path: [straight(NB_LEFT_TURN_FROM_Y - WAITING.y), arc("left", 12, 90), straight(8)],
    slots: [
      {
        id: "canh-cabin",
        label: "Sát bên phải, ngang cabin",
        short: "Sát phải, ngang cabin",
        at: { u: 3.2, v: -1.2 },
        note: "Xe rẽ trái nên không quét vào bạn, nhưng bạn vẫn ở vùng mù bên phải – tài xế không biết bạn ở đó.",
      },
      {
        id: "truoc-trai",
        label: "Chen lên trước, lệch trái mũi xe",
        short: "Trước, lệch trái",
        at: { u: -0.8, v: SQUEEZE_V },
        note: "Bạn ở ngay vùng mù phía trước và trên đường rẽ của xe.",
      },
      {
        id: "sat-duoi",
        label: "Sát ngay đuôi xe",
        short: "Sát đuôi xe",
        at: { u: 0, v: -(L + 1.5) },
        note: "Thùng xe che kín phía sau, tài xế không thấy bạn.",
      },
      {
        id: "truoc-phai",
        label: "Phía trước bên phải, cách xa mũi xe",
        short: "Trước bên phải, xa",
        // Ở làn xe máy, dừng ở vạch (không vượt vạch)
        at: { u: 3.8, v: AT_LINE_V },
        note: "Tài xế nhìn thấy bạn qua kính chắn gió và xe rẽ trái không đi qua chỗ bạn. Đèn xanh, cứ để xe lớn đi trước.",
      },
    ],
    expectSafe: ["truoc-phai"],
    takeaway: "Dừng ở nơi tài xế NHÌN THẤY bạn: thấy được mặt tài xế hoặc thấy tài xế trong gương.",
  },
  {
    id: "lui-xe",
    title: "Xe tải lùi",
    prompt:
      "Xe tải dừng sát lề, bật đèn lùi và kêu “tít tít” – xe chuẩn bị lùi lại. Bạn đang đi tới gần. Bạn dừng chờ ở đâu?",
    signal: "reverse",
    trafficLight: false,
    front: { x: NORTHBOUND.bikeLaneX, y: -40, theta: NORTH },
    path: [straight(-8)],
    slots: [
      {
        id: "truoc-mui",
        label: "Sát ngay mũi xe",
        short: "Sát mũi xe",
        at: { u: 0.2, v: SQUEEZE_V },
        note: "Xe đang lùi nên không chạm bạn lúc này, nhưng bạn ở vùng mù phía trước – nếu xe tiến lên, tài xế không thấy bạn.",
      },
      {
        id: "sat-duoi",
        label: "Phía sau đuôi xe, cách 3 mét",
        short: "Sau đuôi, cách 3 m",
        at: { u: 0, v: -(L + 3) },
        note: "Xe lùi đúng vào chỗ bạn, và tài xế không thể thấy bạn sau thùng xe.",
      },
      {
        id: "xa-phia-truoc",
        label: "Phía trước, cách xa mũi xe",
        short: "Phía trước, xa",
        at: { u: 0, v: 7 },
        note: "Tài xế thấy bạn qua kính chắn gió, và bạn tránh xa hướng xe lùi.",
      },
      {
        id: "ben-trai",
        label: "Bên trái, ngang thùng xe",
        short: "Trái, ngang thùng",
        // ngang giữa thùng (trong vùng mù bên trái của xe đang chọn)
        at: { u: -2.0, v: TRUCK.articulated ? -7 : -4.5 },
        note: "Bạn đứng sát thùng xe đang lùi: đuôi xe có thể chao về phía bạn. Tài xế phải nhìn nhiều phía khi lùi nên rất dễ bỏ sót bạn trong gương.",
      },
    ],
    expectSafe: ["xa-phia-truoc"],
    takeaway: "Thấy đèn lùi hoặc nghe “tít tít”: tránh xa phía sau xe, chờ ở nơi tài xế nhìn thấy.",
  },
];

/** Điểm mỗi tình huống: 4 tình huống × 25 = 100 = LEVEL.maxScore. */
export const POINTS_PER_ROUND = LEVEL.maxScore / SCENARIOS.length;
