// Màn 3 – "Đến trường an toàn" (đang xây dựng). Khớp bảng public.levels.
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
  status: "soon",
  howTo: [
    "Lái xe đạp điện theo làn bên phải đến cổng trường.",
    "Khi xe lớn xuất hiện, giữ khoảng cách và tránh vùng đỏ.",
    "Đến trường đúng giờ mà không vào vùng mù nào để đạt 3 sao.",
  ],
  quiz: [],
  mistakeInfo: {},
};
