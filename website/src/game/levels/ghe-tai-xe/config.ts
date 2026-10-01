// Màn 1 – "Ngồi ghế tài xế" (đang xây dựng). Khớp bảng public.levels.
import type { LevelConfig } from "../types";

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
  status: "soon",
  howTo: [
    "Bạn là tài xế xe container đang chờ rẽ phải.",
    "Nhìn qua kính và các gương, chạm vào mọi xe máy bạn thấy.",
    "Sau đó xem từ trên cao: có bao nhiêu xe bạn đã không thể thấy?",
  ],
  quiz: [],
  mistakeInfo: {},
};
