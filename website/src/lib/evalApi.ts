// Đo hiệu quả trước – sau (migration 065). Học sinh gọi eval_join / eval_submit không cần đăng nhập; thầy cô gọi các hàm còn lại.
import { ApiError, client } from "./api";
import type { EvalPhase, EvalResults } from "@/eval/stats";

const MESSAGES: Record<string, string> = {
  eval_not_found: "Không tìm thấy đợt khảo sát với mã này, hoặc thầy cô đã đóng đợt.",
  eval_seat_invalid: "Số thứ tự không hợp lệ – nhập đúng số thứ tự của em trong lớp.",
  eval_seat_taken: "Số thứ tự này đã nộp bài ở lượt này. Nếu em chưa làm, báo thầy cô để xoá bài nộp nhầm.",
  eval_answers_invalid: "Em cần trả lời đủ tất cả các câu.",
  eval_invalid: "Thông tin chưa hợp lệ: tên lớp 2–80 ký tự, sĩ số 1–60.",
  eval_limit: "Thầy cô đang có quá nhiều đợt mở – đóng bớt đợt cũ rồi tạo mới.",
  eval_busy: "Máy chủ đang bận, thử lại sau ít giây.",
  eval_code_taken: "Mã của đợt này đang được một đợt khác dùng – tạo đợt mới thay vì mở lại.",
  "not staff": "Chỉ tài khoản giáo viên mới tạo được đợt khảo sát.",
  "not allowed": "Thầy cô không có quyền với đợt này.",
};

function evalError(e: { message: string; code?: string }): ApiError {
  if (e.code === "PGRST202" || e.code === "42883") return new ApiError("Máy chủ chưa được cập nhật (cần chạy file SQL 065).", "needs_migration");
  const key = Object.keys(MESSAGES).find((k) => e.message.includes(k));
  return new ApiError(key ? MESSAGES[key] : "Chưa thực hiện được, thử lại sau nhé.", key ?? "eval_failed");
}

async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await client().rpc(fn, args);
  if (error) throw evalError(error);
  return data as T;
}

export interface EvalQuestion {
  id: string;
  prompt: string;
  choices: string[];
}
export interface EvalJoin {
  title: string;
  phase: "pre" | "post";
  seats: number;
  questions: EvalQuestion[];
}
export type EvalSubmitResult =
  | { phase: "pre"; score: number; total: number }
  | { phase: "post"; score: number; total: number; pre_score: number | null; items: { id: string; chosen: number; correct: number }[] };

export interface EvalCampaign {
  id: string;
  title: string;
  code: string;
  seats: number;
  phase: EvalPhase;
  created_at: string;
  pre: number;
  post: number;
}

export const evalJoin = (code: string) => rpc<EvalJoin>("eval_join", { p_code: code });
export const evalSubmit = (code: string, seat: number, answers: number[]) =>
  rpc<EvalSubmitResult>("eval_submit", { p_code: code, p_seat: seat, p_answers: answers });

export const evalCreate = (title: string, seats: number) => rpc<{ id: string; code: string }>("eval_create", { p_title: title, p_seats: seats });
export const evalSetPhase = (id: string, phase: EvalPhase) => rpc<void>("eval_set_phase", { p_id: id, p_phase: phase });
export const evalMyCampaigns = () => rpc<EvalCampaign[]>("eval_my_campaigns");
export const evalResults = (id: string) => rpc<EvalResults>("eval_results", { p_id: id });
export const evalDeleteResponse = (id: string, phase: "pre" | "post", seat: number) =>
  rpc<void>("eval_delete_response", { p_id: id, p_phase: phase, p_seat: seat });
