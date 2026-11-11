// Màn 1 – "Ngồi ghế tài xế". Bạn ngồi đúng chỗ mắt tài xế xe tải, nhìn qua kính chắn gió và 3 gương, chạm vào
// mọi xe máy thấy được; rồi xem từ trên cao: xe nào nằm ở chỗ tài xế KHÔNG THỂ thấy dù đã nhìn kỹ.
// Xe nào thấy / không thấy KHÔNG ghi tay: tính bằng đúng hình học cabin + gương đang vẽ (drive/driverView.ts) –
// unit test giữ cho thiết kế từng tình huống khớp với phép tính.
// id, maxScore, minDurationSec, maxDurationSec PHẢI khớp bảng public.levels.

import { NORTH, type Pose } from "../../logic/geometry";
import { toWorld } from "../../logic/geometry";
import { TRUCK, TRAILER_RECT, arc, simulate, stateAt, straight, trailerFrame, truckFromFront, type Segment } from "../../logic/truck";
import { NB_TURN_FROM_Y, NB_WAIT, NORTHBOUND } from "../../logic/world";
import type { LevelConfig } from "../types";
import type { ViewChannel } from "../../drive/driverView";

export const LEVEL: LevelConfig = {
  id: "ghe-tai-xe",
  order: 1,
  title: "Ngồi ghế tài xế",
  tagline: "Nhìn qua kính chắn gió và gương chiếu hậu",
  lesson: "Ngồi cao, nhìn gương kỹ – tài xế vẫn không thấy hết xung quanh.",
  lessonSlug: "diem-mu-xe-lon",
  maxScore: 100,
  minDurationSec: 20,
  maxDurationSec: 600,
  status: "open",
  chooseVehicle: true,
  howTo: [
    "Bạn ngồi ghế tài xế xe lớn, sắp cho xe chạy.",
    "Nhìn qua kính và cả 3 gương, chạm vào mọi xe máy bạn thấy. Mỗi xe +5 điểm – 5 tình huống.",
    "Sau đó xem từ trên cao: có bao nhiêu xe bạn đã không thể thấy?",
  ],
  starMessages: [
    "Không sao – chơi lại và nhớ nhìn đủ kính chắn gió, gương trái, gương phải, gương cầu lồi nhé!",
    "Khá rồi! Xem lại những xe bạn bỏ sót bên dưới.",
    "Rất tốt! Chỉ sót ít xe – lần sau nhìn kỹ cả gương cầu lồi nhỏ nhé.",
    "Xuất sắc! Bạn đã nhìn kỹ kính và cả 3 gương – vậy mà vẫn có xe tài xế không thể thấy.",
  ],
  quiz: [
    {
      q: "Ngồi ghế tài xế xe tải, vì sao bạn KHÔNG thấy xe máy dừng sát ngay trước mũi xe?",
      options: [
        "Vì cabin rất cao, táp-lô che khuất phần đường ngay trước mũi xe",
        "Vì kính chắn gió bị bẩn",
        "Vì xe máy đó không bật đèn",
        "Vì tài xế chỉ nhìn gương",
      ],
      answer: 0,
      explain:
        "Mắt tài xế ở cao hơn 2 m. Tia nhìn lướt qua mép dưới kính chắn gió chỉ chạm mặt đường ở khá xa phía trước – người và xe nhỏ sát mũi xe nằm thấp hơn tia nhìn đó.",
    },
    {
      q: "Gương cầu lồi nhỏ phía trên gương phải giúp tài xế thấy chỗ nào?",
      options: [
        "Sát hông phải, ngang cửa phụ – nhưng hình trong gương rất nhỏ, dễ bỏ sót",
        "Ngay sau đuôi thùng xe",
        "Ngay trước mũi xe",
        "Mọi chỗ quanh xe, không sót chỗ nào",
      ],
      answer: 0,
      explain:
        "Gương cầu lồi thấy được rộng, nhưng xe máy hiện trong đó nhỏ xíu. Tài xế liếc nhanh rất dễ không nhận ra – đừng bao giờ dừng sát hông phải xe lớn.",
    },
    {
      q: "Đi xe đạp điện gần xe tải, cách nào giúp bạn biết tài xế có thấy mình không?",
      options: [
        "Nếu mình nhìn thấy mặt tài xế (qua kính hoặc trong gương) thì tài xế mới có thể thấy mình",
        "Nếu mình nghe tiếng xe thì tài xế cũng thấy mình",
        "Đứng càng sát xe thì tài xế càng dễ thấy",
        "Ban ngày tài xế luôn thấy mình",
      ],
      answer: 0,
      explain: "Gương và kính là “cửa sổ” duy nhất của tài xế. Không thấy mặt tài xế nghĩa là bạn đang ở chỗ tài xế không thể thấy bạn.",
    },
  ],
  mistakeInfo: {
    MISSED_WINDSHIELD: {
      title: "Bỏ sót xe máy phía trước",
      explain: "Xe máy này hiện qua kính chắn gió. Trước khi cho xe chạy, tài xế phải nhìn hết phía trước, cả hai mép kính.",
    },
    MISSED_LEFT_MIRROR: {
      title: "Bỏ sót xe trong gương trái",
      explain: "Xe máy này hiện trong gương trái. Tài xế phải nhìn cả gương phía mình ngồi trước khi cho xe chạy.",
    },
    MISSED_RIGHT_MIRROR: {
      title: "Bỏ sót xe trong gương phải",
      explain: "Gương phải ở xa chỗ tài xế ngồi nên hay bị nhìn sót – nhưng đây lại là phía xe máy hay đi nhất.",
    },
    MISSED_CONVEX_MIRROR: {
      title: "Bỏ sót xe trong gương cầu lồi",
      explain:
        "Gương cầu lồi nhỏ là cách duy nhất thấy xe máy sát cửa phụ bên phải. Hình trong gương rất nhỏ nên tài xế rất dễ bỏ sót – vì vậy đừng bao giờ dừng sát hông phải xe lớn.",
    },
    GUESSED_HIDDEN: {
      title: "Tưởng tài xế thấy được",
      explain: "Xe máy này nằm ở chỗ kính chắn gió và cả 3 gương đều không với tới – tài xế không thể thấy, dù nhìn kỹ đến đâu.",
    },
  },
};

