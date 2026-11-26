// Màn "Góc nhìn đa tình huống" – trang riêng /goc-nhin-da-tinh-huong (không nằm trên bản đồ 3 trạm /choi).
//  Phần 1 – Khởi động: nguyên 5 tình huống đứng yên của màn "Ngồi ghế tài xế" (dùng lại đúng màn đó, không sửa).
//  Phần 2 – Tình huống động, chế độ "Ít xe": đèn tín hiệu chạy thật, người đi đường chạy thật, người chơi nhìn kính +
//  gương, chạm vào người mình thấy rồi tự quyết định lúc nào cho xe đi (scenarios.ts, sim.ts).
// Điểm nộp máy chủ là thang 100 (Phần 1 và Phần 2 mỗi phần một nửa) – id, maxScore, thời lượng PHẢI khớp bảng
// public.levels (migration 069).

import type { LevelConfig } from "../types";
import { LEVEL as GHE_TAI_XE } from "../ghe-tai-xe/config";

export const LEVEL: LevelConfig = {
  id: "goc-nhin-da-tinh-huong",
  order: 4,
  title: "Góc nhìn đa tình huống",
  tagline: "Ngồi ghế tài xế – đèn chạy thật, người đi đường chạy thật",
  lesson: "Người đi đường có thể vừa hiện trong gương rồi “biến mất” – tài xế phải chờ chắc chắn an toàn mới cho xe đi.",
  lessonSlug: "diem-mu-xe-lon",
  maxScore: 100,
  minDurationSec: 30,
  maxDurationSec: 1800,
  status: "open",
  howTo: [
    "Phần 1 – Khởi động: 5 tình huống đứng yên, nhìn kính và 3 gương, chạm vào mọi xe máy bạn thấy.",
    "Phần 2 – Tình huống động: đèn đổi màu thật, người đi đường chạy thật. Theo dõi gương, chạm vào người bạn thấy.",
    "Tự bấm nút cho xe rẽ / lùi khi chắc chắn an toàn – rồi xem lại từ trên cao.",
  ],
  starMessages: [
    "Không sao – chơi lại và nhớ: người vừa hiện trong gương có thể đang đứng ở chỗ tài xế không thấy.",
    "Khá rồi! Xem lại những lần cho xe đi quá sớm bên dưới.",
    "Rất tốt! Chỉ còn ít chỗ sơ suất – lần sau theo dõi gương lâu hơn trước khi cho xe đi.",
    "Xuất sắc! Bạn nhìn kỹ kính, cả 3 gương và luôn chờ chắc chắn an toàn mới cho xe đi.",
  ],
  quiz: [
    {
      q: "Bạn đi xe đạp vừa hiện trong gương phải, rồi không thấy nữa. Tài xế xe tải đang chờ rẽ phải nên làm gì?",
      options: [
        "Chờ, nhìn lại kính và cả 3 gương – bạn ấy có thể đang ở ngay góc trước bên phải mà tài xế không thấy",
        "Rẽ ngay vì trong gương không còn ai",
        "Bấm còi rồi rẽ",
        "Rẽ thật nhanh cho kịp đèn xanh",
      ],
      answer: 0,
      explain:
        "Không thấy trong gương không có nghĩa là không có ai. Người dừng sát góc trước bên phải xe lớn nằm ở chỗ kính và gương đều không với tới – rẽ ngay là cuốn vào bạn ấy.",
    },
    {
      q: "Trước khi lùi xe lớn, tài xế cần làm gì theo Luật Trật tự, an toàn giao thông đường bộ?",
      options: [
        "Quan sát hai bên và phía sau xe, có tín hiệu lùi, chỉ lùi khi bảo đảm an toàn",
        "Chỉ cần bật đèn lùi",
        "Lùi thật chậm là đủ",
        "Chỉ cần nhìn gương trái",
      ],
      answer: 0,
      explain:
        "Luật 36/2024/QH15, Điều 16 khoản 1: khi lùi xe phải quan sát hai bên và phía sau xe, có tín hiệu lùi và chỉ lùi xe khi bảo đảm an toàn. Sau đuôi xe gương không thấy được – phải xuống xe kiểm tra hoặc nhờ người hướng dẫn.",
    },
    {
      q: "Em đang đi bộ, thấy xe tải bật đèn lùi. Em nên đứng ở đâu?",
      options: [
        "Tránh xa phía sau đuôi xe, đứng nơi em thấy được mặt tài xế hoặc gương của xe",
        "Ngay sau đuôi xe cho tài xế thấy",
        "Sát hông xe",
        "Chạy ngang qua sau đuôi xe thật nhanh",
      ],
      answer: 0,
      explain: "Ngay sau đuôi xe là chỗ không gương nào thấy. Em thấy được gương / mặt tài xế thì tài xế mới có thể thấy em.",
    },
  ],
  mistakeInfo: {
    ...GHE_TAI_XE.mistakeInfo,
    MOVED_INTO_PERSON: {
      title: "Cho xe đi khi có người ở chỗ tài xế không thấy",
      explain:
        "Xe lớn chạm vào người đang đứng ở vùng kính và gương không với tới. Phải chờ người đi đường đi qua hết, nhìn lại kính và cả 3 gương rồi mới đi.",
    },
    NEAR_MISS: {
      title: "Suýt va chạm",
      explain: "Thân xe đi sượt qua người đi đường chưa tới 1 m. Chờ thêm một chút cho họ đi xa rồi mới cho xe đi.",
    },
    WAITED_TOO_LONG: {
      title: "Chờ quá lâu",
      explain: "Chờ là an toàn, nhưng hết đèn xanh mà xe vẫn đứng yên thì cản người phía sau. Khi người đi đường đã đi qua, nhìn lại gương rồi cho xe đi.",
    },
    SKIPPED_REAR_CHECK: {
      title: "Lùi mà không kiểm tra phía sau",
      explain: "Gương không thấy được ngay sau đuôi xe. Luật yêu cầu quan sát phía sau trước khi lùi – xuống xe kiểm tra hoặc nhờ người hướng dẫn.",
    },
  },
};

/** Phần 1 (khởi động) và Phần 2 (tình huống động) mỗi phần tối đa 50 điểm. */
export const PART_WEIGHT = 50;
/** Mỗi người đi đường tài xế CÓ THỂ thấy mà người chơi chạm trúng: +5. */
export const SPOT_POINTS = 5;
/** Điểm quyết định cho xe đi. */
export const DECISION_POINTS = { safe: 20, near: 8, hit: 0, timeout: 10 } as const;
/** Lùi xe có xuống kiểm tra phía sau trước. */
export const CHECK_POINTS = 5;
