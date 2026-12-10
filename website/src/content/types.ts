import type { QuizQuestion } from "@/game/levels/types";
import type { SignKind } from "@/components/TrafficSign";

export interface Source {
  name: string;
  /** Ghi chú: điều khoản liên quan, nơi tra cứu… */
  note?: string;
  url?: string;
  /** Ngày giáo viên/nhóm dự án đã đối chiếu văn bản gốc (YYYY-MM-DD). null = CHƯA đối chiếu. */
  checked: string | null;
}

export type LessonIcon = "signpost" | "bike" | "hard-hat" | "route" | "traffic-cone" | "eye-off" | "footprints";
export type LessonVisual = "sign-groups" | "helmet-steps" | "lanes" | "traffic-light" | "blind-zones" | "e-bike-rules" | "walk-rules";

/** Phần mô phỏng dùng lại từ chuyên đề / luyện tập (tải riêng khi cuộn tới). */
export type LessonPractice = "sign-vehicle" | "e-bike-3d" | "helmet-fit" | "helmet-3d" | "helmet-label" | "yield" | "blind-spot" | "lanes";

export interface Lesson {
  slug: string;
  order: number;
  title: string;
  summary: string;
  icon: LessonIcon;
  intro: string;
  visual?: LessonVisual;
  points: string[];
  cards: { front: string; back: string; sign?: SignKind; tone?: "safe" | "warn" | "danger" }[];
  quiz: QuizQuestion[];
  /** Mã tình huống 3D (/tinh-huong/:id) làm ví dụ thực tế ngay trong bài – nội dung + căn cứ lấy từ kho tình huống. */
  situations?: string[];
  practice?: LessonPractice[];
  sources: Source[];
}