/** Một xe máy (xe đạp điện + bạn học sinh) quanh xe tải. */
export interface BikeSpec {
  id: string;
  /** Tâm xe (m, x hướng Đông, y hướng Bắc) và hướng xe (rad, Bắc = π/2). */
  x: number;
  y: number;
  theta: number;
  /** Màu thân xe, màu mũ bảo hiểm. */
  color: string;
  helmet: string;
  /** Chỉ cho xe tài xế không thể thấy: vì sao (hiện khi xem từ trên cao). */
  why?: string;
  /**
   * Ý định thiết kế (GĐ5 vùng mù hình học – 6 loại xe): "hidden" = tài xế không thể thấy; "seen" = thấy bằng cách nào
   * cũng được; hoặc đúng cách nhìn rõ nhất. Vị trí (x, y) là chỗ mong muốn – logic.ts dời tới chỗ gần nhất thoả ý định.
   */
  want: "hidden" | "seen" | ViewChannel;
  /** Xe đang chọn không có chỗ nào đúng ý định (vd. xe đầu bằng kính thấp: sát mũi xe tài xế vẫn thấy) → bỏ xe này. */
  optional?: boolean;
}

export interface RoundSpec {
  id: string;
  title: string;
  prompt: string;
  signal: "left" | "right" | "reverse" | "none";
  light: "red" | "green" | "off";
  /** Cản trước + hướng xe lúc bắt đầu; có `path` thì xe đã chạy `at` mét theo đường đó (đang rẽ). */
  front: Pose;
  path?: Segment[];
  at?: number;
  bikes: BikeSpec[];
  /** Theo thiết kế: những xe tài xế KHÔNG THỂ thấy – unit test kiểm tra khớp phép tính tầm nhìn. */
  expectHidden: string[];
  takeaway: string;
}

/** Chỗ xe tải dừng chờ đèn: cách đuôi xe đạp điện ở vạch 3,5 m (world.ts NB_WAIT). */
const WAITING: Pose = { x: NORTHBOUND.carLaneX, y: NB_WAIT.bigFrontY, theta: NORTH };
const SOUTH = -NORTH;
/** Xe đạp điện dừng sát mũi xe đang chờ: đuôi xe chỉ cách cản trước vài phân (v tính từ cản trước). */
const NOSE_V = 0.95;
const REVERSE_FRONT: Pose = { x: NORTHBOUND.bikeLaneX, y: -40, theta: NORTH };
/** Xe đang chạy thẳng giữa phố (làn ô tô, xa ngã tư). */
const RUN_FRONT: Pose = { x: NORTHBOUND.carLaneX, y: -45, theta: NORTH };

