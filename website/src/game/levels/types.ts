// Cấu hình chung của một màn chơi. PHẢI khớp bảng public.levels trong database
// (id, max_score, min_duration_sec, max_duration_sec).

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface LevelConfig {
  id: string;
  order: number;
  title: string;
  /** Góc nhìn / bối cảnh, hiện trên bản đồ chọn màn. */
  tagline: string;
  /** Bài học chính của màn (một màn – một bài học). */
  lesson: string;
  /** slug bài kiến thức liên quan trong /kien-thuc. */
  lessonSlug: string;
  maxScore: number;
  minDurationSec: number;
  maxDurationSec: number;
  status: "open" | "soon";
  /** Cho chọn xe lớn (6 loại – GĐ5 vùng mù hình học) ở màn hình giới thiệu; xe chọn nằm trên đường dẫn ?xe=… */
  chooseVehicle?: boolean;
  /** Hướng dẫn ngắn trước khi chơi. */
  howTo: string[];
  /** Câu hỏi củng cố sau màn chơi. */
  quiz: QuizQuestion[];
  /** Giải thích cho từng mã lỗi. */
  mistakeInfo: Record<string, { title: string; explain: string }>;
  /** Lời nhắn ở màn kết quả theo số sao (0–3); không có thì dùng lời chung. */
  starMessages?: readonly [string, string, string, string];
}
