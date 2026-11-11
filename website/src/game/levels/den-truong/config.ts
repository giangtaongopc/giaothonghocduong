// Màn 3 – "Đến trường an toàn". Bạn lái xe đạp điện trong làn xe máy qua 3 chặng phố có đèn tín hiệu tới cổng trường,
// gặp xe tải ở mỗi chặng. Nhìn từ phía sau xe đạp điện: quanh xe tải có vùng ĐỎ (tài xế không thể thấy
// bạn) và CAM (chỉ thấy rất nhỏ trong gương cầu lồi) – tính bằng đúng hình học cabin + gương (drive/driverView.ts).
// Dòng xe, đèn, xe tình huống dùng chung mô phỏng của chế độ lái xe (traffic/, scenario/).
// id, maxScore, minDurationSec, maxDurationSec PHẢI khớp bảng public.levels.
// Tốc độ, thời gian, mức trừ điểm là THÔNG SỐ TRÒ CHƠI, không phải trích dẫn quy định.

import type { MissionDef } from "../../scenario/missions";
import type { PlayerSettings } from "../../traffic/player";
import { kmh } from "../../traffic/specs";
import type { LevelConfig } from "../types";

export const LEVEL: LevelConfig = {
  id: "den-truong",
  order: 3,
  title: "Đến trường an toàn",
  tagline: "Lái xe đạp điện trên đường có xe lớn",
  lesson: "Tránh vùng mù khi đang di chuyển: giữ khoảng cách, không đi song song, không cắt đầu xe lớn.",
  lessonSlug: "di-dung-lan",
  maxScore: 100,
  minDurationSec: 40,
  maxDurationSec: 900,
  status: "open",
  chooseVehicle: true,
  howTo: [
    "Lái xe đạp điện trong làn xe máy qua 3 chặng phố tới cổng trường.",
    "Vùng đỏ quanh xe lớn là chỗ tài xế không thấy bạn: đừng vào, đừng chạy song song, đừng chen lên đầu xe.",
    "Tới cổng trường mà không vào vùng mù nào để đạt 3 sao – đi chậm mà chắc, không cần vội.",
  ],
  starMessages: [
    "Không sao – đi chậm lại, để xe tải đi trước rồi hãy đi sau nhé. Thử lại!",
    "Khá rồi! Xem lại những chỗ chưa an toàn bên dưới.",
    "Rất tốt! Bạn đã biết tránh vùng mù – sửa nốt những chỗ bên dưới để đạt 3 sao.",
    "Xuất sắc! Bạn tới trường an toàn và luôn ở nơi tài xế nhìn thấy mình.",
  ],
  quiz: [
    {
      q: "Xe tải chạy cùng chiều ngay bên trái bạn. Bạn nên làm gì?",
      options: [
        "Giảm tốc, để xe tải vượt lên rồi đi sau, cách đuôi xe một đoạn",
        "Tăng tốc chạy song song cho kịp",
        "Vượt lên chen trước mũi xe",
        "Bấm còi liên tục rồi cứ đi tiếp",
      ],
      answer: 0,
      explain: "Chạy ngang hông xe tải là ở trong hoặc sát vùng tài xế không thấy. Để xe lớn đi trước, bạn đi sau là an toàn nhất.",
    },
    {
      q: "Dừng chờ đèn đỏ khi có xe tải dừng ở làn bên cạnh, chỗ nào an toàn hơn?",
      options: [
        "Phía sau đuôi xe, chỗ bạn nhìn thấy gương của tài xế",
        "Ngang đầu xe, sát vạch dừng cho nhanh",
        "Ngay trước mũi xe",
        "Sát hông phải, giữa đầu kéo và thùng xe",
      ],
      answer: 0,
      explain: "Ngang đầu xe và ngay trước mũi xe là chỗ tài xế không thấy. Khi đèn xanh, xe rẽ phải hay chạy thẳng đều có thể chạm bạn.",
    },
    {
      q: "Xe tải phía trước bật xi nhan phải ở ngã tư. Bạn nên làm gì?",
      options: ["Chậm lại, chờ xe rẽ xong rồi mới đi", "Tăng tốc vượt lên bên phải trước khi xe rẽ", "Đi sát bên phải xe để rẽ cùng", "Dừng ngay trước mũi xe"],
      answer: 0,
      explain: "Khi rẽ phải, thùng xe tải cắt vào phía trong cua – quét qua đúng chỗ xe máy đi bên phải. Chờ xe rẽ xong là an toàn.",
    },
  ],
  mistakeInfo: {
    IN_BLIND_ZONE: {
      title: "Đi vào vùng tài xế không thấy",
      explain: "Bạn ở trong vùng đỏ quanh xe tải – tài xế không thể thấy bạn, kể cả khi nhìn gương. Lùi lại sau đuôi xe hoặc để xe đi trước.",
    },
    PARALLEL_RIDING: {
      title: "Chạy song song sát hông xe lớn",
      explain: "Chạy ngang hông xe tải lâu rất nguy hiểm: xe chuyển làn hay rẽ phải có thể quét vào bạn. Giảm tốc để xe đi trước rồi đi sau.",
    },
    COLLISION: {
      title: "Va chạm",
      explain: "Giữ khoảng cách với xe phía trước và các xe xung quanh, nhất là xe lớn – xe lớn cần quãng phanh dài.",
    },
    RED_LIGHT: {
      title: "Đi qua vạch dừng khi đèn đỏ",
      explain: "Đèn đỏ thì dừng trước vạch dừng. Sợ muộn học cũng không được vượt đèn đỏ.",
    },
    YELLOW_LIGHT: {
      title: "Đèn vàng vẫn cố đi",
      explain: "Đèn vàng mà còn kịp dừng thì dừng trước vạch, đừng tăng tốc vượt qua.",
    },
    LANE_CHANGE_NO_SIGNAL: {
      title: "Lượn làn không bật xi nhan",
      explain: "Trước khi lượn sang làn bên cạnh: nhìn gương, bật xi nhan khoảng 1 giây cho người phía sau biết.",
    },
    LANE_CHANGE_UNSAFE: {
      title: "Lượn làn khi không đủ khoảng trống",
      explain: "Chỉ lượn sang làn bên cạnh khi bên cạnh và phía sau đủ trống.",
    },
    NOT_ARRIVED: {
      title: "Chưa tới được cổng trường",
      explain: "Hết giờ mà chưa tới trường. Cứ giữ ga đều trong làn xe máy, nhường xe lớn đi trước rồi đi tiếp – không cần vội.",
    },
  },
};