/** Đang rẽ phải: đường đi + quãng đã đi; bạn "sau đuôi" đặt trên trục thùng, sau đuôi thùng 3,3 m (tính theo xe đang chọn). */
const TURN_PATH: Segment[] = [straight(NB_TURN_FROM_Y - WAITING.y), arc("right", 14.75, 90), straight(8)];
const TURN_AT = 11;

/**
 * Các vòng chơi cho XE ĐANG CHỌN (GĐ5 vùng mù hình học – 6 loại xe). Vị trí xe máy là chỗ MONG MUỐN; logic.ts
 * (preparedRounds) dời từng xe tới chỗ gần nhất thoả đúng ý định `want` theo đúng phép tính tầm nhìn từ ghế lái.
 */
export function roundDrafts(): RoundSpec[] {
  /** Đuôi thùng xe đang chờ đèn (y): cản trước lùi đúng chiều dài xe đang chọn (xe tải 8,6 m, container 16 m). */
  const WAITING_REAR_Y = WAITING.y - TRUCK.length;
  const TURN_TAIL = (() => {
    const s = stateAt(simulate(truckFromFront(WAITING), TURN_PATH), TURN_AT);
    const p = toWorld({ u: 0, v: TRAILER_RECT.vMin - 3.3 }, trailerFrame(s));
    return { x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100 };
  })();
  return [
    {
      id: "cho-den",
      title: "Chờ đèn đỏ – Tạt đầu & đứng sát mũi xe",
      prompt: "Xe bạn dừng chờ đèn đỏ, sắp rẽ phải. Trước khi cho xe chạy: nhìn kính chắn gió và cả 3 gương, chạm vào mọi xe máy bạn thấy.",
      signal: "right",
      light: "red",
      front: WAITING,
      bikes: [
        { id: "vach-dung", x: NORTHBOUND.carLaneX, y: NB_WAIT.bikeY, theta: NORTH, color: "#21A0C9", helmet: "#FFC20E", want: "direct" },
        { id: "canh-cua-phu", x: 5.0, y: WAITING.y - 1.6, theta: NORTH, color: "#2BA84A", helmet: "#FFFFFF", want: "convex" },
        { id: "lan-xe-may", x: 5.0, y: WAITING.y - 11.5, theta: NORTH, color: "#F28C28", helmet: "#E5383B", want: "right" },
        { id: "nguoc-chieu", x: -1.75, y: WAITING.y - 8.5, theta: SOUTH, color: "#8E44AD", helmet: "#FFC20E", want: "left" },
        {
          id: "sat-mui",
          want: "hidden",
          optional: true,
          x: WAITING.x + 0.2,
          y: WAITING.y + NOSE_V,
          theta: NORTH,
          color: "#E5383B",
          helmet: "#FFC20E",
          why: "Sát ngay mũi xe: táp-lô che khuất. Qua kính, tài xế chỉ thấy mặt đường ở xa hơn.",
        },
        {
          id: "sau-duoi",
          want: "hidden",
          x: WAITING.x,
          y: WAITING_REAR_Y - 2.7,
          theta: NORTH,
          color: "#1F2A44",
          helmet: "#FFFFFF",
          why: "Ngay sau đuôi xe: thân xe che kín, gương hai bên không với tới.",
        },
      ],
      expectHidden: ["sat-mui", "sau-duoi"],
      takeaway: "Ngay trước mũi xe và ngay sau đuôi xe, tài xế không thể thấy xe máy – dù đã nhìn kỹ cả 3 gương.",
    },
    {
      id: "dang-re",
      title: "Rẽ phải tử thần",
      prompt: "Xe bạn đang rẽ phải giữa ngã tư, thân xe gập vào phía trong cua. Nhìn quanh và chạm vào mọi xe máy bạn thấy.",
      signal: "right",
      light: "green",
      front: WAITING,
      path: TURN_PATH,
      at: TURN_AT,
      bikes: [
        { id: "trong-cua", x: 6.2, y: -12.5, theta: NORTH, color: "#21A0C9", helmet: "#FFFFFF", want: "convex" },
        { id: "lan-xe-may", x: 5.6, y: -21, theta: NORTH, color: "#2BA84A", helmet: "#FFC20E", want: "seen" },
        { id: "qua-nga-tu", x: NORTHBOUND.bikeLaneX, y: 2.5, theta: NORTH, color: "#F28C28", helmet: "#FFFFFF", want: "direct" },
        {
          id: "goc-phai",
          want: "hidden",
          optional: true,
          x: 6.5,
          y: -6.0,
          theta: NORTH,
          color: "#E5383B",
          helmet: "#FFC20E",
          why: "Sát góc trước bên phải: cột kính và táp-lô che, gương không với tới.",
        },
        {
          id: "sau-duoi",
          want: "hidden",
          // Trên trục thân xe (đang rẽ – thùng xoay theo), sau đuôi thùng ~3,3 m
          ...TURN_TAIL,
          theta: NORTH,
          color: "#1F2A44",
          helmet: "#E5383B",
          why: "Ngay sau đuôi thân xe: thân xe che kín, gương không với tới.",
        },
      ],
      expectHidden: ["goc-phai", "sau-duoi"],
      takeaway: "Khi xe rẽ phải, gương phải gần như chỉ còn thấy thành thân xe – xe máy bên phải chỉ hiện nhỏ xíu trong gương cầu lồi.",
    },
    {
      id: "lui-xe",
      title: "Lùi xe – Sau đuôi & sau cửa tài xế",
      prompt: "Xe bạn dừng sát lề, chuẩn bị lùi. Lùi xe là chỉ trông vào gương – chạm vào mọi xe máy bạn thấy.",
      signal: "reverse",
      light: "off",
      front: REVERSE_FRONT,
      bikes: [
        { id: "sau-trai", x: 2.5, y: REVERSE_FRONT.y - TRUCK.length - 4.5, theta: NORTH, color: "#8E44AD", helmet: "#FFFFFF", want: "left" },
        { id: "ben-trai-thung", x: 1.6, y: REVERSE_FRONT.y - 12, theta: NORTH, color: "#F28C28", helmet: "#FFC20E", want: "left" },
        { id: "phia-truoc", x: REVERSE_FRONT.x, y: REVERSE_FRONT.y + 7, theta: NORTH, color: "#21A0C9", helmet: "#E5383B", want: "direct" },
        {
          id: "sau-duoi",
          want: "hidden",
          x: REVERSE_FRONT.x,
          y: REVERSE_FRONT.y - TRUCK.length - 2.5,
          theta: NORTH,
          color: "#E5383B",
          helmet: "#FFC20E",
          why: "Ngay sau đuôi xe – đúng chỗ xe sắp lùi tới: thân xe che kín, gương không với tới.",
        },
        {
          id: "sau-cua-tai",
          want: "hidden",
          x: 1.0,
          y: REVERSE_FRONT.y - 4.5,
          theta: NORTH,
          color: "#1F2A44",
          helmet: "#FFFFFF",
          why: "Ngay sau cửa tài xế, cách thân xe một đoạn: tài xế không ngoái lại được, gương trái không với tới.",
        },
      ],
      expectHidden: ["sau-duoi", "sau-cua-tai"],
      takeaway: "Khi lùi, tài xế chỉ trông vào gương: ngay sau đuôi xe và ngay sau cửa tài xế là chỗ không gương nào thấy.",
    },
    {
      id: "vuot-au",
      title: "Vượt ẩu",
      prompt:
        "Xe bạn đang chạy thẳng giữa phố. Xe máy vượt lên cả bên trái (lấn làn ngược chiều) lẫn bên phải. Nhìn kính và cả 3 gương, chạm vào mọi xe máy bạn thấy.",
      signal: "none",
      light: "off",
      front: RUN_FRONT,
      bikes: [
        { id: "vuot-xong-phia-truoc", x: -1.75, y: RUN_FRONT.y + 5, theta: NORTH, color: "#21A0C9", helmet: "#FFFFFF", want: "direct" },
        { id: "sap-vuot-trai", x: -1.75, y: RUN_FRONT.y - 12, theta: NORTH, color: "#8E44AD", helmet: "#FFC20E", want: "left" },
        { id: "lan-xe-may-phai", x: NORTHBOUND.bikeLaneX, y: RUN_FRONT.y - 4, theta: NORTH, color: "#2BA84A", helmet: "#FFFFFF", want: "seen" },
        { id: "sau-ben-phai", x: 4.15, y: RUN_FRONT.y - 12, theta: NORTH, color: "#F28C28", helmet: "#E5383B", want: "right" },
        { id: "xa-phia-truoc", x: NORTHBOUND.carLaneX, y: RUN_FRONT.y + 9, theta: NORTH, color: "#6D597A", helmet: "#FFC20E", want: "direct" },
        {
          id: "vuot-trai-ngang-thung",
          want: "hidden",
          x: -1.75,
          y: RUN_FRONT.y - 4,
          theta: NORTH,
          color: "#E5383B",
          helmet: "#FFC20E",
          why: "Vượt ẩu lấn sang làn ngược chiều, đang ngang thân xe: gương trái không với tới, tài xế không thể thấy – xe lớn mà lách trái là va.",
        },
        {
          id: "tat-dau-sau-khi-vuot",
          want: "hidden",
          optional: true,
          x: 3.5,
          y: RUN_FRONT.y + 0.9,
          theta: NORTH,
          color: "#1F2A44",
          helmet: "#FFFFFF",
          why: "Vượt bên phải rồi tạt ngay trước đầu xe: sát mũi xe, táp-lô che khuất – xe lớn phanh không kịp.",
        },
      ],
      expectHidden: ["vuot-trai-ngang-thung", "tat-dau-sau-khi-vuot"],
      takeaway: "Vượt xe lớn ẩu – lấn làn ngược chiều hay vượt bên phải rồi tạt đầu – là lao thẳng vào chỗ tài xế không thể thấy.",
    },
    {
      id: "bam-duoi",
      title: "Bám sát đuôi xe",
      prompt: "Xe bạn đang chạy thẳng, đèn phía trước sắp chuyển đỏ – bạn sắp phải phanh. Nhìn kính và cả 3 gương: có xe máy nào ở phía sau?",
      signal: "none",
      light: "off",
      front: RUN_FRONT,
      bikes: [
        { id: "sau-xa-lech-trai", x: 0, y: RUN_FRONT.y - 20, theta: NORTH, color: "#21A0C9", helmet: "#FFC20E", want: "seen" },
        { id: "sau-lan-xe-may", x: NORTHBOUND.bikeLaneX, y: RUN_FRONT.y - 16, theta: NORTH, color: "#2BA84A", helmet: "#FFFFFF", want: "seen" },
        { id: "sau-lech-phai", x: 3.5, y: RUN_FRONT.y - 10.5, theta: NORTH, color: "#F28C28", helmet: "#FFC20E", want: "seen" },
        { id: "phia-truoc", x: NORTHBOUND.carLaneX, y: RUN_FRONT.y + 9, theta: NORTH, color: "#8E44AD", helmet: "#FFFFFF", want: "direct" },
        { id: "ngang-hong-phai", x: NORTHBOUND.bikeLaneX, y: RUN_FRONT.y - 2.5, theta: NORTH, color: "#6D597A", helmet: "#E5383B", want: "seen" },
        {
          id: "bam-sat-duoi",
          want: "hidden",
          x: NORTHBOUND.carLaneX,
          y: RUN_FRONT.y - TRUCK.length - 2,
          theta: NORTH,
          color: "#E5383B",
          helmet: "#FFC20E",
          why: "Bám sát đuôi xe: thân xe che kín, không gương nào thấy. Xe lớn phanh gấp là bạn đâm vào đuôi xe.",
        },
        {
          id: "sau-duoi-xa",
          want: "hidden",
          x: NORTHBOUND.carLaneX,
          y: RUN_FRONT.y - TRUCK.length - 8,
          theta: NORTH,
          color: "#1F2A44",
          helmet: "#FFFFFF",
          why: "Đi thẳng sau đuôi xe, cách tới 8 mét vẫn khuất: thân xe che cả hai gương. Muốn tài xế thấy, phải lùi xa và lệch hẳn sang một bên.",
        },
      ],
      expectHidden: ["bam-sat-duoi", "sau-duoi-xa"],
      takeaway: "Đi sau xe lớn: giữ khoảng cách xa và lệch hẳn sang một bên để thấy gương của xe – thấy gương là tài xế thấy bạn.",
    },
  ];
}

/** Mỗi xe máy tài xế CÓ THỂ thấy mà bạn tìm ra: +5 điểm (cả màn có đúng 20 xe như vậy – test kiểm tra). */
export const POINTS_PER_BIKE = 5;
