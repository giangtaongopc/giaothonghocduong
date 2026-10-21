// MÀN HÌNH GIÁM KHẢO (Trung tâm sát hạch Phần C): tab thi gửi ảnh chụp trạng thái lượt thi sang cửa sổ giám khảo
// (kéo sang máy chiếu) qua BroadcastChannel – cùng máy, cùng trình duyệt, không qua mạng / cơ sở dữ liệu.
import type { DrillId } from "./course";
import type { AssistLevel } from "./config";
import type { Fault } from "./faults";

export const EXAM_CHANNEL = "tdm-sahinh-giamkhao";
/** Gửi tối đa 5 lần / giây (đủ mượt cho bảng điểm, nhẹ máy) */
export const EXAM_FEED_MS = 200;
/** Không nhận gì quá lâu → coi như tab thi đã đóng */
export const EXAM_STALE_MS = 4000;

export type ExamStatus = "cho" | "chuan-bi" | "dang-thi" | "dat" | "khong-dat";

export interface ExamSnapshot {
  /** Mã lượt (đổi mỗi lần bấm Bắt đầu) */
  run: string;
  sbd: string;
  xe: number;
  drill: DrillId;
  assist: AssistLevel;
  status: ExamStatus;
  /** Lý do không đạt (chữ) */
  failText: string | null;
  /** Bài đang chạy (tên) */
  section: string | null;
  score: number;
  t: number;
  speedKmh: number;
  /** "N", "1".."4" hoặc "" (không mô phỏng số) */
  gear: string;
  engineOn: boolean;
  signal: "off" | "left" | "right";
  x: number;
  y: number;
  heading: number;
  faults: Fault[];
}

export type ExamMessage = { kind: "snap"; snap: ExamSnapshot } | { kind: "hello" };

export function openExamChannel(): BroadcastChannel | null {
  try {
    return typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(EXAM_CHANNEL);
  } catch {
    return null;
  }
}
