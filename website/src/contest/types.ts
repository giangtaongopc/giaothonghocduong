// Kiểu dữ liệu chung của CHẾ ĐỘ THI ĐẤU – khớp các bảng / hàm SQL (migration 012, 013).

import type { ContestBasis } from "@/lib/contestBasis";

export type ContestPart = 1 | 2 | 3 | 4;
export type ContestKind = "sign_full" | "sign_puzzle" | "situation" | "priority_order" | "priority_match" | "safety_image";
/** Câu chỉ có ở Chơi nhanh (migration 043): ghép biển (nội dung học tập) + xe nào đi trước (máy tự sinh). */
export type QuickKind = "route_sign" | "sign_vehicle" | "yield_scene" | "situation_3d" | "priority_choice";
export type BankStatus = "draft" | "pending" | "approved" | "retired";
export type MediaSource = "engine" | "drawn" | "qcvn" | "self_recorded" | "official" | "bo600";

export const PART_LABELS: Record<ContestPart, string> = {
  1: "Phần 1 · Biển báo",
  2: "Phần 2 · Tình huống",
  3: "Phần 3 · Xe ưu tiên",
  4: "Phần 4 · Quy tắc an toàn",
};

export const KIND_LABELS: Record<ContestKind, string> = {
  sign_full: "Biển đầy đủ",
  sign_puzzle: "Biển 4 mảnh",
  situation: "Tình huống (video / hình)",
  priority_order: "Sắp xếp thứ tự ưu tiên",
  priority_match: "Ghép xe – chức năng",
  safety_image: "Hình ảnh quy tắc an toàn",
};

/** Dạng câu hợp lệ của từng phần (khớp ràng buộc contest_questions_part_kind). */
export const PART_KINDS: Record<ContestPart, ContestKind[]> = {
  1: ["sign_full", "sign_puzzle"],
  2: ["situation"],
  3: ["priority_order", "priority_match"],
  4: ["safety_image"],
};

export const STATUS_LABELS: Record<BankStatus, string> = {
  draft: "Nháp",
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  retired: "Ngừng dùng",
};

export const SOURCE_LABELS: Record<MediaSource, string> = {
  engine: "Dựng bằng engine của dự án",
  drawn: "Dự án tự vẽ",
  qcvn: "Hình trong QCVN 41:2024",
  self_recorded: "Tự quay ngoài đường",
  official: "Mô phỏng chính thức (có văn bản cho phép)",
  bo600: "Hình trong bộ 600 câu hỏi sát hạch (Cục CSGT)",
};

export const isChoiceKind = (k: ContestKind) => k === "sign_full" || k === "sign_puzzle" || k === "situation" || k === "safety_image";
export const isRankKind = (k: ContestKind) => k === "priority_order" || k === "priority_match";

export interface MediaRef {
  id?: string;
  kind: "image" | "video";
  storage: "bundle" | "r2";
  path: string;
  mime?: string;
  width?: number;
  height?: number;
  duration_ms?: number;
}

export interface OptionItem {
  id: string;
  text: string;
  /** Câu ghép: cột trái (loại xe) / cột phải (nhiệm vụ, điều kiện). */
  side?: "left" | "right";
  /** Chơi nhanh – Ghép biển: phương án là một biển (mã QCVN 41) / một xe (mẫu hình). */
  sign?: string;
  vehicle?: string;
}

export type ChoiceAnswer = { choice: string };
/** Xếp thứ tự: mức ưu tiên của từng mục (1 = đi trước nhất; nhiều xe có thể cùng mức – Điều 27 khoản 2). */
export type OrderAnswer = { levels: Record<string, number> };
export type MatchAnswer = { pairs: Record<string, string> };
export type ContestAnswer = Partial<ChoiceAnswer & OrderAnswer & MatchAnswer>;

/** Câu trả lời học sinh gửi lên. */
export type ContestResponse = { choice?: string; order?: string[]; pairs?: Record<string, string> };

export interface ItemContent {
  prompt: string;
  media?: MediaRef;
  options?: OptionItem[];
  /** Biển 4 mảnh: 4 hình theo vị trí 1 trên-trái, 2 trên-phải, 3 dưới-trái, 4 dưới-phải. */
  tiles?: MediaRef[];
  full_image?: MediaRef;
  key_tile?: number | null;
}

/** Nội dung đầy đủ một câu khi đưa vào trận (hàm SQL contest_question_payload). */
export interface ItemPayload {
  question_id: string;
  question_version: number;
  part: ContestPart;
  kind: ContestKind;
  scoring: "speed" | "rank";
  content: ItemContent;
  answer: ContestAnswer;
  explanation: string | null;
  basis: Partial<ContestBasis>;
  read_sec: number;
  answer_sec: number;
  max_points: number;
  min_points: number;
  piece_sec: number | null;
  problems?: string[];
  /** Xem trước của giáo viên: máy chủ không gửi đáp án / giải thích / căn cứ (contest_teacher_preview). */
  answer_hidden?: boolean;
}

export type RoundPhase = "reading" | "answering" | "closed" | "voided";

/** Màn hình một câu của học sinh (hàm SQL contest_round_view) – ẩn / hiện từng phần theo pha. */
export interface RoundView {
  round_id: string;
  item_id: string;
  part: number;
  position: number;
  kind: ContestKind | QuickKind;
  scoring: "speed" | "rank";
  attempt: number;
  phase: RoundPhase;
  read_at: string;
  revealed_at: string;
  deadline_at: string;
  answer_sec: number;
  max_points: number;
  paused: boolean;
  prompt?: string | null;
  media?: MediaRef | null;
  piece_sec?: number;
  pieces_open?: number;
  tiles?: { pos: number; media: MediaRef | null }[];
  options?: OptionItem[] | null;
  my_answer?: { response: ContestResponse; received_at: string; elapsed_ms: number };
  answer?: ContestAnswer;
  explanation?: string | null;
  basis?: Partial<ContestBasis> & { codes?: { doc: string; ref: string; label: string }[] };
  /** Chơi nhanh: cảnh vẽ ở máy (không phải ảnh) – xem QuestionScene. */
  scene?: QuickScene | null;
  full_image?: MediaRef | null;
  result?: { answered: false; points: 0 } | { answered: true; is_correct: boolean; points: number | null; rank: number | null };
}

/** Cảnh của câu Chơi nhanh vẽ bằng code: cảnh 2D Con đường đến trường, một biển, một xe, ngã tư Thuật toán E. */
export type QuickScene =
  | { type: "route"; art: unknown }
  | { type: "sign"; sign: string }
  | { type: "vehicle"; vehicle: string; label: string }
  | { type: "yield"; scene: unknown }
  | { type: "situation"; situation: string; seed: number; title: string; brief: string };