/**
 * Xe đạp điện của bạn: chậm hơn xe máy (thông số trò chơi), tăng tốc vừa phải, phanh tốt. Lượn sang làn con bên
 * cạnh trong 1 giây như xe máy của chế độ lái.
 */
export const E_BIKE: PlayerSettings = {
  maxSpeed: kmh(25),
  accel: 1.8,
  brake: 5,
  coast: 0.6,
  laneChangeDuration: 1.0,
  curveBrake: 3,
};

/** Hạt giống dòng xe – mọi lượt chơi cùng một dòng xe ban đầu (công bằng khi so điểm). */
export const RIDE_SEED = 2031;

/** Phố của màn: nhánh đường ngắn hơn chế độ lái (đỡ phải đi lâu giữa 3 ngã tư), đèn xanh mỗi hướng 25 giây. */
export const RIDE_ARM = 170;
export const RIDE_GREEN = 25;
/** Số xe tối đa trên phố (bậc đồ hoạ thấp hơn thì theo bậc đó). */
export const RIDE_VEHICLES = 24;

/**
 * Đường đến trường: 3 chặng qua ngã tư, mỗi chặng một tình huống xe tải (scenario/missions.ts). Chặng cuối rẽ
 * phải – cổng trường ở bên phải đường, ngay sau ngã tư.
 */
export const RIDE_MISSION: MissionDef = {
  id: "den-truong",
  role: "motorbike",
  legs: [
    { turn: "straight", scenario: "container-re-phai-phia-truoc" },
    { turn: "straight", scenario: "container-di-song-song" },
    { turn: "right", scenario: "container-re-phai-cung-luc" },
  ],
  maxSeconds: 420,
};

/**
 * Chạy song song sát hông xe lớn: không trừ GRACE giây đầu mỗi lần, sau đó trừ EACH điểm mỗi giây, tối đa CAP.
 * Xe tải (8,6 m) ngắn hơn container nên mỗi lần song song ngắn hơn: 22/10 giảm giây được tha 3 → 1,5, tăng 2 → 3 điểm/giây
 * để lái ẩu vẫn bị trừ rõ (test chạy cả lượt 3 kiểu lái).
 */
export const PARALLEL = { grace: 1.5, each: 3, cap: 30 } as const;
/** Hết giờ (RIDE_MISSION.maxSeconds) mà chưa tới cổng trường. */
export const NOT_ARRIVED_POINTS = 10;
/** Xe tình huống không chạy chậm hơn chừng này (m/s) để "chờ" bạn; bạn ở sau đuôi xe ≥ 2 m trong 1,5 s là đã nhường. */
export const RIDE_PACE = { minPace: 2.5, yieldRelease: { gap: 2, time: 1.5 } } as const;
